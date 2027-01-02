// La app: la barra de abajo (las ocho pestañas del PC: cuatro, y las otras cuatro en «Más») y qué pantalla se ve.
// Sin clave enseña Hoy con datos inventados; con ella, los de verdad: primero la copia guardada y, en cuanto llega, lo último.
import { PESTANAS } from "../generado/escritorio.js";
import * as carpetas from "./carpetas.js";
import * as compartido from "./compartido.js";
import { aviso, boton, cabecera, escapar, pendiente, simbolo } from "./componentes.js";
import * as conectar from "./conectar.js";
import * as misDatos from "./datos.js";
import { resolver } from "./ejemplo.js";
import { corta, diasEntre, hora, iso, leer } from "./fechas.js";
import * as gemini from "./gemini.js";
import * as horario from "./horario.js";
import * as hoy from "./hoy.js";

const VERSION = "0.9";
const MAS = { icono: "more_horiz", nombre: "Más" };
const BARRA = [...PESTANAS.slice(0, 4), MAS];
const EN_MAS = PESTANAS.slice(4);
const CADA = 10 * 60e3; // al volver a la app, mira si hay algo nuevo como mucho cada diez minutos
const FRESCO = 2 * 60e3; // y antes de preguntarle a la IA, si hace más de dos minutos que no mira
const CADA_PLAN = 30e3, ENSEGUIDA = 300; // ms: el plan se junta con el del PC al volver, mientras la miras y al poco de tocar algo
const LLEGAN = { // qué traerá cada pestaña y cuándo: el plan acordado
  Asignatura: ["Fase 2", "La ficha de cada asignatura: temas y su peso, cómo se evalúa, temario del Campus y plazos."],
};

const pantalla = document.getElementById("pantalla");
const barra = document.getElementById("barra");
const mensaje = document.getElementById("mensaje");
let actual = "Hoy", dia = null, montada = null, temporizador = 0, mirado = 0, fallo = "", porPintar = false;
let antes = null; // lo tuyo, como estaba antes de lo último que ha organizado la IA
let pronto = 0; // lo que acabas de hacer, que aún no ha salido hacia el PC
const donde = {}; // por dónde ibas en cada pestaña

function avisar(texto) {
  mensaje.textContent = texto;
  mensaje.classList.add("visible");
  clearTimeout(temporizador);
  temporizador = setTimeout(() => mensaje.classList.remove("visible"), 3500);
}

const invitacion = () => aviso("science", "Estos datos son inventados, para ver el aspecto.")
  + `<div class="tarjeta-app invitacion">${boton("conectar", "link", "Conecta tus datos de verdad")}</div>`;

/** Guarda en el iPhone lo que marcas y organizas en Hoy. `recordar`: cómo está ahora, por si luego quieres `deshacer`. */
function anotar({ minutos, tarea, hecha, vistas, encargos, quitar, avance, hecho, automatico, leida, recordar, deshacer }) {
  if (recordar) antes = misDatos.mio();
  if (deshacer && !antes) return avisar("Ya no se puede: el plan ha cambiado en el PC");
  if (deshacer) {
    misDatos.guardarMio(antes);
    alPc();
    avisar("Como estaba antes");
    repintar();
  }
  if (recordar || deshacer) return;
  const mio = misDatos.mio(), hoyIso = iso(new Date());
  if (minutos) mio.minutos = minutos;
  if (vistas) mio.vistas = [...new Set([...mio.vistas, ...vistas])];
  if (tarea) {
    const lista = new Set(mio.hechas[hoyIso] ?? []);
    if (hecha) lista.add(tarea); else lista.delete(tarea);
    mio.hechas = { [hoyIso]: [...lista] }; // las de otros días ya no hacen falta
  }
  if (automatico) mio.automatico = automatico;
  if (leida) mio.listas = { ...mio.listas, [leida[0]]: leida[1] };
  if (quitar) {
    mio.encargos = mio.encargos.filter((e) => e.hasta >= hoyIso && !quitar.includes(e.id));
    mio.quitados = [...new Set([...mio.quitados, ...quitar])].slice(-30);
  }
  if (encargos) mio.encargos.push(...encargos);
  if (avance) {
    const [id, titulo, dia] = avance, suyo = mio.encargos.find((e) => e.id === id);
    if (!suyo) mio.avance[id] = { ...mio.avance[id], [titulo]: dia };
    else if (dia) suyo.hechas[titulo] = dia;
    else delete suyo.hechas[titulo];
  }
  if (hecho) {
    const [sigla, titulo, dia] = hecho;
    mio.hechos[sigla] = { ...mio.hechos[sigla], [titulo]: dia };
  }
  misDatos.guardarMio(mio);
  alPc();
  if (porPintar) setTimeout(() => { if (!montada?.ocupado()) repintar(); }); // llegaron datos nuevos mientras escribías
}

