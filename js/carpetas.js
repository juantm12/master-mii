// La pestaña Carpetas: lo que hay en las carpetas de MASTER del PC, por pasos. Se elige la asignatura, la carpeta y la subcarpeta, una pantalla por
// paso, y el buscador busca dentro de donde estés. Lo que se toca se abre aquí (visor.js). En el PC es lo mismo con los pasos a un lado
// (ui/carpetas.py): qué sale en cada sitio y en qué orden se decide igual en los dos.
import { ASIGNATURAS } from "../generado/escritorio.js";
import { POR_SIGLA, boton, cabecera, escapar, punto, simbolo } from "./componentes.js";
import { corta, diasEntre, hora, leer } from "./fechas.js";
import { abrir, esFoto } from "./visor.js";

const ULTIMO = [""]; // no es una carpeta: lo último que has hecho, esté donde esté
const ULTIMOS = 12, RECIENTE = 3, APARTADOS = 3; // RECIENTE: días en los que algo sale como nuevo
const TIPOS = { pdf: ["PDF", "picture_as_pdf"], html: ["Página", "web"], htm: ["Página", "web"], md: ["Texto", "article"], txt: ["Texto", "article"],
  docx: ["Word", "description"], pptx: ["PowerPoint", "slideshow"] };

// ------------------------------------------------------------------------------ qué hay en cada sitio (ui/carpetas.py, función a función)

/** «Material_Generado» → «Material Generado» */
export const bonito = (carpeta) => carpeta.replaceAll("_", " ").trim();

/** Para buscar y ordenar sin que importen las tildes ni las mayúsculas. */
const plano = (texto) => texto.normalize("NFD").replace(/\p{Mn}/gu, "").toLowerCase();

/** Para que «Tema 2» vaya antes que «Tema 10». */
const trozos = (texto) => plano(texto).split(/([0-9]+)/).map((x, n) => (n % 2 ? Number(x) : x));
const antes = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
function natural(a, b) {
  const [x, y] = [trozos(a), trozos(b)], n = x.findIndex((t, i) => t !== y[i]);
  return n < 0 ? x.length - y.length : n >= y.length ? 1 : antes(x[n], y[n]);
}

/** En qué carpeta está: la asignatura, la carpeta, la subcarpeta… */
const partes = (d) => [d.sigla, ...d.ruta.split("/").slice(0, -1)];
const dentroDe = (d, ruta) => ruta.every((x, n) => partes(d)[n] === x);
const misma = (a, b) => a.length === b.length && a.every((x, n) => x === b[n]);

/** Los archivos que son. Casi siempre uno, pero las fotos de una carpeta van juntas («20 archivos de…»). */
const cuantos = (d) => Number((d.ruta.endsWith("/") && d.va_de.match(/^([0-9]+) (archivo|foto)s?\b/)?.[1]) || 1);
const suman = (suyos) => suyos.reduce((n, d) => n + cuantos(d), 0);
const esNuevo = (d, hoy) => diasEntre(leer(d.nuevo), hoy) < RECIENTE;
const esTuyo = (d) => !["campus", "wuolah"].includes(d.de);
const loUltimo = (a, b) => antes(b.nuevo, a.nuevo);
const suIndice = (d) => (d.dentro ? d.dentro.split(" | ") : []);

/** Lo que haces tú, lo último primero; lo del Campus y lo de Wuolah, por su nombre. */
const enOrden = (suyos) => [...suyos.filter(esTuyo).sort(loUltimo), ...suyos.filter((d) => !esTuyo(d)).sort((a, b) => natural(a.titulo, b.titulo))];

/** Lo que hay en una carpeta: primero sus carpetas, {ruta, nombre, hay, nuevos}, y luego sus archivos, {documento, carpeta}. Una carpeta en la que solo
    hay otra va junto con ella («Tema 1 › Problemas»). Si en una solo hay un documento, sale él, con el nombre de la carpeta, y se ahorra un
    paso; salvo que al abrirlo haya que elegir (`varios`). */
export function filas(suyos, ruta, hoy, varios = () => false) {
  const n = ruta.length, aqui = [], dentro = new Map();
  for (const d of suyos.filter((x) => dentroDe(x, ruta))) {
    const suya = partes(d)[n];
    if (suya === undefined) aqui.push(d);
    else dentro.set(suya, [...(dentro.get(suya) ?? []), d]);
  }
  const carpetas = [...dentro].sort(([a], [b]) => natural(a, b)).map(([nombre, todos]) => {
    if (todos.length === 1 && !varios(todos[0])) return { documento: todos[0], carpeta: bonito(nombre) };
    let hasta = [...ruta, nombre];
    for (let otra; (otra = partes(todos[0])[hasta.length]) !== undefined && todos.every((d) => partes(d)[hasta.length] === otra);) hasta = [...hasta, otra];
    return { ruta: hasta, nombre: hasta.slice(n).map(bonito).join(" › "), hay: suman(todos), nuevos: todos.filter((d) => esNuevo(d, hoy)).length };
  });
  return [...carpetas, ...enOrden(aqui).map((d) => ({ documento: d, carpeta: "" }))];
}

