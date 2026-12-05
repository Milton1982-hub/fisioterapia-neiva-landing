# Pendientes antes de publicar

La página está implementada y probada, pero **no debe publicarse** mientras existan datos de
ejemplo o contenido clínico sin validar. Todo se configura en `assets/js/site.config.js`.

## 1. Datos que bloquean la publicación

| # | Dato | Dónde | Estado | Responsable |
| --- | --- | --- | --- | --- |
| 1 | Número de WhatsApp real, con indicativo `57` | `whatsapp` | Configurado: `573118539354` | Clínica |
| 2 | Nombre comercial definitivo | `name` | Configurado: `EDWIN FISIOTERAPIA` | Clínica |
| 3 | Logo oficial (si existe) | `assets/img/` + header/footer | Marca tipográfica provisional | Clínica / diseño |
| 4 | Dirección exacta | `address` | Configurada: `Calle 20 #8B-35` | Clínica |
| 5 | Enlace de Google Maps | `mapsUrl` | Configurado | Clínica |
| 6 | Horarios de atención | `hours`, `openingHours` | Horas cargadas; **días pendientes** | Clínica |
| 7 | Teléfono visible | `phoneDisplay` | Se deriva del WhatsApp | Clínica |
| 8 | Correo de contacto | `email` | Configurado: `fisioterapeutaedwint@gmail.com` | Clínica |
| 9 | Dominio final | `url` | **Pendiente**: `fisioterapia-neiva.example` | Clínica |
| 10 | Responsable y datos legales | `privacidad.html` | Texto preliminar con notas | Clínica / asesor legal |

El dominio es lo único que mantiene la barra de vista previa y el `noindex`. El cliente ya tiene el
dominio: falta escribirlo con `npm.cmd run dominio -- tudominio.com`, que fija la URL, activa la
indexación y genera el ZIP de publicación. Los días de atención deben confirmarse para poder declarar
`openingHours` en el schema; la página ya muestra las franjas de mañana y tarde, pero no afirma en
qué días aplican.

## 2. Validaciones de contenido

- [ ] Confirmar que los servicios ofrecidos son: dolor musculoesquelético, rehabilitación deportiva,
      rehabilitación postoperatoria y terapia manual/movilidad.
- [ ] Confirmar que se atiende de forma presencial en Neiva y si hay atención a domicilio.
- [ ] Confirmar si se atiende por EPS, prepagada, seguro o solo particular.
- [ ] Validar el texto clínico con un fisioterapeuta de la clínica.
- [ ] Validar la afirmación “Te responde una persona, no un bot” y el tiempo de respuesta.
- [ ] Confirmar que no se prometen resultados, plazos ni número de sesiones.
- [ ] Revisar que las frases de las tarjetas de problemas se lean como escenarios y no como
      testimonios de pacientes reales.
- [ ] Definir si se publicarán precios. Hoy la página no publica tarifas.

## 3. Legal y privacidad

- [ ] Completar nombre legal, NIT o identificación, dirección, correo y plazos de atención.
- [ ] Confirmar la razón social y el responsable del tratamiento; hoy figura el nombre comercial.
- [ ] Revisar la política con un asesor legal colombiano (Ley 1581 de 2012 y normas aplicables).
- [ ] Confirmar el canal para ejercer derechos de acceso, corrección y eliminación.
- [ ] Definir si se requiere aviso de cookies o consentimiento adicional.

## 4. Analítica

No hay proveedor configurado. `track()` emite eventos solo si existe `gtag`, `plausible` o
`dataLayer`; hoy no hace nada.

- [ ] Elegir proveedor (GA4, Plausible, Meta Pixel u otro).
- [ ] Agregar el script con consentimiento cuando corresponda.
- [ ] Verificar los eventos: `whatsapp_click`, `form_start`, `form_submit_whatsapp`, `form_error`,
      `faq_open`.
- [ ] Medir la conversión real (mensaje enviado y cita agendada), no solo el clic.

## 5. Checklist técnico de publicación

- [x] `whatsapp` real configurado y enlaces `wa.me` verificados en navegador.
- [ ] `url` real y `seo.indexable: true`.
- [x] `npm.cmd run check` sin errores.
- [x] Archivos de servidor incluidos en el build: `.htaccess` (Apache), `web.config` (IIS) y `404.html`.
- [x] `npm.cmd run package` genera el ZIP de publicación.
- [ ] Revisar `dist/robots.txt` y `dist/sitemap.xml` con el dominio final.
- [ ] Revisar que la canonical y la OG image usen el dominio final.
- [ ] Subir `dist/` a hosting con HTTPS (ver `DEPLOY.md`).
- [x] Probar el formulario de extremo a extremo: abre WhatsApp con nombre, motivo y teléfono.
- [x] Probar los CTA del header, hero, servicios, proceso, FAQ, contacto, footer y botón flotante.
- [ ] Revisar la página en un iPhone y un Android reales.
- [ ] Enviar un mensaje real al WhatsApp de la clínica desde un celular.
- [ ] Confirmar que la política de privacidad es accesible desde el formulario.

## 6. Mejoras opcionales

- Minificar CSS y JS en `build.mjs` para producción.
- Añadir un `favicon.ico` o PNG de respaldo para navegadores antiguos.
- Añadir imágenes reales de la clínica cuando existan (con autorización de uso).
- Añadir analítica y consentimiento si el cliente lo requiere.
- Programar una revisión trimestral de horarios, servicios y enlaces.
