import catalogo from "../catalogo.json" with { type: "json" };
import { stripe } from "./stripe.js";

const productos = new Map(catalogo.productos.map((p) => [p.id, p]));
export const ahora = () => Math.floor(Date.now() / 1000);

export class ErrorCliente extends Error {
  constructor(mensaje, estado = 400) { super(mensaje); this.estado = estado; }
}

// Convierte lo que manda el navegador en renglones confiables: el precio y el
// nombre salen siempre del catálogo, nunca del cliente.
export function validar(datos) {
  const pais = datos?.pais;
  if (typeof pais !== "string" || !Object.hasOwn(catalogo.envios, pais)) throw new ErrorCliente("Elige un país de envío.");
  const lista = datos.articulos;
  if (!Array.isArray(lista) || !lista.length) throw new ErrorCliente("Tu bolsa está vacía.");
  if (lista.length > 20) throw new ErrorCliente("Demasiados artículos en un solo pedido.");
  const articulos = lista.map((a) => {
    const p = productos.get(a?.producto);
    if (!p) throw new ErrorCliente("Un producto de tu bolsa ya no está disponible.");
    if (!Number.isInteger(a.cantidad) || a.cantidad < 1 || a.cantidad > 10) throw new ErrorCliente("Cantidad inválida.");
    const elegidas = p.opciones.map((o) => {
      const v = typeof a.opciones?.[o.nombre] === "string" ? a.opciones[o.nombre].trim() : "";
      if (o.texto ? !v || v.length > 40 : !o.valores.includes(v)) throw new ErrorCliente(`Elige ${o.nombre.toLowerCase()} para ${p.nombre}.`);
      return `${o.nombre}: ${v}`;
    });
    return { producto: p.id, nombre: p.nombre, opciones: elegidas.join(" · "), cantidad: a.cantidad, precio: p.precio * 100 };
  });
  const subtotal = articulos.reduce((s, a) => s + a.precio * a.cantidad, 0);
  const envio = catalogo.envios[pais].precio * 100;
  return { pais, articulos, subtotal, envio, total: subtotal + envio };
}

// Piezas libres por producto con límite. Cuentan como ocupadas las vendidas y
// las que alguien está pagando en este momento.
export async function disponibles(db) {
  const { results } = await db.prepare(
    `SELECT i.producto, i.piezas - COALESCE((
       SELECT SUM(a.cantidad) FROM articulos a JOIN pedidos p ON p.id = a.pedido
       WHERE a.producto = i.producto AND p.creado >= i.desde
         AND (p.estado IN ('pagado','enviado') OR (p.estado = 'pendiente' AND p.expira > ?))
     ), 0) AS libres FROM inventario i`
  ).bind(ahora()).all();
  return Object.fromEntries(results.map((r) => [r.producto, r.libres]));
}

export async function crearPago(env, origen, datos) {
  const v = validar(datos);
  const id = crypto.randomUUID();
  const t = ahora();
  // Se aparta primero y se revisa después: si dos personas compiten por la
  // última pieza, nunca se vende dos veces.
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO pedidos (id, numero, pais, subtotal, envio, total, creado, expira)
       VALUES (?, (SELECT COALESCE(MAX(numero), 1000) + 1 FROM pedidos), ?, ?, ?, ?, ?, ?)`
    ).bind(id, v.pais, v.subtotal, v.envio, v.total, t, t + 33 * 60),
    ...v.articulos.map((a) =>
      env.DB.prepare("INSERT INTO articulos VALUES (?, ?, ?, ?, ?, ?)").bind(id, a.producto, a.nombre, a.opciones, a.cantidad, a.precio)),
  ]);
  const libres = await disponibles(env.DB);
  const agotado = v.articulos.find((a) => libres[a.producto] < 0);
  if (agotado) {
    await expirar(env.DB, id);
    throw new ErrorCliente(`Ya no quedan suficientes piezas de ${agotado.nombre}.`, 409);
  }

  let sesion;
  try {
    sesion = await stripe(env, "POST", "checkout/sessions", {
      mode: "payment",
      locale: "es-419",
      payment_method_types: ["card"], // crédito y débito
      client_reference_id: id,
      metadata: { pedido: id },
      payment_intent_data: { metadata: { pedido: id } },
      phone_number_collection: { enabled: true },
      shipping_address_collection: { allowed_countries: [v.pais] },
      shipping_options: [{ shipping_rate_data: {
        type: "fixed_amount",
        display_name: v.envio ? `Envío a ${catalogo.envios[v.pais].nombre}` : "Envío gratis",
        fixed_amount: { amount: v.envio, currency: "mxn" },
      } }],
      line_items: v.articulos.map((a) => ({
        quantity: a.cantidad,
        price_data: { currency: "mxn", unit_amount: a.precio, product_data: {
          name: a.nombre,
          description: a.opciones,
          images: origen.startsWith("https:") ? [`${origen}/fotos/${a.producto}-1-s.webp`] : undefined,
        } },
      })),
      expires_at: t + 31 * 60,
      success_url: `${origen}/gracias?s={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origen}/?cancelado=${id}`,
    }, id);
  } catch (e) {
    await expirar(env.DB, id);
    throw e;
  }
  await env.DB.prepare("UPDATE pedidos SET sesion = ? WHERE id = ?").bind(sesion.id, id).run();
  return sesion.url;
}

const expirar = (db, id) => db.prepare("UPDATE pedidos SET estado = 'expirado' WHERE id = ? AND estado = 'pendiente'").bind(id).run();

// Aplica el resultado de una sesión de Stripe. Se puede llamar varias veces.
export async function aplicarSesion(env, s) {
  const id = s.metadata?.pedido;
  if (!id) return;
  if (s.payment_status === "paid") {
    const envio = s.collected_information?.shipping_details || s.shipping_details;
    const c = s.customer_details || {};
    await env.DB.prepare(
      `UPDATE pedidos SET estado = 'pagado', sesion = ?, pago = ?, nombre = ?, correo = ?, telefono = ?, direccion = ?, pagado = ?
       WHERE id = ? AND estado IN ('pendiente','expirado')`
    ).bind(s.id, s.payment_intent ?? null, envio?.name || c.name || null, c.email ?? null, c.phone ?? null,
      JSON.stringify(envio?.address || c.address || null), ahora(), id).run();
  } else if (s.status === "expired") await expirar(env.DB, id);
}

// La clienta regresó sin pagar: se cierra la sesión y se liberan sus piezas.
export async function cancelar(env, id) {
  const p = await env.DB.prepare("SELECT sesion FROM pedidos WHERE id = ? AND estado = 'pendiente'").bind(String(id)).first();
  if (!p?.sesion) return;
  await aplicarSesion(env, await stripe(env, "POST", `checkout/sessions/${p.sesion}/expire`));
}

export async function buscarPorSesion(env, sesion) {
  const leer = () => env.DB.prepare("SELECT * FROM pedidos WHERE sesion = ?").bind(sesion).first();
  let p = await leer();
  if (!p) return null;
  // Si el aviso de Stripe aún no llega, se pregunta directamente.
  if (p.estado === "pendiente" || p.estado === "expirado") {
    try {
      await aplicarSesion(env, await stripe(env, "GET", `checkout/sessions/${p.sesion}`));
      p = await leer();
    } catch (e) { console.error(e.message); }
  }
  const { results } = await env.DB.prepare("SELECT * FROM articulos WHERE pedido = ?").bind(p.id).all();
  return { ...p, articulos: results };
}
