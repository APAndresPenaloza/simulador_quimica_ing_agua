/* Unidad 6. pH, titulación e indicadores. */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM, { num, util } = F, T = Q.formulaTexto, IN = D.INDICADORES;
  // Especies que hay en el matraz, de la más protonada a la menos.
  const ESP = { CH3COOH: ['CH₃COOH', 'CH₃COO⁻'], H2SO4: ['HSO₄⁻', 'SO₄²⁻'], H3PO4: ['H₃PO₄', 'H₂PO₄⁻', 'HPO₄²⁻', 'PO₄³⁻'], 'NH4+': ['NH₄⁺', 'NH₃'], NH3: ['NH₄⁺', 'NH₃'], NaHCO3: ['CO₂ disuelto', 'HCO₃⁻', 'CO₃²⁻'], Na2CO3: ['CO₂ disuelto', 'HCO₃⁻', 'CO₃²⁻'] };
  const M = ['HCl', 'CH3COOH', 'H2SO4', 'H3PO4', 'NH4+', 'NaOH', 'NH3', 'NaHCO3', 'Na2CO3'], dato = (k) => D.ACIDOS[k] || D.BASES[k];
  const colorInd = (id, pH) => { const i = IN[id]; return [QUIM.mezcla ? QUIM.mezcla(i.acido, i.base, Math.max(0, Math.min(1, (pH - i.min) / (i.max - i.min)))) : i.acido, (pH - i.min) / (i.max - i.min)]; };
  QUIM.modulo({
    id: 'titulacion', grupo: 'general', unidad: 'U6', orden: 8, corto: 'pH y titulación', titulo: 'pH y titulación',
    idea: 'Cerca de la equivalencia una sola gota cambia el pH varias unidades: ahí se lee el resultado.',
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
    ojo: 'En la equivalencia el pH solo es 7 si el ácido y la base son fuertes. Con ácido acético queda cerca de 8,7, y con amoníaco, cerca de 5,3.',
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
    reto(z) {
      const t = z.ent(0, 2);
      if (t === 0) { const k = z.de(['HCl', 'H2SO4', 'CH3COOH']), n = dato(k).n, C = z.paso(0.05, 0.3, 0.05), V = z.de([10, 20, 25, 50]), b = z.de([0.1, 0.2, 0.25]), v = (n * C * V) / b; return { q: `¿Cuántos mL de NaOH ${util(b)} mol/L neutralizan ${V} mL de ${T(dato(k).f)} ${util(C)} mol/L?`, r: v, un: 'mL', e: `V = ${n} × ${util(C)} × ${V} ÷ ${util(b)} = ${util(v, 4)} mL.${n > 1 ? ' Son dos protones por molécula.' : ''}` }; }
      if (t === 1) { const C = z.de([0.001, 0.002, 0.005, 0.01, 0.02, 0.05]), b = z.ent(0, 1), pH = b ? 14 + Math.log10(C) : -Math.log10(C); return { q: `¿Cuál es el pH de ${b ? 'NaOH' : 'HCl'} ${util(C)} mol/L a 25 °C?`, r: pH, un: '', tol: 0, abs: 0.03, e: b ? `pOH = −log(${util(C)}) = ${num(-Math.log10(C), 2)}; pH = 14 − pOH = ${num(pH, 2)}.` : `pH = −log(${util(C)}) = ${num(pH, 2)}.` }; }
      const v = z.paso(4, 18, 0.5), alc = (v * 0.02 * 1000 * Q.EQ) / 100; return { q: `Para titular 100 mL de agua hasta pH 4,5 se gastaron ${num(v, 1)} mL de H₂SO₄ 0,02 eq/L. ¿Cuál es la alcalinidad total en mg/L de CaCO₃?`, r: alc, un: 'mg/L', e: `${num(v, 1)} mL × 0,02 meq/mL = ${num(v * 0.02, 2)} meq en 0,1 L = ${num(v * 0.2, 1)} meq/L; × 50 mg/meq = ${num(alc, 0)} mg/L.` };
    },
    escena: {
      cam: { az: 0.5, pol: 1.22, dist: 14.2, y: 2.9 },
      crear(T3, g) { const o = { T: T3, b: T3.bureta({ y: 2.95, h: 3.1 }), m: T3.matraz({ r: 1.25, op: 0.6 }) }; g.add(o.b.g, o.m.g); o.gota = T3.esfera(0.075, '#BFE3F2', { op: 0.9 }); g.add(o.gota); o.giro = T3.barra([-0.32, 0.1, 0], [0.32, 0.1, 0], 0.07, '#FFFFFF'); g.add(o.giro); const pl = T3.caja(3.1, 0.16, 2.9, '#1C4452', { rug: 0.5 }); pl.position.y = -0.09; g.add(pl); o.et = T3.etiqueta('', { alto: 0.55 }); o.et.position.set(2.05, 1.5, 0); g.add(o.et); return o; },
      actualizar(o, r, p) { o.b.nivel(1 - p.V / 62); o.m.nivel(0.28 + 0.72 * Math.min(1, (p.Va + p.V) / 160)); const [c, k] = colorInd(p.ind, r.pH), claro = p.ind === 'fenolftaleina' && k < 0.02; o.m.tinte(claro ? '#8FCBE0' : c, claro ? 0.36 : 0.74); o.et.texto('pH ' + num(r.pH, 1)); },
      animar(o, t) { const k = (t * 0.9) % 1, y0 = 3.05, y1 = o.m.alto; o.gota.position.y = y0 - (y0 - y1) * k * k; o.gota.visible = k < 0.97; o.giro.rotation.y = t * 7; },
    },
  });
})();
