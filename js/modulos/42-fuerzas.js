/* Unidad 2. Fuerzas intermoleculares: orientación, inducción, dispersión y puentes de hidrógeno, y su efecto en la ebullición. */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM, { num, util } = F, T = (f) => Q.formulaTexto(f), S = D.FUERZAS;
  const PH = 21; // kJ/mol, puente O–H···O del agua (dímero)
  const tipo = (x) => (x.ph ? 'puentes de hidrógeno' : x.mu > 0.3 ? 'dipolo-dipolo y dispersión' : 'dispersión de London');
  QUIM.modulo({
    id: 'fuerzas', sim: 'Fz', grupo: 'general', unidad: 'U2', orden: 3.3, corto: 'Fuerzas intermoleculares', titulo: 'Fuerzas intermoleculares y puentes de hidrógeno',
    claves: 'van der waals keesom debye london dispersión dipolo puente de hidrógeno punto de ebullición solubilidad semejante disuelve semejante',
    idea: 'Entre moléculas neutras también hay atracciones: entre dipolos, entre un dipolo y la nube que deforma, y entre nubes que fluctúan. Son cien veces más débiles que un enlace, pero deciden si una sustancia es gas, líquido o sólido. El puente de hidrógeno es la más fuerte y es la del agua.',
    controles: [
      { id: 's', et: 'Sustancia', tipo: 'lista', ini: 'H2O', ops: Object.entries(S).map(([k, x]) => [k, `${T(k)}, ${x.nombre}`]) }, { id: 'c', et: 'Comparar con', tipo: 'lista', ini: 'H2S', ops: Object.entries(S).map(([k, x]) => [k, `${T(k)}, ${x.nombre}`]) },
      { id: 'r', et: 'Distancia entre centros', un: 'pm', min: 260, max: 900, paso: 5, ini: 300 }, { id: 't', et: 'Temperatura', un: '°C', min: -190, max: 150, paso: 1, ini: 25 },
      { id: 'gr', et: 'Serie que se resalta en la gráfica de ebullición', tipo: 'lista', ini: 'Grupo 16', ops: Object.keys(D.HIDRUROS).map((k) => [k, k]) },
    ],
    escenarios: [['Agua a temperatura ambiente', { s: 'H2O', c: 'H2S', r: 300, t: 25, gr: 'Grupo 16' }], ['HI: manda la dispersión', { s: 'HI', c: 'HCl', r: 420, t: -50, gr: 'Grupo 17' }], ['Metano: sin dipolo', { s: 'CH4', c: 'Xe', r: 410, t: -170, gr: 'Grupo 14' }], ['Amoníaco', { s: 'NH3', c: 'H2O', r: 320, t: -40, gr: 'Grupo 15' }], ['Cloroformo, un subproducto de la cloración', { s: 'CHCl3', c: 'CH4', r: 480, t: 25, gr: 'Grupo 14' }], ['Oxígeno líquido', { s: 'O2', c: 'H2O', r: 360, t: -185, gr: 'Grupo 16' }]],
    calcular(p) {
      const a = Q.fuerzasVdW(p.s, p.t), b = Q.fuerzasVdW(p.c, p.t), E = a.energia(p.r), kT = (a.kT * D.CTE.NA) / 1000, est = a.sub ? (p.t < a.Tb ? 'sólido' : 'gas') : p.t >= a.Tb ? 'gas' : 'líquido o sólido';
      return { a, b, E, kT, est, trou: (a.Hv * 1000) / (a.Tb + 273.15) };
    },
    resultados: (r, p) => [
      ['Fuerza que domina', tipo(r.a), '', { principal: 1 }], ['Punto de ebullición', r.a.Tb, '°C', { principal: 1, d: 1, nota: r.a.sub ? 'sublima a 1 atm' : '' }],
      [`Atracción de Van der Waals a ${num(p.r, 0)} pm`, r.E, 'kJ/mol', { cifras: 3, nota: r.a.ph ? `sin contar el puente de hidrógeno, que aporta unos ${PH} kJ/mol en el agua` : 'suma de las tres contribuciones' }], ['Energía térmica, RT', r.kT, 'kJ/mol', { d: 2, nota: 'lo que intenta separarlas' }],
      ['Orientación entre dipolos (Keesom)', (100 * r.a.k) / r.a.tot, '%', { d: 1 }], ['Dipolo que induce otro (Debye)', (100 * r.a.d) / r.a.tot, '%', { d: 1 }], ['Dispersión (London)', (100 * r.a.l) / r.a.tot, '%', { d: 1 }], ['Entalpía de vaporización', r.a.Hv, 'kJ/mol', { d: 1 }], ['Entropía de vaporización', r.trou, 'J/(mol·K)', { d: 0, nota: r.trou > 95 ? 'por encima de 88: el líquido está muy ordenado' : 'regla de Trouton: cerca de 88' }], [`A ${num(p.t, 0)} °C y 1 atm`, `${T(p.s)} es ${r.est}`, ''], [`Ebullición de ${T(p.c)}`, r.b.Tb, '°C', { d: 1 }],
    ],
    revision: (r, p) => [
      { ok: null, t: r.a.ph ? `${T(p.s)} tiene H unido a ${p.s === 'NH3' ? 'nitrógeno' : 'oxígeno'} y pares libres: cada molécula forma hasta ${r.a.ph} puentes de hidrógeno.` : `${T(p.s)} no forma puentes de hidrógeno: no tiene H unido a N, O o F.` },
      { ok: null, t: r.a.Tb > r.b.Tb ? `${T(p.s)} hierve ${num(r.a.Tb - r.b.Tb, 0)} °C por encima de ${T(p.c)}: sus moléculas se atraen más.` : r.a.Tb < r.b.Tb ? `${T(p.s)} hierve ${num(r.b.Tb - r.a.Tb, 0)} °C por debajo de ${T(p.c)}.` : 'Es la misma sustancia: elige otra para comparar.' },
      { ok: p.r > 280, t: p.r > 280 ? `A ${num(p.r, 0)} pm la atracción de Van der Waals es ${num(Math.abs(r.E) / r.kT, 2)} veces la energía térmica.` : 'A menos de 280 pm las nubes electrónicas se solapan y aparece una repulsión que esta fórmula no incluye.' },
    ],
    viendo: (r, p) => `Dos moléculas de ${T(p.s)} a ${num(p.r, 0)} pm. ${r.a.ph ? 'La línea azul punteada es el puente de hidrógeno: el H de una apunta al par libre de la otra.' : r.a.mu > 0.3 ? 'Se orientan con el extremo positivo de una hacia el negativo de la otra.' : 'No tienen dipolo permanente: se atraen porque sus nubes fluctúan a la vez.'}`,
    ojo: 'Creer que al hervir el agua se rompen los enlaces O–H. Se separan moléculas enteras: se rompen puentes de hidrógeno (unos 20 kJ/mol cada uno), no enlaces covalentes (463 kJ/mol). El vapor sigue siendo H₂O.',
    modelo: (r, p) => [
      { t: 'Orientación (Keesom)', f: '<i>C</i><sub>K</sub> = <i>μ</i>⁴/[3(4πε₀)²<i>kT</i>]', s: `μ = ${num(r.a.mu, 2)} D, T = ${num(p.t + 273.15, 0)} K → ${num(r.a.k, 1)}·10⁻⁷⁹ J·m⁶` },
      { t: 'Inducción (Debye)', f: '<i>C</i><sub>D</sub> = 2<i>μ</i>²<i>α</i>/(4πε₀)²', s: `α = ${num(r.a.al, 2)} Å³ → ${num(r.a.d, 1)}·10⁻⁷⁹ J·m⁶` },
      { t: 'Dispersión (London)', f: '<i>C</i><sub>L</sub> = ¾·<i>α</i>²·<i>I</i>/(4πε₀)²', s: `I = ${num(r.a.I, 1)} eV → ${num(r.a.l, 1)}·10⁻⁷⁹ J·m⁶` },
      { t: 'Energía de atracción', f: '<i>E</i> = −(<i>C</i><sub>K</sub> + <i>C</i><sub>D</sub> + <i>C</i><sub>L</sub>)/<i>r</i>⁶', s: `−${num(r.a.tot, 0)}·10⁻⁷⁹ ÷ (${num(p.r, 0)}·10⁻¹²)⁶ × N<sub>A</sub> = <b>${util(r.E)} kJ/mol</b>` },
    ],
    grafica(r, p) {
      const H = D.HIDRUROS, col = { 'Grupo 14': 5, 'Grupo 15': 4, 'Grupo 16': 1, 'Grupo 17': 3 };
      return [{ titulo: 'Ebullición de los hidruros: H₂O, NH₃ y HF se salen de la tendencia', ejeX: { et: 'Periodo del átomo central', min: 1.8, max: 5.2, paso: 1 }, ejeY: { et: 'Punto de ebullición', un: '°C', min: -180, max: 120 }, series: Object.entries(H).map(([k, l]) => ({ nombre: `${k} (${l.map((x) => T(x[0])).slice(0, 2).join(', ')}…)`, corto: k, color: col[k], guion: k !== p.gr, puntos: l.map((x, i) => [i + 2, x[1]]) })), marcas: H[p.gr].map((x, i) => ({ x: i + 2, y: x[1], color: col[p.gr] })), textos: H[p.gr].map((x, i) => ({ x: i + 2.06, y: x[1] + (i ? 13 : -14), t: T(x[0]), ancla: 'start' })), refs: [{ y: 25, et: 'temperatura ambiente' }] },
        { tipo: 'barras', titulo: 'De qué está hecha la atracción de Van der Waals', cats: [T(p.s), T(p.c)], ejeY: { et: 'C₆', un: '10⁻⁷⁹ J·m⁶', min: 0 }, apilado: 1, series: [{ nombre: 'Orientación', color: 1, valores: [r.a.k, r.b.k] }, { nombre: 'Inducción', color: 5, valores: [r.a.d, r.b.d] }, { nombre: 'Dispersión', color: 3, valores: [r.a.l, r.b.l] }] }];
    },
    niveles: 3,
    reto(z) {
      if (z.nivel === 1) { const n = z.ent(2, 9), m = z.paso(10, 200, 5), k = z.de(['H2O', 'NH3', 'C2H5OH', 'CHCl3']), x = S[k], M = Q.masaMolar(k), q = (m / M) * x.Hv; return { q: `¿Cuánto calor hace falta para evaporar ${num(m, 0)} g de ${x.nombre} en su punto de ebullición? ΔH<sub>vap</sub> = ${num(x.Hv, 1)} kJ/mol, M = ${num(M, 2)} g/mol.`, r: q, un: 'kJ', tol: 0.01, e: `${num(m, 0)} ÷ ${num(M, 2)} = ${num(m / M, 3)} mol; × ${num(x.Hv, 1)} = ${num(q, 1)} kJ. ${n % 2 ? 'Esa energía separa moléculas, no rompe enlaces.' : 'Se vencen fuerzas entre moléculas.'}` }; }
      if (z.nivel === 2) { const r1 = z.de([300, 350, 400]), f = z.de([1.2, 1.5, 2]), k = f ** 6; return { q: `La atracción de Van der Waals entre dos moléculas a ${r1} pm vale E. ¿Por qué factor se divide si se alejan a ${num(r1 * f, 0)} pm?`, r: k, un: '', tol: 0.02, e: `Varía con 1/r⁶: (${num(r1 * f, 0)}/${r1})⁶ = ${num(f, 1)}⁶ = ${num(k, 1)}.` }; }
      const k = z.de(['CH4', 'Ar', 'Xe', 'O2', 'Cl2', 'CO2']), x = S[k], r = z.de([350, 380, 400, 450]), v = Q.fuerzasVdW(k, 25), E = -v.energia(r); return { q: `Calcula la energía de dispersión de London entre dos moléculas de ${T(k)} a ${r} pm: α = ${num(x.al, 2)} Å³, I = ${num(x.I, 1)} eV. Da el valor positivo.`, r: E, un: 'kJ/mol', tol: 0.03, e: `C = ¾ × (${num(x.al, 2)}·10⁻³⁰)² × ${num(x.I, 1)} × 1,602·10⁻¹⁹ = ${num(v.l, 1)}·10⁻⁷⁹ J·m⁶; entre r⁶ y por N<sub>A</sub>: ${util(E)} kJ/mol.` };
    },
    teoria: [
      { t: 'Escala de energías', p: ['Un enlace covalente cuesta de 150 a 1.000 kJ/mol; un puente de hidrógeno, de 10 a 40; las demás fuerzas entre moléculas, de 0,1 a 10. La energía térmica a temperatura ambiente, RT, es 2,5 kJ/mol: por eso el metano es gas y el agua es líquida.'] },
      { t: 'Dipolo-dipolo', p: ['Dos moléculas polares se orientan de modo que el extremo positivo de una quede cerca del negativo de la otra. En un líquido giran sin parar y solo queda un promedio, que baja con la temperatura (Keesom). Un ion y un dipolo se atraen con mucha más fuerza: es lo que hidrata al Na⁺ y al Ca²⁺ en el agua.'], ec: '<i>E</i><sub>ion-dipolo</sub> ∝ −<i>zμ</i>/<i>r</i>²;   <i>E</i><sub>Keesom</sub> ∝ −<i>μ</i>⁴/(<i>kT r</i>⁶)' },
      { t: 'Dispersión de London', p: ['Aun sin dipolo, la nube electrónica fluctúa y crea dipolos instantáneos que inducen otros en las moléculas vecinas. Existe entre todas las moléculas y crece con el número de electrones: por eso el I₂ es sólido, el Br₂ líquido y el Cl₂ gas. En el HCl ya aporta más del 80 % de la atracción, aunque la molécula sea polar.'], ec: '<i>E</i><sub>London</sub> = −¾·<i>α</i>²<i>I</i>/<i>r</i>⁶', d: 'α, polarizabilidad en volumen; I, energía de ionización.' },
      { t: 'Puente de hidrógeno', p: ['Aparece cuando un H unido a N, O o F se acerca a un par libre de otro N, O o F. El H queda casi desnudo de electrones y muy pequeño, así que se acerca mucho: en el hielo la distancia O···O es 276 pm. Es direccional: los tres átomos tienden a quedar en línea. Cada molécula de agua dona dos y recibe dos, y forma una red tridimensional; el HF solo hace cadenas.'], ec: 'O–H···O;   unos 21 kJ/mol en el agua' },
      { t: 'Ebullición, viscosidad y tensión superficial', p: ['Las tres crecen con las fuerzas entre moléculas. Si el agua siguiera la tendencia de H₂S, H₂Se y H₂Te, herviría cerca de −70 °C y no habría ríos ni mares. La regla de Trouton dice que la entropía de vaporización de un líquido normal es cercana a 88 J/(mol·K); la del agua es 109, señal de que el líquido está ordenado por los puentes.'], ec: 'Δ<i>S</i><sub>vap</sub> = Δ<i>H</i><sub>vap</sub>/<i>T</i><sub>eb</sub> ≈ 88 J/(mol·K)' },
      { t: 'Semejante disuelve a semejante', p: ['Una sustancia se disuelve si las atracciones nuevas compensan las que se rompen. El etanol forma puentes con el agua y se mezcla en cualquier proporción; el aceite no, y el agua lo expulsa. En aguas, esto explica por qué los plaguicidas poco polares se pegan a los sedimentos y al carbón activado, y por qué los trihalometanos escapan con facilidad al aire.'] },
    ],
    supuestos: ['Las constantes C₆ son las de moléculas en gas; en un líquido hay muchas vecinas a la vez y las energías se suman.', 'La fórmula 1/r⁶ vale a distancias mayores que la suma de radios: no incluye la repulsión.', 'El puente de hidrógeno no se calcula con estas fórmulas: se informa el valor medido para el dímero del agua (21 kJ/mol).', 'La polarizabilidad y el momento dipolar son los de la molécula aislada; en el agua líquida el dipolo sube a unos 2,9 D.'],
    preguntas: [
      ['¿Por qué el HF, con el puente de hidrógeno más fuerte, hierve a 19,5 °C y el agua a 100 °C?', 'Cada molécula de HF tiene un solo hidrógeno y forma en promedio dos puentes, en cadenas que incluso siguen unidas en el vapor. El agua tiene dos hidrógenos y dos pares libres: hasta cuatro puentes por molécula, y hay que romper más para pasar a vapor.'],
      ['Ordena HCl, HBr y HI por ebullición y explica por qué no gana el más polar.', 'HCl (−85 °C) < HBr (−66 °C) < HI (−36 °C). El HI es el menos polar, pero su nube grande y deformable hace que la dispersión domine.'],
      ['Los trihalometanos se eliminan por aireación y los iones de sodio no. ¿Por qué?', 'El CHCl₃ apenas se atrae con el agua y es volátil: pasa al aire. El Na⁺ está rodeado de unas seis moléculas de agua por fuerzas ion-dipolo de cientos de kJ/mol y no tiene presión de vapor.'],
      ['¿Qué fuerza sostiene una gota de agua que cuelga de una llave?', 'La cohesión por puentes de hidrógeno entre moléculas de agua (tensión superficial) y la adhesión al metal, también por puentes con los óxidos de su superficie. La gota cae cuando su peso supera esa fuerza en el borde.'],
    ],
    quiz: [
      ['¿Qué se rompe cuando hierve el agua?', ['Puentes de hidrógeno entre moléculas', 'Enlaces O–H', 'Enlaces iónicos', 'Los núcleos de oxígeno'], 'Las moléculas de vapor siguen siendo H₂O. Los enlaces O–H son unas veinte veces más fuertes.'],
      ['¿Cuál de estas moléculas puede formar puentes de hidrógeno entre sí?', ['NH₃', 'CH₄', 'H₂S', 'CHCl₃'], 'Hace falta H unido a N, O o F y un par libre. En el H₂S el azufre es poco electronegativo.'],
      ['El I₂ es sólido y el Cl₂ es gas a 25 °C porque', ['el I₂ tiene más electrones y mayor dispersión', 'el I₂ es polar', 'el enlace I–I es más fuerte', 'el Cl₂ forma puentes de hidrógeno'], 'Ambas son no polares. El enlace I–I es más débil que el Cl–Cl, pero eso no afecta el estado físico.'],
      ['Si la distancia entre dos moléculas se duplica, la atracción de Van der Waals', ['baja 64 veces', 'baja a la mitad', 'baja 4 veces', 'no cambia'], 'Depende de 1/r⁶ y 2⁶ = 64: son fuerzas de muy corto alcance.'],
      ['¿Qué interacción mantiene al ion Ca²⁺ disuelto?', ['Ion-dipolo con el oxígeno del agua', 'Dispersión con los hidrógenos', 'Puente de hidrógeno con otro Ca²⁺', 'Enlace covalente con el aire'], 'Los oxígenos, con carga parcial negativa, rodean al catión: es la hidratación.'],
    ],
    resuelto: () => { const v = Q.fuerzasVdW('HCl', 20); return { q: 'Calcula a 20 °C qué parte de la atracción entre dos moléculas de HCl es dispersión (μ = 1,08 D, α = 2,63 Å³, I = 12,7 eV) y la energía a 400 pm.', pasos: [
      ['Término de los dipolos', 'μ²/(4πε₀) = (1,08 × 3,336·10⁻³⁰)² × 8,988·10⁹ = 1,167·10⁻⁴⁹ J·m³.', `<i>C</i><sub>K</sub> = (1,167·10⁻⁴⁹)² ÷ (3 × 4,047·10⁻²¹) = ${num(v.k, 1)}·10⁻⁷⁹ J·m⁶`], ['Inducción', '', `<i>C</i><sub>D</sub> = 2 × 1,167·10⁻⁴⁹ × 2,63·10⁻³⁰ = ${num(v.d, 1)}·10⁻⁷⁹ J·m⁶`], ['Dispersión', '', `<i>C</i><sub>L</sub> = ¾ × (2,63·10⁻³⁰)² × 12,7 × 1,602·10⁻¹⁹ = ${num(v.l, 1)}·10⁻⁷⁹ J·m⁶`], ['Suma y porcentaje', '', `${num(v.l, 1)} ÷ ${num(v.tot, 1)} × 100 = ${num((100 * v.l) / v.tot, 0)} %`], ['Energía a 400 pm', '', `<i>E</i> = −${num(v.tot, 1)}·10⁻⁷⁹ ÷ (4,00·10⁻¹⁰)⁶ × 6,022·10²³ = ${num(v.energia(400), 2)} kJ/mol`],
    ], r: `La dispersión es el ${num((100 * v.l) / v.tot, 0)} % de la atracción; a 400 pm la energía es ${num(v.energia(400), 2)} kJ/mol, menor que RT (2,44).` }; },
    fuentes: ['israelachvili', 'london', 'chang', 'petrucci', 'crc'],
    casos: [{ que: 'C₆ del agua a 20 °C (10⁻⁷⁹ J·m⁶)', calc: () => Q.fuerzasVdW('H2O', 20).tot, ref: 139, tol: 2, fuente: 'Israelachvili (2011), tabla 6.1' }, { que: 'C₆ del HBr a 20 °C (10⁻⁷⁹ J·m⁶)', calc: () => Q.fuerzasVdW('HBr', 20).tot, ref: 189, tol: 2, fuente: 'Israelachvili (2011), tabla 6.1' }],
    escena: {
      cam: { az: 0.05, pol: 1.36, dist: 9.2, y: 0.1, ancho: 8.2 }, mesa: false,
      crear(T3, g) { const o = { T: T3, g, a: new THREE.Group(), b: new THREE.Group(), p: new THREE.Group() }; g.add(o.a, o.b, o.p); o.et = T3.etiqueta('', { alto: 0.36, fondo: true }); o.et.position.set(0, -2.1, 0); g.add(o.et); o.bol = [...Array(9)].map(() => { const b = T3.esfera(0.05, '#6FC4F2', { emis: 0.6, propio: true }); o.p.add(b); return b; }); return o; },
      actualizar(o, r, p) {
        const X = o.T; if (o.k !== p.s) {
          o.k = p.s; const MOL = { CH3OH: 1, C2H5OH: 2 }, hace = () => {
            const w = new THREE.Group(), m = D.MOLECULAS.find((q) => q.id === p.s), at = [];
            if (m) { const q = X.molecula(m, { k: 1 }); w.add(q.g); w.add(X.potencial(q.at, { op: 0.34 })); w.userData.dip = q.dip; w.userData.geo = m.geo; }
            else if (MOL[p.s] || p.s === 'HBr' || p.s === 'HI') { const EN = '#D5DEE2', pon = (s, x, y, zz, e = 1) => { const q = X.atomo(s, e); q.position.set(x, y, zz); w.add(q); at.push([s, x, y, zz]); }; if (p.s === 'HBr' || p.s === 'HI') { pon(p.s === 'HBr' ? 'Br' : 'I', -0.25, 0, 0, 1.15); pon('H', 0.62, 0, 0); w.add(X.barra([-0.25, 0, 0], [0.62, 0, 0], 0.08, EN)); } else { pon('O', 0.55, 0.12, 0); pon('H', 1.12, -0.18, 0); pon('C', -0.3, -0.12, 0); w.add(X.barra([0.55, 0.12, 0], [-0.3, -0.12, 0], 0.08, EN), X.barra([0.55, 0.12, 0], [1.12, -0.18, 0], 0.08, EN)); let cx = -0.3; if (MOL[p.s] === 2) { pon('C', -1.12, 0.22, 0); w.add(X.barra([-0.3, -0.12, 0], [-1.12, 0.22, 0], 0.08, EN)); [[-0.32, -0.55, 0.42], [-0.32, -0.55, -0.42]].forEach((h) => { pon('H', ...h, 0.85); w.add(X.barra([-0.3, -0.12, 0], h, 0.06, EN)); }); cx = -1.12; } const y0 = MOL[p.s] === 2 ? 0.22 : -0.12; [[cx - 0.5, y0 + 0.3, 0.38], [cx - 0.5, y0 + 0.3, -0.38], [cx - 0.35, y0 - 0.5, 0]].forEach((h) => { pon('H', ...h, 0.85); w.add(X.barra([cx, y0, 0], h, 0.06, EN)); }); } }
            else { const R = { Ar: 0.85, Xe: 1.05 }[p.s] || 0.8; w.add(X.esfera(R, D.ELEM[p.s] ? D.ELEM[p.s].color : '#8E94D6', { op: 0.55, propio: true, acabado: 'liquido' }), X.esfera(0.12, '#F4F7F8')); }
            return w;
          };
          o.a.clear(); o.b.clear(); o.ma = hace(); o.mb = hace(); o.a.add(o.ma); o.b.add(o.mb);
          // Orientación: en los polares el H de la izquierda apunta al extremo negativo de la derecha.
          if (p.s === 'H2O' || p.s === 'H2S') { o.ma.rotation.z = Math.PI / 2 - 0.91; o.mb.rotation.set(0, Math.PI / 2, 0); o.mb.rotation.order = 'YXZ'; o.mb.rotation.x = -0.9; } else if (p.s === 'NH3') { o.ma.rotation.z = 1.15; o.mb.rotation.z = Math.PI / 2; } else if (p.s === 'CHCl3') { o.ma.rotation.z = -0.95; o.mb.rotation.z = -0.95; }
        }
        o.d = Math.min(6.4, p.r / 100 * 0.98); o.ph = r.a.ph > 0; o.pol = r.a.mu > 0.3; o.et.texto(`${num(p.r, 0)} pm`); o.vib = Math.min(0.3, 0.05 + 0.09 * Math.max(0, (p.t + 200) / 300)); o.lim = p.r < 520;
      },
      animar(o, t) {
        const j = (f) => Math.sin(t * f) * o.vib * 0.35; o.a.position.set(-o.d / 2 + j(2.1), j(1.7), 0); o.b.position.set(o.d / 2 + j(1.9), j(2.3), 0); o.a.rotation.z = j(1.3); o.b.rotation.z = j(1.1); o.bol.forEach((b, i) => { const k = (i + 1) / 10, x0 = -o.d / 2 + (o.ph ? 1.05 : 0.95), x1 = o.d / 2 - (o.ph ? 0.5 : 0.95); b.visible = x1 > x0 && (o.ph ? o.lim : true); b.position.set(x0 + (x1 - x0) * k, 0, 0); b.scale.setScalar(o.ph ? 0.055 : 0.028 + 0.014 * Math.sin(t * 4 + i)); });
        if (!o.pol && !o.ph) { const s = 1 + 0.05 * Math.sin(t * 6); o.ma.scale.set(s, 1 / s, 1); o.mb.scale.set(s, 1 / s, 1); }
      },
    },
  });
})();
