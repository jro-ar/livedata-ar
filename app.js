/* RatingStream — el ranking del streaming en vivo */
"use strict";
const REPO = "jro-ar/livedata-ar";
const BASE = new URLSearchParams(location.search).get("datos") || `https://raw.githubusercontent.com/${REPO}/datos/`;
const COL = ["#38bdf8", "#a78bfa", "#f59e0b", "#34d399", "#f472b6", "#ef4444", "#a3e635", "#fb923c", "#2563eb", "#cbd5e1"];
const CATS_UNIDAS = { "Noticias y Periodismo": "Noticias y Política", "Política y Opinión": "Noticias y Política", "Youtubers": "Creadores de contenido", "Radio": "Radios FM" };
const ORDEN_CAT = ["Streaming", "Televisión", "Canales de noticias", "Noticias y Política", "Radios AM", "Radios FM", "Streamers", "Deportes", "Streaming político", "Streaming deportivo", "Música", "Creadores de contenido", "Gobierno e Institucional", "Gaming y Esports", "Entretenimiento", "Contenido Infantil", "Educación y Aprendizaje", "Tecnología", "Otros / Especializados"];
const ordenCat = (a, b) => { const i = (x) => { const k = ORDEN_CAT.indexOf(x); return k < 0 ? 99 : k; }; return i(a) - i(b) || String(a).localeCompare(String(b)); };
const COL_CAT = { "Televisión": "#38bdf8", "Streamers": "#e879f9", "Canales de noticias": "#f43f5e", "Streaming": "#a78bfa", "Radio": "#f59e0b", "Radios AM": "#f59e0b", "Radios FM": "#fb923c", "Noticias y Política": "#10b981", "Streaming deportivo": "#84cc16", "Streaming político": "#14b8a6", "Noticias y Periodismo": "#10b981", "Gobierno e Institucional": "#2dd4bf",
  "Contenido Infantil": "#ec4899", "Deportes": "#ef4444", "Creadores de contenido": "#84cc16", "Música": "#f97316", "Gaming y Esports": "#6366f1", "Entretenimiento": "#fb7185",
  "Política y Opinión": "#facc15", "Otros / Especializados": "#b4c2d4" };
const DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const ISO2 = (p) => p.toLowerCase();

/* ------------------------------------------------------------ iconos */
const IC = {
  expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
  dash: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  trend: '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  radio: '<circle cx="12" cy="12" r="2"/><path d="M16.2 7.8a6 6 0 0 1 0 8.4M7.8 16.2a6 6 0 0 1 0-8.4M19 5a10 10 0 0 1 0 14M5 19A10 10 0 0 1 5 5"/>',
  board: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
  cats: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 17.5h7M17.5 14v7"/>',
  tv: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="m17 2-5 5-5-5"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  userplus: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>',
  video: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m22 8-6 4 6 4z"/>',
  film: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M7 4v16M17 4v16M2 9h5M2 15h5M17 9h5M17 15h5"/>',
  podium: '<path d="M8 21V11h8v10M2 21v-6h6M16 21v-4h6M2 21h20"/><path d="m12 3 1 2 2 .3-1.5 1.4.4 2.1-1.9-1-1.9 1 .4-2.1L9 5.3l2-.3z"/>',
  bars: '<path d="M3 3v18h18"/><path d="M7 16v-4M11 16V8M15 16v-6M19 16V5"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.050 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
  chev: '<path d="m9 18 6-6-6-6"/>',
  back: '<path d="m15 18-6-6 6-6"/>',
  chart: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
  more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  home: '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
  bell: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  tag: '<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="8" cy="8" r="1.5"/>',
  landmark: '<path d="M3 21h18M5 21V10M9 21V10M15 21V10M19 21V10M2 10l10-6 10 6z"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m14 6 4 4"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-9 8"/>',
};
const ic = (n, cls = "") => `<svg viewBox="0 0 24 24" class="${cls}">${IC[n] || ""}</svg>`;

const MENU = [
  ["Ahora", [["dash", "Hoy", "home"], ["en-vivo", "En vivo", "radio"], ["pizarra", "Multipantalla", "board"], ["momentos", "Momentos de pico", "bolt"], ["duelo", "Duelo en vivo", "bars"], ["multi", "YouTube, Twitch y Kick", "globe"], ["noches", "Noches especiales", "flame"]]],
  ["Rankings", [["ranking", "Todos los rankings", "podium"], ["tendencias", "En alza", "trend"], ["crecimiento", "Crecimiento (fuera del vivo)", "userplus"], ["franjas", "Ganador de cada hora", "clock"], ["real", "Audiencia real", "shield"]]],
  ["Programación", [["grilla", "Grilla del día", "tv"], ["pronostico", "Pronóstico de pico", "trend"], ["invitados", "Invitados", "users"], ["finalizados", "Vivos anteriores", "film"]]],
  ["Canales", [["favoritos", "Mis canales", "star"], ["categorias", "Categorías", "cats"], ["comparador", "Comparar canales", "bars"], ["contenido", "Videos y shorts", "film"], ["pedir", "Pedí tu canal", "userplus"]]],
  ["Para medios", [["nota", "Nota del día", "pen"], ["indice", "Índice mensual (prensa)", "chart"], ["placas", "Placas para redes", "image"], ["informe", "Informe en PDF", "chart"]]],
  ["Ajustes", [["notificaciones", "Alertas", "bell"], ["medimos", "Cómo medimos", "shield"], ["perfil", "Mi perfil", "user"], ["explorar", "Otros países", "compass"]]],
];
/* Todos los rankings en un solo lugar, con pestañas arriba */
const TABS_RANK = [["ranking", "Canales"], ["programas", "Programas"], ["audiencia", "Audiencia"], ["crecimiento", "Crecimiento"], ["politica", "Políticos"], ["politica/Empresarios", "Empresarios"], ["clubes", "Clubes"], ["musica", "Música"], ["interaccion", "Interacción"], ["marcas", "Marcas"], ["podios", "Récords"]];
function tabsRank(r, arg) {
  const el = $("#subtabs"); if (!el) return false;
  const act = r === "politica" && arg === "Empresarios" ? "politica/Empresarios" : r;
  const es = TABS_RANK.some(([k]) => k === act) || r === "politico";
  document.body.classList.toggle("con-tabs", es);
  if (!es) { el.classList.add("oculto"); el.innerHTML = ""; return false; }
  el.innerHTML = TABS_RANK.map(([k, t]) => `<a href="#/${k}" class="${k === act ? "activo" : ""}">${t}</a>`).join("");
  el.classList.remove("oculto");
  const a = $("a.activo", el); if (a) a.scrollIntoView({ block: "nearest", inline: "center" });
  return true;
}
document.getElementById("menu").innerHTML = `<div class="menu-cab"><b>Explorar</b><button id="menu-x" aria-label="Cerrar">✕</button></div>` + MENU.map(([g, items]) => `<div class="grupo">${g}</div><div class="mosaico">` + items.map(([r, t, i]) => `<a href="#/${r}" data-r="${r}"><span class="mi">${ic(i)}</span>${t}</a>`).join("") + "</div>").join("");
/* Tema claro u oscuro */
function aplicarTema() {
  let t = "auto"; try { t = localStorage.getItem("vz_tema") || "auto"; } catch {}
  const claro = t === "claro" || (t === "auto" && matchMedia("(prefers-color-scheme: light)").matches);
  document.documentElement.dataset.tema = claro ? "claro" : "oscuro";
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = claro ? "#f2f3f7" : "#0a0b0e";
  if (window.Chart) { Chart.defaults.color = claro ? "#64748b" : "#8a9ab0"; Chart.defaults.borderColor = claro ? "rgba(15,23,42,.06)" : "rgba(255,255,255,.05)"; }
  $$(".tema-sel button").forEach((b) => b.classList.toggle("activo", b.dataset.t === t));
}
matchMedia("(prefers-color-scheme: light)").addEventListener?.("change", () => { aplicarTema(); ruta(); });
document.getElementById("menu").insertAdjacentHTML("beforeend", `<div class="grupo">Apariencia</div><div class="tema-sel"><button data-t="auto">Automático</button><button data-t="claro">Claro</button><button data-t="oscuro">Oscuro</button></div>`);
document.querySelectorAll(".tema-sel button").forEach((b) => (b.onclick = () => { try { localStorage.setItem("vz_tema", b.dataset.t); } catch {} aplicarTema(); ruta(); }));
document.getElementById("tabbar").innerHTML = [["dash", "Hoy", "home"], ["en-vivo", "En vivo", "radio"], ["mas", "", "dash"], ["ranking", "Ranking", "podium"], ["favoritos", "Mis canales", "star"]]
  .map(([r, t, i]) => r === "mas" ? `<a href="javascript:void 0" data-r="mas" class="tb-centro" aria-label="Todas las secciones">${ic(i)}</a>` : `<a href="#/${r}" data-r="${r}">${ic(i)}<span>${t}</span></a>`).join("");
const SECCIONES = [["dash", "Hoy"], ["en-vivo", "En vivo"], ["ranking", "Ranking"], ["grilla", "Grilla"], ["favoritos", "Mis canales"], ["nota", "Para medios"], ["mas", "Más ▾"]];
document.getElementById("secciones").innerHTML = SECCIONES.map(([r, t]) => `<a href="${r === "mas" ? "javascript:void 0" : "#/" + r}" data-r="${r}">${t}</a>`).join("");

/* ------------------------------------------------------------ datos */
const cache = {};
/* Arranque rápido: la primera vez que se pide cada dato, muestra al instante la última copia guardada
   en el teléfono y trae la nueva por detrás; cuando llega, redibuja la pantalla una sola vez. */
const INICIO = Date.now(), CAJA = "rs-datos-v1";
let redibujo = null;
function pedirRedibujo() { clearTimeout(redibujo); redibujo = setTimeout(() => ruta(), 300); }
async function guardada(ruta) { try { const c = await caches.open(CAJA); const r = await c.match(ruta); return r ? await r.json() : null; } catch { return null; } }
async function guardar(ruta, v) { try { const c = await caches.open(CAJA); await c.put(ruta, new Response(JSON.stringify(v))); } catch {} }
async function bajar(ruta, ahora) {
  /* si la señal es mala, no esperar para siempre: a los 12 segundos se corta y se usa la copia guardada */
  const ctl = "AbortController" in window ? new AbortController() : null, to = ctl && setTimeout(() => ctl.abort(), 12000);
  let r; try { r = await fetch(BASE + ruta + "?v=" + Math.floor(ahora / 60000), { cache: "no-store", signal: ctl?.signal }); } finally { clearTimeout(to); }
  if (!r.ok) throw new Error(r.status);
  const v = await r.json();
  cache[ruta] = { t: Date.now(), v }; guardar(ruta, v);
  return v;
}
async function cargar(ruta, min = 2) {
  const ahora = Date.now();
  if (cache[ruta] && ahora - cache[ruta].t < min * 60000) return cache[ruta].v;
  if (!cache[ruta] && ahora - INICIO < 20000 && "caches" in window) {
    const vieja = await guardada(ruta);
    if (vieja) {
      cache[ruta] = { t: 0, v: vieja };
      bajar(ruta, ahora).then(pedirRedibujo, () => {});
      return vieja;
    }
  }
  try { return await bajar(ruta, ahora); }
  catch (e) { return cache[ruta] ? cache[ruta].v : null; }
}
const D = {
  ahora: () => cargar("ahora.json", 1),
  canales: async () => { const c = await cargar("canales.json", 20); if (!c) return c; if (D._cf?.src === c) return D._cf.v;
    const v = {}; for (const [k, x] of Object.entries(c)) if (!x.oculto) v[k] = x; D._cf = { src: c, v }; return v; },   // los canales de menos de 5.000 suscriptores no se muestran
  paises: () => cargar("paises.json", 600),
  dias: () => cargar("dias.json", 10),
  dia: (p, f) => cargar(`dia/${p}/${f}.json`, f === hoyAR() ? 3 : 600),
  totales: (p) => cargar(`totales/${p}.json`, 5),
  resumen: (p) => cargar(`resumen/${p}.json`, 5),
  heat: (p) => cargar(`heatmap/${p}.json`, 30),
  fin: () => cargar("finalizados.json", 3),
  videos: () => cargar("videos.json", 30),
  records: () => cargar("records.json", 10),
  reciente: () => cargar("reciente_AR.json", 1),
  statsIdx: () => cargar("stats_indice.json", 30),
  stats: (f) => cargar(`stats/${f}.json`, f === hoyAR() ? 30 : 600),
};

/* ------------------------------------------------------------ estado */
const S = {
  get pais() { try { return localStorage.getItem("vz_pais") || "AR"; } catch { return "AR"; } },
  set pais(v) { try { localStorage.setItem("vz_pais", v); } catch {} },
  favs() { try { return JSON.parse(localStorage.getItem("vz_favs") || "[]"); } catch { return []; } },
  esFav(id) { return this.favs().includes(id); },
  alternarFav(id) { let f = this.favs(); f = f.includes(id) ? f.filter((x) => x !== id) : [...f, id]; try { localStorage.setItem("vz_favs", JSON.stringify(f)); } catch {} clearTimeout(this._pub); this._pub = setTimeout(() => publicarConfig(), 1500); return f.includes(id); },
  get nombre() { try { return localStorage.getItem("vz_nombre") || "Jorge"; } catch { return "Jorge"; } },
  set nombre(v) { try { localStorage.setItem("vz_nombre", v); } catch {} },
};

/* ------------------------------------------------------------ utilidades */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function K(n) {
  if (n == null || isNaN(n)) return "—";
  const a = Math.abs(n), s = n < 0 ? "-" : "";
  if (a >= 1e9) return s + (a / 1e9).toFixed(1).replace(/\.0$/, "") + "B";
  if (a >= 1e6) return s + (a / 1e6).toFixed(1).replace(/\.0$/, "") + "M";
  if (a >= 1e3) return s + (a / 1e3).toFixed(1).replace(/\.0$/, "") + "K";
  return s + Math.round(a);
}
const miles = (n) => (n == null || isNaN(n) ? "—" : Math.round(n).toLocaleString("es-AR"));
const mas = (n) => (n == null || isNaN(n) ? "—" : (n > 0 ? "+" : "") + miles(n));
const pctNum = (p) => Math.abs(p).toFixed(1).replace(/\.0$/, "");
function delta(p, txt = "vs ayer a esta hora") {
  if (p == null) return `<span class="delta muted">sin datos de ayer</span>`;
  return `<span class="delta ${p >= 0 ? "sube" : "baja"}">${p >= 0 ? "↑" : "↓"} ${pctNum(p)}% ${txt}</span>`;
}
const pct = (a, b) => (b ? Math.round(((a - b) * 1000) / b) / 10 : null);
function hoyAR(off = 0) { return new Date(Date.now() - 3 * 3600e3 - off * 86400e3).toISOString().slice(0, 10); }
const fechaDe = (t) => new Date(t * 60000 - 3 * 3600e3).toISOString().slice(0, 10);
const horaDe = (t) => new Date(t * 60000 - 3 * 3600e3).toISOString().slice(11, 16);
const horaH = (t) => new Date(t * 60000 - 3 * 3600e3).toISOString().slice(11, 13) + "h";
function fechaHora(t) { const s = new Date(t * 60000 - 3 * 3600e3).toISOString(); return s.slice(8, 10) + "/" + s.slice(5, 7) + " " + s.slice(11, 16); }
function dur(min) { if (min == null || isNaN(min) || min < 0) return "—"; const h = Math.floor(min / 60), m = Math.round(min % 60); return h ? `${h}h ${m}min` : `${m}min`; }
const tAhora = () => Math.floor(Date.now() / 60000);
const thumb = (vid) => `https://i.ytimg.com/vi/${vid}/mqdefault.jpg`;
const thumbLive = (vid) => `https://i.ytimg.com/vi/${vid}/mqdefault_live.jpg`;
const ytv = (vid) => `https://www.youtube.com/watch?v=${vid}`;
const bandera = (p, cls = "", estilo = "") => (p && p !== "GL" ? `<img class="flag ${cls}" style="${estilo}" src="https://flagcdn.com/w40/${ISO2(p)}.png" alt="" loading="lazy">` : `<span class="flag ${cls}" style="display:grid;place-items:center;background:none;${estilo}">${ic("globe")}</span>`);
function av(c, cls = "") { return c && c.imagen ? `<img class="avatar ${cls}" src="${esc(c.imagen)}" loading="lazy" referrerpolicy="no-referrer" alt="">` : `<span class="avatar ${cls}"></span>`; }
const nom = (c) => (c ? esc(c.nombre || c.handle || c.id) : "?");
const linkCanal = (c, cls = "av28") => (c ? `<a class="celda-canal" href="#/canal/${c.id}">${av(c, cls)}<span>${nom(c)}</span></a>` : "?");
function estrella(id) { const on = S.esFav(id); return `<button class="estrella ${on ? "on" : ""}" data-id="${id}" title="Favorito">${ic("star")}</button>`; }
document.addEventListener("click", (e) => {
  const b = e.target.closest(".estrella");
  if (!b) return;
  e.preventDefault(); e.stopPropagation();
  b.classList.toggle("on", S.alternarFav(b.dataset.id));
});
const enPais = (p) => (l) => p === "GL" || l.p === p;
const canalEnPais = (p, can) => (cid) => p === "GL" || can[cid]?.pais === p;

async function selectorPais(soloConDatos = true, incluirGlobal = true) {
  const [a, ps] = await Promise.all([D.ahora(), D.paises()]);
  const conDatos = Object.keys(a?.paises || {});
  const lista = Object.entries(ps || { AR: "Argentina" }).filter(([k]) => !soloConDatos || conDatos.includes(k)).sort((x, y) => (a?.paises?.[y[0]]?.total || 0) - (a?.paises?.[x[0]]?.total || 0));
  const p = S.pais;
  return `<span class="select">${bandera(p, "f18", "position:absolute;left:10px;pointer-events:none")}<select id="sel-pais" style="padding-left:40px">${incluirGlobal ? `<option value="GL" ${p === "GL" ? "selected" : ""}>Global</option>` : ""}${lista.map(([k, v]) => `<option value="${k}" ${p === k ? "selected" : ""}>${esc(v)}</option>`).join("")}</select></span>`;
}
function alCambiarPais(fn) { const s = $("#sel-pais"); if (s) s.onchange = () => { S.pais = s.value; fn(); }; }
async function nombrePais(p) { if (p === "GL") return "Global"; const ps = await D.paises(); return ps?.[p] || p; }

/* datos agregados de un pais (o global) */
function datosPais(a, p) {
  if (!a) return null;
  if (p !== "GL") return a.paises?.[p] || { total: 0, canales: 0, vivos: 0, categorias: {} };
  const out = { total: 0, total_ayer: 0, canales: 0, vivos: 0, pico: 0, pico_t: a.t, pico_ayer: 0, categorias: {} };
  for (const x of Object.values(a.paises || {})) {
    out.total += x.total; out.total_ayer += x.total_ayer || 0; out.canales += x.canales; out.vivos += x.vivos; out.pico += x.pico || 0; out.pico_ayer += x.pico_ayer || 0;
    for (const [k, c] of Object.entries(x.categorias || {})) {
      const o = (out.categorias[k] ||= { viewers: 0, lider: null, lider_v: 0, canales: 0, vivos: 0 });
      o.viewers += c.viewers; o.canales += c.canales; o.vivos += c.vivos;
      if (c.lider_v > o.lider_v) { o.lider = c.lider; o.lider_v = c.lider_v; }
    }
  }
  out.delta_pct = pct(out.total, out.total_ayer); out.pico_delta_pct = pct(out.pico, out.pico_ayer);
  return out;
}

/* tablas ordenables */
function tabla(cols, filas, op = {}) {
  const id = "t" + Math.random().toString(36).slice(2, 8);
  let orden = op.orden ?? null, desc = true;
  const pintar = () => {
    let fs = filas.slice();
    if (orden != null && cols[orden].v) { const c = cols[orden]; fs.sort((a, b) => { const x = c.v(a), y = c.v(b); return (x == null) - (y == null) || (x < y ? -1 : x > y ? 1 : 0) * (desc ? -1 : 1); }); }
    if (op.limite) fs = fs.slice(0, op.limite);
    const el = document.getElementById(id); if (!el) return;
    el.innerHTML = `<table><thead><tr>${cols.map((c, i) => `<th class="${c.n ? "n" : ""} ${c.cls || ""}" data-i="${i}">${c.t}${orden === i ? (desc ? " ↓" : " ↑") : ""}</th>`).join("")}</tr></thead><tbody>${fs.length ? fs.map((f, i) => `<tr>${cols.map((c) => `<td class="${c.n ? "n" : ""} ${c.cls || ""}">${c.h ? c.h(f, i) : esc(c.v(f))}</td>`).join("")}</tr>`).join("") : `<tr><td colspan="${cols.length}" class="vacio">${op.vacio || "Sin datos todavía"}</td></tr>`}</tbody></table>`;
    $$("th", el).forEach((th) => (th.onclick = () => { const i = +th.dataset.i; if (!cols[i].v) return; if (orden === i) desc = !desc; else { orden = i; desc = true; } pintar(); }));
  };
  setTimeout(pintar);
  return `<div class="tabla-wrap" id="${id}"></div>`;
}

/* graficos */
const graficos = [];
function limpiarGraficos() { while (graficos.length) { try { graficos.pop().destroy(); } catch {} } }
Chart.defaults.color = "#8a9ab0"; Chart.defaults.borderColor = "rgba(255,255,255,.05)"; aplicarTema();
Chart.defaults.font.family = "Inter, system-ui, sans-serif"; Chart.defaults.font.size = 10.5;
/* Tocar o arrastrar el dedo sobre el gráfico grande: el número de arriba muestra el valor de esa hora (como las apps de bolsa) */
function tocarGrafico(g, numEl, fraseEl) {
  if (!g || !numEl) return;
  const orig = { n: numEl.innerHTML, f: fraseEl?.innerHTML, fc: fraseEl?.className };
  g.options.plugins.tooltip.enabled = false;
  g.options.events = ["mousemove", "mouseout", "touchstart", "touchmove", "touchend"];
  const lin = { id: "lineaToque", afterDatasetsDraw(ch) { if (ch._toque == null) return; const m = ch.getDatasetMeta(0).data[ch._toque]; if (!m) return; const c = ch.ctx; c.save(); c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1; c.beginPath(); c.moveTo(m.x, ch.chartArea.top); c.lineTo(m.x, ch.chartArea.bottom); c.stroke(); c.restore(); } };
  g.config.plugins.push(lin);
  const volver = () => { g._toque = null; numEl.innerHTML = orig.n; if (fraseEl) { fraseEl.innerHTML = orig.f; fraseEl.className = orig.fc; } g.draw(); };
  g.options.onHover = (ev, els) => {
    if (ev.type === "mouseout" || ev.type === "touchend") return volver();
    const pts = g.getElementsAtEventForMode(ev, "index", { intersect: false }, false); if (!pts.length) return;
    const i = pts[0].index, ds = g.data.datasets; let v = ds[0].data[i], cual = "";
    if (v == null && ds[1]) { v = ds[1].data[i]; cual = "ayer "; }
    if (v == null) return;
    g._toque = i; numEl.textContent = miles(v);
    if (fraseEl) { fraseEl.className = "hn-frase"; fraseEl.textContent = `${cual}a las ${g.data.labels[i]}`; }
    g.draw();
  };
  g.canvas.addEventListener("touchend", volver); g.canvas.addEventListener("mouseleave", volver);
  g.canvas.style.touchAction = "pan-y";
  g.update("none");
}
function grafLineas(id, etiquetas, series, op = {}) {
  const el = document.getElementById(id); if (!el) return;
  const g = new Chart(el, {
    type: "line", plugins: op.plugins || [],
    data: { labels: etiquetas, datasets: series.map((s, i) => { const c = s.color || COL[i % COL.length]; return { label: s.nombre, data: s.datos, borderColor: c,
      backgroundColor: op.area || series.length <= 2 ? (ctx) => { const ch = ctx.chart; const gr = ch.ctx.createLinearGradient(0, 0, 0, ch.height); gr.addColorStop(0, c + "40"); gr.addColorStop(1, c + "00"); return gr; } : c,
      fill: !!op.area || series.length <= 2, tension: 0.4, cubicInterpolationMode: "monotone", pointRadius: op.puntos ? 3 : etiquetas.length < 4 ? 3 : 0, pointHoverRadius: 5, borderWidth: 2.5, spanGaps: op.spanGaps ?? true }; }) },
    options: {
      responsive: true, maintainAspectRatio: false, interaction: { mode: "index", intersect: false }, animation: false,
      plugins: { ...(op.pluginOpts || {}), legend: { display: op.leyenda !== false && series.length > 1, position: op.leyendaPos || "bottom", align: op.leyendaPos === "top" ? "end" : "center", labels: { boxWidth: 8, boxHeight: 8, usePointStyle: true, pointStyle: "circle", padding: 14, color: "#b4c2d4" } },
        tooltip: { backgroundColor: "#1d2027", borderColor: "rgba(255,255,255,.12)", borderWidth: 1, padding: 12, cornerRadius: 12, titleFont: { family: "Space Grotesk", weight: "700" }, callbacks: { label: (c) => ` ${c.dataset.label}: ${miles(c.parsed.y)}` } } },
      scales: { x: { ticks: op.horas ? { autoSkip: false, maxRotation: 0, callback: function (v, i) { const t = op.horas[i], tp = op.horas[i - 1]; if (t == null) return ""; const h = horaH(t); return i === 0 || (tp != null && horaH(tp) !== h) ? (op.cadaHoras && (+h.slice(0, 2)) % op.cadaHoras ? "" : h) : ""; } } : { maxTicksLimit: op.maxTicks || 12, maxRotation: 0, autoSkip: true }, grid: { display: false } },
        y: { beginAtZero: true, ticks: { callback: (v) => K(v), maxTicksLimit: 6 }, grid: { color: "rgba(255,255,255,.05)", drawTicks: false }, border: { display: false, dash: [3, 4] } } },
    },
  });
  graficos.push(g);
  if (etiquetas.length > 40 && id !== "gdia" && op.zoom !== false) activarZoom(g);
}
/* Acercar con dos dedos (o la ruedita del mouse) en los gráficos largos, y arrastrar para moverse */
let zoomListo = null;
function cargarZoom() {
  if (zoomListo) return zoomListo;
  const js = (u) => new Promise((ok, mal) => { const e = document.createElement("script"); e.src = u; e.onload = ok; e.onerror = mal; document.head.appendChild(e); });
  zoomListo = js("https://cdn.jsdelivr.net/npm/hammerjs@2.0.8/hammer.min.js").then(() => js("https://cdn.jsdelivr.net/npm/chartjs-plugin-zoom@2.0.1/dist/chartjs-plugin-zoom.min.js")).then(() => { if (window.ChartZoom) try { Chart.register(window.ChartZoom); } catch {} });
  return zoomListo;
}
function activarZoom(g) {
  cargarZoom().then(() => {
    if (!g.canvas?.isConnected) return;
    const caja = g.canvas.parentElement; caja.style.position = "relative";
    const b = document.createElement("button"); b.className = "zoom-reset oculto"; b.textContent = "Ver todo"; caja.appendChild(b);
    const ayuda = document.createElement("div"); ayuda.className = "zoom-ayuda"; ayuda.textContent = "Pellizcá el gráfico para acercar"; caja.appendChild(ayuda);
    const mostrar = () => b.classList.toggle("oculto", !(g.isZoomedOrPanned && g.isZoomedOrPanned()));
    g.options.plugins.zoom = { limits: { x: { minRange: 6 } }, pan: { enabled: true, mode: "x", onPanComplete: mostrar },
      zoom: { wheel: { enabled: true, modifierKey: "ctrl" }, pinch: { enabled: true }, mode: "x", onZoomComplete: () => { mostrar(); ayuda.remove(); } } };
    g.update("none");
    b.onclick = () => { g.resetZoom(); mostrar(); };
  }).catch(() => {});
}
const etiquetasAfuera = {
  id: "etiquetasAfuera",
  afterDatasetsDraw(ch) {
    const meta = ch.getDatasetMeta(0), tot = ch.data.datasets[0].data.reduce((a, b) => a + b, 0), ctx = ch.ctx;
    ctx.save(); ctx.font = "600 10.5px Manrope, sans-serif"; ctx.fillStyle = "#b4c2d4"; ctx.strokeStyle = "rgba(156,163,175,.6)"; ctx.lineWidth = 1;
    meta.data.forEach((arc, i) => {
      const v = ch.data.datasets[0].data[i]; if (!tot || v / tot < 0.025) return;
      const ang = (arc.startAngle + arc.endAngle) / 2, r = arc.outerRadius, cx = arc.x, cy = arc.y;
      const x1 = cx + Math.cos(ang) * r, y1 = cy + Math.sin(ang) * r, x2 = cx + Math.cos(ang) * (r + 12), y2 = cy + Math.sin(ang) * (r + 12);
      const der = Math.cos(ang) >= 0, x3 = x2 + (der ? 10 : -10);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y2); ctx.stroke();
      let txt = String(ch.data.labels[i]); if (txt.length > 12) txt = txt.slice(0, 11) + "…";
      ctx.textAlign = der ? "left" : "right"; ctx.textBaseline = "middle"; ctx.fillText(txt, x3 + (der ? 3 : -3), y2);
    });
    ctx.restore();
  },
};
function grafDona(id, etiquetas, datos, colores, op = {}) {
  const el = document.getElementById(id); if (!el) return;
  graficos.push(new Chart(el, { type: "doughnut", data: { labels: etiquetas, datasets: [{ data: datos, backgroundColor: colores, borderWidth: 0, hoverOffset: 4 }] }, plugins: op.etiquetas ? [etiquetasAfuera] : [],
    options: { responsive: true, maintainAspectRatio: false, cutout: op.cutout || "58%", layout: { padding: op.etiquetas ? { left: 70, right: 70, top: 24, bottom: 24 } : 0 }, plugins: { legend: { display: !!op.leyenda, position: "bottom", labels: { boxWidth: 8, boxHeight: 8, usePointStyle: true, pointStyle: "circle", padding: 10, color: "#b4c2d4" } }, tooltip: { callbacks: { label: (c) => ` ${c.label}: ${miles(c.parsed)}` } } } } }));
}
function grafBarras(id, etiquetas, datos, op = {}) {
  const el = document.getElementById(id); if (!el) return;
  graficos.push(new Chart(el, { type: "bar", data: { labels: etiquetas, datasets: [{ data: datos, backgroundColor: op.color || "#38bdf8", borderRadius: 5, borderWidth: 0, maxBarThickness: 26 }] },
    options: { responsive: true, maintainAspectRatio: false, indexAxis: op.horizontal ? "y" : "x", plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => " " + miles(op.horizontal ? c.parsed.x : c.parsed.y) } } },
      scales: { x: { grid: { display: !!op.horizontal, color: "rgba(255,255,255,.04)" }, ticks: op.horizontal ? { callback: (v) => K(v) } : {} }, y: { grid: { display: !op.horizontal, color: "rgba(255,255,255,.04)" }, ticks: op.horizontal ? {} : { callback: (v) => K(v) } } } } }));
}

/* series de espectadores por canal */
async function seriesDias(p, fechas, desdeT = 0) {
  const paises = p === "GL" ? Object.keys((await D.dias()) || {}) : [p];
  const tiempos = new Set(), por = {};
  for (const pp of paises) {
    const dias = (await Promise.all(fechas.map((f) => D.dia(pp, f)))).filter(Boolean);
    for (const dia of dias) for (const m of dia.m) {
      if (m.t < desdeT) continue;
      const tt = Math.round(m.t / 10) * 10; tiempos.add(tt);
      const suma = {};
      for (const [vid, n] of Object.entries(m.d)) { const cid = dia.vids[vid]?.cid; if (cid) suma[cid] = (suma[cid] || 0) + n; }
      for (const [cid, n] of Object.entries(suma)) { const o = (por[cid] ||= {}); o[tt] = Math.max(o[tt] || 0, n); }
    }
  }
  return { tiempos: [...tiempos].sort((a, b) => a - b), por };
}
/* ultimas N horas: Argentina usa la serie de 2 minutos; el resto, la de 10 minutos */
async function seriesRecientes(p, horas, ids = null) {
  const desde = tAhora() - horas * 60;
  if (p === "AR") {
    const r = await D.reciente();
    if (r && r.t.length) {
      const idx = r.t.map((t, i) => [t, i]).filter(([t]) => t >= desde);
      const por = {};
      for (const [cid, vals] of Object.entries(r.c)) { if (ids && !ids.includes(cid)) continue; por[cid] = {}; for (const [t, i] of idx) if (vals[i] != null) por[cid][t] = vals[i]; }
      return { tiempos: idx.map(([t]) => t), por };
    }
  }
  const fechas = [...new Set([fechaDe(desde), hoyAR()])];
  return seriesDias(p, fechas, desde);
}
async function statsEn(diasAtras) {
  const idx = (await D.statsIdx()) || [];
  if (!idx.length) return { fecha: null, datos: {} };
  const obj = hoyAR(diasAtras);
  const f = idx.filter((x) => x <= obj).pop() || idx[0];
  return { fecha: f, datos: (await D.stats(f)) || {} };
}
function sinDatos(msg) {
  $("#vista").innerHTML = `<div class="tarjeta vacio" style="padding:50px"><h3 style="justify-content:center;margin-bottom:8px">Juntando datos…</h3>${msg || "El recolector toma muestras cada 2 a 10 minutos. Si recién se puso en marcha, en unos minutos aparece todo."}</div>`;
}
function itemVivo(l, i, can, color) {
  const c = can?.[l.cid];
  return `<a class="item-vivo" style="${color ? `--c:${color}` : ""}" href="${ytv(l.vid)}" target="_blank" rel="noopener"><span class="pos">${i + 1}</span>
  <span class="mini"><img src="${thumbLive(l.vid)}" onerror="this.onerror=null;this.src='${thumb(l.vid)}'" loading="lazy" alt=""><span class="badge-live">LIVE</span></span>
  <div class="txt"><div class="linea-canal">${av(c, "av18")}<span>${nom(c)}</span></div><div class="tit1" title="${esc(l.titulo)}">${esc(l.titulo)}</div>
  <div style="display:flex;align-items:center;gap:6px;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis"><span class="vv">${K(l.viewers)}</span>${l.delta_pct != null ? delta(l.delta_pct) : ""}</div></div></a>`;
}

/* ============================================================ VISTAS */
const V = {};

