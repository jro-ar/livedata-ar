"""Arma paginas publicas (una por canal y una por programa) para que RatingStream aparezca en Google.
Uso: python3 paginas.py <carpeta_de_datos> <carpeta_del_sitio>
Escribe <sitio>/p/*.html, <sitio>/sitemap.xml y <sitio>/robots.txt. Se corre una vez por dia."""
import html, json, os, re, sys, unicodedata
from datetime import datetime, timezone, timedelta

DATOS, SITIO = sys.argv[1], sys.argv[2]
URL = "https://jro-ar.github.io/livedata-ar/"
AR = timezone(timedelta(hours=-3))
hoy = datetime.now(AR)

def leer(p, d=None):
    try:
        with open(os.path.join(DATOS, p), encoding="utf-8") as f: return json.load(f)
    except Exception: return d

def slug(t):
    t = unicodedata.normalize("NFKD", t or "").encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")[:60] or "canal"

def miles(n): return f"{int(round(n or 0)):,}".replace(",", ".")
def K(n):
    n = n or 0
    if n >= 1e6: return f"{n / 1e6:.1f}".replace(".", ",").replace(",0", "") + " M"
    if n >= 1e3: return f"{n / 1e3:.1f}".replace(".", ",").replace(",0", "") + " mil"
    return miles(n)
e = lambda x: html.escape(str(x or ""), quote=True)

can = leer("canales.json", {}) or {}
rec = leer("records.json", {}) or {}
res = leer("resumen/AR.json", {}) or {}
au = (leer("audiencia/AR.json", {}) or {}).get("periodos", {})
pr = leer("programas/AR.json", {}) or {}
fechas = sorted(res)[-7:]

d7 = {x["cid"]: (i + 1, x) for i, x in enumerate((au.get("d7") or {}).get("canales", []))}
ar = [c for cid, c in can.items() if c.get("pais") == "AR" and (rec.get(cid, 0) >= 300 or cid in d7)]
ar.sort(key=lambda c: -(d7.get(c["id"], (0, {"hv": 0}))[1].get("hv", 0)))
ar = ar[:500]

usados, slugs = set(), {}
for c in ar:
    s = slug((c.get("handle") or "").lstrip("@") or c.get("nombre"))
    if s in usados: s = s + "-" + c["id"][-4:].lower()
    usados.add(s); slugs[c["id"]] = s

CSS = """*{box-sizing:border-box}body{margin:0;background:#0d1629;color:#e8eef7;font:16px/1.55 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
a{color:#38bdf8;text-decoration:none}.w{max-width:760px;margin:0 auto;padding:18px}.top{display:flex;align-items:center;gap:10px;font-weight:800;font-size:20px;color:#e8eef7}
.top b{color:#38bdf8}h1{font-size:30px;line-height:1.15;margin:22px 0 6px}.sub{color:#9fb0c8}
.av{width:64px;height:64px;border-radius:50%;object-fit:cover;background:#1d2b45}.cab{display:flex;gap:14px;align-items:center;margin-top:18px}
.tiles{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin:18px 0}.t{background:#111b30;border:1px solid #22324f;border-radius:16px;padding:14px}
.t span{display:block;font-size:12px;color:#8193ad;font-weight:700;text-transform:uppercase;letter-spacing:.04em}.t b{font-size:24px}
.l{background:#111b30;border:1px solid #22324f;border-radius:16px;overflow:hidden}.f{display:flex;justify-content:space-between;gap:10px;padding:12px 14px;border-bottom:1px solid #22324f}
.f:last-child{border:0}.f small{display:block;color:#8193ad}h2{font-size:20px;margin:26px 0 10px}
.cta{display:flex;gap:10px;flex-wrap:wrap;margin:22px 0}.btn{background:#38bdf8;color:#04121c;font-weight:800;padding:12px 18px;border-radius:999px}.btn.g{background:#1d2b45;color:#e8eef7}
footer{color:#6b7d97;font-size:13px;margin:30px 0}"""

