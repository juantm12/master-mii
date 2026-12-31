// Los planes a tu medida: «quiero hacer Automática hasta el 2 de enero, voy por el tema 2 y tengo 3 horas al día».
// Las cuentas son las de plan/encargos.py, función a función (lo comprueba pruebas/test_encargos.py).
import { corta, diasEntre, leer } from "./fechas.js";

const MIN_TEMA = 20, MAX_TAREA = 60, JUSTO = 1.4, APURAR = 1.15, OTRA_VUELTA = 0.7;
const DESCANSO = 10, SEGUIDO = 70; // minutos: lo que dura un descanso, y lo más que se estudia seguido

export const a5 = (minutos) => Math.floor((minutos + 2.5) / 5) * 5;
const sumar = (lista) => lista.reduce((n, x) => n + x, 0);
const menorDe = (lista) => lista.reduce((m, x) => (x[1] < m[1] ? x : m));

const dos = (n) => String(n).padStart(2, "0");
/** 990 → «16:30»; pasada la medianoche, 1500 → «01:00» */
export const aHora = (minutos) => `${dos(Math.floor(minutos / 60) % 24)}:${dos(minutos % 60)}`;

/** Los descansos que lleva dentro un rato con hora: de 16:00 a 20:00 es [960, 1200], los minutos desde las 00:00. */
const descansosDe = (de, a) => Math.max(0, Math.floor((a - de - DESCANSO) / SEGUIDO));
/** Los minutos de estudio de los ratos de un día, sin contar los descansos. */
export const deEstudio = (franjas) => sumar(franjas.map(([de, a]) => a - de - DESCANSO * descansosDe(de, a)));

/** Las que ha pedido para ese día a una hora («el lunes simulacro de 4 a 6»), por orden. */
export const aSuHora = (tareas, dia) => tareas.filter((t) => t.dia === dia && (t.hora ?? null) !== null).sort((x, y) => x.hora - y.hora);

/** Lo que queda de esos ratos alrededor de las tareas que ya tienen su hora. */
export const libres = (franjas, fijas) => fijas.reduce((quedan, t) => quedan.flatMap(([x, y]) =>
  [[x, Math.min(y, t.hora)], [Math.max(x, t.hora + t.minutos), y]].filter(([de, a]) => a - de >= 10)), franjas);

/** Una tarea o, si es larga, varias iguales: «… (1 de 2)». El título la identifica dentro del plan. */
function enTareas(tema, tipo, titulo, minutos) {
  const n = tipo === "simulacro" ? 1 : Math.ceil(minutos / MAX_TAREA);
  return Array.from({ length: n }, (_, i) => ({ tema: tema?.codigo ?? null, tipo,
    titulo: titulo + (n > 1 ? ` (${i + 1} de ${n})` : ""), minutos: a5(minutos / n), peso: tema?.peso ?? null }));
}

/** Los minutos del repaso y del simulacro del final, si hay tiempo para ellos. */
const cierre = (total, final) => [total >= 90 ? Math.max(15, Math.min(60, a5(total * 0.1))) : 0,
  final && total >= 240 ? Math.max(30, Math.min(90, a5(total * 0.12))) : 0];

/** Los temas que hay que estudiar, con lo que cuentan: su peso y lo que te falta por dominar. */
const conCarga = (temas) => temas.filter((t) => t.peso > 0 && t.dominio < 3).map((t) => [t, t.peso * (3 - t.dominio)]);

/** De los temas con lista propia, [nº de tema, ejercicio] de lo que falta por hacer. Si ya está todo, otra vuelta entera. */
function porHacer(temas) {
  const todos = temas.flatMap((t, n) => t.ejercicios.map((x) => [n, x])), faltan = todos.filter(([, x]) => !x.hecho);
  return faltan.length ? faltan : todos;
}

/** El último de esos temas al que da tiempo a llegar bien: con teoría y ejercicios de todos los de antes o, si tienen su
    lista, con lo imprescindible y lo que conviene. */
