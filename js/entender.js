// Lo que cuentas con tus palabras: «química hasta el examen, 4 horas al día, y luego automática hasta el 12». Es
// plan/entender.py, función a función: el iPhone y el PC entienden lo mismo (lo comprueba pruebas/test_entender.py). Sin IA y
// sin mandarlo a ningún sitio. Aquí los días van como «2027-01-08», y `temas` es {sigla: {lista: [{codigo, nombre}]}}.
import { diaSemana, iso, leer, masDias } from "./fechas.js";

/** Un patrón con sus trozos puestos. Se busca con `busca`, que hace de re.search. */
const re = (partes, ...trozos) => new RegExp(String.raw(partes, ...trozos), "g");
const busca = (patron, t, desde = 0, hasta = t.length) => { patron.lastIndex = desde; return patron.exec(t.slice(0, hasta)); };
const hay = (patron, t) => busca(patron, t) !== null;
const todas = (patron, t) => { patron.lastIndex = 0; return [...t.matchAll(patron)]; };
/** El día que cae `n` días después de ese. */
export const mas = (dia, n) => iso(masDias(leer(dia), n));

const ASIGNATURA = { AyC: re`automatica|automatizacion|\bayc\b`, SEI: re`electronic|\bsei\b`, SIF: re`fabricacion|\bsif\b`,
  TE: re`electrica|tecnologia electrica`, TM: re`maquinas|\btm\b`, TQ: re`quimica|\btq\b` };
const NINGUNA = re`$^`;
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre",
  "diciembre"];
const SEMANA = ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo"];
const CIFRAS = ["cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce", "trece",
  "catorce", "quince", "dieciseis", "diecisiete", "dieciocho", "diecinueve", "veinte", "veintiuno", "veintidos", "veintitres",
  "veinticuatro", "veinticinco", "veintiseis", "veintisiete", "veintiocho", "veintinueve", "treinta"];
const ROMANOS = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
const MES = MESES.join("|");
const PIEZA = "(?:temas?|t|bloques?|b|modulos?|m)";
const HORAS = re`(\d+) ?h ?(\d{2})\b|(\d+(?:[.,]\d+)?) ?(?:horas?|hs?)\b( y media)?|(\d+) ?min(?:utos?)?\b|\b(hora y media)\b|\b(media hora)\b`;

/** Sin tildes. Lo que no es ASCII pero para Python es parte de una palabra (la «º» de «2º») sigue siéndolo. */
const sinTildes = (texto) => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .replace(/[^\x00-\x7f]/gu, (x) => (/[\p{L}\p{N}]/u.test(x) ? "_" : x));

const NUMEROS = re`\b(${CIFRAS.join("|")})\b`;
/** Sin tildes ni mayúsculas, con los números en cifras («tres horas» → «3 horas») y sin «por la mañana», que no es un día.
    «TE», en mayúsculas, es la asignatura. */
export const plano = (texto) => sinTildes(texto).replace(/\bTE\b/g, "electrica").toLowerCase()
  .replace(/\b(?:la|cada) manana\b/g, " ").replace(/\buna?\b/g, "1").replace(NUMEROS, (n) => CIFRAS.indexOf(n)).replace(/\s+/g, " ");

/** «T4» → 4, «M-II» → 2 */
const numeroDe = (codigo) => +(/\d+/.exec(codigo)?.[0] ?? ROMANOS.indexOf(/[IVX]+$/.exec(codigo)?.[0] ?? "-"));

function minutosDe(trozo) {
  const m = busca(HORAS, trozo);
  if (!m) return null;
  if (m[1]) return +m[1] * 60 + +m[2];
  if (m[3]) return Math.trunc(parseFloat(m[3].replace(",", ".")) * 60 + 0.5) + (m[4] ? 30 : 0);
  return m[5] ? +m[5] : m[6] ? 90 : 30;
}

const CERCA = [[re`\bpasado manana\b`, 2], [re`\bhoy\b`, 0], [re`\bmanana\b`, 1]];
const DE_LA_SEMANA = SEMANA.map((nombre) => re`\b${nombre}\b`);
const FECHA = re`\b(?:el|dia) (?:dia )?(\d{1,2})(?:(?: de (${MES}))|/(\d{1,2}))?\b(?! ?(?:h|min))`;

