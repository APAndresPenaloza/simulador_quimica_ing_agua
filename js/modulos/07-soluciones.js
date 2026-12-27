/* Unidad 5. Concentración, dilución y solubilidad. */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM, { num, util } = F, SO = D.SOLUTOS, T = Q.formulaTexto;
  QUIM.modulo({
    id: 'soluciones', sim: 'M', grupo: 'general', unidad: 'U5', orden: 7, corto: 'Soluciones', titulo: 'Preparar y diluir soluciones',
    claves: 'molaridad molalidad normalidad ppm mg/L porcentaje fracción molar dilución densidad concentración soluto disolvente equivalentes',
    idea: 'Una concentración dice cuánto soluto hay por cantidad de solución o de disolvente. Molaridad, molalidad, normalidad, fracción molar, porcentaje y mg/L se convierten entre sí con la masa molar, la densidad y el número de equivalentes; al diluir o mezclar se conserva la cantidad de soluto.',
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
    niveles: 3,
    reto(z) {
      if (z.nivel === 2) { const k = z.de(['Na2CO3', 'Al2(SO4)3', 'KCl', 'NaCl', 'KNO3', 'CuSO4·5H2O']), M = Q.masaMolar(k), eq = SO[k].eq, m = z.paso(0.5, 10, 0.5), V = z.de([250, 500, 1000]), N = (m * eq) / M / (V / 1000); return { q: `Se disuelven ${num(m, 1)} g de ${T(k)} (M = ${num(M, 2)} g/mol) y se completa a ${V} mL. ¿Cuál es la normalidad de la solución?`, r: N, un: 'eq/L', e: `Cada mol aporta ${eq} ${eq === 1 ? 'equivalente' : 'equivalentes'} (${eq} ${eq === 1 ? 'carga positiva' : 'cargas positivas'} por unidad fórmula). N = ${num(m, 1)} × ${eq} ÷ ${num(M, 2)} ÷ ${util(V / 1000)} = ${util(N, 4)} eq/L.` }; }
      if (z.nivel === 3) { const [f, w, d, nom] = z.de([['HCl', 37, 1.19, 'ácido clorhídrico'], ['H2SO4', 98, 1.84, 'ácido sulfúrico'], ['HNO3', 70, 1.41, 'ácido nítrico'], ['NH3', 28, 0.9, 'amoníaco acuoso'], ['NaOH', 50, 1.52, 'hidróxido de sodio']]), M = Q.masaMolar(f), c = z.de([0.05, 0.1, 0.2, 0.5, 1]), V = z.de([100, 250, 500, 1000]), C0 = (10 * w * d) / M, v = (c * V) / C0; return { q: `El ${nom} comercial tiene ${w} % en masa y densidad ${num(d, 2)} g/mL. ¿Cuántos mL se miden para preparar ${V} mL de solución ${util(c)} mol/L?`, r: v, un: 'mL', e: `Concentración del reactivo: 10 × ${w} × ${num(d, 2)} ÷ ${num(M, 2)} = ${num(C0, 2)} mol/L. V₁ = ${util(c)} × ${V} ÷ ${num(C0, 2)} = ${util(v, 4)} mL. ${f === 'NH3' || f === 'NaOH' ? 'Es muy cáustico: guantes, gafas y campana.' : 'El ácido se agrega sobre el agua, nunca al revés.'}` }; }
      const k = z.de(['NaCl', 'Na2CO3', 'Al2(SO4)3', 'KMnO4']), M = Q.masaMolar(k), t = z.ent(0, 2);
      if (t === 0) { const c = z.paso(0.05, 0.5, 0.05), V = z.de([100, 250, 500, 1000]), m = c * V * M / 1000; return { q: `¿Cuántos gramos de ${T(k)} (M = ${num(M, 2)} g/mol) se pesan para preparar ${V} mL de solución ${num(c, 2)} mol/L?`, r: m, un: 'g', e: `m = ${num(c, 2)} × ${util(V / 1000)} × ${num(M, 2)} = ${util(m, 4)} g.` }; }
      if (t === 1) { const V = z.de([500, 1000, 2000]), dos = z.paso(10, 60, 5), v = (dos * V) / 1000 / 10; return { q: `Se tiene alumbre al 1 % (10 mg/mL). ¿Cuántos mL se agregan a una jarra de ${num(V, 0)} mL para dosificar ${dos} mg/L?`, r: v, un: 'mL', e: `Se necesitan ${dos} × ${util(V / 1000)} = ${util((dos * V) / 1000)} mg; a 10 mg/mL son ${util(v)} mL.` }; }
      const c1 = z.de([1, 2, 6, 12]), c2 = z.de([0.1, 0.2, 0.25, 0.5]), V2 = z.de([100, 250, 500, 1000]), v = (c2 * V2) / c1; return { q: `¿Cuántos mL de HCl ${c1} mol/L se toman para preparar ${num(V2, 0)} mL a ${util(c2)} mol/L?`, r: v, un: 'mL', e: `V₁ = ${util(c2)} × ${num(V2, 0)} ÷ ${c1} = ${util(v, 4)} mL. El ácido se agrega sobre el agua, nunca al revés.` };
    },
    teoria: [
      { t: 'Formas de expresar la concentración', p: ['La molaridad c es la cantidad de soluto por litro de solución; la molalidad b, por kilogramo de disolvente, y no cambia con la temperatura porque no depende de volúmenes. También se usan la fracción molar, los porcentajes en masa o en volumen y, en aguas, los mg/L. En agua dulce diluida 1 mg/L equivale casi a 1 mg/kg (1 ppm) porque un litro pesa cerca de 1 kg; en agua de mar o en salmueras la diferencia ya importa.'], ec: '<i>c</i> = <i>n</i>/<i>V</i>,   <i>b</i> = <i>n</i>/<i>m</i><sub>disolvente</sub>' },
      { t: 'Equivalentes y normalidad', p: ['Un equivalente es la cantidad de sustancia que intercambia un mol de cargas: los H⁺ u OH⁻ de un ácido o una base, la carga total del catión de una sal o los electrones de un par redox. La normalidad es c multiplicada por ese número z. En química del agua la dureza y la alcalinidad se expresan en mg/L como CaCO₃, a razón de 50,04 mg por miliequivalente.'], ec: '<i>N</i> = <i>c</i>·<i>z</i>;   mg/L como CaCO₃ = meq/L × 50,04' },
      { t: 'Dilución y mezcla', p: ['Al diluir no cambia la cantidad de soluto, solo el volumen; al mezclar dos soluciones del mismo soluto la concentración final es el promedio ponderado por volumen. Ambas reglas suponen volúmenes aditivos, lo que es razonable en soluciones diluidas.'], ec: '<i>C</i>₁<i>V</i>₁ = <i>C</i>₂<i>V</i>₂;   <i>C</i> = Σ<i>C</i><sub>i</sub><i>V</i><sub>i</sub>/Σ<i>V</i><sub>i</sub>' },
      { t: 'Reactivos concentrados', p: ['Los ácidos y bases comerciales se rotulan con porcentaje en masa y densidad. La molaridad sale de multiplicar ambos y dividir por la masa molar: el HCl al 37 % (1,19 g/mL) es 12,1 mol/L y el H₂SO₄ al 98 % (1,84 g/mL), 18,4 mol/L. Al diluirlos se libera calor, por eso el ácido se vierte despacio sobre el agua.'], ec: '<i>c</i> (mol/L) = 10·<i>w</i>(%)·ρ(g/mL)/<i>M</i>' },
      { t: 'Solubilidad y temperatura', p: ['La solubilidad es la concentración de una solución saturada y depende de la temperatura. La mayoría de los sólidos se disuelve más en caliente, pero el Ca(OH)₂ y el yeso por encima de unos 40 °C se disuelven menos, y los gases siempre se disuelven menos al calentar. De ahí las incrustaciones en calderas y calentadores.'] },
    ],
    supuestos: ['Volúmenes aditivos y densidad de las soluciones diluidas igual a la del agua al convertir a mg/kg.', 'Equivalentes por la carga total del catión (sales) o por los H⁺ u OH⁻ intercambiables (ácidos y bases).', 'Solubilidades de tablas a la temperatura indicada, sin efecto del ion común ni de la fuerza iónica.', 'Si la masa no supera la solubilidad, el soluto se disuelve por completo.'],
    preguntas: [
      ['¿Por qué la molalidad no cambia con la temperatura y la molaridad sí?', 'La molalidad usa la masa del disolvente, que no cambia al calentar. La molaridad usa el volumen, que se dilata: una solución 1,000 mol/L a 20 °C queda en 0,997 a 30 °C.'],
      ['¿Por qué 1 mg/L es casi lo mismo que 1 ppm en agua potable pero no en agua de mar?', 'Un litro de agua dulce pesa 1 kg, así que 1 mg/L es 1 mg/kg. El de agua de mar pesa 1,025 kg: 1 mg/L son 0,98 ppm. En una salmuera de 1,2 kg/L son 0,83.'],
      ['Calcula la molaridad del ácido sulfúrico comercial al 98 % y la normalidad de una dilución 1 : 100.', 'Con densidad 1,84 g/mL, un litro pesa 1.840 g y tiene 1.803 g de H₂SO₄: 18,4 mol/L. Diluido queda en 0,184 mol/L y, con dos protones por molécula, en 0,368 eq/L.'],
      ['¿Cómo prepararías la solución patrón al 1 % de sulfato de aluminio para una prueba de jarras?', 'Se disuelven 10,0 g del producto y se completa a 1 L: son 10 g/L. Cada mililitro agregado a una jarra de 1 L aporta 10 mg/L. Se prepara fresca, porque diluida se hidroliza y pierde eficacia.'],
    ],
    quiz: [
      ['Para preparar 250 mL de NaCl 0,20 mol/L se pesan', ['2,92 g', '11,7 g', '0,73 g', '14,6 g'], '0,250 L × 0,20 mol/L × 58,44 g/mol = 2,92 g.'],
      ['Al diluir una solución se conserva', ['la cantidad de soluto', 'la molaridad', 'la densidad', 'la fracción molar'], 'De ahí sale C₁V₁ = C₂V₂.'],
      ['¿Cuánto HCl 12 mol/L hace falta para preparar 1 L de HCl 0,6 mol/L?', ['50 mL', '20 mL', '72 mL', '500 mL'], '1.000 × 0,6 ÷ 12 = 50 mL, que se vierten sobre el agua.'],
      ['El H₂SO₄ 0,05 mol/L, frente al NaOH, es', ['0,10 eq/L', '0,05 eq/L', '0,025 eq/L', '0,20 eq/L'], 'Cada mol entrega dos H⁺, es decir, dos equivalentes.'],
      ['Un agua con 40 mg/L de Ca²⁺ tiene, expresado como CaCO₃,', ['100 mg/L', '40 mg/L', '16 mg/L', '80 mg/L'], '40 ÷ 40,08 × 100,09 = 100: hay 1 mmol/L de calcio.'],
    ],
    resuelto: () => { const M = (1190 * 0.37) / 36.46, m = 370 / 36.46 / 0.63, a = 370 / 36.46, w = 630 / 18.015; return { q: 'El ácido clorhídrico comercial tiene 37,0 % en masa y densidad 1,19 g/mL. Halla su molaridad, su molalidad, la fracción molar y el volumen para preparar 500 mL de HCl 0,250 mol/L.', pasos: [
      ['Molaridad', 'Un litro pesa 1.190 g y el 37 % es HCl.', `1.190 × 0,370 ÷ 36,46 = ${num(M, 1)} mol/L`], ['Molalidad', 'En 1.000 g de solución hay 370 g de HCl y 630 g de agua.', `(370 ÷ 36,46) ÷ 0,630 = ${num(m, 1)} mol/kg`], ['Fracción molar', '', `${num(a, 2)} ÷ (${num(a, 2)} + 630 ÷ 18,015) = ${num(a / (a + w), 3)}`], ['Volumen para diluir', '', `<i>V</i> = 0,250 × 500 ÷ ${num(M, 1)} = ${num(125 / M, 1)} mL`],
    ], r: `${num(M, 1)} mol/L, ${num(m, 1)} mol/kg, fracción molar ${num(a / (a + w), 3)}. Se miden ${num(125 / M, 1)} mL en campana y se vierten sobre agua antes de aforar.` }; },
    fuentes: ['chang', 'harris', 'brown', 'crc', 'standard'],
    escena: {
      cam: { az: 0.3, pol: 1.18, dist: 9.2, y: 1.45 },
      crear(T3, g) {
        const a = T3.vaso({ r: 1.25, h: 2.7, op: 0.4 }), b = T3.vaso({ r: 1.25, h: 2.7, op: 0.4 }), o = { T: T3, a, b, ga: new THREE.Group(), gb: new THREE.Group() }; o.ga.add(a.g); o.gb.add(b.g); g.add(o.ga, o.gb); o.x = 0;
        const en = (col, n) => T3.enjambre({ n, r: 0.058, color: col, cil: { r: 1.12, h: 2 }, y0: 0.06, vel: 0.5 }); o.ca = en('#F2CF3B', 130); o.an = en('#7BE0B0', 130); o.ga.add(o.ca.obj, o.an.obj); o.cb = en('#F2CF3B', 130); o.ab = en('#7BE0B0', 130); o.gb.add(o.cb.obj, o.ab.obj);
        o.monte = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, 6.2832, 0, Math.PI / 2), T3.mat('#F3F6F7', { rug: 0.9, propio: true })); o.monte.position.y = 0.03; o.ga.add(o.monte); o.l1 = T3.etiqueta('', { alto: 0.4, fondo: true }); o.l2 = T3.etiqueta('', { alto: 0.4, fondo: true }); o.l1.position.y = o.l2.position.y = 3.35; o.ga.add(o.l1); o.gb.add(o.l2); return o;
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
