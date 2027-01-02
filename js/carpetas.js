// La tarjeta «En tus carpetas»: lo que hay en las carpetas del máster del PC (fuentes/documentos.py). Arriba, lo último que has hecho; y si
// quieres verlo todo, por asignaturas. Es lo mismo que sabe la IA del plan: el título, de qué va y lo que tiene dentro. Y se abren aquí (visor.js).
import { POR_SIGLA, boton, chip, escapar, segmentos, simbolo } from "./componentes.js";
import { corta, diasEntre, hora, leer } from "./fechas.js";
import { abrir, esFoto } from "./visor.js";

const ULTIMOS = 4, DENTRO = 60; // los que salen al principio, y cuántos apartados se enseñan de uno
const GRUPOS = { tuyo: "Lo tuyo", mano: "Tus fotos", entregas: "Tus entregas", campus: "Del Campus", wuolah: "De Wuolah" };
const plano = (texto) => texto.normalize("NFD").replace(/\p{Mn}/gu, "").toLowerCase();
const vista = { abiertos: new Set(), todo: false, sigla: null, buscar: "" }; // se queda como la dejas aunque Hoy se vuelva a pintar

/** «hoy, 11:30», «ayer» o «lun 28 dic» */
export function cuandoFue(momento, hoy) {
  const dia = leer(momento), hace = diasEntre(dia, hoy);
  return hace <= 0 ? `hoy, ${hora(dia)}` : hace === 1 ? "ayer" : corta(dia);
}

const pesa = (bytes) => (bytes < 1e6 ? "" : ` · ${(bytes / 1e6).toFixed(bytes < 1e7 ? 1 : 0).replace(".", ",")} MB`);

/** Los botones para abrirlo: uno o, si son varios archivos, las fotos todas juntas y los demás uno a uno. */
function botones({ id, archivos }) {
  const uno = (cual, icono, texto) => `<button type="button" class="boton" data-accion="abrir" data-valor="${id}|${cual}">${simbolo(icono)}${escapar(texto)}</button>`;
  if (!archivos) return '<p class="donde">Para abrirlo aquí falta que el PC acabe de subirlo.</p>';
  if (archivos.length === 1 && !archivos[0][2]) return uno(0, "open_in_new", `Abrir${pesa(archivos[0][1])}`);
  const fotos = archivos.filter(esFoto);
  return (fotos.length ? uno("fotos", "photo_library", fotos.length === 1 ? "Ver la foto" : `Ver las ${fotos.length} fotos`) : "")
    + archivos.map((x, n) => (esFoto(x) ? "" : uno(n, "open_in_new", `${x[2].split("/").pop()}${pesa(x[1])}`))).join("");
}

function fila(d, hoy, abierto, conSigla) {
  const a = POR_SIGLA[d.sigla], dentro = d.dentro ? d.dentro.split(" | ") : [], sitio = [d.sigla, ...d.ruta.split("/").slice(0, -1)].join(" › ");
  const mas = !abierto ? "" : `<div class="doc-mas">${botones(d)}${d.va_de ? `<p>${escapar(d.va_de)}</p>` : ""}`
    + (dentro.length ? `<ul>${dentro.slice(0, DENTRO).map((x) => `<li>${escapar(x)}</li>`).join("")}</ul>` : "")
    + `<p class="donde">${d.letras ? "" : "No tiene texto: la IA sabe que está, pero no lo puede leer. "}En el PC: ${escapar(sitio)}`
    + `${d.paginas ? ` · ${d.paginas} pág.` : ""}</p></div>`;
  return `<div class="doc"><button type="button" data-accion="documento" data-valor="${d.id}" aria-expanded="${abierto}">${conSigla && a ? chip(a) : ""}`
    + `<span class="doc-titulo">${escapar(d.titulo)}</span><span class="doc-cuando">${cuandoFue(d.nuevo, hoy)}</span>`
    + `${simbolo(abierto ? "expand_less" : "expand_more")}</button>${mas}</div>`;
}

/** Dibuja la tarjeta en `raiz` y atiende sus botones. */
export function montar(raiz, documentos, hoy, avisar) {
  if (!documentos?.length) { raiz.hidden = true; return; } // un PC sin poner al día no los manda
  const siglas = [...new Set(documentos.map((d) => d.sigla))];
  const tuyos = documentos.filter((d) => d.de === "tuyo").sort((a, b) => (a.nuevo < b.nuevo ? 1 : a.nuevo > b.nuevo ? -1 : 0));
  if (!siglas.includes(vista.sigla)) vista.sigla = tuyos[0]?.sigla ?? siglas[0];

  const lista = () => {
    const buscar = plano(vista.buscar.trim());
    const salen = documentos.filter((d) => (buscar ? plano(`${d.sigla} ${d.titulo} ${d.va_de} ${d.dentro}`).includes(buscar) : d.sigla === vista.sigla));
    const grupos = Object.entries(GRUPOS).map(([de, nombre]) => [nombre, salen.filter((d) => d.de === de)]).filter(([, suyos]) => suyos.length);
    return grupos.map(([nombre, suyos]) => `<div class="rotulo">${nombre} · ${suyos.length}</div>`
      + suyos.map((d) => fila(d, hoy, vista.abiertos.has(d.id), Boolean(buscar))).join("")).join("") || '<div class="vacio">Nada con eso.</div>';
  };
  const pintar = () => {
    const arriba = `<div class="etiqueta"><span>En tus carpetas</span><span class="tipo">${documentos.length}</span></div>`;
    raiz.innerHTML = arriba + (vista.todo
      ? segmentos("sigla", "Asignatura", siglas.map((s) => [s, s]), vista.sigla) + `<label class="buscar">${simbolo("search")}<input type="search" `
        + `placeholder="Buscar en todas" aria-label="Buscar en tus carpetas" autocomplete="off" autocorrect="off" enterkeyhint="search"></label>`
        + `<div class="docs">${lista()}</div>${boton("todo", "expand_less", "Ver solo lo último")}`
      : `<div class="docs">${tuyos.slice(0, ULTIMOS).map((d) => fila(d, hoy, vista.abiertos.has(d.id), true)).join("")
        || '<div class="vacio">Todavía no has hecho nada con Claude.</div>'}</div>${boton("todo", "folder_open", "Ver todo lo que hay")}`);
    if (vista.todo) raiz.querySelector("input").value = vista.buscar;
  };
  raiz.onclick = (toque) => {
    const { accion, valor } = toque.target.closest("[data-accion]")?.dataset ?? {};
    if (accion === "abrir") {
      const [id, cual] = valor.split("|");
      return abrir(documentos.find((d) => d.id === id), { cual: cual === "fotos" ? cual : Number(cual), avisar });
    }
    if (accion === "documento") vista.abiertos.delete(valor) || vista.abiertos.add(valor);
    if (accion === "sigla") Object.assign(vista, { sigla: valor, buscar: "" });
    if (accion === "todo") Object.assign(vista, { todo: !vista.todo, buscar: "", abiertos: new Set() });
    if (accion) pintar();
  };
  raiz.oninput = (e) => { vista.buscar = e.target.value; raiz.querySelector(".docs").innerHTML = lista(); };
  pintar();
}
