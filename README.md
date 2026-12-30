# KlikCompra

Plataforma de descubrimiento y recomendaciones de recursos digitales construida con Next.js.

## Desarrollo

```bash
npm install
npm run dev
```

Abre http://localhost:3000.

El catálogo público consulta productos publicados de Supabase con una conexión anónima, sin utilizar la sesión administrativa. Si no hay ningún producto publicado, muestra los cuatro ejemplos de `data/catalog.js`; estos no tienen botones de compra y sus fichas no se indexan. Cuando hay publicaciones, se muestran en lugar de los ejemplos. Si se retira el último producto publicado, vuelven a aparecer los ejemplos.

Las categorías de demostración se conservan para mantener la navegación y los enlaces de las guías, y se combinan con las categorías activas de Supabase aunque no existan productos publicados. Una categoría se indexa cuando contiene un producto, una guía o una comparativa publicados. Mientras se mantengan las categorías de demostración, desactivar una categoría de Supabase con el mismo identificador vuelve a mostrar su versión de ejemplo; sus productos reales quedan ocultos. La portada destaca únicamente los productos marcados como destacados; el buscador del encabezado busca en todo el catálogo.

Las fichas y el sitemap se consultan sin caché persistente para que una retirada o cambio de identificador deje de mostrarse sin redesplegar. Si Supabase está configurado pero falla la consulta, la aplicación no sustituye silenciosamente el catálogo real por ejemplos. Solo deben utilizarse información verificada e imágenes autorizadas; los enlaces comerciales llevan a la plataforma externa y muestran el aviso de afiliación.

Las tipografías DM Sans y Manrope se descargan de Google durante la compilación mediante `next/font` y se sirven desde el propio sitio. El entorno de compilación necesita acceso a Google Fonts; los visitantes no descargan las fuentes directamente desde Google.

Los campos vacíos no generan datos ficticios. Antes de publicar, revisa el precio, las condiciones y el contenido con el productor y la plataforma de venta, y mantén esa información actualizada.

## Guías y SEO

La guía existente en `data/guides.js` se conserva sin importar ni publicar automáticamente. Desde `/admin/guias` se puede preparar una copia editable como borrador, conservando su URL y sus cuatro categorías. Las categorías originales que aún no existan en Supabase se crean inactivas y sin portada; hay que revisarlas y activarlas antes de la primera publicación. La guía del archivo permanece visible hasta que se publique su sustituta.

Cuando se publica por primera vez la copia administrable, sustituye a la guía del archivo en la misma URL. Después, si se retira o archiva, la URL deja de mostrar contenido y no reaparece automáticamente la versión antigua. La URL de esta guía no puede cambiarse desde el administrador. Para no inventar fechas de la guía original, su versión migrada no muestra fechas de publicación o actualización.

Las guías nuevas se pueden relacionar con categorías y productos desde el administrador; el sitio solo muestra relaciones con categorías activas y productos publicados. Si después se desactiva una categoría, una guía ya publicada sigue visible, pero esa categoría y sus productos dejan de aparecer como relacionados.

La fecha de primera publicación de una guía de Supabase se registra al publicarla y se conserva si se retira y vuelve a publicar. Las fechas de la guía existente siguen siendo opcionales y solo deben añadirse si se conocen. Escribe contenido original, útil y verificable; no atribuyas experiencias de uso que no hayan ocurrido.

La URL canónica está en `data/site.js` y apunta a `https://www.klikcompra.cl`, el dominio que responde directamente en producción; `https://klikcompra.cl` redirige a él. El sitemap incluye las guías, comparativas visibles y productos publicados, pero excluye las fichas de ejemplo, las categorías que solo tienen ejemplos y las páginas legales en borrador. Los ejemplos y borradores conservan su indicación `noindex`. `robots.txt` permite el rastreo para que los buscadores puedan leer esa indicación. Esto facilita el SEO, pero no garantiza indexación ni posicionamiento.

Las imágenes sociales y el símbolo de marca están en `public/brand`. Las fichas y guías usan su portada como imagen social cuando está disponible; de lo contrario usan la imagen predeterminada. Para que los enlaces compartidos se previsualicen correctamente, el sitio y sus imágenes deben ser accesibles públicamente en la URL configurada. El favicon y el icono para dispositivos Apple están en `app`.

## Contacto y publicación

En `/admin/configuracion`, completa el responsable y el correo de contacto con datos reales y públicos cuando estén disponibles; guarda y publica la configuración para mostrarlos. Hasta entonces, la página de contacto muestra que esos datos están pendientes; no se crea un buzón de correo automáticamente.

