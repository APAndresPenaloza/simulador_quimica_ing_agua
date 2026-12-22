/* Unidad 1. Energía y estados del agua. */
(function () {
  const { motor: Q, formato: F } = QUIM, { num, util } = F;
  /** Temperatura y fracciones de hielo, líquido y vapor cuando ya se entregó la parte k (0 a 1) del calor. */
  function estado(r, p, k) {
    let q = Math.abs(r.total) * k, T = p.t1, f = p.t1 < 0 || (p.t1 === 0 && p.t2 < 0) ? [1, 0, 0] : p.t1 > r.tb ? [0, 0, 1] : [0, 1, 0];
    for (const e of r.etapas) {
      const x = e.q ? Math.min(1, q / e.q) : 1; T = e.de + (e.a - e.de) * x;
      if (e.n === 'fundir') f = [1 - x, x, 0]; else if (e.n === 'congelar') f = [x, 1 - x, 0]; else if (e.n === 'evaporar') f = [0, 1 - x, x]; else if (e.n === 'condensar') f = [0, x, 1 - x];
      q -= e.q; if (q <= 1e-9) break;
    }
    return { T, f };
  }
  QUIM.modulo({
    id: 'fases', grupo: 'general', unidad: 'U1', orden: 2, corto: 'Energía y estados del agua', titulo: 'Energía y estados del agua',
    idea: 'Evaporar agua gasta cinco veces el calor de llevarla de 0 a 100 °C: esa es la energía que mueve el ciclo hidrológico.',
    controles: [
      { id: 'm', et: 'Masa de agua', un: 'g', min: 10, max: 1000, paso: 10, ini: 250 },
      { id: 't1', et: 'Temperatura inicial', un: '°C', min: -30, max: 130, paso: 1, ini: -10 },
      { id: 't2', et: 'Temperatura final', un: '°C', min: -30, max: 130, paso: 1, ini: 120 },
      { id: 'k', et: 'Calor entregado hasta ahora', un: '%', min: 0, max: 100, paso: 1, ini: 45 },
      { id: 'h', et: 'Altitud', un: 'm', min: 0, max: 5000, paso: 50, ini: 0, ayuda: 'Santa Marta, 0 m; Bogotá, 2.600 m; lagunas de la Sierra Nevada, 4.300 m.' },
    ],
    escenarios: [['De hielo a vapor', { m: 250, t1: -10, t2: 120, k: 45, h: 0 }], ['Agua hirviendo en Bogotá', { m: 1000, t1: 15, t2: 95, k: 40, h: 2600 }], ['Derretir granizo', { m: 500, t1: -5, t2: 20, k: 50, h: 2600 }], ['Condensar vapor', { m: 100, t1: 120, t2: 25, k: 50, h: 0 }]],
    calcular(p) { const P = Q.presionAltitud(p.h), r = Q.calorAgua(p.m, p.t1, p.t2, P), fase = r.etapas.filter((e) => e.L).reduce((s, e) => s + e.q, 0); return { ...r, P, fase, ahora: estado(r, p, p.k / 100) }; },
    resultados: (r, p) => [
      [r.total < 0 ? 'Calor que se libera' : 'Calor necesario', Math.abs(r.total), 'kJ', { principal: 1 }], ['Temperatura ahora', num(r.ahora.T, 1), '°C', { principal: 1 }],
      ...r.etapas.map((e) => [e.n[0].toUpperCase() + e.n.slice(1) + (e.c ? `, de ${num(e.de, 0)} a ${num(e.a, 0)} °C` : ` a ${num(e.de, 0)} °C`), e.q, 'kJ']),
      ['El agua hierve a', num(r.tb, 1), '°C', { nota: `Presión de ${num(r.P, 1)} kPa` }], ...(r.total > 0 ? [['Con una hornilla de 1.000 W', r.total / 60, 'min', { nota: 'Si no se perdiera calor' }]] : []),
    ],
    viendo: (r) => { const [s, l, v] = r.ahora.f, t = num(r.ahora.T, 0) + ' °C'; return s > 0 && l > 0 ? `A ${t} conviven hielo (${num(s * 100, 0)} %) y agua líquida. El calor rompe la red de puentes de hidrógeno, no sube la temperatura.` : l > 0 && v > 0 ? r.total < 0 ? `A ${t} el vapor se condensa: queda el ${num(v * 100, 0)} %. Al juntarse, las moléculas devuelven el calor que se gastó en evaporarlas.` : `A ${t} el agua hierve: el ${num(v * 100, 0)} % ya es vapor. Todo el calor se va en separar moléculas, por eso la temperatura no cambia.` : s === 1 ? `Hielo a ${t}: las moléculas vibran en una red abierta, con huecos. Por eso ocupa más que el agua líquida y flota.` : v === 1 ? `Vapor a ${t}: las moléculas están sueltas y lejos unas de otras.` : `Agua líquida a ${t}: las moléculas se deslizan y cambian de pareja sin parar.`; },
    ojo: 'Mientras el agua hierve o el hielo se derrite, la temperatura no sube aunque siga entrando calor. Ese calor latente cambia el estado, no la temperatura.',
    modelo: (r, p) => [
      { t: 'Cambio de temperatura', f: '<i>Q</i> = <i>m</i>·<i>c</i>·Δ<i>T</i>', s: r.etapas.filter((e) => e.c).map((e) => `${num(p.m, 0)} × ${util(e.c, 4)} × ${num(Math.abs(e.a - e.de), 1)} = ${util(e.q, 4)} kJ`).join('<br>') || 'En este recorrido no cambia la temperatura' },
      { t: 'Cambio de estado', f: '<i>Q</i> = <i>m</i>·<i>L</i>', s: r.etapas.filter((e) => e.L).map((e) => `${num(p.m, 0)} × ${num(e.L, 0)} = ${util(e.q, 4)} kJ`).join('<br>') || 'En este recorrido no hay cambio de estado' },
      { t: 'Temperatura de ebullición (Antoine)', f: '<i>T</i> = 1.730,63 ÷ (8,07131 − log <i>P</i>) − 233,426', s: `<i>P</i> = ${num(r.P / 0.1333224, 0)} mmHg → <i>T</i> = <b>${num(r.tb, 1)} °C</b>` },
    ],
    grafica(r, p) {
      const baja = r.total < 0; let q = 0; const pt = [[0, p.t1]]; r.etapas.forEach((e) => { q += e.q; pt.push([q, e.a]); });
      return { titulo: r.fase / Math.abs(r.total || 1) > 0.5 ? `El ${num((100 * r.fase) / Math.abs(r.total), 0)} % del calor se va en cambiar de estado` : 'Temperatura mientras entra o sale calor', ejeX: { et: baja ? 'Calor liberado' : 'Calor entregado', un: 'kJ', min: 0 }, ejeY: { et: 'Temperatura', un: '°C', min: Math.min(-5, p.t1, p.t2) - 5, max: Math.max(p.t1, p.t2, 10) + 12 }, series: [{ nombre: 'Temperatura', color: 1, puntos: pt }], refs: [{ y: 0, et: 'fusión, 0 °C', izq: !baja && p.t1 >= 0 }, { y: r.tb, et: `ebullición, ${num(r.tb, 0)} °C`, izq: !baja }], puntos: [{ x: (Math.abs(r.total) * p.k) / 100, y: r.ahora.T, et: num(r.ahora.T, 0) + ' °C' }] };
    },
    reto(z) { const m = z.paso(100, 900, 50), a = z.ent(15, 30), b = z.ent(60, 95); if (z.ent(0, 1)) return { q: `¿Cuántos kJ se necesitan para calentar ${m} g de agua de ${a} a ${b} °C? (c = 4,184 J/(g·°C))`, r: (m * 4.184 * (b - a)) / 1000, un: 'kJ', e: `Q = ${m} × 4,184 × ${b - a} = ${num(m * 4.184 * (b - a), 0)} J = ${util((m * 4.184 * (b - a)) / 1000, 4)} kJ.` }; return { q: `¿Cuántos kJ se llevan ${m} g de agua al evaporarse a 100 °C? (L = 2.257 J/g)`, r: (m * 2257) / 1000, un: 'kJ', e: `Q = ${m} × 2.257 = ${num(m * 2257, 0)} J = ${util((m * 2257) / 1000, 4)} kJ.` }; },
    escena: {
      cam: { az: 0.55, pol: 1.2, dist: 10.5, y: 1.9 },
      crear(T, g) {
        const n = 108, W = 2.1, o = { T, n, W, H: 3.9, P: [], U: [], R: [], S: [], x: new THREE.Object3D() }, gO = new THREE.SphereGeometry(0.19, 16, 12), gH = new THREE.SphereGeometry(0.12, 12, 9);
        o.O = new THREE.InstancedMesh(gO, T.mat('#E5484D', { rug: 0.3 }), n); o.Hs = new THREE.InstancedMesh(gH, T.mat('#F4F7F8', { rug: 0.3 }), 2 * n); [o.O, o.Hs].forEach((m) => { m.frustumCulled = false; g.add(m); });
        const v = T.caja(2 * W + 0.4, o.H + 0.3, 2 * W + 0.4, '#DDF3F7', { op: 0.1, rug: 0.06, lado: 2 }); v.position.y = o.H / 2; v.renderOrder = 4; g.add(v); const b = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(2 * W + 0.4, o.H + 0.3, 2 * W + 0.4)), new THREE.LineBasicMaterial({ color: 0xbfe3ea, transparent: true, opacity: 0.45 })); b.position.y = o.H / 2; g.add(b);
        let i = 0; for (let c = 0; c < 3; c++) for (let a = 0; a < 6; a++) for (let d = 0; d < 6; d++) { const x = (a - 2.5) * 0.7 + (d % 2 ? 0.18 : -0.18), y = 0.35 + c * 0.66 + ((a + d) % 2 ? 0.16 : 0), w = (d - 2.5) * 0.66; o.R.push([x, y, w]); o.P.push([x, y, w]); o.U.push([0, 0, 0].map(() => Math.random() - 0.5)); const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(((a + c) % 2) * Math.PI, ((a * 2 + d) % 3) * 2.09, 0)); o.S.push({ q0: q, q: q.clone(), w: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(), f: Math.random() * 6 }); i++; }
        return o;
      },
      actualizar(o, r) { o.f = r.ahora.f; o.t = r.ahora.T; },
      animar(o, t, dt) {
        const [s, , v] = o.f || [0, 1, 0], nS = Math.round(s * o.n), nV = Math.round(v * o.n), an = 0.91, h = [[Math.sin(an) * 0.24, -Math.cos(an) * 0.24], [-Math.sin(an) * 0.24, -Math.cos(an) * 0.24]], V = new THREE.Vector3(), m = new THREE.Matrix4(), dq = new THREE.Quaternion(), cal = Math.sqrt(Math.max(0.2, (o.t + 273) / 300));
        for (let i = 0; i < o.n; i++) {
          const P = o.P[i], U = o.U[i], S = o.S[i], est = i < nS ? 0 : i >= o.n - nV ? 2 : 1;
          if (est === 0) { for (let k = 0; k < 3; k++) P[k] += (o.R[i][k] + Math.sin(t * 9 + S.f + k * 2) * 0.025 * cal - P[k]) * Math.min(1, dt * 5); S.q.slerp(S.q0, Math.min(1, dt * 4)); }
          else { const vel = est === 2 ? 2.6 * cal : 0.75 * cal, top = est === 2 ? o.H - 0.2 : 1.75; for (let k = 0; k < 3; k++) { U[k] += (Math.random() - 0.5) * 3 * dt; U[k] *= 1 - 0.25 * dt; const l = Math.hypot(...U) || 1; P[k] += (U[k] / l) * vel * dt; } if (P[1] < 0.2) { P[1] = 0.2; U[1] = Math.abs(U[1]); } if (P[1] > top) { if (est === 1) P[1] -= Math.min(P[1] - top, dt * 3); else P[1] = top; U[1] = -Math.abs(U[1]); } for (const k of [0, 2]) if (Math.abs(P[k]) > o.W - 0.1) { P[k] = Math.sign(P[k]) * (o.W - 0.1); U[k] *= -1; } dq.setFromAxisAngle(S.w, dt * (est === 2 ? 4 : 1.6)); S.q.premultiply(dq); }
          m.makeRotationFromQuaternion(S.q); m.setPosition(P[0], P[1], P[2]); o.O.setMatrixAt(i, m); h.forEach(([a, b], j) => { V.set(a, b, 0).applyQuaternion(S.q); m.makeTranslation(P[0] + V.x, P[1] + V.y, P[2] + V.z); o.Hs.setMatrixAt(2 * i + j, m); });
        }
        o.O.instanceMatrix.needsUpdate = o.Hs.instanceMatrix.needsUpdate = true;
      },
    },
  });
})();
