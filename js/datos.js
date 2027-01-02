// Los datos de verdad. Están en el repositorio PRIVADO de GitHub y los lee este iPhone con una clave de solo lectura
// que se pega una vez. La clave y la última copia se guardan solo en este iPhone; esta página pública no lleva nada.
//   datos-iphone/datos.json   lo del PC: calendario, horario, plan, novedades y la lista de lo que hay en tus carpetas (movil/exportar.py)
//   movil/novedades.json      lo del escaneo de cada mañana en la nube, si está
// y, sueltos, los archivos de tus carpetas y lo que pone cada uno (movil/archivos.py): se baja el que abres o el que pide leer la IA del plan.
import { DIAS_PLAZOS, GRUPOS } from "../generado/escritorio.js";
import { sustituidos } from "./encargos.js";
import { diasEntre, iso, leer, masDias } from "./fechas.js";

const REPOSITORIO = "https://api.github.com/repos/juantm12/asistente-master/";
const CLAVE = "mii.clave", COPIA = "mii.copia", MIO = "mii.mio", GUARDADOS = "mii.guardados";
const ABIERTOS = "mii-archivos", CABEN = 300e6; // los últimos archivos que has abierto se quedan en el iPhone, hasta 300 MB
const PATRON = /^github_pat_\w{20,}$/;

/** Para crear la clave: el formulario de GitHub, con todo relleno menos el repositorio, que no deja. */
export const CREAR_CLAVE = "https://github.com/settings/personal-access-tokens/new?name=M%C3%A1ster%20MII%20iPhone"
  + "&description=Solo%20lectura%2C%20para%20la%20app%20del%20iPhone&expires_in=366&contents=read";

const abrir = (caja, si_no) => { try { return JSON.parse(localStorage.getItem(caja)) ?? si_no; } catch { return si_no; } };
const guardar = (caja, valor) => localStorage.setItem(caja, JSON.stringify(valor));

export const hayClave = () => localStorage.getItem(CLAVE) !== null;
export const copia = () => abrir(COPIA, null);
/** Lo que marcas en el iPhone (tareas hechas, novedades vistas, tu horario, tus planes y los avisos de tus listas que ya has leído). Con el plan conectado con el PC (`compartido`,
    en compartido.js), en `encargos` y en `hechos` está lo de los dos. Sin conectar, lo tuyo se queda aquí, y de los planes que
    vienen del PC se guarda lo que has hecho en ellos (`avance`) y los que has quitado o cambiado (`quitados`).
    `hechos`: {sigla: {ejercicio: día}}, lo que ya has hecho de tu lista, para que otro plan no lo repita. */
export const mio = () => ({ hechas: {}, vistas: [], minutos: null, escenario: null, encargos: [], avance: {}, quitados: [],
  hechos: {}, automatico: null, compartido: false, listas: {}, ...abrir(MIO, {}) });
export const guardarMio = (cambios) => guardar(MIO, { ...mio(), ...cambios });

export function olvidar() {
  for (const caja of Object.keys(localStorage)) if (/^mii\.(clave|copia|mio|guardados|visor)/.test(caja)) localStorage.removeItem(caja);
  globalThis.caches?.delete(ABIERTOS);
}

export class Fallo extends Error {}

async function pedir(que, clave, leer, alto = undefined) {
  let r;
  try {
    r = await fetch(`${REPOSITORIO}${que}`, { cache: "no-store", signal: alto,
      headers: { Authorization: `Bearer ${clave}`, Accept: "application/vnd.github.raw+json" } });
  } catch { throw new Fallo("Sin conexión"); }
  if (r.status === 401) throw new Fallo("La clave no vale o ha caducado");
  if (r.status === 404) return null;
  if (!r.ok) throw new Fallo(`GitHub no responde bien (${r.status})`);
  try { return await leer(r); } catch { throw new Fallo("Los datos han llegado a medias"); }
}
const json = (r) => r.json();

const textos = new Map(); // los que ya se han bajado
/** Lo que pone un documento de tus carpetas («» si no está o aún no ha subido). `sha`: el nombre con el que está en GitHub. */
export async function texto({ texto: sha }) {
  if (!sha) return "";
  if (!textos.has(sha)) textos.set(sha, await pedir(`git/blobs/${sha}`, localStorage.getItem(CLAVE), (r) => r.text()) ?? "");
  return textos.get(sha);
}

/** Un archivo de tus carpetas, entero: si ya lo habías abierto, de lo guardado en el iPhone; si no, de GitHub, diciendo cuánto lleva (de 0 a
    1). Con `alto` se corta a medias. */