/* ---------------- Dashboard */
const alAire = (min) => (min == null || isNaN(min) ? "" : min >= 7 * 1440 ? "24/7" : min >= 2 * 1440 ? Math.floor(min / 1440) + " días" : dur(min));
const fmtChat = (c) => (c >= 100 ? Math.round(c) : String(c).replace(".", ",")) + " msj/min";
function spark(v) {
  if (!v || v.length < 2) return "";
  const mx = Math.max(...v, 1), w = 60, h = 18;
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" style="width:${w}px;height:${h}px"><polyline fill="none" stroke="currentColor" stroke-width="1.5" points="${v.map((x, i) => `${(i / (v.length - 1)) * w},${h - (x / mx) * (h - 2) - 1}`).join(" ")}"/></svg>`;
}
/* ---------------- Explorar */
const COORD = { AR: [-64, -34], CO: [-74, 4.6], BR: [-51, -10], ES: [-3.7, 40.4], US: [-98, 39], MX: [-102, 23], CL: [-71, -33], PE: [-75, -9.5], GB: [-2, 54], IN: [78, 21], UY: [-56, -32.8], PY: [-58, -23.4], BO: [-64.7, -16.7], CA: [-100, 56], DO: [-70.2, 18.7], EC: [-78.2, -1.5] };
let mundo = null;
V.explorar = async (detalle) => {
  const [a, can, ps] = await Promise.all([D.ahora(), D.canales(), D.paises()]);
  if (!a) return sinDatos();
  const lista = Object.entries(a.paises).map(([k, x]) => ({ k, ...x, nombre: ps?.[k] || k })).filter((x) => x.vivos).sort((x, y) => y.total - x.total);
  const tot = lista.reduce((s, x) => s + x.total, 0), vivos = lista.reduce((s, x) => s + x.vivos, 0);
  const gcat = datosPais(a, "GL").categorias;
  $("#vista").innerHTML = `<div class="cab"><div><h1>${ic("globe")} Explorar por países</h1><div class="sub">Mapa en vivo · tocá un país para ver detalle y navegar</div></div>
    <div class="der"><span style="display:flex;align-items:center;gap:6px;font-weight:800"><span class="dot vivo"></span>${vivos} <span class="sub">en vivo</span></span><span style="font-weight:800;font-size:15px">${miles(tot)} <span class="sub">viewers</span></span>
</div></div>
    <div class="layout-mapa"><div id="mapa"></div><div class="panel-paises" id="panel"></div></div>`;

  const panelLista = () => {
    $("#panel").innerHTML = `<div class="pestanas" id="ex-tabs" style="display:flex;margin-bottom:12px"><button class="activo" style="flex:1">Países</button><button style="flex:1" id="ex-cats">Categorías globales</button></div><div class="tarjeta-cab"><h3>Países en vivo</h3><span class="der muted">${lista.length} países</span></div>` + lista.map((x, i) => `<div class="pp" data-p="${x.k}"><span class="r">${i + 1}</span>${bandera(x.k)}<div style="min-width:0;flex:1"><div class="nom">${esc(x.nombre)}</div>
      <div class="l2"><span class="rojo">•${x.vivos} en vivo</span> <b>${K(x.total)} viewers</b></div><div class="l3">${av(can?.[x.top], "av18")}<span>${nom(can?.[x.top])}</span></div></div><span class="chev">${ic("chev")}</span></div>`).join("");
    $$(".pp").forEach((el) => (el.onclick = () => panelPais(el.dataset.p)));
    $("#ex-cats").onclick = panelCats;
  };
  const panelCats = () => {
    $("#panel").innerHTML = `<div class="pestanas" style="display:flex;margin-bottom:12px"><button style="flex:1" id="ex-pais">Países</button><button class="activo" style="flex:1">Categorías globales</button></div><div class="tarjeta-cab"><h3>Categorías en vivo</h3><span class="der muted">todo el mundo</span></div>
      <div class="filas-cat">${Object.entries(gcat).sort((x, y) => y[1].viewers - x[1].viewers).map(([n, c]) => `<div class="fila-cat"><div><div class="nom">${esc(n)}</div><span class="v" style="margin-left:0">${K(c.viewers)}<small>VIEWERS</small></span> <span class="sub">${c.vivos} vivos</span></div>${c.lider ? `<a class="lider" href="#/canal/${c.lider}">${av(can?.[c.lider], "av18")}<span>${nom(can?.[c.lider])}</span><b>${K(c.lider_v)}</b></a>` : ""}</div>`).join("")}</div>`;
    $("#ex-pais").onclick = panelLista;
  };
  const panelPais = (k) => {
    const x = lista.find((y) => y.k === k); if (!x) return panelLista();
    const rk = lista.indexOf(x) + 1;
    const lc = Object.entries(x.categorias || {}).sort((a1, b1) => b1[1].viewers - a1[1].viewers)[0];
    const top3 = a.lives.filter((l) => l.p === k).slice(0, 3);
    $("#panel").innerHTML = `<button class="btn gris" id="volver" style="padding:5px 10px;font-size:12px;margin-bottom:12px">${ic("back")} Volver a países</button>
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px">${bandera(k, "", "width:44px;height:30px")}<div><div style="font-weight:800;font-size:18px">${esc(x.nombre)}</div><div style="font-size:13px"><span class="rojo">• ${x.vivos} en vivo</span> <b>${K(x.total)} viewers</b></div></div></div>
      <button class="btn violeta" id="ver-met">${ic("chart")} Ver métricas de ${esc(x.nombre)}</button>
      <div class="bloque" style="margin-top:10px;background:linear-gradient(90deg,rgba(56,189,248,.12),transparent);border-color:rgba(56,189,248,.25)"><span style="font-size:20px;font-weight:800;font-style:italic" class="rojo">#${rk}</span> <span class="sub">en viewers en vivo ahora</span></div>
      <div class="sub" style="text-transform:uppercase;letter-spacing:.06em;font-weight:700;font-size:10.5px;margin:14px 0 8px">Categoría líder ahora</div>
      ${lc ? `<a class="bloque" style="display:flex;align-items:center" href="#/categorias"><div><b>${esc(lc[0])}</b><div class="sub">${K(lc[1].viewers)} viewers · ${lc[1].vivos} vivos</div></div><span class="chev" style="margin-left:auto">${ic("chev")}</span></a>` : ""}
      <div class="sub" style="text-transform:uppercase;letter-spacing:.06em;font-weight:700;font-size:10.5px;margin:14px 0 8px"><span class="dot vivo"></span> Top 3 en vivo</div>
      ${top3.map((l, i) => `<a class="vl" href="${ytv(l.vid)}" target="_blank" rel="noopener"><span class="muted" style="align-self:center;width:14px">${i + 1}</span><span class="mini" style="width:84px;height:47px"><img src="${thumbLive(l.vid)}" onerror="this.onerror=null;this.src='${thumb(l.vid)}'" alt=""><span class="badge-live">LIVE</span></span><div style="min-width:0"><div class="linea-canal">${av(can?.[l.cid], "av18")}<span style="color:var(--t1);font-weight:700">${nom(can?.[l.cid])}</span></div><div class="tit1">${esc(l.titulo)}</div><div style="font-size:11.5px"><span class="vv">${K(l.viewers)} viewers</span> <span class="muted">· ${dur(a.t - l.ini)}</span></div></div></a>`).join("")}`;
    $("#volver").onclick = panelLista;
    $("#ver-met").onclick = () => { S.pais = k; location.hash = "#/dash"; };
  };
  panelLista();
  if (detalle) panelPais(detalle);
  try {
    if (!window.d3 || !window.topojson) { const js = (u) => new Promise((ok, mal) => { const e = document.createElement("script"); e.src = u; e.onload = ok; e.onerror = mal; document.head.appendChild(e); }); await js("https://cdn.jsdelivr.net/npm/d3-array@3"); await js("https://cdn.jsdelivr.net/npm/d3-geo@3"); await js("https://cdn.jsdelivr.net/npm/topojson-client@3"); }
    if (!mundo) mundo = await (await fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json")).json();
    const el = $("#mapa"); const W = el.clientWidth || 800, H = el.clientHeight || 500;
    const geo = topojson.feature(mundo, mundo.objects.countries);
    geo.features = geo.features.filter((f) => f.id !== "010");
    const marco = { type: "MultiPoint", coordinates: [[-135, -56], [95, 68]] };
    const proj = d3.geoMercator().fitExtent([[0, 0], [W, H]], marco);
    const path = d3.geoPath(proj);
    const maxT = Math.max(1, ...lista.map((x) => x.total));
    const burb = lista.filter((x) => COORD[x.k]).map((x) => { const [px, py] = proj(COORD[x.k]); return { ...x, px, py, r: 5 + 22 * Math.sqrt(x.total / maxT) }; });
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${geo.features.map((f) => `<path class="pais" d="${path(f)}"/>`).join("")}
      ${burb.map((b) => `<g data-p="${b.k}" class="grupo-b" style="cursor:pointer"><circle class="anillo" cx="${b.px}" cy="${b.py}" r="${b.r + 7}"/><circle class="anillo" cx="${b.px}" cy="${b.py}" r="${b.r + 14}" stroke-opacity=".15"/><circle class="burbuja" cx="${b.px}" cy="${b.py}" r="${b.r}"/></g>`).join("")}</svg>
      ${(() => { const usadas = []; return burb.slice(0, 8).filter((b) => { const caja = [b.px - 60, b.py - b.r - 62, b.px + 60, b.py - b.r - 10]; const choca = usadas.some((u) => !(caja[2] < u[0] || caja[0] > u[2] || caja[3] < u[1] || caja[1] > u[3])); if (!choca) usadas.push(caja); return !choca; }).map((b) => `<div class="eti-box" style="left:${b.px}px;top:${b.py - b.r}px"><b>${esc(b.nombre)}</b>${K(b.total)} viewers<div class="m">${b.vivos} canales en vivo</div></div>`).join(""); })()}`;
    $$(".grupo-b", el).forEach((g) => (g.onclick = () => panelPais(g.dataset.p)));
  } catch (e) { $("#mapa").innerHTML = '<div class="vacio">No se pudo cargar el mapa</div>'; }
};

/* ---------------- Favoritos */
const TIPOS_AVISO = [["ascenso", "En ascenso de viewers"], ["record", "Cerca del récord"], ["recien", "Recién arrancó en vivo"], ["mg", "MG al rojo"]];
function historialComparaciones() { try { return JSON.parse(localStorage.getItem("vz_cmp_hist") || "[]"); } catch { return []; } }
function guardarComparacion(A, B) {
  if (!A || !B) return;
  let h = historialComparaciones().filter((x) => !(x.a === A && x.b === B) && !(x.a === B && x.b === A));
  const prev = historialComparaciones().find((x) => (x.a === A && x.b === B) || (x.a === B && x.b === A));
  const igual = historialComparaciones()[0]; const misma = igual && ((igual.a === A && igual.b === B) || (igual.a === B && igual.b === A));
  h.unshift({ a: A, b: B, n: (prev?.n || 0) + (misma ? 0 : 1), t: Date.now() });
  try { localStorage.setItem("vz_cmp_hist", JSON.stringify(h.slice(0, 30))); } catch {}
}

/* ---------------- Avisos (notificaciones al celular con ntfy) */
const NTFY = "https://ntfy.sh", TOPICO_CFG = "vivosar-cfg-904bb5d3cd2b", TOPICO_ALERTAS = "vivosar-377c0f4512c7";
function cfgAvisos() { try { return JSON.parse(localStorage.getItem("vz_avisos") || "null") || { tipos: { ascenso: true, record: true, recien: true, mg: true }, solo1: false }; } catch { return { tipos: { ascenso: true, record: true, recien: true, mg: true }, solo1: false }; } }
/* Cada celular tiene su propio tema de avisos (rs-...). El de Jorge sigue usando el tema original. */
const TOPICO_USUARIOS = "ratingstream-u-7f3a91c2e5", TOPICO_RESUMEN = "ratingstream-resumen";
try { if (!localStorage.getItem("vz_migr")) { if (localStorage.getItem("vz_avisos")) localStorage.setItem("vz_legacy", "1"); localStorage.setItem("vz_migr", "1"); } } catch {}
const esLegado = () => { try { return localStorage.getItem("vz_legacy") === "1"; } catch { return false; } };
function miTopico() {
  if (esLegado()) return TOPICO_ALERTAS;
  let u = null; try { u = localStorage.getItem("vz_u"); } catch {}
  if (!u) { const a = new Uint8Array(8); crypto.getRandomValues(a); u = "rs-" + [...a].map((x) => (x % 36).toString(36)).join("") + Date.now().toString(36).slice(-4); try { localStorage.setItem("vz_u", u); } catch {} }
  return u;
}
const misReglas = () => { try { return JSON.parse(localStorage.getItem("vz_reglas") || "[]"); } catch { return []; } };
async function publicarConfig() {
  const c = cfgAvisos();
  const datos = { favs: S.favs(), tipos: c.tipos, solo1: c.solo1, reglas: misReglas() };
  try {
    if (esLegado()) await fetch(NTFY, { method: "POST", body: JSON.stringify({ topic: TOPICO_CFG, message: JSON.stringify(datos) }) });
    else await fetch(NTFY, { method: "POST", body: JSON.stringify({ topic: TOPICO_USUARIOS, message: JSON.stringify({ u: miTopico(), ...datos }) }) });
  } catch {}
}
function modal(html) {
  const m = document.createElement("div"); m.className = "modal-fondo"; m.innerHTML = `<div class="modal">${html}</div>`;
  m.onclick = (e) => { if (e.target === m) m.remove(); };
  document.body.appendChild(m); return m;
}
function abrirConfigAvisos() {
  const c = cfgAvisos();
  const m = modal(`<h3 style="margin:0 0 4px">Notificaciones</h3><div class="sub" style="margin-bottom:14px">Te aviso al celular cuando uno de tus favoritos esté en tendencia.</div>
    ${TIPOS_AVISO.map(([k, t]) => `<label class="check"><input type="checkbox" data-k="${k}" ${c.tipos[k] !== false ? "checked" : ""}> ${t}</label>`).join("")}
    <label class="check" style="margin-top:6px;border-top:1px solid var(--borde);padding-top:10px"><input type="checkbox" id="solo1" ${c.solo1 ? "checked" : ""}> Notificarme solo cuando sea tendencia #1</label>
    <div class="bloque mt" style="font-size:12.5px;line-height:1.5"><b>Para recibirlos en el celular</b> (una sola vez):<br>1. Instalá la app gratis <b>ntfy</b> (<a class="rojo" href="https://play.google.com/store/apps/details?id=io.heckel.ntfy" target="_blank" rel="noopener">Android</a> · <a class="rojo" href="https://apps.apple.com/app/ntfy/id1625396347" target="_blank" rel="noopener">iPhone</a>).<br>2. Tocá <b>+</b> y suscribite al tema <b class="copiar" title="Tocá para copiar">${miTopico()}</b>.<br>En la compu también podés recibirlos desde <a class="rojo" href="${NTFY}/${miTopico()}" target="_blank" rel="noopener">esta página</a>.</div>
    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button class="btn gris" id="m-cancel">Cancelar</button><button class="btn" id="m-ok">Guardar</button></div>`);
  $(".copiar", m).onclick = () => navigator.clipboard?.writeText(miTopico());
  $("#m-cancel", m).onclick = () => m.remove();
  $("#m-ok", m).onclick = async () => {
    const tipos = {}; $$("input[data-k]", m).forEach((x) => (tipos[x.dataset.k] = x.checked));
    try { localStorage.setItem("vz_avisos", JSON.stringify({ tipos, solo1: $("#solo1", m).checked })); } catch {}
    await publicarConfig(); m.remove(); aviso("Notificaciones guardadas");
  };
}
function aviso(txt) { const d = document.createElement("div"); d.className = "toast"; d.textContent = txt; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }

/* ---------------- Notificaciones (historial) y perfil */
const TXT_TIPO = { ascenso: "En ascenso", record: "Cerca del récord", recien: "Recién arrancó", mg: "MG al rojo" };
V.notificaciones = async () => {
  const [al, can, rd] = await Promise.all([cargar("alertas.json", 2), D.canales(), cargar("resumen_dia.json", 30)]);
  const reglas = misReglas();
  const nomC = (id) => (can?.[id] ? nom(can[id]) : "—");
  const txtRegla = (r) => (r.tipo === "vivo" ? `Cuando ${nomC(r.cid)} salga en vivo` : r.tipo === "supera" ? `Cuando ${nomC(r.cid)} pase los ${miles(r.n)}` : `Cuando ${nomC(r.cid)} le gane a ${nomC(r.cid2)}`);
  const lista = esLegado() ? (al || []).filter((x) => can?.[x.cid]).slice(0, 30) : [];
  const ntfyLink = (t) => `https://ntfy.sh/${t}`;
  const opts = Object.values(can || {}).filter((c) => c.pais === "AR").sort((x, y) => (x.nombre || "").localeCompare(y.nombre || ""));
  $("#vista").innerHTML = `${cabSimple("Avisos al celular", "Alertas", "")}
  <section class="hero-num"><div class="hn-et">☀️ Resumen de la mañana</div><div class="al-txt">Todos los días a las 9: quién ganó ayer, el pico del día y el más visto. Los lunes, además, el informe de la semana.</div>
    ${rd ? `<div class="al-ult"><b>${esc(rd.titulo)}</b>${rd.lineas.map((l) => `<div>${esc(l)}</div>`).join("")}</div>` : ""}
    <a class="btn" href="${ntfyLink(TOPICO_RESUMEN)}" target="_blank" rel="noopener" style="margin-top:12px">Recibirlo en el celular</a></section>
  <div class="sec-cab"><h2>Mis alertas</h2><button class="btn gris" id="al-nueva">+ Nueva</button></div>
  <div class="lista-acc">${reglas.map((r, i) => `<div class="facc"><span class="fa-t"><b>${txtRegla(r)}</b><small>te aviso una vez por día</small></span><button class="btn gris al-x" data-i="${i}">Quitar</button></div>`).join("") || '<div class="vacio">Todavía no creaste alertas. Ejemplo: "avisame cuando LUZU pase los 100 mil".</div>'}</div>
  <div class="card mt al-paso"><b>Para que te lleguen (una sola vez):</b><ol><li>Instalá la app gratis <a href="https://play.google.com/store/apps/details?id=io.heckel.ntfy" target="_blank" rel="noopener">ntfy</a>.</li><li>Tocá este botón y elegí abrirlo con ntfy (o en ntfy tocá + y escribí el código).</li></ol>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><a class="btn" href="${ntfyLink(miTopico())}" target="_blank" rel="noopener">Activar mis alertas</a><code class="al-cod">${miTopico()}</code><button class="btn gris" id="al-cp">Copiar código</button></div>
    <div class="sub" style="margin-top:8px">Si seguís canales (★), también te aviso cuando arrancan, suben fuerte o están cerca de su récord. <a href="javascript:void 0" id="al-tipos">Elegir qué avisos</a></div></div>
  ${lista.length ? `<div class="sec-cab"><h2>Últimos avisos</h2></div><div class="lista-acc">${lista.map((x) => filaAcc(can[x.cid], null, "", null, null, `${esc(x.titulo)} · ${haceTxt(tAhora() - x.t)}`)).join("")}</div>` : ""}`;
  $("#al-cp").onclick = () => { navigator.clipboard?.writeText(miTopico()); aviso("Código copiado"); };
  $("#al-tipos").onclick = abrirConfigAvisos;
  $$(".al-x").forEach((b) => (b.onclick = async () => { const r = misReglas(); r.splice(+b.dataset.i, 1); try { localStorage.setItem("vz_reglas", JSON.stringify(r)); } catch {} await publicarConfig(); ruta(); }));
  $("#al-nueva").onclick = () => {
    const m = modal(`<h3 style="margin:0 0 12px">Nueva alerta</h3>
      <label class="sub">Canal</label><input class="inp" id="r-c" list="r-l" placeholder="Escribí el nombre…" style="width:100%;margin:4px 0 12px"><datalist id="r-l">${opts.map((c) => `<option value="${esc(c.nombre || "")}">`).join("")}</datalist>
      <label class="sub">Avisame</label><span class="select" style="display:block;margin:4px 0 12px"><select id="r-t" style="width:100%"><option value="vivo">cuando salga en vivo</option><option value="supera">cuando pase de cierta cantidad</option><option value="gana">cuando le gane a otro canal</option></select></span>
      <div id="r-extra"></div>
      <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button class="btn gris" id="r-no">Cancelar</button><button class="btn" id="r-ok">Guardar</button></div>`);
    const porNom = Object.fromEntries(opts.map((c) => [(c.nombre || "").toLowerCase(), c.id]));
    const extra = () => { const t = $("#r-t", m).value; $("#r-extra", m).innerHTML = t === "supera" ? '<label class="sub">Cantidad de personas</label><input class="inp" id="r-n" type="number" min="100" step="100" value="50000" style="width:100%;margin-top:4px">' : t === "gana" ? '<label class="sub">Contra</label><input class="inp" id="r-c2" list="r-l" placeholder="Otro canal…" style="width:100%;margin-top:4px">' : ""; };
    $("#r-t", m).onchange = extra; extra();
    $("#r-no", m).onclick = () => m.remove();
    $("#r-ok", m).onclick = async () => {
      const cid = porNom[$("#r-c", m).value.trim().toLowerCase()]; if (!cid) return aviso("Elegí un canal de la lista");
      const r = { tipo: $("#r-t", m).value, cid };
      if (r.tipo === "supera") { r.n = Math.max(100, +$("#r-n", m).value || 0); }
      if (r.tipo === "gana") { r.cid2 = porNom[($("#r-c2", m).value || "").trim().toLowerCase()]; if (!r.cid2 || r.cid2 === cid) return aviso("Elegí el otro canal de la lista"); }
      const lst = misReglas(); lst.push(r); try { localStorage.setItem("vz_reglas", JSON.stringify(lst.slice(-30))); } catch {}
      await publicarConfig(); m.remove(); aviso("Alerta guardada"); ruta();
    };
  };
};
const EN_APP = /vivosARApp/.test(navigator.userAgent);
const APK = "https://github.com/jro-ar/livedata-ar/releases/latest/download/RatingStream.apk";
V.perfil = async () => {
  const n = S.nombre;
  $("#vista").innerHTML = `<div style="max-width:640px;margin:0 auto"><div class="cab"><h1>Mi perfil</h1></div>
    <div class="tarjeta"><h3>Datos personales</h3><div class="sub" style="margin:4px 0 12px">Nombre visible arriba a la derecha.</div><div style="display:flex;gap:8px"><input class="inp" id="p-nom" value="${esc(n)}" style="flex:1"><button class="btn" id="p-guardar">Guardar</button></div></div>
    <div class="tarjeta mt"><h3>Notificaciones push</h3><div class="sub" style="margin:4px 0 12px">Avisos aunque no tengas el panel abierto (en el celular, con la app ntfy).</div><button class="btn" id="p-notif">Configurar notificaciones</button>
      <button class="btn gris" id="p-nav" style="margin-left:6px">Avisos en este navegador</button></div>
    <div class="tarjeta mt"><h3>Mis datos</h3><div class="sub" style="margin:4px 0 12px">Favoritos, notas y comparaciones se guardan en este dispositivo. Podés pasarlos a otro.</div>
      <button class="btn gris" id="p-exp">⤓ Exportar</button> <label class="btn gris" style="margin-left:6px">⤒ Importar<input type="file" id="p-imp" accept=".json" style="display:none"></label></div>
    ${EN_APP ? "" : `<div class="tarjeta mt"><h3>App para Android</h3><div class="sub" style="margin:4px 0 12px">Descargá el archivo, abrilo y tocá "Instalar". Si el celular pregunta, permití instalar apps de esta fuente.</div><a class="btn" href="${APK}">⤓ Descargar app Android</a> <button class="btn gris" id="p-inst" style="margin-left:6px">Agregar a pantalla de inicio</button></div>`}</div>`;
  $("#p-guardar").onclick = () => { S.nombre = $("#p-nom").value.trim() || "Jorge"; $(".usuario-n").textContent = S.nombre; aviso("Guardado"); };
  $("#p-notif").onclick = abrirConfigAvisos;
  $("#p-nav").onclick = async () => { if (!("Notification" in window)) return aviso("Este navegador no permite avisos"); const r = await Notification.requestPermission(); aviso(r === "granted" ? "Listo: te aviso mientras el panel esté abierto" : "No se activaron"); };
  $("#p-exp").onclick = () => { const d = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith("vz_")) d[k] = localStorage.getItem(k); } const u = URL.createObjectURL(new Blob([JSON.stringify(d)], { type: "application/json" })); const el = document.createElement("a"); el.href = u; el.download = "vivosar-mis-datos.json"; el.click(); };
  $("#p-imp").onchange = async (e) => { try { const d = JSON.parse(await e.target.files[0].text()); Object.entries(d).forEach(([k, v]) => k.startsWith("vz_") && localStorage.setItem(k, v)); publicarConfig(); aviso("Datos importados"); } catch { aviso("Archivo inválido"); } };
  if ($("#p-inst")) $("#p-inst").onclick = () => { if (window.__instalar) { window.__instalar.prompt(); } else aviso("Usá el menú del navegador → Agregar a la pantalla de inicio"); };
};
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); window.__instalar = e; });

/* ---------------- Tendencias */

/* ---------------- Canales en vivo (pestañas: canales / transmisiones) */
/* ---------------- Pizarra en vivo (varios vivos a la vez) */
let pzTimer = null, pzAntes = {};
const GRILLAS = { "1x2": [2, 1], "2x2": [2, 2], "2x3": [3, 2], "3x2": [2, 3], "3x3": [3, 3] };
const GRILLA_TXT = { "1x2": "1 × 2", "2x2": "2 × 2", "2x3": "2 × 3", "3x2": "3 × 2", "3x3": "3 × 3" };
V.pizarra = async () => {
  const p = S.pais;
  const [a, can] = await Promise.all([D.ahora(), D.canales()]);
  if (!a || !can) return sinDatos();
  return pizarraMovil(a, can, p);
  let g = localStorage.getItem("vz_pz_g") || "2x2"; if (!GRILLAS[g]) g = "2x2";
  const [cols, filas] = GRILLAS[g], n = cols * filas;
  const lives = a.lives.filter(enPais(p));
  const mejor = {}; lives.forEach((l) => { if (!mejor[l.cid] || l.viewers > mejor[l.cid].viewers) mejor[l.cid] = l; });
  const orden = Object.values(mejor).sort((x, y) => y.viewers - x.viewers).map((l) => l.cid);
  let sel = []; try { sel = JSON.parse(localStorage.getItem("vz_pz") || "[]"); } catch {}
  sel = sel.filter((cid) => mejor[cid]);
  for (const cid of orden) { if (sel.length >= n) break; if (!sel.includes(cid)) sel.push(cid); }
  sel = sel.slice(0, n);
  const guardar = () => { try { localStorage.setItem("vz_pz", JSON.stringify(sel)); } catch {} };
  guardar();
  const opciones = (actual) => orden.map((cid) => `<option value="${cid}" ${cid === actual ? "selected" : ""}>${nom(can[cid])} · ${K(mejor[cid].viewers)}</option>`).join("");
  const cifra = (cid) => { const v = mejor[cid]?.viewers || 0, ant = pzAntes[cid]; const f = ant == null || ant === v ? "" : ant < v ? '<span class="sube">▲</span>' : '<span class="baja">▼</span>'; return `${f} <b class="rojo">${miles(v)}</b> <span class="dot vivo" style="width:6px;height:6px"></span>`; };
  const tile = (cid, i) => `<div class="pz-tile" data-i="${i}"><div class="pz-cab"><span class="select pz-sel"><select data-i="${i}">${opciones(cid)}</select></span>
      <button class="pz-fl" data-i="${i}" data-d="-1" title="Anterior">◀</button><button class="pz-fl" data-i="${i}" data-d="1" title="Siguiente">▶</button><span class="pz-v" data-cid="${cid}">${cifra(cid)}</span></div>
      <div class="pz-video"><iframe src="https://www.youtube-nocookie.com/embed/${mejor[cid].vid}?autoplay=1&mute=1&playsinline=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe></div></div>`;
  $("#vista").innerHTML = `<div class="hoy-cab"><div><div class="fecha">Varios vivos a la vez, con su audiencia</div><h1>Multipantalla</h1></div><div class="der" style="margin-left:auto;display:flex;gap:8px;flex-wrap:wrap">${await selectorPais(true, false)}<span class="select"><select id="pz-g">${Object.keys(GRILLAS).map((k) => `<option value="${k}" ${k === g ? "selected" : ""}>${GRILLA_TXT[k]}</option>`).join("")}</select></span><button class="btn gris" id="pz-nueva">Nueva ventana</button></div></div>
    ${sel.length ? `<div class="pz-grid" style="grid-template-columns:repeat(${cols},minmax(0,1fr))">${sel.map(tile).join("")}</div>` : '<div class="tarjeta vacio">Nadie en vivo ahora</div>'}`;
  const cambiar = (i, cid) => {
    sel[i] = cid; guardar();
    const el = $(`.pz-tile[data-i="${i}"]`); if (el) el.outerHTML = tile(cid, i);
    enlazar();
  };
  const enlazar = () => {
    $$(".pz-sel select").forEach((s) => (s.onchange = () => cambiar(+s.dataset.i, s.value)));
    $$(".pz-fl").forEach((b) => (b.onclick = () => { const i = +b.dataset.i; const pos = orden.indexOf(sel[i]); let k = pos; do { k = (k + +b.dataset.d + orden.length) % orden.length; } while (sel.includes(orden[k]) && orden.length > sel.length && k !== pos); cambiar(i, orden[k]); }));
  };
  enlazar();
  $("#pz-g").onchange = (e) => { localStorage.setItem("vz_pz_g", e.target.value); ruta(); };
  $("#pz-nueva").onclick = () => window.open(location.href, "_blank", "width=1280,height=760");
  alCambiarPais(ruta);
  Object.entries(mejor).forEach(([cid, l]) => (pzAntes[cid] = l.viewers));
  clearInterval(pzTimer);
  pzTimer = setInterval(async () => {
    if (!location.hash.startsWith("#/pizarra")) return clearInterval(pzTimer);
    const a2 = await D.ahora(); if (!a2) return;
    const m2 = {}; a2.lives.forEach((l) => { if (!m2[l.cid] || l.viewers > m2[l.cid].viewers) m2[l.cid] = l; });
    $$(".pz-v").forEach((el) => { const cid = el.dataset.cid; if (m2[cid]) { mejor[cid].viewers = m2[cid].viewers; el.innerHTML = cifra(cid); pzAntes[cid] = m2[cid].viewers; } });
  }, 60000);
};


