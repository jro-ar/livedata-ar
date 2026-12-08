"""Prueba de todas las pantallas de RatingStream en un celular simulado.
Abre cada seccion y revisa: errores de programa, textos rotos (NaN, undefined), pantalla vacia y contenido que se sale de la pantalla.
Uso: python3 humo.py <url_base> [carpeta_de_datos_local]"""
import asyncio, json, os, re, sys
from playwright.async_api import async_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8010/"
LOCAL = sys.argv[2] if len(sys.argv) > 2 else ""      # si se pasa, usa datos locales (?datos=)
RUTAS = ["dash", "en-vivo", "grilla", "ranking", "comparador", "comparar/UCj6PcyLvpnIRT_2W_mwa9Aw/UCFgk2Q2mVO1BklRQhSv6p0w", "programas", "audiencia", "real", "marcas", "politica",
         "momentos", "informe", "multi", "duelo", "franjas", "invitados", "pronostico", "nota", "placas", "podios", "tendencias",
         "categorias", "finalizados", "pizarra", "contenido", "videos", "vistas", "suscriptores", "explorar", "favoritos",
         "notificaciones", "pedir", "medimos", "clubes", "musica", "interaccion", "indice", "noches", "canal/UCTHaNTsP7hsVgBxARZTuajw", "canal/UCj6PcyLvpnIRT_2W_mwa9Aw"]
if os.environ.get("RUTAS"): RUTAS = os.environ["RUTAS"].split(",")
ROTOS = ["NaN", "undefined", "Infinity", "[object Object]", "null%"]

FOTO = """() => { const v = document.querySelector('#vista'); if (!v) return '';
  return v.innerHTML.length + '|' + v.innerText + '|' + [...v.querySelectorAll('canvas')].map(c => { try { return c.toDataURL().length } catch (e) { return 0 } }).join(',') }"""

async def probar_botones(pg, url, tag, problemas):
    """Toca cada menú de elegir y cada pestaña de la pantalla y verifica que algo cambie (datos, textos o gráfico)."""
    try:
        n_sel = await pg.evaluate("document.querySelectorAll('#vista select').length")
        for i in range(min(n_sel, 4)):
            opts = await pg.evaluate(f"[...document.querySelectorAll('#vista select')[{i}].options].map(o=>o.value)")
            cur = await pg.evaluate(f"document.querySelectorAll('#vista select')[{i}].value")
            otros_sel = await pg.evaluate("[...document.querySelectorAll('#vista select')].map(s=>s.value)")
            for o in [x for x in opts if x != cur and x not in otros_sel][:2]:
                antes = await pg.evaluate(FOTO)
                await pg.evaluate(f"(()=>{{const s=document.querySelectorAll('#vista select')[{i}];s.value={json.dumps(o)};s.dispatchEvent(new Event('change',{{bubbles:true}}))}})()")
                await pg.wait_for_timeout(1500)
                if await pg.evaluate(FOTO) == antes: problemas.append(f"{tag}: elegir '{o}' en un menú no cambia nada")
                await pg.goto(url); await pg.wait_for_timeout(1500)
        n_tab = await pg.evaluate("document.querySelectorAll('#vista .pestanas button').length")
        for i in range(min(n_tab, 6)):
            if await pg.evaluate(f"document.querySelectorAll('#vista .pestanas button')[{i}].classList.contains('activo')"): continue
            antes = await pg.evaluate(FOTO)
            nom = await pg.evaluate(f"document.querySelectorAll('#vista .pestanas button')[{i}].textContent")
            await pg.evaluate(f"document.querySelectorAll('#vista .pestanas button')[{i}].click()"); await pg.wait_for_timeout(1500)
            if await pg.evaluate(FOTO) == antes: problemas.append(f"{tag}: la pestaña '{nom}' no cambia nada")
            await pg.goto(url); await pg.wait_for_timeout(1500)
    except Exception as e:
        problemas.append(f"{tag}: falló la prueba de botones: {str(e)[:120]}")

async def main():
    problemas = []
    async with async_playwright() as p:
        exe = os.environ.get("CHROME")
        b = await p.chromium.launch(executable_path=exe, args=["--no-sandbox"]) if exe else await p.chromium.launch(args=["--no-sandbox"])
        for ancho, alto, movil in [(390, 844, True), (1400, 900, False)]:
            ctx = await b.new_context(viewport={"width": ancho, "height": alto}, is_mobile=movil, has_touch=movil)
            pg = await ctx.new_page()
            if os.environ.get("RUTEO"):
                exec(open(os.environ["RUTEO"]).read(), globals())
                await pg.route("**/*", ruteo)  # noqa: F821  (definido en el archivo de ruteo local)
            errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
            pg.on("console", lambda m: m.type == "error" and "Failed to load resource" not in m.text and errs.append(m.text[:200]))
            q = f"?datos={LOCAL}" if LOCAL else ""
            await pg.goto(f"{BASE}{q}#/dash"); await pg.wait_for_timeout(2500)
            for r in RUTAS:
                errs.clear()
                await pg.goto(f"{BASE}{q}#/{r}"); await pg.wait_for_timeout(2500)
                info = await pg.evaluate("""() => { const v = document.querySelector('#vista'); return {
                    txt: v ? v.innerText : '', ancho: document.documentElement.scrollWidth, vw: innerWidth } }""")
                tag = f"[{ancho}px] #{r}"
                for e in errs: problemas.append(f"{tag}: error de programa: {e}")
                for x in ROTOS:
                    if re.search(r"(?<![A-Za-zÁ-ú])" + re.escape(x) + r"(?![A-Za-zÁ-ú])", info["txt"]): problemas.append(f"{tag}: aparece el texto roto '{x}'")
                if len(info["txt"].strip()) < 40: problemas.append(f"{tag}: la pantalla quedo casi vacia")
                if info["ancho"] > info["vw"] + 2: problemas.append(f"{tag}: el contenido se sale de la pantalla ({info['ancho']} > {info['vw']})")
                print(tag, "ok" if not any(pp.startswith(tag) for pp in problemas) else "PROBLEMA", flush=True)
                if movil: await probar_botones(pg, f"{BASE}{q}#/{r}", tag, problemas)
            await ctx.close()
        await b.close()
    with open("humo.json", "w", encoding="utf-8") as f: json.dump({"ok": not problemas, "problemas": problemas}, f, ensure_ascii=False, indent=1)
    print(json.dumps(problemas, ensure_ascii=False, indent=1))
    sys.exit(1 if problemas else 0)

try:
    asyncio.run(main())
except SystemExit: raise
except Exception as e:
    import traceback; traceback.print_exc()
    with open("humo.json", "w", encoding="utf-8") as f: json.dump({"ok": False, "problemas": [f"La prueba de pantallas falló al arrancar: {type(e).__name__}: {str(e)[:300]}"]}, f, ensure_ascii=False)
    sys.exit(1)
