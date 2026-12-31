// Generado por movil/generar.py a partir de la app de escritorio: no lo edites aquí.
export const CSS = "\n:host{\n  color-scheme:light;\n  --bg:#F4F6F8; --surface:#FFFFFF; --sunk:#EBEEF2; --ink:#12161D; --ink-2:#4B5462; --muted:#7D8695; --line:#DFE3E9;\n  --AyC:#2a78d6; --SEI:#eb6834; --SIF:#1baf7a; --TE:#eda100; --TM:#e87ba4; --TQ:#008300; --gen:#9AA2AE;\n  --tint:14%;\n  --fd:'Barlow Condensed','Arial Narrow',Arial,sans-serif;\n  --fb:'IBM Plex Sans',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;\n  --fm:'IBM Plex Mono',ui-monospace,SFMono-Regular,Consolas,monospace;\n}\n\n*{box-sizing:border-box}\n:host{display:block;color:var(--ink);font:15px/1.45 var(--fb);-webkit-font-smoothing:antialiased}\na{color:inherit;text-underline-offset:2px}\nbutton{font:inherit;color:inherit}\n:focus-visible{outline:2px solid var(--ink);outline-offset:2px}\nh1,h2,h3{font-family:var(--fd);margin:0;text-wrap:balance;letter-spacing:.005em}\nh1{font-size:clamp(40px,7vw,60px);font-weight:700;line-height:.92}\nh2{font-size:30px;font-weight:600;line-height:1}\nh3{font-size:21px;font-weight:600;line-height:1.1}\np{margin:0}\n.wrap{max-width:1120px;margin:0 auto;padding-inline:16px;padding-block:24px 56px;display:flex;flex-direction:column;gap:36px}\n.lbl{font:600 11.5px/1.3 var(--fm);letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}\n.mono{font-family:var(--fm);font-variant-numeric:tabular-nums}\n.sw{display:inline-block;width:10px;height:10px;border-radius:2px;background:var(--c,var(--gen));flex:none}\n.sec{display:flex;flex-direction:column;gap:14px}\n.sec-head{display:flex;justify-content:space-between;align-items:end;gap:12px;flex-wrap:wrap}\n.sec-head p{color:var(--ink-2);font-size:14px;max-width:62ch}\n\n/* cabecera */\n.top{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:22px;align-items:start}\n@media (max-width:860px){.top{grid-template-columns:1fr}}\n.title{display:flex;flex-direction:column;gap:12px}\n.facts{display:flex;flex-wrap:wrap;gap:4px 16px;font:500 13px var(--fm);color:var(--ink-2)}\n.facts b{color:var(--ink);font-weight:600}\n.legend{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px;color:var(--ink-2)}\n.legend span{display:inline-flex;align-items:center;gap:6px}\n.ahora{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:12px}\n.ah-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}\n.ah-list li{display:grid;grid-template-columns:48px auto 1fr;gap:9px;align-items:baseline;font-size:14px}\n.ah-list .t{font:500 13px var(--fm);color:var(--ink-2)}\n.ah-list .s{display:inline-flex;align-items:center;gap:6px;font:600 12.5px var(--fm)}\n.ah-list .x{color:var(--ink-2)}\n.ah-list li.done{opacity:.45}\n.ah-list li.skip .x{text-decoration:line-through;text-decoration-color:var(--muted)}\n.ah-list li.skip{opacity:.55}\n.ah-list li.now .x{color:var(--ink);font-weight:600}\n.ah-next{border-top:1px solid var(--line);padding-top:12px;display:grid;grid-template-columns:auto 1fr;gap:4px 14px;align-items:center}\n.ah-next .big{font:700 46px/.9 var(--fd);grid-row:span 2}\n.ah-next .big small{font:600 16px var(--fd);color:var(--ink-2);margin-left:3px}\n.ah-next .w{font-size:14px;color:var(--ink-2)}\n.ah-next .w b{color:var(--ink)}\n.empty{color:var(--muted);font-size:14px}\n\n/* simulador de asistencia */\n.sim{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:16px}\n.sim-top{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px}\n.sim-top .q{font:600 19px/1.1 var(--fd);margin-right:auto}\n.seg{display:inline-flex;border:1px solid var(--line);border-radius:9px;padding:2px;gap:2px;background:var(--sunk)}\n.seg button{border:0;background:transparent;border-radius:7px;padding:6px 11px;min-height:32px;cursor:pointer;font:600 13px var(--fb);color:var(--ink-2);white-space:nowrap}\n.seg button:hover{color:var(--ink)}\n.seg button[aria-pressed=\"true\"]{background:var(--ink);color:var(--bg)}\n.mix{font:600 11.5px/1.6 var(--fm);letter-spacing:.06em;text-transform:uppercase;padding:2px 8px;border-radius:999px;border:1px dashed var(--muted);color:var(--ink-2)}\n.chk{display:inline-flex;align-items:center;gap:7px;font-size:13.5px;color:var(--ink-2);cursor:pointer}\n.chk input{width:16px;height:16px;accent-color:var(--ink);margin:0}\n.rows{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:8px 18px}\n.row{--c:var(--gen);display:grid;grid-template-columns:auto minmax(0,1fr) auto;grid-template-areas:\"sw nm seg\" \". nt nt\";gap:2px 9px;align-items:center;padding:8px 0;border-top:1px solid var(--line)}\n.row .sw{grid-area:sw}\n.row .nm{grid-area:nm;display:flex;align-items:baseline;gap:7px;min-width:0}\n.row .nm code{font:700 13px var(--fm)}\n.row .nm span{color:var(--ink-2);font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.row .seg{grid-area:seg}\n.row .seg button{padding:5px 9px;min-height:30px;font-size:12.5px}\n.row .seg button[aria-pressed=\"true\"]{background:color-mix(in srgb,var(--c) 30%,var(--surface));color:var(--ink);box-shadow:inset 0 0 0 1px var(--c)}\n.row .nt{grid-area:nt;font:12px var(--fm);color:var(--muted)}\n@media (max-width:560px){.row{grid-template-areas:\"sw nm\" \"seg seg\" \"nt nt\";grid-template-columns:auto minmax(0,1fr)}.row .seg{justify-self:start;margin-top:4px}}\n.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px}\n.tile{background:var(--sunk);border-radius:11px;padding:12px 13px;display:flex;flex-direction:column;gap:3px;min-width:0}\n.tile b{font:700 32px/1 var(--fd);font-variant-numeric:tabular-nums}\n.tile b small{font:600 15px var(--fd);color:var(--ink-2);margin-left:3px}\n.tile .sub{font:12.5px/1.35 var(--fm);color:var(--ink-2)}\n.tile .meter{background:color-mix(in srgb,var(--ink) 10%,transparent)}\n.tile .meter i{background:var(--ink)}\n.avisos{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}\n.avisos li{--c:var(--gen);display:grid;grid-template-columns:auto minmax(0,1fr);gap:9px;align-items:baseline;font-size:13.5px;color:var(--ink-2)}\n.avisos li b{color:var(--ink);font:600 12.5px var(--fm);margin-right:4px}\n.sync{font:12px var(--fm);color:var(--muted)}\n\n/* semana */\n.weeknav{display:flex;align-items:center;gap:8px;flex-wrap:wrap}\n.wk{display:flex;align-items:baseline;gap:10px;margin-right:auto}\n.wk b{font:700 32px/1 var(--fd)}\n.wk span{font:500 13.5px var(--fm);color:var(--ink-2)}\n.btn{display:inline-flex;align-items:center;justify-content:center;min-height:38px;padding:7px 13px;border-radius:9px;border:1px solid var(--line);background:var(--surface);cursor:pointer;font:600 14px var(--fb)}\n.btn:hover{border-color:var(--muted)}\n.btn[disabled]{opacity:.35;cursor:default}\n.grid{display:grid;grid-template-columns:52px repeat(5,minmax(0,1fr));gap:8px;align-items:stretch}\n.gh{font:600 12px var(--fm);text-transform:uppercase;letter-spacing:.07em;color:var(--muted);padding:0 2px 2px;display:flex;align-items:baseline;gap:6px;flex-wrap:wrap}\n.gh b{font:700 22px/1 var(--fd);color:var(--ink);letter-spacing:0}\n.gh .es{flex-basis:100%;font:500 11.5px var(--fm);text-transform:none;letter-spacing:0;color:var(--ink-2)}\n.ad{display:inline-flex;align-items:center;gap:5px;font:600 11.5px/1.5 var(--fm);text-transform:none;letter-spacing:0;padding:1px 7px;border-radius:5px;background:var(--ink);color:var(--bg)}\n.gh .ad{flex-basis:auto;margin-top:2px}\n.gh.today b,.gh.today{color:var(--ink)}\n.gh.today b{text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:4px}\n.slot{font:500 12.5px var(--fm);color:var(--ink-2);padding-top:8px}\n.cell{display:flex;flex-direction:column;gap:6px;min-width:0}\n@media (max-width:560px){.wk{flex-basis:100%;flex-wrap:wrap;row-gap:2px}}\n.fest{border-radius:9px;background:var(--sunk);padding:12px;display:flex;flex-direction:column;gap:4px;justify-content:center;text-align:center}\n.fest b{font:600 18px var(--fd)}\n.fest span{font-size:13px;color:var(--ink-2)}\n.ev{--c:var(--gen);border-radius:9px;background:color-mix(in srgb,var(--c) var(--tint),var(--surface));padding:8px 10px 9px;display:flex;flex-direction:column;gap:2px;flex:1;min-width:0}\n.ev .r1{display:flex;align-items:center;gap:6px;font:600 12.5px var(--fm)}\n.ev .r1 .h{margin-left:auto;font-weight:500;color:var(--ink-2)}\n.ev .tt{font-size:14px;font-weight:500;line-height:1.3;overflow-wrap:anywhere}\n.ev .au{font:12px var(--fm);color:var(--ink-2)}\n.ev .nt{font-size:12.5px;color:var(--ink-2);margin-top:4px}\n.tag{font:600 10.5px/1.6 var(--fm);letter-spacing:.05em;text-transform:uppercase;padding:0 6px;border-radius:4px;border:1px solid color-mix(in srgb,var(--c) 55%,var(--line));color:var(--ink-2);align-self:flex-start}\n.ev.sinclase{background:transparent;border:1px solid var(--line)}\n.ev.sinclase .tt{color:var(--muted)}\n.ev.sinclase .sw{background:transparent;box-shadow:inset 0 0 0 1.5px var(--c)}\n.ev.skip{background:transparent;border:1px dashed color-mix(in srgb,var(--c) 50%,var(--line));opacity:.62}\n.ev.skip .tt{color:var(--ink-2)}\n.ev.skip .tag.no{border-style:dashed;color:var(--muted)}\n.ev.eval{background:var(--ink);color:var(--bg)}\n.ev.eval .r1 .h,.ev.eval .au,.ev.eval .nt{color:color-mix(in srgb,var(--bg) 78%,var(--ink))}\n.ev.eval .tag{color:var(--bg);border-color:color-mix(in srgb,var(--bg) 50%,var(--ink))}\n.days{display:none;flex-direction:column;gap:12px}\n.day{display:flex;flex-direction:column;gap:6px}\n.day h3{font-size:20px;display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}\n.day h3 small{font:500 12.5px var(--fm);color:var(--muted)}\n.day.today h3{text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:5px}\n@media (max-width:860px){.grid{display:none}.days{display:flex}}\n.redibujo .ev,.redibujo .tile b{animation:aparece .28s ease-out}\n@keyframes aparece{from{opacity:.35;transform:translateY(3px)}to{opacity:1;transform:none}}\n@media (prefers-reduced-motion:reduce){.redibujo .ev,.redibujo .tile b{animation:none}}\n\n/* fechas clave */\n.kd{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}\n.kd li{--c:var(--gen);display:grid;grid-template-columns:64px minmax(0,1fr) auto;gap:4px 14px;align-items:center;padding:11px 0;border-bottom:1px solid var(--line)}\n.kd .dt{display:flex;flex-direction:column;align-items:center;line-height:1}\n.kd .dt b{font:700 30px/1 var(--fd)}\n.kd .dt small{font:600 10.5px var(--fm);text-transform:uppercase;letter-spacing:.07em;color:var(--muted);margin-top:3px}\n.kd .wh{display:flex;flex-direction:column;gap:3px;min-width:0}\n.kd .l1{display:flex;align-items:center;gap:7px;flex-wrap:wrap;font-weight:600}\n.kd .l1 code{font:600 12.5px var(--fm)}\n.kd .l2{font-size:13px;color:var(--ink-2)}\n.kd .cd{font:600 12.5px var(--fm);white-space:nowrap;padding:3px 9px;border-radius:999px;background:var(--sunk)}\n.kd li.soon .cd{background:var(--ink);color:var(--bg)}\ndetails.conv2{border:1px solid var(--line);border-radius:12px;padding:12px 14px;background:var(--surface)}\ndetails.conv2 summary{cursor:pointer;font-weight:600;font-size:14px}\ndetails.conv2 ul{list-style:none;margin:10px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:6px 18px;font-size:14px}\ndetails.conv2 li{display:flex;align-items:center;gap:8px}\ndetails.conv2 li .mono{color:var(--ink-2);font-size:12.5px}\n@media (max-width:560px){.kd li{grid-template-columns:52px minmax(0,1fr)}.kd .cd{grid-column:2;justify-self:start}}\n\n/* evaluación */\n.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}\n.card{--c:var(--gen);background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:12px}\n.card .hd{display:flex;align-items:center;gap:8px}\n.card .hd code{font:700 13px var(--fm)}\n.card .hd span{color:var(--ink-2);font-size:14px}\n.parts{display:flex;flex-direction:column;gap:9px}\n.part .row2{display:flex;justify-content:space-between;gap:10px;font-size:14px}\n.part .row2 b{font:600 13px var(--fm)}\n.meter{height:6px;border-radius:999px;background:var(--sunk);margin-top:4px;overflow:hidden}\n.meter i{display:block;height:100%;border-radius:999px;background:var(--c)}\n.card .rule{font-size:13px;color:var(--ink-2);border-top:1px solid var(--line);padding-top:10px}\n.card .rule b{color:var(--ink);font-weight:600}\n\n/* temario del Campus */\n.tm-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px;align-items:start}\n.tm{--c:var(--gen);background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:16px;display:flex;flex-direction:column;gap:14px;min-width:0}\n.tm .hd{display:flex;align-items:center;gap:8px}\n.tm .hd code{font:700 13px var(--fm)}\n.tm .hd span{color:var(--ink-2);font-size:14px}\n.tm-sec{display:flex;flex-direction:column;gap:5px}\n.tm-sec .lbl{border-bottom:1px solid var(--line);padding-bottom:4px;margin-bottom:2px}\n.tm-it{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:baseline;font-size:13.5px;line-height:1.35}\n.tm-it .t{overflow-wrap:anywhere;color:var(--ink-2)}\n.tm-it .f{font:500 12px var(--fm);color:var(--muted);white-space:nowrap;font-variant-numeric:tabular-nums}\n.tm-it.nuevo .t{color:var(--ink);font-weight:600}\n.tm-it .tag{margin-left:6px;vertical-align:1px}\n\nfooter{border-top:1px solid var(--line);padding-top:16px;display:flex;flex-direction:column;gap:8px;font-size:13px;color:var(--ink-2)}\nfooter ul{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:3px}\n:host{color-scheme:dark;--bg:#0d0d0d;--surface:#1a1a19;--sunk:#232321;--ink:#ffffff;--ink-2:#c3c2b7;--muted:#898781;--line:#2c2c2a;--gen:#5f5e5a;--tint:22%;--AyC:#3987e5;--SEI:#d95926;--SIF:#199e70;--TE:#c98500;--TM:#d55181;--TQ:#008300;}#semana>.sec-head{display:none}";
export const HTML = "\n  <section class=\"sec\" id=\"semana\" aria-labelledby=\"h-semana\">\n    <div class=\"sec-head\"><h2 id=\"h-semana\">Horario</h2><p>Elige a qué vas de cada asignatura y mira cómo te queda la semana. Los exámenes, parciales y entregas salen siempre.</p></div>\n    <div class=\"sim\" id=\"sim\">\n      <div class=\"sim-top\">\n        <span class=\"q\">¿A qué vas?</span>\n        <div class=\"seg\" role=\"group\" aria-label=\"Escenario para todas las asignaturas\">\n          <button type=\"button\" data-preset=\"todo\">Voy a todo</button>\n          <button type=\"button\" data-preset=\"practicas\">Solo prácticas</button>\n        </div>\n        <span class=\"mix\" id=\"h-mix\" hidden>Personalizado</span>\n        <label class=\"chk\" for=\"h-ocultar\"><input type=\"checkbox\" id=\"h-ocultar\">Ocultar lo que no vas</label>\n      </div>\n      <div class=\"rows\" id=\"h-filas\"></div>\n      <div class=\"tiles\" id=\"h-tiles\" aria-live=\"polite\"></div>\n      <ul class=\"avisos\" id=\"h-avisos\"></ul>\n      <span class=\"sync\" id=\"h-sync\"></span>\n    </div>\n    <div class=\"weeknav\">\n      <div class=\"wk\"><b id=\"wk-n\"></b><span id=\"wk-r\"></span></div>\n      <button class=\"btn\" id=\"wk-prev\" type=\"button\" aria-label=\"Semana anterior\">←</button>\n      <button class=\"btn\" id=\"wk-hoy\" type=\"button\">Esta semana</button>\n      <button class=\"btn\" id=\"wk-next\" type=\"button\" aria-label=\"Semana siguiente\">→</button>\n    </div>\n    <div class=\"grid\" id=\"grid\"></div>\n    <div class=\"days\" id=\"days\"></div>\n  </section>\n";
const H_SESIONES = ["clase", "practica"], H_MODOS = ["todo", "practicas", "nada"], H_HUECO_MIN = 20;
const H_ORDEN = ["AyC", "SEI", "SIF", "TE", "TM", "TQ"];

