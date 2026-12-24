// Lector diario de Mercado Libre para la página de impulsar ventas (Angel, 15-dic-2026).
// Se pega en una pestaña de vendedores.mercadolibre.com.mx (cuenta física) y lee, por lotes de búsqueda,
// precio, promoción, comisión, envío, recibes, stock Full y métricas de 7 días (visitas, ventas, conversión,
// y las del periodo anterior). Guarda en la hoja compartida:
//   fx-imp-precios-ml  (i = 'n0'..'nK', se sobreescribe cada día: detalle completo del último día)
//   fx-imp-diario      (i = 'd' + fecha + '-' + lote: compacto [precio, ventas7, visitas7, full] para el historial)
// Uso: window.__LECTOR(['MLM...', ...]).then(r => ...)  · progreso en window.__LEC
(function () {
  const URL = 'https://script.google.com/macros/s/AKfycbyiz-b-FTJ6BNg-JJFRcpt0G5Ssm85JnZK-a76Hf6WakPOnG9cTKiYMlErknT-3HWnnyA/exec';
  const num = s => { const m = String(s || '').replace(/,/g, '').match(/-?\d+(\.\d+)?/); return m ? parseFloat(m[0]) : null; };
  function filas(doc) {
    const out = {};
    doc.querySelectorAll('.sll-list-grid-row__main-row').forEach(row => {
      const L = row.innerText.split('\n').map(s => s.trim()).filter(Boolean);
      const ii = L.findIndex(s => /^#\d{8,}$/.test(s)); if (ii < 0) return;
      const mlm = 'MLM' + L[ii].slice(1);
      const titulo = L[ii - 1] || '';
      let k = ii + 1, full = null;
      const fi = L.findIndex((s, j) => j > ii && s === 'Full:'); if (fi > 0) { full = L[fi + 1]; k = fi + 2; }
      const pi = L.findIndex((s, j) => j >= k && /^\$\s?[\d,.]+( a \$\s?[\d,.]+)?$/.test(s)); if (pi < 0) return;   // 24-dic: precio por variante sale como rango "$ 331 a $ 442.30": se toma el menor
      let precio = num(L[pi]), lista = null, promo = false, j = pi + 1;
      if (/^en promoci/i.test(L[j] || '')) { lista = precio; precio = num(L[j]); promo = true; j++; }
      while (j < L.length && !/^(Clásica|Premium|Gratuita)/.test(L[j])) j++;
      const tipo = L[j] || ''; j++;
      const pagas = []; let envio_txt = '';
      while (j < L.length && pagas.length < 2) {
        if (/^Pagas (hasta )?\$/.test(L[j])) pagas.push(num(L[j].replace(/^Pagas (hasta )?/, '')));
        else if (/env[ií]o/i.test(L[j])) envio_txt = L[j];
        j++;
      }
      const ri = L.findIndex((s, x) => x >= j && /^\$\s?-?[\d,.]+$/.test(s));
      const recibes = ri >= 0 ? num(L[ri]) : null;
      let vis7 = null, ven7 = null, conv7 = null, vis7a = null, ven7a = null;
      const met = s => /^-$/.test(s || '') ? 0 : (/^\d[\d,]*$/.test(s || '') ? num(s) : null);   // "-" = 0
      const tieneMet = row.innerText.includes('Comparado con el periodo');
      if (ri >= 0 && tieneMet && met(L[ri + 1]) != null && met(L[ri + 2]) != null) { vis7 = met(L[ri + 1]); ven7 = met(L[ri + 2]); conv7 = L[ri + 3]; }
      const vi = L.indexOf('Visitas'), vv = L.indexOf('Ventas');
      if (vi > 0) vis7a = met(L[vi + 1]); if (vv > 0) ven7a = met(L[vv + 1]);
      const pausada = /Reactivar publicaci|Pausada|Inactiva/i.test(row.innerText) && !/Pausar publicaci/.test(row.innerText);
      out[mlm] = { titulo, full, precio, lista, promo, tipo, comision: pagas[0] ?? null, envio: pagas[1] ?? null, envio_txt,
                   recibes, cat: '', vis7, ven7, conv7, vis7a, ven7a, pausada };
    });
    return out;
  }
  // La página muestra 25 publicaciones por búsqueda. Las métricas de 7 días solo cargan cuando la fila se ve en pantalla,
  // por eso el marco va encima de la página (casi transparente) y se recorre con scroll. La pestaña debe estar al frente.
  const espera = ms => new Promise(z => setTimeout(z, ms));
  async function lote(ids) {
    const f = document.createElement('iframe');
    f.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;opacity:0.03;pointer-events:none;z-index:99999;border:0';
    f.src = '/publicaciones?search=' + ids.join(',');
    document.body.appendChild(f);
    let r = {};
    try {
      for (let t = 0; t < 25; t++) {
        await espera(1000);
        const d = f.contentDocument; if (!d || !d.body) continue;
        const n = d.querySelectorAll('.sll-list-grid-row__main-row').length;
        if (n >= Math.min(ids.length, 25) || (t > 8 && n) || (t > 14 && /No encontramos|0 publicaciones/.test(d.body.innerText))) break;
      }
      if (document.hidden) { r = filas(f.contentDocument); f.remove(); return r; }   // pantalla bloqueada: solo precios, sin métricas
      await espera(4000);   // que termine de cargar antes de recorrer
      const d = f.contentDocument, w = f.contentWindow;
      // Las métricas tardan ~3 s en cargar después de que la fila entra en pantalla: pasos de una pantalla con pausa de 3.5 s.
      const paso = Math.max(400, (w.innerHeight || 900) - 150);
      for (let y = 0; y < d.body.scrollHeight; y += paso) { w.scrollTo(0, y); await espera(3500); }
      await espera(2000);
      // Segunda pasada a las que no cargaron métricas: cada fila al centro, esperando hasta 4 s a que cargue
      // (16-dic: con 1.5 s fijos solo ~30 % traía ventas de 7 días).
      for (const row of d.querySelectorAll('.sll-list-grid-row__main-row'))
        if (!/Comparado con el periodo/.test(row.innerText)) {
          row.scrollIntoView({ block: 'center' });
          for (let t = 0; t < 14 && !/Comparado con el periodo/.test(row.innerText); t++) await espera(300);
        }
      r = filas(d);
      // 24-dic: publicaciones agrupadas por variante muestran otro número (#3797...): si se buscó una sola y hay una sola fila, es esa
      const ks = Object.keys(r); if (ids.length === 1 && ks.length === 1 && ks[0] !== ids[0]) { r = { [ids[0]]: r[ks[0]] }; }
    } catch (e) {}
    f.remove();
    return r;
  }
  async function postear(key, entradas) {   // entradas: [[i, objeto]]
    const ch = entradas.map(([i, o]) => ({ k: key, i, v: JSON.stringify(o) }));
    for (let a = 0; a < ch.length; a += 4)
      await fetch(URL, { method: 'POST', mode: 'no-cors', body: JSON.stringify({ dev: 'lector-ml', who: 'Claude', ch: ch.slice(a, a + 4) }) });
  }
  async function guardar(P, fecha, opts) {
    const leido = new Date().toISOString(), keys = Object.keys(P);
    if (opts.guardar !== false) {
      const det = [], com = [];   // la hoja acepta ~50 mil caracteres por celda: 120 detalles o 250 compactos por celda
      for (let a = 0, n = 0; a < keys.length; a += 120, n++) {
        const p = {}; keys.slice(a, a + 120).forEach(m => { p[m] = P[m]; });
        det.push(['n' + n, { leido, p }]);
      }
      for (let a = 0, n = 0; a < keys.length; a += 250, n++) {
        const c = {}; keys.slice(a, a + 250).forEach(m => { const x = P[m]; c[m] = [x.precio, x.ven7, x.vis7, num(x.full), x.lista, x.ven7a]; });
        com.push(['d' + fecha.replace(/\D/g, '') + '-' + n, { fecha, c }]);
      }
      await postear('fx-imp-precios-ml', det);
      await postear('fx-imp-diario', com);
    }
  }
  window.__LECTOR = async function (ids, opts) {
    opts = opts || {}; const T = opts.lote || 25;
    const fecha = new Date(Date.now() - 6 * 3600e3).toISOString().slice(0, 16).replace('T', ' ');  // fecha y hora de México
    const P = {}; window.__LEC = { total: ids.length, hechos: 0, faltan: [], fecha, P };
    for (let a = 0; a < ids.length; a += T) {
      const g = ids.slice(a, a + T); let r = await lote(g);
      const falt = g.filter(x => !r[x]);
      if (falt.length > 3 && falt.length < g.length) Object.assign(r, await lote(falt));
      // 24-dic: las que siguen faltando se buscan una por una (18 activas agrupadas por variante no se leían: muestran otro número y precio en rango)
      for (const x of g.filter(x => !r[x]).slice(0, 8)) Object.assign(r, await lote([x]));
      Object.assign(P, r); window.__LEC.hechos = Math.min(a + T, ids.length);
      window.__LEC.faltan = ids.slice(0, a + T).filter(x => !P[x]);
      if ((a / T) % 10 === 9) await guardar(P, fecha, opts);   // guarda el avance cada 10 lotes: si se corta, no se pierde
      await new Promise(z => setTimeout(z, 1500 + Math.random() * 1500));   // ritmo humano
    }
    await guardar(P, fecha, opts);
    const keys = Object.keys(P); window.__LEC.listo = true; window.__LEC.leidos = keys.length;
    return { leidos: keys.length, faltan: window.__LEC.faltan, P };
  };
})();
