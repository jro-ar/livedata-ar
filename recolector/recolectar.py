#!/usr/bin/env python3
"""
Recolector de VivosAR.
- Cada 2 minutos actualiza los espectadores de los vivos argentinos.
- Cada 10 minutos revisa todos los canales seguidos (Argentina y otros 15 paises) y guarda la muestra.
- Cada 30 minutos (Argentina) / 2 horas (resto) busca vivos nuevos en YouTube y suma los canales solos.
- Cada 6 horas actualiza suscriptores, visualizaciones, videos y ultimos videos/shorts.
Todo se guarda en la carpeta "datos" (rama "datos" del repositorio). No usa claves.
"""
import json, os, re, sys, time, subprocess, traceback, unicodedata, urllib.request
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone

AR = timezone(timedelta(hours=-3))
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATOS = os.environ.get("DATOS_DIR", os.path.join(RAIZ, "datos"))
CANALES_CFG = os.path.join(RAIZ, "canales.json")
EXCLUIDOS_CFG = os.path.join(RAIZ, "excluidos.json")

# Regla de Jorge: en Streaming y Streamers el mínimo de 5.000 suscriptores no tiene excepciones.
SIN_EXCEPCION_5K = ("Streaming", "Streamers")

def excluidos():
    """Canales que Jorge pidio sacar: no se miden ni se vuelven a sumar solos."""
    try: return {e["id"] for e in json.load(open(EXCLUIDOS_CFG, encoding="utf-8")) if e.get("id")}
    except Exception: return set()
VERSION_DATOS = "3"
DIAS_GUARDADOS = 35
FINALIZADOS_MAX = 4000
TICK_MIN = 2            # actualizacion rapida (Argentina)
MUESTRA_MIN = 10        # muestra completa
RECIENTE_HORAS = 12
NTFY = "https://ntfy.sh"
TOPICO_CFG = "vivosar-cfg-904bb5d3cd2b"      # la app publica aca la lista de favoritos y que avisos quiere
TOPICO_ALERTAS = "vivosar-377c0f4512c7"      # el celular de Jorge (app ntfy) escucha este tema
TOPICO_USUARIOS = "ratingstream-u-7f3a91c2e5"  # cada celular publica aca sus favoritos y alertas a medida (con su propio tema de avisos)
SITIO = "https://jro-ar.github.io/livedata-ar/"
TOPICO_RESUMEN = "ratingstream-resumen"        # tema publico: cualquiera se suscribe y recibe el resumen de la manana y el informe semanal
MAX_CANALES_PAIS = 45   # canales seguidos por pais (fuera de Argentina)
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
CLIENTE = {"clientName": "WEB", "clientVersion": "2.20251120.01.00", "hl": "en", "gl": "AR", "timeZone": "America/Argentina/Buenos_Aires"}
P_STREAMS = "EgdzdHJlYW1z8gYECgJ6AA%3D%3D"
P_BUSCAR_CANAL = "EgIQAg%3D%3D"
P_BUSCAR_VIVO = "EgJAAQ%3D%3D"
P_BUSCAR_MES = "EgIIBA%3D%3D"     # videos subidos este mes

Q_ES = ["en vivo", "en directo", "noticias en vivo", "radio en vivo", "stream en vivo", "tv en vivo", "futbol en vivo", "en vivo hoy"]
Q_EN = ["live", "live news", "live stream", "24/7 live", "radio live", "live now"]
Q_PT = ["ao vivo", "notícias ao vivo", "rádio ao vivo", "live ao vivo", "futebol ao vivo"]
PAISES = {
    "AR": {"nombre": "Argentina", "en": "Argentina", "hl": "es", "q": ["en vivo", "en vivo argentina", "streaming argentina", "stream en vivo", "radio en vivo", "fm en vivo",
           "noticias en vivo", "canal en vivo", "tv en vivo argentina", "futbol argentino en vivo", "en directo argentina", "programa en vivo", "aire en vivo",
           "vivo hoy", "en vivo buenos aires", "en vivo cordoba", "en vivo rosario", "en vivo mendoza", "en vivo santa fe", "en vivo tucuman", "en vivo la plata",
           "en vivo mar del plata", "en vivo salta", "en vivo neuquen", "radio argentina", "stream", "envivo", "live argentina", "podcast en vivo", "streaming en vivo",
           "canal de streaming", "en vivo futbol", "en vivo politica", "en vivo musica", "en vivo humor"]},
    "CO": {"nombre": "Colombia", "en": "Colombia", "hl": "es", "q": Q_ES},
    "BR": {"nombre": "Brasil", "en": "Brazil", "hl": "pt", "q": Q_PT},
    "ES": {"nombre": "España", "en": "Spain", "hl": "es", "q": Q_ES},
    "US": {"nombre": "Estados Unidos", "en": "United States", "hl": "en", "q": Q_EN},
    "MX": {"nombre": "México", "en": "Mexico", "hl": "es", "q": Q_ES},
    "CL": {"nombre": "Chile", "en": "Chile", "hl": "es", "q": Q_ES},
    "PE": {"nombre": "Perú", "en": "Peru", "hl": "es", "q": Q_ES},
    "GB": {"nombre": "Reino Unido", "en": "United Kingdom", "hl": "en", "q": Q_EN},
    "IN": {"nombre": "India", "en": "India", "hl": "en", "q": Q_EN},
    "UY": {"nombre": "Uruguay", "en": "Uruguay", "hl": "es", "q": Q_ES},
    "PY": {"nombre": "Paraguay", "en": "Paraguay", "hl": "es", "q": Q_ES},
    "BO": {"nombre": "Bolivia", "en": "Bolivia", "hl": "es", "q": Q_ES},
    "CA": {"nombre": "Canadá", "en": "Canada", "hl": "en", "q": Q_EN},
    "DO": {"nombre": "República Dominicana", "en": "Dominican Republic", "hl": "es", "q": Q_ES},
    "EC": {"nombre": "Ecuador", "en": "Ecuador", "hl": "es", "q": Q_ES},
}
EN_A_ISO = {v["en"]: k for k, v in PAISES.items()}
CATEGORIAS = ["Televisión", "Canales de noticias", "Streaming", "Streamers", "Radios AM", "Radios FM", "Noticias y Política", "Streaming político", "Streaming deportivo", "Deportes", "Música", "Gaming y Esports", "Entretenimiento",
              "Contenido Infantil", "Gobierno e Institucional", "Creadores de contenido", "Educación y Aprendizaje", "Tecnología",
              "Naturaleza y Animales", "Economía y Finanzas", "Religioso y Espiritual", "Marcas y Empresas", "Otros / Especializados"]

def log(*a):
    print(datetime.now(AR).strftime("%H:%M:%S"), *a, flush=True)

# ---------------------------------------------------------------- red
def http(url, data=None, intentos=3, timeout=25):
    ult = None
    for i in range(intentos):
        try:
            h = {"User-Agent": UA, "Accept-Language": "en-US,en;q=0.9", "Cookie": "CONSENT=YES+cb; SOCS=CAI; PREF=hl=en&gl=AR"}
            body = None
            if data is not None:
                body = json.dumps(data).encode()
                h.update({"Content-Type": "application/json", "Origin": "https://www.youtube.com",
                          "X-Youtube-Client-Name": "1", "X-Youtube-Client-Version": CLIENTE["clientVersion"]})
            req = urllib.request.Request(url, data=body, headers=h)
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.read().decode("utf-8", "replace")
        except Exception as e:
            ult = e
            if "404" in str(e): break
            time.sleep(1.5 * (i + 1))
    raise ult

def yt(endpoint, gl=None, hl=None, **campos):
    cli = dict(CLIENTE)
    if gl: cli["gl"] = gl
    if hl: cli["hl"] = hl
    cuerpo = {"context": {"client": cli}}
    cuerpo.update(campos)
    return json.loads(http(f"https://www.youtube.com/youtubei/v1/{endpoint}?prettyPrint=false", cuerpo))

# ---------------------------------------------------------------- utilidades
def recorrer(o):
    pila = [o]
    while pila:
        x = pila.pop()
        if isinstance(x, dict):
            yield x; pila.extend(x.values())
        elif isinstance(x, list):
            pila.extend(x)

def texto(t):
    if t is None: return ""
    if isinstance(t, str): return t
    if "simpleText" in t: return t["simpleText"]
    if "runs" in t: return "".join(r.get("text", "") for r in t["runs"])
    if "content" in t: return t["content"]
    return ""

def numero(s):
    if s is None: return None
    s = str(s).replace(" ", " ").strip()
    m = re.search(r"([\d][\d,\.]*)\s*([KMB])?\b", s, re.I)
    if not m: return None
    num, suf = m.group(1), (m.group(2) or "").upper()
    if suf:
        try: return int(float(num.replace(",", "")) * {"K": 1e3, "M": 1e6, "B": 1e9}[suf])
        except ValueError: return None
    d = re.sub(r"[^\d]", "", num)
    return int(d) if d else None

def norm(t):
    t = unicodedata.normalize("NFKD", t or "").encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]", "", t)