/** El día del que se habla: «hoy», «mañana», «el sábado», «el 2 de enero», «2/1». Siempre de hoy en adelante. */
function diaDe(trozo, hoy) {
  for (const [palabra, dias] of CERCA) if (hay(palabra, trozo)) return mas(hoy, dias);
  const semana = DE_LA_SEMANA.findIndex((nombre) => hay(nombre, trozo));
  if (semana >= 0) return mas(hoy, (semana - diaSemana(leer(hoy)) + 6) % 7 + 1);
  const m = busca(FECHA, trozo);
  if (!m || +m[1] < 1 || +m[1] > 31) return null;
  const mes = m[2] ? MESES.indexOf(m[2]) + 1 : m[3] ? +m[3] : null;
  for (let n = 0; n < 366; n++) {
    const d = mas(hoy, n);
    if (+d.slice(8) === +m[1] && (mes === null || +d.slice(5, 7) === mes)) return d;
  }
  return null;
}

/** El tema que nombras con sus palabras: «voy por destilación», «hasta los reactores». Valen las palabras largas que solo
    salen en el nombre de un tema, y basta con que empiecen igual. */
function porSuNombre(palabra, lista, asignatura) {
  const de = lista.map((t) => plano(t.nombre).match(/[a-z]{6,}/g) ?? []), igual = (x, y) => x.slice(0, 7) === y.slice(0, 7);
  const suyo = de.findIndex((palabras, i) => palabras.some((p) => igual(p, palabra) && !hay(asignatura, p)
    && !de.some((otras, k) => k !== i && otras.some((o) => igual(o, p)))));
  return palabra.length >= 6 ? lista[suyo]?.codigo ?? null : null;
}

const TEMAS = re`\b${PIEZA} ?-? ?(\d{1,2})\b(?: ?(?:al?|-|y) ?(?:el )?(?:${PIEZA} ?)?(\d{1,2})\b(?! ?(?:h|min|dias?|de ))|.*?hasta el ${PIEZA} ?(\d{1,2})\b)?`;
const NOMBRADOS = [["de", re`\b(?:por|desde|solo|con) (?:(?:el|la|los|las|de) )*([a-z]{6,})`], ["a", re`\b(?:hasta) (?:(?:el|la|los|las|de) )*([a-z]{6,})`]];
const SIN_TEORIA = re`\bsin (?:la )?teoria\b|\bsolo (?:los |con |de |hacer )*(?:problemas|ejercicios)\b`;
const SOLO_TEORIA = re`\bsin problemas\b|\bsolo (?:el |la |las |los |con |de )*(?:teoria|test|preguntas|banco)\b`;
const HASTA = re`\bhasta (.*)`, DURA = re`(de aqui a|dentro de)? ?(\d{1,2}) (dias|semanas?)\b`;

/** Lo que dice de esa asignatura un texto ya `plano`. */
function leerUna(t, sigla, hoy, temas, examen) {
  const salida = { sigla, dias: {} }, lista = temas[sigla]?.lista ?? [];
  const codigo = (n) => (n ? lista.find((x) => numeroDe(x.codigo) === +n)?.codigo ?? null : null);

  const m = busca(TEMAS, t);
  if (m) Object.assign(salida, { de: codigo(m[1]), a: codigo(m[2] ?? m[3]) });
  for (const [campo, asi] of NOMBRADOS) {
    for (const x of todas(asi, t)) salida[campo] ||= porSuNombre(x[1], lista, ASIGNATURA[sigla] ?? NINGUNA);
  }

  if (hay(SIN_TEORIA, t)) salida.que = "problemas";
  else if (hay(SOLO_TEORIA, t)) salida.que = "teoria";

  const fin = busca(HASTA, t.replace(new RegExp(`hasta el ${PIEZA} ?\\d{1,2}`), ""))?.[1].split(/[,;.]| y /)[0] ?? "";
  const dura = busca(DURA, t), ese = fin && diaDe(`el ${fin.replace(/^(el|dia) /, "")}`, hoy);
  if (fin.includes("examen") && sigla && examen(sigla)) salida.hasta = mas(examen(sigla), -1);
  else if (ese) salida.hasta = ese;
  else if (dura) salida.hasta = mas(hoy, dura[2] * (dura[3] === "dias" ? 1 : 7) - (dura[1] ? 0 : 1));

  let sueltos = []; // «hoy y mañana, 3 horas»: los días que esperan su tiempo
  for (const trozo of t.split(/[,;.](?!\d)|\by (?=(?:hoy|manana|pasado|el|la) )/)) {
    const minutos = minutosDe(trozo), dia = /\bhasta\b/.test(trozo) ? null : diaDe(trozo, hoy);
    if (dia) sueltos.push(dia);
    if (minutos === null) continue;
    if (sueltos.length) for (const d of sueltos) salida.dias[d] = minutos;
    else salida.minutos ??= minutos;
    sueltos = [];
  }
  if (!salida.hasta) salida.hasta = [...Object.keys(salida.dias), ...sueltos].sort().at(-1);
  return Object.fromEntries(Object.entries(salida).filter(([, valor]) => valor != null));
}

