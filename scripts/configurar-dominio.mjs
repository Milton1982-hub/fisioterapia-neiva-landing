/**
 * Configura el dominio final en un solo paso.
 *
 * Uso:
 *   npm.cmd run dominio -- tudominio.com
 *
 * Hace tres cosas:
 *   1. Escribe SITE.url con https://<dominio>
 *   2. Activa seo.indexable (quita noindex y genera sitemap.xml)
 *   3. Compila y crea el ZIP de publicación
 *
 * No toca ningún otro dato comercial.
 */
import { execFileSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const configPath = path.join(root, "assets", "js", "site.config.js");

const raw = process.argv[2];

if (!raw || raw.startsWith("-")) {
  console.error("Uso:  npm.cmd run dominio -- tudominio.com");
  console.error("Ejemplo:  npm.cmd run dominio -- edwinfisioterapia.com");
  process.exit(1);
}

let host = raw
  .trim()
  .toLowerCase()
  .replace(/^https?:\/\//, "")
  .replace(/\/+$/, "");

// Admite dominio en la raíz (tudominio.com) o en subcarpeta
// (tudominio.com/fisioterapia).
const [hostname, ...rest] = host.split("/");
const subPath = rest.join("/");

const domainPattern =
  /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/;

if (!domainPattern.test(hostname)) {
  console.error(`Dominio no válido: "${raw}"`);
  console.error("Debe tener la forma tudominio.com, sin http:// ni barra final.");
  process.exit(1);
}

if (subPath && !/^[a-z0-9][a-z0-9._-]*(\/[a-z0-9][a-z0-9._-]*)*$/.test(subPath)) {
  console.error(`Ruta no válida: "/${subPath}"`);
  process.exit(1);
}

const url = `https://${hostname}${subPath ? `/${subPath}` : ""}`;
let source = await readFile(configPath, "utf8");

const before = source;

source = source.replace(/^(\s*)url:\s*"[^"]*"/m, `$1url: "${url}"`);
source = source.replace(/^(\s*)indexable:\s*(?:true|false)/m, "$1indexable: true");

if (source === before) {
  console.error("No se pudo actualizar site.config.js. Revisa los campos url e indexable.");
  process.exit(1);
}

await writeFile(configPath, source, "utf8");

console.log(`Dominio configurado: ${url}`);
console.log("Indexación activada: seo.indexable = true");

execFileSync("node", ["build.mjs"], { cwd: root, stdio: "inherit" });
execFileSync("node", ["scripts/empaquetar.mjs"], { cwd: root, stdio: "inherit" });

console.log("");
console.log("Siguiente paso: sube edwin-fisioterapia-web.zip al hosting y conecta el dominio.");
console.log("Guía completa: DEPLOY.md");