/** Lo que acabas de hacer en el plan, al PC: se apunta ya y sale enseguida, por si tocas varias cosas seguidas. */
function alPc() {
  if (!compartido.hayClave()) return;
  compartido.apuntarLoMio();
  clearTimeout(pronto);
  pronto = setTimeout(conElPc, ENSEGUIDA);
}

/** Junta el plan con el del PC. Si allí ha cambiado algo, se pinta; si estás escribiendo, espera a que acabes. */
async function conElPc({ pintar: seVe = true } = {}) {
  clearTimeout(pronto);
  pronto = 0;
  if (!compartido.hayClave()) return;
  const fallaba = compartido.fallo, { algo, planes } = await compartido.sincronizar();
  if (algo) antes = null; // deshacer se llevaría también lo del PC
  if (planes) avisar("Tu plan ha cambiado en el PC");
  if (!seVe || !(algo || fallaba !== compartido.fallo) || !["Hoy", "Más"].includes(actual)) return;
  if (montada?.ocupado()) porPintar = true;
  else await repintar();
}

/** Lo último del PC, antes de que la IA conteste nada: que no parta de un plan viejo y que sepa lo que acabas de hacer en tus carpetas. Sin
    conexión, con lo que hay. */
async function planAlDia() {
  const datosAlDia = async () => { if (Date.now() - Date.parse(misDatos.copia().traido) > FRESCO) await misDatos.traer(); };
  await Promise.race([Promise.all([conElPc({ pintar: false }), datosAlDia().catch(() => {})]), new Promise((sigue) => setTimeout(sigue, 5000))]);
  const { encargos, temas, documentos } = misDatos.resolver(misDatos.copia(), misDatos.mio(), new Date());
  return { encargos, temas, documentos };
}

function notaDeHoy(viejo) {
  if (fallo) return aviso("cloud_off", `${fallo}. Esto es lo último que se guardó en el iPhone.`);
  if (/clave/.test(compartido.fallo)) return aviso("sync_problem", `${compartido.fallo}. Lo que hagas en el plan no llega al PC: cámbiala en «Más».`);
  return viejo > 7 ? aviso("update", `Tu calendario y tu plan llevan ${viejo} días sin traerse del PC.`) : "";
}

async function pintarHoy() {
  const ahora = new Date(), copia = misDatos.copia();
  if (copia) {
    const datos = misDatos.resolver(copia, misDatos.mio(), ahora);
    montada = hoy.montar(pantalla, datos, ahora, avisar, { anotar, planAlDia, nota: notaDeHoy(datos.viejo) });
  } else {
    const ejemplo = await (await fetch("ejemplo.json")).json();
    if (actual !== "Hoy") return; // se ha cambiado de pestaña mientras cargaba
    montada = hoy.montar(pantalla, resolver(ejemplo, ahora), ahora, avisar, { nota: invitacion() });
  }
  dia = iso(ahora);
}

/** Lo que se ve en una pestaña que sin tus datos no tiene nada que enseñar. */
const sinDatos = (nombre, lema) => { pantalla.innerHTML = cabecera(nombre, lema) + `<div class="tarjeta-app invitacion">${boton("conectar", "link", "Conecta tus datos de verdad")}</div>`; };

function pintarCarpetas() {
  const copia = misDatos.copia(), documentos = copia?.pc.documentos ?? [];
  if (!copia) return sinDatos("Carpetas", "Las de tu PC, para abrirlas aquí");
  if (documentos.length) { montada = carpetas.montar(pantalla, documentos, copia.pc.sin ?? [], new Date(), avisar); return; }
  pantalla.innerHTML = cabecera("Carpetas", "Las de tu PC, para abrirlas aquí") + aviso("sync", "Tu PC todavía no ha mandado lo que hay en ellas. Lo manda solo, cuando está encendido.");
}

