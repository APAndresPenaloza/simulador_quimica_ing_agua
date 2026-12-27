/* Unidad 4. El mol: masa molar, número de Avogadro, y paso entre masa, moles, moléculas, átomos y volumen. */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM, { num, util, cien } = F, T = (f) => Q.formulaTexto(f), NA = D.CTE.NA;
  // nombre, estado, densidad g/cm³ (sólidos y líquidos), color
  const SUS = { H2O: ['agua', 'líquido', 0.997, '#7CC9E4'], NaCl: ['cloruro de sodio', 'sólido', 2.17, '#F4F6F7'], CaCO3: ['carbonato de calcio', 'sólido', 2.71, '#F4F1E6'], 'Al2(SO4)3·18H2O': ['sulfato de aluminio hidratado', 'sólido', 1.69, '#F1F4F5'], 'FeCl3·6H2O': ['cloruro férrico hidratado', 'sólido', 1.82, '#D9A23B'], 'Ca(ClO)2': ['hipoclorito de calcio', 'sólido', 2.35, '#F3F5EE'], KMnO4: ['permanganato de potasio', 'sólido', 2.70, '#5B2A6E'], 'CuSO4·5H2O': ['sulfato de cobre hidratado', 'sólido', 2.28, '#2F8FDE'], C6H12O6: ['glucosa', 'sólido', 1.54, '#F6F4EC'], C2H5OH: ['etanol', 'líquido', 0.787, '#DDEFF5'], Fe: ['hierro', 'sólido', 7.87, '#8A8F96'], Cl2: ['cloro', 'gas', 0, '#C9D94B'], CO2: ['dióxido de carbono', 'gas', 0, '#DDEFF5'], O2: ['oxígeno', 'gas', 0, '#CFE7F5'] };
  const partic = (f) => (['NaCl', 'CaCO3', 'Al2(SO4)3·18H2O', 'FeCl3·6H2O', 'Ca(ClO)2', 'KMnO4', 'CuSO4·5H2O'].includes(f) ? 'unidades fórmula' : f === 'Fe' ? 'átomos' : 'moléculas');
  QUIM.modulo({
    id: 'mol', sim: 'Nₐ', grupo: 'general', unidad: 'U4', orden: 5.8, corto: 'Mol y masa molar', titulo: 'El mol y la masa molar',
    claves: 'número de avogadro cantidad de sustancia átomos moléculas unidades fórmula peso molecular volumen molar',
    idea: 'El mol es una cuenta, como la docena, pero de 6,022·10²³ partículas. La masa molar dice cuánto pesa esa cuenta para cada sustancia, y así una balanza sirve para contar moléculas.',
    controles: [
      { id: 'f', et: 'Sustancia', tipo: 'lista', ini: 'H2O', ops: Object.entries(SUS).map(([k, x]) => [k, `${T(k)}, ${x[0]}`]) }, { id: 'm', et: 'Masa', un: 'g', min: 0.001, max: 1000, log: true, ini: 18 }, { id: 'c', et: 'Comparar con la misma masa de', tipo: 'lista', ini: 'NaCl', ops: Object.entries(SUS).map(([k, x]) => [k, `${T(k)}, ${x[0]}`]) },
      { id: 'T', et: 'Temperatura del gas', un: '°C', min: 0, max: 50, paso: 1, ini: 25, si: (p) => SUS[p.f][1] === 'gas' || SUS[p.c][1] === 'gas' },
    ],
    escenarios: [['Un mol de agua', { f: 'H2O', m: 18, c: 'NaCl' }], ['Una gota de agua', { f: 'H2O', m: 0.05, c: 'C2H5OH' }], ['Un bulto pequeño de alumbre', { f: 'Al2(SO4)3·18H2O', m: 666, c: 'FeCl3·6H2O' }], ['Un clavo de hierro', { f: 'Fe', m: 5, c: 'O2' }], ['Cloro gaseoso', { f: 'Cl2', m: 71, c: 'CO2', T: 25 }], ['Un grano de sal', { f: 'NaCl', m: 0.001, c: 'H2O' }]],
    calcular(p) {
      const M = Q.masaMolar(p.f), n = p.m / M, el = Q.analizar(p.f).el, at = Object.values(el).reduce((a, b) => a + b, 0), S = SUS[p.f], M2 = Q.masaMolar(p.c), V = S[1] === 'gas' ? (n * D.CTE.R * (p.T + 273.15)) / 101.325 * 1000 : p.m / S[2];
      return { M, n, el, at, S, N: n * NA, V, M2, n2: p.m / M2, una: M / NA, pct: Q.composicion(p.f) };
    },
    resultados: (r, p) => [
      ['Cantidad de sustancia', r.n, 'mol', { principal: 1, cifras: 4 }], [`Número de ${partic(p.f)}`, cien(r.N, 3), '', { principal: 1 }], ['Masa molar', r.M, 'g/mol', { d: 2 }], ['Átomos en total', cien(r.N * r.at, 3), '', { nota: `${r.at} por cada ${{ 'unidades fórmula': 'unidad fórmula', átomos: 'átomo', moléculas: 'molécula' }[partic(p.f)]}` }],
      ...Object.entries(r.el).map(([e, k]) => [`${D.ELEM[e].nombre} (${e})`, r.n * k, 'mol', { nota: `${util((p.m * r.pct[e]) / 100)} g, el ${num(r.pct[e], 1)} % de la masa` }]), [r.S[1] === 'gas' ? `Volumen a ${num(p.T, 0)} °C y 1 atm` : 'Volumen que ocupa', r.V, 'mL', { nota: r.S[1] === 'gas' ? 'gas ideal' : 'sólido compacto o líquido, sin aire' }], ['Masa de una sola partícula', cien(r.una, 3), 'g'], [`La misma masa de ${T(p.c)} tiene`, r.n2, 'mol'],
    ],
    revision: (r, p) => [
      { ok: null, t: r.n > r.n2 * 1.001 ? `En ${util(p.m)} g hay ${num(r.n / r.n2, 2)} veces más partículas de ${T(p.f)} que de ${T(p.c)}: a menor masa molar, más moles por gramo.` : r.n2 > r.n * 1.001 ? `En ${util(p.m)} g hay ${num(r.n2 / r.n, 2)} veces más partículas de ${T(p.c)} que de ${T(p.f)}.` : 'Las dos muestras tienen los mismos moles.' },
      { ok: null, t: partic(p.f) === 'unidades fórmula' ? `${T(p.f)} es un sólido iónico: se habla de unidades fórmula, no de moléculas.` : partic(p.f) === 'átomos' ? 'El hierro es un metal: un mol de Fe es un mol de átomos.' : `${T(p.f)} está formado por moléculas.` },
    ],
    viendo: (r, p) => `En la balanza hay ${util(p.m)} g de ${T(p.f)}: ${util(r.n)} mol, es decir, ${cien(r.N, 2)} ${partic(p.f)}. Arriba, una de ellas ampliada unos cien millones de veces.`,
    ojo: 'Pensar que un mol es una masa o un volumen fijo. Es un número de partículas: un mol de agua pesa 18 g y uno de permanganato, 158 g. Tampoco es lo mismo un mol de átomos de oxígeno (16 g) que uno de moléculas de O₂ (32 g).',
    modelo: (r, p) => [
      { t: 'Masa molar', f: '<i>M</i> = Σ <i>n</i><sub>i</sub>·<i>A</i><sub>i</sub>', s: `${Object.entries(r.el).map(([e, k]) => `${k} × ${num(D.ELEM[e].masa, 3)}`).join(' + ')} = <b>${num(r.M, 2)} g/mol</b>` }, { t: 'De masa a moles', f: '<i>n</i> = <i>m</i>/<i>M</i>', s: `${util(p.m, 5)} ÷ ${num(r.M, 2)} = <b>${util(r.n, 4)} mol</b>` }, { t: 'De moles a partículas', f: '<i>N</i> = <i>n</i>·<i>N</i><sub>A</sub>', s: `${util(r.n, 4)} × 6,022·10²³ = <b>${cien(r.N, 3)}</b>` },
      ...(r.S[1] === 'gas' ? [{ t: 'Volumen del gas', f: '<i>V</i> = <i>nRT</i>/<i>P</i>', s: `${util(r.n, 4)} × 8,314 × ${num(p.T + 273.15, 2)} ÷ 101,325 = ${util(r.V / 1000)} L` }] : []),
    ],
    grafica(r, p) { const l = ['H2O', 'NaCl', 'CaCO3', 'KMnO4', 'C6H12O6', 'CuSO4·5H2O', 'FeCl3·6H2O', 'Al2(SO4)3·18H2O'], q = l.includes(p.f) ? l : [p.f].concat(l); return [{ tipo: 'barras', titulo: 'Cuánto pesa un mol de cada sustancia', cats: q.map(T), ejeY: { et: 'Masa molar', un: 'g/mol', min: 0 }, series: [{ nombre: 'Masa molar', color: 1, colores: q.map((x) => (x === p.f ? 2 : 1)), valores: q.map((x) => Q.masaMolar(x)) }], destacar: q.indexOf(p.f) }, { titulo: 'Moles según la masa', ejeX: { et: 'Masa', un: 'g', min: 0, max: Math.max(1, p.m * 1.4) }, ejeY: { et: 'Cantidad', un: 'mol', min: 0 }, series: [p.f, p.c].filter((x, i, a) => a.indexOf(x) === i).map((x, i) => ({ nombre: T(x), color: i ? 3 : 1, puntos: [[0, 0], [Math.max(1, p.m * 1.4), Math.max(1, p.m * 1.4) / Q.masaMolar(x)]] })), puntos: [{ x: p.m, y: r.n, et: `${util(r.n)} mol` }] }]; },
    niveles: 3,
    reto(z) {
      const f = z.de(Object.keys(SUS)), M = Q.masaMolar(f), el = Q.analizar(f).el;
      if (z.nivel === 1) { const m = z.paso(5, 300, 5); return z.de([true, false]) ? { q: `¿Cuántos moles hay en ${num(m, 0)} g de ${T(f)}?`, r: m / M, un: 'mol', tol: 0.01, e: `M = ${num(M, 2)} g/mol; n = ${num(m, 0)} ÷ ${num(M, 2)} = ${util(m / M, 4)} mol.` } : { q: `¿Cuántos gramos pesan ${num(m / 100, 2)} mol de ${T(f)}?`, r: (m / 100) * M, un: 'g', tol: 0.01, e: `${num(m / 100, 2)} × ${num(M, 2)} = ${util((m / 100) * M, 4)} g.` }; }
      if (z.nivel === 2) { const e = z.de(Object.keys(el)), m = z.paso(1, 100, 1), N = (m / M) * el[e] * 6.02214; return { q: `¿Cuántos átomos de ${D.ELEM[e].nombre} hay en ${num(m, 0)} g de ${T(f)}? Da la respuesta multiplicada por 10⁻²³.`, r: N, un: '× 10²³', tol: 0.015, e: `${num(m, 0)} ÷ ${num(M, 2)} = ${util(m / M, 4)} mol; × ${el[e]} × 6,022·10²³ = ${num(N, 3)}·10²³ átomos.` }; }
      const a = 543.102, rho = 2.329; if (z.de([true, false])) return { q: `Un cristal de silicio tiene 8 átomos por celda cúbica de ${num(a, 1)} pm de arista y densidad ${num(rho, 3)} g/cm³ (M = 28,086 g/mol). ¿Qué número de Avogadro resulta? Da el valor multiplicado por 10⁻²³.`, r: (8 * 28.086) / (rho * (a * 1e-10) ** 3) / 1e23, un: '× 10²³', tol: 0.005, e: `N<sub>A</sub> = 8M/(ρa³) = 8 × 28,086 ÷ (2,329 × (5,431·10⁻⁸ cm)³) = 6,02·10²³ mol⁻¹.` };
      const d = z.de([10, 15, 25, 30, 50]), Q1 = z.de([5, 10, 20, 40]), al = (d * Q1 * 0.0864 * 2 * 26.982) / Q.masaMolar('Al2(SO4)3·18H2O'); return { q: `Una planta dosifica ${d} mg/L de Al₂(SO₄)₃·18H₂O (M = 666,4 g/mol) a ${Q1} L/s. ¿Cuántos kilogramos de aluminio agrega por día?`, r: al, un: 'kg/d', tol: 0.015, e: `Producto: ${d} × ${Q1} × 0,0864 = ${num(d * Q1 * 0.0864, 1)} kg/d. Aluminio: 2 × 26,98 ÷ 666,4 = 8,10 %. Al = ${util(al)} kg/d.` };
    },
    teoria: [
      { t: 'Qué es un mol', p: ['Desde 2019 el mol se define con un número exacto: 6,02214076·10²³ entidades. Hay que decir cuáles: átomos, moléculas, iones, electrones. Antes se definía como los átomos que hay en 12 g de carbono-12; el cambio no altera ningún cálculo de laboratorio.'], ec: '<i>N</i><sub>A</sub> = 6,02214076·10²³ mol⁻¹' },
      { t: 'Masa molar', p: ['La masa de un mol en gramos tiene el mismo número que la masa de la partícula en unidades de masa atómica: una molécula de agua pesa 18,015 u y un mol, 18,015 g. Se suma la masa de cada átomo por las veces que aparece, sin olvidar los paréntesis ni el agua de hidratación. Las masas atómicas son promedios de los isótopos naturales.'], ec: '<i>M</i> = Σ<i>n</i><sub>i</sub>·<i>A</i><sub>i</sub>;   <i>n</i> = <i>m</i>/<i>M</i>' },
      { t: 'Contar pesando', p: ['Un vaso con 200 mL de agua tiene 11 moles: 6,7·10²⁴ moléculas. Si se contaran a un millón por segundo, harían falta doscientos mil millones de años. La balanza cuenta de una vez, siempre que se conozca la masa molar.'] },
      { t: 'Volumen molar de los gases', p: ['A igual temperatura y presión, un mol de cualquier gas ideal ocupa lo mismo: 22,41 L a 0 °C y 1 atm, o 24,47 L a 25 °C. Para sólidos y líquidos no hay un volumen común: depende de la densidad de cada uno.'], ec: '<i>V</i><sub>m</sub> = <i>RT</i>/<i>P</i>' },
      { t: 'Cómo se midió el número de Avogadro', p: ['Perrin lo obtuvo entre 1908 y 1913 observando granos suspendidos en agua, y recibió el Nobel por ello. Después se usó la electrólisis (F ÷ e) y, para la definición actual, una esfera de silicio casi perfecta: con rayos X se mide la celda del cristal y se cuenta cuántos átomos caben.'], ec: '<i>N</i><sub>A</sub> = 8<i>M</i>/(<i>ρa</i>³)', d: 'a, arista de la celda cúbica del silicio, 543,1 pm; 8 átomos por celda.' },
      { t: 'El mol en el agua', p: ['Los análisis dan mg/L, pero las reacciones van mol a mol. 50 mg/L de Ca²⁺ son 1,25 mmol/L; 50 mg/L de Mg²⁺ son 2,06 mmol/L y consumen más cal. Por eso la dureza se expresa como mg/L de CaCO₃: es una forma de contar iones y no de pesarlos. Con los hidratos hay que leer la etiqueta: el alumbre comercial tiene solo 8,1 % de aluminio.'] },
    ],
    supuestos: ['Sustancias puras y con la fórmula indicada: un producto comercial trae humedad e impurezas.', 'Densidades a 25 °C del sólido compacto; en polvo ocupa más por el aire entre los granos.', 'Los gases se tratan como ideales a 1 atm.', 'En la escena, la partícula ampliada no está a la misma escala que la muestra.'],
    preguntas: [
      ['¿Dónde hay más átomos, en 10 g de hierro o en 10 g de agua?', 'En el agua. 10 ÷ 55,85 = 0,179 mol de átomos de Fe; 10 ÷ 18,015 = 0,555 mol de moléculas, con 3 átomos cada una: 1,67 mol de átomos, nueve veces más.'],
      ['¿Por qué la masa atómica del cloro es 35,45 si ningún átomo de cloro pesa eso?', 'Es el promedio ponderado de los isótopos: 75,8 % de ³⁵Cl y 24,2 % de ³⁷Cl.'],
      ['Una dosis de 20 mg/L de coagulante férrico, ¿es mayor o menor si se expresa como Fe?', 'Menor en número. Si es FeCl₃ (162,2 g/mol), 20 mg/L equivalen a 6,9 mg/L de Fe. Comparar dos coagulantes exige pasar los dos a mmol/L de metal.'],
      ['¿Es cierto que en cada bocanada respiramos alguna molécula del último aliento de una persona que vivió hace 2.000 años?', 'En promedio, sí. La atmósfera tiene unos 1,8·10²⁰ mol de gas y un aliento de 0,5 L unos 0,02 mol, es decir, 1,2·10²² moléculas. Ya mezcladas, en cada bocanada nuestra hay en promedio una: 0,02² × 6·10²³ ÷ 1,8·10²⁰ ≈ 1.'],
    ],
    quiz: [
      ['Un mol de O₂ y un mol de CO₂ tienen el mismo número de', ['moléculas', 'átomos', 'gramos', 'electrones'], 'Un mol de moléculas en ambos casos. El O₂ tiene 2 moles de átomos y el CO₂, 3.'],
      ['La masa molar del Ca(HCO₃)₂ es', ['162,1 g/mol', '101,1 g/mol', '100,1 g/mol', '84,0 g/mol'], '40,08 + 2 × (1,008 + 12,011 + 3 × 15,999) = 162,1. El subíndice 2 afecta a todo el paréntesis.'],
      ['¿Cuántos moles de iones hay en 1 mol de Al₂(SO₄)₃?', ['5', '2', '3', '17'], 'Dos de Al³⁺ y tres de SO₄²⁻. Los 17 son átomos.'],
      ['A 25 °C y 1 atm, 2 g de H₂ y 32 g de O₂', ['ocupan el mismo volumen', 'tienen la misma densidad', 'tienen la misma masa', 'tienen distinto número de moléculas'], 'Los dos son 1 mol de gas: unos 24,5 L.'],
      ['Si se duplica la masa de una muestra de NaCl, su masa molar', ['no cambia', 'se duplica', 'baja a la mitad', 'depende del volumen'], 'La masa molar es una propiedad de la sustancia; lo que se duplica es el número de moles.'],
    ],
    resuelto: () => { const M = Q.masaMolar('Al2(SO4)3·18H2O'), n = 25000 / M; return { q: 'Un bulto trae 25 kg de sulfato de aluminio, Al₂(SO₄)₃·18H₂O. ¿Cuántos moles son, cuántos kilogramos de aluminio contiene y cuántas unidades fórmula?', pasos: [
      ['Masa molar', 'Se incluyen las 18 moléculas de agua.', `2 × 26,982 + 3 × (32,06 + 4 × 15,999) + 18 × 18,015 = ${num(M, 1)} g/mol`], ['Moles', '', `25.000 ÷ ${num(M, 1)} = ${num(n, 1)} mol`], ['Aluminio', 'Cada mol de sal tiene dos moles de Al.', `2 × ${num(n, 1)} × 26,982 = ${num(2 * n * 26.982, 0)} g`], ['Unidades fórmula', '', `${num(n, 1)} × 6,022·10²³ = ${cien(n * NA, 2)}`],
    ], r: `${num(n, 1)} mol, ${num((2 * n * 26.982) / 1000, 2)} kg de aluminio (8,1 % del bulto) y ${cien(n * NA, 2)} unidades fórmula.` }; },
    fuentes: ['chang', 'brown', 'iupacPesos', 'codata'],
    casos: [{ que: 'Número de Avogadro con la celda del silicio (10²³ mol⁻¹)', calc: () => (8 * 28.0855) / (2.329 * (543.102e-10) ** 3) / 1e23, ref: 6.022, tol: 0.003, fuente: 'CODATA' }],
    escena: {
      cam: { az: 0.3, pol: 1.2, dist: 10.2, y: 1.75 },
      crear(X, g) { const o = { T: X, g }; o.b = X.balanza({ w: 3 }); g.add(o.b.g); o.mu = new THREE.Group(); o.mu.position.set(0, o.b.y, o.b.z); g.add(o.mu); o.mo = new THREE.Group(); o.mo.position.set(0, 4.05, 0); g.add(o.mo); o.et = X.etiqueta('', { alto: 0.4, fondo: true }); o.et.position.set(0, 2.72, 0.4); g.add(o.et); return o; },
      actualizar(o, r, p) {
        const X = o.T; o.b.texto(util(p.m, 4), 'g'); o.et.texto(`${util(r.n)} mol`); if (o.f !== p.f) { o.f = p.f; o.mo.clear(); o.mo.add(X.racimo(p.f, p.f.length > 9 ? 0.5 : 0.72)); }
        const k = `${p.f}${p.m}${p.T}`; if (o.k === k) return; o.k = k; o.mu.clear(); const V = r.V, col = r.S[3];
        if (r.S[1] === 'líquido') { const v = X.vaso({ r: 0.72, h: 1.5, color: col, op: 0.5, max: 0, marcas: 4 }); v.nivel(Math.min(1, 0.03 + 0.95 * Math.cbrt(V / 1000))); o.mu.add(v.g); }
        else if (r.S[1] === 'gas') { const R = Math.min(1.05, 0.2 + 0.85 * Math.cbrt(V / 100000)); const b = X.esfera(R, col, { op: 0.5, rug: 0.1, acabado: 'liquido' }); b.position.y = R + 0.06; o.mu.add(b, X.barra([0, 0, 0], [0, 0.08, 0], 0.05, '#E9EEF0')); }
        else { const R = Math.min(0.86, 0.08 + 0.78 * Math.cbrt(V / 420)), metal = p.f === 'Fe'; if (metal) { const c = X.cilindro(R * 0.62, R * 0.62, R * 1.1, col, { met: 0.85, rug: 0.32 }); c.position.y = R * 0.55; o.mu.add(c); } else { const pl = X.cilindro(0.88, 0.78, 0.07, '#F7F9F9', { rug: 0.5 }); pl.position.y = 0.035; const m = new THREE.Mesh(new THREE.ConeGeometry(R, R * 0.72, 40, 6), X.mat(col, { rug: 0.92 })), a = m.geometry.attributes.position, z = X.azarFijo(4); for (let i = 0; i < a.count; i++) if (a.getY(i) < R * 0.34) { const q = 1 + (z() - 0.5) * 0.12; a.setX(i, a.getX(i) * q); a.setZ(i, a.getZ(i) * q); } m.geometry.computeVertexNormals(); m.position.y = 0.07 + R * 0.36; o.mu.add(pl, m); } }
      },
      animar(o, t) { o.mo.rotation.y = t * 0.5; o.mo.position.y = 4.05 + 0.05 * Math.sin(t * 1.3); },
    },
  });
})();
