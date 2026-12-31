import catalogo from "../catalogo.json" with { type: "json" };

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const pesos = (n) => `$${n.toLocaleString("en-US")} MXN`;
const foto = (p, i, s = "") => `/fotos/${p.id}-${i}${s}.webp`;
const correo = catalogo.contacto;

function pagina(origen, { titulo, descripcion, ruta = "/", imagen = "/fotos/products-marea-brava-set-2.webp", datos = {}, extra = "" }, cuerpo) {
  const json = JSON.stringify({ ...catalogo, ...datos }).replace(/</g, "\\u003c");
  return `<!doctype html>
<html lang="es-MX"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descripcion)}">
<link rel="canonical" href="${origen}${ruta}">
<meta property="og:title" content="${esc(titulo)}"><meta property="og:description" content="${esc(descripcion)}">
<meta property="og:image" content="${origen}${imagen}"><meta property="og:type" content="website"><meta property="og:locale" content="es_MX">
<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#aab6ee">
<link rel="icon" href="/icono.png"><link rel="apple-touch-icon" href="/icono.png">
<link rel="preload" href="/fuentes/gabarito-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/estilo.css">${extra}</head><body>
<a class="salto" href="#contenido">Ir al contenido</a>
<header class="barra"><a class="logo" href="/" aria-label="Müohai, inicio"><i></i></a>
<nav><a href="/#coleccion">Colección</a><a href="/ayuda">Ayuda</a>
<button type="button" id="abrir-bolsa">Bolsa <b id="cuenta" hidden></b></button></nav></header>
<main id="contenido">${cuerpo}</main>
<footer class="banda pie"><div><a class="logo" href="/" aria-label="Müohai, inicio"><i></i></a><p>Bikinis de edición limitada, hechos a mano en México.</p></div>
<div><a href="/#coleccion">Colección</a><a href="/ayuda">Envíos, pagos y ayuda</a><a href="mailto:${correo}">${correo}</a></div></footer>
<dialog id="bolsa" aria-labelledby="bolsa-titulo"><div class="bolsa-cab"><h2 id="bolsa-titulo">Tu bolsa</h2><button type="button" id="cerrar-bolsa" aria-label="Cerrar bolsa">×</button></div>
<div id="renglones"></div>
<form id="pagar"><label for="pais">Enviar a</label><select id="pais">${Object.entries(catalogo.envios).map(([k, e]) => `<option value="${k}">${esc(e.nombre)}: ${e.precio ? pesos(e.precio) : "gratis"}</option>`).join("")}</select>
<dl><div><dt>Subtotal</dt><dd id="subtotal"></dd></div><div><dt>Envío</dt><dd id="envio"></dd></div><div class="total"><dt>Total</dt><dd id="total"></dd></div></dl>
<p class="error" id="error-pago" role="alert"></p>
<button class="principal" id="boton-pagar">Pagar con tarjeta</button>
<p class="nota">Crédito o débito. Pago cifrado, procesado por Stripe.</p></form></dialog>
<div id="aviso" role="status"></div>
<script type="application/json" id="datos">${json}</script><script src="/tienda.js" defer></script>
</body></html>`;
}

const etiqueta = (p, libres) => {
  const n = libres[p.id];
  if (n !== undefined && n <= 0) return `<span class="etiqueta agotado">Agotado</span>`;
  if (n !== undefined && n <= 5) return `<span class="etiqueta">${n === 1 ? "Queda 1" : `Quedan ${n}`}</span>`;
  return "";
};

const tarjeta = (p, i, libres) => `<li data-tipo="${p.tipo}"><a href="/p/${p.id}">
<span class="marco"><img src="${foto(p, 1, "-s")}" alt="${esc(p.nombre)}" width="600" height="750"${i > 3 ? ' loading="lazy"' : ""}><img class="otra" src="${foto(p, 2, "-s")}" alt="" width="600" height="750" loading="lazy">${etiqueta(p, libres)}</span>
<strong>${esc(p.nombre)}</strong><span class="linea"><span>${esc(p.titular)}</span><span>${pesos(p.precio)}</span></span></a></li>`;