def pagina(ruta, titulo, desc, cuerpo, img=None, cta=True):
    canon = URL + ruta
    return f"""<!doctype html><html lang="es-AR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(titulo)}</title><meta name="description" content="{e(desc)}"><link rel="canonical" href="{canon}">
<meta property="og:title" content="{e(titulo)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{canon}"><meta property="og:type" content="website">
<meta property="og:image" content="{e(img or URL + 'icono-512.png')}"><meta name="twitter:card" content="summary">
<link rel="icon" href="{URL}icono.svg"><style>{CSS}</style></head><body><div class="w">
<a class="top" href="{URL}"><img src="{URL}icono.svg" width="28" height="28" alt="">Rating<b>Stream</b></a>
{cuerpo}
<div class="cta">{f'<a class="btn" href="{URL}">Ver todo en vivo en RatingStream</a>' if cta else ""}<a class="btn g" href="{URL}p/">Todos los canales</a></div>
<footer>RatingStream mide la audiencia de los vivos de YouTube, Twitch y Kick en Argentina con datos públicos, cada 2 minutos. Página actualizada el {hoy.strftime('%d/%m/%Y')}.</footer>
</div></body></html>"""

os.makedirs(os.path.join(SITIO, "p"), exist_ok=True)
urls = [URL, URL + "p/"]
nombre = lambda cid: (can.get(cid) or {}).get("nombre", "")

# --- una pagina por canal
for c in ar:
    cid, s = c["id"], slugs[c["id"]]
    pos, x = d7.get(cid, (None, {}))
    dias = [(f, res[f][cid]) for f in fechas if cid in res.get(f, {})]
    progs = sorted([p for p in pr.get("d30", []) if p.get("cid") == cid and p.get("min", 0) / max(1, p.get("emisiones", 1)) <= 720], key=lambda p: -p.get("hv", 0))[:6]
    r = rec.get(cid, 0)
    desc = (f"{c['nombre']}: récord de {miles(r)} espectadores en vivo" + (f", {miles(x.get('prom'))} en promedio y {K(x.get('hv'))} de horas vistas en los últimos 7 días" if x else "")
            + ". Audiencia del streaming argentino actualizada todos los días.")
    cuerpo = f"""<div class="cab">{f'<img class="av" src="{e(c.get("imagen"))}" alt="">' if c.get("imagen") else ""}<div><div class="sub">{e(c.get('cat'))}</div>
<h1 style="margin:2px 0">Audiencia de {e(c['nombre'])}</h1></div></div>
<p class="sub">Cuánta gente mira los vivos de {e(c['nombre'])}: récord, promedio, horas vistas y sus programas más vistos.</p>
<div class="tiles"><div class="t"><span>Récord en vivo</span><b>{K(r)}</b></div><div class="t"><span>Puesto (7 días)</span><b>{f'#{pos}' if pos else '—'}</b></div>
<div class="t"><span>Promedio (7 días)</span><b>{K(x.get('prom')) if x else '—'}</b></div><div class="t"><span>Horas vistas (7 días)</span><b>{K(x.get('hv')) if x else '—'}</b></div></div>
{('<h2>Sus programas más vistos</h2><div class="l">' + "".join(f'<div class="f"><span>{e(p.get("prog"))}<small>{p.get("emisiones")} {"emisión" if p.get("emisiones") == 1 else "emisiones"} en 30 días</small></span><b>{K(p.get("hv"))} h</b></div>' for p in progs) + "</div>") if progs else ""}
{('<h2>Pico de cada día</h2><div class="l">' + "".join(f'<div class="f"><span>{f[8:10]}/{f[5:7]}</span><b>{miles(d.get("pico"))}</b></div>' for f, d in reversed(dias)) + "</div>") if dias else ""}
<div class="cta"><a class="btn" href="{URL}#/canal/{cid}">Ver {e(c['nombre'])} en vivo ahora</a></div>"""
    with open(os.path.join(SITIO, "p", s + ".html"), "w", encoding="utf-8") as f:
        f.write(pagina(f"p/{s}.html", f"Audiencia de {c['nombre']} en vivo: récord y ranking | RatingStream", desc, cuerpo, c.get("imagen"), cta=False))
    urls.append(f"{URL}p/{s}.html")

