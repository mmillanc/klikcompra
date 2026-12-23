# KlikCompra

Plataforma de descubrimiento y recomendaciones de recursos digitales construida con Next.js.

## Desarrollo

```bash
npm install
npm run dev
```

Abre http://localhost:3000.

El catálogo público consulta productos publicados de Supabase con una conexión anónima, sin utilizar la sesión administrativa. Si no hay ningún producto publicado, muestra los cuatro ejemplos de `data/catalog.js`; estos no tienen botones de compra y sus fichas no se indexan. Cuando hay publicaciones, se muestran en lugar de los ejemplos. Si se retira el último producto publicado, vuelven a aparecer los ejemplos.

Las categorías de demostración se conservan para mantener la navegación y los enlaces de las guías. Cuando existen productos publicados también aparecen las categorías activas de Supabase. Una categoría solo se indexa cuando contiene un producto publicado. La portada destaca únicamente los productos marcados como destacados; el buscador del encabezado busca en todo el catálogo.

Las fichas y el sitemap se consultan sin caché persistente para que una retirada o cambio de identificador deje de mostrarse sin redesplegar. Si Supabase está configurado pero falla la consulta, la aplicación no sustituye silenciosamente el catálogo real por ejemplos. Solo deben utilizarse información verificada e imágenes autorizadas; los enlaces comerciales llevan a la plataforma externa y muestran el aviso de afiliación.

Las tipografías DM Sans y Manrope se descargan de Google durante la compilación mediante `next/font` y se sirven desde el propio sitio. El entorno de compilación necesita acceso a Google Fonts; los visitantes no descargan las fuentes directamente desde Google.

Los campos vacíos no generan datos ficticios. Antes de publicar, revisa el precio, las condiciones y el contenido con el productor y la plataforma de venta, y mantén esa información actualizada.

## Guías y SEO

Las guías están en `data/guides.js`. Cada guía tiene un `slug` único, título, descripción, categorías relacionadas y secciones con párrafos o listas. La página `/guias` las reúne y cada una tiene su propia ruta. Escribe contenido original, útil y verificable; no atribuyas experiencias de uso que no hayan ocurrido.

Puedes añadir `publishedAt` y `updatedAt` en formato `AAAA-MM-DD` cuando conozcas las fechas reales de publicación y actualización. Se mostrarán en la guía y en sus metadatos y datos estructurados; la fecha de actualización también se usa en el sitemap. No se generan fechas automáticamente y se omiten las fechas inválidas o una actualización anterior a la publicación.

Las relaciones administrables entre guías y productos aún no están conectadas; se incorporarán junto con la gestión de contenido. No se relacionan productos automáticamente ni se muestran ejemplos como recomendaciones reales.

La URL canónica está en `data/site.js` y actualmente apunta a `https://klikcompra.cl`; compruébala al conectar el dominio. El sitemap incluye las guías y los productos publicados, pero excluye las fichas de ejemplo, las categorías que solo tienen ejemplos y las páginas legales en borrador. Los ejemplos y borradores conservan su indicación `noindex`. `robots.txt` permite el rastreo para que los buscadores puedan leer esa indicación. Esto facilita el SEO, pero no garantiza indexación ni posicionamiento.

Las imágenes sociales y el símbolo de marca están en `public/brand`. Las fichas utilizan su portada como imagen social y las guías usan la imagen predeterminada. Para que los enlaces compartidos se previsualicen correctamente, el sitio y sus imágenes deben ser accesibles públicamente en la URL configurada. El favicon y el icono para dispositivos Apple están en `app`.

## Contacto y publicación

En `data/site.js`, completa `siteContact.responsible` y `siteContact.email` con datos reales y públicos cuando estén disponibles. Hasta entonces, la página de contacto muestra que esos datos están pendientes; no se crea un buzón de correo automáticamente.

Las páginas de privacidad y términos son borradores, no asesoría legal. Antes de publicar, complétalas y revísalas para la operación real y la normativa aplicable. También es necesario incorporar la identidad del responsable y un canal de contacto real en la página de contacto.

Para comprobar la búsqueda y la validación de enlaces: `npm test`.

## Administrador

La ruta `/admin` está preparada para una sola cuenta administradora mediante Supabase Auth. Permite crear categorías básicas y crear, buscar y editar productos en estado borrador. Cada producto necesita una categoría; si no existe ninguna, créala primero en `/admin/categorias`. Las categorías creadas están activas y son visibles mediante la API pública de Supabase, por lo que no deben contener información privada.