Las páginas de privacidad y términos son borradores, no asesoría legal. Antes de publicar, complétalas y revísalas para la operación real y la normativa aplicable. También es necesario incorporar la identidad del responsable y un canal de contacto real en la página de contacto.

Para comprobar la búsqueda y la validación de enlaces: `npm test`.

## Administrador

La ruta `/admin` está preparada para una sola cuenta administradora mediante Supabase Auth. Permite crear y editar categorías, productos, guías y comparativas. Cada producto necesita una categoría; si no existe ninguna, créala primero en `/admin/categorias`. Las categorías nuevas se crean inactivas; las activas pueden verse en el sitio y en la API pública, por lo que no deben contener información privada.

Los formularios guardan información comercial y SEO opcional sin inventar precios ni condiciones. Los enlaces deben usar HTTPS. El editor visual permite redactar contenido estructurado, añadir imágenes y tablas, y guardar una portada. La vista previa privada muestra la última versión guardada con la misma presentación de la ficha pública; el enlace comercial está desactivado y la página no se indexa. Los cambios no guardados no aparecen en la vista previa.

Para publicar se necesitan nombre, identificador distinto de los ejemplos, categoría activa, descripción, formato, portada con texto alternativo y enlace HTTPS de afiliado. El precio es opcional; si se indica, debe tener fecha de verificación. La información se valida en el servidor antes de cambiar el estado. Guardar un borrador no lo publica; el botón de publicar usa la última versión guardada y no incluye cambios pendientes en el formulario.

Un producto publicado puede retirarse a borrador o archivarse. Para editarlo, primero se retira a borrador y se vuelve a publicar cuando esté revisado; un producto archivado también puede recuperarse como borrador.

En `/admin/analisis` se gestionan las ventajas, limitaciones, público recomendado, requisitos y valoración editorial de cada producto. Son datos opcionales y públicos cuando la ficha se publica; no deben incluir notas privadas ni información no verificada. El público recomendado es compartido con el formulario del producto. El análisis se edita solo mientras el producto está en borrador y se ve en su vista previa privada. Las notas internas siguen separadas en `product_editorial_reviews`. Si otra pestaña modifica la ficha, hay que recargarla antes de guardar para evitar sobrescribir cambios.

En `/admin/configuracion` se editan textos principales y secciones de la portada, su título y descripción SEO, y el responsable y correo públicos. Se puede ocultar la sección de guías de la portada sin retirar las guías ni ocultar su página; los productos destacados se seleccionan en sus fichas. Guarda primero el borrador privado y revísalo en la vista previa de portada; publicar utiliza solo la última versión guardada y actualiza también la página de contacto y los metadatos. La vista previa no representa los metadatos ni la página de contacto. No existe historial de versiones ni botón de restauración: para cambiar la configuración publicada hay que guardar y publicar otra versión. El logotipo, navegación, textos legales y URL canónica no se editan aquí.

En `/admin/guias` se crean borradores con editor visual, portada opcional, SEO y relaciones con categorías y productos. La vista previa es privada y muestra la última versión guardada. Para publicar una guía se requiere título, identificador, descripción, contenido y al menos una categoría activa. Al igual que los productos, las guías publicadas deben retirarse a borrador para editarlas; también se pueden archivar y recuperar.

En `/admin/comparativas` se preparan comparativas con el mismo editor visual, SEO, portada opcional y vista previa privada. Para publicarlas se necesita texto editorial, una categoría activa y entre dos y ocho productos publicados en categorías activas. Cada alternativa muestra los datos públicos del análisis editorial de su producto y, si existe, el precio con fecha válida de verificación; no se mantienen copias independientes de ventajas o limitaciones. Si después quedan menos de dos productos disponibles, la comparativa se oculta del sitio y del sitemap hasta que vuelvan a estar disponibles. Si se retira cualquier producto, revisa también el texto escrito manualmente: este no se modifica automáticamente. La edición y publicación rechazan versiones obsoletas; hay que retirar el contenido publicado para editarlo.

En `/admin/clics` se consultan los clics aproximados por producto, en los últimos 30 días UTC y en total. El enlace de la ficha sigue llevando directamente a la plataforma externa aunque falle la medición o JavaScript esté desactivado. La medición solo guarda un contador por producto y día UTC: no guarda IP, identificador de visitante, navegador ni origen, y la solicitud no envía cookies. Respeta las señales Global Privacy Control y Do Not Track. Los bloqueadores, clics anteriores a la carga de JavaScript, navegación por menú contextual o visitas automatizadas pueden alterar las cifras; no son personas únicas ni ventas, y el punto público de registro puede recibir solicitudes falsas. Los recuentos se conservan mientras exista el producto; no hay caducidad ni borrado desde el panel. Revisa la política de privacidad y las obligaciones aplicables antes de habilitar la medición real.

