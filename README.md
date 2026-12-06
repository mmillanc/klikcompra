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

Para enlazar un producto real desde una guía y viceversa, añade al producto `guideSlugs` con los slugs correspondientes, por ejemplo `["como-elegir-un-curso-online"]`. Las guías solo muestran productos publicados vinculados explícitamente, nunca productos de ejemplo.

La URL canónica está en `data/site.js` y actualmente apunta a `https://klikcompra.cl`; compruébala al conectar el dominio. El sitemap incluye las guías y los productos publicados, pero excluye las fichas de ejemplo, las categorías que solo tienen ejemplos y las páginas legales en borrador. Los ejemplos y borradores conservan su indicación `noindex`. `robots.txt` permite el rastreo para que los buscadores puedan leer esa indicación. Esto facilita el SEO, pero no garantiza indexación ni posicionamiento.

## Contacto y publicación

En `data/site.js`, completa `siteContact.responsible` y `siteContact.email` con datos reales y públicos cuando estén disponibles. Hasta entonces, la página de contacto muestra que esos datos están pendientes; no se crea un buzón de correo automáticamente.

Las páginas de privacidad y términos son borradores, no asesoría legal. Antes de publicar, complétalas y revísalas para la operación real y la normativa aplicable. También es necesario incorporar la identidad del responsable y un canal de contacto real en la página de contacto.

Para comprobar la búsqueda y la validación de enlaces: `npm test`.
