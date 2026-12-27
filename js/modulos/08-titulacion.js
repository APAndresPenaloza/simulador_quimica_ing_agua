/* Unidad 6. pH, titulación e indicadores. */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM, { num, util } = F, T = Q.formulaTexto, IN = D.INDICADORES;
  // Especies que hay en el matraz, de la más protonada a la menos.
  const ESP = { CH3COOH: ['CH₃COOH', 'CH₃COO⁻'], H2SO4: ['HSO₄⁻', 'SO₄²⁻'], H3PO4: ['H₃PO₄', 'H₂PO₄⁻', 'HPO₄²⁻', 'PO₄³⁻'], 'NH4+': ['NH₄⁺', 'NH₃'], NH3: ['NH₄⁺', 'NH₃'], NaHCO3: ['CO₂ disuelto', 'HCO₃⁻', 'CO₃²⁻'], Na2CO3: ['CO₂ disuelto', 'HCO₃⁻', 'CO₃²⁻'] };
  const M = ['HCl', 'CH3COOH', 'H2SO4', 'H3PO4', 'NH4+', 'NaOH', 'NH3', 'NaHCO3', 'Na2CO3'], dato = (k) => D.ACIDOS[k] || D.BASES[k];
  const colorInd = (id, pH) => { const i = IN[id]; return [QUIM.mezcla ? QUIM.mezcla(i.acido, i.base, Math.max(0, Math.min(1, (pH - i.min) / (i.max - i.min)))) : i.acido, (pH - i.min) / (i.max - i.min)]; };
  QUIM.modulo({
    id: 'titulacion', sim: 'pH', grupo: 'general', unidad: 'U6', orden: 8, corto: 'pH y titulación', titulo: 'pH y titulación',
    claves: 'titulación neutralización volumetría indicador fenolftaleína punto de equivalencia curva bureta ácido base henderson hasselbalch',
    idea: 'El pH sale de resolver juntos los equilibrios ácido-base, el balance de masa y el balance de carga. En una titulación el pH cambia poco donde hay amortiguación y salta cerca del punto de equivalencia, donde los moles de titulante igualan a los del analito; el indicador debe virar dentro de ese salto.',
    controles: [
      { id: 's', et: 'Muestra en el matraz', tipo: 'lista', ini: 'CH3COOH', ops: M.map((k) => [k, `${T(dato(k).f)}, ${dato(k).nombre}`]) },
      { id: 'C', et: 'Concentración de la muestra', un: 'mol/L', min: 0.0005, max: 1, log: true, ini: 0.1 },
      { id: 'Va', et: 'Volumen de la muestra', un: 'mL', min: 10, max: 100, paso: 5, ini: 25 },
      { id: 'Ct', et: 'Concentración en la bureta', un: 'mol/L', min: 0.005, max: 1, log: true, ini: 0.1 },
      { id: 'V', et: 'Volumen agregado', un: 'mL', min: 0, max: 60, paso: 0.1, ini: 12.5 },
      { id: 'ind', et: 'Indicador', tipo: 'lista', ini: 'fenolftaleina', ops: Object.entries(IN).map(([k, v]) => [k, `${v.nombre} (${num(v.min, 1)} a ${num(v.max, 1)})`]) },
    ],
    escenarios: [['Vinagre con soda cáustica', { s: 'CH3COOH', C: 0.1, Va: 25, Ct: 0.1, V: 12.5, ind: 'fenolftaleina' }], ['Ácido y base fuertes', { s: 'HCl', C: 0.1, Va: 25, Ct: 0.1, V: 24.9, ind: 'bromotimol' }], ['Medir alcalinidad', { s: 'NaHCO3', C: 0.002, Va: 100, Ct: 0.02, V: 10, ind: 'verde' }], ['Dos saltos: Na₂CO₃', { s: 'Na2CO3', C: 0.1, Va: 25, Ct: 0.1, V: 25, ind: 'fenolftaleina' }]],
    calcular(p) {
      const d = dato(p.s), base = p.s in D.BASES, Veq = Q.volumenEquivalencia(p.s, p.C, p.Va, p.Ct), f = (v) => Q.pHtitulacion(p.s, p.C, p.Va, p.Ct, v), pH = f(p.V), i = IN[p.ind];
      const saltos = d.n > 1 && d.pKa && d.pKa.length > 1 ? Array.from({ length: d.n }, (_, k) => (Veq * (k + 1)) / d.n) : [Veq];
      // El indicador sirve si su viraje cae casi entero entre el pH del 98,5 % y el del 101,5 % de ese volumen, o si termina de virar justo en una equivalencia intermedia.
      const cerca = saltos.map((s) => { const x = f(s * 0.985), y = f(s * 1.015), lo = Math.min(x, y), hi = Math.max(x, y); const salto = hi - lo > 0.35 && i.max > lo && i.min < hi && i.max <= hi + 0.7 && i.min >= lo - 0.7, justo = saltos.length > 1 && Math.abs((base ? i.min : i.max) - f(s)) <= 0.4; return { s, lo, hi, pH: f(s), salto, sirve: salto || justo }; }), en = cerca.findIndex((x) => x.sirve), ya = saltos.findIndex((s) => Math.abs(p.V - s) <= s * 0.002);
      const fr = d.pKa ? Q.fracciones(d.pKa, pH).map((x, k) => [ESP[p.s][k], x]).sort((x, y) => y[1] - x[1]) : null;
      return { d, base, Veq, pH, pHeq: f(Veq), pH0: f(0), f, i, cerca, en, ya, fr, saltos, pas: p.V > Veq * 1.002 ? 'pasada' : p.V < Veq * 0.998 ? 'falta' : 'equivalencia', titulante: base ? 'HCl' : 'NaOH' };
    },
    pH: (r) => r.pH,
    resultados: (r, p) => [
      ['pH', num(r.pH, 2), '', { principal: 1 }], ['Se gastan en la equivalencia', r.Veq, 'mL', { principal: 1 }], ['En la bureta', T(r.titulante), ''], ['pH al comenzar', num(r.pH0, 2), ''], ['pH en la equivalencia', num(r.pHeq, 2), ''],
      ['[H⁺]', 10 ** -r.pH, 'mol/L'], ...(r.fr ? [['En el matraz', r.fr.slice(0, 2).filter((x) => x[1] > 0.005).map((x) => `${x[0]} ${num(x[1] * 100, 0)} %`).join(', '), '']] : []), ['Color del indicador', r.pH <= r.i.min ? r.i.a : r.pH >= r.i.max ? r.i.b : `entre ${r.i.a} y ${r.i.b}`, ''], ...(['NaHCO3', 'Na2CO3'].includes(p.s) ? [['Alcalinidad de la muestra', p.C * r.d.n * 1000 * Q.EQ, 'mg/L CaCO₃']] : []),
    ],
    revision(r, p) { const k = r.en >= 0 ? r.cerca[r.en] : r.cerca[r.cerca.length - 1], cual = r.saltos.length > 1 ? (r.en >= 0 ? ` de la ${r.en + 1}.ª equivalencia` : ' de ninguna equivalencia') : '', int = `pH ${num(k.lo, 1)} a ${num(k.hi, 1)}`; return [{ ok: r.en >= 0, t: r.en >= 0 && !k.salto ? `${r.i.nombre} termina de virar justo en la ${r.en + 1}.ª equivalencia (pH ${num(k.pH, 1)}): sirve, aunque el cambio de color es gradual.` : r.en >= 0 ? `${r.i.nombre} vira dentro del salto${cual} (${int}): sirve para ver ese punto.` : `${r.i.nombre} no vira dentro del salto${cual} (${int}): señalaría el final antes o después de tiempo.` }, { ok: r.ya >= 0 ? true : null, t: r.ya >= 0 ? (r.saltos.length > 1 ? `Estás en la ${r.ya + 1}.ª equivalencia.` : 'Estás en la equivalencia.') : r.pas === 'falta' ? `Faltan ${util(r.Veq - p.V)} mL para la ${r.saltos.length > 1 ? 'última ' : ''}equivalencia.` : `Te pasaste ${util(p.V - r.Veq)} mL.` }]; },
    viendo: (r, p) => `La bureta ya dejó caer ${num(p.V, 1)} mL de ${T(r.titulante)}. ${r.pas === 'pasada' ? `Sobra ${T(r.titulante)} y manda en el pH.` : r.fr ? (r.fr[1][1] > 0.08 ? `En el matraz conviven ${r.fr[0][0]} (${num(r.fr[0][1] * 100, 0)} %) y ${r.fr[1][0]} (${num(r.fr[1][1] * 100, 0)} %): es un amortiguador y el pH cambia poco.` : `En el matraz casi todo es ${r.fr[0][0]}: aquí el pH cambia con pocas gotas.`) : r.pas === 'falta' ? `Todavía queda ${T(r.d.f)} sin neutralizar.` : 'El ácido y la base se gastaron por completo: solo quedan agua y sal.'}`,
    ojo: 'En la equivalencia el pH solo es 7 si el ácido y la base son fuertes. Con ácido acético 0,1 mol/L titulado con NaOH 0,1 mol/L queda cerca de 8,7, y con amoníaco titulado con HCl, cerca de 5,3.',
    modelo(r, p) {
      const V = p.Va + p.V, k = r.d.pKa, eq = [{ t: 'Punto de equivalencia', f: '<i>V</i><sub>eq</sub> = <i>n</i>·<i>C</i>·<i>V</i><sub>a</sub> ÷ <i>C</i><sub>t</sub>', s: `${r.d.n} × ${util(p.C, 4)} × ${num(p.Va, 0)} ÷ ${util(p.Ct, 4)} = <b>${util(r.Veq, 4)} mL</b>` }];
      eq.push({ t: 'Balance de cargas (se resuelve para el pH)', f: '[H⁺] + Σ cationes = [OH⁻] + Σ aniones', s: `En ${num(V, 1)} mL de mezcla: [H⁺] = ${util(10 ** -r.pH)} y [OH⁻] = ${util(10 ** (r.pH - 14))} mol/L → <b>pH ${num(r.pH, 2)}</b>` });
      if (k && k.length === 1 && r.pas === 'falta' && p.V > r.Veq * 0.05) { const x = p.V / r.Veq, q = r.base ? (1 - x) / x : x / (1 - x); eq.push({ t: 'Atajo en la zona amortiguada (Henderson-Hasselbalch)', f: 'pH = p<i>K</i><sub>a</sub> + log([base] ÷ [ácido])', s: `${num(k[0], 2)} + log(${util(q)}) = ${num(k[0] + Math.log10(q), 2)}` }); }
      return eq;
    },
    grafica(r, p) {
      const vm = Math.max(10, Math.min(60, Math.max(r.Veq * 1.6, p.V * 1.05))), pts = []; for (let i = 0; i <= 240; i++) pts.push([(vm * i) / 240, 0]); r.saltos.forEach((s) => [-1, -0.3, -0.1, -0.03, 0, 0.03, 0.1, 0.3, 1].forEach((d) => { const v = s * (1 + d / 100); if (v > 0 && v < vm) pts.push([v, 0]); }));
      return { titulo: r.Veq > 60 ? 'La bureta no alcanza: usa un titulante más concentrado' : 'Curva de titulación', ejeX: { et: `${T(r.titulante)} agregado`, un: 'mL', min: 0, max: vm }, ejeY: { et: 'pH', min: 0, max: 14 }, bandas: [{ y0: r.i.min, y1: r.i.max, tono: 'gris', et: `viraje: ${r.i.nombre.toLowerCase()}` }], series: [{ nombre: 'pH', color: 1, puntos: pts.map(([v]) => [v, r.f(v)]).sort((a, b) => a[0] - b[0]) }], refs: r.saltos.map((s, i) => ({ x: s, et: r.saltos.length > 1 ? `${i + 1}.ª equivalencia` : 'equivalencia', fila: 0 })), puntos: [{ x: p.V, y: r.pH, et: `pH ${num(r.pH, 2)}` }] };
    },
    niveles: 3,
    reto(z) {
      if (z.nivel === 2) { const C = z.de([0.001, 0.005, 0.01, 0.05, 0.1, 0.2]), pKa = D.ACIDOS.CH3COOH.pKa[0], Ka = 10 ** -pKa, h = (-Ka + Math.sqrt(Ka * Ka + 4 * Ka * C)) / 2, pH = -Math.log10(h); return { q: `¿Cuál es el pH de una solución de ácido acético ${util(C)} mol/L a 25 °C (pK<sub>a</sub> = ${num(pKa, 2)})? Resuelve sin aproximar.`, r: pH, un: '', tol: 0, abs: 0.02, e: `K<sub>a</sub> = x²/(C − x) → x = [−K<sub>a</sub> + √(K<sub>a</sub>² + 4K<sub>a</sub>C)]/2 = ${util(h, 3)} mol/L; pH = ${num(pH, 2)}. Se disocia el ${num((100 * h) / C, 1)} % del ácido.` }; }
      if (z.nivel === 3) { const C = z.paso(0.05, 0.2, 0.05), V = z.de([20, 25, 50]), b = z.de([0.1, 0.2]), pKa = D.ACIDOS.CH3COOH.pKa[0], Ve = (C * V) / b, Ca = (C * V) / (V + Ve), Kb = 1e-14 / 10 ** -pKa, oh = (-Kb + Math.sqrt(Kb * Kb + 4 * Kb * Ca)) / 2, pH = 14 + Math.log10(oh); return { q: `Se titulan ${V} mL de ácido acético ${util(C)} mol/L con NaOH ${util(b)} mol/L. ¿Cuál es el pH en el punto de equivalencia (pK<sub>a</sub> = ${num(pKa, 2)}, 25 °C)?`, r: pH, un: '', tol: 0, abs: 0.03, e: `V<sub>eq</sub> = ${util(C)} × ${V} ÷ ${util(b)} = ${util(Ve, 4)} mL; [CH₃COO⁻] = ${util(C * V, 4)} mmol ÷ ${util(V + Ve, 4)} mL = ${util(Ca, 4)} mol/L. K<sub>b</sub> = K<sub>w</sub>/K<sub>a</sub> = ${util(Kb, 3)}; [OH⁻] = ${util(oh, 3)} mol/L; pH = 14 − pOH = ${num(pH, 2)}. Es básico porque el acetato se hidroliza.` }; }
      const t = z.ent(0, 2);
      if (t === 0) { const k = z.de(['HCl', 'H2SO4', 'CH3COOH']), n = dato(k).n, C = z.paso(0.05, 0.3, 0.05), V = z.de([10, 20, 25, 50]), b = z.de([0.1, 0.2, 0.25]), v = (n * C * V) / b; return { q: `¿Cuántos mL de NaOH ${util(b)} mol/L neutralizan ${V} mL de ${T(dato(k).f)} ${util(C)} mol/L?`, r: v, un: 'mL', e: `V = ${n} × ${util(C)} × ${V} ÷ ${util(b)} = ${util(v, 4)} mL.${n > 1 ? ' Son dos protones por molécula.' : ''}` }; }
      if (t === 1) { const C = z.de([0.001, 0.002, 0.005, 0.01, 0.02, 0.05]), b = z.ent(0, 1), pH = b ? 14 + Math.log10(C) : -Math.log10(C); return { q: `¿Cuál es el pH de ${b ? 'NaOH' : 'HCl'} ${util(C)} mol/L a 25 °C?`, r: pH, un: '', tol: 0, abs: 0.03, e: b ? `pOH = −log(${util(C)}) = ${num(-Math.log10(C), 2)}; pH = 14 − pOH = ${num(pH, 2)}.` : `pH = −log(${util(C)}) = ${num(pH, 2)}.` }; }
      const v = z.paso(4, 18, 0.5), alc = (v * 0.02 * 1000 * Q.EQ) / 100; return { q: `Para titular 100 mL de agua hasta pH 4,5 se gastaron ${num(v, 1)} mL de H₂SO₄ 0,02 eq/L. ¿Cuál es la alcalinidad total en mg/L de CaCO₃?`, r: alc, un: 'mg/L', e: `${num(v, 1)} mL × 0,02 meq/mL = ${num(v * 0.02, 2)} meq en 0,1 L = ${num(v * 0.2, 1)} meq/L; × 50 mg/meq = ${num(alc, 0)} mg/L.` };
    },
    teoria: [
      { t: 'Ácidos y bases de Brønsted-Lowry', p: ['Un ácido dona protones y una base los acepta; al hacerlo cada uno se convierte en su par conjugado. El agua es anfótera y se autoioniza. El pH es el logaritmo negativo de la actividad del ion hidrógeno; K<sub>w</sub> cambia con la temperatura (pK<sub>w</sub> = 14,94 a 0 °C y 13,26 a 50 °C), así que el agua pura caliente tiene pH menor que 7 sin ser ácida.'], ec: '<i>K</i><sub>w</sub> = [H⁺][OH⁻] = 1,0·10⁻¹⁴ (25 °C)' },
      { t: 'Ácidos débiles y polipróticos', p: ['Un ácido débil se disocia en parte según su K<sub>a</sub>. Para una solución de concentración C, el balance da una ecuación cuadrática; la aproximación [H⁺] ≈ √(K<sub>a</sub>C) solo vale si la disociación es menor que un 5 %. Los ácidos polipróticos tienen una constante por protón: H₃PO₄ (pK<sub>a</sub> 2,16; 7,21; 12,32) o el sistema carbonato (6,35 y 10,33).'], ec: '[H⁺] = (−<i>K</i><sub>a</sub> + √(<i>K</i><sub>a</sub>² + 4<i>K</i><sub>a</sub><i>C</i>))/2' },
      { t: 'Cálculo exacto por balance de carga', p: ['El simulador no usa aproximaciones: escribe cada especie como fracción α<sub>i</sub>(pH) de su concentración total y busca el pH que cumple la electroneutralidad, Σ cargas positivas = Σ cargas negativas. Así obtiene toda la curva, con la dilución incluida, para ácidos y bases de cualquier número de protones.'] },
      { t: 'La curva de titulación', p: ['Al titular un ácido débil con base fuerte se distinguen cuatro zonas: el pH inicial del ácido; la región amortiguadora, donde pH ≈ pK<sub>a</sub> + log([A⁻]/[HA]) y en la semiequivalencia pH = pK<sub>a</sub>; el punto de equivalencia, básico porque la base conjugada se hidroliza; y el exceso de titulante. El punto final se ubica donde la pendiente dpH/dV es máxima.'], ec: 'pH = p<i>K</i><sub>a</sub> + log([A⁻]/[HA])' },
      { t: 'Indicadores y alcalinidad', p: ['Un indicador es un ácido débil cuyas dos formas tienen colores distintos; vira en un intervalo de unas dos unidades alrededor de su pK<sub>In</sub>, que debe caer dentro del salto de pH. La fenolftaleína (8,2 a 10) sirve para ácidos débiles y el anaranjado de metilo (3,1 a 4,4) para bases débiles. En el análisis de aguas la alcalinidad se titula con ácido hasta pH 8,3 y 4,5 (Standard Methods 2320 B).'] },
    ],
    supuestos: ['Actividades iguales a concentraciones (fuerza iónica baja).', 'pK<sub>a</sub> a 25 °C de tablas (Harris) y K<sub>w</sub> = 1,0·10⁻¹⁴.', 'Volúmenes aditivos y titulante libre de carbonato.', 'Ácidos y bases fuertes totalmente disociados; el H₂SO₄ con su segunda constante.'],
    preguntas: [
      ['¿Por qué el pH en la equivalencia del ácido acético con NaOH es mayor que 7?', 'Porque ya no queda ácido: hay acetato, una base débil que toma protones del agua, CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻. Con 0,05 mol/L de acetato el pH es 8,73.'],
      ['¿Qué indicador elegirías para titular amoníaco con HCl y por qué?', 'Rojo de metilo (4,4 a 6,2). En la equivalencia queda NH₄⁺ 0,05 mol/L y el pH es 5,28, dentro de su intervalo. La fenolftaleína se decoloraría mucho antes, con amoníaco todavía sin neutralizar.'],
      ['Demuestra que en la semiequivalencia de un ácido débil pH = pKa.', 'Con la mitad del ácido neutralizado, [HA] = [A⁻]. En <i>K</i><sub>a</sub> = [H⁺][A⁻]/[HA] se cancelan y queda [H⁺] = <i>K</i><sub>a</sub>. Es una forma rápida de medir un pKa con la curva.'],
      ['Al titular H₃PO₄ con NaOH se ven dos saltos claros y no tres. ¿Por qué?', 'El tercer protón tiene pKa 12,3, casi tan débil como el agua. Al agregar NaOH, el OH⁻ se acumula en lugar de reaccionar por completo, y el pH ya es tan alto que no hay salto que ver.'],
    ],
    quiz: [
      ['En la mitad de la titulación de un ácido débil', ['pH = pKa', 'pH = 7', 'pH = pKa/2', 'pH = 14 − pKa'], 'Hay tanto ácido como base conjugada, y el logaritmo de su razón es cero.'],
      ['El indicador se elige para que', ['vire dentro del salto de pH', 'vire en pH 7', 'tenga el mismo pKa que el ácido', 'cambie de color varias veces'], 'El salto está centrado en la equivalencia, que solo cae en 7 con ácido y base fuertes.'],
      ['20 mL de HCl gastan 25 mL de NaOH 0,08 mol/L. El HCl es', ['0,10 mol/L', '0,064 mol/L', '0,08 mol/L', '0,125 mol/L'], '25 × 0,08 ÷ 20 = 0,10 mol/L.'],
      ['Titular un ácido débil con una base débil da mal resultado porque', ['el salto de pH es muy pequeño', 'no reaccionan entre sí', 'el pH no cambia', 'siempre se forma un sólido'], 'Los dos lados de la curva quedan amortiguados y ningún indicador vira de golpe.'],
      ['Un agua de pH 3 tiene, frente a una de pH 5, una concentración de H⁺', ['100 veces mayor', '2 veces mayor', '20 veces mayor', '100 veces menor'], 'Cada unidad de pH es un factor de diez.'],
    ],
    resuelto: () => { const f = (v) => Q.pHtitulacion('CH3COOH', 0.1, 25, 0.1, v), Ka = 10 ** -D.ACIDOS.CH3COOH.pKa[0], x = Math.sqrt((1e-14 / Ka) * 0.05); return { q: 'Se titulan 25,0 mL de ácido acético 0,100 mol/L (pKa = 4,76) con NaOH 0,100 mol/L. Halla el pH con 0; 10,0; 25,0 y 30,0 mL agregados.', pasos: [
      ['Al comenzar', 'Solo hay ácido débil.', `[H⁺] ≈ √(1,74·10⁻⁵ × 0,100) = 1,32·10⁻³ → pH ${num(f(0), 2)}`], ['Con 10,0 mL', 'Reaccionan 1,00 mmol; quedan 1,50 mmol de ácido y hay 1,00 mmol de acetato.', `pH = 4,76 + log(1,00/1,50) = ${num(f(10), 2)}`], ['Con 25,0 mL', 'Equivalencia: 2,50 mmol de acetato en 50 mL, es decir, 0,0500 mol/L.', `[OH⁻] = √(5,75·10⁻¹⁰ × 0,0500) = ${util(x)} → pH ${num(f(25), 2)}`], ['Con 30,0 mL', 'Sobran 0,50 mmol de NaOH en 55 mL.', `[OH⁻] = 0,50/55 = 9,1·10⁻³ → pH ${num(f(30), 2)}`],
    ], r: `pH ${num(f(0), 2)}; ${num(f(10), 2)}; ${num(f(25), 2)} y ${num(f(30), 2)}. Entre 24,9 y 25,1 mL el pH salta de ${num(f(24.9), 1)} a ${num(f(25.1), 1)}: la fenolftaleína sirve.` }; },
    practica: {
      titulo: 'Acidez del vinagre', objetivo: 'Determinar el porcentaje de ácido acético de un vinagre comercial por titulación con NaOH.',
      materiales: ['Vinagre blanco', 'NaOH 0,100 mol/L normalizado', 'Fenolftaleína', 'Balón aforado de 100 mL, pipetas de 10 mL y bureta de 25 o 50 mL', 'Tres erlenmeyer de 125 mL'],
      seguridad: ['El NaOH irrita la piel y los ojos: gafas y guantes.', 'Llena la bureta por debajo de la altura de los ojos.', 'Los residuos neutros van al desagüe con agua.'],
      pasos: ['Pasa 10,00 mL de vinagre al balón y completa a 100 mL con agua hervida y fría.', 'Toma 10,00 mL de esa dilución, agrega 25 mL de agua y tres gotas de fenolftaleína.', 'Purga la bureta con NaOH, llénala y anota la lectura inicial.', 'Agrega la base agitando; cerca del final, gota a gota, hasta un rosado pálido que dure 30 segundos.', 'Repite hasta tener tres volúmenes que difieran menos de 0,1 mL.'],
      registro: { cols: ['Ensayo', 'Lectura inicial (mL)', 'Lectura final (mL)', 'Volumen gastado (mL)'], filas: [['1'], ['2'], ['3']] },
      calculo: { campos: [['V', 'NaOH gastado', 'mL', 8.3], ['C', 'Concentración del NaOH', 'mol/L', 0.1], ['a', 'Volumen titulado', 'mL', 10], ['f', 'Factor de dilución', '', 10], ['e', 'Acidez según la etiqueta', '%', 5]], formula: '<i>C</i> = <i>V·C</i><sub>NaOH</sub>·<i>f</i>/<i>V</i><sub>a</sub>;   % = <i>C</i>·60,05/10', f(v) { const c = (v.V * v.C * v.f) / v.a; if (!(v.a > 0) || !(c > 0)) throw new Error('Los volúmenes y la concentración deben ser mayores que cero.'); const p = (c * 60.052) / 10; return [['Ácido acético en el vinagre', c, 'mol/L', { d: 3 }], ['Acidez', p, 'g en 100 mL', { principal: 1, d: 2 }], ['Diferencia con la etiqueta', (100 * (p - v.e)) / v.e, '%', { d: 1 }]]; } },
      analisis: ['¿Por qué el agua se hierve antes de diluir?', '¿Cambia el volumen gastado si agregas 50 mL de agua al erlenmeyer en vez de 25?', '¿Qué error se comete si se usa rojo de metilo?'],
      errores: ['Dejar una burbuja en la punta de la bureta.', 'Pasarse del punto final: un rosado fuerte ya es exceso.'], fuentes: ['harris', 'chang'],
    },
    fuentes: ['harris', 'chang', 'brown', 'snoeyink', 'standard'],
    escena: {
      cam: { az: 0.36, pol: 1.3, dist: 14.2, y: 3.2, ancho: 6.8 },
      crear(T3, g) { const o = { T: T3, k: T3.titulador(g, { cap: 50, medidor: 'pH-metro' }) }; g.position.x = -0.6; return o; },
      actualizar(o, r, p) { const { b, v, m } = o.k; b.volumen(Math.min(50, p.V)); v.nivel(0.28 + 0.72 * Math.min(1, (p.Va + p.V) / 160)); const [c, k] = colorInd(p.ind, r.pH), claro = p.ind === 'fenolftaleina' && k < 0.02; v.tinte(claro ? '#8FCBE0' : c, claro ? 0.36 : 0.74); m.texto(num(r.pH, 2), 'pH'); },
      animar(o, t) { o.k.animar(t); },
    },
  });
})();
