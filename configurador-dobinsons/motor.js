// Arma configuraciones a partir del catálogo y de la lista de precios.
(function (root) {
  'use strict';
  const POSICIONES = {
    RD: 'Resortes delanteros', AD: 'Amortiguadores delanteros',
    RT: 'Resortes / muelles traseros', AT: 'Amortiguadores traseros', EX: 'Complementos'
  };
  const LINEAS = { GS: 'Nitro Gas', IMS: 'IMS Monotubo', MRA: 'MRA Ajustable 3 vías' };
  const TOLERANCIA = 25; // mm de diferencia admitida entre alza delantera y trasera

  const linea = c => (/^(GS|IMS|MRA)/.exec(c) || [])[1] || '';
  // Resortes se venden por par; amortiguadores, muelles y kits de pernos en U, por pieza (2 por eje).
  // Excepción: el precio de L19-135-RP en la lista es por par.
  const POR_PAR = new Set(['L19-135-RP']);
  const cantidad = c => POR_PAR.has(c) ? 1 : /^(GS|IMS|MRA|L|UB)\d/.test(c) ? 2 : 1;
  const compatibles = (a, b) => !a || !b || a.alza == null || b.alza == null || Math.abs(a.alza - b.alza) <= TOLERANCIA;

  const excluidas = (veh, a, b) => (veh.excluye || []).some(x => x.includes(a) && x.includes(b) && a !== b);

  function piezasConPrecio(veh, productos) { return veh.piezas.filter(p => productos[p.codigo]); }

  function generar(veh, productos) {
    const pz = piezasConPrecio(veh, productos);
    const de = pos => pz.filter(p => p.pos === pos);
    const rds = de('RD'), rts = de('RT'), ads = de('AD'), ats = de('AT');
    const pares = [];
    for (const rd of rds) {
      const ok = rts.filter(rt => compatibles(rd, rt) && !excluidas(veh, rd.codigo, rt.codigo));
      if (ok.length) ok.forEach(rt => pares.push([rd, rt])); else pares.push([rd, null]);
    }
    if (!rds.length) rts.forEach(rt => pares.push([null, rt]));
    if (!pares.length) pares.push([null, null]);

    const out = [];
    for (const [rd, rt] of pares) {
      const sirve = a => compatibles(rd, a) && compatibles(rt, a);
      let hubo = false;
      for (const l of Object.keys(LINEAS)) {
        const A = ads.filter(a => linea(a.codigo) === l && sirve(a));
        const T = ats.filter(a => linea(a.codigo) === l && sirve(a));
        if (!A.length && !T.length) continue;
        hubo = true;
        for (const ad of A.length ? A : [null]) for (const at of T.length ? T : [null]) out.push(armar(l, { RD: rd, AD: ad, RT: rt, AT: at }));
      }
      if (!hubo && (rd || rt)) out.push(armar('', { RD: rd, AD: null, RT: rt, AT: null }));
    }
    return out;
  }

  function armar(l, sel) {
    const piezas = ['RD', 'AD', 'RT', 'AT'].map(p => sel[p]).filter(Boolean);
    return {
      linea: l, piezas,
      faltan: ['RD', 'AD', 'RT', 'AT'].filter(p => !sel[p]),
      verificada: piezas.every(p => p.origen === 'D')
    };
  }

  // renglones: [{codigo, cant}] → subtotales y total. Redondeo a centavos.
  function cotizar(renglones, productos, iPrecio) {
    let total = 0, sinPrecio = 0;
    const det = renglones.map(r => {
      const p = productos[r.codigo];
      const unit = p && p.precios[iPrecio] != null ? p.precios[iPrecio] : null;
      const sub = unit == null ? null : Math.round(unit * r.cant * 100) / 100;
      if (sub == null) sinPrecio++; else total += sub;
      return { ...r, unit, sub };
    });
    return { det, total: Math.round(total * 100) / 100, sinPrecio };
  }

  const api = { POSICIONES, LINEAS, TOLERANCIA, linea, cantidad, compatibles, excluidas, generar, cotizar, piezasConPrecio };
  if (typeof module !== 'undefined') module.exports = api; else root.Motor = api;
})(typeof window !== 'undefined' ? window : globalThis);
