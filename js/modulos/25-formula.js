/* Unidad 4. Fórmula empírica y molecular: composición porcentual, análisis por combustión y agua de hidratación. */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM, { num, util } = F, T = (f) => Q.formulaTexto(f);
  const SALES = [['CuSO4', 'Sulfato de cobre(II)'], ['MgSO4', 'Sulfato de magnesio'], ['CaSO4', 'Sulfato de calcio'], ['Na2CO3', 'Carbonato de sodio'], ['CoCl2', 'Cloruro de cobalto(II)'], ['BaCl2', 'Cloruro de bario'], ['FeSO4', 'Sulfato de hierro(II)'], ['Al2(SO4)3', 'Sulfato de aluminio (alumbre)']];
  const leerPct = (t) => { const o = {}; for (const m of String(t).matchAll(/([A-Z][a-z]?)\s*[:=]?\s*([0-9]+(?:[.,][0-9]+)?)/g)) o[m[1]] = (o[m[1]] || 0) + F.leer(m[2]); return o; };
  const subs = (f) => Q.analizar(f).el;
  QUIM.modulo({
    id: 'formula', grupo: 'general', unidad: 'U4', orden: 6.5, corto: 'Fórmula empírica', titulo: 'Fórmula empírica y molecular a partir del análisis',
    idea: 'La composición en masa da la proporción de moles entre los elementos (fórmula empírica); la masa molar dice cuántas veces cabe esa unidad en la molécula (fórmula molecular).',
    controles: [
      { id: 'modo', et: 'Dato de laboratorio', tipo: 'lista', ini: 'pct', ops: [['pct', 'Composición en masa (%)'], ['comb', 'Análisis por combustión (CO₂ y H₂O)'], ['hid', 'Calentamiento de un hidrato']] },
      { id: 'txt', et: 'Elementos y porcentajes', tipo: 'texto', ini: 'C 40,92 H 4,58 O 54,50', si: (p) => p.modo === 'pct', ayuda: 'Por ejemplo «C 85,6 H 14,4» o «Na 32,4 S 22,6 O 45,0».' },
      { id: 'mu', et: 'Masa de la muestra quemada', un: 'g', min: 0.01, max: 20, paso: 0.01, ini: 11.5, si: (p) => p.modo === 'comb' },
      { id: 'co2', et: 'CO₂ recogido', un: 'g', min: 0.01, max: 60, paso: 0.01, ini: 22.0, si: (p) => p.modo === 'comb' },
      { id: 'h2o', et: 'H₂O recogida', un: 'g', min: 0.01, max: 40, paso: 0.01, ini: 13.5, si: (p) => p.modo === 'comb' },
      { id: 'M', et: 'Masa molar medida (0 si no se conoce)', un: 'g/mol', min: 0, max: 600, paso: 0.5, ini: 176, si: (p) => p.modo !== 'hid' },
      { id: 'sal', et: 'Sal anhidra', tipo: 'lista', ini: 'CuSO4', ops: SALES, si: (p) => p.modo === 'hid' },
      { id: 'mh', et: 'Masa del hidrato antes de calentar', un: 'g', min: 0.1, max: 50, paso: 0.01, ini: 5, si: (p) => p.modo === 'hid' },
      { id: 'ma', et: 'Masa después de calentar (anhidra)', un: 'g', min: 0.05, max: 50, paso: 0.01, ini: 3.2, si: (p) => p.modo === 'hid' },
    ],
    escenarios: [['Vitamina C (M = 176)', { modo: 'pct', txt: 'C 40,92 H 4,58 O 54,50', M: 176 }], ['Etanol por combustión', { modo: 'comb', mu: 11.5, co2: 22.0, h2o: 13.5, M: 46 }], ['Glucosa (M = 180)', { modo: 'pct', txt: 'C 40,00 H 6,71 O 53,29', M: 180 }], ['Un hidrocarburo: C 85,6 H 14,4', { modo: 'pct', txt: 'C 85,6 H 14,4', M: 56 }], ['Sulfato de cobre hidratado', { modo: 'hid', sal: 'CuSO4', mh: 5, ma: 3.2 }], ['Alumbre hidratado', { modo: 'hid', sal: 'Al2(SO4)3', mh: 10, ma: 5.13 }]],
    calcular(p) {
      if (p.modo === 'hid') {
        if (p.ma >= p.mh) throw new Error('Al calentar, la masa tiene que bajar: la anhidra debe pesar menos que el hidrato.');
        const x = Q.aguaHidratacion(p.mh, p.ma, p.sal), n = Math.round(x), f = `${p.sal}·${n}H2O`; return { hid: true, x, n, f, Mf: Q.masaMolar(f), pAgua: (100 * (p.mh - p.ma)) / p.mh, pTeo: (100 * n * Q.masaMolar('H2O')) / Q.masaMolar(f) };
      }
      let masas, base = null;
      if (p.modo === 'comb') { const c = Q.combustion(p.mu, p.co2, p.h2o); masas = c.O > 0.005 * p.mu ? { C: c.C, H: c.H, O: c.O } : { C: c.C, H: c.H }; base = c; }
      else { masas = leerPct(p.txt); const s = Object.values(masas).reduce((a, b) => a + b, 0); if (Object.keys(masas).length < 2) throw new Error('Escribe al menos dos elementos con su porcentaje, por ejemplo «C 85,6 H 14,4».'); if (Math.abs(s - 100) > 2) throw new Error(`Los porcentajes suman ${num(s, 2)} %, no 100 %. Revisa los datos.`); }
      const e = Q.formulaEmpirica(masas), k = p.M > 0 ? Math.max(1, Math.round(p.M / e.M)) : 1, mol = Object.fromEntries(Object.entries(e.sub).map(([x, v]) => [x, v * k]));
      const fm = Object.keys(mol).sort((a, b) => (a === 'C' ? -1 : b === 'C' ? 1 : a === 'H' ? -1 : b === 'H' ? 1 : a.localeCompare(b))).map((x) => x + (mol[x] > 1 ? mol[x] : '')).join(''), comp = Q.composicion(fm);
      return { hid: false, e, k, fm, Mm: Q.masaMolar(fm), comp, masas, base, ajuste: p.M > 0 ? p.M / e.M : null };
    },
    resultados: (r, p) => r.hid ? [
      ['Fórmula del hidrato', T(r.f), '', { principal: 1 }], ['Moles de agua por mol de sal (x)', r.x, '', { principal: 1, d: 3 }], ['Agua perdida', r.pAgua, '% de la masa', { d: 2, nota: `la fórmula ${T(r.f)} tiene ${num(r.pTeo, 2)} %` }], ['Masa molar del hidrato', r.Mf, 'g/mol', { d: 2 }],
    ] : [
      ['Fórmula empírica', T(r.e.f), '', { principal: 1 }], ['Fórmula molecular', p.M > 0 ? T(r.fm) : 'falta la masa molar', '', { principal: 1 }],
      ...(r.base ? [['Carbono en la muestra', r.base.C, 'g', { d: 3 }], ['Hidrógeno en la muestra', r.base.H, 'g', { d: 3 }], ['Oxígeno por diferencia', r.base.O, 'g', { d: 3 }]] : []),
      ...Object.entries(r.e.r).map(([x, v], i) => [`Moles relativos de ${x}`, v, '', { d: 3, ...(i === 0 ? { nota: `todas las razones se multiplican por ${r.e.k}` } : {}) }]), ['Masa molar de la fórmula empírica', r.e.M, 'g/mol', { d: 2 }],
      ...(p.M > 0 ? [['Factor n = M ÷ M(empírica)', r.ajuste, '', { d: 3, nota: `se redondea a ${r.k}` }]] : []), ...Object.entries(r.comp).map(([x, v]) => [`${x} en la fórmula obtenida`, v, '% en masa', { d: 2 }]),
    ],
    revision: (r, p) => r.hid ? [{ ok: Math.abs(r.x - r.n) < 0.15, t: Math.abs(r.x - r.n) < 0.15 ? `x = ${num(r.x, 2)} está cerca del entero ${r.n}.` : `x = ${num(r.x, 2)} no está cerca de un entero: quizá no se secó del todo o se descompuso la sal.` }] : [
      { ok: r.e.desvio <= 0.1, t: r.e.desvio <= 0.1 ? `Las razones quedaron a menos de 0,1 de un entero después de multiplicar por ${r.e.k}.` : `Ninguna multiplicación deja todas las razones a 0,1 de un entero (la mejor se desvía ${num(r.e.desvio, 2)}): revisa los datos.` },
      ...(p.M > 0 ? [{ ok: Math.abs(r.ajuste - r.k) < 0.05 * r.k, t: Math.abs(r.ajuste - r.k) < 0.05 * r.k ? `La masa molar medida es ${num(r.ajuste, 2)} veces la empírica: casi un entero.` : `M ÷ M(empírica) = ${num(r.ajuste, 2)} queda lejos de un entero: la masa molar o el análisis tienen error.` }] : []),
    ],
    viendo: (r) => r.hid ? `Al calentar se van ${r.n} moléculas de agua por cada unidad de sal; en el ${T(r.f)} el agua es el ${num(r.pTeo, 1)} % de la masa.` : `La molécula ${T(r.fm)} se muestra con sus átomos agrupados: la empírica ${T(r.e.f)} cabe ${r.k === 1 ? 'una vez' : r.k + ' veces'} en ella.`,
    ojo: 'No se redondean los moles de cada elemento antes de dividir por el menor: 1,33 no es 1, es 4/3, y obliga a multiplicar todo por 3. Redondear antes de tiempo da una fórmula equivocada.',
    modelo: (r, p) => r.hid ? [{ t: 'Agua de hidratación', f: '<i>x</i> = <i>n</i>(H₂O) ÷ <i>n</i>(sal anhidra)', s: `(${num(p.mh - p.ma, 3)} ÷ 18,015) ÷ (${num(p.ma, 3)} ÷ ${num(Q.masaMolar(p.sal), 2)}) = <b>${num(r.x, 3)}</b>` }] : [
      { t: 'De masa a moles', f: '<i>n</i><sub>i</sub> = <i>m</i><sub>i</sub> ÷ <i>M</i><sub>i</sub>', s: Object.entries(r.masas).map(([x, m]) => `${x}: ${num(m, 3)} ÷ ${num(D.ELEM[x].masa, 3)} = ${num(r.e.n[x], 4)}`).join('<br>') },
      { t: 'Razones y enteros', f: '<i>n</i><sub>i</sub> ÷ <i>n</i><sub>mín</sub>, multiplicado hasta enteros', s: Object.entries(r.e.r).map(([x, v]) => `${x}: ${num(v, 3)} × ${r.e.k} = ${num(v * r.e.k, 2)} ≈ ${r.e.sub[x]}`).join('<br>') },
      ...(r.base ? [{ t: 'Análisis por combustión', f: '<i>m</i><sub>C</sub> = <i>m</i><sub>CO₂</sub>·(12,011 ÷ 44,009);   <i>m</i><sub>H</sub> = <i>m</i><sub>H₂O</sub>·(2,016 ÷ 18,015);   <i>m</i><sub>O</sub> = <i>m</i> − <i>m</i><sub>C</sub> − <i>m</i><sub>H</sub>', s: `C = ${num(r.base.C, 3)} g; H = ${num(r.base.H, 3)} g; O = ${num(r.base.O, 3)} g` }] : []),
      ...(p.M > 0 ? [{ t: 'Fórmula molecular', f: '<i>n</i> = <i>M</i><sub>molecular</sub> ÷ <i>M</i><sub>empírica</sub>', s: `${num(p.M, 1)} ÷ ${num(r.e.M, 2)} = ${num(r.ajuste, 2)} → ${T(r.e.f)} × ${r.k} = <b>${T(r.fm)}</b>` }] : []),
    ],
    grafica(r) {
      if (r.hid) return { tipo: 'barras', titulo: `La masa del hidrato se reparte entre la sal y el agua`, cats: ['Sal anhidra', 'Agua'], ejeY: { et: 'Fracción de la masa', un: '%', min: 0, max: 100 }, series: [{ nombre: 'Medido', color: 1, valores: [100 - r.pAgua, r.pAgua] }, { nombre: `${T(r.f)}`, color: 3, valores: [100 - r.pTeo, r.pTeo] }] };
      const els = Object.keys(r.e.r);
      return [{ tipo: 'barras', titulo: `Razones molares frente a los enteros de la fórmula ${T(r.e.f)}`, cats: els, ejeY: { et: 'Moles relativos', min: 0 }, series: [{ nombre: `Razón × ${r.e.k}`, color: 1, valores: els.map((x) => r.e.r[x] * r.e.k) }, { nombre: 'Entero', color: 3, valores: els.map((x) => r.e.sub[x]) }] },
        { tipo: 'barras', titulo: `Composición en masa de ${T(r.fm)}`, cats: Object.keys(r.comp), ejeY: { et: 'Porcentaje en masa', un: '%', min: 0 }, series: [{ nombre: 'Masa', color: 5, valores: Object.values(r.comp) }] }];
    },
    niveles: 3,
    reto(z) {
      if (z.nivel === 1) { const f = z.de(['NH4NO3', 'CaCO3', 'Ca(OH)2', 'Al2(SO4)3', 'FeCl3', 'NaHCO3', 'KMnO4', 'CuSO4·5H2O']), els = Object.keys(subs(f)), e = z.de(els), c = Q.composicion(f)[e]; return { q: `¿Qué porcentaje en masa de ${D.ELEM[e].nombre} tiene el ${T(f)}?`, r: c, un: '%', abs: 0.05, e: `%${e} = (átomos de ${e} × ${num(D.ELEM[e].masa, 3)}) ÷ ${num(Q.masaMolar(f), 2)} × 100 = ${num(c, 2)} %.` }; }
      if (z.nivel === 2) { const f = z.de(['C6H12O6', 'C2H4O2', 'C4H10', 'C6H6', 'C2H6O', 'C3H8O3', 'C8H18']), c = Q.composicion(f), e = Q.formulaEmpirica(c), M = Q.masaMolar(f), h = subs(f).H; return { q: `Un compuesto tiene ${Object.entries(c).map(([x, v]) => `${num(v, 2)} % de ${x}`).join(', ')} y masa molar ${num(M, 1)} g/mol. ¿Cuántos átomos de hidrógeno tiene su molécula?`, r: h, un: '', abs: 0, e: `Empírica ${T(e.f)} (${num(e.M, 2)} g/mol); n = ${num(M, 1)} ÷ ${num(e.M, 2)} = ${num(M / e.M, 0)}; molecular ${T(f)}: ${h} H.` }; }
      const f = z.de(['C2H6O', 'C3H8', 'C4H10O', 'C3H6O', 'CH4O']), mu = z.paso(1, 5, 0.1), n = mu / Q.masaMolar(f), at = subs(f), co2 = n * at.C * 44.009, h2o = (n * at.H * 18.015) / 2; return { q: `Al quemar ${num(mu, 2)} g de un compuesto de C, H y quizá O salen ${num(co2, 3)} g de CO₂ y ${num(h2o, 3)} g de H₂O. ¿Cuántos gramos de oxígeno tenía la muestra?`, r: Math.max(0, mu - co2 * 12.011 / 44.009 - h2o * 2.016 / 18.015), un: 'g', abs: 0.005, e: `C = ${num((co2 * 12.011) / 44.009, 3)} g; H = ${num((h2o * 2.016) / 18.015, 3)} g; O = ${num(mu, 2)} − C − H = ${num(Math.max(0, mu - (co2 * 12.011) / 44.009 - (h2o * 2.016) / 18.015), 3)} g. Fórmula: ${T(Q.formulaEmpirica(Q.composicion(f)).f)}.` };
    },
    teoria: [
      { t: 'Composición porcentual', p: ['El porcentaje en masa de un elemento en un compuesto es la masa de sus átomos en un mol dividida por la masa molar. Es lo que entrega un análisis elemental: un instrumento quema la muestra y mide el CO₂, el H₂O, el N₂ y el SO₂ producidos.'], ec: '%<i>X</i> = <i>n</i><sub>X</sub>·<i>M</i><sub>X</sub> ÷ <i>M</i><sub>compuesto</sub> × 100' },
      { t: 'Fórmula empírica', p: ['Se toma una base de 100 g, se pasa la masa de cada elemento a moles y se divide por el menor. Si alguna razón no es entera, se multiplica todo por el menor entero que la vuelva entera (1,5 × 2; 1,33 × 3; 1,25 × 4). El resultado es la proporción más simple entre los átomos, no necesariamente la molécula.'] },
      { t: 'Fórmula molecular', p: ['La masa molar, medida por espectrometría de masas, por crioscopía o por la densidad del vapor, dice cuántas unidades empíricas forman la molécula: n = M ÷ M(empírica). El acetileno (C₂H₂) y el benceno (C₆H₆) tienen la misma empírica, CH.'] },
      { t: 'Análisis por combustión', p: ['Todo el carbono de la muestra sale como CO₂ y todo el hidrógeno como H₂O, que se atrapan en absorbentes y se pesan. El oxígeno no se puede medir así, porque la combustión usa O₂ del aire: se obtiene por diferencia. El mismo principio está detrás del análisis de carbono orgánico total (COT) del agua.'] },
      { t: 'Hidratos', p: ['Muchas sales cristalizan con agua en proporción fija, como el CuSO₄·5H₂O azul que se vuelve blanco al perderla. Calentar hasta masa constante y pesar da los moles de agua por mol de sal. El sulfato de aluminio que se usa como coagulante se vende hidratado, y su dosis se expresa a veces por la sal comercial y a veces como Al₂O₃: hay que saber cuál.'] },
    ],
    supuestos: ['Los datos de entrada se toman sin error; con datos reales las razones rara vez son exactas y se acepta una desviación de hasta 0,1.', 'En la combustión, el oxígeno se calcula por diferencia y se supone que la muestra solo tiene C, H y O.', 'En los hidratos se supone que toda la pérdida de masa es agua y que la sal no se descompone.', 'Pesos atómicos estándar de la IUPAC.'],
    preguntas: ['¿Por qué el análisis por combustión no puede medir el oxígeno de la muestra?', 'Dos compuestos tienen la misma composición porcentual. ¿Qué medida los distingue?', 'Si el hidrato no se seca del todo, ¿el x calculado sale mayor o menor que el real?', 'Una planta compra sulfato de aluminio con 17 % de Al₂O₃. ¿Cómo conviertes una dosis de 30 mg/L de producto a mg/L de Al?'],
    fuentes: ['chang', 'brown', 'iupacPesos', 'standard'],
    escena: {
      cam: { az: 0.6, pol: 1.2, dist: 8, y: 0.4 },
      crear(T3, g) { const o = { T: T3, g, k: '' }; o.et = T3.etiqueta('', { alto: 0.4 }); o.et.position.set(0, 2.6, 0); g.add(o.et); return o; },
      actualizar(o, r) { const f = r.hid ? r.f.split('·')[0] : r.fm; o.et.texto(T(r.hid ? r.f : r.fm)); if (o.k === f) return; o.k = f; if (o.m) o.g.remove(o.m); o.m = o.T.racimo(f, 0.62); o.g.add(o.m); },
      animar(o, t, dt) { if (o.m) o.m.rotation.y += dt * 0.25; },
    },
  });
})();