/** [dónde, sigla] de cada asignatura que se nombra, en orden. */
const menciones = (t, temas) => Object.keys(temas).map((s) => [busca(ASIGNATURA[s] ?? NINGUNA, t)?.index, s])
  .filter(([n]) => n !== undefined).sort((x, y) => x[0] - y[0]);

const DIA = String.raw`(?:pasado manana|hoy|manana|${SEMANA.join("|")}|\d{1,2}(?: de (?:${MES})|/\d{1,2})?)\b`;
const DESCANSO = re`\b(?:descans\w*|libres?|no (?:puedo|podre|estudio|estudiare|hago nada|cuentes)|nada)\b`;
const DETRAS = re`\b(?:luego|despues|a continuacion|seguid[oa] de|al (?:acabar|terminar)|cuando (?:la |lo )?(?:acabe|termine)|a partir de ahi)\b`;
const TRAS = re`\b(?:(?:despues|detras) del?|(al (?:acabar|terminar)|cuando (?:acabe|termine))(?: con| del?)?)(?: el)?(?: examen de)?(?: la)? $`;
const A_LA_VEZ = re`\b(?:a la vez|al mismo tiempo|en paralelo|las (?:dos|tres|2|3) (?:cada dia|a diario))\b`;
const AL_DIA = re`\b(?:(?:al|por|cada) dia|diari[ao]s?|a diario|todos los dias)\b`;
const FINDE = re`\b(?:findes?|fin(?:es)? de semana)\b`, ENTRE_SEMANA = re`\b(?:entre semana|de lunes a viernes)\b`;
const CADA_SEMANA = re`${FINDE.source}|${ENTRE_SEMANA.source}|\b(?:(?:los|cada) (?:${SEMANA.join("|")})s?|sabados|domingos)\b`;
const EMPIEZO = "(?:a partir del?|desde|emp(?:ie|e)[cz]\\w*)";
const FRASE = re`[,;.:](?!\d)|\by\b(?! media)|${DETRAS.source}`;
const FRANJA = re`\bde (?:las )?(\d{1,2})(?::(\d{2}))? a (?:las )?(\d{1,2})(?::(\d{2}))?\b(?! ?(?:h\b|horas?\b|min|dias|semana|ejer|prob))`;
const COMO_LO_DICE = [ // otras formas de decirlo → la que se entiende
  [re`\b(?:el |los )?(?:dia de )?nochevieja\b`, "el 31 de diciembre"], [re`\b(?:el )?(?:dia de )?ano nuevo\b`, "el 1 de enero"],
  [re`\b(?:el )?(?:dia de )?(?:los )?reyes\b`, "el 6 de enero"], [re`\besta (?:tarde|noche|manana)\b`, "hoy"],
  [re`\bhasta el (?:finde|fin de semana)\b`, "hasta el domingo"], [re`\bantes del? (?=(?:el )?examen)`, "hasta el "],
  [re`\bhorit(as?)\b`, "hor$1"], [re`\b(?:1 )?par de horas\b`, "2 horas"], [re`(\d) ?hrs?\b`, "$1 horas"],
  [re`\b(?:despues|antes) de (?:la )?(?:comer|comida|cenar|cena|desayunar|almorzar|merendar|clase|siesta|trabajar)\b ?`, ""], // a qué hora, da igual
  // «hasta el 7,4 horas al día»: es el día 7
  [re`\b((?:el|al|dia|${PIEZA}) \d{1,2}(?:/\d{1,2})?)[,.](?=\d)`, "$1, "],
  // «tengo el examen el 8» no es estudiar el 8, y «hasta ese día» es hasta el examen
  [re`\b(examen(?: de (?:la )?\w+)?)(?: lo tengo| es)? el (?:dia )?(?:(?:${SEMANA.join("|")}),? )?\d{1,2}(?: de (?:${MES})|/\d+)?\b`, "$1"],
  [re`\bhasta (?:ese|el mismo) dia\b`, "hasta el examen"],
  [re`,? \b(?:menos|salvo|excepto)\b(?= (?:el|los|las|hoy|manana|pasado|en) )`, ", descanso"],
  [re`\b(\d{1,2}(?:[.,]5)?) (?=(?:al|por|cada) dia\b|diari[ao]s\b)`, "$1 horas "]];
