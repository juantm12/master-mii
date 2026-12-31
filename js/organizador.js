// El plan lo organiza una IA: plan/organizador.py, función a función y con sus mismas instrucciones (lo comprueba
// pruebas/test_organizador.py). Ella entiende lo que escribes y decide; las cuentas las hace encargos.js, y lo que devuelve se comprueba.
// En el iPhone la IA es Gemini (gemini.js). `sabe` es lo que se sabe: {ahora: «2026-12-31T19:25:41», temas, sin, encargos, examenes:
// {sigla: «2027-01-08T16:00»}}, con los días como «2027-01-08».
import { POR_SIGLA } from "./componentes.js";
import { MAX_DIAS, MAX_MINUTOS, vivos as queViven } from "./contar.js";
import * as encargos from "./encargos.js";
import { mas } from "./entender.js";
import { corta, cuando, diasEntre, hora, iso, larga, leer } from "./fechas.js";

const PRIORIDAD = { 1: "imprescindible", 2: "conviene", 3: "si sobra tiempo" };
const DIAS_VISTA = 14, SIN_MINUTOS = 30, MAX_FALLOS = 6;
const DE_NOCHE = 5 * 60; // lo que empieza antes de las 5 es la noche de ese día, no su madrugada: «hoy de 12 a 2»

// ---- Lo que se le pregunta

/** Los ejercicios de todas las listas, cada uno con su código: «TQ4» → [sigla, tema, ejercicio]. */
const codigosDe = (sabe) => new Map(Object.entries(sabe.temas).flatMap(([s, suyo]) =>
  suyo.lista.flatMap((t) => (t.ejercicios ?? []).map((x) => [t, x])).map(([t, x], n) => [`${s}${n + 1}`, [s, t, x]])));
/** Al revés: «TQ|título» → código. */
const nombresDe = (sabe) => new Map([...codigosDe(sabe)].map(([c, [s, , x]]) => [`${s}|${x.titulo}`, c]));

const vivos = (sabe) => queViven({ encargos: sabe.encargos, hoy: sabe.ahora.slice(0, 10) });

/** Un plan de los que ya tiene, como los devuelve la IA: así, para cambiarlo, solo tiene que copiarlo. */
function enSuFormato(e, sabe) {
  const hoy = sabe.ahora.slice(0, 10), nombres = nombresDe(sabe), tiempo = [], p = e.pedido ?? { temas: [], fuera: [], solo: false };
  const codigos = encargos.solo(sabe.temas[e.sigla].lista, e.que ?? "todo").map((t) => t.codigo), va = codigos.indexOf(e.de);
  for (const [d, m] of Object.entries(e.minutos)) {
    if (d < hoy) continue;
    const franjas = (e.franjas?.[d] ?? []).map(([de, a]) => ({ de: encargos.aHora(de), a: encargos.aHora(a) }));
    const minutos = franjas.length ? 0 : m, antes = tiempo.at(-1);
    if (antes?.minutos === minutos && JSON.stringify(antes.franjas) === JSON.stringify(franjas)) antes.hasta = d;
    else tiempo.push({ desde: d, hasta: d, minutos, franjas });
  }
  return { sigla: e.sigla, que: e.que ?? "todo", temas: p.temas.length ? p.temas : va > 0 ? codigos.slice(va) : [], tiempo,
    tareas: e.tareas.filter((t) => "dia" in t && !(t.titulo in e.hechas)).map((t) =>
      ({ que: nombres.get(`${e.sigla}|${t.titulo}`) ?? t.titulo, minutos: t.minutos, dia: t.dia, hora: t.hora === null ? null : encargos.aHora(t.hora) })),
    solo_tareas: p.solo, fuera: p.fuera.map((x) => nombres.get(`${e.sigla}|${x}`)).filter(Boolean) };
}

