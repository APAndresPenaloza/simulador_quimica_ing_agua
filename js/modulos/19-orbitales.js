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
    id: 'orbitales', sim: 'ψ', grupo: 'general', unidad: 'U1', orden: 1.2, corto: 'Orbitales atómicos', titulo: 'El átomo hidrogenoide: orbitales, nodos y espectro',
    claves: 'schrödinger función de onda números cuánticos nodos radial angular balmer lyman espectro hidrógeno bohr probabilidad s p d f',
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
    preguntas: [
      ['¿Por qué el pico de <i>r</i>²<i>R</i>² del 1s está en <i>a</i>₀ si |ψ|² es máximo en el núcleo?', '|ψ|² es probabilidad por unidad de volumen. La probabilidad de estar a una distancia r suma todo el volumen de esa capa, que crece como 4πr². En el núcleo ese volumen es cero; lejos, la exponencial lo anula. El producto es máximo en r = a₀ = 52,9 pm.'],
      ['Compara el 2s con el 2p: ¿cuál penetra más cerca del núcleo y qué consecuencia tiene en un átomo con varios electrones?', 'El 2s: tiene un pico pequeño antes de su nodo y densidad en el propio núcleo, donde el 2p se anula. Por eso el 2s siente más carga nuclear, queda con menos energía que el 2p y se llena primero.'],
      ['Si Z se duplica, ¿cómo cambian la energía y el tamaño del orbital? Compruébalo con He⁺.', 'La energía va con Z²: se multiplica por cuatro, de −13,6 a −54,4 eV. El tamaño va con 1/Z: el radio medio del 1s baja de 1,5 a 0,75 a₀.'],
      ['¿Por qué las líneas de una serie se amontonan cerca de su límite?', 'Porque los niveles se juntan: E = −13,6/n². Entre n = 10 y n = 11 casi no hay diferencia, así que los saltos desde niveles altos tienen casi la misma energía que la ionización. El límite de Balmer está cerca de 365 nm.'],
    ],
    quiz: [
      ['El orbital 3p tiene, entre radiales y angulares,', ['2 nodos', '1 nodo', '3 nodos', '0 nodos'], 'En total son n − 1 = 2: uno radial (n − l − 1) y uno angular (l).'],
      ['¿Cuál conjunto de números cuánticos es imposible?', ['n = 2, l = 2, m = 0', 'n = 3, l = 2, m = −1', 'n = 4, l = 0, m = 0', 'n = 2, l = 1, m = 1'], 'l va de 0 a n − 1: con n = 2 solo puede ser 0 o 1. No existe un orbital 2d.'],
      ['En el átomo de hidrógeno, el 3s, el 3p y el 3d tienen', ['la misma energía', 'energías que crecen en ese orden', 'el mismo tamaño y la misma forma', 'el mismo número de nodos radiales'], 'Con un solo electrón la energía depende solo de n. Con varios electrones, el apantallamiento separa las subcapas.'],
      ['La línea roja del hidrógeno, de 656 nm, sale del salto', ['de n = 3 a n = 2', 'de n = 2 a n = 1', 'de n = 4 a n = 2', 'de n = 2 a n = 3'], 'ΔE = 13,6 × (1/4 − 1/9) = 1,89 eV. El salto 2 → 1 es ultravioleta y el 2 → 3 absorbe luz.'],
      ['|ψ|² en un punto indica', ['la densidad de probabilidad de hallar ahí el electrón', 'la trayectoria que sigue el electrón al pasar por ahí', 'la energía que tiene el electrón en ese punto', 'la carga nuclear que siente el electrón en ese punto'], 'La mecánica cuántica no da trayectorias. |ψ|² por un volumen pequeño es la probabilidad de encontrarlo en ese volumen.'],
    ],
    resuelto: () => { const x = Q.transicion(4, 2); return { q: 'Calcula la longitud de onda del fotón que emite el hidrógeno al pasar de n = 4 a n = 2 y di si se ve.', pasos: [
      ['Energía de cada nivel', '', '<i>E</i><sub>4</sub> = −13,606/16 = −0,850 eV;   <i>E</i><sub>2</sub> = −13,606/4 = −3,401 eV'], ['Energía del fotón', 'Es la diferencia entre los dos niveles.', `Δ<i>E</i> = −0,850 − (−3,401) = ${num(x.dE, 3)} eV`], ['Longitud de onda', 'Con <i>hc</i> = 1.239,84 eV·nm:', `<i>λ</i> = 1.239,84 ÷ ${num(x.dE, 3)} = ${num(x.lambda, 0)} nm`],
    ], r: `${num(x.lambda, 0)} nm, luz azul verdosa: es la segunda línea de la serie de Balmer y se ve a simple vista en una lámpara de hidrógeno.` }; },
    fuentes: ['atkins', 'levine', 'chang', 'nist', 'codata'],
    escena: {
      cam: { az: 0.6, pol: 1.2, dist: 9.6, y: 0.2 },
      crear(T3, g) { const o = { T: T3, g, nube: null, k: '' }; o.nucleo = T3.esfera(0.07, '#F2CF3B', { emis: 0.9 }); g.add(o.nucleo); o.et = T3.etiqueta('2p', { alto: 0.46, fondo: true }); o.et.position.set(0, 2.75, 0); g.add(o.et); const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), q = x.createRadialGradient(16, 16, 1, 16, 16, 15); q.addColorStop(0, '#fff'); q.addColorStop(0.5, 'rgba(255,255,255,.75)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 32, 32); o.punto = new THREE.CanvasTexture(c); o.eje = new THREE.Group(); [[[0, -2.5, 0], [0, 2.4, 0], 'z'], [[-2.6, 0, 0], [2.6, 0, 0], 'x'], [[0, 0, -2.6], [0, 0, 2.6], 'y']].forEach(([a, b, t]) => { o.eje.add(T3.barra(a, b, 0.006, '#7FA6B1', { op: 0.55 })); const e = T3.etiqueta(t, { alto: 0.26, color: '#A3C9D1' }); e.position.set(...b.map((v) => v * 1.06)); if (t !== 'z') o.eje.add(e); }); g.add(o.eje); return o; },
      actualizar(o, r) {
        const k = `${r.n}${r.l}${r.m}${r.Z}`; o.et.texto(F.plano(r.nombre).replace(/^[spdf]/, r.n + '$&').replace('z2', 'z²').replace('x2−y2', 'x²−y²').replace(/^(\dp)([xyz])$/, '$1 ($2)'));
        if (o.k === k) return; o.k = k; if (o.nube) { o.g.remove(o.nube); o.nube.geometry.dispose(); o.nube.material.dispose(); }
        const nb = Q.nubeOrbital(r.n, r.l, r.m, r.Z, 15000), s = 2.3 / nb.r90, pos = nb.pos.map((v) => v * s), c = new Float32Array(nb.signo.length * 3), az = T3col('#58B4F0'), ro = T3col('#FF5C9A');
        nb.signo.forEach((v, i) => c.set(v > 0 ? az : ro, 3 * i));
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
        o.nube = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.092, map: o.punto, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false, toneMapped: false, fog: false })); o.g.add(o.nube);
        function T3col(h) { const x = new THREE.Color(h).convertSRGBToLinear(); return [x.r, x.g, x.b]; }
      },
      animar(o, t, dt) { if (o.nube) { o.nube.rotation.y += dt * 0.12; o.eje.rotation.y = o.nube.rotation.y; } },
    },
  });
})();