const CLAVE = ["automatica", "automatizacion", "electronica", "fabricacion", "electrica", "maquinas", "quimica", "hasta", "desde",
  "hora", "horas", "minutos", "media", "manana", "pasado", "examen", "examenes", "semana", "semanas", "finde", "findes", "fines",
  "dias", "tema", "temas", "bloque", "modulo", "problemas", "ejercicios", "teoria", "preguntas", "luego", "despues", "descanso",
  "partir", "reyes", "nochevieja", ...SEMANA, ...MESES];
const BIEN_ESCRITAS = new Set( // se parecen a una de esas, pero no son una errata
  ("abrir contexto descarto digas domina dominio entera entero entre entro equilibrado hacer hara hoja hojas horario junto llego "
    + "llegar mano marco medias medida medio mejor menos mismo modelo parado parte partes pasada pasar preguntar profesor reves "
    + "sacado sabido").split(" "));

/** Cuántas erratas hay entre dos palabras: una letra cambiada, de más, de menos o dos al revés. */
function teclas(a, b) {
  let antes = [], fila = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const nueva = [i];
    for (let j = 1; j <= b.length; j++) {
      let coste = Math.min(fila[j] + 1, nueva[j - 1] + 1, fila[j - 1] + (a[i - 1] !== b[j - 1]));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) coste = Math.min(coste, antes[j - 2] + 1);
      nueva.push(coste);
    }
    [antes, fila] = [fila, nueva];
  }
  return fila.at(-1);
}

/** Las palabras que casi son una de esas («quimcia», «hroas», «exmaen»), bien escritas. Con una errata, o dos si es larga, y la
    misma primera letra (o las dos primeras al revés). */
export function corregir(t, palabras) {
  return t.replace(/[a-z]{4,}/g, (mal) => {
    if (palabras.includes(mal) || BIEN_ESCRITAS.has(mal)
      || (mal.length >= 6 && palabras.some((b) => b.length >= 6 && (b.startsWith(mal) || mal.startsWith(b))))) {
      return mal; // «sedimentador» no es una errata de «sedimentadores»
    }
    const tope = mal.length >= 8 ? 2 : 1;
    let mejor = mal, erratas = 9;
    for (const b of palabras) {
      if (Math.abs(b.length - mal.length) > tope || (b[0] !== mal[0] && b.slice(0, 2) !== mal[1] + mal[0])) continue;
      const n = teclas(mal, b);
      if (n <= (b.length >= 8 ? tope : 1) && n < erratas) [mejor, erratas] = [b, n];
    }
    return mejor;
  });
}

