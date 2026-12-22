/* Agua. Sistema carbonato, alcalinidad y capacidad amortiguadora. */
(function () {
  const { motor: Q, formato: F } = QUIM, { num, util } = F, AIRE = 4.3e-4;
  QUIM.modulo({
    id: 'carbonatos', grupo: 'agua', unidad: '', orden: 10, corto: 'Carbonatos y alcalinidad', titulo: 'Carbonatos y alcalinidad',
    idea: 'El bicarbonato es el amortiguador natural del agua: gasta los ácidos antes de que cambien el pH.',
    controles: [
      { id: 'modo', et: 'El agua está', tipo: 'lista', ini: 'medido', ops: [['medido', 'Con el pH que se midió'], ['aire', 'En equilibrio con el aire']] },
      { id: 'pH', et: 'pH', min: 4.5, max: 10.5, paso: 0.05, ini: 7.4, si: (p) => p.modo === 'medido' },
      { id: 'alc', et: 'Alcalinidad total', un: 'mg/L CaCO₃', min: 5, max: 400, paso: 1, ini: 60 },
      { id: 't', et: 'Temperatura', un: '°C', min: 0, max: 40, paso: 1, ini: 25 },
    ],
    escenarios: [['Río de montaña', { modo: 'medido', pH: 7.4, alc: 41, t: 23 }], ['Pozo con mucho CO₂', { modo: 'medido', pH: 6.9, alc: 279, t: 27 }], ['El mismo pozo, aireado', { modo: 'aire', alc: 279, t: 27 }], ['Agua de poca alcalinidad', { modo: 'medido', pH: 6.5, alc: 10, t: 20 }], ['Después de la cal', { modo: 'medido', pH: 9.8, alc: 70, t: 25 }]],
    calcular(p) {
      const pH = p.modo === 'aire' ? Q.pHaire(p.alc, p.t, AIRE) : p.pH, c = Q.carbonato(p.alc, pH, p.t); if (c.Ct <= 0) throw new Error(`Con ${num(p.alc, 0)} mg/L de alcalinidad el pH no puede llegar a ${num(pH, 2)}: solo el OH⁻ ya pesaría más. Sube la alcalinidad o baja el pH.`);
      return { pH, ...c, mgCO2: c.CO2 * 44009, mgHCO3: c.HCO3 * 61016, mgCO3: c.CO3 * 60008, veces: c.pCO2 / AIRE, pHaire: Q.pHaire(p.alc, p.t, AIRE) };
    },
    pH: (r) => r.pH,
    resultados: (r) => [
      ['pH', num(r.pH, 2), '', { principal: 1 }], ['Bicarbonato', r.mgHCO3, 'mg/L HCO₃⁻', { principal: 1 }], ['CO₂ disuelto', r.mgCO2, 'mg/L'], ['Carbonato', r.mgCO3, 'mg/L CO₃²⁻'], ['Carbono inorgánico total', r.Ct * 1000, 'mmol/L'],
      ['CO₂ frente al del aire', r.veces, util(r.veces) === '1' ? 'vez' : 'veces', { nota: r.veces > 1.15 ? 'Tiende a escaparse: al airear, el pH sube' : r.veces < 0.87 ? 'Tiende a entrar: al airear, el pH baja' : 'En equilibrio con el aire' }], ['pH si se airea por completo', num(r.pHaire, 2), ''], ['Capacidad amortiguadora', r.beta, 'meq/L por unidad de pH'],
    ],
    revision: (r, p) => [{ ok: r.pH >= 6.5 && r.pH <= 9, t: 'pH entre 6,5 y 9,0 para consumo humano.', f: 'Resolución 2115 de 2007, art. 4' }, { ok: p.alc <= 200, t: 'Alcalinidad total hasta 200 mg/L de CaCO₃.', f: 'Resolución 2115 de 2007, art. 7' }, { ok: p.alc >= 30 ? true : false, t: p.alc >= 30 ? 'Tiene alcalinidad para amortiguar una dosis moderada de coagulante.' : 'Con menos de 30 mg/L, un poco de ácido o de coagulante tumba el pH.', f: 'Criterio de operación' }],
    viendo: (r, p) => { const [a, b, c] = r.a.map((x) => num(x * 100, x < 0.01 ? 2 : 0)); return `A pH ${num(r.pH, 1)}, de cada 100 carbonos disueltos ${a} son CO₂ (blanco), ${b} son bicarbonato (azul) y ${c} carbonato (ámbar). ${r.veces > 1.15 ? `Hay ${util(r.veces)} veces más CO₂ que el que deja el aire, y por eso sale.` : r.veces < 0.87 ? 'Hay menos CO₂ que el que deja el aire, y por eso entra.' : 'El CO₂ que entra es igual al que sale.'}`; },
    ojo: 'Alcalinidad no significa agua básica. Un agua puede tener pH 7 y 200 mg/L de alcalinidad: la alcalinidad dice cuánto ácido aguanta, no qué pH tiene.',
    modelo: (r, p) => [
      { t: 'Equilibrios', f: 'CO₂ + H₂O ⇌ H⁺ + HCO₃⁻ ⇌ 2H⁺ + CO₃²⁻', s: `A ${num(p.t, 0)} °C: p<i>K</i>₁ = ${num(r.k.pK1, 2)}, p<i>K</i>₂ = ${num(r.k.pK2, 2)}, p<i>K</i><sub>H</sub> = ${num(r.k.pKH, 2)}` },
      { t: 'Alcalinidad', f: 'Alc = [HCO₃⁻] + 2[CO₃²⁻] + [OH⁻] − [H⁺]', s: `${util(r.HCO3 * 1000, 4)} + 2 × ${util(r.CO3 * 1000)} + ${util(10 ** (r.pH - r.k.pKw) * 1000)} − ${util(10 ** -r.pH * 1000)} = <b>${util(p.alc / Q.EQ, 4)} meq/L</b> = ${num(p.alc, 0)} mg/L de CaCO₃` },
      { t: 'Fracción de bicarbonato', f: '<i>α</i>₁ = <i>K</i>₁[H⁺] ÷ ([H⁺]² + <i>K</i>₁[H⁺] + <i>K</i>₁<i>K</i>₂)', s: `<i>α</i>₁ = <b>${num(r.a[1], 3)}</b>` },
      { t: 'Contacto con el aire (ley de Henry)', f: '[CO₂] = <i>K</i><sub>H</sub>·<i>p</i><sub>CO₂</sub>', s: `<i>p</i><sub>CO₂</sub> = ${util(r.pCO2)} atm; en el aire, ${util(AIRE)} atm (430 ppm)` },
    ],
    grafica(r, p) {
      const s = [0, 1, 2].map((i) => { const q = []; for (let x = 4; x <= 12.001; x += 0.08) q.push([x, 100 * Q.alfasCarbonato(x, p.t)[i]]); return q; }), ac = []; for (let i = 0; i <= 60; i++) { const x = (p.alc * 1.15 * i) / 60; ac.push([x, Q.pHcerrado(p.alc - x, r.Ct, p.t)]); }
      const j = r.a.indexOf(Math.max(...r.a)), n = ['CO₂ disuelto', 'bicarbonato', 'carbonato'][j];
      return [{ titulo: `A pH ${num(r.pH, 1)} manda el ${n}: ${num(r.a[j] * 100, 0)} %`, ejeX: { et: 'pH', min: 4, max: 12 }, ejeY: { et: 'Parte del carbono inorgánico', un: '%', min: 0, max: 100 }, series: [{ nombre: 'CO₂ disuelto', color: 2, puntos: s[0] }, { nombre: 'HCO₃⁻', color: 1, puntos: s[1] }, { nombre: 'CO₃²⁻', color: 3, puntos: s[2] }], refs: [{ x: r.pH, et: `pH ${num(r.pH, 1)}`, alto: 0.52 }] },
        { titulo: 'El pH resiste hasta que se gasta la alcalinidad', ejeX: { et: 'Ácido fuerte agregado', un: 'mg/L CaCO₃', min: 0, max: p.alc * 1.15 }, ejeY: { et: 'pH', min: 3, max: Math.max(9, Math.ceil(r.pH)) }, series: [{ nombre: 'pH sin dejar escapar el CO₂', color: 1, puntos: ac }], refs: [{ x: p.alc, et: 'alcalinidad gastada' }, { y: 6.5, et: 'mínimo 6,5' }], puntos: [{ x: 0, y: r.pH, et: `pH ${num(r.pH, 1)}` }] }];
    },
    reto(z) { const b = z.paso(30, 300, 5), a = (b / 61.016) * Q.EQ; if (z.ent(0, 1)) return { q: `Un agua de pH 7,5 tiene ${b} mg/L de HCO₃⁻ y casi nada de carbonato. ¿Cuál es su alcalinidad en mg/L de CaCO₃?`, r: a, un: 'mg/L', e: `${b} ÷ 61,02 = ${num(b / 61.016, 3)} meq/L; × 50,04 = ${num(a, 0)} mg/L de CaCO₃.` }; const pH = z.paso(5.5, 7.5, 0.1), f = 100 / (1 + 10 ** (pH - 6.35)); return { q: `A 25 °C, pKa₁ = 6,35. ¿Qué porcentaje del carbono está como CO₂ a pH ${num(pH, 1)}? (ignora el carbonato)`, r: f, un: '%', abs: 0.8, tol: 0, e: `% CO₂ = 100 ÷ (1 + 10^(pH − pKa₁)) = 100 ÷ (1 + 10^${num(pH - 6.35, 2)}) = ${num(f, 1)} %.` }; },
    escena: {
      cam: { az: 0.45, pol: 1.16, dist: 11, y: 1.7 },
      crear(T, g) {
        const o = { T }, A = [4.6, 2.3, 2.6]; g.add(T.sombra(3.6)); const v = T.caja(A[0] + 0.12, 3.5, A[2] + 0.12, '#DDF3F7', { op: 0.1, rug: 0.06, lado: 2 }); v.position.y = 1.75; v.renderOrder = 4; const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(A[0] + 0.12, 3.5, A[2] + 0.12)), new THREE.LineBasicMaterial({ color: 0xbfe3ea, transparent: true, opacity: 0.5 })); e.position.y = 1.75; const a = T.caja(A[0], A[1], A[2], '#5FB9E0', { op: 0.34, rug: 0.12 }); a.position.y = A[1] / 2 + 0.03; a.renderOrder = 2; g.add(v, e, a);
        const en = (c, r) => { const q = T.enjambre({ n: 190, r, color: c, caja: [A[0] - 0.1, A[1] - 0.06, A[2] - 0.1], y0: 0.05, vel: 0.55 }); g.add(q.obj); return q; }; o.q = [en('#F4F7F8', 0.085), en('#37B4F2', 0.095), en('#F6B73C', 0.095)];
        o.aire = T.enjambre({ n: 26, r: 0.085, color: '#F4F7F8', caja: [A[0] - 0.1, 1.05, A[2] - 0.1], y0: A[1] + 0.12, vel: 0.9 }); g.add(o.aire.obj); o.fl = [T.flecha([0, 0, 0], [0, 0.95, 0], '#FFFFFF', 0.05), T.flecha([0, 0.95, 0], [0, 0, 0], '#FFFFFF', 0.05)]; o.fl.forEach((f) => { f.position.set(A[0] / 2 + 0.55, A[1] - 0.45, 0); g.add(f); }); o.et = T.etiqueta('CO₂', { alto: 0.42 }); o.et.position.set(A[0] / 2 + 0.55, A[1] + 0.85, 0); g.add(o.et); return o;
      },
      actualizar(o, r) { const N = Math.min(185, 45 + 46 * Math.log2(1 + r.Ct * 1000)); r.a.forEach((x, i) => o.q[i].meta(x * N + (x > 0.004 ? 1 : 0))); o.fl[0].visible = r.veces > 1.15; o.fl[1].visible = r.veces < 0.87; o.et.visible = o.fl[0].visible || o.fl[1].visible; },
      animar(o, t, dt) { o.q.forEach((e) => e.mover(dt)); o.aire.mover(dt); const y = 1.85 + Math.sin(t * 2.4) * 0.1; o.fl.forEach((f) => { f.position.y = y; }); },
    },
  });
})();
