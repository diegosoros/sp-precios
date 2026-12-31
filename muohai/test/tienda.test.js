// Levanta la tienda completa en local contra un Stripe simulado.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { spawn, execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { firmar } from "../src/stripe.js";

const PUERTO = 8799, BASE = `http://127.0.0.1:${PUERTO}`, WH = "whsec_prueba", ADMIN = "clave-de-prueba-larga";
const sesiones = new Map();
let falso, proceso, dir, fallar = false, ip = 0;

before(async () => {
  falso = http.createServer(async (req, res) => {
    let cuerpo = ""; for await (const c of req) cuerpo += c;
    const enviar = (o, s = 200) => { res.writeHead(s, { "content-type": "application/json" }); res.end(JSON.stringify(o)); };
    if (fallar) return enviar({ error: { message: "caído" } }, 500);
    const [, , , , id, accion] = req.url.split("/");
    if (!id) {
      const d = new URLSearchParams(cuerpo), s = { id: `cs_test_${sesiones.size + 1}`, status: "open", payment_status: "unpaid", metadata: { pedido: d.get("metadata[pedido]") }, enviado: d };
      sesiones.set(s.id, s);
      return enviar({ ...s, url: `https://checkout.stripe.test/${s.id}` });
    }
    const s = sesiones.get(id);
    if (accion === "expire") { if (s.status !== "open") return enviar({ error: { message: "ya no está abierta" } }, 400); s.status = "expired"; }
    enviar(s);
  }).listen(0, "127.0.0.1");
  await new Promise((r) => falso.once("listening", r));
  dir = mkdtempSync(join(tmpdir(), "muohai-"));
  const env = { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" };
  execFileSync("npx", ["wrangler", "d1", "migrations", "apply", "muohai", "--local", "--persist-to", dir], { env, stdio: "pipe" });
  proceso = spawn("npx", ["wrangler", "dev", "--port", PUERTO, "--ip", "127.0.0.1", "--persist-to", dir, "--show-interactive-dev-session=false",
    "--var", `STRIPE_API:http://127.0.0.1:${falso.address().port}`, "--var", "STRIPE_SECRET_KEY:sk_test_x", "--var", `STRIPE_WEBHOOK_SECRET:${WH}`, "--var", `ADMIN_TOKEN:${ADMIN}`], { env, stdio: "ignore", detached: true });
  for (let i = 0; ; i++) {
    try { if ((await fetch(BASE)).ok) break; } catch { /* aún arranca */ }
    if (i > 120) throw new Error("wrangler no arrancó");
    await new Promise((r) => setTimeout(r, 500));
  }
});
after(() => { if (proceso) process.kill(-proceso.pid); falso?.close(); falso?.closeAllConnections(); if (dir) rmSync(dir, { recursive: true, force: true }); });

const post = async (ruta, cuerpo, headers = {}) => {
  const r = await fetch(BASE + ruta, { method: "POST", headers: { "content-type": "application/json", "cf-connecting-ip": `10.0.0.${++ip}`, ...headers }, body: typeof cuerpo === "string" ? cuerpo : JSON.stringify(cuerpo) });
  return { estado: r.status, ...(await r.json()) };
};
const kai = (extra = {}) => ({ producto: "kai-set", cantidad: 1, opciones: { Talla: "S", "Corte del top": "Sport top", "Corte del bottom": "Alana" }, ...extra });
const pagar = (articulos, pais = "MX") => post("/api/pagar", { pais, articulos });
const admin = { authorization: `Bearer ${ADMIN}` };
const panel = async () => (await fetch(`${BASE}/api/admin/pedidos`, { headers: admin })).json();
const idDe = (r) => r.url.split("/").pop();
const pagada = (s) => Object.assign(s, { status: "complete", payment_status: "paid", payment_intent: `pi_${s.id}`, customer_details: { email: "ana@example.com", phone: "+525555550100", name: "Ana" }, collected_information: { shipping_details: { name: "Ana <b>", address: { line1: "Calle 1", city: "Manzanillo", postal_code: "28200", country: "MX" } } } });
const aviso = async (type, s, { secreto = WH, t = Math.floor(Date.now() / 1000) } = {}) => {
  const cuerpo = JSON.stringify({ type, data: { object: s } });
  return post("/api/stripe", cuerpo, { "stripe-signature": `t=${t},v1=${await firmar(secreto, `${t}.${cuerpo}`)}` });
};

test("cobra el precio del catálogo aunque el navegador mande otro", async () => {
  const r = await pagar([kai({ precio: 1, nombre: "x", cantidad: 2 })], "US");
  assert.equal(r.estado, 200);
  const d = sesiones.get(idDe(r)).enviado;
  assert.equal(d.get("line_items[0][price_data][unit_amount]"), "129900");
  assert.equal(d.get("line_items[0][quantity]"), "2");
  assert.equal(d.get("line_items[0][price_data][currency]"), "mxn");
  assert.equal(d.get("shipping_options[0][shipping_rate_data][fixed_amount][amount]"), "34000");
  assert.equal(d.get("shipping_address_collection[allowed_countries][0]"), "US");
  assert.equal(d.get("payment_method_types[0]"), "card");
});

test("rechaza pedidos inválidos", async () => {
  for (const a of [[], [kai({ cantidad: -1 })], [kai({ cantidad: 1.5 })], [kai({ producto: "nada" })], [kai({ opciones: { Talla: "S" } })], [kai({ opciones: { ...kai().opciones, Talla: "XXL" } })]])
    assert.equal((await pagar(a)).estado, 400);
  assert.equal((await pagar([kai()], "constructor")).estado, 400);
  assert.equal((await post("/api/pagar", "no-json")).estado, 400);
});

test("el Basic Set exige escribir el color", async () => {
  const basico = (Color) => ({ producto: "basic-black-set", cantidad: 1, opciones: { Color, Talla: "M", "Corte del top": "Triángulo", "Corte del bottom": "Tanga" } });
  assert.equal((await pagar([basico("  ")])).estado, 400);
  assert.equal((await pagar([basico("Negro")])).estado, 200);
});

test("solo un aviso con firma válida marca pagado, y repetirlo no cambia nada", async () => {
  const s = pagada(sesiones.get(idDe(await pagar([kai()]))));
  assert.equal((await aviso("checkout.session.completed", s, { secreto: "otro" })).estado, 400);
  assert.equal((await aviso("checkout.session.completed", s, { t: 1000 })).estado, 400);
  assert.equal((await post("/api/stripe", "{}")).estado, 400);
  assert.equal((await panel()).pedidos.length, 0);
  assert.equal((await aviso("checkout.session.completed", s)).estado, 200);
  const p = (await panel()).pedidos[0];
  assert.equal(p.estado, "pagado"); assert.equal(p.total, 129900); assert.equal(p.direccion.city, "Manzanillo"); assert.equal(p.articulos.length, 1);
  assert.equal((await post("/api/admin/pedido", { id: p.id, estado: "enviado", guia: "ABC123" }, admin)).estado, 200);
  await aviso("checkout.session.completed", s);
  await aviso("checkout.session.expired", { ...s, payment_status: "unpaid", status: "expired" });
  const q = (await panel()).pedidos[0];
  assert.equal(q.estado, "enviado"); assert.equal(q.guia, "ABC123");
});

test("nunca vende la última pieza dos veces, y la libera si no se paga", async () => {
  const nali = { ...kai(), producto: "nali-set" };
  assert.equal((await post("/api/admin/inventario", { producto: "nali-set", piezas: 1 }, admin)).estado, 200);
  await new Promise((r) => setTimeout(r, 1500));
  assert.equal((await pagar([nali, { ...nali, opciones: { ...nali.opciones, Talla: "M" } }])).estado, 409);
  const primera = await pagar([nali]);
  assert.equal(primera.estado, 200);
  assert.equal((await pagar([nali])).estado, 409);
  await post("/api/cancelar", { id: sesiones.get(idDe(primera)).metadata.pedido });
  const segunda = await pagar([nali]);
  assert.equal(segunda.estado, 200);
  await aviso("checkout.session.completed", pagada(sesiones.get(idDe(segunda))));
  assert.equal((await panel()).inventario["nali-set"], 0);
  assert.match(await (await fetch(`${BASE}/p/nali-set`)).text(), /<button class="principal" disabled>Agotado/);
  await post("/api/admin/inventario", { producto: "coral-set", piezas: 1 }, admin);
  await new Promise((r) => setTimeout(r, 1500));
  const coral = { producto: "coral-set", cantidad: 1, opciones: kai().opciones };
  const intentos = await Promise.all(Array.from({ length: 6 }, () => pagar([coral])));
  assert.ok(intentos.filter((r) => r.estado === 200).length <= 1);
});

test("si Stripe falla no se queda la pieza apartada", async () => {
  await post("/api/admin/inventario", { producto: "kaimana-set", piezas: 1 }, admin);
  await new Promise((r) => setTimeout(r, 1500));
  fallar = true;
  const r = await pagar([{ ...kai(), producto: "kaimana-set" }]);
  fallar = false;
  assert.equal(r.estado, 500);
  assert.doesNotMatch(r.error, /Stripe/);
  assert.equal((await panel()).inventario["kaimana-set"], 1);
});

test("la página de gracias confirma aunque el aviso no haya llegado", async () => {
  const s = sesiones.get(idDe(await pagar([kai()])));
  assert.match(await (await fetch(`${BASE}/gracias?s=${s.id}`)).text(), /aún no se confirma/);
  pagada(s);
  const h = await (await fetch(`${BASE}/gracias?s=${s.id}`)).text();
  assert.match(h, /está confirmado/);
  assert.doesNotMatch(h, /ana@example\.com|Calle 1/);
  assert.equal((await fetch(`${BASE}/gracias?s=cs_inventada`)).status, 404);
});

test("el panel exige clave y frena intentos", async () => {
  assert.equal((await fetch(`${BASE}/api/admin/pedidos`)).status, 401);
  const estados = [];
  for (let i = 0; i < 20; i++) estados.push((await post("/api/admin/inventario", {}, { authorization: "Bearer mala", "cf-connecting-ip": "10.9.9.9" })).estado);
  assert.ok(estados.includes(429));
});

test("los enlaces viejos de Shopify redirigen y todas las fotos existen", async () => {
  const r = await fetch(`${BASE}/products/kai-set`, { redirect: "manual" });
  assert.equal(r.status, 301); assert.equal(new URL(r.headers.get("location")).pathname, "/p/kai-set");
  const mapa = await (await fetch(`${BASE}/sitemap.xml`)).text();
  const fotos = new Set();
  for (const [, ruta] of mapa.matchAll(/<loc>https?:\/\/[^/]+([^<]*)<\/loc>/g)) {
    const p = await fetch(BASE + ruta); assert.equal(p.status, 200, ruta);
    for (const [, f] of (await p.text()).matchAll(/src="(\/[^"]+)"/g)) fotos.add(f);
  }
  assert.ok(fotos.size > 70);
  for (const f of fotos) assert.equal((await fetch(BASE + f, { method: "HEAD" })).status, 200, f);
});
