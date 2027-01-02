// Abre aquí los archivos de tus carpetas: los PDF, página a página y con su índice; los tests y los informes, funcionando; las fotos y los textos.
// Se bajan de tu GitHub privado al abrirlos, y se queda por dónde ibas. Los de Word y PowerPoint no se ven aquí, pero se pueden compartir con
// otra app, como todos.
import { escapar, simbolo } from "./componentes.js";
import * as misDatos from "./datos.js";

const TIPOS = { pdf: "application/pdf", html: "text/html", htm: "text/html", md: "text/markdown", txt: "text/plain", jpg: "image/jpeg", jpeg: "image/jpeg",
  png: "image/png", webp: "image/webp", gif: "image/gif", heic: "image/heic", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation" };
const extension = (nombre) => nombre.split(".").pop().toLowerCase();
export const esFoto = ([, , nombre]) => (TIPOS[extension(nombre ?? "")] ?? "").startsWith("image/");

const SITIO = "mii.visor.sitio", PAGINAS = "mii.visor.paginas"; // por dónde ibas en cada uno, y lo que guardan los tests
const RECUERDA = 80; // de cuántos documentos
const abrirCaja = (caja) => { try { return JSON.parse(localStorage.getItem(caja)) ?? {}; } catch { return {}; } };
function recordar(caja, id, valor) {
  const { [id]: _, ...otros } = abrirCaja(caja);
  try { localStorage.setItem(caja, JSON.stringify(Object.fromEntries([...Object.entries(otros), [id, valor]].slice(-RECUERDA)))); } catch { /* sin sitio */ }
}

const normal = (texto) => texto.normalize("NFD").replace(/\p{Mn}/gu, "").toLowerCase().replace(/[^a-z0-9.]+|\.(?!\d)/g, " ")
  .replace(/\b(de|del|la|el|los|las|un|una|con|y|en)\b/g, " ").replace(/\s+/g, " ").trim();

/** De cuál de los tuyos habla un ejercicio («Solución: «Apuntes de balances», 1.18», «Test interactivo: T3»), si se puede abrir. */
export function delQueHabla(texto, sigla, documentos) {
  const sinSigla = (x) => normal(x.replaceAll(new RegExp(`\\b${sigla}\\b`, "g"), " ")), dice = ` ${sinSigla(texto)} `;
  const suyos = documentos.filter((d) => d.sigla === sigla && d.de === "tuyo" && d.archivos?.length === 1).map((d) => [d, sinSigla(d.titulo)]);
  return suyos.filter(([, t]) => t.includes(" ") && dice.includes(` ${t} `)).sort((a, b) => b[1].length - a[1].length)[0]?.[0] ?? null;
}

/** El apartado del índice donde está un ejercicio: el de su número («1.18»; «T5, ejercicio 2»; «relación 3, nº 2») o el que se llama igual. */
export function apartado(indice, texto) {
  const donde = texto.split("»").pop(), numero = donde.match(/\b\d+\.\d+\b/)?.[0], dice = ` ${normal(texto)} `;
  const t = donde.match(/\b(T\d+), ejercicio (\d+)/), r = donde.match(/\brelación (\d+), nº ([1-9])/);
  const [grupo, suyo] = t ? [`${t[1]} `, `Ejercicio ${t[2]} `] : r ? [`Relación ${r[1]} `, "①②③④⑤⑥⑦⑧⑨"[r[2] - 1]] : [];
  const desde = grupo ? indice.findIndex((x) => x.titulo.startsWith(grupo)) : -1;
  const deNumero = numero ? indice.find((x) => x.titulo.match(/^\D*(\d+\.\d+)\b/)?.[1] === numero)
    : desde >= 0 && indice.find((x, n) => n > desde && x.titulo.startsWith(suyo));
  const suNombre = (x) => normal(x.titulo.replace(/ (imprescindible|si te sobra tiempo|te lo puedes saltar)$/, "").replace(/^[^\p{L}]*/u, ""));
  return deNumero || indice.filter((x) => suNombre(x).length > 8 && dice.includes(` ${suNombre(x)} `)).sort((a, b) => suNombre(b).length - suNombre(a).length)[0];
}

/** El apartado número `n` de los que dice el PC que tiene un PDF (`dentro`). Están en el mismo orden que en el PDF, aunque allí haya más, así que se
    busca uno detrás de otro: «Teoría» sale en cada tema. El PC les pone el orden («1.º …»), lo que tienen debajo («… (9)») y puede que los corte («…»). */
export function elDelIndice(indice, dentro, n) {
  const dichos = dentro.split(" | ").map((x) => x.replace(/^\d+\.º /, ""));
  let va = -1, sale = -1;
  for (const [k, dicho] of dichos.slice(0, n + 1).entries()) {
    const suyos = [dicho, dicho.replace(/ \(\d+\)$/, "")].map(normal), corto = dicho.endsWith("…") && suyos[0];
    sale = indice.findIndex((x, i) => i > va && (suyos.includes(normal(x.titulo)) || corto && normal(x.titulo).startsWith(corto)));
    if (sale >= 0) va = sale;
  }
  return indice[sale] ?? apartado(indice, dichos[n] ?? "");
}

// ------------------------------------------------------------------------------------ unas hojas, una debajo de otra

const MAXIMO = 5, PUNTOS = 9e6, HUECO = 0.02; // lo que se agranda; los puntos que puede tener una hoja (el iPhone no admite más de 16 millones), y lo que se separan

/** Las páginas de un PDF o unas fotos: [{alto: lo que mide de alto si de ancho mide 1, pinta: (ancho en puntos) → {nodo, listo, suelta}}]. Solo están
    pintadas las que se ven. Se agrandan con dos dedos o con dos toques. */
function hojas(cuerpo, todas, { empieza = 0, alMoverse }) {
  cuerpo.innerHTML = `<div class="hojas">${todas.map(() => '<div class="hoja"></div>').join("")}</div>`;
  const caja = cuerpo.firstChild, nodos = [...caja.children], pintadas = new Map(); // n → {ancho, hecha, haciendo}
  let zoom = 1, arriba = [], gesto = null, toque = null, espera = 0;
  const ancho = () => cuerpo.clientWidth * zoom;
  const medir = () => {
    arriba = [0];
    todas.forEach(({ alto }, n) => { nodos[n].style.aspectRatio = `1 / ${alto}`; arriba.push(arriba[n] + alto + HUECO); });
  };
  const donde = () => { // en qué hoja, y por dónde de ella
    const y = cuerpo.scrollTop / ancho() + 1e-4, n = Math.max(0, arriba.findLastIndex((a) => a <= y));
    return Math.min(todas.length - 1e-3, n + Math.min(0.999, (y - arriba[n]) / (todas[n]?.alto ?? 1)));
  };
  const irA = (sitio) => {
    const n = Math.min(todas.length - 1, Math.floor(sitio));
    cuerpo.scrollTop = (arriba[n] + (sitio - n) * todas[n].alto) * ancho();
  };
  const soltar = (n) => {
    const p = pintadas.get(n);
    pintadas.delete(n);
    for (const dibujo of [p?.hecha, p?.haciendo]) dibujo?.suelta();
    nodos[n].replaceChildren();
  };
  async function pintar(n) {
    const { alto } = todas[n], quiere = Math.round(Math.min(ancho() * Math.min(3, devicePixelRatio), Math.sqrt(PUNTOS / alto)));
    const antes = pintadas.get(n);
    if (antes && antes.ancho >= quiere * 0.9 && antes.ancho <= quiere * 2) return;
    antes?.haciendo?.suelta();
    const esta = { ancho: quiere, hecha: antes?.hecha, haciendo: todas[n].pinta(quiere) };
    pintadas.set(n, esta);
    const { haciendo } = esta;
    try { await haciendo.listo; } catch (error) {
      if (pintadas.get(n) === esta && !esta.hecha) nodos[n].innerHTML = `<p>${escapar(error instanceof misDatos.Fallo ? error.message : "No se puede ver")}</p>`;
      return;
    }
    if (pintadas.get(n) !== esta) return haciendo.suelta(); // se ha dejado de ver antes de acabar
    nodos[n].replaceChildren(haciendo.nodo);
    esta.hecha?.suelta();
    Object.assign(esta, { hecha: haciendo, haciendo: null });
    if (todas[n].alto !== alto) medir(); // una foto no dice cuánto mide hasta que llega
  }
  const ver = () => { // las que se ven, y una pantalla antes y otra después
    const [desde, hasta] = [-1, 2].map((x) => (cuerpo.scrollTop + x * cuerpo.clientHeight) / ancho());
    todas.forEach(({ alto }, n) => (arriba[n] + alto > desde && arriba[n] < hasta ? pintar(n) : pintadas.has(n) && soltar(n)));
  };
  const pronto = () => { clearTimeout(espera); espera = setTimeout(ver, 120); };
  const ampliar = (nuevo, [x, y]) => { // lo que hay entre los dedos se queda entre los dedos
    const antes = zoom, [izquierda, alto] = [cuerpo.scrollLeft, cuerpo.scrollTop];
    zoom = Math.max(1, Math.min(MAXIMO, nuevo));
    caja.style.width = `${zoom * 100}%`;
    cuerpo.scrollLeft = (izquierda + x) * zoom / antes - x;
    cuerpo.scrollTop = (alto + y) * zoom / antes - y;
    pronto();
  };
  const dedos = (e) => {
    const [a, b] = e.touches, { left, top } = cuerpo.getBoundingClientRect();
    return { lejos: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), medio: [(a.clientX + b.clientX) / 2 - left, (a.clientY + b.clientY) / 2 - top] };
  };
  cuerpo.ontouchstart = (e) => { gesto = e.touches.length === 2 ? { zoom, ...dedos(e) } : null; };
  cuerpo.addEventListener("touchmove", (e) => {
    if (!gesto || e.touches.length !== 2) return;
    e.preventDefault();
    const { lejos, medio } = dedos(e);
    ampliar(gesto.zoom * lejos / gesto.lejos, medio);
  }, { passive: false });
  cuerpo.ontouchend = (e) => {
    const [t] = e.changedTouches, { left, top } = cuerpo.getBoundingClientRect(), este = { x: t.clientX - left, y: t.clientY - top, cuando: e.timeStamp };
    const dos = !gesto && toque && este.cuando - toque.cuando < 300 && Math.hypot(este.x - toque.x, este.y - toque.y) < 30;
    if (!e.touches.length) gesto = null;
    toque = dos || e.touches.length ? null : este;
    if (dos) ampliar(zoom > 1.2 ? 1 : 2.2, [este.x, este.y]);
  };
  cuerpo.onscroll = () => { alMoverse(donde()); pronto(); };
  const alGirar = new ResizeObserver(() => { const sitio = donde(); requestAnimationFrame(() => { irA(sitio); pronto(); }); });
  medir();
  irA(empieza);
  ver();
  alMoverse(donde());
  alGirar.observe(cuerpo);
  return { irA, cerrar() { alGirar.disconnect(); clearTimeout(espera); cuerpo.onscroll = null; for (const n of [...pintadas.keys()]) soltar(n); } };
}