Los formularios guardan información comercial y SEO opcional sin inventar precios ni condiciones. Los enlaces deben usar HTTPS. El editor visual permite redactar contenido estructurado, añadir imágenes y tablas, y guardar una portada. La vista previa privada muestra la última versión guardada con la misma presentación de la ficha pública; el enlace comercial está desactivado y la página no se indexa. Los cambios no guardados no aparecen en la vista previa.

Para publicar se necesitan nombre, identificador distinto de los ejemplos, categoría activa, descripción, formato, portada con texto alternativo y enlace HTTPS de afiliado. El precio es opcional; si se indica, debe tener fecha de verificación. La información se valida en el servidor antes de cambiar el estado. Guardar un borrador no lo publica; el botón de publicar usa la última versión guardada y no incluye cambios pendientes en el formulario.

Un producto publicado puede retirarse a borrador o archivarse. Para editarlo, primero se retira a borrador y se vuelve a publicar cuando esté revisado; un producto archivado también puede recuperarse como borrador. Las guías todavía proceden de `data/guides.js`, y la evaluación editorial y su administración quedan para etapas posteriores.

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

La migración prepara un bucket público `catalog-images` para imágenes JPEG, PNG y WebP de hasta 5 MB, con escritura restringida al administrador. La subida va directamente del navegador a Supabase: el formulario comprueba la firma del archivo y el bucket limita el tamaño y el tipo MIME declarado, pero no realiza un análisis independiente de su contenido. Una imagen subida puede ser accesible públicamente incluso si el producto es borrador: no guardes allí documentos privados. La subida ocurre inmediatamente y quitar una imagen de la ficha no elimina el archivo; la limpieza de archivos sin uso queda pendiente. Las políticas del bucket remoto aún deben revisarse antes de utilizar esta función allí.

### Pruebas locales aisladas

El proyecto incluye una configuración de Supabase local en `supabase/config.jsonc`, con el identificador `klikcompra-local` y puertos propios. No está vinculada a un proyecto remoto. Requiere Docker Desktop en ejecución y Node.js 20 o posterior:

```bash
npm install
npm run supabase:start
```

El primer inicio descarga las imágenes de Docker y aplica las migraciones a una base local nueva. La API queda en `http://127.0.0.1:55421` y Supabase Studio en `http://127.0.0.1:55423`. La pila local es solo para desarrollo y usa credenciales locales predeterminadas: no guardes allí datos privados reales ni la expongas a Internet. Docker puede publicar sus puertos en todas las interfaces de red; comprueba el firewall y usa una red de confianza.

Para detener solo esta instancia y conservar sus datos locales, ejecuta `npx supabase stop --project-id klikcompra-local`. La configuración utiliza PostgreSQL 17; conviene confirmar la versión del proyecto remoto antes de depender de funciones específicas de una versión.

Para conectar `npm run dev` a esa base, configura `.env.development.local` con la URL local y la clave pública local (`anon` o publishable), usando los mismos nombres de variables que `.env.example`. `npm run supabase:status` muestra los datos de conexión; su salida incluye también claves sensibles locales, por lo que no debe compartirse ni copiarse al repositorio. Nunca uses la clave `service_role` como variable `NEXT_PUBLIC_`.

Next.js da prioridad a `.env.development.local` sobre `.env.local` en desarrollo, salvo que el proceso ya tenga esas variables definidas. Así se conserva `.env.local` sin cambios y `npm run dev` usa la base local. Reinicia cualquier servidor de desarrollo que estuviera abierto antes de crear el archivo. En cambio, `npm run build` y `npm start` usan el entorno de producción de Next.js y pueden usar `.env.local`: revisa sus variables antes de probar operaciones que modifiquen datos.

La base local no contiene usuarios ni productos reales. Si quieres entrar al panel local, crea una cuenta de prueba en el Auth del Studio local y autoriza su UUID en `admin_users`, siguiendo el procedimiento anterior pero únicamente en el SQL Editor de Studio local. No uses credenciales de producción. No ejecutes comandos de reinicio o eliminación de datos sin revisar primero qué base y proyecto están seleccionados.

Vercel Preview no puede conectarse a la base local de tu computador. Para probar el panel desplegado en Preview se necesita una instancia remota separada y sus variables específicas; no asignes las credenciales de producción a Preview solo para que funcione.