export function hastaDonde(temas, total) {
  if (temas[0].ejercicios) {
    for (let n = temas.length; n > 1; n--) {
      const hace_falta = sumar(porHacer(temas.slice(0, n)).filter(([, x]) => x.prioridad <= 2).map(([, x]) => x.minutos));
      if (hace_falta <= (total - sumar(cierre(total, n === temas.length))) * APURAR) return temas[n - 1].codigo;
    }
    return temas[0].codigo;
  }
  for (let n = temas.length; n > 1; n--) {
    const cargas = conCarga(temas.slice(0, n)).map((x) => x[1]), estudio = total - sumar(cierre(total, n === temas.length));
    if (!cargas.length || estudio * Math.min(...cargas) / sumar(cargas) >= 2 * MIN_TEMA) return temas[n - 1].codigo;
  }
  return temas[0].codigo;
}

/** Los ejercicios de la lista que caben en ese tiempo y cuántos se quedan fuera. Primero entra lo imprescindible de todos
    los temas (uno de cada, y vuelta a empezar), luego lo que conviene y luego el resto. Salen tema a tema, y al final lo
    que solo es por si sobra tiempo: si te retrasas, es lo que se queda sin hacer. Si cabe todo y aún queda hueco, otra
    vuelta a lo imprescindible. */
function deSuLista(temas, estudio) {
  const posibles = porHacer(temas), vueltas = {}, dentro = new Set();
  const turnos = posibles.map(([n, x], i) => [x.prioridad, vueltas[`${n} ${x.prioridad}`] = (vueltas[`${n} ${x.prioridad}`] ?? 0) + 1, i]);
  let usado = 0;
  for (const [, , i] of turnos.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2])) {
    const { minutos } = posibles[i][1];
    if (dentro.size && usado + minutos > estudio * APURAR) continue;
    dentro.add(i);
    usado += minutos;
  }
  const elegidos = posibles.filter((_, i) => dentro.has(i)).sort((a, b) => (a[1].prioridad === 3) - (b[1].prioridad === 3));
  const lista = elegidos.map(([n, x]) => ({ tema: temas[n].codigo, tipo: x.tipo, titulo: x.titulo, minutos: x.minutos,
    peso: temas[n].peso, motivo: x.motivo }));
  if (dentro.size === posibles.length) {
    for (const [t, x] of temas.flatMap((t) => t.ejercicios.map((x) => [t, x]))) {
      const minutos = Math.max(10, a5(x.minutos * OTRA_VUELTA));
      if (x.prioridad !== 1 || usado + minutos > estudio) continue;
      usado += minutos;
      lista.push({ tema: t.codigo, tipo: x.tipo, titulo: `Otra vuelta: ${x.titulo}`, minutos, peso: t.peso,
        motivo: "Te sobra tiempo: lo imprescindible, dos veces" });
    }
  }
  return [lista, posibles.length - dentro.size];
}

/** Las tareas para esos temas en `total` minutos, en orden, los códigos de los temas que no caben y, si salen de su lista,
    cuántos ejercicios no caben. Delante van las que ha pedido él (`suyas`); el resto del tiempo, si queda y no son `soloEsas`, con
    lo de siempre. */
function tareas(sigla, temas, total, problemas, final, suyas, soloEsas) {
  if (soloEsas) return [suyas, [], 0];
  const [repaso, simulacro] = cierre(total, final), estudio = total - repaso - simulacro - sumar(suyas.map((t) => t.minutos));
  const cabe = estudio >= 10 || !suyas.length;
  let lista = [], fuera = [], sobran = 0;
  if (temas[0]?.ejercicios) [lista, sobran] = cabe ? deSuLista(temas, estudio) : [[], porHacer(temas).length];
  else if (temas.length && cabe) [lista, fuera] = porPeso(temas, estudio, problemas);
  lista = [...suyas, ...lista];
  if (repaso && lista.length) lista.push(...enTareas(null, "repaso", `Repasa lo que peor llevas de ${sigla}`, repaso));
  if (simulacro && lista.length) {
    lista.push(...enTareas(null, "simulacro", `Simulacro de examen de ${sigla}, con reloj`, simulacro));
  }
  return [lista, fuera, sobran];
}