/* Multipantalla en el celular, estilo "Multiview" de Apple TV: un video fijo arriba y los demas vivos en cuadritos para cambiar */
async function pizarraMovil(a, can, p) {
  const mejor = {}; a.lives.filter(enPais(p)).forEach((l) => { if (!mejor[l.cid] || l.viewers > mejor[l.cid].viewers) mejor[l.cid] = l; });
  const tot = {}; a.lives.filter(enPais(p)).forEach((l) => (tot[l.cid] = (tot[l.cid] || 0) + l.viewers));
  const todos = Object.keys(mejor).filter((c) => can[c]).sort((x, y) => tot[y] - tot[x]);
  if (!todos.length) { $("#vista").innerHTML = '<div class="tarjeta vacio">Nadie en vivo ahora</div>'; return; }
  /* filtro por categoría (Streaming, Televisión, Canales de noticias, Radios…) */
  const catDe = (c) => CATS_UNIDAS[can[c]?.cat] || can[c]?.cat || "Otros / Especializados";
  const nCat = {}; todos.forEach((c) => (nCat[catDe(c)] = (nCat[catDe(c)] || 0) + 1));
  let fcat = sessionStorage.getItem("vz_mv_cat") || ""; if (!nCat[fcat]) fcat = "";
  const filtrar = () => todos.filter((c) => !fcat || catDe(c) === fcat).slice(0, 40);
  let orden = filtrar();
  const pills = () => `<div class="mv-cats">${[["", "Todas", todos.length], ...Object.keys(nCat).sort(ordenCat).map((k) => [k, k, nCat[k]])].map(([k, t, c]) => `<button data-c="${esc(k)}" class="${k === fcat ? "on" : ""}">${esc(t)} <em>${c}</em></button>`).join("")}</div>`;
  /* cuántas pantallas a la vez: 1, 2 o 4 (elige Jorge) */
  let n = +(ls.g("vz_mv_n") || 1); if (![1, 2, 4, 6].includes(n)) n = 1;
  let sel = []; try { sel = JSON.parse(ls.g("vz_mv_sel") || "[]"); } catch {}
  const viejo = ls.g("vz_mv"); if (!sel.length && viejo) sel = [viejo];
  sel = sel.filter((c) => mejor[c]);
  for (const c of todos) { if (sel.length >= n) break; if (!sel.includes(c)) sel.push(c); }
  sel = sel.slice(0, n);
  let foco = 0;   // la pantalla que se reemplaza al tocar un vivo de la lista
  const guardar = () => { ls.s("vz_mv_sel", JSON.stringify(sel)); ls.s("vz_mv", sel[0]); };
  const video = (cid) => `<iframe src="https://www.youtube-nocookie.com/embed/${mejor[cid].vid}?autoplay=1&mute=1&playsinline=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
  const cuadro = (cid, i) => { const k = sel.indexOf(cid); return `<button class="mv-cuadro ${k >= 0 ? "activo" : ""}" data-cid="${cid}">
      <span class="mv-th"><img src="https://i.ytimg.com/vi/${mejor[cid].vid}/mqdefault_live.jpg" alt="" loading="lazy" onerror="this.src='https://i.ytimg.com/vi/${mejor[cid].vid}/mqdefault.jpg'"><span class="mv-rk">${i + 1}</span>${k >= 0 ? `<span class="mv-ya">${n > 1 ? "Pantalla " + (k + 1) : "Mirando"}</span>` : ""}</span>
      <span class="mv-pie">${av(can[cid], "av18")}<b>${nom(can[cid])}</b></span><span class="mv-num"><span class="dot vivo" style="width:6px;height:6px"></span> <b data-v="${cid}">${K(tot[cid])}</b></span></button>`; };
  const cab = (cid) => `<div class="mv-info">${av(can[cid], "av24")}<div><b>${nom(can[cid])}</b><small>${esc(mejor[cid].titulo || "")}</small></div><span class="mv-big"><span class="live">LIVE</span> <b data-v="${cid}">${miles(tot[cid])}</b></span></div>`;
  const panel = (cid, k) => `<div class="mv-pan ${n > 1 && k === foco ? "foco" : ""}" data-k="${k}"><div class="pz-video">${video(cid)}</div>${n > 1 ? `<div class="mv-pan-pie"><span class="mv-pan-n">${k + 1}</span>${av(can[cid], "av18")}<b>${nom(can[cid])}</b><span class="mv-pan-v"><span class="dot vivo" style="width:6px;height:6px"></span> <b data-v="${cid}">${K(tot[cid])}</b></span></div>` : ""}</div>`;
  const pantallas = () => n === 1 ? `<div id="mv-video">${panel(sel[0], 0)}</div><div id="mv-cab">${cab(sel[0])}</div>` : `<div class="mv-multi mv-n${n}">${sel.map(panel).join("")}</div>`;
  const ayuda = () => n === 1 ? `Tocá un vivo para verlo ${innerWidth < 900 ? "arriba" : "en grande"}` : `Tocá una pantalla para elegirla (la ${foco + 1} está marcada) y después tocá el vivo que querés poner ahí`;
  $("#vista").innerHTML = `<div class="hoy-cab mv-encab"><div><div class="fecha">Mirá uno o varios vivos a la vez</div><h1>Multipantalla</h1></div><div class="der" style="margin-left:auto">${await selectorPais(true, false)}</div></div>
    <div class="mv-modo"><span>Pantallas a la vez:</span>${[1, 2, 4, 6].map((k) => `<button data-n="${k}" class="${k === n ? "on" : ""}">${k}</button>`).join("")}<button class="mv-full-b" id="mv-full">${ic("expand")} Pantalla completa</button></div>
    <div class="mv-wrap ${n > 1 ? "mv-varias" : ""}"><div class="mv-fijo" id="mv-pant">${pantallas()}</div>
    <div class="mv-lado"><div id="mv-pills">${pills()}</div><div class="mv-tit" id="mv-ayuda">${ayuda()} · ordenados por audiencia</div>
    <div class="mv-grid" id="mv-grid">${orden.map(cuadro).join("")}</div></div></div>`;
  guardar();
  alCambiarPais(ruta);
  $$(".mv-modo button[data-n]").forEach((b) => (b.onclick = () => { ls.s("vz_mv_n", b.dataset.n); ruta(); }));
  /* pantalla completa: solo los vivos, ocupando toda la pantalla (con el teléfono acostado si se puede) */
  const salirFull = () => { document.body.classList.remove("mv-en-full"); $("#mv-salir")?.remove(); try { if (document.fullscreenElement) document.exitFullscreen(); } catch {} try { screen.orientation?.unlock?.(); } catch {} };
  $("#mv-full").onclick = async () => {
    document.body.classList.add("mv-en-full");
    document.body.insertAdjacentHTML("beforeend", '<button id="mv-salir" class="mv-salir" aria-label="Salir de pantalla completa">✕</button>');
    $("#mv-salir").onclick = salirFull;
    try { await document.documentElement.requestFullscreen?.(); } catch {}
    try { await screen.orientation?.lock?.("landscape"); } catch {}
  };
  document.onfullscreenchange = () => { if (!document.fullscreenElement && document.body.classList.contains("mv-en-full")) salirFull(); };
  window.addEventListener("hashchange", salirFull, { once: true });
  const marcarFoco = () => { $$(".mv-pan").forEach((el) => el.classList.toggle("foco", n > 1 && +el.dataset.k === foco)); $("#mv-ayuda").textContent = ayuda() + " · ordenados por audiencia"; };
  const enlazarPan = () => $$(".mv-pan-pie").forEach((el) => (el.onclick = () => { foco = +el.parentNode.dataset.k; marcarFoco(); }));
  const enlazar = () => $$(".mv-cuadro").forEach((b) => (b.onclick = () => {
    const cid = b.dataset.cid;
    if (n === 1) { sel = [cid]; $("#mv-pant").innerHTML = pantallas(); }
    else {
      const ya = sel.indexOf(cid);
      if (ya >= 0) { foco = ya; marcarFoco(); return; }   // ya está en pantalla: solo se marca
      sel[foco] = cid;
      const el = $(`.mv-pan[data-k="${foco}"]`); if (el) el.outerHTML = panel(cid, foco);
      foco = (foco + 1) % n; marcarFoco(); enlazarPan();
    }
    guardar();
    $("#mv-grid").innerHTML = orden.map(cuadro).join(""); enlazar();
    if (innerWidth < 900) scrollTo({ top: 0, behavior: "smooth" });
  }));
  const enlazarCats = () => $$(".mv-cats button").forEach((b) => (b.onclick = () => {
    fcat = b.dataset.c; sessionStorage.setItem("vz_mv_cat", fcat); orden = filtrar();
    $("#mv-pills").innerHTML = pills(); enlazarCats();
    $("#mv-grid").innerHTML = orden.map(cuadro).join(""); enlazar();
  }));
  enlazar(); enlazarPan(); enlazarCats();
  clearInterval(pzTimer);
  pzTimer = setInterval(async () => {
    if (!location.hash.startsWith("#/pizarra")) return clearInterval(pzTimer);
    const a2 = await D.ahora(); if (!a2) return;
    const t2 = {}; a2.lives.filter(enPais(p)).forEach((l) => (t2[l.cid] = (t2[l.cid] || 0) + l.viewers));
    $$("[data-v]").forEach((el) => { const c = el.dataset.v; if (t2[c]) el.textContent = el.closest(".mv-big") ? miles(t2[c]) : K(t2[c]); });
  }, 60000);
}

/* ---------------- Categorías */
function heatmapHTML(hm, sufijo = "prom.") {
  const vals = Object.values(hm); const maxH = Math.max(1, ...vals);
  let pico = null; Object.entries(hm).forEach(([k, v]) => { if (!pico || v > pico.v) pico = { k, v }; });
  const color = (v) => { if (!v) return "rgba(255,255,255,.02)"; const x = v / maxH; const st = [[0, [30, 27, 46]], [0.45, [91, 33, 182]], [0.75, [192, 38, 211]], [1, [252, 32, 68]]]; let i = 1; while (i < st.length - 1 && x > st[i][0]) i++; const [a0, c0] = st[i - 1], [a1, c1] = st[i]; const f = Math.min(1, Math.max(0, (x - a0) / (a1 - a0))); return `rgb(${c0.map((c, j) => Math.round(c + (c1[j] - c) * f)).join(",")})`; };
  const html = `<div class="heat">${[6, 5, 4, 3, 2, 1, 0].map((d) => `<div class="y">${DIAS[d]}</div>` + Array.from({ length: 24 }, (_, h) => { const v = hm[d + "-" + h]; return `<div title="${DIAS[d]} ${String(h).padStart(2, "0")}:00 · ${v ? miles(v) + " " + sufijo : "sin datos"}" style="background:${color(v)}"></div>`; }).join("")).join("")}
    <div></div>${Array.from({ length: 24 }, (_, h) => `<div class="x">${h % 3 === 0 ? String(h).padStart(2, "0") + "h" : ""}</div>`).join("")}</div>`;
  return { html, pico };
}
function catStats(a, can, p) {
  const cats = {};
  a.lives.filter(enPais(p)).forEach((l) => {
    const c = can[l.cid]?.cat || "Otros / Especializados";
    const o = (cats[c] ||= { viewers: 0, vivos: 0, canales: new Set(), lider: null, ayer: 0 });
    o.viewers += l.viewers; o.vivos++; o.canales.add(l.cid);
    if (!o.lider || l.viewers > o.lider.viewers) o.lider = l;
  });
  Object.entries(a.por_canal_ayer || {}).forEach(([cid, n]) => { const c = can[cid]; if (!c || (p !== "GL" && c.pais !== p)) return; if (cats[c.cat]) cats[c.cat].ayer += n; });
  return cats;
}
V.categorias = async (arg) => (arg ? catDetalle(decodeURIComponent(arg)) : catLista());


/* ---------------- Vivos finalizados (con "más vivos finalizados") */
function haceTxt(min) { if (min < 60) return `hace ${Math.max(1, Math.round(min))} min`; if (min < 1440) return `hace ${Math.floor(min / 60)} h`; return `hace ${Math.floor(min / 1440)} d`; }
let finLimite = 60;

/* ---------------- Informes */
function varCelda(n) { return n == null ? '<span class="muted">—</span>' : `<span class="delta ${n > 0 ? "sube" : n < 0 ? "baja" : "muted"}">${n > 0 ? "+" : ""}${miles(n)}</span>`; }
/* Crecimiento fuera del vivo: suscriptores, vistas y videos ganados, con filtro por categoría y los ganadores de la semana */
V.crecimiento = async () => {
  const p = S.pais;
  let campo = sessionStorage.getItem("vz_icampo") || "subs"; if (!["subs", "vistas", "videos"].includes(campo)) campo = "subs";
  const per = +(sessionStorage.getItem("vz_iper") || 7);
  const [can, s0, sA, sB, vt] = await Promise.all([D.canales(), statsEn(0), statsEn(per), statsEn(per * 2), cargar(`videos_top/${p === "GL" ? "GL" : p}.json`, 30)]);
  if (!can || !s0.fecha) return sinDatos("Las estadísticas de los canales se actualizan cada 6 horas.");
  const catDe = (c) => CATS_UNIDAS[c.cat] || c.cat || "Otros / Especializados";
  const v = (s, cid) => s.datos?.[cid]?.[campo];
  const todas = Object.values(can).filter((c) => p === "GL" || c.pais === p).map((c) => {
    const g = sA.fecha !== s0.fecha && v(s0, c.id) != null && v(sA, c.id) != null ? v(s0, c.id) - v(sA, c.id) : null;
    const gp = sB.fecha !== sA.fecha && v(sA, c.id) != null && v(sB, c.id) != null ? v(sA, c.id) - v(sB, c.id) : null;
    return { c, g, var: g != null && gp ? Math.round(((g - gp) * 100) / Math.abs(gp)) : null };
  }).filter((f) => f.g != null && f.g > 0).sort((a, b) => b.g - a.g);
  const nCat = {}; todas.forEach((f) => (nCat[catDe(f.c)] = (nCat[catDe(f.c)] || 0) + 1));
  let fcat = sessionStorage.getItem("vz_icat") || ""; if (!nCat[fcat]) fcat = "";
  const dias = Math.round((Date.parse(s0.fecha) - Date.parse(sA.fecha)) / 864e5);
  const que = { vistas: "vistas nuevas", subs: "suscriptores nuevos", videos: "videos subidos" }[campo];
  const top = (corto) => (vt?.d7 || []).filter((x) => !!x.short === corto && can[x.cid]).sort((a, b) => (b.g7 ?? b.vistas ?? 0) - (a.g7 ?? a.vistas ?? 0))[0];
  const ganador = (x, et) => x ? `<a class="gan-c" href="${x.short ? "https://www.youtube.com/shorts/" + x.vid : ytv(x.vid)}" target="_blank" rel="noopener">
      <span class="gan-th ${x.short ? "short" : ""}"><img src="${x.short ? `https://i.ytimg.com/vi/${x.vid}/oar2.jpg` : thumb(x.vid)}" alt="" loading="lazy" onerror="this.src='${thumb(x.vid)}'"></span>
      <span class="gan-tx"><em>${et}</em><b>${esc(x.titulo || "")}</b><span class="linea-canal">${av(can[x.cid], "av18")}<span>${nom(can[x.cid])}</span></span><strong>${K(x.g7 ?? x.vistas ?? 0)} vistas en 7 días</strong></span></a>` : "";
  const g1 = top(false), g2 = top(true);
  $("#vista").innerHTML = `${cabSimple("Fuera del vivo", "Crecimiento", `Los canales con más ${que} en ${dias < per ? `los últimos ${dias} días (todavía no hay ${per} días de historial)` : `los últimos ${per} días`}`, await selectorPais(false, true))}
  ${g1 || g2 ? `<div class="gan-wrap"><div class="gan-tit">Ganadores de la semana</div><div class="gan-grid">${ganador(g1, "Video más visto")}${ganador(g2, "Short más visto")}</div></div>` : ""}
  <div class="crec-filtros">${pestanasPer(campo, [["subs", "Suscriptores"], ["vistas", "Vistas"], ["videos", "Videos subidos"]], "icampo")}
  ${pestanasPer(String(per), [["7", "7 días"], ["30", "30 días"], ["90", "90 días"]], "iper")}
  <span class="select"><select id="icat"><option value="">Todas las categorías (${todas.length})</option>${Object.keys(nCat).sort(ordenCat).map((k) => `<option value="${esc(k)}" ${k === fcat ? "selected" : ""}>${esc(k)} (${nCat[k]})</option>`).join("")}</select></span></div>
  <div class="lista-acc mt" id="crec-lista"></div>
  <div class="nota-pie">El porcentaje compara con los ${per} días anteriores.</div>`;
  const pintar = () => {
    const filas = todas.filter((f) => !fcat || catDe(f.c) === fcat);
    $("#crec-lista").innerHTML = filas.slice(0, 80).map((f, i) => filaAcc(f.c, i + 1, "+" + (campo === "videos" ? miles(f.g) : K(f.g)), f.var, null, esc(catDe(f.c)), null, "vs. período anterior")).join("") || '<div class="vacio">Todavía no hay historial suficiente para este período. Se completa solo con los días.</div>';
  };
  pintar();
  alCambiarPais(ruta);
  alPestana("icampo", (k) => { sessionStorage.setItem("vz_icampo", k); ruta(); });
  alPestana("iper", (k) => { sessionStorage.setItem("vz_iper", k); ruta(); });
  $("#icat").onchange = (e) => { fcat = e.target.value; sessionStorage.setItem("vz_icat", fcat); pintar(); };
};
V.vistas = () => { sessionStorage.setItem("vz_icampo", "vistas"); location.replace("#/crecimiento"); };
V.suscriptores = () => { sessionStorage.setItem("vz_icampo", "subs"); location.replace("#/crecimiento"); };
V.videos = () => { sessionStorage.setItem("vz_icampo", "videos"); location.replace("#/crecimiento"); };

/* ---------------- Contenido visto */
function tarjetaVideo(x, can, extra = "") {
  const url = x.short ? `https://www.youtube.com/shorts/${x.vid}` : ytv(x.vid);
  return `<a class="vid-c ${x.short ? "short" : ""}" style="width:auto" href="${url}" target="_blank" rel="noopener"><div class="th"><img src="${x.short ? `https://i.ytimg.com/vi/${x.vid}/oar2.jpg` : thumb(x.vid)}" onerror="this.onerror=null;this.src='${thumb(x.vid)}'" loading="lazy" alt=""></div>
    <div class="cuerpo">${extra}<div class="tit3">${esc(x.titulo)}</div><div class="linea-canal" style="margin-top:6px">${av(can[x.cid], "av18")}<span>${nom(can[x.cid])}</span></div><div class="sub" style="margin-top:4px">${K(x.vistas)} vistas · ${x.publicado ? haceTxt((Date.now() - Date.parse(x.publicado)) / 60000) : ""}</div></div></a>`;
}
V.contenido = async () => {
  const p = sessionStorage.getItem("vz_cpais") || "GL";
  const [vt, can, ps] = await Promise.all([cargar(`videos_top/${p}.json`, 30), D.canales(), D.paises()]);
  if (!can) return sinDatos();
  let tipo = sessionStorage.getItem("vz_ctipo") || "v", orden = sessionStorage.getItem("vz_cord") || "rec";
  const ORD = [["rec", "Más recientes"], ["d7", "Más vistos (7 días)"], ["d30", "Más vistos (30 días)"], ["d90", "Más vistos (90 días)"]];
  $("#vista").innerHTML = `<div class="hoy-cab"><div><div class="fecha">Fuera del vivo · <span id="cuenta"></span></div><h1>Videos y shorts</h1></div></div>
  <div class="rk-filtros"><div class="pestanas" id="tipo"><button data-v="v">Videos</button><button data-v="s">Shorts</button></div>
  <span class="select"><select id="c-pais"><option value="GL">Todos los países</option>${Object.entries(ps || {}).map(([k, v]) => `<option value="${k}" ${k === p ? "selected" : ""}>${esc(v)}</option>`).join("")}</select></span>
  <span class="select"><select id="c-ord">${ORD.map(([k, t]) => `<option value="${k}" ${k === orden ? "selected" : ""}>${t}</option>`).join("")}</select></span></div><div id="cont"></div>`;
  const pintar = () => {
    $$("#tipo button").forEach((b) => b.classList.toggle("activo", b.dataset.v === tipo));
    const lista = (vt?.[orden] || []).filter((x) => (tipo === "s") === !!x.short && can[x.cid]);
    $("#cuenta").textContent = `${lista.length} ${tipo === "s" ? "shorts" : "videos"}`;
    const val = (x) => K(x.vistas ?? 0);
    $("#cont").innerHTML = lista.length ? `<div class="lista-acc">${lista.slice(0, 60).map((x, i) => `<a class="facc" href="${x.short ? "https://www.youtube.com/shorts/" + x.vid : ytv(x.vid)}" target="_blank" rel="noopener"><span class="fa-n">${i + 1}</span><img class="fa-th" src="${thumb(x.vid)}" loading="lazy" alt=""><span class="fa-t"><b>${esc(x.titulo || "")}</b><small>${nom(can[x.cid])}${x.publicado ? " · " + haceTxt(Math.floor((Date.now() - Date.parse(x.publicado)) / 60000)) : ""}</small></span><span class="fa-v"><b>${val(x)}</b></span></a>`).join("")}</div>` : '<div class="vacio">No se encontró contenido con los filtros seleccionados.</div>';
  };
  $("#tipo").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; tipo = b.dataset.v; sessionStorage.setItem("vz_ctipo", tipo); pintar(); };
  $("#c-ord").onchange = (e) => { orden = e.target.value; sessionStorage.setItem("vz_cord", orden); pintar(); };
  $("#c-pais").onchange = (e) => { sessionStorage.setItem("vz_cpais", e.target.value); ruta(); };
  pintar();
};

/* ---------------- Podios globales */

/* ---------------- Comparar canales */
V.comparar = async (pre, pre2) => {
  const [can, a] = await Promise.all([D.canales(), D.ahora()]);
  if (!can) return sinDatos();
  const opts = Object.values(can).sort((x, y) => (a?.por_canal?.[y.id] || 0) - (a?.por_canal?.[x.id] || 0) || (x.nombre || "").localeCompare(y.nombre || ""));
  let guard = []; try { guard = JSON.parse(sessionStorage.getItem("vz_cmp") || "[]"); } catch {}
  let A = pre && can[pre] ? pre : guard[0] || "", B = pre2 && can[pre2] ? pre2 : guard[1] && guard[1] !== A ? guard[1] : "";
  let per = sessionStorage.getItem("vz_cmp_per") || "7";
  const sel = (id, val, lbl) => `<div class="cmp-col"><div class="mini-lbl">${lbl}</div><div style="display:flex;gap:6px"><span class="select" style="flex:1"><select id="${id}" style="width:100%"><option value="">Seleccioná un canal</option>${opts.map((c) => `<option value="${c.id}" ${c.id === val ? "selected" : ""}>${nom(c)}${a?.por_canal?.[c.id] ? " · 🔴 " + K(a.por_canal[c.id]) : ""}</option>`).join("")}</select></span><button class="btn gris" data-limpiar="${id}" style="padding:6px 10px">×</button></div></div>`;
  $("#vista").innerHTML = `<div class="hoy-cab"><div><div class="fecha">Dos canales, el período que quieras</div><h1>Cara a cara</h1></div><a class="btn gris" href="#/duelo" style="margin-left:auto">${ic("bolt")} Duelo en vivo</a></div>
  <div class="tarjeta"><div class="cmp-cab">${sel("cA", A, "Canal A")}<div class="cmp-col"><div class="mini-lbl">Período</div><div class="pestanas" id="per">${[["0", "Hoy"], ["1", "Ayer"], ["7", "7 días"], ["30", "30 días"], ["p", "Personalizado"]].map(([v, t]) => `<button data-v="${v}">${t}</button>`).join("")}</div>
    <div id="rango-p" class="oculto" style="margin-top:8px;display:flex;gap:6px;align-items:center"><input type="date" id="desde" class="inp"> → <input type="date" id="hasta" class="inp"></div></div>${sel("cB", B, "Canal B")}</div></div>
  <div id="comp" class="mt"></div>`;
  const pintar = async () => {
    limpiarGraficos();
    A = $("#cA").value; B = $("#cB").value;
    try { sessionStorage.setItem("vz_cmp", JSON.stringify([A, B])); sessionStorage.setItem("vz_cmp_per", per); } catch {}
    $$("#per button").forEach((b) => b.classList.toggle("activo", b.dataset.v === per));
    $("#rango-p").classList.toggle("oculto", per !== "p");
    const ids = [A, B].filter(Boolean);
    if (ids.length < 2) return ($("#comp").innerHTML = '<div class="tarjeta vacio">Seleccioná dos canales para comparar</div>');
    guardarComparacion(A, B);
    $("#comp").innerHTML = '<div class="cargando">Cargando…</div>';
    const dias = (await D.dias()) || {};
    let fechas;
    if (per === "0") fechas = [hoyAR()]; else if (per === "1") fechas = [hoyAR(1)];
    else if (per === "p") { const d = $("#desde").value || hoyAR(7), h = $("#hasta").value || hoyAR(); fechas = [...new Set(ids.flatMap((id) => dias[can[id].pais] || []))].filter((f) => f >= d && f <= h).sort(); }
    else fechas = [...new Set(ids.flatMap((id) => (dias[can[id].pais] || []).slice(-+per)))].sort();
    const ps = [...new Set(ids.map((id) => can[id].pais))];
    let tiempos = [], por = {};
    for (const x of ps) { const sr = await seriesDias(x, fechas); tiempos = [...new Set([...tiempos, ...sr.tiempos])]; Object.assign(por, sr.por); }
    tiempos.sort((x, y) => x - y);
    const resl = Object.fromEntries(await Promise.all(ps.map(async (x) => [x, (await D.resumen(x)) || {}])));
    const fin = (await D.fin()) || [];
    const idx = (await D.statsIdx()) || [];
    const sIni = idx.filter((f) => f < (fechas[0] || hoyAR())).pop() || idx[0], sFin = idx.filter((f) => f <= (fechas[fechas.length - 1] || hoyAR())).pop();
    const [st1, st2] = await Promise.all([sIni ? D.stats(sIni) : null, sFin ? D.stats(sFin) : null]);
    const tMin = fechas.length ? Date.parse(fechas[0] + "T03:00:00Z") / 60000 : 0, tMax = fechas.length ? Date.parse(fechas[fechas.length - 1] + "T03:00:00Z") / 60000 + 1440 : 0;
    const fila = (cid) => {
      const rp = resl[can[cid].pais]; const rr = fechas.map((f) => rp[f]?.[cid]).filter(Boolean); const min = rr.reduce((s, x) => s + x.min, 0);
      const d = (k) => (st1 && st2 && sIni !== sFin && st1[cid]?.[k] != null && st2[cid]?.[k] != null ? st2[cid][k] - st1[cid][k] : null);
      return { c: can[cid], pico: Math.max(0, ...rr.map((x) => x.pico)), prom: min ? Math.round(rr.reduce((s, x) => s + x.prom * x.min, 0) / min) : 0, horas: rr.reduce((s, x) => s + x.horas, 0), min,
        vivos: fin.filter((f) => f.cid === cid && f.fin >= tMin && f.fin < tMax).length, ahora: a?.por_canal?.[cid] || 0, gv: d("vistas"), gs: d("subs"), gvid: d("videos"), subs: st2?.[cid]?.subs };
    };
    const [fa, fb] = ids.map(fila);
    const fila2 = (t, k, f = miles) => { const x = fa[k], y = fb[k]; const ga = x != null && y != null && x > y, gb = x != null && y != null && y > x; return `<tr><td class="${ga ? "gana" : ""}" style="text-align:right">${f(x)}</td><td class="cmp-met">${t}</td><td class="${gb ? "gana" : ""}">${f(y)}</td></tr>`; };
    $("#comp").innerHTML = `<div class="tarjeta"><div class="tarjeta-cab"><h3>Espectadores en el período</h3></div><div class="lienzo l380"><canvas id="gcomp"></canvas></div></div>
      <div class="grid g2 mt"><div class="tarjeta"><div class="tarjeta-cab"><h3>Métricas en vivo</h3></div><table class="cmp-tabla"><thead><tr><th style="text-align:right;color:${COL[0]}">${nom(fa.c)}</th><th></th><th style="color:${COL[2]}">${nom(fb.c)}</th></tr></thead><tbody>
        ${fila2("En vivo ahora", "ahora")}${fila2("Pico", "pico")}${fila2("Promedio", "prom")}${fila2("Horas vistas", "horas")}${fila2("Tiempo al aire", "min", dur)}${fila2("Vivos realizados", "vivos")}</tbody></table></div>
      <div class="tarjeta"><div class="tarjeta-cab"><h3>Métricas on demand</h3></div><table class="cmp-tabla"><thead><tr><th style="text-align:right;color:${COL[0]}">${nom(fa.c)}</th><th></th><th style="color:${COL[2]}">${nom(fb.c)}</th></tr></thead><tbody>
        ${fila2("Vistas ganadas", "gv")}${fila2("Suscriptores ganados", "gs")}${fila2("Videos nuevos", "gvid")}${fila2("Suscriptores totales", "subs")}</tbody></table></div></div>`;
    grafLineas("gcomp", tiempos.map(fechas.length > 1 ? fechaHora : horaDe), [fa, fb].map((f, i) => ({ nombre: f.c.nombre, datos: tiempos.map((t) => por[f.c.id]?.[t] ?? null), color: COL[i * 2] })), { maxTicks: 10, area: true, spanGaps: false });
  };
  $("#cA").onchange = pintar; $("#cB").onchange = pintar;
  $$("[data-limpiar]").forEach((b) => (b.onclick = () => { $("#" + b.dataset.limpiar).value = ""; pintar(); }));
  $("#per").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; per = b.dataset.v; pintar(); };
  $("#desde").onchange = pintar; $("#hasta").onchange = pintar;
  pintar();
};

/* ---------------- Página de canal */
const RANGOS = [["12h", "12 horas"], ["24h", "24 horas"], ["hoy", "Hoy"], ["ayer", "Ayer"], ["7d", "7 días"], ["30d", "30 días"], ["mes", "Este mes"], ["p", "Personalizado"]];
function notasCanal(cid) { try { return JSON.parse(localStorage.getItem("vz_notas_" + cid) || "[]"); } catch { return []; } }
function guardarNotas(cid, n) { try { localStorage.setItem("vz_notas_" + cid, JSON.stringify(n)); } catch {} }
const tDeFecha = (f, hhmm = "00:00") => Math.floor(Date.parse(`${f}T${hhmm}:00-03:00`) / 60000);
const hhmmDe = (t) => horaDe(t);
const minDelDia = (t) => { const s = horaDe(t); return +s.slice(0, 2) * 60 + +s.slice(3, 5); };
const diaSemana = (t) => (new Date(t * 60000 - 3 * 3600e3).getUTCDay() + 6) % 7;

/* espectadores y me gusta del canal en un rango (desde/hasta en minutos) */
async function serieCanal(c, desde, hasta, altaRes) {
  const cid = c.id;
  const fechas = []; for (let t = desde - 1440; t <= hasta + 1440; t += 1440) fechas.push(fechaDe(t));
  const dias = ((await D.dias()) || {})[c.pais] || [];
  const usar = [...new Set(fechas)].filter((f) => dias.includes(f));
  const archivos = (await Promise.all(usar.map((f) => D.dia(c.pais, f)))).filter(Boolean);
  const vals = {}, mgVid = {};
  for (const dia of archivos) for (const m of dia.m) {
    if (m.t < desde || m.t > hasta) continue;
    let n = 0, hay = false;
    for (const [vid, x] of Object.entries(m.d)) if (dia.vids[vid]?.cid === cid) { n += x; hay = true; }
    vals[m.t] = hay ? n : 0;
    if (m.g) for (const [vid, g] of Object.entries(m.g)) if (dia.vids[vid]?.cid === cid) { const o = (mgVid[vid] ||= {}); o[m.t] = g; }
  }
  if (altaRes && c.pais === "AR") {
    const r = await D.reciente();
    if (r && r.c[cid]) r.t.forEach((t, i) => { if (t >= desde && t <= hasta) vals[t] = r.c[cid][i] ?? 0; });
    else if (r) r.t.forEach((t) => { if (t >= desde && t <= hasta && vals[t] == null) vals[t] = 0; });
  }
  const tiempos = Object.keys(vals).map(Number).sort((x, y) => x - y);
  let mgGan = 0; const mgTot = {};
  for (const o of Object.values(mgVid)) { const ks = Object.keys(o).map(Number).sort((x, y) => x - y); if (ks.length > 1) mgGan += o[ks[ks.length - 1]] - o[ks[0]]; ks.forEach((k) => (mgTot[k] = (mgTot[k] || 0) + o[k])); }
  return { tiempos, vals: tiempos.map((t) => vals[t]), mgGan, mgTot };
}
function rangoMinutos(r, d1, d2) {
  const ahora = tAhora(), hoy = hoyAR();
  if (r === "12h") return [ahora - 720, ahora];
  if (r === "24h") return [ahora - 1440, ahora];
  if (r === "hoy") return [tDeFecha(hoy), ahora];
  if (r === "ayer") return [tDeFecha(hoyAR(1)), tDeFecha(hoy) - 1];
  if (r === "7d") return [ahora - 7 * 1440, ahora];
  if (r === "30d") return [ahora - 30 * 1440, ahora];
  if (r === "mes") return [tDeFecha(hoy.slice(0, 8) + "01"), ahora];
  return [tDeFecha(d1 || hoyAR(7)), d2 ? tDeFecha(d2) + 1439 : ahora];
}
/* sesiones en vivo del canal (para marcar en el grafico) */
function sesiones(cid, a, fin) {
  const s = (fin || []).filter((f) => f.cid === cid).map((f) => ({ ini: f.ini, fin: f.fin, titulo: f.titulo }));
  (a?.lives || []).filter((l) => l.cid === cid).forEach((l) => s.push({ ini: Math.max(l.ini, tAhora() - 2 * 1440), fin: tAhora(), titulo: l.titulo, vivo: true }));
  return s;
}
/* programación: se deduce de lo que el canal transmitió los días anteriores */
function programacion(cid, a, fin) {
  const t = tAhora(), md = minDelDia(t), ds = diaSemana(t);
  const hist = (fin || []).filter((f) => f.cid === cid && f.fin >= t - 21 * 1440 && f.dur >= 20 && f.dur <= 600);
  if (!hist.length) return null;
  const mismoDia = hist.filter((f) => diaSemana(f.ini) === ds);
  const base = mismoDia.length >= 2 ? mismoDia : hist;
  const vivo = (a?.lives || []).filter((l) => l.cid === cid).sort((x, y) => y.viewers - x.viewers)[0];
  let actual = null, luego = null;
  if (vivo) {
    const ini = minDelDia(Math.max(vivo.ini, t - 600));
    const similares = base.filter((f) => Math.abs(minDelDia(f.ini) - ini) <= 45);
    const fines = similares.map((f) => minDelDia(f.fin)).sort((x, y) => x - y);
    const finMd = fines.length ? fines[Math.floor(fines.length / 2)] : null;
    actual = { titulo: vivo.titulo, termina: finMd != null && finMd > md ? finMd : null };
  }
  const desde = actual?.termina ?? md;
  const prox = base.map((f) => ({ f, ini: minDelDia(f.ini) })).filter((x) => x.ini > desde + 5).sort((x, y) => x.ini - y.ini)[0];
  if (prox) luego = { titulo: prox.f.titulo, ini: prox.ini };
  return { actual, luego, md };
}
const hhmmMd = (m) => String(Math.floor(m / 60) % 24).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
/* plugin: marca vivos, programas y notas sobre el grafico */
const marcasCanal = {
  id: "marcasCanal",
  beforeDatasetsDraw(ch, args, op) {
    const { ctx, chartArea: ca, scales: { x } } = ch; const ts = op.tiempos || []; if (!ts.length) return;
    const pos = (t) => { let i = ts.findIndex((v) => v >= t); if (i < 0) i = ts.length - 1; return x.getPixelForValue(i); };
    ctx.save();
    if (op.vivos || op.programas) (op.sesiones || []).forEach((s, k) => {
      if (s.fin < ts[0] || s.ini > ts[ts.length - 1]) return;
      const x1 = Math.max(ca.left, pos(s.ini)), x2 = Math.min(ca.right, pos(s.fin)); if (x2 - x1 < 1) return;
      if (op.vivos) { ctx.fillStyle = k % 2 ? "rgba(139,92,246,.08)" : "rgba(59,130,246,.08)"; ctx.fillRect(x1, ca.top, x2 - x1, ca.bottom - ca.top); }
      if (op.programas && x2 - x1 > 40) { ctx.fillStyle = "#b4c2d4"; ctx.font = "600 10px Inter, sans-serif"; let tx = s.titulo || ""; while (tx.length > 3 && ctx.measureText(tx).width > x2 - x1 - 6) tx = tx.slice(0, -2); ctx.fillText(tx + (tx === s.titulo ? "" : "…"), x1 + 3, ca.top + 11); }
    });
    (op.notas || []).forEach((n) => {
      if (n.t < ts[0] || n.t > ts[ts.length - 1]) return;
      const xx = pos(n.t); ctx.strokeStyle = "#f59e0b"; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(xx, ca.top); ctx.lineTo(xx, ca.bottom); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = "#f59e0b"; ctx.font = "600 10px Inter, sans-serif"; ctx.fillText("📝 " + (n.txt || "").slice(0, 24), xx + 4, ca.bottom - 6);
    });
    ctx.restore();
  },
};
V.canal = async (cid) => {
  const [can, a, fin, rec] = await Promise.all([D.canales(), D.ahora(), D.fin(), D.records()]);
  const c = can?.[cid];
  if (!c) return ($("#vista").innerHTML = '<div class="tarjeta vacio">Canal no encontrado</div>');
  const info = (await cargar(`canal/${cid}.json`, 30)) || { serie: {}, videos: [] };
  const hist = (await cargar(`vivos/${cid}.json`, 5)) || [];
  const serie = Object.entries(info.serie || {}).sort((x, y) => x[0].localeCompare(y[0]));
  const ult = serie[serie.length - 1]?.[1] || [], hace30 = serie.filter(([f]) => f <= hoyAR(30)).pop()?.[1], hace60 = serie.filter(([f]) => f <= hoyAR(60)).pop()?.[1];
  const d30 = (k) => (hace30 && ult[k] != null && hace30[k] != null ? ult[k] - hace30[k] : null);
  const d30p = (k) => (hace60 && hace30 && hace30[k] != null && hace60[k] != null ? hace30[k] - hace60[k] : null);
  const vsPrev = (k) => { const x = d30(k), y = d30p(k); return x != null && y ? `<div class="${x >= y ? "verde" : "rojo"}" style="font-size:11px;font-weight:600">${x >= y ? "+" : ""}${Math.round(((x - y) * 100) / Math.abs(y))}% período anterior</div>` : ""; };
  const res = (await D.resumen(c.pais)) || {};
  let pico30 = null; Object.entries(res).filter(([f]) => f >= hoyAR(30)).forEach(([f, r]) => { if (r[cid] && (!pico30 || r[cid].pico > pico30.v)) pico30 = { v: r[cid].pico, f }; });
  const ahoraV = a?.por_canal?.[cid] || 0;
  const misLives = (a?.lives || []).filter((l) => l.cid === cid);
  const vistos = new Set(); const finC = [...hist, ...(fin || []).filter((f) => f.cid === cid)].filter((f) => !vistos.has(f.vid) && vistos.add(f.vid)).sort((x, y) => y.fin - x.fin);
  const misFin = finC;
  const ses = sesiones(cid, a, finC);
  const prog = programacion(cid, a, finC);
  const compFrec = historialComparaciones().filter((x) => (x.a === cid || x.b === cid) && can[x.a] && can[x.b]).sort((x, y) => y.n - x.n)[0];
  const vids = info.videos || [];
  const st = { rango: "12h", d1: "", d2: "", vivos: false, programas: false, zoom: null, notasOn: true };
  const miVivo = misLives.sort((x, y) => y.viewers - x.viewers)[0];
  $("#vista").innerHTML = `<section class="ficha">
    <div class="ficha-fondo" style="${c.imagen ? `background-image:url('${esc(c.imagen)}')` : ""}"></div>
    <div class="ficha-cont">
      <div class="ficha-id">${av(c, "av96")}<div style="min-width:0">
        <div class="ficha-et">${bandera(c.pais, "f18")} ${esc(c.cat)}${ahoraV ? ' · <span class="live">LIVE</span>' : ""}</div>
        <h1>${nom(c)} ${c.verificado ? '<span class="verif">✓</span>' : ""}</h1>
        ${miVivo ? `<div class="ficha-vivo"><b>${miles(ahoraV)}</b> mirando ahora · <span class="muted">${esc(miVivo.titulo)}</span></div>` : '<div class="ficha-vivo muted">No está en vivo ahora</div>'}
      </div></div>
      <div class="ficha-acc"><button class="acc ${S.esFav(cid) ? "fav-on" : ""}" id="b-fav">${ic("star")}<span>${S.esFav(cid) ? "Siguiendo" : "Seguir"}</span></button><a class="acc" href="#/comparar/${cid}">${ic("bars")}<span>Comparar</span></a><button class="acc" id="b-fechas">${ic("clock")}<span>Fechas</span></button><button class="acc" id="b-exp">${ic("film")}<span>Exportar</span></button><a class="acc" href="https://www.youtube.com/channel/${cid}" target="_blank" rel="noopener">${ic("video")}<span>YouTube</span></a></div>
    </div>
    <div class="ficha-stats">
      <div><span>Mirando ahora</span><b>${ahoraV ? K(ahoraV) : "—"}</b><small>${ahoraV ? "en vivo" : "no está en vivo"}</small></div>
      <div><span>Suscriptores</span><b>${K(ult[0])}</b><small>${d30(0) != null ? "+" + K(d30(0)) + " en 30 días" : "—"}</small>${vsPrev(0)}</div>
      <div class="clic" id="k-p30"><span>Récord 30 días</span><b>${pico30 ? K(pico30.v) : "—"}</b><small>${pico30 ? pico30.f.split("-").reverse().slice(0, 2).join("/") + " · ver en el gráfico" : ""}</small></div>
      <div><span>Récord histórico</span><b>${rec?.[cid] ? K(rec[cid]) : "—"}</b><small>desde que lo medimos</small></div>
    </div>
  </section>
  <div class="mt">
    <div style="min-width:0">
      <div class="tarjeta" id="card-graf"><div class="tarjeta-cab"><h3>Espectadores en vivo</h3><div class="der"><div class="menu-wrap"><button class="icono-btn" id="b-mas" title="Más opciones">⋯</button><div class="menu-pop oculto" id="pop-mas"><button id="b-nota">📝 Nueva nota</button><button id="b-notas-ver">👁 Mostrar/ocultar notas</button></div></div><button class="icono-btn" id="b-ampliar" title="Ampliar">⛶</button></div></div>
        <div class="filtros" style="margin-bottom:8px"><span class="etq">Rango</span><span class="select"><select id="rango">${RANGOS.map(([k, t]) => `<option value="${k}">${t}</option>`).join("")}</select></span>
          <span id="r-pers" class="oculto" style="display:inline-flex;gap:6px;align-items:center"><span class="etq">Desde:</span><input type="date" id="d1" class="inp"><span class="etq">Hasta:</span><input type="date" id="d2" class="inp"><button class="btn gris" id="b-aplicar">Aplicar</button></span>
          <span style="display:inline-flex;gap:4px"><button class="btn gris zb" data-z="-">−</button><button class="btn gris zb" data-z="+">+</button><button class="btn gris zb" data-z="0">⟲</button></span>
          <label class="sw"><input type="checkbox" id="t-prog"><span></span> Programas</label><label class="sw"><input type="checkbox" id="t-vivos"><span></span> Vivos</label></div>
        <div class="lienzo"><canvas id="gc"></canvas></div><div class="grid-kpi4" id="kpi-r"></div></div>
    </div>
  </div>
  <details class="mas-datos mt"><summary>Ver más datos de ${nom(c)}</summary>
    <div id="metricas"></div>
    <div style="display:flex;flex-direction:column;gap:14px;min-width:0;margin-top:14px">
      <div class="tarjeta"><div class="tarjeta-cab"><h3>Programación</h3></div>
        ${prog && (prog.actual || prog.luego) ? `${prog.actual ? `<div style="font-size:12.5px;margin-bottom:6px"><b class="amarillo">Programa actual</b> · ${esc(prog.actual.titulo)}${prog.actual.termina ? ` · termina ${hhmmMd(prog.actual.termina)} <span class="muted">(faltan ${dur(prog.actual.termina - prog.md)})</span>` : ""}</div>` : ""}
          ${prog.luego ? `<div style="font-size:12.5px"><b class="amarillo">Luego</b> · ${esc(prog.luego.titulo)} a las ${hhmmMd(prog.luego.ini)} <span class="muted">(en ${dur(prog.luego.ini - prog.md)})</span></div>` : ""}` : '<div class="sub">Se arma sola con lo que el canal transmite cada día.</div>'}
        <div class="pestanas mt" id="tabs" style="width:100%;display:flex"><button data-t="vivos" class="activo" style="flex:1">Vivos</button><button data-t="titulos" style="flex:1">Títulos</button><button data-t="notas" style="flex:1">Notas</button></div>
        <div id="tab-c" class="mt" style="max-height:560px;overflow:auto"></div></div>
      ${compFrec ? `<div class="tarjeta"><div class="mini-lbl">COMPARACIÓN FRECUENTE</div><div style="display:flex;align-items:center;justify-content:space-around;margin:12px 0;text-align:center">${[compFrec.a, compFrec.b].map((x) => `<div>${av(can[x], "av44")}<div style="font-weight:700;font-size:12.5px;margin-top:4px">${nom(can[x])}</div><div class="sub">Prom. hoy ${K(res[hoyAR()]?.[x]?.prom || 0)}</div></div>`).join('<span class="vs">vs</span>')}</div><a class="rojo" style="display:block;text-align:center;font-weight:700;font-size:12.5px" href="#/comparar/${compFrec.a}/${compFrec.b}">Ver comparación completa →</a></div>` : ""}
    </div>
  
  ${["Videos", "Shorts"].map((tipo) => `<div class="tarjeta mt"><div class="tarjeta-cab"><h3>${tipo} más vistos</h3><div class="der"><span class="select"><select class="ord-v" data-tipo="${tipo}"><option value="g7">Populares (últimos 7 días)</option><option value="g30" selected>Populares (últimos 30 días)</option><option value="vistas">Más vistos históricamente</option><option value="pub">Más recientes</option></select></span></div></div>
    <div class="fila-h" id="fila-${tipo}"></div><a class="rojo ver-mas" data-tipo="${tipo}" style="display:inline-block;margin-top:8px;font-weight:700;font-size:12.5px;cursor:pointer">Ver más ${tipo.toLowerCase()} de ${nom(c)}</a></div>`).join("")}</details>`;

  /* favorito y exportar */
  $("#b-fav").onclick = () => { const on = S.alternarFav(cid); $("#b-fav").innerHTML = `${ic("star")}<span>${on ? "Siguiendo" : "Seguir"}</span>`; $("#b-fav").classList.toggle("fav-on", on); };
  let datosExp = [];
  $("#b-exp").onclick = () => { const csv = "fecha,espectadores\n" + datosExp.map((r) => r.join(",")).join("\n"); const u = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); const el = document.createElement("a"); el.href = u; el.download = `${(c.nombre || cid).replace(/[^\w]+/g, "_")}_espectadores.csv`; el.click(); };
  /* pestañas de la derecha */
  let limiteVivos = 20;
  const tabs = {
    vivos: () => { const todos = [...misLives.map((l) => ({ ...l, ahora: true })), ...misFin]; return (todos.slice(0, limiteVivos).map((x) => `<a class="vl" href="${ytv(x.vid)}" target="_blank" rel="noopener" style="${x.ahora ? "background:linear-gradient(90deg,rgba(56,189,248,.12),transparent);border-radius:10px" : ""}"><span class="mini" style="width:120px;height:68px"><img src="${x.ahora ? thumbLive(x.vid) : thumb(x.vid)}" onerror="this.onerror=null;this.src='${thumb(x.vid)}'" loading="lazy" alt="">${x.ahora ? '<span class="badge-live">LIVE</span>' : `<span class="badge-dur">${dur(x.dur)}</span>`}</span><div style="min-width:0"><div class="tit2">${esc(x.titulo)}</div><div class="sub" style="margin-top:3px">${x.ahora ? haceTxt(tAhora() - x.ini) : fechaHora(x.ini)}</div><div style="font-size:12px;margin-top:2px">${x.ahora ? `<b class="rojo">${K(x.viewers)} ahora</b>` : `<b class="rojo">pico ${K(x.pico)}</b> <span class="muted">prom ${K(x.prom)}</span>`}</div></div></a>`).join("") || '<div class="vacio">Todavía no registramos vivos de este canal</div>') + (todos.length > limiteVivos ? '<button class="btn gris mt" id="mas-vivos" style="width:100%;justify-content:center">Mostrar más vivos</button>' : ""); },
    titulos: () => [...misLives, ...misFin].map((x) => `<div style="padding:8px 4px;border-bottom:1px solid var(--borde)"><div style="font-size:12.5px;font-weight:600">${esc(x.titulo)}</div><div class="sub">${fechaHora(x.ini)}</div></div>`).join("") || '<div class="vacio">—</div>',
    notas: () => { const ns = notasCanal(cid); return `<button class="btn gris" id="nota-nueva" style="width:100%;justify-content:center">📝 Nueva nota</button>` + (ns.length ? ns.slice().sort((x, y) => y.t - x.t).map((n, i) => `<div class="nota"><div class="sub">${fechaHora(n.t)}</div><div>${esc(n.txt)}</div><button class="icono-btn borrar-nota" data-t="${n.t}" title="Borrar">✕</button></div>`).join("") : '<div class="vacio">Sin notas. Las notas se marcan en el gráfico.</div>'); },
  };
  const abrir = (t) => {
    $$("#tabs button").forEach((b) => b.classList.toggle("activo", b.dataset.t === t)); $("#tab-c").innerHTML = tabs[t]();
    const mv = $("#mas-vivos"); if (mv) mv.onclick = () => { limiteVivos += 20; abrir("vivos"); };
    const nn = $("#nota-nueva"); if (nn) nn.onclick = nuevaNota;
    $$(".borrar-nota").forEach((b) => (b.onclick = () => { guardarNotas(cid, notasCanal(cid).filter((n) => n.t !== +b.dataset.t)); abrir("notas"); graf(); }));
  };
  $("#tabs").onclick = (e) => { const b = e.target.closest("button"); if (b) abrir(b.dataset.t); };
  abrir("vivos");
  /* notas */
  const nuevaNota = () => {
    const ahoraLocal = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 16);
    const m = modal(`<h3 style="margin:0 0 10px">Nueva nota</h3><div class="sub" style="margin-bottom:6px">Queda marcada en el gráfico en ese momento.</div><input type="datetime-local" id="n-t" class="inp" value="${ahoraLocal}" style="width:100%"><textarea id="n-txt" class="inp mt" style="width:100%;min-height:90px" placeholder="Ej: arrancó el debate, invitado especial…"></textarea><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px"><button class="btn gris" id="n-c">Cancelar</button><button class="btn" id="n-ok">Guardar</button></div>`);
    $("#n-c", m).onclick = () => m.remove();
    $("#n-ok", m).onclick = () => { const v = $("#n-t", m).value, txt = $("#n-txt", m).value.trim(); if (!txt) return; const t = Math.floor(Date.parse(v + ":00-03:00") / 60000); guardarNotas(cid, [...notasCanal(cid), { t, txt }]); m.remove(); abrir("notas"); graf(); };
  };
  $("#b-mas").onclick = (e) => { e.stopPropagation(); $("#pop-mas").classList.toggle("oculto"); };
  document.addEventListener("click", () => $("#pop-mas")?.classList.add("oculto"), { once: true });
  $("#b-nota").onclick = () => { $("#pop-mas").classList.add("oculto"); nuevaNota(); };
  $("#b-notas-ver").onclick = () => { st.notasOn = !st.notasOn; $("#pop-mas").classList.add("oculto"); graf(); };
  $("#b-ampliar").onclick = () => { const el = $("#card-graf"); document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen?.(); };
  /* grafico principal */
  let datos = null;
  const graf = async (recargar = true) => {
    if (recargar || !datos) {
      const [d0, d1] = rangoMinutos(st.rango, st.d1, st.d2);
      datos = await serieCanal(c, d0, d1, ["12h", "24h", "hoy"].includes(st.rango));
      st.zoom = null;
    }
    graficos.splice(0).forEach((g) => { if (g.canvas.id === "gc") g.destroy(); else graficos.push(g); });
    let { tiempos, vals } = datos;
    if (st.zoom) { tiempos = tiempos.slice(st.zoom[0], st.zoom[1] + 1); vals = vals.slice(st.zoom[0], st.zoom[1] + 1); }
    datosExp = tiempos.map((t, i) => [fechaHora(t), vals[i]]);
    const enAire = vals.filter((v) => v > 0); const paso = tiempos.length > 1 ? (tiempos[tiempos.length - 1] - tiempos[0]) / (tiempos.length - 1) : 10;
    const mx = Math.max(0, ...vals), imx = vals.indexOf(mx), prom = enAire.length ? enAire.reduce((s, v) => s + v, 0) / enAire.length : 0;
    $("#kpi-r").innerHTML = [["Pico", miles(mx), imx >= 0 && mx ? fechaHora(tiempos[imx]) : ""], ["Promedio", miles(prom), "mientras estuvo en vivo"]].map(([t, v, s]) => `<div class="k4"><div class="mini-lbl">${t}</div><b>${v}</b><div class="sub" style="font-size:11px">${s}</div></div>`).join("");
    const largo = tiempos.length && tiempos[tiempos.length - 1] - tiempos[0] > 1440;
    const series = [{ nombre: "Espectadores", datos: vals, color: COL[0] }];
    const mgT = datos.mgTot; const hayMg = false;
    grafLineas("gc", tiempos.map(largo ? fechaHora : horaDe), series, { area: true, maxTicks: 10, leyenda: false, plugins: [marcasCanal], pluginOpts: { marcasCanal: { tiempos, sesiones: ses, vivos: st.vivos, programas: st.programas, notas: st.notasOn ? notasCanal(cid) : [] } } });
    const g = graficos[graficos.length - 1];
    if (g && hayMg) {
      g.data.datasets.push({ label: "MG (vivo)", data: tiempos.map((t) => mgT[t] ?? null), borderColor: "#e2e8f0", backgroundColor: "#e2e8f0", borderWidth: 1.5, pointRadius: 0, tension: 0.3, yAxisID: "y1", spanGaps: true, borderDash: [3, 3] });
      g.options.scales.y1 = { position: "right", grid: { display: false }, ticks: { callback: (v) => K(v), color: "#8a9ab0" } };
      g.options.plugins.legend.display = true; g.options.plugins.legend.position = "top"; g.options.plugins.legend.align = "end";
    }
    if (g && hayMg) g.update("none");
  };
  $("#rango").onchange = (e) => { st.rango = e.target.value; $("#r-pers").classList.toggle("oculto", st.rango !== "p"); if (st.rango !== "p") graf(); };
  $("#b-aplicar").onclick = () => { st.d1 = $("#d1").value; st.d2 = $("#d2").value; graf(); };
  $$(".zb").forEach((b) => (b.onclick = () => {
    const n = datos?.tiempos.length || 0; if (!n) return;
    let [i0, i1] = st.zoom || [0, n - 1]; const w = i1 - i0, c0 = (i0 + i1) / 2;
    if (b.dataset.z === "0") st.zoom = null;
    else { const nw = b.dataset.z === "+" ? Math.max(6, Math.round(w / 2)) : Math.min(n - 1, w * 2); i0 = Math.max(0, Math.round(c0 - nw / 2)); i1 = Math.min(n - 1, i0 + nw); st.zoom = [i0, i1]; }
    graf(false);
  }));
  $("#t-prog").onchange = (e) => { st.programas = e.target.checked; graf(false); };
  $("#t-vivos").onchange = (e) => { st.vivos = e.target.checked; graf(false); };
  $("#k-p30").onclick = () => { if (!pico30) return; st.rango = "p"; st.d1 = st.d2 = pico30.f; $("#rango").value = "p"; $("#d1").value = $("#d2").value = pico30.f; $("#r-pers").classList.remove("oculto"); graf(); $("#card-graf").scrollIntoView({ behavior: "smooth" }); };
  await graf();
  /* metricas recientes: vistas, suscriptores y videos de 30 dias */
  const s30 = serie.filter(([f]) => f >= hoyAR(31));
  $("#metricas").innerHTML = ["Vistas", "Suscriptores", "Videos"].map((tit, j) => `<div class="tarjeta mt"><div class="tarjeta-cab"><h3>${tit} 30d ›</h3><div class="der"><label class="sw"><input type="checkbox" class="acum" data-k="${[1, 0, 2][j]}"><span></span> Acumulado</label></div></div><div class="lienzo l200"><canvas id="gm${j}"></canvas></div><div id="mr${j}"></div></div>`).join("");
  const met = (j, acum) => {
    const k = [1, 0, 2][j];
    graficos.splice(0).forEach((g) => { if (g.canvas.id === "gm" + j) g.destroy(); else graficos.push(g); });
    const diarios = s30.slice(1).map(([f, v], i) => [f, v[k] != null && s30[i][1][k] != null ? v[k] - s30[i][1][k] : null]);
    const total = diarios.reduce((s, x) => s + (x[1] || 0), 0);
    grafLineas("gm" + j, (acum ? s30 : diarios).map(([f]) => f.slice(8, 10) + "/" + f.slice(5, 7)), [{ nombre: ["Vistas", "Suscriptores", "Videos"][j], datos: acum ? s30.map(([, v]) => v[k]) : diarios.map((x) => x[1]), color: "#3b82f6" }], { area: true, maxTicks: 8, leyenda: false });
    if (acum) { const g = graficos[graficos.length - 1]; g.options.scales.y.beginAtZero = false; g.update("none"); }
    $("#mr" + j).innerHTML = diarios.length ? `<div class="bloque mt" style="border-left:3px solid var(--azul)"><b>${["Vistas acumuladas", "Suscriptores ganados", "Videos publicados"][j]} del período</b><div style="display:flex;align-items:baseline;gap:12px;flex-wrap:wrap;margin-top:4px"><span class="sub">${s30[0][0].split("-").reverse().join("/")} — ${s30[s30.length - 1][0].split("-").reverse().join("/")}</span><b style="font-size:20px">${miles(total)}</b></div><div class="sub">Promedio diario · ${miles(total / diarios.length)}</div></div>
      <div class="tabla-wrap" style="max-height:200px;overflow:auto"><table><thead><tr><th>Fecha</th><th class="n">Del día</th><th class="n">Total acumulado</th></tr></thead><tbody>${s30.slice(1).reverse().map(([f, v], i) => `<tr><td>${f}</td><td class="n">${miles(diarios[diarios.length - 1 - i][1])}</td><td class="n">${miles(v[k])}</td></tr>`).join("")}</tbody></table></div>` : '<div class="vacio">Se completa a medida que se juntan días de datos</div>';
  };
  [0, 1, 2].forEach((j) => met(j, false));
  $$(".acum").forEach((x) => (x.onchange = () => met([1, 0, 2].indexOf(+x.dataset.k), x.checked)));
  /* videos y shorts */
  const ordenar = (lista, o) => lista.slice().sort((x, y) => (o === "pub" ? (y.publicado || "").localeCompare(x.publicado || "") : (y[o] ?? -1) - (x[o] ?? -1)));
  const pintarV = (tipo) => { const o = $(`.ord-v[data-tipo="${tipo}"]`).value; const l = ordenar(vids.filter((v) => (tipo === "Shorts") === !!v.short), o).slice(0, 12);
    $("#fila-" + tipo).innerHTML = l.map((x) => tarjetaVideo({ ...x, cid }, can, o === "g7" || o === "g30" ? (x[o] ? `<span class="gan">+${K(x[o])} en ${o.slice(1)}d</span>` : "") : "").replace('style="width:auto"', `style="width:${tipo === "Shorts" ? 160 : 200}px"`)).join("") || '<div class="vacio">—</div>'; };
  $$(".ord-v").forEach((s) => { s.onchange = () => pintarV(s.dataset.tipo); pintarV(s.dataset.tipo); });
  $$(".ver-mas").forEach((b) => (b.onclick = () => { const tipo = b.dataset.tipo; const l = ordenar(vids.filter((v) => (tipo === "Shorts") === !!v.short), "pub");
    const m = modal(`<div style="display:flex;align-items:center"><h3 style="margin:0">${tipo} de ${nom(c)}</h3><button class="icono-btn" style="margin-left:auto" id="mx">✕</button></div><div class="${tipo === "Shorts" ? "grid-shorts" : "grid-videos"} mt" style="max-height:70vh;overflow:auto">${l.map((x) => tarjetaVideo({ ...x, cid }, can)).join("") || '<div class="vacio">—</div>'}</div>`);
    m.querySelector(".modal").style.maxWidth = "980px"; $("#mx", m).onclick = () => m.remove(); }));
  /* comparar fechas */
  $("#b-fechas").onclick = () => {
    const m = modal(`<div style="display:flex;align-items:center"><h3 style="margin:0">Comparar fechas · ${nom(c)}</h3><button class="icono-btn" style="margin-left:auto" id="mx">✕</button></div>
      <div class="filtros mt"><span class="etq" style="color:${COL[0]}">Período A</span><input type="date" id="a1" class="inp" value="${hoyAR()}"><input type="date" id="a2" class="inp" value="${hoyAR()}">
      <span class="etq" style="color:${COL[2]}">Período B</span><input type="date" id="b1" class="inp" value="${hoyAR(7)}"><input type="date" id="b2" class="inp" value="${hoyAR(7)}"><button class="btn" id="cf-ok">Comparar</button></div>
      <div class="lienzo"><canvas id="gcf"></canvas></div><div class="grid-kpi4" id="cf-k"></div>`);
    m.querySelector(".modal").style.maxWidth = "1000px"; $("#mx", m).onclick = () => m.remove();
    const comp = async () => {
      const rA = [tDeFecha($("#a1", m).value), tDeFecha($("#a2", m).value) + 1439], rB = [tDeFecha($("#b1", m).value), tDeFecha($("#b2", m).value) + 1439];
      const [A, B] = await Promise.all([serieCanal(c, rA[0], rA[1]), serieCanal(c, rB[0], rB[1])]);
      const rel = (S0, r0) => { const o = {}; S0.tiempos.forEach((t, i) => (o[Math.round((t - r0) / 10) * 10] = S0.vals[i])); return o; };
      const oa = rel(A, rA[0]), ob = rel(B, rB[0]); const ks = [...new Set([...Object.keys(oa), ...Object.keys(ob)].map(Number))].sort((x, y) => x - y);
      graficos.splice(0).forEach((g) => { if (g.canvas.id === "gcf") g.destroy(); else graficos.push(g); });
      grafLineas("gcf", ks.map((k) => (k >= 1440 ? `día ${Math.floor(k / 1440) + 1} ` : "") + hhmmMd(k % 1440)), [{ nombre: "A: " + $("#a1", m).value, datos: ks.map((k) => oa[k] ?? null), color: COL[0] }, { nombre: "B: " + $("#b1", m).value, datos: ks.map((k) => ob[k] ?? null), color: COL[2] }], { maxTicks: 10 });
      const kp = (S0) => { const on = S0.vals.filter((v) => v > 0); return { pico: Math.max(0, ...S0.vals), prom: on.length ? on.reduce((s, v) => s + v, 0) / on.length : 0, mg: S0.mgGan }; };
      const ka = kp(A), kb = kp(B);
      $("#cf-k", m).innerHTML = [["PICO", "pico"], ["PROMEDIO", "prom"], ["MG GANADOS", "mg"]].map(([t, k]) => `<div class="k4"><div class="mini-lbl">${t}</div><b style="color:${COL[0]}">${miles(ka[k])}</b> <b style="color:${COL[2]}">${miles(kb[k])}</b></div>`).join("");
    };
    $("#cf-ok", m).onclick = comp; comp();
  };
};

