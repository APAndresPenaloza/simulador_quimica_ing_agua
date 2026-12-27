/* Unidad 1. Modelos atómicos, de Dalton a la nube cuántica, puestos a prueba con las partículas alfa de Rutherford. */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM, { num, util, cien } = F;
  const MOD = { dalton: ['Dalton (1803)', 'esfera maciza'], thomson: ['Thomson (1904)', 'carga positiva repartida con electrones dentro'], rutherford: ['Rutherford (1911)', 'núcleo diminuto y electrones alrededor'], bohr: ['Bohr (1913)', 'electrones en órbitas de energía fija'], cuantico: ['Mecánica cuántica (1926)', 'núcleo y nube de probabilidad'] };
  const nucleo = (m) => ['rutherford', 'bohr', 'cuantico'].includes(m);
  const uno = (f) => (f > 0 ? (1 / f >= 1e6 ? cien(1 / f, 1) : num(Number((1 / f).toPrecision(2)), 0)) : '');
  QUIM.modulo({
    id: 'modelos', sim: 'Ru', grupo: 'general', unidad: 'U1', orden: 0.8, corto: 'Modelos atómicos', titulo: 'Modelos atómicos y el experimento de Rutherford',
    claves: 'dalton thomson rutherford bohr schrödinger electrón rayos catódicos lámina de oro partículas alfa núcleo historia del átomo',
    idea: 'Un modelo vale mientras explique los experimentos. Lanzar partículas alfa contra una lámina de oro descartó la esfera de carga repartida: que unas pocas rebotaran solo se entiende si la carga positiva está en un núcleo diez mil veces más pequeño que el átomo.',
    controles: [
      { id: 'mo', et: 'Modelo del átomo', tipo: 'lista', ini: 'rutherford', ops: Object.entries(MOD).map(([k, x]) => [k, x[0]]) },
      { id: 'la', et: 'Lámina', tipo: 'lista', ini: 'Au', ops: Object.entries(D.LAMINAS).map(([k, x]) => [k, `${x.nombre} (Z = ${D.ELEM[k].Z})`]) },
      { id: 'E', et: 'Energía de las partículas alfa', un: 'MeV', min: 2, max: 12, paso: 0.1, ini: 7.7, ayuda: '7,7 MeV es la del polonio-214, que usaron Geiger y Marsden.' },
      { id: 'e', et: 'Espesor de la lámina', un: 'µm', min: 0.05, max: 5, log: true, ini: 0.4 },
      { id: 'th', et: 'Desviación que se cuenta: más de', un: '°', min: 5, max: 170, paso: 1, ini: 90 },
    ],
    escenarios: [['Geiger y Marsden, 1909', { mo: 'rutherford', la: 'Au', E: 7.7, e: 0.4, th: 90 }], ['Lo que esperaba Thomson', { mo: 'thomson', la: 'Au', E: 7.7, e: 0.4, th: 90 }], ['Aluminio: poca carga en el núcleo', { mo: 'rutherford', la: 'Al', E: 7.7, e: 0.4, th: 90 }], ['Desviaciones pequeñas, mayores que 10°', { mo: 'rutherford', la: 'Au', E: 7.7, e: 0.4, th: 10 }], ['Átomo de Bohr', { mo: 'bohr', la: 'Au', E: 5, e: 0.4, th: 60 }], ['La nube cuántica', { mo: 'cuantico', la: 'Au', E: 7.7, e: 0.4, th: 90 }]],
    calcular(p) {
      const el = D.ELEM[p.la], L = D.LAMINAS[p.la], A = Math.round(el.masa), r = Q.rutherford({ Z: el.Z, E: p.E, th: p.th, rho: L.rho, M: el.masa, e: p.e }), Rn = Q.radioNuclear(A), Ra = L.r * 1000; // fm
      const maxT = ((r.D / Ra) * 180) / Math.PI, capas = p.e * 1e6 / (2 * L.r), acum = maxT * Math.sqrt(capas); // desviación máxima en la esfera de Thomson y acumulada al azar
      const f = nucleo(p.mo) ? Math.min(1, r.f) : 0;
      return { el, L, A, ...r, f, Rn, Ra, maxT, acum, capas, razon: Ra / Rn, toca: r.D < Rn + Q.radioNuclear(4), con: nucleo(p.mo), multi: r.f > 0.05 };
    },
    resultados: (r, p) => [
      [`Partículas desviadas más de ${num(p.th, 0)}°`, r.con ? `1 de cada ${uno(r.f)}` : p.mo === 'thomson' ? 'prácticamente ninguna' : 'el modelo no lo predice', '', { principal: 1 }], ['Distancia mínima al núcleo, de frente', r.D, 'fm', { principal: 1, d: 1 }],
      [`Parámetro de impacto para ${num(p.th, 0)}°`, r.b, 'fm', { d: 1, nota: 'qué tan centrada debe ir la partícula' }], ['Radio del núcleo', r.Rn, 'fm', { d: 1, nota: '1,2·A^(1/3)' }], ['Radio del átomo', r.Ra / 1000, 'pm', { d: 0 }], ['El átomo es más grande que su núcleo', num(Number(r.razon.toPrecision(2)), 0), 'veces'], ['Desviación máxima en un átomo de Thomson', r.maxT, '°', { cifras: 2, nota: `sumada al azar en toda la lámina: cerca de ${num(r.acum, 1)}°` }], ['Capas de átomos en la lámina', num(Number(r.capas.toPrecision(2)), 0), ''],
    ],
    revision: (r, p) => [
      { ok: r.con, t: r.con ? `El modelo de ${MOD[p.mo][0].split(' (')[0]} tiene un núcleo que concentra la carga: explica que 1 de cada ${uno(r.f)} partículas se desvíe más de ${num(p.th, 0)}°.` : p.mo === 'thomson' ? `Con la carga repartida en todo el átomo, cada choque desvía a lo sumo ${util(r.maxT, 2)}°. Rebotes de más de 90° son imposibles: Rutherford tuvo que abandonar el modelo.` : 'La esfera de Dalton no tiene partes ni carga: no puede explicar la electricidad ni las desviaciones medidas.' },
      { ok: r.toca ? false : true, t: r.toca ? `La partícula llega a ${num(r.D, 1)} fm y toca el núcleo (${num(r.Rn + Q.radioNuclear(4), 1)} fm entre centros): aparece la fuerza nuclear y la fórmula de Rutherford deja de valer.` : `La partícula se detiene a ${num(r.D, 1)} fm, fuera del núcleo: solo actúa la repulsión eléctrica y la fórmula vale.` },
      ...(r.con && r.multi ? [{ ok: false, t: 'Más del 5 % de las partículas se desvía: ya no se puede suponer un solo choque por partícula.' }] : []),
    ],
    viendo: (r, p) => `${MOD[p.mo][0]}: ${MOD[p.mo][1]}. ${r.con ? 'Las partículas que pasan lejos del centro siguen casi rectas; las que van de frente al núcleo rebotan (en rosado). En el dibujo el núcleo está muy agrandado.' : p.mo === 'thomson' ? 'Las partículas alfa atraviesan la carga repartida sin desviarse apenas.' : 'Las partículas chocan con una bola maciza, algo que nunca se observó.'}`,
    ojo: 'Imaginar que el modelo de Bohr es la imagen correcta del átomo. Sirve para el hidrógeno, pero los electrones no siguen órbitas: la mecánica cuántica solo da la probabilidad de encontrarlos en cada región.',
    modelo: (r, p) => [
      { t: 'Distancia mínima en un choque de frente', f: '<i>D</i> = 2<i>Z</i>·<i>e</i>²/(4πε₀<i>E</i>) = 2<i>Z</i>·1,44 MeV·fm ÷ <i>E</i>', s: `2 × ${r.el.Z} × 1,44 ÷ ${num(p.E, 1)} = <b>${num(r.D, 1)} fm</b>` },
      { t: 'Parámetro de impacto y ángulo', f: '<i>b</i> = (<i>D</i>/2)·cot(<i>θ</i>/2)', s: `(${num(r.D, 1)} ÷ 2) × cot(${num(p.th / 2, 1)}°) = <b>${num(r.b, 1)} fm</b>` },
      { t: 'Fracción desviada más de θ', f: '<i>f</i> = <i>n</i>·<i>t</i>·π<i>b</i>²', s: `${cien(r.n)} m⁻³ × ${util(p.e)}·10⁻⁶ m × π × (${num(r.b, 1)}·10⁻¹⁵ m)² = <b>${cien(r.n * p.e * 1e-6 * Math.PI * (r.b * 1e-15) ** 2)}</b>${r.con ? '' : ' (si hubiera núcleo)'}` },
      { t: 'Desviación máxima en la esfera de Thomson', f: '<i>θ</i><sub>máx</sub> ≈ <i>D</i>/<i>R</i>', s: `${num(r.D, 1)} fm ÷ ${num(r.Ra, 0)} fm = ${cien(r.D / r.Ra)} rad = ${util(r.maxT, 2)}°` },
    ],
    grafica(r, p) {
      const xs = [...Array(56)].map((_, i) => 5 + i * 3), g = (la) => { const e = D.ELEM[la], L = D.LAMINAS[la]; return xs.map((t) => [t, Q.rutherford({ Z: e.Z, E: p.E, th: t, rho: L.rho, M: e.masa, e: p.e }).f]); }, otra = p.la === 'Al' ? 'Au' : 'Al';
      return { titulo: 'Fracción de partículas alfa desviadas más de un ángulo', ejeX: { et: 'Ángulo', un: '°', min: 0, max: 180, paso: 30 }, ejeY: { et: 'Fracción desviada', log: true, min: 1e-9, max: 1 }, series: [{ nombre: `Con núcleo, ${r.L.nombre}`, color: 1, puntos: g(p.la) }, { nombre: `Con núcleo, ${D.LAMINAS[otra].nombre}`, color: 5, puntos: g(otra) }], bandas: [{ x0: 0, x1: Math.min(12, 3 * r.acum), tono: 'gris', et: '' }], refs: [{ x: Math.min(12, 3 * r.acum), et: 'hasta aquí llega Thomson', fila: 0 }], puntos: r.con ? [{ x: p.th, y: r.f, et: `1 de cada ${uno(r.f)}` }] : [] };
    },
    niveles: 3,
    reto(z) {
      const la = z.de(['Au', 'Ag', 'Cu', 'Al', 'Pt']), el = D.ELEM[la], L = D.LAMINAS[la], E = z.paso(4, 9, 0.1);
      if (z.nivel === 1) { const d = (2 * el.Z * Q.KE2) / E; return { q: `Una partícula alfa de ${num(E, 1)} MeV va de frente contra un núcleo de ${L.nombre} (Z = ${el.Z}). ¿A qué distancia se detiene? Usa e²/(4πε₀) = 1,44 MeV·fm.`, r: d, un: 'fm', tol: 0.01, e: `Toda la energía cinética pasa a potencial: D = 2·${el.Z}·1,44 ÷ ${num(E, 1)} = ${num(d, 1)} fm.` }; }
      if (z.nivel === 2) { const th = z.de([30, 45, 60, 90, 120]), d = (2 * el.Z * Q.KE2) / E, b = d / 2 / Math.tan((th * Math.PI) / 360); return { q: `¿Con qué parámetro de impacto debe llegar una partícula alfa de ${num(E, 1)} MeV a un núcleo de ${L.nombre} (Z = ${el.Z}) para desviarse ${th}°?`, r: b, un: 'fm', tol: 0.015, e: `D = ${num(d, 1)} fm; b = (${num(d, 1)}/2)·cot(${num(th / 2, 1)}°) = ${num(b, 1)} fm.` }; }
      const th = z.de([60, 90, 120]), t = z.de([0.2, 0.4, 0.5, 1]), r = Q.rutherford({ Z: el.Z, E, th, rho: L.rho, M: el.masa, e: t }); return { q: `Una lámina de ${L.nombre} de ${num(t, 1)} µm (ρ = ${num(L.rho, 2)} g/cm³, M = ${num(el.masa, 2)} g/mol) recibe alfas de ${num(E, 1)} MeV. ¿Qué fracción se desvía más de ${th}°? Da el resultado multiplicado por 10⁵.`, r: r.f * 1e5, un: '× 10⁻⁵', tol: 0.03, e: `D = ${num(r.D, 1)} fm; b = ${num(r.b, 2)} fm; n = ρN<sub>A</sub>/M = ${cien(r.n)} m⁻³; f = n·t·πb² = ${cien(r.f)}.` };
    },
    teoria: [
      { t: 'Dalton: la materia es discontinua', p: ['Dalton explicó las leyes de proporciones definidas y múltiples suponiendo que cada elemento está hecho de átomos iguales e indivisibles que se combinan en razones de enteros pequeños. Dos ideas no resistieron: los átomos sí tienen partes y los de un mismo elemento pueden tener masas distintas (isótopos).'] },
      { t: 'Thomson: el electrón', p: ['En 1897 Thomson desvió rayos catódicos con campos eléctricos y magnéticos y halló la misma relación carga/masa con cualquier gas y cualquier metal: había una partícula común a todos los átomos, unas 1.800 veces más liviana que el hidrógeno. Millikan midió después su carga con gotas de aceite.', 'Como el átomo es neutro, Thomson propuso una esfera de carga positiva con electrones dentro.'], ec: '<i>e</i>/<i>m</i><sub>e</sub> = 1,759·10¹¹ C/kg;   <i>e</i> = 1,602·10⁻¹⁹ C', d: 'De las dos medidas sale la masa del electrón: 9,109·10⁻³¹ kg.' },
      { t: 'Rutherford: el núcleo', p: ['Geiger y Marsden contaron destellos de partículas alfa detrás y delante de láminas metálicas: casi todas pasaban, pero cerca de 1 de cada 8.000 rebotaba en una lámina gruesa de platino. Una carga repartida en todo el átomo no puede hacer eso. Rutherford dedujo que la carga positiva y casi toda la masa están en un núcleo de unos 10⁻¹⁴ m, y calculó cuántas partículas irían a cada ángulo.'], ec: '<i>b</i> = (<i>D</i>/2)·cot(<i>θ</i>/2);   <i>f</i>(>θ) = <i>n</i>·<i>t</i>·π<i>b</i>²', d: 'D, distancia mínima de frente; n, átomos por m³; t, espesor. La fracción crece con Z² y con 1/E².' },
      { t: 'Bohr: energía cuantizada', p: ['Un electrón que gira debería radiar y caer al núcleo en unos 10⁻¹¹ s. Bohr postuló órbitas estables con momento angular múltiplo de h/2π y emisión de luz solo al saltar entre ellas. Explicó con exactitud las líneas del hidrógeno, pero falla con dos o más electrones y no predice intensidades ni enlaces.'], ec: '<i>E</i><sub>n</sub> = −13,6 eV·<i>Z</i>²/<i>n</i>²;   <i>r</i><sub>n</sub> = 52,9 pm·<i>n</i>²/<i>Z</i>' },
      { t: 'La nube de probabilidad', p: ['De Broglie asoció una onda a cada partícula (λ = h/mv) y Heisenberg mostró que no se pueden conocer a la vez, con precisión ilimitada, la posición y el momento. La ecuación de Schrödinger entrega orbitales: funciones cuyo cuadrado es la probabilidad de encontrar el electrón. Los números cuánticos salen de resolverla, no se postulan.'], ec: 'Δ<i>x</i>·Δ<i>p</i> ≥ <i>h</i>/4π', d: 'Para un electrón confinado en 100 pm, la incertidumbre de su velocidad es de unos 580 km/s.' },
      { t: 'Qué es un buen modelo', p: ['Los modelos anteriores no son mentiras: son aproximaciones con un campo de validez. Para balancear una ecuación basta el átomo de Dalton; para explicar por qué el agua es polar hace falta la distribución de los electrones. Un modelo se cambia cuando aparece un dato que no puede explicar.'] },
    ],
    supuestos: ['Cada partícula alfa choca con un solo núcleo; vale mientras la fracción desviada sea menor que 5 %.', 'El núcleo se considera fijo: el retroceso importa en el aluminio (cerca de 15 % en el ángulo) y es despreciable en el oro.', 'No se incluye el apantallamiento de los electrones, que reduce las desviaciones de menos de 1°.', 'La desviación en el átomo de Thomson es una cota de orden de magnitud. En la escena, los tamaños y las trayectorias no están a escala.'],
    preguntas: [
      ['¿Por qué se usó oro y no una lámina de aluminio?', 'El oro se puede laminar a menos de medio micrómetro y su núcleo tiene 79 protones. La fracción desviada crece con Z²: con igual espesor, cada átomo de oro desvía unas 37 veces más partículas que uno de aluminio.'],
      ['Si el núcleo del oro tuviera el tamaño de una canica de 1 cm, ¿qué tamaño tendría el átomo?', 'El átomo es unas 20.000 veces más grande que el núcleo: mediría unos 200 m de diámetro, dos canchas de fútbol.'],
      ['¿Qué observación habría confirmado a Thomson?', 'Que ninguna partícula se desviara más de uno o dos grados: con la carga repartida cada átomo desvía a lo sumo centésimas de grado, y la suma al azar de miles de capas llega a cerca de un grado.'],
      ['¿Por qué el modelo de Bohr no explica la molécula de agua?', 'Trata un solo electrón en una órbita y no describe la repulsión entre electrones ni las direcciones de los enlaces. El ángulo de 104,5° sale de orbitales y pares de electrones, que son parte del modelo cuántico.'],
    ],
    quiz: [
      ['¿Qué resultado del experimento de la lámina de oro obligó a proponer el núcleo?', ['Unas pocas partículas se desviaron más de 90°', 'La mayoría de las partículas atravesó la lámina', 'La lámina se cargó negativamente', 'Todas las partículas perdieron la misma energía'], 'Que casi todas pasaran también lo admitía Thomson. Lo inexplicable eran los rebotes: exigen una carga positiva concentrada.'],
      ['El experimento de los rayos catódicos demostró que', ['el electrón está en todos los átomos', 'los átomos son indivisibles', 'el núcleo tiene neutrones', 'la energía del electrón está cuantizada'], 'La relación e/m era la misma con cualquier gas o metal: es una partícula común a toda la materia.'],
      ['¿Qué limitación del modelo de Rutherford resolvió Bohr?', ['Un electrón que gira debería radiar energía y caer al núcleo', 'No explicaba por qué el átomo es neutro', 'No tenía en cuenta la masa de los protones', 'Suponía que los átomos de un elemento son iguales'], 'La electrodinámica clásica predice el colapso del átomo; Bohr postuló estados estacionarios que no radian.'],
      ['En el modelo cuántico, un orbital es', ['una función que da la probabilidad de encontrar al electrón', 'la trayectoria circular que sigue el electrón a una distancia fija', 'una capa sólida de carga negativa alrededor del núcleo', 'el espacio que ocupan los protones en el centro del átomo'], 'El cuadrado de la función de onda es una densidad de probabilidad; no hay trayectoria definida.'],
      ['Si se duplica la energía de las partículas alfa, la fracción desviada más de 90°', ['baja a la cuarta parte', 'se duplica', 'no cambia', 'baja a la mitad'], 'La distancia D es proporcional a 1/E, y la fracción a b², es decir, a 1/E².'],
    ],
    resuelto: () => { const r = Q.rutherford({ Z: 79, E: 5.5, th: 90, rho: 19.3, M: 196.97, e: 0.5 }); return { q: 'Un haz de partículas alfa de 5,5 MeV llega a una lámina de oro de 0,50 µm (ρ = 19,3 g/cm³, M = 196,97 g/mol). ¿Qué fracción se desvía más de 90°?', pasos: [
      ['Distancia mínima de frente', 'Se iguala la energía cinética con la repulsión entre cargas 2e y 79e.', `<i>D</i> = 2 × 79 × 1,44 ÷ 5,5 = ${num(r.D, 1)} fm`], ['Parámetro de impacto para 90°', 'cot 45° = 1.', `<i>b</i> = ${num(r.D, 1)} ÷ 2 = ${num(r.b, 1)} fm`],
      ['Átomos por metro cúbico', '', `<i>n</i> = 19,3·10⁶ × 6,022·10²³ ÷ 196,97 = ${cien(r.n)} m⁻³`], ['Fracción', 'Cada núcleo presenta un blanco de área πb². Se multiplica por los núcleos que hay detrás de cada metro cuadrado, n·t.', `<i>f</i> = ${cien(r.n)} × 0,50·10⁻⁶ × π × (${num(r.b, 1)}·10⁻¹⁵)² = ${cien(r.f)}`],
    ], r: `f = ${cien(r.f)}: cerca de 1 de cada ${uno(r.f)} partículas.` }; },
    fuentes: ['rutherford', 'geiger', 'thomson', 'bohr', 'chang', 'petrucci', 'codata'],
    casos: [{ que: 'Distancia mínima de alfas de 7,7 MeV en oro (fm)', calc: () => Q.rutherford({ Z: 79, E: 7.7, rho: 19.3, M: 196.97 }).D, ref: 29.5, tol: 0.1, fuente: 'A mano: 2 × 79 × 1,44 ÷ 7,7' }],
    escena: {
      cam: { az: 0.2, pol: 1.32, dist: 10.6, y: 0, ancho: 8.6 }, mesa: false,
      crear(T, g) {
        const o = { T, g, at: new THREE.Group(), al: new THREE.Group(), t0: 0 }; g.add(o.at, o.al); o.bolas = [...Array(26)].map((_, i) => { const b = T.esfera(0.085, '#F2CF3B', { emis: 0.35, propio: true }); b.userData = { f: i / 26 }; o.al.add(b); return b; }); o.lin = new THREE.Group(); o.al.add(o.lin);
        const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), q = x.createRadialGradient(16, 16, 1, 16, 16, 15); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 32, 32); o.pt = new THREE.CanvasTexture(c); return o;
      },
      actualizar(o, r, p) {
        const T = o.T, clave = `${p.mo}${p.la}${p.E}`; if (o.k === clave) return; o.k = clave; o.at.clear(); o.gira = []; const R = 2.15, Z = r.el.Z, col = r.el.color, rn = 0.13 + 0.1 * Math.cbrt(Z / 79);
        const nuc = () => { const z = T.azarFijo(3), n = Math.min(26, 8 + Math.round(Z / 4)); for (let i = 0; i < n; i++) { const s = T.esfera(0.075, i % 5 < 2 ? '#E5484D' : '#C9D3D8', { rug: 0.4 }), a = z() * 6.28, y = 2 * z() - 1, q = rn * Math.cbrt(z()); s.position.set(q * Math.sqrt(1 - y * y) * Math.cos(a), q * y, q * Math.sqrt(1 - y * y) * Math.sin(a)); o.at.add(s); } };
        const electron = () => T.esfera(0.075, '#3FA3E8', { emis: 0.5, propio: true });
        if (p.mo === 'dalton') { o.at.add(T.esfera(R * 0.92, col === '#A7B4BC' ? '#C9A24A' : col, { rug: 0.42 })); }
        else if (p.mo === 'thomson') { const s = T.esfera(R, '#E98A6B', { op: 0.42, propio: true, acabado: 'liquido' }); o.at.add(s); const z = T.azarFijo(11), n = Math.min(40, Z); for (let i = 0; i < n; i++) { const e = electron(), y = 1 - (2 * (i + 0.5)) / n, a = i * 2.4, q = R * (0.45 + 0.42 * z()); e.position.set(q * Math.sqrt(1 - y * y) * Math.cos(a), q * y, q * Math.sqrt(1 - y * y) * Math.sin(a)); o.at.add(e); } }
        else {
          nuc();
          if (p.mo === 'cuantico') { const N = 5200, P = new Float32Array(N * 3), z = T.azarFijo(29); for (let i = 0; i < N; i++) { const q = -0.42 * R * Math.log(1 - z() * 0.985), y = 2 * z() - 1, a = z() * 6.283, k = Math.min(R * 1.15, q); P[3 * i] = k * Math.sqrt(1 - y * y) * Math.cos(a); P[3 * i + 1] = k * y; P[3 * i + 2] = k * Math.sqrt(1 - y * y) * Math.sin(a); } const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.BufferAttribute(P, 3)); o.at.add(new THREE.Points(ge, new THREE.PointsMaterial({ size: 0.075, map: o.pt, color: 0x6fc4f2, transparent: true, opacity: 0.75, depthWrite: false }))); }
          else { const capas = p.mo === 'bohr' ? [2, 8, 18].map((n, i) => [Math.min(n, Math.max(1, i ? 6 : 2)), R * (0.36 + 0.32 * i), 0]) : [0, 1, 2, 3, 4].map((i) => [1, R * (0.72 + 0.07 * i), i * 1.2]); capas.forEach(([n, q, inc], i) => { const w = new THREE.Group(), a = T.aro(q, 0.012, '#A3C9D1', { op: 0.6, propio: true }); if (p.mo === 'rutherford') { w.rotation.set(1.1 + inc, inc * 1.7, 0); } else { w.rotation.set(1.35, 0, 0); } w.add(a); const g2 = new THREE.Group(); for (let j = 0; j < n; j++) { const e = electron(); e.position.set(q * Math.cos((j / n) * 6.283), q * Math.sin((j / n) * 6.283), 0); g2.add(e); } w.add(g2); o.at.add(w); o.gira.push([g2, (p.mo === 'bohr' ? 1.5 : 1.9) / (i + 1.4)]); }); }
        }
        // Trayectorias: hipérbolas de Rutherford con el parámetro de impacto repartido; en los otros modelos, casi rectas o rebote en una esfera dura.
        o.lin.clear(); const Dv = Math.min(1.35, 0.3 + (0.85 * r.D) / 29.5), bs = [-1.9, -1.45, -1.05, -0.72, -0.42, -0.2, -0.05, 0.12, 0.3, 0.55, 0.88, 1.25, 1.7]; o.tr = bs.map((b0) => {
          const pts = []; let x = -4.6, y = b0, vx = 1, vy = 0, giro = false; const dt = 0.02, m = p.mo;
          for (let i = 0; i < 700 && Math.abs(x) < 4.8 && Math.abs(y) < 3.1; i++) { const q = Math.hypot(x, y); let ax = 0, ay = 0; if (nucleo(m)) { const f = Dv / 2 / Math.max(0.02, q ** 3); ax = f * x; ay = f * y; } else if (m === 'thomson' && q < R) { ax = 0.004 * x; ay = 0.004 * y; } else if (m === 'dalton' && q < R * 0.92 + 0.08 && x * vx + y * vy < 0) { const nx = x / q, ny = y / q, pv = vx * nx + vy * ny; vx -= 2 * pv * nx; vy -= 2 * pv * ny; } vx += ax * dt; vy += ay * dt; x += vx * dt; y += vy * dt; if (i % 6 === 0) pts.push([x, y, 0]); }
          giro = Math.abs(Math.atan2(vy, vx)) > Math.PI / 2; o.lin.add(T.tubo(pts, giro ? 0.02 : 0.012, giro ? '#FF6FA6' : '#F2CF3B', { op: giro ? 0.95 : 0.5, propio: true, emis: 0.5, pasos: 90 })); return { pts, giro };
        });
        o.bolas.forEach((b, i) => { b.userData.tr = o.tr[i % o.tr.length]; b.material.color.copy(T.col(b.userData.tr.giro ? '#FF6FA6' : '#F2CF3B')); b.material.emissive.copy(b.material.color); });
      },
      animar(o, t) { (o.gira || []).forEach(([w, v]) => { w.rotation.z = t * v; }); o.bolas.forEach((b) => { const { tr, f } = b.userData; if (!tr) return; const u = (((t * 0.2 + f) % 1) * (tr.pts.length - 1)), i = Math.floor(u), A = tr.pts[i], B = tr.pts[Math.min(i + 1, tr.pts.length - 1)], k = u - i; b.position.set(A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, 0); }); },
    },
  });
})();