function pintarHorario() {
  const copia = misDatos.copia();
  if (!copia) return sinDatos("Horario", "Tu semana de clases, igual que en el PC");
  const escenario = misDatos.mio().escenario ?? copia.pc.horario.escenario;
  horario.montar(pantalla, { ...copia.pc.horario, escenario }, new Date(), (nuevo) => misDatos.guardarMio({ escenario: nuevo }));
}

function pintarPendiente(nombre) {
  const [fase, texto] = LLEGAN[nombre];
  pantalla.innerHTML = cabecera(nombre, "Todavía no está en el iPhone") + pendiente(nombre, fase, texto);
}

function cuandoFue(fecha) {
  const dias = diasEntre(fecha, new Date());
  return `${["hoy", "ayer"][dias] ?? corta(fecha)} a las ${hora(fecha)}`;
}

function pintarMas() {
  const copia = misDatos.copia();
  const datos = copia ? `<div class="tarjeta-app"><div class="etiqueta"><span>Tus datos</span></div>`
    + `<p class="caption">Del PC: ${cuandoFue(leer(copia.pc.generado))}<br>Del escaneo en la nube: `
    + `${copia.nube ? cuandoFue(new Date(copia.nube.generado)) : "todavía no llega"}<br>Traídos: ${cuandoFue(new Date(copia.traido))}</p>`
    + `${fallo ? `<p class="fallo">${escapar(fallo)}.</p>` : ""}<div class="pie-tarjeta">${boton("actualizar", "refresh", "Actualizar")}`
    + `${boton("conectar", "key", "Cambiar la clave")}</div>${boton("olvidar", "delete", "Quitar mis datos de este iPhone")}</div>`
    : `<div class="tarjeta-app invitacion">${boton("conectar", "link", "Conecta tus datos de verdad")}</div>`;
  const elPlan = !copia ? "" : `<div class="tarjeta-app"><div class="etiqueta"><span>El plan, con el PC</span></div><p class="caption">`
    + (compartido.hayClave() ? `Lo que haces en el plan sale también en el PC, y al revés.<br>Juntados: `
      + `${compartido.juntado() ? cuandoFue(new Date(compartido.juntado())) : "todavía no"}</p>${compartido.fallo ? `<p class="fallo">${escapar(compartido.fallo)}.</p>` : ""}`
      + `<div class="pie-tarjeta">${boton("juntar", "key", "Cambiar la clave")}${boton("separar", "link_off", "Desconectarlo")}</div></div>`
      : `Ahora lo que haces aquí en el plan se queda en el iPhone. Si lo conectas, sale también en el PC, y al revés.</p>${boton("juntar", "sync", "Conectarlo con el PC")}</div>`);
  const suIA = !copia ? "" : `<div class="tarjeta-app"><div class="etiqueta"><span>La IA del plan</span></div><p class="caption">`
    + (gemini.hayClave() ? `Gemini te organiza el plan cuando le escribes.</p><div class="pie-tarjeta">${boton("ia", "key", "Cambiar la clave")}`
      + `${boton("quitaria", "delete", "Quitarla")}</div></div>`
      : `Ahora lo que escribes en el plan lo lee la app, con unas reglas. Una IA te entiende mejor, y es gratis.</p>${boton("ia", "auto_awesome", "Ponle una IA")}</div>`);
  pantalla.innerHTML = cabecera("Más", "Las otras pestañas de la app del PC") + datos + elPlan + suIA + `<div class="tarjeta filas">${EN_MAS.map((p) =>
    `<div class="fila">${simbolo(p.icono)}<span>${escapar(p.nombre)}</span><span class="tipo">Fase 2</span></div>`).join("")}</div>`
    + `<p class="pie">Máster MII para iPhone · versión ${VERSION}, de prueba</p>`;
}

