"""Auditor de RatingStream: revisa que los datos publicados tengan sentido.
Uso: python3 auditar.py <carpeta_de_datos>   -> escribe auditoria.json en esa carpeta y sale con codigo 1 si hay fallas graves."""
import json, os, sys, time, statistics
from datetime import datetime, timezone, timedelta

BASE = sys.argv[1] if len(sys.argv) > 1 else "."
AR = timezone(timedelta(hours=-3))
fallas, avisos = [], []

def leer(p, d=None):
    try:
        with open(os.path.join(BASE, p), encoding="utf-8") as f: return json.load(f)
    except Exception: return d

def falla(txt): fallas.append(txt)
def aviso(txt): avisos.append(txt)

ahora = leer("ahora.json"); can = leer("canales.json", {})
t_real = int(time.time() / 60)

# 1) Datos frescos
if not ahora: falla("No existe ahora.json")
else:
    atraso = t_real - ahora.get("t", 0)
    if atraso > 20: falla(f"Los datos en vivo tienen {atraso} minutos de atraso")
    ar = ahora.get("paises", {}).get("AR", {})
    lives = [l for l in ahora.get("lives", []) if can.get(l.get("cid"), {}).get("pais") == "AR"]
    suma = sum(l.get("viewers", 0) for l in lives)
    if ar.get("total") and abs(suma - ar["total"]) > max(500, ar["total"] * 0.02):
        falla(f"El total de Argentina ({ar['total']}) no coincide con la suma de los vivos ({suma})")
    for l in ahora.get("lives", []):
        v = l.get("viewers")
        if not isinstance(v, (int, float)) or v < 0: falla(f"Vivo con espectadores invalidos: {l.get('vid')} = {v}")
        if l.get("cid") not in can: aviso(f"Vivo de un canal que no esta en la lista: {l.get('cid')}")

# 2) Serie del dia: muestras repetidas, saltos sueltos, pico del dia
def revisar_dia(fecha, es_hoy):
    d = leer(f"dia/AR/{fecha}.json")
    if not d: return (falla if es_hoy else aviso)(f"Falta la serie del dia {fecha}")
    ms = sorted(d.get("m", []), key=lambda x: x["t"])
    ts = [m["t"] for m in ms]
    if len(ts) != len(set(ts)): falla(f"{fecha}: hay mediciones repetidas con la misma hora")
    huecos = [(a, b) for a, b in zip(ts, ts[1:]) if b - a > 30]
    for a, b in huecos[:3]:
        aviso(f"{fecha}: hueco de {b - a} minutos sin medir desde las {datetime.fromtimestamp(a * 60, AR):%H:%M}")
    vids = d.get("vids", {})
    por = {}
    for i, m in enumerate(ms):
        s = {}
        for vid, n in m["d"].items():
            c = vids.get(vid, {}).get("cid")
            if c: s[c] = s.get(c, 0) + n
        for c, n in s.items(): por.setdefault(c, {})[i] = n
    # salto aislado: una sola medicion que duplica a sus dos vecinas y despues vuelve.
    # En un solo canal puede ser real (un sorteo, un gol); en muchos canales a la vez es un error de medicion.
    saltos = {}
    for c, serie in por.items():
        for i, n in serie.items():
            a, b = serie.get(i - 1), serie.get(i + 1)
            if a and b and n > 3000 and n > 1.8 * max(a, b): saltos.setdefault(i, []).append((c, a, n, b))
    for i, l in saltos.items():
        hora = datetime.fromtimestamp(ms[i]["t"] * 60, AR).strftime("%H:%M")
        if len(l) >= 3: falla(f"{fecha} {hora}: {len(l)} canales saltan juntos y vuelven (medicion duplicada)")
        else:
            for c, a, n, b in l: aviso(f"{fecha} {hora}: pico corto en {can.get(c, {}).get('nombre', c)} ({a} -> {n} -> {b}), parece real")
    tot = [sum(m["d"].values()) for m in ms]
    if es_hoy and ahora and tot:
        pico = ahora.get("paises", {}).get("AR", {}).get("pico", 0)
        if pico > max(tot) * 1.10: falla(f"El pico del dia ({pico}) es mayor que cualquier medicion guardada ({max(tot)})")
    return por

hoy = datetime.now(AR).strftime("%Y-%m-%d")
ayer = (datetime.now(AR) - timedelta(days=1)).strftime("%Y-%m-%d")
revisar_dia(hoy, True)
revisar_dia(ayer, False)

# 3) Resumen diario: horas vistas, promedios y picos coherentes
res = leer("resumen/AR.json", {})
for f in sorted(res)[-7:]:
    for c, x in res[f].items():
        pico, prom, mins, horas = x.get("pico", 0), x.get("prom", 0), x.get("min", 0), x.get("horas", 0)
        nom = can.get(c, {}).get("nombre", c)
        if prom > pico * 1.01 and pico: falla(f"{f} {nom}: el promedio ({prom}) es mayor que el pico ({pico})")
        if mins > 1445: falla(f"{f} {nom}: figura mas de 24 horas al aire ({mins} min)")
        if mins and horas and abs(horas - prom * mins / 60) > max(50, horas * 0.15):
            aviso(f"{f} {nom}: horas vistas ({round(horas)}) no cuadran con promedio x tiempo ({round(prom * mins / 60)})")

# 4) Records: un record que es mas del triple del segundo mejor dia suele ser un error
rec = leer("records.json", {})
picos_por = {}
for f in sorted(res)[-30:]:
    for c, x in res[f].items(): picos_por.setdefault(c, []).append(x.get("pico", 0))
for c, r in rec.items():
    v = r if isinstance(r, (int, float)) else (r or {}).get("v", 0)
    p = sorted(picos_por.get(c, []), reverse=True)
    if v > 20000 and len(p) >= 5 and p[1] and v > 3 * p[1] and v > 1.5 * p[0]:
        aviso(f"Record de {can.get(c, {}).get('nombre', c)} ({v}) muy por encima de sus mejores dias ({p[0]}, {p[1]})")

# 5) Rankings y archivos derivados sin valores rotos
for p in ["rankings/semana.json", "rankings/d30.json", "programas/AR.json", "audiencia/AR.json", "multi.json", "plataformas.json", "proximos.json", "pedidos.json"]:
    x = leer(p)
    if x is None: falla(f"Falta o esta roto el archivo {p}"); continue
    txt = json.dumps(x)
    if "NaN" in txt or "Infinity" in txt: falla(f"{p} tiene numeros invalidos")
    if '"viewers": -' in txt or '"pico": -' in txt: falla(f"{p} tiene valores negativos")

# 6) Twitch/Kick: solo cuentas con formato valido
for c, m in (leer("plataformas.json", {}) or {}).items():
    for k, v in m.items():
        if not isinstance(v, str) or not v or " " in v: falla(f"Cuenta de {k} invalida para {can.get(c, {}).get('nombre', c)}: {v}")

out = {"t": t_real, "iso": datetime.now(AR).strftime("%Y-%m-%d %H:%M"), "ok": not fallas, "fallas": fallas[:50], "avisos": avisos[:50]}
with open(os.path.join(BASE, "auditoria.json"), "w", encoding="utf-8") as f: json.dump(out, f, ensure_ascii=False, indent=1)
print(json.dumps(out, ensure_ascii=False, indent=1))
sys.exit(1 if fallas else 0)
