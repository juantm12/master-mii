// Los datos de la versión de prueba (ejemplo.json), con sus días contados desde hoy convertidos en fechas. Devuelve lo
// mismo que devolverán los datos de verdad en la fase siguiente: las pantallas no saben de dónde vienen.
import { corta, diaSemana, iso, masDias } from "./fechas.js";

export function resolver(ejemplo, ahora) {
  // «dia» cuenta desde hoy; «proximo» es el siguiente día de la semana que se diga (0 = lunes)
  const dia = (e) => masDias(ahora, e.dia ?? ((e.proximo - diaSemana(ahora) + 6) % 7) + 1);
  const fecha = (e) => iso(dia(e)) + (e.hora ? `T${e.hora}` : "");
  const eventos = ejemplo.eventos.map((e) => ({ ...e, inicio: fecha(e) }));
  for (let n = ejemplo.clases.desde; n <= ejemplo.clases.hasta; n++) {
    const de_ese_dia = ejemplo.clases.semana.filter((c) => c.dia === diaSemana(masDias(ahora, n)));
    eventos.push(...de_ese_dia.map((c) => ({ ...c, tipo: "clase", inicio: fecha({ ...c, dia: n }) })));
  }
  eventos.sort((a, b) => (a.inicio < b.inicio ? -1 : a.inicio > b.inicio ? 1 : 0));
  // los avisos del Campus traen la fecha ya escrita («9 oct 2026»), como en el PC
  const escrita = (d) => `${corta(d).split(" ").slice(1).join(" ")} ${d.getFullYear()}`;
  return {
    diario: { ...ejemplo.diario, fecha: `${iso(ahora)}T${ejemplo.diario.hora}` },
    eventos: eventos.map((e) => ({ sigla: e.sigla ?? null, tipo: e.tipo, titulo: e.titulo, inicio: e.inicio,
      choque: e.choque ?? false, asiste: e.asiste ?? true })),
    plan: ejemplo.plan.map((t, i) => ({ hecha: false, ...t, id: i + 1 })),
    novedades: ejemplo.novedades.map((n, i) => ({ id: `ejemplo-${i + 1}`, fuente: n.fuente, tipo: n.tipo,
      sigla: n.sigla, titulo: n.titulo, seccion: n.seccion, url: null,
      fecha: n.tipo === "aviso" ? escrita(dia(n)) : fecha(n) })),
    cambios: { fecha: iso(ahora), lista: ejemplo.cambios.map((c) => ({ sigla: c.sigla, inicio: fecha(c), texto: c.texto })) },
  };
}