async function ir(nombre) {
  donde[actual] = scrollY;
  actual = nombre;
  montada = null;
  pantalla.onclick = null;
  carpetas.irse();
  for (const b of barra.children) {
    if (b.dataset.pestana === nombre) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  }
  await pintar();
  scrollTo(0, donde[nombre] ?? 0);
}

async function pintar() {
  porPintar = false;
  if (actual === "Hoy") await pintarHoy();
  else if (actual === "Horario") pintarHorario();
  else if (actual === "Carpetas") pintarCarpetas();
  else if (actual === "Más") pintarMas();
  else if (actual === "Conectar") conectar.tusDatos(pantalla, () => { fallo = ""; mirado = Date.now(); avisar("Conectado"); ir("Hoy"); });
  else if (actual === "Juntar") conectar.elPlan(pantalla, () => { avisar("Conectado: ya es el mismo plan"); ir("Hoy"); });
  else if (actual === "IA") conectar.laIA(pantalla, () => { avisar("Listo. Escríbele en el Plan del Día"); ir("Hoy"); });
  else pintarPendiente(actual);
}

/** Rehace la pantalla sin moverla de sitio. */
async function repintar() {
  const sitio = scrollY;
  await pintar();
  scrollTo(0, sitio);
}

/** Trae lo último. Si ha cambiado algo (o el aviso de que no hay conexión), rehace la pantalla; si estás contando qué vas a
    estudiar, espera a que acabes. */
async function actualizar({ aMano = false } = {}) {
  if (!misDatos.hayClave()) return;
  mirado = Date.now();
  const antes = fallo;
  let cambia = false;
  try { cambia = await misDatos.traer(); fallo = ""; } catch (error) { fallo = error.message; }
  if (aMano) avisar(fallo || (cambia ? "Datos actualizados" : "Ya tenías lo último"));
  if (!(cambia || antes !== fallo || aMano) || !["Hoy", "Horario", "Carpetas", "Más"].includes(actual)) return;
  if (montada?.ocupado()) porPintar = true;
  else await repintar();
}

const acciones = {
  conectar: () => ir("Conectar"),
  actualizar: () => actualizar({ aMano: true }),
  ia: () => ir("IA"),
  juntar: () => ir("Juntar"),
  separar: () => { compartido.separar(); avisar("Desconectado. Si quieres anular también la clave, bórrala en GitHub"); pintarMas(); },
  quitaria: () => { gemini.olvidar(); avisar("Quitada. Si quieres anular también la clave, bórrala en Google"); pintarMas(); },
  olvidar: () => { misDatos.olvidar(); compartido.olvidar(); gemini.olvidar(); fallo = ""; avisar("Quitados. Si quieres anular también la clave, bórrala en GitHub"); ir("Hoy"); },
};
pantalla.addEventListener("click", (toque) => acciones[toque.target.closest?.("[data-accion]")?.dataset.accion]?.());

barra.innerHTML = BARRA.map((p) => `<button type="button" data-pestana="${escapar(p.nombre)}">${simbolo(p.icono)}`
  + `<span>${escapar(p.nombre)}</span></button>`).join("");
barra.addEventListener("click", (toque) => {
  const elegida = toque.target.closest("button")?.dataset.pestana;
  if (!elegida) return;
  if (elegida === actual && actual === "Carpetas") carpetas.volverAlPrincipio(); // como en las demás apps del iPhone
  else if (elegida === actual) scrollTo({ top: 0, behavior: "smooth" });
  else ir(elegida);
});
// el iPhone deja las apps dormidas días enteros: al volver, si ya es otro día se rehace, y se mira si hay algo nuevo
document.addEventListener("visibilitychange", () => {
  if (document.hidden) return pronto && conElPc(); // que salga antes de que se duerma
  if (actual === "Hoy" && dia !== iso(new Date())) pintarHoy();
  if (Date.now() - mirado > CADA) actualizar();
  conElPc();
});
addEventListener("online", () => conElPc());
setInterval(() => { if (!document.hidden) conElPc(); }, CADA_PLAN);
addEventListener("resize", () => montada?.redibujar());
ir("Hoy").then(() => { actualizar(); conElPc(); });
// solo en la versión de Safari: dentro del .ipa las pantallas ya van en el iPhone
if (location.protocol.startsWith("http")) navigator.serviceWorker?.register("sw.js").catch(() => {});
