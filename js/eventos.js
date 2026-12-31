// Consultas sobre el calendario: core/eventos.py, con los eventos ya cargados en vez de en la base de datos.
import { iso, leer, masDias } from "./fechas.js";

export const EVALUACION = ["examen", "parcial", "entrega"];
export const segundaConvocatoria = (e) => e.titulo.includes("2ª convocatoria");
export const diaCompleto = (e) => e.inicio.length === 10; // «2026-12-31», sin hora

/** Eventos ordenados por inicio. `desde` incluido, `hasta` excluido (días completos). */
export function listar(eventos, { tipos = null, desde = null, hasta = null } = {}) {
  const [a, b] = [desde && iso(desde), hasta && iso(hasta)];
  return eventos.filter((e) => (!tipos || tipos.includes(e.tipo)) && (!a || e.inicio >= a) && (!b || e.inicio < b))
    .map((e) => ({ ...e, fecha: leer(e.inicio) }))
    .sort((x, y) => (x.inicio < y.inicio ? -1 : x.inicio > y.inicio ? 1 : 0));
}

/** El siguiente evento de esos tipos, sin contar segundas convocatorias. */
export const proximo = (eventos, tipos, desde) =>
  listar(eventos, { tipos, desde }).find((e) => !segundaConvocatoria(e)) ?? null;

/** De hoy (incluido) a dentro de `n` días (sin incluir). */
export const deAquiA = (eventos, n, hoy, tipos = null) => listar(eventos, { tipos, desde: hoy, hasta: masDias(hoy, n) });
