/* Unidad 6. Equilibrio de solubilidad: Kps, solubilidad molar, efecto del ion común, actividad y predicción de precipitados. */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM, { num, util } = F, T = (f) => Q.formulaTexto(f);
  const SAL = Object.keys(D.KPS), ionTxt = (i) => T(i), io = (s) => Object.entries(D.KPS[s][1]);
  const COLOR = { AgCl: '#F4F6F7', AgBr: '#F3EBC4', AgI: '#F2E07A', Ag2CrO4: '#B3402A', PbI2: '#F2CF3B', 'Fe(OH)3': '#C9783A', 'Fe(OH)2': '#BFD9A8', 'Ni(OH)2': '#8DD39B', 'Cd(OH)2': '#F1EDE4' };
  QUIM.modulo({
    id: 'ksp', sim: 'Kps', grupo: 'general', unidad: 'U6', orden: 9.7, corto: 'Solubilidad y Kps', titulo: 'Equilibrio de solubilidad: Kps, ion común y precipitación',
    claves: 'producto de solubilidad precipitación ion común saturación sal poco soluble yeso cloruro de plata actividad mohr',
    idea: 'Un sólido iónico poco soluble se disuelve hasta que el producto de las actividades de sus iones iguala al Kps; cualquier ion que ya esté en la disolución desplaza ese equilibrio.',
    controles: [
      { id: 'sal', et: 'Sal poco soluble', tipo: 'lista', ini: 'AgCl', ops: SAL.map((s) => [s, `${T(s)} (Kps = ${util(D.KPS[s][0])})`]) },
      { id: 'cual', et: 'Ion común presente', tipo: 'lista', ini: 'anion', ops: [['ninguno', 'Ninguno (agua pura)'], ['cation', 'El catión de la sal'], ['anion', 'El anión de la sal']] },
      { id: 'c', et: 'Concentración del ion común', un: 'mol/L', min: 1e-6, max: 1, log: true, ini: 0.01, si: (p) => p.cual !== 'ninguno' },
      { id: 'act', et: 'Corregir con coeficientes de actividad (Davies)', tipo: 'si', ini: false },
      { id: 'c1', et: 'Mezcla: catión en la disolución 1', un: 'mol/L', min: 1e-7, max: 1, log: true, ini: 1e-3 },
      { id: 'c2', et: 'Mezcla: anión en la disolución 2', un: 'mol/L', min: 1e-7, max: 1, log: true, ini: 1e-3, ayuda: 'Se mezclan volúmenes iguales: cada concentración queda a la mitad.' },
    ],
    escenarios: [['AgCl en agua pura', { sal: 'AgCl', cual: 'ninguno' }], ['AgCl con NaCl 0,10 M', { sal: 'AgCl', cual: 'anion', c: 0.1 }], ['Cromato de plata (2 : 1)', { sal: 'Ag2CrO4', cual: 'ninguno' }], ['Fluoruro de calcio y actividad', { sal: 'CaF2', cual: 'ninguno', act: true }], ['Yeso con sulfato del agua', { sal: 'CaSO4·2H2O', cual: 'anion', c: 0.005 }], ['¿Precipita BaSO₄?', { sal: 'BaSO4', cual: 'ninguno', c1: 1e-4, c2: 1e-4 }], ['Hidróxido férrico', { sal: 'Fe(OH)3', cual: 'ninguno' }]],
    calcular(p) {
      const [K, ions] = D.KPS[p.sal], e = io(p.sal), [cat, nc] = e[0], [an, na] = e[1], prev = p.cual === 'cation' ? { [cat]: p.c } : p.cual === 'anion' ? { [an]: p.c } : {};
      const zc = Q.analizar(cat).carga, za = Q.analizar(an).carga, esp = p.cual !== 'ninguno' ? p.c * Math.abs(p.cual === 'cation' ? zc : za) : 0; // contraiones monovalentes del ion común
      const s0 = Q.solubilidadComun(p.sal); let s = Q.solubilidadComun(p.sal, prev), I = 0;
      if (p.act) for (let i = 0; i < 30; i++) { I = 0.5 * ((nc * s + (prev[cat] || 0)) * zc * zc + (na * s + (prev[an] || 0)) * za * za + esp); s = Q.solubilidadComun(p.sal, prev, I); }
      const M = Q.masaMolar(p.sal.split('·')[0]), Qm = Math.pow(p.c1 / 2, nc) * Math.pow(p.c2 / 2, na);
      // Precipitado al mezclar: se busca x tal que (c1/2 − nc·x)^nc·(c2/2 − na·x)^na = Kps.
      let x = 0; if (Qm > K) { const hi = Math.min(p.c1 / 2 / nc, p.c2 / 2 / na) * (1 - 1e-12); x = Q.biseccion((v) => nc * Math.log(Math.max(1e-300, p.c1 / 2 - nc * v)) + na * Math.log(Math.max(1e-300, p.c2 / 2 - na * v)) - Math.log(K), 0, hi, 200); }
      return { K, cat, an, nc, na, s0, s, I, M, Qm, prec: Qm > K, x, mgL: s * M * 1000, pK: -Math.log10(K), reduce: s0 / Math.max(s, 1e-300), prev };
    },
    resultados: (r, p) => [
      ['Solubilidad molar', r.s, 'mol/L', { principal: 1 }], ['Solubilidad en masa', r.mgL, 'mg/L', { principal: 1 }],
      ['Solubilidad en agua pura (ideal)', r.s0, 'mol/L'], ...(p.cual !== 'ninguno' ? [['El ion común la reduce', r.reduce, 'veces', { d: 1 }]] : []), ...(p.act ? [['Fuerza iónica', r.I, 'mol/L', { nota: 'la actividad aumenta la solubilidad' }]] : []),
      ['pKps', r.pK, '', { d: 2 }], [`[${ionTxt(r.cat)}] en el equilibrio`, r.s * r.nc + (r.prev[r.cat] || 0), 'mol/L'], [`[${ionTxt(r.an)}] en el equilibrio`, r.s * r.na + (r.prev[r.an] || 0), 'mol/L'],
      ['Mezcla: cociente iónico Q', r.Qm, '', { nota: r.prec ? 'Q > Kps: precipita' : 'Q < Kps: no precipita' }], ...(r.prec ? [['Precipitado formado por litro de mezcla', r.x * r.M * 1000, 'mg', { d: 2 }]] : []),
    ],
    revision: (r, p) => [
      { ok: null, t: `Para ${T(p.sal)}, Kps = ${r.nc > 1 ? r.nc + '^' + r.nc + '·' : ''}${r.na > 1 ? r.na + '^' + r.na + '·' : ''}s^${r.nc + r.na}${r.nc + r.na > 2 ? ': no se puede comparar la solubilidad de sales de distinta estequiometría mirando solo el Kps.' : '.'}` },
      ...(p.cual !== 'ninguno' ? [{ ok: true, t: `El ion común baja la solubilidad ${num(r.reduce, 1)} veces (principio de Le Châtelier).` }] : []),
      { ok: !r.prec, t: r.prec ? `Al mezclar, Q = ${util(r.Qm)} supera el Kps = ${util(r.K)}: se forma precipitado hasta que el producto iónico baja al Kps.` : `Al mezclar, Q = ${util(r.Qm)} no llega al Kps: la mezcla queda insaturada y no precipita.` },
    ],
    viendo: (r, p) => `En el fondo del vaso queda ${T(p.sal)} sólido en exceso; los iones disueltos se mueven en el líquido. A esta composición se disuelven ${util(r.s)} mol/L (${num(r.mgL, r.mgL < 1 ? 4 : 1)} mg/L)${p.cual !== 'ninguno' ? ', mucho menos que en agua pura por el ion común' : ''}.`,
    ojo: 'Un Kps menor no siempre significa menos solubilidad: el Ag₂CrO₄ (Kps 1,1·10⁻¹²) es más soluble que el AgCl (1,8·10⁻¹⁰) porque su Kps es el producto de tres iones. Hay que calcular s en cada caso.',
    modelo: (r, p) => [
      { t: 'Equilibrio de solubilidad', f: `${T(p.sal)}(s) ⇌ ${r.nc > 1 ? r.nc + ' ' : ''}${ionTxt(r.cat)}(ac) + ${r.na > 1 ? r.na + ' ' : ''}${ionTxt(r.an)}(ac)`, s: `<i>K</i><sub>ps</sub> = [${ionTxt(r.cat)}]<sup>${r.nc > 1 ? r.nc : ''}</sup>·[${ionTxt(r.an)}]<sup>${r.na > 1 ? r.na : ''}</sup> = ${util(r.K)}` },
      { t: 'Solubilidad en agua pura', f: '<i>s</i> = [<i>K</i><sub>ps</sub> ÷ (ν<sub>+</sub><sup>ν+</sup>·ν<sub>−</sub><sup>ν−</sup>)]<sup>1/(ν+ + ν−)</sup>', s: `(${util(r.K)} ÷ ${r.nc ** r.nc * r.na ** r.na})<sup>1/${r.nc + r.na}</sup> = <b>${util(r.s0)} mol/L</b>` },
      ...(p.cual !== 'ninguno' ? [{ t: 'Con ion común', f: `(${r.nc > 1 ? r.nc : ''}<i>s</i> + <i>c</i>)·(...) = <i>K</i><sub>ps</sub>, resuelto numéricamente`, s: `<i>c</i> = ${util(p.c)} mol/L → <i>s</i> = <b>${util(r.s)} mol/L</b>` }] : []),
      { t: 'Predicción de precipitado', f: '<i>Q</i> = [catión]<sup>ν+</sup>·[anión]<sup>ν−</sup> después de mezclar', s: `(${util(p.c1 / 2)})<sup>${r.nc}</sup> × (${util(p.c2 / 2)})<sup>${r.na}</sup> = ${util(r.Qm)} ${r.prec ? '>' : '<'} ${util(r.K)}` },
    ],
    grafica(r, p) {
      const pts = []; for (let lc = -7; lc <= 0; lc += 0.1) { const pr = p.cual === 'cation' ? { [r.cat]: 10 ** lc } : { [r.an]: 10 ** lc }; pts.push([lc, Math.log10(Q.solubilidadComun(p.sal, pr))]); }
      const L = SAL.map((s) => [s, Math.log10(Q.solubilidadComun(s) * Q.masaMolar(s.split('·')[0]) * 1000)]).sort((a, b) => b[1] - a[1]);
      return [
        { titulo: `Cada factor de 10 en el ion común baja la solubilidad un factor de 10^${num(p.cual === 'cation' ? 1 / r.nc : 1 / r.na, 2)} cuando domina`, ejeX: { et: `log [${p.cual === 'cation' ? ionTxt(r.cat) : ionTxt(r.an)}] añadido`, min: -7, max: 0 }, ejeY: { et: 'log s (mol/L)' }, series: [{ nombre: 'Solubilidad', color: 1, puntos: pts }], refs: [{ y: Math.log10(r.s0), et: 'en agua pura', izq: 1 }], puntos: p.cual !== 'ninguno' ? [{ x: Math.log10(p.c), y: Math.log10(r.s), et: util(r.s) }] : [] },
        { tipo: 'barras', titulo: 'Solubilidad en agua pura de las sales de la tabla (log mg/L)', cats: L.map(([s]) => F.plano(Q.formulaHTML(s.split('·')[0])).replace(/<[^>]+>/g, '')), ejeY: { et: 'log₁₀ de la solubilidad en mg/L' }, series: [{ nombre: 'log mg/L', valores: L.map(([, v]) => v), colores: L.map(([s]) => (s === p.sal ? 2 : 1)) }] },
      ];
    },
    niveles: 3,
    reto(z) {
      if (z.nivel === 1) { const s = z.de(['AgCl', 'AgBr', 'BaSO4', 'CaCO3', 'SrSO4', 'BaCO3']), x = Q.solubilidadComun(s); return { q: `El Kps del ${T(s)} es ${util(D.KPS[s][0])}. ¿Cuál es su solubilidad molar en agua pura?`, r: x, un: 'mol/L', e: `Para una sal 1 : 1, s = √Kps = √${util(D.KPS[s][0])} = ${util(x)} mol/L.` }; }
      if (z.nivel === 2) { const s = z.de(['CaF2', 'Ag2CrO4', 'PbI2', 'Mg(OH)2', 'PbCl2']), x = Q.solubilidadComun(s); return { q: `El Kps del ${T(s)} es ${util(D.KPS[s][0])}. ¿Cuál es su solubilidad molar en agua pura?`, r: x, un: 'mol/L', e: `Kps = 4s³ (una relación 1 : 2), así que s = (Kps/4)^(1/3) = ${util(x)} mol/L.` }; }
      const s = z.de(['AgCl', 'BaSO4', 'CaF2']), [, ions] = D.KPS[s], an = Object.keys(ions)[1], c = z.de([0.001, 0.01, 0.05, 0.1]), x = Q.solubilidadComun(s, { [an]: c }); return { q: `¿Cuál es la solubilidad molar del ${T(s)} en una disolución que ya tiene ${ionTxt(an)} ${util(c)} M? (Kps = ${util(D.KPS[s][0])})`, r: x, un: 'mol/L', e: `Como c ≫ s, ${ions[an] === 2 ? 's·c² ≈ Kps → s = Kps/c²' : 's·c ≈ Kps → s = Kps/c'} = ${util(x)} mol/L.` };
    },
    teoria: [
      { t: 'Producto de solubilidad', p: ['Cuando una sal poco soluble está en contacto con su disolución saturada, la velocidad con que se disuelve iguala a la de precipitación. Como la actividad del sólido puro es 1, la constante de ese equilibrio es el producto de las actividades de los iones elevadas a sus coeficientes: el producto de solubilidad Kps. Depende de la temperatura y, para hidróxidos y carbonatos, la solubilidad real también depende del pH.'], ec: 'M<sub>a</sub>X<sub>b</sub>(s) ⇌ <i>a</i>M<sup>b+</sup> + <i>b</i>X<sup>a−</sup>;   <i>K</i><sub>ps</sub> = [M]<sup><i>a</i></sup>[X]<sup><i>b</i></sup>' },
      { t: 'Solubilidad molar', p: ['Si s mol/L de sal se disuelven, las concentraciones de los iones son a·s y b·s, de modo que Kps = a<sup>a</sup>b<sup>b</sup>s<sup>a+b</sup>. La relación no es la misma para todas las sales, por eso solo se pueden comparar los Kps de sales con la misma estequiometría.'] },
      { t: 'Ion común y cociente iónico', p: ['Agregar uno de los iones desplaza el equilibrio hacia el sólido y baja la solubilidad. Para saber si una mezcla precipita se calcula el cociente iónico Q con las concentraciones después de mezclar: si Q > Kps hay sobresaturación y precipita hasta que Q = Kps; si Q < Kps, no precipita. La precipitación fraccionada aprovecha las diferencias de Kps, como en el método de Mohr, donde el Ag₂CrO₄ rojo aparece solo cuando ya precipitó casi todo el AgCl.'] },
      { t: 'Actividad y fuerza iónica', p: ['En una disolución con otros iones, cada ion queda rodeado por una atmósfera de carga opuesta y su actividad es menor que su concentración. Con los coeficientes de actividad de Davies, la solubilidad sale mayor que la calculada con concentraciones: es el efecto salino, contrario al del ion común.'], ec: 'log γ = −0,51·<i>z</i>²·[√<i>I</i>/(1 + √<i>I</i>) − 0,3<i>I</i>]' },
      { t: 'Solubilidad en el tratamiento de agua', p: ['El ablandamiento con cal precipita CaCO₃ y Mg(OH)₂; la remoción de hierro precipita Fe(OH)₃; el exceso de fluoruro se controla con la solubilidad del CaF₂; los metales pesados de los efluentes se precipitan como hidróxidos. Las incrustaciones de yeso (CaSO₄·2H₂O) y carbonato son el mismo equilibrio cuando no se quiere que ocurra.'] },
    ],
    supuestos: ['Kps a 25 °C del CRC Handbook. Sin la casilla de actividad, actividades iguales a las concentraciones.', 'No se consideran pares iónicos, complejos ni hidrólisis de los iones: para hidróxidos y carbonatos la solubilidad real depende del pH y es mayor (ver módulos de metales y de dureza).', 'En la mezcla se suponen volúmenes iguales y que precipita hasta alcanzar el equilibrio, sin sobresaturación metaestable.', 'La fuerza iónica con actividad se estima con los iones de la propia sal y del ion común.'],
    preguntas: [
      ['Ordena AgCl, Ag₂CrO₄ y AgI por solubilidad molar. ¿Coincide con el orden de sus Kps?', 'Solubilidad: Ag₂CrO₄ 6,5·10⁻⁵ > AgCl 1,3·10⁻⁵ > AgI 9,2·10⁻⁹ mol/L. No coincide: por Kps, el AgCl (1,8·10⁻¹⁰) queda por encima del Ag₂CrO₄ (1,1·10⁻¹²). Los Kps solo se comparan entre sales con la misma proporción de iones.'],
      ['¿Por qué el AgCl es más soluble en NaNO₃ 0,1 mol/L que en agua pura, pero mucho menos en NaCl 0,1 mol/L?', 'El NaNO₃ no comparte iones: sube la fuerza iónica, baja los coeficientes de actividad y la solubilidad crece un 28 %, hasta 1,7·10⁻⁵. El NaCl aporta Cl⁻ y baja la plata libre a 2,9·10⁻⁹ mol/L, miles de veces menos. La solubilidad real baja algo menos, porque parte de la plata forma AgCl₂⁻.'],
      ['En el método de Mohr, ¿qué [Ag⁺] hace aparecer el Ag₂CrO₄ si el cromato está a 5·10⁻³ mol/L, y cuánto cloruro queda sin precipitar?', '[Ag⁺] = √(1,12·10⁻¹² ÷ 5·10⁻³) = 1,5·10⁻⁵ mol/L. El cloruro que queda es 1,77·10⁻¹⁰ ÷ 1,5·10⁻⁵ = 1,2·10⁻⁵ mol/L, 0,4 mg/L: el rojo aparece justo cuando el cloruro se acabó.'],
      ['El yeso se disuelve en agua de pozo con 200 mg/L de sulfato. ¿Cuánto calcio puede haber antes de que precipite?', 'El sulfato está a 2,08·10⁻³ mol/L. Sin corregir por actividad, [Ca²⁺] = 3,14·10⁻⁵ ÷ 2,08·10⁻³ = 0,0151 mol/L, unos 600 mg/L; con actividades cabe bastante más. En un pozo común el yeso no precipita.'],
    ],
    quiz: [
      ['Si el producto de las concentraciones es mayor que el Kps', ['se forma precipitado', 'se disuelve más sólido', 'la solución está insaturada', 'el Kps aumenta hasta igualarlo'], 'La solución está sobresaturada y pierde iones hasta volver al Kps.'],
      ['El Kps del Mg(OH)₂ se escribe', ['[Mg²⁺][OH⁻]²', '[Mg²⁺][OH⁻]', '[Mg²⁺][2 OH⁻]²', '[Mg²⁺]²[OH⁻]'], 'Cada concentración va elevada a su coeficiente. El sólido no aparece.'],
      ['Al agregar Na₂SO₄ a una solución saturada de BaSO₄', ['precipita más BaSO₄', 'se disuelve más BaSO₄', 'el Kps disminuye', 'no pasa nada'], 'Es el efecto del ion común: más sulfato, menos bario disuelto.'],
      ['El CaCO₃ se disuelve mejor en agua ácida porque', ['el H⁺ consume el CO₃²⁻', 'el H⁺ aumenta el Kps', 'el calcio se reduce', 'el agua ácida pesa menos'], 'Al bajar el carbonato, el producto iónico queda por debajo del Kps y se disuelve más sólido.'],
      ['El Kps del AgCl es 1,8·10⁻¹⁰. Su solubilidad en agua pura es', ['1,3·10⁻⁵ mol/L', '1,8·10⁻¹⁰ mol/L', '9,0·10⁻¹¹ mol/L', '3,6·10⁻¹⁰ mol/L'], 'S² = Kps, así que S es la raíz cuadrada.'],
    ],
    resuelto: () => { const K = D.KPS.PbSO4[0], s = (-0.0005 + Math.sqrt(0.0005 ** 2 + 4 * K)) / 2; return { q: `Se mezclan 100 mL de Pb(NO₃)₂ 0,0030 mol/L con 100 mL de Na₂SO₄ 0,0040 mol/L. ¿Precipita PbSO₄ (Kps = ${util(K)})? ¿Cuánto plomo queda disuelto?`, pasos: [
      ['Diluir', 'El volumen se duplica.', '[Pb²⁺] = 0,0015;   [SO₄²⁻] = 0,0020 mol/L'], ['Comparar con el Kps', '', `0,0015 × 0,0020 = 3,0·10⁻⁶ > ${util(K)}: precipita`], ['Hacer reaccionar todo', 'Se gasta el plomo y sobra sulfato.', '[SO₄²⁻] = 0,0020 − 0,0015 = 0,0005 mol/L'], ['Redisolver un poco', 'Sea s la solubilidad en ese sulfato.', `<i>s</i>(0,0005 + <i>s</i>) = ${util(K)} → <i>s</i> = ${util(s)} mol/L`], ['Pasar a mg/L', '', `${util(s)} × 207.200 = ${num(s * 207200, 1)} mg/L`],
    ], r: `Precipita el ${num(100 * (1 - s / 0.0015), 0)} % del plomo y quedan ${num(s * 207200, 1)} mg/L, mil veces el límite de 0,01 mg/L para agua potable: con sulfato no alcanza.` }; },
    practica: {
      titulo: 'Kps del hidróxido de calcio', objetivo: 'Hallar el producto de solubilidad del Ca(OH)₂ titulando agua de cal saturada, y ver el efecto de la actividad.',
      materiales: ['Ca(OH)₂ sólido, 2 g', 'Agua hervida y fría, 250 mL', 'HCl 0,100 mol/L normalizado', 'Azul de bromotimol o fenolftaleína', 'Bureta, pipeta de 25 mL, embudo y papel de filtro'],
      seguridad: ['La cal irrita la piel, los ojos y los pulmones: gafas, guantes y sin levantar polvo.', 'El HCl 0,1 mol/L irrita los ojos.', 'Los residuos neutralizados van al desagüe.'],
      pasos: ['Agita 2 g de Ca(OH)₂ con 250 mL de agua hervida durante 10 minutos, en frasco tapado. Debe quedar sólido sin disolver.', 'Deja reposar, mide la temperatura y filtra rápido a un frasco seco.', 'Titula 25,00 mL del filtrado con HCl hasta el cambio de color.', 'Repite tres veces.', 'Prepara otra solución saturada en CaCl₂ 0,1 mol/L y titula: compara.'],
      registro: { cols: ['Ensayo', 'Disolvente', 'HCl gastado (mL)', '[OH⁻] (mol/L)'], filas: [['1', 'agua'], ['2', 'agua'], ['3', 'agua'], ['4', 'CaCl₂ 0,1 mol/L']] },
      calculo: { campos: [['V', 'Volumen de muestra', 'mL', 25], ['C', 'Concentración del HCl', 'mol/L', 0.1], ['v', 'HCl gastado', 'mL', 10]], formula: '<i>K</i><sub>ps</sub> = [Ca²⁺][OH⁻]² = ½[OH⁻]³', f(v) { const o = (v.C * v.v) / v.V; if (!(o > 0)) throw new Error('Los volúmenes y la concentración deben ser mayores que cero.'); const ca = o / 2, I = (4 * ca + o) / 2, k = ca * o * o, g = Q.gamma(2, Math.min(I, 0.5)) * Q.gamma(1, Math.min(I, 0.5)) ** 2; return [['[OH⁻]', o, 'mol/L', { cifras: 3 }], ['Solubilidad del Ca(OH)₂', ca * 74.093, 'g/L', { d: 2 }], ['Kps con concentraciones', util(k), ''], ['Fuerza iónica', I, 'mol/L', { cifras: 2 }], ['Kps con actividades (Davies)', util(k * g), '', { nota: 'valor de tabla: 5,0·10⁻⁶' }]]; } },
      analisis: ['¿Por qué el Kps con concentraciones sale varias veces mayor que el de tabla?', 'Parte del calcio forma CaOH⁺. ¿Hacia dónde corre eso el resultado?', '¿Qué pasó con la solubilidad en CaCl₂? Explícalo con el ion común.'],
      errores: ['Dejar el agua de cal al aire: toma CO₂ y se enturbia con CaCO₃.', 'Filtrar con sólido fino que pasa al filtrado.'], fuentes: ['harris', 'crc'],
    },
    fuentes: ['chang', 'harris', 'crc', 'davies', 'snoeyink'],
    escena: {
      cam: { az: 0.5, pol: 1.17, dist: 8.2, y: 1.25 },
      crear(T3, g) { const o = { T: T3, g }; o.v = T3.vaso({ r: 1.25, h: 2.5, color: '#CFE9F2', op: 0.32 }); o.v.nivel(0.82); g.add(o.v.g); o.sol = T3.lecho({ r: 1.17, color: '#F4F6F7', h: 0.2, rizo: 0.5, rug: 0.85 }); o.sol.position.y = 0.05; g.add(o.sol); o.cr = T3.enjambre({ n: 90, r: 0.045, color: '#F4F6F7', cil: { r: 1.08, h: 0.9 }, y0: 0.2, vel: 0.12, forma: 'cristal', rug: 0.35 }); o.a = T3.enjambre({ n: 110, r: 0.05, color: '#C9D2DA', cil: { r: 1.1, h: 1.7 }, y0: 0.25, vel: 0.5 }); o.b = T3.enjambre({ n: 110, r: 0.058, color: '#4CC36A', cil: { r: 1.1, h: 1.7 }, y0: 0.25, vel: 0.5 }); g.add(o.a.obj, o.b.obj, o.cr.obj); return o; },
      actualizar(o, r, p) { const k = Math.max(0, Math.min(1, (Math.log10(r.s) + 9) / 8)), c = COLOR[p.sal] || '#F4F6F7'; o.a.meta(4 + 100 * k * Math.min(1, r.nc / 2 + 0.5)); o.b.meta(4 + 100 * k * Math.min(1, r.na / 2 + 0.5)); o.sol.material.color.copy(o.T.col(c)); o.cr.color(c).meta(r.prec ? 85 : 18); o.sol.alto(0.1 + (r.prec ? 0.28 : 0.06)); },
      animar(o, t, dt) { o.a.mover(dt); o.b.mover(dt); o.cr.mover(dt, (P, U, a) => { U[a + 1] -= 0.05; }); },
    },
  });
})();
