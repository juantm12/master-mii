// El plan, igual en el iPhone y en el PC: lo que haces en uno sale en el otro. Las cuentas son las de plan/compartido.py, función a
// función (lo comprueba pruebas/test_compartido.py), y allí está explicado qué es cada cosa del archivo.
// Viaja por `mi-plan`, un repositorio privado que no tiene nada más, con una clave que puede escribir pero que no llega ni al programa
// del PC ni a tus datos. Mientras no la pegues, aquí sale el plan que manda el PC cada mañana, y lo que haces se queda aquí (datos.js).
import { POR_SIGLA } from "./componentes.js";
import { Fallo, guardarMio, juntarEncargos, mio as loMio } from "./datos.js";
import { QUE } from "./encargos.js";
import { iso } from "./fechas.js";

const REPOSITORIO = "https://api.github.com/repos/juantm12/mi-plan", ARCHIVO = "/contents/plan.json", VERSION = 1;
const CLAVE = "mii.clave_plan", PLAN = "mii.plan"; // en el iPhone: la clave, y las cosas con sus horas
const PATRON = /^github_pat_\w{20,}$/;
const DIA = 864e5, PASADO = 15 * DIA, OLVIDO = 60 * DIA; // lo que se guarda un plan que ya acabó, y lo que se recuerda que algo se quitó
const INTENTOS = 6; // si escriben los dos a la vez

/** Para crear la clave: el formulario de GitHub, con todo relleno menos el repositorio, que no deja. */
export const CREAR_CLAVE = "https://github.com/settings/personal-access-tokens/new?name=M%C3%A1ster%20MII%20iPhone%2C%20el%20plan"
  + "&description=Leer%20y%20escribir%20el%20plan%2C%20y%20nada%20m%C3%A1s&expires_in=366&contents=write";

// ---- Qué es cada cosa

const esObjeto = (x) => typeof x === "object" && x !== null && !Array.isArray(x);
const esTexto = (x, largo = 1000) => typeof x === "string" && x !== "" && [...x].length <= largo;
const esNumero = (x, de, a) => Number.isInteger(x) && de <= x && x <= a;
const esDia = (x) => typeof x === "string" && /^2\d{3}-\d{2}-\d{2}$/.test(x) && iso(new Date(+x.slice(0, 4), x.slice(5, 7) - 1, +x.slice(8))) === x;
const todos = (lista, vale) => Array.isArray(lista) && lista.every((x) => vale(x));

const tareaBuena = (t) => esObjeto(t) && esTexto(t.titulo) && esTexto(t.tipo) && esNumero(t.minutos, 1, 1440) && (t.tema == null || esTexto(t.tema))
  && (t.peso == null || typeof t.peso === "number") && (t.motivo === undefined || typeof t.motivo === "string") && (t.dia == null || esDia(t.dia))
  && (t.hora == null || esNumero(t.hora, 0, 3000));

const ratoBueno = (x) => Array.isArray(x) && x.length === 2 && esNumero(x[0], 0, 3000) && esNumero(x[1], 0, 3000) && x[0] < x[1];

/** Si tiene todo lo que usan las cuentas: lo puede haber escrito otro, y un plan roto no puede tumbar Hoy. */
function planBueno(p, id) {
  const m = /^(\d{4}-\d{2}-\d{2})T([01]\d|2[0-3]):[0-5]\d:[0-5]\d (\w+)$/.exec(id);
  if (!m || !esDia(m[1]) || !esObjeto(p) || p.id !== id || p.sigla !== m[3] || !Object.hasOwn(POR_SIGLA, m[3])) return false;
  const { minutos, franjas = {}, pedido = { temas: [], fuera: [], solo: false }, sobran = 0, que = "todo" } = p;
  if (!esObjeto(minutos) || !Object.entries(minutos).every(([d, n]) => esDia(d) && esNumero(n, 0, 1440))) return false;
  const dias = Object.keys(minutos).sort();
  return dias.length > 0 && p.desde === dias[0] && p.hasta === dias.at(-1) && esTexto(p.de) && esTexto(p.a)
    && todos(p.tareas, tareaBuena) && p.tareas.length <= 1000 && todos(p.fuera, (x) => esTexto(x)) && esNumero(sobran, 0, 10000)
    && QUE.some(([q]) => q === que)
    && esObjeto(franjas) && Object.entries(franjas).every(([d, f]) => d in minutos && todos(f, ratoBueno))
    && esObjeto(pedido) && typeof pedido.solo === "boolean" && ["temas", "fuera"].every((x) => todos(pedido[x], (y) => esTexto(y)));
}

