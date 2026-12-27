/* Unidad 2. Geometría, polaridad y puentes de hidrógeno. */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM, { num } = F;
  const POR = Object.fromEntries(D.MOLECULAS.map((m) => [m.id, m]));
  // Puntos de ebullición normales de los hidruros, °C (CRC Handbook).
  const EB = { 'Grupo 14 (CH₄)': [-161.5, -111.9, -88.1, -51.8], 'Grupo 15 (NH₃)': [-33.3, -87.7, -62.5, -17], 'Grupo 16 (H₂O)': [100, -60.3, -41.3, -2.2], 'Grupo 17 (HF)': [19.5, -85.1, -66.4, -35.6] };
  QUIM.modulo({
    id: 'moleculas', sim: 'μ', grupo: 'general', unidad: 'U2', orden: 3, corto: 'Moléculas y polaridad', titulo: 'Moléculas, polaridad y puentes de hidrógeno',
    claves: 'trpecv vsepr geometría lewis pares libres dipolo ángulo de enlace hibridación puente de hidrógeno polar apolar',
    idea: 'La geometría de una molécula sale de la repulsión entre los pares de electrones de valencia (modelo TRPECV); la suma vectorial de los dipolos de enlace decide si es polar, y la polaridad y los puentes de hidrógeno explican por qué el agua disuelve tantas sustancias.',
    controles: [
      { id: 'm', et: 'Molécula o ion', tipo: 'lista', ini: 'H2O', ops: D.MOLECULAS.map((m) => [m.id, `${Q.formulaTexto(m.f)}, ${m.nombre}`]) },
      { id: 'red', et: 'Mostrar los puentes de hidrógeno con otras aguas', tipo: 'si', ini: false, si: (p) => p.m === 'H2O' },
      { id: 'pl', et: 'Mostrar los pares de electrones libres', tipo: 'si', ini: true },
      { id: 'dip', et: 'Mostrar el dipolo de la molécula', tipo: 'si', ini: true },
      { id: 'sup', et: 'Mostrar el potencial electrostático', tipo: 'si', ini: false, ayuda: 'Rojo: zona con carga parcial negativa. Azul: zona con carga parcial positiva.', si: (p) => !(p.red && p.m === 'H2O') },
    ],
    escenarios: [['Agua', { m: 'H2O' }], ['Potencial electrostático del agua', { m: 'H2O', sup: true }], ['Agua líquida', { m: 'H2O', red: true, dip: false }], ['CO₂: polar por dentro, apolar por fuera', { m: 'CO2' }], ['Ácido hipocloroso', { m: 'HClO' }], ['Al³⁺ en agua', { m: 'AlAq' }]],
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
    viendo: (r, p) => (p.sup && !(p.red && p.m === 'H2O') ? `La superficie envuelve la molécula y su color es el potencial electrostático: rojo donde los electrones se acumulan (δ−) y azul donde faltan (δ+). ${r.ion ? 'En un ion la carga neta tiñe toda la superficie.' : r.polar ? 'Un extremo rojo y otro azul: la molécula es polar y se orienta en un campo eléctrico.' : 'Los colores se reparten con simetría y los dipolos se anulan: la molécula es apolar.'} Es un cálculo cualitativo con cargas parciales estimadas de la electronegatividad.` : p.red && p.m === 'H2O' ? 'Cada molécula de agua puede formar cuatro puentes de hidrógeno: dona dos y acepta dos. Se rompen y se rehacen en billonésimas de segundo, y por eso el agua es líquida y no un gas.' : `${r.m.nombre[0].toUpperCase() + r.m.nombre.slice(1)}. ${r.m.nota}`),
    ojo: 'Tener enlaces polares no basta para que la molécula sea polar. En el CO₂ los dos dipolos se anulan porque la molécula es lineal; en el agua se suman porque es angular.',
    modelo: (r) => [
      { t: 'Polaridad del enlace', f: 'ΔEN = |EN<sub>A</sub> − EN<sub>B</sub>|', s: r.enlaces.map((e) => `${e.par.join('–')}: |${num(D.ELEM[e.par[0]].en, 2)} − ${num(D.ELEM[e.par[1]].en, 2)}| = <b>${num(e.d, 2)}</b>, ${e.tipo}`).join('<br>') },
      { t: 'Criterio', f: 'menor que 0,4: apolar; de 0,4 a 1,7: polar; mayor que 1,7: iónico', s: 'Es una guía: la frontera entre covalente e iónico no es una línea exacta.' },
      { t: 'Repulsión de pares (RPECV)', f: `A X<sub>${r.m.lig.length}</sub>${r.m.pl && r.m.geo !== 'diatómica' ? ` E<sub>${r.m.pl}</sub>` : ''}`, s: r.m.geo === 'diatómica' ? 'Dos átomos siempre forman una línea.' : `${r.m.lig.length} átomos unidos y ${r.m.pl} pares libres alrededor del ${D.ELEM[r.m.cen].nombre} → forma ${r.m.geo}` },
    ],
    grafica: () => ({ titulo: 'Sin puentes de hidrógeno, el agua herviría cerca de −80 °C', ejeX: { et: 'Periodo del elemento unido al hidrógeno', min: 2, max: 5, paso: 1 }, ejeY: { et: 'Punto de ebullición', un: '°C', min: -180, max: 150 }, series: Object.entries(EB).map(([n, v], i) => ({ nombre: n, color: [5, 3, 1, 4][i], puntos: v.map((y, j) => [j + 2, y]) })), puntos: [{ x: 2, y: 100, et: 'H₂O, 100 °C' }] }),
    niveles: 3,
    reto(z) {
      if (z.nivel === 2) { const [a, b] = z.de([['H', 'O'], ['H', 'Cl'], ['C', 'O'], ['Na', 'Cl'], ['H', 'N'], ['C', 'H'], ['H', 'F'], ['Ca', 'O']]), d = Math.abs(D.ELEM[a].en - D.ELEM[b].en); return { q: `¿Cuál es la diferencia de electronegatividad (Pauling) del enlace ${a}–${b}? (χ<sub>${a}</sub> = ${num(D.ELEM[a].en, 2)}, χ<sub>${b}</sub> = ${num(D.ELEM[b].en, 2)})`, r: d, un: '', abs: 0.005, e: `Δχ = |${num(D.ELEM[a].en, 2)} − ${num(D.ELEM[b].en, 2)}| = ${num(d, 2)}: enlace ${d > 1.7 ? 'iónico' : d >= 0.4 ? 'covalente polar' : 'covalente apolar'}.` }; }
      if (z.nivel === 3) { const [a, b] = z.de([['H', 'O'], ['H', 'Cl'], ['C', 'O'], ['Na', 'Cl'], ['H', 'F'], ['K', 'Br']]), d = Math.abs(D.ELEM[a].en - D.ELEM[b].en), c = 100 * (1 - Math.exp(-(d * d) / 4)); return { q: `Con la fórmula de Pauling, ¿qué porcentaje de carácter iónico tiene el enlace ${a}–${b} (Δχ = ${num(d, 2)})?`, r: c, un: '%', abs: 0.3, e: `% iónico = 100·[1 − e^(−Δχ²/4)] = 100·[1 − e^(−${num(d * d / 4, 3)})] = ${num(c, 1)} %.` }; }
      if (z.ent(0, 1)) { const [a, b] = z.de([['O', 'H'], ['N', 'H'], ['Na', 'Cl'], ['C', 'O'], ['Cl', 'O'], ['S', 'H'], ['Ca', 'O'], ['H', 'F']]), d = Math.abs(D.ELEM[a].en - D.ELEM[b].en); return { q: `¿Cuál es la diferencia de electronegatividad entre ${D.ELEM[a].nombre} (${num(D.ELEM[a].en, 2)}) e ${D.ELEM[b].nombre} (${num(D.ELEM[b].en, 2)})?`.replace(/ e (?!h|i)/, ' y '), r: d, un: '', abs: 0.006, tol: 0, e: `ΔEN = ${num(d, 2)}: enlace ${Q.tipoEnlace(a, b).tipo}.` }; }
      const m = z.de(['H2O', 'NH3', 'CO2', 'CH4', 'SO2', 'H2S', 'O3'].map((i) => POR[i])); return { q: `¿Cuántos pares de electrones libres tiene el átomo central del ${Q.formulaTexto(m.f)}?`, r: m.pl, un: m.pl === 1 ? 'par' : 'pares', tol: 0, abs: 0, e: `${m.pl} → forma ${m.geo}. ${m.nota}` };
    },
    teoria: [
      { t: 'Estructuras de Lewis y carga formal', p: ['Una estructura de Lewis reparte los electrones de valencia en enlaces y pares libres de modo que cada átomo tenga, en lo posible, ocho electrones. Cuando hay varias estructuras posibles, la más probable es la que deja cargas formales más pequeñas y pone las negativas en los átomos más electronegativos; si ninguna sola describe bien la molécula, se habla de resonancia, como en el ion nitrato.'], ec: 'Carga formal = electrones de valencia − electrones no enlazantes − ½ electrones enlazantes' },
      { t: 'Modelo de repulsión de pares (TRPECV)', p: ['Los dominios electrónicos alrededor del átomo central (enlaces simples o múltiples y pares libres) se alejan lo más posible: dos dan geometría lineal, tres trigonal plana, cuatro tetraédrica. La forma de la molécula considera solo los átomos, y los pares libres, que ocupan más espacio, cierran los ángulos: 109,5° en el CH₄, 107° en el NH₃ y 104,5° en el H₂O.'] },
      { t: 'Hibridación y orden de enlace', p: ['La teoría de enlace de valencia describe esas geometrías con orbitales híbridos sp, sp² y sp³. Los enlaces simples son σ; los dobles y triples añaden enlaces π, que impiden la rotación y acortan el enlace. El orden de enlace se relaciona con la longitud y la energía: C–C 154 pm, C=C 134 pm, C≡C 120 pm.'] },
      { t: 'Polaridad y fuerzas intermoleculares', p: ['La diferencia de electronegatividad hace polar un enlace; la molécula es polar si la suma vectorial de los dipolos no se anula. El agua (1,85 D) y el amoníaco (1,47 D) son polares; el CO₂ y el CH₄ no. Entre moléculas actúan fuerzas de dispersión, dipolo-dipolo y puentes de hidrógeno, estos últimos responsables de los altos puntos de ebullición del agua y de su gran calor de vaporización.'], ec: 'μ = <i>q</i>·<i>d</i>;   1 D = 3,336·10⁻³⁰ C·m' },
      { t: 'El agua como disolvente', p: ['Con su alta constante dieléctrica (unos 78 a 25 °C) el agua debilita la atracción entre iones de carga opuesta, y sus moléculas rodean a cada ion con la orientación adecuada (hidratación). Por eso disuelve sales y sustancias polares y no disuelve las apolares: «lo semejante disuelve a lo semejante». Los cationes pequeños y muy cargados, como el Al³⁺, se rodean de seis aguas y las vuelven ácidas, lo que explica la química de los coagulantes.'] },
    ],
    supuestos: ['Geometrías del modelo TRPECV con los ángulos experimentales de las moléculas de la tabla.', 'El dipolo se dibuja con la suma vectorial de las diferencias de electronegatividad, como guía cualitativa; los momentos dipolares son valores medidos.', 'La fórmula de Pauling del carácter iónico es empírica.', 'Las moléculas se muestran aisladas, en fase gaseosa, salvo en la vista de la red de agua.'],
    preguntas: [
      ['¿Por qué el CO₂ es apolar y el SO₂ es polar si los dos tienen enlaces polares?', 'El CO₂ es lineal: sus dos dipolos son iguales y opuestos, y se anulan. El SO₂ tiene un par libre en el azufre y forma un ángulo de 119°: los dipolos se suman y dan 1,63 D.'],
      ['Ordena CH₄, NH₃ y H₂O por ángulo de enlace y explica la tendencia con los pares libres.', 'CH₄ 109,5°, NH₃ 107° y H₂O 104,5°. Los tres tienen cuatro pares alrededor del átomo central, pero un par libre ocupa más espacio que uno de enlace: con uno, y más con dos, los enlaces se cierran.'],
      ['¿Por qué el agua hierve a 100 °C y el H₂S, que es más pesado, a −60 °C?', 'El oxígeno es pequeño y muy electronegativo, y cada molécula de agua hace hasta cuatro puentes de hidrógeno. En el H₂S son muy débiles. Si el agua siguiera la tendencia de su grupo, herviría cerca de −70 °C.'],
      ['Explica por qué el ion Al³⁺ hidratado vuelve ácida el agua.', 'Es pequeño y con carga alta: atrae los electrones del oxígeno de las seis aguas que lo rodean, debilita sus enlaces O–H y una de ellas suelta un protón. [Al(H₂O)₆]³⁺ tiene pKa 5,0, como el ácido acético.'],
    ],
    quiz: [
      ['¿Cuál es apolar aunque sus enlaces son polares?', ['CCl₄', 'NH₃', 'SO₂', 'CHCl₃'], 'Los cuatro dipolos C–Cl apuntan a los vértices de un tetraedro y se anulan. En el CHCl₃ un hidrógeno rompe la simetría.'],
      ['La forma de la molécula de NH₃ es', ['piramidal trigonal', 'trigonal plana', 'tetraédrica', 'angular'], 'Hay cuatro pares alrededor del nitrógeno, pero uno es libre. La forma se nombra solo con los átomos.'],
      ['Un puente de hidrógeno se forma entre', ['un H unido a N, O o F y un par libre de otro N, O o F', 'dos átomos de hidrógeno de moléculas vecinas', 'un H unido a C y un par libre de otro átomo de C', 'los iones H⁺ y OH⁻ que siempre hay en el agua'], 'Hace falta un hidrógeno con carga parcial positiva alta y un átomo pequeño con pares libres.'],
      ['El agua disuelve el NaCl porque', ['sus dipolos rodean y separan los iones', 'reacciona con el sodio', 'rompe los átomos de cloro', 'su densidad es parecida a la de la sal'], 'La hidratación libera casi lo mismo que cuesta separar los iones, y la entropía hace el resto.'],
      ['¿Cuál tiene el mayor ángulo de enlace?', ['CO₂', 'H₂O', 'NH₃', 'CH₄'], 'El carbono del CO₂ tiene dos zonas de electrones y ningún par libre: 180°.'],
    ],
    resuelto: () => { const c = Math.cos((52.25 * Math.PI) / 180), mu = 1.855 / (2 * c), t = 4.803 * 0.958; return { q: 'El momento dipolar del agua es 1,855 D, su ángulo es 104,5° y la distancia O–H, 95,8 pm. Halla el dipolo de cada enlace O–H y su carácter iónico.', pasos: [
      ['Descomponer el dipolo', 'El total es la suma de las componentes de los dos enlaces sobre el eje que divide el ángulo.', '<i>μ</i> = 2·<i>μ</i><sub>OH</sub>·cos(104,5°/2)'], ['Despejar', '', `<i>μ</i><sub>OH</sub> = 1,855 ÷ (2 × ${num(c, 4)}) = ${num(mu, 3)} D`], ['Dipolo si el enlace fuera iónico', 'Una carga completa separada 95,8 pm; 1 e·Å = 4,803 D.', `4,803 × 0,958 = ${num(t, 2)} D`], ['Comparar', '', `${num(mu, 3)} ÷ ${num(t, 2)} = ${num(mu / t, 2)}`],
    ], r: `${num(mu, 2)} D por enlace y ${num((100 * mu) / t, 0)} % de carácter iónico: el hidrógeno queda con una carga parcial cercana a +0,33.` }; },
    fuentes: ['brown', 'chang', 'gillespie', 'pauling', 'atkins'],
    escena: {
      cam: { az: 0.35, pol: 1.25, dist: 7, y: 0 },
      crear: (T, g) => { const o = { T, g, giro: new THREE.Group() }; g.add(o.giro); return o; },
      actualizar(o, r, p) {
        const { T, giro } = o, k = [p.m, p.pl, p.dip, p.red, p.sup].join(); if (o.k === k) return; o.k = k; giro.clear(); o.vec = [];
        const red = p.red && p.m === 'H2O', x = T.molecula(r.m, { k: 1.25, pares: p.pl && !p.sup }); giro.add(x.g); o.red = red; giro.scale.setScalar(red ? 0.62 : 1);
        if (p.sup && !red) { const c = r.ion || 0, n = x.at.length, at = x.at.map((a) => ({ ...a, q: a.q + c / n })); x.g.add(T.potencial(at, { vmax: c ? 1.4 : 0.36 })); }
        if (p.dip && x.dip && r.polar && !red) { const u = x.dip.clone(), z = p.sup ? 2 : 1.15, a = u.clone().multiplyScalar(-0.5).add(new THREE.Vector3(0, 0, z)), b = u.clone().multiplyScalar(1.15).add(new THREE.Vector3(0, 0, z)); giro.add(T.flecha(a.toArray(), b.toArray(), '#FF6FA6', 0.038)); const e = T.etiqueta('δ−', { alto: 0.36, color: '#FFB3CF' }), f = T.etiqueta('δ+', { alto: 0.36, color: '#FFB3CF' }); e.position.copy(b).addScaledVector(u, 0.28); f.position.copy(a).addScaledVector(u, -0.28); giro.add(e, f); }
        if (red) {
          const V = (v) => v.clone(), q = QUIM.datos.MOLECULAS[0], L = 3.15, base = T.molecula(q, { k: 1.25 }), par = [new THREE.Vector3(0, 0.55, 0.83), new THREE.Vector3(0, 0.55, -0.83)].map((v) => v.normalize());
          base.dirs.map((u) => [u, par[0]]).concat(par.map((u) => [u, base.dirs[0]])).forEach(([u, loc], i) => { const w = T.molecula(q, { k: 1.25 }).g, ancla = new THREE.Group(); w.quaternion.setFromUnitVectors(V(loc), V(u).negate()); ancla.add(w); ancla.position.copy(u).multiplyScalar(L); giro.add(ancla); o.vec.push([ancla, u, i]); for (let j = 0; j < 5; j++) { const s = T.esfera(0.04, '#9FE0FF', { emis: 0.8 }); s.position.copy(u).multiplyScalar(i < 2 ? 1.72 + j * 0.17 : 0.92 + j * 0.17); giro.add(s); } });
        }
      },
      animar(o, t) { o.giro.rotation.y = Math.sin(t * 0.35) * 0.9; o.giro.position.y = Math.sin(t * 0.8) * 0.05; (o.vec || []).forEach(([a, u, i]) => a.position.copy(u).multiplyScalar(3.15 + Math.sin(t * 2.2 + i * 1.7) * 0.07)); },
    },
  });
})();
