// De lo que cuentas (entender.js), los planes: lo de ui/encargo.py, función a función (lo comprueba pruebas/test_entender.py). Lo
// que no digas lo pone la app, y te lo dice. `con` es lo que se sabe: {hoy, temas, sin, encargos, examen(sigla)}, con los días como
// «2027-01-08».
import * as encargos from "./encargos.js";
import * as entender from "./entender.js";
import { corta, diaSemana, diasEntre, leer } from "./fechas.js";

export const MAX_MINUTOS = 14 * 60, MAX_DIAS = 60;
const SIN_DECIR = 120; // minutos al día, si no dices cuánto tiempo tienes

export const horas = (m) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${String(m % 60).padStart(2, "0")}` : ""}`);
const menor = (...dias) => dias.reduce((a, b) => (b < a ? b : a)), mayor = (...dias) => dias.reduce((a, b) => (b > a ? b : a));
const vacio = (x) => !Object.keys(x).length;

/** El que más se repite, y si empatan, el primero. */
export function loNormal(minutos) {
  const veces = new Map();
  for (const m of minutos) if (m) veces.set(m, (veces.get(m) ?? 0) + 1);
  return [...veces].reduce((a, b) => (b[1] > a[1] ? b : a), [0, 0])[0];
}

export const vivos = (con) => [...encargos.activos(con.encargos, con.hoy), ...encargos.venideros(con.encargos, con.hoy)];

/** El tiempo de casi todos los días que le quedan a un plan. */
const suTiempo = (e, hoy) => loNormal(Object.keys(e.minutos).filter((x) => x >= hoy).map((x) => e.minutos[x])) || SIN_DECIR;

/** Lo dicho, sobre el plan que ya había («mejor 3 horas», «mañana descanso»): lo que no cambia se queda como estaba. */
export function sobre(e, d, hoy) {
  const quedan = Object.entries(e.minutos).filter(([x]) => x >= hoy), normal = suTiempo(e, hoy);
  const sigue = e.tareas.find((t) => t.tema && !e.hechas[t.titulo])?.tema ?? e.de;
  const otroTiempo = d.minutos !== undefined || !vacio(d.semana);
  return { que: e.que ?? "todo", de: sigue, desde: e.desde, hasta: e.hasta, minutos: normal,
    ...(otroTiempo || d.desde || d.hasta ? {} : { a: e.a }), ...d,
    dias: { ...Object.fromEntries(quedan.filter(([, m]) => m !== normal && !(m && otroTiempo))), ...d.dias } };
}

/** Todo lo que hace falta para el plan. De lo que no has dicho, `puesto` es lo que pone la app. `dias` son todos los días, y
    `minutos` los del plan: sin descansos en las puntas, y vacío si no queda ningún rato. */
export function completar(d, con) {
  const { problemas, lista } = con.temas[d.sigla], examen = con.examen(d.sigla), tope = entender.mas(con.hoy, MAX_DIAS);
  const puesto = [], desde = menor(mayor(d.desde ?? con.hoy, con.hoy), tope);
  let hasta = entender.fin(d);
  if (!hasta && examen && desde < examen && examen <= tope) {
    hasta = entender.mas(examen, -1);
    puesto.push("hasta el examen");
  } else if (!hasta) {
    hasta = entender.mas(desde, 2);
    puesto.push("3 días");
  }
  hasta = menor(mayor(hasta, desde), tope);
  const soloEsos = !vacio(d.semana) || (!d.hasta && Object.values(d.dias).some(Boolean)); // solo los días que dice
  const normal = d.minutos ?? (soloEsos ? 0 : d.como ?? SIN_DECIR), dias = {};
  for (let x = desde; x <= hasta; x = entender.mas(x, 1)) {
    dias[x] = Math.min(MAX_MINUTOS, d.dias[x] ?? d.semana[diaSemana(leer(x))] ?? normal);
  }
  if (d.minutos === undefined && !soloEsos && Object.keys(dias).some((x) => !(x in d.dias))) puesto.push(`${horas(normal)} al día`);
  const conTiempo = Object.keys(dias).filter((x) => dias[x]);
  const minutos = Object.fromEntries(Object.entries(dias).filter(([x]) => x >= conTiempo[0] && x <= conTiempo.at(-1)));

  const que = d.que ?? "todo", temas = encargos.solo(lista, que);
  const quedan = temas.slice(Math.max(0, temas.findIndex((t) => t.codigo === d.de))), codigos = quedan.map((t) => t.codigo);
  const faltan = examen ? diasEntre(leer(hasta), leer(examen)) : -1, total = Object.values(minutos).reduce((n, m) => n + m, 0);
  const llega = faltan >= 0 && faltan <= 2 ? codigos.at(-1) : encargos.hastaDonde(quedan, total); // si viene el examen, hasta el final
  return { sigla: d.sigla, que, de: codigos[0], a: codigos.includes(d.a) ? d.a : llega, desde, hasta, normal, dias, minutos, total,
    temas, problemas, puesto };
}

export const crear = (c, creado) => encargos.crear(c.sigla, c.de, c.a, c.minutos, c.temas, c.problemas, creado, c.que);

