/* Agua. Dureza, índice de Langelier y ablandamiento con cal y soda. */
(function () {
  const { motor: Q, formato: F } = QUIM, { num, util } = F;
  const dice = (is) => (is > 0.5 ? 'incrusta' : is < -0.5 ? 'corroe' : 'casi estable');
  QUIM.modulo({
    id: 'dureza', grupo: 'agua', unidad: '', orden: 11, corto: 'Dureza y ablandamiento', titulo: 'Dureza, incrustación y ablandamiento',
    idea: 'El calcio y el carbonato deciden si el agua tapa la tubería o se la come.',
    controles: [
      { id: 'Ca', et: 'Calcio', un: 'mg/L', min: 1, max: 250, paso: 1, ini: 88 }, { id: 'Mg', et: 'Magnesio', un: 'mg/L', min: 0, max: 120, paso: 1, ini: 22 }, { id: 'alc', et: 'Alcalinidad total', un: 'mg/L CaCO₃', min: 5, max: 450, paso: 1, ini: 279 },
      { id: 'pH', et: 'pH', min: 5.5, max: 10, paso: 0.05, ini: 7.5 }, { id: 't', et: 'Temperatura', un: '°C', min: 5, max: 80, paso: 1, ini: 27, ayuda: 'Prueba 60 °C: así trabaja un calentador de agua.' }, { id: 'sdt', et: 'Sólidos disueltos', un: 'mg/L', min: 20, max: 3000, paso: 10, ini: 400 },
    ],
    escenarios: [['Pozo duro', { Ca: 88, Mg: 22, alc: 279, pH: 7.5, t: 27, sdt: 400 }], ['El mismo pozo en el calentador', { Ca: 88, Mg: 22, alc: 279, pH: 7.5, t: 65, sdt: 400 }], ['Río blando', { Ca: 12, Mg: 3, alc: 41, pH: 7.4, t: 23, sdt: 60 }], ['Dureza permanente', { Ca: 120, Mg: 30, alc: 90, pH: 7.6, t: 25, sdt: 700 }]],
    calcular(p) { const d = Q.dureza(p.Ca, p.Mg, p.alc), l = Q.langelier({ pH: p.pH, t: p.t, Ca: p.Ca, alc: p.alc, sdt: p.sdt }), c = Q.carbonato(p.alc, p.pH, p.t), co2 = c.CO2 * 44009; if (!Number.isFinite(l.is)) throw new Error(`Con ${num(p.alc, 0)} mg/L de alcalinidad el pH no puede llegar a ${num(p.pH, 2)}. Sube la alcalinidad o baja el pH.`); return { ...d, ...l, co2, cs: Q.calSoda({ Ca: p.Ca, Mg: p.Mg, alc: p.alc, co2 }), est: dice(l.is) }; },
    pH: (r, p) => p.pH,
    resultados: (r) => [
      ['Dureza total', r.total, 'mg/L CaCO₃', { principal: 1 }], ['Índice de Langelier', (r.is > 0 ? '+' : '') + num(r.is, 2), r.est, { principal: 1 }], ['Clasificación', `agua ${r.clase}`, '', { nota: 'Escala del USGS: 60, 120 y 180 mg/L' }], ['Temporal o carbonatada', r.temporal, 'mg/L CaCO₃', { nota: 'Precipita al hervir' }], ['Permanente', r.permanente, 'mg/L CaCO₃'],
      ['pH de saturación', num(r.pHs, 2), ''], ['Índice de Ryznar', num(r.ryznar, 1), '', { nota: 'De 6 a 7, casi estable; mayor que 7, tiende a corroer' }], ['Cal para ablandar, como Ca(OH)₂', r.cs.calCaOH2, 'mg/L'], ['Soda para ablandar, como Na₂CO₃', r.cs.sodaNa2CO3, 'mg/L'], ['Lodo seco que se forma', r.cs.lodo, 'mg/L', { nota: 'Dosis teóricas para retirar calcio y magnesio; en la práctica se agrega cal de más para llegar a pH 11' }],
    ],
    revision: (r, p) => [{ ok: r.total <= 300, t: 'Dureza total hasta 300 mg/L de CaCO₃.', f: 'Resolución 2115 de 2007, art. 7' }, { ok: p.Ca <= 60, t: 'Calcio hasta 60 mg/L.', f: 'Resolución 2115 de 2007, art. 7' }, { ok: p.Mg <= 36, t: 'Magnesio hasta 36 mg/L.', f: 'Resolución 2115 de 2007, art. 7' }, { ok: Math.abs(r.is) <= 0.5, t: 'Índice de Langelier entre −0,5 y +0,5.', f: 'Criterio de operación. El índice dice hacia dónde tiende el agua, no qué tan rápido corroe' }],
    viendo: (r, p) => (r.is > 0.5 ? `El agua está sobresaturada de CaCO₃ (${util(r.omega)} veces) y deja una costra blanca que cierra la tubería.${p.t > 45 ? ' Caliente es peor: la calcita se disuelve menos a mayor temperatura.' : ''}` : r.is < -0.5 ? 'Al agua le falta CaCO₃: no forma película protectora y ataca el metal y el cemento de la tubería.' : 'El agua está cerca del equilibrio con la calcita: ni tapa la tubería ni la ataca de forma apreciable.'),
    ojo: 'Al hervir se quita solo la dureza temporal, la que acompaña a los bicarbonatos. La que viene con sulfatos y cloruros se queda y hay que retirarla con soda, resinas o membranas.',
    modelo: (r, p) => [
      { t: 'Dureza total', f: 'D = 2,497·[Ca²⁺] + 4,118·[Mg²⁺]', s: `2,497 × ${num(p.Ca, 0)} + 4,118 × ${num(p.Mg, 0)} = <b>${num(r.total, 0)} mg/L de CaCO₃</b>` }, { t: 'Índice de Langelier', f: 'IS = pH − pH<sub>s</sub>', s: `${num(p.pH, 2)} − ${num(r.pHs, 2)} = <b>${num(r.is, 2)}</b>` },
      { t: 'pH de saturación', f: 'pH<sub>s</sub> = p<i>K</i>₂ − p<i>K</i><sub>s</sub> + p[Ca²⁺] + p[HCO₃⁻]', s: `Constantes a ${num(p.t, 0)} °C y actividades de Davies con fuerza iónica ${util(r.I)} mol/L` },
      { t: 'Dosis de cal y soda, en meq/L', f: 'cal = CO₂ + HCO₃⁻ + Mg²⁺; soda = Ca²⁺ + Mg²⁺ − HCO₃⁻', s: `cal = ${num(r.co2 / 22.0045, 2)} + ${num(p.alc / Q.EQ, 2)} + ${num((p.Mg * 2) / 24.305, 2)} = <b>${num(r.cs.cal, 2)}</b>; soda = <b>${num(r.cs.soda, 2)}</b>` },
    ],
    grafica(r, p) { const s = []; for (let x = 6; x <= 10.001; x += 0.08) s.push([x, Q.langelier({ pH: x, t: p.t, Ca: p.Ca, alc: p.alc, sdt: p.sdt }).is]); const fin = s.filter((q) => Number.isFinite(q[1])); s.length = 0; s.push(...fin); const v = s.map((q) => q[1]), a = Math.min(-2, Math.floor(v[0])), b = Math.max(2, Math.ceil(v[v.length - 1])); return { titulo: `A pH ${num(p.pH, 1)} y ${num(p.t, 0)} °C, esta agua ${r.est === 'casi estable' ? 'es casi estable' : r.est}`, ejeX: { et: 'pH', min: 6, max: 10 }, ejeY: { et: 'Índice de Langelier', min: a, max: b }, bandas: [{ y0: -0.5, y1: 0.5, tono: 'ok', et: 'casi estable' }], series: [{ nombre: 'Índice', color: 1, puntos: s }], refs: [{ x: r.pHs, et: `saturación, pH ${num(r.pHs, 1)}`, fila: 1 }], puntos: [{ x: p.pH, y: r.is, et: num(r.is, 2) }] }; },
    reto(z) { const Ca = z.ent(20, 120), Mg = z.ent(5, 45), d = Q.dureza(Ca, Mg, 0).total; return { q: `Un análisis da ${Ca} mg/L de Ca²⁺ y ${Mg} mg/L de Mg²⁺. ¿Cuál es la dureza total en mg/L de CaCO₃?`, r: d, un: 'mg/L', e: `2,497 × ${Ca} + 4,118 × ${Mg} = ${num(d, 0)} mg/L: agua ${Q.dureza(Ca, Mg, 0).clase}.` }; },
    escena: {
      cam: { az: 0.62, pol: 1.12, dist: 9.4, ancho: 8.2, y: 0 },
      crear(T, g) {
        const o = { T, g }, L = 6.4, cil = (R, c, op) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(R, R, L, 64, 1, true, Math.PI * 0.405, Math.PI * 1.42), T.mat(c, { ...op, lado: 2, propio: true })); m.rotation.z = Math.PI / 2; return m; };
        o.tubo = new THREE.Group(); g.add(o.tubo); o.tubo.add(cil(1.36, '#8A9AA3', { rug: 0.4, met: 0.6 })); o.int = cil(1.26, '#9AA9B0', { rug: 0.5, met: 0.5 }); o.tubo.add(o.int); o.cos = cil(1, '#F2EEE2', { rug: 0.95 }); o.tubo.add(o.cos); o.gr = new THREE.Group(); o.tubo.add(o.gr);
        for (let i = 0; i < 150; i++) { const a = Math.PI * (0.47 + Math.random() * 1.28), b = T.esfera(0.1 + Math.random() * 0.13, '#F2EEE2', { rug: 0.95 }); b.userData = { a, x: (Math.random() - 0.5) * (L - 0.3), k: 0.6 + Math.random() * 0.9 }; b.scale.multiplyScalar(1); o.gr.add(b); }
        o.mo = new THREE.Group(); o.tubo.add(o.mo); for (let i = 0; i < 70; i++) { const a = Math.PI * (0.47 + Math.random() * 1.28), b = T.esfera(1, i % 3 ? '#B5622B' : '#7C3F1B', { rug: 1 }); const r = 0.12 + Math.random() * 0.2; b.scale.set(r, r, r * 0.22); b.position.set((Math.random() - 0.5) * (L - 0.4), 1.25 * Math.sin(a), 1.25 * Math.cos(a)); b.lookAt(b.position.x, 0, 0); b.userData.n = i / 70; o.mo.add(b); }
        o.ca = T.enjambre({ n: 90, r: 0.085, color: '#5FD3C8', caja: [L, 1.3, 1.3], y0: -0.65, vel: 0.5 }); o.cb = T.enjambre({ n: 90, r: 0.085, color: '#37B4F2', caja: [L, 1.3, 1.3], y0: -0.65, vel: 0.5 }); g.add(o.ca.obj, o.cb.obj); o.L = L; return o;
      },
      actualizar(o, r, p) {
        const e = r.is > 0.1 ? Math.min(0.62, 0.1 + 0.22 * r.is) : 0, R = 1.25 - e; o.cos.visible = e > 0; o.cos.scale.set(R, 1, R); o.gr.visible = e > 0; o.gr.children.forEach((b) => { b.position.set(b.userData.x, R * Math.sin(b.userData.a), R * Math.cos(b.userData.a)); const s = e * 0.42 * b.userData.k; b.scale.setScalar(Math.max(0.02, s)); });
        const c = Math.min(1, Math.max(0, (-r.is - 0.2) / 2)); o.mo.children.forEach((b) => { b.visible = b.userData.n < c * 1.1; }); o.int.material.color.copy(o.T.col(QUIM.mezcla('#9AA9B0', '#A65E2E', c * 0.6))); o.ca.meta(8 + (82 * p.Ca) / 250); o.cb.meta(8 + (82 * p.alc) / 450); o.v = 1.7; o.k = Math.max(0.25, R - 0.16);
      },
      animar(o, t, dt) { const f = (P, U, a) => { P[a] += o.v * dt; if (P[a] > o.L / 2 - 0.1) P[a] = -o.L / 2 + 0.1; const q = Math.hypot(P[a + 1], P[a + 2]); if (q > o.k) { P[a + 1] *= o.k / q; P[a + 2] *= o.k / q; } }; o.ca.mover(dt, f); o.cb.mover(dt, f); },
    },
  });
})();
