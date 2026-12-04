import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SITE, buildJsonLd, isWhatsAppConfigured } from "./assets/js/site.config.js";

const root = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(root, "dist");
const baseUrl = SITE.url.replace(/\/+$/, "");

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (character) => {
    const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return map[character];
  });

const jsonLd = JSON.stringify(buildJsonLd(), null, 2);

function tokensFor(page) {
  const isPrivacy = page === "privacidad.html";
  const title = isPrivacy ? `Política de privacidad | ${SITE.name}` : SITE.seo.title;
  const description = isPrivacy
    ? `Política de privacidad y tratamiento de datos de ${SITE.name}.`
    : SITE.seo.description;
  const canonical = isPrivacy ? `${baseUrl}/${page}` : baseUrl;

  return {
    TITLE: escapeHtml(title),
    DESCRIPTION: escapeHtml(description),
    CANONICAL: escapeHtml(canonical),
    OG_TITLE: escapeHtml(isPrivacy ? title : SITE.seo.ogTitle),
    OG_DESCRIPTION: escapeHtml(isPrivacy ? description : SITE.seo.ogDescription),
    OG_IMAGE: escapeHtml(new URL(SITE.seo.ogImage, SITE.url).href),
    OG_IMAGE_ALT: escapeHtml(SITE.seo.ogImageAlt),
    OG_LOCALE: escapeHtml(SITE.seo.locale),
    THEME_COLOR: escapeHtml(SITE.seo.themeColor),
    SITE_NAME: escapeHtml(SITE.name),
    CITY: escapeHtml(SITE.city),
    DEPARTMENT: escapeHtml(SITE.department),
    PRIVACY_URL: escapeHtml(SITE.legal.privacyUrl),
  };
}

function replaceTokens(html, tokens) {
  return Object.entries(tokens).reduce(
    (result, [key, value]) => result.replaceAll(`{{${key}}}`, value),
    html,
  );
}

async function buildPage(page) {
  const source = await readFile(path.join(root, page), "utf8");
  let html = replaceTokens(source, tokensFor(page));

  html = html.replace(
    /(<script type="application\/ld\+json" id="structuredData">)[\s\S]*?(<\/script>)/,
    `$1\n${jsonLd}\n  $2`,
  );

  if (SITE.seo.indexable) {
    html = html.replace(/\s*<meta name="robots"[^>]*data-robots[^>]*>\s*/i, "\n  ");
  }

  await writeFile(path.join(dist, page), html, "utf8");
}

async function buildRobots() {
  const content = SITE.seo.indexable
    ? `User-agent: *\nAllow: /\n\nSitemap: ${baseUrl}/sitemap.xml\n`
    : "User-agent: *\nDisallow: /\n";
  await writeFile(path.join(dist, "robots.txt"), content, "utf8");
}

async function buildSitemap() {
  if (!SITE.seo.indexable) return;
  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    { loc: baseUrl, priority: "1.0" },
    { loc: `${baseUrl}/privacidad.html`, priority: "0.3" },
  ];
  const body = urls
    .map(
      (item) => `  <url>
    <loc>${item.loc}</loc>
    <lastmod>${today}</lastmod>
    <priority>${item.priority}</priority>
  </url>`,
    )
    .join("\n");
  await writeFile(
    path.join(dist, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`,
    "utf8",
  );
}

/* Copia los archivos de servidor (deploy/) a la raíz de dist/.
   Incluye .htaccess para Apache, web.config para IIS y la página 404. */
async function copyDeployFiles() {
  const source = path.join(root, "deploy");
  let entries = [];
  try {
    entries = await readdir(source);
  } catch {
    return [];
  }
  for (const entry of entries) {
    await cp(path.join(source, entry), path.join(dist, entry), { recursive: true });
  }
  return entries;
}

async function main() {
  console.log(`Construyendo ${SITE.name}...`);
  await rm(dist, { recursive: true, force: true });
  await mkdir(dist, { recursive: true });
  await cp(path.join(root, "assets"), path.join(dist, "assets"), { recursive: true });

  for (const page of ["index.html", "privacidad.html"]) {
    await buildPage(page);
    console.log(`  ${page}`);
  }

  const deployFiles = await copyDeployFiles();
  if (deployFiles.length) {
    console.log(`  ${deployFiles.join(", ")}`);
  }

  await buildRobots();
  await buildSitemap();

  if (SITE.seo.indexable) {
    console.log("  robots.txt y sitemap.xml (indexable)");
  } else {
    console.log("  robots.txt (noindex, preview)");
  }

  console.log(`Listo: ${path.relative(process.cwd(), dist)}`);

  if (!SITE.seo.indexable) {
    console.log("Aviso: la página sigue en noindex. Cambia seo.indexable a true al publicar.");
  }
  if (SITE.url.includes(".example")) {
    console.log("Aviso: SITE.url sigue siendo un dominio de ejemplo. Reemplázalo antes de publicar.");
  }
  if (!isWhatsAppConfigured()) {
    console.log("Aviso: el WhatsApp sigue siendo el número de ejemplo de la plantilla.");
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
