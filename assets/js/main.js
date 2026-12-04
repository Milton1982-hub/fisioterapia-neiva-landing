import {
  SITE,
  addressLabel,
  buildJsonLd,
  captureUtm,
  hydrateWhatsAppLinks,
  isAddressConfigured,
  isEmailConfigured,
  isWhatsAppConfigured,
  mapsHref,
  phoneLabel,
  track,
  trackWhatsAppClicks,
  utmSummary,
  waLink,
} from "./site.config.js";

const $ = (selector, context = document) => context.querySelector(selector);
const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const prefersReducedMotion = () => reduceMotion.matches;

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (character) => {
    const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return map[character];
  });

function setMeta(attribute, key, content) {
  if (!content) return;
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.append(element);
  }
  element.setAttribute("content", content);
}

function syncMeta() {
  const isPrivacy = document.documentElement.dataset.page === "privacy";
  const title = isPrivacy ? `Política de privacidad | ${SITE.name}` : SITE.seo.title;
  const description = isPrivacy
    ? `Política de privacidad y tratamiento de datos de ${SITE.name}.`
    : SITE.seo.description;
  const canonicalUrl = isPrivacy
    ? new URL("privacidad.html", `${SITE.url.replace(/\/$/, "")}/`).href
    : SITE.url;
  const ogImage = new URL(SITE.seo.ogImage, SITE.url).href;

  document.title = title;
  setMeta("name", "description", description);
  setMeta("name", "theme-color", SITE.seo.themeColor);
  setMeta("property", "og:title", isPrivacy ? title : SITE.seo.ogTitle);
  setMeta("property", "og:description", isPrivacy ? description : SITE.seo.ogDescription);
  setMeta("property", "og:image", ogImage);
  setMeta("property", "og:image:alt", SITE.seo.ogImageAlt);
  setMeta("property", "og:locale", SITE.seo.locale);
  setMeta("property", "og:url", canonicalUrl);
  setMeta("name", "twitter:card", "summary_large_image");

  let canonical = document.head.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement("link");
    canonical.rel = "canonical";
    document.head.append(canonical);
  }
  canonical.href = canonicalUrl;

  const structuredData = $("#structuredData");
  if (structuredData) {
    structuredData.textContent = JSON.stringify(buildJsonLd());
  }
}

function applyConfig() {
  const bindings = {
    name: SITE.name,
    tagline: SITE.tagline,
    city: SITE.city,
    department: SITE.department,
    responseNote: SITE.responseNote,
  };

  $$("[data-site]").forEach((element) => {
    const value = bindings[element.dataset.site];
    if (value) element.textContent = value;
  });

  $$("[data-phone]").forEach((element) => {
    element.textContent = phoneLabel();
  });

  $$("[data-address]").forEach((element) => {
    element.textContent = addressLabel();
  });

  $$("[data-email]").forEach((element) => {
    const configured = isEmailConfigured();
    const row = element.closest("[data-email-row]");
    if (row) row.hidden = !configured;
    if (!configured) return;
    element.textContent = SITE.email;
    if (element.tagName === "A") element.href = `mailto:${SITE.email}`;
  });

  $$("[data-privacy-link]").forEach((element) => {
    element.href = SITE.legal.privacyUrl;
  });

  $$("[data-maps-link]").forEach((element) => {
    const href = mapsHref();
    if (!href) {
      element.setAttribute("aria-disabled", "true");
      return;
    }
    element.href = href;
    const wrapper = element.closest("[data-maps-wrap]");
    if (wrapper) wrapper.hidden = false;
  });

  $$("[data-maps-wrap]").forEach((element) => {
    if (!isAddressConfigured()) element.hidden = true;
  });

  const hours = $("[data-hours]");
  const hoursFallback = $("[data-hours-fallback]");
  if (hours) {
    if (SITE.hours.length) {
      hours.innerHTML = SITE.hours
        .map(
          (item) =>
            `<li><strong>${escapeHtml(item.days)} </strong><span>${escapeHtml(item.time)}</span></li>`,
        )
        .join("");
      if (hoursFallback) hoursFallback.hidden = true;
    } else {
      hours.hidden = true;
      if (hoursFallback) hoursFallback.hidden = false;
    }
  }

  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  const pending = $("[data-wa-pending]");
  if (pending) pending.hidden = isWhatsAppConfigured();

  const needsPreview =
    !isWhatsAppConfigured() || !isAddressConfigured() || SITE.url.includes(".example");
  const preview = $("[data-preview]");
  if (preview) preview.hidden = !needsPreview;

  $$('a[target="_blank"]').forEach((link) => {
    if (!link.rel.includes("noopener")) link.rel = `${link.rel} noopener`.trim();
  });

  syncMeta();
}

