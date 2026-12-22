/* Agua. Adsorción en carbón activado: isoterma de Freundlich y balance de masa en un tanque agitado. */
(function () {
  const { motor: Q, formato: F } = QUIM, { num, util } = F;
  // Equilibrio: lo que sale del agua (C0 − C) es lo que queda en el carbón (m·K·C^(1/n)). C en mg/L, m en g/L, q en mg/g.
  const equilibrio = (C0, m, K, n1) => (m === 0 || C0 === 0 ? C0 : Q.biseccion((c) => C0 - c - m * K * c ** n1, 0, C0));
  const dosis = (C0, C, K, n1) => (C0 <= C ? 0 : (C0 - C) / (K * C ** n1)); // g/L para dejar C

  QUIM.modulo({
    id: 'adsorcion', grupo: 'agua', unidad: '', orden: 18, corto: 'Carbón activado', titulo: 'Adsorción en carbón activado',
    idea: 'Cada gramo de carbón retiene menos a medida que el agua queda más limpia: el último miligramo es el más caro.',
    controles: [
      { id: 'C0', et: 'Contaminante en el agua', un: 'mg/L', min: 0.1, max: 50, log: true, ini: 10 }, { id: 'm', et: 'Carbón agregado', un: 'mg/L', min: 0, max: 2000, paso: 10, ini: 500 }, { id: 'meta', et: 'Lo que se quiere dejar', un: 'mg/L', min: 0.01, max: 10, log: true, ini: 1 },
      { id: 'K', et: 'K de Freundlich', un: '(mg/g)·(L/mg)¹ᐟⁿ', min: 1, max: 300, log: true, ini: 20, ayuda: 'K y 1/n se miden para cada contaminante y cada carbón. Estos son de ejemplo.' }, { id: 'n1', et: '1/n', min: 0.1, max: 1, paso: 0.01, ini: 0.5 }, { id: 'Q', et: 'Caudal', un: 'L/s', min: 0.5, max: 500, log: true, ini: 20 },
    ],
    escenarios: [['Dosis corta', { C0: 10, m: 250, K: 20, n1: 0.5, meta: 1 }], ['El doble de carbón', { C0: 10, m: 500, K: 20, n1: 0.5, meta: 1 }], ['Se adsorbe muy bien', { C0: 10, m: 100, K: 150, n1: 0.35, meta: 1 }], ['Se adsorbe mal', { C0: 10, m: 1000, K: 2, n1: 0.8, meta: 1 }]],
    calcular(p) { const m = p.m / 1000, C = equilibrio(p.C0, m, p.K, p.n1), nec = dosis(p.C0, p.meta, p.K, p.n1) * 1000; const q = p.K * C ** p.n1; return { m, C, q, lleno: (100 * q) / (p.K * p.C0 ** p.n1), quita: 100 * (1 - C / p.C0), nec, kgd: Q.dosificar(p.m, p.Q) }; },
    resultados: (r, p) => [['Queda en el agua', r.C, 'mg/L', { principal: 1 }], ['Retirado', num(r.quita, 0), '%', { principal: 1 }], ['Carga del carbón', r.q, 'mg/g', { nota: 'Miligramos de contaminante por gramo de carbón' }], ['Carbón para llegar a la meta', p.meta >= p.C0 ? 'no hace falta' : util(r.nec), p.meta >= p.C0 ? '' : 'mg/L'], ['Carbón que se gasta', r.kgd, 'kg/día']],
    revision: (r, p) => [{ ok: r.C <= p.meta * 1.0001, t: `Dejar como máximo ${util(p.meta)} mg/L.`, f: 'La meta que pusiste arriba' }, { ok: null, t: 'Calculado en equilibrio. En planta el contacto es más corto y el carbón en polvo retiene menos.', f: 'Límite del modelo' }],
    viendo: (r, p) => (p.m === 0 ? 'Sin carbón, el contaminante se queda en el agua.' : `De cada 100 moléculas del contaminante, ${num(r.quita, 0)} quedaron pegadas a los granos de carbón. Cada grano va al ${num(r.lleno, 0)} % de lo que cargaría en el agua sin tratar: con menos contaminante suelto, se pega menos.`),
    ojo: 'Duplicar el carbón no duplica lo que se retira. Al bajar la concentración baja también lo que cada gramo retiene, porque la isoterma es una curva.',
    modelo: (r, p) => [
      { t: 'Isoterma de Freundlich', f: '<i>q</i> = <i>K</i>·<i>C</i><sup>1/<i>n</i></sup>', s: `${util(p.K)} × ${util(r.C)}<sup>${num(p.n1, 2)}</sup> = <b>${util(r.q)} mg/g</b>` }, { t: 'Balance de masa', f: '<i>C</i>₀ − <i>C</i> = <i>m</i>·<i>q</i>', s: `${util(p.C0)} − ${util(r.C)} = ${util(r.m, 4)} g/L × ${util(r.q)} = <b>${util(p.C0 - r.C)} mg/L</b>` },
      ...(p.meta < p.C0 ? [{ t: 'Carbón necesario', f: '<i>m</i> = (<i>C</i>₀ − <i>C</i>) ÷ (<i>K</i>·<i>C</i><sup>1/<i>n</i></sup>)', s: `(${util(p.C0)} − ${util(p.meta)}) ÷ ${util(p.K * p.meta ** p.n1)} = <b>${util(r.nec)} mg/L</b>` }] : []),
    ],
    grafica(r, p) {
      const X = p.C0, iso = [], curva = [], M = Math.max(p.m * 1.6, Math.min(r.nec * 1.3, 4000), 200); for (let i = 0; i <= 80; i++) { const c = X * (i / 80) ** 2; iso.push([c, p.K * c ** p.n1]); const m = (M * i) / 80; curva.push([m, equilibrio(p.C0, m / 1000, p.K, p.n1)]); }
      return [{ titulo: 'Cada dosis extra quita menos que la anterior', ejeX: { et: 'Carbón agregado', un: 'mg/L', min: 0, max: M }, ejeY: { et: 'Queda en el agua', un: 'mg/L', min: 0 }, bandas: [{ y0: 0, y1: p.meta, tono: 'ok', et: 'meta', izq: true }], series: [{ nombre: 'Contaminante', color: 1, puntos: curva }], puntos: [{ x: p.m, y: r.C, et: `${util(r.C)} mg/L` }] },
        { titulo: 'Isoterma: con agua más limpia, el carbón se carga menos', ejeX: { et: 'Contaminante disuelto', un: 'mg/L', min: 0, max: X }, ejeY: { et: 'Carga del carbón', un: 'mg/g', min: 0 }, series: [{ nombre: 'Freundlich', color: 4, puntos: iso }], puntos: [{ x: r.C, y: r.q, et: `${util(r.q)} mg/g` }] }];
    },
    reto(z) { const K = z.paso(10, 60, 5), n1 = z.de([0.3, 0.4, 0.5, 0.6]), C0 = z.ent(5, 20), C = z.de([0.5, 1, 2]), m = dosis(C0, C, K, n1) * 1000; return { q: `Un carbón cumple q = ${K}·C^${num(n1, 1)} (mg/g, con C en mg/L). ¿Cuántos mg/L de carbón hacen falta para bajar un contaminante de ${C0} a ${num(C, 1)} mg/L?`, r: m, un: 'mg/L', e: `q = ${K} × ${num(C, 1)}^${num(n1, 1)} = ${util(K * C ** n1)} mg/g; m = (${C0} − ${num(C, 1)}) ÷ ${util(K * C ** n1)} = ${util(m / 1000)} g/L = ${util(m)} mg/L.` }; },
    escena: {
      cam: { az: 0.4, pol: 1.15, dist: 9.2, y: 1.2, ancho: 5.6 },
      crear(T, g) {
        const o = { v: T.vaso({ r: 1.9, h: 3, color: '#6CC3E4', op: 0.32 }), gr: [] }; g.add(o.v.g); o.v.nivel(0.92);
        // Granos de carbón con doce sitios cada uno; un sitio ocupado es un punto pegado.
        for (let i = 0; i < 14; i++) { const q = new THREE.Group(), c = T.esfera(0.24, '#23282C', { rug: 0.95 }); q.add(c); const s = [...Array(12)].map((_, k) => { const y = 1 - (2 * (k + 0.5)) / 12, w = Math.sqrt(1 - y * y), t = k * 2.4, b = T.esfera(0.062, '#F2A33A', { rug: 0.4, emis: 0.25 }); b.position.set(w * Math.cos(t) * 0.28, y * 0.28, w * Math.sin(t) * 0.28); q.add(b); return b; }); const a = i * 2.39996, R = 0.35 + 1.15 * Math.sqrt((i + 0.5) / 14); q.position.set(R * Math.cos(a), 0.4 + ((i * 7) % 14) * 0.145, R * Math.sin(a)); q.userData = { y: q.position.y, f: i }; g.add(q); o.gr.push({ q, s }); }
        o.sol = T.enjambre({ n: 168, r: 0.062, color: '#F2A33A', cil: { r: 1.8, h: 2.2 }, y0: 0.08, vel: 0.7 }); g.add(o.sol.obj); return o;
      },
      actualizar(o, r, p) { const N = 150, peg = Math.round((N * r.quita) / 100), gr = p.m === 0 ? 0 : Math.max(1, Math.min(14, Math.round(2 + (12 * p.m) / 2000))), por = gr ? Math.min(12, peg / gr) : 0; o.sol.meta(N - peg); o.gr.forEach(({ q, s }, i) => { q.visible = i < gr; s.forEach((b, k) => { b.visible = k < Math.round(por + ((i * 5) % 7) / 7 - 0.4); }); }); },
      animar(o, t, dt) { o.sol.mover(dt); o.gr.forEach(({ q }) => { q.position.y = q.userData.y + Math.sin(t * 0.7 + q.userData.f) * 0.09; q.rotation.y = t * 0.3 + q.userData.f; }); },
    },
    casos: [{ que: 'Adsorción con K = 20, 1/n = 0,5, C₀ = 10 mg/L y 1 g/L (mg/L)', calc: () => equilibrio(10, 1, 20, 0.5), ref: 0.2382, tol: 0.0005, fuente: 'Ecuación de segundo grado en √C: ((−20 + √440) ÷ 2)²' }],
  });
})();