En `/admin/imagenes` se pueden revisar las referencias guardadas de cada imagen en productos, categorías, guías, comparativas, notas editoriales y configuración, incluidos los borradores de categorías. Desde esa revisión se puede eliminar una imagen individual si no hay referencias guardadas, tras una confirmación explícita. El servidor repite la revisión y comprueba que el archivo no haya cambiado; si falta alguna fuente necesaria, no permite eliminar. La eliminación no tiene recuperación desde el panel.

La revisión no detecta usos en código, sitios externos o cambios sin guardar. Tampoco es atómica con las escrituras de contenido o el almacenamiento: una referencia o archivo podría cambiar durante la operación. Revisa esos usos y evita editar contenido simultáneamente antes de eliminar; las copias en caché podrían seguir visibles temporalmente. Los permisos administrativos de Supabase permiten borrar directamente desde Storage, fuera de estas comprobaciones del panel.

Los listados administrativos muestran las 200 guías o comparativas actualizadas más recientemente. Los selectores de relaciones están sujetos al límite de filas de la API; si una relación existente no se carga en el selector, se conserva al guardar. La búsqueda y paginación de esos selectores quedan pendientes.

En `/admin/categorias` las categorías nuevas se crean inactivas. Sus cambios de nombre, URL, descripción, imagen, introducción, SEO y activación se guardan en un borrador privado y solo se aplican al pulsar «Aplicar cambios guardados». La vista previa muestra la última versión guardada, sin sus recomendaciones relacionadas. Al aplicar un cambio se conservan el identificador interno y las relaciones; cambiar la URL no crea una redirección. Desactivar una categoría oculta sus productos publicados y puede ocultar comparativas relacionadas. Los conflictos con otras pestañas impiden guardar o aplicar cambios obsoletos. Si la versión actual cambió fuera del editor, revisa esa versión antes de guardar de nuevo: aplicar el borrador puede reemplazar sus cambios. No hay historial de versiones ni restauración automática.

En `/admin/imagenes` se pueden consultar y subir imágenes al bucket existente, con filtro por carpeta y paginación. Desde las portadas y el editor visual se puede elegir una imagen ya subida, incluso de otra carpeta. La descripción alternativa se introduce para cada uso; no se almacena como propiedad del archivo. Los archivos siguen siendo públicos aunque se utilicen en borradores.

Para configurarlo en un proyecto Supabase:

1. En un proyecto Supabase nuevo, aplica una sola vez y en orden las migraciones de `supabase/migrations/`: `20261209000000_admin_foundation.sql`, `20261210000000_editorial_content.sql`, `20261211000000_existing_guide_migration.sql`, `20261227000000_site_settings.sql`, `20261228000000_comparisons.sql`, `20261229000000_affiliate_click_metrics.sql`, `20261230000000_affiliate_metrics_capability.sql` y `20261231000000_category_drafts.sql`. Revisa previamente cualquier recurso existente.
2. En Supabase Auth, crea manualmente la cuenta administradora, confirma el correo si corresponde y deshabilita los registros públicos. Copia el UUID de esa cuenta desde el panel de Supabase.
3. En el editor SQL de Supabase, sustituye el UUID de este ejemplo por el de la cuenta creada y ejecuta el comando con permisos administrativos:

   ```sql
   insert into public.admin_users (user_id)
   values ('00000000-0000-0000-0000-000000000000');
   ```

   La tabla solo admite una cuenta. No insertes credenciales ni contraseñas en SQL o en el repositorio.
4. Copia `.env.example` a `.env.local` y completa la URL del proyecto y la clave **publishable** de Supabase. También se acepta la clave pública heredada `anon` en el mismo campo. Nunca uses la clave `service_role` ni una clave secreta en variables `NEXT_PUBLIC_`.
5. Reinicia `npm run dev` y visita `/admin`. Para Vercel, configura esas mismas variables en el entorno correspondiente y vuelve a compilar/desplegar; las variables `NEXT_PUBLIC_` se incorporan durante la compilación.

Las políticas RLS permiten leer el contenido publicado y reservan los borradores, las escrituras y las notas editoriales a la cuenta autorizada. Las notas internas se guardan en `product_editorial_reviews`, separadas de los productos públicos. La tabla antigua `affiliate_clicks` sigue sin registrar clics ni permitir inserciones públicas. La nueva tabla `affiliate_click_daily` guarda únicamente totales diarios; solo el administrador puede consultarlos y una función limitada registra incrementos para productos publicados en categorías activas.