export async function archivo([sha, pesa], avance = () => {}, alto = undefined) {
  const caja = await globalThis.caches?.open(ABIERTOS).catch(() => null), url = `${REPOSITORIO}git/blobs/${sha}`;
  const apuntar = async () => {
    const lista = [[sha, pesa], ...abrir(GUARDADOS, []).filter(([otro]) => otro !== sha)];
    let ocupan = 0;
    const caben = lista.filter(([, suyo], n) => (ocupan += suyo) <= CABEN || !n);
    for (const [otro] of lista.filter((x) => !caben.includes(x))) await caja.delete(`${REPOSITORIO}git/blobs/${otro}`);
    guardar(GUARDADOS, caben);
  };
  const guardado = await caja?.match(url);
  if (guardado) { await apuntar(); return guardado.blob(); }
  const llega = await pedir(`git/blobs/${sha}`, localStorage.getItem(CLAVE), async (r) => {
    const lector = r.body.getReader(), trozos = [];
    for (let van = 0, x = await lector.read(); !x.done; x = await lector.read()) {
      trozos.push(x.value);
      avance(Math.min(1, (van += x.value.length) / pesa));
    }
    return new Blob(trozos);
  }, alto);
  if (!llega) throw new Fallo("Ese archivo ya no está: dale a «Actualizar», en «Más»");
  if (caja) await caja.put(url, new Response(llega)).then(apuntar).catch(() => {});
  return llega;
}

/** Un PC sin poner al día no manda los temas, o los manda sin las listas de ejercicios: valen los de la última vez. */
const atrasados = (temas, antes) => Boolean(antes) && (!temas || (Object.values(antes).some((t) => t.nota)
  && !Object.values(temas).some((t) => "nota" in t)));

/** Trae lo último y lo guarda. Con `nueva`, prueba esa clave y solo se la queda si funciona. */
export async function traer(nueva = null) {
  const clave = nueva === null ? localStorage.getItem(CLAVE) : nueva.trim();
  if (!PATRON.test(clave ?? "")) throw new Fallo("Eso no parece la clave: empieza por «github_pat_»");
  const [pc, nube] = await Promise.all([pedir("contents/datos.json?ref=datos-iphone", clave, json),
    pedir("contents/novedades.json?ref=movil", clave, json).catch(() => null)]); // sin la nube también vale: queda lo del PC
  if (!pc) throw new Fallo("La clave no llega a tus datos: revisa que hayas elegido «asistente-master» y «Contents»");
  const antes = copia();
  if (antes && atrasados(pc.temas, antes.pc.temas)) Object.assign(pc, { temas: antes.pc.temas, sin: antes.pc.sin });
  const nueva_copia = { pc, nube: nube ?? antes?.nube ?? null, traido: new Date().toISOString(),
    acumuladas: acumular(antes?.acumuladas ?? [], nube) };
  const cambia = antes?.pc.generado !== pc.generado || antes?.nube?.generado !== nueva_copia.nube?.generado;
  if (nueva !== null) localStorage.setItem(CLAVE, clave);
  guardar(COPIA, nueva_copia);
  return cambia;
}

/** La nube solo cuenta lo nuevo de cada día: aquí se juntan, para no perder las de un día que no abras la app. */
export function acumular(antes, nube) {
  const nuevas = (nube?.novedades ?? []).filter((n) => n.fuente === "campus").map((n) => ({ id: `${n.fuente}|${n.id}`,
    fuente: n.fuente, tipo: n.tipo, sigla: n.sigla, titulo: n.titulo, seccion: n.seccion, url: n.url,
    fecha: (n.fecha ?? "").slice(0, 16) }));
  const ids = new Set(nuevas.map((n) => n.id));
  return [...nuevas, ...antes.filter((n) => !ids.has(n.id))].slice(0, 300);
}

// ---- Juntarlo todo en lo que pintan las pantallas

/** Si vas a esa clase, según tu horario: core/horario.py (vas_a_clase). */
export function asistencia(horario, modos) {
  const tipos = new Map(horario.eventos.filter((e) => ["clase", "practica"].includes(e.tipo) && e.s)
    .map((e) => [`${e.d}T${e.s} ${e.sub}`, e.tipo]));
  return (e) => {
    const modo = modos[e.sigla] ?? "todo";
    if (e.tipo !== "clase" || !e.sigla || modo === "todo") return true;
    return modo === "practicas" && tipos.get(`${e.inicio} ${e.sigla}`) === "practica";
  };
}

/** Si el último que entró bien en el Campus fue el escaneo de la nube y no el del PC. */
export const mandaLaNube = (pc, nube) => nube?.fuentes?.campus?.estado === "ok"
  && !(pc.diario?.campus === "ok" && Date.parse(pc.diario.fecha) > Date.parse(nube.generado));

/** Las entregas del Campus, según el último que entró en él. El Campus solo cuenta las pendientes: si la nube ya no ve una
    de los próximos DIAS_PLAZOS días (los que mira) es que está entregada o la han quitado, como hace el PC al escanear. */
export function juntarPlazos(eventos, nube) {
  const dia = leer(nube.generado), [desde, hasta] = [iso(dia), iso(masDias(dia, DIAS_PLAZOS + 1))];
  const deLaNube = nube.proximas_entregas.filter((n) => n.tipo === "entrega") // los exámenes, del calendario del PC
    .map((n) => ({ sigla: n.sigla, tipo: n.tipo, titulo: n.titulo, inicio: n.inicio.slice(0, 16), choque: false, url: n.url }));
  const urls = new Set(deLaNube.map((n) => n.url));
  const sobra = (e) => e.tipo === "entrega" && e.url && (urls.has(e.url) || (e.inicio >= desde && e.inicio < hasta));
  return [...eventos.filter((e) => !sobra(e)), ...deLaNube]
    .sort((a, b) => (a.inicio < b.inicio ? -1 : a.inicio > b.inicio ? 1 : 0));
}