export const ultimos = (suyos) => suyos.filter(esTuyo).sort(loUltimo).slice(0, ULTIMOS);

/** Lo que hay de eso en una carpeta y en las que tiene dentro: [{documento, apartados}]. Se mira el título, la carpeta, de qué va y su índice; primero, los
    que lo llevan en el título, y después, los que lo tienen en un apartado, que se dicen. */
export function buscar(suyos, ruta, texto) {
  const palabras = plano(texto).split(/\s+/).filter(Boolean), todas = (x) => palabras.every((p) => plano(x).includes(p));
  if (!palabras.length) return [];
  return suyos.filter((d) => (misma(ruta, ULTIMO) || dentroDe(d, ruta)) && todas(`${partes(d).map(bonito).join(" ")} ${d.ruta} ${d.titulo} ${d.va_de} ${d.dentro}`))
    .map((d) => {
      const apartados = suIndice(d).filter(todas);
      return { puesto: todas(d.titulo) ? 0 : apartados.length ? 1 : 2, documento: d, apartados: apartados.slice(0, APARTADOS) };
    }).sort((a, b) => a.puesto - b.puesto || loUltimo(a.documento, b.documento)).map(({ documento, apartados }) => ({ documento, apartados }));
}

/** «hoy, 11:30», «ayer» o «lun 28 dic» */
export function cuandoFue(momento, hoy) {
  const dia = leer(momento), hace = diasEntre(dia, hoy);
  return hace <= 0 ? `hoy, ${hora(dia)}` : hace === 1 ? "ayer" : corta(dia);
}

/** [«PDF · 49 pág.», su icono] */
export function queEs(d) {
  if (d.ruta.endsWith("/")) return [`${cuantos(d)} archivo${cuantos(d) !== 1 ? "s" : ""}`, "photo_library"];
  const [nombre, icono] = TIPOS[d.ruta.split(".").pop().toLowerCase()] ?? ["Archivo", "draft"];
  return icono === "web" && plano(d.titulo).includes("test") ? ["Test", "quiz"] : [nombre + (d.paginas ? ` · ${d.paginas} pág.` : ""), icono];
}

// ---------------------------------------------------------------------------------------------------------------- en la pantalla

const pesa = (bytes) => (bytes < 1e6 ? "" : `${(bytes / 1e6).toFixed(bytes < 1e7 ? 1 : 0).replace(".", ",")} MB`);

/** Lo que se abre de un documento: [{cual, titulo, que, icono}]. Casi siempre, uno; de una carpeta de fotos, todas juntas y lo demás uno a uno. */
function seAbre(d) {
  const suyos = d.archivos, [que, icono] = queEs(d);
  if (!suyos) return [{ titulo: d.titulo, que: "el PC aún lo está subiendo", icono }];
  if (!d.ruta.endsWith("/")) return [{ cual: 0, titulo: d.titulo, que: [que, pesa(suyos[0][1])].filter(Boolean).join(" · "), icono }];
  const fotos = suyos.filter(esFoto).length;
  return [...(fotos ? [{ cual: "fotos", titulo: `${fotos} foto${fotos !== 1 ? "s" : ""}`, que: "", icono: "photo_library" }] : []),
    ...suyos.flatMap((x, n) => {
      const nombre = x[2].split("/").pop(), tipo = nombre.split(".").pop().toLowerCase(), [suyo, dibujo] = TIPOS[tipo] ?? [tipo.toUpperCase(), "draft"];
      return esFoto(x) ? [] : [{ cual: n, titulo: bonito(nombre.replace(/\.[^.]+$/, "")), que: [suyo, pesa(x[1])].filter(Boolean).join(" · "), icono: dibujo }];
    })];
}

const vista = { ruta: [], buscar: "", mas: null, alto: {} }; // se queda como la dejas aunque se vuelva a pintar
let pintar = null; // la pestaña, si es la que se ve

