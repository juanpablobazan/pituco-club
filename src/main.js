import { gruposDe, lookDelDia, moneda, piezas } from "./catalog.js";

const CLAVE = "pituco-noche";
const WHATSAPP_NEGOCIO = "5492617569510";
const WHATSAPP_LABEL = "+54 9 261 756-9510";
const IG = "https://www.instagram.com/pitucoclub/";
const TEXTO_DROP =
  "Quiero aviso del próximo drop Pituco Club";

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

function agotada(pieza) {
  if (pieza.talles.length) return tallesLibres(pieza).length === 0;
  return queda(pieza) <= 0;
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
  const lineas = state.cuenta.map(
    (item) => `• ${item.nombre}${detalleCuenta(item)}`,
  );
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
    ${state.vista === "guardarropa" ? vistaGuardarropa() : ""}
    ${state.vista === "cuenta" ? vistaCuenta() : ""}
  `;
  state.pulsoId = "";
  enganchar();
  observarReveals();
  engancharFotosVivas();
}

function navBotones(pulso) {
  const items = [
    ["noche", "La noche"],
    ["guardarropa", "Guardarropa"],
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
    ? "Prendas para ella. Elegí, armá la cuenta y pedí por WhatsApp en un tap."
    : "Prendas para él. Elegí talle, armá la cuenta y pedí por WhatsApp en un tap.";
  const look = lookDelDia(state.linea);

  return `
    <section class="hero" aria-label="Inicio">
      <div class="hero-plano">
        <p class="puerta hero-estado"><span class="punto"></span> El guardarropa está abierto</p>
        <h1 class="hero-marca">${marca}</h1>
        <p class="hero-bajada">${bajada}</p>
        <div class="hero-cta">
          <button class="primario" type="button" data-ir-look>Ver look del día</button>
          <a class="secundario" href="${linkWhatsApp("Hola Pituco Club, quiero ver el guardarropa.")}" target="_blank" rel="noopener noreferrer">WhatsApp ${WHATSAPP_LABEL}</a>
        </div>
      </div>
    </section>

    <section class="bloque look-dia" id="look-dia" aria-label="Look del día">
      <div class="bloque-cabeza">
        <p class="look-eyebrow">Drop de la noche</p>
        <h2 class="bloque-titulo">Look del día</h2>
        <p class="bloque-texto">Una pieza. Si te cierra, pedila. El guardarropa completo está un tap más abajo.</p>
      </div>
      ${ticket(look, "h3", { destacado: true })}
      <div class="hero-cta look-cta">
        <button class="secundario" type="button" data-ir-guardarropa>Ver todo el guardarropa</button>
      </div>
    </section>

    <section class="bloque dual" aria-label="Líneas">
      <h2 class="bloque-titulo">Dos líneas. Una noche.</h2>
      <p class="bloque-texto">Pituco para él. Pituca para ella. Mismo guardarropa, mismo brillo.</p>
      <div class="dual-grid">
        <button type="button" class="dual-card" data-linea-hero="pituco" aria-pressed="${!esPituca}">
          <img src="/logo.jpg" alt="" width="200" height="200" />
          <span>Pituco</span>
        </button>
        <button type="button" class="dual-card" data-linea-hero="pituca" aria-pressed="${esPituca}">
          <img src="/logo-pituca.jpg" alt="" width="200" height="200" />
          <span>Pituca</span>
        </button>
      </div>
    </section>

    <section class="bloque lead-vip" aria-label="Próximo drop">
      <h2 class="bloque-titulo">Avisame del próximo drop</h2>
      <p class="bloque-texto">Stock nuevo, primero a vos. Un mensaje y quedás en la lista VIP.</p>
      <a class="primario" href="${linkWhatsApp(TEXTO_DROP)}" target="_blank" rel="noopener noreferrer">Avisame del próximo drop</a>
    </section>

    <section class="bloque reel" aria-label="Reel">
      <h2 class="bloque-titulo">La noche en movimiento</h2>
      <p class="bloque-texto">${esPituca ? "Pituca en movimiento — el guardarropa de ella." : "Un gusto de lo que se vive con el guardarropa abierto."}</p>
      <div class="reel-marco">
        <video
          class="reel-video"
          src="${esPituca ? "/pituca-reel.mp4" : "/pituco-reel.mp4"}"
          playsinline
          muted
          loop
          autoplay
          controls
          poster="${esPituca ? "/logo-pituca.jpg" : "/logo.jpg"}"
        ></video>
      </div>
    </section>

    <section class="bloque pedido" aria-label="Cómo pedir">
      <h2 class="bloque-titulo">Cómo pedís</h2>
      <ol class="pasos">
        <li>Elegís prenda y talle.</li>
        <li>Armás la cuenta.</li>
        <li>Un tap abre WhatsApp con el pedido listo.</li>
      </ol>
      <div class="hero-cta">
        <button class="primario" type="button" data-ir-cuenta ${state.cuenta.length ? "" : "disabled"}>
          Pedir por WhatsApp (${state.cuenta.length})
        </button>
      </div>
      <p class="whatsapp">WhatsApp del negocio: ${WHATSAPP_LABEL}</p>
    </section>

    <footer class="pie">
      <p class="pie-marca">${marca}</p>
      <p class="pie-meta">Mendoza · Guardarropa VIP · pitucoclub.com</p>
      <div class="pie-links">
        <a href="${IG}" target="_blank" rel="noopener noreferrer">Instagram</a>
        <a href="${linkWhatsApp(TEXTO_DROP)}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
      </div>
    </footer>
  `;
}

function vistaGuardarropa() {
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
    <div class="filtros" role="toolbar" aria-label="Filtrar guardarropa">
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
  if (agotada(pieza)) {
    return `<p class="existencia agotado">Agotado</p>`;
  }
  if (pieza.talles.length) {
    const libres = tallesLibres(pieza);
    return `<p class="existencia">Talles: ${libres.join(" · ")}</p>`;
  }
  if (typeof pieza.stock === "number") {
    const restantes = queda(pieza);
    return `<p class="existencia">${pieza.color ? `${pieza.color} · ` : ""}${restantes === 1 ? "Queda 1" : `Quedan ${Math.max(restantes, 0)}`}</p>`;
  }
  return "";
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
      ? "Ya está en la cuenta"
      : faltaTalle
        ? "Elegí un talle"
        : opts.destacado
          ? "Sumar y pedir"
          : "Sumar a la cuenta";
  const visual = pieza.foto
    ? `<div class="pieza-foto"><img src="${pieza.foto}" alt="${escapeHtml(pieza.nombre)}" width="640" height="800" loading="lazy" decoding="async" /></div>`
    : pieza.tela === "perfume"
      ? `<div class="swatch perfume" aria-hidden="true"><div class="frasco"></div></div>`
      : `<div class="swatch ${pieza.tela || ""}" aria-hidden="true"></div>`;
  const talles = pieza.talles.length
    ? `<ul class="talles" aria-label="Talles disponibles">${pieza.talles
        .map((talle) => {
          const tomado = enCuenta(pieza.id, talle);
          return `<li><button type="button" data-talle="${talle}" data-id="${pieza.id}" aria-pressed="${talleElegido === talle}" ${tomado ? "disabled" : ""} title="${tomado ? "Agotado" : `Talle ${talle}`}">${talle}${tomado ? " · ×" : ""}</button></li>`;
        })
        .join("")}</ul>`
    : "";

  return `
    <article class="ticket${opts.destacado ? " ticket-drop" : ""}${sinStock ? " ticket-agotado" : ""}${state.pulsoId === pieza.id ? " entra" : ""}" data-reveal>
      ${opts.destacado ? `<p class="drop-sello">Look del día</p>` : ""}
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
      <h2>Cuenta</h2>
      ${vacia ? `<p class="vacia">Todavía no sumaste nada. El guardarropa sigue abierto.</p>` : lineas}
      <div class="total"><span>Total</span><strong>${moneda(total())}</strong></div>
      <p class="cuenta-linea">Línea ${etiquetaLineaPedido()}</p>
      <div class="acciones-cuenta">
        <button class="primario" type="button" data-whatsapp ${vacia ? "disabled" : ""}>Pedir por WhatsApp</button>
        <button class="secundario" type="button" data-copiar ${vacia ? "disabled" : ""}>Copiar pedido</button>
        <a class="secundario ig-pedido" href="https://ig.me/m/pitucoclub" target="_blank" rel="noopener noreferrer">Escribir por Instagram</a>
      </div>
      <p class="whatsapp">WhatsApp del negocio: ${WHATSAPP_LABEL}</p>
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

  app.querySelectorAll("[data-linea-hero]").forEach((boton) => {
    boton.addEventListener("click", () => {
      state.linea = boton.dataset.lineaHero;
      state.filtro = "todo";
      state.vista = "noche";
      state.aviso = "";
      render();
      document.getElementById("look-dia")?.scrollIntoView({ behavior: "smooth" });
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

  app.querySelector("[data-ir-look]")?.addEventListener("click", () => {
    document.getElementById("look-dia")?.scrollIntoView({ behavior: "smooth" });
  });

  app.querySelector("[data-ir-guardarropa]")?.addEventListener("click", () => {
    state.vista = "guardarropa";
    state.aviso = "";
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  app.querySelector("[data-ir-cuenta]")?.addEventListener("click", () => {
    if (!state.cuenta.length) return;
    state.vista = "cuenta";
    state.aviso = "";
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
    abrirWhatsapp();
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
    state.aviso = `${id}${pieza.talles.length ? "Ese talle ya está en la cuenta." : "Agotado."}`;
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
      boton.textContent = sonando ? "♪ Karibu" : "♪ Karibu";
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
