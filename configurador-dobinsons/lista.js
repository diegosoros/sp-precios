// Lectura de listas de precios (PDF, CSV/texto y respaldo JSON). Funciona en navegador y en Node.
(function (root) {
  'use strict';
  const RE_SKU = /^[A-Z]{1,5}\d{2}-[A-Z0-9][A-Z0-9-]*$/;
  const RE_PRECIO = /^\$\s*[\d,]+(\.\d{1,2})?$/;
  const aNumero = s => {
    const n = parseFloat(String(s).replace(/[^\d.]/g, ''));
    return isNaN(n) ? null : n;
  };
  const limpiarSku = s => String(s || '').trim().toUpperCase().replace(/\s+/g, '');

  // items: [{text,x,y,w}] de UNA página; y crece hacia arriba (convención PDF).
  function filasDePagina(items) {
    const precios = items.filter(i => RE_PRECIO.test(i.text));
    const anclas = [];
    for (const it of items) {
      if (!RE_SKU.test(it.text)) continue;
      const enFila = precios.filter(p => Math.abs(p.y - it.y) <= 4 && p.x > it.x).sort((a, b) => a.x - b.x);
      if (!enFila.length) continue;
      // Un código también puede aparecer dentro de la descripción: sólo cuenta el de más a la izquierda.
      if (items.some(o => RE_SKU.test(o.text) && Math.abs(o.y - it.y) <= 4 && o.x < it.x - 5)) continue;
      const sp = items.find(o => /^AC[CU]\d+$/i.test(o.text) && Math.abs(o.y - it.y) <= 4);
      anclas.push({ it, sp, precios: enFila, lineas: [] });
    }
    anclas.sort((a, b) => b.it.y - a.it.y);
    if (!anclas.length) return [];
    const xMin = Math.max(...anclas.map(a => a.sp ? a.sp.x + a.sp.w : a.it.x + a.it.w));
    const xMax = Math.min(...anclas.map(a => a.precios[0].x));
    const desc = items.filter(i => i.x >= xMin - 1 && i.x < xMax && !RE_PRECIO.test(i.text) &&
      !/^(DESCRIPCION(ES)?|PRECIO|MAYOREO [AB])$/i.test(i.text));
    // Las líneas de una misma celda van más juntas que las de celdas vecinas.
    const ys = [];
    for (const d of desc) {
      const l = ys.find(v => Math.abs(v.y - d.y) <= 2);
      if (l) l.items.push(d); else ys.push({ y: d.y, items: [d] });
    }
    for (const l of ys) {
      let mejor = null;
      for (const a of anclas) {
        const dist = Math.abs(a.it.y - l.y);
        if (!mejor || dist < mejor.dist) mejor = { a, dist };
      }
      if (mejor.dist < 30) mejor.a.lineas.push(l);
    }
    return anclas.map(a => ({
      sku: a.it.text,
      sp: a.sp ? a.sp.text : '',
      desc: a.lineas.sort((p, q) => q.y - p.y)
        .map(l => l.items.sort((p, q) => p.x - q.x).map(i => i.text).join(' ')).join(' ')
        .replace(/\s+/g, ' ').trim(),
      precios: a.precios.map(p => aNumero(p.text))
    }));
  }

  async function leerPDF(pdfjsLib, datos) {
    const pdf = await pdfjsLib.getDocument({ data: datos }).promise;
    const filas = [];
    let etiquetas = null;
    for (let n = 1; n <= pdf.numPages; n++) {
      const tc = await (await pdf.getPage(n)).getTextContent();
      const items = tc.items.map(i => ({ text: i.str.trim(), x: i.transform[4], y: i.transform[5], w: i.width }))
        .filter(i => i.text);
      if (!etiquetas) {
        const e = items.filter(i => /^(MAYOREO( [AB])?|P[UÚ]BLICO)$/i.test(i.text)).sort((a, b) => a.x - b.x);
        if (e.length) etiquetas = e.map(i => i.text.toUpperCase());
      }
      filas.push(...filasDePagina(items));
    }
    return normalizar(filas, etiquetas);
  }

  function normalizar(filas, etiquetas) {
    const n = Math.max(0, ...filas.map(f => f.precios.length));
    const et = Array.from({ length: n }, (_, i) => (etiquetas && etiquetas[i]) || (n === 1 ? 'PRECIO' : 'PRECIO ' + (i + 1)));
    const productos = {}, repetidos = [];
    for (const f of filas) {
      const sku = limpiarSku(f.sku);
      if (productos[sku]) repetidos.push(sku);
      productos[sku] = { ...f, sku };
    }
    return { etiquetas: et, productos, repetidos };
  }

  function partirCSV(linea, sep) {
    const out = []; let c = '', q = false;
    for (let i = 0; i < linea.length; i++) {
      const ch = linea[i];
      if (ch === '"') { if (q && linea[i + 1] === '"') { c += '"'; i++; } else q = !q; }
      else if (ch === sep && !q) { out.push(c); c = ''; }
      else c += ch;
    }
    out.push(c);
    return out.map(s => s.trim());
  }

  // Texto pegado o CSV: código, [código SP], descripción, precio(s).
  function leerTexto(texto) {
    const lineas = texto.replace(/^\uFEFF/, '').split(/\r?\n/).filter(l => l.trim());
    const sep = lineas.some(l => l.includes('\t')) ? '\t' : lineas.some(l => l.includes(';')) ? ';' : ',';
    const filas = []; let etiquetas = null; const ignoradas = [];
    for (const l of lineas) {
      const c = partirCSV(l, sep);
      const sku = limpiarSku(c[0]);
      if (!RE_SKU.test(sku)) {
        const e = c.filter(x => /PRECIO|MAYOREO|P[UÚ]BLICO/i.test(x)).map(x => x.replace(/^PRECIO\s+(?=\S)/i, '').toUpperCase());
        if (e.length && !etiquetas) etiquetas = e; else ignoradas.push(l);
        continue;
      }
      let i = c.length; const precios = [];
      while (i > 1 && /^\$?\s*[\d,]+(\.\d+)?$/.test(c[i - 1])) precios.unshift(aNumero(c[--i]));
      const medio = c.slice(1, i);
      const sp = medio.length > 1 && /^AC[CU]\d+$/i.test(medio[0]) ? medio.shift().toUpperCase() : '';
      if (!precios.length) { ignoradas.push(l); continue; }
      filas.push({ sku, sp, desc: medio.join(' ').trim(), precios });
    }
    return { ...normalizar(filas, etiquetas), ignoradas };
  }

  const api = { leerPDF, leerTexto, limpiarSku, filasDePagina };
  if (typeof module !== 'undefined') module.exports = api; else root.Lista = api;
})(typeof window !== 'undefined' ? window : globalThis);