// ------------------------------------------------------------------------------------------------------ cada tipo

async function pdf(visor, blob) {
  const pdfjs = await import("../pdfjs/pdf.js");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("../pdfjs/pdf.worker.js", import.meta.url).href;
  const doc = await pdfjs.getDocument({ data: await blob.arrayBuffer(), isEvalSupported: false }).promise;
  visor.alCerrar(() => doc.destroy());
  const paginas = await Promise.all(Array.from({ length: doc.numPages }, (_, n) => doc.getPage(n + 1)));
  const todas = paginas.map((pagina) => {
    const { width, height } = pagina.getViewport({ scale: 1 });
    return { alto: height / width, pinta(ancho) {
      const viewport = pagina.getViewport({ scale: ancho / width }), nodo = document.createElement("canvas");
      Object.assign(nodo, { width: Math.floor(viewport.width), height: Math.floor(viewport.height) });
      const tarea = pagina.render({ canvasContext: nodo.getContext("2d"), viewport });
      return { nodo, listo: tarea.promise, suelta() { tarea.cancel(); Object.assign(nodo, { width: 0, height: 0 }); } }; // a 0, que Safari devuelve así la memoria
    } };
  });
  const plano = (lista, nivel = 0) => lista.flatMap((x) => [{ titulo: x.title.replace(/\s+/g, " ").trim(), nivel, dest: x.dest }, ...plano(x.items, nivel + 1)]);
  const indice = plano(await doc.getOutline() ?? []);
  const sitio = async ({ dest }) => { // en qué página y a qué altura empieza ese apartado
    const a = typeof dest === "string" ? await doc.getDestination(dest) : dest;
    if (!a) return null;
    const n = typeof a[0] === "object" ? await doc.getPageIndex(a[0]) : a[0], [, , , altura] = paginas[n].view, y = a[1]?.name === "XYZ" ? a[3] : a[1]?.name === "FitH" ? a[2] : null;
    return n + (y === null || y === undefined ? 0 : Math.max(0, Math.min(0.98, 1 - (y + 8) / altura)));
  };
  const pedido = visor.apartado >= 0 ? elDelIndice(indice, visor.d.dentro, visor.apartado) : visor.busca ? apartado(indice, visor.busca) : null;
  const suyo = pedido ? await sitio(pedido).catch(() => null) : null;
  const hecho = hojas(visor.cuerpo, todas, { empieza: suyo ?? visor.sitio ?? 0, alMoverse(x) { visor.pagina(`Página ${Math.floor(x) + 1} de ${todas.length}`); visor.recuerda(x); } });
  visor.alCerrar(hecho.cerrar);
  if (!indice.length) return;
  const puestos = new Map((visor.d.dentro ?? "").split(" | ").map((x) => x.match(/^(\d+\.º) (.*)$/)).filter(Boolean).map(([, puesto, titulo]) => [titulo, puesto]));
  visor.indice(indice.map((x) => `<button type="button" style="--nivel:${x.nivel}">${puestos.has(x.titulo) ? `<b>${puestos.get(x.titulo)}</b> ` : ""}${escapar(x.titulo)}</button>`),
    async (n) => { const a = await sitio(indice[n]).catch(() => null); if (a !== null) hecho.irA(a); });
}