/** Lo que la app ha puesto con ese plan: «Hoy, de TQ: 16:00–17:00 TQ1 (hecho) · 17:10–17:45 TQ4», mañana y lo que no cabe. */
function comoVa(e, sabe) {
  const hoy = sabe.ahora.slice(0, 10), nombres = nombresDe(sabe), lineas = [], reparto = encargos.reparto(e, hoy);
  for (const [cual, dia] of [["Hoy", hoy], ["Mañana", mas(hoy, 1)]]) {
    const toca = (reparto[dia] ?? []).map((t) => `${encargos.cuando(t)} ${nombres.get(`${e.sigla}|${t.titulo}`) ?? t.titulo}`
      + (e.hechas[t.titulo] === hoy ? " (hecho)" : ""));
    if (toca.length) lineas.push(`${cual}, de ${e.sigla}: ${toca.join(" · ")}`);
  }
  const p = e.pedido ?? { temas: [], fuera: [] }, puestos = new Set([...e.tareas.map((t) => t.titulo), ...p.fuera]);
  const noCaben = !e.sobran ? [] : [...codigosDe(sabe)].filter(([, [s, t, x]]) => s === e.sigla && !x.hecho && !puestos.has(x.titulo)
    && (!p.temas.length || p.temas.includes(t.codigo))).map(([c]) => c);
  if (noCaben.length) lineas.push(`De ${e.sigla} no caben: ${noCaben.join(", ")}`);
  return lineas;
}

