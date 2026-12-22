/* Unidad 4. Reactivo límite, rendimiento y sobrantes. */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM, { num, util } = F;
  // Reacción, masas de partida (g) y producto que interesa.
  const RX = {
    alumbre: ['Al2(SO4)3 + Ca(OH)2 -> Al(OH)3 + CaSO4', 'Coagulación: alumbre con cal', [30, 25], 'Al(OH)3', 'flóculo'], soda: ['CaCl2 + Na2CO3 -> CaCO3 + NaCl', 'Ablandamiento con soda', [55, 40], 'CaCO3', 'precipitado'],
    caliza: ['CaCO3 + HCl -> CaCl2 + CO2 + H2O', 'Caliza con ácido', [50, 30], 'CO2', 'gas'], neutra: ['H2SO4 + NaOH -> Na2SO4 + H2O', 'Neutralización', [49, 50], 'Na2SO4', 'sal'],
    agua: ['H2 + O2 -> H2O', 'Síntesis del agua', [4, 20], 'H2O', 'agua'], metano: ['CH4 + O2 -> CO2 + H2O', 'Combustión del metano', [16, 80], 'CO2', 'gas'], hierro: ['Fe + O2 -> Fe2O3', 'Corrosión del hierro', [100, 30], 'Fe2O3', 'herrumbre'], amoniaco: ['N2 + H2 -> NH3', 'Síntesis del amoníaco', [28, 10], 'NH3', 'gas'],
  };
  const B = Object.fromEntries(Object.entries(RX).map(([k, v]) => [k, Q.balancear(v[0])]));
  const T = (f) => Q.formulaTexto(f);
  QUIM.modulo({
    id: 'estequiometria', grupo: 'general', unidad: 'U4', orden: 6, corto: 'Reactivo límite', titulo: 'Reactivo límite y rendimiento',
    idea: 'La reacción se detiene cuando se acaba uno de los reactivos, aunque del otro sobre bastante.',
    controles: [
      { id: 'rx', et: 'Reacción', tipo: 'lista', ini: 'alumbre', ops: Object.entries(RX).map(([k, v]) => [k, v[1]]), al: (p) => ({ a: RX[p.rx][2][0], b: RX[p.rx][2][1] }) },
      { id: 'a', et: 'Masa del primer reactivo', un: 'g', min: 1, max: 500, paso: 1, ini: 30 },
      { id: 'b', et: 'Masa del segundo reactivo', un: 'g', min: 1, max: 500, paso: 1, ini: 25 },
      { id: 'rend', et: 'Rendimiento', un: '%', min: 5, max: 100, paso: 1, ini: 100 },
      { id: 'av', et: 'Avance de la reacción', un: '%', min: 0, max: 100, paso: 1, ini: 100, ayuda: 'Solo mueve la escena: 0 % es antes de mezclar, 100 % es el final.' },
    ],
    escenarios: [['Flóculo de alumbre', { rx: 'alumbre', a: 30, b: 25 }], ['Proporción exacta', { rx: 'agua', a: 4, b: 32 }], ['Caliza y ácido', { rx: 'caliza', a: 50, b: 30 }], ['Rendimiento del 80 %', { rx: 'soda', a: 55, b: 60, rend: 80 }]],
    calcular(p) { const b = B[p.rx], e = Q.estequiometria(b, [p.a, p.b], p.rend), ip = b.especies.indexOf(RX[p.rx][3]), otro = 1 - e.limite; return { b, ...e, ip, otro, casi: Math.abs(e.avances[0] - e.avances[1]) / e.xiMax < 0.01 }; },
    resultados: (r, p) => [
      ['Reactivo límite', r.casi ? 'casi exactos' : T(r.b.especies[r.limite]), '', { principal: 1 }], [`${T(r.b.especies[r.ip])} obtenido`, r.mf[r.ip], 'g', { principal: 1, cifras: 4 }],
      [`Máximo teórico de ${T(r.b.especies[r.ip])}`, r.mTeorica[r.ip], 'g', { cifras: 4 }], [`Sobra de ${T(r.b.especies[r.otro])}`, r.mf[r.otro], 'g', { cifras: 4 }],
      ...(p.rend < 100 ? [[`Queda sin reaccionar de ${T(r.b.especies[r.limite])}`, r.mf[r.limite], 'g']] : []), ['Avance máximo', r.xiMax, 'mol', { nota: 'Veces que ocurre la ecuación balanceada' }],
    ],
    revision(r, p) { const antes = p.a + p.b, des = r.mf.reduce((s, x) => s + x, 0); return [{ ok: Math.abs(antes - des) < 1e-6 * antes, t: `La masa se conserva: ${util(antes, 4)} g antes y ${util(des, 4)} g después.` }]; },
    viendo: (r, p) => `${p.av < 100 ? `Con el ${num(p.av, 0)} % del avance, los frascos de los reactivos se vacían y los de los productos se llenan.` : p.rend < 100 ? `${r.casi ? 'Los dos reactivos están casi en la proporción exacta' : `El ${T(r.b.especies[r.limite])} limita la reacción`}. Con un rendimiento del ${num(p.rend, 0)} % no se gasta todo: quedan ${util(r.mf[r.limite])} g de ${T(r.b.especies[r.limite])} y ${util(r.mf[r.otro])} g de ${T(r.b.especies[r.otro])}.` : r.casi ? 'Los dos reactivos se acaban casi al mismo tiempo: es la proporción exacta.' : `El ${T(r.b.especies[r.limite])} se agotó primero y detuvo la reacción; del ${T(r.b.especies[r.otro])} sobran ${util(r.mf[r.otro])} g.`} El nivel de cada frasco representa moles, no gramos.`,
    ojo: 'El reactivo límite no es el que pesa menos ni el que tiene menos moles. Es el que da el menor cociente entre sus moles y su coeficiente en la ecuación balanceada.',
    modelo(r, p) {
      const n = r.b.especies, c = r.b.coef;
      return [
        { t: 'Ecuación balanceada', f: Q.ecuacionHTML(r.b) },
        { t: 'Moles de cada reactivo', f: '<i>n</i> = <i>m</i> ÷ <i>M</i>', s: [0, 1].map((i) => `${T(n[i])}: ${util([p.a, p.b][i], 4)} ÷ ${num(r.M[i], 2)} = ${util(r.n0[i], 4)} mol`).join('<br>') },
        { t: 'Avance que permite cada uno', f: '<i>ξ</i> = <i>n</i> ÷ <i>ν</i>', s: [0, 1].map((i) => `${T(n[i])}: ${util(r.n0[i], 4)} ÷ ${c[i]} = ${util(r.avances[i], 4)} mol${i === r.limite && !r.casi ? ' ← el menor' : ''}`).join('<br>') },
        { t: 'Producto', f: '<i>m</i> = <i>ν</i>·<i>ξ</i>·<i>M</i>·<i>η</i>', s: `${c[r.ip]} × ${util(r.xiMax, 4)} × ${num(r.M[r.ip], 2)} × ${num(p.rend / 100, 2)} = <b>${util(r.mf[r.ip], 4)} g de ${T(n[r.ip])}</b>` },
      ];
    },
    grafica: (r) => ({ tipo: 'barras', titulo: 'Moles antes y después de reaccionar', ejeY: { et: 'Cantidad', un: 'mol' }, cats: r.b.especies.map(T), series: [{ nombre: 'Antes', color: 1, valores: r.n0 }, { nombre: 'Después', color: 2, valores: r.nf.map((x) => (Math.abs(x) < 1e-9 ? 0 : x)) }] }),
    reto(z) {
      const k = z.de(['alumbre', 'soda', 'caliza', 'neutra', 'agua']), b = B[k], m = [z.ent(10, 80), z.ent(10, 80)], e = Q.estequiometria(b, m), ip = b.especies.indexOf(RX[k][3]);
      return { q: `Se mezclan ${m[0]} g de ${T(b.especies[0])} con ${m[1]} g de ${T(b.especies[1])}. ¿Cuántos gramos de ${T(RX[k][3])} se pueden formar como máximo?`, r: e.mTeorica[ip], un: 'g', tol: 0.02, e: `${Q.ecuacionHTML(b)}. Avances: ${util(e.avances[0], 4)} y ${util(e.avances[1], 4)} mol; limita el ${T(b.especies[e.limite])}. Producto: ${b.coef[ip]} × ${util(e.xiMax, 4)} × ${num(e.M[ip], 2)} = ${util(e.mTeorica[ip], 4)} g.` };
    },
    escena: {
      cam: { az: 0.25, pol: 1.18, dist: 11.5, ancho: 10.4, y: 1.15 },
      crear: (T3, g) => ({ T: T3, g, jar: [], grupo: g.add(new THREE.Group()).children[0] }),
      actualizar(o, r, p) {
        const { T: X } = o, k = r.b.especies.join(), n = r.b.especies.length, paso = Math.min(2.15, 8.6 / n);
        if (o.k !== k) {
          o.k = k; o.grupo.clear(); o.jar = r.b.especies.map((f, i) => { const g = new THREE.Group(), v = X.vaso({ r: 0.78, h: 2.3, color: '#7CC9E4', op: 0.62 }), x = (i - (n - 1) / 2) * paso + (i >= 2 ? 0.35 : -0.35); const el = Object.keys(Q.analizar(f).el).sort((a, b) => (D.ELEM[b].masa * (b === 'O' || b === 'H' ? 0.02 : 1)) - (D.ELEM[a].masa * (a === 'O' || a === 'H' ? 0.02 : 1)))[0]; v.tinte(D.ELEM[el].color, 0.66); g.add(v.g); const e = X.etiqueta(T(f), { alto: 0.46 }); e.position.set(0, 2.85, 0); g.add(e); const m = X.racimo(f, 0.26); m.position.set(0, 0.4, 0); g.add(m); g.position.x = x; o.grupo.add(g); return { v, m, aro: null, g }; });
          const fl = X.flecha([0, 0, 0], [0.5, 0, 0], '#EAF5F6', 0.05), x = (1 - (n - 1) / 2) * paso + paso / 2 - 0.25; fl.position.set(x, 1.1, 0); if (paso > 1.9) o.grupo.add(fl);
        }
        const max = Math.max(...r.n0.filter(isFinite), ...r.nf), a = p.av / 100; o.meta = r.n0.map((x, i) => Math.max(0, x + (r.nf[i] - x) * a) / max); o.ver = o.ver || o.meta.slice(); if (o.ver.length !== o.meta.length) o.ver = o.meta.slice();
      },
      animar(o, t, dt) { (o.meta || []).forEach((m, i) => { o.ver[i] += (m - o.ver[i]) * Math.min(1, dt * 4); const j = o.jar[i]; j.v.nivel(o.ver[i] * 0.98); j.m.visible = o.ver[i] > 0.12; j.m.position.y = 0.36 + Math.max(0, j.v.alto - 0.75) * (0.5 + 0.35 * Math.sin(t * 0.9 + i)); j.m.rotation.y = t * 0.7 + i; }); },
    },
  });
})();
