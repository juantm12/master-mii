// Las piezas de ui/componentes.py, función a función: el mismo HTML con las mismas clases, para que el mismo CSS las
// pinte igual en el PC y en el iPhone (lo comprueba pruebas/test_igual_que_el_escritorio.py).
// Lo que viene de fuera (títulos, secciones…) pasa siempre por escapar().
import { ASIGNATURAS, ICONOS } from "../generado/escritorio.js";

export const POR_SIGLA = Object.fromEntries(ASIGNATURAS.map((a) => [a.sigla, a]));
const ENTIDADES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#x27;" };

export const escapar = (texto) => String(texto ?? "").replace(/[&<>"']/g, (c) => ENTIDADES[c]);

export const icono = (nombre, tam = 14) => `<svg viewBox="0 0 24 24" width="${tam}" height="${tam}" aria-hidden="true">`
  + `<path fill="currentColor" d="${ICONOS[nombre]}"/></svg>`;

export const punto = (color) => `<span class="punto" style="--c:${color}"></span>`;

export const chip = (a) => `<span class="chip">${punto(a.color)}${escapar(a.sigla)}</span>`;

export const estado = (clase, texto, icono_ = "aviso") =>
  `<span class="estado e-${clase}">${icono(icono_)}${escapar(texto)}</span>`;

/** Estado de un plazo según los días que faltan (vacío si aún queda margen). */
export function urgencia(dias) {
  if (dias < 0) return "";
  if (dias <= 3) return estado("critico", "Inminente", "reloj");
  if (dias <= 7) return estado("serio", "Esta semana", "reloj");
  if (dias <= 14) return estado("aviso", "En dos semanas", "reloj");
  return "";
}

/** Tarjeta de cifra: etiqueta · valor (+ unidad) · línea secundaria (HTML ya escapado) · detalle (texto llano). */
export function tarjeta(etiqueta, valor, sub = "", detalle = "",
  { heroe = false, unidad = "", insignia = "", extra = "", cifra = true } = {}) {
  const linea = detalle ? `<div class="sub una-linea" title="${escapar(detalle)}">${escapar(detalle)}</div>` : "";
  return `<div class="tarjeta${heroe ? " heroe" : ""}${cifra ? " cifra" : ""}">`
    + `<div class="etiqueta"><span>${escapar(etiqueta)}</span>${insignia}</div>`
    + `<div class="valor">${escapar(valor)}${unidad ? `<small>${escapar(unidad)}</small>` : ""}</div>`
    + `${sub ? `<div class="sub">${sub}</div>` : ""}${linea}${extra}</div>`;
}

export const cabecera = (titulo, lema, marca = "") => `<div class="cabecera"><span class="titulo">${escapar(titulo)}</span>`
  + `${marca}<span class="lema">${escapar(lema)}</span></div>`;

/** Hueco de una función que llega en una fase posterior. */
export function pendiente(titulo, fase, texto, puntos = []) {
  const lista = puntos.length ? `<ul class=lista>${puntos.map((p) => `<li>${escapar(p)}</li>`).join("")}</ul>` : "";
  return `<div class="tarjeta pendiente"><div class="etiqueta"><span>${escapar(titulo)}</span>`
    + `<span class="tipo">${icono("obras", 12)}&nbsp;${escapar(fase)}</span></div>`
    + `<div class="texto">${escapar(texto)}</div>${lista}</div>`;
}

// ---- Las piezas que en el PC pone Streamlit (botones, segmentos, casillas, avisos): aquí, con su mismo aspecto

/** Un icono de Material Symbols, por el mismo nombre que en el PC (:material/today:). */
export const simbolo = (nombre) => `<span class="simbolo" aria-hidden="true">${nombre}</span>`;

/** Botón sin borde, con su icono (st.button de tipo «tertiary»). */
export const boton = (accion, icono_, texto) =>
  `<button type="button" class="boton" data-accion="${accion}">${simbolo(icono_)}${escapar(texto)}</button>`;

/** st.segmented_control: opciones es [[valor, texto], …]. */
export const segmentos = (accion, nombre, opciones, elegido) =>
  `<div class="segmentos" role="group" aria-label="${escapar(nombre)}">${opciones.map(([valor, texto]) =>
    `<button type="button" data-accion="${accion}" data-valor="${escapar(valor)}" aria-pressed="${valor === elegido}">`
    + `${escapar(texto)}</button>`).join("")}</div>`;

/** st.info: un aviso con su icono. */
export const aviso = (icono_, texto) => `<div class="aviso">${simbolo(icono_)}<p>${escapar(texto)}</p></div>`;