/** Teoría y ejercicios de cada tema, con más tiempo para los que más cuentan, y los códigos de los que no caben. */
function porPeso(temas, estudio, problemas) {
  const fuera = [];
  let carga = conCarga(temas);
  while (carga.length > 1) {
    const menor = menorDe(carga.slice(1)); // el primero no se quita: es por el que vas
    if (estudio * menor[1] / sumar(carga.map((x) => x[1])) >= MIN_TEMA) break;
    carga = carga.filter((x) => x !== menor);
    fuera.push(menor[0].codigo);
  }
  const suma = sumar(carga.map((x) => x[1])), lista = [];
  for (const [t, c] of carga) {
    const minutos = Math.max(10, a5(estudio * c / suma)), nombre = `${t.codigo} · ${t.nombre}`;
    if (t.dominio === 2) lista.push(...enTareas(t, "repaso", `Repaso rápido de ${nombre}`, minutos));
    else if (t.dominio === 1) lista.push(...enTareas(t, "problemas", `Ejercicios tipo examen de ${nombre}`, minutos));
    else if (minutos < 2 * MIN_TEMA) {
      lista.push(...enTareas(t, "teoria", `Lo esencial de ${nombre}: resumen y un ejercicio`, minutos));
    } else {
      const teoria = a5(minutos * (problemas ? 0.35 : 0.5));
      lista.push(...enTareas(t, "teoria", `Lee y resume ${nombre}`, teoria),
        ...enTareas(t, "problemas", `Ejercicios tipo examen de ${nombre}`, minutos - teoria));
    }
  }
  const codigos = temas.map((t) => t.codigo);
  return [lista, fuera.sort((x, y) => codigos.indexOf(x) - codigos.indexOf(y))];
}

/** Lo que se quiere hacer en un plan, si en la lista hay de las dos cosas. */
export const QUE = [["todo", "Todo"], ["teoria", "Preguntas"], ["problemas", "Problemas"]];
export const mezcla = (temas) => new Set(temas.flatMap((t) => (t.ejercicios ?? []).map((x) => x.tipo === "preguntas"))).size === 2;

/** Los temas con solo sus preguntas de teoría o solo sus problemas («todo», como están). */
export const solo = (temas, que) => (que === "todo" || !mezcla(temas) ? temas : temas.map((t) => ({ ...t,
  ejercicios: t.ejercicios.filter((x) => (x.tipo === "preguntas") === (que === "teoria")) })).filter((t) => t.ejercicios.length));

/** Un plan nuevo, del tema `de` al tema `a`. `minutos`: {día: minutos}, de hoy al último (0, descanso); `temas`, ya con solo
    lo que se quiera hacer (`que`). `franjas`: {día: [[de, a]]}, los días que tengan hora. `pedido`: {temas: [códigos, en su orden],
    fuera: [títulos], solo: si solo quiere las `suyas`}, y `suyas`, las tareas que ha pedido él, cada una con su `dia` y su `hora`
    (null, cuando toque). */
export function crear(sigla, de, a, minutos, temas, problemas, creado, que = "todo", franjas = {}, pedido = null, suyas = []) {
  const codigos = temas.map((t) => t.codigo), dias = Object.keys(minutos).sort(), p = pedido ?? { temas: [], fuera: [], solo: false };
  let mios = p.temas.length ? p.temas.map((c) => temas[codigos.indexOf(c)]) : temas.slice(codigos.indexOf(de), codigos.indexOf(a) + 1);
  const aparte = new Set([...suyas.map((t) => t.titulo), ...p.fuera]);
  if (aparte.size) {
    mios = mios.map((t) => (t.ejercicios ? { ...t, ejercicios: t.ejercicios.filter((x) => !aparte.has(x.titulo)) } : t))
      .filter((t) => !t.ejercicios || t.ejercicios.length);
  }
  const [lista, fuera, sobran] = tareas(sigla, mios, sumar(Object.values(minutos)), problemas, a === codigos.at(-1) && !p.temas.length,
    suyas, p.solo);
  return { id: `${creado} ${sigla}`, sigla, de, a, desde: dias[0], hasta: dias.at(-1),
    minutos: Object.fromEntries(dias.map((d) => [d, minutos[d]])), tareas: lista, fuera, sobran, que, hechas: {},
    ...(Object.keys(franjas).length ? { franjas } : {}), ...(pedido ? { pedido } : {}) };
}

