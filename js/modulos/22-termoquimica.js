/* Unidad 1. Termoquímica: calorimetría, ley de Hess, entalpías de enlace y energía libre de Gibbs. */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM, { num, util } = F;
  const RX = {
    ch4: { n: 'Combustión del metano (gas natural)', e: [['CH4(g)', -1], ['O2(g)', -2], ['CO2(g)', 1], ['H2O(l)', 2]], enl: [{ 'C–H': 4, 'O=O': 2 }, { 'C=O': 2, 'O–H': 4 }] },
    c3h8: { n: 'Combustión del propano (gas de cilindro)', e: [['C3H8(g)', -1], ['O2(g)', -5], ['CO2(g)', 3], ['H2O(l)', 4]], enl: [{ 'C–C': 2, 'C–H': 8, 'O=O': 5 }, { 'C=O': 6, 'O–H': 8 }] },
    etanol: { n: 'Combustión del etanol', e: [['C2H5OH(l)', -1], ['O2(g)', -3], ['CO2(g)', 2], ['H2O(l)', 3]] },
    metanol: { n: 'Combustión del metanol', e: [['CH3OH(l)', -2], ['O2(g)', -3], ['CO2(g)', 2], ['H2O(l)', 4]] },
    glucosa: { n: 'Oxidación de la glucosa (respiración, DBO)', e: [['C6H12O6(s)', -1], ['O2(g)', -6], ['CO2(g)', 6], ['H2O(l)', 6]] },
    h2: { n: 'Formación del agua a partir de H₂ y O₂', e: [['H2(g)', -2], ['O2(g)', -1], ['H2O(l)', 2]], enl: [{ 'H–H': 2, 'O=O': 1 }, { 'O–H': 4 }] },
    hcl: { n: 'Síntesis del cloruro de hidrógeno', e: [['H2(g)', -1], ['Cl2(g)', -1], ['HCl(g)', 2]], enl: [{ 'H–H': 1, 'Cl–Cl': 1 }, { 'H–Cl': 2 }] },
    nh3: { n: 'Síntesis del amoníaco (Haber-Bosch)', e: [['N2(g)', -1], ['H2(g)', -3], ['NH3(g)', 2]], enl: [{ 'N≡N': 1, 'H–H': 3 }, { 'N–H': 6 }] },
    caco3: { n: 'Calcinación de la caliza', e: [['CaCO3(s)', -1], ['CaO(s)', 1], ['CO2(g)', 1]] },
    cal: { n: 'Apagado de la cal viva (CaO + H₂O)', e: [['CaO(s)', -1], ['H2O(l)', -1], ['Ca(OH)2(s)', 1]] },
    termita: { n: 'Termita: aluminio y óxido de hierro', e: [['Al(s)', -2], ['Fe2O3(s)', -1], ['Al2O3(s)', 1], ['Fe(s)', 2]] },
    so3: { n: 'Oxidación del SO₂ a SO₃ (ácido sulfúrico)', e: [['SO2(g)', -2], ['O2(g)', -1], ['SO3(g)', 2]] },
    no2: { n: 'Dimerización del NO₂', e: [['NO2(g)', -2], ['N2O4(g)', 1]] },
    h2o2: { n: 'Descomposición del peróxido de hidrógeno', e: [['H2O2(l)', -2], ['H2O(l)', 2], ['O2(g)', 1]] },
  };
  const formula = (k) => k.replace(/\((g|l|s|ac|diamante)\)$/, ''), estado = (k) => (k.match(/\((g|l|s|diamante)\)$/) || [])[1];
  const lado = (e, s) => e.filter(([, v]) => v * s > 0).map(([k, v]) => `${Math.abs(v) !== 1 ? Math.abs(v) + ' ' : ''}${Q.formulaHTML(formula(k))}(${estado(k) === 'diamante' ? 's' : estado(k)})`).join(' + ');
  const ecuacion = (e) => `${lado(e, -1)} → ${lado(e, 1)}`;
  QUIM.modulo({
    id: 'termoquimica', sim: 'ΔH', grupo: 'general', unidad: 'U1', comp: 1, orden: 2.6, corto: 'Termoquímica', titulo: 'Termoquímica: calorimetría, ley de Hess y energía libre',
    claves: 'entalpía entropía gibbs ley de hess calorimetría combustión enlaces espontánea exotérmica endotérmica poder calorífico',
    idea: 'La entalpía es una función de estado: el calor de una reacción a presión constante se suma desde las entalpías de formación por cualquier camino, y junto con la entropía decide si la reacción es espontánea.',
    controles: [
      { id: 'rx', et: 'Reacción', tipo: 'lista', ini: 'ch4', ops: Object.entries(RX).map(([k, v]) => [k, v.n]) },
      { id: 'm', et: 'Masa del primer reactivo que reacciona', un: 'g', min: 0.1, max: 100, log: true, ini: 1 },
      { id: 'mw', et: 'Agua del calorímetro', un: 'g', min: 100, max: 5000, paso: 50, ini: 1000 },
      { id: 'Cc', et: 'Capacidad calorífica del calorímetro', un: 'J/°C', min: 0, max: 3000, paso: 50, ini: 500, ayuda: 'El recipiente, el agitador y el termómetro también absorben calor.' },
      { id: 't0', et: 'Temperatura inicial del agua', un: '°C', min: 5, max: 40, paso: 0.5, ini: 25 },
      { id: 't', et: 'Temperatura para ΔG° y K', un: '°C', min: -50, max: 1500, paso: 5, ini: 25 },
    ],
    escenarios: [['1 g de gas natural', { rx: 'ch4', m: 1 }], ['Respiración: 1 g de glucosa', { rx: 'glucosa', m: 1 }], ['Apagar la cal en la planta', { rx: 'cal', m: 50, mw: 2000 }], ['Calcinación: ¿a qué temperatura?', { rx: 'caco3', t: 900 }], ['Haber-Bosch a 450 °C', { rx: 'nh3', t: 450 }], ['Termita', { rx: 'termita', m: 5 }]],
    calcular(p) {
      const x = RX[p.rx], tr = Q.termoReaccion(x.e), [k0, nu0] = x.e[0], M = Q.masaMolar(formula(k0)), mol = p.m / M, xi = mol / Math.abs(nu0), q = tr.dH * xi; // kJ
      const dT = (-q * 1000) / (p.mw * 4.184 + p.Cc), dG = Q.gibbs(tr.dH, tr.dS, p.t), lk = (-dG * 1000) / (8.314462618 * (p.t + 273.15) * Math.LN10), K = 10 ** lk, Tx = Q.temperaturaCruce(tr.dH, tr.dS);
      const dn = x.e.filter(([k]) => estado(k) === 'g').reduce((a, [, v]) => a + v, 0), dU = tr.dH - (dn * 8.314 * 298.15) / 1000;
      const gas = x.e.map(([k, v]) => [k === 'H2O(l)' ? 'H2O(g)' : k, v]), dHg = Q.termoReaccion(gas).dH, enl = x.enl ? Q.entalpiaEnlaces(...x.enl) : null;
      return { x, tr, M, mol, xi, q, dT, tf: p.t0 + dT, dG, K, lk, Tx, dn, dU, dHg, enl, porGramo: q / p.m, ec: ecuacion(x.e), espont: dG < 0 };
    },
    resultados: (r, p) => [
      ['ΔH° de la reacción tal como está escrita', r.tr.dH, 'kJ', { principal: 1, d: 1 }], [`Calor con ${util(p.m)} g de ${Q.formulaTexto(formula(r.x.e[0][0]))}`, r.q, 'kJ', { principal: 1, d: 2, nota: r.q < 0 ? 'negativo: el sistema lo libera' : 'positivo: el sistema lo absorbe' }],
      ['Cambio de temperatura del calorímetro', r.dT, '°C', { d: 2, nota: `de ${num(p.t0, 1)} a ${num(r.tf, 1)} °C` }], ['Calor por gramo de reactivo', r.porGramo, 'kJ/g', { d: 2 }],
      ['ΔS° de la reacción', r.tr.dS, 'J/K', { d: 1 }], ['ΔG° a 25 °C (con ΔG°f de las tablas)', r.tr.dG298, 'kJ', { d: 1 }], [`ΔG° a ${num(p.t, 0)} °C (ΔH° − TΔS°)`, r.dG, 'kJ', { d: 1 }], [`log₁₀ K a ${num(p.t, 0)} °C`, r.lk, '', { d: 2, nota: Math.abs(r.lk) < 12 ? `K = ${util(r.K)}` : 'K demasiado grande o pequeña para escribirla' }],
      ['Temperatura a la que ΔG° cambia de signo', r.Tx === null ? 'no hay: el signo no cambia' : num(r.Tx, 0) + ' °C', ''], ['ΔU° = ΔH° − Δn<sub>gas</sub>·RT', r.dU, 'kJ', { d: 1, nota: `Δn de gas = ${num(r.dn, 0)} mol` }],
      ...(r.enl ? [['ΔH estimado con entalpías de enlace (todo gaseoso)', r.enl.dH, 'kJ', { d: 0, nota: `con la tabla y agua gaseosa: ${num(r.dHg, 1)} kJ` }]] : []),
    ],
    revision: (r) => {
      const a = r.tr.dH < 0, b = r.tr.dS > 0, caso = a && b ? 'Exotérmica y con aumento de entropía: espontánea a cualquier temperatura.' : !a && !b ? 'Endotérmica y con disminución de entropía: no es espontánea a ninguna temperatura.' : a ? `Exotérmica pero la entropía baja: espontánea solo por debajo de ${num(r.Tx, 0)} °C.` : `Endotérmica pero la entropía sube: espontánea solo por encima de ${num(r.Tx, 0)} °C.`;
      return [{ ok: null, t: caso }, { ok: r.espont, t: r.espont ? `A esta temperatura ΔG° < 0: los productos están favorecidos (log K = ${num(r.lk, 1)}).` : `A esta temperatura ΔG° > 0: en condiciones estándar se favorecen los reactivos (log K = ${num(r.lk, 1)}).` }, ...(r.tf > 100 ? [{ ok: false, t: 'El agua del calorímetro pasaría de 100 °C: hierve y el cálculo con c = 4,184 J/(g·°C) ya no vale. Usa más agua o menos reactivo.' }] : []), ...(r.enl ? [{ ok: Math.abs(r.enl.dH - r.dHg) < 0.06 * Math.abs(r.dHg) + 15 ? true : null, t: `Las entalpías de enlace dan ${num(r.enl.dH, 0)} kJ frente a ${num(r.dHg, 0)} kJ de las tablas: son promedios de muchas moléculas.` }] : [])];
    },
    viendo: (r, p) => `${r.q < 0 ? 'El calor liberado' : 'El calor absorbido'} por ${util(p.m)} g de reactivo pasa al agua del calorímetro, que ${r.dT >= 0 ? 'sube' : 'baja'} ${num(Math.abs(r.dT), 2)} °C. El termómetro marca ${num(r.tf, 1)} °C y el color del agua lo acompaña.`,
    ojo: 'ΔH° depende de cómo se escribe la ecuación: si se duplican los coeficientes, se duplica; si se invierte, cambia de signo. Y el estado importa: con agua líquida en los productos la combustión libera 44 kJ más por mol de agua que con vapor.',
    modelo: (r, p) => [
      { t: 'Ley de Hess con entalpías de formación', f: 'Δ<i>H</i>°<sub>r</sub> = Σ ν·Δ<i>H</i>°<sub>f</sub>(productos) − Σ ν·Δ<i>H</i>°<sub>f</sub>(reactivos)', s: `${r.ec}<br>${r.x.e.map(([k, v]) => `${v > 0 ? '+' : '−'} ${Math.abs(v)}·(${num(D.TERMO[k][0], 2)})`).join(' ')} = <b>${num(r.tr.dH, 1)} kJ</b>` },
      { t: 'Calorimetría', f: '<i>q</i> = (<i>m</i><sub>agua</sub>·<i>c</i> + <i>C</i><sub>cal</sub>)·Δ<i>T</i> = −<i>n</i>·Δ<i>H</i>', s: `Δ<i>T</i> = ${num(-r.q, 2)} kJ × 1000 ÷ (${p.mw} × 4,184 + ${p.Cc}) = <b>${num(r.dT, 2)} °C</b>` },
      { t: 'Energía libre de Gibbs', f: 'Δ<i>G</i>° = Δ<i>H</i>° − <i>T</i>·Δ<i>S</i>°;   <i>K</i> = e<sup>−Δ<i>G</i>°/<i>RT</i></sup>', s: `${num(r.tr.dH, 1)} − ${num(p.t + 273.15, 2)} × ${num(r.tr.dS / 1000, 4)} = <b>${num(r.dG, 1)} kJ</b>` },
    ],
    grafica(r, p) {
      const pt = []; for (let t = -50; t <= 1500; t += 25) pt.push([t, Q.gibbs(r.tr.dH, r.tr.dS, t)]);
      const c = r.x.e.map(([k, v]) => v * D.TERMO[k][0]);
      return [
        { titulo: r.Tx === null ? `ΔG° no cambia de signo entre −50 y 1500 °C` : `ΔG° cruza el cero a ${num(r.Tx, 0)} °C`, ejeX: { et: 'Temperatura', un: '°C', min: -50, max: 1500 }, ejeY: { et: 'Energía', un: 'kJ' }, series: [{ nombre: 'ΔG°(T)', color: 1, puntos: pt }, { nombre: 'ΔH°', color: 3, guion: true, puntos: [[-50, r.tr.dH], [1500, r.tr.dH]] }], refs: [{ y: 0, et: 'equilibrio estándar', izq: 1 }], puntos: [{ x: p.t, y: r.dG, et: `${num(r.dG, 0)} kJ` }] },
        { tipo: 'barras', titulo: 'Ley de Hess: cada especie aporta ν·ΔH°f (los elementos aportan cero)', cats: r.x.e.map(([k]) => F.plano(Q.formulaHTML(formula(k))).replace(/<[^>]+>/g, '') + `(${estado(k) === 'diamante' ? 's' : estado(k)})`), ejeY: { et: 'ν·ΔH°f', un: 'kJ' }, series: [{ nombre: 'Aporte', valores: c, colores: r.x.e.map(([, v]) => (v > 0 ? 2 : 1)) }] },
      ];
    },
    niveles: 3,
    reto(z) {
      if (z.nivel === 1) { const m = z.paso(100, 800, 50), dT = z.paso(2, 30, 0.5), q = (m * 4.184 * dT) / 1000; return { q: `¿Cuánto calor (kJ) absorben ${m} g de agua que se calientan ${num(dT, 1)} °C? Usa c = 4,184 J/(g·°C).`, r: q, un: 'kJ', e: `q = m·c·ΔT = ${m} × 4,184 × ${num(dT, 1)} = ${num(q * 1000, 0)} J = ${num(q, 2)} kJ.` }; }
      if (z.nivel === 2) { const k = z.de(['ch4', 'c3h8', 'etanol', 'nh3', 'caco3', 'so3', 'cal']), x = RX[k], h = Q.termoReaccion(x.e).dH; return { q: `Con las entalpías de formación de la tabla, calcula ΔH° de: ${F.plano(ecuacion(x.e)).replace(/<[^>]+>/g, '')}. Datos (kJ/mol): ${x.e.filter(([s]) => D.TERMO[s][0] !== 0).map(([s]) => `${formula(s)}(${estado(s)}) ${num(D.TERMO[s][0], 1)}`).join('; ')}.`, r: h, un: 'kJ', tol: 0.005, e: `ΔH° = Σ productos − Σ reactivos = ${num(h, 1)} kJ.` }; }
      const k = z.de(['caco3', 'nh3', 'so3', 'no2']), tr = Q.termoReaccion(RX[k].e), T = Q.temperaturaCruce(tr.dH, tr.dS); return { q: `Para ${F.plano(ecuacion(RX[k].e)).replace(/<[^>]+>/g, '')}, ΔH° = ${num(tr.dH, 1)} kJ y ΔS° = ${num(tr.dS, 1)} J/K. ¿A qué temperatura (°C) ΔG° cambia de signo?`, r: T, un: '°C', tol: 0.01, e: `T = ΔH° ÷ ΔS° = ${num(tr.dH * 1000, 0)} ÷ ${num(tr.dS, 1)} = ${num(T + 273.15, 0)} K = ${num(T, 0)} °C. ${tr.dH > 0 ? 'Por encima' : 'Por debajo'} de esa temperatura la reacción es espontánea.` };
    },
    teoria: [
      { t: 'Primera ley y entalpía', p: ['La energía interna U de un sistema cambia por el calor q que recibe y el trabajo w que se hace sobre él: ΔU = q + w. A presión constante, el calor intercambiado es el cambio de entalpía H = U + PV. Por eso las reacciones en un vaso abierto se describen con ΔH, y las que ocurren en una bomba calorimétrica (volumen constante) con ΔU; la diferencia es el trabajo de expansión de los gases, Δn<sub>gas</sub>·RT.'], ec: 'Δ<i>U</i> = <i>q</i> + <i>w</i>;   Δ<i>H</i> = Δ<i>U</i> + Δ(<i>PV</i>)' },
      { t: 'Calorimetría', p: ['En un calorímetro aislado el calor de la reacción lo absorben el agua y el propio aparato: q<sub>reacción</sub> = −(m·c + C<sub>cal</sub>)·ΔT. La capacidad calorífica del calorímetro se mide antes quemando una sustancia patrón, como el ácido benzoico.'] },
      { t: 'Ley de Hess y entalpías de formación', p: ['Como H es una función de estado, ΔH de una reacción no depende del camino: se puede obtener sumando reacciones conocidas. La forma más práctica usa las entalpías estándar de formación ΔH°f, definidas para formar 1 mol del compuesto a partir de sus elementos en su forma más estable a 1 bar; la de un elemento en ese estado es cero.'], ec: 'Δ<i>H</i>°<sub>r</sub> = Σν<sub>p</sub>Δ<i>H</i>°<sub>f</sub>(p) − Σν<sub>r</sub>Δ<i>H</i>°<sub>f</sub>(r)' },
      { t: 'Entalpías de enlace', p: ['Romper enlaces consume energía y formarlos la libera. Con entalpías de enlace promedio se estima ΔH de reacciones en fase gaseosa: Σ(enlaces rotos) − Σ(enlaces formados). El error típico es de 5 % a 10 %, porque un mismo enlace cambia de energía según la molécula.'] },
      { t: 'Entropía, energía libre y equilibrio', p: ['La segunda ley dice que en un proceso espontáneo la entropía del universo aumenta. A temperatura y presión constantes eso equivale a que la energía libre de Gibbs del sistema disminuya. Los signos de ΔH y ΔS definen cuatro casos, y ΔG° se relaciona con la constante de equilibrio: una reacción con ΔG° muy negativo llega casi a completarse.'], ec: 'Δ<i>G</i>° = Δ<i>H</i>° − <i>T</i>Δ<i>S</i>° = −<i>RT</i> ln <i>K</i>' },
    ],
    supuestos: ['Datos a 298,15 K y 1 bar de las tablas NBS; para otras temperaturas se supone que ΔH° y ΔS° no cambian (aproximación de Ellingham), lo que se aleja de la realidad por encima de unos 500 °C.', 'El calorímetro es ideal: no pierde calor y la reacción es completa; el agua tiene c = 4,184 J/(g·°C).', 'K es la constante termodinámica con estados estándar de 1 bar para gases y actividad 1 para sólidos y líquidos puros.', 'Las entalpías de enlace son promedios y solo se aplican a moléculas gaseosas.'],
    preguntas: [
      ['¿Por qué la calcinación de la caliza necesita hornos a más de 800 °C si es posible termodinámicamente?', 'Porque solo es posible en caliente: ΔH° = +178 kJ/mol y ΔS° = +161 J/(mol·K). A 25 °C, ΔG° = +130 kJ/mol. El signo cambia en 178.300 ÷ 160,6 = 1.110 K, unos 837 °C, y ahí la presión de CO₂ llega a 1 bar.'],
      ['¿Qué fracción del calor del metano se pierde si el agua sale como vapor y no como líquido?', 'El 9,9 %: 890 kJ/mol con agua líquida (poder calorífico superior) y 802 con vapor (inferior). La diferencia son 2 × 44 kJ de condensar el agua, y la aprovechan las calderas de condensación.'],
      ['La síntesis del amoníaco es más favorable a baja temperatura, pero la industria la hace a 400–500 °C. ¿Por qué?', 'A 25 °C, ΔG° = −32,9 kJ/mol, pero romper el triple enlace del N₂ es lentísimo. Calentar acelera y a la vez baja K, porque la reacción es exotérmica. El catalizador de hierro permite un punto medio, y la presión alta recupera parte del rendimiento.'],
      ['¿Por qué el apagado de la cal en una planta se hace con cuidado y con agua en exceso?', 'CaO + H₂O → Ca(OH)₂ suelta 65 kJ/mol, es decir, 1,16 MJ por kilogramo de cal. Con poca agua la mezcla hierve y salpica una pasta cáustica; el exceso de agua absorbe el calor y deja una lechada fina.'],
    ],
    quiz: [
      ['Una reacción con ΔH < 0 y ΔS > 0 es espontánea', ['a cualquier temperatura', 'solo a temperatura alta', 'solo a temperatura baja', 'a ninguna temperatura'], 'En ΔG = ΔH − TΔS los dos términos la favorecen. Si los signos fueran iguales, la temperatura decidiría.'],
      ['La entalpía de formación del O₂(g) es cero porque', ['es la forma estable del elemento a 25 °C y 1 bar', 'no tiene enlaces que se puedan romper', 'los gases no tienen entalpía de formación', 'su entropía también es cero a 25 °C'], 'Es el punto de referencia. El ozono, O₃, que no es la forma estable, tiene +143 kJ/mol.'],
      ['La ley de Hess funciona porque la entalpía', ['depende solo del estado inicial y del final', 'es negativa en toda reacción', 'no depende de la cantidad de sustancia', 'es igual a la energía libre'], 'Es una función de estado: el calor total es el mismo por cualquier camino.'],
      ['Que ΔG° sea muy negativo indica que', ['el equilibrio favorece mucho a los productos', 'la reacción es muy rápida', 'la reacción libera calor', 'no hace falta energía de activación'], 'ΔG° = −RT ln K dice hasta dónde llega, no cuánto tarda. El diamante pasa a grafito con ΔG° < 0 y nadie lo ve.'],
      ['Al disolver una sal, el agua se enfría. El proceso es', ['endotérmico', 'exotérmico', 'imposible, porque ΔH > 0', 'una neutralización'], 'La sal toma calor del agua. Ocurre porque aumenta la entropía: así funcionan las compresas frías de NH₄NO₃.'],
    ],
    resuelto: () => { const h = (k) => D.TERMO[k][0], dH = 3 * h('CO2(g)') + 4 * h('H2O(l)') - h('C3H8(g)'), q = 100 * 4.184 * 40, qn = q / 0.6, n = qn / -dH; return { q: '¿Cuántos gramos de propano hacen falta para calentar 100 L de agua de 20 a 60 °C con un calentador que aprovecha el 60 % del calor?', pasos: [
      ['Escribir la combustión', '', 'C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O(l)'], ['Entalpía con la ley de Hess', 'Productos menos reactivos, con las entalpías de formación.', `Δ<i>H</i>° = 3(${num(h('CO2(g)'), 2)}) + 4(${num(h('H2O(l)'), 2)}) − (${num(h('C3H8(g)'), 2)}) = ${num(dH, 0)} kJ/mol`], ['Calor que necesita el agua', '', `100 kg × 4,184 × 40 = ${num(q, 0)} kJ`], ['Calor que debe dar el gas', 'Solo se aprovecha el 60 %.', `${num(q, 0)} ÷ 0,60 = ${num(qn, 0)} kJ`], ['Pasar a masa', 'La masa molar es 44,10 g/mol.', `${num(qn, 0)} ÷ ${num(-dH, 0)} = ${num(n, 2)} mol;   ${num(n, 2)} × 44,10 = ${num(n * 44.097, 0)} g`],
    ], r: `${num(n * 44.097, 0)} g de propano, que sueltan ${num((3 * n * 44.009) / 1000, 2)} kg de CO₂.` }; },
    practica: {
      titulo: 'Calor de neutralización', objetivo: 'Medir el calor que se libera por mol de agua formada al mezclar un ácido fuerte con una base fuerte.',
      materiales: ['HCl 1,00 mol/L y NaOH 1,00 mol/L', 'Dos vasos de icopor, uno dentro del otro, con tapa', 'Dos probetas de 50 mL', 'Termómetro de 0,1 °C', 'Agitador y cronómetro'],
      seguridad: ['El HCl y el NaOH de 1 mol/L queman: gafas y guantes.', 'Si te salpica, lava con agua abundante durante 15 minutos.', 'La mezcla neutra puede ir al desagüe con agua.'],
      pasos: ['Mide 50,0 mL de HCl y ponlos en el calorímetro.', 'Mide 50,0 mL de NaOH en la otra probeta y espera a que las dos temperaturas sean iguales.', 'Anota la temperatura cada 30 s durante 2 minutos.', 'Vierte la base de una vez, tapa, agita y anota cada 15 s durante 3 minutos.', 'Prolonga la recta del enfriamiento hasta el momento de la mezcla: esa es la temperatura final.', 'Repite con ácido acético 1,00 mol/L.'],
      registro: { cols: ['Mezcla', 'T inicial (°C)', 'T final (°C)', 'ΔT (°C)'], filas: [['HCl + NaOH, 1'], ['HCl + NaOH, 2'], ['CH₃COOH + NaOH, 1'], ['CH₃COOH + NaOH, 2']] },
      calculo: { campos: [['Va', 'Volumen de ácido', 'mL', 50], ['Ca', 'Concentración del ácido', 'mol/L', 1], ['Vb', 'Volumen de base', 'mL', 50], ['Cb', 'Concentración de la base', 'mol/L', 1], ['T0', 'Temperatura inicial', '°C', 25], ['T1', 'Temperatura final', '°C', 31.4]], formula: 'Δ<i>H</i> = −(<i>m·c</i>·Δ<i>T</i>)/<i>n</i>', f(v) { const n = Math.min(v.Va * v.Ca, v.Vb * v.Cb) / 1000, q = ((v.Va + v.Vb) * 4.184 * (v.T1 - v.T0)) / 1000; if (!(n > 0)) throw new Error('Los volúmenes y las concentraciones deben ser mayores que cero.'); return [['Calor liberado', q, 'kJ', { d: 2 }], ['Moles de agua formada', n, 'mol'], ['ΔH de neutralización', -q / n, 'kJ/mol', { d: 1, nota: 'valor aceptado: −55,8 kJ/mol para ácido y base fuertes' }]]; } },
      analisis: ['¿Por qué el resultado es casi igual con HCl y con HNO₃?', 'Con ácido acético sale un poco menos calor. ¿En qué se gasta?', '¿Qué cambia si duplicas los dos volúmenes: ΔT, el calor o ΔH?'],
      errores: ['Tomar como final la temperatura más alta leída, sin corregir las pérdidas.', 'Mezclar soluciones que no estaban a la misma temperatura.'], fuentes: ['chang', 'brown'],
    },
    fuentes: ['chang', 'brown', 'atkins', 'nbs', 'petrucci'],
    escena: {
      cam: { az: 0.55, pol: 1.22, dist: 12.4, y: 2.2 },
      crear(T3, g) {
        // Calorímetro de vaso aislado con agitador y termómetro digital.
        const o = { T: T3, g }; g.position.x = -0.7; const ext = T3.cilindro(1.5, 1.36, 2.7, '#EEF2F3', { rug: 0.12, op: 0.22, lado: 2, abierto: true, acabado: 'vidrio' }); ext.renderOrder = 6; ext.position.y = 1.36; const ba = T3.cilindro(1.36, 1.36, 0.1, '#D7E0E3', { rug: 0.5 }); ba.position.y = 0.05; g.add(T3.sombra(2.3), ext, ba);
        o.vaso = T3.vaso({ r: 1.08, h: 2.35, color: '#7CC9E4', op: 0.5, marcas: 4 }); o.vaso.g.position.y = 0.12; o.vaso.nivel(0.78); g.add(o.vaso.g); const tapa = T3.cilindro(1.56, 1.56, 0.16, '#8FA0A8', { rug: 0.45, op: 0.7 }); tapa.position.y = 2.8; g.add(tapa);
        g.add(T3.barra([0.45, 0.6, 0], [0.45, 3.7, 0], 0.05, '#C9D3D7', { met: 0.85, rug: 0.25 })); const man = T3.barra([0.45, 3.5, 0], [0.45, 4.2, 0], 0.13, '#1F2E35', { rug: 0.5 }); g.add(man, T3.tubo([[0.45, 4.2, 0], [0.7, 4.6, 0.1], [2, 3.4, 0.3], [2.5, 0.6, 0.1], [2.7, 0.25, 0.2]], 0.03, '#1A262C', { rug: 0.7 }));
        o.agit = new THREE.Group(); o.agit.add(T3.barra([-0.45, 0.6, 0], [-0.45, 4.1, 0], 0.03, '#C9D3D7', { met: 0.85, rug: 0.25 })); const ar = T3.aro(0.36, 0.028, '#C9D3D7', { met: 0.85, rug: 0.25 }); ar.rotation.x = Math.PI / 2; ar.position.set(-0.12, 0.62, 0); o.agit.add(ar); g.add(o.agit); o.m = T3.medidor({ w: 1.5, titulo: 'termómetro' }); o.m.g.position.set(2.9, 0, 0.7); o.m.g.rotation.y = -0.3; g.add(o.m.g); return o;
      },
      actualizar(o, r) { const k = Math.max(0, Math.min(1, (r.tf - 5) / 95)); o.vaso.tinte(QUIM.mezcla('#5DB4E4', '#E0675A', k)); o.m.texto(num(r.tf, 1), '°C'); },
      animar(o, t) { o.agit.position.y = 0.22 + Math.sin(t * 2.2) * 0.2; },
    },
  });
})();
