# Publicar la landing

Guía para montar el sitio en GoDaddy o en cualquier otro hosting o proveedor de dominio. El proyecto
es 100 % estático: se sube el contenido de `dist/` y no necesita Node, PHP ni base de datos en el
servidor.

Incluye configuración para los tres escenarios habituales:

| Hosting | Archivo que manda |
| --- | --- |
| Apache / cPanel (GoDaddy Linux, Hostinger, etc.) | `.htaccess` |
| Windows / IIS (GoDaddy Windows, Plesk) | `web.config` |
| Estático (Netlify, Vercel, Cloudflare Pages, GitHub Pages) | ninguno: se sube `dist/` |

Los tres archivos van dentro del ZIP; el servidor usa el que entienda e ignora el resto.

---

## 1. Configurar el dominio (un solo comando)

Cuando tengas el dominio, ejecuta:

```powershell
npm.cmd run dominio -- tudominio.com
```

Sin `http://`, sin `www` y sin barra final. El comando:

1. escribe `SITE.url` como `https://tudominio.com`;
2. activa `seo.indexable: true` (quita `noindex` y genera `sitemap.xml`);
3. compila y crea `edwin-fisioterapia-web.zip`.

### Si prefieres hacerlo a mano

En `assets/js/site.config.js`:

```js
export const SITE = {
  url: "https://tudominio.com",   // sin barra final
  seo: {
    indexable: true,
  },
};
```

Después ejecuta `npm.cmd run package`.

> Mientras `url` siga siendo `https://fisioterapia-neiva.example` o `indexable` sea `false`, la
> página muestra la barra de “Vista previa”, lleva `noindex` y no genera sitemap. Es el estado
> correcto para revisar, no para publicar.

## 2. Generar el paquete

```powershell
npm.cmd run package
```

Crea `edwin-fisioterapia-web.zip` en la raíz del proyecto. Contenido:

```text
index.html
privacidad.html
404.html
robots.txt
sitemap.xml          (solo si indexable: true)
.htaccess            (Apache / Linux)
web.config           (IIS / Windows)
assets/
```

## 3. Conectar el dominio (cualquier proveedor)

El dominio y el hosting pueden estar en empresas distintas. Hay dos caminos.

### Camino A — nameservers (el más simple)

En el panel de tu proveedor de dominio, cambia los **nameservers** por los de tu hosting.

- GoDaddy: `ns01.domaincontrol.com` y `ns02.domaincontrol.com`
- Otros hostings: los muestra su panel en “DNS” o “Nameservers”.

Si compraste dominio y hosting en GoDaddy, ya están configurados y no hay nada que hacer.

### Camino B — registros DNS (mantienes el DNS en tu proveedor)

En el panel DNS del dominio crea:

| Tipo | Nombre | Valor |
| --- | --- | --- |
| `A` | `@` | IP del hosting (la da el hosting) |
| `CNAME` | `www` | `@` o el destino que indique el hosting |

Si el hosting es estático (Netlify, Vercel, Cloudflare Pages), ellos te dan el destino exacto:
normalmente un `CNAME` a algo como `sitio.netlify.app` o una IP para el registro `A`.

### Comprobaciones

- La propagación tarda entre 15 minutos y 48 horas.
- Revisa el estado en <https://dnschecker.org>.
- Elige **una** versión canónica (con o sin `www`). El sitio usa el dominio sin `www`; si quieres
  que `www` redirija, descomenta el bloque opcional al final de `deploy/.htaccess`.

## 4. Subir los archivos

### Opción A — cPanel / Linux (GoDaddy y la mayoría de hostings)

1. **GoDaddy → Mis productos → Hosting → Administrar → cPanel**.
2. Abre **Administrador de archivos**.
3. Entra a `public_html/` (o a la carpeta del dominio si es un dominio adicional).
4. Sube `edwin-fisioterapia-web.zip` y usa **Extraer**.
5. Confirma que `index.html` quede en la raíz de `public_html/`, no dentro de una subcarpeta.
6. Borra el ZIP después de extraer.

### Opción B — Windows / IIS

1. Abre el **Administrador de archivos** de Plesk o del panel de GoDaddy Windows.
2. Sube el contenido de `dist/` a la raíz del sitio.
3. `web.config` ya define el documento por defecto, el MIME de `.webp`, la página 404 y HTTPS.

### Opción C — FTP

Con FileZilla u otro cliente, conecta con los datos de **GoDaddy → Hosting → FTP** y sube el
contenido de `dist/` (no la carpeta `dist` completa) a `public_html/`.

### Opción D — Hosting estático

