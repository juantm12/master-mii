// La tarjeta «Plan del Día». Primero pregunta qué vas a estudiar; con lo que respondes, organiza los días hasta la fecha que
// digas (encargos.js) y cada día enseña lo que toca. Si prefieres no decidir, queda el plan que calcula el PC.
import { MINUTOS } from "../generado/escritorio.js";
import { POR_SIGLA, boton, escapar, punto, segmentos, simbolo } from "./componentes.js";
import * as encargos from "./encargos.js";
import { proximo } from "./eventos.js";
import { corta, cuando, diasEntre, iso, leer, masDias, mayuscula } from "./fechas.js";

const PASO = 30, MAXIMO = 14 * 60, DIAS_SEGUIDOS = 60;

const sumar = (lista) => lista.reduce((n, t) => n + t.minutos, 0);
const horas = (m) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${String(m % 60).padStart(2, "0")}` : ""}`);

function filaTarea(t, abierto, accion) {
  const a = POR_SIGLA[t.sigla], id = escapar(t.id);
  return `<div class="tarea"><label><input type="checkbox" data-accion="${accion}" data-valor="${id}"${t.hecha ? " checked" : ""}>`
    + `<span class="caja"></span><span class="texto">${punto(a?.color ?? "var(--apagado)")}`
    + `${a ? `<b>${a.sigla}</b> · ` : ""}${escapar(t.titulo)} · ${t.minutos} min</span></label>`
    + `<button type="button" class="ayuda" data-accion="motivo" data-valor="${id}" aria-expanded="${abierto}" `
    + `aria-label="Por qué esta tarea">${simbolo("help")}</button>`
    + `${abierto ? `<p class="motivo">${escapar(t.motivo)}</p>` : ""}</div>`;
}

const cabeza = (tareas) => `<div class="etiqueta"><span>Plan del Día</span><span class="tipo">`
  + `${sumar(tareas.filter((t) => t.hecha))} de ${sumar(tareas)} min</span></div>`;