/** «de 10 a 14 y de 16 a 20» → «480 minutos» */
function franjas(t) {
  const trozos = [];
  let ultimo = 0, total = 0;
  for (const m of todas(FRANJA, t)) {
    const inicio = m[1] * 60 + +(m[2] ?? 0), fin = m[3] * 60 + +(m[4] ?? 0), entre = t.slice(ultimo, m.index);
    if (total && /^(?:[ ,y]|(?:por|de) la (?:tarde|noche))*$/.test(entre)) trozos.pop(); // otra franja de los mismos días: se suman
    else {
      trozos.push(entre);
      total = 0;
    }
    total += fin > inicio ? fin - inicio : fin + 720 - inicio;
    trozos.push(`${total} minutos`);
    ultimo = m.index + m[0].length;
  }
  return trozos.join("") + t.slice(ultimo);
}

const LAS_FECHAS = re`\b(?:el|del|al|dia|${PIEZA}) ?\d+(?:/\d+| de (?:${MES}))?|\d+ (?:dias|semanas?)`;

/** Los minutos de un trozo: 0 si es de descanso, y aunque no diga «horas»: «los findes 5». Ni las fechas ni los temas cuentan. */
function tiempoDe(trozo) {
  if (hay(DESCANSO, trozo)) return 0;
  const minutos = minutosDe(trozo);
  if (minutos !== null) return minutos;
  const m = /\b(\d{1,2}(?:[.,]5)?)\b/.exec(trozo.replace(LAS_FECHAS, "")), horas = m ? parseFloat(m[1].replace(",", ".")) : 0;
  return horas > 0 && horas <= 14 ? Math.trunc(horas * 60) : null;
}

const HASTA_O_DESDE = re`\bhasta\b|\b${EMPIEZO}\b`;

/** De qué días habla: una fecha o, si va por semanas («los findes», «entre semana»), los días de la semana (0, lunes). */
function deQueDias(trozo, porSemanas, hoy) {
  if (hay(FINDE, trozo)) return [5, 6];
  if (hay(ENTRE_SEMANA, trozo)) return [0, 1, 2, 3, 4];
  if (hay(HASTA_O_DESDE, trozo)) return [];
  const semana = SEMANA.map((_, n) => n).filter((n) => porSemanas && new RegExp(`\\b${SEMANA[n]}s?\\b`).test(trozo));
  return semana.length ? semana : [diaDe(trozo, hoy)].filter(Boolean);
}

const SOLO_ESO = re`\b(?:solo|solamente|nada mas que)\b`, FIN_DICHO = re`\bhasta\b|\d (?:dias|semanas?)\b`;
const HASTA_EL_TEMA = re`\bhasta el ${PIEZA} ?\d`, HASTA_EL_EXAMEN = re`\bhasta (?:el |dia |del )*examen (?:de )?(?:la )?(.*)`;
const DEL_AL = re`\bdel (?:dia )?(${DIA}) (?:al|hasta el) (?:dia )?(${DIA})(?! ?(?:h\b|horas?|min))`;
const DESDE = re`\b${EMPIEZO}(?: el)? (?:dia )?(${DIA})`;

/** Lo que `leerUna` no ve: «hasta el tema 5» y nada más, «solo destilación», «hasta el examen de» otra asignatura, desde qué día
    y de qué días es cada tiempo que dice. */
