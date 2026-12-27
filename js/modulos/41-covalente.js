/* Unidad 2. Enlace covalente: curva de Morse, orden, longitud, fuerza y vibración en moléculas diatómicas. */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM, { num, util } = F, T = (f) => Q.formulaTexto(f), M = D.DIATOMICAS;
  const LEWIS = { H2: 'H–H', N2: ':N≡N:', O2: 'O=O, con dos pares libres en cada O', F2: 'F–F, con tres pares libres en cada F', Cl2: 'Cl–Cl, con tres pares libres en cada Cl', Br2: 'Br–Br, con tres pares libres en cada Br', I2: 'I–I, con tres pares libres en cada I', HF: 'H–F, con tres pares libres en el F', HCl: 'H–Cl, con tres pares libres en el Cl', HBr: 'H–Br, con tres pares libres en el Br', HI: 'H–I, con tres pares libres en el I', CO: ':C≡O:, un enlace es coordinado', NO: 'N=O con un electrón sin pareja (radical)' };
  const orden = (o) => ({ 1: 'sencillo', 2: 'doble', 2.5: '2,5 (radical)', 3: 'triple' }[o]);
  QUIM.modulo({
    id: 'covalente', sim: 'Co', grupo: 'general', unidad: 'U2', orden: 2.95, corto: 'Enlace covalente', titulo: 'Enlace covalente: energía, longitud y orden',
    claves: 'lewis octeto morse longitud de enlace energía de enlace sigma pi hibridación resonancia electronegatividad polar infrarrojo',
    idea: 'Dos átomos comparten electrones porque juntos tienen menos energía que separados. La curva de energía contra distancia resume el enlace: el mínimo da la longitud, la profundidad la energía para romperlo y la curvatura la rigidez con que vibra.',
    controles: [
      { id: 'mol', et: 'Molécula', tipo: 'lista', ini: 'N2', ops: Object.keys(M).map((k) => [k, T(k)]) }, { id: 'cmp', et: 'Comparar con', tipo: 'lista', ini: 'O2', ops: Object.keys(M).map((k) => [k, T(k)]) },
      { id: 'r', et: 'Distancia entre núcleos', un: 'pm', min: 50, max: 500, paso: 1, ini: 110, ayuda: 'Acerca o separa los átomos y mira la energía.' }, { id: 'v', et: 'Nivel de vibración', un: '', min: 0, max: 5, paso: 1, ini: 0 },
    ],
    escenarios: [['Nitrógeno: enlace triple', { mol: 'N2', cmp: 'O2', r: 110, v: 0 }], ['Oxígeno: enlace doble', { mol: 'O2', cmp: 'F2', r: 121, v: 0 }], ['Átomos separados', { mol: 'H2', cmp: 'HCl', r: 260, v: 0 }], ['Átomos demasiado cerca', { mol: 'Cl2', cmp: 'HCl', r: 165, v: 0 }], ['Enlace muy polar: HF', { mol: 'HF', cmp: 'HCl', r: 92, v: 0 }], ['El cloro del tratamiento', { mol: 'Cl2', cmp: 'O2', r: 199, v: 1 }]],
    calcular(p) {
      const m = Q.diatomica(p.mol), c = Q.diatomica(p.cmp), E = m.E(p.r), x = (m.we * D.CTE.h * D.CTE.c * 100 * D.CTE.NA) / 1000, xe = x / (4 * m.De), Ev = x * (p.v + 0.5) - x * xe * (p.v + 0.5) ** 2; // kJ/mol sobre el fondo del pozo
      if (E > 3000) throw new Error(`A ${num(p.r, 0)} pm los núcleos de ${T(p.mol)} casi se tocan: la repulsión se sale de la curva. Aléjalos un poco.`);
      const g = (s) => m.re - Math.log(1 + s * Math.sqrt(Math.min(0.999, Ev / m.De))) / m.am; // puntos de retorno de la vibración
      return { m, c, E, Ev, r1: g(1), r2: g(-1), lam: 1e7 / m.we / 1000, dx: Math.abs(D.ELEM[m.a].en - D.ELEM[m.b].en), xe, radios: D.ELEM[m.a].rcov + D.ELEM[m.b].rcov };
    },
    resultados: (r, p) => [
      ['Energía para romper el enlace, D₀', r.m.D0, 'kJ/mol', { principal: 1, d: 0 }], ['Longitud de enlace', r.m.re, 'pm', { principal: 1, d: 1 }], [`Energía a ${num(p.r, 0)} pm`, r.E, 'kJ/mol', { d: 0, nota: 'cero con los átomos separados' }], ['Orden de enlace', orden(r.m.ord), ''],
      ['Constante de fuerza', r.m.k, 'N/m', { d: 0, nota: 'rigidez del enlace como resorte' }], ['Número de onda de la vibración', r.m.we, 'cm⁻¹', { d: 0, nota: r.m.mu ? `absorbe luz infrarroja de ${num(r.lam, 2)} µm` : 'no absorbe infrarrojo: no tiene dipolo que cambie' }], ['Amplitud de la vibración', `${num(r.r1, 1)} a ${num(r.r2, 1)}`, 'pm', { nota: `en el nivel v = ${p.v}` }],
      ['Diferencia de electronegatividad', r.dx, '', { d: 2, nota: r.m.mu ? `dipolo ${num(r.m.mu, 2)} D: ${num(r.m.ionico, 0)} % de carácter iónico` : 'no polar' }], ['Estructura de Lewis', LEWIS[p.mol], ''], [`Longitud y energía de ${T(p.cmp)}`, `${num(r.c.re, 0)} pm y ${num(r.c.D0, 0)}`, 'kJ/mol'],
    ],
    revision: (r, p) => [
      { ok: Math.abs(p.r - r.m.re) < 0.06 * r.m.re, t: Math.abs(p.r - r.m.re) < 0.06 * r.m.re ? 'Los átomos están cerca de la distancia de equilibrio: la fuerza neta es casi nula.' : p.r > r.m.re ? (r.E > -0.03 * r.m.De ? 'A esta distancia los átomos ya no se sienten: el enlace está roto.' : 'La atracción domina: soltados aquí, los átomos se acercan.') : 'La repulsión entre núcleos y capas internas domina: soltados aquí, los átomos se alejan.' },
      { ok: null, t: r.m.ord > r.c.ord ? `${T(p.mol)} tiene mayor orden de enlace que ${T(p.cmp)}.` : r.m.ord < r.c.ord ? `${T(p.mol)} tiene menor orden de enlace que ${T(p.cmp)}.` : `${T(p.mol)} y ${T(p.cmp)} tienen el mismo orden de enlace: la diferencia la hacen el tamaño y la polaridad.` },
      { ok: null, t: r.dx < 0.5 ? `Δχ = ${num(r.dx, 2)}: los electrones se comparten casi por igual.` : r.dx < 1.7 ? `Δχ = ${num(r.dx, 2)}: enlace covalente polar.` : `Δχ = ${num(r.dx, 2)}: enlace muy polar, aunque el HF sigue siendo una molécula y no un cristal iónico.` },
    ],
    viendo: (r, p) => `Dos átomos de ${T(p.mol)} a ${num(p.r, 0)} pm. ${p.r < r.m.re * 0.94 ? 'Están comprimidos y se repelen.' : p.r > r.m.re * 1.06 ? 'Están estirados y se atraen.' : 'Están en el fondo del pozo de energía.'} Romper el enlace cuesta ${num(r.m.D0, 0)} kJ/mol.`,
    ojo: 'Decir que «al romper enlaces se libera energía». Romper un enlace siempre cuesta energía; lo que la libera es formar otros más fuertes. Por eso el ATP o un combustible dan energía solo cuando reaccionan.',
    modelo: (r, p) => [
      { t: 'Curva de Morse', f: '<i>E</i>(<i>r</i>) = <i>D</i><sub>e</sub>·[(1 − e<sup>−<i>a</i>(<i>r</i> − <i>r</i><sub>e</sub>)</sup>)² − 1]', s: `${num(r.m.De, 0)} × [(1 − e^(−${num(r.m.am * 1000, 2)}·10⁻³ × (${num(p.r, 0)} − ${num(r.m.re, 1)})))² − 1] = <b>${num(r.E, 0)} kJ/mol</b>` },
      { t: 'Constante de fuerza', f: '<i>k</i> = <i>μ</i>·(2π<i>c</i>·<i>ω̃</i>)²', s: `μ = ${num(r.m.mred, 4)} u; ω̃ = ${num(r.m.we, 0)} cm⁻¹ → <b>${num(r.m.k, 0)} N/m</b>` },
      { t: 'Anchura del pozo', f: '<i>a</i> = √(<i>k</i>/2<i>D</i><sub>e</sub>)', s: `√(${num(r.m.k, 0)} ÷ (2 × ${num(r.m.De, 0)}·10³/6,022·10²³)) = ${num(r.m.am * 1000, 2)} nm⁻¹` },
      ...(r.m.mu ? [{ t: 'Carácter iónico por el dipolo', f: '% = 100·<i>μ</i>/(<i>e</i>·<i>r</i><sub>e</sub>)', s: `${num(r.m.mu, 2)} D ÷ (4,803 × ${num(r.m.re / 100, 3)}) = ${num(r.m.ionico, 0)} %` }] : []),
    ],
    grafica(r, p) {
      const f = (m) => { const q = Q.diatomica(m), o = []; for (let x = 40; x <= 500; x += 2) { const e = q.E(x); if (e < q.De * 0.6) o.push([x, e]); } return o; }, top = Math.max(200, Math.max(r.m.De, r.c.De) * 0.35);
      return [{ titulo: 'Energía de los dos átomos según la distancia', ejeX: { et: 'Distancia', un: 'pm', min: 40, max: 500 }, ejeY: { et: 'Energía', un: 'kJ/mol', min: -Math.max(r.m.De, r.c.De) * 1.08, max: top }, series: [{ nombre: T(p.mol), color: 1, puntos: f(p.mol) }].concat(p.cmp !== p.mol ? [{ nombre: T(p.cmp), color: 3, puntos: f(p.cmp) }] : []).concat([{ nombre: `Vibración v = ${p.v}`, color: 5, guion: 1, sinCursor: 1, puntos: [[r.r1, r.Ev - r.m.De], [r.r2, r.Ev - r.m.De]] }]), puntos: [{ x: p.r, y: Math.min(top, r.E), et: `${num(r.E, 0)} kJ/mol` }] },
        { tipo: 'barras', titulo: 'Entre dos carbonos: más orden, más energía y menos longitud', cats: ['C–C', 'C=C', 'C≡C'], ejeY: { et: 'Energía (kJ/mol) y longitud (pm)', min: 0 }, series: [{ nombre: 'Energía, kJ/mol', color: 1, valores: [348, 614, 839] }, { nombre: 'Longitud, pm', color: 3, valores: [154, 134, 120] }] }];
    },
    niveles: 3,
    reto(z) {
      const k = z.de(Object.keys(M)), m = Q.diatomica(k);
      if (z.nivel === 1) { const L = D.ENLACES, a = z.de([['C–C', 'C=C'], ['C=C', 'C≡C'], ['C–O', 'C=O'], ['O–H', 'N–H'], ['H–Cl', 'Cl–Cl']]).filter((x) => L[x]), b = L[a[0]] !== undefined ? a : ['C–C', 'C=C'], n = z.ent(2, 6); return { q: `La energía del enlace ${b[0]} es ${num(L[b[0]], 0)} kJ/mol. ¿Cuántos kilojulios hacen falta para romper ${n} mol de esos enlaces?`, r: n * L[b[0]], un: 'kJ', tol: 0.005, e: `${n} × ${num(L[b[0]], 0)} = ${num(n * L[b[0]], 0)} kJ. Romper siempre absorbe energía.` }; }
      if (z.nivel === 2) { const l = (119627 / m.D0); return { q: `¿Cuál es la mayor longitud de onda de un fotón capaz de romper el enlace de ${T(k)} (D₀ = ${num(m.D0, 1)} kJ/mol)? Usa N<sub>A</sub>hc = 119.627 kJ·nm/mol.`, r: l, un: 'nm', tol: 0.01, e: `λ = 119.627 ÷ ${num(m.D0, 1)} = ${num(l, 0)} nm: ${l < 200 ? 'ultravioleta de vacío' : l < 400 ? 'ultravioleta' : 'luz visible'}.` }; }
      return { q: `La molécula ${T(k)} vibra con número de onda ${num(m.we, 0)} cm⁻¹ y su masa reducida es ${num(m.mred, 4)} u. ¿Cuál es la constante de fuerza del enlace?`, r: m.k, un: 'N/m', tol: 0.015, e: `k = μ(2πcω̃)² = ${num(m.mred, 4)} × 1,6605·10⁻²⁷ × (2π × 2,998·10¹⁰ × ${num(m.we, 0)})² = ${num(m.k, 0)} N/m.` };
    },
    teoria: [
      { t: 'Compartir electrones', p: ['En el enlace covalente la densidad electrónica se acumula entre los dos núcleos y los atrae a la vez. La energía baja hasta que la repulsión entre núcleos y capas internas la detiene: ese mínimo es la distancia de enlace. Lewis lo representó con pares de puntos, y la regla del octeto dice que muchos átomos completan ocho electrones de valencia (dos el hidrógeno).', 'La regla tiene excepciones: moléculas con número impar de electrones (NO, NO₂, ClO₂), átomos con menos de ocho (BF₃) y elementos del tercer periodo en adelante con más (SO₄²⁻ en una de sus estructuras, SF₆).'] },
      { t: 'Orden, longitud y energía', p: ['Con más pares compartidos el enlace es más corto, más fuerte y más rígido: C–C mide 154 pm y cuesta 348 kJ/mol; C≡C mide 120 pm y cuesta 839. El triple enlace del N₂ (942 kJ/mol) explica que el nitrógeno del aire sea casi inerte y que fijarlo como amoníaco requiera bacterias o el proceso Haber.'], ec: 'orden = (electrones enlazantes − antienlazantes)/2' },
      { t: 'Enlaces sigma y pi', p: ['Un enlace sigma resulta del solapamiento de frente entre orbitales; un pi, del solapamiento lateral. Un doble enlace es un sigma más un pi, y no deja girar la molécula. Los orbitales se combinan en híbridos según la geometría: sp³ con cuatro direcciones, sp² con tres y sp con dos.'] },
      { t: 'La curva de Morse', p: ['Morse propuso en 1929 una función sencilla que reproduce la forma real del pozo: repulsión fuerte a distancias cortas y energía que tiende a cero al separar. Cerca del mínimo se parece a un resorte, por eso las moléculas vibran con frecuencias fijas. Ni siquiera a 0 K dejan de vibrar: conservan la energía de punto cero.'], ec: '<i>E</i><sub>v</sub> = <i>hν</i>(<i>v</i> + ½) − <i>hνx</i><sub>e</sub>(<i>v</i> + ½)²', d: 'v = 0, 1, 2…; D₀ = Dₑ − E₀ es la energía que se mide.' },
      { t: 'Enlaces polares', p: ['Si los átomos tienen distinta electronegatividad, el par se desplaza hacia uno y aparece un dipolo. Con Δχ menor que 0,5 el enlace se considera no polar; entre 0,5 y 1,7, polar; por encima suele ser iónico, aunque es una guía y no una frontera: el HF (1,78) es una molécula. Que la molécula completa sea polar depende además de su forma.'], ec: '<i>μ</i> = <i>q</i>·<i>r</i>;   1 D = 3,336·10⁻³⁰ C·m' },
      { t: 'Resonancia', p: ['Cuando una sola estructura de Lewis no basta, la real es un promedio. En el carbonato los tres enlaces C–O miden lo mismo (129 pm), entre un sencillo y un doble. El nitrato y el ozono son iguales en esto: la carga está repartida, no salta de un oxígeno a otro.'] },
      { t: 'Infrarrojo y agua', p: ['Una vibración absorbe infrarrojo solo si cambia el dipolo. Por eso N₂ y O₂ no son gases de efecto invernadero y CO₂ y H₂O sí. Los enlaces O–H del agua absorben también en el rojo, muy poco: en capas de varios metros el agua pura se ve azul.'] },
    ],
    supuestos: ['La curva de Morse se ajusta a tres datos medidos (rₑ, ωₑ y D₀); lejos del mínimo se desvía algunas unidades por ciento de la curva real.', 'La energía de punto cero se toma como ½hcωₑ, sin la corrección anarmónica (menos de 1 kJ/mol).', 'El orden de enlace del NO es 2,5 porque tiene un electrón en un orbital antienlazante.', 'En la escena, el tamaño de los átomos es ilustrativo y la vibración está muy frenada: la real dura unos 10⁻¹⁴ s.'],
    preguntas: [
      ['¿Por qué el F₂ tiene un enlace tan débil (155 kJ/mol) si es más corto que el Cl₂ (239 kJ/mol)?', 'Los átomos de flúor son tan pequeños que sus pares libres quedan muy cerca y se repelen. Eso debilita el enlace y hace que el flúor sea tan reactivo.'],
      ['El cloro se descompone con la luz del sol. ¿Es posible según su energía de enlace?', 'Sí. 119.627 ÷ 239 = 500 nm: la luz azul y la ultravioleta tienen energía de sobra para romper Cl–Cl. En el agua, la luz descompone sobre todo el HClO y el ClO⁻: por eso los tanques de cloro se cubren.'],
      ['¿Por qué se dice que el O₂ es un caso donde Lewis falla?', 'La estructura O=O empareja todos los electrones, pero el oxígeno líquido es atraído por un imán: tiene dos electrones sin pareja. Los orbitales moleculares lo explican; Lewis no.'],
      ['Ordena por longitud los enlaces C–O del CO, del CO₂ y del CO₃²⁻.', 'CO (113 pm, triple) < CO₂ (116 pm, doble) < CO₃²⁻ (129 pm, orden 1,33). A menor orden, mayor longitud.'],
    ],
    quiz: [
      ['En la curva de energía de un enlace, el mínimo corresponde a', ['la distancia de equilibrio entre los núcleos', 'la energía de los átomos separados', 'el punto donde la repulsión es cero', 'la energía de ionización'], 'En el mínimo se compensan atracción y repulsión: la fuerza neta es cero, no la repulsión.'],
      ['Al pasar de C–C a C=C, el enlace se vuelve', ['más corto y más fuerte', 'más largo y más fuerte', 'más corto y más débil', 'más largo y más débil'], 'Hay más densidad electrónica entre los núcleos: 154 → 134 pm y 348 → 614 kJ/mol.'],
      ['Un doble enlace está formado por', ['un enlace sigma y uno pi', 'dos enlaces sigma', 'dos enlaces pi', 'un enlace iónico y uno covalente'], 'El primer solapamiento es de frente (sigma); el segundo, lateral (pi).'],
      ['¿Cuál de estas moléculas no absorbe radiación infrarroja?', ['N₂', 'CO', 'HCl', 'CO₂'], 'N₂ tiene un solo modo de vibración y no cambia el dipolo. El CO₂ no es polar, pero al doblarse o estirarse de forma asimétrica sí cambia.'],
      ['Los tres enlaces C–O del ion carbonato miden lo mismo porque', ['la estructura real es un híbrido de resonancia', 'los oxígenos giran muy rápido', 'son tres enlaces dobles', 'el carbono tiene cuatro enlaces sencillos'], 'La carga y el enlace pi están repartidos entre los tres oxígenos: orden 1,33 para cada uno.'],
    ],
    resuelto: () => { const m = Q.diatomica('HCl'); return { q: 'El HCl vibra a 2.991 cm⁻¹, su distancia de enlace es 127,5 pm y su dipolo 1,11 D. Calcula la constante de fuerza y el porcentaje de carácter iónico.', pasos: [
      ['Masa reducida', '', `<i>μ</i> = 1,008 × 35,45 ÷ (1,008 + 35,45) = ${num(m.mred, 4)} u = ${num(m.mred * 1.66054, 4)}·10⁻²⁷ kg`], ['Frecuencia angular', 'Se pasa de número de onda a rad/s con la velocidad de la luz en cm/s.', '<i>ω</i> = 2π × 2,998·10¹⁰ × 2.991 = 5,634·10¹⁴ s⁻¹'], ['Constante de fuerza', '', `<i>k</i> = <i>μω</i>² = ${num(m.k, 0)} N/m`],
      ['Dipolo si la carga fuera completa', 'Un electrón a 127,5 pm daría 4,803 × 1,275 debyes.', '<i>μ</i><sub>iónico</sub> = 6,12 D'], ['Carácter iónico', '', `1,11 ÷ 6,12 × 100 = ${num(m.ionico, 0)} %`],
    ], r: `k = ${num(m.k, 0)} N/m y ${num(m.ionico, 0)} % de carácter iónico: es un enlace covalente polar.` }; },
    fuentes: ['huber', 'morse', 'atkins', 'pauling', 'chang', 'petrucci'],
    casos: [{ que: 'Constante de fuerza del HCl (N/m)', calc: () => Q.diatomica('HCl').k, ref: 516, tol: 2, fuente: 'Atkins y de Paula (2014)' }, { que: 'Constante de fuerza del N₂ (N/m)', calc: () => Q.diatomica('N2').k, ref: 2294, tol: 6, fuente: 'Atkins y de Paula (2014)' }],
    escena: {
      cam: { az: 0.15, pol: 1.35, dist: 9.6, y: 0, ancho: 8.4 }, mesa: false,
      crear(T3, g) { const o = { T: T3, g, w: new THREE.Group() }; g.add(o.w); o.et = T3.etiqueta('', { alto: 0.42, fondo: true }); o.et.position.set(0, -1.75, 0); g.add(o.et); o.reg = new THREE.Group(); g.add(o.reg); return o; },
      actualizar(o, r, p) {
        const X = o.T, esc = 1.25 / 100, kR = (s) => 0.55 + 0.0052 * D.ELEM[s].rcov; o.r0 = p.r * esc; o.amp = ((r.r2 - r.r1) / 2) * esc; o.cerca = Math.abs(p.r - r.m.re) < 0.12 * r.m.re; o.et.texto(`${num(p.r, 0)} pm`);
        if (o.k !== p.mol) { o.k = p.mol; o.w.clear(); const nube = (s) => { const c = new THREE.Group(), R = kR(s); c.add(X.esfera(R * 0.34, D.ELEM[s].color, { rug: 0.24 }), X.esfera(R, D.ELEM[s].color, { op: 0.34, propio: true, acabado: 'liquido' })); const e = X.etiqueta(s, { alto: 0.36 }); e.position.y = R + 0.34; c.add(e); return c; }; o.a = nube(r.m.a); o.b = nube(r.m.b); o.w.add(o.a, o.b); o.en = [...Array(3)].map(() => { const e = X.esfera(1, '#6FC4F2', { op: 0.5, propio: true, emis: 0.3, acabado: 'burbuja' }); o.w.add(e); return e; }); o.ord = r.m.ord; o.pol = (D.ELEM[r.m.b].en - D.ELEM[r.m.a].en) * 0.16; o.R = kR(r.m.a) + kR(r.m.b); }
        o.den = Math.max(0, Math.min(1, -r.E / r.m.De)); o.fuera = r.E > -0.03 * r.m.De;
      },
      animar(o, t) {
        const d = o.r0 + (o.fuera ? 0 : Math.min(0.22, o.amp * 1.3) * Math.sin(t * 5)); o.a.position.x = -d / 2; o.b.position.x = d / 2; const n = Math.ceil(o.ord), k = Math.sqrt(o.den);
        o.en.forEach((e, i) => { e.visible = i < n && k > 0.12; const y = n === 1 ? 0 : n === 2 ? (i ? -0.24 : 0.24) : [0, 0.36, -0.36][i]; e.position.set(o.pol * (d / 2), y, 0); e.scale.set(Math.max(0.12, d * 0.27), 0.15 + 0.1 * k, 0.15 + 0.1 * k); e.material.opacity = 0.62 * k; });
      },
    },
  });
})();