/** «hecha|2026-12-31T19:08:07 AyC|Ejercicio 3» → sus tres partes; el título puede llevar más barras */
function partes(clave) {
  const [tipo, de, ...titulo] = clave.split("|");
  return titulo.length ? [tipo, de, titulo.join("|")] : de === undefined ? [tipo] : [tipo, de];
}

/** Si es algo que esta versión entiende. Lo que no, se deja como está: puede ser de una más nueva. */
export function sirve(clave, valor) {
  const [tipo, ...resto] = partes(clave);
  if (tipo === "plan") return resto.length === 1 && (valor === null || planBueno(valor, resto[0]));
  return ["hecha", "hecho"].includes(tipo) && resto.length === 2 && (tipo === "hecha" || Object.hasOwn(POR_SIGLA, resto[0]))
    && (valor === null || esDia(valor));
}

// ---- Las cuentas

const filtrar = (cosas, vale) => Object.fromEntries(Object.entries(cosas).filter(([c, x]) => vale(c, x)));

/** Los planes y lo hecho, cosa a cosa y sin horas. */
export function llano(planes, hechos) {
  const cosas = {};
  for (const { hechas, ...e } of planes) {
    cosas[`plan|${e.id}`] = e;
    for (const [titulo, dia] of Object.entries(hechas)) cosas[`hecha|${e.id}|${titulo}`] = dia;
  }
  for (const [sigla, suyos] of Object.entries(hechos)) {
    for (const [titulo, dia] of Object.entries(suyos)) cosas[`hecho|${sigla}|${titulo}`] = dia;
  }
  return filtrar(cosas, (c, v) => v !== null && sirve(c, v));
}

/** Lo que hay ahora, sin horas: lo que se entiende y no está quitado. Lo hecho de un plan, si el plan se entiende. */
export function puestas(cosas) {
  const hay = Object.fromEntries(Object.entries(cosas).filter(([c, [, v]]) => v !== null && sirve(c, v)).map(([c, [, v]]) => [c, v]));
  return filtrar(hay, (c) => !c.startsWith("hecha|") || `plan|${partes(c)[1]}` in hay);
}

