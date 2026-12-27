/* Unidad 4. Fórmula empírica y molecular: composición porcentual, análisis por combustión y agua de hidratación. */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM, { num, util } = F, T = (f) => Q.formulaTexto(f);
  const SALES = [['CuSO4', 'Sulfato de cobre(II)'], ['MgSO4', 'Sulfato de magnesio'], ['CaSO4', 'Sulfato de calcio'], ['Na2CO3', 'Carbonato de sodio'], ['CoCl2', 'Cloruro de cobalto(II)'], ['BaCl2', 'Cloruro de bario'], ['FeSO4', 'Sulfato de hierro(II)'], ['Al2(SO4)3', 'Sulfato de aluminio (alumbre)']];
  const leerPct = (t) => { const o = {}; for (const m of String(t).matchAll(/([A-Z][a-z]?)\s*[:=]?\s*([0-9]+(?:[.,][0-9]+)?)/g)) o[m[1]] = (o[m[1]] || 0) + F.leer(m[2]); return o; };
  const subs = (f) => Q.analizar(f).el;
  QUIM.modulo({
    id: 'formula', sim: 'CHO', grupo: 'general', unidad: 'U4', orden: 6.5, corto: 'Fórmula empírica', titulo: 'Fórmula empírica y molecular a partir del análisis',
    claves: 'fórmula empírica molecular mínima análisis elemental combustión hidrato composición porcentual cristalización',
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
    preguntas: [
      ['¿Por qué el análisis por combustión no puede medir el oxígeno de la muestra?', 'Porque el oxígeno del CO₂ y del H₂O viene en parte de la muestra y en parte del O₂ con que se quemó. Se halla por diferencia: masa de la muestra menos la de C y la de H.'],
      ['Dos compuestos tienen la misma composición porcentual. ¿Qué medida los distingue?', 'La masa molar. CH₂O es la fórmula empírica del formaldehído (30 g/mol), del ácido acético (60) y de la glucosa (180). Se mide por espectrometría de masas, por crioscopía o por la densidad del vapor.'],
      ['Si el hidrato no se seca del todo, ¿el <i>x</i> calculado sale mayor o menor que el real?', 'Menor. Se pierde menos agua de la que había, y la que queda se cuenta como sal anhidra: los dos errores van en el mismo sentido. Por eso se calienta hasta masa constante.'],
      ['Una planta compra sulfato de aluminio con 17 % de Al₂O₃. ¿Cómo conviertes una dosis de 30 mg/L de producto a mg/L de Al?', '30 × 0,17 = 5,1 mg/L de Al₂O₃, y × 0,529 = 2,7 mg/L de Al. El factor 0,529 es la fracción de aluminio en la alúmina.'],
    ],
    quiz: [
      ['Un compuesto tiene 40,0 % de C, 6,7 % de H y 53,3 % de O. Su fórmula empírica es', ['CH₂O', 'C₂H₄O', 'CHO₂', 'C₃H₇O₄'], '40,0/12,01 = 3,33; 6,7/1,008 = 6,65; 53,3/16,00 = 3,33: la proporción es 1 : 2 : 1.'],
      ['Si la fórmula empírica es CH₂ y la masa molar es 56 g/mol, la molecular es', ['C₄H₈', 'C₂H₄', 'C₃H₆', 'C₄H₁₀'], '56 ÷ 14,03 = 4 unidades de CH₂.'],
      ['Al quemar una muestra salen 44 mg de CO₂. Tenía de carbono', ['12 mg', '44 mg', '32 mg', '24 mg'], '44 × 12,01/44,01 = 12 mg: cada mol de CO₂ trae un mol de C.'],
      ['Las razones de moles salen 1 : 1,33 : 1. Para llegar a enteros se multiplica por', ['3', '2', '4', '1,33'], '1,33 es 4/3. Queda 3 : 4 : 3. Redondear 1,33 a 1 da una fórmula falsa.'],
      ['El CuSO₄·5H₂O pierde toda su agua al calentarlo. Eso es', ['el 36 % de su masa', 'el 5 % de su masa', 'el 64 % de su masa', 'el 18 % de su masa'], '5 × 18,015 ÷ 249,7 = 0,361.'],
    ],
    resuelto: () => { const c = (0.733 * 12.011) / 44.009, h = (0.3 * 2.016) / 18.015, o = 0.5 - c - h, n = [c / 12.011, h / 1.008, o / 15.999]; return { q: 'Al quemar 0,500 g de un compuesto con C, H y O salen 0,733 g de CO₂ y 0,300 g de H₂O. Su masa molar es 180 g/mol. Halla las dos fórmulas.', pasos: [
      ['Masa de carbono', '', `0,733 × 12,011/44,009 = ${num(c, 4)} g`], ['Masa de hidrógeno', '', `0,300 × 2,016/18,015 = ${num(h, 4)} g`], ['Oxígeno por diferencia', '', `0,500 − ${num(c, 4)} − ${num(h, 4)} = ${num(o, 4)} g`], ['Moles de cada uno', '', `C: ${num(n[0], 4)};   H: ${num(n[1], 4)};   O: ${num(n[2], 4)}`], ['Dividir por el menor', '', `1 : ${num(n[1] / n[2], 2)} : 1 → CH₂O, 30,03 g/mol`], ['Unidades en la molécula', '', '180 ÷ 30,03 = 6'],
    ], r: 'Empírica CH₂O y molecular C₆H₁₂O₆, como la glucosa. La fructosa tiene las mismas dos fórmulas: para distinguirlas hace falta conocer la estructura.' }; },
    practica: {
      titulo: 'Agua de cristalización del sulfato de cobre', objetivo: 'Hallar cuántas moléculas de agua acompañan a cada CuSO₄ calentando el hidrato hasta masa constante.',
      materiales: ['CuSO₄·5H₂O, unos 2,5 g', 'Crisol con tapa y pinzas', 'Plancha o mechero con triángulo', 'Balanza de 0,001 g', 'Desecador'],
      seguridad: ['El sulfato de cobre irrita y es tóxico para los peces: guárdalo para reutilizarlo.', 'El crisol caliente no se distingue del frío: usa siempre pinzas.', 'No pases de 300 °C: si el sólido se oscurece, se está descomponiendo.'],
      pasos: ['Calienta el crisol vacío 5 minutos, enfríalo en el desecador y pésalo.', 'Agrega el hidrato y pesa otra vez.', 'Calienta suave 10 minutos, moviendo el sólido, hasta que el azul pase a blanco grisáceo.', 'Enfría en el desecador y pesa.', 'Vuelve a calentar 5 minutos y pesa hasta que dos masas seguidas difieran menos de 0,005 g.', 'Agrega una gota de agua al sólido frío y observa.'],
      registro: { cols: ['Pesada', 'Masa (g)'], filas: [['Crisol vacío'], ['Crisol con hidrato'], ['Después del primer calentamiento'], ['Después del segundo'], ['Después del tercero']] },
      calculo: { campos: [['c', 'Crisol vacío', 'g', 25], ['h', 'Crisol con hidrato', 'g', 27.5], ['s', 'Crisol con sal seca', 'g', 26.6]], formula: '<i>x</i> = (<i>m</i><sub>agua</sub>/18,015)/(<i>m</i><sub>sal</sub>/159,6)', f(v) { const a = v.h - v.s, s = v.s - v.c; if (!(s > 0) || !(a >= 0)) throw new Error('Las masas deben ir de mayor a menor: con hidrato, con sal seca y vacío.'); const x = a / 18.015 / (s / 159.6); return [['Agua perdida', a, 'g', { d: 3 }], ['CuSO₄ anhidro', s, 'g', { d: 3 }], ['Moléculas de agua por CuSO₄', x, '', { principal: 1, d: 2 }], ['Agua en el hidrato', (100 * a) / (a + s), '%', { d: 1, nota: 'teórico para 5 H₂O: 36,1 %' }]]; } },
      analisis: ['¿Tu x sale mayor o menor que 5? Relaciónalo con el color final del sólido.', '¿Por qué el sólido blanco sirve para detectar agua en el etanol?', 'El calor que se siente al agregar la gota, ¿de dónde sale?'],
      errores: ['Pesar el crisol caliente: las corrientes de aire lo hacen parecer más liviano.', 'Dejar el sólido fuera del desecador: toma agua del aire.'], fuentes: ['chang', 'brown'],
    },
    fuentes: ['chang', 'brown', 'iupacPesos', 'standard'],
    escena: {
      cam: { az: 0.25, pol: 1.12, dist: 9.4, y: 1.0 }, mesa: true,
      crear(T3, g) { const o = { T: T3, g, k: '', fil: new THREE.Group() }; const b = T3.placa(6.6, 0.14, 4.4, '#24404B', { rug: 0.55, radio: 0.16 }); b.position.y = 0.07; g.add(b, o.fil, T3.sombra(4)); o.et = T3.etiqueta('', { alto: 0.52, fondo: true }); o.et.position.set(0, 2.85, -0.6); g.add(o.et); return o; },
      actualizar(o, r) {
        // Inventario de la molécula: una fila por elemento, un átomo por esfera. No pretende mostrar la estructura, que la fórmula no da.
        const f = r.hid ? r.f : r.fm; o.et.texto(T(f)); if (o.k === f) return; o.k = f; o.fil.clear(); const el = Object.entries(Q.analizar(f).el), n = Math.max(...el.map(([, c]) => Math.min(c, 24))), por = n > 12 ? 12 : Math.max(n, 6), filas = el.flatMap(([s, c]) => { const q = []; for (let i = 0; i < Math.min(c, 36); i += por) q.push([s, Math.min(por, Math.min(c, 36) - i), i ? 0 : c]); return q; }), dz = Math.min(0.95, 3.8 / filas.length), dx = Math.min(0.82, 5.0 / por), k = Math.min(1, Math.min(dz, dx) / 0.95);
        filas.forEach(([s, c, tot], j) => { const z = (j - (filas.length - 1) / 2) * dz; for (let i = 0; i < c; i++) { const a = o.T.atomo(s, k); a.position.set(-2.2 + i * dx, 0.14 + o.T.radio(s) * k, z); a.userData = { y: a.position.y, f: j * 0.7 + i * 0.35 }; o.fil.add(a); } if (tot) { const e = o.T.etiqueta(`${s} × ${tot}`, { alto: 0.34 }); e.position.set(-3.95, 0.42, z); o.fil.add(e); } });
      },
      animar(o, t) { o.fil.children.forEach((a) => { if (a.userData.y) a.position.y = a.userData.y + 0.03 * Math.max(0, Math.sin(t * 1.6 - a.userData.f)); }); },
    },
  });
})();
