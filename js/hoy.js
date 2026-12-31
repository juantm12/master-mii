// La pestaña Hoy: ui/hoy.py, función a función. Las tarjetas salen con el mismo HTML que en el PC; lo que allí pone
// Streamlit (casillas, filtros, botones) está aquí al final.
import { DIAS_CAMBIOS, DIAS_PLAZOS, ESTADO_FUENTE, GRUPOS, MATERIAL, MINUTOS, TIPOS } from "../generado/escritorio.js";
import { POR_SIGLA, boton, cabecera, chip, escapar, estado, punto, segmentos, simbolo, tarjeta, urgencia }
  from "./componentes.js";
import { cronograma, detalle, marcaDe } from "./cronograma.js";
import { EVALUACION, deAquiA, diaCompleto, listar, proximo } from "./eventos.js";
import { corta, cuando, diaSemana, diasEntre, hora, larga, leer, masDias, mayuscula } from "./fechas.js";

const DIAS_AGENDA = 7;
const LIMITE = 6; // en el PC salen 12 novedades y «Ver las N»; aquí, la mitad, para no hacer eterna la pantalla
const nada = "<span></span>";
const cuantasNovedades = (n) => `<span class="tipo">${n}</span>`;

// ---- Las tarjetas

export function semanaDeClases(eventos, hoy) {
  const clases = listar(eventos, { tipos: ["clase"] });
  if (!clases.length) return "";
  const lunes = masDias(clases[0].fecha, -diaSemana(clases[0].fecha));
  const semana = (d) => Math.floor(diasEntre(lunes, d) / 7) + 1;
  const [actual, total] = [semana(hoy), semana(clases.at(-1).fecha)];
  return actual >= 1 && actual <= total ? ` · semana ${actual} de ${total} de clases` : "";
}

function asignaturaYFecha(e) {
  const a = POR_SIGLA[e.sigla];
  return `${punto(a.color)}<b>${a.sigla}</b> · ${corta(e.fecha)}${diaCompleto(e) ? "" : `, ${hora(e.fecha)}`}`;
}

/** La tarjeta del próximo plazo; con `cuantas`, también cuántos hay en los próximos DIAS_PLAZOS días. */
export function tarjetaPlazo(etiqueta, e, hoy, vacio, { heroe = false, cuantas = null } = {}) {
  if (!e) return tarjeta(etiqueta, "—", vacio, "", { heroe });
  const dias = diasEntre(hoy, e.fecha);
  const texto = { 0: `Ninguna en ${DIAS_PLAZOS} días`, 1: `La única en ${DIAS_PLAZOS} días` }[cuantas]
    ?? `${cuantas} en ${DIAS_PLAZOS} días`;
  return tarjeta(etiqueta, String(dias), asignaturaYFecha(e), e.titulo, { heroe, unidad: dias === 1 ? "día" : "días",
    insignia: urgencia(dias), extra: cuantas === null ? "" : `<div class="sub">${texto}</div>` });
}

export function tarjetaClases(semana) {
  const vas = semana.filter((e) => e.asiste);
  if (!semana.length) return tarjeta("Clases en 7 días", "0", "Ninguna en los próximos 7 días");
  if (!vas.length) return tarjeta("Clases en 7 días", "0", `No vas a ninguna de las ${semana.length} que hay`);
  const saltas = vas.length < semana.length ? ` · te saltas ${semana.length - vas.length}` : "";
  return tarjeta("Clases en 7 días", String(vas.length), `Próxima: ${asignaturaYFecha(vas[0])}${saltas}`, vas[0].titulo);
}

