import catalogo from "../catalogo.json" with { type: "json" };
import { firmaValida, iguales, firmar } from "./stripe.js";
import { crearPago, aplicarSesion, cancelar, buscarPorSesion, disponibles, ahora, ErrorCliente } from "./pedidos.js";
import { inicio, producto, gracias, ayuda, admin, noEncontrado } from "./paginas.js";

const SEGURIDAD = {
  "content-security-policy": "default-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
};
const html = (cuerpo, status = 200, extra = {}) =>
  new Response(cuerpo, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", ...SEGURIDAD, ...extra } });
const json = (datos, status = 200) => Response.json(datos, { status, headers: { "cache-control": "no-store" } });

async function leerJson(req) {
  try { return await req.json(); } catch { throw new ErrorCliente("Solicitud inválida."); }
}

async function frenar(env, req, que) {
  const { success } = await env.LIMITE.limit({ key: `${que}:${req.headers.get("cf-connecting-ip") || "local"}` });
  if (!success) throw new ErrorCliente("Demasiados intentos. Espera un minuto y vuelve a probar.", 429);
}

async function exigirAdmin(env, req) {
  if (!env.ADMIN_TOKEN || env.ADMIN_TOKEN.length < 16) throw new ErrorCliente("Falta configurar ADMIN_TOKEN (mínimo 16 caracteres).", 503);
  const dado = (req.headers.get("authorization") || "").replace(/^Bearer /, "");
  // Se comparan huellas del mismo largo para no filtrar la clave por tiempo.
  const [a, b] = await Promise.all([firmar("muohai", dado), firmar("muohai", env.ADMIN_TOKEN)]);
  if (!iguales(a, b)) {
    await frenar(env, req, "admin");
    throw new ErrorCliente("Clave incorrecta.", 401);
  }
}

async function apiAdmin(env, req, ruta) {
  await exigirAdmin(env, req);
  if (req.method === "GET" && ruta === "/api/admin/pedidos") {
    const pedidos = (await env.DB.prepare(
      "SELECT * FROM pedidos WHERE estado IN ('pagado','enviado','cancelado') ORDER BY creado DESC LIMIT 200").all()).results;
    const arts = (await env.DB.prepare(
      `SELECT * FROM articulos WHERE pedido IN (
         SELECT id FROM pedidos WHERE estado IN ('pagado','enviado','cancelado') ORDER BY creado DESC LIMIT 200)`).all()).results;
    return json({
      pedidos: pedidos.map((p) => ({ ...p, direccion: JSON.parse(p.direccion || "null"), articulos: arts.filter((a) => a.pedido === p.id) })),
      inventario: await disponibles(env.DB),
    });
  }
  if (req.method === "POST" && ruta === "/api/admin/pedido") {
    const d = await leerJson(req);
    if (!["pagado", "enviado", "cancelado"].includes(d.estado)) throw new ErrorCliente("Estado inválido.");
    const guia = typeof d.guia === "string" ? d.guia.trim().slice(0, 80) : "";
    const r = await env.DB.prepare(
      "UPDATE pedidos SET estado = ?, guia = ? WHERE id = ? AND estado IN ('pagado','enviado','cancelado')").bind(d.estado, guia || null, String(d.id)).run();
    if (!r.meta.changes) throw new ErrorCliente("No existe ese pedido.", 404);
    return json({ ok: true });
  }
  if (req.method === "POST" && ruta === "/api/admin/inventario") {
    const d = await leerJson(req);
    if (!catalogo.productos.some((p) => p.id === d.producto)) throw new ErrorCliente("No existe ese producto.", 404);
    if (d.piezas === null) await env.DB.prepare("DELETE FROM inventario WHERE producto = ?").bind(d.producto).run();
    else {
      if (!Number.isInteger(d.piezas) || d.piezas < 0 || d.piezas > 100000) throw new ErrorCliente("Escribe un número de piezas válido.");
      // El conteo arranca de nuevo: "piezas" es lo que queda a partir de ahora.
      await env.DB.prepare("INSERT OR REPLACE INTO inventario VALUES (?, ?, ?)").bind(d.producto, d.piezas, ahora() + 1).run();
    }
    return json({ ok: true });
  }
  return json({ error: "No encontrado" }, 404);
}

async function atender(req, env) {
  const url = new URL(req.url);
  const ruta = url.pathname.replace(/\/+$/, "") || "/";

  if (ruta === "/api/pagar" && req.method === "POST") {
    if (!env.STRIPE_SECRET_KEY) throw new ErrorCliente("Los pagos aún no están activados.", 503);
    await frenar(env, req, "pagar");
    return json({ url: await crearPago(env, url.origin, await leerJson(req)) });
  }
  if (ruta === "/api/cancelar" && req.method === "POST") {
    const d = await leerJson(req);
    await cancelar(env, d.id).catch((e) => console.error(e.message));
    return json({ ok: true });
  }
  if (ruta === "/api/stripe" && req.method === "POST") {
    const cuerpo = await req.text();
    if (!env.STRIPE_WEBHOOK_SECRET || !(await firmaValida(cuerpo, req.headers.get("stripe-signature"), env.STRIPE_WEBHOOK_SECRET)))
      return json({ error: "Firma inválida" }, 400);
    const ev = JSON.parse(cuerpo);
    if (ev.type === "checkout.session.completed" || ev.type === "checkout.session.expired") await aplicarSesion(env, ev.data.object);
    return json({ ok: true });
  }
  if (ruta.startsWith("/api/admin/")) return apiAdmin(env, req, ruta);
  if (ruta.startsWith("/api/")) return json({ error: "No encontrado" }, 404);

  if (req.method !== "GET" && req.method !== "HEAD") return new Response("Método no permitido", { status: 405 });

  // Los enlaces viejos de Shopify siguen funcionando.
  const viejo = ruta.match(/^\/products\/([\w-]+)$/);
  if (viejo) return Response.redirect(`${url.origin}${catalogo.productos.some((p) => p.id === viejo[1]) ? `/p/${viejo[1]}` : "/"}`, 301);
  if (ruta.startsWith("/collections")) return Response.redirect(`${url.origin}/#coleccion`, 301);

  if (ruta === "/admin") return html(admin(), 200, { "x-robots-tag": "noindex" });
  if (ruta === "/ayuda") return html(ayuda(url.origin));
  if (ruta === "/gracias") {
    const pedido = await buscarPorSesion(env, url.searchParams.get("s") || "");
    return pedido ? html(gracias(url.origin, pedido), 200, { "x-robots-tag": "noindex", "referrer-policy": "no-referrer" }) : html(noEncontrado(url.origin), 404);
  }
  if (ruta === "/robots.txt") return new Response(`User-agent: *\nDisallow: /admin\nDisallow: /gracias\nSitemap: ${url.origin}/sitemap.xml\n`);
  if (ruta === "/sitemap.xml") return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${
      ["/", "/ayuda", ...catalogo.productos.map((p) => `/p/${p.id}`)].map((r) => `<url><loc>${url.origin}${r}</loc></url>`).join("")}</urlset>`,
    { headers: { "content-type": "application/xml" } });

  const p = ruta.startsWith("/p/") && catalogo.productos.find((x) => x.id === ruta.slice(3));
  if (ruta !== "/" && !p) return html(noEncontrado(url.origin), 404);
  // Si la base falla, la tienda se sigue viendo; el pago vuelve a revisar piezas.
  const libres = await disponibles(env.DB).catch((e) => (console.error(e.message), {}));
  return html(p ? producto(url.origin, p, libres) : inicio(url.origin, libres));
}

export default {
  async fetch(req, env) {
    try { return await atender(req, env); }
    catch (e) {
      if (e instanceof ErrorCliente) return json({ error: e.message }, e.estado);
      console.error(e.stack || e);
      const api = new URL(req.url).pathname.startsWith("/api/");
      const m = "Algo falló de nuestro lado. No se hizo ningún cargo; intenta de nuevo.";
      return api ? json({ error: m }, 500) : new Response("Algo falló de nuestro lado. Intenta de nuevo en un momento.", { status: 500 });
    }
  },
};