const PRIORIDAD = [GRUPOS.Avisos, GRUPOS.Correo, GRUPOS.Tareas]; // como en Hoy: después, el material
const prioridad = (n) => { const i = PRIORIDAD.findIndex((g) => g.includes(n.tipo)); return i < 0 ? 3 : i; };

/** El más reciente de los dos escaneos, para «Último escaneo automático». */
function ultimoEscaneo(pc, nube) {
  if (!mandaLaNube(pc, nube)) return pc.diario;
  return { fecha: nube.generado, campus: nube.fuentes?.campus?.estado, wuolah: nube.fuentes?.wuolah?.estado };
}

/** Tus planes: los del PC, con lo que has hecho aquí, y los que has montado en el iPhone. Si chocan dos de la misma asignatura, uno
    de cada sitio, vale el último: su id empieza por cuándo se hizo. */
export function juntarEncargos(pc, { encargos = [], avance = {}, quitados = [] }) {
  const delPc = (pc.encargos ?? []).filter((e) => !quitados.includes(e.id)).map((e) => ({ ...e,
    hechas: Object.fromEntries(Object.entries({ ...e.hechas, ...avance[e.id] }).filter(([, dia]) => dia)) }));
  const todos = [...delPc, ...encargos.map((e) => ({ ...e, hechas: { ...e.hechas } }))];
  return todos.filter((e) => !sustituidos(todos, e).some((x) => x.id > e.id));
}

/** Los temas de cada asignatura. En los que llevan su lista, con lo que ya has hecho, aquí o en el PC. */
const conLoHecho = (temas, hechos = {}) => temas && Object.fromEntries(Object.entries(temas).map(([sigla, t]) => [sigla, { ...t,
  lista: t.lista.map((tema) => (tema.ejercicios ? { ...tema, ejercicios: tema.ejercicios.map((x) =>
    ({ ...x, hecho: x.titulo in (hechos[sigla] ?? {}) ? Boolean(hechos[sigla][x.titulo]) : x.hecho })) } : tema)) }]));

export function resolver({ pc, nube, acumuladas }, marcas, ahora) {
  const hoy = iso(ahora);
  const modos = (marcas.escenario ?? pc.horario.escenario).modos;
  const asiste = asistencia(pc.horario, modos);
  const fuera = new Set([...pc.vistas, ...marcas.vistas]), delPc = new Set(pc.novedades.map((n) => n.id));
  const hechas = new Set(marcas.hechas[hoy] ?? []), deLista = (t) => marcas.hechos?.[t.sigla]?.[t.titulo]; // los de tu lista valen en todas partes
  const hecha = (t) => (deLista(t) === undefined ? hechas.has(`${t.sigla}|${t.titulo}`) : deLista(t) === hoy);
  const minutos = marcas.minutos ?? pc.minutos;
  const eventos = mandaLaNube(pc, nube) ? juntarPlazos(pc.eventos, nube) : pc.eventos;
  // el plan lo calculó el PC: fuera las entregas que ya no están pendientes
  const entregas = (lista) => lista.filter((e) => e.tipo === "entrega").map((e) => `${e.sigla}|Entrega: ${e.titulo}`);
  const quedan = new Set(entregas(eventos)), yaNo = new Set(entregas(pc.eventos).filter((e) => !quedan.has(e)));
  return {
    diario: ultimoEscaneo(pc, nube),
    eventos: eventos.map((e) => ({ ...e, asiste: asiste(e) })),
    minutos,
    planes: Object.fromEntries(Object.entries(pc.planes[hoy] ?? {}).map(([m, tareas]) =>
      [m, tareas.filter((t) => !yaNo.has(`${t.sigla}|${t.titulo}`)).map((t) => ({ ...t, id: `${t.sigla}|${t.titulo}`, hecha: hecha(t) }))])),
    novedades: [...acumuladas.filter((n) => !delPc.has(n.id)), ...pc.novedades].filter((n) => !fuera.has(n.id))
      .sort((a, b) => prioridad(a) - prioridad(b)),
    temas: conLoHecho(pc.temas ?? null, marcas.hechos),
    sin: pc.sin ?? [],
    documentos: pc.documentos ?? [],
    listas: Object.entries(pc.listas ?? {}).filter(([s, { cuando }]) => marcas.listas?.[s] !== cuando).map(([sigla, x]) => ({ sigla, ...x })),
    encargos: marcas.compartido ? marcas.encargos.map((e) => ({ ...e, hechas: { ...e.hechas } })) : juntarEncargos(pc, marcas),
    compartido: Boolean(marcas.compartido),
    automatico: marcas.automatico === hoy,
    cambios: pc.cambios,
    viejo: diasEntre(leer(pc.generado), ahora),
  };
}
