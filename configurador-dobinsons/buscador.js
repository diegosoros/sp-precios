// Búsqueda de vehículos por texto libre: marca, modelo, año, apodo o código de pieza. Tolera errores de dedo.
(function (root) {
  'use strict';
  const APODOS = {
    'f150': 'lobo', 'f150-blindada': 'lobo', 'silverado': 'cheyenne', 'np300': 'frontier', 'l200-mv': 'triton', 'l200-mq': 'triton', 'l200-ml': 'triton',
    'tahoe-1': 'escalade', 'tahoe-2': 'escalade', 'amarok': 'vw', 'prado-150': 'gx460 land cruiser', 'lc200': 'lc200', 'lc70': 'lc70',
    'tank300': 'great wall gwm', 'pajero-v7': 'montero', 'jeep-jt': 'jt', 'colorado': 'chevy', 'raptor-ng': 'raptor'
  };
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/(\w)-(?=\w)/g, '$1');
  const palabras = s => norm(s).split(/[^a-z0-9]+/).filter(Boolean);

  function distancia(a, b) {
    // Levenshtein con transposición de letras vecinas.
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  }

  function cubreAnio(anios, y) {
    const n = (anios.match(/\d{4}/g) || []).map(Number);
    return n.length > 0 && y >= n[0] && (anios.includes('+') || y <= (n[1] || n[0]));
  }

  // Devuelve puntos (0 = no coincide). Todas las palabras escritas deben coincidir.
  function puntuar(v, tokens, errores) {
    const ps = palabras(v.marca + ' ' + v.modelo + ' ' + (APODOS[v.id] || ''));
    let total = 0;
    for (const t of tokens) {
      let p = 0;
      if (/^(19|20)\d\d$/.test(t)) p = cubreAnio(v.anios, +t) ? 3 : 0;
      else {
        if (ps.includes(t)) p = 4;
        else if (ps.some(w => w.startsWith(t))) p = 3;
        else if (t.length >= 5 && /\d/.test(t) && v.piezas.some(x => norm(x.codigo).startsWith(t))) p = 3;
        else if (errores && t.length >= (errores > 1 ? 7 : 4) && !/\d/.test(t) && ps.some(w => distancia(t, w) <= errores || (w.length > t.length && distancia(t, w.slice(0, t.length)) <= 1))) p = 1;
      }
      if (!p) return 0;
      total += p;
    }
    return total;
  }

  function buscar(texto, vehiculos) {
    const tokens = palabras(texto).filter(t => !['de', 'del', 'para', 'la', 'el'].includes(t));
    if (!tokens.length) return [];
    // Primero coincidencias exactas; sólo si no hay, admite 1 y luego 2 errores de dedo.
    for (const errores of [0, 1, 2]) {
      const r = vehiculos.map(v => ({ v, p: puntuar(v, tokens, errores) })).filter(x => x.p);
      if (r.length) return r.sort((a, b) => b.p - a.p).map(x => x.v);
    }
    return [];
  }

  const api = { buscar, cubreAnio };
  if (typeof module !== 'undefined') module.exports = api; else root.Buscador = api;
})(typeof window !== 'undefined' ? window : globalThis);
