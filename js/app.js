// La app: la barra de abajo (las siete pestañas del PC: cuatro, y las otras tres en «Más») y qué pantalla se ve.
import { PESTANAS } from "../generado/escritorio.js";
import { cabecera, escapar, pendiente, simbolo } from "./componentes.js";
import { resolver } from "./ejemplo.js";
import { iso } from "./fechas.js";
import * as hoy from "./hoy.js";

const VERSION = "0.1";
const MAS = { icono: "more_horiz", nombre: "Más" };
const BARRA = [...PESTANAS.slice(0, 4), MAS];
const EN_MAS = PESTANAS.slice(4);
const LLEGAN = { // qué traerá cada pestaña y cuándo: el plan acordado
  Horario: ["Fase 1", "Tu semana de clases, igual que en el PC: a cuáles vas, a cuáles no y las que chocan."],
  Asignatura: ["Fase 2", "La ficha de cada asignatura: temas y su peso, cómo se evalúa, temario del Campus y plazos."],
  Apuntes: ["Fase 2", "Tus apuntes ya analizados, por temas, para leerlos en el móvil."],
};

const pantalla = document.getElementById("pantalla");
const barra = document.getElementById("barra");
const mensaje = document.getElementById("mensaje");
let actual = "Hoy", dia = null, montada = null, temporizador = 0;
const donde = {}; // por dónde ibas en cada pestaña

function avisar(texto) {
  mensaje.textContent = texto;
  mensaje.classList.add("visible");
  clearTimeout(temporizador);
  temporizador = setTimeout(() => mensaje.classList.remove("visible"), 3500);
}

async function pintarHoy() {
  const ahora = new Date();
  const ejemplo = await (await fetch("ejemplo.json")).json();
  if (actual !== "Hoy") return; // se ha cambiado de pestaña mientras cargaba
  dia = iso(ahora);
  montada = hoy.montar(pantalla, resolver(ejemplo, ahora), ahora, avisar);
}

function pintarPendiente(nombre) {
  const [fase, texto] = LLEGAN[nombre];
  pantalla.innerHTML = cabecera(nombre, "Todavía no está en el iPhone") + pendiente(nombre, fase, texto);
}

function pintarMas() {
  pantalla.innerHTML = cabecera("Más", "Las otras pestañas de la app del PC") + `<div class="tarjeta filas">${EN_MAS.map((p) =>
    `<div class="fila">${simbolo(p.icono)}<span>${escapar(p.nombre)}</span><span class="tipo">Fase 2</span></div>`).join("")}</div>`
    + `<p class="pie">Máster MII para iPhone · versión ${VERSION}, de prueba</p>`;
}

async function ir(nombre) {
  donde[actual] = scrollY;
  actual = nombre;
  montada = null;
  pantalla.onclick = null;
  for (const b of barra.children) {
    if (b.dataset.pestana === nombre) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  }
  if (nombre === "Hoy") await pintarHoy();
  else if (nombre === "Más") pintarMas();
  else pintarPendiente(nombre);
  scrollTo(0, donde[nombre] ?? 0);
}

barra.innerHTML = BARRA.map((p) => `<button type="button" data-pestana="${escapar(p.nombre)}">${simbolo(p.icono)}`
  + `<span>${escapar(p.nombre)}</span></button>`).join("");
barra.addEventListener("click", (toque) => {
  const elegida = toque.target.closest("button")?.dataset.pestana;
  if (!elegida) return;
  if (elegida === actual) scrollTo({ top: 0, behavior: "smooth" }); // como en las demás apps del iPhone
  else ir(elegida);
});
// el iPhone deja las apps dormidas días enteros: si al volver ya es otro día, se rehace
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && actual === "Hoy" && dia !== iso(new Date())) pintarHoy();
});
addEventListener("resize", () => montada?.redibujar());
ir("Hoy");
// solo en la versión de Safari: dentro del .ipa las pantallas ya van en el iPhone
if (location.protocol.startsWith("http")) navigator.serviceWorker?.register("sw.js").catch(() => {});