export function inicio(origen, libres) {
  const n = (id) => catalogo.productos.find((p) => p.id === id);
  const reversibles = catalogo.productos.filter((p) => p.detalles.includes("Reversible") && p.id !== "conjunto-cowdog").slice(0, 6);
  return pagina(origen, {
    titulo: "Müohai Swimwear | Bikinis hechos a mano en México",
    descripcion: "Bikinis y bodysuits de edición limitada, hechos a mano en México con prints originales. Elige tu talla, tu top y tu bottom. Envío gratis en México.",
    datos: { libres },
  }, `<section class="portada"><div class="texto"><h1>Prints originales, hechos a mano en México</h1>
<p>Tú eliges la talla, el corte del top y el corte del bottom. Nosotros lo hacemos en edición limitada.</p>
<div class="acciones"><a class="principal" href="#coleccion">Ver la colección</a><a class="enlace" href="/p/products-marea-brava-set">Este es el Marea Brava</a></div></div>
<img src="${foto(n("products-marea-brava-set"), 2)}" alt="Modelo con el conjunto Marea Brava a la orilla del mar" width="1122" height="1402" fetchpriority="high"></section>
<section class="banda" id="coleccion"><div class="cabeza"><h2>La colección</h2><div class="filtros" role="group" aria-label="Filtrar colección"><button type="button" data-filtro="" aria-pressed="true">Todo</button><button type="button" data-filtro="conjunto" aria-pressed="false">Conjuntos</button><button type="button" data-filtro="bodysuit" aria-pressed="false">Bodysuits</button></div></div>
<ul class="rejilla">${catalogo.productos.map((p, i) => tarjeta(p, i, libres)).join("")}</ul></section>
<section class="doble"><img src="${foto(n("conjunto-cowdog"), 1)}" alt="Conjunto CowDog mitad print, mitad rosa liso" width="1200" height="1518" loading="lazy">
<div><h2>2 looks, 1 bikini</h2><p>Los reversibles traen print de un lado y otro look del otro. Le das la vuelta y estrenas otra vez.</p>
<ul>${reversibles.map((p) => `<li><a href="/p/${p.id}">${esc(p.nombre.replace("Conjunto ", ""))}</a></li>`).join("")}</ul>
<a class="principal" href="/p/conjunto-cowdog">Ver CowDog</a></div></section>`);
}

const campo = (o, i) => o.texto
  ? `<div class="campo"><label for="op${i}">${esc(o.nombre)}</label><input id="op${i}" name="${esc(o.nombre)}" maxlength="40" required placeholder="${esc(o.ayuda)}"></div>`
  : `<fieldset><legend>${esc(o.nombre)}</legend><div class="fichas">${o.valores.map((v) => `<label><input type="radio" name="${esc(o.nombre)}" value="${esc(v)}" required><span>${esc(v)}</span></label>`).join("")}</div></fieldset>`;

export function producto(origen, p, libres) {
  const agotado = libres[p.id] !== undefined && libres[p.id] <= 0;
  const ld = JSON.stringify({
    "@context": "https://schema.org", "@type": "Product", name: p.nombre, description: p.descripcion, brand: { "@type": "Brand", name: "Müohai" },
    image: Array.from({ length: p.fotos }, (_, i) => origen + foto(p, i + 1)),
    offers: { "@type": "Offer", price: p.precio, priceCurrency: "MXN", url: `${origen}/p/${p.id}`, availability: `https://schema.org/${agotado ? "OutOfStock" : "InStock"}` },
  }).replace(/</g, "\\u003c");
  const i = catalogo.productos.indexOf(p);
  const otros = [1, 2, 3, 4].map((k) => catalogo.productos[(i + k) % catalogo.productos.length]);
  return pagina(origen, {
    titulo: `${p.nombre} | Müohai`, descripcion: p.descripcion, ruta: `/p/${p.id}`, imagen: foto(p, 2), datos: { libres },
    extra: `<script type="application/ld+json">${ld}</script>`,
  }, `<article class="ficha"><div class="galeria" tabindex="0" aria-label="Fotos de ${esc(p.nombre)}">${Array.from({ length: p.fotos }, (_, k) => `<img src="${foto(p, k + 1)}" alt="${esc(p.nombre)}, foto ${k + 1}"${k > 1 ? ' loading="lazy"' : ""}>`).join("")}</div>
<div class="compra"><h1>${esc(p.nombre)}</h1><p class="precio">${pesos(p.precio)}</p>${etiqueta(p, libres)}<p>${esc(p.descripcion)}</p>
<form id="agregar" data-producto="${p.id}">${p.opciones.map(campo).join("")}
<button class="principal"${agotado ? " disabled" : ""}>${agotado ? "Agotado" : "Agregar a la bolsa"}</button></form>
<ul class="detalles">${[...p.detalles, ...(p.edicionLimitada ? ["Edición limitada: cuando se acaba, se acaba"] : []), "Envío gratis en México"].map((d) => `<li>${esc(d)}</li>`).join("")}</ul>
${p.modelo ? `<p class="nota">${esc(p.modelo)}</p>` : ""}<p class="nota">¿Dudas con tu talla? <a href="mailto:${correo}?subject=${encodeURIComponent(`Talla para ${p.nombre}`)}">Escríbenos</a>.</p></div></article>
<section class="banda"><h2>También te puede gustar</h2><ul class="rejilla cuatro">${otros.map((x) => tarjeta(x, 9, libres)).join("")}</ul></section>`);
}