function hMinutos(hm) { const [h, m] = hm.split(":").map(Number); return h * 60 + m; }
function hDuracion(e) { return e.s && e.e ? Math.max(hMinutos(e.e) - hMinutos(e.s), 0) : 0; }
function hNormalizar(modos) { return Object.fromEntries(H_ORDEN.map(s => [s, H_MODOS.includes(modos && modos[s]) ? modos[s] : "todo"])); }
function hVa(e, modos) {
  if (!H_SESIONES.includes(e.tipo)) return true;
  const m = modos[e.sub] || "todo";
  return m === "todo" || (m === "practicas" && e.tipo === "practica");
}
function hPreset(modos) {
  const v = [...new Set(Object.values(modos))];
  return v.length === 1 && (v[0] === "todo" || v[0] === "practicas") ? v[0] : "personalizado";
}

/* Mismas cuentas que core/horario.py: resumen(eventos, modos, desde, hasta) */
function resumenEscenario(eventos, modos, desde, hasta) {
  const sesiones = eventos.filter(e => H_SESIONES.includes(e.tipo) && e.d >= desde && e.d <= hasta && e.s)
    .sort((a, b) => (a.d + a.s).localeCompare(b.d + b.s));
  const vas = sesiones.filter(e => hVa(e, modos));
  const porDia = new Map();
  vas.forEach(e => { if (!porDia.has(e.d)) porDia.set(e.d, []); porDia.get(e.d).push(e); });
  const dias = []; let huecos = 0;
  porDia.forEach((lista, d) => {
    let hueco = 0;
    for (let i = 1; i < lista.length; i++) {
      const libre = hMinutos(lista[i].s) - hMinutos(lista[i - 1].e);
      if (libre >= H_HUECO_MIN) hueco += libre;
    }
    huecos += hueco;
    dias.push({d, entrada: lista[0].s, salida: lista.map(e => e.e).sort().pop(),
      minutos: lista.reduce((n, e) => n + hDuracion(e), 0), huecos: hueco});
  });
  return {
    sesiones: vas.length, sesiones_todo: sesiones.length,
    minutos: vas.reduce((n, e) => n + hDuracion(e), 0), minutos_todo: sesiones.reduce((n, e) => n + hDuracion(e), 0),
    dias: dias.length, dias_todo: new Set(sesiones.map(e => e.d)).size, huecos,
    entrada: dias.length ? dias.map(x => x.entrada).sort()[0] : "", salida: dias.length ? dias.map(x => x.salida).sort().pop() : "",
    por_dia: dias,
  };
}