/** Una línea de agenda. Las clases a las que no vas (pestaña Horario) salen tachadas. */
export function filaEvento(e, hoy) {
  const a = POR_SIGLA[e.sigla];
  const noVas = e.tipo === "clase" && !e.asiste;
  const marca = noVas ? '<span class="tipo">No vas</span>' : e.choque ? estado("aviso", "Choque de horario")
    : [...EVALUACION, "festivo"].includes(e.tipo) ? `<span class="tipo">${mayuscula(e.tipo)}</span>` : nada;
  const clases = ["ev", e.tipo === "festivo" && "festivo", diasEntre(hoy, e.fecha) < 0 && "pasado", noVas && "no-vas"];
  return `<div class="${clases.filter(Boolean).join(" ")}"><span class="ev-hora">`
    + `${diaCompleto(e) ? "Todo el día" : hora(e.fecha)}</span>${a ? chip(a) : nada}`
    + `<span class="ev-txt">${escapar(e.titulo)}</span>${marca}</div>`;
}

export function agenda(eventos, hoy) {
  const dias = new Map();
  for (const e of deAquiA(eventos, DIAS_AGENDA, hoy)) {
    const dia = e.inicio.slice(0, 10);
    if (e.tipo !== "hito") dias.set(dia, [...(dias.get(dia) ?? []), e]);
  }
  const cuerpo = [...dias.values()].map((del_dia) => `<div class="dia"><div class="dia-cab">`
    + `${mayuscula(corta(del_dia[0].fecha))}<span>${cuando(diasEntre(hoy, del_dia[0].fecha))}</span></div>`
    + `${del_dia.map((e) => filaEvento(e, hoy)).join("")}</div>`).join("")
    || `<div class="vacio">Nada en el calendario en los próximos ${DIAS_AGENDA} días.</div>`;
  return `<div class="tarjeta"><div class="etiqueta"><span>Próximos ${DIAS_AGENDA} días</span>`
    + '<span style="color:var(--apagado);font-size:.8rem">Todo el cuatrimestre en la pestaña Calendario</span>'
    + `</div><div class="agenda">${cuerpo}</div></div>`;
}

/** «Último escaneo automático: hoy a las 07:30 · Campus ok · Wuolah caducado» */
export function estadoDiario(diario, ahora) {
  if (!diario) return "Último escaneo automático: todavía ninguno";
  const momento = leer(diario.fecha);
  const dia = ["hoy", "ayer"][diasEntre(momento, ahora)] ?? corta(momento);
  const partes = [`Último escaneo automático: ${dia} a las ${hora(momento)}`];
  for (const [nombre, clave] of [["Campus", "campus"], ["Wuolah", "wuolah"], ["Correo", "correo"]]) {
    const como = diario[clave];
    if (clave === "correo" && (como == null || como === "desactivado")) continue; // el correo, desde que se mira
    partes.push(`${nombre} ${ESTADO_FUENTE[como] ?? como ?? "¿?"}`);
  }
  if (diario.publicado === "error") partes.push("no se ha podido publicar en GitHub");
  return partes.join(" · ");
}

export const grupo = (tipo) => Object.keys(GRUPOS).find((g) => GRUPOS[g].includes(tipo)) ?? MATERIAL;

/** Para buscar sin que importen las tildes ni las mayúsculas. */
const plano = (texto) => String(texto ?? "").normalize("NFKD").replace(/[^\x00-\x7f]/g, "").toLowerCase();

