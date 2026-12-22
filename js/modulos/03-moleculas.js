/* Unidad 2. Geometría, polaridad y puentes de hidrógeno. */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM, { num } = F;
  const POR = Object.fromEntries(D.MOLECULAS.map((m) => [m.id, m]));
  // Puntos de ebullición normales de los hidruros, °C (CRC Handbook).
  const EB = { 'Grupo 14 (CH₄)': [-161.5, -111.9, -88.1, -51.8], 'Grupo 15 (NH₃)': [-33.3, -87.7, -62.5, -17], 'Grupo 16 (H₂O)': [100, -60.3, -41.3, -2.2], 'Grupo 17 (HF)': [19.5, -85.1, -66.4, -35.6] };
  QUIM.modulo({
    id: 'moleculas', grupo: 'general', unidad: 'U2', orden: 3, corto: 'Moléculas y polaridad', titulo: 'Moléculas, polaridad y puentes de hidrógeno',
    idea: 'La forma de la molécula decide si es polar, y la polaridad decide qué se disuelve en el agua.',
    controles: [
      { id: 'm', et: 'Molécula o ion', tipo: 'lista', ini: 'H2O', ops: D.MOLECULAS.map((m) => [m.id, `${Q.formulaTexto(m.f)}, ${m.nombre}`]) },
      { id: 'red', et: 'Mostrar los puentes de hidrógeno con otras aguas', tipo: 'si', ini: false, si: (p) => p.m === 'H2O' },
      { id: 'pl', et: 'Mostrar los pares de electrones libres', tipo: 'si', ini: true },
      { id: 'dip', et: 'Mostrar el dipolo de la molécula', tipo: 'si', ini: true },
    ],
    escenarios: [['Agua', { m: 'H2O' }], ['Agua líquida', { m: 'H2O', red: true, dip: false }], ['CO₂: polar por dentro, apolar por fuera', { m: 'CO2' }], ['Ácido hipocloroso', { m: 'HClO' }], ['Al³⁺ en agua', { m: 'AlAq' }]],
    calcular(p) {
      const m = POR[p.m], vistos = new Set(), enlaces = m.lig.filter(([s]) => !vistos.has(s) && vistos.add(s)).map(([s, o = 1]) => ({ par: [m.cen, s], orden: o, ...Q.tipoEnlace(m.cen, s) })), ion = Q.analizar(m.f).carga;
      return { m, enlaces, ion, polar: ion ? null : m.dip > 0.05, M: Q.masaMolar(m.f) };
    },
    resultados: (r) => [
      ['Forma', r.m.geo, '', { principal: 1 }], ['Ángulo', r.m.geo === 'diatómica' ? 'no aplica' : num(r.m.ang, 1) + '°', '', { principal: 1 }],
      ...r.enlaces.map((e) => [`Enlace ${e.par[0]}${e.orden > 1 ? '=' : '–'}${e.par[1]}`, e.tipo, '', { nota: `ΔEN = ${num(e.d, 2)}` }]),
      ['Pares libres en el átomo central', r.m.pl, '', { d: 0 }], ['Hibridación usual', r.m.hib, ''],
      ['Molécula', r.polar === null ? 'ion: atrae al agua por su carga' : r.polar ? 'polar' : 'apolar', ''], ...(r.m.dip !== null && !r.ion ? [['Momento dipolar', num(r.m.dip, 2), 'D']] : []), ['Masa molar', r.M, 'g/mol', { cifras: 5 }],
    ],
    viendo: (r, p) => (p.red && p.m === 'H2O' ? 'Cada molécula de agua puede formar cuatro puentes de hidrógeno: dona dos y acepta dos. Se rompen y se rehacen en billonésimas de segundo, y por eso el agua es líquida y no un gas.' : `${r.m.nombre[0].toUpperCase() + r.m.nombre.slice(1)}. ${r.m.nota}`),
    ojo: 'Tener enlaces polares no basta para que la molécula sea polar. En el CO₂ los dos dipolos se anulan porque la molécula es lineal; en el agua se suman porque es angular.',
    modelo: (r) => [
      { t: 'Polaridad del enlace', f: 'ΔEN = |EN<sub>A</sub> − EN<sub>B</sub>|', s: r.enlaces.map((e) => `${e.par.join('–')}: |${num(D.ELEM[e.par[0]].en, 2)} − ${num(D.ELEM[e.par[1]].en, 2)}| = <b>${num(e.d, 2)}</b>, ${e.tipo}`).join('<br>') },
      { t: 'Criterio', f: 'menor que 0,4: apolar; de 0,4 a 1,7: polar; mayor que 1,7: iónico', s: 'Es una guía: la frontera entre covalente e iónico no es una línea exacta.' },
      { t: 'Repulsión de pares (RPECV)', f: `A X<sub>${r.m.lig.length}</sub>${r.m.pl && r.m.geo !== 'diatómica' ? ` E<sub>${r.m.pl}</sub>` : ''}`, s: r.m.geo === 'diatómica' ? 'Dos átomos siempre forman una línea.' : `${r.m.lig.length} átomos unidos y ${r.m.pl} pares libres alrededor del ${D.ELEM[r.m.cen].nombre} → forma ${r.m.geo}` },
    ],
    grafica: () => ({ titulo: 'Sin puentes de hidrógeno, el agua herviría cerca de −80 °C', ejeX: { et: 'Periodo del elemento unido al hidrógeno', min: 2, max: 5, paso: 1 }, ejeY: { et: 'Punto de ebullición', un: '°C', min: -180, max: 150 }, series: Object.entries(EB).map(([n, v], i) => ({ nombre: n, color: [5, 3, 1, 4][i], puntos: v.map((y, j) => [j + 2, y]) })), puntos: [{ x: 2, y: 100, et: 'H₂O, 100 °C' }] }),
    reto(z) {
      if (z.ent(0, 1)) { const [a, b] = z.de([['O', 'H'], ['N', 'H'], ['Na', 'Cl'], ['C', 'O'], ['Cl', 'O'], ['S', 'H'], ['Ca', 'O'], ['H', 'F']]), d = Math.abs(D.ELEM[a].en - D.ELEM[b].en); return { q: `¿Cuál es la diferencia de electronegatividad entre ${D.ELEM[a].nombre} (${num(D.ELEM[a].en, 2)}) e ${D.ELEM[b].nombre} (${num(D.ELEM[b].en, 2)})?`.replace(/ e (?!h|i)/, ' y '), r: d, un: '', abs: 0.006, tol: 0, e: `ΔEN = ${num(d, 2)}: enlace ${Q.tipoEnlace(a, b).tipo}.` }; }
      const m = z.de(['H2O', 'NH3', 'CO2', 'CH4', 'SO2', 'H2S', 'O3'].map((i) => POR[i])); return { q: `¿Cuántos pares de electrones libres tiene el átomo central del ${Q.formulaTexto(m.f)}?`, r: m.pl, un: m.pl === 1 ? 'par' : 'pares', tol: 0, abs: 0, e: `${m.pl} → forma ${m.geo}. ${m.nota}` };
    },
    escena: {
      cam: { az: 0.35, pol: 1.25, dist: 7.2, y: 0 },
      crear: (T, g) => { const o = { T, g, giro: new THREE.Group() }; g.add(o.giro); return o; },
      actualizar(o, r, p) {
        const { T, giro } = o, k = [p.m, p.pl, p.dip, p.red].join(); if (o.k === k) return; o.k = k; giro.clear(); o.vec = [];
        const x = T.molecula(r.m, { k: 1.25, pares: p.pl }); giro.add(x.g); const red = p.red && p.m === 'H2O'; o.red = red; giro.scale.setScalar(red ? 0.62 : 1);
        if (p.dip && x.dip && r.polar && !red) { const u = x.dip.clone(), a = u.clone().multiplyScalar(-0.5).add(new THREE.Vector3(0, 0, 1.15)), b = u.clone().multiplyScalar(1.15).add(new THREE.Vector3(0, 0, 1.15)); giro.add(T.flecha(a.toArray(), b.toArray(), '#FF6FA6', 0.045)); const e = T.etiqueta('δ−', { alto: 0.42, color: '#FFB3CF' }), f = T.etiqueta('δ+', { alto: 0.42, color: '#FFB3CF' }); e.position.copy(b).addScaledVector(u, 0.32); f.position.copy(a).addScaledVector(u, -0.32); giro.add(e, f); }
        if (red) {
          const V = (v) => v.clone(), q = QUIM.datos.MOLECULAS[0], L = 3.15, base = T.molecula(q, { k: 1.25 }), par = [new THREE.Vector3(0, 0.55, 0.83), new THREE.Vector3(0, 0.55, -0.83)].map((v) => v.normalize());
          base.dirs.map((u) => [u, par[0]]).concat(par.map((u) => [u, base.dirs[0]])).forEach(([u, loc], i) => { const w = T.molecula(q, { k: 1.25 }).g, ancla = new THREE.Group(); w.quaternion.setFromUnitVectors(V(loc), V(u).negate()); ancla.add(w); ancla.position.copy(u).multiplyScalar(L); giro.add(ancla); o.vec.push([ancla, u, i]); for (let j = 0; j < 4; j++) { const s = T.esfera(0.05, '#9FE0FF', { emis: 0.5 }); s.position.copy(u).multiplyScalar(i < 2 ? 1.75 + j * 0.2 : 0.95 + j * 0.2); giro.add(s); } });
        }
      },
      animar(o, t) { o.giro.rotation.y = Math.sin(t * 0.35) * 0.9; o.giro.position.y = Math.sin(t * 0.8) * 0.06; (o.vec || []).forEach(([a, u, i]) => a.position.copy(u).multiplyScalar(3.15 + Math.sin(t * 2.2 + i * 1.7) * 0.07)); },
    },
  });
})();