const pendientes = (encargo, dia) => encargo.tareas.filter((t) => (encargo.hechas[t.titulo] ?? dia) >= dia);

/** Las tareas de un día, más cortas (o hasta un 25 % más largas) para llenar su tiempo sin pasarse. Las que ha pedido él (con `dia`,
    aunque sea null) no se alargan. */
function ajustar(lista, minutos, estirar) {
  const escala = Math.min(minutos / sumar(lista.map((t) => t.minutos)), estirar ? 1.25 : 1);
  const salida = lista.map((t) => ({ ...t, minutos: Math.max(10, a5(t.minutos * ("dia" in t ? Math.min(escala, 1) : escala))) }));
  let sobra = sumar(salida.map((t) => t.minutos)) - minutos; // lo que se ha ido al redondear, de las más largas
  for (const t of [...salida].sort((x, y) => y.minutos - x.minutos)) {
    if (sobra > 0 && t.minutos > 10) { t.minutos -= 5; sobra -= 5; }
  }
  return salida;
}

/** Las tareas de un rato con hora, seguidas desde que empieza, con sus descansos entre una y otra. */
function conHora(lista, empieza, descansos) {
  if (empieza === null) return lista;
  let seguido = 0;
  return lista.map((t) => {
    if (descansos && seguido && seguido + t.minutos > SEGUIDO) {
      empieza += DESCANSO;
      descansos -= 1;
      seguido = 0;
    }
    const suya = { ...t, empieza };
    empieza += t.minutos;
    seguido += t.minutos;
    return suya;
  });
}

/** Lo que toca cada día, de `dia` al último: lo que no estaba hecho antes, en orden y según el tiempo de cada uno, y los días con
    hora, cada tarea con la suya (`empieza`). Lo que ha pedido para un día y una hora va justo ahí; lo que solo tiene día, ese día o, si
    se le pasó o descansa, el siguiente que pueda. */
export function reparto(encargo, dia) {
  const porHacer = pendientes(encargo, dia), salida = {}, ratos = [], puestas = new Set(); // ratos: [día, cuándo empieza, minutos, descansos]
  for (const d of Object.keys(encargo.minutos).filter((x) => x >= dia && encargo.minutos[x] > 0).sort()) {
    const fijas = aSuHora(porHacer, d), franjas = encargo.franjas?.[d], resto = encargo.minutos[d] - sumar(fijas.map((t) => t.minutos));
    salida[d] = fijas.map((t) => ({ ...t, empieza: t.hora }));
    for (const t of fijas) puestas.add(t.titulo);
    if (franjas) ratos.push(...libres(franjas, fijas).map(([de, a]) => [d, de, deEstudio([[de, a]]), descansosDe(de, a)]));
    else if (resto >= 10) ratos.push([d, null, resto, 0]);
  }
  const quedan = porHacer.filter((t) => !puestas.has(t.titulo)), toca = ratos.map(() => []);
  if (!ratos.length || !quedan.length) return salida;
  const hueco = (i) => Math.max(0, ratos[i][2] - sumar(toca[i].map((t) => t.minutos)));
  const sueltas = quedan.filter((t) => !t.dia);
  for (const t of quedan.filter((x) => x.dia)) { // de ese día, el primer rato en el que cabe o, si no cabe en ninguno, el más vacío
    const cual = (ratos.find((r) => r[0] >= t.dia) ?? ratos.at(-1))[0], suyos = ratos.flatMap((r, i) => (r[0] === cual ? [i] : []));
    toca[suyos.find((i) => hueco(i) >= t.minutos) ?? suyos.reduce((x, i) => (hueco(i) > hueco(x) ? i : x))].push(t);
  }
  let libre = ratos.map((_, i) => hueco(i));
  if (!libre.some(Boolean)) libre = ratos.map((r) => r[2]);
  const tiempo = sumar(libre), trabajo = sumar(sueltas.map((t) => t.minutos));
  let hecho = 0;
  for (const t of sueltas) { // a cada una, el rato en el que cae su mitad
    const centro = (hecho + t.minutos / 2) * tiempo / trabajo;
    hecho += t.minutos;
    let acumulado = 0;
    toca[libre.findIndex((m) => centro < (acumulado += m))].push(t);
  }
  if (sueltas.length && !salida[ratos[0][0]].length && !toca.some((suyo, i) => ratos[i][0] === ratos[0][0] && suyo.length)) {
    const otro = toca.find((suyo) => suyo.includes(sueltas[0])); // el primer día hay tiempo: que no se quede sin nada por ser larga
    otro.splice(otro.indexOf(sueltas[0]), 1); // la primera
    toca[0].push(sueltas[0]);
  }
  const estirar = sumar(quedan.map((t) => t.minutos)) >= sumar(ratos.map((r) => r[2])) * 0.9; // si vas por delante, no: mejor acabar antes
  ratos.forEach(([d, empieza, m, descansos], i) => {
    if (toca[i].length) salida[d].push(...conHora(ajustar(toca[i], m, estirar), empieza, descansos));
  });
  for (const tareas of Object.values(salida)) tareas.sort((x, y) => (x.empieza ?? -1) - (y.empieza ?? -1));
  return salida;
}

