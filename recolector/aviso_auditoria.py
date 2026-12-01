"""Junta el resultado del revisor de datos y de la prueba de pantallas, avisa al celular y deja el informe."""
import json, os, sys, urllib.request
from datetime import datetime, timezone, timedelta

AR = timezone(timedelta(hours=-3))
TOPICO = "vivosar-377c0f4512c7"
def leer(p):
    try: return json.load(open(p, encoding="utf-8"))
    except Exception: return None

datos = leer("d/auditoria.json") or {"ok": False, "fallas": ["El revisor de datos no pudo correr"], "avisos": []}
pant = leer("humo.json") or {"ok": False, "problemas": ["La prueba de pantallas no pudo correr"]}
fallas = list(datos.get("fallas", [])) + list(pant.get("problemas", []))
run = f"https://github.com/{os.environ.get('GITHUB_REPOSITORY','')}/actions/runs/{os.environ.get('GITHUB_RUN_ID','')}"
informe = {"iso": datetime.now(AR).strftime("%Y-%m-%d %H:%M"), "ok": not fallas, "fallas": fallas, "avisos": datos.get("avisos", []), "run": run}
os.makedirs("informe", exist_ok=True)
json.dump(informe, open("informe/auditoria.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)

def avisar(titulo, cuerpo, prioridad="default"):
    req = urllib.request.Request(f"https://ntfy.sh/{TOPICO}", data=cuerpo.encode("utf-8"), method="POST",
                                 headers={"Title": titulo.encode("utf-8"), "Priority": prioridad, "Click": run})
    try: urllib.request.urlopen(req, timeout=20)
    except Exception as e: print("no se pudo avisar:", e)

hora = datetime.now(timezone.utc).hour
if os.environ.get("PRUEBA"): print("(prueba: sin aviso al celular)")
elif fallas:
    avisar(f"RatingStream: {len(fallas)} problema(s) detectado(s)", "\n".join("• " + f for f in fallas[:8]), "high")
elif os.environ.get("EVENTO") == "schedule" and hora == 12:
    avisar("RatingStream: control diario OK", "Datos y pantallas revisados: todo funciona bien.", "low")
print(json.dumps(informe, ensure_ascii=False, indent=1))
