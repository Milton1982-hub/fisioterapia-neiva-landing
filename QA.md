# QA — EDWIN FISIOTERAPIA

Fecha: 13 de noviembre de 2026.
Alcance: landing principal con los datos comerciales reales, página de privacidad, comportamiento con
WhatsApp configurado, accesibilidad, responsive, movimiento reducido, build de producción y preview
público temporal.

## Resumen

| Área | Resultado |
| --- | --- |
| Build y sintaxis JS | Pasa |
| Datos reales hidratados (marca, WhatsApp, dirección, correo, horarios, mapas) | Pasa |
| Desbordamiento horizontal (320–1440 px) | Sin desbordamiento |
| axe-core (landing y privacidad, 390 y 1440 px) | 0 violaciones |
| Navegación móvil, FAQ y formulario | Pasa |
| Enlaces locales | 10 comprobados, 0 roto |
| Consola del navegador | 0 errores |
| `prefers-reduced-motion` | Pasa |
| Sin JavaScript | Datos visibles, CTA directos a `wa.me`, sin desbordamiento |
| Preview público temporal (Cloudflare Tunnel) | 200, 0 errores de consola, 0 violaciones axe |
| Lighthouse móvil (pasada previa) | 95 / 100 / 100 / 66* |
| Lighthouse escritorio (pasada previa) | 99 / 100 / 100 / 66* |
| Lighthouse con `indexable: true` (pasada previa) | 98 / 100 / 100 / 100 |

\* El 66 de SEO es el `noindex, nofollow` intencional de la vista previa. La compilación de prueba
con dominio real e indexación activa obtuvo 100.

## Entorno

- Windows, Node.js 24.
- Chrome estable, controlado con Playwright 1.65 en modo headless.
- axe-core para accesibilidad.
- Lighthouse CLI para rendimiento, accesibilidad, buenas prácticas y SEO.
- Servidor local `node server.mjs` en `http://127.0.0.1:4173`.
- No se agregaron dependencias de QA al proyecto: se ejecutaron desde un entorno temporal para
  mantener el build estático sin instalación.

## Pruebas ejecutadas

### 1. Build

```bash
node --check assets/js/main.js
node --check assets/js/site.config.js
node build.mjs
```

Resultado: sin errores. `dist/` se genera con `index.html`, `privacidad.html`, `robots.txt`,
`assets/` y, cuando `indexable` es `true`, `sitemap.xml`. Los avisos de noindex y dominio de ejemplo
son esperados; ya no hay aviso de WhatsApp placeholder.

### 2. Responsive y layout

Anchos probados: **320, 360, 390, 480, 768, 1024, 1280 y 1440 px**.

En todos:

- `document.documentElement.scrollWidth === clientWidth` (sin scroll horizontal).
- Los 45 elementos `.reveal` terminan visibles después de recorrer la página.
- El holograma del hero se dibuja con WebGL + canvas y permite seleccionar 7 zonas.
- Hay exactamente un `h1`.
- Todos los enlaces tienen texto o nombre accesible.
- Todos los campos del formulario tienen etiqueta.

También se revisaron capturas por sección en 390 y 1440 px: hero, problema, servicios, enfoque,
proceso, FAQ, contacto y footer.

### 3. Accesibilidad

axe-core con las reglas `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` y `best-practice`:

| Página | 390 px | 1440 px |
| --- | --- | --- |
| `index.html` | 0 violaciones | 0 violaciones |
| `privacidad.html` | 0 violaciones | 0 violaciones |

Comprobaciones manuales adicionales:

- Skip link: primer `Tab` enfoca “Saltar al contenido”; `Enter` mueve el foco a `#main`.
- Menú móvil: abre, enfoca el primer enlace, atrapa el foco, cierra con `Escape`, devuelve el foco
  al botón y aplica `inert` al menú cerrado.
- Formulario: errores con `aria-invalid`, `aria-describedby` y foco en el primer campo inválido.
- Contraste corregido en la etiqueta de la sección Proceso y en la marca de agua decorativa del
  footer (ahora generada con pseudo-elemento y `aria-hidden`).

### 4. Interacciones

