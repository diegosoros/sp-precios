"use strict";
{
  const $ = (s) => document.querySelector(s);
  const datos = JSON.parse($("#datos").textContent);
  const productos = new Map(datos.productos.map((p) => [p.id, p]));
  const pesos = (n) => `$${n.toLocaleString("en-US")} MXN`;
  const CLAVE = "muohai-bolsa";
  const dialogo = $("#bolsa");

  const leer = () => {
    try {
      const b = JSON.parse(localStorage.getItem(CLAVE)) || [];
      return b.filter((r) => productos.has(r.producto) && r.cantidad > 0);
    } catch { return []; }
  };
  let bolsa = leer();
  const guardar = () => {
    try { localStorage.setItem(CLAVE, JSON.stringify(bolsa)); } catch { /* modo privado: la bolsa vive en esta página */ }
    pintar();
  };
  const el = (tag, props = {}, ...hijos) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...hijos);
    return n;
  };

  function pintar() {
    const piezas = bolsa.reduce((s, r) => s + r.cantidad, 0);
    $("#cuenta").hidden = !piezas;
    $("#cuenta").textContent = piezas;
    $("#pagar").hidden = !piezas;
    $("#renglones").replaceChildren(...(piezas ? bolsa.map((r, i) => {
      const p = productos.get(r.producto);
      const boton = (texto, nombre, f, off) => {
        const b = el("button", { type: "button", textContent: texto, disabled: !!off, onclick: () => { f(); guardar(); } });
        b.setAttribute("aria-label", `${nombre} ${p.nombre}`);
        return b;
      };
      return el("div", { className: "renglon" },
        el("img", { src: `/fotos/${p.id}-1-s.webp`, alt: "", width: 80, height: 100 }),
        el("div", {},
          el("b", { textContent: p.nombre }),
          el("p", { textContent: Object.entries(r.opciones).map(([k, v]) => `${k}: ${v}`).join(" · ") }),
          el("div", { className: "cantidad" },
            boton("−", "Quitar uno de", () => { if (--r.cantidad < 1) bolsa.splice(i, 1); }),
            el("span", { textContent: r.cantidad }),
            boton("+", "Agregar uno de", () => r.cantidad++, r.cantidad >= 10),
            el("span", { className: "importe", textContent: pesos(p.precio * r.cantidad) }))));
    }) : [el("p", { className: "vacia", textContent: "Aún no hay nada aquí. Elige un modelo y arma tu combinación." })]));
    const sub = bolsa.reduce((s, r) => s + productos.get(r.producto).precio * r.cantidad, 0);
    const env = datos.envios[$("#pais").value].precio;
    $("#subtotal").textContent = pesos(sub);
    $("#envio").textContent = env ? pesos(env) : "Gratis";
    $("#total").textContent = pesos(sub + env);
  }

  let reloj;
  const avisar = (t) => {
    const a = $("#aviso");
    a.textContent = t;
    a.classList.add("ver");
    clearTimeout(reloj);
    reloj = setTimeout(() => a.classList.remove("ver"), 5000);
  };
  const mandar = async (ruta, cuerpo) => {
    const r = await fetch(ruta, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(cuerpo) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || "No pudimos conectar. Intenta de nuevo.");
    return j;
  };

  $("#abrir-bolsa").onclick = () => { $("#error-pago").textContent = ""; dialogo.showModal(); };
  $("#cerrar-bolsa").onclick = () => dialogo.close();
  dialogo.onclick = (e) => { if (e.target === dialogo) dialogo.close(); };
  $("#pais").onchange = pintar;

  $("#agregar")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const opciones = Object.fromEntries([...new FormData(e.target)].map(([k, v]) => [k, v.trim()]));
    const producto = e.target.dataset.producto;
    const igual = bolsa.find((r) => r.producto === producto && JSON.stringify(r.opciones) === JSON.stringify(opciones));
    if (igual) igual.cantidad = Math.min(10, igual.cantidad + 1);
    else bolsa.push({ producto, opciones, cantidad: 1 });
    guardar();
    $("#error-pago").textContent = "";
    dialogo.showModal();
  });

  $("#pagar").onsubmit = async (e) => {
    e.preventDefault();
    const b = $("#boton-pagar");
    b.disabled = true;
    b.textContent = "Abriendo pago seguro…";
    $("#error-pago").textContent = "";
    try {
      location.href = (await mandar("/api/pagar", { pais: $("#pais").value, articulos: bolsa })).url;
    } catch (err) {
      $("#error-pago").textContent = err instanceof TypeError ? "Sin conexión. Revisa tu internet e intenta de nuevo." : err.message;
      b.disabled = false;
      b.textContent = "Pagar con tarjeta";
    }
  };
  // Al volver con el botón "atrás" desde Stripe, el botón debe funcionar otra vez.
  addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    $("#boton-pagar").disabled = false;
    $("#boton-pagar").textContent = "Pagar con tarjeta";
    bolsa = leer();
    pintar();
  });
  addEventListener("storage", (e) => { if (e.key === CLAVE) { bolsa = leer(); pintar(); } });

  for (const f of document.querySelectorAll("[data-filtro]")) f.onclick = () => {
    for (const g of document.querySelectorAll("[data-filtro]")) g.setAttribute("aria-pressed", g === f);
    for (const li of document.querySelectorAll("#coleccion .rejilla li")) li.hidden = !!f.dataset.filtro && li.dataset.tipo !== f.dataset.filtro;
  };

  const cancelado = new URLSearchParams(location.search).get("cancelado");
  if (cancelado) {
    history.replaceState(null, "", location.pathname);
    mandar("/api/cancelar", { id: cancelado }).catch(() => {});
    avisar("No se hizo ningún cargo. Tu bolsa sigue guardada.");
  }
  if (datos.pagado) { bolsa = []; guardar(); } else pintar();
}
