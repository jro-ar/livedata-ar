/* RatingStream — el ranking del streaming en vivo */
"use strict";
const REPO = "jro-ar/livedata-ar";
const BASE = new URLSearchParams(location.search).get("datos") || `https://raw.githubusercontent.com/${REPO}/datos/`;
const COL = ["#38bdf8", "#a78bfa", "#f59e0b", "#34d399", "#f472b6", "#ef4444", "#a3e635", "#fb923c", "#2563eb", "#cbd5e1"];
const COL_CAT = { "Televisión": "#38bdf8", "Streaming": "#a78bfa", "Radio": "#f59e0b", "Noticias y Política": "#10b981", "Noticias y Periodismo": "#10b981", "Gobierno e Institucional": "#2dd4bf",
  "Contenido Infantil": "#ec4899", "Deportes": "#ef4444", "Youtubers": "#84cc16", "Música": "#f97316", "Gaming y Esports": "#6366f1", "Entretenimiento": "#fb7185",
  "Política y Opinión": "#facc15", "Otros / Especializados": "#b4c2d4" };
const DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const ISO2 = (p) => p.toLowerCase();

/* ------------------------------------------------------------ iconos */
const IC = {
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
  ["Ahora", [["dash", "Hoy", "home"], ["en-vivo", "En vivo", "radio"], ["momentos", "Momentos de pico", "bolt"], ["duelo", "Duelo en vivo", "bars"], ["grilla", "Grilla del día", "tv"], ["pizarra", "Multipantalla", "board"], ["multi", "YouTube, Twitch y Kick", "globe"]]],
  ["Rankings", [["ranking", "Ranking mensual", "podium"], ["programas", "Programas", "tv"], ["audiencia", "Horas vistas", "clock"], ["franjas", "Ganador de cada hora", "clock"], ["invitados", "Invitados", "users"], ["podios", "Récords", "flame"], ["tendencias", "En alza", "trend"], ["vistas", "Más vistas", "eye"], ["suscriptores", "Más suscriptores", "userplus"], ["videos", "Más videos", "video"]]],
  ["Inteligencia", [["real", "Audiencia real", "shield"], ["pronostico", "Pronóstico de pico", "trend"], ["marcas", "Radar de marcas", "tag"], ["politica", "Política en el stream", "landmark"], ["comparador", "Comparador (hasta 10)", "bars"], ["comparar", "Cara a cara", "bars"], ["categorias", "Categorías", "cats"], ["contenido", "Videos y shorts", "film"], ["finalizados", "Archivo de vivos", "tv"], ["explorar", "Mapa del mundo", "compass"]]],
  ["Para medios", [["nota", "Nota del día", "pen"], ["placas", "Placas para redes", "image"], ["informe", "Informe en PDF", "chart"]]],
  ["Mío", [["favoritos", "Mis canales", "star"], ["pedir", "Pedí tu canal", "userplus"], ["medimos", "Cómo medimos", "shield"], ["notificaciones", "Alertas", "bell"], ["perfil", "Mi perfil", "user"]]],
];
document.getElementById("menu").innerHTML = `<div class="menu-cab"><b>Explorar</b><button id="menu-x" aria-label="Cerrar">✕</button></div>` + MENU.map(([g, items]) => `<div class="grupo">${g}</div><div class="mosaico">` + items.map(([r, t, i]) => `<a href="#/${r}" data-r="${r}"><span class="mi">${ic(i)}</span>${t}</a>`).join("") + "</div>").join("");
document.getElementById("tabbar").innerHTML = [["dash", "Hoy", "flame"], ["ranking", "Ranking", "podium"], ["mas", "", "dash"], ["programas", "Programas", "tv"], ["favoritos", "Mis canales", "star"]]
  .map(([r, t, i]) => r === "mas" ? `<a href="javascript:void 0" data-r="mas" class="tb-centro" aria-label="Todas las secciones">${ic(i)}</a>` : `<a href="#/${r}" data-r="${r}">${ic(i)}<span>${t}</span></a>`).join("");
const SECCIONES = [["dash", "Hoy"], ["en-vivo", "En vivo"], ["grilla", "Grilla"], ["ranking", "Ranking"], ["comparador", "Comparar"], ["programas", "Programas"], ["real", "Audiencia real"], ["marcas", "Marcas"], ["politica", "Política"], ["momentos", "Momentos"], ["nota", "Para medios"], ["mas", "Todo"]];
document.getElementById("secciones").innerHTML = SECCIONES.map(([r, t]) => `<a href="${r === "mas" ? "javascript:void 0" : "#/" + r}" data-r="${r}">${t}${r === "mas" ? " ▾" : ""}</a>`).join("");