El 24 de diciembre de 2026, las dos migraciones editoriales se aplicaron juntas mediante el editor SQL al proyecto Supabase de producción. Se verificaron las columnas, las tablas, RLS, las políticas y los permisos nuevos. En ese momento no se importó la guía ni se desplegó el código; posteriormente se desplegó el administrador y se preparó la guía como borrador. El esquema inicial se había creado previamente sin historial de migraciones, y la ejecución manual tampoco actualizó ese historial: no vuelvas a ejecutar la migración inicial ni uses un `db push` a ciegas. Revisa el esquema y reconcilia el historial antes de utilizar el CLI para migraciones remotas.

El 27 de diciembre de 2026, la migración `20261227000000_site_settings.sql` se aplicó en una transacción mediante el editor SQL en producción. Se verificaron RLS y permisos, y que la tabla se creó sin registros y la guía existente siguió como borrador. Esta ejecución manual tampoco modifica el historial remoto de migraciones. Una consulta de solo lectura confirmó después que `supabase_migrations.schema_migrations` no existe en producción; no se intentó crear ni reparar ese historial.

El 27 de diciembre de 2026, la migración `20261228000000_comparisons.sql` se aplicó en una transacción mediante el editor SQL en producción, tras autorización. Se verificaron las tres tablas vacías, RLS, seis políticas y los permisos de la función de guardado; la guía existente siguió como borrador y no se creó contenido de prueba. Los flujos de creación, vista previa y publicación se probaron únicamente en local. Esta ejecución manual tampoco crea ni actualiza el historial remoto de migraciones.

El 29 de diciembre de 2026, las migraciones `20261229000000_affiliate_click_metrics.sql` y `20261230000000_affiliate_metrics_capability.sql` se aplicaron juntas en una transacción mediante el editor SQL en producción, tras autorización. Se verificaron la tabla agregada vacía, RLS, los permisos y la disponibilidad del informe; no se crearon datos de prueba y la guía existente siguió en borrador. La medición puede contar los clics compatibles de productos publicados. Esta ejecución manual tampoco crea ni actualiza el historial remoto de migraciones.

El 29 de diciembre de 2026, la migración `20261231000000_category_drafts.sql` se aplicó en una transacción mediante el editor SQL de producción, tras autorización. Se verificaron la tabla vacía, RLS, la política administrativa, permisos, funciones y acceso al editor. Las categorías, la guía y sus relaciones no cambiaron; no se creó contenido de prueba. La ejecución manual no crea ni actualiza el historial remoto de migraciones. Si la tabla no está disponible en otro entorno, el panel conserva la edición anterior y advierte que guardar modifica directamente la categoría.

**Antes de desplegar este código en otro entorno**, revisa y aplica las migraciones que falten a la base correspondiente. Las páginas editoriales públicas dependen de sus estructuras; la configuración conserva valores predeterminados si su tabla aún no existe, y la sección de comparativas permanece vacía si su tabla no existe.

La migración prepara un bucket público `catalog-images` para imágenes JPEG, PNG y WebP de hasta 5 MB, con escritura restringida al administrador. El 24 de diciembre de 2026 se revisaron la configuración y las cuatro políticas del bucket de producción, sin realizar cargas de prueba allí. La subida va directamente del navegador a Supabase: el formulario comprueba la firma del archivo y el bucket limita el tamaño y el tipo MIME declarado, pero no realiza un análisis independiente de su contenido. Una imagen subida puede ser accesible públicamente incluso si el producto es borrador: no guardes allí documentos privados. La subida ocurre inmediatamente y quitar una imagen de la ficha no elimina el archivo; esa eliminación se realiza por separado desde la revisión de referencias.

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

### Preparación de Vercel Preview

1. Comprueba la disponibilidad y el costo de un proyecto de Supabase adicional antes de crearlo. No reutilices un proyecto ajeno ni la base de producción.
2. En el proyecto de prueba vacío aplica todas las migraciones en orden, deshabilita el registro público y crea una cuenta administradora exclusivamente de prueba. Revisa las políticas de `catalog-images`; las imágenes de ese bucket son públicas.
3. Configura `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` de ese proyecto **solo para Preview** en Vercel. Mantén los valores de Production apuntando a su propio proyecto y nunca publiques claves secretas.
4. Despliega una rama de prueba y comprueba, antes de escribir, que la URL y la clave configuradas corresponden a la base de prueba. Utiliza únicamente contenido temporal y verifica los permisos y el retiro de publicaciones.
5. Protege los despliegues de Preview frente al acceso y la indexación no deseados. El sitio utiliza la URL canónica de producción, por lo que un despliegue de prueba público no debe tratarse como un sitio independiente listo para indexar.