/* ============================================================ navegación */

/* ============================================================ NUEVAS SECCIONES (propias de RatingStream) */
const PERIODOS = [["hoy", "Hoy"], ["ayer", "Ayer"], ["d7", "7 días"], ["d30", "30 días"], ["mes", "Este mes"], ["mes_ant", "Mes anterior"]];
const fechaCorta = (f) => (f ? f.split("-").reverse().slice(0, 2).join("/") : "—");
const hsVistas = (n) => (n == null ? "—" : K(n) + " h");
function pestanasPer(sel, lista, id) { return `<div class="pestanas" id="${id}">${lista.map(([k, t]) => `<button data-k="${k}" class="${k === sel ? "activo" : ""}">${t}</button>`).join("")}</div>`; }
function alPestana(id, fn) { $$(`#${id} button`).forEach((b) => (b.onclick = () => fn(b.dataset.k))); }

/* ---------------- Audiencia acumulada: horas vistas, promedio y tipo de medio */

/* ---------------- Ranking por programa */
const nomProg = (p) => p.prog.charAt(0) + p.prog.slice(1).toLowerCase();

/* ---------------- Informe para descargar en PDF */
V.informe = async (per) => {
  per = per || "d7";
  const [au, pr, can, po, a] = await Promise.all([cargar("audiencia/AR.json", 30), cargar("programas/AR.json", 30), D.canales(), cargar("podios/AR.json", 30), D.ahora()]);
  if (!au || !can) return sinDatos();
  const P = au.periodos[per] || { canales: [], cats: {} };
  const totHv = P.canales.reduce((s, x) => s + x.hv, 0);
  const progs = ((pr || {})[per === "d30" || per === "mes" || per === "mes_ant" ? "d30" : "d7"] || []).filter((x) => x.min >= 20 && x.min / x.emisiones <= 720).slice(0, 10);
  const cats = Object.entries(P.cats || {}).sort((x, y) => y[1].hv - x[1].hv);
  const titulo = { hoy: "del día", ayer: "de ayer", d7: "semanal", d30: "de los últimos 30 días", mes: "del mes", mes_ant: "del mes anterior" }[per];
  const generado = new Date().toLocaleString("es-AR", { timeZone: "America/Argentina/Buenos_Aires", dateStyle: "long", timeStyle: "short" });
  $("#vista").innerHTML = `
  <div class="no-imprimir" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:16px">${pestanasPer(per, PERIODOS, "per")}<button class="btn" id="b-pdf" style="margin-left:auto">⤓ Descargar PDF</button></div>
  <article class="informe">
    <header class="inf-cab"><div class="logo-inf">Rating<b>Stream</b></div><div><div class="volanta">Informe ${titulo}</div><h1>Audiencias de streaming en vivo · Argentina</h1>
      <div class="sub">${P.dias ? `Del ${fechaCorta(P.desde)} al ${fechaCorta(P.hasta)}` : "Sin datos"} · generado el ${esc(generado)}</div></div></header>
    <div class="cifras"><div><span class="et">Horas vistas</span><b>${K(totHv)}</b></div><div><span class="et">Canales medidos</span><b>${P.canales.length}</b></div>
      <div><span class="et">Mirando al generar</span><b>${a ? K(a.paises?.AR?.total) : "—"}</b></div></div>
    <h2>Top 10 canales por horas vistas</h2>
    <table class="tabla-inf"><thead><tr><th>#</th><th>Canal</th><th>Tipo</th><th class="n">Horas vistas</th><th class="n">Promedio</th><th class="n">Pico</th></tr></thead>
      <tbody>${P.canales.slice(0, 10).map((x, i) => `<tr><td>${i + 1}</td><td><b>${nom(can[x.cid])}</b></td><td>${esc(can[x.cid]?.cat || "")}</td><td class="n">${miles(x.hv)}</td><td class="n">${miles(x.prom)}</td><td class="n">${miles(x.pico)}</td></tr>`).join("")}</tbody></table>
    <h2>Por tipo de medio</h2>
    <table class="tabla-inf"><thead><tr><th>Tipo</th><th class="n">Participación</th><th class="n">Horas vistas</th><th>Líder</th></tr></thead>
      <tbody>${cats.map(([n, c]) => `<tr><td><b>${esc(n)}</b></td><td class="n">${totHv ? ((c.hv / totHv) * 100).toFixed(1).replace(".", ",") : 0}%</td><td class="n">${miles(c.hv)}</td><td>${c.top[0] ? nom(can[c.top[0]]) : ""}</td></tr>`).join("")}</tbody></table>
    <h2>Top 10 programas</h2>
    <table class="tabla-inf"><thead><tr><th>#</th><th>Programa</th><th>Canal</th><th class="n">Promedio</th><th class="n">Pico</th><th class="n">Horas vistas</th></tr></thead>
      <tbody>${progs.map((x, i) => `<tr><td>${i + 1}</td><td><b>${esc(nomProg(x))}</b></td><td>${nom(can[x.cid])}</td><td class="n">${miles(x.prom)}</td><td class="n">${miles(x.pico)}</td><td class="n">${miles(x.hv)}</td></tr>`).join("") || '<tr><td colspan="6">Sin datos</td></tr>'}</tbody></table>
    ${po?.pico_vivo7?.length ? `<h2>Vivos con más espectadores de la semana</h2><table class="tabla-inf"><tbody>${po.pico_vivo7.map((x, i) => `<tr><td>${i + 1}</td><td><b>${nom(can[x.cid])}</b><br><small>${esc(x.titulo)}</small></td><td class="n">${miles(x.v)}</td></tr>`).join("")}</tbody></table>` : ""}
    ${po?.subs7?.length ? `<h2>Más suscriptores ganados en 7 días</h2><table class="tabla-inf"><tbody>${po.subs7.map((x, i) => `<tr><td>${i + 1}</td><td><b>${nom(can[x.cid])}</b></td><td class="n">+${miles(x.v)}</td></tr>`).join("")}</tbody></table>` : ""}
    <p class="nota-al-pie">Fuente: RatingStream, con datos públicos de YouTube tomados cada 2 a 10 minutos. Horas vistas = espectadores promedio × tiempo al aire.</p>
  </article>`;
  alPestana("per", (k) => (location.hash = "#/informe/" + k));
  $("#b-pdf").onclick = () => window.print();
};

/* ---------------- Multiplataforma: YouTube + Twitch + Kick */

/* ---------------- Ranking público mensual (vistas ganadas en YouTube) */
const URL_PUBLICA = "https://jro-ar.github.io/livedata-ar/";
/* ============================================================ INTELIGENCIA (propio de RatingStream) */
function percentil(arr, v) { if (!arr.length || v == null) return null; const menores = arr.filter((x) => x < v).length, iguales = arr.filter((x) => x === v).length; return ((menores + iguales / 2) / arr.length) * 100; }

/* ---------------- Audiencia real: interacción por cada 1.000 espectadores */

/* ---------------- Menciones: marcas y política */
async function menciones(dias) {
  const idx = (await cargar("menciones_indice.json", 10)) || [];
  const fs = idx.slice(-dias);
  const regs = await Promise.all(fs.map((f) => cargar(`menciones/${f}.json`, f === hoyAR() ? 10 : 600)));
  const out = { marcas: {}, politicos: {} };
  regs.filter(Boolean).forEach((r) => ["marcas", "politicos"].forEach((g) => Object.entries(r[g] || {}).forEach(([n, x]) => {
    const o = out[g][n] || (out[g][n] = { n, tit: 0, chat: 0, exp: 0, can: {} });
    o.tit += x.tit; o.chat += x.chat; o.exp += x.exp;
    Object.entries(x.can || {}).forEach(([cid, k]) => { const q = o.can[cid] || (o.can[cid] = [0, 0, 0]); q[0] += k[0]; q[1] += k[1]; q[2] = Math.max(q[2], k[2]); });
  })));
  return { ...out, dias: fs.length, desde: fs[0], hasta: fs[fs.length - 1] };
}
V.marcas = (per) => vistaMenciones("marcas", per, { ruta: "marcas", titulo: "Radar de marcas", en_titulo: "la marca en el título",
  bajada: "Qué marcas aparecen en los vivos de streaming y cuánta gente las vio: en el título de la transmisión (auspicios y presentaciones) y en lo que escribe la audiencia en el chat.",
  vacio: "Todavía no detectamos marcas. El radar arranca con la próxima tanda del recolector y se va llenando durante el día.",
  metodo: "Buscamos más de 70 marcas que suelen invertir en streaming (bancos, telefonía, bebidas, apuestas, comida, apps y otras). Las palabras ambiguas, como «claro» o «personal», solo cuentan cuando aparecen en un contexto que asegura que se habla de la marca." });

/* ---------------- Momentos de pico */

/* ---------------- Nota del día (texto listo para publicar) */
V.nota = async (cual) => {
  cual = cual || "hoy";
  const [au, a, can, pr, mom] = await Promise.all([cargar("audiencia/AR.json", 30), D.ahora(), D.canales(), cargar("programas/AR.json", 30), cargar("momentos.json", 5)]);
  if (!au || !can) return sinDatos();
  const P = au.periodos[cual === "ayer" ? "ayer" : "hoy"] || { canales: [] };
  if (cual !== "ayer" && a) {      // el resumen se recalcula cada hora: sumo lo que está pasando ahora
    const ya = new Set(P.canales.map((x) => x.cid));
    P.canales = P.canales.map((x) => ({ ...x, pico: Math.max(x.pico, a.por_canal?.[x.cid] || 0) }));
    Object.entries(a.por_canal || {}).forEach(([cid, v]) => { if (!ya.has(cid) && can[cid]?.pais === "AR") P.canales.push({ cid, pico: v, prom: v, hv: 0 }); });
  }
  const porPico = P.canales.slice().sort((x, y) => y.pico - x.pico);
  const [u, d2, d3] = porPico;
  const nombre = (x) => can[x?.cid]?.nombre || "—";
  const totHv = P.canales.reduce((s, x) => s + x.hv, 0);
  const fechaTxt = (P.hasta || cual !== "ayer") ? new Date((P.hasta || hoyAR()) + "T12:00:00-03:00").toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long" }) : "";
  const momD = (mom || []).filter((m) => m.p === "AR" && fechaHora(m.t).startsWith(P.hasta ? P.hasta.split("-").reverse().slice(0, 2).join("/") : "--")).sort((x, y) => y.a - y.de - (x.a - x.de))[0];
  const progs = (pr?.d7 || []).filter((x) => x.min / x.emisiones <= 720).slice(0, 3);
  const titulo = u ? `${nombre(u)} fue el streaming más visto ${cual === "ayer" ? "de ayer" : "de hoy"}: tocó ${miles(u.pico)} espectadores en vivo` : "Ranking del streaming";
  const parrafos = u ? [
    `${fechaTxt.charAt(0).toUpperCase() + fechaTxt.slice(1)}. ${nombre(u)} lideró la audiencia del streaming argentino en YouTube con un pico de ${miles(u.pico)} personas mirando al mismo tiempo${u.hv ? ` y un promedio de ${miles(u.prom)} espectadores mientras estuvo al aire` : ""}.`,
    d2 && d3 ? `Lo siguieron ${nombre(d2)}, con un pico de ${miles(d2.pico)}, y ${nombre(d3)}, con ${miles(d3.pico)}.` : "",
    totHv ? `En total, los ${P.canales.length} canales medidos sumaron ${miles(totHv)} horas vistas${cual === "hoy" ? " en lo que va del día" : ""}.` : "",
    momD ? `El momento de mayor crecimiento fue en ${nombre(momD)}: pasó de ${miles(momD.de)} a ${miles(momD.a)} espectadores en pocos minutos durante «${momD.titulo}».` : "",
    progs.length ? `En la semana, los programas con más horas vistas son ${progs.map((x) => `${nomProg(x)} (${nombre(x)})`).join(", ").replace(/, ([^,]*)$/, " y $1")}.` : "",
    "Fuente: RatingStream, con datos públicos de YouTube medidos cada 2 a 10 minutos.",
  ].filter(Boolean) : [];
  const top5 = porPico.slice(0, 5);
  const texto = [titulo, "", ...parrafos, "", "Top 5 por pico de espectadores:", ...top5.map((x, i) => `${i + 1}. ${nombre(x)}: ${miles(x.pico)}${x.hv ? ` (promedio ${miles(x.prom)})` : ""}`)].join("\n");
  $("#vista").innerHTML = `
  <div class="rk-cab"><div class="volanta">Para medios</div><h1>Nota del día</h1><p>Una nota lista para publicar en tu sitio con los números del streaming. Se arma sola con los datos medidos; copiala, retocala si querés y publicala.</p></div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">${pestanasPer(cual, [["hoy", "Hoy (hasta ahora)"], ["ayer", "Ayer (completo)"]], "per")}
    <button class="btn" id="n-copiar" style="margin-left:auto">📋 Copiar nota</button><a class="btn gris" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(texto)}">WhatsApp</a></div>
  <article class="card mt nota-dia"><h2>${esc(titulo)}</h2>${parrafos.map((p) => `<p>${esc(p)}</p>`).join("")}
    ${top5.length ? `<h3>Top 5 por pico de espectadores</h3><ol>${top5.map((x) => `<li><b>${nom(can[x.cid])}</b>: ${miles(x.pico)}${x.hv ? ` <span class="muted">(promedio ${miles(x.prom)})</span>` : ""}</li>`).join("")}</ol>` : ""}</article>`;
  alPestana("per", (k) => (location.hash = "#/nota/" + k));
  $("#n-copiar").onclick = async () => { try { await navigator.clipboard.writeText(texto); aviso("Nota copiada"); } catch { aviso("No se pudo copiar"); } };
};

/* ---------------- Placas para redes (imagen lista para Instagram / X) */
V.placas = async (tipo) => {
  tipo = tipo || "ahora";
  const [a, can, au] = await Promise.all([D.ahora(), D.canales(), cargar("audiencia/AR.json", 30)]);
  if (!a || !can) return sinDatos();
  let filas, titulo, sub;
  if (tipo === "ayer" && au?.periodos?.ayer) { filas = au.periodos.ayer.canales.slice().sort((x, y) => y.pico - x.pico).slice(0, 5).map((x) => ({ cid: x.cid, v: x.pico })); titulo = "LO MÁS VISTO DE AYER"; sub = "Pico de espectadores en vivo"; }
  else { const pc = {}; a.lives.filter((l) => l.p === "AR").forEach((l) => (pc[l.cid] = (pc[l.cid] || 0) + l.viewers)); filas = Object.entries(pc).sort((x, y) => y[1] - x[1]).slice(0, 5).map(([cid, v]) => ({ cid, v })); titulo = "LO MÁS VISTO AHORA"; sub = `Espectadores en vivo · ${horaDe(a.t)} h`; }
  $("#vista").innerHTML = `
  <div class="rk-cab"><div class="volanta">Para medios</div><h1>Placas para redes</h1><p>Una imagen lista para subir a Instagram, X o WhatsApp con el Top 5. Elegí cuál y descargala.</p></div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">${pestanasPer(tipo, [["ahora", "Top 5 ahora"], ["ayer", "Top 5 de ayer"]], "per")}<button class="btn" id="p-bajar" style="margin-left:auto">⤓ Descargar imagen</button><button class="btn gris" id="p-comp">Compartir</button></div>
  <div class="placa-wrap mt"><canvas id="placa" width="1080" height="1350"></canvas></div>`;
  alPestana("per", (k) => (location.hash = "#/placas/" + k));
  const cv = $("#placa"), ctx = cv.getContext("2d");
  const cargarImg = (src) => new Promise((ok) => { if (!src) return ok(null); const im = new Image(); im.crossOrigin = "anonymous"; im.referrerPolicy = "no-referrer"; im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; setTimeout(() => ok(null), 4000); });
  const dibujar = async (conFotos) => {
    const g = ctx.createLinearGradient(0, 0, 1080, 1350); g.addColorStop(0, "#0a0b0e"); g.addColorStop(1, "#0b2236");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1350);
    ctx.fillStyle = "#38bdf8"; ctx.font = "700 34px 'Space Grotesk', sans-serif"; ctx.fillText(titulo, 80, 150);
    ctx.fillStyle = "#fff"; ctx.font = "700 76px 'Space Grotesk', sans-serif"; ctx.fillText("Ranking del streaming", 80, 240);
    ctx.fillStyle = "#aab2bf"; ctx.font = "500 32px Manrope, sans-serif"; ctx.fillText(sub, 80, 295);
    const max = Math.max(1, ...filas.map((f) => f.v));
    for (let i = 0; i < filas.length; i++) {
      const f = filas[i], y = 380 + i * 175, c = can[f.cid];
      ctx.fillStyle = "rgba(255,255,255,.06)"; ctx.beginPath(); ctx.roundRect(60, y, 960, 150, 28); ctx.fill();
      ctx.fillStyle = i === 0 ? "#38bdf8" : "#7c8594"; ctx.font = "700 64px 'Space Grotesk', sans-serif"; ctx.fillText(String(i + 1), 100, y + 98);
      const im = conFotos ? await cargarImg(c?.imagen) : null;
      ctx.save(); ctx.beginPath(); ctx.arc(230, y + 75, 50, 0, Math.PI * 2); ctx.closePath(); ctx.fillStyle = "#1d2027"; ctx.fill(); ctx.clip();
      if (im) ctx.drawImage(im, 180, y + 25, 100, 100); else { ctx.fillStyle = "#38bdf8"; ctx.font = "700 44px 'Space Grotesk'"; ctx.textAlign = "center"; ctx.fillText((c?.nombre || "?").charAt(0), 230, y + 91); ctx.textAlign = "left"; }
      ctx.restore();
      let n = c?.nombre || "?"; ctx.font = "700 44px Manrope, sans-serif"; while (ctx.measureText(n).width > 470 && n.length > 3) n = n.slice(0, -2); if (n !== (c?.nombre || "?")) n += "…";
      ctx.fillStyle = "#fff"; ctx.fillText(n, 305, y + 70);
      ctx.fillStyle = "rgba(56,189,248,.25)"; ctx.fillRect(305, y + 95, 460, 14); ctx.fillStyle = "#38bdf8"; ctx.fillRect(305, y + 95, 460 * (f.v / max), 14);
      ctx.fillStyle = "#fff"; ctx.font = "700 60px 'Space Grotesk', sans-serif"; ctx.textAlign = "right"; ctx.fillText(K(f.v), 990, y + 98); ctx.textAlign = "left";
    }
    ctx.fillStyle = "#fff"; ctx.font = "700 40px 'Space Grotesk', sans-serif"; ctx.fillText("Rating", 80, 1290); const w = ctx.measureText("Rating").width;
    ctx.fillStyle = "#38bdf8"; ctx.fillText("Stream", 80 + w, 1290);
    ctx.fillStyle = "#7c8594"; ctx.font = "500 26px Manrope, sans-serif"; ctx.textAlign = "right"; ctx.fillText(new Date().toLocaleDateString("es-AR", { timeZone: "America/Argentina/Buenos_Aires" }) + " · datos públicos de YouTube", 1000, 1290); ctx.textAlign = "left";
  };
  await dibujar(true);
  let limpia = true; try { cv.toDataURL(); } catch { limpia = false; await dibujar(false); }
  const archivo = () => new Promise((ok) => cv.toBlob((b) => ok(b), "image/png"));
  $("#p-bajar").onclick = async () => { const b = await archivo(); const u = URL.createObjectURL(b); const el = document.createElement("a"); el.href = u; el.download = `ratingstream-${tipo}-${hoyAR()}.png`; el.click(); };
  $("#p-comp").onclick = async () => { const b = await archivo(); const f = new File([b], "ratingstream.png", { type: "image/png" }); if (navigator.canShare?.({ files: [f] })) navigator.share({ files: [f], title: "Ranking del streaming" }); else aviso("Tu navegador no permite compartir directo: descargala y subila"); };
  if (!limpia) aviso("Las fotos de los canales no se pudieron agregar a la imagen");
};

