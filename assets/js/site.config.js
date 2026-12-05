/**
 * Configuración comercial de la landing.
 * Este es el único archivo donde se cambian nombre, WhatsApp, dirección,
 * horarios, correo, dominio y mensajes de WhatsApp.
 *
 * Marca [P] = pendiente de confirmar con la clínica.
 * Antes de publicar faltan el dominio final y las validaciones de contenido clínico y legal.
 */

export const SITE = {
  name: "EDWIN FISIOTERAPIA",
  tagline: "Movimiento y recuperación",
  city: "Neiva",
  department: "Huila",
  country: "CO",

  // Dirección exacta sin repetir ciudad ni departamento; la interfaz los agrega.
  address: "Calle 20 #8B-35",
  mapsUrl: "https://maps.app.goo.gl/hgFKJNpDSTxvEdN2A",

  // Teléfono visible. Si queda vacío y hay WhatsApp, se usa el número internacional.
  phoneDisplay: "",
  // Solo dígitos, con indicativo de país.
  whatsapp: "573118539354",
  email: "fisioterapeutaedwint@gmail.com",

  // [P] Dominio final. Se usa para canonical, OG y JSON-LD.
  // Configúralo con: npm.cmd run dominio -- tudominio.com
  url: "https://fisioterapia-neiva.example",

  responseNote: "Te responde una persona, no un bot.",
  // Horarios de atención: lunes a sábado, en dos franjas.
  hours: [
    { days: "Lunes a sábado · Mañana", time: "7:00 a. m. – 12:00 m." },
    { days: "Lunes a sábado · Tarde", time: "2:00 p. m. – 7:00 p. m." },
  ],
  // Días confirmados para el esquema (schema.org espera nombres de días en inglés).
  openingHours: [
    {
      days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "07:00",
      closes: "12:00",
    },
    {
      days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "14:00",
      closes: "19:00",
    },
  ],

  social: {},

  seo: {
    title: "EDWIN FISIOTERAPIA | Fisioterapia en Neiva, Huila",
    description:
      "Fisioterapia en Neiva con evaluación individual, tratamiento y seguimiento para dolor musculoesquelético, rehabilitación deportiva y postoperatoria. Agenda por WhatsApp.",
    ogTitle: "EDWIN FISIOTERAPIA | Vuelve a moverte",
    ogDescription:
      "Evaluación, tratamiento y seguimiento para recuperar movilidad y volver a lo que te importa. Calle 20 #8B-35, Neiva.",
    ogImage: "assets/img/og.png",
    ogImageAlt:
      "Composición editorial de EDWIN FISIOTERAPIA con el holograma anatómico y el lema Vuelve a moverte",
    locale: "es_CO",
    themeColor: "#f3f1ea",
    // false deja noindex en la vista previa. Cambiar a true solo al publicar.
    // El comando `npm.cmd run dominio -- tudominio.com` lo activa automáticamente.
    indexable: false,
  },

  schemaType: "MedicalClinic",
  medicalSpecialty: "Physiotherapy",
  priceRange: "",

  legal: {
    privacyUrl: "privacidad.html",
  },
};

/**
 * Mensajes por contexto. Cada CTA debe sentirse escrito para ese lugar.
 */
export const WHATSAPP_MESSAGES = {
  default: "Hola, quiero información sobre fisioterapia en Neiva.",
  header: "Hola, quiero agendar una evaluación de fisioterapia.",
  hero: "Hola, quiero agendar una evaluación de fisioterapia. ¿Qué disponibilidad tienen?",
  problem: "Hola, me identifico con lo que leí en la página y quiero orientación.",
  service: "Hola, quiero consultar por un servicio de fisioterapia.",
  approach: "Hola, quiero entender cómo sería mi proceso de fisioterapia.",
  process: "Hola, quiero empezar mi proceso de fisioterapia.",
  faq: "Hola, tengo una duda antes de agendar una evaluación.",
  final: "Hola, quiero dar el primer paso. ¿Cómo agendo una evaluación?",
  contact: "Hola, quiero contarles mi caso y agendar una evaluación.",
  floating: "Hola, tengo una pregunta sobre la atención en fisioterapia.",
  footer: "Hola, quiero información sobre fisioterapia en Neiva.",
  legal: "Hola, quiero consultar sobre el tratamiento de mis datos.",
};

/** Número de ejemplo. No se debe publicar con este valor. */
const PLACEHOLDER_WHATSAPP = "573000000000";

export function isWhatsAppConfigured() {
  return Boolean(SITE.whatsapp) && SITE.whatsapp !== PLACEHOLDER_WHATSAPP;
}

export function isAddressConfigured() {
  return Boolean(SITE.address) && !SITE.address.includes("[");
}

export function isEmailConfigured() {
  return Boolean(SITE.email) && !SITE.email.includes(".example");
}

/** Texto de teléfono listo para mostrar. Nunca muestra el número de ejemplo. */
export function phoneLabel() {
  if (!isWhatsAppConfigured()) return "Por configurar";
  if (SITE.phoneDisplay) return SITE.phoneDisplay;
  const digits = SITE.whatsapp;
  if (digits.length === 12 && digits.startsWith("57")) {
    return `+57 ${digits.slice(2, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`;
  }
  return `+${digits}`;
}

/** Enlace tel: solo cuando hay un número real configurado. */
export function phoneHref() {
  if (!isWhatsAppConfigured()) return "";
  return `tel:+${SITE.whatsapp.replace(/[^\d]/g, "")}`;
}

