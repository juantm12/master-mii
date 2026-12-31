// La pestaña Horario: el mismo simulador que en el PC (generado/horario.js sale de herramientas/horario_plantilla.html),
// dentro de su propio recinto (shadow DOM) para que sus estilos no se mezclen con los de la app, igual que allí.
import { CSS, HTML, montarHorario } from "../generado/horario.js";
import { cabecera } from "./componentes.js";
import { iso } from "./fechas.js";

const recuerdo = {}; // la semana y «Ocultar» mientras la app esté abierta

export function montar(raiz, datos, ahora, alGuardar) {
  raiz.innerHTML = cabecera("Horario", "Simula a qué vas y mira cómo te queda cada semana") + '<div id="horario"></div>'
    + '<p class="pie">Lo que cambies aquí se queda en el iPhone y lo usa Hoy. Al PC todavía no vuelve.</p>';
  const recinto = raiz.querySelector("#horario").attachShadow({ mode: "open" });
  recinto.innerHTML = `<style>${CSS}</style><div>${HTML}</div>`;
  montarHorario(recinto.querySelector("div"), datos, { hoy: iso(ahora), semana: recuerdo.semana, ocultar: recuerdo.ocultar,
    origen: "iphone", guardar: alGuardar,
    alCambiarSemana: (semana) => { recuerdo.semana = semana; }, alOcultar: (si) => { recuerdo.ocultar = si; } });
}
