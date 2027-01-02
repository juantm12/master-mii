// Solo en la versión de Safari: guarda las pantallas en el iPhone para que la app abra también sin cobertura.
// Con internet manda siempre lo publicado, así que los cambios llegan solos al volver a abrirla.
const GUARDADO = "master-mii";
const ESPERA = 4000; // ms: con mala cobertura, a partir de ahí se abre lo guardado
const ARCHIVOS = [
  "./", "app.css", "ejemplo.json", "manifest.webmanifest", "pagina.html",
  "generado/escritorio.js", "generado/estilos.css", "generado/horario.js",
  "iconos/icono-180.png", "iconos/icono-192.png", "iconos/icono-512.png",
  "js/app.js", "js/carpetas.js", "js/compartido.js", "js/componentes.js", "js/conectar.js", "js/contar.js", "js/cronograma.js", "js/datos.js", "js/ejemplo.js",
  "js/encargos.js", "js/entender.js", "js/eventos.js", "js/fechas.js", "js/gemini.js", "js/horario.js", "js/hoy.js", "js/organizador.js", "js/plan.js", "js/visor.js",
  "letras/barlow-condensed-500.woff2", "letras/barlow-condensed-600.woff2", "letras/barlow-condensed-700.woff2",
  "letras/ibm-plex-mono-400.woff2", "letras/ibm-plex-mono-500.woff2", "letras/ibm-plex-mono-600.woff2",
  "letras/ibm-plex-sans.woff2", "letras/iconos.woff2", "letras/source-sans-cursiva.woff2", "letras/source-sans.woff2",
  "pdfjs/LICENSE", "pdfjs/pdf.js", "pdfjs/pdf.worker.js",
];

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(GUARDADO).then((c) => c.addAll(ARCHIVOS.map((a) => new Request(a, { cache: "reload" })))));
});
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(responder(e));
});

async function responder(e) {
  const caja = await caches.open(GUARDADO);
  const guardada = await caja.match(e.request, { ignoreSearch: true });
  const red = fetch(e.request.url, { cache: "no-cache" }).then((r) => {
    if (r.ok) e.waitUntil(caja.put(e.request.url, r.clone()));
    return r;
  });
  if (!guardada) return red;
  const tarde = new Promise((listo) => setTimeout(listo, ESPERA, guardada));
  return Promise.race([red.then((r) => (r.ok ? r : guardada), () => guardada), tarde]);
}