/** «TQ · de B1 a B8 · hasta el jue 7 ene · 4 h al día» */
export function resumen(e, hoy) {
  const conTiempo = Object.values(e.minutos).filter(Boolean), total = conTiempo.reduce((n, m) => n + m, 0);
  const cuando = e.desde === e.hasta && e.desde === hoy ? "solo hoy" : encargos.titulo(e, hoy).split(" · ")[1];
  const tiempo = new Set(conTiempo).size === 1 && Object.keys(e.minutos).length > 1 ? `${horas(conTiempo[0])} al día`
    : horas(total) + (conTiempo.length > 1 ? " en total" : "");
  const descansos = Object.keys(e.minutos).filter((x) => !e.minutos[x]).map((x) => corta(leer(x)));
  return [e.sigla, { teoria: "solo preguntas", problemas: "solo problemas" }[e.que], e.de === e.a ? e.de : `de ${e.de} a ${e.a}`, cuando,
    tiempo, descansos.length && descansos.length <= 3 ? `descansas el ${descansos.join(" y el ")}` : null].filter(Boolean).join(" · ");
}

/** Las que se ofrecen: con sus temas analizados y que prepares este curso (o la que tienes elegida). */
export const siglas = (con, sigla) => Object.keys(con.temas).filter((s) => con.temas[s].lista.length && (!con.sin.includes(s) || s === sigla));

/** El primer día libre después de ese plan y, si no dices cuánto, su mismo tiempo. */
const detrasDe = (e, con) => ({ desde: entender.detras(e.hasta, con.examen(e.sigla)), como: suTiempo(e, con.hoy) });

/** De qué asignaturas hablas y qué dices de cada una ({dichos, nombra: si las nombras}), o lo que le falta para saberlo ({falta,
    opciones}). Sin nombrar la asignatura, habla de `sigla` o del plan que tengas. */
export function deQueHablas(texto, con, sigla = "") {
  const temas = Object.fromEntries(Object.entries(con.temas).filter(([, t]) => t.lista.length)), mios = vivos(con);
  const leido = (s) => entender.todo(texto, con.hoy, temas, con.examen, s), { diceAlgo } = entender;
  let dichos = leido();
  const nombra = Boolean(dichos[0].sigla);
  if (!nombra && dichos[0].tras) { // «después de química», y nada más: lo último que has organizado
    const otro = con.encargos.filter((e) => mios.includes(e) && e.sigla !== dichos[0].tras).at(-1);
    if (otro) dichos[0].sigla = otro.sigla;
  }
  const suyas = sigla in temas ? [sigla] : [...new Set(mios.map((e) => e.sigla))];
  if (dichos[0].luego && suyas.length === 1) dichos = leido(suyas[0]); // «mejor 3 horas, y luego automática…»: lo primero es de la que ya hay
  if (!dichos[0].sigla) {
    const posibles = suyas.map((s) => leido(s)[0]).filter((d) => d.sigla && diceAlgo(d));
    if (posibles.length !== 1) {
      const falta = posibles.length ? "cual" : (mios.length && !diceAlgo(dichos[0])) || sigla in temas ? "nada" : "asignatura";
      return { falta, opciones: posibles.length ? posibles.map((d) => d.sigla) : siglas(con, sigla) };
    }
    dichos = posibles;
  }
  const otros = mios.filter((e) => !dichos.some((d) => d.sigla === e.sigla));
  if (dichos[0].luego && otros.length) { // «y luego automática hasta el 12»: detrás de lo que ya había
    Object.assign(dichos[0], detrasDe(otros.reduce((a, b) => (b.hasta > a.hasta ? b : a)), con));
  }
  for (const d of dichos) {
    const otro = mios.find((e) => e.sigla === d.tras);
    if (otro) Object.assign(d, detrasDe(otro, con));
  }
  return { dichos, nombra };
}

/** Los que sobran al guardar esos: el que tuvieras de esa asignatura o, si son varios de una vez, solo los que chocan con ellos. */
export const sobran = (planes, con) => vivos(con).filter((e) => planes.some((p) => p.sigla === e.sigla
  && (planes.length === 1 || encargos.sustituidos([e], p).length)));

/** Con cuáles de tus otros planes coincide algún día lo nuevo. */
export function aLaVez(planes, con) {
  const mios = vivos(con), nuevos = planes.filter((p) => !mios.some((e) => e.sigla === p.sigla));
  return mios.filter((e) => !planes.some((p) => p.sigla === e.sigla)
    && nuevos.some((p) => Object.entries(p.minutos).some(([x, m]) => m && e.minutos[x]))).map((e) => e.sigla);
}

/** Los planes de lo que has escrito ({planes, puesto, aLaVez}), o lo que le falta ({falta, opciones}). No guarda nada. */
export function organizar(texto, con, creado, sigla = "") {
  const { falta, opciones, dichos } = deQueHablas(texto, con, sigla), planes = [], puesto = new Set();
  if (falta) return { falta, opciones };
  for (const d of dichos) {
    const tras = planes.find((e) => e.sigla === d.tras), suyo = vivos(con).find((e) => e.sigla === d.sigla && (dichos.length === 1 || d.ya));
    if (tras) Object.assign(d, detrasDe(tras, con));
    const c = completar(suyo ? sobre(suyo, d, con.hoy) : d, con);
    if (vacio(c.minutos)) return { falta: "tiempo", opciones: [] };
    planes.push(crear(c, creado));
    for (const x of c.puesto) puesto.add(x);
  }
  return { planes, puesto: [...puesto], aLaVez: aLaVez(planes, con) };
}