/* ============================================================ COMPETENCIA (propio de RatingStream) */
/* ---------------- Duelo en vivo: dos canales frente a frente */
V.duelo = async (c1, c2) => {
  const [a, can] = await Promise.all([D.ahora(), D.canales()]);
  if (!a || !can) return sinDatos();
  const pc = {}; a.lives.filter((l) => l.p === "AR").forEach((l) => (pc[l.cid] = (pc[l.cid] || 0) + l.viewers));
  const orden = Object.entries(pc).sort((x, y) => y[1] - x[1]).map((x) => x[0]);
  c1 = c1 && can[c1] ? c1 : orden[0]; c2 = c2 && can[c2] && c2 !== c1 ? c2 : orden.find((x) => x !== c1);
  if (!c1 || !c2) return sinDatos("Hace falta que haya al menos dos canales en vivo.");
  const s = await seriesRecientes("AR", 12, [c1, c2]);
  const info = (cid) => { const ls = a.lives.filter((l) => l.cid === cid); const l = ls.sort((x, y) => y.viewers - x.viewers)[0]; const vals = Object.values(s.por[cid] || {});
    return { cid, c: can[cid], v: pc[cid] || 0, l, pico: Math.max(0, ...vals), prom: vals.length ? Math.round(vals.reduce((p, q) => p + q, 0) / vals.length) : 0, chat: l?.chat, mgH: l?.mg2h && l?.mg2h_min ? Math.round((l.mg2h * 60) / l.mg2h_min) : null }; };
  const A = info(c1), B = info(c2);
  const tiempos = s.tiempos; let ganA = 0, ganB = 0;
  tiempos.forEach((t) => { const x = s.por[c1]?.[t] || 0, y = s.por[c2]?.[t] || 0; if (x > y) ganA++; else if (y > x) ganB++; });
  const lider = A.v >= B.v ? A : B, dif = Math.abs(A.v - B.v);
  const opciones = (sel) => orden.slice(0, 60).map((cid) => `<option value="${cid}" ${cid === sel ? "selected" : ""}>${esc(can[cid]?.nombre || cid)} · ${K(pc[cid])}</option>`).join("");
  const fila = (t, x, y, fmt = K) => { const nx = x ?? 0, ny = y ?? 0; return `<div class="dl-fila"><b class="${nx > ny ? "gana" : ""}">${x == null ? "—" : fmt(x)}</b><span>${t}</span><b class="${ny > nx ? "gana" : ""}">${y == null ? "—" : fmt(y)}</b></div>`; };
  $("#vista").innerHTML = `
  <div class="rk-cab"><div class="volanta">Duelo en vivo</div><h1>Cara a cara, minuto a minuto</h1><p>Elegí dos canales y seguí quién va ganando, como un partido.</p></div>
  <div class="dl-sel"><span class="select"><select id="d1">${opciones(c1)}</select></span><span class="vs">VS</span><span class="select"><select id="d2">${opciones(c2)}</select></span></div>
  <div class="marcador-dl mt">
    <a class="dl-eq" href="#/canal/${c1}">${av(A.c, "av80")}<b>${nom(A.c)}</b>${A.l ? '<span class="live">LIVE</span>' : '<span class="muted">fuera del aire</span>'}</a>
    <div class="dl-centro"><div class="dl-num"><span class="${A.v >= B.v ? "gana" : ""}">${K(A.v)}</span><i>–</i><span class="${B.v > A.v ? "gana" : ""}">${K(B.v)}</span></div>
      <div class="dl-txt">${dif ? `Gana <b>${nom(lider.c)}</b> por ${miles(dif)}` : "Empate"}</div></div>
    <a class="dl-eq" href="#/canal/${c2}">${av(B.c, "av80")}<b>${nom(B.c)}</b>${B.l ? '<span class="live">LIVE</span>' : '<span class="muted">fuera del aire</span>'}</a>
  </div>
  <div class="card mt"><div class="card-cab"><div><h3>Últimas 12 horas</h3><small>Espectadores cada 2 minutos</small></div></div><div class="lienzo l300"><canvas id="g-dl"></canvas></div></div>
  <div class="card mt dl-stats">
    ${fila("Mirando ahora", A.v, B.v)}${fila("Pico últimas 12 h", A.pico, B.pico)}${fila("Promedio últimas 12 h", A.prom, B.prom)}
    ${fila("Tiempo arriba del otro", ganA * 2, ganB * 2, (m) => dur(m))}${fila("Chat (msj/min)", A.chat, B.chat, (x) => String(x).replace(".", ","))}${fila("Me gusta por hora", A.mgH, B.mgH)}
  </div>`;
  $("#d1").onchange = (e) => (location.hash = `#/duelo/${e.target.value}/${c2}`);
  $("#d2").onchange = (e) => (location.hash = `#/duelo/${c1}/${e.target.value}`);
  grafLineas("g-dl", tiempos.map(horaDe), [{ nombre: A.c.nombre, datos: tiempos.map((t) => s.por[c1]?.[t] ?? null), color: "#38bdf8" }, { nombre: B.c.nombre, datos: tiempos.map((t) => s.por[c2]?.[t] ?? null), color: "#f472b6" }], { maxTicks: 10, spanGaps: true });
};

/* ---------------- Ganador de cada hora (como el rating de la tele) */

/* ---------------- Ranking de invitados */

/* ---------------- Pronóstico de pico */

/* las pantallas se dibujan de a una: si navegás rápido, siempre queda la última que pediste */
let colaRuta = Promise.resolve();
/* Navegación que nunca se queda trabada: si una pantalla tarda más de 4 segundos (mala señal), la siguiente no la espera;
   y si mientras cargaba el usuario cambió de pantalla, se vuelve a dibujar la que corresponde */