/** «16:00–17:00» o, si ese día no tiene hora, «60 min» */
export const cuando = (t) => (t.empieza === undefined ? `${t.minutos} min` : `${aHora(t.empieza)}–${aHora(t.empieza + t.minutos)}`);

/** Lo que conviene saber de un plan: los temas que no caben, o que ya no da tiempo. */
export function aviso(encargo, dia) {
  const tiempo = sumar(Object.entries(encargo.minutos).filter(([d]) => d >= dia).map((x) => x[1]));
  if (tiempo && sumar(pendientes(encargo, dia).map((t) => t.minutos)) > tiempo * JUSTO) {
    return "Vas justo: lo que queda no cabe en el tiempo que tienes. Añade horas o alarga la fecha.";
  }
  if (encargo.fuera.length) return `Con este tiempo no cabe todo: fuera ${encargo.fuera.join(", ")}, lo que menos pesa.`;
  const n = encargo.sobran;
  return n ? `Con este tiempo no cabe todo: ${n > 1 ? `quedan ${n} ejercicios` : "queda 1 ejercicio"} para otro plan.` : "";
}

/** Dónde está la solución de un ejercicio, si su motivo lo dice: «Cayó en un examen. Solución: tu PDF de destilación, 7.8». */
export const solucion = (motivo) => motivo.split("Solución: ").slice(1).join("Solución: ");

export const motivo = (encargo, tarea) => tarea.motivo
  || (tarea.peso ? `Peso ${Math.round(tarea.peso)} % en el examen` : `Para cerrar tu plan de ${encargo.sigla}`);

/** «AyC · hasta el sáb 2 ene · día 1 de 3» */
export function titulo(encargo, dia) {
  const [desde, hasta, hoy] = [encargo.desde, encargo.hasta, dia].map(leer), total = diasEntre(desde, hasta) + 1;
  if (desde > hoy) return `${encargo.sigla} · ${total === 1 ? `el ${corta(desde)}` : `del ${corta(desde)} al ${corta(hasta)}`}`;
  return `${encargo.sigla} · ${total === 1 ? "solo hoy" : `hasta el ${corta(hasta)} · día ${diasEntre(desde, hoy) + 1} de ${total}`}`;
}

export const activos = (encargos, dia) => encargos.filter((e) => e.desde <= dia && dia <= e.hasta);
/** Los que empiezan después de ese día, por orden. */
export const venideros = (encargos, dia) => encargos.filter((e) => e.desde > dia).sort((a, b) => (a.desde < b.desde ? -1 : a.desde > b.desde ? 1 : 0));
/** Los que chocan con uno nuevo: de la misma asignatura y con algún día en común. Al guardarlo, lo sustituyen. */
export const sustituidos = (encargos, nuevo) => encargos.filter((e) => e.sigla === nuevo.sigla
  && e.desde <= nuevo.hasta && nuevo.desde <= e.hasta);
