// Los planes a tu medida: «quiero hacer Automática hasta el 2 de enero, voy por el tema 2 y tengo 3 horas al día».
// Las cuentas son las de plan/encargos.py, función a función (lo comprueba pruebas/test_encargos.py). Al final está lo que
// solo hay aquí: entender lo que escribes o dictas, sin IA y sin mandarlo a ningún sitio.
import { corta, diaSemana, diasEntre, iso, leer, masDias } from "./fechas.js";

const MIN_TEMA = 20, MAX_TAREA = 60, JUSTO = 1.4, APURAR = 1.15, OTRA_VUELTA = 0.7;

const a5 = (minutos) => Math.floor((minutos + 2.5) / 5) * 5;
const sumar = (lista) => lista.reduce((n, x) => n + x, 0);
const menorDe = (lista) => lista.reduce((m, x) => (x[1] < m[1] ? x : m));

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
    cuántos ejercicios no caben. */
function tareas(sigla, temas, total, problemas, final) {
  const [repaso, simulacro] = cierre(total, final), estudio = total - repaso - simulacro;
  const [lista, no_caben] = temas[0].ejercicios ? deSuLista(temas, estudio) : porPeso(temas, estudio, problemas);
  if (repaso && lista.length) lista.push(...enTareas(null, "repaso", `Repasa lo que peor llevas de ${sigla}`, repaso));
  if (simulacro && lista.length) {
    lista.push(...enTareas(null, "simulacro", `Simulacro de examen de ${sigla}, con reloj`, simulacro));
  }
  return temas[0].ejercicios ? [lista, [], no_caben] : [lista, no_caben, 0];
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
    lo que se quiera hacer (`que`). */
export function crear(sigla, de, a, minutos, temas, problemas, creado, que = "todo") {
  const codigos = temas.map((t) => t.codigo), dias = Object.keys(minutos).sort();
  const [lista, fuera, sobran] = tareas(sigla, temas.slice(codigos.indexOf(de), codigos.indexOf(a) + 1),
    sumar(Object.values(minutos)), problemas, a === codigos.at(-1));
  return { id: `${creado} ${sigla}`, sigla, de, a, desde: dias[0], hasta: dias.at(-1),
    minutos: Object.fromEntries(dias.map((d) => [d, minutos[d]])), tareas: lista, fuera, sobran, que, hechas: {} };
}

const pendientes = (encargo, dia) => encargo.tareas.filter((t) => (encargo.hechas[t.titulo] ?? dia) >= dia);

/** Las tareas de un día, más cortas (o hasta un 25 % más largas) para llenar su tiempo sin pasarse. */
function ajustar(lista, minutos, estirar) {
  const escala = Math.min(minutos / sumar(lista.map((t) => t.minutos)), estirar ? 1.25 : 1);
  const salida = lista.map((t) => ({ ...t, minutos: Math.max(10, a5(t.minutos * escala)) }));
  let sobra = sumar(salida.map((t) => t.minutos)) - minutos; // lo que se ha ido al redondear, de las más largas
  for (const t of [...salida].sort((x, y) => y.minutos - x.minutos)) {
    if (sobra > 0 && t.minutos > 10) { t.minutos -= 5; sobra -= 5; }
  }
  return salida;
}

/** Lo que toca cada día, de `dia` al último: lo que no estaba hecho antes, en orden y según el tiempo de cada uno. */
export function reparto(encargo, dia) {
  const minutos = encargo.minutos, dias = Object.keys(minutos).filter((d) => d >= dia && minutos[d] > 0).sort();
  const quedan = pendientes(encargo, dia), salida = Object.fromEntries(dias.map((d) => [d, []]));
  if (!dias.length || !quedan.length) return salida;
  const tiempo = sumar(dias.map((d) => minutos[d])), trabajo = sumar(quedan.map((t) => t.minutos));
  let hecho = 0;
  for (const t of quedan) { // a cada una, el día en el que cae su mitad
    const centro = (hecho + t.minutos / 2) * tiempo / trabajo;
    hecho += t.minutos;
    let acumulado = 0;
    salida[dias.find((d) => centro < (acumulado += minutos[d]))].push(t);
  }
  // hoy hay tiempo: que no se quede sin nada por ser larga la primera
  if (!salida[dias[0]].length) salida[dias[0]].push(salida[dias.find((d) => salida[d].length)].shift());
  const estirar = trabajo >= tiempo * 0.9; // si vas por delante, no: mejor acabar antes
  return Object.fromEntries(dias.map((d) => [d, salida[d].length ? ajustar(salida[d], minutos[d], estirar) : []]));
}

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

export const motivo = (encargo, tarea) => tarea.motivo
  || (tarea.peso ? `Peso ${Math.round(tarea.peso)} % en el examen` : `Para cerrar tu plan de ${encargo.sigla}`);

/** «AyC · hasta el sáb 2 ene · día 1 de 3» */
export function titulo(encargo, dia) {
  const [desde, hasta] = [leer(encargo.desde), leer(encargo.hasta)], total = diasEntre(desde, hasta) + 1;
  return `${encargo.sigla} · ${total === 1 ? "solo hoy" : `hasta el ${corta(hasta)} · día ${diasEntre(desde, dia) + 1} de ${total}`}`;
}

export const activos = (encargos, dia) => encargos.filter((e) => e.desde <= dia && dia <= e.hasta);
/** Los que chocan con uno nuevo: de la misma asignatura y con algún día en común. Al guardarlo, lo sustituyen. */
export const sustituidos = (encargos, nuevo) => encargos.filter((e) => e.sigla === nuevo.sigla
  && e.desde <= nuevo.hasta && nuevo.desde <= e.hasta);

// ---- Entender lo que cuentas

const ASIGNATURA = { AyC: /automatica|automatizacion|\bayc\b/, SEI: /electronic|\bsei\b/, SIF: /fabricacion|\bsif\b/,
  TE: /electrica|tecnologia electrica/, TM: /maquinas|\btm\b/, TQ: /quimica|\btq\b/ };
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre",
  "noviembre", "diciembre"];
