// Las pantallas para pegar una clave: la de GitHub que trae tus datos, la del plan, para que sea el mismo en el PC (las dos caducan al
// año), y la de Google, para que te lo organice una IA. Cada una hace falta una sola vez, y se queda en este iPhone.
import * as compartido from "./compartido.js";
import { cabecera, escapar, simbolo } from "./componentes.js";
import * as misDatos from "./datos.js";
import * as gemini from "./gemini.js";

const enlace = (url, texto) => `<a href="${escapar(url)}" target="_blank" rel="noopener">${texto}</a>`;

/** Los pasos, el cuadro de la clave y el botón. `probar` la comprueba y la guarda, o falla diciendo por qué. */
function montar(raiz, { titulo, para, pasos, clave, muestra, pie, probar }, alConectar) {
  raiz.innerHTML = cabecera(titulo, "Solo una vez") + `<section class="tarjeta-app conectar">
    <p>${para}</p>
    <ol>${pasos.map((p) => `<li><span>${p}</span></li>`).join("")}</ol>
    <form><input type="password" name="clave" placeholder="${muestra}" aria-label="${clave}" autocomplete="off"
      autocapitalize="off" autocorrect="off" spellcheck="false">
    <button type="submit" class="boton-lleno">${simbolo("link")}<span>Conectar</span></button></form>
    <p class="fallo" role="alert" hidden></p></section>
    <p class="pie">${pie}</p>`;
  const formulario = raiz.querySelector("form"), fallo = raiz.querySelector(".fallo");
  const [campo, boton] = [formulario.elements.clave, formulario.querySelector("button")];
  formulario.onsubmit = async (e) => {
    e.preventDefault();
    fallo.hidden = true;
    boton.disabled = true;
    try {
      await probar(campo.value);
      campo.value = "";
      alConectar();
    } catch (error) {
      fallo.textContent = `${error.message}.`;
      fallo.hidden = false;
      boton.disabled = false;
    }
  };
}

export const tusDatos = (raiz, alConectar) => montar(raiz, {
  titulo: "Conecta tus datos",
  para: "Tus datos están en tu GitHub privado. Para leerlos, este iPhone necesita una clave que solo creas tú.",
  pasos: [`${enlace(misDatos.CREAR_CLAVE, "Abre GitHub")} y entra con tu cuenta. El formulario ya sale casi relleno.`,
    "En <b>Repository access</b>, elige <b>Only select repositories</b> y marca solo <b>asistente-master</b>.",
    "Abajo del todo, toca <b>Generate token</b> y copia la clave. Empieza por «github_pat_».",
    "Vuelve aquí y pégala:"],
  clave: "Clave de GitHub", muestra: "github_pat_…", probar: misDatos.traer,
  pie: "La clave solo permite leer, y solo ese repositorio. Se guarda en este iPhone y no se manda a nadie más que a GitHub. Si pierdes el "
    + "móvil, bórrala en GitHub y deja de valer.",
}, alConectar);

export const elPlan = (raiz, alConectar) => montar(raiz, {
  titulo: "El mismo plan en el PC",
  para: "Lo que hagas en el plan saldrá también en el PC, y al revés. Para eso, este iPhone necesita otra clave, que solo creas tú.",
  pasos: [`${enlace(compartido.CREAR_CLAVE, "Abre GitHub")} y entra con tu cuenta. El formulario ya sale casi relleno. Si te pide confirmar que eres `
    + "tú, te manda un código al correo.",
    "En <b>Repository access</b>, elige <b>Only select repositories</b> y marca solo <b>mi-plan</b>.",
    "Abajo del todo, toca <b>Generate token</b> y copia la clave. Empieza por «github_pat_».",
    "Vuelve aquí y pégala:"],
  clave: "Clave del plan", muestra: "github_pat_…", probar: (clave) => compartido.conectar(clave, misDatos.copia().pc),
  pie: "La clave deja leer y escribir, pero solo en «mi-plan», un repositorio privado tuyo que no tiene nada más que el plan. Se guarda en este "
    + "iPhone y no se manda a nadie más que a GitHub. Si pierdes el móvil, bórrala en GitHub y deja de valer.",
}, alConectar);

export const laIA = (raiz, alConectar) => montar(raiz, {
  titulo: "Una IA para tu plan",
  para: "Es Gemini, de Google, y es gratis: no pide tarjeta. Le escribes lo que quieres hacer, te contesta y te pone cada ejercicio a su hora.",
  pasos: [`${enlace(gemini.CREAR_CLAVE, "Abre Google AI Studio")} y entra con tu cuenta de Google personal, no con la de la universidad ni la de la empresa.`,
    "Si es la primera vez, te enseña sus condiciones: hay que aceptarlas.",
    "Toca <b>Crear clave de API</b> (o abre la que ya salga en la lista) y cópiala.",
    "Vuelve aquí y pégala:"],
  clave: "Clave de Google AI Studio", muestra: "La clave que has copiado", probar: gemini.conectar,
  pie: "La clave se guarda en este iPhone y solo se manda a Google, con lo que escribes en el plan, los nombres de tus ejercicios, la lista de lo "
    + "que hay en tus carpetas y lo que pone el documento por el que le preguntes. Es para ti: no se la pases a nadie.",
}, alConectar);