- **Netlify / Cloudflare Pages**: arrastra la carpeta `dist/` al panel, o conecta el repositorio con
  directorio de publicación `dist`.
- **Vercel**: `vercel deploy dist --prod`.
- **GitHub Pages**: publica el contenido de `dist/` en la rama configurada.

En estos casos `.htaccess` y `web.config` se ignoran; las cabeceras y la caché se configuran en el
panel del proveedor si se necesitan.

## 5. Activar el certificado SSL

- **GoDaddy**: el certificado suele activarse solo al apuntar el dominio. Si no, entra a
  **Hosting → SSL** y actívalo.
- **Hosting estático**: Netlify, Vercel y Cloudflare emiten el certificado automáticamente.
- **Cloudflare como proxy**: usa modo **Full (strict)**.

Verifica que `https://tudominio.com` cargue sin avisos y que `http://` redirija a `https://`
(lo hacen `.htaccess` y `web.config`).

## 6. Verificación después de publicar

| # | Prueba | Cómo |
| --- | --- | --- |
| 1 | La home carga en HTTPS | Abrir `https://tudominio.com` |
| 2 | `robots.txt` correcto | Abrir `https://tudominio.com/robots.txt` |
| 3 | `sitemap.xml` existe | Abrir `https://tudominio.com/sitemap.xml` |
| 4 | Canonical con el dominio real | Ver código fuente de la home |
| 5 | OG image carga | Abrir `https://tudominio.com/assets/img/og.png` |
| 6 | Sin barra de vista previa | La home no debe mostrar el aviso superior |
| 7 | WhatsApp abre el chat | Tocar un CTA desde un celular real |
| 8 | Formulario abre WhatsApp | Enviarlo desde el celular |
| 9 | 404 personalizada | Abrir `https://tudominio.com/no-existe` |
| 10 | Sin scroll horizontal | Revisar en iPhone y Android |

Después, en **Google Search Console**: agregar la propiedad, verificar el dominio y enviar
`https://tudominio.com/sitemap.xml`.

## 7. Actualizar el sitio más adelante

1. Edita el HTML, CSS o JS en la raíz del proyecto (nunca dentro de `dist/`).
2. Ejecuta `npm.cmd run package`.
3. Vuelve a subir el contenido de `dist/`, sobrescribiendo lo anterior.

Los archivos CSS, JS, imágenes y fuentes tienen caché de un año. Si cambias su contenido sin cambiar
el nombre, algunos visitantes podrían ver la versión anterior: cuando hagas cambios grandes, agrega
`?v=2` en el `<link>` o `<script>` correspondiente.

## 8. Si el sitio va en una subcarpeta

Si publicas en `https://tudominio.com/fisioterapia/` en vez de la raíz:

- Configura el dominio con la subcarpeta: `npm.cmd run dominio -- tudominio.com/fisioterapia`
  (el comando acepta la ruta).
- En `deploy/404.html` cambia las rutas absolutas (`/assets/...`) por relativas.
- Ajusta `ErrorDocument 404` en `deploy/.htaccess`.

Para una landing comercial se recomienda publicarla en la raíz del dominio.

## 9. Problemas comunes

| Síntoma | Causa probable | Solución |
| --- | --- | --- |
| Error 500 al abrir el sitio en Linux | El hosting no permite alguna directiva de `.htaccess` | Renombra `.htaccess` a `.htaccess.bak` y vuelve a probar; el sitio funciona sin él |
| Error 500.19 en Windows | Falta el módulo URL Rewrite de IIS | Elimina el bloque `<rewrite>` de `web.config` y activa HTTPS desde el panel del hosting |
| La página se ve sin estilos | Los archivos no se subieron a la raíz correcta | Confirma que `assets/` esté al mismo nivel que `index.html` |
| Sigue apareciendo la barra de vista previa | No se configuró el dominio | Ejecuta `npm.cmd run dominio -- tudominio.com` y vuelve a subir |
| `sitemap.xml` da 404 | `indexable` sigue en `false` | Es lo esperado en vista previa; activa la indexación con el comando del dominio |
| El dominio abre pero no el `www` | Falta el registro `CNAME` o la redirección | Agrega el `CNAME www` en el DNS o descomenta el bloque opcional de `.htaccess` |
| El certificado no se activa | El DNS aún no apunta al hosting | Espera la propagación y vuelve a emitir el SSL en el panel |

Para comprobar que el ZIP está completo antes de subirlo:

```powershell
tar -tf edwin-fisioterapia-web.zip
```

Deben aparecer `index.html`, `404.html`, `robots.txt`, `.htaccess`, `web.config` y la carpeta
`assets/`.
