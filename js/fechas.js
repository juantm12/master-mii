// Fechas en español. Es core/fechas.py, función a función (lo comprueba pruebas/test_igual_que_el_escritorio.py).
// Las horas llegan en hora de Madrid y sin zona («2026-11-16T16:30»): se leen tal cual, como en el PC.
const DIAS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
const DIAS_LARGOS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
export const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const MESES_LARGOS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre",
  "noviembre", "diciembre"];
const dos = (n) => String(n).padStart(2, "0");

/** «2026-11-16T16:30» o «2026-11-16» (00:00) → Date */
export function leer(iso) {
  const [, a, m, d, h = 0, min = 0] = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(iso);
  return new Date(+a, m - 1, +d, +h, +min);
}

/** Date → «2026-11-16» */
export const iso = (d) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
/** El principio del día que cae `n` días después */
export const masDias = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
/** 0 = lunes … 6 = domingo, como en Python */
export const diaSemana = (d) => (d.getDay() + 6) % 7;
export const corta = (d) => `${DIAS[d.getDay()]} ${d.getDate()} ${MESES[d.getMonth()]}`;
export const larga = (d) => `${DIAS_LARGOS[d.getDay()]} ${d.getDate()} de ${MESES_LARGOS[d.getMonth()]}`;
export const hora = (d) => `${dos(d.getHours())}:${dos(d.getMinutes())}`;
/** Días de calendario entre dos fechas (los días de 23 y 25 horas no lo descuadran) */
export const diasEntre = (desde, hasta) => Math.round(
  (Date.UTC(hasta.getFullYear(), hasta.getMonth(), hasta.getDate())
    - Date.UTC(desde.getFullYear(), desde.getMonth(), desde.getDate())) / 864e5);

export function cuando(dias) {
  if (dias === 0) return "hoy";
  if (dias === 1) return "mañana";
  if (dias === -1) return "ayer";
  return dias > 0 ? `en ${dias} días` : `hace ${-dias} días`;
}

/** Como str.capitalize() de Python: la primera en mayúscula y el resto en minúscula */
export const mayuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1).toLowerCase();