def leer(nombre, defecto):
    try:
        with open(os.path.join(DATOS, nombre), encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return defecto

def escribir(nombre, obj):
    p = os.path.join(DATOS, nombre)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p + ".tmp", "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, separators=(",", ":"))
    os.replace(p + ".tmp", p)

def ahora_ar(): return datetime.now(AR)
def fecha(dt): return dt.strftime("%Y-%m-%d")
def tmin_ahora(): return int(time.time() // 60)

def inicio_desde_texto(s, tmin):
    """'Started streaming 2 hours ago' / 'Started streaming on Oct 30, 2026' -> minuto epoch aproximado."""
    if not s: return None
    m = re.search(r"(\d+)\s+(second|minute|hour|day|week|month|year)s? ago", s)
    if m:
        n = int(m.group(1)); u = m.group(2)
        mult = {"second": 1 / 60, "minute": 1, "hour": 60, "day": 1440, "week": 10080, "month": 43200, "year": 525600}[u]
        return int(tmin - n * mult)
    m = re.search(r"on ([A-Z][a-z]{2} \d{1,2}, \d{4})", s)
    if m:
        try:
            d = datetime.strptime(m.group(1), "%b %d, %Y").replace(tzinfo=AR)
            return int(d.timestamp() // 60)
        except ValueError:
            return None
    return None

# ---------------------------------------------------------------- YouTube
def resolver_handle(handle):
    try:
        r = yt("navigation/resolve_url", url=f"https://www.youtube.com/{handle}")
        cid = r.get("endpoint", {}).get("browseEndpoint", {}).get("browseId")
        return cid if cid and cid.startswith("UC") else None
    except Exception:
        return None

def buscar_por_nombre(nombre):
    n = norm(nombre)
    for params, clave in ((P_BUSCAR_VIVO, "videoRenderer"), (P_BUSCAR_CANAL, "channelRenderer")):
        try: r = yt("search", query=nombre, params=params)
        except Exception: continue
        for d in recorrer(r):
            x = d.get(clave)
            if not x: continue
            if clave == "channelRenderer":
                if norm(texto(x.get("title"))) == n: return x.get("channelId")
            else:
                owner = x.get("ownerText") or x.get("longBylineText") or {}
                if norm(texto(owner)) == n:
                    for run in owner.get("runs", []):
                        cid = run.get("navigationEndpoint", {}).get("browseEndpoint", {}).get("browseId")
                        if cid: return cid
    return None

def info_canal(cid):
    r = yt("browse", browseId=cid, params=P_STREAMS)
    out = {"id": cid}
    md = r.get("metadata", {}).get("channelMetadataRenderer", {})
    if md:
        out["nombre"] = md.get("title")
        th = md.get("avatar", {}).get("thumbnails", [])
        if th: out["imagen"] = re.sub(r"=s\d+-", "=s88-", th[-1]["url"])
        out["handle"] = (md.get("vanityChannelUrl") or "").rsplit("/", 1)[-1] or None
        out["texto"] = ((md.get("keywords") or "") + " " + (md.get("description") or ""))[:600]
    hs = json.dumps(r.get("header", {}))
    out["verificado"] = "CHECK_CIRCLE" in hs or "BADGE_STYLE_TYPE_VERIFIED" in hs
    m = re.search(r'"([\d\.,]+[KMB]?) subscribers"', hs)
    if m: out["subs"] = numero(m.group(1))
    for tok in re.findall(r'"token": "([^"]+)"', hs)[:2]:
        try: r2 = yt("browse", continuation=tok)
        except Exception: continue
        for d in recorrer(r2):
            a = d.get("aboutChannelViewModel")
            if a:
                out["subs"] = numero(a.get("subscriberCountText")) or out.get("subs")
                out["vistas"] = numero(a.get("viewCountText"))
                out["videos"] = numero(a.get("videoCountText"))
                out["pais_en"] = a.get("country")
                return out
    return out

PROXIMOS_VISTOS = {}   # cid -> [(vid, titulo)] de transmisiones anunciadas (Upcoming)

def vivos_del_canal(cid):
    r = yt("browse", browseId=cid, params=P_STREAMS)
    vistos, res = set(), []
    prox = []
    for d in recorrer(r):
        for k in ("videoRenderer", "gridVideoRenderer", "lockupViewModel"):
            x = d.get(k)
            if x and ('"UPCOMING"' in (s := json.dumps(x)) or '"Upcoming"' in s):
                vid = x.get("videoId") or x.get("contentId")
                tit = texto(x.get("title")) if k != "lockupViewModel" else next((texto(y["lockupMetadataViewModel"].get("title")) for y in recorrer(x) if "lockupMetadataViewModel" in y), "")
                if vid and vid not in [p[0] for p in prox]: prox.append((vid, tit))
    PROXIMOS_VISTOS[cid] = prox[:5]
    for d in recorrer(r):
        vr = d.get("videoRenderer") or d.get("gridVideoRenderer")
        if vr and vr.get("videoId"):
            s = json.dumps(vr)
            vivo = ("BADGE_STYLE_TYPE_LIVE_NOW" in s) or ('"style": "LIVE"' in s) or (" watching" in texto(vr.get("viewCountText")))
            if vivo and "UPCOMING" not in s and vr["videoId"] not in vistos:
                vistos.add(vr["videoId"])
                res.append({"vid": vr["videoId"], "titulo": texto(vr.get("title")), "aprox": numero(texto(vr.get("viewCountText")))})
            continue
        lv = d.get("lockupViewModel")
        if lv and lv.get("contentId") and lv.get("contentType", "").endswith("VIDEO"):
            s = json.dumps(lv)
            if (" watching" in s or '"LIVE"' in s) and "UPCOMING" not in s and lv["contentId"] not in vistos:
                vistos.add(lv["contentId"])
                tit = ""
                for x in recorrer(lv):
                    if "lockupMetadataViewModel" in x:
                        tit = texto(x["lockupMetadataViewModel"].get("title")); break
                m = re.search(r'"([\d\.,]+[KMB]?) watching', s)
                res.append({"vid": lv["contentId"], "titulo": tit, "aprox": numero(m.group(1)) if m else None})
    return res

def detalle_vivo(vid):
    r = yt("updated_metadata", videoId=vid)
    out = {"vivo": None, "viewers": None, "titulo": None, "fecha_txt": None}
    for d in recorrer(r):
        v = d.get("videoViewCountRenderer")
        if v:
            out["vivo"] = bool(v.get("isLive"))
            out["viewers"] = numero(v.get("originalViewCount")) or numero(texto(v.get("viewCount")))
        if "updateTitleAction" in d:
            out["titulo"] = texto(d["updateTitleAction"].get("title"))
        if "updateDateTextAction" in d:
            out["fecha_txt"] = texto(d["updateDateTextAction"].get("dateText"))
    return out

def megustas(vid, con_chat=False):
    t = json.dumps(yt("next", videoId=vid))
    m = re.search(r"along with ([\d,]+) other", t)
    mg = int(m.group(1).replace(",", "")) if m else None
    if not con_chat: return mg
    c = re.search(r'"reloadContinuationData":\s*\{"continuation":\s*"([^"]+)"', t)
    return mg, (c.group(1) if c else None)

def ritmo_chat(cont, desde_ms=0):
    """Mensajes por minuto del chat (estimado con el ultimo tramo) y los textos nuevos desde desde_ms."""
    r = yt("live_chat/get_live_chat", continuation=cont)
    msgs = []
    for d in recorrer(r):
        m = d.get("liveChatTextMessageRenderer")
        if m and m.get("timestampUsec"):
            msgs.append((int(m["timestampUsec"]) // 1000, texto(m.get("message"))))
    msgs.sort()
    ts = [x[0] for x in msgs]
    nuevos = [tx for t0, tx in msgs if t0 > desde_ms and tx]
    ult = ts[-1] if ts else desde_ms
    if len(ts) < 3: return 0.0, nuevos, ult
    span = (ts[-1] - ts[0]) / 60000
    if time.time() * 1000 - ts[-1] > 10 * 60000: return 0.0, nuevos, ult      # hace mas de 10 min que nadie escribe
    return round(len(ts) / max(span, 0.5), 1), nuevos, ult

def buscar_vivos(q, gl, paginas=1):
    """Busqueda de transmisiones en vivo: devuelve (canal, nombre, video, titulo, espectadores)."""
    out, token = [], None
    for _ in range(paginas):
        try:
            r = yt("search", gl=gl, continuation=token) if token else yt("search", gl=gl, query=q, params=P_BUSCAR_VIVO)
        except Exception:
            break
        token = None
        for d in recorrer(r):
            if "continuationCommand" in d and d["continuationCommand"].get("token"):
                token = d["continuationCommand"]["token"]
            vr = d.get("videoRenderer")
            if not vr: continue
            vc = texto(vr.get("viewCountText"))
            if " watching" not in vc: continue
            owner = vr.get("ownerText") or vr.get("longBylineText") or {}
            cid = None
            for run in owner.get("runs", []):
                cid = run.get("navigationEndpoint", {}).get("browseEndpoint", {}).get("browseId") or cid
            if cid:
                out.append({"cid": cid, "nombre": texto(owner), "vid": vr.get("videoId"), "titulo": texto(vr.get("title")), "viewers": numero(vc) or 0})
        if not token: break
    return out

def rss(cid):
    txt = http(f"https://www.youtube.com/feeds/videos.xml?channel_id={cid}")
    ns = {"a": "http://www.w3.org/2005/Atom", "m": "http://search.yahoo.com/mrss/", "y": "http://www.youtube.com/xml/schemas/2015"}
    root = ET.fromstring(txt)
    out = []
    for e in root.findall("a:entry", ns):
        vid = e.findtext("y:videoId", namespaces=ns)
        link = e.find("a:link", ns)
        st = e.find("m:group/m:community/m:statistics", ns)
        out.append({"vid": vid, "cid": cid, "titulo": e.findtext("a:title", namespaces=ns),
                    "publicado": e.findtext("a:published", namespaces=ns),
                    "short": bool(link is not None and "/shorts/" in (link.get("href") or "")),
                    "vistas": int(st.get("views")) if st is not None and st.get("views") else None})
    return out

# ---------------------------------------------------------------- canales
def cat_adivinada(nombre, texto="", pais=None, titulos=""):
    """Categoria segun el nombre del canal, su descripcion y lo que transmite."""
    n = norm(nombre)
    t = " " + unicodedata.normalize("NFKD", (texto or "") + " " + (titulos or "")).encode("ascii", "ignore").decode().lower() + " "
    if re.search(r"hipodromo|turf|espn|tyc|tnt ?sports|fox ?sports|clubatletico|^liga|afa|asociacion|federacion", n): return "Deportes"
    if re.search(r"loteria|quiniela|iglesia|ministerios?cristian|pastor|profeta|prophet|paranormal|ufo|ovni", n): return "Otros / Especializados"
    if re.search(r"municipio|municipalidad", n): return "Gobierno e Institucional"
    if re.search(r"radio|fm\d|\d{2,3}fm|am\d{3}|fm$|^fm", n): return "Radio"
    if re.search(r"kids|infantil|nino|plimplim|toddler|cocomelon|cartoon", n): return "Contenido Infantil"
    if re.search(r"senado|diputados|congreso|gobierno|presidencia|casarosada|municipalidad|legislatura|concejo|ministerio", n): return "Gobierno e Institucional"
    if re.search(r"noticias|news|diario|periodico|informa", n): return "Noticias y Política"
    if re.search(r"sport|deport|futbol|esporte|racing|boca|river|liga|gol|hincha|xeneize|millonari|tripero|quemero|cicl", n): return "Streaming deportivo"
    if re.search(r"gaming|gamer|games|juegos|minecraft|fortnite|roblox", n): return "Gaming y Esports"
    if re.search(r"stream|podcast", n): return "Streaming"
    if re.search(r"music|musica|hits|cumbia|folklore", n): return "Música"
    if re.search(r"tv$|^tv|canal|television|telefe|trece", n): return "Televisión"
    # por descripcion y titulos de sus vivos
    reglas = [("Radio", r" radio | fm | am \d| emisora"), ("Gaming y Esports", r" gaming| gamer| videojuego| minecraft| fortnite| roblox| gta | twitch| stream de juegos| partida"),
              ("Streaming deportivo", r" futbol| deport| hincha| partido| boca juniors| river plate| racing| independiente| san lorenzo| afa | liga profesional| previa| post partido"),
              ("Streaming político", r" militancia| militante| peronismo| peronista| libertario| kirchnerismo| antikirchner| la libertad avanza| izquierda| derecha| patria| opinion politica"),
              ("Noticias y Política", r" politica| analisis politico| milei| kirchner"),
              ("Noticias y Política", r" noticias| periodismo| periodistico| informativo| actualidad"),
              ("Música", r" musica| cumbia| folklore| cuarteto| rock | banda | recital| dj "),
              ("Televisión", r" canal de television| television abierta| senal | canal \d"),
              ("Contenido Infantil", r" infantil| ninos| para chicos| canciones infantiles"),
              ("Otros / Especializados", r" iglesia| pastor| culto| predica| oracion| loteria| quiniela| sorteo| paranormal| ovni"),
              ("Streaming", r" streaming| stream| podcast| en vivo todos los dias| programa en vivo| charla| entrevista")]
    for cat, rx in reglas:
        if re.search(rx, t): return cat
    return "Streaming" if pais == "AR" else "Otros / Especializados"

CATS_UNIDAS = {"Noticias y Periodismo": "Noticias y Política", "Política y Opinión": "Noticias y Política", "Youtubers": "Creadores de contenido"}

def unir_cats_totales(tc):
    """Junta en 'Noticias y Política' las series viejas de las dos categorias que se unificaron."""
    for f, cats in tc.items():
        for viejo, nuevo in CATS_UNIDAS.items():
            if viejo in cats:
                suma = {t: n for t, n in cats.get(nuevo, [])}
                for t, n in cats.pop(viejo): suma[t] = suma.get(t, 0) + n
                cats[nuevo] = sorted([[t, n] for t, n in suma.items()])
    return tc

def cat_radio(c):
    """Las radios se separan en AM y FM: AM si el nombre o el usuario dicen AM (ej. 'AM 630', 'am870'); si no, FM."""
    t = norm((c.get("nombre") or "") + " " + (c.get("handle") or ""))
    return "Radios AM" if re.search(r"(^|[^a-z])am\s?\d{3,4}|\d{3,4}\s?am([^a-z]|$)|(^|[^a-z])am([^a-z]|$)", t) else "Radios FM"

def asegurar_canales():
    cfg = json.load(open(CANALES_CFG, encoding="utf-8"))
    canales = leer("canales.json", {})
    fuera = excluidos()
    if fuera:
        canales = {k: v for k, v in canales.items() if k not in fuera}
        rech = leer("rechazados.json", {}); rech.update({k: "excluido" for k in fuera}); escribir("rechazados.json", rech)
    for c in canales.values():
        if c.get("cat") in CATS_UNIDAS: c["cat"] = CATS_UNIDAS[c["cat"]]
        if c.get("cat") == "Radio": c["cat"] = cat_radio(c)
    pend = leer("pendientes.json", {})
    por_clave = {c.get("cfg_key"): cid for cid, c in canales.items() if c.get("cfg_key")}
    claves = set()
    for c in cfg:
        k = c.get("id") or c.get("handle") or c["nombre"]
        claves.add(k)
        if k in por_clave:
            x = canales[por_clave[k]]; x.update({"cat": c["cat"] if c["cat"] != "Radio" else cat_radio(x), "pais": "AR"})
            if c.get("fijo"): x["fijo"] = True
            else: x.pop("fijo", None)
            if c.get("alias"): x["nombre"] = x["alias"] = c["alias"]
            else: x.pop("alias", None)
            continue
        if pend.get(k) and time.time() - pend[k] < 6 * 3600: continue
        cid = c.get("id") or (resolver_handle(c["handle"]) if c.get("handle") else None)
        if not cid:
            cid = buscar_por_nombre(c["nombre"])
            if cid:
                try: pe = info_canal(cid).get("pais_en")
                except Exception: pe = None
                if pe and pe != "Argentina":
                    log("descartado (es de", pe, "):", c["nombre"]); cid = None
        if not cid:
            pend[k] = time.time(); log("NO ENCONTRADO", c["nombre"]); continue
        pend.pop(k, None)
        x = canales.get(cid, {})
        x.update({"id": cid, "cfg_key": k, "cat": c["cat"], "pais": "AR", "auto": False})
        x.setdefault("nombre", c["nombre"]); x.setdefault("imagen", None)
        if c.get("alias"): x["nombre"] = x["alias"] = c["alias"]
        else: x.pop("alias", None)
        if c.get("fijo"): x["fijo"] = True
        canales[cid] = x
    canales = {k: v for k, v in canales.items() if v.get("auto") or v.get("cfg_key") in claves}
    escribir("pendientes.json", pend)
    return canales

def descubrir(canales, paises):
    """Busca vivos nuevos en los paises indicados y suma los canales cuyo pais coincide."""
    rech = leer("rechazados.json", {})
    tareas = [(q, p) for p in paises for q in PAISES[p]["q"]]
    vistos = {}
    with ThreadPoolExecutor(6) as ex:
        for (q, p), lista in zip(tareas, ex.map(lambda t: buscar_vivos(t[0], t[1], 4 if t[1] == "AR" else 2), tareas)):
            for v in lista:
                e = vistos.setdefault(v["cid"], {"cid": v["cid"], "nombre": v["nombre"], "viewers": 0, "gl": p, "titulo": v.get("titulo") or ""})
                e["viewers"] = max(e["viewers"], v["viewers"])
    nuevos = [e for e in vistos.values() if e["cid"] not in canales and e["cid"] not in rech]
    nuevos.sort(key=lambda e: -e["viewers"])
    def inf(e):
        try: return e, info_canal(e["cid"])
        except Exception: return e, None
    sumados = 0
    with ThreadPoolExecutor(6) as ex:
        for e, i in ex.map(inf, nuevos[:150]):
            if not i: continue
            iso = EN_A_ISO.get(i.get("pais_en") or "")
            if iso and (iso == "AR" or e["viewers"] >= 10):
                canales[e["cid"]] = {"id": e["cid"], "auto": True, "pais": iso, "cat": cat_adivinada(i.get("nombre") or e["nombre"], i.get("texto"), iso, e.get("titulo", "")),
                                     "nombre": i.get("nombre") or e["nombre"], "imagen": i.get("imagen"), "handle": i.get("handle"),
                                     "verificado": i.get("verificado"), "alta": tmin_ahora()}
                sumados += 1
            else:
                rech[e["cid"]] = i.get("pais_en") or "-"
    escribir("rechazados.json", rech)
    log("descubrimiento", ",".join(paises), ":", len(vistos), "canales en vivo vistos,", sumados, "nuevos")

def recortar_paises(canales, records):
    """Fuera de Argentina se siguen solo los canales mas grandes de cada pais."""
    por = {}
    for cid, c in canales.items():
        if c.get("pais") != "AR" and c.get("auto") and not c.get("pedido"):
            por.setdefault(c.get("pais"), []).append(cid)
    for p, ids in por.items():
        if len(ids) <= MAX_CANALES_PAIS: continue
        ids.sort(key=lambda x: -(records.get(x, 0)))
        for cid in ids[MAX_CANALES_PAIS:]:
            if tmin_ahora() - canales[cid].get("alta", 0) > 3 * 1440:
                del canales[cid]

# ---------------------------------------------------------------- estadisticas (cada 6 horas)
def actualizar_estadisticas(canales, hoy, solo=None):
    ids = list(solo) if solo is not None else list(canales)
    log("estadisticas de", len(ids), "canales")
    titulos_vivos = {}
    for f in leer("finalizados.json", [])[:3000]: titulos_vivos.setdefault(f["cid"], []).append(f.get("titulo") or "")
    for a in leer("activos.json", {}).values(): titulos_vivos.setdefault(a["cid"], []).append(a.get("titulo") or "")
    stats = leer(f"stats/{hoy}.json", {})
    def uno(cid):
        try: return cid, info_canal(cid)
        except Exception: return cid, None
    with ThreadPoolExecutor(8) as ex:
        for cid, inf in ex.map(uno, ids):
            if not inf:
                stats.setdefault(cid, {}); continue
            c = canales[cid]
            for k in ("nombre", "imagen", "verificado", "handle"):
                if inf.get(k) is not None and not (k == "nombre" and c.get("alias")): c[k] = inf[k]
            if c.get("auto"):
                c["cat"] = cat_adivinada(c.get("nombre") or "", inf.get("texto"), c.get("pais"), " ".join(titulos_vivos.get(cid, [])))
            stats[cid] = {k: inf.get(k) for k in ("subs", "vistas", "videos")}
            # Regla de Jorge: solo se muestran canales de 5.000 suscriptores o más (salvo los que él pidió: «fijo»).
            # Los de menos se siguen midiendo en silencio y aparecen solos el día que llegan a 5.000.
            sb = inf.get("subs")
            if sb is not None: c["oculto"] = sb < 5000 and not (c.get("fijo") and c.get("cat") not in SIN_EXCEPCION_5K)
    escribir(f"stats/{hoy}.json", stats)
    videos = leer("videos.json", {})
    def uno_rss(cid):
        try: return rss(cid)
        except Exception: return []
    with ThreadPoolExecutor(8) as ex:
        for lista in ex.map(uno_rss, ids):
            for v in lista:
                ant = videos.get(v["vid"], {})
                h = ant.get("h", {})
                if v["vistas"] is not None: h[hoy] = v["vistas"]
                v["h"] = dict(sorted(h.items())[-35:])
                videos[v["vid"]] = v
    lim = fecha(ahora_ar() - timedelta(days=95))
    videos = {k: v for k, v in videos.items() if (v.get("publicado") or "")[:10] >= lim and v["cid"] in canales}
    escribir("videos.json", videos)
    idx = sorted(f[:-5] for f in os.listdir(os.path.join(DATOS, "stats")) if f.endswith(".json"))
    for viejo in idx[:-400]: os.remove(os.path.join(DATOS, "stats", viejo + ".json"))
    escribir("stats_indice.json", idx[-400:])

# ---------------------------------------------------------------- derivados (cada hora)
def _min_v(v):
    return {"vid": v["vid"], "cid": v["cid"], "titulo": v.get("titulo"), "publicado": v.get("publicado"), "vistas": v.get("vistas"), "short": bool(v.get("short"))}

def generar_derivados(canales):
    """Archivos livianos para el panel: pagina de cada canal, videos destacados y podios."""
    ahora = ahora_ar(); t = tmin_ahora()
    hace = lambda d: fecha(ahora - timedelta(days=d))
    carpeta = os.path.join(DATOS, "stats")
    idx = sorted(f[:-5] for f in os.listdir(carpeta) if f.endswith(".json")) if os.path.isdir(carpeta) else []
    ult = idx[-95:]
    st = {f: leer(f"stats/{f}.json", {}) for f in ult}
    def en(d):
        c = [f for f in ult if f <= hace(d)]
        return st[c[-1]] if c else None
    s0 = st[ult[-1]] if ult else {}
    s7, s30, s60 = en(7), en(30), en(60)
    videos = leer("videos.json", {})
    fin = leer("finalizados.json", [])
    activos = leer("activos.json", {})
    lim7 = (ahora - timedelta(days=7)).isoformat()
    def gan7(v):
        if (v.get("publicado") or "") >= lim7: return v.get("vistas") or 0
        h = v.get("h", {}); base = [k for k in sorted(h) if k <= hace(7)]
        return (v.get("vistas") or 0) - h[base[-1]] if base else None
    por_canal = {}
    for v in videos.values(): por_canal.setdefault(v["cid"], []).append(v)
    for cid in canales:
        vs = por_canal.get(cid, [])
        serie = {f: [st[f][cid].get("subs"), st[f][cid].get("vistas"), st[f][cid].get("videos")] for f in ult if st[f].get(cid)}
        rec = sorted(vs, key=lambda v: v.get("publicado") or "", reverse=True)[:20]
        tv = sorted([v for v in vs if not v.get("short")], key=lambda v: -(v.get("vistas") or 0))[:12]
        ts = sorted([v for v in vs if v.get("short")], key=lambda v: -(v.get("vistas") or 0))[:12]
        def cong(v):
            x = _min_v(v); h = v.get("h", {})
            for d in (7, 30):
                if (v.get("publicado") or "") >= (ahora - timedelta(days=d)).isoformat(): x[f"g{d}"] = v.get("vistas") or 0
                else:
                    base = [k for k in sorted(h) if k <= hace(d)]
                    x[f"g{d}"] = (v.get("vistas") or 0) - h[base[-1]] if base else None
            return x
        todos = sorted(vs, key=lambda v: v.get("publicado") or "", reverse=True)[:120]
        escribir(f"canal/{cid}.json", {"serie": serie, "recientes": [_min_v(v) for v in rec], "top_videos": [_min_v(v) for v in tv], "top_shorts": [_min_v(v) for v in ts], "videos": [cong(v) for v in todos]})
    # videos destacados por pais
    grupos = {}
    for v in videos.values():
        p = canales.get(v["cid"], {}).get("pais")
        if not p: continue
        x = _min_v(v); x["g7"] = gan7(v)
        grupos.setdefault(p, []).append(x); grupos.setdefault("GL", []).append(x)
    l1 = (ahora - timedelta(days=1)).isoformat(); l30 = (ahora - timedelta(days=30)).isoformat(); l90 = (ahora - timedelta(days=90)).isoformat()
    for p, lst in grupos.items():
        top = lambda lim, n: sorted([x for x in lst if (x["publicado"] or "") >= lim], key=lambda x: -(x["vistas"] or 0))[:n]
        escribir(f"videos_top/{p}.json", {
            "explotando": sorted([x for x in lst if not x["short"] and (x["g7"] or 0) > 0], key=lambda x: -x["g7"])[:30],
            "shorts": sorted([x for x in lst if x["short"] and (x["g7"] or 0) > 0], key=lambda x: -x["g7"])[:30],
            "d1": top(l1, 150), "d7": top(lim7, 200), "d30": top(l30, 250), "d90": top(l90, 250),
            "rec": sorted(lst, key=lambda x: x["publicado"] or "", reverse=True)[:250]})
    # podios por pais
    def dif(a, b, cid, k):
        if not a or not b or a is b: return None
        x, y = (a.get(cid) or {}).get(k), (b.get(cid) or {}).get(k)
        return x - y if x is not None and y is not None else None
    paises = {c.get("pais") for c in canales.values() if c.get("pais")}
    for p in list(paises) + ["GL"]:
        ids = [cid for cid, c in canales.items() if p == "GL" or c.get("pais") == p]
        def rank(k, a, b, n=5):
            out = [{"cid": cid, "v": dif(a, b, cid, k)} for cid in ids]
            return sorted([x for x in out if x["v"] and x["v"] > 0], key=lambda x: -x["v"])[:n]
        crec = []
        for cid in ids:
            g, pr = dif(s0, s30, cid, "vistas"), dif(s30, s60, cid, "vistas")
            if g and pr is not None and g > 0:
                crec.append({"cid": cid, "v": g, "prev": pr, "pct": min(1000, round((g - pr) * 100 / pr)) if pr > 0 else 1000})
        crec.sort(key=lambda x: (-x["pct"], -x["v"]))
        en_p = lambda cid: p == "GL" or canales.get(cid, {}).get("pais") == p
        pico7 = sorted([f for f in fin if f["fin"] >= t - 7 * 1440 and en_p(f["cid"])], key=lambda f: -f["pico"])[:5]
        largos = [{"vid": a["vid"], "cid": a["cid"], "titulo": a["titulo"], "dur": t - a["ini"], "vivo": True} for a in activos.values() if en_p(a["cid"]) and t - a.get("ult", 0) <= 15]
        largos += [{"vid": f["vid"], "cid": f["cid"], "titulo": f["titulo"], "dur": f["dur"], "vivo": False} for f in fin if en_p(f["cid"])]
        largos.sort(key=lambda x: -x["dur"])
        cuenta = {}
        for f in fin:
            if f["fin"] >= t - 30 * 1440 and en_p(f["cid"]): cuenta[f["cid"]] = cuenta.get(f["cid"], 0) + 1
        salto = []
        fs = [f for f in ult if f >= hace(30)]
        for cid in ids:
            mejor = None
            for a, b in zip(fs, fs[1:]):
                d = dif(st[b], st[a], cid, "vistas")
                if d and (not mejor or d > mejor["v"]): mejor = {"cid": cid, "v": d, "fecha": b}
            if mejor: salto.append(mejor)
        salto.sort(key=lambda x: -x["v"])
        sh = sorted([x for x in grupos.get(p, []) if x["short"] and (x["g7"] or 0) > 0], key=lambda x: -x["g7"])[:5]
        escribir(f"podios/{p}.json", {
            "crec_mes": crec[:5], "vistas7": rank("vistas", s0, s7), "vistas30": rank("vistas", s0, s30),
            "subs7": rank("subs", s0, s7), "subs30": rank("subs", s0, s30), "videos7": rank("videos", s0, s7),
            "pico_vivo7": [{"vid": f["vid"], "cid": f["cid"], "titulo": f["titulo"], "v": f["pico"]} for f in pico7],
            "vivo_largo": largos[:5], "mas_vivos30": [{"cid": c, "v": n} for c, n in sorted(cuenta.items(), key=lambda x: -x[1])[:5]],
            "salto": salto[:5], "short7": sh})
    try: generar_rankings(st, ult)
    except Exception: traceback.print_exc()
    log("derivados listos")



# ---------------------------------------------------------------- ranking publico (vistas ganadas por periodo)
MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"]
def generar_rankings(st, ult):
    """Vistas ganadas por cada canal en la semana, los 30 dias y cada mes, con el periodo anterior para comparar."""
    if len(ult) < 2: return
    def en_o_antes(f): c = [x for x in ult if x <= f]; return c[-1] if c else None
    def en_o_despues(f): c = [x for x in ult if x >= f]; return c[0] if c else None
    def ganado(a, b):
        if not a or not b or a >= b: return {}
        A, B = st[a], st[b]; out = {}
        for cid, x in B.items():
            y = A.get(cid)
            if y and x.get("vistas") is not None and y.get("vistas") is not None:
                out[cid] = max(0, x["vistas"] - y["vistas"])
        return out
    d = lambda f, n: (datetime.strptime(f, "%Y-%m-%d") + timedelta(days=n)).strftime("%Y-%m-%d")
    fin = ult[-1]; periodos = []
    def armar(clave, nombre, a, b, pa, pb, cerrado=False):
        cur, prev = ganado(a, b), ganado(pa, pb)
        c = {cid: [v, prev.get(cid)] for cid, v in cur.items() if v > 0}
        escribir(f"rankings/{clave}.json", {"clave": clave, "nombre": nombre, "desde": a, "hasta": b, "prev_desde": pa if prev else None, "prev_hasta": pb if prev else None, "cerrado": cerrado, "c": c})
        periodos.append({"clave": clave, "nombre": nombre, "desde": a, "hasta": b, "dias": (datetime.strptime(b, "%Y-%m-%d") - datetime.strptime(a, "%Y-%m-%d")).days})
    for clave, nombre, n in (("semana", "Últimos 7 días", 7), ("d30", "Últimos 30 días", 30)):
        a = en_o_antes(d(fin, -n)) or ult[0]
        pa = en_o_antes(d(a, -n)); armar(clave, nombre, a, fin, pa, a if pa else None)
    meses = sorted({f[:7] for f in ult}, reverse=True)
    for m in meses:
        y, mm = int(m[:4]), int(m[5:])
        viejo = leer(f"rankings/{m}.json", None)
        if viejo and viejo.get("cerrado"):           # un mes terminado queda guardado tal cual (archivo historico)
            periodos.append({k: viejo[k] for k in ("clave", "nombre", "desde", "hasta")} | {"dias": 0}); continue
        ini = f"{m}-01"; sig = f"{y + (mm == 12)}-{(mm % 12) + 1:02d}-01"
        a = en_o_antes(ini) or en_o_despues(ini); b = en_o_antes(sig)
        if not a or not b or a >= b: continue
        ant = f"{y - (mm == 1)}-{((mm - 2) % 12) + 1:02d}-01"
        pa = en_o_antes(ant); pb = a if pa and pa < a else None
        cerrado = b >= d(sig, -1) and fin > b              # ya hay datos del mes siguiente: el mes quedo completo
        armar(m, f"{MESES[mm - 1]} {y}" + ("" if b >= d(sig, -1) else " (en curso)"), a, b, pa, pb, cerrado)
    # meses viejos que ya salieron de la ventana de 95 dias: siguen en el archivo
    carpeta = os.path.join(DATOS, "rankings")
    ya = {p["clave"] for p in periodos}
    for f in sorted(os.listdir(carpeta), reverse=True) if os.path.isdir(carpeta) else []:
        k = f[:-5]
        if re.fullmatch(r"\d{4}-\d{2}", k) and k not in ya:
            v = leer(f"rankings/{f}", None)
            if v: periodos.append({"clave": k, "nombre": v.get("nombre", k), "desde": v.get("desde"), "hasta": v.get("hasta"), "dias": 0})
    escribir("rankings/indice.json", {"generado": tmin_ahora(), "periodos": periodos})

# ---------------------------------------------------------------- programas y audiencia acumulada
_QUITAR = re.compile(r"\[?\(?\b(en vivo|en directo|live|ao vivo|envivo)\b\)?\]?", re.I)
def nombre_programa(titulo):
    t = unicodedata.normalize("NFC", titulo or "")
    t = re.sub(r"[^\w\s|:\-–¿?¡!.,'\"&/#+]", " ", t)          # emojis y simbolos
    partes = [p.strip() for p in re.split(r"\s[|–\-]\s|\||•|:\s", t) if p.strip()]
    for p in partes:
        limpio = re.sub(r"\s+", " ", _QUITAR.sub(" ", p)).strip(" -–:.,")
        m = re.search(r"\s(con|CON|junto a|x)\s", limpio)
        if m and len(limpio[:m.start()].split()) >= 2: limpio = limpio[:m.start()]
        limpio = re.sub(r"\b\d{1,2}[/.-]\d{1,2}([/.-]\d{2,4})?\b", "", limpio).strip(" -–:.,")
        if len(limpio) >= 2 and not re.fullmatch(r"[\d\s]+", limpio):
            return " ".join(limpio.split()[:7])[:48].upper()
    return (titulo or "?")[:48].upper()

def generar_programas_y_audiencia(canales):
    ahora = ahora_ar(); t = tmin_ahora()
    for p in ["AR"]:
        ids = [cid for cid, c in canales.items() if c.get("pais") == p]
        sesiones = []
        for cid in ids:
            for s in leer(f"vivos/{cid}.json", []):
                if s.get("fin", 0) >= t - 31 * 1440 and s.get("dur", 0) >= 10: sesiones.append(s)
        for a in leer("activos.json", {}).values():
            if a["cid"] in canales and canales[a["cid"]].get("pais") == p and t - a.get("ult", 0) <= 15 and a.get("n"):
                d = t - max(a["ini"], a.get("visto") or a["ini"], t - 31 * 1440)
                sesiones.append({"vid": a["vid"], "cid": a["cid"], "titulo": a["titulo"], "fin": t, "dur": d, "pico": a["pico"], "prom": round(a["suma"] / a["n"])})
        out = {}
        for nombre, dias in (("d7", 7), ("d30", 30)):
            ag = {}
            for s in sesiones:
                if s["fin"] < t - dias * 1440: continue
                k = (s["cid"], nombre_programa(s.get("titulo")))
                a = ag.setdefault(k, {"cid": k[0], "prog": k[1], "emisiones": 0, "min": 0, "hv": 0, "pico": 0, "ult": 0, "vid": None})
                a["emisiones"] += 1; a["min"] += s["dur"]; a["hv"] += (s.get("prom") or 0) * s["dur"] / 60
                if (s.get("pico") or 0) > a["pico"]: a["pico"] = s["pico"]; a["vid"] = s["vid"]
                a["ult"] = max(a["ult"], s["fin"])
            lst = []
            for a in ag.values():
                a["prom"] = round(a["hv"] * 60 / a["min"]) if a["min"] else 0
                a["hv"] = round(a["hv"])
                lst.append(a)
            lst.sort(key=lambda a: -a["hv"])
            out[nombre] = lst[:150]
        escribir(f"programas/{p}.json", out)
        try: generar_invitados(sesiones, canales)
        except Exception: traceback.print_exc()
        try: generar_pronostico(canales)
        except Exception: traceback.print_exc()
        if p == "AR":
            try: seguir_politicos(canales)
            except Exception: traceback.print_exc()
            try: contar_uso()
            except Exception: traceback.print_exc()
            try: medir_likes(t)
            except Exception: traceback.print_exc()
        # audiencia acumulada (horas vistas, promedio, minutos al aire) por periodo
        res = leer(f"resumen/{p}.json", {})
        hoy = ahora.date()
        def rango(desde, hasta):
            return [f for f in res if desde <= f <= hasta]
        f = lambda d: d.strftime("%Y-%m-%d")
        primero_mes = hoy.replace(day=1)
        ult_mes_ant = primero_mes - timedelta(days=1)
        periodos = {"hoy": rango(f(hoy), f(hoy)), "ayer": rango(f(hoy - timedelta(days=1)), f(hoy - timedelta(days=1))),
                    "d7": rango(f(hoy - timedelta(days=6)), f(hoy)), "d30": rango(f(hoy - timedelta(days=29)), f(hoy)),
                    "mes": rango(f(primero_mes), f(hoy)), "mes_ant": rango(f(ult_mes_ant.replace(day=1)), f(ult_mes_ant))}
        aud = {"generado": t, "periodos": {}}
        for nombre, fechas in periodos.items():
            acc = {}
            for d in fechas:
                for cid, x in res[d].items():
                    a = acc.setdefault(cid, {"cid": cid, "hv": 0, "min": 0, "pico": 0, "dias": 0})
                    a["hv"] += x.get("horas", 0); a["min"] += x.get("min", 0); a["pico"] = max(a["pico"], x.get("pico", 0)); a["dias"] += 1
            lst = []
            cats = {}
            for a in acc.values():
                a["prom"] = round(a["hv"] * 60 / a["min"]) if a["min"] else 0
                lst.append(a)
                cat = canales.get(a["cid"], {}).get("cat", "Otros / Especializados")
                c = cats.setdefault(cat, {"hv": 0, "min": 0, "canales": 0, "top": []})
                c["hv"] += a["hv"]; c["min"] += a["min"]; c["canales"] += 1; c["top"].append(a)
            for c in cats.values():
                c["top"] = [x["cid"] for x in sorted(c["top"], key=lambda x: -x["hv"])[:5]]
            lst.sort(key=lambda a: -a["hv"])
            aud["periodos"][nombre] = {"desde": fechas[0] if fechas else None, "hasta": fechas[-1] if fechas else None, "dias": len(fechas), "canales": lst[:200], "cats": cats}
        escribir(f"audiencia/{p}.json", aud)
    log("programas y audiencia listos")



# ---------------------------------------------------------------- vinculos verificados YouTube <-> Twitch/Kick
_RX_TW = re.compile(r"twitch\.tv/(?:#!/)?([A-Za-z0-9_]{3,25})", re.I)
_RX_KK = re.compile(r"kick\.com/([A-Za-z0-9_\-]{3,30})", re.I)
_NO_LOGIN = {"videos", "directory", "settings", "p", "search", "downloads", "jobs", "turbo", "prime", "subs", "popout", "embed"}
REDES_YT = {}
_RX_IG = re.compile(r"instagram\.com/([A-Za-z0-9_.]{2,30})", re.I)
_RX_X = re.compile(r"(?:twitter|x)\.com/([A-Za-z0-9_]{2,15})", re.I)
def sociales(t):
    return ({"ig:" + m.lower().rstrip(".") for m in _RX_IG.findall(t)} | {"x:" + m.lower() for m in _RX_X.findall(t)}) - {"ig:p", "ig:reel", "ig:explore", "x:intent", "x:share", "x:home", "x:i"}

def redes_de_youtube(cid, con_web=False):
    """Cuentas de Twitch y Kick que el propio canal de YouTube enlaza en su pagina (Acerca de / descripcion)."""
    r = yt("browse", browseId=cid, params=P_STREAMS)
    textos = [json.dumps(r.get("metadata", {}))]
    hs = json.dumps(r.get("header", {}))
    textos.append(hs)
    for tok in re.findall(r'"token": "([^"]+)"', hs)[:2]:
        try: textos.append(json.dumps(yt("browse", continuation=tok)))
        except Exception: pass
    t = urllib.parse.unquote(" ".join(textos))
    tw = {m.lower() for m in _RX_TW.findall(t)} - _NO_LOGIN
    kk = {m.lower() for m in _RX_KK.findall(t)} - _NO_LOGIN
    REDES_YT[cid] = sociales(t)
    if con_web:
        # tercera prueba: la web oficial que el canal enlaza (las redes del pie de pagina)
        sitios = {m.rstrip("/.,") for m in re.findall(r"https?://(?:www\.)?([a-z0-9\-]+\.(?:com\.ar|com|ar|tv|fm|net|org|live|media)(?:/[^\s\"\\]*)?)", t, re.I)
                  if not re.search(r"youtube|youtu\.be|google|instagram|facebook|twitter|x\.com|tiktok|twitch|kick\.com|spotify|apple|whatsapp|t\.me|linktr|ggpht|ytimg|gstatic|schema", m, re.I)}
        for sitio in sorted(sitios, key=len)[:2]:
            try:
                h = urllib.parse.unquote(http("https://" + sitio.split("/")[0]))
                tw |= {m.lower() for m in _RX_TW.findall(h)} - _NO_LOGIN
                kk |= {m.lower() for m in _RX_KK.findall(h)} - _NO_LOGIN
            except Exception: pass
    return tw, kk

def twitch_detalle(logins):
    """Datos de cuentas de Twitch, con sus redes y descripcion, para verificar que enlazan al canal de YouTube."""
    q = 'query($l:[String!]){users(logins:$l){login displayName description followers{totalCount} channel{socialMedias{name url}}}}'
    out = {}
    for i in range(0, len(logins), 50):
        body = json.dumps({"query": q, "variables": {"l": logins[i:i + 50]}}).encode()
        req = urllib.request.Request("https://gql.twitch.tv/gql", data=body, headers={"Client-Id": TWITCH_ID, "Content-Type": "application/json", "User-Agent": UA})
        r = json.loads(urllib.request.urlopen(req, timeout=25).read())
        for u in (r.get("data", {}).get("users") or []):
            if u:
                redes = " ".join((m.get("url") or "") for m in ((u.get("channel") or {}).get("socialMedias") or []))
                txt = urllib.parse.unquote(redes + " " + (u.get("description") or "")).lower()
                out[u["login"].lower()] = {"seg": (u.get("followers") or {}).get("totalCount") or 0, "redes": txt, "soc": sociales(txt)}
    return out

def apunta_a_youtube(texto_redes, cid, handle):
    t = texto_redes or ""
    if cid.lower() in t: return True
    h = (handle or "").lstrip("@").lower()
    return bool(h) and (f"youtube.com/@{h}" in t or f"youtube.com/c/{h}" in t or f"youtube.com/user/{h}" in t or f"youtube.com/{h}" in t)

# ---------------------------------------------------------------- Twitch y Kick (multiplataforma)
TWITCH_ID = "kimne78kx3ncx6brgo4mv6wki5h1ko"
def twitch_gql(logins):
    q = 'query($l:[String!]){users(logins:$l){login displayName profileImageURL(width:70) followers{totalCount} stream{viewersCount title createdAt}}}'
    out = {}
    for i in range(0, len(logins), 100):
        body = json.dumps({"query": q, "variables": {"l": logins[i:i + 100]}}).encode()
        req = urllib.request.Request("https://gql.twitch.tv/gql", data=body, headers={"Client-Id": TWITCH_ID, "Content-Type": "application/json", "User-Agent": UA})
        r = json.loads(urllib.request.urlopen(req, timeout=20).read())
        for u in (r.get("data", {}).get("users") or []):
            if u: out[u["login"].lower()] = {"seg": (u.get("followers") or {}).get("totalCount") or 0, "vivo": (u.get("stream") or {}).get("viewersCount"), "titulo": (u.get("stream") or {}).get("title"), "img": u.get("profileImageURL"), "ini": (u.get("stream") or {}).get("createdAt")}
    return out

def kick_canal(slug):
    req = urllib.request.Request(f"https://kick.com/api/v2/channels/{slug}", headers={"User-Agent": UA, "Accept": "application/json"})
    r = json.loads(urllib.request.urlopen(req, timeout=15).read())
    lv = r.get("livestream") or {}
    return {"seg": int(r.get("followers_count") or 0), "vivo": lv.get("viewer_count") if lv.get("is_live", True) else None, "titulo": lv.get("session_title"),
            "img": (r.get("user") or {}).get("profile_pic"), "ini": lv.get("created_at") or lv.get("start_time")}

def candidatos(c):
    out = []
    h = (c.get("handle") or "").lstrip("@").lower()
    if re.fullmatch(r"[a-z0-9_]{3,25}", h): out.append(h)
    n = re.sub(r"[^a-z0-9]", "", norm(c.get("nombre") or ""))
    if 7 <= len(n) <= 25 and n not in out: out.append(n)      # nombres cortos y comunes ("mate", "aura") traen cuentas ajenas
    return [x for x in out if len(x) >= 5]

def mapear_plataformas(canales):
    """Una vez por dia: vincula Twitch/Kick SOLO con prueba.
    Prueba = el canal de YouTube (o su web oficial) enlaza a la cuenta, o la cuenta de Twitch enlaza al canal de YouTube."""
    cfg = {(c.get("id") or c.get("handle") or c["nombre"]): c for c in json.load(open(CANALES_CFG, encoding="utf-8"))}
    records = leer("records.json", {})
    ar = {cid: c for cid, c in canales.items() if c.get("pais") == "AR" and (records.get(cid, 0) >= 300 or not c.get("auto"))}
    def uno(cid):
        try: return cid, redes_de_youtube(cid, con_web=records.get(cid, 0) >= 1500)
        except Exception: return cid, None
    redes = {}
    with ThreadPoolExecutor(8) as ex:
        for cid, r in ex.map(uno, list(ar)): redes[cid] = r
    cands = {}
    for cid, c in ar.items():
        n = re.sub(r"[^a-z0-9]", "", norm(c.get("nombre") or "")); h = (c.get("handle") or "").lstrip("@").lower()
        cands[cid] = {x for x in {h, n, n + "tv", n + "oficial", n + "envivo"} if re.fullmatch(r"[a-z0-9_]{4,25}", x)} | (redes[cid][0] if redes.get(cid) else set())
    try: det = twitch_detalle(sorted({x for l in cands.values() for x in l}))
    except Exception: traceback.print_exc(); det = {}
    anterior = leer("plataformas.json", {})
    mapa = {}
    for cid in ar:
        if redes.get(cid) is None:              # no se pudo leer YouTube hoy: conservar lo que ya estaba probado
            if anterior.get(cid): mapa[cid] = anterior[cid]
            continue
        tw_yt, kk_yt = redes[cid]
        por_yt = [x for x in tw_yt if x in det]
        por_tw = [x for x in cands[cid] if x in det and apunta_a_youtube(det[x]["redes"], cid, canales[cid].get("handle"))]
        elegidos = sorted(set(por_yt + por_tw), key=lambda x: -det[x]["seg"])
        if elegidos: mapa.setdefault(cid, {})["twitch"] = elegidos[0]
        if kk_yt: mapa.setdefault(cid, {})["kick"] = sorted(kk_yt)[0]
    for cid, c in canales.items():          # lo cargado a mano en canales.json manda ("" = no tiene)
        m = cfg.get(c.get("cfg_key")) or {}
        for k in ("twitch", "kick"):
            if m.get(k): mapa.setdefault(cid, {})[k] = m[k]
            if m.get(k) == "": mapa.get(cid, {}).pop(k, None)
    mapa = {k: v for k, v in mapa.items() if v}
    escribir("plataformas.json", mapa)
    log("multiplataforma (con prueba):", len(mapa), "canales")
    return mapa

STREAMERS_CFG = os.path.join(RAIZ, "recolector", "streamers.json")
def streamers_solos(mapa):
    """Streamers argentinos que transmiten en Kick o Twitch (no en YouTube). Se saltean si ya estan vinculados a un canal de YouTube."""
    try: lista = json.load(open(STREAMERS_CFG, encoding="utf-8"))
    except Exception: return []
    usados = {v for m in mapa.values() for v in m.values()}
    return [s for s in lista if s.get("id") and not ({s.get("kick"), s.get("twitch")} & usados)]

def medir_plataformas(t):
    mapa = leer("plataformas.json", {})
    solos = streamers_solos(mapa)
    if not mapa and not solos: return
    tw_l = sorted({m["twitch"] for m in mapa.values() if m.get("twitch")} | {s["twitch"] for s in solos if s.get("twitch")})
    try: tw = twitch_gql(tw_l)
    except Exception: traceback.print_exc(); tw = {}
    kk = {}
    def k1(s):
        try: return s, kick_canal(s)
        except Exception: return s, None
    with ThreadPoolExecutor(4) as ex:
        for s, r in ex.map(k1, sorted({m["kick"] for m in mapa.values() if m.get("kick")} | {x["kick"] for x in solos if x.get("kick")})):
            if r: kk[s] = r
    out = {"t": t, "canales": {}}
    for cid, m in mapa.items():
        x = {}
        if m.get("twitch") and m["twitch"] in tw: x["tw"] = {"u": m["twitch"], **tw[m["twitch"]]}
        if m.get("kick") and m["kick"] in kk: x["kk"] = {"u": m["kick"], **kk[m["kick"]]}
        if x: out["canales"][cid] = x
    # streamers solo Kick/Twitch: se miden si la cuenta es real (muchos seguidores) en esa plataforma
    out["solos"] = {}
    for st in solos:
        x = {"nombre": st["nombre"]}
        if st.get("twitch") in tw and tw[st["twitch"]].get("seg", 0) >= 50000: x["tw"] = {"u": st["twitch"], **tw[st["twitch"]]}
        if st.get("kick") in kk and kk[st["kick"]].get("seg", 0) >= 50000: x["kk"] = {"u": st["kick"], **kk[st["kick"]]}
        if "tw" in x or "kk" in x: out["solos"][st["id"]] = x
    escribir("multi.json", out)
    # serie del dia para el grafico (total por plataforma, Argentina)
    hoy = fecha(datetime.fromtimestamp(t * 60, AR))
    ms = leer("multi_serie.json", {})
    yt_tot = (leer("ahora.json", {}).get("paises", {}).get("AR", {}) or {}).get("total", 0)
    todos = list(out["canales"].values()) + list(out["solos"].values())
    ms.setdefault(hoy, []).append([t, yt_tot, sum((x.get("tw", {}).get("vivo") or 0) for x in todos), sum((x.get("kk", {}).get("vivo") or 0) for x in todos)])
    escribir("multi_serie.json", dict(sorted(ms.items())[-35:]))


# ---------------------------------------------------------------- marcas, politicos y momentos de pico
def _rx(*nombres):
    return re.compile(r"(?<![\w@#])(" + "|".join(nombres) + r")(?![\w])", re.I)
MARCAS = {
    "Mercado Libre": _rx("mercado ?libre", "meli"), "Mercado Pago": _rx("mercado ?pago"), "Naranja X": _rx("naranja ?x"), "Ualá": _rx("ual[aá]"),
    "Banco Galicia": _rx("galicia"), "Santander": _rx("santander"), "BBVA": _rx("bbva"), "Banco Macro": _rx("banco macro"), "Banco Nación": _rx("banco naci[oó]n", "bna"),
    "Personal": _rx("personal flow", "personal (internet|m[oó]vil|hogar|argentina)"), "Movistar": _rx("movistar"), "Claro": _rx("claro (internet|m[oó]vil|hogar|argentina|video)"), "Flow": _rx("flow (tv|personal)", "app de flow"), "Telecentro": _rx("telecentro"),
    "Coca-Cola": _rx("coca[ -]?cola"), "Pepsi": _rx("pepsi"), "Quilmes": _rx("quilmes"), "Brahma": _rx("brahma"), "Stella Artois": _rx("stella artois", "stella"),
    "Fernet Branca": _rx("fernet branca", "branca"), "Red Bull": _rx("red ?bull"), "Speed": _rx("speed unlimited"), "Monster": _rx("monster energy"), "Manaos": _rx("manaos"),
    "McDonald's": _rx("mc ?donald'?s", "mcdonalds"), "Burger King": _rx("burger ?king"), "Mostaza": _rx("mostaza"), "PedidosYa": _rx("pedidos ?ya"), "Rappi": _rx("rappi"),
    "Netflix": _rx("netflix"), "Disney+": _rx("disney ?\\+", "disney plus", "disney"), "Prime Video": _rx("prime video", "amazon prime"), "Max": _rx("hbo max"),
    "Samsung": _rx("samsung"), "Motorola": _rx("motorola"), "Xiaomi": _rx("xiaomi"), "Apple": _rx("iphone"),
    "Frávega": _rx("fr[aá]vega"), "Garbarino": _rx("garbarino"), "Musimundo": _rx("musimundo"), "Temu": _rx("temu"), "Shein": _rx("shein"),
    "YPF": _rx("ypf"), "Axion": _rx("axion"), "Despegar": _rx("despegar"), "Aerolíneas Argentinas": _rx("aerol[ií]neas argentinas", "aerolineas"),
    "Bplay": _rx("bplay"), "Betano": _rx("betano"), "Codere": _rx("codere"), "Bet365": _rx("bet ?365"), "Stake": _rx("stake\\.com", "stake casino"), "Jugadón": _rx("jugad[oó]n"),
    "Binance": _rx("binance"), "Lemon": _rx("lemon cash"), "Belo": _rx("belo app"), "Cabify": _rx("cabify"), "Uber": _rx("uber"), "DiDi": _rx("didi"),
    "Nike": _rx("nike"), "Adidas": _rx("adidas"), "Topper": _rx("topper"), "Arcor": _rx("arcor"), "Bimbo": _rx("bimbo"),
    "La Serenísima": _rx("la seren[ií]sima", "serenisima"), "Toyota": _rx("toyota"), "Fiat": _rx("fiat"), "Volkswagen": _rx("volkswagen"),
    "Tiendanube": _rx("tienda ?nube"), "Spotify": _rx("spotify"), "Havanna": _rx("havanna"), "Lay's": _rx("lay'?s"), "Doritos": _rx("doritos"),
}
POLITICOS_CFG = os.path.join(RAIZ, "politicos.json")
# apellidos que, solos, no se confunden con otra persona (el resto se busca solo con nombre y apellido)
DISTINTIVOS = {"milei", "mayans", "vischi", "goerling", "bornoroni", "ritondo", "santilli", "pettovello", "sturzenegger", "monteoliva", "mahiques", "adorni", "bullrich", "kicillof",
               "magario", "katopodis", "catopodis", "kreplak", "larroque", "batakis", "marinucci", "terigi", "otermin", "otermín", "ferraresi",
               "cascallares", "nardini", "selci", "mieri", "susbielles", "sujarchuk", "alak", "zdero", "llaryora", "frigerio",
               "insfran", "insfrán", "sadir", "ziliotto", "passalacqua", "weretilneck", "pullaro", "jaldo", "melella", "grabois", "bregman",
               "espert", "larreta", "lousteau", "monzo", "monzó", "recalde", "quirno", "ravier",
               "galperin", "migoya", "mindlin", "bulgheroni", "eskenazi", "belocopitt", "elsztain", "stevenazzi", "markous", "cherñajovsky", "chernajovsky", "galuccio", "faifman", "magnetto", "madanes", "figoli", "karagozian", "grobocopatel"}
# nombres comunes que comparten otras personas (un futbolista, un actor): solo cuentan si el titulo tambien nombra su cargo o su lugar
CONTEXTO = {"Germán Martínez": "diputad|bloque|union por la patria|unión por la patria|congreso|camara|cámara", "Julián Álvarez": "lanus|lanús|intendente", "Pablo López": "ministro|economia bonaerense|economía bonaerense|kicillof|provincia",
            "Javier Rodríguez": "ministro|agrario|kicillof", "Javier Alonso": "ministro|seguridad|kicillof|provincia",
            "Ignacio Torres": "chubut|gobernador", "Claudio Vidal": "santa cruz|gobernador", "Gustavo Sáenz": "salta|gobernador",
            "Walter Correa": "ministro|trabajo|kicillof", "Estela Díaz": "ministra|mujeres|kicillof", "Augusto Costa": "ministro|produccion|producción|kicillof",
            "Carlos Bianco": "ministro|kicillof|gobierno bonaerense|provincia", "Fernando Gray": "echeverria|echeverría|intendente",
            "Fernando Moreira": "san martin|san martín|intendente", "Jaime Méndez": "san miguel|intendente", "Soledad Martínez": "vicente lopez|vicente lópez|intendenta",
            "Mariel Fernández": "moreno|intendenta", "Julio Zamora": "tigre|intendente", "Gerardo Zamora": "santiago del estero|gobernador",
            "Fernando Espinoza": "matanza|intendente", "Carlos Balor": "berazategui", "Juan Pablo Valdés": "corrientes|gobernador",
            "Rolando Figueroa": "neuquen|neuquén|gobernador", "Lorena Espina": "jose c|josé c|paz|intendenta", "Andrés Watson": "varela|intendente",
            "Gustavo Menéndez": "merlo|intendente", "Daniela Vilar": "ministra|ambiente|kicillof", "Jesica Rey": "ministra|comunicacion|comunicación|kicillof",
            "Mario Lugones": "ministro|salud", "Carlos Presti": "ministro|defensa", "Guillermo Moreno": "comercio|peronis|kirchner|moreno dijo|guillermo moreno:",
            "Juan José Mussi": "berazategui|intendente|mussi", "Cristóbal López": "indalo|empresari|c5n|oil|juego|casino", "Hugo Sigman": "insud|empresari|laboratorio|vacuna|elea|sigman", "Luis Petri": "diputado|ministro|defensa|petri", "Sergio Massa": "massa"}

def _acentos(c):
    for a, b in (("a", "[aá]"), ("e", "[eé]"), ("i", "[ií]"), ("o", "[oó]"), ("u", "[uú]")):
        c = c.replace(a, b)
    return c

class _Detector:
    """Busca a un politico en un texto: nombre completo o apodos de varias palabras; apellidos solos solo si son inconfundibles;
    y, para nombres comunes, ademas tiene que aparecer su cargo o su lugar."""
    def __init__(self, p):
        claves = [p["n"].lower()] + [c.lower() for c in p.get("claves", []) if " " in c.strip() or c.lower() in DISTINTIVOS]
        norm = [_acentos(unicodedata.normalize("NFKD", c).encode("ascii", "ignore").decode()) for c in claves]
        self.rx = _rx(*sorted(set(norm), key=len, reverse=True))
        ctx = CONTEXTO.get(p["n"])
        self.ctx = re.compile(ctx, re.I) if ctx else None
    def search(self, t):
        m = self.rx.search(t or "")
        if m and self.ctx and not self.ctx.search(t or ""): return None
        return m

def cargar_politicos():
    """Lista de politicos a seguir (politicos.json)."""
    try: lista = json.load(open(POLITICOS_CFG, encoding="utf-8"))
    except Exception: lista = []
    return {p["n"]: _Detector(p) for p in lista}, lista
POLITICOS, POLITICOS_LISTA = cargar_politicos()
_POL_INICIO = False

def registrar_menciones(canales, activos, t):
    """Cuenta menciones de marcas y politicos en titulos (minutos de exposicion) y en el chat."""
    hoy = fecha(datetime.fromtimestamp(t * 60, AR))
    reg = leer(f"menciones/{hoy}.json", {"marcas": {}, "politicos": {}})
    for a in activos.values():
        c = canales.get(a["cid"], {})
        if c.get("pais") != "AR" or t - a.get("ult", 0) > MUESTRA_MIN + 1: continue
        v = a.get("viewers", 0); tit = a.get("titulo") or ""; chats = a.pop("_chat_txt", []) or []
        for grupo, dic in (("marcas", MARCAS), ("politicos", POLITICOS)):
            for nombre, rx in dic.items():
                en_tit = bool(rx.search(tit))
                n_chat = sum(1 for tx in chats if rx.search(tx))
                if not en_tit and not n_chat: continue
                r = reg[grupo].setdefault(nombre, {"tit": 0, "chat": 0, "exp": 0, "can": {}})
                if en_tit:
                    r["tit"] += 1; r["exp"] += v * MUESTRA_MIN          # espectador-minutos con la mencion en el titulo
                    if grupo == "politicos":                              # cada vivo donde aparece (entrevista, programa)
                        x = r.setdefault("vids", {}).setdefault(a["vid"], [tit[:140], a["cid"], t, 0, 0])
                        x[3] = max(x[3], v); x[4] += MUESTRA_MIN
                r["chat"] += n_chat
                k = r["can"].setdefault(a["cid"], [0, 0, 0]); k[0] += int(en_tit); k[1] += n_chat; k[2] = max(k[2], v)
    escribir(f"menciones/{hoy}.json", reg)
    carpeta = os.path.join(DATOS, "menciones")
    fs = sorted(f[:-5] for f in os.listdir(carpeta) if f.endswith(".json"))
    for viejo in fs[:-40]: os.remove(os.path.join(carpeta, viejo + ".json"))
    escribir("menciones_indice.json", fs[-40:])

def detectar_momentos(canales, activos, t):
    """Detecta subidas bruscas de audiencia (momentos de pico) para poder ir al minuto exacto."""
    mom = leer("momentos.json", [])
    recientes = {(m["vid"]) for m in mom if t - m["t"] < 40}
    for a in activos.values():
        if t - a.get("ult", 0) > 4 or a["vid"] in recientes: continue
        s = [p for p in a.get("serie", []) if t - p[0] <= 12]
        if len(s) < 3: continue
        base = min(p[1] for p in s[:-1]); ahora_v = s[-1][1]
        if base >= 300 and ahora_v - base >= max(2500, base * 0.3):
            t0 = min(s[:-1], key=lambda p: p[1])[0]
            mom.insert(0, {"vid": a["vid"], "cid": a["cid"], "p": canales.get(a["cid"], {}).get("pais"), "t": t, "t0": t0, "de": base, "a": ahora_v,
                           "ini": a.get("ini"), "titulo": a.get("titulo")})
    escribir("momentos.json", mom[:400])


# ---------------------------------------------------------------- politicos: fichas con entrevistas, vivos y canal propio
def _sin_acentos(t): return unicodedata.normalize("NFKD", t or "").encode("ascii", "ignore").decode().lower()

def videos_recientes_de(p):
    """Busca en YouTube videos de este mes donde el politico figura en el titulo (entrevistas, notas, discursos)."""
    rx = POLITICOS.get(p["n"])
    r = yt("search", hl="es-419", query=p["n"], params=P_BUSCAR_MES)
    out, vistos = [], set()
    for d in recorrer(r):
        vr = d.get("videoRenderer")
        if not vr or vr.get("videoId") in vistos: continue
        tit = texto(vr.get("title"))
        if not rx or not rx.search(tit): continue
        vistos.add(vr["videoId"])
        owner = vr.get("ownerText") or vr.get("longBylineText") or {}
        cid = next((run.get("navigationEndpoint", {}).get("browseEndpoint", {}).get("browseId") for run in owner.get("runs", []) if run.get("navigationEndpoint")), None)
        out.append({"vid": vr["videoId"], "tit": tit[:150], "canal": texto(owner)[:60], "cid": cid,
                    "vistas": numero(texto(vr.get("viewCountText"))) or 0, "hace": texto(vr.get("publishedTimeText"))[:30]})
    out.sort(key=lambda x: -x["vistas"])
    return out[:12]

def seguir_politicos(canales, lote=15):
    global POLITICOS, POLITICOS_LISTA
    POLITICOS, POLITICOS_LISTA = cargar_politicos()
    t = tmin_ahora()
    est = leer("politicos_estado.json", {"videos": {}, "canal": {}})
    if est.get("regla") != 3:                                                   # se rehacen con la regla estricta de nombres
        for n in ("Hugo Sigman", "Cristóbal López"): est["videos"].pop(n, None)
        if est.get("regla") != 2: est["videos"] = {}
        est["regla"] = 3          # se rehacen con la regla estricta de nombres
    # arreglo: solo cuentan canales verificados por YouTube (los otros pueden ser de fans o copias)
    fijos = {p["canal"]: p["n"] for p in POLITICOS_LISTA if p.get("canal")}   # canal propio que cargó Jorge a mano
    for cid, n in fijos.items():
        est["canal"][n] = cid
        if cid in canales: canales[cid]["politico"] = n
    for cid, c in list(canales.items()):
        if c.get("politico") and not c.get("verificado") and cid not in fijos:
            del canales[cid]; log("canal no oficial descartado:", c.get("nombre"))
    for n, cid in list(est["canal"].items()):
        if cid and cid not in canales: est["canal"][n] = ""
    # 1) canal propio de YouTube: solo si el nombre del canal es exactamente el del politico (para no equivocarnos)
    sin_buscar = [p for p in POLITICOS_LISTA if p["n"] not in est["canal"]][:12]
    for p in sin_buscar:
        try: cid = buscar_por_nombre(p["n"]) or ""
        except Exception: continue
        est["canal"][p["n"]] = cid
        if cid and cid not in canales:
            try: i = info_canal(cid)
            except Exception: i = {}
            if not i.get("verificado"): est["canal"][p["n"]] = ""; continue
            if i.get("nombre"):
                canales[cid] = {"id": cid, "auto": True, "pedido": True, "pais": "AR", "cat": "Noticias y Política", "politico": p["n"],
                                "nombre": i.get("nombre"), "imagen": i.get("imagen"), "handle": i.get("handle"), "verificado": i.get("verificado"), "alta": t}
                log("canal propio de", p["n"], "->", cid)
    # 2) entrevistas y videos del mes en YouTube: 15 politicos por vuelta, cada uno se renueva una vez por dia
    pend = sorted(POLITICOS_LISTA, key=lambda p: est["videos"].get(p["n"], {}).get("t", 0))
    for p in [p for p in pend if t - est["videos"].get(p["n"], {}).get("t", 0) > 1440][:lote]:
        try: est["videos"][p["n"]] = {"t": t, "l": videos_recientes_de(p)}
        except Exception: pass
    escribir("politicos_estado.json", est)
    # 3) resumen de los ultimos 30 dias de vivos (titulo y chat)
    carpeta = os.path.join(DATOS, "menciones")
    fs = sorted(f for f in os.listdir(carpeta) if f.endswith(".json"))[-30:] if os.path.isdir(carpeta) else []
    agg = {}
    for f in fs:
        reg = leer(f"menciones/{f}", {}).get("politicos", {})
        for n, x in reg.items():
            a = agg.setdefault(n, {"exp": 0, "chat": 0, "tit": 0, "can": {}, "vids": {}, "hoy": 0})
            a["exp"] += x.get("exp", 0); a["chat"] += x.get("chat", 0); a["tit"] += x.get("tit", 0)
            if f == fs[-1]: a["hoy"] = x.get("exp", 0)
            for cid, k in x.get("can", {}).items():
                c = a["can"].setdefault(cid, [0, 0]); c[0] += k[0]; c[1] += k[1]
            det = POLITICOS.get(n)
            for vid, v in (x.get("vids") or {}).items():
                if det and not det.search(v[0]): continue          # se descartan los que no pasan la regla estricta de nombres
                w = a["vids"].get(vid)
                if not w: a["vids"][vid] = list(v)
                else: w[3] = max(w[3], v[3]); w[4] += v[4]
    out = []
    for p in POLITICOS_LISTA:
        a = agg.get(p["n"], {"exp": 0, "chat": 0, "tit": 0, "can": {}, "vids": {}, "hoy": 0})
        vivos = sorted(([vid] + v for vid, v in a["vids"].items()), key=lambda x: -x[4])[:25]
        cid = est["canal"].get(p["n"]) or None
        vids_yt = est["videos"].get(p["n"], {}).get("l", [])
        en_vivos = sum(v[3] for v in a["vids"].values())                  # personas en los vivos donde aparecio (pico de cada uno)
        en_videos = sum(v.get("vistas", 0) for v in vids_yt)              # vistas de sus videos del mes en YouTube
        out.append({"n": p["n"], "aud": en_vivos + en_videos, "aud_vivos": en_vivos, "aud_videos": en_videos, "cargo": p["cargo"], "lugar": p["lugar"], "grupo": p["grupo"], "canal": cid if cid in canales and (canales[cid].get("verificado") or canales[cid].get("politico") == p["n"]) else None,
                    "horas": round(a["exp"] / 60), "chat": a["chat"], "hoy": round(a["hoy"] / 60),
                    "canales": sorted(a["can"].items(), key=lambda x: -(x[1][0] * 10 + x[1][1]))[:8],
                    "vivos": [{"vid": x[0], "tit": x[1], "cid": x[2], "t": x[3], "pico": x[4], "min": x[5]} for x in vivos],
                    "videos": est["videos"].get(p["n"], {}).get("l", [])})
    escribir("politicos/AR.json", {"t": t, "dias": len(fs), "lista": out})

# ---------------------------------------------------------------- invitados y pronostico de pico
_NO_INVITADO = re.compile(r"^(invitados?|amigos|la banda|todos|el equipo|ustedes|vos|la gente|sorpresas?|m[aá]s|y m[aá]s|muchos m[aá]s|varios|el pibe|la previa|en vivo|live|hoy)$", re.I)
def invitados_de(titulo):
    t = unicodedata.normalize("NFC", titulo or "")
    m = re.search(r"\b(?:con|junto a|invitad[oa]s?:?|ft\.?|feat\.?)\s+(.+)", t, re.I)
    if not m: return []
    resto = re.split(r"\s[|•\-–]\s|\||•|#|\(|\[|!|\?|¿|¡", m.group(1))[0]
    out = []
    for p in re.split(r",|\s+y\s+|\s+e\s+|&|\+|/", resto):
        p = re.sub(r"[^\w\sáéíóúñüÁÉÍÓÚÑÜ.'-]", "", p).strip(" .-'")
        p = re.sub(r"\b(en vivo|live)\b", "", p, flags=re.I).strip()
        if not (3 <= len(p) <= 32) or len(p.split()) > 4 or _NO_INVITADO.match(p) or re.fullmatch(r"[\d\s]+", p): continue
        out.append(" ".join(w if w.isupper() and len(w) <= 3 else w.capitalize() for w in p.split()))
    return out[:8]

def generar_invitados(sesiones, canales):
    t = tmin_ahora()
    sesiones = [s for s in sesiones if s.get("dur", 0) >= 20 and s.get("dur", 0) <= 720 and s["fin"] >= t - 30 * 1440]
    por_prog = {}
    for s in sesiones:
        k = (s["cid"], nombre_programa(s.get("titulo")))
        por_prog.setdefault(k, []).append(s)
    ag = {}
    for (cid, prog), ss in por_prog.items():
        cuenta = {}
        for s in ss:
            for n in set(invitados_de(s.get("titulo"))): cuenta[n] = cuenta.get(n, 0) + 1
        for s in ss:
            for n in set(invitados_de(s.get("titulo"))):
                rol = "conductor" if len(ss) >= 3 and cuenta[n] / len(ss) >= 0.6 else "invitado"
                a = ag.setdefault((n.lower(), rol), {"n": n, "rol": rol, "apar": 0, "prom": 0, "pico": 0, "can": {}, "vid": None, "ult": 0})
                a["apar"] += 1; a["prom"] += s.get("prom") or 0
                if (s.get("pico") or 0) > a["pico"]: a["pico"] = s["pico"]; a["vid"] = s["vid"]
                a["can"][cid] = a["can"].get(cid, 0) + 1; a["ult"] = max(a["ult"], s["fin"])
    out = {"invitados": [], "conductores": []}
    for a in ag.values():
        a["prom"] = round(a["prom"] / a["apar"])
        out["invitados" if a["rol"] == "invitado" else "conductores"].append(a)
    for k in out: out[k] = sorted(out[k], key=lambda a: -a["prom"])[:150]
    escribir("invitados/AR.json", out)

def generar_pronostico(canales):
    """Por canal: pico y hora del pico de cada dia (ultimos 21 dias), para estimar el de hoy."""
    carpeta = os.path.join(DATOS, "dia", "AR")
    if not os.path.isdir(carpeta): return
    fs = sorted(f for f in os.listdir(carpeta) if f.endswith(".json"))[-21:]
    out = {}
    for f in fs:
        d = leer(f"dia/AR/{f}", {}); vids = d.get("vids", {})
        mx = {}
        for m in d.get("m", []):
            pc = {}
            for vid, v in m.get("d", {}).items():
                cid = (vids.get(vid) or {}).get("cid")
                if cid: pc[cid] = pc.get(cid, 0) + v
            for cid, v in pc.items():
                if v > mx.get(cid, (0, 0))[0]: mx[cid] = (v, m["t"])
        for cid, (v, tt) in mx.items():
            if v >= 500 and canales.get(cid, {}).get("pais") == "AR":
                hora = datetime.fromtimestamp(tt * 60, AR); out.setdefault(cid, []).append([f[:-5], v, hora.hour + hora.minute / 60])
    escribir("pronostico/AR.json", out)

# ---------------------------------------------------------------- grilla: transmisiones programadas
def hora_programada(vid):
    """Hora anunciada de una transmision (en minutos epoch), leida del reproductor de YouTube."""
    try:
        r = yt("player", videoId=vid)
        for d in recorrer(r):
            if "scheduledStartTime" in d: return int(int(d["scheduledStartTime"]) / 60)
    except Exception: pass
    return None

def actualizar_proximos(canales):
    viejo = {p["vid"]: p for p in (leer("proximos.json", {}) or {}).get("lista", [])}
    t = tmin_ahora(); lista = []
    pend = [(cid, vid, tit) for cid, l in PROXIMOS_VISTOS.items() if canales.get(cid, {}).get("pais") == "AR" for vid, tit in l]
    nuevos = [x for x in pend if x[1] not in viejo]
    with ThreadPoolExecutor(6) as ex:
        horas = dict(zip([x[1] for x in nuevos], ex.map(lambda x: hora_programada(x[1]), nuevos)))
    for cid, vid, tit in pend:
        tp = viejo[vid]["t"] if vid in viejo else horas.get(vid)
        if tp and t - 180 < tp < t + 8 * 1440: lista.append({"vid": vid, "cid": cid, "titulo": tit, "t": tp})
    # conservar las que siguen vigentes aunque este ciclo no se hayan visto
    vistos = {x["vid"] for x in lista}
    for p in viejo.values():
        if p["vid"] not in vistos and t - 180 < p["t"] < t + 8 * 1440 and p["cid"] not in PROXIMOS_VISTOS: lista.append(p)
    lista.sort(key=lambda x: x["t"])
    escribir("proximos.json", {"t": t, "lista": lista})

# ---------------------------------------------------------------- pedidos de canales (desde la app)
TOPICO_PEDIDOS = "vivosar-pedidos-5e81c2a97d"
TOPICO_USO = "ratingstream-uso-3c8e1f6a90"   # la app manda, al cerrarse, que pantallas se miraron (anonimo)

def contar_uso():
    """Cuenta que pantallas usa la gente. Cada celular manda un codigo al azar (no se sabe quien es) y la lista de
    pantallas que abrio. ntfy guarda 12 horas: se acumula aca por dia (ultimos 90 dias)."""
    uso = leer("uso.json", {"ult": 0, "dias": {}})
    try: txt = http(f"{NTFY}/{TOPICO_USO}/json?poll=1&since={uso['ult'] + 1 if uso.get('ult') else 'all'}", intentos=2, timeout=20)
    except Exception: return
    vistos = uso.setdefault("_u", {})
    for linea in txt.splitlines():
        try:
            m = json.loads(linea)
            if m.get("event") != "message": continue
            uso["ult"] = max(uso.get("ult", 0), m.get("time", 0))
            x = json.loads(m["message"])
            u = str(x.get("u") or "")[:24]
            if not re.fullmatch(r"[a-z0-9]{6,24}", u): continue
            f = (datetime.fromtimestamp(m["time"], timezone.utc) - timedelta(hours=3)).strftime("%Y-%m-%d")
            d = uso["dias"].setdefault(f, {"usuarios": 0, "nuevos": 0, "sesiones": 0, "vistas": {}})
            clave = f + u
            if clave not in vistos.setdefault(f, []): vistos[f].append(clave); d["usuarios"] += 1
            if x.get("n"): d["nuevos"] += 1
            d["sesiones"] += 1
            for r in (x.get("r") or [])[:60]:
                r = re.sub(r"[^a-z0-9\-]", "", str(r).lower())[:30] or "dash"
                d["vistas"][r] = d["vistas"].get(r, 0) + 1
            if x.get("i"): d["instalada"] = d.get("instalada", 0) + 1
        except Exception: pass
    corte = sorted(uso["dias"])[-90:]
    uso["dias"] = {k: uso["dias"][k] for k in corte}
    uso["_u"] = {k: v for k, v in vistos.items() if k in uso["dias"] and k >= corte[-3:][0]} if corte else {}
    escribir("uso.json", uso)
TOPICO_INV = "ratingstream-inv-7d2a91c4e6"   # invitaciones: altas y bajas (firmadas por Jorge) y teléfonos que las usan
def procesar_invitaciones():
    """Anota en accesos.json lo que llega por ntfy: invitaciones creadas, dadas de baja y en qué teléfono se usa cada una.
    La app verifica las firmas; acá solo se ordena. Cada invitación queda atada al primer teléfono que la abre."""
    acc = leer("accesos.json", {"ult": 0, "altas": {}, "bajas": {}, "disp": {}})
    for k in ("altas", "bajas", "disp"): acc.setdefault(k, {})
    try: txt = http(f"{NTFY}/{TOPICO_INV}/json?poll=1&since={acc['ult'] + 1 if acc.get('ult') else 'all'}", intentos=2, timeout=15)
    except Exception: return
    msgs = []
    for linea in txt.splitlines():
        try:
            m = json.loads(linea)
            if m.get("event") != "message" or (m.get("time") or 0) <= acc.get("ult", 0): continue
            msgs.append((m["time"], json.loads(m["message"])))
        except Exception: pass
    if not msgs: return
    ok = lambda v, n=120: isinstance(v, str) and 0 < len(v) <= n and re.fullmatch(r"[A-Za-z0-9_\-.]+", v)
    orden = {"alta": 0, "baja": 1, "act": 2}
    avisos = []
    for t, x in sorted(msgs, key=lambda z: (orden.get(z[1].get("t"), 9), z[0])):
        acc["ult"] = max(acc.get("ult", 0), t)
        i, tipo = x.get("id"), x.get("t")
        if not ok(i, 24): continue
        if tipo == "alta" and ok(x.get("n"), 300) and ok(x.get("s"), 100) and len(acc["altas"]) < 2000:
            acc["altas"][i] = {"n": x["n"], "s": x["s"], "t": x.get("ts") if isinstance(x.get("ts"), int) else t * 1000}
        elif tipo == "baja" and isinstance(x.get("ts"), int) and ok(x.get("s"), 100):
            acc["bajas"][i] = {"ts": x["ts"], "s": x["s"]}
        elif tipo == "act" and ok(x.get("fp"), 40) and ok(x.get("d"), 20) and len(acc["disp"]) < 2000:
            dp = acc["disp"].get(i)
            if not dp:
                acc["disp"][i] = {"fp": x["fp"], "d": [x["d"]], "t": t}
                if i in acc["altas"]: avisos.append(("Alguien abrió su invitación", "Una de tus invitaciones de RatingStream ya está activa en un teléfono. Tocá para ver quién."))
            elif dp["fp"] == x["fp"] and x["d"] not in dp["d"] and len(dp["d"]) < 3: dp["d"].append(x["d"])
            elif dp["fp"] != x["fp"] and not dp.get("reenv"):
                dp["reenv"] = t
                avisos.append(("Una invitación se intentó usar en otro teléfono", "Alguien reenvió una invitación de RatingStream y no pudo entrar. Tocá para ver de quién era."))
    escribir("accesos.json", acc)
    for tit, cuerpo in avisos[:5]: publicar_alerta(tit, cuerpo, SITIO + "#/invitaciones", "invitacion")
def procesar_pedidos(canales):
    ped = leer("pedidos.json", [])
    ult = max([p.get("_t", 0) for p in ped] or [0])
    try: txt = http(f"{NTFY}/{TOPICO_PEDIDOS}/json?poll=1&since={ult + 1 if ult else 'all'}", intentos=2, timeout=15)
    except Exception: return
    for linea in txt.splitlines():
        try: m = json.loads(linea)
        except Exception: continue
        if m.get("event") != "message" or (m.get("time") or 0) <= ult: continue
        q = (m.get("message") or "").strip()[:200]
        cid = None
        x = re.search(r"(UC[\w-]{22})", q)
        if x: cid = x.group(1)
        else:
            h = re.search(r"(@[\w.\-]{3,})", q)
            if h: cid = resolver_handle(h.group(1))
            elif "youtube.com/" in q or "youtu.be/" in q:
                try:
                    r = yt("navigation/resolve_url", url=q if q.startswith("http") else "https://" + q)
                    cid = r.get("endpoint", {}).get("browseEndpoint", {}).get("browseId")
                    if not cid:
                        v = r.get("endpoint", {}).get("watchEndpoint", {}).get("videoId")
                        if v:
                            for d in recorrer(yt("next", videoId=v)):
                                b = d.get("videoOwnerRenderer", {}).get("navigationEndpoint", {}).get("browseEndpoint", {}).get("browseId")
                                if b: cid = b; break
                except Exception: cid = None
        p = {"_t": m.get("time"), "fecha": time.strftime("%d/%m %H:%M", time.gmtime((m.get("time") or 0) - 3 * 3600)), "texto": q}
        if not cid or not cid.startswith("UC") or cid in excluidos(): p["estado"] = "no"
        elif cid in canales: p.update(estado="ya", cid=cid, nombre=canales[cid].get("nombre"))
        else:
            try: i = info_canal(cid)
            except Exception: i = {}
            if not i.get("nombre"): p["estado"] = "no"
            else:
                iso = EN_A_ISO.get(i.get("pais_en") or "") or "AR"
                canales[cid] = {"id": cid, "auto": True, "pedido": True, "pais": iso, "cat": cat_adivinada(i.get("nombre"), i.get("texto"), iso, ""),
                                "nombre": i.get("nombre"), "imagen": i.get("imagen"), "handle": i.get("handle"), "verificado": i.get("verificado"), "alta": tmin_ahora()}
                p.update(estado="ok", cid=cid, nombre=i.get("nombre"))
        publicar_alerta("Pedido de canal: " + {"ok": "agregado", "ya": "ya estaba", "no": "no encontrado"}[p["estado"]], (p.get("nombre") or q)[:120], f"https://jro-ar.github.io/livedata-ar/#/pedir", "pedido")
        ped.insert(0, p)
    escribir("pedidos.json", ped[:100])

# ---------------------------------------------------------------- alertas (avisos al celular)
def leer_config_alertas():
    """La app publica la configuracion (favoritos y tipos de aviso) en un tema de ntfy; aca se guarda la ultima."""
    cfg = leer("notif_config.json", None)
    try:
        txt = http(f"{NTFY}/{TOPICO_CFG}/json?poll=1&since=all", intentos=2, timeout=15)
        ult = None
        for linea in txt.splitlines():
            try:
                m = json.loads(linea)
                if m.get("event") == "message": ult = m
            except Exception: pass
        if ult:
            nuevo = json.loads(ult["message"])
            nuevo["_t"] = ult.get("time")
            if not cfg or (nuevo.get("_t") or 0) >= (cfg.get("_t") or 0):
                cfg = nuevo; escribir("notif_config.json", cfg)
    except Exception:
        pass
    return cfg or {}

def _num_likes(txt):
    m = re.match(r"\s*([\d.,]+)\s*(k|mil|m|M|mill)?", txt or "")
    if not m: return None
    n, suf = m.group(1), (m.group(2) or "").lower()
    if suf: n = float(n.replace(".", "").replace(",", ".")) if "," in n else float(n)
    else: n = float(n.replace(".", "").replace(",", ""))
    return int(n * (1000 if suf in ("k", "mil") else 1000000 if suf in ("m", "mill") else 1))

def likes_de(vid):
    r = yt("next", videoId=vid, gl="AR", hl="es-419")
    txt = json.dumps(r, ensure_ascii=False)
    i = txt.find('"likeButtonViewModel": {')
    if i < 0: return None
    m = re.search(r'"title":\s*"([^"]{1,14})"', txt[i:i + 4000])
    return _num_likes(m.group(1)) if m else None

def medir_likes(t):
    """Likes de los vivos argentinos (interaccion). Una vez por hora, los 80 vivos con mas gente. Se guarda el maximo por vivo, por mes."""
    a = leer("ahora.json", {})
    lives = sorted([l for l in a.get("lives", []) if l.get("p") == "AR"], key=lambda l: -l.get("viewers", 0))[:80]
    if not lives: return
    mes = datetime.fromtimestamp(t * 60, AR).strftime("%Y-%m")
    arch = f"likes/AR/{mes}.json"
    d = leer(arch, {})
    def uno(l):
        try: return l, likes_de(l["vid"])
        except Exception: return l, None
    with ThreadPoolExecutor(8) as ex:
        for l, n in ex.map(uno, lives):
            if n is None: continue
            if l["vid"] not in d:
                # los vivos 24/7 (TN, C5N...) traen «me gusta» de meses anteriores: se cuenta solo lo ganado este mes
                ini_mes = int(datetime.strptime(mes + "-01", "%Y-%m-%d").replace(tzinfo=AR).timestamp() // 60)
                base = 0 if (l.get("ini") or 0) >= ini_mes else n
                d[l["vid"]] = [l["cid"], 0, 0, (l.get("titulo") or "")[:90], 0, base]
            x = d[l["vid"]]
            if len(x) < 6:  # registros viejos sin base: si el vivo empezó antes del mes, la base es lo ya medido
                ini_mes = int(datetime.strptime(mes + "-01", "%Y-%m-%d").replace(tzinfo=AR).timestamp() // 60)
                x.append(0 if (l.get("ini") or 0) >= ini_mes else x[1])
            x[1] = max(x[1], n); x[2] = t; x[4] = max(x[4] if len(x) > 4 else 0, l.get("viewers", 0))
            d[l["vid"]] = x
    escribir(arch, d)

def detectar_noche(tot, hoy, t):
    """Noches especiales automaticas: si la audiencia total de Argentina queda muy por encima de lo normal para esa hora
    (1,6 veces o mas y mas de 500 mil personas), se guarda como «noche especial» y se avisa a Jorge una sola vez."""
    hoy_l = tot.get(hoy) or []
    previos = [tot[d] for d in sorted(tot) if d < hoy][-7:]
    if len(hoy_l) < 4 or len(previos) < 3: return
    mod = lambda x: (x - 180) % 1440
    def normal(tt):
        vals = []
        for l in previos:
            cerca = [n for (x, n) in l if abs(mod(x) - mod(tt)) <= 10]
            if cerca: vals.append(sum(cerca) / len(cerca))
        return sum(vals) / len(vals) if len(vals) >= 3 else None
    ult_t, ult_n = hoy_l[-1]
    nm = normal(ult_t)
    est = leer("noches.json", {"lista": [], "abierta": None})
    ab = est.get("abierta")
    if nm and ult_n >= 500000 and ult_n / nm >= 1.6:
        if not ab:
            hh = datetime.fromtimestamp(ult_t * 60, AR).strftime("%H%M")
            ab = est["abierta"] = {"id": f"{hoy}-{hh}", "fecha": hoy, "desde": ult_t, "hasta": ult_t, "pico": ult_n, "pico_t": ult_t, "normal": round(nm), "auto": True}
            publicar_alerta("🔥 Pasa algo grande en el streaming", f"{ult_n:,.0f} personas mirando a la vez: {ult_n / nm:.1f} veces más que lo normal a esta hora. Queda guardado como noche especial.".replace(",", "."),
                            f"{SITIO}#/noche/{ab['id']}", "fire")
        ab["hasta"] = ult_t
        if ult_n > ab["pico"]: ab["pico"], ab["pico_t"] = ult_n, ult_t
    elif ab and ult_t - ab["hasta"] > 20:
        if ab["hasta"] - ab["desde"] >= 20: est["lista"] = (est.get("lista") or []) + [ab]
        est["abierta"] = None
    else:
        if not ab: return
    escribir("noches.json", est)

def publicar_alerta(titulo, cuerpo, url, etiqueta, topico=TOPICO_ALERTAS):
    try:
        datos = json.dumps({"topic": topico, "title": titulo, "message": cuerpo, "click": url}).encode("utf-8")
        req = urllib.request.Request(NTFY, data=datos, method="POST", headers={"Content-Type": "application/json"})
        urllib.request.urlopen(req, timeout=15).read()
    except Exception as e:
        log("no se pudo avisar:", e)

def leer_usuarios():
    """Configuraciones de cada celular (favoritos, tipos de aviso y alertas a medida). ntfy guarda los mensajes 12 horas:
    por eso se acumulan aca."""
    us = leer("usuarios.json", {})
    ult = max([u.get("_t", 0) for u in us.values()] or [0])
    try:
        txt = http(f"{NTFY}/{TOPICO_USUARIOS}/json?poll=1&since={ult + 1 if ult else 'all'}", intentos=2, timeout=15)
        for linea in txt.splitlines():
            try:
                m = json.loads(linea)
                if m.get("event") != "message": continue
                x = json.loads(m["message"])
                u = str(x.get("u") or "")
                if not re.fullmatch(r"rs-[a-z0-9]{10,20}", u): continue
                us[u] = {"favs": [f for f in (x.get("favs") or []) if isinstance(f, str)][:200], "tipos": x.get("tipos") or {},
                         "solo1": bool(x.get("solo1")), "reglas": [r for r in (x.get("reglas") or []) if isinstance(r, dict)][:30], "_t": m.get("time", 0)}
            except Exception: pass
        escribir("usuarios.json", us)
    except Exception: pass
    return us

def revisar_alertas(canales, activos, t):
    cfg = leer_config_alertas()
    usuarios = {TOPICO_ALERTAS: {"favs": cfg.get("favs") or [], "tipos": cfg.get("tipos") or {}, "solo1": cfg.get("solo1"), "reglas": cfg.get("reglas") or []}}
    usuarios.update(leer_usuarios())
    records = leer("records.json", {})
    estado = leer("alertas_estado.json", {})
    hist = leer("alertas.json", [])
    vivos = [a for a in activos.values() if t - a.get("ult", 0) <= MUESTRA_MIN + 1 and canales.get(a["cid"])]
    pc = {}
    for a in vivos: pc[a["cid"]] = pc.get(a["cid"], 0) + a.get("viewers", 0)
    eventos = []
    asc = []
    for a in vivos:
        s = a.get("serie", [])
        base = min(s, key=lambda p: abs(p[0] - (t - 60))) if s else None
        if base and abs(base[0] - (t - 60)) <= 12:
            g = a["viewers"] - base[1]
            if g >= 1000 and base[1] and g / base[1] >= 0.25: asc.append((g, a))
    asc.sort(key=lambda x: -x[0])
    for i, (g, a) in enumerate(asc):
        eventos.append(("ascenso", a, i == 0, f"🔥 {canales[a['cid']]['nombre']} en ascenso", f"+{g:,} espectadores en la última hora ({a['viewers']:,} ahora)".replace(",", ".")))
    mgl = []
    for a in vivos:
        ms = a.get("mg_serie", [])
        if len(ms) >= 2 and ms[-1][1] - ms[0][1] >= 300: mgl.append((ms[-1][1] - ms[0][1], a))
    mgl.sort(key=lambda x: -x[0])
    for i, (g, a) in enumerate(mgl):
        eventos.append(("mg", a, i == 0, f"❤️ {canales[a['cid']]['nombre']}: MG al rojo", f"+{g:,} me gusta en 2 horas".replace(",", ".")))
    for a in sorted(vivos, key=lambda x: -x.get("viewers", 0)):
        if t - a.get("visto", t) <= 20 and t - a.get("ini", t) <= 30:
            eventos.append(("recien", a, True, f"⚡ {canales[a['cid']]['nombre']} salió en vivo", f"{a['titulo']} · {a['viewers']:,} espectadores".replace(",", ".")))
    carpeta_ar = os.path.join(DATOS, "dia", "AR")
    hay_historia = os.path.isdir(carpeta_ar) and len(os.listdir(carpeta_ar)) >= 4
    for cid, n in (pc.items() if hay_historia else []):
        r = records.get(cid, 0)
        if r >= 1000 and n >= 0.9 * r:
            a = max((x for x in vivos if x["cid"] == cid), key=lambda x: x["viewers"])
            eventos.append(("record", a, True, f"🏆 {canales[cid]['nombre']} cerca de su récord", f"{n:,} espectadores ({round(n * 100 / r)}% de su máximo)".replace(",", ".")))
    nombre = lambda c: canales.get(c, {}).get("nombre", "un canal")
    fmt = lambda n: f"{n:,}".replace(",", ".")
    for topico, u in usuarios.items():
        favs = set(u.get("favs") or [])
        tipos = {"ascenso": True, "record": True, "recien": True, "mg": True, **(u.get("tipos") or {})}
        solo1 = bool(u.get("solo1"))
        pref = "" if topico == TOPICO_ALERTAS else topico + ":"
        envios = []
        for tipo, a, es1, titulo, cuerpo in eventos:
            cid = a["cid"]
            if cid not in favs or not tipos.get(tipo, True) or (solo1 and not es1): continue
            clave = f"{pref}{cid}:{tipo}"
            if t - estado.get(clave, 0) < 360: continue          # como mucho un aviso de cada tipo cada 6 horas por canal
            envios.append((clave, tipo, cid, a.get("vid"), titulo, cuerpo))
        # alertas a medida: se avisan una vez por dia cada una
        for i, r in enumerate(u.get("reglas") or []):
            cid, tipo = r.get("cid"), r.get("tipo")
            if cid not in canales: continue
            n = pc.get(cid, 0)
            ok, titulo, cuerpo = False, "", ""
            if tipo == "vivo" and n > 0: ok, titulo, cuerpo = True, f"⚡ {nombre(cid)} está en vivo", f"{fmt(n)} personas mirando ahora"
            elif tipo == "supera" and r.get("n") and n >= int(r["n"]): ok, titulo, cuerpo = True, f"🎯 {nombre(cid)} pasó los {fmt(int(r['n']))}", f"Ahora tiene {fmt(n)} personas mirando"
            elif tipo == "gana" and r.get("cid2") in canales and n > 0 and n > pc.get(r["cid2"], 0):
                ok, titulo, cuerpo = True, f"🥊 {nombre(cid)} le gana a {nombre(r['cid2'])}", f"{fmt(n)} contra {fmt(pc.get(r['cid2'], 0))}"
            clave = f"{pref}regla:{cid}:{tipo}:{r.get('n') or r.get('cid2') or ''}"
            if ok and t - estado.get(clave, 0) >= 720: envios.append((clave, "regla", cid, None, titulo, cuerpo))
        for clave, tipo, cid, vid, titulo, cuerpo in envios:
            estado[clave] = t
            url = f"https://jro-ar.github.io/livedata-ar/#/canal/{cid}"
            publicar_alerta(titulo, cuerpo, url, "bell", topico)
            if topico == TOPICO_ALERTAS:
                hist.insert(0, {"t": t, "tipo": tipo, "cid": cid, "vid": vid, "titulo": titulo, "cuerpo": cuerpo})
                log("aviso:", titulo)
    escribir("alertas_estado.json", {k: v for k, v in estado.items() if t - v < 1440})
    try: resumen_manana(canales, t)
    except Exception: traceback.print_exc()
    escribir("alertas.json", hist[:300])

def resumen_manana(canales, t):
    """Todos los dias a las 9 manda el resumen de ayer; los lunes, ademas, el aviso del informe semanal."""
    ahora = datetime.fromtimestamp(t * 60, AR)
    if ahora.hour < 9: return
    est = leer("resumen_estado.json", {})
    hoy = fecha(ahora)
    if est.get("dia") == hoy: return
    ayer = fecha(ahora - timedelta(days=1))
    res = (leer("resumen/AR.json", {}) or {}).get(ayer) or {}
    if not res: return
    nombre = lambda c: canales.get(c, {}).get("nombre", "—")
    fmt = lambda n: f"{int(n):,}".replace(",", ".")
    top = sorted(res.items(), key=lambda x: -(x[1].get("pico") or 0))[:3]
    tot = (leer("totales/AR.json", {}) or {}).get(ayer) or []
    pico_tot = max([n for _, n in tot] or [0])
    hv = sorted(res.items(), key=lambda x: -(x[1].get("horas") or 0))[:1]
    lineas = [f"🥇 {nombre(top[0][0])}: pico de {fmt(top[0][1]['pico'])}"] if top else []
    lineas += [f"{['🥈', '🥉'][i]} {nombre(c)}: {fmt(x['pico'])}" for i, (c, x) in enumerate(top[1:3])]
    if pico_tot: lineas.append(f"👥 Pico total del streaming: {fmt(pico_tot)} personas a la vez")
    if hv: lineas.append(f"⏱ Más horas vistas: {nombre(hv[0][0])} ({fmt(hv[0][1].get('horas') or 0)} h)")
    titulo = f"Resumen de ayer: ganó {nombre(top[0][0])}" if top else "Resumen de ayer"
    cuerpo = "\n".join(lineas)
    escribir("resumen_dia.json", {"fecha": ayer, "titulo": titulo, "lineas": lineas})
    for topico in (TOPICO_RESUMEN, TOPICO_ALERTAS):
        publicar_alerta(titulo, cuerpo, "https://jro-ar.github.io/livedata-ar/#/nota/ayer", "sunrise", topico)
    if ahora.weekday() == 0:
        for topico in (TOPICO_RESUMEN, TOPICO_ALERTAS):
            publicar_alerta("📊 Ya está el informe de la semana", "Ranking de canales, programas y marcas de los últimos 7 días. Tocá para verlo o bajarlo en PDF.",
                            "https://jro-ar.github.io/livedata-ar/#/informe/d7", "chart", topico)
    est["dia"] = hoy; escribir("resumen_estado.json", est)
    log("resumen de la manana enviado")

# ---------------------------------------------------------------- muestras
def escanear(canales, solo_ar=False):
    """Revisa los canales y devuelve los vivos encontrados con sus espectadores exactos."""
    ctrl = leer("control.json", {})
    t = tmin_ahora()
    ids = []
    for cid, c in canales.items():
        if solo_ar and c.get("pais") != "AR": continue
        k = ctrl.get(cid, {})
        reciente = t - k.get("vivo", 0) < 3 * 1440
        if reciente or t - k.get("scan", 0) >= 30 or c.get("pais") == "AR":
            ids.append(cid)
    def uno(cid):
        try: return cid, vivos_del_canal(cid), None
        except Exception as e: return cid, [], str(e)[:80]
    vivos, errores = [], 0
    with ThreadPoolExecutor(12) as ex:
        for cid, lista, err in ex.map(uno, ids):
            k = ctrl.setdefault(cid, {})
            if err: errores += 1; continue
            k["scan"] = t
            if lista: k["vivo"] = t
            for v in lista:
                v["cid"] = cid; vivos.append(v)
    escribir("control.json", ctrl)
    det = completar(vivos)
    log(f"escaneo: {len(ids)} canales, {len(det)} vivos, {sum(x['viewers'] for x in det)} espectadores, {errores} errores")
    return det, errores, len(ids)

def completar(vivos):
    def d(v):
        try: return v, detalle_vivo(v["vid"])
        except Exception: return v, {"vivo": None, "viewers": None, "titulo": None, "fecha_txt": None}
    out = []
    with ThreadPoolExecutor(12) as ex:
        for v, x in ex.map(d, vivos):
            if x["vivo"] is False: continue
            n = x["viewers"] if x["viewers"] is not None else v.get("aprox")
            if n is None: continue
            out.append({"vid": v["vid"], "cid": v["cid"], "titulo": x["titulo"] or v.get("titulo"), "viewers": n, "fecha_txt": x["fecha_txt"]})
    return out

# ---------------------------------------------------------------- guardado
def pct(a, b):
    return round((a - b) * 100 / b, 1) if b else None

def por_canal(d, vids):
    out = {}
    for vid, n in d.items():
        cid = vids.get(vid, {}).get("cid")
        if cid: out[cid] = out.get(cid, 0) + n
    return out

def cercano(dia, t, tol=20):
    if not dia or not dia.get("m"): return None
    m = min(dia["m"], key=lambda s: abs(s["t"] - t))
    return m if abs(m["t"] - t) <= tol else None

def resumir_dia(dia):
    res = {}
    for s in dia.get("m", []):
        for cid, n in por_canal(s["d"], dia.get("vids", {})).items():
            r = res.setdefault(cid, [0, 0, 0])
            r[0] = max(r[0], n); r[1] += n; r[2] += 1
    return {cid: {"pico": r[0], "prom": round(r[1] / r[2]), "min": r[2] * MUESTRA_MIN, "horas": round(r[1] * MUESTRA_MIN / 60)} for cid, r in res.items()}

def actualizar_activos(vivos, t, completo):
    """Lleva la cuenta de cada transmision: inicio, pico, promedio, me gusta."""
    activos = leer("activos.json", {})
    fin = leer("finalizados.json", [])
    vistos = set()
    for v in vivos:
        vistos.add(v["vid"])
        a = activos.get(v["vid"])
        if not a:
            ini = inicio_desde_texto(v.get("fecha_txt"), t) or t
            a = activos[v["vid"]] = {"vid": v["vid"], "cid": v["cid"], "titulo": v["titulo"], "ini": ini, "visto": t,
                                     "pico": 0, "pico_t": t, "suma": 0, "n": 0, "faltas": 0, "serie": []}
        a["titulo"] = v["titulo"] or a["titulo"]; a["ult"] = t; a["faltas"] = 0
        a["viewers"] = v["viewers"]
        if v["viewers"] > a["pico"]: a["pico"], a["pico_t"] = v["viewers"], t
        if completo: a["suma"] += v["viewers"]; a["n"] += 1
        a["serie"] = [p for p in a["serie"] if t - p[0] <= 130] + [[t, v["viewers"]]]
    if completo:
        for vid in list(activos):
            if vid in vistos: continue
            a = activos[vid]; a["faltas"] = a.get("faltas", 0) + 1
            if a["faltas"] >= 2 or t - a.get("ult", t) > 60:
                rf = {"vid": vid, "cid": a["cid"], "titulo": a["titulo"], "ini": a["ini"], "fin": a.get("ult", t),
                      "dur": a.get("ult", t) - a["ini"], "pico": a["pico"], "pico_t": a["pico_t"],
                      "prom": round(a["suma"] / max(a["n"], 1)), "mg": a.get("mg"), "ultv": a.get("viewers"),
                      "chat": round(sum(p[1] for p in a.get("chat_serie", [])) / len(a["chat_serie"]), 1) if a.get("chat_serie") else None}
                hc = leer(f"vivos/{a['cid']}.json", [])
                escribir(f"vivos/{a['cid']}.json", [rf] + [x for x in hc if x["vid"] != vid][:299])
                fin.insert(0, {"vid": vid, "cid": a["cid"], "titulo": a["titulo"], "ini": a["ini"], "fin": a.get("ult", t),
                               "dur": a.get("ult", t) - a["ini"], "pico": a["pico"], "pico_t": a["pico_t"],
                               "prom": round(a["suma"] / max(a["n"], 1)), "mg": a.get("mg"), "ultv": a.get("viewers")})
                del activos[vid]
        escribir("finalizados.json", fin[:FINALIZADOS_MAX])
    return activos

def actualizar_megustas(activos, canales, t):
    ar = [a for a in activos.values() if canales.get(a["cid"], {}).get("pais") == "AR" and a.get("viewers", 0) >= 50]
    def uno(a):
        try:
            mg, cont = megustas(a["vid"], con_chat=True)
            chat = None
            if cont and a.get("viewers", 0) >= 300:
                try:
                    chat, nuevos, ult = ritmo_chat(cont, a.get("chat_ult_ms", 0))
                    a["chat_ult_ms"] = ult; a["_chat_txt"] = nuevos
                except Exception: chat = None
            return a, mg, chat
        except Exception: return a, None, None
    with ThreadPoolExecutor(10) as ex:
        for a, mg, chat in ex.map(uno, ar):
            if chat is not None:
                a["chat"] = chat
                a["chat_serie"] = [p for p in a.get("chat_serie", []) if t - p[0] <= 720] + [[t, chat]]
            if mg is None: continue
            a["mg"] = mg
            a["mg_serie"] = [p for p in a.get("mg_serie", []) if t - p[0] <= 130] + [[t, mg]]

def vids_de_relevo(items, t):
    """items: [(vid, cid, viewers, ini)]. Cuando un canal cambia de programa, por unos minutos el vivo que termina
    y el que empieza figuran los dos al aire con casi el mismo publico. Para no contarlo dos veces, en ese cruce
    se cuenta solo el mayor de los dos."""
    por = {}
    for vid, cid, n, ini in items: por.setdefault(cid, []).append((vid, n or 0, ini))
    fuera = set()
    for l in por.values():
        if len(l) < 2: continue
        nuevos = [x for x in l if x[2] is not None and t - x[2] <= 20]
        viejos = [x for x in l if x[2] is not None and t - x[2] >= 60 and x[0] not in fuera]
        for nv in nuevos:
            if not viejos: break
            vj = max(viejos, key=lambda x: x[1])
            fuera.add(nv[0] if nv[1] <= vj[1] else vj[0])
    return fuera

def guardar_rapido(canales, activos, t):
    """Escribe ahora.json y la serie reciente (cada 2 minutos)."""
    records = leer("records.json", {})
    lives = []
    pc = {}
    def vigente(a):
        c = canales.get(a["cid"])
        if not c: return False
        # Argentina se revisa cada 2 minutos: si un vivo no respondio en la ultima revision, ya termino (evita sumarlo dos veces)
        limite = TICK_MIN + 1 if c.get("pais") == "AR" else MUESTRA_MIN + 1
        return t - a.get("ult", 0) <= limite
    vig = [a for a in activos.values() if vigente(a)]
    relevo = vids_de_relevo([(a["vid"], a["cid"], a["viewers"], a.get("ini")) for a in vig], t)
    for a in vig:
        c = canales.get(a["cid"])
        if a["vid"] in relevo: continue
        pc[a["cid"]] = pc.get(a["cid"], 0) + a["viewers"]
        s = a.get("serie", [])
        hace1h = min(s, key=lambda p: abs(p[0] - (t - 60))) if s else None
        v1h = hace1h[1] if hace1h and abs(hace1h[0] - (t - 60)) <= 12 else None
        mgs = a.get("mg_serie", [])
        mg2h = (mgs[-1][1] - mgs[0][1]) if len(mgs) >= 2 else None
        lives.append({"vid": a["vid"], "cid": a["cid"], "p": c.get("pais"), "titulo": a["titulo"], "viewers": a["viewers"],
                      "ini": a["ini"], "visto": a.get("visto"), "pico": a["pico"], "v1h": v1h, "mg": a.get("mg"), "mg2h": mg2h,
                      "mg2h_min": (mgs[-1][0] - mgs[0][0]) if len(mgs) >= 2 else None, "chat": a.get("chat"),
                      "chat_s": [p[1] for p in a.get("chat_serie", [])][-36:]})
    for cid, n in pc.items():
        if n > records.get(cid, 0): records[cid] = n
    escribir("records.json", records)
    lives.sort(key=lambda x: -x["viewers"])
    # comparacion con ayer (por canal) desde el archivo del dia
    ayer = fecha(datetime.fromtimestamp((t - 1440) * 60, AR))
    pc_ayer, tot_ayer = {}, {}
    for p in PAISES:
        dia = leer(f"dia/{p}/{ayer}.json", None)
        s = cercano(dia, t - 1440)
        if s:
            x = por_canal(s["d"], dia["vids"])
            pc_ayer.update(x); tot_ayer[p] = sum(x.values())
    for l in lives:
        l["delta_pct"] = pct(pc[l["cid"]], pc_ayer.get(l["cid"])) if pc_ayer.get(l["cid"]) else None
    # resumen por pais
    hoy = fecha(datetime.fromtimestamp(t * 60, AR))
    paises = {}
    for p in PAISES:
        lp = [l for l in lives if l["p"] == p]
        if not lp and p != "AR": continue
        tot = sum(l["viewers"] for l in lp)
        cats = {}
        for cid in {l["cid"] for l in lp}:
            n = pc[cid]; cat = canales[cid].get("cat", "Otros / Especializados")
            c = cats.setdefault(cat, {"viewers": 0, "lider": None, "lider_v": 0, "canales": 0, "vivos": 0})
            c["viewers"] += n; c["canales"] += 1
            if n > c["lider_v"]: c["lider"], c["lider_v"] = cid, n
        for l in lp: cats[canales[l["cid"]].get("cat", "Otros / Especializados")]["vivos"] += 1
        tot_dia = leer(f"totales/{p}.json", {}).get(hoy, [])
        serie = tot_dia + [[t, tot]]
        pico = max(serie, key=lambda x: x[1])
        dia_ayer = leer(f"dia/{p}/{ayer}.json", None)
        pico_ayer = max([sum(s["d"].values()) for s in dia_ayer["m"] if s["t"] <= t - 1440], default=None) if dia_ayer else None
        paises[p] = {"total": tot, "total_ayer": tot_ayer.get(p), "delta_pct": pct(tot, tot_ayer.get(p)), "canales": len({l["cid"] for l in lp}),
                     "vivos": len(lp), "pico": pico[1], "pico_t": pico[0], "pico_ayer": pico_ayer, "pico_delta_pct": pct(pico[1], pico_ayer),
                     "categorias": cats, "top": lp[0]["cid"] if lp else None}
    escribir("ahora.json", {"t": t, "iso": datetime.fromtimestamp(t * 60, AR).isoformat(timespec="minutes"), "paises": paises,
                            "lives": lives, "por_canal": pc, "por_canal_ayer": pc_ayer})
    # serie de alta resolucion de las ultimas 12 horas (Argentina)
    rec = leer("reciente_AR.json", {"t": [], "c": {}})
    n_prev = len(rec["t"])
    rec["t"].append(t)
    for cid in list(rec["c"]):
        rec["c"][cid].append(pc.get(cid))
    for cid, n in pc.items():
        if canales[cid].get("pais") == "AR" and cid not in rec["c"]:
            rec["c"][cid] = [None] * n_prev + [n]
    corte = t - RECIENTE_HORAS * 60
    desde = next((i for i, x in enumerate(rec["t"]) if x >= corte), len(rec["t"]))
    rec["t"] = rec["t"][desde:]
    for cid in list(rec["c"]):
        vals = rec["c"][cid][desde:]
        if all(v is None for v in vals): del rec["c"][cid]
        else: rec["c"][cid] = vals
    escribir("reciente_AR.json", rec)

def guardar_muestra(canales, vivos, t, activos=None):
    """Guarda la muestra de 10 minutos por pais: dia, totales, resumen, mapa de calor."""
    hoy = fecha(datetime.fromtimestamp(t * 60, AR))
    for p in PAISES:
        vp = [v for v in vivos if canales.get(v["cid"], {}).get("pais") == p]
        relevo = vids_de_relevo([(v["vid"], v["cid"], v["viewers"], (activos or {}).get(v["vid"], {}).get("ini") or v.get("ini")) for v in vp], t)
        vp = [v for v in vp if v["vid"] not in relevo]
        if not vp and not os.path.exists(os.path.join(DATOS, f"dia/{p}/{hoy}.json")) and p != "AR": continue
        dia = leer(f"dia/{p}/{hoy}.json", {"fecha": hoy, "m": [], "vids": {}})
        d = {}
        for v in vp:
            d[v["vid"]] = v["viewers"]
            m = dia["vids"].setdefault(v["vid"], {"cid": v["cid"], "titulo": v["titulo"]})
            m["titulo"] = v["titulo"] or m.get("titulo")
        g = {v["vid"]: activos[v["vid"]]["mg"] for v in vp if activos and activos.get(v["vid"], {}).get("mg") is not None}
        dia["m"].append({"t": t, "d": d, **({"g": g} if g else {})})
        escribir(f"dia/{p}/{hoy}.json", dia)
        tot = leer(f"totales/{p}.json", {})
        tot[hoy] = [[s["t"], sum(s["d"].values())] for s in dia["m"]]
        tot = dict(sorted(tot.items())[-DIAS_GUARDADOS:])
        escribir(f"totales/{p}.json", tot)
        if p == "AR":
            try: detectar_noche(tot, hoy, t)
            except Exception: traceback.print_exc()
        tc = unir_cats_totales(leer(f"totales_cat/{p}.json", {}))
        porcat = {}
        for v in vp:
            cat = canales[v["cid"]].get("cat", "Otros / Especializados")
            porcat[cat] = porcat.get(cat, 0) + v["viewers"]
        dc = tc.setdefault(hoy, {})
        for cat, n in porcat.items(): dc.setdefault(cat, []).append([t, n])
        tc = dict(sorted(tc.items())[-15:])
        escribir(f"totales_cat/{p}.json", tc)
        acc2 = {}
        for f, cats in list(tc.items())[-14:]:
            for cat, serie in cats.items():
                for tt, n in serie:
                    dt = datetime.fromtimestamp(tt * 60, AR)
                    a = acc2.setdefault(cat, {}).setdefault((dt.weekday(), dt.hour), [0, 0]); a[0] += n; a[1] += 1
        escribir(f"heatmap_cat/{p}.json", {cat: [{"dia": k[0], "hora": k[1], "prom": round(v[0] / v[1])} for k, v in sorted(d.items())] for cat, d in acc2.items()})
        res = leer(f"resumen/{p}.json", {})
        res[hoy] = resumir_dia(dia)
        escribir(f"resumen/{p}.json", dict(sorted(res.items())[-400:]))
        # mapa de calor: promedio 30 dias por dia de semana y hora
        acc = {}
        for f, serie in list(tot.items())[-30:]:
            for tt, n in serie:
                dt = datetime.fromtimestamp(tt * 60, AR)
                a = acc.setdefault((dt.weekday(), dt.hour), [0, 0]); a[0] += n; a[1] += 1
        escribir(f"heatmap/{p}.json", [{"dia": k[0], "hora": k[1], "prom": round(v[0] / v[1])} for k, v in sorted(acc.items())])
        carpeta = os.path.join(DATOS, "dia", p)
        dias = sorted(f[:-5] for f in os.listdir(carpeta) if f.endswith(".json"))
        for viejo in dias[:-DIAS_GUARDADOS]: os.remove(os.path.join(carpeta, viejo + ".json"))
    indice = {}
    for p in PAISES:
        carpeta = os.path.join(DATOS, "dia", p)
        if os.path.isdir(carpeta):
            indice[p] = sorted(f[:-5] for f in os.listdir(carpeta) if f.endswith(".json"))
    escribir("dias.json", indice)
    try:  # regla de los 5.000 suscriptores con los últimos datos de suscriptores
        si = leer("stats_indice.json", [])
        st = leer(f"stats/{si[-1]}.json", {}) if si else {}
        for cid, c in canales.items():
            sb = (st.get(cid) or {}).get("subs")
            if sb is not None: c["oculto"] = sb < 5000 and not (c.get("fijo") and c.get("cat") not in SIN_EXCEPCION_5K)
    except Exception: traceback.print_exc()
    escribir("canales.json", canales)
    escribir("paises.json", {k: v["nombre"] for k, v in PAISES.items()})

# ---------------------------------------------------------------- git
def subir():
    token = os.environ.get("GH_TOKEN"); repo = os.environ.get("GITHUB_REPOSITORY")
    if not token or not repo:
        log("(sin token: no se sube)"); return
    url = f"https://x-access-token:{token}@github.com/{repo}.git"
    def g(*a, check=True):
        return subprocess.run(["git", *a], cwd=DATOS, capture_output=True, text=True, check=check)
    if not os.path.isdir(os.path.join(DATOS, ".git")):
        g("init", "-q"); g("checkout", "-q", "-b", "datos")
    g("config", "user.name", "vivosar-bot"); g("config", "user.email", "vivosar-bot@users.noreply.github.com")
    g("add", "-A")
    tiene = g("rev-parse", "--verify", "HEAD", check=False).returncode == 0
    msg = "datos " + ahora_ar().strftime("%Y-%m-%d %H:%M")
    if tiene: g("commit", "-q", "--amend", "-m", msg, check=False)
    else: g("commit", "-q", "-m", msg)
    for i in range(3):
        r = subprocess.run(["git", "push", "-q", "-f", url, "HEAD:datos"], cwd=DATOS, capture_output=True, text=True)
        if r.returncode == 0: return
        log("error al subir, reintento", r.stderr[-200:]); time.sleep(5)

# ---------------------------------------------------------------- ciclo
def preparar():
    os.makedirs(DATOS, exist_ok=True)
    try: v = open(os.path.join(DATOS, "version.txt")).read().strip()
    except Exception: v = ""
    if v != VERSION_DATOS:
        log("formato de datos nuevo: se empieza de cero")
        for f in os.listdir(DATOS):
            if f != ".git": subprocess.run(["rm", "-rf", os.path.join(DATOS, f)])
        open(os.path.join(DATOS, "version.txt"), "w").write(VERSION_DATOS)
    try: recalcular_records()
    except Exception: traceback.print_exc()

def recalcular_records():
    """Arreglo de una sola vez: los records quedaron inflados por los cambios de programa (dos vivos del mismo
    canal sumados unos minutos). Se recalculan desde las muestras guardadas, sin contar esos cruces."""
    arr = leer("arreglos.json", {})
    if arr.get("records_relevo"): return
    rec = {}
    base = os.path.join(DATOS, "dia")
    for p in os.listdir(base) if os.path.isdir(base) else []:
        for f in sorted(os.listdir(os.path.join(base, p))):
            dia = leer(f"dia/{p}/{f}", None)
            if not dia: continue
            visto = {}
            for m in sorted(dia["m"], key=lambda x: x["t"]):
                items = []
                for vid, n in m["d"].items():
                    visto.setdefault(vid, m["t"]); items.append((vid, dia["vids"].get(vid, {}).get("cid"), n, visto[vid]))
                fuera = vids_de_relevo([x for x in items if x[1]], m["t"])
                pc = {}
                for vid, cid, n, _ in items:
                    if cid and vid not in fuera: pc[cid] = pc.get(cid, 0) + (n or 0)
                for cid, n in pc.items():
                    if n > rec.get(cid, 0): rec[cid] = n
    viejo = leer("records.json", {})
    for cid in viejo:
        if cid not in rec: rec[cid] = viejo[cid]
    escribir("records.json", rec)
    arr["records_relevo"] = tmin_ahora(); escribir("arreglos.json", arr)
    log("records recalculados sin cruces de programas:", len(rec))

def vuelta_completa(canales):
    t = tmin_ahora()
    ctrl = leer("ciclos.json", {"desc_ar": 0, "desc_otros": 0, "stats": 0})
    if not ctrl.get("vivos_mig"):      # una sola vez: historial por canal desde los finalizados existentes
        por = {}
        for f in leer("finalizados.json", []): por.setdefault(f["cid"], []).append(f)
        for cid, l in por.items(): escribir(f"vivos/{cid}.json", l[:300])
        ctrl["vivos_mig"] = 1
    if ctrl.get("cat_v") != 2:      # nueva forma de clasificar: se recalcula todo una vez
        ctrl["stats"] = 0; ctrl["cat_v"] = 2
    if time.time() - ctrl["desc_ar"] > 1800:
        try: descubrir(canales, ["AR"])
        except Exception: traceback.print_exc()
        ctrl["desc_ar"] = time.time()
    if time.time() - ctrl["desc_otros"] > 7200:
        try: descubrir(canales, [p for p in PAISES if p != "AR"])
        except Exception: traceback.print_exc()
        ctrl["desc_otros"] = time.time()
    try: procesar_pedidos(canales)
    except Exception: traceback.print_exc()
    try: actualizar_proximos(canales)
    except Exception: traceback.print_exc()
    recortar_paises(canales, leer("records.json", {}))
    hoy = fecha(ahora_ar())
    st = leer(f"stats/{hoy}.json", {})
    faltan = [c for c in canales if c not in st]
    try:
        if time.time() - ctrl["stats"] > 6 * 3600 or not st:
            actualizar_estadisticas(canales, hoy); ctrl["stats"] = time.time()
        elif faltan:
            actualizar_estadisticas(canales, hoy, solo=faltan[:40])
    except Exception: traceback.print_exc()
    global _POL_INICIO
    if not _POL_INICIO:
        _POL_INICIO = True
        try: seguir_politicos(canales, lote=200)
        except Exception: traceback.print_exc()
    if time.time() - ctrl.get("deriv", 0) > 3600:
        try: generar_derivados(canales); ctrl["deriv"] = time.time()
        except Exception: traceback.print_exc()
        try: generar_programas_y_audiencia(canales)
        except Exception: traceback.print_exc()
    escribir("ciclos.json", ctrl)
    vivos, errores, n = escanear(canales)
    if errores > n * 0.5:
        log("demasiados errores, muestra descartada"); return
    activos = actualizar_activos(vivos, t, True)
    try: actualizar_megustas(activos, canales, t)
    except Exception: traceback.print_exc()
    try: registrar_menciones(canales, activos, t)
    except Exception: traceback.print_exc()
    try: detectar_momentos(canales, activos, t)
    except Exception: traceback.print_exc()
    escribir("activos.json", activos)
    guardar_muestra(canales, vivos, t, activos)
    guardar_rapido(canales, activos, t)
    try: revisar_alertas(canales, activos, t)
    except Exception: traceback.print_exc()
    try:
        firma = json.dumps(sorted([(e.get("nombre"), e.get("twitch"), e.get("kick")) for e in json.load(open(CANALES_CFG, encoding="utf-8")) if "twitch" in e or "kick" in e]))
        firma += "v3"   # cambia cuando cambian las reglas de deteccion
        if time.time() - ctrl.get("plat", 0) > 86400 or ctrl.get("plat_firma") != firma:
            mapear_plataformas(canales); ctrl["plat"] = time.time(); ctrl["plat_firma"] = firma; escribir("ciclos.json", ctrl)
        medir_plataformas(t)
    except Exception: traceback.print_exc()

def vuelta_rapida(canales):
    t = tmin_ahora()
    activos = leer("activos.json", {})
    ar = [{"vid": a["vid"], "cid": a["cid"], "titulo": a["titulo"]} for a in activos.values() if canales.get(a["cid"], {}).get("pais") == "AR"]
    det = completar(ar)
    activos = actualizar_activos(det, t, False)
    try: detectar_momentos(canales, activos, t)
    except Exception: traceback.print_exc()
    escribir("activos.json", activos)
    guardar_rapido(canales, activos, t)
    log("rapida:", len(det), "vivos AR")

def hay_codigo_nuevo():
    sha = os.environ.get("GITHUB_SHA")
    if not sha: return False
    try:
        r = subprocess.run(["git", "ls-remote", "origin", "refs/heads/main"], cwd=RAIZ, capture_output=True, text=True, timeout=30)
        nuevo = (r.stdout.split() or [""])[0]
        return bool(nuevo) and nuevo != sha and subprocess.run(["git", "diff", "--quiet", sha, nuevo, "--", "recolector/recolectar.py", "canales.json", "excluidos.json", "politicos.json", "recolector/streamers.json"], cwd=RAIZ, capture_output=True).returncode != 0 if fetch_main() else False
    except Exception: return False

def fetch_main():
    try: return subprocess.run(["git", "fetch", "-q", "--depth=50", "origin", "main"], cwd=RAIZ, capture_output=True, timeout=60).returncode == 0
    except Exception: return False

def main():
    modo = sys.argv[1] if len(sys.argv) > 1 else "0"
    if modo in MODOS_PRUEBA: return MODOS_PRUEBA[modo]()
    minutos = float(modo)
    fin = time.time() + minutos * 60
    preparar()
    # Vigilante: si una vuelta se traba (una conexión que no responde), a los 25 minutos se corta todo
    # y el paso "Encadenar" del workflow arranca una tanda nueva. Así nunca quedan horas sin datos.
    import threading
    vigia = {"t": time.time()}
    def vigilar():
        while True:
            time.sleep(60)
            if time.time() - vigia["t"] > 25 * 60:
                log("VIGILANTE: la vuelta lleva más de 25 minutos trabada; reinicio el recolector")
                os._exit(3)
    threading.Thread(target=vigilar, daemon=True).start()
    n = 0
    while True:
        vigia["t"] = time.time()
        inicio = time.time()
        try:
            canales = asegurar_canales()
            try: procesar_invitaciones()
            except Exception: traceback.print_exc()
            if n % (MUESTRA_MIN // TICK_MIN) == 0:
                vuelta_completa(canales)
            else:
                vuelta_rapida(canales)
            subir()
        except Exception:
            traceback.print_exc()
        n += 1
        if n % 5 == 0 and hay_codigo_nuevo():
            log("hay una version nueva del recolector: termino esta tanda para que arranque la nueva"); break
        espera = TICK_MIN * 60 - (time.time() - inicio)
        if time.time() + max(espera, 0) > fin: break
        time.sleep(max(espera, 5))

# ---------------------------------------------------------------- pruebas
def prueba():
    for h in ("@LuzuTV", "@c5n"):
        cid = resolver_handle(h); log("resolver", h, cid)
        if not cid: continue
        log("info", info_canal(cid))
        vs = vivos_del_canal(cid); log("vivos", vs)
        for v in vs[:2]:
            log("detalle", detalle_vivo(v["vid"]), "mg", megustas(v["vid"]))

def explorar_extra():
    """Prueba chat de YouTube, Twitch, Kick y dominios. Deja el resultado en diag.json."""
    out = {}
    canales = leer("canales.json", {}) or {}
    # 1) chat: probar varios vivos y dos caminos
    try:
        vids = []
        for cid in ("UCj6PcyLvpnIRT_2W_mwa9Aw", "UCTHaNTsP7hsVgBxARZTuajw", "UCFgk2Q2mVO1BklRQhSv6p0w"):
            for v in vivos_del_canal(cid)[:1]: vids.append(v["vid"])
        out["chat_vids"] = vids
        res = []
        for vid in vids[:3]:
            det = detalle_vivo(vid)
            nx = json.dumps(yt("next", videoId=vid))
            conts = re.findall(r'"reloadContinuationData":\s*\{"continuation":\s*"([^"]+)"', nx)
            info = {"vid": vid, "vivo": det.get("vivo"), "next_tiene_chat": "liveChatRenderer" in nx, "conts_next": len(conts)}
            if not conts:
                try:
                    html = http(f"https://www.youtube.com/live_chat?is_popout=1&v={vid}")
                    conts = re.findall(r'"continuation":"([^"]{20,})"', html)
                    info["conts_html"] = len(conts)
                    ts = re.findall(r'"timestampUsec":"(\d+)"', html)
                    if ts:
                        ts = [int(x) // 1000000 for x in ts]; info["html_msgs"] = len(ts); info["html_span_s"] = max(ts) - min(ts)
                except Exception as e:
                    info["html_err"] = repr(e)[:80]
            for cont in conts[:2]:
                try:
                    r = yt("live_chat/get_live_chat", continuation=cont)
                    ts = [int(m["timestampUsec"]) // 1000000 for m in (d.get("liveChatTextMessageRenderer") for d in recorrer(r)) if m and m.get("timestampUsec")]
                    info.setdefault("api", []).append({"n": len(ts), "span_s": (max(ts) - min(ts)) if ts else None})
                except Exception as e:
                    info.setdefault("api", []).append(repr(e)[:80])
            res.append(info)
        out["chat"] = res
    except Exception as e:
        out["chat_error"] = repr(e)
    # 2) Twitch (GQL publico)
    try:
        hs = sorted({(c.get("handle") or "").lstrip("@").lower() for c in canales.values() if c.get("pais") == "AR" and c.get("handle")} - {""})
        hs = [h for h in hs if re.fullmatch(r"[a-z0-9_]{3,25}", h)][:100]
        q = 'query($l:[String!]){users(logins:$l){login displayName profileImageURL(width:70) followers{totalCount} stream{viewersCount title createdAt}}}'
        body = json.dumps({"query": q, "variables": {"l": hs}}).encode()
        req = urllib.request.Request("https://gql.twitch.tv/gql", data=body, headers={"Client-Id": "kimne78kx3ncx6brgo4mv6wki5h1ko", "Content-Type": "application/json", "User-Agent": UA})
        r = json.loads(urllib.request.urlopen(req, timeout=20).read())
        us = [u for u in (r.get("data", {}).get("users") or []) if u]
        out["twitch_probados"] = len(hs)
        out["twitch"] = [{"login": u["login"], "seg": (u.get("followers") or {}).get("totalCount"), "vivo": (u.get("stream") or {}).get("viewersCount")} for u in us]
    except Exception as e:
        out["twitch_error"] = repr(e)
    # 3) Kick
    kick = {}
    for slug in ["luzutv", "olga", "blender", "azz", "gelatina", "carajo", "vorterix", "neura", "urbanaplayfm", "bondi"]:
        try:
            req = urllib.request.Request(f"https://kick.com/api/v2/channels/{slug}", headers={"User-Agent": UA, "Accept": "application/json"})
            r = json.loads(urllib.request.urlopen(req, timeout=15).read())
            kick[slug] = {"seg": r.get("followers_count"), "vivo": (r.get("livestream") or {}).get("viewer_count")}
        except Exception as e:
            kick[slug] = repr(e)[:80]
    out["kick"] = kick
    # 4) dominios
    for dom, url in [("vivosar.com", "https://rdap.verisign.com/com/v1/domain/vivosar.com"), ("vivosar.com.ar", "https://rdap.nic.ar/domain/vivosar.com.ar"),
                     ("vivosar.ar", "https://rdap.nic.ar/domain/vivosar.ar"), ("vivos.ar", "https://rdap.nic.ar/domain/vivos.ar"), ("vivosar.app", "https://pubapi.registry.google/rdap/domain/vivosar.app")]:
        try:
            r = json.loads(urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=15).read())
            out.setdefault("dominios", {})[dom] = {"registrado": True, "eventos": [(e.get("eventAction"), e.get("eventDate")) for e in r.get("events", [])][:3]}
        except urllib.error.HTTPError as e:
            out.setdefault("dominios", {})[dom] = {"registrado": False if e.code == 404 else None, "http": e.code}
        except Exception as e:
            out.setdefault("dominios", {})[dom] = {"error": repr(e)[:80]}
    with open("diag.json", "w") as f: json.dump(out, f, ensure_ascii=False, indent=1)
    log(json.dumps(out, ensure_ascii=False)[:3000])

def prueba_plat():
    canales = leer("canales.json", {})
    for k, v in mapear_plataformas(canales).items(): log(canales.get(k, {}).get("nombre"), v)
    medir_plataformas(tmin_ahora())
    m = leer("multi.json", {})
    with open("diag.json", "w") as f: json.dump({"mapa": leer("plataformas.json", {}), "multi": m}, f, ensure_ascii=False, indent=1)

def prueba_dominios():
    nombres = [x.strip() for x in open(os.path.join(RAIZ, "recolector", "diag_pedido.txt")).read().splitlines()[1:] if x.strip()]
    out = {}
    def uno(n):
        r = {}
        for tld, url in (("com", f"https://rdap.verisign.com/com/v1/domain/{n}.com"), ("app", f"https://pubapi.registry.google/rdap/domain/{n}.app"), ("io", f"https://rdap.identitydigital.services/rdap/domain/{n}.io")):
            try:
                urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=15).read(); r[tld] = "ocupado"
            except urllib.error.HTTPError as e: r[tld] = "libre" if e.code == 404 else f"? {e.code}"
            except Exception as e: r[tld] = "?"
        return n, r
    with ThreadPoolExecutor(6) as ex:
        for n, r in ex.map(uno, nombres): out[n] = r
    with open("diag.json", "w") as f: json.dump(out, f, ensure_ascii=False, indent=1)

def prueba_chat():
    out = []
    for cid in ("UCTHaNTsP7hsVgBxARZTuajw", "UCj6PcyLvpnIRT_2W_mwa9Aw", "UC7mJ2EDXFomeDIRFu5FtEbA"):
        try:
            vs = vivos_del_canal(cid)
            if not vs: out.append({"cid": cid, "sin_vivo": True}); continue
            vid = vs[0]["vid"]
            mg, cont = megustas(vid, con_chat=True)
            info = {"vid": vid, "mg": mg, "cont": (cont or "")[:25]}
            if cont:
                try:
                    r = ritmo_chat(cont)
                    info["chat"] = r[0]; info["n_textos"] = len(r[1]); info["ej"] = r[1][:3]
                except Exception: info["error"] = traceback.format_exc()[-600:]
            out.append(info)
        except Exception: out.append({"cid": cid, "error": traceback.format_exc()[-600:]})
    with open("diag.json", "w") as f: json.dump(out, f, ensure_ascii=False, indent=1)

def prueba_chat2():
    out = []
    for cid in ("UCj6PcyLvpnIRT_2W_mwa9Aw", "UC7mJ2EDXFomeDIRFu5FtEbA"):
        vs = vivos_del_canal(cid)
        if not vs: continue
        nx = yt("next", videoId=vs[0]["vid"])
        for d in recorrer(nx):
            if "sortFilterSubMenuRenderer" in d:
                for it in d["sortFilterSubMenuRenderer"].get("subMenuItems", []):
                    cont = (it.get("continuation") or {}).get("reloadContinuationData", {}).get("continuation")
                    info = {"canal": cid, "titulo": it.get("title"), "sel": it.get("selected"), "cont": (cont or "")[:20]}
                    if cont:
                        try:
                            r = ritmo_chat(cont); info["ritmo"] = r[0]; info["n"] = len(r[1])
                        except Exception as e: info["err"] = repr(e)[:120]
                    out.append(info)
    with open("diag.json", "w") as f: json.dump(out, f, ensure_ascii=False, indent=1)

def prueba_chat3():
    out = []
    for cid in ("UCj6PcyLvpnIRT_2W_mwa9Aw", "UC7mJ2EDXFomeDIRFu5FtEbA", "UCR9120YBAqMfntqgRTKmkjQ"):
        vs = vivos_del_canal(cid)
        if not vs: continue
        vid = vs[0]["vid"]
        try:
            html = http(f"https://www.youtube.com/live_chat?is_popout=1&v={vid}")
            m = re.search(r'(?:window\["ytInitialData"\]|var ytInitialData)\s*=\s*(\{.*?\});\s*</script>', html, re.S)
            info = {"canal": cid, "html": len(html), "data": bool(m)}
            if m:
                data = json.loads(m.group(1))
                for d in recorrer(data):
                    if "sortFilterSubMenuRenderer" in d:
                        for it in d["sortFilterSubMenuRenderer"].get("subMenuItems", []):
                            cont = (it.get("continuation") or {}).get("reloadContinuationData", {}).get("continuation")
                            x = {"titulo": it.get("title"), "cont": (cont or "")[:15]}
                            if cont:
                                try: r = ritmo_chat(cont); x["ritmo"] = r[0]; x["n"] = len(r[1])
                                except Exception as e: x["err"] = repr(e)[:100]
                            info.setdefault("modos", []).append(x)
            mg, c0 = megustas(vid, con_chat=True)
            if c0:
                r = ritmo_chat(c0); info["por_defecto"] = {"ritmo": r[0], "n": len(r[1])}
            out.append(info)
        except Exception as e: out.append({"canal": cid, "err": repr(e)[:200]})
    with open("diag.json", "w") as f: json.dump(out, f, ensure_ascii=False, indent=1)

def prueba_plat2():
    canales = leer("canales.json", {}); rec = leer("records.json", {})
    top = sorted([cid for cid, c in canales.items() if c.get("pais") == "AR"], key=lambda k: -rec.get(k, 0))[:90]
    cands = {}
    for cid in top:
        c = canales[cid]; n = re.sub(r"[^a-z0-9]", "", norm(c.get("nombre") or ""))
        h = (c.get("handle") or "").lstrip("@").lower()
        l = [x for x in {h, n, n + "tv", n + "oficial", n + "ok", n + "envivo", n + "stream"} if re.fullmatch(r"[a-z0-9_]{3,25}", x)]
        cands[cid] = l
    tw = {}
    try: tw = twitch_gql(sorted({x for l in cands.values() for x in l}))
    except Exception: traceback.print_exc()
    kk = {}
    def k1(x):
        try: return x, kick_canal(x)
        except Exception as e: return x, repr(e)[:60]
    with ThreadPoolExecutor(4) as ex:
        for x, r in ex.map(k1, sorted({x for l in cands.values() for x in l})): kk[x] = r
    out = []
    for cid in top:
        c = canales[cid]
        out.append({"cid": cid, "nombre": c.get("nombre"), "rec": rec.get(cid), "tw": {x: tw[x]["seg"] for x in cands[cid] if x in tw}, "kk": {x: (r["seg"] if isinstance(r, dict) else r) for x in cands[cid] for r in [kk.get(x)] if isinstance(r, dict)}})
    with open("diag.json", "w") as f: json.dump(out, f, ensure_ascii=False, indent=1)

def prueba_plat3():
    canales = leer("canales.json", {}); rec = leer("records.json", {})
    top = sorted([cid for cid, c in canales.items() if c.get("pais") == "AR"], key=lambda k: -rec.get(k, 0))[:150]
    def uno(cid):
        try: return cid, redes_de_youtube(cid, con_web=True)
        except Exception as e: return cid, (set(), set())
    redes = {}
    with ThreadPoolExecutor(8) as ex:
        for cid, r in ex.map(uno, top): redes[cid] = r
    cands = {}
    for cid in top:
        c = canales[cid]; n = re.sub(r"[^a-z0-9]", "", norm(c.get("nombre") or "")); h = (c.get("handle") or "").lstrip("@").lower()
        cands[cid] = {x for x in {h, n, n + "tv", n + "oficial", n + "ok", n + "envivo", n + "stream"} if re.fullmatch(r"[a-z0-9_]{3,25}", x)} | redes[cid][0]
    det = twitch_detalle(sorted({x for l in cands.values() for x in l}))
    out = []
    for cid in top:
        c = canales[cid]
        por_yt = [x for x in redes[cid][0] if x in det]
        por_tw = [x for x in cands[cid] if x in det and (apunta_a_youtube(det[x]["redes"], cid, c.get("handle")) or (REDES_YT.get(cid, set()) & det[x]["soc"]))]
        dudosos = [x for x in cands[cid] if x in det and x not in por_yt and x not in por_tw and det[x]["seg"] >= 1000]
        out.append({"nombre": c.get("nombre"), "rec": rec.get(cid), "yt_enlaza_tw": por_yt, "tw_enlaza_yt": por_tw, "yt_enlaza_kick": sorted(redes[cid][1]),
                    "seg": {x: det[x]["seg"] for x in set(por_yt + por_tw + dudosos)}, "sin_prueba": dudosos,
                    "comun": {x: sorted(REDES_YT.get(cid, set()) & det[x]["soc"]) for x in por_tw}})
    with open("diag.json", "w") as f: json.dump(out, f, ensure_ascii=False, indent=1)

def prueba_proximos():
    out = {}
    for cid in ["UCTHaNTsP7hsVgBxARZTuajw", "UCba3hpU7EFBSk817y9qZkiA", "UCFgk2Q2mVO1BklRQhSv6p0w", "UC7mJ2EDXFomeDIRFu5FtEbA", "UCWSfXECGo1qK_H7SXRaUSMg", "UCvCTWHCbBC0b9UIeLeNs8ug", "UCj6PcyLvpnIRT_2W_mwa9Aw", "UCR9120YBAqMfntqgRTKmkjQ"]:
        try:
            r = yt("browse", browseId=cid, params=P_STREAMS); lst = []
            for d in recorrer(r):
                for k in ("videoRenderer", "gridVideoRenderer", "lockupViewModel"):
                    if k in d:
                        s = json.dumps(d[k])
                        if "UPCOMING" in s or "Upcoming" in s: lst.append({"id": d[k].get("contentId") or d[k].get("videoId"), "txt": re.findall(r'"(?:content|simpleText|text|startTime)": "([^"]{2,120})"', s)[:30], "ut": re.findall(r'"upcomingEventData": \{[^}]*\}', s)})
            out[cid] = lst[:3]
        except Exception as e: out[cid] = str(e)
    with open("diag.json", "w") as f: json.dump(out, f, ensure_ascii=False, indent=1)

def prueba_pedido():
    req = urllib.request.Request(f"{NTFY}/{TOPICO_PEDIDOS}", data="https://www.youtube.com/@resumidoinfo".encode(), method="POST")
    with open("diag.json", "w") as f: json.dump({"r": urllib.request.urlopen(req, timeout=15).read().decode()[:300]}, f)

def prueba_kick():
    """Prueba: que streamers argentinos de Kick/Twitch existen y como descubrir mas."""
    out = {"kick": {}, "twitch": {}, "kick_listas": {}, "twitch_es": []}
    nombres = ["davooxeneize", "coscu", "spreen", "lacobraaa", "goncho", "brunenger", "elmomo", "frankkaster", "mernuel", "unicornio", "nachoyt",
               "carreraaa", "zeko", "luquitarodriguez", "eldoctorplaygames", "rodrigolasala", "juansguarnizo", "elspreen", "laprimaa", "giulicirilli", "duki",
               "markitonavaja", "papo", "pimpeano", "gastonedul", "tomasmazza", "vardoc", "pagoslp", "tuzza", "momo", "elzeein", "juliana", "hanna", "coker", "yayo", "ariel_ortega"]
    def k(sl):
        try: return sl, kick_canal(sl)
        except Exception as e: return sl, str(e)[:60]
    with ThreadPoolExecutor(6) as ex:
        for sl, r in ex.map(k, nombres): out["kick"][sl] = r
    try: out["twitch"] = twitch_gql(nombres)
    except Exception as e: out["twitch"] = str(e)[:100]
    for u in ["https://kick.com/stream/livestreams/es?page=1&limit=24&subcategory=&sort=desc", "https://kick.com/api/v1/livestreams?language=es&sort=viewers", "https://kick.com/stream/featured-livestreams/es", "https://kick.com/api/v2/livestreams?language=es"]:
        try:
            req = urllib.request.Request(u, headers={"User-Agent": UA, "Accept": "application/json"})
            txt = urllib.request.urlopen(req, timeout=15).read().decode()[:1500]
            out["kick_listas"][u] = txt
        except Exception as e: out["kick_listas"][u] = "ERR " + str(e)[:80]
    try:
        q = 'query{streams(first:100,options:{languages:[ES]}){edges{node{viewersCount title broadcaster{login description}}}}}'
        req = urllib.request.Request("https://gql.twitch.tv/gql", data=json.dumps({"query": q}).encode(), headers={"Client-Id": TWITCH_ID, "Content-Type": "application/json", "User-Agent": UA})
        r = json.loads(urllib.request.urlopen(req, timeout=20).read())
        out["twitch_es"] = [(e["node"]["broadcaster"]["login"], e["node"]["viewersCount"], (e["node"]["broadcaster"].get("description") or "")[:80]) for e in r["data"]["streams"]["edges"]]
    except Exception as e: out["twitch_es"] = str(e)[:200]
    json.dump(out, open(os.path.join(RAIZ, "diag.json"), "w"), ensure_ascii=False, indent=1)

CLUBES_PRIMERA = ["Aldosivi", "Argentinos Juniors", "Atlético Tucumán", "Banfield", "Barracas Central", "Belgrano", "Boca Juniors", "Central Córdoba",
    "Defensa y Justicia", "Deportivo Riestra", "Estudiantes de La Plata", "Estudiantes de Río Cuarto", "Gimnasia La Plata", "Gimnasia de Mendoza", "Huracán",
    "Independiente", "Independiente Rivadavia", "Instituto", "Lanús", "Newell's Old Boys", "Platense", "Racing Club", "River Plate", "Rosario Central",
    "San Lorenzo", "Sarmiento", "Talleres", "Tigre", "Unión de Santa Fe", "Vélez Sarsfield"]
def prueba_clubes():
    """Prueba: canales de YouTube de los 30 clubes de Primera (oficiales y de hinchas) y streamers de Kick en espanol."""
    out = {"clubes": {}, "kick_es": []}
    def uno(club):
        vistos = {}
        for q in (club, club + " hinchas en vivo", club + " stream"):
            try: r = yt("search", query=q, params=P_BUSCAR_CANAL, gl="AR", hl="es-419")
            except Exception: continue
            for d in recorrer(r):
                x = d.get("channelRenderer")
                if not x or x.get("channelId") in vistos: continue
                hs = json.dumps(x)
                vistos[x["channelId"]] = {"n": texto(x.get("title")), "subs": texto(x.get("videoCountText")) or texto(x.get("subscriberCountText")),
                                          "ver": "BADGE_STYLE_TYPE_VERIFIED" in hs or "CHECK_CIRCLE" in hs, "h": texto(x.get("subscriberCountText"))}
        return club, vistos
    with ThreadPoolExecutor(6) as ex:
        for club, v in ex.map(uno, CLUBES_PRIMERA): out["clubes"][club] = v
    for pag in range(1, 6):
        try:
            req = urllib.request.Request(f"https://kick.com/stream/livestreams/es?page={pag}&limit=24&subcategory=&sort=desc", headers={"User-Agent": UA, "Accept": "application/json"})
            r = json.loads(urllib.request.urlopen(req, timeout=15).read())
            for x in r.get("data", []):
                ch = x.get("channel") or {}
                out["kick_es"].append({"slug": ch.get("slug"), "v": x.get("viewer_count"), "t": (x.get("session_title") or "")[:70], "cat": ((x.get("categories") or [{}])[0] or {}).get("name"),
                                       "bio": ((ch.get("user") or {}).get("bio") or "")[:80], "pais": (ch.get("user") or {}).get("country")})
        except Exception as e: out["kick_es"].append({"err": str(e)[:80]}); break
    json.dump(out, open(os.path.join(RAIZ, "diag.json"), "w"), ensure_ascii=False, indent=1)

def prueba_clubes2():
    H = {"Aldosivi": ["aldosivioficial", "CAAldosivi", "ClubAldosivi"], "Argentinos Juniors": ["AAAJOficial", "ArgentinosJuniors"],
         "Atlético Tucumán": ["CATucuman", "atleticotucumanoficial", "AtleticoTucuman"], "Banfield": ["CABanfield", "BanfieldOficial", "clubabanfield"],
         "Barracas Central": ["BarracasCentral", "CABarracasCentral"], "Belgrano": ["BelgranoOficial", "CABelgrano", "belgrano"],
         "Boca Juniors": ["BocaJrsOficial", "bocajuniors", "BocaJuniors", "ElCanaldeBoca"], "Central Córdoba": ["CentralCordobaSDE", "CACentralCordoba", "centralcordobasde"],
         "Defensa y Justicia": ["DefensayJusticia", "ClubDefensayJusticia", "defensayjusticiaoficial"], "Deportivo Riestra": ["DeportivoRiestra", "riestraoficial", "ClubRiestra"],
         "Estudiantes de La Plata": ["EdelpOficial", "estudiantesdelaplata", "EDLP", "Estudiantes"], "Estudiantes de Río Cuarto": ["EstudiantesRC", "estudiantesderiocuarto", "EstudiantesRioCuarto"],
         "Gimnasia La Plata": ["GimnasiaLP", "GimnasiaOficial", "gimnasiaoficial", "GELP"], "Gimnasia de Mendoza": ["GimnasiaMendoza", "gyemendoza", "GyEMendoza"],
         "Huracán": ["CAHuracan", "huracan", "ClubHuracan", "huracanoficial"], "Independiente": ["Independiente", "CAIndependiente", "IndependienteOficial", "CAIoficial"],
         "Independiente Rivadavia": ["CSIRMendoza", "IndependienteRivadavia", "CSIRoficial"], "Instituto": ["InstitutoACC", "InstitutoOficial", "institutoacc"],
         "Lanús": ["ClubLanus", "lanusoficial", "CALanus", "Lanus"], "Newell's Old Boys": ["Newells", "NewellsOficial", "CANOBoficial", "newellsoldboys"],
         "Platense": ["CAPlatense", "PlatenseOficial", "clubplatense"], "Racing Club": ["RacingClub", "racingclub", "RacingOficial", "RacingClubOficial"],
         "River Plate": ["riverplate", "RiverPlate"], "Rosario Central": ["RosarioCentral", "CARosarioCentral"],
         "San Lorenzo": ["SanLorenzo", "sanlorenzooficial", "CASLA", "SanLorenzoOficial"], "Sarmiento": ["SarmientoJunin", "CASarmiento", "sarmientodejunin"],
         "Talleres": ["CATalleres", "talleres", "TalleresOficial", "ClubTalleres"], "Tigre": ["CATigre", "ClubTigre", "TigreOficial", "clubatleticotigre"],
         "Unión de Santa Fe": ["ClubUnion", "UnionSantaFe", "CAUnion", "unionoficial"], "Vélez Sarsfield": ["Velez", "VelezOficial", "velezsarsfield", "VelezSarsfield"]}
    out = {"clubes": {}, "kick": {}, "twitch": {}}
    def uno(par):
        club, hs = par; r = {}
        for h in hs:
            cid = resolver_handle("@" + h)
            if cid and cid not in r:
                try: i = info_canal(cid); r[cid] = {"h": h, "n": i.get("nombre"), "subs": i.get("subs"), "ver": i.get("verificado")}
                except Exception as e: r[cid] = {"h": h, "err": str(e)[:50]}
        return club, r
    with ThreadPoolExecutor(6) as ex:
        for club, r in ex.map(uno, H.items()): out["clubes"][club] = r
    nombres = ["agusneta", "santutu", "duendepablo", "coker", "c0ker", "tomasrebord", "rebord", "elmetodorebord", "momo", "momoladinastia", "momomomo", "elmomo", "bananirou", "spreen", "davooxeneize"]
    for n in nombres:
        try: out["kick"][n] = kick_canal(n)
        except Exception as e: out["kick"][n] = str(e)[:40]
    try: out["twitch"] = twitch_gql(nombres)
    except Exception as e: out["twitch"] = str(e)[:80]
    json.dump(out, open(os.path.join(RAIZ, "diag.json"), "w"), ensure_ascii=False, indent=1)

def prueba_gobierno():
    provs = ["Buenos Aires", "Catamarca", "Chaco", "Chubut", "Córdoba", "Corrientes", "Entre Ríos", "Formosa", "Jujuy", "La Pampa", "La Rioja", "Mendoza", "Misiones",
             "Neuquén", "Río Negro", "Salta", "San Juan", "San Luis", "Santa Cruz", "Santa Fe", "Santiago del Estero", "Tierra del Fuego", "Tucumán", "Ciudad de Buenos Aires"]
    munis = ["La Matanza", "La Plata", "Rosario", "Córdoba", "General Pueyrredon", "Lomas de Zamora", "Quilmes", "Almirante Brown", "Merlo", "Lanús", "Moreno",
             "Florencio Varela", "Tigre", "Avellaneda", "Tres de Febrero", "Berazategui", "San Isidro", "Vicente López", "Pilar", "Escobar", "Esteban Echeverría",
             "Morón", "Hurlingham", "Ituzaingó", "José C. Paz", "Malvinas Argentinas", "San Miguel", "Ezeiza", "Bahía Blanca", "San Miguel de Tucumán", "Salta",
             "Mendoza", "Santa Fe", "Neuquén", "Paraná", "Resistencia", "Posadas", "Corrientes", "San Salvador de Jujuy", "Godoy Cruz", "San Fernando", "Zárate", "Campana", "Luján"]
    qs = [("prov", p, "Gobierno de " + p) for p in provs] + [("leg", p, "Legislatura " + p) for p in provs] + [("muni", m, "Municipalidad de " + m) for m in munis]
    out = {}
    def uno(q):
        tipo, lugar, txt = q; res = []
        try: r = yt("search", query=txt, params=P_BUSCAR_CANAL, gl="AR", hl="es-419")
        except Exception: return q, res
        for d in recorrer(r):
            x = d.get("channelRenderer")
            if not x: continue
            hs = json.dumps(x)
            res.append([x.get("channelId"), texto(x.get("title")), texto(x.get("videoCountText")), "BADGE_STYLE_TYPE_VERIFIED" in hs or "CHECK_CIRCLE" in hs])
            if len(res) >= 4: break
        return q, res
    with ThreadPoolExecutor(6) as ex:
        for q, res in ex.map(uno, qs): out[q[0] + "|" + q[1]] = res
    json.dump(out, open(os.path.join(RAIZ, "diag.json"), "w"), ensure_ascii=False, indent=1)

def prueba_musicos():
    nombres = [l.strip() for l in open(os.path.join(RAIZ, "recolector", "musicos.txt"), encoding="utf-8") if l.strip()]
    out = {}
    def uno(n):
        res = []
        try: r = yt("search", query=n, params=P_BUSCAR_CANAL, gl="AR", hl="es-419")
        except Exception: return n, res
        for d in recorrer(r):
            x = d.get("channelRenderer")
            if not x: continue
            hs = json.dumps(x)
            res.append({"id": x.get("channelId"), "n": texto(x.get("title")), "subs": texto(x.get("videoCountText")) or texto(x.get("subscriberCountText")),
                        "artista": "OFFICIAL_ARTIST_BADGE" in hs or "AUDIO_BADGE" in hs, "ver": "BADGE_STYLE_TYPE_VERIFIED" in hs or "CHECK_CIRCLE" in hs})
            if len(res) >= 3: break
        return n, res
    with ThreadPoolExecutor(6) as ex:
        for n, res in ex.map(uno, nombres): out[n] = res
    json.dump(out, open(os.path.join(RAIZ, "diag.json"), "w"), ensure_ascii=False, indent=1)

def prueba_musicos2():
    nombres = [l.strip() for l in open(os.path.join(RAIZ, "recolector", "musicos.txt"), encoding="utf-8") if l.strip()]
    out = {}
    def guesses(n):
        b = re.sub(r"[^a-z0-9]", "", norm(n))
        g = [b, b + "oficial", b + "official", b + "music", b + "vevo", b + "tv", b + "ok", b + "music1"]
        return list(dict.fromkeys(g))
    def uno(n):
        res = {}
        for h in guesses(n):
            cid = resolver_handle("@" + h)
            if cid and cid not in res:
                try: i = info_canal(cid); res[cid] = {"h": h, "n": i.get("nombre"), "subs": i.get("subs") or 0, "ver": i.get("verificado")}
                except Exception: pass
        return n, res
    with ThreadPoolExecutor(8) as ex:
        for n, res in ex.map(uno, nombres): out[n] = res
    json.dump(out, open(os.path.join(RAIZ, "diag.json"), "w"), ensure_ascii=False, indent=1)

def prueba_likes():
    a = leer("ahora.json", {})
    vids = [l["vid"] for l in sorted(a.get("lives", []), key=lambda l: -l.get("viewers", 0)) if l.get("p") == "AR"][:3]
    out = {"n_lives": len(a.get("lives", []))}
    for v in vids:
        try:
            r = yt("next", videoId=v, gl="AR", hl="es-419"); txt = json.dumps(r, ensure_ascii=False)
            k = txt.find("likeButtonViewModel")
            out[v] = {"res": likes_de(v), "pos": k, "frag": txt[k:k + 1500] if k >= 0 else None}
        except Exception as e: out[v] = "ERR " + repr(e)[:200]
    json.dump(out, open(os.path.join(RAIZ, "diag.json"), "w"), ensure_ascii=False, indent=1)

def prueba_handles():
    hs = ["CanalSieteOk", "canalsieteok"]
    out = {}
    def uno(h):
        cid = resolver_handle("@" + h)
        if not cid: return h, None
        try: i = info_canal(cid); return h, {"id": cid, "n": i.get("nombre"), "subs": i.get("subs"), "ver": i.get("verificado")}
        except Exception as e: return h, {"id": cid, "err": str(e)[:40]}
    with ThreadPoolExecutor(8) as ex:
        for h, r in ex.map(uno, hs): out[h] = r
    json.dump(out, open(os.path.join(RAIZ, "diag.json"), "w"), ensure_ascii=False, indent=1)

def prueba_tvp():
    out = []
    for q in ("Televisión Pública Argentina", "TV Pública", "Television Publica Argentina canal oficial"):
        try: r = yt("search", query=q, params=P_BUSCAR_CANAL, gl="AR", hl="es-419")
        except Exception: continue
        for d in recorrer(r):
            x = d.get("channelRenderer")
            if x:
                hs = json.dumps(x); out.append([x.get("channelId"), texto(x.get("title")), texto(x.get("videoCountText")), texto(x.get("subscriberCountText")), "VERIFIED" in hs or "CHECK_CIRCLE" in hs])
    json.dump(out, open(os.path.join(RAIZ, "diag.json"), "w"), ensure_ascii=False, indent=1)

def prueba_radios():
    out = {"handles": {}, "busqueda": []}
    hs = ["am750", "AM750", "Radio.750", "radio750", "eldestaperadio", "ElDestapeRadio", "eldestape1070", "radiociudad", "radiodelaciudad", "RadioCiudad1110", "radiociudadba", "nacionalam870", "delplataam1030"]
    def uno(h):
        cid = resolver_handle("@" + h)
        if not cid: return h, None
        try: i = info_canal(cid); return h, {"id": cid, "n": i.get("nombre"), "subs": i.get("subs")}
        except Exception as e: return h, {"id": cid, "err": str(e)[:40]}
    with ThreadPoolExecutor(8) as ex:
        for h, r in ex.map(uno, hs): out["handles"][h] = r
    for q in ("AM 750 radio", "El Destape Radio AM 1070", "Radio de la Ciudad AM 1110"):
        try: r = yt("search", query=q, params=P_BUSCAR_CANAL, gl="AR", hl="es-419")
        except Exception: continue
        for d in recorrer(r):
            x = d.get("channelRenderer")
            if x: out["busqueda"].append([q, x.get("channelId"), texto(x.get("title")), texto(x.get("subscriberCountText")), texto(x.get("videoCountText"))])
    json.dump(out, open(os.path.join(RAIZ, "diag.json"), "w"), ensure_ascii=False, indent=1)

def prueba_lds():
    """Canales de Argentina que mide Live Data Stream y nosotros no (sale de su mapa del sitio público)."""
    txt = http("https://livedatastream.com/sitemap.xml", intentos=3, timeout=60)
    hs = sorted(set(re.findall(r"livedatastream\.com/channel/([^<\s/]+)", txt)))
    can = leer("canales.json", {})
    fuera = set(excluidos())
    nuestros = {(v.get("handle") or "").lstrip("@").lower() for v in can.values()}
    pend = [h for h in hs if h.lower() not in nuestros]
    out = {"total_lds": len(hs), "revisados": len(pend), "faltan": [], "creevy": None}
    def uno(h):
        cid = resolver_handle("@" + h)
        if not cid or cid in can or cid in fuera: return None
        try: i = info_canal(cid)
        except Exception: return None
        if i.get("pais_en") not in ("Argentina", None): return None
        return {"id": cid, "handle": h, "n": i.get("nombre"), "subs": i.get("subs"), "pais": i.get("pais_en"), "texto": (i.get("texto") or "")[:140]}
    with ThreadPoolExecutor(8) as ex:
        for r in ex.map(uno, pend):
            if r: out["faltan"].append(r)
    out["faltan"].sort(key=lambda x: -(x.get("subs") or 0))
    for h in [x for x in hs if "creevy" in x.lower()] + ["AgustinCreevy"]:
        cid = resolver_handle("@" + h)
        if cid:
            try: i = info_canal(cid); out["creevy"] = {"id": cid, "h": h, "n": i.get("nombre"), "subs": i.get("subs"), "tenemos": cid in can}
            except Exception: pass
            break
    json.dump(out, open(os.path.join(RAIZ, "diag.json"), "w"), ensure_ascii=False, indent=1)

def prueba_canales_pol():
    """Para cada político sin canal propio: los canales de YouTube que aparecen al buscar su nombre."""
    lista = json.load(open(POLITICOS_CFG, encoding="utf-8"))
    def uno(p):
        if p.get("canal") or p["grupo"] == "Empresarios": return None
        try: r = yt("search", query=p["n"], params=P_BUSCAR_CANAL, gl="AR", hl="es-419")
        except Exception: return None
        c = []
        for d in recorrer(r):
            x = d.get("channelRenderer")
            if x: c.append([x.get("channelId"), texto(x.get("title")), texto(x.get("subscriberCountText")) or texto(x.get("videoCountText")), "BADGE_STYLE_TYPE_VERIFIED" in json.dumps(x.get("ownerBadges", [])), texto(x.get("navigationEndpoint", {}).get("browseEndpoint", {}).get("canonicalBaseUrl", ""))])
            if len(c) >= 4: break
        return [p["n"], c]
    with ThreadPoolExecutor(8) as ex: out = [r for r in ex.map(uno, lista) if r]
    json.dump(out, open(os.path.join(RAIZ, "diag.json"), "w"), ensure_ascii=False, indent=0)

def prueba_gobiernos():
    """Canales oficiales de YouTube de los 135 municipios bonaerenses, la Ciudad y las 23 provincias: candidatos por búsqueda."""
    g = json.load(open(os.path.join(RAIZ, "recolector", "gobiernos.json"), encoding="utf-8"))
    can = leer("canales.json", {})
    pedidos = [("m", n, f"Municipalidad de {n}") for n in g["pba"]] + [("p", n, f"Gobierno de {n}") for n in g["prov"]] + [("c", "Ciudad de Buenos Aires", "Gobierno de la Ciudad de Buenos Aires")]
    def uno(x):
        tipo, n, q = x
        out = []
        for qq in (q, n + (" municipio" if tipo == "m" else " gobierno provincia")):
            try: r = yt("search", query=qq, params=P_BUSCAR_CANAL, gl="AR", hl="es-419")
            except Exception: continue
            for d in recorrer(r):
                c = d.get("channelRenderer")
                if not c or any(o[0] == c.get("channelId") for o in out): continue
                out.append([c.get("channelId"), texto(c.get("title")), texto(c.get("videoCountText")) or texto(c.get("subscriberCountText")), c.get("channelId") in can])
                if len(out) >= 8: break
        return [tipo, n, out]
    with ThreadPoolExecutor(8) as ex: res = list(ex.map(uno, pedidos))
    json.dump(res, open(os.path.join(RAIZ, "diag.json"), "w"), ensure_ascii=False, indent=0)

def prueba_gobiernos2():
    """Segunda vuelta, más fina: búsquedas variadas + handles probables; se verifica cada candidato (país y nombre)."""
    g = json.load(open(os.path.join(RAIZ, "recolector", "gobiernos.json"), encoding="utf-8"))
    def nn(t): return re.sub(r"[^a-z0-9]", "", _sin_acentos(t))
    alias = {"General Pueyrredon": ["generalpueyrredon", "mardelplata", "mgp"], "General San Martín": ["sanmartin"], "9 de Julio": ["9dejulio", "nuevedejulio"], "25 de Mayo": ["25demayo"],
             "General Juan Madariaga": ["madariaga"], "José C. Paz": ["josecpaz", "jcpaz"], "Leandro N. Alem": ["leandronalem", "alem"], "Tres de Febrero": ["tresdefebrero", "3defebrero"],
             "Ciudad de Buenos Aires": ["ciudaddebuenosaires", "buenosairesciudad", "gcba", "baciudad"], "Buenos Aires": ["provinciadebuenosaires", "gobba", "gbabuenosaires"], "Tierra del Fuego": ["tierradelfuego"]}
    inst = re.compile(r"munic|gobierno|gob|prensa|comunicacion|partido|intendencia|provincia|ciudad|ministerio|tv")
    pedidos = [("m", n) for n in g["pba"]] + [("p", n) for n in g["prov"]] + [("c", "Ciudad de Buenos Aires")]
    def uno(x):
        tipo, n = x
        k = alias.get(n, [nn(n)])
        qs = ([f"Municipio de {n}", f"Municipalidad de {n} oficial", f"Prensa {n}"] if tipo == "m" else [f"Gobierno de {n}", f"Gobierno de la Provincia de {n}", f"{n} gobierno oficial"]) if tipo != "c" else ["Ciudad de Buenos Aires gobierno", "Buenos Aires Ciudad", "GCBA"]
        cand = {}
        for q in qs:
            try: r = yt("search", query=q, params=P_BUSCAR_CANAL, gl="AR", hl="es-419")
            except Exception: continue
            for d in recorrer(r):
                c = d.get("channelRenderer")
                if c and any(kk in nn(texto(c.get("title"))) for kk in k): cand[c["channelId"]] = texto(c.get("title"))
        base = k[0]
        hs = ([f"municipiode{base}", f"municipalidadde{base}", f"municipio{base}", f"muni{base}", f"{base}municipio", f"prensa{base}", f"{base}prensa", f"municipalidad{base}", f"{base}gob"] if tipo == "m"
              else [f"gobiernode{base}", f"gobierno{base}", f"{base}gob", f"gob{base}", f"prensa{base}", f"{base}gobierno"])
        for h in hs:
            cid = resolver_handle("@" + h)
            if cid: cand.setdefault(cid, "@" + h)
        out = []
        for cid in list(cand)[:10]:
            try: i = info_canal(cid)
            except Exception: continue
            nm = i.get("nombre") or ""
            if i.get("pais_en") not in ("Argentina", None): continue
            if not any(kk in nn(nm) or kk in nn(i.get("handle") or "") for kk in k): continue
            out.append({"id": cid, "n": nm, "h": i.get("handle"), "subs": i.get("subs") or 0, "inst": bool(inst.search(nn(nm) + nn(i.get("handle") or ""))), "pais": i.get("pais_en"), "v": i.get("videos")})
        out.sort(key=lambda o: (-o["inst"], -(o["subs"] or 0)))
        return [tipo, n, out[:5]]
    with ThreadPoolExecutor(8) as ex: res = list(ex.map(uno, pedidos))
    json.dump(res, open(os.path.join(RAIZ, "diag.json"), "w"), ensure_ascii=False, indent=0)

def prueba_gobiernos3():
    """Tercera vuelta: busca VIDEOS con el nombre del municipio o provincia y junta los canales que los subieron."""
    g = json.load(open(os.path.join(RAIZ, "recolector", "gobiernos3.json"), encoding="utf-8"))
    def nn(t): return re.sub(r"[^a-z0-9]", "", _sin_acentos(t))
    def uno(x):
        tipo, n = x
        qs = [f"Municipio de {n} Buenos Aires", f"Municipalidad de {n} intendente"] if tipo == "m" else [f"Gobierno de {n} gobernador", f"Provincia de {n} gobierno anuncio"]
        due = {}
        for q in qs:
            try: r = yt("search", query=q, gl="AR", hl="es-419")
            except Exception: continue
            for d in recorrer(r):
                v = d.get("videoRenderer")
                if not v: continue
                ow = v.get("ownerText") or v.get("longBylineText") or {}
                for run in ow.get("runs", []):
                    cid = run.get("navigationEndpoint", {}).get("browseEndpoint", {}).get("browseId")
                    if cid: due[cid] = run.get("text")
        k = nn(n)
        out = []
        for cid, nm in due.items():
            t = nn(nm)
            if k in t or (tipo == "p" and k in t):
                out.append([cid, nm])
        res = []
        for cid, nm in out[:6]:
            try: i = info_canal(cid)
            except Exception: continue
            if i.get("pais_en") not in ("Argentina", None): continue
            res.append({"id": cid, "n": i.get("nombre"), "h": i.get("handle"), "subs": i.get("subs") or 0})
        return [tipo, n, res]
    pedidos = [("m", n) for n in g["m"]] + [("p", n) for n in g["p"]]
    with ThreadPoolExecutor(8) as ex: res = list(ex.map(uno, pedidos))
    json.dump(res, open(os.path.join(RAIZ, "diag.json"), "w"), ensure_ascii=False, indent=0)

def prueba_gobiernos4():
    """Cuarta vuelta: lee la web oficial de cada municipio o provincia y saca de ahí el link a su YouTube; además más búsquedas y handles."""
    g = json.load(open(os.path.join(RAIZ, "recolector", "gobiernos4.json"), encoding="utf-8"))
    def nn(t): return re.sub(r"[^a-z0-9]", "", _sin_acentos(t))
    rx = re.compile(r"youtube\.com/(channel/UC[\w-]{22}|@[\w.\-%]+|c/[\w.\-%]+|user/[\w.\-%]+)", re.I)
    def uno(x):
        tipo, n = x
        hall = {}
        for dom in g["webs"].get(n, []):
            for url in (f"https://www.{dom}", f"https://{dom}"):
                try: html = http(url, intentos=1, timeout=15)
                except Exception: continue
                for m in rx.findall(html or ""): hall[m] = "web:" + dom
                if hall: break
            if hall: break
        ids = {}
        for ref, src in hall.items():
            cid = ref.split("/", 1)[1] if ref.startswith("channel/") else resolver_handle(ref)
            if cid: ids[cid] = src
        k = nn(n)
        for q in ([f"Municipalidad del {n}", f"Municipio {n} oficial", f"{n} municipio canal oficial"] if tipo == "m" else [f"Gobierno de {n} oficial", f"Provincia de {n} prensa"]):
            try: r = yt("search", query=q, params=P_BUSCAR_CANAL, gl="AR", hl="es-419")
            except Exception: continue
            for d in recorrer(r):
                c = d.get("channelRenderer")
                if c and k in nn(texto(c.get("title")) + texto(c.get("descriptionSnippet"))): ids.setdefault(c["channelId"], "busq")
        for h in ([f"municipalidaddel{k}oficial", f"municipalidad{k}oficial", f"municipio{k}oficial", f"municipalidadde{k}oficial", f"{k}municipalidad", f"municipalidad{k}", f"{k}gobierno", f"gobierno{k}", f"{k}ciudad", f"{k}oficial", f"muni{k}oficial", f"comunicacion{k}"] if tipo == "m" else [f"gobiernode{k}", f"{k}gobierno", f"prensa{k}", f"gob{k}", f"{k}gob", f"gobierno{k}oficial"]):
            cid = resolver_handle("@" + h)
            if cid: ids.setdefault(cid, "@" + h)
        out = []
        for cid, src in list(ids.items())[:14]:
            try: i = info_canal(cid)
            except Exception: continue
            if i.get("pais_en") not in ("Argentina", None) and not src.startswith("web"): continue
            out.append({"id": cid, "n": i.get("nombre"), "h": i.get("handle"), "subs": i.get("subs") or 0, "src": src, "desc": (i.get("texto") or "")[:90]})
        return [tipo, n, out]
    pedidos = [("m", n) for n in g["m"]] + [("p", n) for n in g["p"]]
    with ThreadPoolExecutor(8) as ex: res = list(ex.map(uno, pedidos))
    json.dump(res, open(os.path.join(RAIZ, "diag.json"), "w"), ensure_ascii=False, indent=0)

MODOS_PRUEBA = {"gobiernos4": prueba_gobiernos4, "gobiernos3": prueba_gobiernos3, "gobiernos2": prueba_gobiernos2, "gobiernos": prueba_gobiernos, "canales_pol": prueba_canales_pol, "lds": prueba_lds, "radios": prueba_radios, "tvp": prueba_tvp, "handles": prueba_handles, "likes": prueba_likes, "musicos2": prueba_musicos2, "musicos": prueba_musicos, "gobierno": prueba_gobierno, "clubes2": prueba_clubes2, "clubes": prueba_clubes, "kick": prueba_kick, "pedido": prueba_pedido, "proximos": prueba_proximos, "plat3": prueba_plat3, "plat2": prueba_plat2, "chat": prueba_chat, "chat2": prueba_chat2, "chat3": prueba_chat3, "prueba": prueba, "extra": explorar_extra, "plat": prueba_plat, "dominios": prueba_dominios}

if __name__ == "__main__":
    main()
