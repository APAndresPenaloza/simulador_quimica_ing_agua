/* Gráficas en SVG sin dependencias: líneas y barras, con cursor, punto actual, bandas y valores de referencia.
   QUIM.grafica(contenedor, spec) dibuja y se ajusta al ancho. Formato de spec en references/contrato-modulo.md de la skill simulador-quimica-agua. */
(function (G) {
  'use strict';
  const QUIM = (G.QUIM = G.QUIM || {});
  const NS = 'http://www.w3.org/2000/svg';
  const F = () => QUIM.formato;
  const el = (n, a = {}, t) => { const e = document.createElementNS(NS, n); for (const k in a) if (a[k] !== undefined) e.setAttribute(k, a[k]); if (t !== undefined) textoSVG(e, t); return e; };
  // Convierte ₂ y ²⁺ en subíndices y superíndices de verdad.
  function textoSVG(e, t) {
    let dy = 0;
    for (const m of String(t).matchAll(/([₀-₉]+)|([⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+)|([^₀-₉⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+)/g)) {
      const s = document.createElementNS(NS, 'tspan'), obj = m[1] ? 0.25 : m[2] ? -0.38 : 0;
      s.textContent = m[1] ? [...m[1]].map((c) => '₀₁₂₃₄₅₆₇₈₉'.indexOf(c)).join('') : m[2] ? [...m[2]].map((c) => (c === '⁺' ? '+' : c === '⁻' ? '−' : '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c))).join('') : m[3];
      if (obj) s.setAttribute('font-size', '0.74em');
      if (obj !== dy) s.setAttribute('dy', ((obj - dy) * (obj ? 1 : 0.74)).toFixed(3) + 'em');
      dy = obj; e.appendChild(s);
    }
  }
  function marcas(a, b, n, fijo) {
    const r = (b - a) / Math.max(1, n), p = 10 ** Math.floor(Math.log10(r)), k = r / p, paso = fijo || p * (k < 1.5 ? 1 : k < 3.2 ? 2 : k < 7 ? 5 : 10), out = [];
    for (let x = Math.ceil(a / paso - 1e-9) * paso; x <= b + paso * 1e-9; x += paso) out.push(Math.abs(x) < paso * 1e-9 ? 0 : x);
    return { v: out, d: Math.max(0, -Math.floor(Math.log10(paso) + 1e-9)) };
  }
  const interp = (p, x) => { if (!p.length || x < p[0][0] - 1e-9 || x > p[p.length - 1][0] + 1e-9) return null; let i = 1; while (i < p.length - 1 && p[i][0] < x) i++; const [a, u] = p[i - 1], [b, v] = p[i] || p[i - 1]; return b === a ? v : u + ((v - u) * (x - a)) / (b - a); };

  function grafica(cont, spec) {
    cont._spec = spec;
    if (!cont._ro) { cont._ro = new ResizeObserver(() => { if (Math.abs((cont._w || 0) - cont.clientWidth) > 1) pintar(cont); }); cont._ro.observe(cont); }
    pintar(cont);
  }
  function pintar(cont) {
    const S = cont._spec, W = (cont._w = cont.clientWidth); if (!S || !W) return;
    cont.replaceChildren();
    const varias = S.series.filter((s) => !s.sinLeyenda).length > 1;
    if (varias) {
      const l = document.createElement('div'); l.className = 'gr-leyenda';
      S.series.filter((s) => !s.sinLeyenda).forEach((s) => { const i = document.createElement('span'); i.innerHTML = `<i class="c${s.color || 1}${s.guion ? ' guion' : ''}"></i><em>${F().rico(s.nombre)}</em>`; l.appendChild(i); });
      cont.appendChild(l);
    }
    const H = S.alto || (S.tipo === 'piper' ? Math.min(W, 560) * 0.86 : S.tipo === 'stiff' ? 210 : Math.max(230, Math.min(330, W * 0.46))), svg = el('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': F().plano(S.titulo || '') });
    cont.appendChild(svg);
    const caja = document.createElement('div'); caja.className = 'gr-nota'; caja.hidden = true; cont.appendChild(caja);
    ({ barras, piper, stiff }[S.tipo] || lineas)(S, svg, W, H, caja);
  }

  // Décadas de un eje logarítmico: los datos se dibujan por su log₁₀ y las marcas llevan el valor real.
  const decadas = (a, b, n) => { const k = Math.max(1, Math.ceil((b - a) / n)), v = []; for (let e = Math.ceil(a - 1e-9); e <= b + 1e-9; e += k) v.push(e); return { v, log: true }; };
  const rotulo = (m, v) => (m.log ? (v >= -3 && v <= 4 ? F().num(10 ** v, Math.max(0, -v)) : `10${F().sup(v)}`) : F().num(v, m.d));
  function ejes(S, svg, W, H, y0, y1, ml, mr, mt, mb) {
    const ny = S.ejeY.log ? decadas(y0, y1, H > 260 ? 6 : 5) : marcas(y0, y1, H > 260 ? 5 : 4), Y = (v) => mt + (H - mt - mb) * (1 - (v - y0) / (y1 - y0));
    ny.v.forEach((v) => { svg.appendChild(el('line', { x1: ml, x2: W - mr, y1: Y(v), y2: Y(v), class: v === 0 && !ny.log ? 'gr-eje' : 'gr-malla' })); svg.appendChild(el('text', { x: ml - 7, y: Y(v) + 4, 'text-anchor': 'end', class: 'gr-marca' }, rotulo(ny, v))); });
    if (S.ejeY) svg.appendChild(el('text', { x: 2, y: 12, class: 'gr-titulo-eje' }, S.ejeY.et + (S.ejeY.un ? `, ${S.ejeY.un}` : '')));
    return Y;
  }
  const margenIzq = (y0, y1, log) => { const m = log ? decadas(y0, y1, 6) : marcas(y0, y1, 5); return 13 + Math.max(...m.v.map((v) => rotulo(m, v).length)) * 7.2; };

  /** Pasa a log₁₀ lo que se dibuja en un eje logarítmico; los valores que no son positivos se dejan fuera. */
  function aLog(S) {
    const lx = S.ejeX.log, ly = S.ejeY.log; if (!lx && !ly) return S; const x = (v) => (lx ? Math.log10(v) : v), y = (v) => (ly ? Math.log10(v) : v), eje = (e, f, l) => (l ? { ...e, min: e.min > 0 ? f(e.min) : undefined, max: e.max > 0 ? f(e.max) : undefined } : e), ps = (l) => l.map(([a, b]) => [x(a), y(b)]).filter((q) => q.every(Number.isFinite));
    return { ...S, ejeX: eje(S.ejeX, x, lx), ejeY: eje(S.ejeY, y, ly), series: S.series.map((s) => ({ ...s, puntos: ps(s.puntos) })), areas: (S.areas || []).map((z) => ({ ...z, puntos: ps(z.puntos), en: z.en && [x(z.en[0]), y(z.en[1])] })), marcas: (S.marcas || []).map((m) => ({ ...m, x: x(m.x), y: y(m.y) })), puntos: (S.puntos || []).map((q) => ({ ...q, x: x(q.x), y: y(q.y) })), refs: (S.refs || []).map((r) => (r.y !== undefined ? { ...r, y: y(r.y) } : { ...r, x: x(r.x) })), textos: (S.textos || []).map((t) => ({ ...t, x: x(t.x), y: y(t.y) })), bandas: (S.bandas || []).map((b) => (b.x0 !== undefined ? { ...b, x0: x(b.x0), x1: x(b.x1) } : { ...b, y0: y(b.y0), y1: y(b.y1) })) };
  }
  function lineas(S0, svg, W, H, caja) {
    const S = aLog(S0), lx = S.ejeX.log, ly = S.ejeY.log, real = (v, l) => (l ? 10 ** v : v);
    const xs = S.series.flatMap((s) => s.puntos.map((p) => p[0])).concat((S.areas || []).flatMap((z) => z.puntos.map((p) => p[0])), (S.marcas || []).map((p) => p.x)), ys = S.series.flatMap((s) => s.puntos.map((p) => p[1])).concat((S.areas || []).flatMap((z) => z.puntos.map((p) => p[1]))).concat((S.refs || []).filter((r) => r.y !== undefined && !r.fuera).map((r) => r.y), (S.puntos || []).map((p) => p.y), (S.marcas || []).map((p) => p.y)).filter(Number.isFinite);
    let x0 = S.ejeX.min ?? Math.min(...xs), x1 = S.ejeX.max ?? Math.max(...xs); if (!(x1 > x0)) x1 = x0 + 1;
    let y0 = S.ejeY.min ?? (ly ? Math.floor(Math.min(...ys)) : Math.min(0, ...ys)), y1 = S.ejeY.max ?? (ly ? Math.ceil(Math.max(...ys)) : Math.max(...ys) * 1.08); if (!(y1 > y0)) y1 = y0 + 1;
    const ml = margenIzq(y0, y1, ly), mr = 14, mt = 24, mb = 42, X = (v) => ml + ((W - ml - mr) * (v - x0)) / (x1 - x0), Y0 = (g) => ejes(S, g, W, H, y0, y1, ml, mr, mt, mb);
    const cl = 'r' + Math.random().toString(36).slice(2, 8), def = el('clipPath', { id: cl }); def.appendChild(el('rect', { x: ml, y: mt - 6, width: W - ml - mr, height: H - mt - mb + 12 })); svg.appendChild(def);
    const fondo = el('g', { 'clip-path': `url(#${cl})` }); svg.appendChild(fondo);
    const Y = Y0(svg);
    (S.bandas || []).forEach((b) => {
      const a = b.x0 !== undefined ? { x: X(Math.max(x0, b.x0)), width: Math.max(0, X(Math.min(x1, b.x1)) - X(Math.max(x0, b.x0))), y: mt, height: H - mt - mb } : { x: ml, width: W - ml - mr, y: Y(Math.min(y1, b.y1)), height: Math.max(0, Y(Math.max(y0, b.y0)) - Y(Math.min(y1, b.y1))) };
      fondo.appendChild(el('rect', { ...a, class: 'gr-banda ' + (b.tono || 'ok') }));
      if (b.et && a.width > b.et.length * 5.6) svg.appendChild(el('text', { x: b.izq ? a.x + 6 : a.x + a.width / 2, y: (b.x0 !== undefined ? mt + 13 : a.y + 14), 'text-anchor': b.izq ? 'start' : 'middle', class: 'gr-etq' }, b.et));
    });
    // Regiones: polígonos en coordenadas de datos (diagramas de fases, Eh–pH, zonas de predominio).
    (S.areas || []).forEach((z) => {
      const d = z.puntos.map((q, i) => (i ? 'L' : 'M') + X(q[0]).toFixed(1) + ' ' + Y(q[1]).toFixed(1)).join('') + 'Z';
      fondo.appendChild(el('path', { d, class: 'gr-region ' + (z.tono || 'c1') }));
    });
    const mx = lx ? decadas(x0, x1, Math.max(3, Math.floor(W / 70))) : marcas(x0, x1, Math.max(3, Math.min(8, Math.floor(W / 85))), S.ejeX.paso);
    mx.v.forEach((v) => { svg.appendChild(el('line', { x1: X(v), x2: X(v), y1: H - mb, y2: H - mb + 4, class: 'gr-eje' })); svg.appendChild(el('text', { x: X(v), y: H - mb + 18, 'text-anchor': 'middle', class: 'gr-marca' }, rotulo(mx, v))); });
    svg.appendChild(el('text', { x: (ml + W - mr) / 2, y: H - 5, 'text-anchor': 'middle', class: 'gr-titulo-eje' }, S.ejeX.et + (S.ejeX.un ? `, ${S.ejeX.un}` : '')));
    const datos = el('g', { 'clip-path': `url(#${cl})` }); svg.appendChild(datos);
    (S.refs || []).forEach((r) => {
      if (r.y !== undefined) { if (r.y < y0 || r.y > y1) return; datos.appendChild(el('line', { x1: ml, x2: W - mr, y1: Y(r.y), y2: Y(r.y), class: 'gr-ref' })); svg.appendChild(el('text', { x: r.izq ? ml + 6 : W - mr - 2, y: Y(r.y) - 5, 'text-anchor': r.izq ? 'start' : 'end', class: 'gr-etq' }, r.et)); }
      else { if (r.x < x0 || r.x > x1) return; datos.appendChild(el('line', { x1: X(r.x), x2: X(r.x), y1: mt, y2: H - mb, class: 'gr-ref' })); const der = X(r.x) > W * 0.62; svg.appendChild(el('text', { x: X(r.x) + (der ? -5 : 5), y: r.alto !== undefined ? mt + (H - mt - mb) * r.alto : mt + 11 + 14 * (r.fila || 0), 'text-anchor': der ? 'end' : 'start', class: 'gr-etq' }, r.et)); }
    });
    S.series.forEach((s) => {
      const p = s.puntos.filter((q) => Number.isFinite(q[1])); if (!p.length) return;
      const d = p.map((q, i) => (i ? 'L' : 'M') + X(q[0]).toFixed(1) + ' ' + Y(Math.max(y0 - (y1 - y0), Math.min(y1 + (y1 - y0), q[1]))).toFixed(1)).join('');
      if (s.area) datos.appendChild(el('path', { d: d + `L${X(p[p.length - 1][0])} ${Y(ly ? y0 : Math.max(y0, 0))}L${X(p[0][0])} ${Y(ly ? y0 : Math.max(y0, 0))}Z`, class: `gr-area c${s.color || 1}` }));
      datos.appendChild(el('path', { d, class: `gr-linea c${s.color || 1}${s.guion ? ' guion' : ''}` }));
    });
    // Datos medidos: cada marca es un punto suelto, sin unir.
    (S.marcas || []).forEach((q) => { if (q.x >= x0 && q.x <= x1 && q.y >= y0 && q.y <= y1) svg.appendChild(el('circle', { cx: X(q.x), cy: Y(q.y), r: q.r || 5, class: `gr-marcador c${q.color || 1}` })); });
    (S.areas || []).filter((z) => z.et).concat(S.textos || []).forEach((z) => {
      const q = z.en || [z.x, z.y]; if (!(q[0] >= x0 && q[0] <= x1 && q[1] >= y0 && q[1] <= y1)) return;
      svg.appendChild(el('text', { x: X(q[0]), y: Y(q[1]) + 4, 'text-anchor': z.ancla || 'middle', class: 'gr-etq gr-zona' }, z.et || z.t));
    });
    (S.puntos || []).forEach((q) => {
      if (!(q.x >= x0 - 1e-9 && q.x <= x1 + 1e-9) || !Number.isFinite(q.y)) return;
      const cy = Y(Math.max(y0, Math.min(y1, q.y)));
      svg.appendChild(el('circle', { cx: X(q.x), cy, r: 6, class: 'gr-punto' }));
      if (q.et) { const der = X(q.x) > W * 0.6, arriba = cy > mt + 30; svg.appendChild(el('text', { x: X(q.x) + (der ? -10 : 10), y: cy + (arriba ? -9 : 20), 'text-anchor': der ? 'end' : 'start', class: 'gr-actual' }, q.et)); }
    });
    // Cursor: lee todas las series en la misma x.
    const guia = el('line', { y1: mt, y2: H - mb, class: 'gr-guia', visibility: 'hidden' }), zona = el('rect', { x: ml, y: mt, width: W - ml - mr, height: H - mt - mb, fill: 'transparent' });
    svg.append(guia, zona);
    const mover = (ev) => {
      const r = svg.getBoundingClientRect(), px = Math.max(ml, Math.min(W - mr, ev.clientX - r.left)), x = x0 + ((px - ml) / (W - ml - mr)) * (x1 - x0);
      guia.setAttribute('x1', px); guia.setAttribute('x2', px); guia.setAttribute('visibility', 'visible');
      caja.innerHTML = `<b>${F().rico(S.ejeX.et)} ${F().rico(F().util(real(x, lx)))} ${F().rico(S.ejeX.un || '')}</b>` + S.series.filter((s) => !s.sinCursor).map((s) => { const v = interp(s.puntos, x); return v === null ? '' : `<span><i class="c${s.color || 1}"></i><em>${F().rico(s.corto || s.nombre)}: ${F().rico(F().util(real(v, ly)))}</em></span>`; }).join('');
      caja.hidden = false; const w = caja.offsetWidth; caja.style.left = Math.max(0, Math.min(W - w, px > W / 2 ? px - w - 12 : px + 12)) + 'px'; caja.style.top = svg.offsetTop + mt + 6 + 'px';
    };
    const salir = () => { caja.hidden = true; guia.setAttribute('visibility', 'hidden'); };
    zona.addEventListener('pointermove', mover); zona.addEventListener('pointerdown', mover); zona.addEventListener('pointerleave', salir);
  }

  function barras(S, svg, W, H, caja) {
    const n = S.cats.length, tot = S.cats.map((_, i) => S.series.reduce((a, s) => (S.apilado ? a + Math.max(0, s.valores[i] || 0) : Math.max(a, s.valores[i] || 0)), 0));
    const y0 = S.ejeY.min ?? Math.min(0, ...S.series.flatMap((s) => s.valores)), y1 = S.ejeY.max ?? (Math.max(...tot, ...(S.refs || []).map((r) => r.y)) * 1.14 || 1);
    // Si los nombres no caben uno al lado del otro, se inclinan.
    const ml = margenIzq(y0, y1), mr = 10, mt = 24, paso = (W - ml - mr) / n, largo = Math.max(...S.cats.map((c) => F().plano(c).length)) * 7, gira = largo > paso - 4, mb = gira ? Math.min(92, 22 + largo * 0.66) : 40, Y = ejes(S, svg, W, H, y0, y1, ml, mr, mt, mb), m = S.apilado ? 1 : S.series.length;
    const an = Math.min(S.apilado ? 64 : 26, (paso * 0.74) / m), cifras = [];
    S.cats.forEach((c, i) => {
      const cx = ml + paso * (i + 0.5); let base = 0;
      svg.appendChild(el('text', gira ? { transform: `translate(${cx + 4} ${H - mb + 14}) rotate(-40)`, 'text-anchor': 'end', class: 'gr-cat' } : { x: cx, y: H - mb + 18, 'text-anchor': 'middle', class: 'gr-cat' }, c));
      S.series.forEach((s, j) => {
        const v = s.valores[i]; if (!Number.isFinite(v)) return;
        const x = S.apilado ? cx - an / 2 : cx - (an * m + 2 * (m - 1)) / 2 + j * (an + 2), a = Y(S.apilado ? base + v : Math.max(v, 0)), b = Y(S.apilado ? base : Math.min(v, 0)); base += S.apilado ? v : 0;
        const h = Math.max(0, b - a - (S.apilado ? 2 : 0)), r = Math.min(4, h, an / 2);
        const g = el('path', { d: `M${x} ${b - (S.apilado ? 2 : 0)}v${-(h - r)}q0 ${-r} ${r} ${-r}h${an - 2 * r}q${r} 0 ${r} ${r}v${h - r}z`, class: `gr-barra c${(s.colores && s.colores[i]) || s.color || 1}`, tabindex: 0 });
        svg.appendChild(g);
        if (!S.apilado && !S.sinCifras && an > 13 && v && (paso > 34 || S.series.length > 1 || (s.colores && s.colores[i] !== (s.color || 1)) || S.destacar === i)) cifras.push(el('text', { x: x + an / 2, y: a - 5, 'text-anchor': 'middle', class: 'gr-cifra' }, F().util(v)));
        const ver = () => { caja.innerHTML = `<b>${F().rico(c)}</b><span><i class="c${(s.colores && s.colores[i]) || s.color || 1}"></i><em>${F().rico(s.nombre)}: ${F().rico(F().util(v))} ${F().rico(S.ejeY.un || '')}</em></span>`; caja.hidden = false; caja.style.left = Math.max(0, Math.min(W - caja.offsetWidth, cx - caja.offsetWidth / 2)) + 'px'; caja.style.top = Math.max(0, svg.offsetTop + a - caja.offsetHeight - 8) + 'px'; };
        g.addEventListener('pointerenter', ver); g.addEventListener('focus', ver); g.addEventListener('pointerleave', () => { caja.hidden = true; }); g.addEventListener('blur', () => { caja.hidden = true; });
      });
    });
    (S.refs || []).forEach((r) => { svg.appendChild(el('line', { x1: ml, x2: W - mr, y1: Y(r.y), y2: Y(r.y), class: 'gr-ref' })); svg.appendChild(el('text', { x: W - mr - 2, y: Y(r.y) - 5, 'text-anchor': 'end', class: 'gr-etq' }, r.et)); });
    svg.append(...cifras);
  }
  /** Diagrama de Piper: series [{ nombre, color, valores: [Ca, Mg, Na+K, HCO₃+CO₃, SO₄, Cl] }] en % de meq/L; cada trío suma 100. */
  function piper(S, svg, W, H) {
    const L = Math.min((W - 56) / 2.3, (H - 48) / 1.98), h = (L * Math.sqrt(3)) / 2, g = L * 0.3, x0 = (W - 2 * L - g) / 2, yb = H - 26, R3 = Math.sqrt(3);
    const cat = (na, mg) => [x0 + ((na + mg / 2) / 100) * L, yb - ((mg * R3) / 200) * L], an = (cl, so) => [x0 + L + g + ((cl + so / 2) / 100) * L, yb - ((so * R3) / 200) * L];
    const cruce = (c, a) => { const x = (a[1] - c[1] + R3 * (c[0] + a[0])) / (2 * R3); return [x, c[1] - R3 * (x - c[0])]; };
    const lin = (a, b, k) => svg.appendChild(el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: k })), txt = (x, y, t, o = {}) => svg.appendChild(el('text', { x, y, 'text-anchor': 'middle', class: 'gr-marca', ...o }, t)), pol = (ps) => svg.appendChild(el('path', { d: ps.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('') + 'Z', class: 'gr-marco' }));
    for (const v of [20, 40, 60, 80]) {
      lin(cat(0, v), cat(100 - v, v), 'gr-malla'); lin(cat(v, 0), cat(v, 100 - v), 'gr-malla'); lin(cat(100 - v, 0), cat(0, 100 - v), 'gr-malla'); lin(an(0, v), an(100 - v, v), 'gr-malla'); lin(an(v, 0), an(v, 100 - v), 'gr-malla'); lin(an(100 - v, 0), an(0, 100 - v), 'gr-malla');
      lin(cruce(cat(v, 0), an(0, 0)), cruce(cat(v, 0), an(100, 0)), 'gr-malla'); lin(cruce(cat(0, 0), an(v, 0)), cruce(cat(100, 0), an(v, 0)), 'gr-malla');
    }
    pol([cat(0, 0), cat(100, 0), cat(0, 100)]); pol([an(0, 0), an(100, 0), an(0, 100)]); const r0 = cruce(cat(0, 0), an(0, 0)), r1 = cruce(cat(100, 0), an(0, 0)), r2 = cruce(cat(100, 0), an(100, 0)), r3 = cruce(cat(0, 0), an(100, 0)); pol([r0, r1, r2, r3]);
    txt(x0, yb + 17, 'Ca²⁺', { class: 'gr-cat' }); txt(x0 + L, yb + 17, 'Na⁺ + K⁺', { class: 'gr-cat' }); txt(x0 + L / 2 - L * 0.1, yb - h - 5, 'Mg²⁺', { class: 'gr-cat' }); txt(x0 + L + g, yb + 17, 'HCO₃⁻', { class: 'gr-cat' }); txt(x0 + 2 * L + g, yb + 17, 'Cl⁻', { class: 'gr-cat' }); txt(x0 + 1.5 * L + g + L * 0.12, yb - h - 5, 'SO₄²⁻', { class: 'gr-cat' });
    const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], cen = m(r0, r2); [['sulfatada o clorurada cálcica', r3, -0.5], ['clorurada sódica', r2, 0.62], ['bicarbonatada sódica', r1, 0.5], ['bicarbonatada cálcica', r0, 0.62]].forEach(([t, q, k]) => { const e = m(q, cen), y = q === r3 ? e[1] + 2 : e[1] + (q === r1 ? -2 : 4); if (L > 150) svg.appendChild(el('text', { x: e[0] + (q === r2 ? 10 : q === r0 ? -10 : 0), y, 'text-anchor': 'middle', class: 'gr-etq', 'font-size': 11 }, t)); });
    S.series.forEach((s) => { const [, mg, na, , so, cl] = s.valores, a = cat(na, mg), b = an(cl, so), r = cruce(a, b); lin(a, r, 'gr-conecta'); lin(b, r, 'gr-conecta'); [a, b, r].forEach((q, i) => svg.appendChild(el('circle', { cx: q[0], cy: q[1], r: i === 2 ? 7 : 5, class: s.actual ? 'gr-punto' : `gr-marcador c${s.color || 1}` }))); });
  }
  /** Diagrama de Stiff: series [{ nombre, color, valores: [Na+K, Ca, Mg, Cl, HCO₃, SO₄] }] en meq/L, cationes a la izquierda y aniones a la derecha. */
  function stiff(S, svg, W, H) {
    const max = Math.max(1, ...S.series.flatMap((s) => s.valores)) * 1.08, mg = Math.min(86, W * 0.2), cx = W / 2, k = (W / 2 - mg) / max, ys = [38, 38 + (H - 88) / 2, H - 50], iz = ['Na⁺ + K⁺', 'Ca²⁺', 'Mg²⁺'], de = ['Cl⁻', 'HCO₃⁻', 'SO₄²⁻'], mk = marcas(0, max, W > 520 ? 4 : 2);
    mk.v.forEach((v) => [-1, 1].forEach((sg) => { if (v === 0 && sg < 0) return; const x = cx + sg * v * k; svg.appendChild(el('line', { x1: x, x2: x, y1: 20, y2: H - 32, class: v ? 'gr-malla' : 'gr-eje' })); svg.appendChild(el('text', { x, y: H - 16, 'text-anchor': 'middle', class: 'gr-marca' }, F().num(v, mk.d))); }));
    svg.appendChild(el('text', { x: cx, y: H - 1, 'text-anchor': 'middle', class: 'gr-titulo-eje' }, 'meq/L'));
    S.series.forEach((s) => { const c = s.valores.slice(0, 3).map((v, i) => [cx - v * k, ys[i]]), a = s.valores.slice(3).map((v, i) => [cx + v * k, ys[i]]).reverse(), d = c.concat(a).map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('') + 'Z'; svg.appendChild(el('path', { d, class: `gr-region c${s.color || 1}`, style: 'opacity:.3' })); svg.appendChild(el('path', { d, class: `gr-linea c${s.color || 1}` })); });
    ys.forEach((y, i) => { svg.appendChild(el('text', { x: 2, y: y + 4, class: 'gr-cat' }, iz[i])); svg.appendChild(el('text', { x: W - 2, y: y + 4, 'text-anchor': 'end', class: 'gr-cat' }, de[i])); });
  }
  /** Filas para «Ver datos», copiar y CSV. */
  grafica.tabla = (S) => {
    if (S.tipo === 'piper' || S.tipo === 'stiff') { const n = S.tipo === 'piper' ? ['Ca²⁺', 'Mg²⁺', 'Na⁺ + K⁺', 'HCO₃⁻ + CO₃²⁻', 'SO₄²⁻', 'Cl⁻'] : ['Na⁺ + K⁺', 'Ca²⁺', 'Mg²⁺', 'Cl⁻', 'HCO₃⁻', 'SO₄²⁻']; return [[''].concat(S.series.map((s) => `${s.nombre} (${S.tipo === 'piper' ? '%' : 'meq/L'})`))].concat(n.map((t, i) => [t, ...S.series.map((s) => s.valores[i])])); }
    if (S.tipo === 'barras') return [[''].concat(S.series.map((s) => s.nombre + (S.ejeY.un ? ` (${S.ejeY.un})` : '')))].concat(S.cats.map((c, i) => [c, ...S.series.map((s) => s.valores[i])]));
    const se = S.series.filter((s) => !s.sinCursor), p = se.reduce((a, s) => (s.puntos.length > a.length ? s.puntos : a), []), k = Math.max(1, Math.ceil(p.length / 24));
    return [[S.ejeX.et + (S.ejeX.un ? ` (${S.ejeX.un})` : ''), ...se.map((s) => s.nombre)]].concat(p.filter((_, i) => i % k === 0 || i === p.length - 1).map(([x]) => [x, ...se.map((s) => interp(s.puntos, x))]), (S.marcas || []).map((q) => [q.x, `medido: ${F().util(q.y)}`, ...se.slice(1).map(() => null)]));
  };
  QUIM.grafica = grafica;
})(typeof window !== 'undefined' ? window : globalThis);
