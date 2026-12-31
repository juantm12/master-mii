// La tarjeta «Plan del Día». Primero pregunta qué vas a estudiar: se cuenta escribiendo o dictando (contar.js) o se elige tocando,
// y organiza los días hasta la fecha que digas (encargos.js). Después, cada día enseña lo que toca y, para cambiar el plan, se le
// escribe otra vez. Si prefieres no decidir, queda el que calcula el PC.
import { ASI_SE_LLAMA, FALTA, MINUTOS } from "../generado/escritorio.js";
import { POR_SIGLA, boton, escapar, punto, segmentos, simbolo } from "./componentes.js";
import * as contar from "./contar.js";
import * as encargos from "./encargos.js";
import { mas } from "./entender.js";
import { proximo } from "./eventos.js";
import { corta, cuando, diasEntre, iso, leer, mayuscula } from "./fechas.js";

const PASO = 30, POCOS = 7; // minutos que suma cada toque, y hasta cuántos días se enseñan uno a uno sin pedirlo
const DE_UNA_VEZ = 3; // de los próximos días, cuántos salen al principio
const PARA_EMPEZAR = "Por ejemplo: «química hasta el examen, 4 horas al día, y luego automática hasta el 12». O elige aquí:";
const PARA_CAMBIARLO = "Por ejemplo: «mejor 3 horas» o «mañana descanso». O cámbialo aquí:";
const CAMBIOS = "Por ejemplo: «mejor 3 horas», «mañana descanso» o «y luego automática hasta el 12».";
const { horas } = contar;

const sumar = (lista) => lista.reduce((n, t) => n + t.minutos, 0);
/** «el vie 1 ene, el sáb 2 ene y el dom 3 ene» */
const enLista = (cosas) => (cosas.length > 1 ? `${cosas.slice(0, -1).join(", ")} y ${cosas.at(-1)}` : cosas[0]);

function filaTarea(t, abierto, accion) {
  const a = POR_SIGLA[t.sigla], id = escapar(t.id);
  return `<div class="tarea"><label><input type="checkbox" data-accion="${accion}" data-valor="${id}"${t.hecha ? " checked" : ""}>`
    + `<span class="caja"></span><span class="texto">${punto(a?.color ?? "var(--apagado)")}`
    + `${a ? `<b>${a.sigla}</b> · ` : ""}${escapar(t.titulo)}\u00a0· ${t.minutos}\u00a0min</span></label>`
    + `<button type="button" class="ayuda" data-accion="motivo" data-valor="${id}" aria-expanded="${abierto}" `
    + `aria-label="Por qué esta tarea">${simbolo("help")}</button>`
    + `${abierto ? `<p class="motivo">${escapar(t.motivo)}</p>` : ""}</div>`;
}

const cabeza = (tareas) => `<div class="etiqueta"><span>Plan del Día</span><span class="tipo">`
  + `${sumar(tareas.filter((t) => t.hecha))} de ${sumar(tareas)} min</span></div>`;

const caption = (texto) => `<p class="caption">${texto}</p>`;
const cuadro = (texto, invita) => `<label class="cuentame">${simbolo("chat")}<textarea data-cambio="texto" rows="1" `
  + `placeholder="${escapar(invita)}" aria-label="Cuéntame qué quieres estudiar" autocomplete="off" enterkeyhint="done">${escapar(texto)}</textarea></label>`;
const organizame = (accion, listo = true) => `<button type="button" class="boton-lleno" data-accion="${accion}"${listo ? "" : " disabled"}>`
  + `${simbolo("auto_awesome")}<span>Organízame</span></button>`;
const falta = (que) => `<p class="falta">${escapar(FALTA[que])}</p>`;

