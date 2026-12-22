/* Unidad 1. Átomos, isótopos e iones. */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM;
  // Isótopos estables de Z = 1 a 36 (los de vida media mayor que 10¹⁸ años se cuentan como estables).
  const ESTABLES = '1 2|3 4|6 7|9|10 11|12 13|14 15|16 17 18|19|20 21 22|23|24 25 26|27|28 29 30|31|32 33 34 36|35 37|36 38 40|39 41|40 42 43 44 46 48|45|46 47 48 49 50|51|50 52 53 54|55|54 56 57 58|59|58 60 61 62 64|63 65|64 66 67 68 70|69 71|70 72 73 74 76|75|74 76 77 78 80 82|79 81|78 80 82 83 84 86'.split('|').map((x) => x.split(' ').map(Number));
  const carga = (q) => (q === 0 ? '' : (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '−'));
  QUIM.modulo({
    id: 'atomo', grupo: 'general', unidad: 'U1', orden: 1, corto: 'Átomos e iones', titulo: 'Átomos, isótopos e iones',
    idea: 'Los protones deciden qué elemento es; los neutrones, el isótopo; los electrones, la carga y la química.',
    controles: [
      { id: 'Z', et: 'Protones (Z)', min: 1, max: 36, paso: 1, ini: 8 },
      { id: 'N', et: 'Neutrones', min: 0, max: 50, paso: 1, ini: 8 },
      { id: 'e', et: 'Electrones', min: 0, max: 39, paso: 1, ini: 8 },
    ],
    escenarios: [['Oxígeno-16', { Z: 8, N: 8, e: 8 }], ['Oxígeno-18', { Z: 8, N: 10, e: 8 }], ['Ca²⁺ (dureza)', { Z: 20, N: 20, e: 18 }], ['Cl⁻', { Z: 17, N: 18, e: 18 }], ['Fe³⁺', { Z: 26, N: 30, e: 23 }], ['Tritio', { Z: 1, N: 2, e: 1 }]],
    calcular(p) {
      const el = D.POR_Z[p.Z], q = p.Z - p.e, A = p.Z + p.N, conf = p.e ? Q.configuracion(p.Z, q) : [], es = ESTABLES[p.Z - 1];
      return { el, q, A, conf, capas: Q.capas(conf), estable: es.includes(A), es, gas: [2, 10, 18, 36].includes(p.e) };
    },
    resultados: (r, p) => [
      ['Especie', `<sup>${r.A}</sup>${r.el.s}<sup>${carga(r.q)}</sup>`, '', { principal: 1 }], ['Elemento', r.el.nombre, '', { principal: 1 }],
      ['Número másico (A)', r.A, '', { d: 0 }], ['Carga', r.q === 0 ? 'neutro' : `${F.num(Math.abs(r.q), 0)}${r.q > 0 ? '+' : '−'}`, ''], ['Configuración electrónica', r.conf.length ? Q.textoConfig(r.conf) : 'sin electrones', ''],
      ['Electrones de valencia del átomo neutro', Q.valencia(p.Z), '', { d: 0 }], ['Grupo y periodo', `${r.el.grupo} y ${r.el.periodo}`, ''], ['Masa atómica promedio del elemento', r.el.masa, 'g/mol', { cifras: 5 }],
    ],
    revision: (r) => [
      { ok: r.estable, t: r.estable ? `${r.el.s}-${r.A} es un isótopo estable.` : `${r.el.s}-${r.A} no es estable. Los isótopos estables tienen A = ${r.es.join(', ')}.` },
      { ok: Math.abs(r.q) > 4 ? false : null, t: Math.abs(r.q) > 4 ? 'Una carga así no existe en solución: los iones monoatómicos rara vez pasan de 4.' : r.gas && r.q ? 'Quedó con la configuración de un gas noble: por eso este ion es tan común.' : r.q ? 'Es un ion: cambió el número de electrones, no el elemento.' : 'Átomo neutro: tantos electrones como protones.' },
    ],
    viendo: (r, p) => `En el núcleo hay ${F.cuantos(p.Z, 'protón (rosado)', 'protones (rosados)')} y ${F.cuantos(p.N, 'neutrón (gris)', 'neutrones (grises)')}; alrededor, ${F.cuantos(p.e, 'electrón', 'electrones')} en ${F.cuantos(r.capas.length, 'nivel', 'niveles')}. El dibujo no está a escala: si el núcleo tuviera este tamaño, los electrones estarían a más de cien metros.`,
    ojo: 'Al formar un catión de hierro, cobre o zinc salen primero los electrones 4s y después los 3d, aunque el 4s se haya llenado antes. Por eso el Fe³⁺ termina en 3d⁵ y no en 4s² 3d³.',
    modelo: (r, p) => [
      { t: 'Número másico', f: '<i>A</i> = <i>Z</i> + <i>N</i>', s: `<i>A</i> = ${p.Z} + ${p.N} = <b>${r.A}</b>` },
      { t: 'Carga', f: '<i>q</i> = <i>Z</i> − <i>e</i>', s: `<i>q</i> = ${p.Z} − ${p.e} = <b>${r.q > 0 ? '+' : ''}${F.num(r.q, 0)}</b>` },
      { t: 'Capacidad de un nivel', f: 'máximo de electrones en el nivel <i>n</i> = 2<i>n</i>²', s: r.capas.map((x, i) => `<i>n</i> = ${i + 1}: ${x} de ${2 * (i + 1) ** 2}`).join('; ') || 'sin electrones' },
    ],
    grafica: (r) => ({ tipo: 'barras', titulo: 'Electrones en cada nivel', ejeY: { et: 'Electrones', max: 34 }, cats: ['n = 1', 'n = 2', 'n = 3', 'n = 4'], series: [{ nombre: 'Tiene', color: 1, valores: [0, 1, 2, 3].map((i) => r.capas[i] || 0) }, { nombre: 'Capacidad', color: 3, valores: [2, 8, 18, 32] }] }),
    reto(z) {
      const [s, Z, q, A] = z.de([['Na', 11, 1, 23], ['Mg', 12, 2, 24], ['Al', 13, 3, 27], ['Cl', 17, -1, 35], ['Ca', 20, 2, 40], ['Fe', 26, 2, 56], ['Fe', 26, 3, 56], ['S', 16, -2, 32], ['K', 19, 1, 39], ['Cu', 29, 2, 63], ['Zn', 30, 2, 64], ['Mn', 25, 2, 55]]), n = z.ent(0, 1);
      return n ? { q: `¿Cuántos electrones tiene el ion ${s}${F.sup(String(Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '-'))}? (Z = ${Z})`, r: Z - q, un: 'electrones', tol: 0, e: `e⁻ = Z − carga = ${Z} − (${q > 0 ? '+' : ''}${F.num(q, 0)}) = ${Z - q}.` } : { q: `¿Cuántos neutrones tiene el ${D.ELEM[s].nombre}-${A}? (Z = ${Z})`, r: A - Z, un: 'neutrones', tol: 0, e: `N = A − Z = ${A} − ${Z} = ${A - Z}.` };
    },
    escena: {
      cam: { az: 0.5, pol: 1.05, dist: 12, y: 0 },
      crear(T, g) { const o = { T, g, nuc: new THREE.Group(), ar: [], es: [], n: 0 }; g.add(o.nuc); for (let i = 0; i < 4; i++) { const a = new THREE.Group(), R = 1.75 + i * 0.85; const t = T.aro(R, 0.013, '#8FC3CF', { op: 0.55 }); t.rotation.x = Math.PI / 2; a.add(t); a.rotation.set(0.32 * (i % 2 ? -1 : 1) + i * 0.06, 0, 0.26 * (i - 1.5)); a.userData.R = R; g.add(a); o.ar.push(a); } return o; },
      actualizar(o, r, p) {
        const T = o.T, n = p.Z + p.N; o.nuc.clear(); const k = 0.2 * Math.min(1, Math.cbrt(40 / Math.max(n, 1))) + 0.06, orden = Array.from({ length: n }, (_, i) => Math.floor(((i + 1) * p.Z) / n) > Math.floor((i * p.Z) / n));
        orden.forEach((pr, i) => { const b = T.esfera(k, pr ? '#FF5C93' : '#AEBCC3', { rug: 0.35 }), q = n > 1 ? Math.cbrt(i + 0.3) * k * 0.92 : 0, y = 1 - (2 * ((i * 7) % n + 0.5)) / n, w = Math.sqrt(Math.max(0, 1 - y * y)), t = i * 2.39996; b.position.set(q * w * Math.cos(t), q * y, q * w * Math.sin(t)); o.nuc.add(b); });
        o.ar.forEach((a, i) => { while (a.children.length > 1) a.remove(a.children[1]); const c = r.capas[i] || 0; a.visible = c > 0; for (let j = 0; j < c; j++) { const b = T.esfera(0.105, '#62C4F2', { emis: 0.35 }); b.userData.f = (j / c) * 6.28318; a.add(b); } });
      },
      animar(o, t) { o.nuc.rotation.y = t * 0.25; o.ar.forEach((a, i) => a.children.forEach((b, j) => { if (j) { const w = b.userData.f + t * (0.9 / (i + 1)); b.position.set(a.userData.R * Math.cos(w), 0, a.userData.R * Math.sin(w)); } })); },
    },
  });
})();
