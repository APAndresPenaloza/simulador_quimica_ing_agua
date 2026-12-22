/* Unidad 6. Constante de equilibrio y principio de Le Châtelier. */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM, { num, util } = F, T = Q.formulaTexto;
  // Kc a la temperatura de referencia y ΔH de la reacción directa (kJ/mol). N2O4: Kp = 0,113 a 25 °C; NH3: Kc = 0,50 a 400 °C; HI: Kc = 54,3 a 430 °C (Chang).
  const RX = {
    no2: { e: ['N2O4', 'NO2'], nu: [-1, 2], K: 4.62e-3, t: 25, dH: 57.2, n: 'N₂O₄ ⇌ 2 NO₂ (gas pardo del esmog)', c: ['#E9EEF0', '#B0562A'], ini: [0.1, 0], dif: 'endotérmica' },
    nh3: { e: ['N2', 'H2', 'NH3'], nu: [-1, -3, 2], K: 0.5, t: 400, dH: -92.2, n: 'N₂ + 3 H₂ ⇌ 2 NH₃ (fertilizantes)', c: ['#4C7DF0', '#F4F7F8', '#7BE0B0'], ini: [1, 3, 0], dif: 'exotérmica' },
    hi: { e: ['H2', 'I2', 'HI'], nu: [-1, -1, 2], K: 54.3, t: 430, dH: -9.4, n: 'H₂ + I₂ ⇌ 2 HI', c: ['#F4F7F8', '#9A5BD0', '#F2CF3B'], ini: [1, 1, 0], dif: 'exotérmica' },
  };
  const CAMBIO = [['no', 'Ninguno'], ['reactivo', 'Agregar reactivo'], ['producto', 'Retirar la mitad del producto'], ['volumen', 'Reducir el volumen a la mitad'], ['calor', 'Calentar 40 °C']];
  QUIM.modulo({
    id: 'equilibrio', grupo: 'general', unidad: 'U6', orden: 9, corto: 'Equilibrio químico', titulo: 'Equilibrio y principio de Le Châtelier',
    idea: 'El equilibrio responde a un cambio moviéndose en el sentido que lo compensa en parte.',
    controles: [
      { id: 'rx', et: 'Reacción', tipo: 'lista', ini: 'no2', ops: Object.entries(RX).map(([k, v]) => [k, v.n]), al: (p) => ({ a: RX[p.rx].ini[0], b: RX[p.rx].ini[1] || 0, c: 0 }) },
      { id: 'a', et: 'Reactivo al inicio', un: 'mol/L', min: 0, max: 3, paso: 0.01, ini: 0.1 },
      { id: 'b', et: 'Segundo reactivo al inicio', un: 'mol/L', min: 0, max: 6, paso: 0.05, ini: 1, si: (p) => p.rx !== 'no2' },
      { id: 'c', et: 'Producto al inicio', un: 'mol/L', min: 0, max: 3, paso: 0.01, ini: 0 },
      { id: 'dT', et: 'Temperatura respecto a la de referencia', un: '°C', min: -40, max: 60, paso: 5, ini: 0 },
      { id: 'cam', et: 'Cambio cuando ya está en equilibrio', tipo: 'lista', ini: 'volumen', ops: CAMBIO },
    ],
    escenarios: [['Comprimir NO₂', { rx: 'no2', a: 0.1, c: 0, cam: 'volumen' }], ['Calentar NO₂', { rx: 'no2', a: 0.1, c: 0, cam: 'calor' }], ['Más nitrógeno', { rx: 'nh3', a: 1, b: 3, c: 0, cam: 'reactivo' }], ['Partir del producto', { rx: 'hi', a: 0, b: 0, c: 2, cam: 'producto' }]],
    calcular(p) {
      const x = RX[p.rx], c0 = x.e.length === 2 ? [p.a, p.c] : [p.a, p.b, p.c]; if (c0.reduce((s, v) => s + v, 0) <= 0) throw new Error('Pon alguna concentración inicial mayor que cero.');
      const ip = x.e.length - 1; if (c0[ip] === 0 && c0.slice(0, ip).some((v) => v === 0)) throw new Error('Sin producto, se necesitan todos los reactivos para que empiece la reacción.');
      const t = x.t + p.dT, K = Q.vantHoff(x.K, x.t, x.dH, t), e1 = Q.equilibrio(x.nu, c0, K), n = c0.length; let c1 = e1.c.slice(), K2 = K;
      if (p.cam === 'reactivo') c1[0] += Math.max(0.5 * Math.max(...c0), 0.02); if (p.cam === 'producto') c1[n - 1] *= 0.5; if (p.cam === 'volumen') c1 = c1.map((v) => v * 2); if (p.cam === 'calor') K2 = Q.vantHoff(x.K, x.t, x.dH, t + 40);
      const e2 = p.cam === 'no' ? null : Q.equilibrio(x.nu, c1, K2), sentido = (q, k) => (Math.abs(q / k - 1) < 1e-3 ? 'ninguno' : q < k ? 'productos' : 'reactivos');
      const iL = x.nu.findIndex((v) => v < 0), conv = c0[iL] > 0 ? (100 * (c0[iL] - e1.c[iL])) / c0[iL] : null;
      return { x, t, K, c0, e1, c1, K2, e2, fin: (e2 || e1).c, Q1: e2 ? e2.Q0 : null, s1: sentido(e1.Q0, K), s2: e2 ? sentido(e2.Q0, K2) : null, conv };
    },
    resultados: (r, p) => [
      ['Kc a ' + num(r.t, 0) + ' °C', r.K, '', { principal: 1 }], ...(r.conv !== null && r.conv >= 0 ? [[`${T(r.x.e[0])} convertido`, r.conv, '%', { principal: 1 }]] : []), ...r.x.e.map((f, i) => [`[${T(f)}] en equilibrio`, r.e1.c[i], 'mol/L']), ...(p.cam === 'reactivo' ? [[`${T(r.x.e[0])} que se agrega`, r.c1[0] - r.e1.c[0], 'mol/L']] : []), ...(r.e2 ? [['Q justo después del cambio', r.Q1, '', { nota: `Kc = ${util(r.K2)}` }], ...r.x.e.map((f, i) => [`[${T(f)}] en el nuevo equilibrio`, r.e2.c[i], 'mol/L'])] : []),
    ],
    revision: (r) => [{ ok: null, t: r.s1 === 'ninguno' ? 'La mezcla inicial ya estaba en equilibrio.' : `Al inicio Q ${r.e1.Q0 < r.K ? '<' : '>'} Kc: la reacción avanza hacia los ${r.s1}.` }, ...(r.e2 ? [{ ok: null, t: r.s2 === 'ninguno' ? 'Este cambio no mueve el equilibrio: hay los mismos moles de gas a cada lado.' : `Con el cambio, Q ${r.Q1 < r.K2 ? '<' : '>'} Kc: el equilibrio se corre hacia los ${r.s2}.` }] : [])],
    viendo: (r, p) => ({ no: 'En equilibrio las dos reacciones siguen, a la misma velocidad: por eso las cantidades no cambian.', reactivo: `Se agregó ${T(r.x.e[0])} y el sistema gasta una parte formando más ${T(r.x.e[r.x.e.length - 1])}.`, producto: `Se retiró ${T(r.x.e[r.x.e.length - 1])} y el sistema repone una parte.`, volumen: r.s2 === 'ninguno' ? 'Al comprimir, todo queda más apretado, pero el equilibrio no se mueve: hay 2 moles de gas a cada lado.' : `Al comprimir sube la presión y el sistema se corre hacia donde hay menos moles de gas: los ${r.s2}.`, calor: `La reacción directa es ${r.x.dif}: al calentar, el equilibrio se corre hacia los ${r.s2}.` }[p.cam]),
    ojo: 'Agregar un reactivo no cambia la constante Kc: cambia el cociente Q, y la reacción avanza hasta que Q vuelve a ser igual a Kc. Solo la temperatura cambia Kc.',
    modelo(r) {
      const pr = (c) => { const n = r.x.nu.map((v, i) => (v > 0 ? `${util(c[i])}${v > 1 ? `<sup>${v}</sup>` : ''}` : '')).filter(Boolean).join(' × '), d = r.x.nu.map((v, i) => (v < 0 ? `${util(c[i])}${v < -1 ? `<sup>${-v}</sup>` : ''}` : '')).filter(Boolean).join(' × '); return `${n} ÷ (${d})`; }, g = (s) => r.x.nu.map((v, i) => (v * s > 0 ? `[${T(r.x.e[i])}]${Math.abs(v) > 1 ? `<sup>${Math.abs(v)}</sup>` : ''}` : '')).filter(Boolean).join('·');
      return [{ t: 'Constante de equilibrio', f: `<i>K</i><sub>c</sub> = ${g(1)} ÷ (${g(-1)})`, s: `${pr(r.e1.c)} = <b>${util(r.K)}</b>` }, { t: 'Balance con el avance <i>ξ</i>', f: '<i>C</i><sub>i</sub> = <i>C</i><sub>i,0</sub> + <i>ν</i><sub>i</sub>·<i>ξ</i>', s: r.x.e.map((f, i) => `[${T(f)}] = ${util(r.c0[i])} ${r.x.nu[i] < 0 ? '−' : '+'} ${Math.abs(r.x.nu[i])} × ${r.e1.xi < 0 ? '(' : ''}${util(r.e1.xi)}${r.e1.xi < 0 ? ')' : ''} = ${util(r.e1.c[i])}`).join('<br>') }, { t: 'Efecto de la temperatura (van ’t Hoff)', f: 'ln(<i>K</i>₂ ÷ <i>K</i>₁) = −(Δ<i>H</i> ÷ <i>R</i>)·(1 ÷ <i>T</i>₂ − 1 ÷ <i>T</i>₁)', s: `Δ<i>H</i> = ${num(r.x.dH, 1)} kJ/mol, reacción ${r.x.dif}. Referencia: <i>K</i> = ${util(r.x.K)} a ${num(r.x.t, 0)} °C` }];
    },
    grafica(r) {
      const tau = 1.6, N = 50, se = r.x.e.map((f, i) => { const p = []; for (let k = 0; k <= N; k++) { const t = (10 * k) / N; p.push([t, r.e1.c[i] + (r.c0[i] - r.e1.c[i]) * Math.exp(-t / tau)]); } if (r.e2) for (let k = 0; k <= N; k++) { const t = (10 * k) / N; p.push([10.001 + t, r.e2.c[i] + (r.c1[i] - r.e2.c[i]) * Math.exp(-t / tau)]); } return { nombre: T(f), color: [1, 2, 3][i], puntos: p }; });
      return { titulo: r.e2 ? (r.s2 === 'ninguno' ? 'El cambio no mueve el equilibrio' : `Después del cambio, el equilibrio se corre hacia los ${r.s2}`) : 'Las concentraciones dejan de cambiar al llegar al equilibrio', ejeX: { et: 'Tiempo (ilustrativo)', min: 0, max: r.e2 ? 20 : 10 }, ejeY: { et: 'Concentración', un: 'mol/L', min: 0 }, series: se, refs: r.e2 ? [{ x: 10, et: 'cambio' }] : [] };
    },
    reto(z) { const A = z.paso(0.1, 0.8, 0.05), B = z.paso(0.2, 1, 0.05), C = z.paso(0.1, 1.2, 0.05), K = (C * C) / (A * B ** 3); return { q: `En el equilibrio N₂ + 3 H₂ ⇌ 2 NH₃ hay [N₂] = ${util(A)}, [H₂] = ${util(B)} y [NH₃] = ${util(C)} mol/L. ¿Cuánto vale Kc?`, r: K, un: '', e: `Kc = ${util(C)}² ÷ (${util(A)} × ${util(B)}³) = ${util(K, 4)}. Los coeficientes pasan a ser exponentes.` }; },
    escena: {
      cam: { az: 0.5, pol: 1.15, dist: 9, y: 1.4 },
      crear(T3, g) { const o = { T: T3, g, caja: new THREE.Group(), en: [] }; const v = T3.caja(4, 3, 3, '#DDF3F7', { op: 0.1, rug: 0.06, lado: 2 }); v.renderOrder = 4; const b = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(4, 3, 3)), new THREE.LineBasicMaterial({ color: 0xbfe3ea, transparent: true, opacity: 0.6 })); o.caja.add(v, b); o.caja.position.y = 1.5; g.add(o.caja, T3.sombra(3)); o.gas = T3.caja(3.96, 2.96, 2.96, '#B0562A', { op: 0.3, propio: true, rug: 1 }); o.gas.renderOrder = 1; o.caja.add(o.gas); return o; },
      actualizar(o, r, p) {
        if (o.rx !== p.rx) { o.rx = p.rx; o.en.forEach((e) => o.g.remove(e.obj)); o.en = r.x.e.map((f, i) => { const e = o.T.enjambre({ n: 140, r: f === 'H2' ? 0.085 : 0.12, color: r.x.c[i], caja: [3.9, 2.9, 2.9], y0: 0.05, vel: 1.1 }); o.g.add(e.obj); return e; }); }
        const tot = Math.max(...[r.e1.c, r.fin, r.c0].map((c) => c.reduce((s, v) => s + v, 0))), comp = p.cam === 'volumen'; r.fin.forEach((c, i) => o.en[i].meta(((comp ? c / 2 : c) / tot) * 130 + (c > tot * 0.004 ? 1 : 0))); o.k = comp ? 0.5 : 1; const no2 = p.rx === 'no2'; o.gas.visible = no2; if (no2) o.gas.material.opacity = Math.min(0.62, r.fin[1] * 5.2); o.vel = Math.sqrt((r.t + (p.cam === 'calor' ? 40 : 0) + 273) / 298);
      },
      animar(o, t, dt) { const s = o.caja.scale.y + ((o.k || 1) - o.caja.scale.y) * Math.min(1, dt * 3); o.caja.scale.y = s; o.caja.position.y = 1.5 * s; o.en.forEach((e) => { e.vel = 1.1 * (o.vel || 1); e.alto(2.9 * s); e.mover(dt); }); },
    },
  });
})();