# --- una pagina por programa
psl = set()
for p in sorted([p for p in pr.get("d30", []) if p.get("min", 0) / max(1, p.get("emisiones", 1)) <= 720 and p.get("cid") in can], key=lambda p: -p.get("hv", 0))[:120]:
    s = "programa-" + slug(p.get("prog"))
    if s in psl: continue
    psl.add(s)
    desc = f"Rating de «{p.get('prog')}» ({nombre(p['cid'])}): {miles(p.get('prom'))} espectadores en promedio, pico de {miles(p.get('pico'))} y {K(p.get('hv'))} de horas vistas en 30 días."
    cuerpo = f"""<div class="sub" style="margin-top:18px">{e(nombre(p['cid']))}</div><h1 style="margin-top:4px">Rating de {e(p.get('prog'))}</h1>
<p class="sub">Cuánta gente mira el programa en vivo, según las mediciones de RatingStream de los últimos 30 días.</p>
<div class="tiles"><div class="t"><span>Promedio</span><b>{K(p.get('prom'))}</b></div><div class="t"><span>Pico</span><b>{K(p.get('pico'))}</b></div>
<div class="t"><span>Horas vistas</span><b>{K(p.get('hv'))}</b></div><div class="t"><span>Emisiones</span><b>{p.get('emisiones')}</b></div></div>
{f'<div class="cta"><a class="btn g" href="{URL}p/{slugs[p["cid"]]}.html">Más de {e(nombre(p["cid"]))}</a></div>' if p["cid"] in slugs else ""}"""
    with open(os.path.join(SITIO, "p", s + ".html"), "w", encoding="utf-8") as f:
        f.write(pagina(f"p/{s}.html", f"Rating de {p.get('prog')} ({nombre(p['cid'])}): audiencia en vivo | RatingStream", desc, cuerpo))
    urls.append(f"{URL}p/{s}.html")

# --- indice
filas = "".join(f'<a class="f" href="{slugs[c["id"]]}.html"><span>{e(c["nombre"])}<small>{e(c.get("cat"))}</small></span><b>{K(d7.get(c["id"], (0, {}))[1].get("hv")) + " h" if c["id"] in d7 else K(rec.get(c["id"])) }</b></a>' for c in ar)
cuerpo = f"""<h1>Ranking de audiencia del streaming argentino</h1><p class="sub">Los canales de streaming, televisión, radio y noticias que transmiten en vivo, ordenados por horas vistas en los últimos 7 días.</p>
<div class="l">{filas}</div>"""
with open(os.path.join(SITIO, "p", "index.html"), "w", encoding="utf-8") as f:
    f.write(pagina("p/", "Ranking de audiencia del streaming en Argentina | RatingStream",
                   "Ranking de los canales de streaming más vistos de Argentina: LUZU, OLGA, Carajo, Gelatina, TN y más. Horas vistas, récords y programas, actualizado todos los días.", cuerpo))

with open(os.path.join(SITIO, "sitemap.xml"), "w", encoding="utf-8") as f:
    f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
            "".join(f"<url><loc>{u}</loc><lastmod>{hoy.strftime('%Y-%m-%d')}</lastmod></url>\n" for u in urls) + "</urlset>\n")
with open(os.path.join(SITIO, "robots.txt"), "w", encoding="utf-8") as f:
    f.write(f"User-agent: *\nAllow: /\nSitemap: {URL}sitemap.xml\n")
print(len(ar), "canales,", len(psl), "programas")
