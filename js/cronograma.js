// «El cuatrimestre de un vistazo»: el mismo gráfico que ui/graficos.cronograma, dibujado a mano para no cargar una
// librería de medio mega. Una fila por asignatura; rayitas grises, las clases; formas de color, lo que se evalúa.
import { ASIGNATURAS, COLORES } from "../generado/escritorio.js";
import { escapar, POR_SIGLA, punto } from "./componentes.js";
import { diaCompleto, EVALUACION, listar, segundaConvocatoria } from "./eventos.js";
import { corta, cuando, diasEntre, hora, masDias, MESES } from "./fechas.js";

const FILA = 34, ARRIBA = 18, ABAJO = 26, IZQUIERDA = 38, DERECHA = 8;
const LEYENDA = ["Examen", "Parcial", "Entrega", "2ª convocatoria"];

/** Lo que distingue a cada marca del gráfico: dos exámenes pueden caer a la misma hora en asignaturas distintas. */
export const marcaDe = (e) => (e ? `${e.inicio} ${e.sigla} ${e.tipo}` : null);
const nombre = (e) => (segundaConvocatoria(e) ? "2ª convocatoria" : e.tipo.charAt(0).toUpperCase() + e.tipo.slice(1));

/** La forma de cada tipo, centrada en (x, y): círculo el examen, rombo el parcial, cuadrado la entrega. */
function forma(tipo, x, y, r, atributos) {
  if (tipo === "Parcial") return `<path d="M${x - r} ${y}L${x} ${y - r}L${x + r} ${y}L${x} ${y + r}Z" ${atributos}/>`;
  if (tipo === "Entrega") return `<rect x="${x - r * 0.88}" y="${y - r * 0.88}" width="${r * 1.76}" height="${r * 1.76}" ${atributos}/>`;
  return `<circle cx="${x}" cy="${y}" r="${r}" ${atributos}/>`;
}

export function cronograma(eventos, hoy, ancho, elegido) {
  const todos = listar(eventos, { tipos: ["clase", ...EVALUACION] }).filter((e) => POR_SIGLA[e.sigla]);
  if (!todos.length) return { html: '<div class="vacio">Todavía no hay clases ni exámenes en el calendario.</div>', marcas: [] };
  const inicio = masDias(todos[0].fecha < hoy ? todos[0].fecha : hoy, -4);
  const fin = masDias(todos.at(-1).fecha, 4);
  const x = (d) => Math.round((IZQUIERDA + (d - inicio) / (fin - inicio) * (ancho - IZQUIERDA - DERECHA)) * 10) / 10;
  const y = (sigla) => ARRIBA + FILA * (ASIGNATURAS.findIndex((a) => a.sigla === sigla) + 0.5);
  const [suelo, alto] = [ARRIBA + FILA * ASIGNATURAS.length, ARRIBA + FILA * ASIGNATURAS.length + ABAJO];

  let meses = "";
  for (let m = new Date(inicio.getFullYear(), inicio.getMonth() + 1, 1); m < fin; m = new Date(m.getFullYear(), m.getMonth() + 1, 1)) {
    meses += `<line x1="${x(m)}" x2="${x(m)}" y1="${ARRIBA}" y2="${suelo + 4}" stroke="${COLORES.rejilla}"/>`
      + `<text x="${x(m)}" y="${suelo + 19}" text-anchor="middle" class="mes">${MESES[m.getMonth()]}</text>`;
  }
  const rayitas = todos.filter((e) => e.tipo === "clase").map((e) =>
    `<rect x="${x(e.fecha) - 0.75}" y="${y(e.sigla) - 7}" width="1.5" height="14"/>`).join("");
  const marcas = todos.filter((e) => e.tipo !== "clase").map((e) => ({ evento: e, id: marcaDe(e), x: x(e.fecha), y: y(e.sigla) }));
  const actual = marcas.find((m) => m.id === elegido);
  if (actual) actual.elegida = true;
  const dibujo = marcas.map((m) => forma(nombre(m.evento), m.x, m.y, 6.2, `fill="${POR_SIGLA[m.evento.sigla].color}" `
    + `stroke="${COLORES.superficie}" stroke-width="2" paint-order="stroke"${segundaConvocatoria(m.evento) ? ' opacity=".4"' : ""}`)).join("");
  const aro = actual ? `<circle cx="${actual.x}" cy="${actual.y}" r="11" fill="none" stroke="#fff" stroke-width="1.5"/>` : "";

  const leyenda = LEYENDA.map((t, i) => `<span><svg width="12" height="12" aria-hidden="true">`
    + `${forma(t, 6, 6, 5, `fill="${COLORES.tinta2}"${i === 3 ? ' opacity=".4"' : ""}`)}</svg>${t}</span>`).join("");
  return { marcas, html: `<div class="leyenda">${leyenda}</div>`
    + `<svg class="dibujo" viewBox="0 0 ${ancho} ${alto}" width="${ancho}" height="${alto}" role="img" `
    + `aria-label="Clases, entregas y exámenes de cada asignatura entre ${corta(inicio)} y ${corta(fin)}">`
    + `${meses}<line x1="${IZQUIERDA}" x2="${ancho - DERECHA}" y1="${suelo}" y2="${suelo}" stroke="${COLORES.eje}"/>`
    + ASIGNATURAS.map((a) => `<text x="${IZQUIERDA - 9}" y="${y(a.sigla) + 4.5}" text-anchor="end" class="sigla">${a.sigla}</text>`).join("")
    + `<g fill="${COLORES.apagado}" opacity=".5">${rayitas}</g>`
    + `<line x1="${x(hoy)}" x2="${x(hoy)}" y1="${ARRIBA}" y2="${suelo}" stroke="${COLORES.tinta2}"/>`
    + `<text x="${x(hoy)}" y="${ARRIBA - 5}" text-anchor="middle" class="hoy">hoy</text>${dibujo}${aro}</svg>` };
}

/** Lo que en el PC sale al pasar el ratón: asignatura, qué es y cuándo. */
export function detalle(e, hoy) {
  if (!e) return "";
  const a = POR_SIGLA[e.sigla];
  return `<div class="elegido">${punto(a.color)}<b>${a.sigla}</b> · ${escapar(e.titulo)}<small>${escapar(a.nombre)} · `
    + `${corta(e.fecha)}${diaCompleto(e) ? "" : `, ${hora(e.fecha)}`} · ${cuando(diasEntre(hoy, e.fecha))}</small></div>`;
}
