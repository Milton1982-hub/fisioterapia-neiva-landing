/**
 * Empaqueta dist/ en un ZIP listo para subir a GoDaddy o cualquier hosting.
 * Uso: npm.cmd run package
 *
 * Usa el `tar` incluido en Windows 10+ (bsdtar), que respeta los archivos
 * ocultos como .htaccess.
 */
import { execFileSync } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dist = path.join(root, "dist");
const zip = path.join(root, "edwin-fisioterapia-web.zip");

if (!existsSync(dist)) {
  console.error("No existe dist/. Ejecuta primero: npm.cmd run build");
  process.exit(1);
}

if (existsSync(zip)) rmSync(zip);

execFileSync("tar", ["-a", "-c", "-f", zip, "-C", dist, "."], {
  stdio: "inherit",
  shell: false,
});

console.log(`ZIP listo: ${path.basename(zip)}`);
console.log("Sube su contenido a la raíz del hosting (public_html o wwwroot).");