function initHeader() {
  const header = $("#siteHeader");
  if (!header) return;

  const update = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  update();
  window.addEventListener("scroll", update, { passive: true });
}

function setInert(element, value) {
  if ("inert" in element) {
    element.inert = value;
    return;
  }
  if (value) element.setAttribute("aria-hidden", "true");
  else element.removeAttribute("aria-hidden");
}

function initNav() {
  const header = $("#siteHeader");
  const toggle = $("#navToggle");
  const nav = $("#siteNav");
  if (!header || !toggle || !nav) return;

  const mobile = window.matchMedia("(max-width: 900px)");
  let lastFocus = null;
  let isOpen = false;

  function openNav() {
    lastFocus = document.activeElement;
    isOpen = true;
    setInert(nav, false);
    nav.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Cerrar menú");
    document.body.classList.add("nav-open");
    const first = nav.querySelector("a[href], button:not([disabled])");
    if (first) requestAnimationFrame(() => first.focus());
  }

  function closeNav({ restoreFocus = true } = {}) {
    isOpen = false;
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Abrir menú");
    document.body.classList.remove("nav-open");
    if (mobile.matches) setInert(nav, true);
    if (restoreFocus && lastFocus) lastFocus.focus();
  }

  function syncViewport() {
    if (mobile.matches) {
      if (!isOpen) setInert(nav, true);
      return;
    }
    closeNav({ restoreFocus: false });
    setInert(nav, false);
  }

  syncViewport();
  if (typeof mobile.addEventListener === "function") {
    mobile.addEventListener("change", syncViewport);
  } else {
    mobile.addListener(syncViewport);
  }

  toggle.addEventListener("click", () => {
    if (isOpen) closeNav();
    else openNav();
  });

  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeNav({ restoreFocus: false });
  });

  document.addEventListener("keydown", (event) => {
    if (!isOpen) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeNav();
      return;
    }

    if (event.key !== "Tab") return;

    const focusable = $$(
      "a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex='-1'])",
      nav,
    ).filter((element) => !element.hidden && element.offsetParent !== null);

    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (isOpen && !header.contains(event.target)) closeNav();
  });
}

function initActiveNav() {
  const links = $$('.nav a[href^="#"]');
  if (!links.length || !("IntersectionObserver" in window)) return;

  const sections = links
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (!sections.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (!visible) return;

      links.forEach((link) => link.removeAttribute("aria-current"));
      const active = links.find((link) => link.getAttribute("href") === `#${visible.target.id}`);
      if (active) active.setAttribute("aria-current", "true");
    },
    { rootMargin: "-32% 0px -58% 0px", threshold: [0, 0.25, 0.5] },
  );

  sections.forEach((section) => observer.observe(section));
}

function initReveal() {
  const items = $$(".reveal");
  if (!items.length) return;

  if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-in"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, instance) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        instance.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
  );

  items.forEach((item) => observer.observe(item));
}

/* Holograma del hero: figura anatómica con shader WebGL.
   Se conservan el shader, la animación y las coordenadas de las zonas
   del hero de referencia; aquí solo se integran con el DOM del sitio. */
