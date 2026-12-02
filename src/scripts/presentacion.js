import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

function iniciar() {
  const raiz = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const SVG = "http://www.w3.org/2000/svg";

  gsap.registerPlugin(ScrollTrigger);
  // Los viajes duran su tiempo real aunque un equipo lento pierda cuadros.
  gsap.ticker.lagSmoothing(0);
  ScrollTrigger.config({ ignoreMobileResize: true });
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  const calma = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Contenido generado ----------

  // 100 envases; 9 coloreados, repartidos por el campo.
  const reciclados = new Set([7, 18, 24, 35, 41, 56, 63, 79, 92]);
  const formas = [["botella", "0 0 60 140"], ["bidon", "0 0 100 140"], ["vaso", "0 0 80 140"], ["tapa", "0 0 100 140"]];
  for (let i = 0; i < 100; i++) {
    const [id, caja] = formas[(i * 7 + Math.floor(i / 10) * 3) % formas.length];
    const svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("viewBox", caja);
    const use = document.createElementNS(SVG, "use");
    use.setAttribute("href", "#" + id);
    svg.append(use);
    if (reciclados.has(i)) svg.classList.add("si");
    $("#campo").append(svg);
  }

  // Titular partido en palabras; el texto completo sigue en el DOM.
  $$("[data-palabras]").forEach((el) => {
    const palabras = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    palabras.forEach((p, i) => {
      const s = document.createElement("span");
      s.className = "palabra";
      s.textContent = p;
      el.append(s, i < palabras.length - 1 ? " " : "");
    });
  });

  // Carril de pasos.
  const pasos = $$(".paso");
  const carril = $(".carril");
  const botones = pasos.map((paso, i) => {
    const b = document.createElement("button");
    b.type = "button";
    const nombre = $("h3", paso).textContent;
    b.textContent = nombre;
    b.setAttribute("aria-label", nombre);
    b.addEventListener("click", () => irA(posicionPaso(i)));
    carril.append(b);
    return b;
  });

  // ---------- Entradas simples ----------

  if (!calma) {
    gsap.from(".portada h1", { y: 60, opacity: 0, duration: 1, ease: "power3.out" });
    gsap.from(".portada .lead, .portada .boton", { y: 30, opacity: 0, duration: .9, stagger: .12, delay: .25, ease: "power3.out" });
    gsap.from(".portada__bobina", { rotation: -120, scale: .8, transformOrigin: "50% 50%", duration: 1.6, ease: "power3.out" });
    gsap.to(".portada__bobina use", {
      rotation: 200, svgOrigin: "300 300", ease: "none",
      scrollTrigger: { trigger: ".portada", start: "top top", end: "bottom top", scrub: .6 },
    });
  }

  // ---------- El hilo ----------

  // Convierte "x,y x,y" (en %) en una curva suave dentro de la escena.
  function trazar(puntos, w, h) {
    const p = puntos.map(([x, y]) => [x * w / 100, y * h / 100]);
    let d = `M${p[0]}`;
    for (let i = 1; i < p.length - 1; i++) {
      const [ax, ay] = p[i - 1], [bx, by] = p[i], [cx, cy] = p[i + 1];
      const r = Math.min(90, Math.hypot(bx - ax, by - ay) / 2, Math.hypot(cx - bx, cy - by) / 2);
      const a = Math.atan2(ay - by, ax - bx), c = Math.atan2(cy - by, cx - bx);
      d += `L${bx + r * Math.cos(a)},${by + r * Math.sin(a)}Q${bx},${by} ${bx + r * Math.cos(c)},${by + r * Math.sin(c)}`;
    }
    return d + `L${p[p.length - 1]}`;
  }

  const hilos = $$("[data-hilo]").map((escena) => {
    const svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("class", "hilo-svg");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(SVG, "path");
    svg.append(path);
    escena.prepend(svg);
    return { escena, path, puntos: escena.dataset.hilo.split(" ").map((s) => s.split(",").map(Number)), avance: calma ? 1 : 0 };
  });
  function pintar(h) {
    h.path.style.strokeDasharray = h.largo;
    h.path.style.strokeDashoffset = h.largo * (1 - h.avance);
    h.path.style.visibility = h.avance > 0 ? "visible" : "hidden";
  }
  function medir() {
    hilos.forEach((h) => {
      h.path.setAttribute("d", trazar(h.puntos, h.escena.clientWidth, h.escena.clientHeight));
      h.largo = h.path.getTotalLength() || 1;
      pintar(h);
    });
  }
  medir();
  ScrollTrigger.addEventListener("refreshInit", medir);

  // ---------- Escenas, en orden de página ----------

  let stProceso, stRetorno;

  function entrar(escena) {
    if (calma) return;
    const els = $$("[data-entra]", escena);
    const titulo = $("h2", escena);
    if (titulo && !titulo.hasAttribute("data-palabras")) els.unshift(titulo);
    if (!els.length) return;
    gsap.from(els, {
      y: 36, opacity: 0, duration: .8, stagger: .09, ease: "power3.out",
      scrollTrigger: { trigger: escena, start: "top 60%", once: true },
    });
  }

  $$(".escena").forEach((escena) => {
    const hilo = hilos.find((h) => h.escena === escena);
    if (hilo && !calma) {
      if (escena.id === "inicio") {
        gsap.to(hilo, { avance: 1, duration: 2.2, delay: .7, ease: "power2.inOut", onUpdate: () => pintar(hilo) });
      } else {
        gsap.to(hilo, {
          avance: 1, ease: "none", onUpdate: () => pintar(hilo),
          scrollTrigger: { trigger: escena, start: "top 85%", end: "top top", scrub: .4 },
        });
      }
    }
    if (escena.id !== "inicio" && escena.id !== "proceso") entrar(escena);

    if (escena.id === "problema" && !calma) {
      gsap.from("#campo svg", { opacity: 0, y: 24, duration: .5, stagger: { each: .008, from: "random" }, ease: "power2.out", scrollTrigger: { trigger: escena, start: "top 60%", once: true } });
      gsap.from("#campo .si", { fill: "#b9c6ca", duration: .5, stagger: .12, delay: .9, scrollTrigger: { trigger: escena, start: "top 60%", once: true } });
    }
    if (escena.id === "propuesta" && !calma) {
      gsap.from(".palabra", { y: 70, opacity: 0, duration: .8, stagger: .07, ease: "power3.out", scrollTrigger: { trigger: escena, start: "top 55%", once: true } });
    }
    if (escena.id === "proceso") montarProceso(escena);
    if (escena.id === "retorno") montarRetorno(escena);
    if (escena.id === "marco" && !calma) {
      [[".cerro--3", 130], [".cerro--2", 190], [".cerro--1", 80]].forEach(([s, y]) =>
        gsap.from(s, { y, ease: "none", scrollTrigger: { trigger: escena, start: "top bottom", end: "top top", scrub: .5 } }));
    }
    if (escena.id === "marketing" && !calma) {
      gsap.from(".campo__dibujo", { y: 120, rotation: -5, duration: 1, stagger: .15, ease: "power3.out", scrollTrigger: { trigger: escena, start: "top 55%", once: true } });
    }
    if (escena.id === "sustentabilidad" && !calma) {
      gsap.from(".sol", { y: 190, duration: 1.4, ease: "power2.out", scrollTrigger: { trigger: escena, start: "top 55%", once: true } });
    }
    if (escena.id === "cierre" && !calma) {
      gsap.fromTo(".cierre__bobina use", { rotation: -260, svgOrigin: "300 300" }, { rotation: 0, svgOrigin: "300 300", ease: "none", scrollTrigger: { trigger: escena, start: "top bottom", end: "top top", scrub: .6 } });
    }
  });

  function montarProceso(escena) {
    let actual = -1;
    function mostrar(i, dir) {
      if (i === actual) return;
      const anterior = pasos[actual];
      actual = i;
      pasos.forEach((p, k) => {
        p.classList.toggle("activo", k === i);
        gsap.killTweensOf($$("*", p));
        gsap.set([$(".paso__dibujo", p), $(".paso__texto", p)], { clearProps: "all" });
      });
      botones.forEach((b, k) => {
        b.classList.toggle("hecho", k <= i);
        if (k === i) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
      });
      carril.style.setProperty("--avance", i / (pasos.length - 1));
      if (calma || !anterior) return;
      const nuevo = pasos[i];
      gsap.from($(".paso__dibujo", nuevo), { x: 140 * dir, opacity: 0, duration: .7, ease: "power3.out" });
      gsap.from($(".paso__texto", nuevo), { y: 40, opacity: 0, duration: .6, delay: .1, ease: "power3.out" });
      detalle(i);
    }

    // Un movimiento propio por paso, sobre piezas que siempre terminan en su sitio.
    function detalle(i) {
      const p = pasos[i];
      const vuelve = { duration: .9, delay: .25, ease: "power3.out", overwrite: true };
      if (i === 0) gsap.fromTo($$(".pet, .pp", p), { y: -120 }, { y: 0, stagger: .1, ...vuelve });
      if (i === 1) gsap.fromTo($("path.hilo", p), { rotation: -110, svgOrigin: "320 328" }, { rotation: 0, svgOrigin: "320 328", ...vuelve, ease: "elastic.out(1,.5)", duration: 1.4 });
      if (i === 2) gsap.fromTo($$("use", p), { y: -110 }, { y: 0, stagger: .12, ...vuelve });
      if (i === 3) gsap.fromTo($$(".burbujas circle", p), { y: 120, opacity: 0 }, { y: 0, opacity: 1, stagger: .08, ...vuelve });
      if (i === 4) {
        gsap.fromTo($$(".cuchilla path", p), { rotation: -180, transformOrigin: "50% 50%" }, { rotation: 0, transformOrigin: "50% 50%", ...vuelve, duration: 1.6 });
        gsap.fromTo($$(".hojuelas", p), { y: -110, opacity: 0 }, { y: 0, opacity: 1, stagger: .15, ...vuelve });
      }
      if (i === 5 || i === 6) {
        const t = $(".trazo", p), l = t.getTotalLength();
        gsap.fromTo(t, { strokeDasharray: l, strokeDashoffset: l }, { strokeDashoffset: 0, ...vuelve, duration: 1.3 });
      }
      if (i === 7) gsap.fromTo($(".capas"), { attr: { y: 374, height: 0 } }, { attr: { y: 178, height: 196 }, duration: 2, delay: .25, ease: "none", overwrite: true });
    }

    stProceso = ScrollTrigger.create({
      trigger: escena, start: "top top", end: () => "+=" + innerHeight * 5.6, pin: true,
      onUpdate: (s) => mostrar(Math.min(pasos.length - 1, Math.round(s.progress * (pasos.length - 1))), s.direction),
    });
    mostrar(0, 1);
  }

  function montarRetorno(escena) {
    const hilo = $(".ciclo__hilo");
    const largo = hilo.getTotalLength();
    if (calma) return;
    const tl = gsap.timeline({ scrollTrigger: { trigger: escena, start: "top top", end: () => "+=" + innerHeight * 1.2, pin: true, scrub: .5 } });
    tl.fromTo(hilo, { strokeDasharray: largo, strokeDashoffset: largo }, { strokeDashoffset: 0, ease: "none", duration: 4 }, 0);
    $$(".nodo").forEach((n, i) => {
      if (i) tl.from(n, { scale: .3, opacity: 0, transformOrigin: "50% 50%", duration: .5, ease: "power2.out" }, i - .3);
    });
    $$(".ciclo__rotulos text").forEach((t, i) => { if (i) tl.from(t, { opacity: 0, duration: .4 }, i); });
    stRetorno = tl.scrollTrigger;
  }

  gsap.to(".progreso span", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: true } });

  // ---------- Modo exposición ----------

  const posicionPaso = (i) => stProceso.start + (stProceso.end - stProceso.start) * (i / (pasos.length - 1));
  const tope = () => ScrollTrigger.maxScroll(window);

  // Todas las paradas, medidas en el momento (cambian al redimensionar).
  function paradas() {
    const lista = [];
    $$(".escena").forEach((e) => {
      if (e.id === "proceso") { pasos.forEach((_, i) => lista.push(posicionPaso(i))); return; }
      if (e.id === "retorno" && stRetorno) { lista.push(stRetorno.start, stRetorno.end); return; }
      // Escenas no fijadas: su posición real en el documento.
      lista.push(e.getBoundingClientRect().top + scrollY);
    });
    return lista.map((y) => Math.round(Math.min(y, tope())));
  }

  let viaje = null, destino = null;
  function irA(y) {
    destino = Math.round(y);
    if (viaje) viaje.kill();
    if (calma) { scrollTo(0, destino); destino = null; return; }
    const pos = { y: scrollY };
    const dist = Math.abs(destino - scrollY) / innerHeight;
    viaje = gsap.to(pos, {
      y: destino, duration: gsap.utils.clamp(.6, 1.6, .5 + dist * .5), ease: "power2.inOut",
      onUpdate: () => scrollTo(0, pos.y),
      onComplete: () => { viaje = null; destino = null; },
    });
  }
  function soltar() { if (viaje) { viaje.kill(); viaje = null; destino = null; } }
  addEventListener("wheel", soltar, { passive: true });
  addEventListener("touchstart", soltar, { passive: true });

  function avanzar(sentido) {
    const desde = destino ?? scrollY;
    const lista = paradas();
    let y = lista.find((p) => p > desde + 4);
    if (sentido < 0) { y = undefined; for (let i = lista.length - 1; i >= 0; i--) if (lista[i] < desde - 4) { y = lista[i]; break; } }
    if (y !== undefined) irA(y);
  }

  addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    // Espacio siempre avanza; Enter sigue activando el botón o enlace enfocado.
    const accion = {
      ArrowDown: () => avanzar(1), ArrowRight: () => avanzar(1), PageDown: () => avanzar(1),
      ArrowUp: () => avanzar(-1), ArrowLeft: () => avanzar(-1), PageUp: () => avanzar(-1),
      " ": () => avanzar(e.shiftKey ? -1 : 1),
      Home: () => irA(0), End: () => irA(tope()),
      f: () => (document.fullscreenElement ? document.exitFullscreen() : raiz.requestFullscreen()),
    }[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (!accion) return;
    e.preventDefault();
    if (!(e.repeat && e.key.toLowerCase() === "f")) accion();
  });

  addEventListener("keyup", (e) => { if (e.key === " " && e.target.closest?.("button")) e.preventDefault(); });

  $(".portada .boton").addEventListener("click", (e) => { e.preventDefault(); avanzar(1); });

  // Al cambiar de tamaño (F, proyector) se vuelve a la parada en la que se estaba.
  let indice = 0;
  let redimensionando = 0;
  addEventListener("scroll", () => {
    if (redimensionando) return;
    const l = paradas();
    indice = l.reduce((m, p, i) => (Math.abs(p - scrollY) < Math.abs(l[m] - scrollY) ? i : m), 0);
  }, { passive: true });
  addEventListener("resize", () => {
    if (matchMedia("(pointer: coarse)").matches) return;
    soltar();
    clearTimeout(redimensionando);
    redimensionando = setTimeout(() => {
      ScrollTrigger.refresh();
      scrollTo(0, paradas()[indice]);
      redimensionando = 0;
    }, 320);
  });

  // La tipografía cambia las medidas: se recalcula cuando termina de cargar.
  document.fonts.ready.then(() => ScrollTrigger.refresh());
  window.__spoolListo = true;
}

// Si algo falla, se deshace todo y la página queda como documento legible.
const contexto = gsap.context(() => {});
try {
  contexto.add(iniciar);
} catch (error) {
  console.error(error);
  contexto.revert();
  document.documentElement.classList.remove("js");
}