function montarHorario(raiz, DATA, opciones = {}) {
  const $ = id => raiz.querySelector("#" + id);
  const NOMBRE = {AyC:"Automatización y Control", SEI:"Sistemas Electrónicos en la Industria", SIF:"Sistemas Integrados de Fabricación",
    TE:"Tecnología Eléctrica", TM:"Tecnología de Máquinas", TQ:"Tecnología Química"};
  const ORDEN = H_ORDEN;
  const DIAS = ["dom","lun","mar","mié","jue","vie","sáb"], DIAS_L = ["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
  const MESES = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
  const MESES_L = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
  const SLOTS = ["09:30","12:30","14:20","15:45","17:20"];
  const EVAL_TIPOS = ["examen","parcial","entrega"];
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const fecha = iso => { const [y,m,d] = iso.split("-").map(Number); return new Date(y, m-1, d); };
  const iso = dt => `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,"0")}-${String(dt.getDate()).padStart(2,"0")}`;
  const lunes = dt => { const x = new Date(dt); x.setDate(x.getDate() - ((x.getDay()+6)%7)); x.setHours(0,0,0,0); return x; };
  const masDias = (dt, n) => { const x = new Date(dt); x.setDate(x.getDate()+n); return x; };
  const corta = dt => `${DIAS[dt.getDay()]} ${dt.getDate()} ${MESES[dt.getMonth()]}`;
  const diasEntre = (a, b) => Math.round((fecha(iso(b)) - fecha(iso(a))) / 864e5);
  const cuando = n => n === 0 ? "hoy" : n === 1 ? "mañana" : `en ${n} días`;
  const color = s => ORDEN.includes(s) ? `var(--${s})` : "var(--gen)";
  const esEval = e => EVAL_TIPOS.includes(e.tipo);
  const segunda = e => /2ª convocatoria/.test(e.t);
  const horas = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? " " + String(m % 60).padStart(2, "0") : ""}`;
  const ahoraLocal = () => { const d = new Date(), p = n => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`; };
  const ev = DATA.eventos || [];
  const hoy = opciones.hoy ? fecha(opciones.hoy) : (() => { const x = new Date(); x.setHours(0,0,0,0); return x; })();
  const ahoraHM = `${String(new Date().getHours()).padStart(2,"0")}:${String(new Date().getMinutes()).padStart(2,"0")}`;
  const PERIODO = DATA.periodo || {inicio: "2026-10-05", fin: "2026-12-22"};
  const cuenta = Object.fromEntries(ORDEN.map(s => [s, {clase: 0, practica: 0}]));
  ev.forEach(e => { if (H_SESIONES.includes(e.tipo) && cuenta[e.sub]) cuenta[e.sub][e.tipo]++; });

  let escenario = {modos: hNormalizar(DATA.escenario && DATA.escenario.modos),
    actualizado: (DATA.escenario && DATA.escenario.actualizado) || "", origen: (DATA.escenario && DATA.escenario.origen) || ""};
  let ocultar = !!opciones.ocultar;
  const va = e => hVa(e, escenario.modos);
  const sesion = e => H_SESIONES.includes(e.tipo);

  const leyenda = $("legend");
  if (leyenda) leyenda.innerHTML = ORDEN.map(s => `<span><i class="sw" style="--c:${color(s)}"></i><b class="mono">${s}</b> ${NOMBRE[s]}</span>`).join("");
  const generado = $("generado");
  if (generado && DATA.generado) { const g = new Date(DATA.generado); generado.textContent = `${g.getDate()} de ${MESES_L[g.getMonth()]} de ${g.getFullYear()}`; }

  function titulo(e) {
    if (e.tipo === "examen") return segunda(e) ? "Examen · 2ª convocatoria" : e.t.replace(" ordinaria", "");
    return e.t;
  }

  function bloque(e, conHora) {
    const salta = sesion(e) && !va(e);
    const cls = ["ev", e.tipo === "sinclase" ? "sinclase" : "", esEval(e) && e.tipo !== "entrega" ? "eval" : "", salta ? "skip" : ""].join(" ");
    const tag = e.tipo === "practica" ? "Práctica" : e.tipo === "entrega" ? "Entrega" : e.tipo === "parcial" ? "Parcial" : e.tipo === "examen" ? "Examen" : "";
    const hora = e.s ? (e.e ? `${e.s}–${e.e}` : e.s) : "";
    return `<div class="${cls}" style="--c:${color(e.sub)}">
      <div class="r1"><i class="sw"></i><span>${esc(e.sub)}</span>${conHora || e.s && !SLOTS.includes(e.s) || e.e && !["15:45","17:10","18:45","12:30","14:20"].includes(e.e) ? `<span class="h">${hora}</span>` : ""}</div>
      <div class="tt">${esc(titulo(e))}</div>
      ${tag || salta ? `<span>${tag ? `<span class="tag">${tag}</span> ` : ""}${salta ? `<span class="tag no">No vas</span>` : ""}</span>` : ""}
      ${e.aula || e.prof ? `<div class="au">${esc([e.aula, e.prof].filter(Boolean).join(" · "))}</div>` : ""}
      ${e.nota && !salta && (esEval(e) || e.tipo === "sinclase" || /por confirmar/.test(e.nota)) ? `<div class="nt">${esc(e.nota)}</div>` : ""}
    </div>`;
  }

  /* ---------- simulador ---------- */
  function pintarSimulador() {
    if (!$("sim")) return;
    const modos = escenario.modos, preset = hPreset(modos);
    raiz.querySelectorAll("[data-preset]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.preset === preset)));
    $("h-mix").hidden = preset !== "personalizado";
    $("h-ocultar").checked = ocultar;
    $("h-filas").innerHTML = ORDEN.map(s => {
      const c = cuenta[s], botones = [["todo", "Todo"], ["practicas", "Prácticas"], ["nada", "No voy"]]
        .map(([m, txt]) => `<button type="button" data-sub="${s}" data-modo="${m}" aria-pressed="${modos[s] === m}">${txt}</button>`).join("");
      const nota = c.practica ? `${c.clase} de teoría · ${c.practica} prácticas` : `${c.clase} de teoría · sin prácticas en el horario`;
      return `<div class="row" style="--c:${color(s)}"><i class="sw"></i><span class="nm" title="${NOMBRE[s]}"><code>${s}</code><span>${NOMBRE[s]}</span></span>
        <div class="seg" role="group" aria-label="${NOMBRE[s]}">${botones}</div><span class="nt">${nota}</span></div>`;
    }).join("");
    const lun = semanaVista(), sem = resumenEscenario(ev, modos, iso(lun), iso(masDias(lun, 4)));
    const total = resumenEscenario(ev, modos, PERIODO.inicio, PERIODO.fin);
    const pct = (a, b) => b ? Math.round(100 * a / b) : 0;
    const medidor = (a, b) => `<div class="meter"><i style="width:${pct(a, b)}%"></i></div>`;
    $("h-tiles").innerHTML = [
      `<div class="tile"><span class="lbl">Esta semana</span><b>${sem.minutos_todo ? horas(sem.minutos) : "—"}</b>
        <span class="sub">${sem.minutos_todo ? `de ${horas(sem.minutos_todo)} · ${sem.sesiones} de ${sem.sesiones_todo} sesiones` : "No hay clases esta semana"}</span>${medidor(sem.minutos, sem.minutos_todo)}</div>`,
      `<div class="tile"><span class="lbl">Días que vas</span><b>${sem.dias}<small>de ${sem.dias_todo}</small></b>
        <span class="sub">${sem.dias ? `de ${sem.entrada} a ${sem.salida}` : "Ningún día esta semana"}</span></div>`,
      `<div class="tile"><span class="lbl">Huecos</span><b>${sem.huecos ? horas(sem.huecos) : "0"}</b>
        <span class="sub">${sem.huecos ? "esperando entre clases" : "Sin tiempo muerto entre clases"}</span></div>`,
      `<div class="tile"><span class="lbl">Cuatrimestre</span><b>${horas(total.minutos)}</b>
        <span class="sub">de ${horas(total.minutos_todo)} · ${pct(total.minutos, total.minutos_todo)} % · ${total.dias} días</span>${medidor(total.minutos, total.minutos_todo)}</div>`,
    ].join("");
    const atencion = DATA.atencion || {};
    $("h-avisos").innerHTML = ORDEN.filter(s => modos[s] !== "todo").map(s => {
      const nada = modos[s] === "nada" || !cuenta[s].practica;
      const pierdes = nada ? "No vas a ninguna clase." : `Vas a ${cuenta[s].practica} prácticas y te saltas ${cuenta[s].clase} clases de teoría.`;
      return `<li style="--c:${color(s)}"><i class="sw"></i><span><b>${s}</b>${pierdes} ${esc(atencion[s] || "")}</span></li>`;
    }).join("");
  }

  /* ---------- ahora ---------- */
  function pintarAhora() {
    if (!$("ahora")) return;
    const clase = e => !["festivo","hito","sinclase"].includes(e.tipo) && e.s && !segunda(e);
    const deHoy = ev.filter(e => e.d === iso(hoy) && clase(e));
    const festivo = ev.find(e => e.d === iso(hoy) && e.tipo === "festivo");
    let html = "";
    const pendientes = deHoy.filter(e => va(e) && (e.e || e.s) > ahoraHM);
    if (pendientes.length) {
      html += `<span class="lbl">Hoy · ${DIAS_L[hoy.getDay()]} ${hoy.getDate()} ${MESES[hoy.getMonth()]}</span><ul class="ah-list">` +
        deHoy.map(e => { const hecho = (e.e || e.s) <= ahoraHM, ahora = e.s <= ahoraHM && !hecho, salta = sesion(e) && !va(e);
          return `<li class="${salta ? "skip" : hecho ? "done" : ahora ? "now" : ""}"><span class="t">${e.s}</span><span class="s"><i class="sw" style="--c:${color(e.sub)}"></i>${esc(e.sub)}</span><span class="x">${esc(titulo(e))}${e.aula ? ` · ${esc(e.aula)}` : ""}${salta ? " · no vas" : ""}</span></li>`; }).join("") + "</ul>";
    } else {
      const siguiente = ev.filter(e => clase(e) && va(e) && e.d > iso(hoy)).sort((a, b) => (a.d + a.s).localeCompare(b.d + b.s))[0];
      if (festivo) html += `<span class="lbl">Hoy</span><p class="empty">${esc(festivo.t)}: no hay clase.</p>`;
      if (siguiente) {
        const dia = fecha(siguiente.d), lista = ev.filter(e => e.d === siguiente.d && clase(e) && va(e));
        html += `<span class="lbl">Tus próximas clases · ${DIAS_L[dia.getDay()]} ${dia.getDate()} ${MESES[dia.getMonth()]}</span><ul class="ah-list">` +
          lista.map(e => `<li><span class="t">${e.s}</span><span class="s"><i class="sw" style="--c:${color(e.sub)}"></i>${esc(e.sub)}</span><span class="x">${esc(titulo(e))}${e.aula ? ` · ${esc(e.aula)}` : ""}</span></li>`).join("") + "</ul>";
      } else html += `<p class="empty">No te quedan clases este cuatrimestre.</p>`;
    }
    const prox = ev.filter(e => esEval(e) && !segunda(e) && e.d >= iso(hoy)).sort((a, b) => (a.d + a.s).localeCompare(b.d + b.s))[0];
    if (prox) {
      const n = diasEntre(hoy, fecha(prox.d)), dia = fecha(prox.d);
      html += `<div class="ah-next"><span class="big">${n}<small>${n === 1 ? "día" : "días"}</small></span>
        <span class="lbl">Próxima evaluación</span>
        <span class="w"><b>${esc(prox.sub)} · ${esc(titulo(prox))}</b> · ${corta(dia)}${prox.s ? `, ${prox.s}` : ""}</span></div>`;
    }
    $("ahora").innerHTML = html;
  }

  /* ---------- semana ---------- */
  const PRIMERA = lunes(fecha("2026-10-05")), ULTIMA = lunes(fecha("2027-02-08"));
  const limitar = dt => lunes(dt < PRIMERA ? PRIMERA : dt > ULTIMA ? ULTIMA : dt);
  const finde = hoy.getDay() === 6 || hoy.getDay() === 0;
  const actual = finde ? masDias(hoy, 2) : hoy;  // en fin de semana, la que viene
  let semana = limitar(opciones.semana ? fecha(opciones.semana) : actual);
  const semanaVista = () => semana;
  if ($("wk-hoy")) $("wk-hoy").textContent = finde ? "Próxima semana" : "Esta semana";

  function slotDe(hm) { let i = 0; SLOTS.forEach((s, k) => { if (s <= hm) i = k; }); return i; }
  function finDe(e) { const fin = e.e || e.s; let n = 0; SLOTS.forEach((s, k) => { if (s < fin && k >= slotDe(e.s)) n = k; }); return Math.max(n, slotDe(e.s)); }

  function pintarSemana() {
    if (!$("grid")) return;
    const dias = [0,1,2,3,4].map(i => masDias(semana, i));
    const num = Math.round((semana - PRIMERA) / (7*864e5));
    const visible = e => !(ocultar && sesion(e) && !va(e));
    const deDia = d => ev.filter(e => e.d === iso(d) && e.tipo !== "hito" && visible(e));
    const lista = dias.flatMap(deDia).filter(e => e.s);
    const usados = [...new Set(lista.map(e => slotDe(e.s)))];
    if (lista.some(e => slotDe(e.s) <= 2 || finDe(e) >= 2)) [2,3,4].forEach(k => usados.includes(k) || usados.push(k));
    if (ocultar) usados.splice(0, usados.length, ...new Set(lista.flatMap(e => { const r = []; for (let k = slotDe(e.s); k <= finDe(e); k++) r.push(k); return r; })));
    usados.sort((a, b) => a - b);
    const clases = num <= 11;
    const deLaSemana = resumenEscenario(ev, escenario.modos, iso(dias[0]), iso(dias[4]));
    const porDia = Object.fromEntries(deLaSemana.por_dia.map(x => [x.d, x]));
    const horario = d => { const x = porDia[iso(d)]; return x ? `${x.entrada}–${x.salida}` : (ev.some(e => e.d === iso(d) && sesion(e)) ? "no vas" : ""); };
    // evaluaciones de día completo (día exacto por confirmar) y avisos de todo el día (un paro): en la cabecera del día
    const delDia = d => ev.filter(e => e.d === iso(d) && (esEval(e) || e.tipo === "hito") && !e.s).map(e =>
      `<span class="ad" title="${esc(e.t)}${e.nota ? " · " + esc(e.nota) : ""}"><i class="sw" style="--c:${color(e.sub)}"></i>${e.tipo === "hito" ? esc(e.t) : `${esc(e.sub)} · ${e.tipo === "parcial" ? "Parcial" : e.tipo === "entrega" ? "Entrega" : "Examen"}`}</span>`).join("");
    $("wk-n").textContent = clases ? `Semana ${num + 1}` : (lista.length ? "Exámenes" : "Sin clases");
    $("wk-r").textContent = `${dias[0].getDate()} ${MESES[dias[0].getMonth()]} – ${dias[4].getDate()} ${MESES[dias[4].getMonth()]}${clases ? ` · S${num + 5} de la Escuela` : ""}`;
    $("wk-prev").disabled = semana <= PRIMERA; $("wk-next").disabled = semana >= ULTIMA;

    // cuadrícula (pantallas anchas)
    let g = `<div></div>` + dias.map(d => `<div class="gh${iso(d) === iso(hoy) ? " today" : ""}">${DIAS[d.getDay()]} <b>${d.getDate()}</b>${horario(d) ? `<span class="es">${horario(d)}</span>` : ""}${delDia(d)}</div>`).join("");
    const fila = k => usados.indexOf(k) + 2;
    usados.forEach(k => { g += `<div class="slot" style="grid-row:${fila(k)};grid-column:1">${SLOTS[k]}</div>`; });
    dias.forEach((d, c) => {
      const col = c + 2, propios = deDia(d), fest = propios.find(e => e.tipo === "festivo");
      if (fest) { if (usados.length) g += `<div class="fest" style="grid-column:${col};grid-row:2 / span ${usados.length}"><b>Festivo</b><span>${esc(fest.t)}</span></div>`; return; }
      const celdas = [];
      propios.filter(e => e.s).sort((a, b) => a.s.localeCompare(b.s)).forEach(e => {
        const ini = fila(slotDe(e.s)), fin = fila(finDe(e)) + 1, ult = celdas[celdas.length - 1];
        if (ult && ini < ult.fin) { ult.evs.push(e); ult.fin = Math.max(ult.fin, fin); } else celdas.push({ini, fin, evs: [e]});
      });
      celdas.forEach(x => { g += `<div class="cell" style="grid-column:${col};grid-row:${x.ini} / ${x.fin}">${x.evs.map(e => bloque(e, x.evs.length > 1)).join("")}</div>`; });
    });
    $("grid").innerHTML = usados.length || dias.some(d => deDia(d).length) ? g : `<p class="empty" style="grid-column:1 / -1">${ocultar && dias.some(d => ev.some(e => e.d === iso(d) && sesion(e))) ? "Esta semana no vas a ninguna clase." : "No hay clases ni exámenes esta semana."}</p>`;

    // lista por días (móvil)
    $("days").innerHTML = dias.map(d => {
      const propios = deDia(d), fest = propios.find(e => e.tipo === "festivo");
      const cuerpo = fest ? `<div class="fest"><b>Festivo</b><span>${esc(fest.t)}</span></div>` :
        propios.length ? propios.filter(e => e.s).map(e => bloque(e, true)).join("") : `<p class="empty">${ocultar && ev.some(e => e.d === iso(d) && sesion(e)) ? "No vas a clase." : "Sin clases."}</p>`;
      return `<div class="day${iso(d) === iso(hoy) ? " today" : ""}"><h3>${DIAS_L[d.getDay()]} ${d.getDate()} <small>${MESES[d.getMonth()]}${horario(d) ? ` · ${horario(d)}` : ""}</small>${delDia(d)}</h3>${cuerpo}</div>`;
    }).join("");
  }

  /* ---------- fechas clave ---------- */
  function pintarFechas() {
    if (!$("kd")) return;
    const evals = ev.filter(e => esEval(e)).sort((a, b) => (a.d + a.s).localeCompare(b.d + b.s));
    const futuras = evals.filter(e => !segunda(e) && e.d >= iso(hoy));
    $("kd").innerHTML = futuras.map(e => { const dia = fecha(e.d), n = diasEntre(hoy, dia);
      return `<li class="${n <= 7 ? "soon" : ""}" style="--c:${color(e.sub)}">
        <span class="dt"><b>${dia.getDate()}</b><small>${MESES[dia.getMonth()]} · ${DIAS[dia.getDay()]}</small></span>
        <span class="wh"><span class="l1"><i class="sw"></i><code>${esc(e.sub)}</code> ${esc(titulo(e))}</span>
        <span class="l2">${e.s ? `${e.s} · ` : ""}${esc(e.nota)}</span></span>
        <span class="cd">${cuando(n)}</span></li>`; }).join("") || `<li><span></span><span class="empty">No quedan fechas de la 1ª convocatoria.</span></li>`;
    $("conv2").innerHTML = evals.filter(segunda).map(e => `<li style="--c:${color(e.sub)}"><i class="sw"></i><b class="mono">${esc(e.sub)}</b><span class="mono">${corta(fecha(e.d))}, ${e.s}</span></li>`).join("");
  }

  /* ---------- evaluación ---------- */
  function pintarEvaluacion() {
    if (!$("cards")) return;
    $("cards").innerHTML = (DATA.evaluacion || []).map(a => `<article class="card" style="--c:${color(a.sub)}">
      <div class="hd"><i class="sw"></i><code>${a.sub}</code><span>${NOMBRE[a.sub]}</span></div>
      <div class="parts">${a.partes.map(p => `<div class="part"><div class="row2"><span>${esc(p[0])}</span><b>${String(p[1]).replace(".", ",")} %</b></div><div class="meter"><i style="width:${p[1]}%"></i></div></div>`).join("")}</div>
      <p class="rule">${a.regla}</p></article>`).join("");
  }

  /* ---------- temario del Campus ---------- */
  function pintarCampus() {
    if (!$("campus")) return;
    const campus = DATA.campus || {};
    const nuevos = ORDEN.flatMap(s => campus[s] || []).flatMap(sec => sec.items).filter(i => i.nuevo).length;
    $("campus-n").textContent = nuevos ? `Lo subido en la última semana va marcado (${nuevos}).` : "Esta semana no han subido nada.";
    $("campus").innerHTML = ORDEN.filter(s => campus[s]).map(s => `<article class="tm" style="--c:${color(s)}">
      <div class="hd"><i class="sw"></i><code>${s}</code><span>${NOMBRE[s]}</span></div>
      ${campus[s].map(sec => `<div class="tm-sec"><span class="lbl">${esc(sec.seccion || "General")}</span>
        ${sec.items.map(i => `<div class="tm-it${i.nuevo ? " nuevo" : ""}"><span class="t">${esc(i.t)}${i.nuevo ? `<span class="tag">Nuevo</span>` : ""}</span><span class="f">${i.fecha ? corta(fecha(i.fecha)) : ""}</span></div>`).join("")}
      </div>`).join("")}
    </article>`).join("") || `<p class="empty">Todavía no se ha escaneado el Campus.</p>`;
  }

  function redibujar(animar) {
    const sim = $("semana");
    pintarSimulador(); pintarSemana(); pintarAhora();
    if (sim && animar) { sim.classList.remove("redibujo"); void sim.offsetWidth; sim.classList.add("redibujo"); }
  }

  function cambiar(modos, {guardar = true} = {}) {
    escenario = {modos: hNormalizar(modos), actualizado: ahoraLocal(), origen: opciones.origen || "artefacto"};
    redibujar(true);
    if (guardar && opciones.guardar) opciones.guardar(escenario);
  }

  function alPulsar(evento) {
    const boton = evento.target.closest("button");
    if (!boton || !raiz.contains(boton)) return;
    if (boton.dataset.preset) cambiar(Object.fromEntries(ORDEN.map(s => [s, boton.dataset.preset])));
    else if (boton.dataset.modo && boton.dataset.sub) cambiar({...escenario.modos, [boton.dataset.sub]: boton.dataset.modo});
    else if (boton.id === "wk-prev" && !boton.disabled) moverSemana(-7);
    else if (boton.id === "wk-next" && !boton.disabled) moverSemana(7);
    else if (boton.id === "wk-hoy") { semana = limitar(actual); semanaCambiada(); }
  }
  function alMarcar(evento) {
    if (evento.target.id !== "h-ocultar") return;
    ocultar = evento.target.checked;
    if (opciones.alOcultar) opciones.alOcultar(ocultar);
    redibujar(true);
  }
  function moverSemana(n) { semana = masDias(semana, n); semanaCambiada(); }
  function semanaCambiada() { pintarSemana(); pintarSimulador(); if (opciones.alCambiarSemana) opciones.alCambiarSemana(iso(semana)); }
  function alTeclear(e) {
    if (e.target.closest && e.target.closest("input,textarea,select")) return;
    if (e.key === "ArrowLeft" && !$("wk-prev").disabled) moverSemana(-7);
    if (e.key === "ArrowRight" && !$("wk-next").disabled) moverSemana(7);
  }

  raiz.addEventListener("click", alPulsar);
  raiz.addEventListener("change", alMarcar);
  if (opciones.teclado) document.addEventListener("keydown", alTeclear);
  redibujar(false); pintarCampus(); pintarFechas(); pintarEvaluacion();

  return {
    escenario: () => escenario,
    /* Escenario que llega de fuera (la base de datos del artefacto o la app): se pinta sin volver a guardarlo. */
    recibir(nuevo) {
      if (!nuevo || !nuevo.modos) return;
      escenario = {modos: hNormalizar(nuevo.modos), actualizado: nuevo.actualizado || "", origen: nuevo.origen || ""};
      redibujar(true);
    },
    destruir() {
      raiz.removeEventListener("click", alPulsar);
      raiz.removeEventListener("change", alMarcar);
      document.removeEventListener("keydown", alTeclear);
    },
  };
}
export { montarHorario, resumenEscenario };
