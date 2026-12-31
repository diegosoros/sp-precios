// Cliente mínimo de Stripe. Los datos de la tarjeta nunca pasan por aquí:
// se capturan en la página de pago de Stripe.
const enc = new TextEncoder();

function aplanar(obj, prefijo = "", out = new URLSearchParams()) {
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    const clave = prefijo ? `${prefijo}[${k}]` : k;
    if (typeof v === "object") aplanar(v, clave, out);
    else out.append(clave, String(v));
  }
  return out;
}

export async function stripe(env, metodo, ruta, datos, idempotencia) {
  const r = await fetch(`${env.STRIPE_API || "https://api.stripe.com"}/v1/${ruta}`, {
    method: metodo,
    headers: {
      authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
      ...(datos && { "content-type": "application/x-www-form-urlencoded" }),
      ...(idempotencia && { "idempotency-key": idempotencia }),
    },
    body: datos ? aplanar(datos).toString() : undefined,
    signal: AbortSignal.timeout(15000),
  });
  const json = await r.json();
  if (!r.ok) throw new Error(`Stripe ${r.status}: ${json.error?.message || "error"}`);
  return json;
}

const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");

export function iguales(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

export async function firmar(secreto, texto) {
  const k = await crypto.subtle.importKey("raw", enc.encode(secreto), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", k, enc.encode(texto)));
}

// Verifica el encabezado Stripe-Signature (tolerancia de 5 minutos).
export async function firmaValida(cuerpo, encabezado, secreto, ahora = Date.now() / 1000) {
  const partes = (encabezado || "").split(",").map((p) => p.trim().split("="));
  const t = partes.find(([k]) => k === "t")?.[1];
  if (!t || !(Math.abs(ahora - Number(t)) <= 300)) return false;
  const esperada = await firmar(secreto, `${t}.${cuerpo}`);
  return partes.some(([k, v]) => k === "v1" && v && iguales(v, esperada));
}
