"use strict";
{
  const $ = (s) => document.querySelector(s);
  const productos = JSON.parse($("#datos").textContent);
  const pesos = (c) => `$${(c / 100).toLocaleString("en-US")} MXN`;
  let clave = sessionStorage.getItem("muohai-admin") || "", datos, ver = "pagado";
  // Todo se inserta como texto: estos datos los escribe quien compra.
  const el = (tag, props = {}, ...hijos) => {
    const n = Object.assign(document.createElement(tag), props);
    n.append(...hijos.filter((h) => h != null));
    return n;
  };
  async function api(ruta, cuerpo) {
    const r = await fetch(`/api/admin/${ruta}`, {
      method: cuerpo ? "POST" : "GET",
      headers: { authorization: `Bearer ${clave}`, ...(cuerpo && { "content-type": "application/json" }) },
      body: cuerpo && JSON.stringify(cuerpo),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      if (r.status === 401) salir();
      throw new Error(j.error || "No se pudo guardar.");
    }
    return j;
  }
  const intentar = async (f) => {
    $("#error").textContent = "";
    try { await f(); } catch (e) { $("#error").textContent = e.message; $("#error").scrollIntoView({ block: "center" }); }
  };
  const salir = () => { clave = ""; sessionStorage.removeItem("muohai-admin"); $("#panel").hidden = $("#salir").hidden = true; $("#entrar").hidden = false; };
  const cargar = async () => {
    datos = await api("pedidos");
    sessionStorage.setItem("muohai-admin", clave);
    $("#entrar").hidden = true;
    $("#panel").hidden = $("#salir").hidden = false;
    pintar();
  };
  const cambiar = (p, estado, guia) => intentar(async () => { await api("pedido", { id: p.id, estado, guia }); await cargar(); });

  function pintar() {
    const lista = datos.pedidos.filter((p) => p.estado === ver);
    $("#pedidos").replaceChildren(...(lista.length ? lista.map((p) => {
      const d = p.direccion || {};
      const guia = el("input", { id: `guia-${p.numero}`, value: p.guia || "", maxLength: 80 });
      return el("article", { className: "pedido" },
        el("div", {}, el("h2", { textContent: `#${p.numero}` }),
          el("p", { textContent: `${new Date(p.pagado * 1000).toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" })} · ${pesos(p.total)}` }),
          el("ul", {}, ...p.articulos.map((a) => el("li", { textContent: `${a.cantidad} × ${a.nombre}. ${a.opciones}` })))),
        el("div", {}, el("b", { textContent: p.nombre || "" }),
          el("p", { textContent: [d.line1, d.line2, [d.postal_code, d.city].filter(Boolean).join(" "), d.state, d.country].filter(Boolean).join(", ") }),
          el("p", { textContent: [p.telefono, p.correo].filter(Boolean).join(" · ") })),
        el("div", { className: "acciones" }, el("label", { htmlFor: guia.id, textContent: "Guía de envío" }), guia,
          p.estado !== "enviado" ? el("button", { type: "button", className: "principal", textContent: "Marcar enviado", onclick: () => cambiar(p, "enviado", guia.value) })
            : el("button", { type: "button", textContent: "Guardar guía", onclick: () => cambiar(p, "enviado", guia.value) }),
          p.estado === "pagado" ? el("button", { type: "button", textContent: "Cancelar", onclick: () => {
            if (confirm(`¿Cancelar el pedido #${p.numero}? Esto libera las piezas, pero el reembolso se hace desde tu panel de Stripe.`)) cambiar(p, "cancelado", guia.value);
          } }) : el("button", { type: "button", textContent: "Regresar a por enviar", onclick: () => cambiar(p, "pagado", guia.value) })));
    }) : [el("p", { className: "vacia", textContent: "No hay pedidos aquí." })]));
    $("#inventario").replaceChildren(...productos.map((p) => {
      const campo = el("input", { id: `inv-${p.id}`, type: "number", min: 0, step: 1, inputMode: "numeric", placeholder: "Sin límite", value: datos.inventario[p.id] ?? "" });
      return el("form", { onsubmit: (e) => { e.preventDefault(); intentar(async () => {
        await api("inventario", { producto: p.id, piezas: campo.value === "" ? null : Number(campo.value) });
        await cargar();
      }); } }, el("label", { htmlFor: campo.id, textContent: p.nombre }), campo, el("button", { textContent: "Guardar" }));
    }));
  }
  $("#entrar").onsubmit = (e) => { e.preventDefault(); clave = $("#clave").value; $("#clave").value = ""; intentar(cargar); };
  $("#salir").onclick = salir;
  for (const b of document.querySelectorAll("[data-estado]")) b.onclick = () => {
    ver = b.dataset.estado;
    for (const c of document.querySelectorAll("[data-estado]")) c.setAttribute("aria-pressed", c === b);
    pintar();
  };
  if (clave) intentar(cargar);
}
