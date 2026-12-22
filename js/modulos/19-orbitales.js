/* Unidad 1. Átomo hidrogenoide: orbitales como densidad de probabilidad, nodos, niveles de energía y espectro. */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM, { num, util } = F, A0 = D.CTE.a0;
  const SUB = ['1s', '2s', '2p', '3s', '3p', '3d', '4s', '4p', '4d', '4f', '5s', '5p', '5d', '5f'];
  const ORIENT = { 1: ['mp', Q.ANGULAR[1]], 2: ['md', Q.ANGULAR[2]], 3: ['mf', Q.ANGULAR[3]] };
  const nl = (s) => [Number(s[0]), 'spdf'.indexOf(s[1])], ops = (l) => Object.entries(Q.ANGULAR[l]).map(([k, v]) => [k, F.plano(v.n)]);
  const IONES = [[1, 'H (Z = 1)'], [2, 'He⁺ (Z = 2)'], [3, 'Li²⁺ (Z = 3)']];
  const pl = (n, a, b = a + 's') => `${n} ${n === 1 ? a : b}`;
  const region = (l) => (l < 380 ? 'ultravioleta' : l <= 750 ? 'visible' : 'infrarrojo');
  QUIM.modulo({
    id: 'orbitales', grupo: 'general', unidad: 'U1', orden: 1.2, corto: 'Orbitales atómicos', titulo: 'El átomo hidrogenoide: orbitales, nodos y espectro',
    idea: 'La ecuación de Schrödinger para un electrón y un núcleo da funciones de onda ψ<sub>nlm</sub>: su cuadrado es la densidad de probabilidad y sus números cuánticos fijan la energía, la forma y los nodos.',
    controles: [
      { id: 'orb', et: 'Subcapa (n, l)', tipo: 'lista', ini: '2p', ops: SUB.map((s) => [s, s]) },
      { id: 'mp', et: 'Orientación del orbital p', tipo: 'lista', ini: 'z', ops: ops(1), si: (p) => nl(p.orb)[1] === 1 },
      { id: 'md', et: 'Orientación del orbital d', tipo: 'lista', ini: 'z2', ops: ops(2), si: (p) => nl(p.orb)[1] === 2 },
      { id: 'mf', et: 'Orientación del orbital f', tipo: 'lista', ini: 'z3', ops: ops(3), si: (p) => nl(p.orb)[1] === 3 },
      { id: 'Z', et: 'Átomo o ion de un electrón', tipo: 'lista', ini: 1, ops: IONES },
      { id: 'ni', et: 'Transición: nivel inicial', un: '', min: 1, max: 8, paso: 1, ini: 3 },
      { id: 'nf', et: 'Transición: nivel final', un: '', min: 1, max: 8, paso: 1, ini: 2, ayuda: 'Si el final es más bajo, el átomo emite un fotón; si es más alto, lo absorbe.' },
    ],
    escenarios: [['1s: sin nodos', { orb: '1s', Z: 1 }], ['2s: un nodo esférico', { orb: '2s', Z: 1 }], ['3d<sub>z²</sub>: conos nodales', { orb: '3d', md: 'z2' }], ['Línea Hα (3 → 2)', { orb: '3p', ni: 3, nf: 2 }], ['He⁺: más compacto', { orb: '2p', Z: 2 }], ['Lyman α (2 → 1)', { orb: '2p', ni: 2, nf: 1 }]],
    calcular(p) {
      const [n, l] = nl(p.orb), Z = Number(p.Z), m = l ? p[ORIENT[l][0]] : 's', M = Q.masaNucleo(Z);
      if (p.ni === p.nf) throw new Error('Elige niveles distintos para la transición.');
      const E = Q.energiaNivel(n, Z, M), rm = Q.radioMedio(n, l, Z), nodos = Q.nodosRadiales(n, l, Z), dist = Q.distribucionRadial(n, l, Z, 360);
      const pico = dist.reduce((a, q) => (q[1] > a[1] ? q : a), [0, 0])[0], r90 = Q.radioQueEncierra(n, l, 0.9, Z), tr = Q.transicion(p.ni, p.nf, Z, M);
      return { n, l, m, Z, M, E, rm, nodos, dist, pico, r90, tr, nombre: Q.ANGULAR[l][m].n, Eion: -E, lamb: tr.lambda, serie: Q.SERIES[Math.min(p.ni, p.nf)] || 'sin nombre propio' };
    },
    resultados: (r) => [
      ['Energía del nivel', r.E, 'eV', { principal: 1, d: 3 }], ['Radio medio ⟨r⟩', r.rm * A0, 'pm', { principal: 1, d: 1 }],
      ['Radio medio en radios de Bohr', r.rm, 'a₀', { d: 2 }], ['Radio más probable (pico de r²R²)', r.pico * A0, 'pm', { d: 1 }], ['Radio que encierra el 90 % de la probabilidad', r.r90 * A0, 'pm', { d: 0 }],
      ['Nodos radiales (n − l − 1)', String(r.nodos.length), '', { nota: r.nodos.length ? 'en r = ' + r.nodos.map((x) => num(x * A0, 1)).join(' y ') + ' pm' : 'ninguno' }], ['Nodos angulares (l)', String(r.l), ''],
      ['Electrones que caben en la subcapa', String(2 * (2 * r.l + 1)), ''], ['Energía para ionizar desde este nivel', r.Eion * 96.4853, 'kJ/mol', { d: 1 }],
      [`Fotón ${r.tr.emision ? 'emitido' : 'absorbido'} en la transición`, Math.abs(r.tr.dE), 'eV', { d: 4 }], ['Longitud de onda (vacío)', r.lamb, 'nm', { d: 2, nota: `serie de ${r.serie}, ${region(r.lamb)}` }], ['Frecuencia', r.tr.nu, 'Hz'],
    ],
    revision: (r) => [
      { ok: true, t: r.n === 1 ? 'El 1s no tiene nodos: ψ conserva el signo en todo el espacio.' : `${r.n}${'spdf'[r.l]} tiene ${pl(r.n - 1, 'nodo')} en total: ${pl(r.nodos.length, 'radial', 'radiales')} y ${pl(r.l, 'angular', 'angulares')}.` },
      { ok: null, t: r.n === 1 ? 'El nivel 1 tiene un solo orbital. En los niveles superiores, con un solo electrón, todos los orbitales de un mismo n tienen la misma energía; en átomos con más electrones el apantallamiento los separa.' : `En un ion de un electrón la energía solo depende de n: los ${r.n * r.n} orbitales del nivel ${r.n} están degenerados. En átomos con más electrones el apantallamiento separa s, p, d y f.` },
      { ok: r.lamb >= 380 && r.lamb <= 750 ? true : null, t: r.lamb >= 380 && r.lamb <= 750 ? `La línea de ${num(r.lamb, 1)} nm se ve: cae en el espectro visible.` : `La línea de ${num(r.lamb, 1)} nm está en el ${region(r.lamb)}; el ojo no la ve.` },
    ],
    viendo: (r) => `Cada punto es una posición posible del electrón, sorteada con la densidad |ψ|² del orbital ${F.plano(r.nombre).replace(/^[spdf]/, r.n + '$&')}: donde hay más puntos, más probable es encontrarlo. ${r.n === 1 ? 'El 1s no tiene nodos, así que toda la nube tiene el mismo signo de ψ.' : 'El color marca el signo de ψ (azul positivo, rosado negativo); entre los dos colores pasa una superficie nodal.'} El 90 % de la nube queda dentro de ${num(r.r90 * A0, 0)} pm.`,
    ojo: 'Un orbital no es la órbita por la que gira el electrón, como en el modelo de Bohr: es una función de onda. Lo que se dibuja es dónde es probable encontrarlo, y el «tamaño» depende de qué porcentaje de probabilidad se encierre.',
    modelo(r) {
      return [
        { t: 'Energía del ion hidrogenoide', f: '<i>E</i><sub>n</sub> = −<i>R</i><sub>y</sub>·<i>Z</i>²·(<i>μ</i>/<i>m</i><sub>e</sub>) ÷ <i>n</i>², con <i>R</i><sub>y</sub> = 13,6057 eV', s: `−13,6057 eV × ${r.Z}² × ${util(1 / (1 + D.CTE.meU / r.M), 6)} ÷ ${r.n}² = <b>${num(r.E, 4)} eV</b>` },
        { t: 'Función de onda separable', f: 'ψ<sub>nlm</sub>(<i>r</i>, θ, φ) = <i>R</i><sub>nl</sub>(<i>r</i>)·<i>Y</i><sub>lm</sub>(θ, φ)', s: `<i>R</i><sub>nl</sub> ∝ e<sup>−ρ/2</sup>·ρ<sup>l</sup>·<i>L</i><sub>n−l−1</sub><sup>2l+1</sup>(ρ), con ρ = 2<i>Z</i><i>r</i> ÷ (<i>n</i><i>a</i>₀)` },
        { t: 'Radio medio', f: '⟨<i>r</i>⟩ = [3<i>n</i>² − <i>l</i>(<i>l</i> + 1)]·<i>a</i>₀ ÷ (2<i>Z</i>)', s: `[3·${r.n}² − ${r.l}·${r.l + 1}] × 52,918 pm ÷ (2·${r.Z}) = <b>${num(r.rm * A0, 1)} pm</b>` },
        { t: 'Fórmula de Rydberg', f: '1/λ = <i>R</i><sub>H</sub>·<i>Z</i>²·(1/<i>n</i><sub>bajo</sub>² − 1/<i>n</i><sub>alto</sub>²)', s: `λ = <i>hc</i> ÷ |Δ<i>E</i>| = 1 239,84 eV·nm ÷ ${num(Math.abs(r.tr.dE), 4)} eV = <b>${num(r.lamb, 2)} nm</b>` },
      ];
    },
    grafica(r, p) {
      const k = A0, se = [{ nombre: 'r²R²(r)', color: 1, puntos: r.dist.map(([x, y]) => [x * k, y / k]), area: true }];
      const nb = Math.min(p.ni, p.nf), lin = []; for (let ni = nb + 1; ni <= nb + 8; ni++) lin.push([ni, Q.transicion(ni, nb, r.Z, r.M).lambda]);
      return [
        { titulo: r.nodos.length ? `La probabilidad radial se anula en ${r.nodos.length === 1 ? 'el nodo' : `los ${r.nodos.length} nodos`} y tiene ${r.n - r.l} máximos` : `La probabilidad radial tiene un solo máximo, en ${num(r.pico * k, 0)} pm`, ejeX: { et: 'Distancia al núcleo r', un: 'pm', min: 0, max: Math.min(r.dist[r.dist.length - 1][0] * k, r.r90 * k * 1.6) }, ejeY: { et: 'Densidad radial', un: '1/pm', min: 0 }, series: se, refs: [...r.nodos.map((x, i) => ({ x: x * k, et: 'nodo', fila: i })), { x: r.rm * k, et: '⟨r⟩', fila: 2 }] },
        { titulo: `Las líneas de la serie de ${r.serie.split(' ')[0]} se juntan hacia el límite de ${num(Q.transicion(99999, nb, r.Z, r.M).lambda, 1)} nm`, ejeX: { et: 'Nivel inicial de la emisión', min: nb + 1, max: nb + 8, paso: 1 }, ejeY: { et: 'Longitud de onda', un: 'nm', min: Math.floor((Q.transicion(99999, nb, r.Z, r.M).lambda * 0.8) / 50) * 50 }, series: [{ nombre: 'Línea de emisión', color: 4, puntos: lin }], refs: [{ y: Q.transicion(99999, nb, r.Z, r.M).lambda, et: 'límite de la serie', izq: 1 }], puntos: p.nf < p.ni ? [{ x: p.ni, y: r.lamb, et: `${num(r.lamb, 1)} nm` }] : [] },
      ];
    },
    niveles: 3,
    reto(z) {
      if (z.nivel === 1) { const n = z.ent(2, 6), l = z.ent(0, Math.min(3, n - 1)); return { q: `¿Cuántos nodos radiales tiene un orbital ${n}${'spdf'[l]}?`, r: n - l - 1, un: '', abs: 0, e: `Nodos radiales = n − l − 1 = ${n} − ${l} − 1 = ${n - l - 1}. Además tiene ${l} nodos angulares.` }; }
      if (z.nivel === 2) { const a = z.ent(2, 4), b = z.ent(a + 1, 7), L = Q.transicion(b, a, 1, Q.masaNucleo(1)).lambda; return { q: `Un átomo de hidrógeno pasa del nivel ${b} al ${a}. ¿Qué longitud de onda tiene el fotón emitido?`, r: L, un: 'nm', tol: 0.01, e: `ΔE = 13,598 eV × (1/${a}² − 1/${b}²) = ${num(1239.84 / L, 4)} eV; λ = 1 239,84 ÷ ΔE = ${num(L, 1)} nm.` }; }
      const Z = z.ent(2, 3), n = z.ent(1, 3), E = -Q.energiaNivel(n, Z, Q.masaNucleo(Z)) * 96.4853; return { q: `¿Cuánta energía (kJ/mol) hace falta para arrancar el electrón de ${Z === 2 ? 'He⁺' : 'Li²⁺'} que está en el nivel n = ${n}?`, r: E, un: 'kJ/mol', tol: 0.01, e: `E = 13,6 eV × ${Z}² ÷ ${n}² = ${num(E / 96.4853, 2)} eV por átomo; × 96,485 = ${num(E, 0)} kJ/mol.` };
    },
    teoria: [
      { t: 'De Bohr a Schrödinger', p: ['El modelo de Bohr acertó con las energías del hidrógeno porque impuso que el momento angular estuviera cuantizado, pero describe trayectorias que el principio de incertidumbre prohíbe. La mecánica cuántica reemplaza la órbita por una función de onda ψ que cumple la ecuación de Schrödinger independiente del tiempo; para un electrón en el campo de un núcleo de carga Ze la ecuación tiene solución exacta.'], ec: '−(ħ²/2μ)∇²ψ − (<i>Z</i><i>e</i>²/4πε₀<i>r</i>)ψ = <i>E</i>ψ' },
      { t: 'Números cuánticos', p: ['La solución exige tres números enteros: n = 1, 2, 3… fija la energía y el tamaño; l = 0 … n − 1 fija la forma (s, p, d, f) y el momento angular; m<sub>l</sub> = −l … +l, la orientación. El espín m<sub>s</sub> = ±½ no sale de esta ecuación: aparece en la teoría relativista de Dirac y se agrega para explicar el principio de exclusión.'] },
      { t: 'Densidad de probabilidad y distribución radial', p: ['|ψ|² dV es la probabilidad de hallar al electrón en el volumen dV. La probabilidad de hallarlo a una distancia entre r y r + dr es P(r) dr = r²R²(r) dr: el factor r² hace que la densidad radial del 1s valga cero en el núcleo aunque |ψ|² sea máximo allí, y que su pico quede en r = a₀/Z, el radio de Bohr.'], ec: '∫₀<sup>∞</sup> <i>r</i>²<i>R</i><sub>nl</sub>²(<i>r</i>) d<i>r</i> = 1' },
      { t: 'Nodos', p: ['Un orbital tiene n − 1 superficies nodales donde ψ = 0: n − l − 1 son esferas (nodos radiales) y l son planos o conos (nodos angulares). Al cruzar un nodo, ψ cambia de signo; ese signo es el que decide si dos orbitales se combinan de forma enlazante o antienlazante.'] },
      { t: 'Espectro de emisión', p: ['Al bajar de nivel, el átomo emite un fotón con la diferencia de energía. Las líneas que terminan en el mismo nivel forman una serie (Lyman en n = 1, Balmer en n = 2) que converge al límite de ionización. Usar la masa reducida μ = m<sub>e</sub>M/(m<sub>e</sub> + M) en lugar de la masa del electrón corrige la constante de Rydberg en 0,05 % para el hidrógeno.'], ec: 'Δ<i>E</i> = <i>h</i>ν = <i>hc</i>/λ' },
    ],
    supuestos: ['Un solo electrón: para átomos con varios electrones las energías dependen también de l y se estiman con la carga nuclear efectiva (módulo de tabla periódica).', 'Núcleo puntual; se usa la masa reducida en las energías, pero no en la forma de los orbitales.', 'Sin estructura fina, efecto Lamb ni espín-órbita: por eso la energía de ionización calculada del H difiere de la medida en 1 parte en 10⁵.', 'Los orbitales p, d y f se dibujan en su forma real (combinaciones de m<sub>l</sub> = ±|m|), que es la que se usa en química.', 'La nube se sortea con una semilla fija: siempre son los mismos puntos para el mismo orbital.'],
    preguntas: ['¿Por qué el pico de r²R² del 1s está en a₀ si |ψ|² es máximo en el núcleo?', 'Compara el 2s con el 2p: ¿cuál penetra más cerca del núcleo y qué consecuencia tiene eso en un átomo con varios electrones?', 'Si Z se duplica, ¿cómo cambian la energía y el tamaño del orbital? Compruébalo con He⁺.', '¿Por qué las líneas de una serie se amontonan cerca de su límite?'],
    fuentes: ['atkins', 'levine', 'chang', 'nist', 'codata'],
    escena: {
      cam: { az: 0.6, pol: 1.2, dist: 10, y: 0.3 },
      crear(T3, g) { const o = { T: T3, g, nube: null, k: '' }; o.nucleo = T3.esfera(0.09, '#F2CF3B', { emis: 0.6 }); g.add(o.nucleo); o.et = T3.etiqueta('2p', { alto: 0.42 }); o.et.position.set(0, 2.75, 0); g.add(o.et); return o; },
      actualizar(o, r) {
        const k = `${r.n}${r.l}${r.m}${r.Z}`; o.et.texto(F.plano(r.nombre).replace(/^[spdf]/, r.n + '$&').replace('z2', 'z²').replace('x2−y2', 'x²−y²'));
        if (o.k === k) return; o.k = k; if (o.nube) { o.g.remove(o.nube); o.nube.geometry.dispose(); o.nube.material.dispose(); }
        const nb = Q.nubeOrbital(r.n, r.l, r.m, r.Z, 9000), s = 2.3 / nb.r90, pos = nb.pos.map((v) => v * s), c = new Float32Array(nb.signo.length * 3), az = T3col('#58B4F0'), ro = T3col('#FF5C9A');
        nb.signo.forEach((v, i) => c.set(v > 0 ? az : ro, 3 * i));
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
        o.nube = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.055, vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false })); o.g.add(o.nube);
        function T3col(h) { const x = new THREE.Color(h).convertSRGBToLinear(); return [x.r, x.g, x.b]; }
      },
      animar(o, t, dt) { if (o.nube) o.nube.rotation.y += dt * 0.12; },
    },
  });
})();