const SEMANA = ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"];
const CIFRAS = ["cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce"];
const ROMANOS = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
const HORAS = /(\d+) ?h ?(\d{2})\b|(\d+(?:[.,]\d+)?) ?(?:horas?|hs?)\b( y media)?|(\d+) ?min(?:utos?)?\b|\b(hora y media)\b|\b(media hora)\b/;

/** Sin tildes ni mayúsculas, con los números en cifras («tres horas» → «3 horas») y sin «por la mañana», que no es un día. */
const plano = (texto) => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
  .replace(/\b(?:la|cada) manana\b/g, " ").replace(/\buna?\b/g, "1")
  .replace(new RegExp(`\\b(${CIFRAS.join("|")})\\b`, "g"), (n) => CIFRAS.indexOf(n));

const numeroDe = (codigo) => +(/\d+/.exec(codigo)?.[0] ?? ROMANOS.indexOf(/[IVX]+$/.exec(codigo)?.[0] ?? "-"));

function aMinutos(trozo) {
  const m = HORAS.exec(trozo);
  if (!m) return null;
  if (m[1]) return +m[1] * 60 + +m[2];
  if (m[3]) return Math.round(parseFloat(m[3].replace(",", ".")) * 60) + (m[4] ? 30 : 0);
  return m[5] ? +m[5] : m[6] ? 90 : 30;
}

/** El día del que se habla: «hoy», «mañana», «el sábado», «el 2 de enero», «2/1». Siempre de hoy en adelante. */
function diaDe(trozo, hoy) {
  if (/\bpasado manana\b/.test(trozo)) return masDias(hoy, 2);
  if (/\bhoy\b/.test(trozo)) return masDias(hoy, 0);
  if (/\bmanana\b/.test(trozo)) return masDias(hoy, 1);
  const semana = SEMANA.findIndex((d) => new RegExp(`\\b${d}\\b`).test(trozo));
  if (semana >= 0) return masDias(hoy, ((semana - diaSemana(hoy) + 6) % 7) + 1);
  const m = new RegExp(`\\b(?:el|dia) (?:dia )?(\\d{1,2})(?:(?: de (${MESES.join("|")}))|/(\\d{1,2}))?\\b(?! ?(?:h|min))`).exec(trozo);
  if (!m || +m[1] < 1 || +m[1] > 31) return null;
  const mes = m[2] ? MESES.indexOf(m[2]) : m[3] ? m[3] - 1 : null;
  for (let n = 0; n < 366; n++) {
    const d = masDias(hoy, n);
    if (d.getDate() === +m[1] && (mes === null || d.getMonth() === mes)) return d;
  }
  return null;
}

/** El tema que nombras con sus palabras: «voy por destilación», «hasta los reactores». Valen las palabras largas que solo
    salen en el nombre de un tema, y basta con que empiecen igual. */