const horas = (ejercicios) => {
  const m = ejercicios.reduce((n, x) => n + x.minutos, 0);
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`;
};

function asignatura(s, sabe, hoy) {
  const { lista, nota } = sabe.temas[s], cual = sabe.examenes[s], dia = cual && leer(cual);
  const examen = cual ? `examen el ${corta(dia)}${cual.includes("T") ? ` a las ${hora(dia)}` : ""} (${cuando(diasEntre(hoy, dia))})`
    : "sin examen a la vista";
  const quedan = lista.flatMap((t) => t.ejercicios ?? []).filter((x) => !x.hecho), primeros = quedan.filter((x) => x.prioridad === 1);
  let n = 0;
  return [`${s} · ${POR_SIGLA[s].nombre} · ${examen}`, ...(nota ? [`Cómo la prepara: ${nota}`] : []),
    ...(quedan.length ? [`Le quedan ${quedan.length} ejercicios (${horas(quedan)}); de ellos, ${primeros.length} imprescindibles (${horas(primeros)})`] : []),
    ...lista.flatMap((t) =>
    [`Tema «${t.codigo}»: ${t.nombre} (${Math.floor(t.peso + 0.5)} %)`, ...(t.ejercicios ?? []).map((x) =>
      `${s}${n += 1} · ${x.titulo} · ${x.minutos} min · ${PRIORIDAD[x.prioridad]}${x.hecho ? " · ya hecho" : ""}`)])];
}

/** Todo lo que la IA tiene que saber, y lo que le escribe él. `charla`: lo último que os habéis dicho, [[él, tú]]. */
export function pregunta(texto, sabe, charla = [], sigla = "") {
  const ahora = leer(sabe.ahora), hoy = iso(ahora), mios = vivos(sabe);
  const conTemas = Object.keys(sabe.temas).filter((s) => sabe.temas[s].lista.length), prepara = conTemas.filter((s) => !sabe.sin.includes(s));
  const fines = [...prepara.map((s) => sabe.examenes[s]).filter(Boolean), ...mios.map((e) => e.hasta)];
  const dias = Math.min(MAX_DIAS, Math.max(DIAS_VISTA, ...fines.map((x) => diasEntre(ahora, leer(x)))));
  const calendario = Array.from({ length: dias + 1 }, (_, n) => mas(hoy, n)).map((d, n) => `${corta(leer(d))} ${d}${[" (hoy)", " (mañana)"][n] ?? ""}`);
  const lineas = [`AHORA: ${larga(ahora)} de ${ahora.getFullYear()}, ${hora(ahora)}`, "", "CALENDARIO", calendario.join(" · ")];
  for (const [rotulo, cuales] of [["ASIGNATURAS QUE PREPARA", prepara], ["ASIGNATURAS QUE NO PREPARA", conTemas.filter((s) => sabe.sin.includes(s))]]) {
    cuales.forEach((s, i) => lineas.push("", ...(i ? [] : [rotulo]), ...asignatura(s, sabe, ahora)));
  }
  lineas.push("", "PLANES DE AHORA", ...mios.map((e) => JSON.stringify(enSuFormato(e, sabe))));
  if (mios.length) lineas.push(...mios.flatMap((e) => comoVa(e, sabe)));
  else lineas.push("Ninguno todavía.");
  if (charla.length) lineas.push("", "LO QUE OS HABÉIS DICHO", ...charla.flatMap(([suyo, tuyo]) => [`Él: ${suyo}`, `Tú: ${tuyo}`]));
  if (sigla) lineas.push("", `Está mirando ${sigla}: si no nombra otra asignatura, habla de esa.`);
  return [...lineas, "", "LO QUE TE ESCRIBE AHORA", texto].join("\n");
}

// ---- Lo que contesta

const esFecha = (texto) => /^\d{4}-\d{2}-\d{2}$/.test(texto ?? "") && iso(leer(texto)) === texto;
const ES_CODIGO = /^[A-Za-z]{2,3}\d+$/;

/** «16:30» → 990 */
function enMinutos(texto) {
  const [, h, m] = /^(\d{1,2}):(\d{2})$/.exec(texto) ?? [], minutos = +m < 60 ? +h * 60 + +m : -1;
  return minutos >= 0 && minutos <= 1440 ? minutos : null;
}

/** Los ratos de un día, en orden y sin pisarse: los que se tocan son uno. Los de menos de 10 minutos no cuentan. */
function juntos(ratos) {
  const salida = [];
  for (const [de, a] of ratos.filter(([x, y]) => y - x >= 10).sort((x, y) => x[0] - y[0] || x[1] - y[1])) {
    if (salida.length && de <= salida.at(-1)[1]) salida.at(-1)[1] = Math.max(salida.at(-1)[1], a);
    else salida.push([de, a]);
  }
  return salida;
}

/** La hora que es, en minutos y de 5 en 5. */
const horaQueEs = (ahora) => Math.ceil((ahora.getHours() * 60 + ahora.getMinutes()) / 5) * 5;

/** Los minutos de cada día y, los que tengan hora, sus ratos: [minutos, franjas]. De hoy, solo lo que queda desde ahora. Las tareas
    `suyas` que van a su hora también cuentan, aunque caigan fuera de esos ratos. */
function tiempoDe(lineas, suyas, ahora, fallos) {
  const hoy = iso(ahora), minutos = {}, franjas = {}, ya = horaQueEs(ahora);
  const tope = mas(hoy, MAX_DIAS);
  for (const linea of lineas) {
    if (!esFecha(linea.desde) || !esFecha(linea.hasta)) {
      fallos.push(`De «${linea.desde}» a «${linea.hasta}»: alguna de las dos no es una fecha que exista.`);
      continue;
    }
    const ratos = [];
    for (const f of linea.franjas) {
      const de = enMinutos(f.de), a = enMinutos(f.a), largo = de === null || a === null ? -1 : a > de ? a - de : a - de + 1440; // «de 23:00 a 01:00»
      if (largo <= 0 || largo > MAX_MINUTOS) {
        fallos.push(`«${f.de}–${f.a}» no es un rato de estudio.`);
        continue;
      }
      const empieza = de < DE_NOCHE ? de + 1440 : de;
      ratos.push([empieza, empieza + largo]);
    }
    for (let d = linea.desde > hoy ? linea.desde : hoy; d <= linea.hasta && d <= tope; d = mas(d, 1)) {
      franjas[d] = juntos(ratos.map(([de, a]) => [d === hoy ? Math.max(de, ya) : de, a]));
      minutos[d] = ratos.length ? encargos.deEstudio(franjas[d]) : Math.max(0, Math.min(MAX_MINUTOS, encargos.a5(linea.minutos)));
    }
  }
  for (const d of new Set(suyas.filter((t) => t.hora !== null).map((t) => t.dia))) {
    const fijas = encargos.aSuHora(suyas, d), ocupado = fijas.reduce((n, t) => n + t.minutos, 0);
    minutos[d] = franjas[d]?.length ? encargos.deEstudio(encargos.libres(franjas[d], fijas)) + ocupado : Math.max(minutos[d] ?? 0, ocupado);
  }
  const conTiempo = Object.keys(minutos).filter((d) => minutos[d]).sort(), todos = {};
  if (!conTiempo.length) return [{}, {}];
  for (let d = conTiempo[0]; d <= conTiempo.at(-1); d = mas(d, 1)) todos[d] = minutos[d] ?? 0; // los demás, descanso
  return [todos, Object.fromEntries(Object.entries(franjas).filter(([d, f]) => d in todos && f.length))];
}

/** Lo que ha pedido con nombre, como tareas del plan: un ejercicio de su lista o, si no está en ella, con sus palabras. */
function suyasDe(tareas, sigla, codigos, ahora, fallos) {
  const salida = [], veces = {}, hoy = iso(ahora);
  for (const t of tareas) {
    const que = t.que.trim(), [deQuien, tema, x] = codigos.get(que) ?? [sigla];
    if (!que || deQuien !== sigla || (!x && ES_CODIGO.test(que))) {
      fallos.push(`«${que}» no es un ejercicio de ${sigla}.`);
      continue;
    }
    const titulo = x ? x.titulo : que[0].toUpperCase() + que.slice(1), n = veces[titulo] = (veces[titulo] ?? 0) + 1; // el título la identifica
    const conDia = esFecha(t.dia), dicha = enMinutos(t.hora ?? "");
    const dia = conDia && t.dia >= hoy && t.dia <= mas(hoy, MAX_DIAS) ? t.dia : dicha !== null && !conDia ? hoy : null;
    const aLas = dicha !== null && dicha < DE_NOCHE ? dicha + 1440 : dicha, hora = dia && !(dia === hoy && aLas < horaQueEs(ahora)) ? aLas : null;
    salida.push({ tema: x ? tema.codigo : null, tipo: x ? x.tipo : "repaso", titulo: titulo + (n > 1 ? ` (${n})` : ""),
      minutos: Math.max(10, Math.min(MAX_MINUTOS, encargos.a5(t.minutos || (x ? x.minutos : SIN_MINUTOS)))), peso: x ? tema.peso : null,
      motivo: x ? x.motivo : "Lo has pedido tú", dia, hora });
  }
  return salida;
}

/** El plan que ha decidido la IA, con sus tareas ya elegidas y repartidas. null si no se puede hacer. */
function planDe(p, sabe, temas, codigos, fallos) {
  const { sigla, que } = p, ahora = leer(sabe.ahora), suyas = suyasDe(p.tareas, sigla, codigos, ahora, fallos);
  const [minutos, franjas] = tiempoDe(p.tiempo, suyas, ahora, fallos), dias = Object.keys(minutos);
  if (!dias.length) {
    fallos.push(`El plan de ${sigla} no tiene ningún rato de estudio de ahora en adelante.`);
    return null;
  }
  const lista = encargos.solo(temas, que), hay = lista.map((t) => t.codigo), malos = p.temas.filter((c) => !hay.includes(c));
  if (malos.length) fallos.push(`${sigla} no tiene estos temas: ${malos.join(", ")}. Son ${hay.join(", ")}.`);
  const suyos = [...new Set(p.temas)].filter((c) => hay.includes(c));
  const esSuyo = (c) => codigos.get(c)?.[0] === sigla, ajenos = p.fuera.filter((c) => !esSuyo(c));
  if (ajenos.length) fallos.push(`No son ejercicios de ${sigla}: ${ajenos.join(", ")}.`);
  const pedido = { temas: suyos, fuera: p.fuera.filter(esSuyo).map((c) => codigos.get(c)[2].titulo), solo: Boolean(p.solo_tareas && suyas.length) };
  const examen = (sabe.examenes[sigla] ?? "").slice(0, 10), faltan = examen ? diasEntre(leer(dias.at(-1)), leer(examen)) : -1;
  const sumar = (minutos) => minutos.reduce((n, m) => n + m, 0);
  const hasta = suyos.length ? suyos.at(-1) : faltan >= 0 && faltan <= 2 ? hay.at(-1)
    : encargos.hastaDonde(lista, sumar(Object.values(minutos)) - sumar(suyas.map((t) => t.minutos)));
  return encargos.crear(sigla, suyos[0] ?? hay[0], hasta, minutos, lista, sabe.temas[sigla].problemas, sabe.ahora, que, franjas,
    pedido.temas.length || pedido.fuera.length || pedido.solo ? pedido : null, suyas);
}

/** Los días en que lo nuevo pone dos cosas a la misma hora. */
function choques(nuevos, quedan) {
  const dias = {};
  for (const e of [...nuevos, ...quedan]) {
    for (const d of Object.keys(e.minutos)) {
      const fijas = encargos.aSuHora(e.tareas.filter((t) => !(t.titulo in e.hechas)), d);
      for (const [de, a] of [...encargos.libres(e.franjas?.[d] ?? [], fijas), ...fijas.map((t) => [t.hora, t.hora + t.minutos])]) {
        (dias[d] ??= []).push([de, a, `${e.sigla} (${encargos.aHora(de)}–${encargos.aHora(a)})`, nuevos.includes(e)]);
      }
    }
  }
  return Object.keys(dias).sort().flatMap((d) => dias[d].sort((x, y) => x[0] - y[0] || x[1] - y[1] || (x[2] < y[2] ? -1 : 1))
    .flatMap((y, i, todos) => (i && y[0] < todos[i - 1][1] && (y[3] || todos[i - 1][3])
      ? [`El ${corta(leer(d))} se pisan ${todos[i - 1][2]} y ${y[2]}.`] : [])));
}

/** Lo que ha contestado la IA, hecho planes: {respuesta, planes: [los nuevos], hechos: [[sigla, título]], quitar: [ids de los que se
    van], fallos: [lo que no vale]}. */
export function comprobar(r, sabe) {
  const codigos = codigosDe(sabe), mios = vivos(sabe), fallos = [], nuevos = [], malos = r.hechos.filter((c) => !codigos.has(c));
  if (malos.length) fallos.push(`No existen estos ejercicios: ${malos.join(", ")}.`);
  const hechos = [...new Set(r.hechos)].map((c) => codigos.get(c)).filter((c) => c && !c[2].hecho);
  const ya = new Set(hechos.map(([s, , x]) => `${s}|${x.titulo}`));
  for (const p of r.planes) {
    if (!sabe.temas[p.sigla]?.lista?.length || nuevos.some((e) => e.sigla === p.sigla)) {
      fallos.push(`«${p.sigla}» no es una de sus asignaturas, o la has puesto dos veces.`);
      continue;
    }
    const temas = sabe.temas[p.sigla].lista.map((t) => (t.ejercicios ? { ...t,
      ejercicios: t.ejercicios.map((x) => ({ ...x, hecho: x.hecho || ya.has(`${p.sigla}|${x.titulo}`) })) } : t));
    const plan = planDe(p, sabe, temas, codigos, fallos);
    if (plan) nuevos.push(plan);
  }
  const fuera = new Set([...nuevos.map((e) => e.sigla), ...r.quitar]);
  fallos.push(...choques(nuevos, mios.filter((e) => !fuera.has(e.sigla))));
  return { respuesta: r.respuesta.trim(), planes: nuevos, hechos: hechos.map(([s, , x]) => [s, x.titulo]),
    quitar: mios.filter((e) => fuera.has(e.sigla)).map((e) => e.id), fallos: fallos.slice(0, MAX_FALLOS) };
}

/** Lo que decide la IA (`preguntar`: de la pregunta a su respuesta), ya comprobado. Si algo no vale, se le dice una vez. */
export async function organizar(preguntar, texto, sabe, charla = [], sigla = "") {
  const pide = pregunta(texto, sabe, charla, sigla);
  let contesta = await preguntar(pide), hecho = comprobar(contesta, sabe);
  if (hecho.fallos.length) {
    contesta = await preguntar([pide, "", "LO QUE HAS CONTESTADO", JSON.stringify(contesta), "", "NO VALE", ...hecho.fallos,
      "Devuélvelo todo otra vez, corregido."].join("\n"));
    hecho = comprobar(contesta, sabe);
  }
  if (contesta.planes.length && !hecho.planes.length) throw new Error("Ha contestado algo que no vale");
  return hecho;
}