/** El JSON de Python con las claves en orden y sin tildes: los dos comparan lo mismo. */
const orden = (valor) => JSON.stringify(valor ?? null, (_, x) => (esObjeto(x)
  ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1))) : x))
  .replace(/[\u007f-\uffff]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`);
export const igual = (a, b) => a === b || orden(a) === orden(b);

/** La hora de algo que ya estaba cuando se empezó a juntar: la de un plan va en su nombre; la de algo hecho, la de su día. */
const nacio = (clave, valor, ahora) => Math.min(ahora, new Date(clave.startsWith("plan|") ? clave.slice(5, 24) : `${valor}T00:00:00`).getTime());

/** Las cosas, con lo que ha cambiado aquí (`tengo`) desde la última vez. La primera, cuando aún no hay (null), cada una lleva la hora que
    le toca: así no le gana a lo que el otro haya cambiado después. */
export function apuntar(cosas, tengo, ahora) {
  const salida = { ...cosas };
  for (const clave of Object.keys({ ...puestas(salida), ...tengo })) { // lo que no entiende no es que se haya quitado: se queda como está
    const [hora, antes] = salida[clave] ?? [0, null], valor = tengo[clave] ?? null;
    if (!igual(valor, antes)) salida[clave] = [cosas ? Math.max(ahora, hora + 1) : nacio(clave, valor, ahora), valor];
  }
  return salida;
}

/** De cada cosa, lo último que se hizo. Si son de la misma milésima, los dos eligen la misma. */
export function juntar(unas, otras) {
  const salida = { ...unas };
  for (const [clave, [hora, valor]] of Object.entries(otras)) {
    const suya = salida[clave];
    if (!suya || hora > suya[0] || (hora === suya[0] && orden(valor) > orden(suya[1]))) salida[clave] = [hora, valor];
  }
  return salida;
}

/** Lo que hace falta. De los planes de una asignatura que se pisan vale el último que se hizo, como al guardarlo; los que acabaron hace
    tiempo se van, con lo suyo, y lo quitado se olvida al cabo de dos meses. Y si uno marca un ejercicio sin saber que el otro ya tenía un
    plan nuevo con él, en ese plan también queda marcado. */
export function limpiar(cosas, ahora) {
  const salida = { ...cosas };
  const planes = Object.entries(cosas).filter(([c, [, v]]) => c.startsWith("plan|") && v !== null && sirve(c, v)).map(([c, [, v]]) => [c, v]);
  for (const [clave, e] of planes) {
    const luego = planes.filter(([, x]) => x.sigla === e.sigla && x.id > e.id && x.desde <= e.hasta && e.desde <= x.hasta).map(([c]) => c);
    if (luego.length) salida[clave] = [Math.max(...[clave, ...luego].map((c) => cosas[c][0])), null];
    else if (Date.parse(e.hasta) < ahora - PASADO) delete salida[clave];
  }
  const vivos = planes.filter(([c]) => (salida[c]?.[1] ?? null) !== null).map(([c, e]) => [e, nacio(c, e, ahora), new Set(e.tareas.map((t) => t.titulo))]);
  for (const [clave, [hora, dia]] of Object.entries(salida)) {
    if (!clave.startsWith("hecho|") || !sirve(clave, dia)) continue;
    const [, sigla, titulo] = partes(clave);
    for (const [e, suNacio, titulos] of vivos) {
      const suya = `hecha|${e.id}|${titulo}`, [deAntes, antes] = salida[suya] ?? [suNacio, null];
      if (e.sigla === sigla && titulos.has(titulo) && hora > Math.max(deAntes, suNacio) && dia !== antes) salida[suya] = [hora, dia];
    }
  }
  return filtrar(salida, (clave, [hora, valor]) => {
    if (clave.startsWith("hecha|") && sirve(clave, null)) return (salida[`plan|${partes(clave)[1]}`]?.[1] ?? null) !== null; // de un plan que está
    return !(valor === null && hora < ahora - OLVIDO && sirve(clave, null));
  });
}

/** Las cosas de un archivo. Lo que no tenga la forma de siempre no se coge. */
export function abrir(texto) {
  const datos = JSON.parse(texto);
  if (!esObjeto(datos) || datos.version !== VERSION || !esObjeto(datos.cosas)) throw new Fallo("El plan de GitHub es de otra versión de la app");
  return filtrar(datos.cosas, (c, x) => /^[a-z]+\|/.test(c) && Array.isArray(x) && x.length === 2 && esNumero(x[0], 0, Number.MAX_SAFE_INTEGER));
}

const cerrar = (cosas, ahora) => JSON.stringify({ version: VERSION,
  ultimo: { desde: "iPhone", cuando: `${iso(ahora)}T${ahora.toTimeString().slice(0, 8)}` }, cosas });

// ---- En el iPhone: lo de aquí (datos.js, `mio`) y las cosas con sus horas, que siempre dicen lo mismo

const leerCaja = () => { try { return JSON.parse(localStorage.getItem(PLAN)); } catch { return null; } };

export const hayClave = () => localStorage.getItem(CLAVE) !== null;
/** Cuándo se juntaron por última vez, en milisegundos (o null). */
export const juntado = () => leerCaja()?.juntado ?? null;
export let fallo = ""; // por qué no se han podido juntar la última vez

/** Le pone hora a lo que ha cambiado aquí y añade lo que ha llegado del PC. Devuelve todas las cosas, que es lo que hay que mandar, y si lo
    que venía de fuera ha cambiado algo de aquí: otros planes (`planes`) o solo algo hecho o sin hacer (`algo`). */
function alDia(llega = null) {
  const ahora = Date.now(), caja = leerCaja(), { encargos, hechos } = loMio(), tengo = llano(encargos, hechos);
  const cosas = limpiar(juntar(apuntar(caja?.cosas ?? null, tengo, ahora), llega ?? {}), ahora), hay = puestas(cosas);
  const cambian = Object.keys({ ...tengo, ...hay }).filter((c) => !igual(hay[c], tengo[c])).sort();
  if (cambian.length) {
    const planes = new Map(encargos.map((e) => [e.id, e]));
    for (const clave of cambian.filter((c) => c.startsWith("plan|"))) {
      const id = clave.slice(5), viejo = planes.get(id);
      planes.delete(id);
      if (clave in hay) planes.set(id, { ...hay[clave], hechas: viejo?.hechas ?? {} });
    }
    for (const clave of cambian.filter((c) => c.startsWith("hecha|"))) {
      const [, id, titulo] = partes(clave), { hechas } = planes.get(id) ?? { hechas: {} };
      if (clave in hay) hechas[titulo] = hay[clave];
      else delete hechas[titulo];
    }
    guardarMio({ encargos: [...planes.values()] });
  }
  // lo hecho, también con lo que está sin hacer: manda sobre lo que dijera el PC por la mañana
  for (const [clave, [, dia]] of Object.entries(cosas)) {
    const [tipo, sigla, titulo] = partes(clave);
    if (tipo === "hecho" && sirve(clave, dia)) hechos[sigla] = { ...hechos[sigla], [titulo]: dia };
  }
  guardarMio({ hechos });
  localStorage.setItem(PLAN, JSON.stringify({ cosas, juntado: llega ? ahora : caja?.juntado ?? null }));
  return { cosas, algo: cambian.length > 0, planes: cambian.some((c) => c.startsWith("plan|")) };
}

/** Lo que hay la primera vez: los planes de aquí y los que llegaron del PC, con lo que has hecho en ellos, y lo que habías quitado. */
function primera(pc) {
  const { encargos, hechos, quitados, avance } = loMio(), ahora = Date.now(), mios = juntarEncargos(pc, { encargos, quitados, avance });
  const cosas = apuntar(null, llano(mios, hechos), ahora), sinHacer = (de) => Object.entries(de).filter(([, dia]) => !dia).map(([titulo]) => titulo);
  for (const clave of [...quitados.map((id) => `plan|${id}`), ...Object.entries(avance).flatMap(([id, x]) => sinHacer(x).map((t) => `hecha|${id}|${t}`)),
    ...Object.entries(hechos).flatMap(([s, x]) => sinHacer(x).map((t) => `hecho|${s}|${t}`))]) {
    if (sirve(clave, null) && !(clave in cosas)) cosas[clave] = [ahora, null];
  }
  return { mios, cosas };
}

// ---- Con GitHub

async function pedir(ruta, clave, mas = {}) {
  let r;
  try {
    r = await fetch(REPOSITORIO + ruta, { cache: "no-store", headers: { Authorization: `Bearer ${clave}`, Accept: "application/vnd.github+json" }, ...mas });
  } catch { throw new Fallo("Sin conexión"); }
  if (r.status === 401) throw new Fallo("La clave del plan no vale o ha caducado");
  if (r.status === 429 || (r.status === 403 && (r.headers.get("retry-after") || r.headers.get("x-ratelimit-remaining") === "0"))) {
    throw new Fallo("GitHub pide esperar un rato");
  }
  if (r.status >= 500) throw new Fallo(`GitHub no responde bien (${r.status})`);
  return r;
}

async function leer(clave) {
  const r = await pedir(ARCHIVO, clave);
  if (r.status === 404) return { fuera: {}, sha: undefined }; // aún no hay nada
  if (!r.ok) throw new Fallo(`GitHub no responde bien (${r.status})`);
  const { content, sha } = await r.json();
  return { fuera: abrir(new TextDecoder().decode(Uint8Array.from(atob(content.replace(/\s/g, "")), (c) => c.charCodeAt(0)))), sha };
}

/** Lo deja en GitHub, si nadie ha escrito desde que se leyó esa versión. Si no, false: hay que volver a leer. */
async function escribir(cosas, sha, clave) {
  const content = btoa(Array.from(new TextEncoder().encode(cerrar(cosas, new Date())), (b) => String.fromCharCode(b)).join(""));
  const r = await pedir(ARCHIVO, clave, { method: "PUT", body: JSON.stringify({ message: "Desde el iPhone", content, sha }) });
  if ([409, 422].includes(r.status)) return false;
  if ([403, 404].includes(r.status)) throw new Fallo("Esta clave no deja escribir: en «Contents» tiene que poner «Read and write»");
  if (!r.ok) throw new Fallo(`GitHub no responde bien (${r.status})`);
  return true;
}

/** Junta lo de aquí con lo que hay en GitHub, lo deja allí y lo devuelve. `siempre`: escribe aunque no cambie nada, para ver si deja. */
async function intercambiar(cosas, clave, siempre = false) {
  for (let intento = 0; intento < INTENTOS; intento += 1) {
    if (intento) await new Promise((sigue) => setTimeout(sigue, 300 + Math.random() * 1200)); // que no vuelvan a chocar
    const { fuera, sha } = await leer(clave), juntas = limpiar(juntar(fuera, cosas), Date.now());
    if ((!siempre && igual(juntas, fuera)) || await escribir(juntas, sha, clave)) return juntas;
  }
  throw new Fallo("El PC no deja de escribir");
}

let viaje = null, otro = false;

/** Junta los dos planes. Si ya está en ello, al acabar va otra vez, con lo último. Devuelve si ha cambiado algo de aquí ({algo, planes}). */
export function sincronizar() {
  if (viaje) {
    otro = true;
    return viaje;
  }
  const clave = localStorage.getItem(CLAVE), cambia = { algo: false, planes: false };
  viaje = (async () => {
    try {
      do {
        otro = false;
        const llega = await intercambiar(alDia().cosas, clave);
        if (localStorage.getItem(CLAVE) !== clave) break; // mientras tanto la has quitado
        const { algo, planes } = alDia(llega);
        Object.assign(cambia, { algo: cambia.algo || algo, planes: cambia.planes || planes });
        fallo = "";
      } while (otro);
    } catch (error) {
      fallo = error instanceof Fallo ? error.message : "El plan de GitHub no se entiende"; // lo de aquí está guardado: se manda a la próxima
    } finally { viaje = null; }
    return cambia;
  })();
  return viaje;
}

/** Lo que acabas de hacer, con su hora. Se manda después, con `sincronizar`. */
export const apuntarLoMio = () => { alDia(); };

/** Prueba la clave y solo se la queda si deja leer y escribir. `pc`: lo último que mandó el PC. */
export async function conectar(nueva, pc) {
  const clave = nueva.trim(), yaEstaba = leerCaja() !== null;
  if (!PATRON.test(clave)) throw new Fallo("Eso no parece la clave: empieza por «github_pat_»");
  const r = await pedir("", clave);
  if (r.status === 404 || r.status === 403) throw new Fallo("La clave no llega a «mi-plan»: revisa que lo hayas elegido en «Repository access»");
  if (!r.ok) throw new Fallo(`GitHub no responde bien (${r.status})`);
  if ((await r.json()).private !== true) throw new Fallo("«mi-plan» no es privado, así que no se manda nada");
  const { mios, cosas } = yaEstaba ? alDia() : primera(pc);
  const llega = await intercambiar(cosas, clave, true);
  localStorage.setItem(CLAVE, clave);
  if (!yaEstaba) {
    guardarMio({ compartido: true, encargos: mios, avance: {}, quitados: [] });
    localStorage.setItem(PLAN, JSON.stringify({ cosas, juntado: null }));
  }
  alDia(llega);
  fallo = "";
}

/** Cada uno por su lado otra vez: aquí se queda lo que hay. Los que ya se conocían del PC no vuelven a salir por el camino de antes. */
export function separar() {
  const conocidos = Object.keys(leerCaja()?.cosas ?? {}).filter((c) => c.startsWith("plan|")).map((c) => c.slice(5));
  olvidar();
  guardarMio({ compartido: false, quitados: conocidos });
}

export function olvidar() {
  for (const caja of [CLAVE, PLAN]) localStorage.removeItem(caja);
  fallo = "";
}
