# KlikCompra

Primera propuesta de una vitrina de productos digitales construida con Next.js.

## Desarrollo

```bash
npm install
npm run dev
```

Abre http://localhost:3000.

Los productos, nombres e imágenes son demostrativos. Antes de publicar, reemplaza el catálogo en `data/catalog.js` por productos autorizados e información verificada. Los productos con `status: "example"` no tienen botones de compra y sus fichas no se indexan; una categoría solo se indexa cuando contiene algún producto publicado.

Para incorporar un producto real en `data/catalog.js`, utiliza `status: "published"`, indica un `slug` único, una categoría existente, nombre, descripción, formato, imagen y texto alternativo. Puedes añadir `topics` para la búsqueda, `affiliateUrl` con una URL HTTPS de afiliado y `priceLabel` solo si el precio está verificado y se mantiene actualizado. El enlace se muestra en la ficha del producto con aviso de afiliación; si no es válido, no aparece el botón de compra. Revisa también los derechos de uso de las imágenes y las condiciones del proveedor de alojamiento para uso comercial.

Los campos principales de cada producto son:

- `slug`, `title`, `category` y `format`: identificador, nombre, categoría existente y tipo de recurso.
- `image`, `imageAlt` y `description`: portada, texto alternativo y descripción breve.
- `status`: usa `example` para contenido de muestra o `published` para una ficha real.
- `featured`: usa `true` para incluirlo en la selección de la portada; `false` o su ausencia lo deja fuera de esa selección. La búsqueda y las páginas de categorías siguen mostrando productos no destacados.

Los cuatro productos de muestra están marcados como destacados para conservar la portada actual. La búsqueda de esa sección solo filtra destacados; el buscador del encabezado busca en todo el catálogo. No existe un estado privado de borrador: los datos presentes en el archivo pueden ser visibles en el sitio, aunque no estén publicados como productos reales.

Las portadas pueden guardarse en `public` y referenciarse con una ruta como `/productos/portada.jpg`. Para una URL externa, su dominio HTTPS debe estar autorizado en `images.remotePatterns` de `next.config.mjs`; actualmente solo se permite `images.unsplash.com`. Después de cambiar la configuración, reinicia el servidor y vuelve a desplegar. Las imágenes de terceros requieren autorización de uso y su disponibilidad depende del proveedor.

Las tipografías DM Sans y Manrope se descargan de Google durante la compilación mediante `next/font` y se sirven desde el propio sitio. El entorno de compilación necesita acceso a Google Fonts; los visitantes no descargan las fuentes directamente desde Google.

En la ficha puedes añadir información propia y verificada mediante estos campos opcionales:

- `overview`: descripción ampliada del producto.
- `highlights`: lista de contenidos, módulos o recursos incluidos.
- `audience`: a quién está dirigido.
- `accessDetails`: modalidad y condiciones de acceso.
- `paymentDetails` y `conditions`: modalidad de pago y condiciones relevantes.
- `producer`: nombre del productor.
- `priceVerifiedOn`: fecha de revisión del precio, como texto. Si no hay `priceLabel`, no se muestra.

Los campos vacíos no generan datos ficticios. Antes de publicar, revisa el precio, las condiciones y el contenido con el productor y la plataforma de venta, y mantén esa información actualizada.

## Guías y SEO

Las guías están en `data/guides.js`. Cada guía tiene un `slug` único, título, descripción, categorías relacionadas y secciones con párrafos o listas. La página `/guias` las reúne y cada una tiene su propia ruta. Escribe contenido original, útil y verificable; no atribuyas experiencias de uso que no hayan ocurrido.

Puedes añadir `publishedAt` y `updatedAt` en formato `AAAA-MM-DD` cuando conozcas las fechas reales de publicación y actualización. Se mostrarán en la guía y en sus metadatos y datos estructurados; la fecha de actualización también se usa en el sitemap. No se generan fechas automáticamente y se omiten las fechas inválidas o una actualización anterior a la publicación.

Para enlazar un producto real desde una guía y viceversa, añade al producto `guideSlugs` con los slugs correspondientes, por ejemplo `["como-elegir-un-curso-online"]`. Las guías solo muestran productos publicados vinculados explícitamente, nunca productos de ejemplo.