| Prueba | Resultado |
| --- | --- |
| Abrir menú móvil | Pasa |
| `Escape` cierra y devuelve foco | Pasa |
| Clic en enlace del menú cierra y desplaza | Pasa |
| FAQ abre y cierra | Pasa |
| Envío vacío muestra 4 errores y enfoca Nombre | Pasa |
| Teléfono inválido muestra “Escribe un teléfono válido.” | Pasa |
| Formulario con WhatsApp real abre una pestaña nueva | Pasa: la página original permanece abierta |
| Los 16 CTA abren `wa.me` con mensaje contextual | Pasa: 16/16 |
| Teléfono, dirección, correo, horarios y mapas | Pasa |
| JSON-LD incluye teléfono, dirección y correo reales | Pasa |
| JSON-LD no declara días de atención no confirmados | Pasa: `openingHours` vacío |

### 5. Datos reales configurados

Configuración verificada en el build de producción:

- Marca: `EDWIN FISIOTERAPIA`.
- WhatsApp: `573165537861`; los CTA resuelven a `https://wa.me/573165537861?text=...`.
- Teléfono visible: `+57 316 553 7861`.
- Dirección: `Calle 20 #8B-35`, Neiva, Huila.
- Maps: `https://maps.app.goo.gl/hgFKJNpDSTxvEdN2A`, visible en “Cómo llegar”.
- Correo: `fisioterapeutaedwint@gmail.com`, enlazado con `mailto:` en contacto y privacidad.
- Horario: mañana `7:00 a. m. – 12:00 m.` y tarde `2:00 p. m. – 7:00 p. m.`.
- `openingHours` permanece vacío porque los días de atención no están confirmados.
- El preview sigue activo solo por el dominio `.example` y mantiene `noindex, nofollow`.

El formulario se ejecutó con nombre, teléfono, servicio y consentimiento: abrió
`https://api.whatsapp.com/send/?phone=573165537861&text=...` en una pestaña nueva, incluyó el nombre y
el motivo, y **no navegó la pestaña actual**.

Esta prueba detectó y permitió corregir un bug previo: `window.open(..., "noopener")` devuelve `null`
y el fallback navegaba también la pestaña actual a WhatsApp. Ahora se usa un enlace temporal con
`target="_blank"` y `rel="noopener noreferrer"`.

### 6. Sin JavaScript

Con JavaScript deshabilitado en 390 px:

- El contenido es visible (los reveals no se ocultan).
- No hay scroll horizontal.
- El teléfono, la dirección, el correo, los horarios y el enlace de Maps están escritos en el HTML.
- Los CTA usan un enlace directo `https://wa.me/573165537861` como respaldo.
- El menú móvil se oculta y se ofrece una navegación de respaldo dentro de `<noscript>`.
- La barra de vista previa permanece oculta, como corresponde a un fallback sin hidratación.

### 7. Movimiento reducido

Con `prefers-reduced-motion: reduce`:

- 0 elementos `.reveal` quedan ocultos.
- El holograma del hero queda en un frame estático con la zona por defecto visible.
- Las transiciones se reducen a ~0.01 ms.

### 8. Enlaces y consola

- 10 recursos/enlaces locales comprobados: todos responden 200.
- Sin peticiones fallidas de assets propios.
- Sin errores de consola en la landing ni en privacidad.
- La página de privacidad enlaza correctamente a `index.html` y su CTA abre `wa.me`.

### 9. Lighthouse

Servidor local, sin CDN ni compresión de producción. Estos reportes corresponden a la pasada anterior
al cambio de datos comerciales; no se repitieron porque el cambio es de contenido y el alcance de esta
ronda se concentró en hidratación, enlaces, formulario, accesibilidad y responsive.

| Configuración | Rendimiento | Accesibilidad | Buenas prácticas | SEO |
| --- | --- | --- | --- | --- |
| Móvil, vista previa (`noindex`) | 95 | 100 | 100 | 66 |
| Escritorio, vista previa (`noindex`) | 99 | 100 | 100 | 66 |
| Móvil, build de prueba indexable | 98 | 100 | 100 | 100 |

Métricas móviles de la vista previa: FCP 1.4 s, LCP 2.3 s, CLS 0, TBT 220 ms.
El build indexable de prueba usó dominio `https://fisioterapia-neiva.com`, WhatsApp de prueba y una
dirección de ejemplo; se generaron `robots.txt` con `Allow: /` y `sitemap.xml`.

### 10. Recursos

- OG image: 1200 × 630 px, PNG de 82 KB.
- Fuentes locales Instrument Serif e Inter con licencia OFL incluida.
- `dist/` completo: 19 archivos, ~0.40 MB.

### 11. Preview público temporal

Se expuso el build local mediante un túnel de Cloudflare para revisarlo en un celular real:

- URL: `https://express-athletics-pollution-consequences.trycloudflare.com`
- Landing, privacidad y assets responden 200.
- 0 errores de consola, sin desbordamiento a 390 y 1440 px.
- 0 violaciones de axe en landing (390/1440) y privacidad (390).
- El `noindex` y la barra de vista previa se mantienen.
- Los CTA resuelven a `https://wa.me/573165537861`.

Limitación: es un túnel temporal que depende de este equipo y de que el proceso siga activo. No
reemplaza el hosting definitivo ni el dominio final.

## 12. Holograma del hero (WebGL + canvas)

Fecha: 29 de noviembre de 2026. Sustituye la figura SVG por el hero de referencia
(`hero-ref/`): una imagen anatómica (`assets/img/holograma.webp`) procesada con un shader WebGL que
respira, interfiere y se revela de pies a cabeza, más una capa de canvas con línea ECG, partículas,
plataforma y puntos articulares.

| Prueba | Resultado |
| --- | --- |
| Render y animación a 1440 px y 390 px | Pasa |
| Shader WebGL y capa de efectos sincronizados | Pasa |
| 7 zonas clicables (botones y articulaciones del canvas) | Pasa |
| Sin scroll horizontal a 320, 375 y 390 px | Pasa |
| Consola sin errores | Pasa |
| `prefers-reduced-motion: reduce` | Pasa: frame estático, sin `requestAnimationFrame` |
| Pausa fuera del viewport y con pestaña oculta | Pasa con `IntersectionObserver` y `visibilitychange` |
| Safari/iOS y equipos de gama baja | NOT RUN |
| FPS y consumo en móvil real | NOT RUN |

El canvas limita el `devicePixelRatio` a 2. Las coordenadas de las zonas se conservan en píxeles de
la imagen original (387 × 800). Si WebGL no está disponible, se muestra la imagen como respaldo.
Sin JavaScript, el panel conserva el encabezado y el CTA sigue enlazado a WhatsApp.

## Incidencias corregidas durante QA

1. El formulario navegaba la pestaña actual a WhatsApp además de abrir la nueva pestaña.
2. La tarjeta flotante del hero tapaba el texto del pie del panel de movimiento; ahora se coloca debajo.
3. La etiqueta “Neiva · Huila” tapaba “Rango de movimiento” en móvil; ahora se coloca encima.
4. El paso 03 del proceso quedaba indentado en móvil.
5. El enlace de marca tenía un `aria-label` que no contenía el texto visible.
6. La marca de agua del footer generaba una violación de contraste; se convirtió en decoración con
   pseudo-elemento.
7. El aviso de vista previa y el botón flotante quedaban fuera de landmarks.
8. La etiqueta “Cómo empieza” no alcanzaba 4.5:1 sobre el fondo de la sección Proceso.
9. Sin JavaScript, el menú móvil desbordaba el header.

## Pruebas no ejecutadas / limitaciones

- **WhatsApp real:** el enlace y el flujo del formulario se verificaron en el navegador, pero no se
  envió un mensaje real desde un celular.
- **Dispositivos físicos:** no se probó en iPhone/Android reales ni en Safari/Firefox. Las pruebas
  fueron con Chrome headless.
- **Legal:** la política de privacidad no fue revisada por un abogado.
- **Analítica:** no hay proveedor configurado; los eventos no se envían a ningún destino.
- **Producción:** Lighthouse se ejecutó en localhost, no en el dominio final con CDN, caché y HTTPS.
- **Contenido clínico:** falta validación por parte de la clínica.
- **Dominio y días:** el dominio final y los días de atención siguen pendientes; por eso el sitio
  continúa en `noindex` y el schema no declara horarios.

## Evidencia

En `herramientas/`:

- `final-390-full.png`, `final-1440-full.png`: página completa.
- `final-390-viewport.png`, `final-1440-viewport.png`: primer viewport.
- `sec-390-*.png`, `sec-1440-*.png`: capturas por sección.
- `privacidad-390.png`, `privacidad-1440.png`: política.
- `reduced-motion-390.png`, `no-js-390.png`: casos especiales.
- `public-preview-390.png`, `public-preview-1440.png`: preview servido por el túnel público.
- `lighthouse-mobile.json`, `lighthouse-desktop.json`, `lighthouse-indexable.json`: reportes de la
  pasada anterior, conservados como referencia.
- `qa-real-data.json`: verificación estructurada con los datos reales (hidratación, responsive, axe,
  formulario, enlaces y modo sin JavaScript).