/** Un test o un informe, tal como es. Va encerrado (pagina.html): puede usar sus botones y guardar por dónde vas, pero no llega a tus claves ni a
    internet. */
async function html(visor, blob) {
  const marco = document.createElement("iframe"), pone = await blob.text(), recibe = (e) => {
    if (e.source !== marco.contentWindow || e.origin !== location.origin) return;
    if (e.data?.listo) marco.contentWindow.postMessage({ html: pone, titulo: visor.d.titulo, guardado: abrirCaja(PAGINAS)[visor.d.id] ?? {} }, location.origin);
    if (e.data?.guardado) recordar(PAGINAS, visor.d.id, e.data.guardado);
  };
  addEventListener("message", recibe);
  visor.alCerrar(() => removeEventListener("message", recibe));
  marco.src = "pagina.html";
  visor.cuerpo.replaceChildren(marco);
}

const enLinea = (x) => escapar(x).replace(/!\[([^\]]*)\]\([^)]*\)/g, "<i>[figura]</i>").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/`([^`]+)`/g, "<code>$1</code>")
  .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/(^|[^*\w])\*([^*\s][^*]*)\*(?!\w)/g, "$1<i>$2</i>");

const DE_LISTA = /^\s*([-*+]|\d+[.)]) /;
function parrafo(trozo) {
  const lineas = trozo.split("\n").filter((l) => l.trim()), titulo = trozo.match(/^(#{1,6}) +(.+)$/);
  if (!lineas.length) return "";
  if (titulo) return `<h${Math.min(4, titulo[1].length)}>${enLinea(titulo[2])}</h${Math.min(4, titulo[1].length)}>`;
  if (/^(-{3,}|\*{3,})$/.test(trozo.trim())) return "<hr>";
  if (lineas.every((l) => /^\s*\|/.test(l))) return `<div class="tabla"><table>${lineas.filter((l) => !/^[\s|:-]+$/.test(l)).map((l) =>
    `<tr>${l.trim().replace(/^\||\|$/g, "").split("|").map((c) => `<td>${enLinea(c.trim())}</td>`).join("")}</tr>`).join("")}</table></div>`;
  if (DE_LISTA.test(lineas[0])) return `<ul>${lineas.map((l) => (DE_LISTA.test(l) ? `<li>${enLinea(l.replace(/^\s*[-*+] +/, "").trim())}</li>` : enLinea(l.trim()))).join(" ")}</ul>`;
  return `<p>${lineas.map((l) => enLinea(l.replace(/^> ?/, ""))).join("<br>")}</p>`;
}

/** Un texto con formato de Markdown: títulos, listas, tablas y código. */
export const conFormato = (pone) => pone.replace(/\r/g, "").split(/^```.*\n?/m).map((trozo, n) => (n % 2 ? `<pre>${escapar(trozo.trimEnd())}</pre>`
  : trozo.split(/\n(?:[ \t]*\n)+|\n(?=#{1,6} )/).map(parrafo).join(""))).join("");

async function texto(visor, blob) {
  const nodo = document.createElement("article");
  nodo.className = "visor-texto";
  nodo.innerHTML = conFormato(await blob.text());
  visor.cuerpo.replaceChildren(nodo);
  if (visor.sitio) visor.cuerpo.scrollTop = visor.sitio * visor.cuerpo.scrollHeight;
  visor.cuerpo.onscroll = () => visor.recuerda(visor.cuerpo.scrollTop / visor.cuerpo.scrollHeight);
}

function fotos(visor, suyas) {
  const todas = suyas.map((cual) => {
    const esta = { alto: 4 / 3, pinta() {
      const nodo = new Image(), alto = new AbortController();
      const listo = misDatos.archivo(cual, () => {}, alto.signal).then((blob) => {
        nodo.src = URL.createObjectURL(blob);
        return nodo.decode();
      }).then(() => { esta.alto = nodo.naturalHeight / nodo.naturalWidth; });
      return { nodo, listo, suelta() { alto.abort(); URL.revokeObjectURL(nodo.src); nodo.removeAttribute("src"); } };
    } };
    return esta;
  });
  const hecho = hojas(visor.cuerpo, todas, { empieza: visor.sitio ?? 0, alMoverse(x) { visor.pagina(`Foto ${Math.floor(x) + 1} de ${todas.length}`); visor.recuerda(x); } });
  visor.alCerrar(hecho.cerrar);
}

// ------------------------------------------------------------------------------------------------------ la ventana

async function compartir(blob, nombre, avisar) {
  const suyo = new File([blob], nombre, { type: TIPOS[extension(nombre)] ?? "application/octet-stream" });
  if (navigator.canShare?.({ files: [suyo] })) {
    try { await navigator.share({ files: [suyo] }); } catch (error) { if (error.name !== "AbortError") avisar("No se ha podido compartir"); }
    return;
  }
  const enlace = Object.assign(document.createElement("a"), { href: URL.createObjectURL(suyo), download: nombre });
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(enlace.href), 60e3);
}

/** Abre un documento de tus carpetas. `cual`: de los que tiene, uno, o «fotos». Para ir derecho a una parte: `apartado`, qué número hace en su índice
    (`d.dentro`), o `busca`, lo que dice de él un ejercicio. */
export async function abrir(d, { cual = 0, apartado: parte = -1, busca = "", avisar = () => {} } = {}) {
  const suyos = d.archivos ?? [], uno = suyos[cual], nombre = uno?.[2]?.split("/").pop() ?? d.ruta.split("/").pop(), id = `${d.id}|${cual}`;
  const ventana = document.createElement("dialog"), cierres = [], alto = new AbortController(); // `alto` corta lo que se esté bajando
  ventana.className = "visor";
  ventana.setAttribute("aria-label", d.titulo);
  ventana.innerHTML = `<header><button type="button" data-visor="cerrar" aria-label="Cerrar">${simbolo("arrow_back")}</button>`
    + `<div class="visor-titulo"><b>${escapar(suyos.length > 1 && uno ? nombre : d.titulo)}</b><span></span></div>`
    + `<button type="button" data-visor="indice" aria-label="Índice" hidden>${simbolo("toc")}</button>`
    + `<button type="button" data-visor="compartir" aria-label="Compartir" hidden>${simbolo("ios_share")}</button></header>`
    + `<div class="visor-cuerpo"></div><nav class="visor-indice" aria-label="Índice" hidden></nav>`;
  const [boton, cuerpo, indice] = [(x) => ventana.querySelector(`[data-visor=${x}]`), ventana.querySelector(".visor-cuerpo"), ventana.querySelector(".visor-indice")];
  const di = (simbolo_, texto_) => { cuerpo.innerHTML = `<div class="visor-aviso">${simbolo(simbolo_)}<p>${escapar(texto_)}</p></div>`; };
  const visor = { d, cuerpo, apartado: parte, busca, sitio: abrirCaja(SITIO)[id],
    alCerrar: (f) => (alto.signal.aborted ? f() : cierres.push(f)), // si se ha cerrado mientras se abría, ya
    pagina(texto_) { ventana.querySelector(".visor-titulo span").textContent = texto_; },
    recuerda(sitio) { clearTimeout(visor.luego); visor.luego = setTimeout(recordar, 400, SITIO, id, Math.round(sitio * 1e4) / 1e4); },
    indice(entradas, ir) {
      indice.innerHTML = entradas.join("");
      boton("indice").hidden = false;
      boton("indice").onclick = () => { indice.hidden = !indice.hidden; };
      indice.onclick = (e) => { const n = [...indice.children].indexOf(e.target.closest("button")); if (n >= 0) { indice.hidden = true; ir(n); } };
    } };
  const cerrar = () => {
    removeEventListener("popstate", cerrar);
    alto.abort();
    for (const f of cierres) f();
    ventana.remove();
  };
  // se cierra con el botón o deslizando desde el borde, como cualquier pantalla del iPhone
  history.pushState({ visor: true }, "");
  addEventListener("popstate", cerrar);
  ventana.oncancel = (e) => { e.preventDefault(); history.back(); };
  boton("cerrar").onclick = () => history.back();
  document.body.append(ventana);
  ventana.showModal();
  try {
    if (cual === "fotos") return fotos(visor, suyos.filter(esFoto));
    di("cloud_download", "Bajándolo…");
    const blob = await misDatos.archivo(uno, (van) => { if (uno[1] > 5e5) di("cloud_download", `Bajándolo… ${Math.round(van * 100)} %`); }, alto.signal);
    if (!ventana.isConnected) return;
    boton("compartir").hidden = false;
    boton("compartir").onclick = () => compartir(blob, nombre, avisar);
    const tipo = TIPOS[extension(nombre)] ?? "";
    if (tipo === TIPOS.pdf) await pdf(visor, blob);
    else if (tipo === TIPOS.html) await html(visor, blob);
    else if (tipo.startsWith("text/")) await texto(visor, blob);
    else if (tipo.startsWith("image/")) fotos(visor, [uno]);
    else di("ios_share", "Este no se ve aquí. Compártelo con el botón de arriba y ábrelo con otra app.");
  } catch (error) {
    if (ventana.isConnected) di("cloud_off", error instanceof misDatos.Fallo ? `${error.message}.` : "No se puede abrir: puede que esté a medias o roto.");
  }
}