La URL canónica está en `data/site.js` y actualmente apunta a `https://klikcompra.cl`; compruébala al conectar el dominio. El sitemap incluye las guías y los productos publicados, pero excluye las fichas de ejemplo, las categorías que solo tienen ejemplos y las páginas legales en borrador. Los ejemplos y borradores conservan su indicación `noindex`. `robots.txt` permite el rastreo para que los buscadores puedan leer esa indicación. Esto facilita el SEO, pero no garantiza indexación ni posicionamiento.

Las imágenes sociales y el símbolo de marca están en `public/brand`. Las fichas utilizan su portada como imagen social y las guías usan la imagen predeterminada. Para que los enlaces compartidos se previsualicen correctamente, el sitio y sus imágenes deben ser accesibles públicamente en la URL configurada. El favicon y el icono para dispositivos Apple están en `app`.

## Contacto y publicación

En `data/site.js`, completa `siteContact.responsible` y `siteContact.email` con datos reales y públicos cuando estén disponibles. Hasta entonces, la página de contacto muestra que esos datos están pendientes; no se crea un buzón de correo automáticamente.

Las páginas de privacidad y términos son borradores, no asesoría legal. Antes de publicar, complétalas y revísalas para la operación real y la normativa aplicable. También es necesario incorporar la identidad del responsable y un canal de contacto real en la página de contacto.

Para comprobar la búsqueda y la validación de enlaces: `npm test`.

## Administrador: primera etapa

La ruta `/admin` está preparada para una sola cuenta administradora mediante Supabase Auth. En esta etapa ofrece inicio y cierre de sesión y un resumen de las tablas; todavía no permite editar contenido ni subir imágenes. El sitio público sigue leyendo `data/catalog.js` y `data/guides.js`: aplicar la migración no cambia ni publica el catálogo.

Para configurarlo en un proyecto Supabase:

1. Crea un proyecto Supabase y aplica una sola vez la migración de `supabase/migrations/20261209000000_admin_foundation.sql`, por ejemplo desde el editor SQL o con Supabase CLI. Revisa previamente cualquier recurso existente; la migración está pensada para un proyecto nuevo.
2. En Supabase Auth, crea manualmente la cuenta administradora, confirma el correo si corresponde y deshabilita los registros públicos. Copia el UUID de esa cuenta desde el panel de Supabase.
3. En el editor SQL de Supabase, sustituye el UUID de este ejemplo por el de la cuenta creada y ejecuta el comando con permisos administrativos:

   ```sql
   insert into public.admin_users (user_id)
   values ('00000000-0000-0000-0000-000000000000');
   ```

   La tabla solo admite una cuenta. No insertes credenciales ni contraseñas en SQL o en el repositorio.
4. Copia `.env.example` a `.env.local` y completa la URL del proyecto y la clave **publishable** de Supabase. También se acepta la clave pública heredada `anon` en el mismo campo. Nunca uses la clave `service_role` ni una clave secreta en variables `NEXT_PUBLIC_`.
5. Reinicia `npm run dev` y visita `/admin`. Para Vercel, configura esas mismas variables en el entorno correspondiente y vuelve a compilar/desplegar; las variables `NEXT_PUBLIC_` se incorporan durante la compilación.

Las políticas RLS permiten leer el contenido publicado y reservan los borradores, las escrituras y las notas editoriales a la cuenta autorizada. Las notas internas se guardan en `product_editorial_reviews`, separadas de los productos públicos. La tabla `affiliate_clicks` está preparada pero no registra clics ni permite inserciones públicas; implementar medición requiere una decisión y revisión de privacidad posteriores.

La migración prepara un bucket público `catalog-images` para imágenes JPEG, PNG y WebP de hasta 5 MB, con escritura restringida al administrador. Una imagen subida a ese bucket puede ser accesible públicamente incluso si el producto es borrador: no guardes allí documentos privados. Las pantallas de subida y la configuración de imágenes de Supabase para `next/image` se incorporarán cuando se implemente esa funcionalidad.