/* ------------------------------------------------------------ datos */
const cache = {};
async function cargar(ruta, min = 2) {
  const ahora = Date.now();
  if (cache[ruta] && ahora - cache[ruta].t < min * 60000) return cache[ruta].v;
  try {
    const r = await fetch(BASE + ruta + "?v=" + Math.floor(ahora / 60000), { cache: "no-store" });
    if (!r.ok) throw new Error(r.status);
    const v = await r.json();
    cache[ruta] = { t: ahora, v };
    return v;
  } catch (e) {
    return cache[ruta] ? cache[ruta].v : null;
  }
}
const D = {
  ahora: () => cargar("ahora.json", 1),
  canales: () => cargar("canales.json", 20),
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
Chart.defaults.color = "#8a9ab0"; Chart.defaults.borderColor = "rgba(255,255,255,.05)";
Chart.defaults.font.family = "Inter, system-ui, sans-serif"; Chart.defaults.font.size = 10.5;
function grafLineas(id, etiquetas, series, op = {}) {
  const el = document.getElementById(id); if (!el) return;
  const g = new Chart(el, {
    type: "line", plugins: op.plugins || [],
    data: { labels: etiquetas, datasets: series.map((s, i) => { const c = s.color || COL[i % COL.length]; return { label: s.nombre, data: s.datos, borderColor: c,
      backgroundColor: op.area || series.length <= 2 ? (ctx) => { const ch = ctx.chart; const gr = ch.ctx.createLinearGradient(0, 0, 0, ch.height); gr.addColorStop(0, c + "40"); gr.addColorStop(1, c + "00"); return gr; } : c,
      fill: !!op.area || series.length <= 2, tension: 0.4, cubicInterpolationMode: "monotone", pointRadius: op.puntos ? 3 : etiquetas.length < 4 ? 3 : 0, pointHoverRadius: 5, borderWidth: 2.5, spanGaps: op.spanGaps ?? true }; }) },
    options: {
      responsive: true, maintainAspectRatio: false, interaction: { mode: "index", intersect: false }, animation: { duration: 350 },
      plugins: { ...(op.pluginOpts || {}), legend: { display: op.leyenda !== false && series.length > 1, position: op.leyendaPos || "bottom", align: op.leyendaPos === "top" ? "end" : "center", labels: { boxWidth: 8, boxHeight: 8, usePointStyle: true, pointStyle: "circle", padding: 14, color: "#b4c2d4" } },
        tooltip: { backgroundColor: "#1d2027", borderColor: "rgba(255,255,255,.12)", borderWidth: 1, padding: 12, cornerRadius: 12, titleFont: { family: "Space Grotesk", weight: "700" }, callbacks: { label: (c) => ` ${c.dataset.label}: ${miles(c.parsed.y)}` } } },
      scales: { x: { ticks: op.horas ? { autoSkip: false, maxRotation: 0, callback: function (v, i) { const t = op.horas[i], tp = op.horas[i - 1]; if (t == null) return ""; const h = horaH(t); return i === 0 || (tp != null && horaH(tp) !== h) ? (op.cadaHoras && (+h.slice(0, 2)) % op.cadaHoras ? "" : h) : ""; } } : { maxTicksLimit: op.maxTicks || 12, maxRotation: 0, autoSkip: true }, grid: { display: false } },
        y: { beginAtZero: true, ticks: { callback: (v) => K(v), maxTicksLimit: 6 }, grid: { color: "rgba(255,255,255,.05)", drawTicks: false }, border: { display: false, dash: [3, 4] } } },
    },
  });
  graficos.push(g);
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
V.dash = async () => {
  const p = S.pais;
  const [a, can, au] = await Promise.all([D.ahora(), D.canales(), cargar("audiencia/AR.json", 30)]);
  if (!a || !can) return sinDatos();
  const dp = datosPais(a, p), np = await nombrePais(p), paisesN = await D.paises();
  const lives = a.lives.filter(enPais(p)).sort((x, y) => y.viewers - x.viewers);
  const pc = {}; lives.forEach((l) => (pc[l.cid] = (pc[l.cid] || 0) + l.viewers));
  const s12 = await seriesRecientes(p, 12);
  const picos = Object.entries(s12.por).filter(([cid]) => p === "GL" || can[cid]?.pais === p).map(([cid, o]) => [cid, Math.max(0, ...Object.values(o))]);
  const top5 = (picos.length ? picos : Object.entries(pc)).sort((x, y) => y[1] - x[1]).slice(0, 5).map((x) => x[0]);
  const cats = Object.entries(dp.categorias || {}).sort((x, y) => y[1].viewers - x[1].viewers);
  const totCat = Math.max(1, cats.reduce((s, x) => s + x[1].viewers, 0));
  const pHeat = p === "GL" ? Object.keys((await D.dias()) || {}) : [p];
  const heats = (await Promise.all(pHeat.map((x) => D.heat(x)))).filter(Boolean);
  const hm = {}; heats.forEach((h) => h.forEach((c) => (hm[c.dia + "-" + c.hora] = (hm[c.dia + "-" + c.hora] || 0) + c.prom)));
  const maxH = Math.max(1, ...Object.values(hm));
  let picoH = null; Object.entries(hm).forEach(([k, v]) => { if (!picoH || v > picoH.v) picoH = { k, v }; });
  const [s0, s7] = await Promise.all([statsEn(0), statsEn(7)]);
  const od = (campo) => {
    if (!s0.fecha || s0.fecha === s7.fecha) return [];
    return Object.keys(s0.datos).filter(canalEnPais(p, can)).map((cid) => ({ cid, d: (s0.datos[cid]?.[campo] ?? NaN) - (s7.datos[cid]?.[campo] ?? NaN) })).filter((x) => !isNaN(x.d) && x.d > 0).sort((x, y) => y.d - x.d).slice(0, 5);
  };
  const listaOD = (titulo, lista) => `<div class="card"><div class="card-t">${titulo}</div>${lista.length ? lista.map((x, i) => `<a class="fila-od" href="#/canal/${x.cid}"><span class="n">${i + 1}</span>${av(can[x.cid], "av28")}<span class="nm">${nom(can[x.cid])}</span><b>+${K(x.d)}</b></a>`).join("") : '<div class="vacio">Se calcula con 7 días de datos</div>'}</div>`;
  const heatColor = (v) => { if (!v) return "rgba(255,255,255,.04)"; const x = v / maxH; const st = [[0, [17, 34, 64]], [0.45, [3, 105, 161]], [0.75, [14, 165, 233]], [1, [186, 230, 253]]]; let i = 1; while (i < st.length - 1 && x > st[i][0]) i++; const [a0, c0] = st[i - 1], [a1, c1] = st[i]; const f = Math.min(1, Math.max(0, (x - a0) / (a1 - a0))); return `rgb(${c0.map((c, j) => Math.round(c + (c1[j] - c) * f)).join(",")})`; };
  const ordenDias = [6, 5, 4, 3, 2, 1, 0];
  const asc = lives.filter((l) => l.v1h > 0 && l.viewers - l.v1h > 0).map((l) => ({ l, g: l.viewers - l.v1h, pc: (l.viewers - l.v1h) / l.v1h * 100 })).sort((x, y) => y.g - x.g).slice(0, 5);
  const chats = lives.filter((l) => l.chat > 0).sort((x, y) => y.chat - x.chat).slice(0, 5);
  const hvHoy = p === "AR" ? au?.periodos?.hoy?.canales?.[0] : null;
  const fecha = new Date().toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long", timeZone: "America/Argentina/Buenos_Aires" });
  const uno = lives[0];
  const big = (vid) => `https://i.ytimg.com/vi/${vid}/maxresdefault_live.jpg`;
  const pctV = (l) => (l.v1h ? Math.round(((l.viewers - l.v1h) / l.v1h) * 100) : null);
  const pill = (d) => (d == null || d === 0 ? "" : `<span class="pill ${d > 0 ? "sube" : "baja"}">${d > 0 ? "▲" : "▼"} ${Math.abs(d)}%</span>`);
  const lider = (titulo, cid, valor, extra) => cid ? `<a class="lider-card" href="#/canal/${cid}"><div class="card-t">${titulo}</div>${av(can[cid], "av56")}<b class="ln">${nom(can[cid])}</b><div class="lv">${valor}</div><div class="lx">${extra || ""}</div></a>` : "";

  $("#vista").innerHTML = `
  <div class="hoy-cab"><div><div class="fecha">${esc(fecha)}</div><h1>Hoy</h1></div>${await selectorPais()}</div>
  <div class="stats3">
    <div class="stat"><span class="et">Mirando ahora</span><b>${K(dp.total)}</b>${dp.delta_pct != null ? pill(Math.round(dp.delta_pct)) + '<small>vs ayer</small>' : ""}</div>
    <div class="stat"><span class="et">Pico de hoy</span><b>${K(dp.pico)}</b><small>${dp.pico_t ? "a las " + horaDe(dp.pico_t) : ""}</small></div>
    <div class="stat"><span class="et">Canales en vivo</span><b>${dp.canales}</b><small>${esc(np)}</small></div>
  </div>
  ${uno ? `<a class="destacado" href="${ytv(uno.vid)}" target="_blank" rel="noopener">
    <div class="fondo" style="background-image:url('${big(uno.vid)}'),url('${thumbLive(uno.vid).replace("mqdefault", "hqdefault")}')"></div>
    <div class="d-cont"><div class="d-top"><span class="live">LIVE</span><span>${uno.ini ? (a.t - uno.ini >= 7 * 1440 ? "Transmite 24/7" : alAire(a.t - uno.ini) + " al aire") : ""}</span><span class="d-et">El más visto</span></div>
      <div class="d-fila">${av(can[uno.cid], "av80")}<div style="min-width:0"><div class="d-nom">${nom(can[uno.cid])}</div><div class="d-num">${miles(uno.viewers)}</div><div class="d-sub">mirando ahora ${pill(pctV(uno))}</div></div></div>
      <div class="d-tit">${esc(uno.titulo)}</div></div></a>` : ""}
  <div class="sec-cab"><h2>En vivo ahora</h2><a href="#/en-vivo">Ver todo ›</a></div>
  <div class="grid-score">${lives.slice(1, 11).map((l, i) => `<a class="score" href="#/canal/${l.cid}"><div class="s-top"><span class="live">LIVE</span><span>${l.ini ? alAire(a.t - l.ini) : ""}</span><span class="s-pos">#${i + 2}</span></div>
    <div class="s-fila">${av(can[l.cid], "av44")}<div class="s-txt"><b>${nom(can[l.cid])}</b><small>${esc(can[l.cid]?.cat || "")}</small></div><div class="s-num">${K(l.viewers)}${pill(pctV(l))}</div></div>
    <div class="s-tit">${l.chat ? `💬 ${fmtChat(l.chat)} · ` : ""}${esc(l.titulo)}</div></a>`).join("")}</div>
  <div class="sec-cab"><h2>Líderes de hoy</h2></div>
  <div class="grid-lideres">
    ${lider("Más visto ahora", uno?.cid, uno ? K(uno.viewers) : "", "espectadores")}
    ${asc[0] ? lider("Mayor subida", asc[0].l.cid, "+" + K(asc[0].g), "en la última hora") : ""}
    ${chats[0] ? lider("Chat más activo", chats[0].cid, fmtChat(chats[0].chat), "mensajes por minuto") : ""}
    ${hvHoy ? lider("Más horas vistas", hvHoy.cid, K(hvHoy.hv) + " h", "en lo que va del día") : ""}
  </div>
  <div class="card mt"><div class="card-cab"><div><h3>Cómo se movió la audiencia</h3><small>Últimas 12 horas · top 5 · ${esc(np)}</small></div></div><div class="lienzo l380"><canvas id="g12"></canvas></div></div>
  <div class="grid-2 mt">
    <div class="card"><div class="card-cab"><div><h3>Subiendo fuerte</h3><small>Espectadores ganados en la última hora</small></div></div>
      ${asc.map((x) => `<a class="fila-asc" href="#/canal/${x.l.cid}">${av(can[x.l.cid], "av28")}<span class="nm">${nom(can[x.l.cid])}</span><span class="g">+${K(x.g)}</span><span class="pct">${x.pc >= 1000 ? "×" + (x.l.viewers / x.l.v1h).toFixed(0) : "+" + x.pc.toFixed(0) + "%"}</span></a>`).join("") || '<div class="vacio">Nadie creciendo ahora</div>'}</div>
    <div class="card"><div class="card-cab"><div><h3>Chat más activo</h3><small>Mensajes por minuto ahora</small></div></div>
      ${chats.map((l) => `<a class="fila-asc" href="#/canal/${l.cid}">${av(can[l.cid], "av28")}<span class="nm">${nom(can[l.cid])}</span><span class="g" style="color:var(--primary)">${fmtChat(l.chat)}</span>${spark(l.chat_s)}</a>`).join("") || '<div class="vacio">La medición del chat arranca en la próxima tanda del recolector</div>'}</div>
  </div>
  <div class="card mt"><div class="card-cab"><div><h3>Tabla por categoría</h3><small>Espectadores ahora</small></div></div>
    <table class="standings"><thead><tr><th>#</th><th>Categoría</th><th class="n">Ahora</th><th class="n">%</th><th class="ocultar-movil">Líder</th></tr></thead><tbody>
    ${cats.map(([n, c], i) => `<tr onclick="location.hash='#/categorias/${encodeURIComponent(n)}'"><td class="muted">${i + 1}</td><td><span class="pto" style="background:${COL_CAT[n] || "#8a9ab0"}"></span>${esc(n)}</td><td class="n"><b>${K(c.viewers)}</b></td><td class="n muted">${((c.viewers / totCat) * 100).toFixed(0)}%</td><td class="ocultar-movil">${c.lider ? `<span class="celda-canal">${av(can[c.lider], "av22")}<span>${nom(can[c.lider])}</span></span>` : ""}</td></tr>`).join("")}</tbody></table></div>
  <div class="card mt"><div class="card-cab"><div><h3>Mejores horarios</h3><small>Promedio de 30 días · hora argentina</small></div></div>
    <div class="heat">${ordenDias.map((d) => `<div class="y">${DIAS[d]}</div>` + Array.from({ length: 24 }, (_, h) => { const v = hm[d + "-" + h]; return `<div title="${DIAS[d]} ${String(h).padStart(2, "0")}:00 · ${v ? miles(v) + " prom." : "sin datos"}" style="background:${heatColor(v)}"></div>`; }).join("")).join("")}
    <div></div>${Array.from({ length: 24 }, (_, h) => `<div class="x">${h % 6 === 0 ? String(h).padStart(2, "0") + "h" : ""}</div>`).join("")}</div>
    <div class="pill-pico">Horario más fuerte: <b>${picoH ? DIAS[+picoH.k.split("-")[0]] + " " + String(picoH.k.split("-")[1]).padStart(2, "0") + ":00 · " + K(picoH.v) + " prom." : "—"}</b></div></div>
  <div class="sec-cab"><h2>La semana en YouTube</h2><span class="muted">fuera del vivo · 7 días</span></div>
  <div class="grid-3">${listaOD("Más vistas ganadas", od("vistas"))}${listaOD("Más suscriptores", od("subs"))}${listaOD("Más videos subidos", od("videos"))}</div>
  ${p === "GL" ? `<div class="sec-cab"><h2>Países más vistos</h2></div><div class="grid-paises">${Object.entries(a.paises || {}).filter(([, x]) => x.vivos).sort((x, y) => y[1].total - x[1].total).map(([k, x], i) => `<a class="pp" href="javascript:void 0" data-pais="${k}"><span class="r">${i + 1}</span>${bandera(k)}<div style="min-width:0;flex:1"><div class="nom">${esc((paisesN || {})[k] || k)}</div><div class="l2"><span class="rojo">•${x.vivos} en vivo</span> <b>${K(x.total)} viewers</b></div><div class="l3">${av(can[x.top], "av18")}<span>${nom(can[x.top])}</span></div></div></a>`).join("")}</div>` : ""}`;
  $$("[data-pais]").forEach((el) => (el.onclick = () => { S.pais = el.dataset.pais; ruta(); }));
  alCambiarPais(ruta);
  const fin12 = tAhora(), h0 = Math.floor((fin12 - 11 * 60 + 180) / 60) * 60 - 180;
  const tiempos = []; for (let t = h0; t <= fin12; t += 60) tiempos.push(t);
  const por = {};
  top5.forEach((cid) => { const o = s12.por[cid] || {}; por[cid] = {}; tiempos.forEach((t) => { const vs = Object.entries(o).filter(([k]) => +k >= t && +k < t + 60).map(([, v]) => v); if (vs.length) por[cid][t] = Math.round(vs.reduce((x, y) => x + y, 0) / vs.length); }); });
  grafLineas("g12", tiempos.map(horaH), top5.map((cid, i) => ({ nombre: can[cid]?.nombre || cid, datos: tiempos.map((t) => por[cid]?.[t] ?? 0), color: COL[i] })), { maxTicks: 14 });
};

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
V.favoritos = async () => {
  const [a, can, fin] = await Promise.all([D.ahora(), D.canales(), D.fin()]);
  if (!can) return sinDatos();
  const ids = S.favs().filter((id) => can[id]);
  const pc = a?.por_canal || {};
  const enVivo = ids.filter((id) => pc[id]).sort((x, y) => pc[y] - pc[x]);
  const fuera = ids.filter((id) => !pc[id]);
  const ult = {}; (fin || []).forEach((f) => { if (ids.includes(f.cid) && (!ult[f.cid] || f.fin > ult[f.cid].fin)) ult[f.cid] = f; });
  const vivoDe = (cid) => (a?.lives || []).filter((l) => l.cid === cid).sort((x, y) => y.viewers - x.viewers)[0];
  const comps = historialComparaciones().filter((x) => can[x.a] && can[x.b] && (ids.includes(x.a) || ids.includes(x.b))).slice(0, 6);
  const hace = (t) => { const m = tAhora() - t; return m < 60 ? `hace ${m} min` : m < 1440 ? `hace ${Math.round(m / 60)} h` : `hace ${Math.round(m / 1440)} días`; };
  $("#vista").innerHTML = `
  <div class="hoy-cab"><div><div class="fecha">${ids.length} canales seguidos · ${enVivo.length} al aire</div><h1>Mis canales</h1></div><button class="btn gris" id="b-notif" style="margin-left:auto">${ic("bell")} Alertas</button></div>
  ${!ids.length ? `<div class="card vacio" style="padding:46px">${ic("star")}<div style="margin-top:10px">Todavía no seguís ningún canal.<br>Entrá a cualquier canal y tocá <b>Seguir</b>.</div></div>` : `
  ${enVivo.length ? `<div class="sec-cab" style="margin-top:4px"><h2>Al aire ahora</h2><span class="muted">${miles(enVivo.reduce((s, id) => s + pc[id], 0))} espectadores en total</span></div>
  <div class="grid-score">${enVivo.map((cid) => { const l = vivoDe(cid); return `<a class="score" href="#/canal/${cid}"><div class="s-top"><span class="live">LIVE</span><span>${l?.ini ? alAire(a.t - l.ini) : ""}</span></div>
    <div class="s-fila">${av(can[cid], "av44")}<div class="s-txt"><b>${nom(can[cid])}</b><small>${esc(can[cid].cat || "")}</small></div><div class="s-num">${K(pc[cid])}</div></div><div class="s-tit">${l?.chat ? `💬 ${fmtChat(l.chat)} · ` : ""}${esc(l?.titulo || "")}</div></a>`; }).join("")}</div>
  <div class="card mt"><div class="card-cab"><div><h3>Tus canales hoy</h3><small>Espectadores · últimas 12 horas</small></div></div><div class="lienzo l260"><canvas id="gf"></canvas></div></div>` : ""}
  ${fuera.length ? `<div class="sec-cab"><h2>Fuera del aire</h2></div><div class="card" style="padding:4px 14px">${fuera.map((cid) => `<a class="fila-fuera" href="#/canal/${cid}">${av(can[cid], "av36")}<span class="s-txt"><b>${nom(can[cid])}</b><small>${ult[cid] ? `Último vivo ${hace(ult[cid].fin)} · pico ${K(ult[cid].pico)}` : esc(can[cid].cat || "")}</small></span><span class="chev">›</span></a>`).join("")}</div>` : ""}
  <div class="grid-2 mt">
    <div class="card"><div class="card-cab"><div><h3>Tus duelos</h3><small>Comparaciones que hiciste</small></div></div>${comps.length ? comps.map((x) => `<a class="fila-comp" href="#/comparar/${x.a}/${x.b}">${av(can[x.a], "av28")}<span>${nom(can[x.a])}</span><span class="vs">vs</span>${av(can[x.b], "av28")}<span>${nom(can[x.b])}</span></a>`).join("") : `<div class="vacio">Probá el <a href="#/duelo" style="color:var(--primary)">duelo en vivo</a> entre dos canales.</div>`}</div>
    <div class="card"><div class="card-cab"><div><h3>Alertas al celular</h3><small>Te aviso cuando uno de tus canales sube fuerte, bate su récord o arranca</small></div></div><button class="btn" id="b-notif2">${ic("bell")} Configurar alertas</button></div>
  </div>`}`;
  const bn = $("#b-notif"); if (bn) bn.onclick = abrirConfigAvisos;
  const bn2 = $("#b-notif2"); if (bn2) bn2.onclick = abrirConfigAvisos;
  const top5 = enVivo.slice(0, 5);
  if (top5.length) {
    const p = top5.every((id) => can[id].pais === "AR") ? "AR" : "GL";
    const { tiempos, por } = await seriesRecientes(p, 12, top5);
    grafLineas("gf", tiempos.map(horaH), top5.map((id, i) => ({ nombre: can[id].nombre, datos: tiempos.map((t) => por[id]?.[t] ?? null), color: COL[i] })), { maxTicks: 8, spanGaps: true });
  }
};

/* ---------------- Avisos (notificaciones al celular con ntfy) */
const NTFY = "https://ntfy.sh", TOPICO_CFG = "vivosar-cfg-904bb5d3cd2b", TOPICO_ALERTAS = "vivosar-377c0f4512c7";
function cfgAvisos() { try { return JSON.parse(localStorage.getItem("vz_avisos") || "null") || { tipos: { ascenso: true, record: true, recien: true, mg: true }, solo1: false }; } catch { return { tipos: { ascenso: true, record: true, recien: true, mg: true }, solo1: false }; } }
async function publicarConfig() {
  const c = cfgAvisos();
  const msg = JSON.stringify({ favs: S.favs(), tipos: c.tipos, solo1: c.solo1 });
  try { await fetch(NTFY, { method: "POST", body: JSON.stringify({ topic: TOPICO_CFG, message: msg }) }); } catch {}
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
    <div class="bloque mt" style="font-size:12.5px;line-height:1.5"><b>Para recibirlos en el celular</b> (una sola vez):<br>1. Instalá la app gratis <b>ntfy</b> (<a class="rojo" href="https://play.google.com/store/apps/details?id=io.heckel.ntfy" target="_blank" rel="noopener">Android</a> · <a class="rojo" href="https://apps.apple.com/app/ntfy/id1625396347" target="_blank" rel="noopener">iPhone</a>).<br>2. Tocá <b>+</b> y suscribite al tema <b class="copiar" title="Tocá para copiar">${TOPICO_ALERTAS}</b>.<br>En la compu también podés recibirlos desde <a class="rojo" href="${NTFY}/${TOPICO_ALERTAS}" target="_blank" rel="noopener">esta página</a>.</div>
    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px"><button class="btn gris" id="m-cancel">Cancelar</button><button class="btn" id="m-ok">Guardar</button></div>`);
  $(".copiar", m).onclick = () => navigator.clipboard?.writeText(TOPICO_ALERTAS);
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
  const [al, can] = await Promise.all([cargar("alertas.json", 2), D.canales()]);
  const lista = (al || []).filter((x) => can?.[x.cid]);
  $("#vista").innerHTML = `<div style="max-width:760px;margin:0 auto"><div class="cab"><h1>${ic("bell")} Notificaciones</h1><div class="der"><button class="btn gris" id="b-cfg">Configurar</button></div></div>
    <div class="tarjeta" style="padding:6px 10px">${lista.length ? lista.map((x) => `<a class="fila-notif" href="#/canal/${x.cid}">${av(can[x.cid], "av36")}<div style="min-width:0;flex:1"><b>${esc(x.titulo)}</b><div class="sub">${esc(x.cuerpo)}</div></div><div style="text-align:right"><span class="chip">${TXT_TIPO[x.tipo] || x.tipo}</span><div class="sub" style="margin-top:4px">${haceTxt(tAhora() - x.t)}</div></div></a>`).join("") : '<div class="vacio">No tenés notificaciones.<br>Cuando tus favoritos estén en tendencia, las vas a ver acá.</div>'}</div></div>`;
  $("#b-cfg").onclick = abrirConfigAvisos;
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
V.tendencias = async () => {
  const p = S.pais;
  const [a, can, rec, vt, diasIdx] = await Promise.all([D.ahora(), D.canales(), D.records(), cargar(`videos_top/${p}.json`, 30), D.dias()]);
  if (!a || !can) return sinDatos();
  const lives = a.lives.filter(enPais(p));
  const hayHistoria = (diasIdx?.[p === "GL" ? "AR" : p] || []).length >= 3;
  const t = a.t;
  const ascenso = lives.map((l) => { const base = l.v1h != null ? l.v1h : t - l.ini <= 60 ? 0 : null; return base == null ? null : { l, g: l.viewers - base, pc: base ? pct(l.viewers, base) : null }; }).filter((x) => x && x.g > 0).sort((x, y) => y.g - x.g).slice(0, 12);
  const mg = lives.filter((l) => l.mg2h > 0).sort((x, y) => y.mg2h - x.mg2h).slice(0, 12);
  const recien = lives.filter((l) => t - l.ini <= 20).sort((x, y) => y.viewers - x.viewers).slice(0, 12);
  const pcv = {}; lives.forEach((l) => (pcv[l.cid] = (pcv[l.cid] || 0) + l.viewers));
  const maximo = Object.entries(pcv).map(([cid, n]) => ({ cid, n, r: Math.max(n, rec?.[cid] || n), f: n / Math.max(n, rec?.[cid] || n) })).filter((x) => hayHistoria && x.f >= 0.5 && x.r >= 100).sort((x, y) => y.f - x.f).slice(0, 12);
  const carrusel = (titulo, sub, color, items) => `<div class="sec-cab"><h2><span class="pto" style="background:${color}"></span>${titulo}</h2><span class="muted">${sub}</span></div>
    <div class="carrusel">${items.join("") || '<div class="card vacio" style="flex:1">Nada por ahora</div>'}</div>`;
  const tarj = (href, ext, cid, arriba, grande, abajo, color) => `<a class="tarj-alza" style="--c:${color}" href="${href}" ${ext ? 'target="_blank" rel="noopener"' : ""}><div class="s-top"><span class="live">LIVE</span><span>${arriba}</span></div>
    <div class="m-fila">${av(can[cid], "av36")}<b class="m-nom">${nom(can[cid])}</b></div><div class="ta-num">${grande}</div><div class="s-tit" style="border:0;padding:0">${abajo}</div></a>`;
  const vids = (lista, short) => lista.map((v) => `<a class="tarj-vid ${short ? "short" : ""}" href="${short ? "https://www.youtube.com/shorts/" + v.vid : ytv(v.vid)}" target="_blank" rel="noopener"><div class="th"><img src="${short ? `https://i.ytimg.com/vi/${v.vid}/oar2.jpg` : thumb(v.vid)}" onerror="this.onerror=null;this.src='${thumb(v.vid)}'" loading="lazy" alt=""><span class="dur">+${K(v.g7)}</span></div><div class="fc-txt"><div class="t">${esc(v.titulo)}</div><div class="c">${av(can[v.cid], "av18")} ${nom(can[v.cid])}</div></div></a>`);
  $("#vista").innerHTML = `
  <div class="hoy-cab"><div><div class="fecha">Lo que está creciendo ahora</div><h1>En alza</h1></div>${await selectorPais(true, true)}</div>
  ${carrusel("Subiendo fuerte", "más espectadores en la última hora", "#2fd27a", ascenso.map((x) => tarj(`#/canal/${x.l.cid}`, false, x.l.cid, alAire(t - x.l.ini), "+" + K(x.g), x.pc != null ? `+${x.pc}% en una hora · ${K(x.l.viewers)} mirando` : `${K(x.l.viewers)} mirando`, "#2fd27a")))}
  ${carrusel("Lluvia de me gusta", "más me gusta en las últimas 2 horas", "#f472b6", mg.map((l) => tarj(`#/canal/${l.cid}`, false, l.cid, alAire(t - l.ini), "+" + K(l.mg2h), `${K(l.viewers)} mirando`, "#f472b6")))}
  ${carrusel("Recién arrancan", "empezaron hace menos de 20 minutos", "#38bdf8", recien.map((l) => tarj(ytv(l.vid), true, l.cid, `hace ${Math.max(1, t - l.ini)} min`, K(l.viewers), esc(l.titulo), "#38bdf8")))}
  ${carrusel("Rozando su récord", hayHistoria ? "cerca de su máximo histórico" : "se calcula con 3 días de datos", "#fbbf24", maximo.map((x) => tarj(`#/canal/${x.cid}`, false, x.cid, `récord ${K(x.r)}`, Math.round(x.f * 100) + "%", `${K(x.n)} mirando ahora`, "#fbbf24")))}
  ${carrusel("Videos que explotan", "más vistas en 7 días", "#a78bfa", vids((vt?.explotando || []).slice(0, 12), false))}
  ${carrusel("Shorts virales", "más vistas en 7 días", "#fb923c", vids((vt?.shorts || []).slice(0, 12), true))}`;
  alCambiarPais(ruta);
};

/* ---------------- Canales en vivo (pestañas: canales / transmisiones) */
V["en-vivo"] = async () => {
  const p = S.pais;
  const [a, can, mul] = await Promise.all([D.ahora(), D.canales(), cargar("multi.json", 2)]);
  if (!a || !can) return sinDatos();
  const cat = sessionStorage.getItem("vz_cat") || "";
  const plat = sessionStorage.getItem("vz_plat") || "";
  const mc = (p === "AR" && mul && tAhora() - (mul.t || 0) < 30 && mul.canales) || {};
  const pv = (cid, k) => mc[cid]?.[k]?.vivo || 0;
  const vista = sessionStorage.getItem("vz_vvista") || "canales";
  const enP = a.lives.filter(enPais(p));
  const cats = {}; enP.forEach((l) => { const c = can[l.cid]?.cat || "Otros / Especializados"; cats[c] = (cats[c] || 0) + l.viewers; });
  const co = Object.entries(cats).sort((x, y) => y[1] - x[1]);
  const totP = Math.max(1, enP.reduce((s, l) => s + l.viewers, 0));
  const lives = enP.filter((l) => !cat || can[l.cid]?.cat === cat).sort((x, y) => y.viewers - x.viewers);
  const mejor = {}; lives.forEach((l) => { const m = mejor[l.cid]; if (!m) mejor[l.cid] = { ...l, yt: l.viewers }; else m.yt += l.viewers; });
  for (const cid of Object.keys(mc)) if (can[cid] && !mejor[cid] && (pv(cid, "tw") || pv(cid, "kk")) && (!cat || can[cid].cat === cat)) {
    const x = mc[cid].tw?.vivo ? mc[cid].tw : mc[cid].kk; mejor[cid] = { cid, vid: null, titulo: x.titulo || "", yt: 0, ini: null, soloOtra: true };
  }
  Object.values(mejor).forEach((m) => { m.tw = pv(m.cid, "tw"); m.kk = pv(m.cid, "kk"); m.tot = plat === "yt" ? m.yt : plat === "tw" ? m.tw : plat === "kk" ? m.kk : m.yt + m.tw + m.kk; });
  const orden = Object.values(mejor).filter((m) => m.tot > 0).sort((x, y) => y.tot - x.tot);
  const tot = orden.reduce((s, l) => s + l.tot, 0);
  const nPlat = { tw: Object.keys(mc).filter((c) => pv(c, "tw")).length, kk: Object.keys(mc).filter((c) => pv(c, "kk")).length };
  const cuota = (v) => (tot ? ((v / tot) * 100).toFixed(1).replace(".", ",") + "%" : "");
  const pctV = (l) => (l.v1h ? Math.round(((l.viewers - l.v1h) / l.v1h) * 100) : null);
  const pill = (d) => (d == null || d === 0 ? "" : `<span class="pill ${d > 0 ? "sube" : "baja"}">${d > 0 ? "▲" : "▼"} ${Math.abs(d)}%</span>`);
  $("#vista").innerHTML = `
  <div class="hoy-cab"><div><div class="fecha"><span class="live">LIVE</span> ${orden.length} canales · ${miles(tot)} espectadores</div><h1>En vivo ahora</h1></div>${await selectorPais(true, true)}</div>
  <div class="termometro" title="Reparto de la audiencia por categoría">${co.map(([n, v]) => `<i style="width:${(v / totP) * 100}%;background:${COL_CAT[n] || "#8a9ab0"}" title="${esc(n)} ${K(v)}"></i>`).join("")}</div>
  <div class="chips-cat"><button data-c="" class="${!cat ? "activo" : ""}">Todas <b>${K(totP)}</b></button>${co.map(([n, v]) => `<button data-c="${esc(n)}" class="${cat === n ? "activo" : ""}"><span class="pto" style="background:${COL_CAT[n] || "#8a9ab0"}"></span>${esc(n)} <b>${K(v)}</b></button>`).join("")}</div>
  <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:14px 0">${pestanasPer(vista, [["canales", "Canales"], ["trans", "Transmisiones"]], "vv")}${p === "AR" ? pestanasPer(plat, [["", "Todas"], ["yt", "YouTube"], ["tw", "Twitch" + (nPlat.tw ? " " + nPlat.tw : "")], ["kk", "Kick" + (nPlat.kk ? " " + nPlat.kk : "")]], "vplat") : ""}<a class="btn gris" href="#/pizarra" style="margin-left:auto">${ic("board")} Multipantalla</a></div>
  ${vista === "canales" ? `<div class="grid-score">${orden.slice(0, 120).map((l, i) => `<a class="score" href="#/canal/${l.cid}"><div class="s-top"><span class="live">LIVE</span><span>${l.ini ? alAire(a.t - l.ini) : ""}</span>${S.esFav(l.cid) ? '<span style="color:#fbbf24">★</span>' : ""}<span class="s-pos">#${i + 1}</span></div>
      <div class="s-fila">${av(can[l.cid], "av44")}<div class="s-txt"><b>${nom(can[l.cid])}</b><small>${esc(can[l.cid]?.cat || "")} · <span class="cuota">cuota ${cuota(l.tot)}</span></small></div><div class="s-num">${K(l.tot)}${plat === "" || plat === "yt" ? pill(pctV(l)) : ""}</div></div>
      <div class="s-tit">${plat === "" && (l.tw || l.kk) ? `${l.yt ? `<span class="plat-tag" style="background:rgba(255,59,78,.15);color:#ff6b7a">YT ${K(l.yt)}</span>` : ""}${l.tw ? `<span class="plat-tag tw">Twitch ${K(l.tw)}</span>` : ""}${l.kk ? `<span class="plat-tag kk">Kick ${K(l.kk)}</span>` : ""}` : ""}${l.chat ? `💬 ${fmtChat(l.chat)} · ` : ""}${esc(l.titulo)}</div></a>`).join("") || '<div class="card vacio">Nadie en vivo en esta categoría</div>'}</div>`
    : `<div class="grid-fin">${lives.slice(0, 120).map((l) => `<a class="fin-card" href="${ytv(l.vid)}" target="_blank" rel="noopener"><div class="th"><img src="${thumbLive(l.vid)}" onerror="this.onerror=null;this.src='${thumb(l.vid)}'" loading="lazy" alt=""><span class="badge-live">LIVE</span><span class="dur">${K(l.viewers)}</span></div>
      <div class="fc-txt"><div class="t">${esc(l.titulo)}</div><div class="c">${av(can[l.cid], "av18")} ${nom(can[l.cid])}</div></div></a>`).join("")}</div>`}
  <div class="card mt"><div class="card-cab"><div><h3>Los 5 más vistos · últimas 6 horas</h3></div></div><div class="lienzo l260"><canvas id="g6"></canvas></div></div>`;
  alCambiarPais(ruta);
  $$(".chips-cat button").forEach((b) => (b.onclick = () => { sessionStorage.setItem("vz_cat", b.dataset.c); ruta(); }));
  alPestana("vv", (k) => { sessionStorage.setItem("vz_vvista", k); ruta(); });
  alPestana("vplat", (k) => { sessionStorage.setItem("vz_plat", k); ruta(); });
  const top5 = orden.slice(0, 5).map((x) => x.cid);
  const { tiempos, por } = await seriesRecientes(p, 6, top5);
  grafLineas("g6", tiempos.map(horaH), top5.map((cid, i) => ({ nombre: can[cid]?.nombre, datos: tiempos.map((x) => por[cid]?.[x] ?? null), color: COL[i] })), { maxTicks: 7, spanGaps: true });
};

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
  const orden = Object.keys(mejor).sort((x, y) => tot[y] - tot[x]).slice(0, 40);
  if (!orden.length) { $("#vista").innerHTML = '<div class="tarjeta vacio">Nadie en vivo ahora</div>'; return; }
  let act = localStorage.getItem("vz_mv"); if (!mejor[act]) act = orden[0];
  const cuadro = (cid, i) => `<button class="mv-cuadro ${cid === act ? "activo" : ""}" data-cid="${cid}">
      <span class="mv-th"><img src="https://i.ytimg.com/vi/${mejor[cid].vid}/mqdefault_live.jpg" alt="" loading="lazy" onerror="this.src='https://i.ytimg.com/vi/${mejor[cid].vid}/mqdefault.jpg'"><span class="mv-rk">${i + 1}</span>${cid === act ? '<span class="mv-ya">Mirando</span>' : ""}</span>
      <span class="mv-pie">${av(can[cid], "av18")}<b>${nom(can[cid])}</b></span><span class="mv-num"><span class="dot vivo" style="width:6px;height:6px"></span> <b data-v="${cid}">${K(tot[cid])}</b></span></button>`;
  const cab = (cid) => `<div class="mv-info">${av(can[cid], "av24")}<div><b>${nom(can[cid])}</b><small>${esc(mejor[cid].titulo || "")}</small></div><span class="mv-big"><span class="live">LIVE</span> <b data-v="${cid}">${miles(tot[cid])}</b></span></div>`;
  $("#vista").innerHTML = `<div class="hoy-cab mv-encab"><div><div class="fecha">Mirá un vivo y cambiá de canal con un toque</div><h1>Multipantalla</h1></div><div class="der" style="margin-left:auto">${await selectorPais(true, false)}</div></div><div class="mv-wrap"><div class="mv-fijo"><div class="pz-video" id="mv-video"><iframe src="https://www.youtube-nocookie.com/embed/${mejor[act].vid}?autoplay=1&mute=1&playsinline=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div><div id="mv-cab">${cab(act)}</div></div>
    <div class="mv-lado"><div class="mv-tit">Tocá un vivo para verlo ${innerWidth < 900 ? "arriba" : "en grande"} · ordenados por audiencia</div>
    <div class="mv-grid" id="mv-grid">${orden.map(cuadro).join("")}</div></div></div>`;
  alCambiarPais(ruta);
  const enlazar = () => $$(".mv-cuadro").forEach((b) => (b.onclick = () => {
    act = b.dataset.cid; try { localStorage.setItem("vz_mv", act); } catch {}
    $("#mv-video").innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${mejor[act].vid}?autoplay=1&mute=1&playsinline=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    $("#mv-cab").innerHTML = cab(act);
    $("#mv-grid").innerHTML = orden.map(cuadro).join(""); enlazar();
    if (innerWidth < 900) scrollTo({ top: 0, behavior: "smooth" });
  }));
  enlazar();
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
async function catLista() {
  const p = S.pais;
  const [a, can] = await Promise.all([D.ahora(), D.canales()]);
  if (!a || !can) return sinDatos();
  const cats = Object.entries(catStats(a, can, p)).sort((x, y) => y[1].viewers - x[1].viewers);
  const tot = Math.max(1, cats.reduce((s, x) => s + x[1].viewers, 0));
  $("#vista").innerHTML = `
  <div class="hoy-cab"><div><div class="fecha">${cats.length} categorías al aire</div><h1>Categorías</h1></div>${await selectorPais()}</div>
  <div class="termometro">${cats.map(([n, c]) => `<i style="width:${(c.viewers / tot) * 100}%;background:${COL_CAT[n] || "#8a9ab0"}"></i>`).join("")}</div>
  <div class="grid-2 mt">${cats.map(([n, c], i) => `<a class="cat-tile" href="#/categorias/${encodeURIComponent(n)}" style="--c:${COL_CAT[n] || "#8a9ab0"}">
    <div class="ct-top"><span class="rk-pos">${i + 1}</span><b>${esc(n)}</b><span class="ct-pct">${((c.viewers / tot) * 100).toFixed(0)}%</span></div>
    <div class="ct-num">${K(c.viewers)} <small>mirando · ${c.vivos} vivos</small> ${c.ayer ? `<span class="pill ${c.viewers >= c.ayer ? "sube" : "baja"}">${c.viewers >= c.ayer ? "▲" : "▼"} ${Math.abs(pct(c.viewers, c.ayer))}%</span>` : ""}</div>
    ${c.lider ? `<div class="m-fila">${av(can[c.lider.cid], "av28")}<span class="s-txt"><b>${nom(can[c.lider.cid])}</b><small>${esc(c.lider.titulo)}</small></span></div>` : ""}</a>`).join("") || '<div class="card vacio">Nadie en vivo</div>'}</div>`;
  alCambiarPais(ruta);
}

async function catDetalle(cat) {
  const p = S.pais;
  const [a, can] = await Promise.all([D.ahora(), D.canales()]);
  if (!a || !can) return sinDatos();
  const c = catStats(a, can, p)[cat] || { viewers: 0, vivos: 0, canales: new Set(), lider: null, ayer: 0 };
  const lives = a.lives.filter(enPais(p)).filter((l) => (can[l.cid]?.cat || "Otros / Especializados") === cat);
  const pc = {}; lives.forEach((l) => (pc[l.cid] = (pc[l.cid] || 0) + l.viewers));
  const top5 = Object.entries(pc).sort((x, y) => y[1] - x[1]).slice(0, 5).map((x) => x[0]);
  const pHeat = p === "GL" ? Object.keys((await D.dias()) || {}) : [p];
  const hm = {}; (await Promise.all(pHeat.map((x) => cargar(`heatmap_cat/${x}.json`, 30)))).filter(Boolean).forEach((h) => (h[cat] || []).forEach((x) => (hm[x.dia + "-" + x.hora] = (hm[x.dia + "-" + x.hora] || 0) + x.prom)));
  const { html, pico } = heatmapHTML(hm);
  const L = c.lider;
  $("#vista").innerHTML = `<a href="#/categorias" class="sub" style="display:inline-flex;align-items:center;gap:4px">${ic("back")} Categorías</a>
  <div class="cab" style="margin-top:6px"><h1>${esc(cat)}</h1><div class="der">${await selectorPais()}</div></div>
  <div class="grid g3">
    <div class="tarjeta kpi"><div class="ico">${ic("users")}</div><div><div class="num">${K(c.viewers)}</div><div class="lbl">Espectadores ahora</div>${c.ayer ? delta(pct(c.viewers, c.ayer)) : '<span class="delta muted">sin datos de ayer</span>'}</div></div>
    <div class="tarjeta kpi"><div class="ico">${ic("radio")}</div><div><div class="num">${c.vivos}</div><div class="lbl">Transmisiones en vivo</div></div></div>
    <div class="tarjeta" style="display:flex;flex-direction:column;justify-content:center"><div class="sub" style="font-size:11px">Canal más visto ahora</div>${L ? `<div style="display:flex;align-items:center;gap:10px;margin-top:6px">${av(can[L.cid], "av36")}<div style="min-width:0;flex:1"><b>${nom(can[L.cid])}</b><div class="tit1" style="font-weight:500;color:var(--t2)">${esc(L.titulo)}</div></div><a class="rojo" style="font-weight:700;white-space:nowrap" href="${ytv(L.vid)}" target="_blank" rel="noopener">Ver vivo</a></div>` : '<div class="muted">—</div>'}</div>
  </div>
  <div class="tarjeta mt"><div class="tarjeta-cab"><div><h3>Últimas 12 horas</h3><div class="h3sub">Top 5 canales · ${esc(cat)} · ${esc(await nombrePais(p))}</div></div><div class="der">${bandera(p, "f18")}</div></div><div class="lienzo"><div class="marca-agua">vivos<span style="color:var(--primary)">AR</span></div><canvas id="gcat12"></canvas></div></div>
  <div class="grid g-dash mt">
    <div class="tarjeta"><div class="tarjeta-cab"><div><h3>Actividad semanal</h3><div class="h3sub">Promedio de viewers por día y hora · últimos 14 días · horario Argentina (GMT−3)</div></div></div>${html}
      <div class="pill-pico">Pico habitual: <b>${pico ? DIAS[+pico.k.split("-")[0]] + " " + pico.k.split("-")[1] + "h · " + K(pico.v) + " prom." : "—"}</b></div></div>
    <div class="tarjeta"><div class="tarjeta-cab"><h3>En vivo ahora</h3></div><div class="lista-vivos" style="max-height:340px">${lives.slice(0, 40).map((l, i) => itemVivo(l, i, can)).join("") || '<div class="vacio">Nadie en vivo</div>'}</div></div>
  </div>`;
  alCambiarPais(ruta);
  const { tiempos, por } = await seriesRecientes(p, 12, top5);
  grafLineas("gcat12", tiempos.map(horaDe), top5.map((cid, i) => ({ nombre: can[cid]?.nombre, datos: tiempos.map((t) => por[cid]?.[t] ?? null), color: COL[i] })), { maxTicks: 13 });
}

/* ---------------- Vivos finalizados (con "más vivos finalizados") */
function haceTxt(min) { if (min < 60) return `hace ${Math.max(1, Math.round(min))} min`; if (min < 1440) return `hace ${Math.floor(min / 60)} h`; return `hace ${Math.floor(min / 1440)} d`; }
let finLimite = 60;
V.finalizados = async () => {
  const p = S.pais;
  const [fin, can, a] = await Promise.all([D.fin(), D.canales(), D.ahora()]);
  if (!fin || !can) return sinDatos();
  const res = p === "GL" ? null : await D.resumen(p);
  const cat = sessionStorage.getItem("vz_fcat") || "";
  const todos = fin.filter((f) => (p === "GL" || can[f.cid]?.pais === p) && (!cat || can[f.cid]?.cat === cat));
  const lista = todos.slice(0, finLimite);
  const hoyR = res?.[hoyAR()] || {};
  const titulos = {}; [...(a?.lives || []), ...fin].forEach((x) => { if (!titulos[x.cid]) titulos[x.cid] = x.titulo; });
  const hoyLista = Object.entries(hoyR).filter(([cid]) => can[cid] && (!cat || can[cid].cat === cat)).sort((x, y) => y[1].pico - x[1].pico);
  const todasCats = [...new Set(Object.values(can).map((c) => c.cat))].sort();
  const at = tAhora();
  $("#vista").innerHTML = `<div>
    <div class="hoy-cab"><div><div class="fecha">${todos.length} vivos terminados</div><h1>Archivo de vivos</h1></div></div>
    ${hoyLista.length ? `<div class="sec-cab" style="margin-top:0"><h2>Transmitieron hoy</h2><span class="muted">${hoyLista.length} canales · por pico</span></div><div class="carrusel">${hoyLista.slice(0, 30).map(([cid, r]) => `<a class="tarj-alza" style="--c:var(--primary)" href="#/canal/${cid}"><div class="m-fila">${av(can[cid], "av36")}<b class="m-nom">${nom(can[cid])}</b></div><div class="ta-num">${K(r.pico)}</div><div class="s-tit" style="border:0;padding:0">pico de hoy · ${dur(r.min)} al aire</div></a>`).join("")}</div>` : ""}
    <div class="cab" style="margin-top:18px"><div><div class="sub">Filtrá por país y categoría</div></div>
      <div class="der"><span class="etq">País</span>${await selectorPais(false, true)}<span class="etq">Categoría</span><span class="select"><select id="f-cat"><option value="">Todas</option>${todasCats.map((c) => `<option ${c === cat ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></span></div></div>
    <div class="grid-fin">${lista.map((f) => `<a class="fin-card" href="${ytv(f.vid)}" target="_blank" rel="noopener"><div class="th"><img src="${thumb(f.vid)}" loading="lazy" alt=""><span class="badge-dur">${dur(f.dur)}</span></div>
      <div class="cuerpo"><div class="linea-canal">${av(can[f.cid], "av18")}<span>${nom(can[f.cid])}</span></div><div class="tit2" style="margin:4px 0 8px">${esc(f.titulo)}</div>
      <div class="pie-fin"><div><div class="mini-lbl">TERMINÓ CON</div><b class="rojo">${miles(f.ultv ?? f.prom)}</b></div><span class="muted">${haceTxt(at - f.fin)}</span></div></div></a>`).join("") || '<div class="tarjeta vacio" style="grid-column:1/-1">Todavía no terminó ningún vivo con estos filtros</div>'}</div>
    ${todos.length > finLimite ? '<div style="text-align:center;margin-top:16px"><button class="btn gris" id="mas-fin">Más vivos finalizados</button></div>' : ""}
  </div>
  </div>`;
  alCambiarPais(() => { finLimite = 60; ruta(); });
  $("#f-cat").onchange = (e) => { sessionStorage.setItem("vz_fcat", e.target.value); finLimite = 60; ruta(); };
  const mf = $("#mas-fin"); if (mf) mf.onclick = () => { finLimite += 60; ruta(); };
};

/* ---------------- Informes */
function varCelda(n) { return n == null ? '<span class="muted">—</span>' : `<span class="delta ${n > 0 ? "sube" : n < 0 ? "baja" : "muted"}">${n > 0 ? "+" : ""}${miles(n)}</span>`; }
async function informe(campo, titulo, icono) {
  const p = S.pais;
  const per = +(sessionStorage.getItem("vz_iper") || 7), cat = sessionStorage.getItem("vz_icat") || "";
  const [can, s0, sA, sB] = await Promise.all([D.canales(), statsEn(0), statsEn(per), statsEn(per * 2)]);
  if (!can || !s0.fecha) return sinDatos("Las estadísticas de los canales se actualizan cada 6 horas.");
  const v = (s, cid) => s.datos?.[cid]?.[campo];
  const filas = Object.values(can).filter((c) => (p === "GL" || c.pais === p) && (!cat || c.cat === cat)).map((c) => {
    const g = sA.fecha !== s0.fecha && v(s0, c.id) != null && v(sA, c.id) != null ? v(s0, c.id) - v(sA, c.id) : null;
    const gp = sB.fecha !== sA.fecha && v(sA, c.id) != null && v(sB, c.id) != null ? v(sA, c.id) - v(sB, c.id) : null;
    return { c, g, var: g != null && gp ? Math.round(((g - gp) * 100) / Math.abs(gp)) : null };
  }).filter((f) => f.g != null);
  const todasCats = [...new Set(Object.values(can).map((c) => c.cat))].sort();
  $("#vista").innerHTML = `<div class="cab"><h1>${ic(icono)} ${titulo}</h1></div>
  <div class="filtros"><span class="etq">País:</span>${await selectorPais(false, true)}<span class="etq">Categoría:</span><span class="select"><select id="i-cat"><option value="">Todas</option>${todasCats.map((x) => `<option ${x === cat ? "selected" : ""}>${esc(x)}</option>`).join("")}</select></span>
  <span class="etq">Período:</span><span class="select"><select id="i-per">${[7, 14, 30, 60, 90].map((d) => `<option value="${d}" ${d === per ? "selected" : ""}>Últimos ${d} días</option>`).join("")}</select></span></div>
  ${filas.length ? "" : `<div class="tarjeta vacio" style="margin-bottom:14px">Para este período todavía no hay historial suficiente (los datos empezaron el ${(await D.statsIdx())?.[0] || "—"}). Se completa solo con los días.</div>`}
  <div class="tarjeta" style="padding:6px 8px">${tabla([
    { t: "#", h: (f, i) => `<span class="muted">${i + 1}</span>` },
    { t: "Canal", v: (f) => f.c.nombre, h: (f) => `<a class="celda-canal" href="#/canal/${f.c.id}">${av(f.c, "av28")}<div style="min-width:0"><span style="display:block">${nom(f.c)}</span><span class="sub" style="font-weight:400">${esc(f.c.cat)}</span></div></a>` },
    { t: "Total", n: 1, v: (f) => f.g, h: (f) => `<b>${campo === "videos" ? miles(f.g) : K(f.g)}</b>` },
    { t: "Variación", n: 1, v: (f) => f.var, h: (f) => (f.var == null ? '<span class="muted">—</span>' : `<span class="delta ${f.var >= 0 ? "sube" : "baja"}" title="Comparado con los ${per} días anteriores">${f.var >= 0 ? "+" : ""}${f.var}% ℹ</span>`) },
  ], filas, { orden: 2, limite: 300 })}</div>`;
  alCambiarPais(ruta);
  $("#i-cat").onchange = (e) => { sessionStorage.setItem("vz_icat", e.target.value); ruta(); };
  $("#i-per").onchange = (e) => { sessionStorage.setItem("vz_iper", e.target.value); ruta(); };
}
V.vistas = () => informe("vistas", "Vistas ganadas", "eye");
V.suscriptores = () => informe("subs", "Suscriptores ganados", "userplus");
V.videos = () => informe("videos", "Videos nuevos", "video");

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
  <div class="filtros"><div class="pestanas" id="tipo"><button data-v="v">Videos</button><button data-v="s">Shorts</button></div>
  <span class="select"><select id="c-pais"><option value="GL">Todos los países</option>${Object.entries(ps || {}).map(([k, v]) => `<option value="${k}" ${k === p ? "selected" : ""}>${esc(v)}</option>`).join("")}</select></span>
  <span class="select"><select id="c-ord">${ORD.map(([k, t]) => `<option value="${k}" ${k === orden ? "selected" : ""}>${t}</option>`).join("")}</select></span></div><div id="cont"></div>`;
  const pintar = () => {
    $$("#tipo button").forEach((b) => b.classList.toggle("activo", b.dataset.v === tipo));
    const lista = (vt?.[orden] || []).filter((x) => (tipo === "s") === !!x.short && can[x.cid]);
    $("#cuenta").textContent = `${lista.length} ${tipo === "s" ? "shorts" : "videos"}`;
    $("#cont").innerHTML = lista.length ? `<div class="${tipo === "s" ? "grid-shorts" : "grid-videos"}">${lista.map((x) => tarjetaVideo(x, can)).join("")}</div>` : '<div class="tarjeta vacio">No se encontró contenido con los filtros seleccionados.</div>';
  };
  $("#tipo").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; tipo = b.dataset.v; sessionStorage.setItem("vz_ctipo", tipo); pintar(); };
  $("#c-ord").onchange = (e) => { orden = e.target.value; sessionStorage.setItem("vz_cord", orden); pintar(); };
  $("#c-pais").onchange = (e) => { sessionStorage.setItem("vz_cpais", e.target.value); ruta(); };
  pintar();
};

/* ---------------- Podios globales */
V.podios = async (sel) => {
  const p = S.pais;
  const [po, can] = await Promise.all([cargar(`podios/${p}.json`, 30), D.canales()]);
  if (!can) return sinDatos();
  const TIPOS = [
    ["pico_vivo7", "Vivo más visto", "Pico de espectadores en un vivo terminado · 7 días", (x) => K(x.v), true],
    ["vivo_largo", "Vivo más largo", "Incluye los que siguen al aire", (x) => dur(x.dur), true],
    ["vistas7", "Más vistas", "Vistas ganadas en YouTube · 7 días", (x) => "+" + K(x.v)],
    ["vistas30", "Más vistas del mes", "Vistas ganadas en YouTube · 30 días", (x) => "+" + K(x.v)],
    ["subs7", "Más suscriptores", "Suscriptores ganados · 7 días", (x) => "+" + K(x.v)],
    ["subs30", "Suscriptores del mes", "Suscriptores ganados · 30 días", (x) => "+" + K(x.v)],
    ["crec_mes", "Mayor crecimiento", "Vistas: este mes contra el anterior", (x) => "+" + x.pct + "%"],
    ["salto", "Mayor salto en un día", "Vistas ganadas de un día al otro · 30 días", (x) => "+" + K(x.v)],
    ["videos7", "Más videos subidos", "Videos nuevos · 7 días", (x) => miles(x.v)],
    ["mas_vivos30", "Más vivos", "Transmisiones publicadas · 30 días", (x) => miles(x.v)],
    ["short7", "Short más visto", "Vistas ganadas · 7 días", (x) => "+" + K(x.g7), true],
  ];
  const disp = TIPOS.filter((t) => (po?.[t[0]] || []).length);
  sel = disp.find((t) => t[0] === sel) ? sel : disp[0]?.[0];
  const T = TIPOS.find((t) => t[0] === sel);
  const lista = (po?.[sel] || []).slice(0, 10);
  const link = (x) => (T?.[4] ? (x.short ? `https://www.youtube.com/shorts/${x.vid}` : ytv(x.vid)) : `#/canal/${x.cid}`);
  const tgt = T?.[4] ? ' target="_blank" rel="noopener"' : "";
  const escalon = (x, pos) => x ? `<a class="esc e${pos}" href="${link(x)}"${tgt}>${av(can[x.cid], pos === 1 ? "av80" : "av56")}<b class="en">${nom(can[x.cid])}</b>${T[4] && x.titulo ? `<small>${esc(x.titulo)}</small>` : ""}<span class="ev">${T[3](x)}</span><div class="bloque-p">${pos}</div></a>` : "<div></div>";
  $("#vista").innerHTML = `
  <div class="hoy-cab"><div><div class="fecha">Salón de récords</div><h1>Récords</h1></div>${await selectorPais(false, true)}</div>
  <div class="chips-cat">${disp.map((t) => `<button data-k="${t[0]}" class="${t[0] === sel ? "activo" : ""}">${t[1]}</button>`).join("")}</div>
  ${T ? `<div class="sub mt" style="color:var(--t3)">${T[2]}</div>
  <div class="podio-gr mt">${escalon(lista[1], 2)}${escalon(lista[0], 1)}${escalon(lista[2], 3)}</div>
  <div class="card mt" style="padding:4px 14px">${lista.slice(3).map((x, i) => `<a class="fila-fuera" href="${link(x)}"${tgt}><span class="rk-pos">${i + 4}</span>${av(can[x.cid], "av36")}<span class="s-txt"><b>${nom(can[x.cid])}</b>${T[4] && x.titulo ? `<small>${esc(x.titulo)}</small>` : ""}</span><b style="margin-left:auto;font-family:var(--disp);font-size:18px">${T[3](x)}</b></a>`).join("")}</div>`
  : '<div class="card vacio mt">Los récords se calculan con los días medidos. En unas horas aparecen.</div>'}`;
  alCambiarPais(ruta);
  $$(".chips-cat button").forEach((b) => (b.onclick = () => (location.hash = "#/podios/" + b.dataset.k)));
};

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
      <div><span>Suscriptores</span><b>${K(ult[0])}</b><small>${d30(0) != null ? "+" + K(d30(0)) + " en 30 días" : "—"}</small>${vsPrev(0)}</div>
      <div><span>Vistas totales</span><b>${K(ult[1])}</b><small>${d30(1) != null ? "+" + K(d30(1)) + " en 30 días" : "—"}</small>${vsPrev(1)}</div>
      <div class="clic" id="k-p30"><span>Récord 30 días</span><b>${pico30 ? K(pico30.v) : "—"}</b><small>${pico30 ? pico30.f.split("-").reverse().slice(0, 2).join("/") + " · ver en el gráfico" : ""}</small></div>
      <div><span>Récord histórico</span><b>${rec?.[cid] ? K(rec[cid]) : "—"}</b><small>desde que lo medimos</small></div>
      <div><span>Videos</span><b>${miles(ult[2])}</b><small>${d30(2) != null ? "+" + miles(d30(2)) + " en 30 días" : "—"}</small>${vsPrev(2)}</div>
    </div>
  </section>
  <div class="grid g-dash mt">
    <div style="min-width:0">
      <div class="tarjeta" id="card-graf"><div class="tarjeta-cab"><h3>Espectadores en vivo</h3><div class="der"><div class="menu-wrap"><button class="icono-btn" id="b-mas" title="Más opciones">⋯</button><div class="menu-pop oculto" id="pop-mas"><button id="b-nota">📝 Nueva nota</button><button id="b-notas-ver">👁 Mostrar/ocultar notas</button></div></div><button class="icono-btn" id="b-ampliar" title="Ampliar">⛶</button></div></div>
        <div class="filtros" style="margin-bottom:8px"><span class="etq">Rango</span><span class="select"><select id="rango">${RANGOS.map(([k, t]) => `<option value="${k}">${t}</option>`).join("")}</select></span>
          <span id="r-pers" class="oculto" style="display:inline-flex;gap:6px;align-items:center"><span class="etq">Desde:</span><input type="date" id="d1" class="inp"><span class="etq">Hasta:</span><input type="date" id="d2" class="inp"><button class="btn gris" id="b-aplicar">Aplicar</button></span>
          <span style="display:inline-flex;gap:4px"><button class="btn gris zb" data-z="-">−</button><button class="btn gris zb" data-z="+">+</button><button class="btn gris zb" data-z="0">⟲</button></span>
          <label class="sw"><input type="checkbox" id="t-prog"><span></span> Programas</label><label class="sw"><input type="checkbox" id="t-vivos"><span></span> Vivos</label></div>
        <div class="lienzo"><canvas id="gc"></canvas></div><div class="grid-kpi4" id="kpi-r"></div></div>
      <div id="metricas"></div>
    </div>
    <div style="display:flex;flex-direction:column;gap:14px;min-width:0">
      <div class="tarjeta"><div class="tarjeta-cab"><h3>Programación</h3></div>
        ${prog && (prog.actual || prog.luego) ? `${prog.actual ? `<div style="font-size:12.5px;margin-bottom:6px"><b class="amarillo">Programa actual</b> · ${esc(prog.actual.titulo)}${prog.actual.termina ? ` · termina ${hhmmMd(prog.actual.termina)} <span class="muted">(faltan ${dur(prog.actual.termina - prog.md)})</span>` : ""}</div>` : ""}
          ${prog.luego ? `<div style="font-size:12.5px"><b class="amarillo">Luego</b> · ${esc(prog.luego.titulo)} a las ${hhmmMd(prog.luego.ini)} <span class="muted">(en ${dur(prog.luego.ini - prog.md)})</span></div>` : ""}` : '<div class="sub">Se arma sola con lo que el canal transmite cada día.</div>'}
        <div class="pestanas mt" id="tabs" style="width:100%;display:flex"><button data-t="vivos" class="activo" style="flex:1">Vivos</button><button data-t="titulos" style="flex:1">Títulos</button><button data-t="notas" style="flex:1">Notas</button></div>
        <div id="tab-c" class="mt" style="max-height:560px;overflow:auto"></div></div>
      ${compFrec ? `<div class="tarjeta"><div class="mini-lbl">COMPARACIÓN FRECUENTE</div><div style="display:flex;align-items:center;justify-content:space-around;margin:12px 0;text-align:center">${[compFrec.a, compFrec.b].map((x) => `<div>${av(can[x], "av44")}<div style="font-weight:700;font-size:12.5px;margin-top:4px">${nom(can[x])}</div><div class="sub">Prom. hoy ${K(res[hoyAR()]?.[x]?.prom || 0)}</div></div>`).join('<span class="vs">vs</span>')}</div><a class="rojo" style="display:block;text-align:center;font-weight:700;font-size:12.5px" href="#/comparar/${compFrec.a}/${compFrec.b}">Ver comparación completa →</a></div>` : ""}
    </div>
  </div>
  ${["Videos", "Shorts"].map((tipo) => `<div class="tarjeta mt"><div class="tarjeta-cab"><h3>${tipo} más vistos</h3><div class="der"><span class="select"><select class="ord-v" data-tipo="${tipo}"><option value="g7">Populares (últimos 7 días)</option><option value="g30" selected>Populares (últimos 30 días)</option><option value="vistas">Más vistos históricamente</option><option value="pub">Más recientes</option></select></span></div></div>
    <div class="fila-h" id="fila-${tipo}"></div><a class="rojo ver-mas" data-tipo="${tipo}" style="display:inline-block;margin-top:8px;font-weight:700;font-size:12.5px;cursor:pointer">Ver más ${tipo.toLowerCase()} de ${nom(c)}</a></div>`).join("")}`;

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
    $("#kpi-r").innerHTML = [["PICO MÁXIMO", miles(mx), imx >= 0 && mx ? fechaHora(tiempos[imx]) : ""], ["PROMEDIO ESPECTADORES", miles(prom), "media del período (sin contar fuera del aire)"], ["MG GANADOS", datos.mgGan ? miles(datos.mgGan) : "—", "ganados en el período"], ["INTERACCIÓN REAL", datos.mgGan && prom ? (datos.mgGan / prom * 1000).toFixed(1).replace(".", ",") : "—", "likes c/1.000 esp. activos"]].map(([t, v, s]) => `<div class="k4"><div class="mini-lbl">${t}</div><b>${v}</b><div class="sub" style="font-size:10.5px">${s}</div></div>`).join("");
    const largo = tiempos.length && tiempos[tiempos.length - 1] - tiempos[0] > 1440;
    const series = [{ nombre: "Espectadores", datos: vals, color: COL[0] }];
    const mgT = datos.mgTot; const hayMg = Object.keys(mgT).length > 1;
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
V.audiencia = async (per) => {
  per = per || "d7";
  const [au, can] = await Promise.all([cargar("audiencia/AR.json", 30), D.canales()]);
  if (!au || !can) return sinDatos("Las horas vistas se calculan una vez por hora. En un rato aparecen.");
  const P = au.periodos[per] || { canales: [], cats: {} };
  const totHv = P.canales.reduce((s, x) => s + x.hv, 0);
  const cats = Object.entries(P.cats || {}).sort((a, b) => b[1].hv - a[1].hv);
  $("#vista").innerHTML = `
  <div class="cab"><div><h1>Audiencia acumulada</h1><div class="sub">Cuánto se miró de verdad: horas vistas, promedio de espectadores y tiempo al aire · Argentina</div></div></div>
  ${pestanasPer(per, PERIODOS, "per")}
  <div class="cifras mt">
    <div><span class="et">Horas vistas</span><b>${K(totHv)}</b><small>${P.dias ? `${fechaCorta(P.desde)} al ${fechaCorta(P.hasta)} · ${P.dias} día${P.dias > 1 ? "s" : ""}` : "sin datos para este período"}</small></div>
    <div><span class="et">Canales medidos</span><b>${P.canales.length}</b><small>con al menos un vivo</small></div>
    <div><span class="et">Líder</span><b style="font-size:24px">${P.canales[0] ? nom(can[P.canales[0].cid]) : "—"}</b><small>${P.canales[0] ? hsVistas(P.canales[0].hv) + " vistas" : ""}</small></div>
  </div>
  <section class="seccion"><div class="seccion-cab"><h2>Por tipo de medio</h2><span>Participación en las horas vistas del período</span></div>
    <div class="grid-medios">${cats.map(([n, c]) => `<a class="medio" href="#/categorias/${encodeURIComponent(n)}" style="--c:${COL_CAT[n] || "#8a9ab0"}"><div class="l1"><b>${esc(n)}</b><span>${totHv ? ((c.hv / totHv) * 100).toFixed(1).replace(".", ",") : 0}%</span></div>
      <div class="riel"><i style="width:${totHv ? (c.hv / totHv) * 100 : 0}%"></i></div><div class="l2">${hsVistas(c.hv)} vistas · ${c.canales} canales</div>
      <div class="caras">${c.top.slice(0, 4).map((cid) => av(can[cid], "av22")).join("")}<span>${c.top[0] ? "lidera " + nom(can[c.top[0]]) : ""}</span></div></a>`).join("") || '<div class="vacio">Sin datos</div>'}</div></section>
  <section class="seccion"><div class="seccion-cab"><h2>Ranking de canales</h2><span>Tocá una columna para ordenar</span></div>
  ${tabla([
    { t: "#", h: (_, i) => `<span class="muted">${i + 1}</span>` },
    { t: "Canal", v: (x) => can[x.cid]?.nombre || "", h: (x) => `<a class="celda-canal" href="#/canal/${x.cid}">${av(can[x.cid], "av28")}<span>${nom(can[x.cid])}<small>${esc(can[x.cid]?.cat || "")}</small></span></a>` },
    { t: "Horas vistas", n: 1, v: (x) => x.hv, h: (x) => `<b>${K(x.hv)}</b>` },
    { t: "Promedio", n: 1, v: (x) => x.prom, h: (x) => miles(x.prom) },
    { t: "Al aire", n: 1, v: (x) => x.min, h: (x) => dur(x.min), cls: "ocultar-movil" },
    { t: "Pico", n: 1, v: (x) => x.pico, h: (x) => K(x.pico), cls: "ocultar-movil" },
  ], P.canales, { orden: 2, limite: 100 })}</section>
  <p class="nota-al-pie">Horas vistas = espectadores promedio × tiempo al aire. Es la medida que usan las mediciones de audiencia para comparar canales que transmiten distinta cantidad de horas.</p>`;
  alPestana("per", (k) => (location.hash = "#/audiencia/" + k));
};

/* ---------------- Ranking por programa */
const nomProg = (p) => p.prog.charAt(0) + p.prog.slice(1).toLowerCase();
V.programas = async (per, ord) => {
  per = per || "d7"; ord = ord || "hv";
  const [pr, can] = await Promise.all([cargar("programas/AR.json", 30), D.canales()]);
  if (!pr || !can) return sinDatos("Los programas se calculan una vez por hora. En un rato aparecen.");
  const lista = (pr[per] || []).filter((x) => x.min >= 20 && x.min / x.emisiones <= 720).slice().sort((a, b) => b[ord] - a[ord]);
  const top3 = lista.slice(0, 3);
  $("#vista").innerHTML = `
  <div class="cab"><div><h1>Ranking de programas</h1><div class="sub">Cada programa por separado, no solo el canal · Argentina · las señales de 24 horas están en Audiencia</div></div></div>
  <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">${pestanasPer(per, [["d7", "Últimos 7 días"], ["d30", "Últimos 30 días"]], "per")}
    ${pestanasPer(ord, [["hv", "Horas vistas"], ["prom", "Promedio"], ["pico", "Pico"]], "ord")}</div>
  <div class="podio-prog mt">${top3.map((x, i) => `<a class="pp-prog" href="${x.vid ? ytv(x.vid) : "#/canal/" + x.cid}" ${x.vid ? 'target="_blank" rel="noopener"' : ""}><span class="n">${i + 1}</span>
    <div class="foto"><img src="${x.vid ? thumb(x.vid) : ""}" alt="" loading="lazy"></div><div class="volanta">${nom(can[x.cid])}</div><h3>${esc(nomProg(x))}</h3>
    <div class="nums"><div><b>${K(x.hv)}</b><small>horas vistas</small></div><div><b>${K(x.prom)}</b><small>promedio</small></div><div><b>${K(x.pico)}</b><small>pico</small></div></div></a>`).join("") || '<div class="vacio">Todavía no hay programas terminados en este período</div>'}</div>
  <section class="seccion mt"><div class="seccion-cab"><h2>Todos los programas</h2><span>Se agrupan las emisiones por nombre del programa</span></div>
  ${tabla([
    { t: "#", h: (_, i) => `<span class="muted">${i + 1}</span>` },
    { t: "Programa", v: (x) => x.prog, h: (x) => `<a class="celda-canal" href="#/canal/${x.cid}">${av(can[x.cid], "av28")}<span>${esc(nomProg(x))}<small>${nom(can[x.cid])}</small></span></a>` },
    { t: "Promedio", n: 1, v: (x) => x.prom, h: (x) => `<b>${miles(x.prom)}</b>` },
    { t: "Pico", n: 1, v: (x) => x.pico, h: (x) => K(x.pico) },
    { t: "Horas vistas", n: 1, v: (x) => x.hv, h: (x) => K(x.hv), cls: "ocultar-movil" },
    { t: "Emisiones", n: 1, v: (x) => x.emisiones, h: (x) => `${x.emisiones} · ${dur(x.min)}`, cls: "ocultar-movil" },
  ], lista, { limite: 150 })}</section>`;
  alPestana("per", (k) => (location.hash = `#/programas/${k}/${ord}`));
  alPestana("ord", (k) => (location.hash = `#/programas/${per}/${k}`));
};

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
V.multi = async () => {
  const [m, a, can, ms] = await Promise.all([cargar("multi.json", 5), D.ahora(), D.canales(), cargar("multi_serie.json", 10)]);
  if (!m || !a || !can) return sinDatos("La medición de Twitch y Kick arranca con la próxima tanda del recolector (cada 10 minutos).");
  const filas = Object.entries(m.canales).map(([cid, x]) => {
    const yt = a.por_canal?.[cid] || 0, tw = x.tw?.vivo || 0, kk = x.kk?.vivo || 0;
    return { cid, yt, tw, kk, tot: yt + tw + kk, x };
  }).sort((p, q) => q.tot - p.tot || ((q.x.tw?.seg || 0) - (p.x.tw?.seg || 0)));
  const vivos = filas.filter((f) => f.tw || f.kk);
  const T = filas.reduce((s, f) => ({ yt: s.yt + f.yt, tw: s.tw + f.tw, kk: s.kk + f.kk }), { yt: 0, tw: 0, kk: 0 });
  const chip = (txt, cls) => `<span class="plat ${cls}">${txt}</span>`;
  $("#vista").innerHTML = `
  <div class="cab"><div><h1>Multiplataforma</h1><div class="sub">Los canales argentinos que transmiten a la vez en YouTube, Twitch y Kick · medición cada 10 minutos</div></div></div>
  <div class="cifras"><div><span class="et">YouTube (estos canales)</span><b>${K(T.yt)}</b></div><div><span class="et">Twitch</span><b style="color:#a970ff">${K(T.tw)}</b></div><div><span class="et">Kick</span><b style="color:#53fc18">${K(T.kk)}</b></div></div>
  <section class="seccion"><div class="seccion-cab"><h2>Al aire fuera de YouTube</h2><span>${vivos.length} canales en vivo ahora en Twitch o Kick</span></div>
    ${vivos.length ? vivos.map((f) => `<a class="fila-rk" href="#/canal/${f.cid}">${av(can[f.cid], "av28")}<span class="txt"><b>${nom(can[f.cid])}</b><small>${esc(f.x.tw?.titulo || f.x.kk?.titulo || "")}</small></span>
      <span class="plats">${f.yt ? chip("YT " + K(f.yt), "yt") : ""}${f.tw ? chip("Twitch " + K(f.tw), "tw") : ""}${f.kk ? chip("Kick " + K(f.kk), "kk") : ""}</span></a>`).join("") : '<div class="vacio">Ahora nadie está en vivo en Twitch ni en Kick</div>'}</section>
  <section class="seccion"><div class="seccion-cab"><h2>Hoy, plataforma por plataforma</h2><span>Espectadores totales de Argentina</span></div><div class="lienzo l260"><canvas id="g-multi"></canvas></div></section>
  <section class="seccion"><div class="seccion-cab"><h2>Canales con cuenta en otras plataformas</h2><span>Se detectan solos por el mismo nombre de usuario; si alguno está mal, avisame y lo corrijo</span></div>
  ${tabla([
    { t: "Canal", v: (f) => can[f.cid]?.nombre || "", h: (f) => `<a class="celda-canal" href="#/canal/${f.cid}">${av(can[f.cid], "av28")}<span>${nom(can[f.cid])}<small>${esc(can[f.cid]?.cat || "")}</small></span></a>` },
    { t: "YouTube", n: 1, v: (f) => f.yt, h: (f) => (f.yt ? `<b>${K(f.yt)}</b>` : '<span class="muted">—</span>') },
    { t: "Twitch", n: 1, v: (f) => f.tw, h: (f) => (f.x.tw ? `<a href="https://twitch.tv/${f.x.tw.u}" target="_blank" rel="noopener" style="color:#a970ff">${f.tw ? K(f.tw) : "fuera"}</a>` : '<span class="muted">—</span>') },
    { t: "Kick", n: 1, v: (f) => f.kk, h: (f) => (f.x.kk ? `<a href="https://kick.com/${f.x.kk.u}" target="_blank" rel="noopener" style="color:#53fc18">${f.kk ? K(f.kk) : "fuera"}</a>` : '<span class="muted">—</span>') },
    { t: "Total", n: 1, v: (f) => f.tot, h: (f) => `<b>${K(f.tot)}</b>` },
  ], filas, { orden: 4 })}</section>`;
  const hoy = Object.keys(ms || {}).sort().pop(), serie = (ms || {})[hoy] || [];
  if (serie.length) grafLineas("g-multi", serie.map((p) => horaDe(p[0])), [{ nombre: "YouTube", datos: serie.map((p) => p[1]), color: "#38bdf8" }, { nombre: "Twitch", datos: serie.map((p) => p[2]), color: "#a970ff" }, { nombre: "Kick", datos: serie.map((p) => p[3]), color: "#53fc18" }], { maxTicks: 12 });
};

/* ---------------- Ranking público mensual (vistas ganadas en YouTube) */
const URL_PUBLICA = "https://jro-ar.github.io/livedata-ar/";
V.ranking = async (pais, cat, per) => {
  const [idx, can, paisesN] = await Promise.all([cargar("rankings/indice.json", 30), D.canales(), D.paises()]);
  if (!idx || !idx.periodos?.length || !can) return sinDatos("El ranking se calcula una vez por hora con las estadísticas de YouTube.");
  pais = pais || S.pais || "AR"; cat = decodeURIComponent(cat || "todas");
  const meses = idx.periodos.filter((x) => /^\d{4}-\d{2}$/.test(x.clave));
  per = per || (meses[0]?.clave || "semana");
  const R = await cargar(`rankings/${per}.json`, 30);
  if (!R) return sinDatos();
  const fila = (cid, x) => ({ cid, v: x[0], vp: x[1], c: can[cid] });
  const todos = Object.entries(R.c).map(([cid, x]) => fila(cid, x)).filter((f) => f.c);
  const glob = todos.slice().sort((a, b) => b.v - a.v); const gpos = {}; glob.forEach((f, i) => (gpos[f.cid] = i + 1));
  const globP = todos.filter((f) => f.vp > 0).sort((a, b) => b.vp - a.vp); const gposP = {}; globP.forEach((f, i) => (gposP[f.cid] = i + 1));
  const enPaisF = todos.filter((f) => pais === "GL" || f.c.pais === pais);
  const cuentaCat = {}; enPaisF.forEach((f) => (cuentaCat[f.c.cat] = (cuentaCat[f.c.cat] || 0) + 1));
  const lista = enPaisF.filter((f) => cat === "todas" || f.c.cat === cat).sort((a, b) => b.v - a.v);
  const prevOrden = lista.filter((f) => f.vp > 0).slice().sort((a, b) => b.vp - a.vp); const posP = {}; prevOrden.forEach((f, i) => (posP[f.cid] = i + 1));
  const hayPrev = !!R.prev_desde;
  const paises = Object.entries(paisesN || {}).filter(([k]) => todos.some((f) => f.c.pais === k)).sort((a, b) => a[1].localeCompare(b[1]));
  const nombrePais = pais === "GL" ? "Global" : (paisesN || {})[pais] || pais;
  const titulo = `RatingStream · YouTube ${nombrePais}${cat !== "todas" ? " · " + cat : ""} · ${R.nombre}`;
  const enlace = `${URL_PUBLICA}#/ranking/${pais}/${encodeURIComponent(cat)}/${per}`;
  const cambio = (f, i) => { if (!hayPrev) return ""; const p = posP[f.cid]; if (!p) return '<span class="pos-n">nuevo</span>'; const d = p - (i + 1); return d > 0 ? `<span class="pos-s">▲ ${d}</span>` : d < 0 ? `<span class="pos-b">▼ ${-d}</span>` : '<span class="pos-i">=</span>'; };
  const varp = (f) => (f.vp ? Math.round(((f.v - f.vp) / f.vp) * 100) : null);
  const parcial = R.desde && R.hasta && (new Date(R.hasta) - new Date(R.desde)) / 864e5 < (per === "semana" ? 7 : per === "d30" ? 30 : 27);
  $("#vista").innerHTML = `
  <div class="rk-cab"><div class="volanta">Ranking público · gratis</div><h1>Los canales de YouTube más vistos</h1>
    <p>Cuántas vistas sumó cada canal en el período, cuánto creció contra el período anterior y cómo cambió su puesto.</p></div>
  <div class="rk-filtros">
    <span class="select"><select id="rk-pais"><option value="GL" ${pais === "GL" ? "selected" : ""}>🌎 Global</option>${paises.map(([k, n]) => `<option value="${k}" ${k === pais ? "selected" : ""}>${esc(n)}</option>`).join("")}</select></span>
    <span class="select"><select id="rk-cat"><option value="todas">Todas las categorías (${enPaisF.length})</option>${Object.entries(cuentaCat).sort((a, b) => b[1] - a[1]).map(([k, n]) => `<option value="${esc(k)}" ${k === cat ? "selected" : ""}>${esc(k)} (${n})</option>`).join("")}</select></span>
    <span class="select"><select id="rk-per">${idx.periodos.map((x) => `<option value="${x.clave}" ${x.clave === per ? "selected" : ""}>${esc(x.nombre)}</option>`).join("")}</select></span>
    <div class="rk-acc"><button class="btn gris" id="rk-pdf">⤓ PDF</button><a class="btn gris" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(titulo + " " + enlace)}">WhatsApp</a><a class="btn gris" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(titulo)}&url=${encodeURIComponent(enlace)}">X</a><a class="btn gris" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(enlace)}">Facebook</a><button class="btn gris" id="rk-copiar">🔗 Copiar link</button></div>
  </div>
  <a class="card rk-vivo" href="#/audiencia/${per === "semana" ? "d7" : per === "d30" ? "d30" : "mes"}">📡 ¿Y en vivo? Mirá el ranking de <b>horas vistas en vivo</b> — cuánto se miró de verdad cada canal mientras transmitía ›</a>
  <div class="rk-periodo">${esc(titulo)} <span class="muted">· del ${fechaCorta(R.desde)} al ${fechaCorta(R.hasta)}${parcial ? " · período parcial: medimos desde el " + fechaCorta(R.desde) : ""}</span></div>
  <div class="card rk-tabla"><table class="standings"><thead><tr><th>#</th><th>Canal</th><th class="n">Vistas</th><th class="n">${hayPrev ? "vs anterior" : ""}</th><th class="n">Puesto</th><th class="n ocultar-movil">Global</th></tr></thead><tbody>
    ${lista.slice(0, 100).map((f, i) => { const vp = varp(f); return `<tr onclick="location.hash='#/canal/${f.cid}'"><td class="rk-pos">${i + 1}</td>
      <td><span class="celda-canal">${av(f.c, "av36")}<span>${nom(f.c)}<small>${f.c.handle ? "@" + esc(f.c.handle.replace(/^@/, "")) + " · " : ""}${bandera(f.c.pais, "f14")} ${esc(f.c.cat || "")}</small></span></span></td>
      <td class="n"><b>${K(f.v)}</b></td><td class="n">${vp == null ? "" : `<span class="pill ${vp >= 0 ? "sube" : "baja"}">${vp >= 0 ? "+" : ""}${vp}%</span>`}</td><td class="n">${cambio(f, i)}</td>
      <td class="n ocultar-movil muted">#${gpos[f.cid]}${hayPrev && gposP[f.cid] && gposP[f.cid] !== gpos[f.cid] ? ` <small>(${gposP[f.cid] > gpos[f.cid] ? "+" : ""}${gposP[f.cid] - gpos[f.cid]})</small>` : ""}</td></tr>`; }).join("") || '<tr><td colspan="6" class="vacio">Sin canales para este filtro</td></tr>'}
  </tbody></table></div>
  <div class="card mt metodo"><h3>Cómo se mide</h3>
    <p><b>Vistas</b> = cuántas reproducciones nuevas sumó el canal en YouTube durante el período (videos, vivos y shorts). Se calcula restando el total de vistas públicas del canal al final del período menos el total al inicio.</p>
    <p><b>vs anterior</b> = cuánto más o menos vistas sumó comparado con el período anterior de igual duración. <b>Puesto</b> = cuántos lugares subió (▲) o bajó (▼) en este mismo ranking. <b>Global</b> = su lugar entre todos los canales que medimos en ${idx.periodos.length ? "los 16 países" : "todos los países"}.</p>
    <p>Datos públicos de YouTube tomados varias veces por día. Podés citar este ranking mencionando la fuente.</p></div>`;
  const ir = (p, c, r) => (location.hash = `#/ranking/${p}/${encodeURIComponent(c)}/${r}`);
  $("#rk-pais").onchange = (e) => ir(e.target.value, "todas", per);
  $("#rk-cat").onchange = (e) => ir(pais, e.target.value, per);
  $("#rk-per").onchange = (e) => ir(pais, cat, e.target.value);
  $("#rk-pdf").onclick = () => window.print();
  $("#rk-copiar").onclick = async () => { try { await navigator.clipboard.writeText(enlace); aviso("Link copiado"); } catch { aviso(enlace); } };
  document.title = titulo;
};

/* ============================================================ INTELIGENCIA (propio de RatingStream) */
function percentil(arr, v) { if (!arr.length || v == null) return null; const menores = arr.filter((x) => x < v).length, iguales = arr.filter((x) => x === v).length; return ((menores + iguales / 2) / arr.length) * 100; }

/* ---------------- Audiencia real: interacción por cada 1.000 espectadores */
V.real = async () => {
  const [a, can] = await Promise.all([D.ahora(), D.canales()]);
  if (!a || !can) return sinDatos();
  const base = a.lives.filter((l) => l.p === "AR" && l.viewers >= 1000).map((l) => {
    const mgH = l.mg2h != null && l.mg2h_min ? (l.mg2h * 60) / l.mg2h_min : null;
    return { l, c: can[l.cid], chatK: l.chat != null ? (l.chat / l.viewers) * 1000 : null, mgK: mgH != null ? (mgH / l.viewers) * 1000 : null };
  });
  const chats = base.map((x) => x.chatK).filter((x) => x != null), mgs = base.map((x) => x.mgK).filter((x) => x != null);
  base.forEach((x) => {
    const ps = [percentil(chats, x.chatK), percentil(mgs, x.mgK)].filter((p) => p != null);
    x.score = ps.length ? Math.round(ps.reduce((s, p) => s + p, 0) / ps.length) : null;
    x.nivel = x.score == null ? ["Sin datos", "gris"] : x.score >= 65 ? ["Muy alta", "verde"] : x.score >= 40 ? ["Normal", "azul"] : x.score >= 15 ? ["Baja", "amarillo"] : ["Muy baja", "rojo"];
  });
  const con = base.filter((x) => x.score != null).sort((p, q) => q.score - p.score);
  const sinChat = !chats.length;
  const tarjeta = (x) => `<a class="real-card" href="#/canal/${x.l.cid}"><div class="rc-top">${av(x.c, "av36")}<div class="s-txt"><b>${nom(x.c)}</b><small>${K(x.l.viewers)} mirando · ${esc(x.c?.cat || "")}</small></div><span class="nivel ${x.nivel[1]}">${x.nivel[0]}</span></div>
    <div class="medidor"><i style="width:${x.score ?? 0}%"></i></div><div class="rc-nums"><span>💬 <b>${x.chatK != null ? x.chatK.toFixed(1).replace(".", ",") : "—"}</b> msj/min</span><span>❤️ <b>${x.mgK != null ? x.mgK.toFixed(1).replace(".", ",") : "—"}</b> MG/hora</span><span class="muted">cada 1.000 espectadores</span></div></a>`;
  $("#vista").innerHTML = `
  <div class="rk-cab"><div class="volanta">Exclusivo de RatingStream</div><h1>Audiencia real</h1>
    <p>No alcanza con saber cuántos miran: importa cuántos participan. Medimos cuánto chatean y cuántos "me gusta" ponen por cada 1.000 espectadores, y lo comparamos con el resto de los vivos. Una interacción muy baja para el tamaño de la audiencia es una señal de alerta.</p></div>
  ${sinChat ? '<div class="card" style="margin-bottom:14px">💬 La medición del chat se activa con la próxima tanda del recolector. Mientras tanto el índice usa solo los "me gusta".</div>' : ""}
  <div class="grid-2">
    <div><div class="sec-cab" style="margin-top:0"><h2>Más participación</h2></div>${con.slice(0, 5).map(tarjeta).join("") || '<div class="card vacio">Juntando datos…</div>'}</div>
    <div><div class="sec-cab" style="margin-top:0"><h2>Menos participación</h2></div>${con.slice(-5).reverse().map(tarjeta).join("") || '<div class="card vacio">Juntando datos…</div>'}</div>
  </div>
  <div class="card mt"><div class="card-cab"><div><h3>Todos los vivos con más de 1.000 espectadores</h3><small>Ordená tocando cada columna</small></div></div>
  ${tabla([
    { t: "Canal", v: (x) => x.c?.nombre || "", h: (x) => `<a class="celda-canal" href="#/canal/${x.l.cid}">${av(x.c, "av28")}<span>${nom(x.c)}<small>${esc(x.c?.cat || "")}</small></span></a>` },
    { t: "Mirando", n: 1, v: (x) => x.l.viewers, h: (x) => K(x.l.viewers) },
    { t: "Chat c/1000", n: 1, v: (x) => x.chatK, h: (x) => (x.chatK != null ? x.chatK.toFixed(1).replace(".", ",") : "—") },
    { t: "MG/h c/1000", n: 1, v: (x) => x.mgK, h: (x) => (x.mgK != null ? x.mgK.toFixed(1).replace(".", ",") : "—") },
    { t: "Índice", n: 1, v: (x) => x.score, h: (x) => (x.score != null ? `<span class="nivel ${x.nivel[1]}">${x.score} · ${x.nivel[0]}</span>` : "—") },
  ], base, { orden: 4 })}</div>
  <div class="card mt metodo"><h3>Cómo se calcula</h3><p>Para cada vivo tomamos los mensajes por minuto del chat y los "me gusta" por hora, y los dividimos por la cantidad de espectadores. Después vemos en qué lugar queda contra todos los vivos argentinos con más de 1.000 espectadores (0 = el que menos participa, 100 = el que más). El índice es el promedio de las dos posiciones.</p>
  <p><b>Importante:</b> un índice bajo no prueba que haya audiencia falsa. Hay formatos que chatean poco por naturaleza, como las señales de noticias de 24 horas o los vivos con el chat restringido. Es una señal para mirar con más atención, no una acusación.</p></div>`;
};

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
async function vistaMenciones(grupo, per, cfg) {
  per = per || "hoy";
  const dias = { hoy: 1, d7: 7, d30: 30 }[per] || 1;
  const [m, can] = await Promise.all([menciones(dias), D.canales()]);
  const lista = Object.values(m[grupo] || {}).map((x) => ({ ...x, puntos: x.exp / 60 + x.chat * 20 })).sort((a, b) => b.puntos - a.puntos);
  const max = Math.max(1, ...lista.map((x) => x.puntos));
  $("#vista").innerHTML = `
  <div class="rk-cab"><div class="volanta">Exclusivo de RatingStream</div><h1>${cfg.titulo}</h1><p>${cfg.bajada}</p></div>
  ${pestanasPer(per, [["hoy", "Hoy"], ["d7", "7 días"], ["d30", "30 días"]], "per")}
  <div class="mt">${lista.length ? lista.slice(0, 40).map((x, i) => {
    const top = Object.entries(x.can).sort((a, b) => b[1][0] * b[1][2] + b[1][1] * 20 - (a[1][0] * a[1][2] + a[1][1] * 20)).slice(0, 5);
    return `<div class="menc"><div class="menc-cab"><span class="rk-pos">${i + 1}</span><b class="menc-n">${esc(x.n)}</b><div class="menc-nums"><span><b>${K(x.exp / 60)}</b> h vistas con ${cfg.en_titulo}</span><span><b>${miles(x.chat)}</b> menciones en el chat</span></div></div>
      <div class="medidor"><i style="width:${((x.puntos / max) * 100).toFixed(1)}%"></i></div>
      <div class="caras">${top.map(([cid, k]) => `<a href="#/canal/${cid}" class="menc-can" title="${esc(can[cid]?.nombre || "")}">${av(can[cid], "av22")}<span>${nom(can[cid])}</span></a>`).join("")}</div></div>`; }).join("") : `<div class="card vacio">${cfg.vacio}</div>`}</div>
  <div class="card mt metodo"><h3>Cómo se mide</h3><p>${cfg.metodo}</p><p>Revisamos los títulos de todos los vivos argentinos cada 10 minutos y los mensajes del chat de los vivos con más de 300 espectadores. <b>Horas vistas con ${cfg.en_titulo}</b> = espectadores × minutos que estuvo en el título. Período medido: ${m.dias ? `${fechaCorta(m.desde)} al ${fechaCorta(m.hasta)}` : "arranca hoy"}.</p></div>`;
  alPestana("per", (k) => (location.hash = `#/${cfg.ruta}/${k}`));
}
V.marcas = (per) => vistaMenciones("marcas", per, { ruta: "marcas", titulo: "Radar de marcas", en_titulo: "la marca en el título",
  bajada: "Qué marcas aparecen en los vivos de streaming y cuánta gente las vio: en el título de la transmisión (auspicios y presentaciones) y en lo que escribe la audiencia en el chat.",
  vacio: "Todavía no detectamos marcas. El radar arranca con la próxima tanda del recolector y se va llenando durante el día.",
  metodo: "Buscamos más de 70 marcas que suelen invertir en streaming (bancos, telefonía, bebidas, apuestas, comida, apps y otras). Las palabras ambiguas, como «claro» o «personal», solo cuentan cuando aparecen en un contexto que asegura que se habla de la marca." });
V.politica = (per) => vistaMenciones("politicos", per, { ruta: "politica", titulo: "Política en el stream", en_titulo: "su nombre en el título",
  bajada: "Qué políticos aparecen en los vivos de streaming, en qué canales y con cuánta audiencia, y de quién se habla en el chat.",
  vacio: "Todavía no detectamos menciones. El termómetro arranca con la próxima tanda del recolector y se va llenando durante el día.",
  metodo: "Seguimos a los principales dirigentes nacionales y gobernadores. Contamos menciones, no opiniones: que se nombre a alguien no dice si es a favor o en contra." });

/* ---------------- Momentos de pico */
V.momentos = async () => {
  const [mom, can] = await Promise.all([cargar("momentos.json", 2), D.canales()]);
  const lista = (mom || []).filter((m) => (S.pais === "GL" || m.p === S.pais) && can[m.cid]);
  const link = (m) => { const seg = m.ini ? Math.max(0, (m.t0 - m.ini) * 60 - 60) : 0; return `${ytv(m.vid)}${seg ? `&t=${seg}s` : ""}`; };
  $("#vista").innerHTML = `
  <div class="rk-cab"><div class="volanta">Exclusivo de RatingStream</div><h1>Momentos de pico</h1><p>Cuando un vivo suma mucha gente de golpe, algo pasó. Acá quedan esos momentos con el link al minuto exacto para ver qué fue.</p></div>
  <div class="grid-score">${lista.slice(0, 60).map((m) => `<a class="score" href="${link(m)}" target="_blank" rel="noopener"><div class="s-top"><span class="pill sube">⚡ +${K(m.a - m.de)}</span><span>${fechaHora(m.t)}</span><span class="s-pos">en ${Math.max(2, m.t - m.t0)} min</span></div>
    <div class="s-fila">${av(can[m.cid], "av44")}<div class="s-txt"><b>${nom(can[m.cid])}</b><small>de ${K(m.de)} a ${K(m.a)} espectadores</small></div><div class="s-num" style="font-size:15px;color:var(--primary)">▶ Ver</div></div>
    <div class="s-tit">${esc(m.titulo || "")}</div></a>`).join("") || '<div class="card vacio">Todavía no hubo saltos grandes de audiencia. Se detectan solos: cuando un vivo sube más de un 30% (y al menos 2.500 personas) en pocos minutos.</div>'}</div>`;
};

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
  const fechaTxt = P.hasta ? new Date(P.hasta + "T12:00:00-03:00").toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long" }) : "";
  const momD = (mom || []).filter((m) => m.p === "AR" && fechaHora(m.t).startsWith(P.hasta ? P.hasta.split("-").reverse().slice(0, 2).join("/") : "--")).sort((x, y) => y.a - y.de - (x.a - x.de))[0];
  const progs = (pr?.d7 || []).filter((x) => x.min / x.emisiones <= 720).slice(0, 3);
  const titulo = u ? `${nombre(u)} fue el streaming más visto ${cual === "ayer" ? "de ayer" : "de hoy"}: tocó ${miles(u.pico)} espectadores en vivo` : "Ranking del streaming";
  const parrafos = u ? [
    `${fechaTxt.charAt(0).toUpperCase() + fechaTxt.slice(1)}. ${nombre(u)} lideró la audiencia del streaming argentino en YouTube con un pico de ${miles(u.pico)} personas mirando al mismo tiempo y un promedio de ${miles(u.prom)} espectadores mientras estuvo al aire.`,
    d2 && d3 ? `Lo siguieron ${nombre(d2)}, con un pico de ${miles(d2.pico)}, y ${nombre(d3)}, con ${miles(d3.pico)}.` : "",
    `En total, los ${P.canales.length} canales medidos sumaron ${miles(totHv)} horas vistas${cual === "hoy" ? " en lo que va del día" : ""}.`,
    momD ? `El momento de mayor crecimiento fue en ${nombre(momD)}: pasó de ${miles(momD.de)} a ${miles(momD.a)} espectadores en pocos minutos durante «${momD.titulo}».` : "",
    progs.length ? `En la semana, los programas con más horas vistas son ${progs.map((x) => `${nomProg(x)} (${nombre(x)})`).join(", ").replace(/, ([^,]*)$/, " y $1")}.` : "",
    "Fuente: RatingStream, con datos públicos de YouTube medidos cada 2 a 10 minutos.",
  ].filter(Boolean) : [];
  const top5 = porPico.slice(0, 5);
  const texto = [titulo, "", ...parrafos, "", "Top 5 por pico de espectadores:", ...top5.map((x, i) => `${i + 1}. ${nombre(x)}: ${miles(x.pico)} (promedio ${miles(x.prom)})`)].join("\n");
  $("#vista").innerHTML = `
  <div class="rk-cab"><div class="volanta">Para medios</div><h1>Nota del día</h1><p>Una nota lista para publicar en tu sitio con los números del streaming. Se arma sola con los datos medidos; copiala, retocala si querés y publicala.</p></div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">${pestanasPer(cual, [["hoy", "Hoy (hasta ahora)"], ["ayer", "Ayer (completo)"]], "per")}
    <button class="btn" id="n-copiar" style="margin-left:auto">📋 Copiar nota</button><a class="btn gris" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(texto)}">WhatsApp</a></div>
  <article class="card mt nota-dia"><h2>${esc(titulo)}</h2>${parrafos.map((p) => `<p>${esc(p)}</p>`).join("")}
    ${top5.length ? `<h3>Top 5 por pico de espectadores</h3><ol>${top5.map((x) => `<li><b>${nom(can[x.cid])}</b>: ${miles(x.pico)} <span class="muted">(promedio ${miles(x.prom)})</span></li>`).join("")}</ol>` : ""}</article>`;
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
V.franjas = async (fecha) => {
  const [dias, can] = await Promise.all([D.dias(), D.canales()]);
  const fs = ((dias || {}).AR || []).slice(-7).reverse();
  fecha = fecha || fs[0] || hoyAR();
  const s = await seriesDias("AR", [fecha], 0);
  const horas = [];
  for (let h = 0; h < 24; h++) {
    const prom = {};
    Object.entries(s.por).forEach(([cid, o]) => { const vs = Object.entries(o).filter(([t]) => new Date(+t * 60000 - 3 * 3600000).getUTCHours() === h).map(([, v]) => v); if (vs.length) prom[cid] = vs.reduce((p, q) => p + q, 0) / vs.length; });
    const r = Object.entries(prom).filter(([cid]) => can[cid]).sort((x, y) => y[1] - x[1]);
    if (r.length) horas.push({ h, g: r[0], s: r[1] });
  }
  const cuenta = {}; horas.forEach((x) => (cuenta[x.g[0]] = (cuenta[x.g[0]] || 0) + 1));
  const tabla = Object.entries(cuenta).sort((x, y) => y[1] - x[1]);
  $("#vista").innerHTML = `
  <div class="rk-cab"><div class="volanta">Rating por franja</div><h1>Ganador de cada hora</h1><p>Como el rating de la tele: quién tuvo más espectadores promedio en cada hora del día.</p></div>
  ${pestanasPer(fecha, fs.map((f) => [f, f === hoyAR() ? "Hoy" : DIA_TXT(f)]), "dia")}
  <div class="grid-2 mt">
    <div class="card"><div class="card-cab"><div><h3>Hora por hora</h3><small>Promedio de espectadores en esa hora</small></div></div>
      ${horas.map((x) => `<a class="fila-hora" href="#/canal/${x.g[0]}"><span class="hh">${String(x.h).padStart(2, "0")}h</span>${av(can[x.g[0]], "av28")}<span class="nm">${nom(can[x.g[0]])}</span><b>${K(x.g[1])}</b>${x.s ? `<small class="muted">2° ${esc(can[x.s[0]]?.nombre || "")} ${K(x.s[1])}</small>` : ""}</a>`).join("") || '<div class="vacio">Sin datos para este día</div>'}</div>
    <div class="card"><div class="card-cab"><div><h3>Horas ganadas</h3><small>Cuántas franjas ganó cada canal</small></div></div>
      ${tabla.map(([cid, n]) => `<a class="fila-asc" href="#/canal/${cid}">${av(can[cid], "av28")}<span class="nm">${nom(can[cid])}</span><span class="g" style="color:var(--primary)">${n} h</span><div class="riel-mini"><i style="width:${(n / Math.max(1, horas.length)) * 100}%"></i></div></a>`).join("")}</div>
  </div>`;
  alPestana("dia", (k) => (location.hash = "#/franjas/" + k));
};

/* ---------------- Ranking de invitados */
V.invitados = async (tipo) => {
  tipo = tipo || "invitados";
  const [inv, can] = await Promise.all([cargar("invitados/AR.json", 30), D.canales()]);
  if (!inv) return sinDatos("Los invitados se calculan una vez por hora con los títulos de los vivos.");
  const lista = (inv[tipo] || []).filter((x) => tipo === "conductores" || x.apar >= 1);
  $("#vista").innerHTML = `
  <div class="rk-cab"><div class="volanta">Exclusivo de RatingStream</div><h1>¿Quién trae audiencia?</h1><p>Sacamos los nombres de los títulos ("con Fulano y Mengana") y medimos el promedio de espectadores de los vivos donde aparecen. Últimos 30 días.</p></div>
  ${pestanasPer(tipo, [["invitados", "Invitados"], ["conductores", "Conductores fijos"]], "tipo")}
  <div class="card mt">${tabla([
    { t: "#", h: (_, i) => `<span class="muted">${i + 1}</span>` },
    { t: tipo === "invitados" ? "Invitado" : "Conductor", v: (x) => x.n, h: (x) => `<b>${esc(x.n)}</b><div class="caras" style="margin-top:4px">${Object.keys(x.can).slice(0, 4).map((cid) => `<a class="menc-can" href="#/canal/${cid}">${av(can[cid], "av18")}<span>${nom(can[cid])}</span></a>`).join("")}</div>` },
    { t: "Promedio", n: 1, v: (x) => x.prom, h: (x) => `<b>${miles(x.prom)}</b>` },
    { t: "Pico", n: 1, v: (x) => x.pico, h: (x) => (x.vid ? `<a href="${ytv(x.vid)}" target="_blank" rel="noopener">${K(x.pico)}</a>` : K(x.pico)) },
    { t: "Vivos", n: 1, v: (x) => x.apar, h: (x) => x.apar, cls: "ocultar-movil" },
  ], lista, { orden: 2, limite: 150 })}</div>
  <div class="card mt metodo"><h3>Cómo se calcula</h3><p>Tomamos los nombres que aparecen después de "con", "junto a" o "invitado" en el título de cada vivo terminado. Si un nombre aparece en la mayoría de las emisiones de un programa, lo contamos como <b>conductor fijo</b>; si no, como <b>invitado</b>. El promedio es el de espectadores durante esos vivos.</p></div>`;
  alPestana("tipo", (k) => (location.hash = "#/invitados/" + k));
};

/* ---------------- Pronóstico de pico */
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
    return { cid, est: Math.round(med(base.map((d) => d[1]))), hora: med(base.map((d) => d[2])), n: base.length, hoy: hoyD?.[1] || 0, ahora: a.por_canal?.[cid] || 0 };
  }).filter(Boolean).filter((x) => can[x.cid]).sort((x, y) => y.est - x.est).slice(0, 40);
  const hAhora = new Date(Date.now() - 3 * 3600000).getUTCHours() + new Date().getUTCMinutes() / 60;
  $("#vista").innerHTML = `
  <div class="rk-cab"><div class="volanta">Exclusivo de RatingStream</div><h1>Pronóstico de pico</h1><p>Según cómo le fue los días anteriores${hoyFinde ? " (fines de semana)" : " (días de semana)"}, cuánta gente esperamos que tenga hoy cada canal en su mejor momento y a qué hora.</p></div>
  <div class="grid-score">${filas.map((x) => { const pct = Math.min(100, Math.round((Math.max(x.hoy, x.ahora) / x.est) * 100)); const ya = Math.max(x.hoy, x.ahora);
    return `<a class="score" href="#/canal/${x.cid}"><div class="s-top"><span>Pico esperado ~${hhmm(x.hora)} h</span><span class="s-pos">${x.n} días de base</span></div>
    <div class="s-fila">${av(can[x.cid], "av44")}<div class="s-txt"><b>${nom(can[x.cid])}</b><small>${x.ahora ? `${K(x.ahora)} mirando ahora` : "fuera del aire"}</small></div><div class="s-num">${K(x.est)}<span class="pill ${ya >= x.est ? "sube" : ""}">${ya >= x.est ? "¡superado!" : pct + "%"}</span></div></div>
    <div class="medidor" style="margin-top:0"><i style="width:${pct}%"></i></div><div class="s-tit">Hoy lleva un máximo de ${miles(ya)} · ${hAhora < x.hora ? "todavía no llegó su horario fuerte" : "ya pasó su horario fuerte"}</div></a>`; }).join("") || '<div class="card vacio">Hacen falta al menos 2 días medidos por canal.</div>'}</div>
  <div class="card mt metodo"><h3>Cómo se calcula</h3><p>Para cada canal tomamos el pico de cada día de las últimas 3 semanas (separando días de semana y fines de semana) y usamos el valor del medio, que no se deja engañar por un día excepcional. Con más días medidos, el pronóstico se afina.</p></div>`;
};