function yMas(t, d, hoy, examen) {
  if (hay(HASTA_EL_TEMA, t) && !d.a && d.de) {
    d.a = d.de;
    delete d.de;
  } else if (d.de && !d.a && !d.que && hay(SOLO_ESO, t)) d.a = d.de;
  let finDicho = hay(FIN_DICHO, t);
  const delExamen = busca(HASTA_EL_EXAMEN, t);
  const otra = delExamen && Object.keys(ASIGNATURA).find((s) => busca(ASIGNATURA[s], delExamen[1])?.index === 0);
  if (otra && examen(otra)) d.hasta = mas(examen(otra), -1);
  const entre = busca(DEL_AL, t), desde = busca(DESDE, t);
  if (entre) {
    d.desde = diaDe(`el ${entre[1]}`, hoy) ?? hoy;
    d.hasta = diaDe(`el ${entre[2]}`, d.desde) ?? d.desde;
    finDicho = true;
  } else if (desde) d.desde = diaDe(`el ${desde[1]}`, hoy) ?? hoy;

  const tiempos = new Map(), porSemanas = hay(CADA_SEMANA, t); // {día, día de la semana o null (los demás): minutos}
  let esperan = new Set();
  for (const trozo of t.split(/[,;.](?!\d)| y (?!media)/)) {
    const minutos = tiempoDe(trozo);
    for (const x of deQueDias(trozo, porSemanas, hoy)) esperan.add(x);
    if (minutos === null) continue;
    if (hay(AL_DIA, trozo) && minutos && ![...esperan].some(Number.isInteger)) {
      esperan = new Set(); // «hoy empiezo química, 4 horas al día»: no son solo las de hoy
    }
    for (const x of esperan.size ? esperan : [null]) if ((x !== null || minutos) && !tiempos.has(x)) tiempos.set(x, minutos);
    esperan = new Set();
  }
  d.dias = Object.fromEntries([...tiempos].filter(([x]) => typeof x === "string"));
  d.semana = Object.fromEntries([...tiempos].filter(([x]) => typeof x === "number"));
  delete d.minutos;
  if (tiempos.has(null)) d.minutos = tiempos.get(null);
  if (!finDicho) delete d.hasta; // «mañana descanso» no es hasta mañana
  return d;
}

export const diceAlgo = (d) => Object.entries(d).some(([campo, x]) => campo !== "sigla" && (typeof x !== "object" || Object.keys(x).length > 0));

/** Hasta qué día llega lo que ha dicho: «hoy 2 horas y mañana 3» es hasta mañana. */
export const fin = (d) => d.hasta ?? Object.keys(d.dias).filter((x) => d.dias[x]).sort().at(-1) ?? null;

/** El día en que empieza lo que va detrás. El del examen no se estudia otra cosa. */
export const detras = (acaba, examen) => mas(acaba, examen && mas(acaba, 1) === examen ? 2 : 1);

const DEL_EXAMEN_DE = re`\bhasta (?:el |dia |del )*examen (?:de )?(?:la )?$`;

/** Todo lo que cuenta, un elemento por asignatura: {sigla, que, de, a, desde, hasta, minutos, dias: {día: minutos}, semana: {día de
    la semana: minutos}}; en `dias` y `semana`, 0 es descanso. `luego`, si empieza diciendo que va detrás («y luego automática…»), y
    `tras`, detrás de cuál («después de química, automática…»). Si no nombra ninguna es de `sigla` y, sin ella, va uno sin `sigla`; y
    si dice algo antes de «y luego automática…», eso también es de `sigla` (con `ya`: es sobre el plan que tenga). Con varias, cada una
    lleva lo suyo, y lo que solo se dice una vez vale para todas. `examen(sigla)`: el día de su examen. */