/** Dibuja el plan en `raiz` y atiende sus botones. `anotar`, con los datos de verdad, guarda lo que marcas y organizas. */
export function montar(raiz, datos, hoy, avisar, anotar) {
  const dia = iso(hoy), $ = (selector) => raiz.querySelector(selector);
  const vista = { minutos: datos.minutos ?? 60, motivos: new Set(), proximos: false, pregunta: null };
  const mios = () => encargos.activos(datos.encargos ?? [], dia);
  /** El día del próximo examen de esa asignatura, o null. */
  const examen = (sigla) => {
    const e = proximo(datos.eventos.filter((x) => x.sigla === sigla), ["examen", "parcial"], hoy);
    return e ? leer(e.inicio) : null;
  };

  // ---- La pregunta

  const nueva = (cambios = {}) => ({ texto: "", sigla: null, que: "todo", de: null, a: null, hasta: iso(masDias(hoy, 2)), minutos: 120,
    dias: {}, verDias: false, ...cambios });
  const temasDe = (p) => encargos.solo(datos.temas[p.sigla].lista, p.que);
  const deTema = (p) => (temasDe(p).some((t) => t.codigo === p.de) ? p.de : temasDe(p)[0].codigo);
  const desdeTema = (p) => temasDe(p).slice(temasDe(p).findIndex((t) => t.codigo === deTema(p)));

  /** {día: minutos}, de hoy al último: los que has cambiado a mano y, los demás, el tiempo de todos. */
  function minutosDe(p) {
    const n = Math.max(0, Math.min(DIAS_SEGUIDOS, diasEntre(hoy, leer(p.hasta))));
    return Object.fromEntries(Array.from({ length: n + 1 }, (_, i) => iso(masDias(hoy, i))).map((d) => [d, p.dias[d] ?? p.minutos]));
  }
  const totalDe = (p) => Object.values(minutosDe(p)).reduce((n, m) => n + m, 0);

  /** Hasta qué tema: el que digas; si no, hasta donde dé tiempo a llegar bien, o hasta el final si ya viene el examen. */
  function aTema(p) {
    const temas = desdeTema(p), fecha = examen(p.sigla);
    if (temas.some((t) => t.codigo === p.a)) return p.a;
    return fecha && diasEntre(leer(p.hasta), fecha) <= 2 ? temas.at(-1).codigo : encargos.hastaDonde(temas, totalDe(p));
  }

  const opciones = (temas, elegido) => temas.map((t) =>
    `<option value="${escapar(t.codigo)}"${t.codigo === elegido ? " selected" : ""}>${escapar(`${t.codigo} · ${t.nombre}`)}</option>`).join("");

  const paso = (valor, minutos, nombre) => `<span class="paso">`
    + `<button type="button" data-accion="menos" data-valor="${valor}" aria-label="Menos tiempo ${nombre}">${simbolo("remove")}</button>`
    + `<output>${minutos ? horas(minutos) : "Descanso"}</output>`
    + `<button type="button" data-accion="mas" data-valor="${valor}" aria-label="Más tiempo ${nombre}">${simbolo("add")}</button></span>`;

  /** Lo que depende de la fecha y del tiempo: se rehace sin tocar el calendario, que en el iPhone se cerraría. */
  function tiempo(p) {
    const minutos = minutosDe(p), dias = Object.entries(minutos), total = totalDe(p), a = aTema(p), temas = desdeTema(p);
    const lista = p.verDias ? `<div class="dias">${dias.map(([d, m]) =>
      `<div class="campo"><span>${mayuscula(corta(leer(d)))}</span>${paso(d, m, `el ${corta(leer(d))}`)}</div>`).join("")}</div>` : "";
    const llegas = p.a || a === temas.at(-1).codigo ? "" : ` Con ese tiempo llegas bien hasta el ${escapar(a)}.`;
    return `<div class="campo"><span>Tiempo ${dias.length > 1 ? "cada día" : "hoy"}</span>${paso("todos", p.minutos, "cada día")}</div>`
      + (dias.length > 1 ? boton("dias", p.verDias ? "expand_less" : "tune", p.verDias ? "Ocultar los días" : "Cambiar algún día") : "")
      + `${lista}<label class="campo"><span>Hasta el tema</span><select data-cambio="a">${opciones(temas, a)}</select></label>`
      + `<p class="caption">${total ? `Son ${horas(total)} en ${dias.length === 1 ? "un día" : `${dias.length} días`}.${llegas}` : "Pon algo de tiempo algún día."}</p>`
      + `<button type="button" class="boton-lleno" data-accion="organizar"${total ? "" : " disabled"}>${simbolo("auto_awesome")}<span>Organízame</span></button>`;
  }

  function campos(p) {
    // las que no preparas este curso no se ofrecen, pero si escribes su nombre se entiende igual
    const siglas = segmentos("asignatura", "Asignatura", Object.keys(datos.temas)
      .filter((s) => datos.temas[s].lista.length && (!datos.sin.includes(s) || s === p.sigla)).map((s) => [s, s]), p.sigla);
    if (!p.sigla) return siglas;
    const fecha = examen(p.sigla), atajos = [[dia, "Solo hoy"], [iso(masDias(hoy, 2)), "3 días"], [iso(masDias(hoy, 6)), "1 semana"]];
    if (fecha && diasEntre(hoy, fecha) > 0) atajos.push([iso(masDias(fecha, -1)), "Hasta el examen"]);
    const { nota, lista } = datos.temas[p.sigla];
    return `${siglas}${nota ? `<p class="caption">${escapar(nota)}</p>` : ""}`
      + (encargos.mezcla(lista) ? segmentos("que", "Qué quieres hacer", encargos.QUE, p.que) : "")
      + `<label class="campo"><span>Voy por</span><select data-cambio="de">${opciones(temasDe(p), deTema(p))}</select></label>`
      + `<label class="campo"><span>Hasta el día</span><input type="date" data-cambio="hasta" value="${p.hasta}" min="${dia}" `
      + `max="${iso(masDias(hoy, DIAS_SEGUIDOS))}"></label>${segmentos("fecha", "Hasta cuándo", atajos, p.hasta)}`
      + `<div id="tiempo">${tiempo(p)}</div>`;
  }

  const pregunta = (p) => `<div class="etiqueta"><span>Plan del Día</span></div><p class="pregunta">¿Qué vas a estudiar?</p>`
    + `<label class="cuentame">${simbolo("chat")}<input type="text" data-cambio="texto" value="${escapar(p.texto)}" `
    + `placeholder="Automática hasta el 2, 3 horas al día…" aria-label="Cuéntame qué quieres estudiar" autocomplete="off" enterkeyhint="done"></label>`
    + `<p class="caption">Cuéntamelo a tu manera, o elige aquí:</p><div id="campos">${campos(p)}</div><div class="pie-tarjeta">`
    + (mios().length ? boton("cancelar", "close", "Cancelar") : boton("automatico", "shuffle", "Que lo elija la app")) + "</div>";

  /** Lo que has escrito o dictado, a los campos. Lo que no se entiende se queda como estaba. */
  function contar(texto) {
    const p = vista.pregunta, e = encargos.entender(texto, hoy, datos.temas, examen);
    p.texto = texto;
    if (e.sigla && e.sigla !== p.sigla) Object.assign(p, { sigla: e.sigla, que: "todo", de: null, a: null });
    for (const campo of ["que", "de", "a", "hasta", "minutos"]) if (e[campo]) p[campo] = e[campo];
    if (Object.keys(e.dias).length) Object.assign(p, { dias: e.dias, verDias: true });
    $("#campos").innerHTML = campos(p);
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
    return `<div class="agenda">${[...dias].sort(([x], [y]) => (x < y ? -1 : 1)).map(([d, tareas]) => `<div class="dia"><div class="dia-cab">`
      + `${mayuscula(corta(leer(d)))}<span>${cuando(diasEntre(hoy, leer(d)))} · ${horas(sumar(tareas))}</span></div>${tareas.map((t) =>
        `<div class="toca"><span>${t.minutos} min</span><span>${lista.length > 1 ? `<b>${t.sigla}</b> · ` : ""}${escapar(t.titulo)}</span></div>`).join("")}</div>`).join("")}</div>`;
  }

  function mio(lista) {
    const tareas = lista.map(deHoy), quedan = lista.some((e) => e.hasta > dia);
    return cabeza(tareas.flat()) + lista.map((e, i) => {
      const nota = encargos.aviso(e, dia);
      return `<div class="de-plan"><b>${escapar(encargos.titulo(e, hoy))}</b><button type="button" data-accion="cambiar" `
        + `data-valor="${escapar(e.id)}">Cambiar</button></div>${nota ? `<p class="caption">${escapar(nota)}</p>` : ""}`
        + (tareas[i].map((t) => filaTarea(t, vista.motivos.has(t.id), "encargada")).join("")
          || `<div class="vacio">${e.minutos[dia] ? "Lo tienes todo hecho. ¡Bien!" : "Hoy toca descansar."}</div>`);
    }).join("") + (vista.proximos ? proximos(lista) : "") + `<div class="pie-tarjeta">`
      + (quedan ? boton("proximos", vista.proximos ? "expand_less" : "expand_more", vista.proximos ? "Ver menos" : "Los próximos días") : "")
      + `${boton("otro", "add", "Añadir otra")}</div>`;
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

  function pintar() {
    const lista = mios();
    if (datos.temas && !vista.pregunta && !lista.length && !datos.automatico) vista.pregunta = nueva();
    raiz.innerHTML = vista.pregunta ? pregunta(vista.pregunta) : lista.length ? mio(lista) : automatico();
  }

  function mover(valor, cuanto) {
    const p = vista.pregunta, limite = (m, minimo) => Math.max(minimo, Math.min(MAXIMO, m + cuanto));
    if (valor === "todos") Object.assign(p, { minutos: limite(p.minutos, PASO), dias: {} });
    else p.dias[valor] = limite(p.dias[valor] ?? p.minutos, 0);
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
      if (hecha) e.hechas[titulo] = dia; else delete e.hechas[titulo];
      const suyo = datos.temas?.[e.sigla]?.lista.flatMap((t) => t.ejercicios ?? []).find((x) => x.titulo === titulo);
      if (suyo) suyo.hecho = Boolean(hecha); // de su lista: que otro plan no lo repita
      anotar?.({ avance: [e.id, titulo, hecha], ...(suyo ? { hecho: [e.sigla, titulo, hecha] } : {}) });
      pintar();
    },
    proximos: () => { vista.proximos = !vista.proximos; pintar(); },
    otro: () => { vista.pregunta = nueva(); pintar(); },
    cancelar: () => { vista.pregunta = null; pintar(); },
    automatico: () => { vista.pregunta = null; datos.automatico = true; anotar?.({ automatico: dia }); pintar(); },
    cambiar: (valor) => {
      const e = mios().find((x) => x.id === valor);
      const sigue = e.tareas.find((t) => t.tema && !e.hechas[t.titulo])?.tema ?? e.a;
      const dias = Object.fromEntries(Object.entries(e.minutos).filter(([d]) => d >= dia));
      vista.pregunta = nueva({ sigla: e.sigla, que: e.que ?? "todo", de: sigue, a: e.a, hasta: e.hasta, dias, minutos: Object.values(dias).find((m) => m) ?? 120, cambia: e.id });
      pintar();
    },
    asignatura: (valor) => {
      Object.assign(vista.pregunta, { sigla: valor, que: "todo", de: null, a: null });
      $("#campos").innerHTML = campos(vista.pregunta);
    },
    que: (valor) => {
      Object.assign(vista.pregunta, { que: valor, a: null });
      $("#campos").innerHTML = campos(vista.pregunta);
    },
    fecha: (valor) => { vista.pregunta.hasta = valor; $("#campos").innerHTML = campos(vista.pregunta); },
    dias: () => { vista.pregunta.verDias = !vista.pregunta.verDias; $("#tiempo").innerHTML = tiempo(vista.pregunta); },
    mas: (valor) => mover(valor, PASO),
    menos: (valor) => mover(valor, -PASO),
    organizar: () => {
      const p = vista.pregunta, ahora = new Date(), { problemas } = datos.temas[p.sigla];
      const creado = `${iso(ahora)}T${ahora.toTimeString().slice(0, 8)}`;
      const nuevo = encargos.crear(p.sigla, deTema(p), aTema(p), minutosDe(p), temasDe(p), problemas, creado, p.que);
      const fuera = [...encargos.sustituidos(datos.encargos, nuevo).map((e) => e.id), ...(p.cambia ? [p.cambia] : [])];
      datos.encargos = [...datos.encargos.filter((e) => !fuera.includes(e.id)), nuevo];
      anotar?.({ encargo: nuevo, quitar: fuera });
      Object.assign(vista, { pregunta: null, proximos: false });
      avisar(nuevo.hasta > dia ? "Hecho. Cada día te diré lo que toca" : "Hecho. Esto es lo de hoy");
      pintar();
    },
  };
  raiz.onclick = (toque) => {
    const elemento = toque.target.closest("[data-accion]");
    if (elemento) acciones[elemento.dataset.accion]?.(elemento.dataset.valor);
  };
  raiz.oninput = (e) => { if (e.target.dataset.cambio === "texto") contar(e.target.value); };
  raiz.onchange = (e) => {
    const campo = e.target.dataset.cambio, p = vista.pregunta;
    if (!["de", "a", "hasta"].includes(campo) || !e.target.value) return;
    p[campo] = e.target.value;
    if (campo === "de") p.a = null;
    $("#tiempo").innerHTML = tiempo(p);
  };
  pintar();
}