/* las pantallas se dibujan de a una: si navegás rápido, siempre queda la última que pediste */
let colaRuta = Promise.resolve();
function ruta() { colaRuta = colaRuta.then(rutaReal, rutaReal); return colaRuta; }
async function rutaReal() {
  limpiarGraficos(); clearInterval(pzTimer); document.title = "RatingStream · audiencias del streaming en vivo";
  $$(".modal-fondo,.pop-barra").forEach((x) => x.remove());
  const [r, arg, arg2] = (location.hash.replace(/^#\/?/, "") || "dash").split("/");
  $$("#menu a").forEach((x) => x.classList.toggle("activo", x.dataset.r === r));
  $$("#secciones a").forEach((x) => x.classList.toggle("activo", x.dataset.r === r));
  $$("#tabbar a").forEach((x) => x.classList.toggle("activo", x.dataset.r === r));
  const act = $("#secciones a.activo"); if (act) act.scrollIntoView({ block: "nearest", inline: "center" });
  cerrarMenu();
  const y = window.scrollY, misma = ruta.ult === location.hash; ruta.ult = location.hash;
  if (!misma) { $("#vista").innerHTML = '<div class="cargando">Cargando…</div>'; window.scrollTo(0, 0); }
  try { await (V[r] || V.dash)(arg, arg2); } catch (e) { console.error(e); $("#vista").innerHTML = '<div class="tarjeta vacio">No se pudo mostrar esta sección. Probá recargar.</div>'; }
  if (misma) window.scrollTo(0, y);
  actualizado(); cinta();
}
async function actualizado() {
  const a = await D.ahora();
  if (a) { const m = Math.max(0, tAhora() - a.t); $("#actualizado").innerHTML = `<span class="dot vivo"></span> Actualizado ${m <= 1 ? "recién" : `hace ${m} min`}`; }
}
/* franja de marcadores (como los resultados en vivo de una app deportiva) */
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
    if (!can[p.cid] || p.t < t0 || p.t >= t1 || porVid[p.vid]) continue;
    const f = (filas[p.cid] ||= { cid: p.cid, pico: 0, items: [] });
    f.items.push({ vid: p.vid, tit: p.titulo || "", ini: p.t, fin: Math.min(p.t + 120, t1), pico: 0, est: "prog" });
  }
  let lista = Object.values(filas).filter((f) => !cat || can[f.cid].cat === cat);
  lista.sort((x, y) => y.pico - x.pico || x.items[0].ini - y.items[0].ini);
  const nTot = lista.length; if (!todos) lista = lista.slice(0, 40);
  const cats = [...new Set(Object.keys(filas).map((c) => can[c].cat))].sort();
  const n = { vivo: 0, fin: 0, prog: 0 }; Object.values(filas).forEach((f) => f.items.forEach((i) => n[i.est]++));
  const pos = (t) => (((t - t0) / 1440) * 100).toFixed(3) + "%";
  const barra = (i) => `<a class="g-barra ${i.est}" style="left:${pos(i.ini)};width:calc(${(((i.fin - i.ini) / 1440) * 100).toFixed(3)}% - 2px)" href="${ytv(i.vid)}" target="_blank" rel="noopener" title="${esc(i.tit)}\n${hm2(i.ini)} a ${i.est === "vivo" ? "ahora" : hm2(i.fin)}${i.pico ? " · pico " + miles(i.pico) : i.est === "prog" ? " · programado" : ""}"><span>${i.est === "vivo" ? "● " : ""}${esc(i.tit)}</span></a>`;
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
  const q = e.target.value.trim().toLowerCase(), box = $("#resultados");
  if (!q) return box.classList.add("oculto");
  const [can, a] = await Promise.all([D.canales(), D.ahora()]);
  const r = Object.values(can || {}).filter((c) => (c.nombre || "").toLowerCase().includes(q) || (c.handle || "").toLowerCase().includes(q)).sort((x, y) => (a?.por_canal?.[y.id] || 0) - (a?.por_canal?.[x.id] || 0)).slice(0, 12);
  box.innerHTML = r.map((c) => `<a href="#/canal/${c.id}">${av(c, "av28")}<span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${nom(c)}</span>${a?.por_canal?.[c.id] ? `<span class="vv">${K(a.por_canal[c.id])}</span>` : `<span class="muted" style="font-size:11px">${esc(c.cat)}</span>`}${bandera(c.pais, "f18")}</a>`).join("") || '<div class="vacio">Sin resultados</div>';
  box.classList.remove("oculto");
});
document.addEventListener("click", (e) => { if (!e.target.closest(".buscador")) $("#resultados").classList.add("oculto"); else if (e.target.closest("#resultados a")) { $("#resultados").classList.add("oculto"); $("#buscar").value = ""; } });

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
setInterval(() => {
  if (document.hidden) return;
  const r = location.hash.replace(/^#\/?/, "").split("/")[0] || "dash";
  if (["dash", "en-vivo", "favoritos", "tendencias"].includes(r)) ruta(); else actualizado();
  revisarFavoritos(); puntoNotif();
}, 2 * 60000);
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
/* Si este dispositivo nunca guardó favoritos (por ej. la app recién instalada), los trae de la configuración guardada */
async function sincronizarFavs() {
  try {
    if (localStorage.getItem("vz_favs") !== null) return;
    const c = await cargar("notif_config.json", 0);
    if (c && Array.isArray(c.favs)) {
      localStorage.setItem("vz_favs", JSON.stringify(c.favs));
      if (c.tipos) localStorage.setItem("vz_avisos", JSON.stringify({ tipos: c.tipos, solo1: !!c.solo1 }));
    }
  } catch {}
}
sincronizarFavs().finally(() => { ruta(); revisarFavoritos(); puntoNotif(); });