/** Dirección visible sin inventar una ubicación. */
export function addressLabel() {
  return isAddressConfigured() ? SITE.address : "Dirección por confirmar";
}

/** Enlace de mapas solo cuando existe una dirección real. */
export function mapsHref() {
  if (!isAddressConfigured()) return "";
  if (SITE.mapsUrl) return SITE.mapsUrl;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${SITE.address}, ${SITE.city}, ${SITE.department}, Colombia`,
  )}`;
}

/**
 * Construye un enlace wa.me válido.
 * Si el número sigue siendo el de ejemplo, devuelve el ancla de contacto
 * en lugar de fingir que el CTA funciona.
 * @param {keyof WHATSAPP_MESSAGES} context
 * @param {string} extra
 * @returns {string}
 */
export function waLink(context = "default", extra = "") {
  if (!isWhatsAppConfigured()) return "#contacto";
  const base = WHATSAPP_MESSAGES[context] ?? WHATSAPP_MESSAGES.default;
  const text = extra ? `${base}\n\n${extra}` : base;
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
}

/**
 * Aplica el enlace a todos los CTA declarados en el HTML.
 * Uso: <a data-wa="hero" href="#contacto">...</a>
 */
export function hydrateWhatsAppLinks(root = document) {
  const isPrivacy = document.documentElement.dataset.page === "privacy";
  root.querySelectorAll("[data-wa]").forEach((el) => {
    const context = el.dataset.wa || "default";
    const extra = el.dataset.waExtra || "";
    const href = waLink(context, extra);
    el.setAttribute("href", href === "#contacto" && isPrivacy ? "index.html#contacto" : href);
    if (isWhatsAppConfigured()) {
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener");
    } else {
      el.removeAttribute("target");
      el.removeAttribute("rel");
      el.setAttribute(
        "title",
        "El número de WhatsApp está pendiente de configurar en assets/js/site.config.js",
      );
    }
  });
}

/** Datos estructurados para SEO. Solo incluye datos reales configurados. */
export function buildJsonLd() {
  const image = new URL(SITE.seo.ogImage, SITE.url).href;
  const data = {
    "@context": "https://schema.org",
    "@type": SITE.schemaType || "MedicalClinic",
    "@id": `${SITE.url.replace(/\/+$/, "")}/#clinica`,
    name: SITE.name,
    description: SITE.seo.description,
    url: SITE.url,
    image,
    medicalSpecialty: SITE.medicalSpecialty,
    areaServed: [
      { "@type": "City", name: SITE.city },
      { "@type": "AdministrativeArea", name: SITE.department },
    ],
    address: {
      "@type": "PostalAddress",
      addressLocality: SITE.city,
      addressRegion: SITE.department,
      addressCountry: SITE.country || "CO",
    },
    availableService: [
      { "@type": "MedicalTherapy", name: "Fisioterapia musculoesquelética" },
      { "@type": "MedicalTherapy", name: "Rehabilitación deportiva" },
      { "@type": "MedicalTherapy", name: "Rehabilitación postoperatoria" },
      { "@type": "MedicalTherapy", name: "Terapia manual y movilidad" },
    ],
  };

  if (isAddressConfigured()) {
    data.address.streetAddress = SITE.address;
  }
  if (SITE.mapsUrl) {
    data.hasMap = SITE.mapsUrl;
  }
  if (isWhatsAppConfigured()) {
    data.telephone = `+${SITE.whatsapp}`;
  }
  if (isEmailConfigured()) {
    data.email = SITE.email;
  }
  if (SITE.openingHours.length) {
    data.openingHoursSpecification = SITE.openingHours.map((item) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: item.days,
      opens: item.opens,
      closes: item.closes,
    }));
  }
  if (SITE.priceRange) {
    data.priceRange = SITE.priceRange;
  }

  const sameAs = Object.values(SITE.social).filter(Boolean);
  if (sameAs.length) data.sameAs = sameAs;

  return data;
}

/**
 * Analítica. No inventa credenciales: si no hay proveedor, no hace nada.
 * Eventos: whatsapp_click, form_start, form_submit_whatsapp, form_error, faq_open.
 */
export function track(event, params = {}) {
  if (typeof window === "undefined") return;
  if (typeof window.gtag === "function") {
    window.gtag("event", event, params);
    return;
  }
  if (typeof window.plausible === "function") {
    window.plausible(event, { props: params });
    return;
  }
  if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({ event, ...params });
  }
}

/** Registra clics de WhatsApp por delegación. */
export function trackWhatsAppClicks(root = document) {
  root.addEventListener("click", (event) => {
    const link = event.target.closest("[data-wa]");
    if (!link) return;
    track("whatsapp_click", {
      location: link.dataset.wa,
      service: link.dataset.service || "general",
      configured: isWhatsAppConfigured(),
    });
  });
}

/** Captura UTM de la URL y las guarda durante la sesión. */
export function captureUtm() {
  if (typeof window === "undefined") return {};
  const params = new URLSearchParams(window.location.search);
  const utm = {};
  ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach((key) => {
    const value = params.get(key);
    if (value) utm[key] = value;
  });
  if (Object.keys(utm).length) {
    sessionStorage.setItem("utm", JSON.stringify(utm));
  }
  return utm;
}

/** Devuelve las UTM como texto para incluirlas en el mensaje. */
export function utmSummary() {
  try {
    const utm = JSON.parse(sessionStorage.getItem("utm") || "{}");
    return Object.entries(utm)
      .map(([key, value]) => `${key}: ${value}`)
      .join("\n");
  } catch {
    return "";
  }
}
