/* Unidad 5. Concentración, dilución y solubilidad. */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM, { num, util } = F, SO = D.SOLUTOS, T = Q.formulaTexto;
  QUIM.modulo({
    id: 'soluciones', grupo: 'general', unidad: 'U5', orden: 7, corto: 'Soluciones', titulo: 'Preparar y diluir soluciones',
    idea: 'La misma solución se puede decir en mol/L, en equivalentes, en mg/L o en porcentaje.',
    controles: [
      { id: 's', et: 'Soluto', tipo: 'lista', ini: 'Al2(SO4)3', ops: Object.keys(SO).map((k) => [k, `${T(k)}, ${SO[k].nombre}`]) },
      { id: 'm', et: 'Masa de soluto', un: 'g', min: 0.01, max: 400, log: true, ini: 10 },
      { id: 'V', et: 'Volumen de solución', un: 'mL', min: 50, max: 2000, paso: 10, ini: 1000 },
      { id: 't', et: 'Temperatura', un: '°C', min: 0, max: 60, paso: 1, ini: 25 },
      { id: 'dil', et: 'Tomar una parte y diluirla', tipo: 'si', ini: false },
      { id: 'v1', et: 'Volumen que se toma', un: 'mL', min: 1, max: 100, paso: 1, ini: 10, si: (p) => p.dil },
      { id: 'v2', et: 'Se completa hasta', un: 'mL', min: 100, max: 2000, paso: 50, ini: 1000, si: (p) => p.dil },
    ],
    escenarios: [['Alumbre para jarras', { s: 'Al2(SO4)3', m: 10, V: 1000, dil: true, v1: 4, v2: 1000 }], ['Permanganato', { s: 'KMnO4', m: 0.5, V: 500 }], ['Salmuera saturada', { s: 'NaCl', m: 200, V: 500, t: 25 }], ['Lechada de cal', { s: 'Ca(OH)2', m: 5, V: 1000, t: 20 }], ['Patrón de sal', { s: 'NaCl', m: 5.84, V: 1000 }]],
    calcular(p) { const s = SO[p.s], sol = Q.solubilidad(p.s, p.t), cabe = (sol * p.V) / 100, dis = Math.min(p.m, cabe), c = Q.concentraciones(s.f, dis, p.V / 1000, s.eq), c2 = p.dil ? (c.molar * p.v1) / p.v2 : null; return { s, sol, cabe, dis, queda: p.m - dis, ...c, c2, mg2: p.dil ? (c.mgL * p.v1) / p.v2 : null, sat: (100 * p.m) / cabe }; },
    resultados: (r, p) => [
      ['Molaridad', r.molar, 'mol/L', { principal: 1 }], ['Concentración', r.mgL, 'mg/L (ppm)', { principal: 1 }], ['Normalidad', r.normal, 'eq/L', { nota: `${F.cuantos(r.s.eq, 'equivalente', 'equivalentes')} por mol` }], ['Porcentaje masa/volumen', r.mv, '%'], ['Moles disueltos', r.n, 'mol'],
      ['Solubilidad a esta temperatura', r.sol, 'g/100 mL', { nota: 'Por 100 mL de agua. Aquí el volumen de la solución se toma igual al del agua; en salmueras concentradas eso exagera la concentración' }], ...(r.queda > 1e-9 ? [['Queda sin disolver', r.queda, 'g']] : []), ...(p.dil ? [['Después de diluir', r.c2, 'mol/L'], ['Después de diluir', r.mg2, 'mg/L'], ['Factor de dilución', p.v2 / p.v1, 'veces']] : []),
    ],
    revision: (r) => [{ ok: r.queda <= 1e-9 ? true : null, t: r.queda > 1e-9 ? `Saturada: solo caben ${util(r.cabe)} g y el resto se va al fondo.` : `Insaturada: lleva el ${util(r.sat)} % de lo que cabe.` }],
    viendo: (r, p) => `${r.queda > 1e-9 ? `El agua ya no recibe más ${T(r.s.f)}: lo que sobra se queda como sólido en el fondo.` : `El ${T(r.s.f)} se separó en sus iones, ${r.s.iones.map(Q.formulaTexto).join(' y ')}, rodeados de agua.`}${p.dil ? ` En el segundo vaso hay los mismos iones de los ${num(p.v1, 0)} mL que se tomaron, repartidos en más agua.` : ''}`,
    ojo: 'Una solución 1 mol/L se prepara disolviendo el soluto y completando hasta 1 L de solución. Si al soluto se le agrega 1 L de agua, el volumen final es otro y la concentración también.',
    modelo: (r, p) => [
      { t: 'Molaridad', f: '<i>C</i> = <i>m</i> ÷ (<i>M</i>·<i>V</i>)', s: `${util(r.dis, 4)} ÷ (${num(r.M, 2)} × ${util(p.V / 1000, 4)}) = <b>${util(r.molar, 4)} mol/L</b>` }, { t: 'Normalidad', f: '<i>N</i> = <i>C</i> × equivalentes por mol', s: `${util(r.molar, 4)} × ${r.s.eq} = <b>${util(r.normal, 4)} eq/L</b>` }, { t: 'Partes por millón en agua', f: 'ppm ≈ mg/L = <i>m</i>·1.000 ÷ <i>V</i>', s: `${util(r.dis, 4)} × 1.000 ÷ ${util(p.V / 1000, 4)} = <b>${util(r.mgL, 4)} mg/L</b>` },
      ...(p.dil ? [{ t: 'Dilución', f: '<i>C</i>₁·<i>V</i>₁ = <i>C</i>₂·<i>V</i>₂', s: `<i>C</i>₂ = ${util(r.molar, 4)} × ${num(p.v1, 0)} ÷ ${num(p.v2, 0)} = <b>${util(r.c2, 4)} mol/L</b>` }] : []),
    ],
    grafica(r, p) { const c = r.s.sol.filter(([t]) => t <= 60), y = (p.m * 100) / p.V, top = Math.max(...c.map((q) => q[1])) * 1.15; return { titulo: r.queda > 1e-9 ? `A ${num(p.t, 0)} °C solo caben ${util(r.sol)} g por cada 100 mL` : `Cuánto ${T(r.s.f)} cabe en 100 mL de agua`, ejeX: { et: 'Temperatura', un: '°C', min: 0, max: 60 }, ejeY: { et: 'Solubilidad', un: 'g por 100 mL de agua', min: 0, max: Math.max(top, Math.min(y * 1.15, top * 2)) }, series: [{ nombre: 'Solubilidad', color: 1, area: true, puntos: c }], puntos: [{ x: p.t, y: Math.min(y, top * 2), et: `${util(y)} g` }] }; },
    reto(z) {
      const k = z.de(['NaCl', 'Na2CO3', 'Al2(SO4)3', 'KMnO4']), M = Q.masaMolar(k), t = z.ent(0, 2);
      if (t === 0) { const c = z.paso(0.05, 0.5, 0.05), V = z.de([100, 250, 500, 1000]), m = c * V * M / 1000; return { q: `¿Cuántos gramos de ${T(k)} (M = ${num(M, 2)} g/mol) se pesan para preparar ${V} mL de solución ${num(c, 2)} mol/L?`, r: m, un: 'g', e: `m = ${num(c, 2)} × ${util(V / 1000)} × ${num(M, 2)} = ${util(m, 4)} g.` }; }
      if (t === 1) { const V = z.de([500, 1000, 2000]), dos = z.paso(10, 60, 5), v = (dos * V) / 1000 / 10; return { q: `Se tiene alumbre al 1 % (10 mg/mL). ¿Cuántos mL se agregan a una jarra de ${num(V, 0)} mL para dosificar ${dos} mg/L?`, r: v, un: 'mL', e: `Se necesitan ${dos} × ${util(V / 1000)} = ${util((dos * V) / 1000)} mg; a 10 mg/mL son ${util(v)} mL.` }; }
      const c1 = z.de([1, 2, 6, 12]), c2 = z.de([0.1, 0.2, 0.25, 0.5]), V2 = z.de([100, 250, 500, 1000]), v = (c2 * V2) / c1; return { q: `¿Cuántos mL de HCl ${c1} mol/L se toman para preparar ${num(V2, 0)} mL a ${util(c2)} mol/L?`, r: v, un: 'mL', e: `V₁ = ${util(c2)} × ${num(V2, 0)} ÷ ${c1} = ${util(v, 4)} mL. El ácido se agrega sobre el agua, nunca al revés.` };
    },
    escena: {
      cam: { az: 0.3, pol: 1.16, dist: 9.2, y: 1.25 },
      crear(T3, g) {
        const a = T3.vaso({ r: 1.25, h: 2.7, op: 0.4 }), b = T3.vaso({ r: 1.25, h: 2.7, op: 0.4 }), o = { T: T3, a, b, ga: new THREE.Group(), gb: new THREE.Group() }; o.ga.add(a.g); o.gb.add(b.g); g.add(o.ga, o.gb); o.x = 0;
        const en = (col, n) => T3.enjambre({ n, r: 0.075, color: col, cil: { r: 1.12, h: 2 }, y0: 0.06, vel: 0.5 }); o.ca = en('#F2CF3B', 130); o.an = en('#7BE0B0', 130); o.ga.add(o.ca.obj, o.an.obj); o.cb = en('#F2CF3B', 130); o.ab = en('#7BE0B0', 130); o.gb.add(o.cb.obj, o.ab.obj);
        o.monte = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, 6.2832, 0, Math.PI / 2), T3.mat('#F3F6F7', { rug: 0.9, propio: true })); o.monte.position.y = 0.03; o.ga.add(o.monte); o.l1 = T3.etiqueta('', { alto: 0.4 }); o.l2 = T3.etiqueta('', { alto: 0.4 }); o.l1.position.y = o.l2.position.y = 3.1; o.ga.add(o.l1); o.gb.add(o.l2); return o;
      },
      actualizar(o, r, p) {
        const T3 = o.T, niv = (V) => 0.28 + 0.66 * Math.sqrt(V / 2000), base = '#8CCDE6', col = r.s.color, frac = Math.max(0, Math.min(1, (Math.log10(r.mgL + 0.1) + 1) / 6.6)), tinte = (f) => (col ? [QUIM.mezcla(base, col, Math.min(1, 0.15 + f * 1.25)), 0.34 + 0.5 * f] : [base, 0.36]);
        o.sep = p.dil ? 1.75 : 0; o.gb.visible = p.dil; o.a.nivel(niv(p.V)).tinte(...tinte(frac)); o.b.nivel(p.dil ? niv(p.v2) : 0.5).tinte(...tinte(p.dil ? Math.max(0, (Math.log10(r.mg2 + 0.1) + 1) / 6.6) : 0)); const N = Math.round(6 + 124 * frac ** 1.5), [x, y] = r.s.n, tot = x + y; const f2 = p.dil ? Math.max(0, (Math.log10(r.mg2 + 0.1) + 1) / 6.6) : 0, N2 = Math.round(3 + 124 * f2 ** 1.5);
        o.ca.alto(o.a.alto).meta((N * 2 * x) / tot); o.an.alto(o.a.alto).meta((N * 2 * y) / tot); o.cb.alto(o.b.alto).meta((N2 * 2 * x) / tot); o.ab.alto(o.b.alto).meta((N2 * 2 * y) / tot);
        const h = r.queda > 1e-9 ? Math.min(0.85, 0.12 + 0.09 * Math.cbrt(r.queda)) : 0; o.monte.visible = h > 0; o.monte.scale.set(1.12 * Math.min(1, 0.45 + h), h, 1.12 * Math.min(1, 0.45 + h)); o.monte.material.color.copy(T3.col(col || '#F3F6F7')); o.l1.texto(`${util(r.mgL)} mg/L`); o.l2.texto(p.dil ? `${util(r.mg2)} mg/L` : ' '); o.T.acercar(1);
      },
      animar(o, t, dt) { o.x += (o.sep - o.x) * Math.min(1, dt * 4); o.ga.position.x = -o.x; o.gb.position.x = o.x; [o.ca, o.an].forEach((e) => e.mover(dt)); if (o.gb.visible) [o.cb, o.ab].forEach((e) => e.mover(dt)); },
    },
  });
})();
