import { gruposDe, lookDelDia, moneda, piezas } from "./catalog.js";

const CLAVE = "pituco-noche";
const WHATSAPP_NEGOCIO = "5492617569510";
const WHATSAPP_LABEL = "+54 9 261 756-9510";
const IG = "https://www.instagram.com/pitucoclub/";
const TEXTO_DROP = "Quiero aviso del próximo drop Pituco Club";

const VOCESS = [
  "Entrás y ya sabés que no es para todos.",
  "Pedí mi pieza por WhatsApp. Al otro día estaba en la noche.",
  "Drop chico, respuesta rápida. Así tiene que ser.",
];

const state = cargar();
const app = document.querySelector("#app");

function cargar() {
  const base = {
    vista: "noche",
    linea: "pituco",
    filtro: "todo",
    elegido: {},
    cuenta: [],
    aviso: "",
  };
  try {
    const guardado = JSON.parse(sessionStorage.getItem(CLAVE) || "null");
    return guardado ? { ...base, ...guardado, aviso: "" } : base;
  } catch {
    return base;
  }
}

function guardar() {
  sessionStorage.setItem(
    CLAVE,
    JSON.stringify({
      vista: state.vista,
      linea: state.linea,
      filtro: state.filtro,
      elegido: state.elegido,
      cuenta: state.cuenta,
    }),
  );
}

function piezaPorId(id) {
  return piezas.find((pieza) => pieza.id === id);
}

function enCuenta(id, talle) {
  return state.cuenta.some((item) => item.id === id && item.talle === talle);
}

function tomados(id) {
  return state.cuenta.filter((item) => item.id === id).length;
}

function queda(pieza, talle = "") {
  if (pieza.talles.length) return enCuenta(pieza.id, talle) ? 0 : 1;
  return (pieza.stock ?? 1) - tomados(pieza.id);
}

function tallesLibres(pieza) {
  return pieza.talles.filter((talle) => !enCuenta(pieza.id, talle));
}

function cupoTotal(pieza) {
  if (pieza.talles.length) return pieza.talles.length;
  return pieza.stock ?? 1;
}

function cupoRestante(pieza) {
  if (pieza.talles.length) return tallesLibres(pieza).length;
  return Math.max(queda(pieza), 0);
}

function agotada(pieza) {
  return cupoRestante(pieza) <= 0;
}

function detalleCuenta(item) {
  const partes = [];
  if (item.color) partes.push(item.color);
  if (item.talle) partes.push(`talle ${item.talle}`);
  return partes.length ? ` · ${partes.join(" · ")}` : "";
}

function total() {
  return state.cuenta.reduce((suma, item) => suma + item.precio, 0);
}

function etiquetaLineaPedido() {
  if (!state.cuenta.length) return state.linea === "pituca" ? "Pituca" : "Pituco";
  const lineas = new Set(state.cuenta.map((item) => item.linea || "pituco"));
  if (lineas.size === 1) return lineas.has("pituca") ? "Pituca" : "Pituco";
  return "Pituco / Pituca";
}

function textoPedido() {
  const lineas = state.cuenta.map((item) => `• ${item.nombre}${detalleCuenta(item)}`);
  return [
    "Hola Pituco Club",
    ...lineas,
    `Línea ${etiquetaLineaPedido()}`,
    `Total ${moneda(total())}`,
  ].join("\n");
}

function linkWhatsApp(texto) {
  return `https://wa.me/${WHATSAPP_NEGOCIO}?text=${encodeURIComponent(texto)}`;
}