function initHologram() {
  const hero = $("[data-holo]");
  if (!hero) return;

  const stage = $("[data-holo-stage]", hero);
  const glc = $("[data-holo-gl]", hero);
  const fx = $("[data-holo-fx]", hero);
  const box = $("[data-holo-zones]", hero);
  const info = $("[data-holo-info]", hero);
  if (!stage || !glc || !fx || !box || !info) return;

  const ctx = fx.getContext("2d");
  if (!ctx) return;

  const W = 387;
  const H = 800;
  /* Zonas: puntos en píxeles de la imagen original. Edita textos aquí. */
  const ZONES = [
    ["Cuello", [[217, 128]], "Cervicalgia, tensión muscular y molestias por postura."],
    ["Hombro", [[303, 172]], "Manguito rotador, hombro congelado y lesiones deportivas."],
    ["Codo y muñeca", [[326, 322], [322, 428], [119, 432]], "Tendinitis, túnel carpiano y sobrecarga por uso repetitivo."],
    ["Espalda baja", [[238, 318]], "Lumbalgia, ciática y fortalecimiento del core."],
    ["Cadera", [[264, 378]], "Dolor de cadera, movilidad y rehabilitación posquirúrgica."],
    ["Rodilla", [[156, 560], [250, 562]], "Ligamentos, menisco, desgaste articular y retorno al deporte."],
    ["Tobillo y pie", [[190, 728], [284, 738]], "Esguinces, fascitis plantar y reeducación de la marcha."],
  ];

  let sel = 5;
  let last = 0;
  let hold = 0;

  const still = prefersReducedMotion();
  const buttons = [];

  const pick = (index) => {
    sel = index;
    last = performance.now();
    info.textContent = ZONES[index][2];
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
  };

  ZONES.forEach((zone, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = zone[0];
    button.addEventListener("click", () => {
      pick(index);
      hold = performance.now() + 12000;
      if (still) draw(2600);
    });
    box.append(button);
    buttons.push(button);
  });

  pick(sel);

  /* ---------- WebGL: holograma ---------- */
  const gl = glc.getContext("webgl", { premultipliedAlpha: true });
  const uniforms = {};
  let ready = false;

  const VS = `attribute vec2 p;uniform vec4 r;varying vec2 v;
void main(){v=p;vec2 q=r.xy+p*r.zw;gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0.,1.);}`;

  const FS = `precision mediump float;varying vec2 v;uniform sampler2D t;uniform float T,R,M;
float h(float n){return fract(sin(n)*43758.5453);}
void main(){
 vec2 u=v;
 /* respiración: expande suavemente el torso */
 float chest=exp(-pow((u.y-.28)*8.,2.));
 u.x=.55+(u.x-.55)*(1.-M*.012*chest*sin(T*1.6));
 /* interferencia ocasional */
 float k=floor(T*9.),g=step(.94,h(k))*M;
 float band=step(abs(u.y-h(k+3.)),.018);
 u.x+=g*band*(h(k+7.)-.5)*.045;
 float s=.0012+g*band*.008;
 vec3 col=vec3(texture2D(t,u+vec2(s,0.)).r,texture2D(t,u).g,texture2D(t,u-vec2(s,0.)).b);
 float lum=dot(col,vec3(.3,.59,.11));
 /* barrido de escaneo */
 float sy=fract(T*.16)*1.3-.15,d=u.y-sy;
 float beam=exp(-d*d*5000.)+.35*exp(-max(-d,0.)*16.)*step(d,0.);
 col+=M*beam*smoothstep(.22,.75,lum)*vec3(.35,.95,1.);
 col*=1.-M*.07*(.5+.5*sin(v.y*900.-T*8.));
 col*=1.+M*.07*sin(T*5.2)*smoothstep(.5,1.,lum);
 /* aparición de pies a cabeza */
 float edge=1.-R*1.15;
 float vis=smoothstep(edge,edge+.08,v.y);
 col+=vec3(.5,.9,1.)*exp(-pow((v.y-edge-.04)*45.,2.))*lum*step(R,.999);
 /* bordes difuminados para fundirse con el fondo */
 float a=smoothstep(0.,.24,v.x)*smoothstep(1.,.72,v.x)*smoothstep(0.,.03,v.y)*smoothstep(1.,.92,v.y);
 /* el fondo oscuro de la foto se vuelve transparente */
 a*=smoothstep(.04,.24,lum)*vis;
 gl_FragColor=vec4(col*a,a);
}`;

  function initTexture(image) {
    if (!gl) return;
    const program = gl.createProgram();
    [
      [gl.VERTEX_SHADER, VS],
      [gl.FRAGMENT_SHADER, FS],
    ].forEach(([kind, source]) => {
      const shader = gl.createShader(kind);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    });
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const wrap of ["WRAP_S", "WRAP_T"]) {
      gl.texParameteri(gl.TEXTURE_2D, gl[`TEXTURE_${wrap}`], gl.CLAMP_TO_EDGE);
    }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    for (const name of ["r", "T", "R", "M"]) uniforms[name] = gl.getUniformLocation(program, name);
    ready = true;
  }

  /* ---------- Capa de efectos ---------- */
  let width = 0;
  let height = 0;
  let dpr = 1;
  let fig = { x: 0, y: 0, w: 0, h: 0 };
  let mx = 0;
  let my = 0;
  let px = 0;
  let py = 0;
  let labelFont = "500 13px system-ui, sans-serif";

  const dots = Array.from({ length: 70 }, () => ({
    a: Math.random() * 6.283,
    y: Math.random(),
    r: 0.25 + Math.random() * 0.45,
    s: 0.15 + Math.random() * 0.35,
    z: 0.6 + Math.random() * 1.6,
  }));

  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = stage.clientWidth;
    height = stage.clientHeight;
    for (const canvas of [glc, fx]) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
    }
    labelFont = `500 13px ${getComputedStyle(hero).fontFamily || "system-ui, sans-serif"}`;
  }

  function glow(x, y, radius, alpha) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, `rgba(255,235,230,${alpha})`);
    gradient.addColorStop(0.25, `rgba(255,90,95,${alpha * 0.7})`);
    gradient.addColorStop(1, "rgba(255,60,70,0)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 6.283);
    ctx.fill();
  }

  function ring(cx, cy, radius, rotation, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, radius, radius * 0.17, 0, rotation, rotation + 4.4);
    ctx.stroke();
  }

  function draw(ms) {
    const T = still ? 2.6 : ms / 1000;
    const R = still ? 1 : Math.min(1, T / 2.4);
    const E = R * R * (3 - 2 * R);
    px += (mx - px) * 0.05;
    py += (my - py) * 0.05;

    const fh = Math.min(height * 0.96, (width * 1.25 * H) / W);
    const fw = (fh * W) / H;
    const bob = still ? 0 : Math.sin(T * 0.9) * 5;
    fig = {
      w: fw,
      h: fh,
      x: (width - fw) / 2 + px * 14,
      y: (height - fh) / 2 + py * 8 + bob,
    };

    const k = fh / H;
    const X = (x) => fig.x + x * k;
    const Y = (y) => fig.y + y * k;
    const cx = X(215);
    const base = Y(760);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    if (ready) {
      gl.viewport(0, 0, glc.width, glc.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform4f(uniforms.r, fig.x / width, fig.y / height, fw / width, fh / height);
      gl.uniform1f(uniforms.T, T);
      gl.uniform1f(uniforms.R, E);
      gl.uniform1f(uniforms.M, still ? 0 : 1);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    ctx.globalCompositeOperation = "lighter";

    /* plataforma holográfica */
    [
      [0.52, 0.5, "rgba(255,90,95,.5)"],
      [0.4, -0.8, "rgba(159,232,239,.4)"],
      [0.28, 1.1, "rgba(255,90,95,.35)"],
    ].forEach(([radius, speed, color]) => ring(cx, base, fw * radius, T * speed, color));

    /* partículas orbitando */
    for (const dot of dots) {
      const y = ((dot.y - ((T * dot.s * 0.06) % 1)) + 1) % 1;
      const angle = dot.a + T * dot.s;
      const x = cx + Math.cos(angle) * fw * dot.r;
      const yy = fig.y + y * fh + Math.sin(angle) * fw * 0.05;
      const alpha = (0.2 + (0.35 * (Math.sin(angle) + 1)) / 2) * Math.sin(y * 3.1416) * E;
      ctx.fillStyle = `rgba(190,235,240,${alpha})`;
      ctx.beginPath();
      ctx.arc(x, yy, dot.z * (1 + Math.sin(angle) * 0.3), 0, 6.283);
      ctx.fill();
    }

    /* latido: doble pulso */
    const beatPhase = (T * 1.1) % 1;
    const beat = Math.exp(-beatPhase * 14) + 0.6 * Math.exp(-Math.abs(beatPhase - 0.28) * 22);
    glow(X(211), Y(218), k * (34 + beat * 26), (0.18 + beat * 0.45) * E);

    /* línea ECG que llega al corazón */
    const x0 = 0;
    const x1 = X(168);
    const ey = Y(207);
    const len = x1 - x0;
    const head = ((T * 0.38) % 1) * len;
    const wave = (u) => {
      const q = (((u / len) * 2.2) % 1);
      const g = (m, s, a) => a * Math.exp(-(((q - m) / s) ** 2));
      return (
        (g(0.4, 0.04, 5) - g(0.52, 0.012, 6) + g(0.56, 0.014, 34) - g(0.6, 0.014, 11) + g(0.76, 0.05, 8)) *
        k *
        Math.min(1, (len - u) / 30)
      );
    };
    ctx.lineWidth = 1.8;
    ctx.lineCap = "round";
    for (let u = Math.max(0, head - len * 0.45); u < head; u += 3) {
      const alpha = (1 - (head - u) / (len * 0.45)) * E * Math.min(1, u / 80);
      ctx.strokeStyle = `rgba(159,232,239,${alpha})`;
      ctx.beginPath();
      ctx.moveTo(x0 + u, ey - wave(u));
      ctx.lineTo(x0 + u + 3, ey - wave(u + 3));
      ctx.stroke();
    }

    /* puntos de articulación */
    ZONES.forEach((zone, i) => {
      zone[1].forEach(([x, y], j) => {
        const on = i === sel;
        const p = (T * 0.8 + i * 0.17 + j * 0.3) % 1;
        const sx = X(x);
        const sy = Y(y);
        glow(sx, sy, k * (on ? 34 : 16) * (1 + 0.15 * Math.sin(T * 3 + i)), (on ? 0.75 : 0.3) * E);
        ctx.strokeStyle = `rgba(255,${on ? 200 : 130},${on ? 200 : 130},${(1 - p) * (on ? 0.9 : 0.3) * E})`;
        ctx.lineWidth = on ? 1.8 : 1;
        ctx.beginPath();
        ctx.arc(sx, sy, k * (6 + p * (on ? 36 : 18)), 0, 6.283);
        ctx.stroke();
      });
    });

    /* etiqueta de la zona activa */
    const pts = ZONES[sel][1];
    const pt = pts.reduce((a, q) => (q[0] > a[0] ? q : a));
    const ax = X(pt[0]);
    const ay = Y(pt[1]);
    ctx.globalCompositeOperation = "source-over";
    ctx.font = labelFont;
    const tw = ctx.measureText(ZONES[sel][0]).width + 24;
    const t = still ? 1 : Math.min(1, (performance.now() - last) / 450);
    const lx = Math.min(width - tw - 12, Math.max(ax + 36, X(340)));
    const ly = ay - 46;
    ctx.globalAlpha = t * E;
    ctx.strokeStyle = "#9fe8ef";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(ax + (lx - ax) * 0.5 * t, ly);
    ctx.lineTo(lx, ly);
    ctx.stroke();
    ctx.fillStyle = "rgba(14,7,9,.82)";
    ctx.fillRect(lx, ly - 17, tw, 34);
    ctx.strokeRect(lx, ly - 17, tw, 34);
    ctx.fillStyle = "#f6eeee";
    ctx.textBaseline = "middle";
    ctx.fillText(ZONES[sel][0], lx + 12, ly + 1);
    ctx.globalAlpha = 1;
  }

  /* ---------- Bucle: se pausa fuera de pantalla ---------- */
  let raf = 0;
  let t0 = null;
  let visible = true;

  function loop(now) {
    if (t0 === null) t0 = now;
    if (!still && now > hold && now - last > 3600) pick((sel + 1) % ZONES.length);
    draw(now - t0);
    raf = requestAnimationFrame(loop);
  }

  function run() {
    cancelAnimationFrame(raf);
    if (still) draw(2600);
    else if (visible) raf = requestAnimationFrame(loop);
  }

  stage.addEventListener("pointermove", (event) => {
    const rect = stage.getBoundingClientRect();
    mx = (event.clientX - rect.left) / rect.width - 0.5;
    my = (event.clientY - rect.top) / rect.height - 0.5;
  });
  stage.addEventListener("pointerleave", () => {
    mx = 0;
    my = 0;
  });
  /* tocar una articulación la selecciona */
  stage.addEventListener("click", (event) => {
    const rect = stage.getBoundingClientRect();
    const k = fig.h / H;
    ZONES.forEach((zone, i) => {
      zone[1].forEach(([x, y]) => {
        if (
          Math.hypot(
            event.clientX - rect.left - fig.x - x * k,
            event.clientY - rect.top - fig.y - y * k,
          ) < 26
        ) {
          buttons[i].click();
        }
      });
    });
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else run();
  });

  const image = new Image();
  image.onload = () => {
    size();
    initTexture(image);
    if (!ready) {
      image.alt = "";
      image.style.cssText = "position:absolute;height:96%;left:50%;top:2%;transform:translateX(-50%)";
      stage.prepend(image);
    }
    pick(sel);
    run();

    if ("ResizeObserver" in window) {
      new ResizeObserver(() => {
        size();
        if (still) draw(2600);
      }).observe(stage);
    } else {
      window.addEventListener(
        "resize",
        () => {
          size();
          if (still) draw(2600);
        },
        { passive: true },
      );
    }

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        ([entry]) => {
          visible = entry.isIntersecting;
          run();
        },
        { threshold: 0.2 },
      ).observe(stage);
    }
  };
  image.src = "assets/img/holograma.webp";
}
function initForm() {
  const form = $("#contactForm");
  if (!form) return;

  const status = $("#formStatus");
  const consent = $("#consent");
  const consentError = $("#consentError");
  let started = false;

  const fields = [
    {
      element: $("#name"),
      validate: (value) => value.trim().length >= 2 || "Escribe tu nombre.",
    },
    {
      element: $("#phone"),
      validate: (value) => {
        const digits = value.replace(/\D/g, "");
        return (digits.length >= 7 && digits.length <= 15) || "Escribe un teléfono válido.";
      },
    },
    {
      element: $("#service"),
      validate: (value) => Boolean(value) || "Elige el motivo de tu consulta.",
    },
  ].filter((field) => field.element);

  function clearError(element) {
    const wrapper = element.closest(".field");
    if (wrapper) delete wrapper.dataset.invalid;
    element.removeAttribute("aria-invalid");
    const error = document.getElementById(`${element.id}Error`);
    if (error) error.textContent = "";
  }

  function showError(element, message) {
    const wrapper = element.closest(".field");
    if (wrapper) wrapper.dataset.invalid = "true";
    element.setAttribute("aria-invalid", "true");
    element.setAttribute("aria-describedby", `${element.id}Error`);
    const error = document.getElementById(`${element.id}Error`);
    if (error) error.textContent = message;
  }

  function validateField(field) {
    const result = field.validate(field.element.value);
    if (result === true) {
      clearError(field.element);
      return true;
    }
    showError(field.element, result);
    track("form_error", { field: field.element.name });
    return false;
  }

  form.addEventListener(
    "focusin",
    () => {
      if (started) return;
      started = true;
      track("form_start", { form: "contact" });
    },
    { once: true },
  );

  fields.forEach((field) => {
    field.element.addEventListener("input", () => clearError(field.element));
    field.element.addEventListener("blur", () => validateField(field));
  });

  consent?.addEventListener("change", () => {
    consent.removeAttribute("aria-invalid");
    if (consentError) consentError.textContent = "";
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const validFields = fields.map((field) => validateField(field));
    let validConsent = true;

    if (consent && !consent.checked) {
      validConsent = false;
      consent.setAttribute("aria-invalid", "true");
      if (consentError) consentError.textContent = "Debes aceptar el tratamiento de datos.";
      track("form_error", { field: "consent" });
    } else if (consent) {
      consent.removeAttribute("aria-invalid");
      if (consentError) consentError.textContent = "";
    }

    if (!validFields.every(Boolean) || !validConsent) {
      if (status) {
        status.textContent = "Revisa los campos marcados.";
        status.className = "form__status is-error";
      }
      form.querySelector("[aria-invalid='true']")?.focus();
      return;
    }

    if (!isWhatsAppConfigured()) {
      if (status) {
        status.textContent =
          "El WhatsApp de la clínica aún no está configurado. Agrégalo en assets/js/site.config.js para activar el envío.";
        status.className = "form__status is-error";
      }
      return;
    }

    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const service = String(data.get("service") || "").trim();
    const message = String(data.get("message") || "").trim();

    const lines = [
      `Hola, soy ${name}.`,
      `Motivo de consulta: ${service}`,
      `Teléfono: ${phone}`,
    ];

    if (message) lines.push("", message);

    const utm = utmSummary();
    if (utm) lines.push("", "Origen:", utm);

    const url = waLink("contact", lines.join("\n"));
    track("form_submit_whatsapp", { service });

    // Abre WhatsApp en una pestaña nueva sin sacar a la persona de la página.
    // window.open con "noopener" devuelve null, por eso se usa un enlace temporal.
    const whatsappLink = document.createElement("a");
    whatsappLink.href = url;
    whatsappLink.target = "_blank";
    whatsappLink.rel = "noopener noreferrer";
    whatsappLink.hidden = true;
    document.body.append(whatsappLink);
    whatsappLink.click();
    whatsappLink.remove();

    if (status) {
      status.textContent = `Abrimos WhatsApp con tu mensaje. Si no se abrió, escríbenos al ${phoneLabel()}.`;
      status.className = "form__status is-success";
    }

    form.reset();
  });
}

function initFaqTracking() {
  $$(".faq details").forEach((details) => {
    details.addEventListener("toggle", () => {
      if (!details.open) return;
      const question = details.querySelector("summary")?.textContent.trim().slice(0, 90) || "";
      track("faq_open", { question });
    });
  });
}

function init() {
  applyConfig();
  hydrateWhatsAppLinks();
  initHeader();
  initNav();
  initActiveNav();
  initReveal();
  initHologram();
  initForm();
  initFaqTracking();
  captureUtm();
  trackWhatsAppClicks();
  window.__lpReady = true;
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
