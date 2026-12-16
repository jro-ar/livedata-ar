"""Cambia el ícono de la app según la fecha: del 1 de diciembre al 6 de enero, el del gorrito de Papá Noel.
Lo corre todos los días el workflow fiestas.yml; si no hay nada que cambiar, no toca nada."""
import json, os, re
from datetime import datetime, timedelta, timezone

RAIZ = os.path.dirname(os.path.abspath(__file__))
h = datetime.now(timezone.utc) - timedelta(hours=3)
navidad = h.month == 12 or (h.month == 1 and h.day <= 6)
pre = "icono-navidad" if navidad else "icono"

man_p = os.path.join(RAIZ, "manifest.json")
man = json.load(open(man_p, encoding="utf-8"))
man["icons"] = [{"src": f"{pre}-192.png", "sizes": "192x192", "type": "image/png"},
                {"src": f"{pre}-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable"},
                {"src": f"{pre}.svg", "sizes": "any", "type": "image/svg+xml"}]
json.dump(man, open(man_p, "w", encoding="utf-8"), ensure_ascii=False)

idx_p = os.path.join(RAIZ, "index.html")
s = open(idx_p, encoding="utf-8").read()
s = re.sub(r'<link rel="icon" href="[^"]+" type="image/svg\+xml">', f'<link rel="icon" href="{pre}.svg" type="image/svg+xml">', s)
s = re.sub(r'<link rel="apple-touch-icon" href="[^"]+">', f'<link rel="apple-touch-icon" href="{pre}-180.png">', s)
open(idx_p, "w", encoding="utf-8").write(s)
print("ícono:", pre)