function porSuNombre(palabra, lista, asignatura) {
  const de = lista.map((x) => plano(x.nombre).match(/[a-z]{6,}/g) ?? []);
  const suyas = de.findIndex((palabras, i) => palabras.some((p) => p.slice(0, 7) === palabra.slice(0, 7) && !asignatura.test(p)
    && !de.some((otras, k) => k !== i && otras.some((o) => o.slice(0, 7) === p.slice(0, 7)))));
  return palabra.length >= 6 ? lista[suyas]?.codigo : undefined;
}

/** De «automática hasta el 2 de enero, 3 horas al día, voy por el tema 2» saca lo que se entienda:
    {sigla, que, de, a, hasta, minutos, dias}. `temas`: {sigla: {lista}}; `examen(sigla)`: el día de su examen, si lo hay. */
export function entender(texto, hoy, temas, examen = () => null) {
  const t = plano(texto), salida = { dias: {} };
  const donde = Object.keys(temas).map((s) => [s, /\bTE\b/.test(texto) && s === "TE" ? texto.search(/\bTE\b/) : t.search(ASIGNATURA[s] ?? /$^/)])
    .filter((x) => x[1] >= 0);
  if (donde.length) salida.sigla = menorDe(donde)[0];

  const lista = temas[salida.sigla]?.lista ?? [], codigo = (n) => lista.find((x) => numeroDe(x.codigo) === +n)?.codigo;
  const pieza = "(?:temas?|t|bloques?|b|modulos?|m)";
  const de = new RegExp(`\\b${pieza} ?-? ?(\\d{1,2})\\b(?: ?(?:al?|-|y) ?(?:el )?(?:${pieza} ?)?(\\d{1,2})\\b(?! ?(?:h|min|dias?|de ))|.*?hasta el ${pieza} ?(\\d{1,2})\\b)?`).exec(t);
  if (de && codigo(de[1])) salida.de = codigo(de[1]);
  if (de && codigo(de[2] ?? de[3])) salida.a = codigo(de[2] ?? de[3]);
  for (const [campo, antes] of [["de", "por|desde|solo|con"], ["a", "hasta"]]) {
    for (const m of t.matchAll(new RegExp(`\\b(?:${antes}) (?:(?:el|la|los|las|de) )*([a-z]{6,})`, "g"))) {
      const suyo = porSuNombre(m[1], lista, ASIGNATURA[salida.sigla] ?? /$^/);
      if (suyo) salida[campo] ??= suyo;
    }
  }

  if (/\bsin (?:la )?teoria\b|\bsolo (?:los |con |de |hacer )*(?:problemas|ejercicios)\b/.test(t)) salida.que = "problemas";
  else if (/\bsin problemas\b|\bsolo (?:el |la |las |los |con |de )*(?:teoria|test|preguntas|banco)\b/.test(t)) salida.que = "teoria";

  const fin = /\bhasta (.*)/.exec(t.replace(new RegExp(`hasta el ${pieza} ?\\d{1,2}`), ""))?.[1].split(/[,;.]| y /)[0];
  const dura = /(de aqui a|dentro de)? ?(\d{1,2}) (dias|semanas?)\b/.exec(t);
  if (fin && /examen/.test(fin) && examen(salida.sigla)) salida.hasta = iso(masDias(examen(salida.sigla), -1));
  else if (fin && diaDe(`el ${fin.replace(/^(el|dia) /, "")}`, hoy)) salida.hasta = iso(diaDe(`el ${fin.replace(/^(el|dia) /, "")}`, hoy));
  else if (dura) salida.hasta = iso(masDias(hoy, dura[2] * (dura[3] === "dias" ? 1 : 7) - (dura[1] ? 0 : 1)));

  let sueltos = []; // «hoy y mañana, 3 horas»: los días que esperan su tiempo
  for (const trozo of t.split(/[,;.](?!\d)|\by (?=(?:hoy|manana|pasado|el|la) )/)) {
    const minutos = aMinutos(trozo), dia = /\bhasta\b/.test(trozo) ? null : diaDe(trozo, hoy);
    if (dia) sueltos.push(iso(dia));
    if (minutos === null) continue;
    if (sueltos.length) for (const d of sueltos) salida.dias[d] = minutos;
    else salida.minutos ??= minutos;
    sueltos = [];
  }
  const nombrados = [...Object.keys(salida.dias), ...sueltos].sort();
  if (!salida.hasta && nombrados.length) salida.hasta = nombrados.at(-1);
  return salida;
}