export function todo(texto, hoy, temas, examen = () => null, sigla = "") {
  const palabras = [...CLAVE, ...new Set(Object.values(temas).flatMap((x) => x.lista).flatMap((x) => plano(x.nombre).match(/[a-z]{7,}/g) ?? []))];
  let t = plano(corregir(plano(texto.trim().replace(/\s*\n\s*/g, ", ")), palabras));
  for (const [asi, mejor] of COMO_LO_DICE) t = t.replace(asi, mejor);
  t = franjas(t);
  let donde = [];
  const tras = [], nombradas = menciones(t, temas);
  nombradas.forEach(([n, s], k) => {
    const m = busca(TRAS, t.slice(0, n)), entre = k + 1 < nombradas.length ? t.slice(n, nombradas[k + 1][0]) : "hasta";
    // «después de química, automática»: la química solo dice cuándo empieza la otra. «Cuando acabe, automática 6 horas», no
    if (m && (!m[1] || (!/\bhasta\b/.test(entre) && minutosDe(entre) === null))) tras.push([n, s]);
    else if (!hay(DEL_EXAMEN_DE, t.slice(0, n))) donde.push([n, s]);
  });
  const deLaQueHabla = !donde.length && sigla && !tras.some(([, s]) => s === sigla);
  if (deLaQueHabla) donde = [[t.length, sigla]];
  const detrasDe = (s) => ({ tras: s, ...(examen(s) ? { desde: mas(examen(s), 1) } : {}) });
  if (!donde.length) {
    return [{ ...yMas(t, leerUna(t, undefined, hoy, temas, examen), hoy, examen), ...(tras.length ? detrasDe(tras[0][1]) : {}) }];
  }

  const luego = deLaQueHabla ? null : busca(DETRAS, t, 0, donde[0][0]), delante = luego && t.slice(0, luego.index);
  const suyo = luego && sigla && ![...donde, ...tras].some(([, s]) => s === sigla)
    ? yMas(delante, leerUna(delante, sigla, hoy, temas, examen), hoy, examen) : {}, ya = diceAlgo(suyo) ? { ...suyo, ya: true } : null;
  const cortes = [ya ? luego.index : 0], frases = [0, ...todas(FRASE, t).map((m) => m.index + m[0].length)];
  for (let k = 1; k < donde.length; k++) {
    const principio = Math.max(...frases.filter((x) => x <= donde[k][0]));
    cortes.push(principio > donde[k - 1][0] ? principio : donde[k][0]);
  }
  const lista = donde.map(([n, s], k) => {
    const trozo = t.slice(cortes[k], cortes[k + 1]), otra = tras.find(([x]) => cortes[k] <= x && x <= n)?.[1];
    return { ...(otra ? detrasDe(otra) : {}), ...yMas(trozo, leerUna(trozo, s, hoy, temas, examen), hoy, examen) };
  });
  const [d] = lista;
  if (ya?.minutos !== undefined && d.minutos === undefined && !Object.keys(d.semana).length && !fin({ dias: d.dias })) d.minutos = ya.minutos;
  compartir(t, donde, lista, examen);
  if (luego && !d.desde) Object.assign(d, ya ? detrasDe(sigla) : { luego: true });
  return ya ? [ya, ...lista] : lista;
}

/** Con varias asignaturas: lo que solo se dice una vez, para todas, y cuáles van detrás de la anterior. Van detrás si dice «luego»
    o si acaban más tarde; si no, a la vez, y el tiempo de cada día se reparte entre ellas. */
function compartir(t, donde, lista, examen) {
  if (lista.length < 2) return;
  const fines = lista.map(fin);
  lista.forEach((d, n) => {
    const otro = [...fines.slice(n + 1), ...fines.slice(0, n).reverse()].find(Boolean);
    if (fines[n]) return;
    if (t.includes("examen") && examen(d.sigla)) d.hasta = mas(examen(d.sigla), -1); // «química, automática y SIF hasta los exámenes»: cada una, el suyo
    else if (otro) d.hasta = otro;
  });
  const juntas = [[lista[0]]];
  lista.slice(1).forEach((d, k) => {
    const antes = lista[k], cadaUnaLoSuyo = !fines[k + 1] && d.minutos !== undefined && antes.minutos !== undefined; // «química 3 horas y automática 1»
    const acaba = fin(antes), despues = busca(DETRAS, t, donde[k][0], donde[k + 1][0]) !== null;
    if (!d.desde && acaba && !hay(A_LA_VEZ, t) && (despues || (fin(d) && fin(d) > acaba && !cadaUnaLoSuyo))) {
      d.desde = detras(acaba, examen(antes.sigla));
    }
    if (d.desde && d.desde !== antes.desde) juntas.push([d]);
    else juntas.at(-1).push(d);
  });
  let general = lista.find((d) => d.minutos !== undefined)?.minutos;
  for (const grupo of juntas) {
    const dichos = grupo.map((d) => d.minutos).filter((m) => m !== undefined);
    general = dichos.length ? dichos[0] : general;
    const entre = /\bcada (?:1|asignatura)\b/.test(t) ? 1 : grupo.length;
    for (const d of grupo) {
      if (general && dichos.length < 2 && (d.minutos !== undefined || (!Object.keys(d.semana).length && (d.hasta || !fin(d))))) {
        d.minutos = Math.max(10, Math.floor((Math.floor(general / entre) + 2) / 5) * 5);
      }
    }
  }
  const descansos = Object.fromEntries(lista.flatMap((d) => Object.entries(d.dias).filter(([, m]) => !m)));
  for (const d of lista) d.dias = { ...descansos, ...d.dias };
}