function render() {
  guardar();
  const pulso = state.pulsoId;
  const esPituca = state.linea === "pituca";

  if (!app.querySelector(".shell")) {
    app.innerHTML = `
      <div class="shell">
        <header class="barra">
          <button class="marca" type="button" aria-label="Pituco Club — inicio">
            <img src="/logo.jpg" alt="Pituco Club" width="320" height="320" />
          </button>
          <div class="lado">
            <a class="ig" href="${IG}" target="_blank" rel="noopener noreferrer">@pitucoclub</a>
            <button class="bgm-toggle" type="button" data-bgm aria-pressed="false" aria-label="Activar música Karibu">
              ♪ Karibu
            </button>
            <nav class="nav-escritorio" aria-label="Secciones"></nav>
          </div>
        </header>
        <main class="contenido"></main>
        <div class="barra-pedido" hidden>
          <div class="barra-pedido-info">
            <span class="barra-pedido-label">Tu noche</span>
            <strong class="barra-pedido-total"></strong>
          </div>
          <button class="primario" type="button" data-whatsapp-sticky>Pedir por WhatsApp</button>
        </div>
        <nav class="nav-movil" aria-label="Secciones"></nav>
        <button class="bgm-fab" type="button" data-bgm-fab aria-pressed="false" aria-label="Activar música Karibu">
          ♪
        </button>
        <audio
          id="bgm-audio"
          class="bgm-audio"
          loop
          preload="auto"
          playsinline
          webkit-playsinline
        >
          <source src="/audio/deep-house-loop.mp3" type="audio/mpeg" />
        </audio>
        <div class="bgm-dock" aria-hidden="true">
          <iframe
            id="bgm-sc"
            title="Karibu Instru — El Chino Ramos"
            allow="autoplay; encrypted-media"
            src="https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/tracks/1895963241&color=%23ff2f9a&auto_play=false&hide_related=true&show_comments=false&show_user=false&show_reposts=false&show_teaser=false&visual=false&download=false&sharing=false"
          ></iframe>
        </div>
      </div>
    `;
    app.querySelector(".marca").addEventListener("click", () => {
      state.vista = "noche";
      state.aviso = "";
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    initBgm();
  }

  const logo = app.querySelector(".marca img");
  const srcLogo = esPituca ? "/logo-pituca.jpg" : "/logo.jpg";
  if (!logo.getAttribute("src")?.endsWith(srcLogo)) logo.src = srcLogo;
  logo.alt = esPituca ? "Pituca Club" : "Pituco Club";
  app.querySelector(".marca").classList.toggle("pituca", esPituca);

  const navegacion = navBotones(pulso);
  app.querySelector(".nav-escritorio").innerHTML = navegacion;
  app.querySelector(".nav-movil").innerHTML = navegacion;

  app.querySelector("main").innerHTML = `
    ${selectorLinea()}
    ${state.vista === "noche" ? vistaNoche() : ""}
    ${state.vista === "guardarropa" ? vistaColeccion() : ""}
    ${state.vista === "cuenta" ? vistaCuenta() : ""}
  `;
  pintarBarraPedido();
  state.pulsoId = "";
  enganchar();
  observarReveals();
  engancharFotosVivas();
  diferirVideos();
}

function pintarBarraPedido() {
  const barra = app.querySelector(".barra-pedido");
  if (!barra) return;
  const vacia = state.cuenta.length === 0;
  barra.hidden = vacia;
  app.querySelector(".shell")?.classList.toggle("con-pedido", !vacia);
  if (!vacia) {
    const totalEl = barra.querySelector(".barra-pedido-total");
    if (totalEl) {
      totalEl.textContent = `${moneda(total())} · ${state.cuenta.length}`;
    }
  }
}

function navBotones(pulso) {
  const items = [
    ["noche", "La noche"],
    ["guardarropa", "Colección"],
    ["cuenta", `Cuenta ${state.cuenta.length}`],
  ];
  return items
    .map(
      ([id, nombre]) => `
        <button type="button" data-vista="${id}" ${state.vista === id ? 'aria-current="page"' : ""}>
          ${id === "cuenta" ? `<span class="cuenta-n${pulso ? " late" : ""}">${nombre}</span>` : nombre}
        </button>`,
    )
    .join("");
}

function selectorLinea() {
  return `
    <div class="lineas" role="group" aria-label="Línea">
      <button type="button" data-linea="pituco" aria-pressed="${state.linea !== "pituca"}">Pituco</button>
      <button type="button" data-linea="pituca" aria-pressed="${state.linea === "pituca"}">Pituca</button>
    </div>
  `;
}

function vistaNoche() {
  const esPituca = state.linea === "pituca";
  const marca = esPituca ? "PITUCA CLUB" : "PITUCO CLUB";
  const bajada = esPituca
    ? "Colección privada para ella. Pocas piezas. Pedido por WhatsApp."
    : "Colección privada para él. Drop cerrado. Pedido por WhatsApp.";
  const look = lookDelDia(state.linea);
  const restantes = cupoRestante(look);
  const cupo = cupoTotal(look);
  const fotoHero = look.foto || (esPituca ? "/logo-pituca.jpg" : "/logo.jpg");

  return `
    <section class="hero hero-look" aria-label="Inicio" id="look-dia">
      <div class="hero-media" aria-hidden="true">
        <img src="${fotoHero}" alt="" width="960" height="1200" fetchpriority="high" decoding="async" />
      </div>
      <div class="hero-velo" aria-hidden="true"></div>
      <div class="hero-plano">
        <p class="puerta hero-estado"><span class="punto"></span> Drop de la noche · abierto</p>
        <h1 class="hero-marca">${marca}</h1>
        <p class="hero-bajada">${bajada}</p>
        <p class="hero-pieza">${escapeHtml(look.nombre)} · ${restantes === 1 ? "Solo 1 pieza" : `Solo ${restantes} de ${cupo}`}</p>
        <div class="hero-cta">
          <button class="primario" type="button" data-ir-pedir-look>Pedir este look</button>
          <button class="secundario" type="button" data-ir-guardarropa>Ver la colección</button>
        </div>
      </div>
    </section>

    <section class="bloque look-pedido" id="pedir-look" aria-label="Reservar look">
      <div class="bloque-cabeza">
        <p class="look-eyebrow">Reserva ahora</p>
        <h2 class="bloque-titulo">${escapeHtml(look.nombre)}</h2>
        <p class="bloque-texto">Elegí talle. Un tap y WhatsApp queda listo.</p>
      </div>
      ${ticket(look, "h3", { destacado: true, sinFoto: true })}
    </section>

    <section class="bloque voces" aria-label="Del club">
      <h2 class="bloque-titulo">Del club</h2>
      <ul class="voces-lista">
        ${VOCESS.map((frase) => `<li>“${frase}”</li>`).join("")}
      </ul>
    </section>

    <section class="bloque lead-vip" aria-label="Próximo drop">
      <h2 class="bloque-titulo">Avisame del próximo drop</h2>
      <p class="bloque-texto">Cuando abra el siguiente cupo, te aviso primero.</p>
      <a class="primario" href="${linkWhatsApp(TEXTO_DROP)}" target="_blank" rel="noopener noreferrer">Avisame del próximo drop</a>
    </section>

    <section class="bloque reel" aria-label="Reel">
      <h2 class="bloque-titulo">La noche en movimiento</h2>
      <p class="bloque-texto">${esPituca ? "Pituca en la noche." : "El drop, en movimiento."}</p>
      <div class="reel-marco">
        <video
          class="reel-video"
          data-src="${esPituca ? "/pituca-reel.mp4" : "/pituco-reel.mp4"}"
          playsinline
          muted
          loop
          controls
          preload="none"
          poster="${esPituca ? "/logo-pituca.jpg" : "/logo.jpg"}"
        ></video>
      </div>
    </section>

    <section class="bloque pedido" aria-label="Cómo pedir">
      <h2 class="bloque-titulo">Cómo pedís</h2>
      <ol class="pasos">
        <li>Elegís pieza y talle del drop.</li>
        <li>Armás la cuenta de la noche.</li>
        <li>Un tap abre WhatsApp con el pedido.</li>
      </ol>
      <p class="whatsapp">WhatsApp del club: ${WHATSAPP_LABEL}</p>
    </section>

    <footer class="pie">
      <p class="pie-marca">${marca}</p>
      <p class="pie-meta">Mendoza · Colección VIP · pitucoclub.com</p>
      <div class="pie-links">
        <a href="${IG}" target="_blank" rel="noopener noreferrer">Instagram</a>
        <a href="${linkWhatsApp(TEXTO_DROP)}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
      </div>
    </footer>
  `;
}

function vistaColeccion() {
  return `<section class="bloque catalogo-solo">${listaPiezas()}</section>`;
}

function listaPiezas() {
  const deLinea = piezas
    .filter((pieza) => pieza.linea === state.linea)
    .slice()
    .sort((a, b) => (a.orden || 0) - (b.orden || 0));
  const lista =
    state.filtro === "todo" ? deLinea : deLinea.filter((pieza) => pieza.grupo === state.filtro);
  return `
    <div class="bloque-cabeza coleccion-cabeza">
      <p class="look-eyebrow">Colección de la noche</p>
      <h2 class="bloque-titulo">Drop cerrado</h2>
      <p class="bloque-texto">Pocas piezas. Lo que ves es lo que hay.</p>
    </div>
    <div class="filtros" role="toolbar" aria-label="Filtrar colección">
      ${gruposDe(state.linea)
        .map(
          (grupo) => `
            <button type="button" data-filtro="${grupo.id}" aria-pressed="${state.filtro === grupo.id}">
              ${grupo.nombre}
            </button>`,
        )
        .join("")}
    </div>
    <div class="layout">
      <div>
        ${lista.map((pieza) => ticket(pieza, "h3")).join("") || `<p class="vacia">No hay piezas en este grupo.</p>`}
      </div>
      ${panelCuenta()}
    </div>
  `;
}

function vistaCuenta() {
  return `<section class="layout layout-solo"><div>${panelCuenta()}</div></section>`;
}

function stockHtml(pieza) {
  const restantes = cupoRestante(pieza);
  const cupo = cupoTotal(pieza);
  if (restantes <= 0) {
    return `<p class="existencia agotado">Drop cerrado · Agotado</p>`;
  }
  const cupoTxt =
    restantes === 1 ? "Solo 1 pieza" : `Solo ${restantes} piezas${cupo > restantes ? ` de ${cupo}` : ""}`;
  if (pieza.talles.length) {
    const libres = tallesLibres(pieza);
    return `<p class="existencia">${cupoTxt} · talles ${libres.join(" · ")}</p>`;
  }
  return `<p class="existencia">${pieza.color ? `${pieza.color} · ` : ""}${cupoTxt}</p>`;
}

function ticket(pieza, nivel, opts = {}) {
  const talleElegido = state.elegido[pieza.id] || "";
  const sinStock = agotada(pieza);
  const restantes = queda(pieza, talleElegido);
  const yaEsta = pieza.talles.length ? restantes === 0 && Boolean(talleElegido) : restantes <= 0;
  const faltaTalle = pieza.talles.length > 0 && !talleElegido && !sinStock;
  const etiqueta = sinStock
    ? "Agotado"
    : yaEsta
      ? "Ya está en tu noche"
      : faltaTalle
        ? "Elegí un talle"
        : opts.destacado
          ? "Sumar a la noche"
          : "Sumar";
  const visual =
    opts.sinFoto
      ? ""
      : pieza.foto
        ? `<div class="pieza-foto"><img src="${pieza.foto}" alt="${escapeHtml(pieza.nombre)}" width="640" height="800" loading="lazy" decoding="async" /></div>`
        : pieza.tela === "perfume"
          ? `<div class="swatch perfume" aria-hidden="true"><div class="frasco"></div></div>`
          : `<div class="swatch ${pieza.tela || ""}" aria-hidden="true"></div>`;
  const talles = pieza.talles.length
    ? `<ul class="talles" aria-label="Talles disponibles">${pieza.talles
        .map((talle) => {
          const tomado = enCuenta(pieza.id, talle);
          const activo = talleElegido === talle;
          return `<li><button type="button" class="${activo ? "talle-on" : ""}" data-talle="${talle}" data-id="${pieza.id}" aria-pressed="${activo}" ${tomado ? "disabled" : ""} title="${tomado ? "Agotado" : `Talle ${talle}`}">${talle}${tomado ? " · ×" : ""}</button></li>`;
        })
        .join("")}</ul>`
    : "";

  return `
    <article class="ticket${opts.destacado ? " ticket-drop" : ""}${opts.sinFoto ? " ticket-plano" : ""}${sinStock ? " ticket-agotado" : ""}${state.pulsoId === pieza.id ? " entra" : ""}" data-reveal>
      ${opts.destacado ? `<p class="drop-sello">Look de la noche</p>` : ""}
      <header>
        <div>
          <${nivel}>${pieza.nombre}</${nivel}>
          <p class="detalle">${pieza.detalle}</p>
        </div>
        <p class="precio">${moneda(pieza.precio)}</p>
      </header>
      ${visual}
      ${stockHtml(pieza)}
      ${talles}
      <button class="accion" type="button" data-sumar="${pieza.id}" ${faltaTalle || yaEsta || sinStock ? "disabled" : ""}>
        ${etiqueta}
      </button>
      ${opts.destacado && !sinStock ? `<button class="primario pedir-ya" type="button" data-pedir-ya="${pieza.id}" ${faltaTalle ? "disabled" : ""}>Pedir por WhatsApp</button>` : ""}
      <p class="aviso">${state.aviso.startsWith(pieza.id) ? state.aviso.slice(pieza.id.length) : ""}</p>
    </article>
  `;
}

function panelCuenta() {
  const lineas = state.cuenta
    .map(
      (item, index) => `
        <div class="linea-pedido${state.pulsoId === item.id ? " entra" : ""}">
          <p>${item.nombre}${detalleCuenta(item)}</p>
          <p>${moneda(item.precio)}</p>
          <button type="button" data-quitar="${index}">Quitar</button>
        </div>`,
    )
    .join("");

  const vacia = state.cuenta.length === 0;
  return `
    <aside class="cuenta" aria-label="Cuenta de la noche">
      <h2>Tu noche</h2>
      ${vacia ? `<p class="vacia">Todavía no sumaste nada. El drop sigue abierto.</p>` : lineas}
      <div class="total"><span>Total</span><strong>${moneda(total())}</strong></div>
      <p class="cuenta-linea">Línea ${etiquetaLineaPedido()}</p>
      <div class="acciones-cuenta">
        <button class="primario" type="button" data-whatsapp ${vacia ? "disabled" : ""}>Pedir por WhatsApp</button>
        <button class="secundario" type="button" data-copiar ${vacia ? "disabled" : ""}>Copiar pedido</button>
        <a class="secundario ig-pedido" href="https://ig.me/m/pitucoclub" target="_blank" rel="noopener noreferrer">Escribir por Instagram</a>
      </div>
      <p class="whatsapp">WhatsApp del club: ${WHATSAPP_LABEL}</p>
      <p class="estado" role="status">${escapeHtml(state.aviso.startsWith("global") ? state.aviso.slice(6) : "")}</p>
    </aside>
  `;
}

function escapeHtml(valor) {
  return String(valor)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function enganchar() {
  app.querySelectorAll("[data-linea]").forEach((boton) => {
    boton.addEventListener("click", () => {
      state.linea = boton.dataset.linea;
      state.filtro = "todo";
      state.aviso = "";
      render();
    });
  });

  app.querySelectorAll("nav [data-vista]").forEach((boton) => {
    boton.addEventListener("click", () => {
      state.vista = boton.dataset.vista;
      state.aviso = "";
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  app.querySelector("[data-ir-pedir-look]")?.addEventListener("click", () => {
    document.getElementById("pedir-look")?.scrollIntoView({ behavior: "smooth" });
  });

  app.querySelector("[data-ir-guardarropa]")?.addEventListener("click", () => {
    state.vista = "guardarropa";
    state.aviso = "";
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  app.querySelectorAll("[data-filtro]").forEach((boton) => {
    boton.addEventListener("click", () => {
      state.filtro = boton.dataset.filtro;
      render();
    });
  });

  app.querySelectorAll("[data-talle]").forEach((boton) => {
    boton.addEventListener("click", () => {
      state.elegido[boton.dataset.id] = boton.dataset.talle;
      state.aviso = "";
      render();
    });
  });

  app.querySelectorAll("[data-sumar]").forEach((boton) => {
    boton.addEventListener("click", () => sumar(boton.dataset.sumar));
  });

  app.querySelectorAll("[data-pedir-ya]").forEach((boton) => {
    boton.addEventListener("click", () => {
      if (sumar(boton.dataset.pedirYa, { silent: true })) abrirWhatsapp();
    });
  });

  app.querySelectorAll("[data-quitar]").forEach((boton) => {
    boton.addEventListener("click", () => {
      state.cuenta.splice(Number(boton.dataset.quitar), 1);
      state.aviso = "";
      render();
    });
  });

  app.querySelector("[data-copiar]")?.addEventListener("click", copiar);
  app.querySelector("[data-whatsapp]")?.addEventListener("click", abrirWhatsapp);
  app.querySelector("[data-whatsapp-sticky]")?.addEventListener("click", abrirWhatsapp);
}

function sumar(id, opts = {}) {
  const pieza = piezaPorId(id);
  if (!pieza) return false;
  const talle = pieza.talles.length ? state.elegido[id] || "" : "";
  if (pieza.talles.length && !talle) {
    state.aviso = `${id}Elegí un talle.`;
    render();
    return false;
  }
  if (agotada(pieza) || queda(pieza, talle) <= 0) {
    state.aviso = `${id}${pieza.talles.length ? "Ese talle ya está en tu noche." : "Agotado."}`;
    render();
    return false;
  }
  state.cuenta.push({
    id,
    nombre: pieza.nombre,
    talle,
    color: pieza.color || "",
    precio: pieza.precio,
    linea: pieza.linea,
  });
  if (!opts.silent) {
    state.aviso = `globalSumaste ${pieza.nombre}${detalleCuenta({ color: pieza.color, talle })}.`;
  }
  state.pulsoId = id;
  render();
  return true;
}

async function copiar() {
  try {
    await navigator.clipboard.writeText(textoPedido());
    state.aviso = "globalPedido copiado.";
  } catch {
    state.aviso = "globalNo se pudo copiar el pedido.";
  }
  render();
}

function abrirWhatsapp() {
  if (!state.cuenta.length) return;
  window.open(linkWhatsApp(textoPedido()), "_blank", "noopener");
  state.aviso = "globalWhatsApp abierto con el pedido.";
  render();
}

function pintarBgm(sonando) {
  const botones = app.querySelectorAll("[data-bgm], [data-bgm-fab]");
  botones.forEach((boton) => {
    boton.setAttribute("aria-pressed", sonando ? "true" : "false");
    boton.setAttribute(
      "aria-label",
      sonando ? "Silenciar Karibu — El Chino Ramos" : "Activar Karibu — El Chino Ramos",
    );
    boton.title = sonando ? "Karibu Instru — sonando" : "Karibu Instru — El Chino Ramos";
    boton.classList.toggle("on", sonando);
    if (boton.hasAttribute("data-bgm")) {
      boton.textContent = "♪ Karibu";
    } else {
      boton.textContent = sonando ? "❚❚" : "♪";
    }
  });
}

function observarReveals() {
  const nodos = app.querySelectorAll("[data-reveal], .bloque");
  if (!nodos.length) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    nodos.forEach((nodo) => nodo.classList.add("reveal"));
    return;
  }
  if (!state.revealObs) {
    state.revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("reveal");
          state.revealObs.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
  }
  nodos.forEach((nodo, i) => {
    if (nodo.classList.contains("reveal")) return;
    const delay = nodo.classList.contains("ticket")
      ? Math.min(i * 70, 420)
      : Math.min(i * 40, 240);
    nodo.style.setProperty("--reveal-delay", `${delay}ms`);
    state.revealObs.observe(nodo);
  });
}

function engancharFotosVivas() {
  app.querySelectorAll(".pieza-foto").forEach((foto) => {
    if (foto.dataset.viva === "1") return;
    foto.dataset.viva = "1";
    const clear = () => foto.classList.remove("tap");
    foto.addEventListener(
      "pointerdown",
      () => {
        foto.classList.add("tap");
      },
      { passive: true },
    );
    foto.addEventListener("pointerup", clear, { passive: true });
    foto.addEventListener("pointercancel", clear, { passive: true });
    foto.addEventListener("pointerleave", clear, { passive: true });
  });
}

function diferirVideos() {
  const videos = app.querySelectorAll("video[data-src]");
  if (!videos.length) return;
  const load = (video) => {
    if (video.dataset.loaded === "1") return;
    const src = video.dataset.src;
    if (!src) return;
    video.src = src;
    video.dataset.loaded = "1";
    video.load();
    const play = video.play();
    if (play && typeof play.catch === "function") play.catch(() => {});
  };
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    videos.forEach(load);
    return;
  }
  if (!state.videoObs) {
    state.videoObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          load(entry.target);
          state.videoObs.unobserve(entry.target);
        });
      },
      { rootMargin: "200px 0px", threshold: 0.01 },
    );
  }
  videos.forEach((video) => state.videoObs.observe(video));
}

function initBgm() {
  const frame = app.querySelector("#bgm-sc");
  const audio = app.querySelector("#bgm-audio");
  const botones = [...app.querySelectorAll("[data-bgm], [data-bgm-fab]")];
  if (!audio || !botones.length || audio.dataset.ready === "1") return;
  audio.dataset.ready = "1";
  audio.volume = 0.78;
  audio.muted = true;
  pintarBgm(false);

  let widget = null;
  let sonando = false;
  let usandoSc = false;
  let scListo = false;

  const setSonando = (valor) => {
    sonando = valor;
    pintarBgm(valor);
  };

  const playMp3 = async () => {
    audio.muted = false;
    audio.volume = 0.78;
    try {
      await audio.play();
      usandoSc = false;
      setSonando(true);
      return true;
    } catch {
      setSonando(false);
      return false;
    }
  };

  const pauseAll = () => {
    audio.pause();
    audio.muted = true;
    if (widget && scListo) {
      try {
        widget.pause();
      } catch {
        /* ignore */
      }
    }
    usandoSc = false;
    setSonando(false);
  };

  const bootWidget = () => {
    if (!frame || widget || !window.SC?.Widget) return false;
    widget = window.SC.Widget(frame);
    widget.bind(window.SC.Widget.Events.READY, () => {
      scListo = true;
      try {
        widget.setVolume(78);
      } catch {
        /* ignore */
      }
    });
    widget.bind(window.SC.Widget.Events.PLAY, () => {
      usandoSc = true;
      audio.pause();
      audio.muted = true;
      setSonando(true);
    });
    widget.bind(window.SC.Widget.Events.PAUSE, () => {
      if (usandoSc) setSonando(false);
    });
    widget.bind(window.SC.Widget.Events.FINISH, () => {
      try {
        widget.seekTo(0);
        widget.play();
      } catch {
        /* ignore */
      }
    });
    widget.bind(window.SC.Widget.Events.ERROR, () => {
      usandoSc = false;
    });
    return true;
  };

  bootWidget();
  if (!widget) {
    let tries = 0;
    const timer = setInterval(() => {
      tries += 1;
      if (bootWidget() || tries > 40) clearInterval(timer);
    }, 250);
  }

  const warm = () => {
    audio.muted = true;
    const p = audio.play();
    if (p && typeof p.then === "function") {
      p.then(() => {
        audio.pause();
        audio.currentTime = 0;
      }).catch(() => {});
    }
  };
  warm();

  const toggle = async (evento) => {
    evento?.preventDefault?.();
    if (sonando) {
      pauseAll();
      return;
    }

    const mp3Ok = await playMp3();

    if (widget && scListo) {
      try {
        widget.setVolume(78);
        widget.play();
        window.setTimeout(() => {
          if (!usandoSc && !mp3Ok) setSonando(false);
        }, 1200);
      } catch {
        if (!mp3Ok) setSonando(false);
      }
    } else if (!mp3Ok) {
      setSonando(false);
    }
  };

  botones.forEach((boton) => {
    boton.addEventListener("click", toggle);
  });

  document.addEventListener(
    "visibilitychange",
    () => {
      if (document.hidden && sonando) pauseAll();
    },
    { passive: true },
  );
}

render();