export function gracias(origen, p) {
  const pagado = p.estado === "pagado" || p.estado === "enviado";
  return pagina(origen, { titulo: "Tu pedido | Müohai", descripcion: "Estado de tu pedido Müohai.", ruta: "/gracias", datos: { pagado } },
    `<section class="banda hoja"><h1>${pagado ? "¡Gracias! Tu pedido está confirmado" : p.estado === "cancelado" ? "Este pedido fue cancelado" : "Tu pago aún no se confirma"}</h1>
<p>${pagado ? `Pedido <b>#${p.numero}</b>. ${p.guia ? `Tu guía de envío: <b>${esc(p.guia)}</b>.` : "Guarda este número: te sirve para cualquier duda sobre tu envío."}` : "Si ya pagaste, recarga esta página en un minuto. Si no, tu bolsa sigue guardada."}</p>
<ul class="resumen">${p.articulos.map((a) => `<li><img src="/fotos/${a.producto}-1-s.webp" alt="" width="72" height="90"><div><b>${esc(a.nombre)}</b><br>${esc(a.opciones)}<br>${a.cantidad} × ${pesos(a.precio / 100)}</div></li>`).join("")}</ul>
<p class="precio">Total ${pesos(p.total / 100)}</p><p>¿Algo que corregir? Escribe a <a href="mailto:${correo}?subject=Pedido%20${p.numero}">${correo}</a>.</p>
<a class="principal" href="/">Volver a la tienda</a></section>`);
}

export const ayuda = (origen) => pagina(origen, { titulo: "Envíos, pagos y ayuda | Müohai", descripcion: "Cómo comprar en Müohai: envíos, formas de pago y tallas.", ruta: "/ayuda" },
  `<section class="banda hoja"><h1>Envíos, pagos y ayuda</h1>
<h2>Envíos</h2><p>Enviamos gratis a todo México. A Estados Unidos y Canadá el envío cuesta ${pesos(catalogo.envios.US.precio)}.</p>
<h2>Pagos</h2><p>Aceptamos tarjetas de crédito y débito. El pago se hace en una página segura de Stripe: Müohai nunca ve ni guarda el número de tu tarjeta. Los precios están en pesos mexicanos e incluyen impuestos.</p>
<h2>Tallas y cortes</h2><p>Eliges la talla y los cortes de cada pieza al comprar. Si dudas entre dos tallas, escríbenos antes de pagar y te ayudamos.</p>
<h2>Tus datos</h2><p>Usamos tu nombre, correo, teléfono y dirección para cobrar y entregar tu pedido. Este sitio no usa cookies de publicidad ni rastreo.</p>
<h2>Contacto</h2><p><a href="mailto:${correo}">${correo}</a></p></section>`);

export const noEncontrado = (origen) => pagina(origen, { titulo: "No encontramos esta página | Müohai", descripcion: "Página no encontrada." },
  `<section class="banda hoja"><h1>No encontramos esta página</h1><p>Puede que el enlace haya cambiado.</p><a class="principal" href="/#coleccion">Ver la colección</a></section>`);

export const admin = () => `<!doctype html><html lang="es-MX"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Pedidos Müohai</title><link rel="icon" href="/icono.png"><link rel="stylesheet" href="/estilo.css"></head><body class="admin">
<header class="barra"><a class="logo" href="/" aria-label="Ver tienda"><i></i></a><nav><button type="button" id="salir" hidden>Salir</button></nav></header>
<main class="banda"><form id="entrar" class="hoja"><h1>Pedidos</h1><label for="clave">Clave de administración</label><input id="clave" type="password" autocomplete="current-password" required><button class="principal">Entrar</button></form>
<p class="error" id="error" role="alert"></p>
<div id="panel" hidden><div class="cabeza"><h1>Pedidos</h1><div class="filtros" role="group" aria-label="Filtrar pedidos"><button type="button" data-estado="pagado" aria-pressed="true">Por enviar</button><button type="button" data-estado="enviado" aria-pressed="false">Enviados</button><button type="button" data-estado="cancelado" aria-pressed="false">Cancelados</button></div></div>
<div id="pedidos"></div><h2>Piezas disponibles</h2><p>Escribe cuántas quedan de cada modelo. Vacío significa sin límite. Baja solo con cada venta y al llegar a cero se marca agotado.</p><div id="inventario"></div></div></main>
<script type="application/json" id="datos">${JSON.stringify(catalogo.productos.map((p) => ({ id: p.id, nombre: p.nombre }))).replace(/</g, "\\u003c")}</script><script src="/admin.js" defer></script></body></html>`;