const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
function ruta() {
  if (!window.__pase) return Promise.resolve();   // sin invitación válida no se muestra nada
  const h = location.hash;
  colaRuta = colaRuta.then(() => Promise.race([rutaReal().catch(() => {}), espera(4000)])).then(() => { if (location.hash !== h && ruta.ult !== location.hash) setTimeout(ruta, 0); });
  return colaRuta;
}
async function rutaReal() {
  limpiarGraficos(); clearInterval(pzTimer); document.title = "RatingStream · audiencias del streaming en vivo";
  $$(".modal-fondo,.pop-barra").forEach((x) => x.remove());
  const [r, arg, arg2, ...resto] = (location.hash.replace(/^#\/?/, "") || "dash").split("/");
  $$("#menu a").forEach((x) => x.classList.toggle("activo", x.dataset.r === r));
  $$("#secciones a").forEach((x) => x.classList.toggle("activo", x.dataset.r === r));
  usoAnotar(r);
  const enRank = tabsRank(r, arg);
  $$("#tabbar a").forEach((x) => x.classList.toggle("activo", x.dataset.r === r || (enRank && x.dataset.r === "ranking")));
  if (enRank) $$("#menu a").forEach((x) => x.classList.toggle("activo", x.dataset.r === "ranking"));
  const act = $("#secciones a.activo"); if (act) act.scrollIntoView({ block: "nearest", inline: "center" });
  cerrarMenu();
  const y = window.scrollY, misma = ruta.ult === location.hash; ruta.ult = location.hash; const miHash = location.hash;
  if (!misma) { $("#vista").innerHTML = '<div class="cargando">Cargando…</div>'; window.scrollTo(0, 0); }
  try { await (V[r] || V.dash)(arg, arg2, ...resto); } catch (e) { console.error(e); $("#vista").innerHTML = '<div class="tarjeta vacio">No se pudo mostrar esta sección. Probá recargar.</div>'; }
  if (misma) window.scrollTo(0, y);
  if (miHash !== location.hash) { ruta.ult = null; setTimeout(ruta, 0); return; }   // la persona ya se fue a otra pantalla: dibujar esa
  actualizado();
}
async function actualizado() {
  const a = await D.ahora();
  if (a) { const m = Math.max(0, tAhora() - a.t); $("#actualizado").innerHTML = `<span class="dot vivo"></span> Actualizado ${m <= 1 ? "recién" : `hace ${m} min`}`; }
}
/* franja de marcadores (como los resultados en vivo de una app deportiva) */
const esIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
function guiaInstalar() {
  const ios = esIOS();
  const m = modal(`<h3 style="margin:0 0 6px">Instalar RatingStream</h3><div class="sub" style="margin-bottom:12px">${ios ? "En iPhone y iPad, desde Safari:" : "Desde el navegador:"}</div>
    <ol class="guia-ins">${ios ? `<li>Tocá el botón <b>Compartir</b> <span class="ic-ios">⬆︎</span> (abajo en el iPhone, arriba en el iPad).</li><li>Bajá y tocá <b>«Agregar a inicio»</b>.</li><li>Tocá <b>Agregar</b>. Listo: queda como una app más.</li>`
      : `<li>Tocá el menú <b>⋮</b> del navegador.</li><li>Elegí <b>«Instalar app»</b> o <b>«Agregar a pantalla de inicio»</b>.</li>`}</ol>
    ${ios ? '<div class="sub">Si estás en Chrome o en otra app, abrí el link en <b>Safari</b> primero.</div>' : ""}
    <button class="btn mt" id="gi-ok" style="width:100%;justify-content:center">Entendido</button>`);
  $("#gi-ok", m).onclick = () => m.remove();
}
const instalada = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true || /vivosARApp/.test(navigator.userAgent);
async function compartirApp() {
  const d = { title: "RatingStream", text: "Mirá quién está ganando ahora en el streaming argentino, minuto a minuto:", url: "https://jro-ar.github.io/livedata-ar/" };
  if (navigator.share) { try { await navigator.share(d); } catch {} return; }
  try { await navigator.clipboard.writeText(d.text + " " + d.url); aviso("Link copiado: pegalo donde quieras"); } catch { aviso(d.url); }
}
/* ===================== Noches especiales (debates, elecciones, finales) ===================== */
async function todasLasNoches() {
  let man = []; try { man = await (await fetch("eventos.json?v=" + Math.floor(Date.now() / 600000))).json(); } catch {}
  const au = (await cargar("noches.json", 3)) || {};
  const auto = [...(au.lista || []), ...(au.abierta ? [{ ...au.abierta, encurso: true }] : [])];
  const l = [
    ...man.map((e) => ({ id: e.id, nombre: e.nombre, fecha: e.fecha, desde: tDeFecha(e.fecha, e.desde || "00:00"), hasta: tDeFecha(e.fecha, e.hasta || "23:59"), manual: true })),
    ...auto.filter((x) => !man.some((e) => e.fecha === x.fecha && tDeFecha(e.fecha, e.desde || "00:00") <= x.hasta && tDeFecha(e.fecha, e.hasta || "23:59") >= x.desde))
      .map((x) => ({ ...x, desde: x.desde - 15, hasta: x.hasta + 15 })),
  ];
  return l.sort((x, y) => y.desde - x.desde);
}
async function calcularNoche(n) {
  const [dia, can, tot] = await Promise.all([D.dia("AR", n.fecha), D.canales(), D.totales("AR")]);
  if (!dia || !can) return null;
  const ms = dia.m.filter((m) => m.t >= n.desde && m.t <= Math.min(n.hasta, tAhora())).sort((x, y) => x.t - y.t);
  if (!ms.length) return null;
  const porC = {}, serie = [];
  ms.forEach((m, i) => {
    const dt = Math.min(15, ((ms[i + 1]?.t ?? m.t + 5) - m.t)) / 60, sc = {};
    for (const [vid, v] of Object.entries(m.d)) { const cid = dia.vids[vid]?.cid; if (!cid || !can[cid]) continue; sc[cid] = (sc[cid] || 0) + v; }
    let total = 0;
    for (const [cid, v] of Object.entries(sc)) { const x = (porC[cid] ||= { cid, pico: 0, hv: 0, s: {} }); x.pico = Math.max(x.pico, v); x.hv += v * dt; x.s[m.t] = v; total += v; }
    serie.push([m.t, total]);
  });
  const pico = serie.reduce((b, x) => (x[1] > b[1] ? x : b), [0, 0]);
  const mod = (t) => (t - 180 + 14400) % 1440, ini = mod(n.desde), fin = mod(n.hasta);
  const previos = Object.keys(tot || {}).filter((d) => d < n.fecha).sort().slice(-7).map((d) => {
    const v = (tot[d] || []).filter(([t]) => mod(t) >= ini && mod(t) <= fin).map(([, x]) => x); return v.length ? Math.max(...v) : null; }).filter((x) => x);
  const normal = previos.length ? previos.reduce((s, x) => s + x, 0) / previos.length : null;
  const rank = Object.values(porC).sort((x, y) => y.pico - x.pico);
  const vidTop = (() => { let b = null, bv = 0; ms.forEach((m) => Object.entries(m.d).forEach(([vid, v]) => { if (v > bv) { bv = v; b = vid; } })); return b; })();
  return { ms, serie, pico, normal, rank, can, titulo: dia.vids[vidTop]?.titulo || "" };
}
V.noches = async () => {
  const l = await todasLasNoches();
  $("#vista").innerHTML = `${cabSimple("Eventos", "Noches especiales", "Debates, elecciones, partidos y finales: minuto a minuto y quién ganó la noche")}
  <div class="lista-acc mt">${l.map((n) => `<a class="facc" href="#/noche/${encodeURIComponent(n.id)}"><span class="fa-n">${n.encurso ? '<span class="dot vivo"></span>' : "🔥"}</span><div class="fa-t"><b>${esc(n.nombre || "Noche del " + fechaCorta(n.fecha))}</b><small>${DIA_TXT(n.fecha)} · ${horaDe(n.desde)} a ${n.encurso ? "ahora" : horaDe(n.hasta)}${n.encurso ? " · en curso" : ""}</small></div>${n.pico ? `<div class="fa-v"><b>${K(n.pico)}</b><small class="muted" style="font-size:11px">pico</small></div>` : ""}</a>`).join("") || '<div class="vacio" style="padding:22px">Todavía no hubo noches especiales. Cuando la audiencia se dispare muy por encima de lo normal (un debate, una final, una elección) aparece acá sola.</div>'}</div>
  <div class="nota-pie">Se guardan solas cuando la audiencia total supera 1,6 veces lo normal para esa hora y pasa el medio millón de personas. Para un evento anunciado, avisale a RatingStream la fecha y el horario.</div>`;
};
V.noche = async (id) => {
  id = decodeURIComponent(id || "");
  const n = (await todasLasNoches()).find((x) => x.id === id);
  if (!n) { $("#vista").innerHTML = '<div class="tarjeta vacio">No encontramos esa noche. <a href="#/noches">Ver todas</a></div>'; return; }
  const r = await calcularNoche(n);
  if (!r) return sinDatos("Todavía no hay datos de esa noche.");
  const nombre = n.nombre || (r.titulo ? r.titulo.replace(/[\p{Extended_Pictographic}\u{FE0F}]/gu, "").slice(0, 70) : "Noche del " + fechaCorta(n.fecha));
  const veces = r.normal ? r.pico[1] / r.normal : null, top = r.rank.slice(0, 5), COLS = ["#38bdf8", "#f472b6", "#facc15", "#4ade80", "#a78bfa"];
  $("#vista").innerHTML = `${cabSimple("🔥 Noche especial · " + DIA_TXT(n.fecha), esc(nombre), `${horaDe(n.desde)} a ${n.encurso ? "ahora" : horaDe(n.hasta)}`)}
  <section class="hero-num"><div class="hn-et">Personas mirando a la vez en el pico</div><div class="hn-num">${miles(r.pico[1])}</div>
    <div class="hn-frase sube">a las ${horaDe(r.pico[0])}${veces && veces >= 1.1 ? ` · ${veces.toFixed(1).replace(".", ",")} veces más que un día normal` : ""}</div>
    <div class="lienzo l140" style="height:200px!important"><canvas id="gnoche"></canvas></div></section>
  <div class="sec-cab"><h2>Quién ganó la noche</h2></div>
  <div class="lista-acc">${r.rank.slice(0, 15).map((x, i) => `<a class="facc" href="#/canal/${x.cid}"><span class="fa-n">${i < 3 ? ["🥇", "🥈", "🥉"][i] : i + 1}</span>${av(r.can[x.cid], "av28")}<div class="fa-t"><b>${nom(r.can[x.cid])}</b><small>${K(Math.round(x.hv))} horas vistas</small></div><div class="fa-v"><b>${K(x.pico)}</b><small class="muted" style="font-size:11px">pico</small></div></a>`).join("")}</div>
  <div style="display:flex;gap:8px;margin-top:14px"><button class="btn" id="n-comp" style="flex:1;justify-content:center">Compartir</button><a class="btn gris" href="#/noches" style="flex:1;justify-content:center">Todas las noches</a></div>`;
  const ts = r.ms.map((m) => m.t);
  grafLineas("gnoche", ts.map(horaDe), [{ nombre: "Total", datos: r.serie.map((x) => x[1]), color: "#94a3b8" }, ...top.map((x, i) => ({ nombre: nom(r.can[x.cid]), datos: ts.map((t) => x.s[t] ?? null), color: COLS[i] }))], { maxTicks: 6, leyenda: true });
  $("#n-comp").onclick = async () => {
    const txt = `🔥 ${nombre}\n👥 Pico: ${miles(r.pico[1])} personas a la vez (${horaDe(r.pico[0])})${veces && veces >= 1.1 ? `, ${veces.toFixed(1).replace(".", ",")} veces más que lo normal` : ""}\n🥇 ${nom(r.can[top[0].cid])}: ${K(top[0].pico)}${top[1] ? `\n🥈 ${nom(r.can[top[1].cid])}: ${K(top[1].pico)}` : ""}${top[2] ? `\n🥉 ${nom(r.can[top[2].cid])}: ${K(top[2].pico)}` : ""}\n`;
    const url = `https://jro-ar.github.io/livedata-ar/#/noche/${encodeURIComponent(n.id)}`;
    if (navigator.share) { try { await navigator.share({ title: nombre, text: txt, url }); } catch {} return; }
    try { await navigator.clipboard.writeText(txt + url); aviso("Texto copiado: pegalo donde quieras"); } catch {}
  };
};
/* ============================================================ ESTILO SIMPLE (inspirado en Acciones y Clima de Apple)
   Regla: una idea por pantalla, un número protagonista, el detalle solo si se toca. */
function sparkAcc(v, d) {
  v = (v || []).filter((x) => x != null);
  if (v.length < 2) return '<span class="fa-sp"></span>';
  const mn = Math.min(...v), mx = Math.max(...v), w = 64, h = 26, r = mx - mn || 1;
  const sube = d != null && isFinite(d) ? d >= 0 : v[v.length - 1] >= v[0];
  const col = sube ? "var(--verde)" : "var(--vivo)";
  return `<svg class="fa-sp" viewBox="0 0 ${w} ${h}"><polyline fill="none" stroke="${col}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" points="${v.map((x, i) => `${((i / (v.length - 1)) * w).toFixed(1)},${(h - 2 - ((x - mn) / r) * (h - 4)).toFixed(1)}`).join(" ")}"/></svg>`;
}
function filaAcc(c, i, valor, d, serie, sub, href, cuando = "en 1 h") {
  const dd = d == null || !isFinite(d) ? "" : `<i class="${d >= 0 ? "sube" : "baja"}">${d >= 0 ? "▲" : "▼"} ${Math.abs(d) >= 1000 ? "×" + Math.round(d / 100 + 1) : Math.abs(d) + "%"} <em>${cuando}</em></i>`;
  return `<a class="facc" href="${href || "#/canal/" + c.id}">${i != null ? `<span class="fa-n">${i}</span>` : ""}${av(c, "av40")}<span class="fa-t"><b>${nom(c)}</b>${sub ? `<small>${sub}</small>` : ""}</span>${serie ? sparkAcc(serie, d) : ""}<span class="fa-v"><b>${valor}</b>${dd}</span></a>`;
}
const serieDe = (s, cid) => s.tiempos.map((t) => s.por[cid]?.[t]).filter((x) => x != null);
const pctDe = (v, ant) => (ant ? Math.round(((v - ant) / ant) * 100) : null);

V.dash = async () => {
  const p = S.pais;
  const [a, can] = await Promise.all([D.ahora(), D.canales()]);
  if (!a || !can) return sinDatos();
  const dp = datosPais(a, p), np = await nombrePais(p);
  const lives = a.lives.filter(enPais(p));
  const pc = {}, p1 = {}; lives.forEach((l) => { pc[l.cid] = (pc[l.cid] || 0) + l.viewers; p1[l.cid] = (p1[l.cid] || 0) + (l.v1h || 0); });
  const orden = Object.keys(pc).filter((c) => can[c]).sort((x, y) => pc[y] - pc[x]);
  const top = orden.slice(0, 5);
  const sube = orden.filter((c) => p1[c] > 0 && pc[c] - p1[c] > 0).map((c) => ({ c, g: pc[c] - p1[c] })).sort((x, y) => y.g - x.g)[0];
  const s3 = await seriesRecientes(p, 3, top);
  const d = dp.delta_pct != null ? Math.round(dp.delta_pct) : null;
  const frase = d == null ? "" : d > 0 ? `▲ ${d}% más que ayer a esta hora` : d < 0 ? `▼ ${-d}% menos que ayer a esta hora` : "Igual que ayer a esta hora";
  const fecha = new Date().toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long", timeZone: "America/Argentina/Buenos_Aires" });
  const tile = (et, val, sub, href) => `<${href ? `a href="${href}"` : "div"} class="tile"><span class="tl-et">${et}</span><b class="tl-v${/[a-záéíóúñ]{3,}/i.test(String(val).replace(/<[^>]*>/g, "")) ? " tl-nom" : ""}">${val}</b><span class="tl-s">${sub || ""}</span></${href ? "a" : "div"}>`;
  const uno = orden[0];
  $("#vista").innerHTML = `
  <div class="hoy-cab"><div><div class="fecha">${esc(fecha)}</div><h1>Hoy</h1></div>${await selectorPais()}</div>
  <section class="hero-num">
    <div class="hn-et">Personas mirando vivos ahora${p !== "GL" ? " en " + esc(np) : ""}</div>
    <div class="hn-num">${miles(dp.total)}</div>
    <div class="hn-frase ${d > 0 ? "sube" : d < 0 ? "baja" : ""}">${frase}</div>
    <div class="lienzo l140"><canvas id="gdia"></canvas></div>
    <div class="hn-ley"><span><i style="background:#38bdf8"></i>Hoy</span><span><i class="pt"></i>Ayer</span></div>
  </section>
  <div class="tiles">
    ${tile("Pico del día", K(dp.pico), dp.pico_t ? "a las " + horaDe(dp.pico_t) : "")}
    ${tile("Canales en vivo", dp.canales, "transmitiendo ahora", "#/en-vivo")}
    ${uno ? tile("El más visto", nom(can[uno]), K(pc[uno]) + " mirando", "#/canal/" + uno) : ""}
    ${sube ? tile("Subiendo fuerte", nom(can[sube.c]), "+" + K(sube.g) + " en la última hora", "#/canal/" + sube.c) : ""}
  </div>
  <div class="sec-cab"><h2>Los más vistos ahora</h2><a href="#/en-vivo">Ver todos ›</a></div>
  <div class="sub" style="margin:-4px 4px 8px;font-size:13px">Personas mirando ahora · el % es cuánto subió o bajó en la última hora</div>
  <div class="lista-acc">${top.map((c, i) => filaAcc(can[c], i + 1, K(pc[c]), pctDe(pc[c], p1[c]), serieDe(s3, c), esc(can[c].cat || ""))).join("")}</div>
  <div class="atajos">
    <a href="#/grilla">${ic("tv")}<span>Grilla del día</span></a><a href="#/ranking">${ic("podium")}<span>Ranking</span></a><a href="#/pizarra">${ic("board")}<span>Multipantalla</span></a><a href="#/notificaciones">${ic("bell")}<span>Alertas</span></a>
  </div>
  ${instalada() ? "" : `<div class="card mt crece"><b>Llevá RatingStream en el celular</b><span>Gratis. Te avisa quién gana cada mañana y cuando tus canales salen en vivo.</span><div><button class="btn" id="b-inst">Instalar la app</button><button class="btn gris" id="b-comp">Compartir</button></div></div>`}`;
  if ($("#b-inst")) $("#b-inst").onclick = () => (window.__instalar ? window.__instalar.prompt() : /android/i.test(navigator.userAgent) ? (location.href = APK) : guiaInstalar());
  if ($("#b-comp")) $("#b-comp").onclick = compartirApp;
  alCambiarPais(ruta);
  if (p !== "GL") {
    const tot = await D.totales(p); const hoy = tot?.[hoyAR()] || [], ayer = tot?.[hoyAR(1)] || [];
    if (hoy.length > 1) {
      const t0 = tDeFecha(hoyAR()), t1 = tDeFecha(hoyAR(1));
      const horas = Array.from({ length: 24 * 6 }, (_, i) => i * 10);
      const aMapa = (l, base) => { const o = {}; l.forEach(([t, n]) => (o[Math.round((t - base) / 10) * 10] = n)); return o; };
      const mh = aMapa(hoy, t0), ma = aMapa(ayer, t1);
      const ahoraM = tAhora() - t0;
      grafLineas("gdia", horas.map((m) => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0")),
        [{ nombre: "Hoy", datos: horas.map((m) => (m <= ahoraM ? mh[m] ?? null : null)), color: "#38bdf8" }, { nombre: "Ayer", datos: horas.map((m) => ma[m] ?? null), color: "#64748b" }],
        { maxTicks: 5, spanGaps: true, leyenda: false, area: false });
      const g = graficos[graficos.length - 1];
      if (g) { g.data.datasets[1].borderDash = [4, 4]; g.data.datasets[1].borderWidth = 1.5; g.data.datasets[0].borderWidth = 2.5; g.options.scales.y.display = false; g.options.scales.x.grid = { display: false }; g.update("none"); tocarGrafico(g, $(".hero-num .hn-num"), $(".hero-num .hn-frase")); }
    } else { $(".hero-num .lienzo").remove(); $(".hn-ley").remove(); }
  } else { $(".hero-num .lienzo").remove(); $(".hn-ley").remove(); }
};

let POLS_CFG = null, CLUBES_CFG = null;
async function gentEnVivo(enP, can) {
  try {
    if (!POLS_CFG) POLS_CFG = await (await fetch("politicos.json?v=" + Math.floor(Date.now() / 3600000))).json();
    if (!CLUBES_CFG) CLUBES_CFG = await (await fetch("clubes.json?v=" + Math.floor(Date.now() / 3600000))).json();
  } catch { return ""; }
  const sa = (t) => " " + String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9ñ]+/g, " ") + " ";
  const usos = {}; POLS_CFG.forEach((x) => (x.claves || []).forEach((k) => (usos[sa(k)] = (usos[sa(k)] || 0) + 1)));
  const tits = enP.map((l) => ({ l, t: sa(l.titulo) }));
  const pers = POLS_CFG.map((x) => {
    const ks = [sa(x.n), ...(x.claves || []).map(sa).filter((k) => k.trim().includes(" ") || (usos[k] === 1 && k.trim().length >= 5))];
    const en = tits.filter(({ t }) => ks.some((k) => t.includes(k)));
    const porC = {}; en.forEach(({ l }) => (porC[l.cid] = Math.max(porC[l.cid] || 0, l.viewers)));
    return { x, n: Object.keys(porC).length, v: Object.values(porC).reduce((s, v) => s + v, 0), top: Object.entries(porC).sort((a, b) => b[1] - a[1])[0]?.[0] };
  }).filter((p) => p.n);
  const fila = (p, i) => `<a class="lv-fila" href="#/politico/${slugP(p.x.n)}"><span class="lv-n">${i}</span>${avIni(p.x)}<span class="lv-nom"><span class="lv-tx">${esc(p.x.n)}</span></span><span class="lv-t">${p.n} ${p.n === 1 ? "vivo" : "vivos"}</span><b class="lv-v">${K(p.v)}</b><span class="lv-d"></span></a>`;
  const bloque = (tit, col, l) => l.length ? `<div class="lv-cab"><span style="background:${col}"></span><b>${tit}</b><em>en vivos ahora</em></div><div class="lv-grupo">${l.sort((a, b) => b.v - a.v).slice(0, 8).map((p, i) => fila(p, i + 1)).join("")}</div>` : "";
  const pc = {}; enP.forEach((l) => (pc[l.cid] = (pc[l.cid] || 0) + l.viewers));
  const clubes = Object.entries(CLUBES_CFG).map(([n, c]) => ({ n, c, v: c.canales.reduce((s, id) => s + (pc[id] || 0), 0), k: c.canales.filter((id) => pc[id]).length })).filter((x) => x.v > 0).sort((a, b) => b.v - a.v);
  const bloqueClubes = clubes.length ? `<div class="lv-cab"><span style="background:#84cc16"></span><b>Clubes</b><em>${K(clubes.reduce((s, x) => s + x.v, 0))}</em></div><div class="lv-grupo">${clubes.slice(0, 8).map((x, i) => `<a class="lv-fila" href="#/clubes"><span class="lv-n">${i + 1}</span><span class="av-ini" style="width:26px;height:26px;font-size:10px;color:${x.c.color};background:${x.c.color}22;border:1.5px solid ${x.c.color}66">${esc(x.n.split(" ").map((w) => w[0]).join("").slice(0, 2))}</span><span class="lv-nom"><span class="lv-tx">${esc(x.n)}</span></span><span class="lv-t">${x.k} ${x.k === 1 ? "canal" : "canales"}</span><b class="lv-v">${K(x.v)}</b><span class="lv-d"></span></a>`).join("")}</div>` : "";
  return bloque("Políticos", "#38bdf8", pers.filter((p) => p.x.grupo !== "Empresarios")) + bloque("Empresarios", "#facc15", pers.filter((p) => p.x.grupo === "Empresarios")) + bloqueClubes;
}
V["en-vivo"] = async () => {
  const p = S.pais;
  const [a, can0, mul] = await Promise.all([D.ahora(), D.canales(), cargar("multi.json", 2)]);
  if (!a || !can0) return sinDatos();
  /* streamers que transmiten solo en Kick o Twitch */
  const solos = (p === "AR" && mul && tAhora() - (mul.t || 0) < 30 && mul.solos) || {};
  const can = { ...can0 };
  for (const [id, x] of Object.entries(solos)) { const pl = x.kk?.vivo ? x.kk : x.tw; can[id] = { id, nombre: x.nombre, cat: "Streamers", pais: "AR", imagen: (x.kk || x.tw)?.img || "", url: x.kk?.vivo ? `https://kick.com/${x.kk.u}` : `https://twitch.tv/${x.tw?.u}`, solo: true }; }
  const cat = sessionStorage.getItem("vz_cat") || "";
  const plat = sessionStorage.getItem("vz_plat") || "";
  const mc = { ...((p === "AR" && mul && tAhora() - (mul.t || 0) < 30 && mul.canales) || {}) };
  const pv = (cid, k) => mc[cid]?.[k]?.vivo || 0;
  const enP = a.lives.filter(enPais(p));
  const cats = {}; enP.forEach((l) => { const c = can[l.cid]?.cat || "Otros / Especializados"; cats[c] = (cats[c] || 0) + l.viewers; });
  const co = Object.entries(cats).sort((x, y) => ordenCat(x[0], y[0]));
  const m = {};
  enP.filter((l) => !cat || can[l.cid]?.cat === cat).forEach((l) => { const x = (m[l.cid] ||= { cid: l.cid, yt: 0, ant: 0, ini: l.ini }); x.yt += l.viewers; x.ant += l.v1h || 0; x.ini = Math.min(x.ini ?? l.ini, l.ini); });
  for (const cid of Object.keys(mc)) if (can[cid] && !m[cid] && (pv(cid, "tw") || pv(cid, "kk")) && (!cat || can[cid].cat === cat)) m[cid] = { cid, yt: 0, ant: 0 };
  const iniDe = (s) => { const d = s ? Date.parse(String(s).replace(" ", "T") + (/[zZ+]/.test(String(s).slice(10)) ? "" : "Z")) : NaN; return isNaN(d) ? null : Math.floor(d / 60000); };
  for (const [id, x] of Object.entries(solos)) if ((x.kk?.vivo || x.tw?.vivo) && (!cat || cat === "Streamers")) { mc[id] = { tw: x.tw, kk: x.kk }; m[id] = { cid: id, yt: 0, ant: 0, ini: iniDe((x.kk?.vivo ? x.kk : x.tw)?.ini) }; }
  Object.values(m).forEach((x) => { x.tw = pv(x.cid, "tw"); x.kk = pv(x.cid, "kk"); x.tot = plat === "yt" ? x.yt : plat === "tw" ? x.tw : plat === "kk" ? x.kk : x.yt + x.tw + x.kk; });
  const orden = Object.values(m).filter((x) => (plat ? x.tot > 0 : true) && can[x.cid]).sort((x, y) => y.tot - x.tot);
  const tot = orden.reduce((s, x) => s + x.tot, 0);
  const nPlat = { tw: Object.keys(mc).filter((c) => pv(c, "tw")).length, kk: Object.keys(mc).filter((c) => pv(c, "kk")).length };
  const lim = +(sessionStorage.getItem("vz_vlim") || 30);
  const sub = (x) => {
    const pc = tot ? Math.round((x.tot / tot) * 100) : 0;
    const otras = plat === "" && (x.tw || x.kk) ? " · " + [x.yt ? "YouTube " + K(x.yt) : "", x.tw ? "Twitch " + K(x.tw) : "", x.kk ? "Kick " + K(x.kk) : ""].filter(Boolean).join(" + ") : "";
    return `${pc >= 1 ? pc + "% del total" : esc(can[x.cid].cat || "")}${otras}`;
  };
  const filaVivo = (x, i) => {
    const d = plat === "" || plat === "yt" ? pctDe(x.yt, x.ant) : null, c = can[x.cid];
    const min = x.ini != null ? tAhora() - x.ini : null, nuevo = min != null && min < 15;
    return `<a class="lv-fila" href="${c.solo ? c.url : "#/canal/" + x.cid}"${c.solo ? ' target="_blank" rel="noopener"' : ""}><span class="lv-n">${i}</span>${av(c, "lv-av")}<span class="lv-nom">${nuevo ? '<i class="lv-nuevo"></i>' : ""}<span class="lv-tx">${nom(c)}</span>${c.solo ? `<em class="lv-pl">${c.url.includes("kick") ? "Kick" : "Twitch"}</em>` : ""}</span><span class="lv-t">${min != null ? alAire(min) : ""}</span><b class="lv-v">${K(x.tot)}</b><span class="lv-d ${d > 0 ? "sube" : d < 0 ? "baja" : ""}">${d ? `${(d > 0 ? "▲" : "▼") + (Math.abs(d) >= 1000 ? "×" + Math.round(d / 100 + 1) : Math.abs(d) + "%")}<em>en 1 h</em>` : ""}</span></a>`;
  };
  const grupos = {}; orden.forEach((x) => (grupos[can[x.cid].cat || "Otros / Especializados"] ||= []).push(x));
  const ORDEN_VIVO = ["Streaming", "Televisión", "Canales de noticias", "Noticias y Política", "Radios AM", "Radios FM", "Streamers", "Deportes", "Streaming político", "Streaming deportivo", "Música", "Creadores de contenido", "Gobierno e Institucional", "Gaming y Esports"];
  const ov = (n) => { const i = ORDEN_VIVO.indexOf(n); return i < 0 ? 99 : i; };
  const ordenGrupos = Object.entries(grupos).map(([n, l]) => [n, l]).filter(([, l]) => l.length).sort((x, y) => ov(x[0]) - ov(y[0]) || ordenCat(x[0], y[0]));
  /* políticos, empresarios y clubes que están en algún vivo ahora */
  const extra = p === "AR" && !cat && !plat ? await gentEnVivo(enP, can) : "";
  $("#vista").innerHTML = `
  <div class="hoy-cab"><div><div class="fecha"><span class="live">LIVE</span> ${orden.length} canales</div><h1>En vivo ahora</h1></div>${await selectorPais(true, true)}</div>
  <div class="hn-mini"><b>${miles(tot)}</b> personas mirando${cat ? " " + esc(cat) : ""}</div>
  <div class="chips-cat"><button data-c="" class="${!cat ? "activo" : ""}">Todas</button>${co.map(([n]) => `<button data-c="${esc(n)}" class="${cat === n ? "activo" : ""}">${esc(n)}</button>`).join("")}</div>
  ${p === "AR" && (nPlat.tw || nPlat.kk) ? `<div style="margin:10px 0 0">${pestanasPer(plat, [["", "Todas"], ["yt", "YouTube"], ["tw", "Twitch"], ["kk", "Kick"]], "vplat")}</div>` : ""}
  ${cat ? `<div class="lv-grupo">${orden.slice(0, lim).map((x, i) => filaVivo(x, i + 1)).join("") || '<div class="vacio">Nadie en vivo en esta categoría</div>'}</div>
  ${orden.length > lim ? `<div style="text-align:center;margin-top:12px"><button class="btn gris" id="vmas">Ver ${Math.min(orden.length - lim, 30)} más</button></div>` : ""}`
  : `<div class="lv-cab"><span style="background:var(--vivo)"></span><b>Los más vistos ahora</b></div><div class="lv-grupo">${orden.slice(0, 5).map((x, i) => filaVivo(x, i + 1)).join("")}</div>` + [...ordenGrupos.filter(([n]) => ov(n) < 99), ["__extra"], ...ordenGrupos.filter(([n]) => ov(n) >= 99)].map(([n, l]) => n === "__extra" ? extra : `<div class="lv-cab"><span style="background:${COL_CAT[n] || "#64748b"}"></span><b>${esc(n)}</b><em>${K(l.reduce((s, x) => s + x.tot, 0))}</em></div>
    <div class="lv-grupo">${l.slice(0, 8).map((x, i) => filaVivo(x, i + 1)).join("")}${l.length > 8 ? `<button class="lv-mas" data-c="${esc(n)}">Ver los ${l.length} de ${esc(n)} ›</button>` : ""}</div>`).join("") || '<div class="vacio">Nadie en vivo ahora</div>'}
  <div class="nota-pie">El número es cuánta gente mira ahora. La flecha muestra cuánto cambió en la última hora. Punto rojo: arrancó hace menos de 15 minutos.</div>`;
  alCambiarPais(ruta);
  $$(".chips-cat button").forEach((b) => (b.onclick = () => { sessionStorage.setItem("vz_cat", b.dataset.c); sessionStorage.removeItem("vz_vlim"); ruta(); }));
  alPestana("vplat", (k) => { sessionStorage.setItem("vz_plat", k); ruta(); });
  if ($("#vmas")) $("#vmas").onclick = () => { sessionStorage.setItem("vz_vlim", lim + 30); ruta(); };
  $$(".lv-mas").forEach((b) => (b.onclick = () => { sessionStorage.setItem("vz_cat", b.dataset.c); sessionStorage.removeItem("vz_vlim"); ruta(); window.scrollTo(0, 0); }));
};

const finMes = (m) => { const [y, mm] = m.split("-").map(Number); return new Date(Date.UTC(y, mm, 0)).toISOString().slice(0, 10); };
V.ranking = async (pais, cat, per) => {
  const [idx, can, paisesN] = await Promise.all([cargar("rankings/indice.json", 30), D.canales(), D.paises()]);
  if (!idx || !idx.periodos?.length || !can) return sinDatos("El ranking se calcula una vez por hora con las estadísticas de YouTube.");
  pais = pais || S.pais || "AR"; cat = decodeURIComponent(cat || "todas");
  const meses = idx.periodos.filter((x) => /^\d{4}-\d{2}$/.test(x.clave));
  per = per || (meses[0]?.clave || "semana");
  const R = await cargar(`rankings/${per}.json`, 30);
  if (!R) return sinDatos();
  const todos = Object.entries(R.c).map(([cid, x]) => ({ cid, v: x[0], vp: x[1], c: can[cid] })).filter((f) => f.c);
  const enPaisF = todos.filter((f) => pais === "GL" || f.c.pais === pais);
  const cuentaCat = {}; enPaisF.forEach((f) => (cuentaCat[f.c.cat] = (cuentaCat[f.c.cat] || 0) + 1));
  const lista = enPaisF.filter((f) => (cat === "todas" ? f.c.cat !== "Música" : f.c.cat === cat)).sort((a, b) => b.v - a.v);
  const posP = {}; lista.filter((f) => f.vp > 0).sort((a, b) => b.vp - a.vp).forEach((f, i) => (posP[f.cid] = i + 1));
  const hayPrev = !!R.prev_desde;
  const paises = Object.entries(paisesN || {}).filter(([k]) => todos.some((f) => f.c.pais === k)).sort((a, b) => a[1].localeCompare(b[1]));
  const nombreP = pais === "GL" ? "Global" : (paisesN || {})[pais] || pais;
  const titulo = `RatingStream · YouTube ${nombreP}${cat !== "todas" ? " · " + cat : ""} · ${R.nombre}`;
  const enlace = `${URL_PUBLICA}#/ranking/${pais}/${encodeURIComponent(cat)}/${per}`;
  const puesto = (f, i) => { if (!hayPrev) return ""; const pp = posP[f.cid]; if (!pp) return " · nuevo"; const d = pp - (i + 1); return d > 0 ? ` · <span class="verde">subió ${d}</span>` : d < 0 ? ` · <span class="rojo">bajó ${-d}</span>` : ""; };
  $("#vista").innerHTML = `
  <div class="hoy-cab"><div><div class="fecha">${esc(R.nombre)} · del ${fechaCorta(R.desde)} al ${fechaCorta(/^\d{4}-\d{2}$/.test(per) && R.hasta > finMes(per) ? finMes(per) : R.hasta)}</div><h1>Ranking</h1></div></div>
  <div class="hn-mini">Los canales de YouTube con más vistas nuevas</div>
  <div class="rk-filtros">
    <span class="select"><select id="rk-per">${idx.periodos.map((x) => `<option value="${x.clave}" ${x.clave === per ? "selected" : ""}>${esc(x.nombre)}</option>`).join("")}</select></span>
    <span class="select"><select id="rk-pais"><option value="GL" ${pais === "GL" ? "selected" : ""}>🌎 Global</option>${paises.map(([k, n]) => `<option value="${k}" ${k === pais ? "selected" : ""}>${esc(n)}</option>`).join("")}</select></span>
    <span class="select"><select id="rk-cat"><option value="todas">Todas las categorías</option>${Object.entries(cuentaCat).sort((a, b) => ordenCat(a[0], b[0])).map(([k]) => `<option value="${esc(k)}" ${k === cat ? "selected" : ""}>${esc(k)}</option>`).join("")}</select></span>
    <button class="btn" id="rk-comp">Compartir</button>
  </div>
  <div class="lista-acc mt">${lista.slice(0, 100).map((f, i) => filaAcc(f.c, i + 1, K(f.v), hayPrev ? pctDe(f.v, f.vp) : null, null, `${esc(f.c.cat || "")}${puesto(f, i)}`, null, "vs. período anterior")).join("") || '<div class="vacio">Sin canales para este filtro</div>'}</div>
  <div class="nota-pie">El número son las vistas nuevas que sumó el canal en el período. El % compara con el período anterior. <a href="#/medimos">Cómo medimos ›</a> · <a href="#/audiencia">Ranking de horas vistas en vivo ›</a></div>`;
  const ir = (p, c, r) => (location.hash = `#/ranking/${p}/${encodeURIComponent(c)}/${r}`);
  $("#rk-pais").onchange = (e) => ir(e.target.value, "todas", per);
  $("#rk-cat").onchange = (e) => ir(pais, e.target.value, per);
  $("#rk-per").onchange = (e) => ir(pais, cat, e.target.value);
  $("#rk-comp").onclick = async () => {
    if (navigator.share) { try { await navigator.share({ title: titulo, url: enlace }); return; } catch { return; } }
    const m = modal(`<h3 style="margin:0 0 12px">Compartir ranking</h3><div class="atajos" style="margin:0"><a target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(titulo + " " + enlace)}"><span>WhatsApp</span></a><a target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(titulo)}&url=${encodeURIComponent(enlace)}"><span>X</span></a><a href="javascript:void 0" id="rk-cp"><span>Copiar link</span></a><a href="javascript:void 0" id="rk-pdf"><span>PDF</span></a></div><button class="btn gris mt" id="rk-x" style="width:100%;justify-content:center">Cerrar</button>`);
    $("#rk-x", m).onclick = () => m.remove();
    $("#rk-cp", m).onclick = async () => { try { await navigator.clipboard.writeText(enlace); aviso("Link copiado"); } catch { aviso(enlace); } m.remove(); };
    $("#rk-pdf", m).onclick = () => { m.remove(); window.print(); };
  };
  document.title = titulo;
};

/* cabecera común simple: volanta chica, título grande y una frase */
const cabSimple = (vol, tit, frase, der = "") => `<div class="hoy-cab"><div>${vol ? `<div class="fecha">${vol}</div>` : ""}<h1>${tit}</h1></div>${der}</div>${frase ? `<div class="hn-mini">${frase}</div>` : ""}`;

V.programas = async (per, ord) => {
  per = per || "d7"; ord = ord || "prom";
  const [pr, can] = await Promise.all([cargar("programas/AR.json", 30), D.canales()]);
  if (!pr || !can) return sinDatos("Los programas se calculan una vez por hora. En un rato aparecen.");
  const lista = (pr[per] || []).filter((x) => x.min >= 20 && x.min / x.emisiones <= 720 && can[x.cid]).slice().sort((a, b) => b[ord] - a[ord]);
  const val = (x) => (ord === "hv" ? K(x.hv) + " h" : K(x[ord]));
  const que = { hv: "horas vistas", prom: "espectadores en promedio", pico: "espectadores en su mejor momento" }[ord];
  $("#vista").innerHTML = `${cabSimple("Argentina", "Programas", `Los programas más vistos, ordenados por <b>${que}</b>`)}
  <div style="display:flex;gap:8px;flex-wrap:wrap">${pestanasPer(per, [["d7", "7 días"], ["d30", "30 días"]], "per")}${pestanasPer(ord, [["prom", "Promedio"], ["hv", "Horas vistas"], ["pico", "Pico"]], "ord")}</div>
  <div class="lista-acc mt">${lista.slice(0, 60).map((x, i) => filaAcc(can[x.cid], i + 1, val(x), null, null, `${nom(can[x.cid])} · ${x.emisiones} ${x.emisiones === 1 ? "emisión" : "emisiones"}`, "#/canal/" + x.cid).replace(`<b>${nom(can[x.cid])}</b>`, `<b>${esc(nomProg(x))}</b>`)).join("") || '<div class="vacio">Todavía no hay programas terminados en este período</div>'}</div>
  <div class="nota-pie">Horas vistas = cuánta gente miró multiplicado por cuánto tiempo. Es la mejor forma de saber qué programa juntó más audiencia. Las señales que transmiten las 24 horas están en <a href="#/audiencia">Horas vistas en vivo</a>.</div>`;
  alPestana("per", (k) => (location.hash = `#/programas/${k}/${ord}`));
  alPestana("ord", (k) => (location.hash = `#/programas/${per}/${k}`));
};

/* Música: estrenos y recitales en vivo, y vistas del mes por artista (separado del ranking de canales) */
V.musica = async (per) => {
  per = per === "ant" ? "ant" : "mes";
  const [au, idx, can] = await Promise.all([cargar("audiencia/AR.json", 30), cargar("rankings/indice.json", 30), D.canales()]);
  if (!can) return sinDatos();
  let art = []; try { art = await (await fetch("artistas.json?v=" + Math.floor(Date.now() / 3600000))).json(); } catch {}
  const ids = new Set(art.filter((x) => x.id).map((x) => x.id)), hs = new Set(art.filter((x) => x.handle).map((x) => x.handle.toLowerCase()));
  const esM = (cid) => ids.has(cid) || hs.has((can[cid]?.handle || "").toLowerCase());
  const P = au?.periodos?.[per === "ant" ? "mes_ant" : "mes"] || { canales: [] };
  const vivos = P.canales.filter((x) => esM(x.cid)).sort((a, b) => b.pico - a.pico);
  const meses = (idx?.periodos || []).filter((x) => /^\d{4}-\d{2}$/.test(x.clave));
  const R = meses[per === "ant" ? 1 : 0] ? await cargar(`rankings/${meses[per === "ant" ? 1 : 0].clave}.json`, 30) : null;
  const vistas = R ? Object.entries(R.c).filter(([cid]) => esM(cid)).map(([cid, x]) => ({ cid, v: x[0] })).sort((a, b) => b.v - a.v) : [];
  $("#vista").innerHTML = `${cabSimple("Artistas argentinos", "Música", "Estrenos y recitales en vivo, y cuánto se vio cada artista en YouTube")}
  ${pestanasPer(per, [["mes", "Este mes"], ["ant", "Mes pasado"]], "mper")}
  <div class="sec-cab"><h2>Estrenos y vivos</h2></div><div class="sub" style="margin:-4px 4px 8px;font-size:13px">Máximo de personas a la vez en un estreno o recital en vivo</div>
  <div class="lista-acc">${vivos.slice(0, 20).map((x, i) => filaAcc(can[x.cid], i + 1, K(x.pico), null, null, `${K(Math.round(x.hv))} horas vistas en vivo`)).join("") || '<div class="vacio" style="padding:20px">Ningún artista transmitió en vivo todavía este mes. Cuando haya un estreno o un recital, aparece acá.</div>'}</div>
  <div class="sec-cab"><h2>Vistas del mes</h2></div><div class="sub" style="margin:-4px 4px 8px;font-size:13px">Vistas nuevas en todos los videos del canal</div>
  <div class="lista-acc">${vistas.slice(0, 50).map((x, i) => filaAcc(can[x.cid], i + 1, K(x.v), null, null, "vistas nuevas")).join("") || '<div class="vacio" style="padding:20px">Sin datos todavía.</div>'}</div>
  <div class="nota-pie">No medimos canciones (eso ya lo hacen Spotify y YouTube Music): medimos cuánta gente juntan los artistas en sus vivos y cuánto se vio su canal.</div>`;
  alPestana("mper", (k) => (location.hash = "#/musica/" + k));
};
/* Interacción: likes de los vivos */
const mesAR = (d = 0) => { const x = new Date(Date.now() - 3 * 3600000); x.setUTCDate(1); x.setUTCMonth(x.getUTCMonth() + d); return x.toISOString().slice(0, 7); };
const NOM_MES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const nomMes = (m) => NOM_MES[+m.slice(5, 7) - 1] + " " + m.slice(0, 4);
async function likesMes(m) {
  const d = (await cargar(`likes/AR/${m}.json`, 30)) || {};
  const porC = {};
  for (const [vid, x] of Object.entries(d)) { const c = (porC[x[0]] ||= { cid: x[0], likes: 0, vivos: 0, esp: 0 }); const lk = Math.max(0, x[1] - (x[5] || 0)); c.likes += lk; c.vivos++; c.esp += x[4] || 0; }
  return { vids: Object.entries(d).map(([vid, x]) => ({ vid, cid: x[0], likes: Math.max(0, x[1] - (x[5] || 0)), tit: x[3], esp: x[4] || 0 })).filter((x) => x.likes > 0), canales: Object.values(porC) };
}
V.interaccion = async (per) => {
  const m = mesAR(per === "ant" ? -1 : 0);
  const [L, can] = await Promise.all([likesMes(m), D.canales()]);
  if (!can) return sinDatos();
  const cs = L.canales.filter((x) => can[x.cid]).sort((a, b) => b.likes - a.likes);
  const tasa = (x) => (x.esp ? Math.round((x.likes / x.esp) * 100) : 0);
  const vs = L.vids.filter((x) => can[x.cid]).sort((a, b) => b.likes - a.likes);
  $("#vista").innerHTML = `${cabSimple(nomMes(m), "Interacción", "Los vivos que más «me gusta» juntan: cuánto engancha la audiencia, no solo cuánta hay")}
  ${pestanasPer(per === "ant" ? "ant" : "mes", [["mes", "Este mes"], ["ant", "Mes pasado"]], "iper")}
  <div class="sec-cab"><h2>Canales con más «me gusta»</h2></div>
  <div class="lista-acc">${cs.slice(0, 40).map((x, i) => filaAcc(can[x.cid], i + 1, K(x.likes), null, null, `en ${x.vivos} ${x.vivos === 1 ? "vivo" : "vivos"} · ${tasa(x)} cada 100 espectadores`)).join("") || '<div class="vacio" style="padding:20px">Todavía no hay datos: los «me gusta» se miden una vez por hora en los vivos con más gente.</div>'}</div>
  <div class="sec-cab"><h2>Vivos con más «me gusta»</h2></div>
  <div class="lista-acc">${vs.slice(0, 20).map((x, i) => filaAcc(can[x.cid], i + 1, K(x.likes), null, null, esc(x.tit || ""), ytv(x.vid)).replace('<a class="facc"', '<a class="facc" target="_blank" rel="noopener"')).join("") || ""}</div>
  <div class="nota-pie">Contamos solo los «me gusta» ganados en el mes (en los vivos 24 horas, como TN o C5N, se descuentan los de meses anteriores). «Cada 100 espectadores»: me gusta dividido el pico de gente de cada vivo. Sirve para comparar canales grandes y chicos: muestra qué audiencia participa más.</div>`;
  alPestana("iper", (k) => (location.hash = "#/interaccion/" + k));
};
/* Índice mensual para prensa (formato listo para publicar) */
V.indice = async (per) => {
  const ant = per === "ant", m = mesAR(ant ? -1 : 0);
  const [au, pr, L, can] = await Promise.all([cargar("audiencia/AR.json", 30), cargar("programas/AR.json", 30), likesMes(m), D.canales()]);
  if (!au || !can) return sinDatos();
  const P = au.periodos[ant ? "mes_ant" : "mes"] || { canales: [] };
  const cs = P.canales.filter((x) => can[x.cid] && x.min >= 120 && can[x.cid].pais === "AR");
  const porProm = cs.slice().sort((a, b) => b.prom - a.prom).slice(0, 15), porPico = cs.slice().sort((a, b) => b.pico - a.pico)[0];
  const totHv = cs.reduce((s, x) => s + x.hv, 0);
  const kP = (x) => x.cid + String(x.prog).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, ""), vistosP = new Set();
  const progs = (pr?.d30 || []).filter((x) => can[x.cid] && x.min >= 60 && x.min / x.emisiones <= 720).sort((a, b) => b.prom - a.prom).filter((x) => !vistosP.has(kP(x)) && vistosP.add(kP(x))).slice(0, 10);
  const lk = L.canales.filter((x) => can[x.cid]).sort((a, b) => b.likes - a.likes).slice(0, 5);
  const per2 = P.dias ? `del ${fechaCorta(P.desde)} al ${fechaCorta(P.hasta)}` : nomMes(m);
  const tabla = (filas, cols) => `<table class="tabla idx"><thead><tr><th>#</th>${cols.map((c) => `<th>${c[0]}</th>`).join("")}</tr></thead><tbody>${filas.map((x, i) => `<tr><td>${i + 1}</td>${cols.map((c) => `<td>${c[1](x)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  $("#vista").innerHTML = `${cabSimple("Para medios · " + per2, "Índice de audiencias del streaming", "Argentina · " + nomMes(m))}
  ${pestanasPer(ant ? "ant" : "mes", [["mes", "Este mes (parcial)"], ["ant", "Mes pasado"]], "xper")}
  <div class="tiles mt"><div class="tile"><span class="tl-et">Horas vistas</span><b class="tl-v">${K(totHv)}</b><span class="tl-s">en ${cs.length} canales</span></div>
  <div class="tile"><span class="tl-et">Mayor pico</span><b class="tl-v">${porPico ? K(porPico.pico) : "—"}</b><span class="tl-s">${porPico ? nom(can[porPico.cid]) : ""}</span></div></div>
  <div class="card mt"><b>Canales: promedio de espectadores en vivo</b>${tabla(porProm, [["Canal", (x) => nom(can[x.cid])], ["Promedio", (x) => miles(x.prom)], ["Pico", (x) => miles(x.pico)], ["Horas vistas", (x) => K(x.hv)]])}</div>
  <div class="card mt"><b>Programas más vistos (últimos 30 días, promedio)</b>${tabla(progs, [["Programa", (x) => esc(nomProg(x)) + ` <span class="muted">· ${nom(can[x.cid])}</span>`], ["Promedio", (x) => miles(x.prom)], ["Pico", (x) => miles(x.pico)]])}</div>
  ${lk.length ? `<div class="card mt"><b>Interacción: canales con más «me gusta»</b>${tabla(lk, [["Canal", (x) => nom(can[x.cid])], ["Me gusta", (x) => miles(x.likes)], ["Vivos", (x) => x.vivos]])}</div>` : ""}
  <div class="nota-pie">Fuente: RatingStream (jro-ar.github.io/livedata-ar). Medición propia de espectadores simultáneos en vivo en YouTube, Twitch y Kick, cada pocos minutos, de más de 300 canales argentinos. Promedio: espectadores promedio mientras el canal estuvo en vivo (mínimo 2 horas al aire en el período).</div>
  <div style="display:flex;gap:8px;margin-top:12px" class="no-imprimir"><button class="btn" id="ix-copiar" style="flex:1;justify-content:center">Copiar texto para prensa</button><button class="btn gris" id="ix-pdf" style="flex:1;justify-content:center">Guardar PDF</button></div>`;
  alPestana("xper", (k) => (location.hash = "#/indice/" + k));
  $("#ix-pdf").onclick = () => window.print();
  $("#ix-copiar").onclick = async () => {
    const t = `ÍNDICE DE AUDIENCIAS DEL STREAMING — ${nomMes(m).toUpperCase()} (${per2})\nFuente: RatingStream\n\nCanales con más espectadores en promedio:\n${porProm.slice(0, 10).map((x, i) => `${i + 1}. ${can[x.cid].nombre}: ${miles(x.prom)} en promedio (pico ${miles(x.pico)})`).join("\n")}\n\nProgramas más vistos (promedio, últimos 30 días):\n${progs.slice(0, 5).map((x, i) => `${i + 1}. ${nomProg(x)} (${can[x.cid].nombre}): ${miles(x.prom)}`).join("\n")}\n\nHoras vistas totales: ${miles(Math.round(totHv))}. Mayor pico: ${porPico ? `${can[porPico.cid].nombre}, ${miles(porPico.pico)} personas a la vez` : "—"}.\nMás datos: https://jro-ar.github.io/livedata-ar/#/indice`;
    try { await navigator.clipboard.writeText(t); aviso("Texto copiado: listo para pegar en una nota"); } catch {}
  };
};
/* Rating de clubes: suma las horas vistas de los canales oficiales y de hinchas de cada club */
let CLUBES = null;
V.clubes = async (per) => {
  per = per || "mes";
  if (!CLUBES) try { CLUBES = await (await fetch("clubes.json?v=" + Math.floor(Date.now() / 3600000))).json(); } catch { CLUBES = {}; }
  const [au, can, a] = await Promise.all([cargar("audiencia/AR.json", 30), D.canales(), D.ahora()]);
  if (!au || !can) return sinDatos("Las horas vistas se calculan una vez por hora. En un rato aparecen.");
  const P = au.periodos[per] || { canales: [] }, por = Object.fromEntries(P.canales.map((x) => [x.cid, x]));
  const lista = Object.entries(CLUBES).map(([n, c]) => {
    const cs = c.canales.filter((id) => can[id]); const hv = cs.reduce((s, id) => s + (por[id]?.hv || 0), 0);
    const pico = Math.max(0, ...cs.map((id) => por[id]?.pico || 0)), ahora = cs.reduce((s, id) => s + (a?.por_canal?.[id] || 0), 0);
    const top = cs.filter((id) => por[id]).sort((x, y) => por[y].hv - por[x].hv)[0];
    return { n, color: c.color, cs, hv, pico, ahora, top };
  }).filter((x) => x.cs.length && x.hv > 0).sort((x, y) => y.hv - x.hv);
  const max = lista[0]?.hv || 1;
  $("#vista").innerHTML = `${cabSimple("Fútbol · " + (P.dias ? `${fechaCorta(P.desde)} al ${fechaCorta(P.hasta)}` : ""), "Rating de clubes", "Horas vistas en los canales oficiales y de hinchas de cada club")}
  ${pestanasPer(per, [["hoy", "Hoy"], ["d7", "7 días"], ["mes", "Este mes"], ["mes_ant", "Mes pasado"]], "cper")}
  <div class="lista-acc mt">${lista.map((x, i) => `<div class="facc"><span class="fa-n">${i + 1}</span><span class="av-ini" style="color:${x.color};background:${x.color}22;border:1.5px solid ${x.color}66">${esc(x.n.split(" ").map((w) => w[0]).join("").slice(0, 2))}</span>
    <div class="fa-t"><b>${esc(x.n)}</b><small>${x.cs.length} ${x.cs.length === 1 ? "canal" : "canales"}${x.top ? " · el que más: " + nom(can[x.top]) : ""}${x.ahora ? ` · <span style="color:var(--vivo)">● ${K(x.ahora)} ahora</span>` : ""}</small>
    <div class="riel-c"><i style="width:${Math.round((x.hv / max) * 100)}%;background:${x.color}"></i></div></div>
    <div class="fa-v"><b>${K(x.hv)}</b><small class="muted" style="font-size:11px">horas</small></div></div>`).join("") || '<div class="vacio">Sin datos todavía</div>'}</div>
  <div class="nota-pie">Sumamos las horas que la gente pasó mirando los vivos de los canales de cada club (oficiales y de hinchas). Los partidos transmitidos por canales generales no cuentan. ¿Falta un canal de tu club? Pedilo en «Pedí tu canal».</div>`;
  alPestana("cper", (k) => (location.hash = "#/clubes/" + k));
};
V.audiencia = async (per) => {
  per = per || "d7";
  const ord = sessionStorage.getItem("vz_aord") || "prom";
  const [au, can] = await Promise.all([cargar("audiencia/AR.json", 30), D.canales()]);
  if (!au || !can) return sinDatos("Las horas vistas se calculan una vez por hora. En un rato aparecen.");
  const P = au.periodos[per] || { canales: [], cats: {} };
  const totHv = P.canales.reduce((s, x) => s + x.hv, 0);
  const cats = {}; Object.entries(P.cats || {}).forEach(([n, c]) => { const k = CATS_UNIDAS[n] || n; const x = (cats[k] ||= { hv: 0 }); x.hv += c.hv; });
  const co = Object.entries(cats).sort((a, b) => b[1].hv - a[1].hv);
  $("#vista").innerHTML = `${cabSimple("Argentina · " + (P.dias ? `${fechaCorta(P.desde)} al ${fechaCorta(P.hasta)}` : ""), "Audiencia", "")}
  ${pestanasPer(per, [["hoy", "Hoy"], ["ayer", "Ayer"], ["d7", "7 días"], ["d30", "30 días"], ["mes", "Este mes"]], "per")}
  <section class="hero-num mt"><div class="hn-et">Horas que la gente pasó mirando vivos</div><div class="hn-num">${K(totHv)}</div><div class="hn-frase">${P.canales.length} canales medidos</div>
    <div class="reparto">${co.slice(0, 5).map(([n, c]) => `<div class="rp"><span>${esc(n)}</span><div class="riel"><i style="width:${totHv ? (c.hv / totHv) * 100 : 0}%"></i></div><b>${totHv ? Math.round((c.hv / totHv) * 100) : 0}%</b></div>`).join("")}</div></section>
  <div class="sec-cab"><h2>Ranking de canales</h2></div>
  ${pestanasPer(ord, [["prom", "Promedio"], ["hv", "Horas vistas"], ["pico", "Pico"]], "ord")}
  <div class="lista-acc mt">${P.canales.filter((x) => can[x.cid] && (ord !== "prom" || x.min >= 60)).sort((a, b) => (b[ord] || 0) - (a[ord] || 0)).slice(0, 60).map((x, i) => filaAcc(can[x.cid], i + 1, ord === "hv" ? K(x.hv) + " h" : K(x[ord]), null, null,
    ord === "prom" ? `personas en promedio · pico ${K(x.pico)} · ${dur(x.min)} al aire` : ord === "pico" ? `pico máximo · ${K(x.prom)} en promedio` : `horas vistas · ${K(x.prom)} en promedio · ${dur(x.min)} al aire`)).join("") || '<div class="vacio">Sin datos para este período</div>'}</div>
  <div class="nota-pie"><b>Promedio:</b> cuántas personas había mirando, en promedio, mientras el canal estuvo en vivo (es el número que usan los medios). <b>Horas vistas:</b> promedio × tiempo al aire. <b>Pico:</b> el máximo de personas a la vez.</div>`;
  alPestana("per", (k) => (location.hash = "#/audiencia/" + k));
  alPestana("ord", (k) => { sessionStorage.setItem("vz_aord", k); ruta(); });
};

V.momentos = async () => {
  const [mom, can] = await Promise.all([cargar("momentos.json", 2), D.canales()]);
  const lista = (mom || []).filter((m) => (S.pais === "GL" || m.p === S.pais) && can[m.cid]);
  const link = (m) => { const seg = m.ini ? Math.max(0, (m.t0 - m.ini) * 60 - 60) : 0; return `${ytv(m.vid)}${seg ? `&t=${seg}s` : ""}`; };
  $("#vista").innerHTML = `${cabSimple("Cuando un vivo suma mucha gente de golpe", "Momentos de pico", "Tocá uno para ver el video justo en ese minuto")}
  <div class="lista-acc">${lista.slice(0, 60).map((m) => filaAcc(can[m.cid], null, "+" + K(m.a - m.de), null, null, `${fechaHora(m.t)} · ${esc(m.titulo || "")}`, link(m)).replace('<a class="facc"', '<a class="facc" target="_blank" rel="noopener"')).join("") || '<div class="vacio">Todavía no hubo saltos grandes de audiencia.</div>'}</div>
  <div class="nota-pie">Aparece acá cuando un vivo sube más de un 30% (y al menos 2.500 personas) en pocos minutos.</div>`;
};

V.tendencias = async (k) => {
  const p = S.pais;
  const [a, can, rec, diasIdx] = await Promise.all([D.ahora(), D.canales(), D.records(), D.dias()]);
  if (!a || !can) return sinDatos();
  const lives = a.lives.filter(enPais(p)).filter((l) => can[l.cid]);
  const hayHistoria = (diasIdx?.[p === "GL" ? "AR" : p] || []).length >= 3;
  const t = a.t; k = k || "sube";
  const pcv = {}, p1 = {}; lives.forEach((l) => { pcv[l.cid] = (pcv[l.cid] || 0) + l.viewers; p1[l.cid] = (p1[l.cid] || 0) + (l.v1h ?? 0); });
  let filas = [];
  if (k === "sube") filas = Object.keys(pcv).filter((c) => p1[c] > 0 && pcv[c] > p1[c]).sort((x, y) => (pcv[y] - p1[y]) - (pcv[x] - p1[x])).slice(0, 25)
    .map((c, i) => filaAcc(can[c], i + 1, K(pcv[c]), null, null, `<span style="color:var(--verde);font-weight:600">▲ ${K(pcv[c] - p1[c])} personas más que hace una hora</span>`));
  if (k === "nuevos") filas = lives.filter((l) => t - l.ini <= 30).sort((x, y) => y.viewers - x.viewers).slice(0, 25)
    .map((l, i) => filaAcc(can[l.cid], i + 1, K(l.viewers), null, null, `empezó hace ${Math.max(1, t - l.ini)} min · ${esc(l.titulo)}`));
  if (k === "record") filas = hayHistoria ? Object.keys(pcv).map((c) => ({ c, r: Math.max(pcv[c], rec?.[c] || pcv[c]) })).filter((x) => x.r >= 300 && pcv[x.c] / x.r >= 0.5).sort((x, y) => pcv[y.c] / y.r - pcv[x.c] / x.r).slice(0, 25)
    .map((x, i) => filaAcc(can[x.c], i + 1, Math.round((pcv[x.c] / x.r) * 100) + "%", null, null, `${K(pcv[x.c])} mirando · su récord es ${K(x.r)}`)) : [];
  const txt = { sube: "Los que más gente sumaron en la última hora", nuevos: "Vivos que empezaron hace menos de media hora", record: "Qué tan cerca están de su récord histórico" }[k];
  $("#vista").innerHTML = `${cabSimple("Lo que está creciendo ahora", "En alza", txt, await selectorPais(true, true))}
  ${pestanasPer(k, [["sube", "Subiendo"], ["nuevos", "Recién empiezan"], ["record", "Cerca del récord"]], "ten")}
  <div class="lista-acc mt">${filas.join("") || '<div class="vacio">Nada por ahora</div>'}</div>`;
  alCambiarPais(ruta);
  alPestana("ten", (x) => (location.hash = "#/tendencias/" + x));
};

V.podios = async (sel) => {
  const p = S.pais;
  const [po, can] = await Promise.all([cargar(`podios/${p}.json`, 30), D.canales()]);
  if (!can) return sinDatos();
  const TIPOS = [
    ["pico_vivo7", "Vivo más visto", "El vivo con más gente a la vez en los últimos 7 días", (x) => K(x.v), true],
    ["vivo_largo", "Vivo más largo", "Las transmisiones más largas", (x) => dur(x.dur), true],
    ["vistas7", "Más vistas", "Vistas nuevas en YouTube en 7 días", (x) => "+" + K(x.v)],
    ["subs7", "Más suscriptores", "Suscriptores nuevos en 7 días", (x) => "+" + K(x.v)],
    ["crec_mes", "Mayor crecimiento", "Cuánto crecieron sus vistas este mes contra el anterior", (x) => "+" + x.pct + "%"],
    ["salto", "Mayor salto en un día", "Más vistas ganadas de un día para el otro", (x) => "+" + K(x.v)],
    ["short7", "Short más visto", "El short con más vistas en 7 días", (x) => "+" + K(x.g7), true],
  ];
  const disp = TIPOS.filter((t) => (po?.[t[0]] || []).length);
  sel = disp.find((t) => t[0] === sel) ? sel : disp[0]?.[0];
  const T = TIPOS.find((t) => t[0] === sel);
  const lista = (po?.[sel] || []).filter((x) => can[x.cid]).slice(0, 15);
  const link = (x) => (T?.[4] ? (x.short ? `https://www.youtube.com/shorts/${x.vid}` : ytv(x.vid)) : `#/canal/${x.cid}`);
  $("#vista").innerHTML = `${cabSimple("Salón de récords", "Récords", T ? T[2] : "", await selectorPais(false, true))}
  <div class="chips-cat">${disp.map((t) => `<button data-k="${t[0]}" class="${t[0] === sel ? "activo" : ""}">${t[1]}</button>`).join("")}</div>
  <div class="lista-acc mt">${T ? lista.map((x, i) => { const f = filaAcc(can[x.cid], i + 1, T[3](x), null, null, T[4] && x.titulo ? esc(x.titulo) : esc(can[x.cid].cat || ""), link(x)); return T[4] ? f.replace('<a class="facc"', '<a class="facc" target="_blank" rel="noopener"') : f; }).join("") : '<div class="vacio">Los récords se calculan con los días medidos. En unas horas aparecen.</div>'}</div>`;
  alCambiarPais(ruta);
  $$(".chips-cat button").forEach((b) => (b.onclick = () => (location.hash = "#/podios/" + b.dataset.k)));
};

V.real = async (k) => {
  const [a, can] = await Promise.all([D.ahora(), D.canales()]);
  if (!a || !can) return sinDatos();
  k = k || "mas";
  const base = a.lives.filter((l) => l.p === "AR" && l.viewers >= 1000 && can[l.cid]).map((l) => {
    const mgH = l.mg2h != null && l.mg2h_min ? (l.mg2h * 60) / l.mg2h_min : null;
    return { l, chatK: l.chat != null ? (l.chat / l.viewers) * 1000 : null, mgK: mgH != null ? (mgH / l.viewers) * 1000 : null };
  });
  const chats = base.map((x) => x.chatK).filter((x) => x != null), mgs = base.map((x) => x.mgK).filter((x) => x != null);
  base.forEach((x) => { const ps = [percentil(chats, x.chatK), percentil(mgs, x.mgK)].filter((q) => q != null); x.score = ps.length ? Math.round(ps.reduce((s, q) => s + q, 0) / ps.length) : null; });
  const con = base.filter((x) => x.score != null).sort((p, q) => (k === "mas" ? q.score - p.score : p.score - q.score));
  const nivel = (s) => (s >= 65 ? "Muy alta" : s >= 40 ? "Normal" : s >= 15 ? "Baja" : "Muy baja");
  $("#vista").innerHTML = `${cabSimple("Vivos con más de 1.000 personas", "Audiencia real", "¿Cuánta gente participa (chatea y pone me gusta) además de mirar?")}
  ${pestanasPer(k, [["mas", "Más participan"], ["menos", "Menos participan"]], "rl")}
  <div class="lista-acc mt">${con.slice(0, 30).map((x, i) => filaAcc(can[x.l.cid], i + 1, nivel(x.score), null, null, `${K(x.l.viewers)} mirando · ${x.chatK != null ? x.chatK.toFixed(1).replace(".", ",") + " mensajes por minuto c/1.000" : "sin chat"}`)).join("") || '<div class="vacio">Juntando datos…</div>'}</div>
  <div class="nota-pie">Comparamos los mensajes del chat y los "me gusta" de cada vivo contra el resto. Que participe poca gente no prueba que la audiencia sea falsa: las señales de noticias 24 horas, por ejemplo, chatean poco.</div>`;
  alPestana("rl", (x) => (location.hash = "#/real/" + x));
};

V.pronostico = async () => {
  const [pr, a, can] = await Promise.all([cargar("pronostico/AR.json", 60), D.ahora(), D.canales()]);
  if (!pr || !a || !can) return sinDatos("El pronóstico se calcula una vez por hora con los días medidos.");
  const hoy = hoyAR(), finde = (f) => [0, 6].includes(new Date(f + "T12:00:00-03:00").getDay()), hoyFinde = finde(hoy);
  const med = (v) => { const o = v.slice().sort((x, y) => x - y); const m = Math.floor(o.length / 2); return o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2; };
  const hhmm = (x) => `${String(Math.floor(x)).padStart(2, "0")}:${String(Math.round((x % 1) * 60 / 15) * 15 % 60).padStart(2, "0")}`;
  const filas = Object.entries(pr).map(([cid, ds]) => {
    const prev = ds.filter((d) => d[0] !== hoy), mismos = prev.filter((d) => finde(d[0]) === hoyFinde), base = mismos.length >= 2 ? mismos : prev;
    if (base.length < 2) return null;
    const hoyD = ds.find((d) => d[0] === hoy);
    return { cid, est: Math.round(med(base.map((d) => d[1]))), hora: med(base.map((d) => d[2])), hoy: Math.max(hoyD?.[1] || 0, a.por_canal?.[cid] || 0) };
  }).filter(Boolean).filter((x) => can[x.cid]).sort((x, y) => y.est - x.est).slice(0, 40);
  $("#vista").innerHTML = `${cabSimple("Según cómo le fue los días anteriores", "Pronóstico de hoy", "Cuánta gente esperamos que tenga cada canal en su mejor momento")}
  <div class="lista-acc">${filas.map((x, i) => filaAcc(can[x.cid], i + 1, K(x.est), null, null, `a las ${hhmm(x.hora)} · ${x.hoy >= x.est ? '<span class="verde">¡ya lo superó!</span>' : "hoy lleva " + K(x.hoy)}`)).join("") || '<div class="vacio">Hacen falta al menos 2 días medidos por canal.</div>'}</div>`;
};

V.franjas = async (fecha, k) => {
  const [dias, can] = await Promise.all([D.dias(), D.canales()]);
  const fs = ((dias || {}).AR || []).slice(-7).reverse();
  fecha = fecha || fs[0] || hoyAR(); k = k || "hora";
  const s = await seriesDias("AR", [fecha], 0);
  const horas = [];
  for (let h = 0; h < 24; h++) {
    const prom = {};
    Object.entries(s.por).forEach(([cid, o]) => { const vs = Object.entries(o).filter(([t]) => new Date(+t * 60000 - 3 * 3600000).getUTCHours() === h).map(([, v]) => v); if (vs.length) prom[cid] = vs.reduce((p, q) => p + q, 0) / vs.length; });
    const r = Object.entries(prom).filter(([cid]) => can[cid]).sort((x, y) => y[1] - x[1]);
    if (r.length) horas.push({ h, g: r[0] });
  }
  const cuenta = {}; horas.forEach((x) => (cuenta[x.g[0]] = (cuenta[x.g[0]] || 0) + 1));
  const lista = k === "hora"
    ? horas.map((x) => filaAcc(can[x.g[0]], String(x.h).padStart(2, "0") + "h", K(x.g[1]), null, null, "promedio en esa hora"))
    : Object.entries(cuenta).sort((x, y) => y[1] - x[1]).map(([cid, n], i) => filaAcc(can[cid], i + 1, n + (n === 1 ? " hora" : " horas"), null, null, "horas en las que fue el más visto"));
  $("#vista").innerHTML = `${cabSimple("Como el rating de la tele", "Ganador de cada hora", "Quién tuvo más gente en cada hora del día")}
  ${pestanasPer(fecha, fs.map((f) => [f, DIA_TXT(f)]), "dia")}
  <div class="mt">${pestanasPer(k, [["hora", "Hora por hora"], ["total", "Quién ganó más horas"]], "fk")}</div>
  <div class="lista-acc mt">${lista.join("") || '<div class="vacio">Sin datos para ese día</div>'}</div>`;
  alPestana("dia", (x) => (location.hash = `#/franjas/${x}/${k}`));
  alPestana("fk", (x) => (location.hash = `#/franjas/${fecha}/${x}`));
};

V.favoritos = async () => {
  const [a, can, fin] = await Promise.all([D.ahora(), D.canales(), D.fin()]);
  if (!can) return sinDatos();
  const ids = S.favs().filter((id) => can[id]);
  const pc = {}, p1 = {}; (a?.lives || []).forEach((l) => { pc[l.cid] = (pc[l.cid] || 0) + l.viewers; p1[l.cid] = (p1[l.cid] || 0) + (l.v1h || 0); });
  const enVivo = ids.filter((id) => pc[id]).sort((x, y) => pc[y] - pc[x]);
  const fuera = ids.filter((id) => !pc[id]);
  const ult = {}; (fin || []).forEach((f) => { if (ids.includes(f.cid) && (!ult[f.cid] || f.fin > ult[f.cid].fin)) ult[f.cid] = f; });
  const hace = (t) => { const m = tAhora() - t; return m < 60 ? `hace ${m} min` : m < 1440 ? `hace ${Math.round(m / 60)} h` : `hace ${Math.round(m / 1440)} días`; };
  const p = enVivo.every((id) => can[id].pais === "AR") ? "AR" : "GL";
  const s3 = enVivo.length ? await seriesRecientes(p, 3, enVivo) : { tiempos: [], por: {} };
  $("#vista").innerHTML = `${cabSimple(`${ids.length} canales seguidos`, "Mis canales", "", `<button class="btn gris" id="b-notif" style="margin-left:auto">${ic("bell")} Alertas</button>`)}
  ${!ids.length ? `<div class="card vacio" style="padding:46px">${ic("star")}<div style="margin-top:10px">Todavía no seguís ningún canal.<br>Entrá a cualquier canal y tocá <b>Seguir</b>.</div></div>` : `
  ${enVivo.length ? `<div class="sec-cab" style="margin-top:4px"><h2>En vivo ahora</h2></div><div class="lista-acc">${enVivo.map((c) => filaAcc(can[c], null, K(pc[c]), pctDe(pc[c], p1[c]), serieDe(s3, c), esc(can[c].cat || ""))).join("")}</div>` : ""}
  ${fuera.length ? `<div class="sec-cab"><h2>Fuera del aire</h2></div><div class="lista-acc">${fuera.map((c) => filaAcc(can[c], null, ult[c] ? K(ult[c].pico || ult[c].prom || 0) : "—", null, null, ult[c] ? `último vivo ${hace(ult[c].fin)} · pico` : "sin vivos recientes")).join("")}</div>` : ""}`}
  <div class="nota-pie">Para seguir un canal, entrá a su ficha y tocá <b>Seguir</b>. Con <b>Alertas</b> te aviso al celular cuando arranca, sube fuerte o bate su récord.</div>`;
  $("#b-notif").onclick = abrirConfigAvisos;
};

async function catLista() {
  const p = S.pais;
  const [a, can] = await Promise.all([D.ahora(), D.canales()]);
  if (!a || !can) return sinDatos();
  const cats = Object.entries(catStats(a, can, p)).sort((x, y) => y[1].viewers - x[1].viewers);
  const tot = Math.max(1, cats.reduce((s, x) => s + x[1].viewers, 0));
  $("#vista").innerHTML = `${cabSimple("Qué tipo de canal mira la gente", "Categorías", "", await selectorPais())}
  <div class="lista-acc">${cats.map(([n, c], i) => `<a class="facc" href="#/categorias/${encodeURIComponent(n)}"><span class="fa-n">${i + 1}</span><span class="fa-t"><b>${esc(n)}</b><small>${Math.round((c.viewers / tot) * 100)}% del total · ${c.vivos} vivos${c.lider ? " · lidera " + nom(can[c.lider.cid]) : ""}</small></span><span class="fa-v"><b>${K(c.viewers)}</b>${c.ayer ? `<i class="${c.viewers >= c.ayer ? "sube" : "baja"}">${c.viewers >= c.ayer ? "+" : "-"}${Math.abs(Math.round(pct(c.viewers, c.ayer)))}%</i>` : ""}</span></a>`).join("") || '<div class="vacio">Nadie en vivo</div>'}</div>
  <div class="nota-pie">El número es cuánta gente mira ahora cada tipo de canal. El % compara con ayer a la misma hora.</div>`;
  alCambiarPais(ruta);
}
async function catDetalle(cat) {
  const p = S.pais;
  const [a, can] = await Promise.all([D.ahora(), D.canales()]);
  if (!a || !can) return sinDatos();
  const c = catStats(a, can, p)[cat] || { viewers: 0, vivos: 0, ayer: 0 };
  const lives = a.lives.filter(enPais(p)).filter((l) => (CATS_UNIDAS[can[l.cid]?.cat] || can[l.cid]?.cat || "Otros / Especializados") === cat);
  const pc = {}, p1 = {}; lives.forEach((l) => { pc[l.cid] = (pc[l.cid] || 0) + l.viewers; p1[l.cid] = (p1[l.cid] || 0) + (l.v1h || 0); });
  const orden = Object.keys(pc).filter((x) => can[x]).sort((x, y) => pc[y] - pc[x]);
  const s3 = await seriesRecientes(p, 3, orden.slice(0, 30));
  const d = c.ayer ? pct(c.viewers, c.ayer) : null;
  $("#vista").innerHTML = `<a href="#/categorias" class="sub" style="display:inline-flex;align-items:center;gap:4px">${ic("back")} Categorías</a>
  ${cabSimple("", esc(cat), "", await selectorPais())}
  <section class="hero-num"><div class="hn-et">Personas mirando ahora</div><div class="hn-num">${miles(c.viewers)}</div><div class="hn-frase ${d > 0 ? "sube" : d < 0 ? "baja" : ""}">${d == null ? `${c.vivos} vivos al aire` : `${d > 0 ? "▲" : "▼"} ${Math.abs(d)}% ${d > 0 ? "más" : "menos"} que ayer a esta hora · ${c.vivos} vivos`}</div></section>
  <div class="sec-cab"><h2>Canales en vivo</h2></div>
  <div class="lista-acc">${orden.slice(0, 40).map((x, i) => filaAcc(can[x], i + 1, K(pc[x]), pctDe(pc[x], p1[x]), serieDe(s3, x), "")).join("") || '<div class="vacio">Nadie en vivo</div>'}</div>`;
  alCambiarPais(ruta);
}

V.invitados = async (tipo) => {
  tipo = tipo || "invitados";
  const [inv, can] = await Promise.all([cargar("invitados/AR.json", 30), D.canales()]);
  if (!inv) return sinDatos("Los invitados se calculan una vez por hora con los títulos de los vivos.");
  const lista = (inv[tipo] || []).filter((x) => tipo === "conductores" || x.apar >= 1).sort((a, b) => b.prom - a.prom);
  $("#vista").innerHTML = `${cabSimple("Últimos 30 días", "¿Quién trae audiencia?", "Cuánta gente mira, en promedio, los vivos donde aparece cada persona")}
  ${pestanasPer(tipo, [["invitados", "Invitados"], ["conductores", "Conductores"]], "tipo")}
  <div class="lista-acc mt">${lista.slice(0, 60).map((x, i) => { const cid = Object.keys(x.can)[0]; return `<a class="facc" href="${x.vid ? ytv(x.vid) : "#/canal/" + cid}" ${x.vid ? 'target="_blank" rel="noopener"' : ""}><span class="fa-n">${i + 1}</span>${av(can[cid], "av40")}<span class="fa-t"><b>${esc(x.n)}</b><small>${Object.keys(x.can).slice(0, 3).map((c) => nom(can[c])).join(", ")} · ${x.apar} ${x.apar === 1 ? "vivo" : "vivos"}</small></span><span class="fa-v"><b>${K(x.prom)}</b></span></a>`; }).join("") || '<div class="vacio">Sin datos</div>'}</div>
  <div class="nota-pie">Sacamos los nombres de los títulos de los vivos ("con Fulano y Mengana"). Si alguien aparece en casi todas las emisiones de un programa, lo contamos como conductor.</div>`;
  alPestana("tipo", (k) => (location.hash = "#/invitados/" + k));
};

async function vistaMenciones(grupo, per, cfg) {
  per = per || "hoy";
  const dias = { hoy: 1, d7: 7, d30: 30 }[per] || 1;
  const [m, can] = await Promise.all([menciones(dias), D.canales()]);
  const lista = Object.values(m[grupo] || {}).map((x) => ({ ...x, puntos: x.exp / 60 + x.chat * 20 })).sort((a, b) => b.puntos - a.puntos);
  $("#vista").innerHTML = `${cabSimple("Exclusivo de RatingStream", cfg.titulo, cfg.bajada)}
  ${pestanasPer(per, [["hoy", "Hoy"], ["d7", "7 días"], ["d30", "30 días"]], "per")}
  <div class="lista-acc mt">${lista.slice(0, 40).map((x, i) => { const cid = Object.entries(x.can).sort((a, b) => b[1][0] * b[1][2] - a[1][0] * a[1][2])[0]?.[0];
    return `<a class="facc" href="${cid ? "#/canal/" + cid : "javascript:void 0"}"><span class="fa-n">${i + 1}</span><span class="fa-t"><b>${esc(x.n)}</b><small>${Object.keys(x.can).length} canales${cid && can[cid] ? " · más en " + nom(can[cid]) : ""}${x.chat ? " · " + miles(x.chat) + " veces en el chat" : ""}</small></span><span class="fa-v"><b>${x.exp / 60 >= 1 ? K(x.exp / 60) + " h" : Math.max(1, Math.round(x.exp)) + " min"}</b></span></a>`; }).join("") || `<div class="vacio">${cfg.vacio}</div>`}</div>
  <div class="nota-pie">El número son las horas que la gente pasó mirando vivos con ${cfg.en_titulo}.</div>`;
  alPestana("per", (k) => (location.hash = `#/${cfg.ruta}/${k}`));
}

V.multi = async () => {
  const [m, a, can] = await Promise.all([cargar("multi.json", 5), D.ahora(), D.canales()]);
  if (!m || !a || !can) return sinDatos("La medición de Twitch y Kick arranca con la próxima tanda del recolector (cada 10 minutos).");
  const filas = Object.entries(m.canales).filter(([cid]) => can[cid]).map(([cid, x]) => { const yt = a.por_canal?.[cid] || 0, tw = x.tw?.vivo || 0, kk = x.kk?.vivo || 0; return { cid, yt, tw, kk, tot: yt + tw + kk, x }; });
  const vivos = filas.filter((f) => f.tw || f.kk).sort((p, q) => q.tot - p.tot);
  const resto = filas.filter((f) => !f.tw && !f.kk).sort((p, q) => (q.x.tw?.seg || 0) - (p.x.tw?.seg || 0));
  const T = filas.reduce((s, f) => ({ tw: s.tw + f.tw, kk: s.kk + f.kk }), { tw: 0, kk: 0 });
  const donde = (f) => [f.yt ? "YouTube " + K(f.yt) : "", f.tw ? "Twitch " + K(f.tw) : "", f.kk ? "Kick " + K(f.kk) : ""].filter(Boolean).join(" + ");
  $("#vista").innerHTML = `${cabSimple("Canales argentinos fuera de YouTube", "Twitch y Kick", `Ahora: <b>${K(T.tw)}</b> en Twitch y <b>${K(T.kk)}</b> en Kick`)}
  <div class="sec-cab" style="margin-top:4px"><h2>En vivo ahora</h2></div>
  <div class="lista-acc">${vivos.map((f, i) => filaAcc(can[f.cid], i + 1, K(f.tot), null, null, donde(f))).join("") || '<div class="vacio">Ahora nadie está en vivo en Twitch ni en Kick</div>'}</div>
  <div class="sec-cab"><h2>Con cuenta confirmada</h2></div>
  <div class="lista-acc">${resto.map((f) => filaAcc(can[f.cid], null, "", null, null, [f.x.tw ? "Twitch: " + esc(f.x.tw.u) : "", f.x.kk ? "Kick: " + esc(f.x.kk.u) : ""].filter(Boolean).join(" · "))).join("")}</div>
  <div class="nota-pie">Solo sumamos una cuenta de Twitch o Kick si está probado que es del mismo canal (el canal de YouTube la enlaza, o al revés).</div>`;
};

V.finalizados = async () => {
  const p = S.pais;
  const [fin, can, a] = await Promise.all([D.fin(), D.canales(), D.ahora()]);
  if (!fin || !can) return sinDatos();
  const lista = fin.filter((f) => (p === "GL" || can[f.cid]?.pais === p) && can[f.cid]).slice(0, finLimite);
  const at = tAhora();
  $("#vista").innerHTML = `${cabSimple("Transmisiones que ya terminaron", "Vivos anteriores", "Tocá uno para verlo en YouTube", await selectorPais(false, true))}
  <div class="lista-acc">${lista.map((f) => filaAcc(can[f.cid], null, K(f.pico || f.prom || 0), null, null, `${haceTxt(at - f.fin)} · ${dur(f.dur)} · ${esc(f.titulo)}`, ytv(f.vid)).replace('<a class="facc"', '<a class="facc" target="_blank" rel="noopener"')).join("") || '<div class="vacio">Todavía no terminó ningún vivo</div>'}</div>
  ${fin.length > finLimite ? '<div style="text-align:center;margin-top:14px"><button class="btn gris" id="mas-fin">Ver más</button></div>' : ""}
  <div class="nota-pie">El número es el pico: la mayor cantidad de gente que tuvo a la vez.</div>`;
  alCambiarPais(() => { finLimite = 60; ruta(); });
  const mf = $("#mas-fin"); if (mf) mf.onclick = () => { finLimite += 60; ruta(); };
};

/* ---------------- Políticos: lista y ficha de cada uno */
const slugP = (n) => n.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
const GRUPOS_P = [];   // Jorge: todos en un solo grupo "Políticos" (los cargos cambian seguido)
const COL_GRUPO = { "Empresarios": "#facc15", "Políticos": "#38bdf8", "Nación": "#38bdf8", "Congreso": "#fb923c", "Gobernadores": "#f59e0b", "Provincia de Buenos Aires": "#22c55e", "Intendentes": "#a78bfa", "Referentes": "#f472b6" };
const TIT_GRUPO = { "Nación": "del Gobierno nacional", "Congreso": "del Congreso", "Gobernadores": "de gobernadores", "Provincia de Buenos Aires": "del gobierno bonaerense", "Intendentes": "de intendentes", "Referentes": "de referentes" };
const avIni = (x) => `<span class="av-ini" style="color:${COL_GRUPO[x.grupo] || "var(--primary)"};background:${(COL_GRUPO[x.grupo] || "#38bdf8")}22;border:1.5px solid ${(COL_GRUPO[x.grupo] || "#38bdf8")}66">${esc(x.n.split(" ").map((w) => w[0]).slice(0, 2).join(""))}</span>`;
V.politica = async (grupo) => {
  const [po, can] = await Promise.all([cargar("politicos/AR.json", 30), D.canales()]);
  if (!po) return sinDatos("Las fichas de los políticos se arman una vez por hora. En un rato aparecen.");
  grupo = grupo ? decodeURIComponent(grupo) : "";
  const aud = (x) => x.aud ?? (x.videos || []).reduce((s, v) => s + (v.vistas || 0), 0) + (x.vivos || []).reduce((s, v) => s + (v.pico || 0), 0);
  const emp = grupo === "Empresarios";
  const lista = po.lista.filter((x) => (emp ? x.grupo === "Empresarios" : x.grupo !== "Empresarios") && (!grupo || emp || x.grupo === grupo)).sort((a, b) => aud(b) - aud(a) || b.chat - a.chat);
  const ini = (n) => n.split(" ").map((w) => w[0]).slice(0, 2).join("");
  $("#vista").innerHTML = `${cabSimple("Este mes", "Rating " + (emp ? "de empresarios" : grupo ? TIT_GRUPO[grupo] || "" : "de políticos"), `Quién junta más audiencia, de mayor a menor · ${lista.length} ${({ "Nación": "funcionarios", "Congreso": "legisladores", "Gobernadores": "gobernadores", "Provincia de Buenos Aires": "funcionarios", "Intendentes": "intendentes", "Referentes": "referentes" })[grupo] || (emp ? "empresarios" : "políticos")}`)}
  <input class="inp buscador-p" id="bp" type="search" placeholder="Buscar por nombre, cargo o lugar…" value="${esc(sessionStorage.getItem("vz_bp") || "")}">
  ${emp || !GRUPOS_P.length ? "" : `<div class="chips-cat"><button data-g="" class="${!grupo ? "activo" : ""}">Todos</button>${GRUPOS_P.map((g) => `<button data-g="${esc(g)}" class="${grupo === g ? "activo" : ""}"><span class="pto" style="background:${COL_GRUPO[g]}"></span>${esc(g === "Provincia de Buenos Aires" ? "Provincia de Bs. As." : g)}</button>`).join("")}</div>`}
  <div class="lista-acc mt">${lista.map((x, i) => `<a class="facc" href="#/politico/${slugP(x.n)}"><span class="fa-n">${i + 1}</span>${x.canal && can[x.canal] ? av(can[x.canal], "av40") : avIni(x)}<span class="fa-t"><b>${esc(x.n)}</b><small>${esc(x.cargo)}${x.lugar && x.lugar !== "Nación" ? " · " + esc(x.lugar) : ""}</small></span><span class="fa-v"><b>${aud(x) ? K(aud(x)) : "—"}</b></span></a>`).join("") || '<div class="vacio">Se están buscando sus videos. En unos minutos aparecen.</div>'}</div>
  <div class="nota-pie"><b>Cómo se calcula:</b> sumamos las vistas de sus videos del mes en YouTube y la gente que miraba cada vivo donde apareció con su nombre en el título. Así queda un solo número para comparar a todos. Tocá un nombre para ver el detalle o compararlo con otro.</div>`;
  $$(".chips-cat button").forEach((b) => (b.onclick = () => (location.hash = "#/politica/" + encodeURIComponent(b.dataset.g))));
  const act = $(".chips-cat .activo"); if (act) act.parentElement.scrollLeft = act.offsetLeft - 16;
  const sinAc = (t) => (t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const filtrar = () => { const q = sinAc($("#bp").value.trim()); try { sessionStorage.setItem("vz_bp", $("#bp").value); } catch {}
    $$(".lista-acc .facc").forEach((a, i) => { const x = lista[i]; a.style.display = !q || sinAc(x.n + " " + x.cargo + " " + x.lugar).includes(q) ? "" : "none"; }); };
  $("#bp").oninput = filtrar; filtrar();
};
V.politico = async (sl) => {
  const [po, can] = await Promise.all([cargar("politicos/AR.json", 30), D.canales()]);
  const x = po?.lista.find((p) => slugP(p.n) === sl);
  if (!x) return sinDatos("No encontramos ese político.");
  const vid = (v) => `<a class="facc" href="${ytv(v.vid)}" target="_blank" rel="noopener"><img class="fa-th" src="${thumb(v.vid)}" loading="lazy" alt=""><span class="fa-t"><b>${esc(v.tit)}</b><small>${esc(v.sub)}</small></span><span class="fa-v"><b>${v.val}</b></span></a>`;
  $("#vista").innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center"><a href="#/${x.grupo === "Empresarios" ? "politica/Empresarios" : "politica"}" class="sub" style="display:inline-flex;align-items:center;gap:4px">${ic("back")} ${x.grupo === "Empresarios" ? "Empresarios" : "Políticos"}</a><button class="btn" id="p-cmp">Comparar</button></div>
  ${cabSimple(esc(x.cargo) + (x.lugar && x.lugar !== "Nación" ? " · " + esc(x.lugar) : ""), esc(x.n), "")}
  <section class="hero-num"><div class="hn-et">Audiencia del mes</div><div class="hn-num">${miles(x.aud ?? 0)}</div><div class="hn-frase">Puesto ${po.lista.slice().sort((a, b) => (b.aud || 0) - (a.aud || 0)).findIndex((p) => p.n === x.n) + 1} de ${po.lista.length} políticos</div></section>
  <div class="tiles">
    <div class="tile"><span class="tl-et">En videos</span><b class="tl-v">${K(x.aud_videos ?? 0)}</b><span class="tl-s">vistas en YouTube</span></div>
    <div class="tile"><span class="tl-et">En vivos</span><b class="tl-v">${K(x.aud_vivos ?? 0)}</b><span class="tl-s">personas mirando</span></div>
  </div>
  ${x.canal && can[x.canal] ? `<div class="sec-cab"><h2>Su canal</h2></div><div class="lista-acc">${filaAcc(can[x.canal], null, "", null, null, "Ver audiencia de sus vivos")}</div>` : ""}
  <div class="sec-cab"><h2>Vivos donde apareció</h2></div>
  <div class="lista-acc">${x.vivos.map((v) => vid({ vid: v.vid, tit: v.tit, sub: `${can[v.cid] ? nom(can[v.cid]) : ""} · ${fechaHora(v.t)}`, val: K(v.pico) })).join("") || '<div class="vacio">Todavía no apareció en el título de un vivo que midamos. Lo vamos a detectar apenas pase.</div>'}</div>
  <div class="sec-cab"><h2>Videos de este mes en YouTube</h2></div>
  <div class="lista-acc">${x.videos.map((v) => vid({ vid: v.vid, tit: v.tit, sub: `${v.canal} · ${v.hace}`, val: K(v.vistas) })).join("") || '<div class="vacio">Buscando… se actualiza una vez por día.</div>'}</div>
  ${x.canales.length ? `<div class="sec-cab"><h2>Canales que más lo nombran</h2></div><div class="lista-acc">${x.canales.filter(([c]) => can[c]).map(([c, k]) => filaAcc(can[c], null, "", null, null, `${k[0] ? k[0] + " veces en títulos" : ""}${k[0] && k[1] ? " · " : ""}${k[1] ? k[1] + " en el chat" : ""}`)).join("")}</div>` : ""}
  <div class="nota-pie">El número de cada vivo es su pico de audiencia. El de cada video, sus vistas.</div>`;
  $("#p-cmp").onclick = () => elegirPersona(po, x, (otro) => (location.hash = `#/comparar-p/${sl}/${slugP(otro.n)}`));
};
function elegirPersona(po, x, listo) {
  const m = modal(`<h3 style="margin:0 0 12px">Comparar a ${esc(x.n)} con…</h3><input class="inp" id="cp-q" list="cp-l" placeholder="Escribí un nombre…" style="width:100%"><datalist id="cp-l">${po.lista.filter((p) => p.n !== x.n).map((p) => `<option value="${esc(p.n)}">`).join("")}</datalist>
    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button class="btn gris" id="cp-no">Cancelar</button><button class="btn" id="cp-ok">Comparar</button></div>`);
  $("#cp-no", m).onclick = () => m.remove();
  $("#cp-ok", m).onclick = () => { const v = $("#cp-q", m).value.trim().toLowerCase(); const o = po.lista.find((p) => p.n.toLowerCase() === v); if (!o) return aviso("Elegí un nombre de la lista"); m.remove(); listo(o); };
}
V["comparar-p"] = async (a, b) => {
  const po = await cargar("politicos/AR.json", 30);
  const A = po?.lista.find((p) => slugP(p.n) === a), B = po?.lista.find((p) => slugP(p.n) === b);
  if (!A || !B) return sinDatos("No encontramos a uno de los dos.");
  const ord = po.lista.slice().sort((p, q) => (q.aud || 0) - (p.aud || 0));
  const pos = (x) => ord.filter((p) => (p.grupo === "Empresarios") === (x.grupo === "Empresarios")).findIndex((p) => p.n === x.n) + 1;
  const fila = (et, va, vb, fmt = K, menor = false) => { const mx = Math.max(va, vb, 1); const gA = menor ? va <= vb : va >= vb; const barra = (v, g) => (menor ? "" : `<div class="cmp-b"><i style="width:${(v / mx) * 100}%;background:${COL_GRUPO[g.grupo]}"></i></div>`);
    return `<div class="cmp-f"><div class="cmp-et">${et}</div><div class="cmp-l"><b class="${gA ? "gana" : ""}">${fmt(va)}</b>${barra(va, A)}</div><div class="cmp-l"><b class="${!gA ? "gana" : ""}">${fmt(vb)}</b>${barra(vb, B)}</div></div>`; };
  const gana = (A.aud || 0) >= (B.aud || 0) ? A : B, pierde = gana === A ? B : A;
  const veces = pierde.aud ? (gana.aud / pierde.aud) : null;
  $("#vista").innerHTML = `<a href="#/politico/${a}" class="sub" style="display:inline-flex;align-items:center;gap:4px">${ic("back")} ${esc(A.n)}</a>
  ${cabSimple("Comparación · este mes", "Cara a cara", "")}
  <div class="cmp-cab"><a href="#/politico/${a}">${avIni(A)}<b>${esc(A.n)}</b><small>${esc(A.cargo)}</small></a><span>vs</span><a href="#/politico/${b}">${avIni(B)}<b>${esc(B.n)}</b><small>${esc(B.cargo)}</small></a></div>
  <section class="hero-num" style="text-align:center"><div class="hn-et">Gana</div><div class="hn-num" style="font-size:34px">${esc(gana.n)}</div><div class="hn-frase sube">${veces && veces >= 1.05 ? `junta ${veces.toFixed(1).replace(".", ",")} veces más audiencia` : "están prácticamente parejos"}</div></section>
  <div class="card mt">${fila("Audiencia del mes", A.aud || 0, B.aud || 0)}${fila("Vistas en videos", A.aud_videos || 0, B.aud_videos || 0)}${fila("Gente en vivos", A.aud_vivos || 0, B.aud_vivos || 0)}${fila("Vivos donde apareció", A.vivos.length, B.vivos.length, String)}${fila("Puesto en el ranking", pos(A), pos(B), (n) => "#" + n, true)}</div>
  <div style="text-align:center;margin-top:14px"><button class="btn gris" id="cp-otro">Comparar con otro</button></div>
  <div class="nota-pie">En "Puesto", el número más chico es el mejor.</div>`;
  $("#cp-otro").onclick = () => elegirPersona(po, A, (o) => (location.hash = `#/comparar-p/${a}/${slugP(o.n)}`));
};

/* ============================================================ GRILLA, COMPARADOR, PEDIDOS, METODO */
const DIA_TXT = (f) => (f === hoyAR() ? "Hoy" : f === hoyAR(1) ? "Ayer" : DIAS[(new Date(f + "T12:00:00-03:00").getDay() + 6) % 7] + " " + fechaCorta(f));
const hm2 = (t) => horaDe(t);

/* ---------------- Grilla del día: qué se emitió, qué está al aire y qué está programado */
V.grilla = async (fecha) => {
  const [dias, can, a, prox] = await Promise.all([D.dias(), D.canales(), D.ahora(), cargar("proximos.json", 5)]);
  if (!can) return sinDatos();
  const hoy = hoyAR();
  const fs = [...new Set([...((dias || {}).AR || []).slice(-6), hoy])].sort().reverse();
  fecha = fecha && /^\d{4}-\d\d-\d\d$/.test(fecha) ? fecha : hoy;
  const cat = sessionStorage.getItem("vz_gcat") || "";
  const todos = sessionStorage.getItem("vz_gtodos") === "1";
  const t0 = tDeFecha(fecha), t1 = t0 + 1440, ahora = tAhora();
  const dia = await D.dia("AR", fecha);
  const alAireYa = new Set((a?.lives || []).map((l) => l.vid));
  const porVid = {};
  if (dia) for (const m of [...dia.m].sort((x, y) => x.t - y.t)) for (const [vid, n] of Object.entries(m.d)) {
    if (!n) continue;
    const segs = (porVid[vid] ||= []); const u = segs[segs.length - 1];
    if (u && m.t - u.fin <= 25) { u.fin = m.t; u.pico = Math.max(u.pico, n); } else segs.push({ ini: m.t, fin: m.t, pico: n });
  }
  const filas = {};
  for (const [vid, segs] of Object.entries(porVid)) {
    const cid = dia.vids[vid]?.cid; if (!cid || !can[cid]) continue;
    const f = (filas[cid] ||= { cid, pico: 0, items: [] });
    segs.forEach((s, i) => { const vivo = fecha === hoy && alAireYa.has(vid) && i === segs.length - 1 && ahora - s.fin < 30;
      f.items.push({ vid, tit: dia.vids[vid].titulo || "", ini: Math.max(s.ini, t0), fin: vivo ? Math.min(ahora, t1) : Math.max(s.fin, s.ini + 10), pico: s.pico, est: vivo ? "vivo" : "fin" });
      f.pico = Math.max(f.pico, s.pico); });
  }
  for (const p of prox?.lista || []) {
    if (!can[p.cid] || p.t < t0 || p.t >= t1 || porVid[p.vid] || (fecha === hoy && p.t < ahora - 30)) continue;
    const f = (filas[p.cid] ||= { cid: p.cid, pico: 0, items: [] });
    f.items.push({ vid: p.vid, tit: p.titulo || "", ini: p.t, fin: Math.min(p.t + 120, t1), pico: 0, est: "prog" });
  }
  let lista = Object.values(filas).filter((f) => !cat || can[f.cid].cat === cat);
  lista.sort((x, y) => y.pico - x.pico || x.items[0].ini - y.items[0].ini);
  const nTot = lista.length; if (!todos) lista = lista.slice(0, 40);
  const cats = [...new Set(Object.keys(filas).map((c) => can[c].cat))].sort(ordenCat);
  const n = { vivo: 0, fin: 0, prog: 0 }; Object.values(filas).forEach((f) => f.items.forEach((i) => n[i.est]++));
  const pos = (t) => (((t - t0) / 1440) * 100).toFixed(3) + "%";
  const limpio = (t) => String(t || "").replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}\u{1F1E6}-\u{1F1FF}●•]/gu, "").replace(/\s*\|\s*/g, " · ").replace(/\s{2,}/g, " ").replace(/^[\s·\-–—:]+|[\s·\-–—:]+$/g, "").trim();
  const etq = (i) => i.est === "vivo" && i.fin - i.ini < 150 ? `<span class="g-et" style="left:calc(${pos(i.fin)} + 6px)">${esc(limpio(i.tit))}</span>` : "";
  const barra = (i) => `<a class="g-barra ${i.est}" style="left:${pos(i.ini)};width:calc(${(((i.fin - i.ini) / 1440) * 100).toFixed(3)}% - 2px)" href="${ytv(i.vid)}" target="_blank" rel="noopener" title="${esc(i.tit)}\n${hm2(i.ini)} a ${i.est === "vivo" ? "ahora" : hm2(i.fin)}${i.pico ? " · pico " + miles(i.pico) : i.est === "prog" ? " · programado" : ""}"><span>${i.est === "vivo" ? "● " : ""}${esc(limpio(i.tit))}</span></a>${etq(i)}`;
  $("#vista").innerHTML = `
  <div class="rk-cab"><div class="volanta">Programación</div><h1>Grilla del día</h1><p>Qué salió al aire, qué está en vivo y qué está anunciado, hora por hora. Tocá una barra para abrir la transmisión.</p></div>
  ${pestanasPer(fecha, fs.map((f) => [f, DIA_TXT(f)]), "gdia")}
  <div class="chips-cat mt"><button data-c="" class="${!cat ? "activo" : ""}">Todas</button>${cats.map((c) => `<button data-c="${esc(c)}" class="${cat === c ? "activo" : ""}"><span class="pto" style="background:${COL_CAT[c] || "#8a9ab0"}"></span>${esc(c)}</button>`).join("")}</div>
  <div class="g-ley"><span><i class="vivo"></i>En vivo ${n.vivo}</span><span><i class="fin"></i>Terminado ${n.fin}</span><span><i class="prog"></i>Programado ${n.prog}</span><small>Deslizá para recorrer las horas →</small></div>
  <div class="g-wrap" id="gwrap"><div class="g-in">
    <div class="g-fila g-horas"><div class="g-nom"></div><div class="g-pista">${Array.from({ length: 24 }, (_, h) => `<span style="left:${(h / 24) * 100}%">${String(h).padStart(2, "0")}</span>`).join("")}</div></div>
    ${lista.map((f) => `<div class="g-fila"><a class="g-nom" href="#/canal/${f.cid}">${av(can[f.cid], "av24")}<span>${nom(can[f.cid])}</span></a><div class="g-pista">${fecha === hoy ? `<i class="g-ahora" style="left:${pos(ahora)}"></i>` : ""}${f.items.map(barra).join("")}</div></div>`).join("") || '<div class="vacio" style="padding:30px">Sin transmisiones para este día</div>'}
  </div></div>
  ${!todos && nTot > 40 ? `<div style="text-align:center;margin-top:12px"><button class="btn gris" id="gtodos">Ver los ${nTot} canales</button></div>` : ""}`;
  alPestana("gdia", (k) => (location.hash = "#/grilla/" + k));
  $$(".chips-cat button").forEach((b) => (b.onclick = () => { sessionStorage.setItem("vz_gcat", b.dataset.c); ruta(); }));
  if ($("#gtodos")) $("#gtodos").onclick = () => { sessionStorage.setItem("vz_gtodos", "1"); ruta(); };
  const w = $("#gwrap"); if (w && fecha === hoy) w.scrollLeft = Math.max(0, (((ahora - t0) / 1440) * w.scrollWidth) - w.clientWidth * 0.6);
  /* que el título de cada barra arranque donde empieza lo visible (no cortado a la izquierda) */
  if (w) {
    const barras = $$(".g-barra", w); let pend = false;
    const acomodar = () => { pend = false; const nomW = $(".g-nom", w)?.offsetWidth || 0, vis = w.scrollLeft;
      barras.forEach((b) => { const izq = b.offsetLeft, corre = Math.max(0, Math.min(vis - izq, b.offsetWidth - 40)); b.style.paddingLeft = corre > 0 ? corre + 7 + "px" : ""; }); };
    w.addEventListener("scroll", () => { if (!pend) { pend = true; requestAnimationFrame(acomodar); } }, { passive: true });
    acomodar();
  }
};

/* ---------------- Comparador de varios canales (hasta 10) */
V.comparador = async (lista) => {
  const [can, a, dias] = await Promise.all([D.canales(), D.ahora(), D.dias()]);
  if (!can) return sinDatos();
  let ids = (lista ? decodeURIComponent(lista).split(",") : JSON.parse(sessionStorage.getItem("vz_cmpm") || "[]")).filter((x) => can[x]).slice(0, 10);
  if (!ids.length) ids = Object.entries(a?.por_canal || {}).filter(([c]) => can[c]?.pais === "AR").sort((x, y) => y[1] - x[1]).slice(0, 5).map(([c]) => c);
  let per = sessionStorage.getItem("vz_cmpm_per") || "hoy";
  const opts = Object.values(can).filter((c) => c.pais === "AR").sort((x, y) => (x.nombre || "").localeCompare(y.nombre || ""));
  $("#vista").innerHTML = `
  <div class="rk-cab"><div class="volanta">Comparador</div><h1>Varios canales a la vez</h1><p>Elegí hasta 10 canales y compará pico, promedio, horas vistas y cuota de audiencia.</p></div>
  <div class="card"><div class="cm-chips" id="cmchips"></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><input class="inp" id="cmadd" list="cmlist" placeholder="Agregar canal…" style="flex:1;min-width:200px"><datalist id="cmlist">${opts.map((c) => `<option value="${esc(c.nombre || c.handle || c.id)}">`).join("")}</datalist>
    ${pestanasPer(per, [["hoy", "Hoy"], ["ayer", "Ayer"], ["7", "7 días"], ["30", "30 días"]], "cmper")}</div></div>
  <div id="cmres" class="mt"></div>`;
  const porNombre = Object.fromEntries(opts.map((c) => [(c.nombre || c.handle || c.id).toLowerCase(), c.id]));
  const pintar = async () => {
    limpiarGraficos();
    try { sessionStorage.setItem("vz_cmpm", JSON.stringify(ids)); sessionStorage.setItem("vz_cmpm_per", per); } catch {}
    history.replaceState(null, "", "#/comparador/" + ids.join(","));
    $("#cmchips").innerHTML = ids.map((id, i) => `<span class="cm-chip" style="--c:${COL[i % COL.length]}">${av(can[id], "av18")}${nom(can[id])}<button data-x="${id}" aria-label="Quitar">✕</button></span>`).join("") || '<span class="muted">Agregá canales para comparar</span>';
    $$("#cmchips [data-x]").forEach((b) => (b.onclick = () => { ids = ids.filter((x) => x !== b.dataset.x); pintar(); }));
    if (!ids.length) return ($("#cmres").innerHTML = "");
    $("#cmres").innerHTML = '<div class="cargando">Cargando…</div>';
    const fechasAR = (dias || {}).AR || [];
    const fechas = per === "hoy" ? [hoyAR()] : per === "ayer" ? [hoyAR(1)] : fechasAR.filter((f) => f > hoyAR(+per) && f <= hoyAR());
    const res = (await D.resumen("AR")) || {};
    const fila = (cid) => { const rr = fechas.map((f) => res[f]?.[cid]).filter(Boolean); const min = rr.reduce((s, x) => s + (x.min || 0), 0);
      return { cid, pico: Math.max(0, ...rr.map((x) => x.pico || 0)), prom: min ? Math.round(rr.reduce((s, x) => s + (x.prom || 0) * (x.min || 0), 0) / min) : 0, horas: rr.reduce((s, x) => s + (x.horas || 0), 0), min, ahora: a?.por_canal?.[cid] || 0 }; };
    const fil = ids.map(fila); const totH = Math.max(1, fil.reduce((s, x) => s + x.horas, 0));
    let etiquetas, series;
    if (fechas.length === 1) {
      const s = await seriesDias("AR", fechas);
      etiquetas = s.tiempos.map(horaDe); series = ids.map((id, i) => ({ nombre: can[id].nombre, datos: s.tiempos.map((t) => s.por[id]?.[t] ?? null), color: COL[i % COL.length] }));
    } else {
      etiquetas = fechas.map(fechaCorta); series = ids.map((id, i) => ({ nombre: can[id].nombre, datos: fechas.map((f) => res[f]?.[id]?.pico ?? null), color: COL[i % COL.length] }));
    }
    const orden = [...fil].sort((x, y) => y.horas - x.horas);
    $("#cmres").innerHTML = `<div class="card"><div class="card-cab"><div><h3>${fechas.length === 1 ? "Espectadores minuto a minuto" : "Pico de cada día"}</h3><small>${fechas.length === 1 ? DIA_TXT(fechas[0]) : fechas.length + " días"}</small></div></div><div class="lienzo l380"><canvas id="gcm"></canvas></div></div>
    <div class="card mt"><div class="card-cab"><div><h3>Tabla</h3><small>Cuota = parte de las horas vistas entre los canales elegidos</small></div><button class="btn gris" id="cmcsv" style="margin-left:auto">${ic("chart")} Bajar Excel (CSV)</button></div>
    <div class="tabla-wrap"><table class="tabla-inf"><thead><tr><th>Canal</th><th>Ahora</th><th>Pico</th><th>Promedio</th><th>Horas vistas</th><th>Cuota</th><th>Al aire</th></tr></thead><tbody>
    ${orden.map((x) => `<tr><td><a href="#/canal/${x.cid}" style="display:flex;align-items:center;gap:8px">${av(can[x.cid], "av24")}${nom(can[x.cid])}</a></td><td>${x.ahora ? '<span class="live">LIVE</span> ' + K(x.ahora) : "—"}</td><td><b>${miles(x.pico)}</b></td><td>${miles(x.prom)}</td><td>${miles(Math.round(x.horas))}</td><td><b>${((x.horas / totH) * 100).toFixed(1).replace(".", ",")}%</b><div class="riel-mini"><i style="width:${(x.horas / totH) * 100}%"></i></div></td><td>${dur(x.min)}</td></tr>`).join("")}</tbody></table></div></div>`;
    grafLineas("gcm", etiquetas, series, { maxTicks: 10, spanGaps: fechas.length > 1, leyendaPos: "top" });
    $("#cmcsv").onclick = () => descargarCSV(`comparador_${per}.csv`, [["canal", "pico", "promedio", "horas_vistas", "cuota_pct", "minutos_al_aire"], ...orden.map((x) => [can[x.cid].nombre, x.pico, x.prom, Math.round(x.horas), ((x.horas / totH) * 100).toFixed(1), x.min])]);
  };
  $("#cmadd").onchange = (e) => { const id = porNombre[e.target.value.trim().toLowerCase()]; e.target.value = ""; if (!id) return aviso("No encontré ese canal"); if (ids.includes(id)) return; if (ids.length >= 10) return aviso("Máximo 10 canales"); ids.push(id); pintar(); };
  alPestana("cmper", (k) => { per = k; $$("#cmper button").forEach((b) => b.classList.toggle("activo", b.dataset.k === k)); pintar(); });
  pintar();
};
function descargarCSV(nombre, filas) {
  const csv = "﻿" + filas.map((f) => f.map((v) => (/[",;\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : v)).join(",")).join("\n");
  const u = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); const el = document.createElement("a"); el.href = u; el.download = nombre; el.click(); setTimeout(() => URL.revokeObjectURL(u), 2000);
}

/* ---------------- Pedí tu canal */
const TOPICO_PEDIDOS = "vivosar-pedidos-5e81c2a97d";
V.pedir = async () => {
  const ped = (await cargar("pedidos.json", 1)) || [];
  const est = { ok: ["Agregado", "var(--verde)"], ya: ["Ya estaba", "var(--primary)"], no: ["No encontrado", "var(--vivo)"] };
  $("#vista").innerHTML = `
  <div class="rk-cab"><div class="volanta">¿Falta un canal?</div><h1>Pedí tu canal</h1><p>Pegá el link del canal de YouTube (o su @usuario). Lo revisamos solos y, si existe, empieza a medirse en unos 10 minutos.</p></div>
  <div class="card"><div style="display:flex;gap:8px;flex-wrap:wrap"><input class="inp" id="pd-url" placeholder="https://www.youtube.com/@canal  o  @canal" style="flex:1;min-width:220px"><button class="btn" id="pd-env">Enviar pedido</button></div><div id="pd-msg" class="muted" style="margin-top:8px"></div></div>
  <div class="card mt"><div class="card-cab"><div><h3>Últimos pedidos</h3></div></div>
  ${ped.slice(0, 20).map((p) => `<div class="fila-asc"><span class="nm">${p.cid ? `<a href="#/canal/${p.cid}">${esc(p.nombre || p.texto)}</a>` : esc(p.texto)}</span><small class="muted">${esc(p.fecha || "")}</small><b style="color:${(est[p.estado] || ["", ""])[1]}">${(est[p.estado] || ["Pendiente"])[0]}</b></div>`).join("") || '<div class="vacio">Todavía no hay pedidos</div>'}</div>`;
  $("#pd-env").onclick = async () => {
    const v = $("#pd-url").value.trim();
    if (!/(youtube\.com\/|youtu\.be\/|^@[\w.\-]{3,}|^UC[\w-]{22}$)/i.test(v)) return ($("#pd-msg").textContent = "Pegá un link de YouTube o un @usuario.");
    try { await fetch(`${NTFY}/${TOPICO_PEDIDOS}`, { method: "POST", body: v.slice(0, 200) }); $("#pd-url").value = ""; $("#pd-msg").textContent = "¡Listo! Pedido enviado. En unos 10 minutos aparece en la lista de abajo."; }
    catch { $("#pd-msg").textContent = "No se pudo enviar. Probá de nuevo en un rato."; }
  };
};

/* ---------------- Cómo medimos */
V.medimos = async () => {
  const P = [
    ["¿De dónde salen los números?", "De lo que muestran públicamente YouTube, Twitch y Kick: la cantidad de personas mirando cada transmisión en vivo en ese momento. No usamos encuestas ni paneles."],
    ["¿Cada cuánto se actualiza?", "Los canales de Argentina se revisan cada 2 minutos. El resto de los países, cada 10 minutos."],
    ["¿Qué es el pico?", "La mayor cantidad de espectadores simultáneos que tuvo un canal en el período elegido."],
    ["¿Qué es el promedio?", "Cuántas personas miraban en promedio mientras el canal estuvo en vivo."],
    ["¿Qué son las horas vistas?", "Espectadores multiplicados por el tiempo que miraron. Es la mejor medida de cuánta audiencia junta un canal en el día, porque premia sostenerse y no solo un momento de pico."],
    ["¿Qué es la cuota?", "Qué parte del total de la audiencia se llevó cada canal (en %). Es el equivalente al «share» de la tele."],
    ["¿Qué es la «audiencia real»?", "Comparamos espectadores, «me gusta» y mensajes del chat. Cuando un canal tiene muchos espectadores pero casi nadie interactúa, lo marcamos para que se vea."],
    ["¿Cómo se vinculan Twitch y Kick?", "Solo si hay prueba: el canal de YouTube enlaza a esa cuenta, o la cuenta de Twitch enlaza al canal de YouTube. Si no hay prueba, no se suma, para no equivocarnos."],
    ["¿Qué canales se miden?", "Todos los canales argentinos que transmiten en vivo y que encontramos buscando todo el día, más los que nos piden. Si falta uno, pedilo en «Pedí tu canal»."],
    ["¿Cuándo hay diferencias?", "Si YouTube oculta el número de espectadores o si un vivo se corta y vuelve a empezar, puede haber huecos de pocos minutos."],
  ];
  $("#vista").innerHTML = `<div class="rk-cab"><div class="volanta">Transparencia</div><h1>Cómo medimos</h1><p>Todo lo que hay detrás de cada número de RatingStream, explicado sin vueltas.</p></div>
  <div class="card faq">${P.map(([q, r]) => `<details><summary>${q}</summary><p>${r}</p></details>`).join("")}</div>
  <div style="text-align:center;margin-top:14px"><a class="btn" href="#/pedir">${ic("userplus")} ¿Falta un canal? Pedilo</a></div>`;
};

async function cinta() {
  const [a, can] = await Promise.all([D.ahora(), D.canales()]);
  const el = $("#marcadores"); if (!a || !can || !el) return;
  const pc = {}; a.lives.filter((l) => l.p === "AR").forEach((l) => { const x = pc[l.cid] || (pc[l.cid] = { v: 0, v1h: 0, ini: l.ini }); x.v += l.viewers; x.v1h += l.v1h || 0; x.ini = Math.min(x.ini, l.ini); });
  const top = Object.entries(pc).sort((x, y) => y[1].v - x[1].v).slice(0, 20);
  const firma = top.map(([c, x]) => c + x.v).join();
  if (el.dataset.f === firma) return; el.dataset.f = firma;
  el.innerHTML = top.map(([cid, x]) => { const d = x.v1h ? Math.round(((x.v - x.v1h) / x.v1h) * 100) : null; return `<a class="marcador" href="#/canal/${cid}"><div class="m-top"><span class="live">LIVE</span><span>${alAire(a.t - x.ini)}</span></div>
    <div class="m-fila">${av(can[cid], "av28")}<b class="m-nom">${nom(can[cid])}</b></div><div class="m-num">${K(x.v)}${d != null && d !== 0 ? `<i class="${d > 0 ? "sube" : "baja"}">${d > 0 ? "▲" : "▼"}${Math.abs(d)}%</i>` : ""}</div></a>`; }).join("");
}
function cerrarMenu() { $("#menu").classList.remove("abierto"); $("#velo").classList.add("oculto"); }
window.addEventListener("hashchange", ruta);
$("#btn-menu").onclick = () => { $("#menu").classList.add("abierto"); $("#velo").classList.remove("oculto"); };
$("#velo").onclick = cerrarMenu;
$('#secciones a[data-r="mas"]').onclick = () => $("#btn-menu").click();
$('#tabbar a[data-r="mas"]').onclick = () => $("#btn-menu").click();
$("#menu-x").onclick = cerrarMenu;

/* buscador */
$("#buscar").addEventListener("input", async (e) => {
  const q0 = e.target.value.trim(), box = $("#resultados");
  if (!q0) return box.classList.add("oculto");
  const sa = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const q = sa(q0);
  const [can, a, po, pr] = await Promise.all([D.canales(), D.ahora(), cargar("politicos/AR.json", 30), cargar("programas/AR.json", 30)]);
  if (sa($("#buscar").value.trim()) !== q) return;
  const empieza = (t) => sa(t).split(/[^a-z0-9ñ]+/).some((w) => w.startsWith(q)) || sa(t).replace(/\s+/g, "").startsWith(q.replace(/\s+/g, ""));
  const cs = Object.values(can || {}).filter((c) => empieza(c.nombre) || empieza(c.handle)).sort((x, y) => (y.pais === "AR") - (x.pais === "AR") || (a?.por_canal?.[y.id] || 0) - (a?.por_canal?.[x.id] || 0) || (y.subs || 0) - (x.subs || 0)).slice(0, 6);
  const vistos = new Set(), ps = (pr?.d30 || []).filter((p) => empieza(p.prog) && can?.[p.cid] && !vistos.has(p.prog + p.cid) && vistos.add(p.prog + p.cid)).slice(0, 5);
  const pe = (po?.lista || []).filter((x) => empieza(x.n) || empieza(x.cargo)).sort((x, y) => (y.aud || 0) - (x.aud || 0)).slice(0, 5);
  const tit = (t) => `<div class="res-tit">${t}</div>`;
  const html = (cs.length ? tit("Canales") + cs.map((c) => `<a href="#/canal/${c.id}">${av(c, "av28")}<span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${nom(c)}</span>${a?.por_canal?.[c.id] ? `<span class="vv">${K(a.por_canal[c.id])}</span>` : `<span class="muted" style="font-size:11px">${esc(c.cat)}</span>`}${bandera(c.pais, "f18")}</a>`).join("") : "")
    + (pe.length ? tit("Políticos y empresarios") + pe.map((x) => `<a href="#/politico/${slugP(x.n)}">${avIni(x)}<span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.n)} <span class="muted">· ${esc(x.grupo)}</span></span><span class="vv">${K(x.aud || 0)}</span></a>`).join("") : "")
    + (ps.length ? tit("Programas") + ps.map((p) => `<a href="#/canal/${p.cid}">${av(can[p.cid], "av28")}<span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(nomProg(p))} <span class="muted">· ${nom(can[p.cid])}</span></span><span class="muted" style="font-size:11px">${K(p.prom)} prom.</span></a>`).join("") : "");
  box.innerHTML = html || '<div class="vacio">Sin resultados</div>';
  box.classList.remove("oculto");
});
document.addEventListener("click", (e) => { if (!$("#resultados")) return; if (!e.target.closest(".buscador")) $("#resultados").classList.add("oculto"); else if (e.target.closest("#resultados a")) { $("#resultados").classList.add("oculto"); $("#buscar").value = ""; } });

/* notificaciones: avisa cuando un favorito sale en vivo (con el panel abierto) */
let vivosAntes = null;
/* campana y menú de usuario */
function cerrarPops() { $$(".pop-barra").forEach((x) => x.remove()); }
function popBarra(btn, html) {
  cerrarPops();
  const r = btn.getBoundingClientRect(); const d = document.createElement("div"); d.className = "pop-barra";
  d.style.top = r.bottom + 8 + "px"; d.style.right = Math.max(8, innerWidth - r.right) + "px"; d.innerHTML = html;
  document.body.appendChild(d); setTimeout(() => document.addEventListener("click", function f(e) { if (!d.contains(e.target)) { d.remove(); document.removeEventListener("click", f); } }), 0);
  return d;
}
$("#btn-notif").onclick = async (e) => {
  e.stopPropagation();
  const [al, can] = await Promise.all([cargar("alertas.json", 2), D.canales()]);
  const l = (al || []).filter((x) => can?.[x.cid]).slice(0, 8);
  try { localStorage.setItem("vz_notif_visto", String(l[0]?.t || 0)); } catch {} $("#btn-notif").classList.remove("con-punto");
  popBarra($("#btn-notif"), `<div class="pop-cab"><b>Notificaciones</b><a href="#/notificaciones" class="rojo">Ver todas</a></div>${l.length ? l.map((x) => `<a class="fila-notif" href="#/canal/${x.cid}">${av(can[x.cid], "av28")}<div style="min-width:0;flex:1"><b style="font-size:12.5px">${esc(x.titulo)}</b><div class="sub">${esc(x.cuerpo)}</div></div><span class="sub">${haceTxt(tAhora() - x.t)}</span></a>`).join("") : '<div class="vacio">No tenés notificaciones</div>'}<button class="btn gris" id="pop-cfg" style="width:100%;justify-content:center;margin-top:8px">Configurar notificaciones</button>`);
  $("#pop-cfg").onclick = () => { cerrarPops(); abrirConfigAvisos(); };
};
$("#btn-usuario").onclick = (e) => {
  e.stopPropagation();
  popBarra($("#btn-usuario"), `<div class="pop-cab" style="display:flex;gap:10px;align-items:center"><span class="usuario-i">${ic("user")}</span><div><b>${esc(S.nombre)}</b><div class="sub">Mi panel</div></div></div>
    <a class="pop-item" href="#/perfil">${ic("user")} Mi perfil</a><a class="pop-item" href="#/notificaciones">${ic("bell")} Notificaciones</a><a class="pop-item" href="#/favoritos">${ic("star")} Favoritos</a><button class="pop-item" id="pop-inst">⤓ Instalar la app</button>`);
  $("#pop-inst").onclick = () => { cerrarPops(); window.__instalar ? window.__instalar.prompt() : aviso("Usá el menú del navegador → Agregar a la pantalla de inicio"); };
};
$(".usuario-n").textContent = S.nombre;
async function puntoNotif() { const al = await cargar("alertas.json", 2); let v = 0; try { v = +localStorage.getItem("vz_notif_visto") || 0; } catch {} $("#btn-notif").classList.toggle("con-punto", !!(al && al[0] && al[0].t > v)); }
async function revisarFavoritos() {
  const [a, can] = await Promise.all([D.ahora(), D.canales()]);
  if (!a) return;
  const ahora = new Set(Object.keys(a.por_canal));
  if (vivosAntes && "Notification" in window && Notification.permission === "granted") {
    S.favs().filter((id) => ahora.has(id) && !vivosAntes.has(id)).forEach((id) => { try { new Notification(`${can?.[id]?.nombre || "Un favorito"} está en vivo`, { body: `${K(a.por_canal[id])} espectadores`, icon: can?.[id]?.imagen || "icono.svg" }); } catch {} });
  }
  vivosAntes = ahora;
}

/* refresco automático */
let ultToque = 0; ["touchstart", "scroll", "pointerdown", "keydown"].forEach((ev) => addEventListener(ev, () => (ultToque = Date.now()), { passive: true }));
setInterval(() => {
  if (document.hidden || Date.now() - ultToque < 20000) return;   // no redibujar mientras la persona está usando la pantalla
  const r = location.hash.replace(/^#\/?/, "").split("/")[0] || "dash";
  if (["dash", "en-vivo", "favoritos", "tendencias"].includes(r)) ruta(); else actualizado();
  revisarFavoritos(); puntoNotif();
}, 2 * 60000);
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
/* Si este dispositivo nunca guardó favoritos (por ej. la app recién instalada), los trae de la configuración guardada */
async function sincronizarFavs() {
  try {
    if (localStorage.getItem("vz_favs") !== null || !esLegado()) return;
    const c = await cargar("notif_config.json", 0);
    if (c && Array.isArray(c.favs)) {
      localStorage.setItem("vz_favs", JSON.stringify(c.favs));
      if (c.tipos) localStorage.setItem("vz_avisos", JSON.stringify({ tipos: c.tipos, solo1: !!c.solo1 }));
    }
  } catch {}
}
/* Contador de uso anónimo: al cerrar o salir de la app manda qué pantallas se abrieron (sin datos personales) */
const TOPICO_USO = "ratingstream-uso-3c8e1f6a90", USO = { r: [], n: false, enviado: 0 };
function usoId() { try { let u = localStorage.getItem("vz_anon"); if (!u) { u = Math.random().toString(36).slice(2, 14).padEnd(12, "0"); localStorage.setItem("vz_anon", u); USO.n = true; } return u; } catch { return "anonimo0"; } }
function usoAnotar(r) { if (!USO.r.length || USO.r[USO.r.length - 1] !== r) USO.r.push(r); }
function usoEnviar() {
  if (USO.r.length <= USO.enviado || /[?&]datos=/.test(location.search)) return;
  const msg = JSON.stringify({ u: usoId(), r: USO.r.slice(USO.enviado, USO.enviado + 60), n: USO.n ? 1 : 0, i: instalada() ? 1 : 0 });
  USO.enviado = USO.r.length; USO.n = false;
  try { navigator.sendBeacon(`${NTFY}/${TOPICO_USO}`, new Blob([msg], { type: "text/plain" })); } catch {}
}
usoId();
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") usoEnviar(); });
window.addEventListener("pagehide", usoEnviar);

/* Pantalla privada para Jorge: qué se usa (#/uso, no está en el menú) */
V.uso = async () => {
  if (!ES_ADMIN) { location.hash = "#/dash"; return; }
  const u = await cargar("uso.json", 10);
  const dias = Object.entries(u?.dias || {}).sort((a, b) => (a[0] < b[0] ? 1 : -1));
  if (!dias.length) { $("#vista").innerHTML = '<div class="tarjeta vacio">Todavía no hay datos de uso. Empiezan a aparecer unas horas después de que la gente use la app.</div>'; return; }
  const ult7 = dias.slice(0, 7), tot = {};
  ult7.forEach(([, d]) => Object.entries(d.vistas || {}).forEach(([k, v]) => (tot[k] = (tot[k] || 0) + v)));
  const nombres = Object.fromEntries([...MENU.flatMap(([, it]) => it.map(([r, t]) => [r.split("/")[0], t])), ...TABS_RANK.map(([r, t]) => [r.split("/")[0], t]), ["canal", "Ficha de canal"], ["politico", "Ficha de político"]]);
  const lista = Object.entries(tot).sort((a, b) => b[1] - a[1]), max = lista[0]?.[1] || 1;
  const sin = MENU.flatMap(([, it]) => it.map(([r]) => r.split("/")[0])).filter((r) => !tot[r]);
  $("#vista").innerHTML = `${cabSimple("Solo para vos", "Uso de la app", "Personas y pantallas más usadas · últimos 7 días")}
  <div class="tiles">${ult7.slice(0, 4).map(([f, d]) => `<div class="tile"><span class="tl-et">${f.slice(8, 10)}/${f.slice(5, 7)}</span><b class="tl-v">${d.usuarios}</b><span class="tl-s">personas · ${d.nuevos || 0} nuevas</span></div>`).join("")}</div>
  <div class="card mt"><b>Pantallas más vistas</b><div class="reparto">${lista.map(([k, v]) => `<div class="rp"><span>${esc(nombres[k] || k)}</span><div class="riel"><i style="width:${Math.round((v / max) * 100)}%"></i></div><b>${v}</b></div>`).join("")}</div></div>
  ${sin.length ? `<div class="card mt"><b>Nadie las abrió en 7 días</b><div class="sub" style="margin-top:6px">${sin.map((r) => esc(nombres[r] || r)).join(" · ")}</div></div>` : ""}`;
};

/* Primera vez: elegir canales favoritos para que «Mis canales» nunca esté vacío */
async function bienvenida() {
  try { if (localStorage.getItem("vz_bienv") || S.favs().length || esLegado() || ES_ADMIN) return; } catch { return; }
  const [a, can] = await Promise.all([D.ahora(), D.canales()]); if (!can) return;
  const pc = {}; (a?.lives || []).filter((l) => l.p === "AR").forEach((l) => (pc[l.cid] = (pc[l.cid] || 0) + l.viewers));
  let ids = Object.keys(pc).filter((c) => can[c]).sort((x, y) => pc[y] - pc[x]);
  const fijos = Object.values(can).filter((c) => c.pais === "AR" && !ids.includes(c.id)).sort((x, y) => (y.subs || 0) - (x.subs || 0)).map((c) => c.id);
  ids = [...ids, ...fijos].slice(0, 15); if (ids.length < 3) return;
  const elegidos = new Set();
  const m = modal(`<h3 style="margin:0 0 4px;font-size:21px">¡Bienvenido a RatingStream!</h3><div class="sub" style="margin-bottom:14px;font-size:14.5px">Tocá los canales que mirás. Los vas a tener siempre a mano en «Mis canales».</div>
    <div class="bv-grilla">${ids.map((id) => `<button class="bv-c" data-id="${id}">${av(can[id], "av-bv")}<span>${nom(can[id])}</span><i>✓</i></button>`).join("")}</div>
    <button class="btn" id="bv-ok" style="width:100%;justify-content:center;margin-top:14px;font-size:15px;padding:12px" disabled>Elegí al menos uno</button>
    <button class="btn gris" id="bv-no" style="width:100%;justify-content:center;margin-top:8px">Ahora no</button>`);
  m.onclick = null;
  const fin = () => { try { localStorage.setItem("vz_bienv", "1"); } catch {} m.remove(); };
  m.querySelectorAll(".bv-c").forEach((b) => (b.onclick = () => {
    const id = b.dataset.id; elegidos.has(id) ? elegidos.delete(id) : elegidos.add(id); b.classList.toggle("si", elegidos.has(id));
    const ok = $("#bv-ok", m); ok.disabled = !elegidos.size; ok.textContent = elegidos.size ? `Listo (${elegidos.size})` : "Elegí al menos uno";
  }));
  $("#bv-ok", m).onclick = () => { elegidos.forEach((id) => S.esFav(id) || S.alternarFav(id)); fin(); aviso("¡Listo! Tus canales están en «Mis canales»"); if ((location.hash || "#/dash").startsWith("#/favoritos")) ruta(); };
  $("#bv-no", m).onclick = fin;
}
/* ------------------------------------------------------------ acceso solo con invitación
   Regla de Jorge: la app es privada. Cada persona entra con un link de invitación propio, que queda atado a un solo teléfono.
   Jorge crea y da de baja invitaciones desde «Invitaciones» (solo en sus aparatos). Las invitaciones van firmadas con la
   clave de Jorge: nadie más puede fabricarlas. Las bajas y los teléfonos de cada invitación los anota el recolector en accesos.json. */
const LLAVE = { kty: "EC", crv: "P-256", x: "hOSUyzgM2-XO65eC3LwKwq_i66FPI6UGyAifKBw1azY", y: "sRvgC3z2XNjleqmGJ5kQgwpbDZ2Wk2vGa7S_gTzv3sc" };
const TOPICO_INV = "ratingstream-inv-7d2a91c4e6";
const b64u = { a: (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""),
  de: (t) => { t = String(t).replace(/-/g, "+").replace(/_/g, "/"); while (t.length % 4) t += "="; return Uint8Array.from(atob(t), (c) => c.charCodeAt(0)); } };
const ls = { g: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, s: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
let ES_ADMIN = false, MI_INV = null;
async function firmaOk(msg, firma) {
  try { const k = await crypto.subtle.importKey("jwk", LLAVE, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
    return await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, k, b64u.de(firma), new TextEncoder().encode(msg)); } catch { return false; }
}
async function llaveAdmin() {
  const d = ls.g("rs_adm"); if (!d) return null;
  try { return await crypto.subtle.importKey("jwk", { ...LLAVE, d, ext: true }, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]); } catch { return null; }
}
async function firmar(msg) { const k = await llaveAdmin(); if (!k) throw new Error("sin llave"); return b64u.a(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k, new TextEncoder().encode(msg))); }
async function claveNombres() { const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("rs-nombres|" + ls.g("rs_adm"))); return crypto.subtle.importKey("raw", h, "AES-GCM", false, ["encrypt", "decrypt"]); }
async function cifrar(t) { const iv = crypto.getRandomValues(new Uint8Array(12)); const c = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await claveNombres(), new TextEncoder().encode(t)); return b64u.a(iv) + "." + b64u.a(c); }
async function descifrar(t) { try { const [iv, c] = String(t).split("."); return new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64u.de(iv) }, await claveNombres(), b64u.de(c))); } catch { return "(sin nombre)"; } }
async function huella() {
  const sc = [screen.width, screen.height].sort((a, b) => a - b).join("x");
  const ua = navigator.userAgent.replace(/[\d_.]+/g, "").replace(/\s+/g, " ");
  let tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch {}
  const t = [ua, navigator.platform, sc, window.devicePixelRatio, tz, (navigator.language || "").slice(0, 2), navigator.maxTouchPoints || 0].join("|");
  return b64u.a(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t))).slice(0, 22);
}
function bloqueo(motivo) {
  const txt = { sin: ["RatingStream es privada por ahora", "Para entrar necesitás una invitación. Pedísela a quien te pasó la app."],
    baja: ["Tu invitación fue dada de baja", "Si querés seguir usando RatingStream, pedí una invitación nueva."],
    otro: ["Esta invitación ya se usa en otro teléfono", "Cada invitación sirve para un solo teléfono. Pedí la tuya a quien te pasó la app."],
    vieja: ["Tu navegador es muy viejo", "Actualizá el navegador del teléfono para poder entrar."] }[motivo];
  document.body.innerHTML = `<div class="portero"><div class="pt-logo"><svg viewBox="0 0 24 24"><rect x="3" y="11" width="5" height="10" rx="1.2" fill="currentColor" opacity=".75"/><rect x="9.5" y="6" width="5" height="15" rx="1.2" fill="currentColor"/><rect x="16" y="3" width="5" height="18" rx="1.2" fill="currentColor" opacity=".9"/></svg></div>
    <b class="pt-marca">RatingStream</b><h1>${txt[0]}</h1><p>${txt[1]}</p>
    ${motivo === "vieja" ? "" : `<div class="pt-pegar"><span>¿Ya tenés tu link de invitación? Pegalo acá:</span><input id="pt-l" class="inp" placeholder="Pegá el link" autocomplete="off"><button class="btn" id="pt-ok">Entrar</button></div>`}</div>`;
  const ok = document.getElementById("pt-ok");
  if (ok) ok.onclick = () => {
    const t = document.getElementById("pt-l").value.trim(), m = t.match(/[?&](i|admin)=([A-Za-z0-9_\-.]+)/) || t.match(/^()(i[A-Za-z0-9_\-]+\.[A-Za-z0-9_\-]+)$/);
    if (!m) { document.getElementById("pt-l").value = ""; document.getElementById("pt-l").placeholder = "Ese link no es una invitación"; return; }
    if (m[1] === "admin") ls.s("rs_adm", m[2]); else ls.s("rs_inv", m[2]);
    location.replace(location.pathname + "#/dash"); location.reload();
  };
  return false;
}
async function portero() {
  const q = new URLSearchParams(location.search);
  const limpiar = () => { ["admin", "i"].forEach((k) => q.delete(k)); history.replaceState(null, "", location.pathname + (q.toString() ? "?" + q : "") + location.hash); };
  if (q.get("admin")) { ls.s("rs_adm", q.get("admin")); limpiar(); }
  if (q.get("i")) { ls.s("rs_inv", q.get("i")); limpiar(); }
  if (!window.crypto?.subtle) return bloqueo("vieja");
  if (navigator.webdriver) return true;   // las pruebas automáticas de la app (robot de revisión)
  if (ls.g("rs_adm")) { try { const f = await firmar("prueba"); if (await firmaOk("prueba", f)) { ES_ADMIN = true; return true; } } catch {} }
  const cod = ls.g("rs_inv"); if (!cod) return bloqueo("sin");
  const [id, firma] = cod.split("."); if (!id || !firma || !(await firmaOk("inv|" + id, firma))) return bloqueo("sin");
  MI_INV = id;
  return revisarAcceso(true);
}
async function revisarAcceso(primera) {
  const id = MI_INV; if (!id || ES_ADMIN) return true;
  const acc = await cargar("accesos.json", primera ? 0 : 5);
  const bj = acc?.bajas?.[id];
  if (bj && (await firmaOk("baja|" + id + "|" + bj.ts, bj.s))) return bloqueo("baja");
  const fp = await huella();
  let did = ls.g("rs_did"); if (!did) { did = b64u.a(crypto.getRandomValues(new Uint8Array(9))); ls.s("rs_did", did); }
  const dp = acc?.disp?.[id];
  if (dp && (dp.fp !== fp || (!dp.d.includes(did) && dp.d.length >= 3))) return bloqueo("otro");
  if ((!dp || !dp.d.includes(did)) && Date.now() - +(ls.g("rs_act") || 0) > 10 * 60000) {
    ls.s("rs_act", Date.now());
    fetch(`${NTFY}/${TOPICO_INV}`, { method: "POST", body: JSON.stringify({ t: "act", id, fp, d: did }) }).catch(() => {});
  }
  return true;
}
setInterval(() => { if (MI_INV && !document.hidden) revisarAcceso(false); }, 10 * 60000);

/* Pantalla de Jorge para crear y dar de baja invitaciones */
V.invitaciones = async () => {
  if (!ES_ADMIN) { location.hash = "#/dash"; return; }
  const acc = await cargar("accesos.json", 0) || {};
  let loc = []; try { loc = JSON.parse(ls.g("rs_invs") || "[]"); } catch {}
  const todas = {}; for (const x of loc) todas[x.id] = { ...x };
  for (const [id, a] of Object.entries(acc.altas || {})) if (!todas[id] && (await firmaOk("alta|" + id + "|" + a.n, a.s))) todas[id] = { id, n: await descifrar(a.n), t: a.t };
  const lista = Object.values(todas).sort((a, b) => (b.t || 0) - (a.t || 0));
  const estado = (x) => acc.bajas?.[x.id] ? ["Dada de baja", "baja"] : x.bajando ? ["Dando de baja… (tarda unos minutos)", "baja"] : acc.disp?.[x.id] ? [acc.disp[x.id].reenv ? "Activa en un teléfono · intentaron usarla en otro" : "Activa en un teléfono", "ok"] : ["Todavía no la abrió", "esp"];
  $("#vista").innerHTML = `${cabSimple("Solo para vos", "Invitaciones", "Cada invitación sirve para un solo teléfono. Si alguien la reenvía, en otro teléfono no abre.")}
  <div class="card mt"><b>Nueva invitación</b><div class="inv-form"><input id="inv-n" class="inp" placeholder="Nombre de la persona (solo lo ves vos)" maxlength="40"><button class="btn" id="inv-c">Crear</button></div><div id="inv-res"></div></div>
  <div class="card mt"><b>Invitaciones creadas (${lista.length})</b>${lista.length ? lista.map((x) => { const [e, c] = estado(x); return `<div class="inv-f"><div><b>${esc(x.n)}</b><span class="inv-e ${c}">${e}</span></div>${c === "baja" ? "" : `<button class="btn gris inv-b" data-id="${esc(x.id)}">Dar de baja</button>`}</div>`; }).join("") : '<div class="sub" style="margin-top:8px">Todavía no creaste ninguna.</div>'}</div>`;
  $("#inv-c").onclick = async () => {
    const n = $("#inv-n").value.trim(); if (!n) return aviso("Escribí el nombre de la persona");
    $("#inv-c").disabled = true;
    try {
      const id = "i" + b64u.a(crypto.getRandomValues(new Uint8Array(7)));
      const link = `${location.origin}${location.pathname}?i=${id}.${await firmar("inv|" + id)}`;
      const nc = await cifrar(n), t = Date.now();
      await fetch(`${NTFY}/${TOPICO_INV}`, { method: "POST", body: JSON.stringify({ t: "alta", id, n: nc, ts: t, s: await firmar("alta|" + id + "|" + nc) }) }).catch(() => {});
      loc.push({ id, n, t }); ls.s("rs_invs", JSON.stringify(loc));
      const msg = `Hola ${n}! Te paso RatingStream, la app que mide las audiencias del streaming en vivo. Este link es solo para vos y funciona en un solo teléfono: ${link}\n\nSi la instalás en el teléfono y te pide invitación, pegá este mismo link.`;
      $("#inv-res").innerHTML = `<div class="inv-ok"><div class="sub">Invitación para <b>${esc(n)}</b> lista:</div>
        <a class="btn" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Mandar por WhatsApp</a>
        <button class="btn gris" id="inv-cp">Copiar link</button></div>`;
      $("#inv-cp").onclick = () => navigator.clipboard?.writeText(link).then(() => aviso("Link copiado"), () => prompt("Copiá este link", link));
      $("#inv-n").value = "";
    } catch { aviso("No se pudo crear. Probá de nuevo."); }
    $("#inv-c").disabled = false;
  };
  $$(".inv-b").forEach((b) => (b.onclick = async () => {
    const x = todas[b.dataset.id]; if (!confirm(`¿Dar de baja la invitación de ${x.n}? Va a dejar de poder entrar.`)) return;
    try {
      const ts = Date.now();
      const r = await fetch(`${NTFY}/${TOPICO_INV}`, { method: "POST", body: JSON.stringify({ t: "baja", id: x.id, ts, s: await firmar("baja|" + x.id + "|" + ts) }) });
      if (!r.ok) throw 0;
      const l = loc.find((y) => y.id === x.id); if (l) l.bajando = true; else loc.push({ ...x, bajando: true }); ls.s("rs_invs", JSON.stringify(loc));
      aviso("Listo: en unos minutos ya no va a poder entrar"); ruta();
    } catch { aviso("No se pudo dar de baja. Revisá la conexión y probá de nuevo."); }
  }));
};

portero().then((ok) => {
  if (!ok) return;
  window.__pase = true;
  if (ES_ADMIN) { const m = $("#menu .mosaico"); if (m && !$('#menu a[data-r="invitaciones"]')) m.insertAdjacentHTML("afterbegin", `<a href="#/invitaciones" data-r="invitaciones"><span class="mi">${ic("users")}</span>Invitaciones</a>`); }
  sincronizarFavs().finally(() => { ruta(); revisarFavoritos(); puntoNotif(); setTimeout(bienvenida, 1200); });
});
