# AGENTS.md — EDWIN FISIOTERAPIA

Guía para agentes que trabajen en este repositorio. El proyecto es una landing estática construida
con la arquitectura LP-6 (HTML + CSS + JS, sin framework ni build complejo).

## Reglas de contenido

- **No inventar datos comerciales:** nombre, WhatsApp, dirección, horarios, correo, precios,
  convenios, certificaciones, años de experiencia, reseñas o resultados clínicos.
- Los datos pendientes se mantienen como placeholder y se documentan en `PENDIENTES.md`.
- Las tarjetas de la sección “El punto de partida” son escenarios, no testimonios. No convertirlas
  en citas atribuidas a pacientes.
- No usar fotos de stock que sugieran pacientes o instalaciones reales.
- El contenido clínico es una propuesta: cualquier cambio debe ser validado por la clínica.
- La política de privacidad es preliminar. No presentarla como asesoría legal definitiva.

## Fuente de verdad

- `assets/js/site.config.js` es el único lugar para datos comerciales, SEO, schema, mensajes de
  WhatsApp y lógica de disponibilidad.
- `build.mjs` reemplaza los tokens `{{...}}` del HTML y genera `dist/`.
- `index.html` y `privacidad.html` son fuentes; **no editar `dist/` a mano**.
- Los estilos están separados por responsabilidad: `tokens.css`, `base.css`, `components.css`,
  `sections.css`.
- `main.js` hidrata la configuración, inicializa navegación, reveals, la animación del hero, formulario y analítica.

## Comandos

```bash
npm.cmd run preview   # build + servidor en http://127.0.0.1:4173
npm.cmd run build     # genera dist/
npm.cmd run check     # node --check + build
npm.cmd run package   # build + ZIP de publicación
npm.cmd run dominio -- tudominio.com   # fija url, activa indexable y empaqueta
```

En PowerShell usar `npm.cmd` (no `npm`) si la política de ejecución bloquea `npm.ps1`.
El servidor sirve `dist/`, así que hay que recompilar después de cada cambio.

## Comportamiento con datos pendientes

Estado actual: `whatsapp` es `573118539354`, la dirección y el correo están configurados y la marca es
`EDWIN FISIOTERAPIA`. El preview sigue activo solo por el dominio `.example`.

- `PLACEHOLDER_WHATSAPP = "573000000000"` sigue siendo el valor que activa el modo seguro.
- `isWhatsAppConfigured()` es `false` con el placeholder.
- `waLink()` devuelve `#contacto` mientras no haya número real.
- El formulario valida pero se bloquea con un mensaje honesto si no hay WhatsApp.
- La barra de vista previa aparece si falta WhatsApp, dirección o el dominio sigue siendo `.example`.
- `seo.indexable: false` mantiene `noindex, nofollow` y `robots.txt` con `Disallow: /`.

No romper estos comportamientos: son parte de la entrega responsable.

## Accesibilidad

- Mantener un solo `h1`, landmarks (`header`, `main`, `footer`, `aside`), skip link y foco visible.
- El menú móvil usa `inert`, `aria-expanded`, foco atrapado y `Escape`.
- Los campos tienen etiqueta; los errores usan `aria-invalid` y `aria-describedby`.
- Respetar `prefers-reduced-motion`.
- Evitar texto decorativo con contraste bajo dentro del DOM; usar pseudo-elementos y `aria-hidden`.

## QA

Antes de entregar:

```bash
npm.cmd run check
```

Además, revisar `QA.md`. Las pruebas de navegador se ejecutaron con Playwright + axe-core desde un
entorno temporal; si se agregan dependencias de QA al proyecto, documentarlo.

Puntos mínimos a comprobar:

- Sin scroll horizontal de 320 a 1440 px.
- Todos los `.reveal` terminan visibles.
- El holograma del hero se dibuja con WebGL + canvas, permite seleccionar 7 zonas, se pausa fuera del viewport y con `prefers-reduced-motion` queda en un frame estático.
- Los CTA de WhatsApp apuntan a `#contacto` con el placeholder.
- El formulario no simula envíos sin WhatsApp.
- axe sin violaciones en landing y privacidad.
- Consola sin errores.
- `prefers-reduced-motion` y modo sin JavaScript.

## Publicación

No cambiar `seo.indexable` a `true` ni publicar `dist/` hasta completar `PENDIENTES.md`.
Al publicar, verificar dominio, canonical, OG image, `robots.txt`, `sitemap.xml` y el flujo real de
WhatsApp en un celular.

El build copia `deploy/` a `dist/`: `.htaccess` (Apache/cPanel), `web.config` (IIS) y `404.html`.
`npm.cmd run package` compila y genera `edwin-fisioterapia-web.zip`. Los pasos para GoDaddy están en
`DEPLOY.md`.