/** Una línea de Novedades: tipo, asignatura y título (con su enlace, si es https), sección y fecha. */
export function filaNovedad(n) {
  const a = POR_SIGLA[n.sigla];
  const titulo = /^https:\/\/[^\s"'<>]+$/.test(n.url ?? "")
    ? `<a href="${escapar(n.url)}" target="_blank" rel="noopener">${escapar(n.titulo)}</a>` : escapar(n.titulo);
  let fecha = n.fecha ?? "";
  if (/^\d{4}-/.test(fecha)) fecha = (n.fuente === "campus" ? "subido el " : "") + corta(leer(fecha));
  const seccion = [n.seccion, fecha, n.fuente === "muse" ? "vía Muse" : ""].filter(Boolean).map(escapar).join(" · ");
  return `<div class="ev novedad"><span class="tipo">${TIPOS[n.tipo] ?? "Actividad"}</span>${a ? chip(a) : nada}`
    + `<span class="ev-txt">${titulo}${seccion ? ` <span class="seccion">· ${seccion}</span>` : ""}</span></div>`;
}

/** Lo que cambió la última vez que el escaneo rehízo el horario. */
export function cambiosHorario(cambios, hoy) {
  if (!cambios?.lista.length || diasEntre(leer(cambios.fecha), hoy) > DIAS_CAMBIOS) return "";
  const lineas = cambios.lista.map((c) => !c.inicio ? `<div class="vacio">${escapar(c.texto)}</div>` : `<div class="ev cambio"><span class="ev-hora">${corta(leer(c.inicio))}, `
    + `${hora(leer(c.inicio))}</span>${POR_SIGLA[c.sigla] ? chip(POR_SIGLA[c.sigla]) : nada}`
    + `<span class="ev-txt">${escapar(c.texto)}</span></div>`);
  return '<div class="tarjeta"><div class="etiqueta"><span>Cambios en el horario</span>'
    + `<span class="tipo">${corta(leer(cambios.fecha))}</span></div><div class="agenda">${lineas.join("")}</div></div>`;
}

// ---- Lo que en el PC pone Streamlit

function plan(datos, vista) {
  const visibles = datos.planes?.[vista.minutos] ?? datos.plan?.filter((t) => t.desde <= vista.minutos) ?? [];
  const suma = (lista) => lista.reduce((n, t) => n + t.minutos, 0);
  const filas = visibles.map((t) => {
    const a = POR_SIGLA[t.sigla];
    const abierto = vista.motivos.has(String(t.id));
    return `<div class="tarea"><label><input type="checkbox" data-accion="tarea" data-valor="${escapar(t.id)}"${t.hecha ? " checked" : ""}>`
      + `<span class="caja"></span><span class="texto">${punto(a?.color ?? "var(--apagado)")}`
      + `${a ? `<b>${a.sigla}</b> · ` : ""}${escapar(t.titulo)} · ${t.minutos} min</span></label>`
      + `<button type="button" class="ayuda" data-accion="motivo" data-valor="${escapar(t.id)}" aria-expanded="${abierto}" `
      + `aria-label="Por qué esta tarea">${simbolo("help")}</button>`
      + `${abierto ? `<p class="motivo">${escapar(t.motivo)}</p>` : ""}</div>`;
  });
  return `<div class="etiqueta"><span>Plan del Día</span><span class="tipo">${suma(visibles.filter((t) => t.hecha))} de `
    + `${suma(visibles)} min</span></div><div class="rotulo">Tiempo que tienes hoy</div>`
    + segmentos("minutos", "Tiempo que tienes hoy", MINUTOS.map((m) => [m, `${m} min`]), vista.minutos)
    + (filas.join("") || '<div class="vacio">Nada pendiente para hoy con el tiempo elegido.</div>')
    + (datos.plan ? boton("rehacer", "refresh", "Rehacer el plan") : ""); // el de verdad lo calcula el PC
}

/** Las que pasan el filtro por tipo y el buscador. */
function filtradas(novedades, vista) {
  const buscar = plano(vista.buscar).trim();
  return novedades.filter((n) => (vista.grupo === "Todo" || grupo(n.tipo) === vista.grupo)
    && (!buscar || plano(`${n.sigla ?? ""} ${n.titulo} ${n.seccion}`).includes(buscar)));
}

function filtros(novedades, vista) {
  const cuantas = (g) => (g === "Todo" ? novedades.length : novedades.filter((n) => grupo(n.tipo) === g).length);
  const opciones = ["Todo", ...[...Object.keys(GRUPOS), MATERIAL].filter(cuantas)];
  if (!opciones.includes(vista.grupo)) vista.grupo = "Todo"; // p. ej., ya no quedan avisos sin ver
  return opciones.length > 2
    ? segmentos("grupo", "Qué novedades", opciones.map((g) => [g, `${g} · ${cuantas(g)}`]), vista.grupo) : "";
}

function lista(novedades, vista) {
  if (!novedades.length) return '<div class="vacio">Nada nuevo desde la última vez.</div>';
  const visibles = filtradas(novedades, vista);
  const filas = (vista.todas ? visibles : visibles.slice(0, LIMITE)).map((n) => `<div class="con-boton">${filaNovedad(n)}`
    + `<button type="button" class="vista" data-accion="vista" data-valor="${escapar(n.id)}" `
    + `aria-label="Marcar como vista: ${escapar(n.titulo)}">${simbolo("check")}</button></div>`);
  const mas = visibles.length > LIMITE ? boton("todas", vista.todas ? "expand_less" : "expand_more",
    vista.todas ? "Ver menos" : `Ver las ${visibles.length}`) : "";
  const marcar = visibles.length ? boton("vistas", "done_all", visibles.length === novedades.length
    ? "Marcar como vistas" : `Marcar ${visibles.length} como vistas`) : "";
  return `${filas.join("") || '<div class="vacio">Ninguna con ese filtro.</div>'}<div class="pie-tarjeta">${mas}${marcar}</div>`;
}

// ---- La pantalla

/** Dibuja Hoy en `raiz` y atiende sus botones. `avisar` enseña un mensaje breve abajo; `anotar`, con los datos de
    verdad, guarda lo que marcas; `nota` es lo que va en azul arriba. */
export function montar(raiz, datos, ahora, avisar, { anotar = null, nota = "" } = {}) {
  const hoy = masDias(ahora, 0);
  const examen = proximo(datos.eventos, ["examen", "parcial"], hoy);
  const entregas = deAquiA(datos.eventos, DIAS_PLAZOS + 1, hoy, ["entrega"]); // hasta el día 14 incluido
  const vista = { minutos: datos.minutos ?? 60, motivos: new Set(), grupo: "Todo", buscar: "", todas: false,
    evento: marcaDe(proximo(datos.eventos, EVALUACION, hoy)) };
  const $ = (selector) => raiz.querySelector(selector);

  raiz.innerHTML = cabecera("Hoy", mayuscula(larga(hoy)) + semanaDeClases(datos.eventos, hoy),
    anotar ? "" : '<span class="tipo">Datos inventados</span>')
    + `<p class="caption">${escapar(estadoDiario(datos.diario, ahora))}</p>`
    + nota
    + tarjetaPlazo("Próximo examen", examen, hoy, "No hay exámenes a la vista", { heroe: true })
    + tarjetaPlazo("Próxima entrega", proximo(datos.eventos, ["entrega"], hoy), hoy, "Ninguna a la vista",
      { cuantas: entregas.length })
    + tarjetaClases(deAquiA(datos.eventos, 7, hoy, ["clase"]))
    + agenda(datos.eventos, hoy)
    + '<section class="tarjeta-app" id="plan"></section>'
    + '<section class="tarjeta-app" id="novedades"><div class="etiqueta"><span>Novedades</span><span id="cuantas"></span></div>'
    + `<div id="filtros"></div><label class="buscar">${simbolo("search")}<input type="search" placeholder="Buscar" `
    + 'aria-label="Buscar en las novedades" autocomplete="off" autocorrect="off" enterkeyhint="search"></label>'
    + '<div id="lista"></div></section>'
    + cambiosHorario(datos.cambios, hoy)
    + '<section class="tarjeta-app" id="cronograma"><div class="etiqueta"><span>El cuatrimestre de un vistazo</span>'
    + '<span style="color:var(--apagado);font-size:.8rem">Toca un evento para ver qué es</span></div>'
    + '<div id="grafico"></div><div id="detalle" aria-live="polite"></div></section>';

  const pintarPlan = () => { $("#plan").innerHTML = plan(datos, vista); };
  const pintarLista = () => { $("#lista").innerHTML = lista(datos.novedades, vista); };
  const pintarNovedades = () => {
    const pocas = datos.novedades.length <= LIMITE;
    if (pocas) vista.buscar = $(".buscar input").value = ""; // una búsqueda escondida seguiría filtrando
    $("#cuantas").innerHTML = cuantasNovedades(datos.novedades.length);
    const deslizado = $("#filtros .segmentos")?.scrollLeft ?? 0; // que el filtro elegido no se esconda al rehacerlos
    $("#filtros").innerHTML = filtros(datos.novedades, vista);
    if (deslizado) $("#filtros .segmentos")?.scrollTo(deslizado, 0);
    $(".buscar").hidden = pocas;
    pintarLista();
  };
  const pintarGrafico = () => {
    const grafico = cronograma(datos.eventos, hoy, $("#grafico").clientWidth, vista.evento);
    $("#grafico").innerHTML = grafico.html;
    $("#detalle").innerHTML = detalle(grafico.marcas.find((m) => m.elegida)?.evento, hoy);
    vista.marcas = grafico.marcas;
  };

  const acciones = {
    minutos: (valor) => { vista.minutos = +valor; anotar?.({ minutos: +valor }); pintarPlan(); },
    tarea: (valor) => { // la misma tarea puede salir con 30, 60, 90 y 120 minutos: se marca en todos
      const iguales = (datos.plan ?? Object.values(datos.planes).flat()).filter((x) => String(x.id) === valor);
      const hecha = !iguales[0].hecha;
      for (const t of iguales) t.hecha = hecha;
      anotar?.({ tarea: valor, hecha });
      pintarPlan();
    },
    motivo: (valor) => { vista.motivos.delete(valor) || vista.motivos.add(valor); pintarPlan(); },
    rehacer: () => avisar("El plan de la versión de prueba es fijo"),
    grupo: (valor) => { vista.grupo = valor; pintarNovedades(); },
    todas: () => { vista.todas = !vista.todas; pintarLista(); },
    vista: (valor) => {
      datos.novedades = datos.novedades.filter((n) => n.id !== valor);
      anotar?.({ vistas: [valor] });
      pintarNovedades();
    },
    vistas: () => {
      const fuera = new Set(filtradas(datos.novedades, vista));
      datos.novedades = datos.novedades.filter((n) => !fuera.has(n));
      anotar?.({ vistas: [...fuera].map((n) => n.id) });
      pintarNovedades();
    },
  };
  raiz.onclick = (toque) => {
    const elemento = toque.target.closest("[data-accion]");
    if (elemento) acciones[elemento.dataset.accion]?.(elemento.dataset.valor);
    else if (toque.target.closest(".dibujo")) tocarGrafico(toque);
  };
  /** El evento más cercano al dedo; si ya estaba elegido y hay otro pegado, el siguiente. */
  const tocarGrafico = (toque) => {
    const caja = $(".dibujo").getBoundingClientRect();
    const [x, y] = [toque.clientX - caja.left, toque.clientY - caja.top];
    const cerca = vista.marcas.map((m) => ({ ...m, lejos: Math.hypot(m.x - x, m.y - y) })).filter((m) => m.lejos < 26)
      .sort((a, b) => a.lejos - b.lejos);
    if (!cerca.length) return;
    const pegadas = cerca.filter((m) => m.lejos < cerca[0].lejos + 9);
    const actual = pegadas.findIndex((m) => m.elegida);
    vista.evento = pegadas[(actual + 1) % pegadas.length].id;
    pintarGrafico();
  };
  $(".buscar input").oninput = (e) => { vista.buscar = e.target.value; pintarLista(); };
  pintarPlan();
  pintarNovedades();
  pintarGrafico();
  return { redibujar: pintarGrafico }; // al girar o cambiar el ancho, solo el gráfico depende de él
}
