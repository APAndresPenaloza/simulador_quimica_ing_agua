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
    id: 'termoquimica', grupo: 'general', unidad: 'U1', comp: 1, orden: 2.6, corto: 'Termoquímica', titulo: 'Termoquímica: calorimetría, ley de Hess y energía libre',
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
    preguntas: ['¿Por qué la calcinación de la caliza necesita hornos a más de 800 °C si es posible termodinámicamente?', '¿Qué fracción del calor del metano se pierde si el agua sale como vapor y no como líquido? (Poder calorífico superior frente a inferior.)', 'La síntesis del amoníaco es más favorable a baja temperatura, pero la industria la hace a 400–500 °C. ¿Por qué?', '¿Por qué el apagado de la cal en una planta de tratamiento se hace con cuidado y con agua en exceso?'],
    fuentes: ['chang', 'brown', 'atkins', 'nbs', 'petrucci'],
    escena: {
      cam: { az: 0.6, pol: 1.2, dist: 10.5, y: 2.4 },
      crear(T3, g) {
        const o = { T: T3, g }; const ext = T3.cilindro(1.45, 1.3, 2.6, '#EEF2F3', { rug: 0.9, op: 0.28, lado: 2 }); ext.renderOrder = 5; ext.position.y = 1.3; g.add(T3.sombra(2.2), ext);
        o.vaso = T3.vaso({ r: 1.1, h: 2.4, color: '#7CC9E4', op: 0.5, marcas: 0 }); o.vaso.g.position.y = 0.55; o.vaso.nivel(0.75); g.add(o.vaso.g);
        const tapa = T3.cilindro(1.5, 1.5, 0.14, '#D9E1E4', { rug: 0.8, op: 0.55 }); tapa.position.y = 3.0; g.add(tapa);
        o.ter = T3.cilindro(0.07, 0.07, 3.2, '#F4F7F8', { op: 0.5 }); o.ter.position.set(0.5, 3.0, 0); g.add(o.ter); o.col = T3.cilindro(0.045, 0.045, 1, '#E5484D', { emis: 0.4 }); g.add(o.col);
        o.agit = T3.barra([-0.45, 1.0, 0], [-0.45, 4.2, 0], 0.035, '#B7C3CC', { met: 0.6 }); g.add(o.agit); o.et = T3.etiqueta('25 °C', { alto: 0.38 }); o.et.position.set(0.5, 4.95, 0); g.add(o.et); return o;
      },
      actualizar(o, r) { const k = Math.max(0, Math.min(1, (r.tf - 5) / 95)); o.vaso.tinte(QUIM.mezcla('#5DB4E4', '#E0675A', k)); o.meta = 0.2 + 2.6 * k; o.et.texto(`${num(r.tf, 1)} °C`); },
      animar(o, t, dt) { o.h = (o.h || 0.5) + ((o.meta || 0.5) - (o.h || 0.5)) * Math.min(1, dt * 3); o.col.scale.y = o.h; o.col.position.set(0.5, 1.45 + o.h / 2, 0); o.agit.position.y = Math.sin(t * 2.2) * 0.12; },
    },
  });
})();
