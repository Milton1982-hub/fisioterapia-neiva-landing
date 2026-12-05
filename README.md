# EDWIN FISIOTERAPIA — Landing de conversión por WhatsApp

Landing page estática, mobile-first, para el consultorio de fisioterapia EDWIN FISIOTERAPIA en Neiva
(Huila). El objetivo único es iniciar una conversación por WhatsApp para agendar una evaluación.

> **Estado:** datos comerciales reales cargados y flujo de WhatsApp probado. La publicación sigue
> bloqueada por el dominio final y las validaciones de contenido. Ver
> [`PENDIENTES.md`](./PENDIENTES.md).

## Ver la página

Requiere Node.js 18 o superior (probado con Node 24).

```bash
npm.cmd run preview   # build + servidor local en http://127.0.0.1:4173
npm.cmd run build     # genera dist/
npm.cmd run check     # valida JS y ejecuta el build
npm.cmd run package   # build + ZIP listo para subir al hosting
npm.cmd run dominio -- tudominio.com   # fija dominio, activa indexación y empaqueta
```

En PowerShell, usa `npm.cmd` si la política de ejecución bloquea `npm.ps1`.

El servidor local sirve únicamente `dist/`. Después de cambiar HTML, CSS o JS hay que volver a
ejecutar `npm.cmd run build`.

## Estructura

```text
index.html                 Landing principal
privacidad.html            Política de privacidad preliminar
assets/
  css/tokens.css           Paleta, tipografía, espacios y sombras
  css/base.css             Reset, tipografía, contenedores, utilidades
  css/components.css       Header, botones, navegación, formularios, WhatsApp flotante
  css/sections.css         Hero, servicios, enfoque, proceso, FAQ, contacto, footer
  js/site.config.js        ÚNICA fuente de datos comerciales y mensajes de WhatsApp
  js/main.js               Navegación, animación del hero, reveals, formulario y analítica
  fonts/                   Instrument Serif + Inter servidas localmente (OFL)
  img/                     Favicon y OG image
build.mjs                  Genera dist/ con metadatos, JSON-LD, robots, sitemap y archivos de servidor
server.mjs                 Servidor de vista previa
deploy/                    Archivos que se copian a dist/: .htaccess, web.config y 404.html
scripts/empaquetar.mjs     Crea el ZIP listo para subir al hosting
herramientas/              Capturas de QA y fuentes de la OG image
PROJECT-BRIEF.md           Brief de audiencia, oferta y restricciones
PENDIENTES.md              Datos y validaciones que bloquean la publicación
DEPLOY.md                  Pasos para publicar en GoDaddy u otro hosting
QA.md                      Pruebas ejecutadas y resultados
```

## Configuración en un solo archivo

Todo lo comercial se cambia en `assets/js/site.config.js`:

| Campo | Uso | Estado actual |
| --- | --- | --- |
| `name`, `tagline` | Marca en header, footer, metadatos y schema | `EDWIN FISIOTERAPIA` |
| `whatsapp` | Número internacional, solo dígitos | `573118539354` |
| `phoneDisplay` | Teléfono visible | Vacío: se deriva del WhatsApp |
| `address`, `mapsUrl` | Dirección y mapa | `Calle 20 #8B-35` + Google Maps |
| `email` | Correo de contacto | `fisioterapeutaedwint@gmail.com` |
| `url` | Dominio final para canonical, OG y schema | **Pendiente** (dominio de ejemplo) |
| `hours`, `openingHours` | Horarios visibles y schema | Lunes a sábado, 7:00–12:00 y 14:00–19:00 |
| `seo.indexable` | Indexación y sitemap | `false` (vista previa) |
| `legal.privacyUrl` | Enlace a la política | `privacidad.html` |

Con el WhatsApp real:

- los 16 CTA abren `https://wa.me/573118539354` con un mensaje adaptado al contexto;
- el teléfono muestra `+57 118 539 354`;
- la dirección muestra `Calle 20 #8B-35, Neiva`;
- el correo abre `mailto:fisioterapeutaedwint@gmail.com`;
- “Cómo llegar” usa el enlace de Google Maps;
- el formulario abre WhatsApp en una pestaña nueva con nombre, motivo y teléfono, sin cerrar la
  página original.

La barra de vista previa y el `noindex` permanecen porque `url` sigue siendo un dominio `.example`.
Al reemplazarlo y activar `seo.indexable`, ambos desaparecen.

El comportamiento seguro con datos pendientes se conserva: si `whatsapp` vuelve al placeholder
`573000000000`, los CTA regresan a `#contacto`, el teléfono muestra “Por configurar” y el formulario
no simula el envío.

## Publicación

1. Confirmar el dominio final en `url` (los días de atención ya están en `openingHours`).
2. Validar el alcance clínico y la política de privacidad.
3. Cambiar `seo.indexable` a `true`.
4. Ejecutar `npm.cmd run package`: compila y crea `edwin-fisioterapia-web.zip`.
5. Subir el contenido del ZIP a la raíz del hosting con HTTPS (`public_html/` en cPanel,
   `wwwroot/` en IIS).
6. Probar el número real desde un celular y enviar el formulario de extremo a extremo.
7. Verificar que `robots.txt` permita el rastreo y que `sitemap.xml` exista.

El detalle paso a paso para GoDaddy está en [`DEPLOY.md`](./DEPLOY.md).

## Criterios de contenido

- No se inventaron testimonios, reseñas, precios, convenios, certificaciones, años de experiencia
  ni resultados clínicos.
- Las tarjetas de la sección “El punto de partida” son escenarios redactados, no testimonios.
- No se usan fotos de stock que sugieran pacientes o instalaciones reales.
- El contenido clínico es una propuesta y debe ser validado por la clínica antes de publicar.
- La política de privacidad es preliminar y requiere revisión legal.

## Accesibilidad y rendimiento

- Un solo `h1`, landmarks, skip link, foco visible y menú móvil con foco atrapado.
- Formularios con etiquetas, errores anunciados y objetivos táctiles de 44 px.
- Respeta `prefers-reduced-motion`.
- Lighthouse local: 95–99 en rendimiento, 100 en accesibilidad y buenas prácticas.
- El SEO de la vista previa marca 66 por el `noindex` intencional; con `indexable: true` la
  compilación de prueba obtuvo 100.

Ver [`QA.md`](./QA.md) para el detalle de las pruebas y las limitaciones.
