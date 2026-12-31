// La pantalla para conectar tus datos: crear la clave en GitHub y pegarla. Solo hace falta una vez (caduca al año).
import { cabecera, escapar, simbolo } from "./componentes.js";
import { CREAR_CLAVE, traer } from "./datos.js";

const PASOS = [
  `<a href="${escapar(CREAR_CLAVE)}" target="_blank" rel="noopener">Abre GitHub</a> y entra con tu cuenta. El formulario ya sale casi relleno.`,
  "En <b>Repository access</b>, elige <b>Only select repositories</b> y marca solo <b>asistente-master</b>.",
  "Abajo del todo, toca <b>Generate token</b> y copia la clave. Empieza por «github_pat_».",
  "Vuelve aquí y pégala:",
];

export function montar(raiz, alConectar) {
  raiz.innerHTML = cabecera("Conecta tus datos", "Solo una vez") + `<section class="tarjeta-app conectar">
    <p>Tus datos están en tu GitHub privado. Para leerlos, este iPhone necesita una clave que solo creas tú.</p>
    <ol>${PASOS.map((p) => `<li><span>${p}</span></li>`).join("")}</ol>
    <form><input type="password" name="clave" placeholder="github_pat_…" aria-label="Clave de GitHub" autocomplete="off"
      autocapitalize="off" autocorrect="off" spellcheck="false">
    <button type="submit" class="boton-lleno">${simbolo("link")}<span>Conectar</span></button></form>
    <p class="fallo" role="alert" hidden></p></section>
    <p class="pie">La clave solo permite leer, y solo ese repositorio. Se guarda en este iPhone y no se manda a nadie más
      que a GitHub. Si pierdes el móvil, bórrala en GitHub y deja de valer.</p>`;
  const formulario = raiz.querySelector("form"), fallo = raiz.querySelector(".fallo");
  const [campo, boton] = [formulario.elements.clave, formulario.querySelector("button")];
  formulario.onsubmit = async (e) => {
    e.preventDefault();
    fallo.hidden = true;
    boton.disabled = true;
    try {
      await traer(campo.value);
      campo.value = "";
      alConectar();
    } catch (error) {
      fallo.textContent = `${error.message}.`;
      fallo.hidden = false;
      boton.disabled = false;
    }
  };
}