/** Un paso adelante: se puede volver con el botón o deslizando desde el borde, como en cualquier app del iPhone. */
function entrar(ruta) {
  vista.alto[JSON.stringify(vista.ruta)] = scrollY;
  history.pushState({ carpetas: ruta, antes: vista.ruta }, "");
  Object.assign(vista, { ruta, buscar: "", mas: null });
  pintar();
  scrollTo(0, 0);
}
globalThis.addEventListener?.("popstate", () => { // (en las pruebas de Node no lo hay)
  const ruta = history.state?.carpetas ?? [];
  if (misma(ruta, vista.ruta)) return; // se ha cerrado un archivo
  Object.assign(vista, { ruta, buscar: "", mas: null });
  if (!pintar) return;
  pintar();
  scrollTo(0, vista.alto[JSON.stringify(ruta)] ?? 0);
});
export const volverAlPrincipio = () => { if (vista.ruta.length) entrar([]); else scrollTo({ top: 0, behavior: "smooth" }); };
export const irse = () => { pintar = null; };

/** Dibuja la pestaña en `raiz` y atiende sus botones. `sin`: las asignaturas que no preparas, que van al final. */
export function montar(raiz, documentos, sin, hoy, avisar) {
  const siglas = ASIGNATURAS.map((a) => a.sigla).filter((s) => documentos.some((d) => d.sigla === s)).sort((a, b) => sin.includes(a) - sin.includes(b));
  const varios = (d) => seAbre(d).length > 1, valor = (algo) => escapar(JSON.stringify(algo));
  const nuevos = (n, texto = `${n} nuevo${n !== 1 ? "s" : ""}`) => (n ? `<em>${texto}</em>` : "");

  const carpeta = (f) => `<button type="button" class="sitio" data-accion="entrar" data-valor="${valor(f.ruta)}">${simbolo("folder")}`
    + `<span><b>${escapar(f.nombre)}</b></span>${nuevos(f.nuevos)}<small>${f.hay}</small>${simbolo("chevron_right")}</button>`;
  /** Un archivo. Con la «i» se ve de qué va. `sitio`: en qué carpeta está, si no es en la que miras. */
  const archivo = ({ documento: d, carpeta: suya, apartados: salen = [] }, { sitio = "", repetidos = [] } = {}) => seAbre(d).map((x, n) => {
    const abierto = vista.mas === d.id && !n, explica = !n && (d.va_de || d.dentro), fotos = suya && x.cual === "fotos";
    const debajo = [suya && !fotos && x.titulo, sitio, repetidos.includes(d.titulo) && !suya && d.ruta.split("/").pop()].filter(Boolean);
    const datos = [fotos && x.titulo, x.que, n ? "" : cuandoFue(d.nuevo, hoy)].filter(Boolean).join(" · ");
    return `<div class="archivo"><div class="sitio"><button type="button" data-accion="abrir" data-valor="${valor({ id: d.id, cual: x.cual })}"${x.cual === undefined ? " disabled" : ""}>`
      + `${simbolo(x.icono)}<span><b>${escapar(suya || x.titulo)}</b>${debajo.map((y) => `<small>${escapar(y)}</small>`).join("")}<small>${datos}${!sitio && !n && esNuevo(d, hoy) ? nuevos(1, "nuevo") : ""}</small></span></button>`
      + (explica ? `<button type="button" class="ayuda" data-accion="mas" data-valor="${valor(d.id)}" aria-label="De qué va" aria-expanded="${abierto}">${simbolo(abierto ? "expand_less" : "info")}</button>` : "")
      + `</div>${n ? "" : apartados(d, salen)}${abierto ? detalle(d) : ""}</div>`;
  }).join("");
  /** De su índice, los que se dicen. Si es un PDF, al tocar uno se abre por él. */
  const apartados = (d, cuales) => {
    const todos = suIndice(d);
    let n = -1; // qué número hace: los hay que se llaman igual
    return cuales.map((x) => {
      n = todos.indexOf(x, n + 1);
      const pone = `${simbolo("subdirectory_arrow_right")}<span>${escapar(x)}</span>`;
      return d.archivos && d.ruta.toLowerCase().endsWith(".pdf") ? `<button type="button" class="apartado" data-accion="abrir" data-valor="${valor({ id: d.id, cual: 0, apartado: n })}">${pone}</button>`
        : `<p class="apartado">${pone}</p>`;
    }).join("");
  };
  const detalle = (d) => `<div class="detalle">${d.va_de ? `<p>${escapar(d.va_de)}</p>` : ""}${d.letras ? "" : "<p>No tiene texto: la IA sabe que está, pero no lo puede leer.</p>"}`
    + `${apartados(d, suIndice(d))}</div>`;

  const contenido = () => {
    const { ruta } = vista, ultimo = misma(ruta, ULTIMO), busca = vista.buscar.trim(), desde = ultimo ? 0 : ruta.length;
    const salen = busca ? buscar(documentos, ruta, busca) : ultimo ? ultimos(documentos).map((d) => ({ documento: d })) : ruta.length ? filas(documentos, ruta, hoy, varios) : null;
    if (!salen) { // el primer paso: las asignaturas
      return `<div class="asignaturas">${siglas.map((s) => {
        const suyos = documentos.filter((d) => d.sigla === s);
        return `<button type="button" data-accion="entrar" data-valor="${valor([s])}" aria-label="${escapar(POR_SIGLA[s].nombre)}"><b>${punto(POR_SIGLA[s].color)}${s}</b>`
          + `<small>${suman(suyos)} archivos</small>${nuevos(suyos.filter((d) => esNuevo(d, hoy)).length)}</button>`;
      }).join("")}</div><div class="tarjeta-app lista"><button type="button" class="sitio" data-accion="entrar" data-valor="${valor(ULTIMO)}">${simbolo("history")}`
        + `<span><b>Lo último que has hecho</b></span>${simbolo("chevron_right")}</button></div>`;
    }
    const titulos = salen.filter((f) => f.documento).map((f) => f.documento.titulo), repetidos = titulos.filter((t, n) => titulos.indexOf(t) !== n);
    return `<div class="tarjeta-app lista">${salen.map((f) => (f.ruta ? carpeta(f)
      : archivo(f, { repetidos, sitio: busca || ultimo ? partes(f.documento).slice(desde).map(bonito).join(" › ") : "" }))).join("") || '<div class="vacio">Nada con eso.</div>'}</div>`
      + (busca && desde ? boton("todas", "travel_explore", "Buscar en todas las carpetas") : "");
  };

  pintar = () => {
    while (vista.ruta.length && !misma(vista.ruta, ULTIMO) && !documentos.some((d) => dentroDe(d, vista.ruta))) vista.ruta = vista.ruta.slice(0, -1); // ya no está
    const { ruta } = vista, ultimo = misma(ruta, ULTIMO), nombres = ultimo ? ["Lo último que has hecho"] : ruta.map(bonito);
    const camino = !ruta.length ? "" : `<nav class="camino" aria-label="Dónde estás"><button type="button" data-accion="volver" aria-label="Volver">${simbolo("arrow_back_ios_new")}</button>`
      + ["Carpetas", ...(ultimo ? [] : nombres.slice(0, -1))].map((x, n) => `<button type="button" data-accion="entrar" data-valor="${valor(ruta.slice(0, n))}">${escapar(x)}</button>`).join("<i>›</i>") + "</nav>";
    raiz.innerHTML = `<div id="carpetas">${camino}${cabecera(nombres.at(-1) ?? "Carpetas", ruta.length ? "" : "Las de tu PC: elige la asignatura, la carpeta y la subcarpeta")}`
      + `<label class="buscar">${simbolo("search")}<input type="search" placeholder="Buscar en ${ruta.length && !ultimo ? escapar(nombres.at(-1)) : "todas las carpetas"}" `
      + `aria-label="Buscar" autocomplete="off" autocorrect="off" enterkeyhint="search"></label><div id="contenido">${contenido()}</div></div>`;
    const caja = raiz.querySelector("input");
    caja.value = vista.buscar;
    caja.oninput = () => { Object.assign(vista, { buscar: caja.value, mas: null }); raiz.querySelector("#contenido").innerHTML = contenido(); };
  };

  raiz.onclick = (toque) => {
    const { accion, valor: que } = toque.target.closest("[data-accion]")?.dataset ?? {};
    if (accion === "entrar") entrar(JSON.parse(que));
    if (accion === "volver") { // si se viene de más arriba, se deshace el paso; si no, se sube uno
      const previa = history.state?.antes;
      if (previa && previa.length < vista.ruta.length && previa.every((x, n) => x === vista.ruta[n])) history.back();
      else entrar(vista.ruta.slice(0, -1));
    }
    if (accion === "abrir") {
      const { id, ...cual } = JSON.parse(que);
      abrir(documentos.find((d) => d.id === id), { ...cual, avisar });
    }
    if (accion === "mas") { const id = JSON.parse(que); vista.mas = vista.mas === id ? null : id; raiz.querySelector("#contenido").innerHTML = contenido(); }
    if (accion === "todas") { const busca = vista.buscar; entrar([]); vista.buscar = busca; pintar(); }
  };
  pintar();
  return { redibujar() {}, ocupado: () => Boolean(document.activeElement?.closest(".buscar")) };
}
