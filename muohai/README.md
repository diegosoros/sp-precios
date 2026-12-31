# Tienda Müohai

Tienda propia: catálogo, bolsa, pago con tarjeta de crédito y débito, control de piezas y panel de pedidos. No usa Shopify.

- **Sitio y servidor:** Cloudflare Workers. **Pedidos y piezas:** base D1.
- **Cobro:** Stripe Checkout. El número de tarjeta se escribe en la página de Stripe y nunca pasa por este código.

## Publicar

Necesitas una cuenta de [Cloudflare](https://dash.cloudflare.com/sign-up) y una de [Stripe](https://dashboard.stripe.com/register) para México.

1. En esta carpeta: `npm install` y `npx wrangler login`.
2. `npx wrangler d1 create muohai` y copia el `database_id` que imprime a `wrangler.jsonc`.
3. `npm run deploy`. Imprime la dirección del sitio.
4. En Stripe, **modo de prueba**, crea un webhook a `https://TU-SITIO/api/stripe` con los eventos `checkout.session.completed` y `checkout.session.expired`.
5. Guarda las claves (cada comando te la pide; nunca van en un archivo del repositorio, que es público):
   - `npx wrangler secret put STRIPE_SECRET_KEY`
   - `npx wrangler secret put STRIPE_WEBHOOK_SECRET`
   - `npx wrangler secret put ADMIN_TOKEN` (la clave de tu panel: larga y única)
6. Compra algo con la tarjeta de prueba `4242 4242 4242 4242` y revisa que aparezca en `/admin`.
7. Repite los pasos 4 y 5 con las claves reales de Stripe.
8. En Cloudflare, agrega tu dominio al Worker. Los enlaces viejos `/products/...` ya redirigen a los nuevos.

En Stripe activa los correos de recibo para clientes y el aviso de pago recibido para ti: esta tienda no manda correos.

## Uso diario

- `/admin`: pedidos por enviar, dirección, guía, cancelaciones y piezas disponibles. Cancelar libera las piezas; el reembolso se hace en Stripe.
- **Piezas:** sin número, el modelo se vende sin límite. Con número, baja en cada venta y se marca agotado en cero. Mientras alguien paga, su pieza queda apartada unos 30 minutos.
- **Precios, textos, tallas y envíos:** `catalogo.json`, luego `npm run deploy`. Las fotos van en `public/fotos/` como `id-1.webp` (1200 px de ancho) e `id-1-s.webp` (600 px); la 1 es la portada.

## Desarrollo

Copia `.dev.vars.example` a `.dev.vars` y corre `npm run dev`. `npm test` levanta la tienda completa contra un Stripe simulado.