/** Dibuja el plan en `raiz` y atiende sus botones. `anotar`, con los datos de verdad, guarda lo que marcas y organizas. */
export function montar(raiz, datos, hoy, avisar, anotar) {
  const dia = iso(hoy), $ = (selector) => raiz.querySelector(selector), examenes = {};
  /** El día del próximo examen de esa asignatura, o null. */
  const examen = (sigla) => (examenes[sigla] ??= [proximo(datos.eventos.filter((e) => e.sigla === sigla), ["examen", "parcial"], hoy)
    ?.inicio.slice(0, 10) ?? null])[0];
  const con = () => ({ hoy: dia, temas: datos.temas, sin: datos.sin, encargos: datos.encargos ?? [], examen });
  const vista = { minutos: datos.minutos ?? 60, motivos: new Set(), proximos: 0, pregunta: null, cambio: "" };
  const mios = () => encargos.activos(con().encargos, dia), luego = () => encargos.venideros(con().encargos, dia);
  const creado = () => `${iso(new Date())}T${new Date().toTimeString().slice(0, 8)}`;

  // ---- La pregunta. Manda lo último: lo que escribes o lo que tocas (`mano`)

  const nueva = (cambia = null) => ({ texto: "", leido: {}, sigla: cambia?.sigla ?? null, mano: {}, fijo: {}, cambia, verDias: null });

  /** Lo que pides, con lo que dices y lo que has tocado; si ya tenías un plan de esa asignatura, lo que cambia de él. */
  function pedido(p) {
    const { sigla, ...d } = p.leido.dichos?.[0] ?? { dias: {}, semana: {} };
    if (sigla !== p.sigla) for (const campo of ["que", "de", "a"]) delete d[campo]; // los temas que decías eran de otra
    const suyo = p.cambia?.sigla === p.sigla ? p.cambia : contar.vivos(con()).find((e) => e.sigla === p.sigla);
    const base = suyo ? contar.sobre(suyo, { ...d, sigla: p.sigla }, dia) : { ...p.fijo, ...d, sigla: p.sigla };
    if (suyo && !d.a && ["que", "de", "desde", "hasta", "minutos"].some((campo) => campo in p.mano)) delete base.a;
    return { ...base, ...p.mano };
  }
  const completo = (p) => contar.completar(pedido(p), con());

  /** El tiempo de casi todos los días, si hay uno que se repita (`general`), y los que llevan otro: {minutos: [días]}. */
  function tiempos(c) {
    const minutos = Object.values(c.dias), normal = contar.loNormal(minutos), otros = new Map();
    const general = minutos.length === 1 || !normal || minutos.filter((m) => m === normal).length > 1;
    for (const [d, m] of Object.entries(c.dias)) if (!general || m !== normal) otros.set(m, [...(otros.get(m) ?? []), d]);
    return { normal, general, otros };
  }

  const opciones = (temas, elegido) => temas.map((t) =>
    `<option value="${escapar(t.codigo)}"${t.codigo === elegido ? " selected" : ""}>${escapar(`${t.codigo} · ${t.nombre}`)}</option>`).join("");

  const paso = (valor, minutos, nombre) => `<span class="paso">`
    + `<button type="button" data-accion="menos" data-valor="${valor}" aria-label="Menos tiempo ${nombre}">${simbolo("remove")}</button>`
    + `<output>${minutos ? horas(minutos) : "Descanso"}</output>`
    + `<button type="button" data-accion="mas" data-valor="${valor}" aria-label="Más tiempo ${nombre}">${simbolo("add")}</button></span>`;

  /** Lo que depende de la fecha y del tiempo: se rehace sin tocar el calendario, que en el iPhone se cerraría. */
  function tiempo(p, c = completo(p)) {
    const { normal, general, otros } = tiempos(c), dias = Object.entries(c.dias), conTiempo = dias.filter(([, m]) => m).length;
    const abiertos = p.verDias ?? (otros.size > 0 && dias.length <= POCOS);
    const lista = `<div class="dias">${dias.map(([d, m]) =>
      `<div class="campo"><span>${mayuscula(corta(leer(d)))}</span>${paso(d, m, `el ${corta(leer(d))}`)}</div>`).join("")}</div>`;
    const distintos = [...otros].map(([m, cuales]) => {
      const que = cuales.length > 4 ? `${cuales.length} días` : enLista(cuales.map((d) => `el ${corta(leer(d))}`));
      return m ? `${mayuscula(que)}, ${horas(m)}.` : `Descansas ${que}.`;
    }).join(" ");
    const cual = dias.length > 1 ? "cada día" : c.desde === dia ? "hoy" : "ese día", seVa = p.cambia?.sigla !== p.sigla ? p.cambia : null;
    const juntos = contar.aLaVez([c], { ...con(), encargos: con().encargos.filter((e) => e !== seVa) });
    const llegas = pedido(p).a || c.a === c.temas.at(-1).codigo ? "" : ` Con ese tiempo llegas bien hasta el ${escapar(c.a)}.`;
    return (general ? `<div class="campo"><span>Tiempo ${cual}</span>${paso("todos", normal, cual)}</div>` : "")
      + (dias.length > 1 ? boton("dias", abiertos ? "expand_less" : "tune", abiertos ? "Ocultar los días" : "Cambiar algún día") : "")
      + (abiertos ? lista : distintos && caption(distintos))
      + `<label class="campo"><span>Hasta el tema</span><select data-cambio="a">${opciones(c.temas.slice(c.temas.findIndex((t) => t.codigo === c.de)), c.a)}</select></label>`
      + caption(c.total ? `Son ${horas(c.total)} en ${conTiempo === 1 ? "un día" : `${conTiempo} días`}.${llegas}` : "Pon algo de tiempo algún día.")
      + (juntos.length ? caption(avisoJuntos(juntos)) : "") + organizame("organizar", c.total > 0);
  }

  const avisoJuntos = (siglas) => `Va a la vez que ${enLista(siglas.map(escapar))}. Si es para después, escribe «después de ${ASI_SE_LLAMA[siglas.at(-1)]}».`;

  function campos(p) {
    if (p.leido.dichos?.length > 1) return previa(contar.organizar(p.texto, con(), creado(), p.sigla ?? ""), "organizar");
    const arriba = !p.texto.trim() ? caption(p.cambia ? PARA_CAMBIARLO : PARA_EMPEZAR) : p.avisa && p.leido.falta ? falta(p.leido.falta) : "";
    // las que no preparas este curso no se ofrecen, pero si escribes su nombre se entiende igual
    const siglas = arriba + segmentos("asignatura", "Asignatura", contar.siglas(con(), p.sigla).map((s) => [s, s]), p.sigla);
    if (!p.sigla) return siglas;
    const c = completo(p), fecha = examen(p.sigla), { nota, lista } = datos.temas[p.sigla];
    const atajos = [[c.desde, c.desde === dia ? "Solo hoy" : "Un día"], [mas(c.desde, 2), "3 días"], [mas(c.desde, 6), "1 semana"]];
    if (fecha > c.desde) atajos.push([mas(fecha, -1), "Hasta el examen"]);
    const calendario = (campo, nombre, valor, minimo) => `<label class="campo"><span>${nombre}</span><input type="date" data-cambio="${campo}" `
      + `value="${valor}" min="${minimo}" max="${mas(dia, contar.MAX_DIAS)}"></label>`;
    return siglas + (nota ? caption(escapar(nota)) : "")
      + (encargos.mezcla(lista) ? segmentos("que", "Qué quieres hacer", encargos.QUE, c.que) : "")
      + `<label class="campo"><span>Voy por</span><select data-cambio="de">${opciones(c.temas, c.de)}</select></label>`
      + (c.desde > dia ? calendario("desde", "Desde el día", c.desde, dia) : "")
      + calendario("hasta", "Hasta el día", c.hasta, c.desde) + segmentos("fecha", "Hasta cuándo", atajos, c.hasta)
      + `<div id="tiempo">${tiempo(p, c)}</div>`;
  }

  const pregunta = (p) => `<div class="etiqueta"><span>Plan del Día</span></div><p class="pregunta">${p.cambia ? "¿Qué cambio?" : "¿Qué vas a estudiar?"}</p>`
    + `${cuadro(p.texto, "Cuéntamelo a tu manera…")}<div id="campos">${campos(p)}</div><div class="pie-tarjeta">`
    + (contar.vivos(con()).length ? boton("cancelar", "close", "Cancelar") : boton("automatico", "shuffle", "Que lo elija la app"))
    + `${p.cambia ? boton("quitar", "delete", "Quitar este plan") : ""}</div>`;

  /** Lo que escribes, a los campos. De lo que cambia al leerlo, ya no vale lo que habías tocado; lo que no dices se queda. */
  function escribir(texto) {
    const p = vista.pregunta, antes = p.leido.dichos?.[0] ?? {}, nombraba = p.leido.nombra ? antes.sigla : null;
    Object.assign(p, { texto, avisa: false, leido: contar.deQueHablas(texto, con(), p.sigla ?? "") });
    const ahora = p.leido.dichos?.[0] ?? {}, distinto = (...campos) => campos.some((x) => JSON.stringify(antes[x]) !== JSON.stringify(ahora[x]));
    if (ahora.sigla && (p.leido.nombra ? ahora.sigla !== nombraba : !p.sigla)) Object.assign(p, { sigla: ahora.sigla, mano: {}, fijo: {} });
    for (const campo of ["que", "de", "a", "desde", "hasta"]) if (distinto(campo)) delete p.mano[campo];
    if (distinto("minutos", "dias", "semana")) {
      for (const campo of ["minutos", "dias", "semana"]) delete p.mano[campo];
      p.fijo = {};
    }
    $("#campos").innerHTML = campos(p);
  }

  // ---- Lo que has entendido de lo que escribe, antes de guardarlo

  function previa(r, accion) {
    if (r.falta) return falta(r.falta) + (["asignatura", "cual"].includes(r.falta) ? segmentos("es", "Asignatura", r.opciones.map((s) => [s, s]), null) : "");
    const notas = [r.puesto.length && `No me lo has dicho, así que pongo ${enLista(r.puesto)}.`, r.aLaVez.length && avisoJuntos(r.aLaVez)];
    return `${caption("He entendido:")}<ul class="entendido">${r.planes.map((e) => `<li>${punto(POR_SIGLA[e.sigla].color)}<span>`
      + `${escapar(contar.resumen(e, dia)).replace(/^\w+/, "<b>$&</b>").replaceAll(" · ", "\u00a0· ")}</span></li>`).join("")}</ul>`
      + notas.filter(Boolean).map(caption).join("") + organizame(accion);
  }

  /** Bajo el cuadro de cambiar el plan: mientras no se entiende nada, los ejemplos; y si ya has acabado de escribir, lo que falta. */
  function cambio(acabado = false) {
    const r = vista.cambio.trim() ? contar.organizar(vista.cambio, con(), creado()) : null;
    return r && (r.planes || r.falta === "cual" || acabado) ? previa(r, "cambiarlo") : caption(CAMBIOS);
  }

  // ---- Tu plan

  const deHoy = (e) => (encargos.reparto(e, dia)[dia] ?? []).map((t) => ({ ...t, sigla: e.sigla, id: `${e.id}|${t.titulo}`,
    motivo: encargos.motivo(e, t), hecha: e.hechas[t.titulo] === dia }));

  function proximos(lista) {
    const dias = new Map();
    for (const e of lista) {
      for (const [d, tareas] of Object.entries(encargos.reparto(e, dia))) {
        if (d > dia && tareas.length) dias.set(d, [...(dias.get(d) ?? []), ...tareas.map((t) => ({ ...t, sigla: e.sigla }))]);
      }
    }
    const quedan = dias.size > vista.proximos ? boton("proximos", "expand_more", "Ver más días") : "";
    return `<div class="agenda">${[...dias].sort(([x], [y]) => (x < y ? -1 : 1)).slice(0, vista.proximos).map(([d, tareas]) => `<div class="dia"><div class="dia-cab">`
      + `${mayuscula(corta(leer(d)))}<span>${cuando(diasEntre(hoy, leer(d)))} · ${horas(sumar(tareas))}</span></div>${tareas.map((t) =>
        `<div class="toca"><span>${t.minutos} min</span><span>${lista.length > 1 ? `<b>${t.sigla}</b> · ` : ""}${escapar(t.titulo)}</span></div>`).join("")}</div>`).join("")}</div>${quedan}`;
  }

  function dePlan(e) {
    const nota = encargos.aviso(e, dia);
    return `<div class="de-plan"><b>${escapar(encargos.titulo(e, dia))}</b><button type="button" data-accion="cambiar" `
      + `data-valor="${escapar(e.id)}">Cambiar</button></div>${nota ? caption(escapar(nota)) : ""}`;
  }

  function mio(ahora, despues) {
    const tareas = ahora.map(deHoy), quedan = despues.length || ahora.some((e) => e.hasta > dia);
    return cabeza(tareas.flat()) + ahora.map((e, i) => dePlan(e)
      + (tareas[i].map((t) => filaTarea(t, vista.motivos.has(t.id), "encargada")).join("")
        || `<div class="vacio">${e.minutos[dia] ? "Lo tienes todo hecho. ¡Bien!" : "Hoy toca descansar."}</div>`)).join("")
      + (ahora.length ? "" : `<div class="vacio">Hoy no toca nada: tu plan empieza ${cuando(diasEntre(hoy, leer(despues[0].desde)))}.</div>`)
      + despues.map(dePlan).join("") + (vista.proximos ? proximos([...ahora, ...despues]) : "") + `<div class="pie-tarjeta">`
      + (!quedan ? "" : vista.proximos ? boton("menosdias", "expand_less", "Ver menos") : boton("proximos", "expand_more", "Los próximos días"))
      + `${boton("otro", "add", "Añadir otra")}</div>${cuadro(vista.cambio, "¿Cambio algo?")}<div id="previa">${cambio()}</div>`;
  }

  /** Guarda los planes nuevos en vez de los que sustituyen. */
  function poner(planes, cambia = null) {
    const fuera = new Set([...contar.sobran(planes, con()), cambia].filter(Boolean).map((e) => e.id)), desde = planes.map((e) => e.desde).sort()[0];
    datos.encargos = [...datos.encargos.filter((e) => !fuera.has(e.id)), ...planes];
    anotar?.({ encargos: planes, quitar: [...fuera] });
    Object.assign(vista, { pregunta: null, proximos: 0, cambio: "" });
    avisar(desde > dia ? `Hecho. Empieza el ${corta(leer(desde))}` : planes.some((e) => e.hasta > dia) ? "Hecho. Cada día te diré lo que toca"
      : "Hecho. Esto es lo de hoy");
    pintar();
  }

  // ---- El que calcula el PC

  function automatico() {
    const lista = datos.planes?.[vista.minutos] ?? datos.plan?.filter((t) => t.desde <= vista.minutos) ?? [];
    return cabeza(lista) + `<div class="rotulo">Tiempo que tienes hoy</div>`
      + segmentos("minutos", "Tiempo que tienes hoy", MINUTOS.map((m) => [m, `${m} min`]), vista.minutos)
      + (lista.map((t) => filaTarea({ ...t, id: String(t.id) }, vista.motivos.has(String(t.id)), "tarea")).join("")
        || '<div class="vacio">Nada pendiente para hoy con el tiempo elegido.</div>')
      + (datos.plan ? boton("rehacer", "refresh", "Rehacer el plan") : "") // el de verdad lo calcula el PC
      + (datos.temas ? boton("otro", "edit_calendar", "Elijo yo qué estudiar") : "");
  }

  /** El cuadro, tan alto como lo que lleva escrito. */
  function crecer() {
    const texto = $("textarea");
    if (!texto) return;
    texto.style.height = "auto";
    texto.style.height = `${texto.scrollHeight}px`;
  }

  function pintar() {
    const ahora = mios(), despues = luego();
    if (datos.temas && !vista.pregunta && !ahora.length && !despues.length && !datos.automatico) vista.pregunta = nueva();
    raiz.innerHTML = vista.pregunta ? pregunta(vista.pregunta) : ahora.length || despues.length ? mio(ahora, despues) : automatico();
    crecer();
  }

  /** Más o menos tiempo: en «cada día», a los que llevan el de casi todos; los que llevan otro se quedan como están. */
  function mover(valor, cuanto) {
    const p = vista.pregunta, d = pedido(p), c = contar.completar(d, con()), { normal } = tiempos(c);
    const limite = (m, minimo) => Math.max(minimo, Math.min(contar.MAX_MINUTOS, m + cuanto));
    if (valor === "todos") {
      const nuevo = limite(normal, PASO), cambiar = (de) => Object.fromEntries(Object.entries(de).map(([x, m]) => [x, m === normal ? nuevo : m]));
      Object.assign(p.mano, { dias: cambiar(d.dias), semana: cambiar(d.semana) }, c.normal === normal ? { minutos: nuevo } : {});
    } else {
      p.fijo = { hasta: c.hasta, minutos: c.normal }; // que cambiar un día no toque los demás ni hasta cuándo
      p.mano.dias = { ...d.dias, [valor]: limite(c.dias[valor], 0) };
      p.verDias = true;
    }
    $("#tiempo").innerHTML = tiempo(p);
  }

  const acciones = {
    minutos: (valor) => { vista.minutos = +valor; anotar?.({ minutos: +valor }); pintar(); },
    tarea: (valor) => { // la misma tarea puede salir con 30, 60, 90 y 120 minutos: se marca en todos
      const iguales = (datos.plan ?? Object.values(datos.planes).flat()).filter((x) => String(x.id) === valor);
      const hecha = !iguales[0].hecha;
      for (const t of iguales) t.hecha = hecha;
      anotar?.({ tarea: valor, hecha });
      pintar();
    },
    motivo: (valor) => { vista.motivos.delete(valor) || vista.motivos.add(valor); pintar(); },
    rehacer: () => avisar("El plan de la versión de prueba es fijo"),
    encargada: (valor) => {
      const e = mios().find((x) => valor.startsWith(`${x.id}|`)), titulo = valor.slice(e.id.length + 1);
      const hecha = e.hechas[titulo] === dia ? null : dia;
      if (hecha) e.hechas[titulo] = dia;
      else delete e.hechas[titulo];
      const suyo = datos.temas?.[e.sigla]?.lista.flatMap((t) => t.ejercicios ?? []).find((x) => x.titulo === titulo);
      if (suyo) suyo.hecho = Boolean(hecha); // es de su lista: otro plan ya no lo repite
      anotar?.({ avance: [e.id, titulo, hecha], ...(suyo ? { hecho: [e.sigla, titulo, hecha] } : {}) });
      pintar();
    },
    proximos: () => { vista.proximos = vista.proximos * 2 || DE_UNA_VEZ; pintar(); },
    menosdias: () => { vista.proximos = 0; pintar(); },
    otro: () => { vista.pregunta = nueva(); pintar(); },
    cancelar: () => { vista.pregunta = null; pintar(); },
    automatico: () => { vista.pregunta = null; datos.automatico = true; anotar?.({ automatico: dia }); pintar(); },
    cambiar: (valor) => { vista.pregunta = nueva(con().encargos.find((e) => e.id === valor)); pintar(); },
    quitar: () => {
      const { id } = vista.pregunta.cambia;
      datos.encargos = datos.encargos.filter((e) => e.id !== id);
      anotar?.({ quitar: [id] });
      vista.pregunta = null;
      avisar("Plan quitado");
      pintar();
    },
    asignatura: (valor) => { // otra asignatura, otros temas y otro examen: del tiempo que habías puesto, queda el de cada día
      const p = vista.pregunta, { minutos } = p.mano;
      Object.assign(p, { sigla: valor, mano: minutos ? { minutos } : {}, fijo: {}, verDias: null });
      if (!p.leido.nombra) p.leido = contar.deQueHablas(p.texto, con(), valor);
      $("#campos").innerHTML = campos(p);
    },
    que: (valor) => { vista.pregunta.mano.que = valor; $("#campos").innerHTML = campos(vista.pregunta); },
    fecha: (valor) => { vista.pregunta.mano.hasta = valor; $("#campos").innerHTML = campos(vista.pregunta); },
    dias: () => { vista.pregunta.verDias = $(".dias") === null; $("#tiempo").innerHTML = tiempo(vista.pregunta); },
    mas: (valor) => mover(valor, PASO),
    menos: (valor) => mover(valor, -PASO),
    organizar: () => {
      const p = vista.pregunta, varios = p.leido.dichos?.length > 1;
      poner(varios ? contar.organizar(p.texto, con(), creado()).planes : [contar.crear(completo(p), creado())], p.cambia);
    },
    cambiarlo: () => poner(contar.organizar(vista.cambio, con(), creado()).planes),
    es: (valor) => { // «¿De cuál hablas?»: la asignatura se añade a lo que has escrito
      const texto = $("textarea");
      texto.value = `${texto.value.trim()}, ${ASI_SE_LLAMA[valor]}`;
      crecer();
      vista.cambio = texto.value;
      $("#previa").innerHTML = cambio(true);
    },
  };
  raiz.onclick = (toque) => {
    const elemento = toque.target.closest("[data-accion]");
    if (elemento) acciones[elemento.dataset.accion]?.(elemento.dataset.valor);
  };
  raiz.oninput = (e) => {
    if (e.target.dataset.cambio !== "texto") return;
    crecer();
    if (vista.pregunta) return escribir(e.target.value);
    vista.cambio = e.target.value;
    $("#previa").innerHTML = cambio();
  };
  /** Has acabado de escribir: si algo no se entiende, se dice. Un momento después, por si es que has tocado otra cosa. */
  function acabado(texto) {
    const p = vista.pregunta;
    if (!texto.isConnected || document.activeElement === texto || !texto.value.trim()) return;
    if (!(p ? p.leido : contar.organizar(vista.cambio, con(), creado())).falta) return;
    if (p) p.avisa = true;
    if (p) $("#campos").innerHTML = campos(p);
    else $("#previa").innerHTML = cambio(true);
  }
  raiz.addEventListener("beforeinput", (e) => { // «OK» en el teclado: lo cierra, para ver lo que ha salido
    if (e.target.dataset.cambio !== "texto" || !["insertLineBreak", "insertParagraph"].includes(e.inputType)) return;
    e.preventDefault();
    e.target.blur();
  });
  raiz.onchange = (e) => {
    const campo = e.target.dataset.cambio, p = vista.pregunta;
    if (campo === "texto") return setTimeout(acabado, 350, e.target);
    if (!["de", "a", "desde", "hasta"].includes(campo) || !e.target.value) return;
    p.mano[campo] = e.target.value;
    const c = completo(p);
    if (campo === "desde") Object.assign($("[data-cambio=hasta]"), { min: c.desde, value: c.hasta });
    $("#tiempo").innerHTML = tiempo(p, c);
  };
  pintar();
  return { ocupado: () => Boolean(vista.pregunta?.texto || vista.cambio) };
}
