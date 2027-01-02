// La IA del plan en el iPhone: Gemini, de Google, que es gratis con una clave que se pega una vez. La clave se guarda solo en este
// iPhone y solo se le manda a Google, junto con lo que dice organizador.js: lo que escribes en el plan, tus planes, los nombres de tus
// ejercicios, la lista de lo que hay en tus carpetas y lo que pone el documento que pida leer. Sin clave, o si Gemini no responde, lo que escribes
// lo lee la app con sus reglas (entender.js).
import { ESQUEMA, SISTEMA } from "../generado/escritorio.js";

const DIRECCION = "https://generativelanguage.googleapis.com/v1beta/models/", CLAVE = "mii.ia";
/** Los que son gratis, por orden. Cada uno tiene su cuota: si uno la ha gastado o está saturado, se prueba el siguiente. */
const MODELOS = ["gemini-helium", "gemini-4-hydrogen", "gemini-3.8-flash", "gemini-3.5-flash-lite"];
const ESPERA = 60e3; // ms, cada uno

/** Donde se crea la clave. */
export const CREAR_CLAVE = "https://aistudio.google.com/api-keys";
export const hayClave = () => localStorage.getItem(CLAVE) !== null;
export const olvidar = () => localStorage.removeItem(CLAVE);

export class Fallo extends Error {}

/** Lo que contesta el primero que pueda. */
async function pedir(clave, cuerpo) {
  let estado = 0;
  for (const modelo of MODELOS) {
    let r, cuenta;
    try {
      r = await fetch(`${DIRECCION}${modelo}:generateContent`, { method: "POST", cache: "no-store", signal: AbortSignal.timeout(ESPERA),
        headers: { "content-type": "application/json", "x-goog-api-key": clave }, body: JSON.stringify(cuerpo) });
      cuenta = await r.json();
    } catch (error) {
      if (r) continue; // ha llegado a medias
      throw new Fallo(error.name === "TimeoutError" ? "Gemini tarda demasiado" : "Sin conexión");
    }
    if (r.ok) {
      const texto = (cuenta.candidates?.[0]?.content?.parts ?? []).filter((p) => !p.thought).map((p) => p.text ?? "").join("");
      if (texto && cuenta.candidates[0].finishReason === "STOP") return texto;
    } else if (r.status === 400 && /API key/i.test(cuenta.error?.message)) throw new Fallo("La clave de Google no vale");
    else if (r.status === 403 || cuenta.error?.status === "FAILED_PRECONDITION") throw new Fallo("Google no deja usar Gemini gratis con esta clave");
    estado = r.status;
  }
  throw new Fallo(estado === 429 ? "Has gastado las consultas gratis de Gemini por ahora" : "Gemini no responde bien ahora");
}

/** La respuesta de Gemini, en el formato del plan (ESQUEMA). */
export const preguntar = async (pide) => JSON.parse(await pedir(localStorage.getItem(CLAVE), {
  systemInstruction: { parts: [{ text: SISTEMA }] }, contents: [{ role: "user", parts: [{ text: pide }] }],
  generationConfig: { responseMimeType: "application/json", responseJsonSchema: ESQUEMA, thinkingConfig: { thinkingLevel: "MEDIUM" } } }));

/** Prueba esa clave y, si funciona, se la queda. */
export async function conectar(clave) {
  const limpia = clave.trim();
  if (!/^[\w.-]{20,}$/.test(limpia) || /^(github_pat_|gh[a-z]_|sk-)/.test(limpia)) throw new Fallo("Eso no parece una clave de Google AI Studio");
  await pedir(limpia, { contents: [{ role: "user", parts: [{ text: "Contesta solo: listo" }] }] });
  localStorage.setItem(CLAVE, limpia);
}
