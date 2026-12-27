/* Unidad 3. Electroquímica: celdas galvánicas, ecuación de Nernst, energía libre y electrólisis (leyes de Faraday). */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM, { num, util } = F, E = D.POTENCIALES, FAR = D.CTE.F;
  const METAL = { Zn: '#9EA7B8', Cu: '#C8743C', Ag: '#D9DEE3', Au: '#E8C24A', Fe: '#8A8F96', Ni: '#A9ADB0', Pb: '#6E7781', Sn: '#BFC5CA', Mg: '#C7CCD1', Al: '#D0D5DA', Cd: '#B5BAC0', Li: '#C9CED2', K: '#C9CED2', Ca: '#C9CED2', Na: '#C9CED2', H2: '#E4E7EA' };
  const ops = Object.entries(E).map(([k, v]) => [k, `${F.plano(Q.formulaHTML(v.ion)).replace(/<[^>]+>/g, '')}/${k === 'H2' ? 'H₂ (Pt)' : k}, ${v.nombre} (${num(v.E, 3)} V)`]);
  const ion = (k) => Q.formulaTexto(E[k].ion), sim = (k) => (k === 'H2' ? 'Pt | H₂' : k);
  QUIM.modulo({
    id: 'pilas', sim: 'E°', grupo: 'general', unidad: 'U3', comp: 1, orden: 5.6, corto: 'Pilas y electrólisis', titulo: 'Celdas electroquímicas: Nernst, energía libre y electrólisis',
    claves: 'celda galvánica electroquímica nernst ánodo cátodo daniell potencial estándar electrólisis faraday corrosión batería puente salino',
    idea: 'En una pila la oxidación y la reducción ocurren en recipientes separados y los electrones viajan por un cable: el voltaje mide cuánto quiere ocurrir la reacción, y con una fuente externa se puede forzar al revés (electrólisis).',
    controles: [
      { id: 'a', et: 'Electrodo 1', tipo: 'lista', ini: 'Zn', ops }, { id: 'ca', et: 'Concentración del ion del electrodo 1', un: 'mol/L', min: 1e-6, max: 2, log: true, ini: 1 },
      { id: 'b', et: 'Electrodo 2', tipo: 'lista', ini: 'Cu', ops }, { id: 'cb', et: 'Concentración del ion del electrodo 2', un: 'mol/L', min: 1e-6, max: 2, log: true, ini: 1 },
      { id: 't', et: 'Temperatura', un: '°C', min: 0, max: 80, paso: 1, ini: 25 },
      { id: 'I', et: 'Electrólisis: corriente', un: 'A', min: 0.01, max: 50, log: true, ini: 1 }, { id: 'h', et: 'Tiempo de electrólisis', un: 'h', min: 0.1, max: 48, log: true, ini: 1 },
    ],
    escenarios: [['Pila de Daniell', { a: 'Zn', b: 'Cu', ca: 1, cb: 1 }], ['Daniell con Cu²⁺ diluido', { a: 'Zn', b: 'Cu', ca: 0.1, cb: 0.001 }], ['Celda de concentración de Cu', { a: 'Cu', b: 'Cu', ca: 0.001, cb: 1 }], ['Corrosión galvánica: hierro y cobre', { a: 'Fe', b: 'Cu', ca: 1e-5, cb: 1e-5 }], ['Ánodo de sacrificio: magnesio y hierro', { a: 'Mg', b: 'Fe', ca: 0.01, cb: 0.01 }], ['Plateado: 2 A durante 3 h', { a: 'Cu', b: 'Ag', I: 2, h: 3 }], ['Electrodo de hidrógeno frente a cinc', { a: 'H2', b: 'Zn', ca: 1, cb: 1 }]],
    calcular(p) {
      if (p.a === p.b && Math.abs(Math.log10(p.ca / p.cb)) < 0.01) throw new Error('Con el mismo electrodo a la misma concentración no hay voltaje: cambia una de las concentraciones.');
      const c = Q.celda(p.a, p.ca, p.b, p.cb, p.t), s = p.h * 3600, carga = p.I * s, cat = c.cat, X = E[cat], M = cat === 'H2' ? Q.masaMolar('H2') : D.ELEM[cat].masa, m = Q.electrolisis(p.I, s, M, X.n);
      const lgQ = Math.log10(c.Q), k = Q.nernst(p.t), anA = Q.potencialElectrodo(p.a, p.ca, p.t) < Q.potencialElectrodo(p.b, p.cb, p.t), cAn = anA ? p.ca : p.cb, cCat = anA ? p.cb : p.ca;
      return { ...c, s, carga, M, m, mole: carga / FAR, lgQ, k, cat, anA, lgK: c.concentracion ? 0 : (c.n * c.E0) / k, notacion: `${sim(c.an)} | ${ion(c.an)} (${util(cAn)} M) ‖ ${ion(c.cat)} (${util(cCat)} M) | ${sim(c.cat)}` };
    },
    resultados: (r, p) => [
      ['Voltaje de la pila (Nernst)', r.E, 'V', { principal: 1, d: 4 }], ['Voltaje estándar E°', r.concentracion ? 0 : r.E0, 'V', { principal: 1, d: 4 }],
      ['Notación de la celda', r.notacion, ''], ['Ánodo (oxidación, polo −)', `${r.an === 'H2' ? 'H₂' : r.an} → ${ion(r.an)}`, ''], ['Cátodo (reducción, polo +)', `${ion(r.cat)} → ${r.cat === 'H2' ? 'H₂' : r.cat}`, ''],
      ['Electrones por reacción (n)', String(r.n), ''], ['Cociente de reacción Q', r.Q, ''], ['ΔG = −nFE', r.dG, 'kJ', { d: 1 }], ['log₁₀ K = nE°/(2,303RT/F)', r.lgK, '', { d: 2 }],
      ['Carga que circula en la electrólisis', r.carga, 'C', { d: 0, nota: `${util(r.mole)} mol de electrones` }], [r.cat === 'H2' ? 'Hidrógeno producido' : `${r.cat} depositado en el cátodo`, r.m, 'g', { d: 3 }], ['Voltaje mínimo para invertir la pila', r.E, 'V', { d: 3, nota: 'la fuente debe superar este valor más los sobrepotenciales' }],
    ],
    revision: (r) => [
      { ok: true, t: `Los electrones salen del ${r.an === 'H2' ? 'electrodo de hidrógeno' : r.an} (ánodo) y llegan al ${r.cat === 'H2' ? 'electrodo de hidrógeno' : r.cat} (cátodo) por el cable; el puente salino cierra el circuito con iones.` },
      r.concentracion ? { ok: null, t: 'Celda de concentración: E° = 0 y el voltaje sale solo de la diferencia de concentraciones; se agota cuando las dos se igualan.' } : { ok: null, t: `ΔG < 0 y E > 0: la reacción ocurre sola. Con log K = ${num(r.lgK, 1)}, ${r.lgK > 3 ? 'llega casi a completarse' : 'queda en un equilibrio con cantidades apreciables de todo'}.` },
      ...(['Li', 'K', 'Ca', 'Na'].includes(r.an) ? [{ ok: false, t: `El ${r.an} reacciona directamente con el agua: en una pila real necesita un electrolito no acuoso.` }] : []),
    ],
    viendo: (r, p) => `Las esferas amarillas son electrones: salen del ánodo de ${r.an === 'H2' ? 'platino con H₂' : r.an} y viajan al cátodo de ${r.cat === 'H2' ? 'platino con H₂' : r.cat}. El voltímetro marca ${num(r.E, 3)} V. El ánodo se disuelve y el cátodo crece; si la fuente empuja corriente al revés con ${util(p.I)} A durante ${util(p.h)} h, se depositan ${num(r.m, 2)} g.`,
    ojo: 'El potencial estándar no se multiplica por los coeficientes: al balancear 2 Ag⁺ + Cu → 2 Ag + Cu²⁺, E° sigue siendo 0,80 − 0,34 V. Lo que sí escala con los coeficientes es ΔG = −nFE.',
    modelo: (r, p) => [
      { t: 'Potencial estándar de la celda', f: '<i>E</i>° = <i>E</i>°<sub>cátodo</sub> − <i>E</i>°<sub>ánodo</sub>', s: `${num(r.Xc.E, 4)} − (${num(r.Xa.E, 4)}) = <b>${num(r.concentracion ? 0 : r.E0, 4)} V</b>` },
      { t: 'Ecuación de Nernst', f: '<i>E</i> = <i>E</i>° − (2,303·<i>RT</i> ÷ <i>nF</i>)·log <i>Q</i>', s: `${num(r.concentracion ? 0 : r.E0, 4)} − (${num(r.k, 5)} ÷ ${r.n})·log(${util(r.Q)}) = <b>${num(r.E, 4)} V</b>` },
      { t: 'Energía libre y constante de equilibrio', f: 'Δ<i>G</i> = −<i>nFE</i>;   ln <i>K</i> = <i>nFE</i>° ÷ <i>RT</i>', s: `−${r.n} × 96 485 × ${num(r.E, 4)} = <b>${num(r.dG, 1)} kJ</b>` },
      { t: 'Leyes de Faraday', f: '<i>m</i> = <i>I</i>·<i>t</i>·<i>M</i> ÷ (<i>n</i><i>F</i>)', s: `${util(p.I)} × ${num(r.s, 0)} × ${num(r.M, 3)} ÷ (${r.Xc.n} × 96 485) = <b>${num(r.m, 3)} g</b>` },
    ],
    grafica(r, p) {
      const e0 = r.concentracion ? 0 : r.E0, pts = []; for (let x = -8; x <= 8; x += 0.25) pts.push([x, e0 - (r.k / r.n) * x]);
      const tt = []; for (let i = 0; i <= 40; i++) { const h = (p.h * 2 * i) / 40; tt.push([h, Q.electrolisis(p.I, h * 3600, r.M, r.Xc.n)]); }
      return [
        { titulo: `El voltaje baja ${num((r.k / r.n) * 1000, 1)} mV por cada factor de 10 en Q`, ejeX: { et: 'log₁₀ Q', min: -8, max: 8 }, ejeY: { et: 'Voltaje de la celda', un: 'V' }, series: [{ nombre: 'Nernst', color: 1, puntos: pts }], refs: [{ y: e0, et: 'E°', izq: 1 }, { y: 0, et: 'equilibrio: la pila está agotada', izq: 1 }], puntos: [{ x: Math.max(-8, Math.min(8, r.lgQ)), y: r.E, et: `${num(r.E, 3)} V` }] },
        { titulo: `La masa depositada crece en línea recta con el tiempo (${num(r.m / p.h, 3)} g por hora a ${util(p.I)} A)`, ejeX: { et: 'Tiempo', un: 'h', min: 0, max: p.h * 2 }, ejeY: { et: r.cat === 'H2' ? 'Hidrógeno' : `${r.cat} depositado`, un: 'g', min: 0 }, series: [{ nombre: 'Faraday', color: 5, puntos: tt }], puntos: [{ x: p.h, y: r.m, et: `${num(r.m, 2)} g` }] },
      ];
    },
    niveles: 3,
    reto(z) {
      const pares = Object.keys(E).filter((k) => !['Li', 'K', 'Ca', 'Na'].includes(k));
      if (z.nivel === 1) { let a = z.de(pares), b = z.de(pares); while (b === a) b = z.de(pares); const e = Math.abs(E[a].E - E[b].E); return { q: `¿Cuál es el potencial estándar de una pila formada por los pares ${ion(a)}/${a === 'H2' ? 'H₂' : a} (${num(E[a].E, 3)} V) y ${ion(b)}/${b === 'H2' ? 'H₂' : b} (${num(E[b].E, 3)} V)?`, r: e, un: 'V', abs: 0.001, e: `El de mayor potencial es el cátodo: E° = ${num(Math.max(E[a].E, E[b].E), 3)} − (${num(Math.min(E[a].E, E[b].E), 3)}) = ${num(e, 3)} V.` }; }
      if (z.nivel === 2) { const ca = z.de([1, 0.5, 0.1, 0.01]), cb = z.de([1, 0.5, 0.1, 0.01, 0.001]), x = Q.celda('Zn', ca, 'Cu', cb); return { q: `Calcula el voltaje a 25 °C de Zn | Zn²⁺ (${util(ca)} M) ‖ Cu²⁺ (${util(cb)} M) | Cu, con E° = 1,1037 V.`, r: x.E, un: 'V', abs: 0.002, e: `Q = [Zn²⁺]/[Cu²⁺] = ${util(x.Q)}; E = 1,1037 − (0,05916/2)·log Q = ${num(x.E, 4)} V.` }; }
      const k = z.de(['Cu', 'Ag', 'Ni', 'Zn']), I = z.paso(0.5, 10, 0.5), h = z.paso(0.5, 5, 0.5), m = Q.electrolisis(I, h * 3600, D.ELEM[k].masa, E[k].n); return { q: `¿Cuántos gramos de ${D.ELEM[k].nombre} se depositan con ${num(I, 1)} A durante ${num(h, 1)} h a partir de ${ion(k)}?`, r: m, un: 'g', e: `m = I·t·M ÷ (nF) = ${num(I, 1)} × ${num(h * 3600, 0)} × ${num(D.ELEM[k].masa, 3)} ÷ (${E[k].n} × 96 485) = ${num(m, 3)} g.` };
    },
    teoria: [
      { t: 'Celdas galvánicas', p: ['Si un metal se sumerge en la disolución de un ion más oxidante, la reacción ocurre en contacto directo y la energía se pierde como calor. Separando las semirreacciones en dos compartimentos unidos por un cable y un puente salino, los electrones hacen trabajo eléctrico al pasar por el circuito. El ánodo es donde ocurre la oxidación (polo negativo en una pila) y el cátodo donde ocurre la reducción.'] },
      { t: 'Potenciales estándar', p: ['No se puede medir el potencial de un electrodo solo: se mide frente al electrodo estándar de hidrógeno, al que se le asigna 0 V. La tabla de potenciales de reducción ordena las especies por su poder oxidante; el voltaje de una pila en condiciones estándar es la diferencia entre el potencial del cátodo y el del ánodo.'], ec: '<i>E</i>°<sub>celda</sub> = <i>E</i>°<sub>cátodo</sub> − <i>E</i>°<sub>ánodo</sub>' },
      { t: 'Ecuación de Nernst y equilibrio', p: ['Fuera de las condiciones estándar, el voltaje depende de las actividades a través del cociente de reacción. Cuando la pila se descarga, Q aumenta hasta igualar a K y el voltaje llega a cero. La relación ΔG = −nFE une la electroquímica con la termodinámica: E° grande significa K enorme.'], ec: '<i>E</i> = <i>E</i>° − (<i>RT</i>/<i>nF</i>)·ln <i>Q</i>;   <i>E</i>° = (<i>RT</i>/<i>nF</i>)·ln <i>K</i>' },
      { t: 'Electrólisis y leyes de Faraday', p: ['Con una fuente externa que supere el voltaje de la pila (más los sobrepotenciales), la reacción se fuerza al revés. La masa transformada en un electrodo es proporcional a la carga que circula: un mol de electrones lleva 96 485 C. Así se refinan el cobre y el aluminio, se cromean piezas y se produce cloro e hipoclorito en sitio para desinfectar agua.'], ec: '<i>m</i> = <i>Q</i>·<i>M</i> ÷ (<i>n</i>·<i>F</i>),   <i>Q</i> = <i>I</i>·<i>t</i>' },
      { t: 'Corrosión de tuberías', p: ['Dos metales distintos en contacto dentro del agua forman una pila: el menos noble (de potencial más bajo) se corroe. Por eso se evita unir hierro y cobre sin un aislante, y por eso un ánodo de sacrificio de magnesio o cinc protege tanques y tuberías de acero enterradas: se oxida él en lugar del hierro.'] },
    ],
    supuestos: ['Actividades iguales a las concentraciones (disoluciones diluidas); a concentraciones altas el voltaje real difiere unos milivoltios.', 'Sin sobrepotenciales ni resistencia interna: el voltaje es el de circuito abierto y la electrólisis tiene eficiencia de corriente del 100 %.', 'Los potenciales estándar son de 25 °C (CRC Handbook); la temperatura solo entra en el factor RT/nF de Nernst.', 'Los metales alcalinos y alcalinotérreos reaccionan con el agua: se incluyen para comparar potenciales, no como electrodos acuosos reales.'],
    preguntas: [
      ['¿Por qué una pila de Daniell da más voltaje si se diluye la disolución de Zn²⁺ y menos si se diluye la de Cu²⁺?', 'E = 1,104 − 0,0296 log([Zn²⁺]/[Cu²⁺]). El Zn²⁺ es producto: al diluirlo baja Q y sube E. El Cu²⁺ es reactivo y pasa lo contrario. Cada factor de diez cambia 30 mV.'],
      ['En la celda de concentración de cobre, ¿cuál electrodo se disuelve y cuándo deja de funcionar?', 'Se disuelve el que está en la solución diluida (ánodo) y se deposita cobre en el de la concentrada. Se detiene cuando las dos concentraciones se igualan: E = 0,0296 log(c₁/c₂) = 0.'],
      ['¿Cuánta carga hace falta para producir 1 kg de cloro por electrólisis de salmuera?', '2 Cl⁻ → Cl₂ + 2 e⁻. 1.000 ÷ 70,9 = 14,1 mol de Cl₂, que piden 28,2 mol de electrones: 2,72·10⁶ C o 756 A·h. A 3,5 V son unos 2,6 kWh.'],
      ['Explica con potenciales por qué el cinc del acero galvanizado lo protege aunque tenga rayones.', 'El cinc (−0,76 V) se oxida con más facilidad que el hierro (−0,45 V). En el rayón se forma una pila en la que el cinc es el ánodo y se gasta él. Con estaño (−0,14 V) ocurre al revés y el rayón acelera la corrosión del hierro.'],
    ],
    quiz: [
      ['En una pila, los electrones van por el cable', ['del ánodo al cátodo', 'del cátodo al ánodo', 'por el puente salino', 'del polo positivo al negativo'], 'Salen donde ocurre la oxidación y llegan donde ocurre la reducción. Por el puente salino pasan iones.'],
      ['El puente salino sirve para', ['mantener neutras las dos disoluciones', 'llevar electrones de un vaso al otro', 'aumentar el voltaje estándar', 'evitar que se gasten los electrodos'], 'Sin él, un lado se cargaría positivo y el otro negativo, y la corriente se detendría enseguida.'],
      ['Si el voltaje de una pila llega a cero', ['la reacción está en equilibrio', 'la reacción es muy rápida', 'los dos electrodos pesan igual', 'se acabó el agua'], 'E = 0 equivale a ΔG = 0 y Q = K: la pila está agotada.'],
      ['Con la misma carga se deposita más masa de', ['Ag, a partir de Ag⁺', 'Cu, a partir de Cu²⁺', 'Zn, a partir de Zn²⁺', 'Al, a partir de Al³⁺'], 'Por mol de electrones: Ag 107,9 g; Zn 32,7; Cu 31,8; Al 9,0.'],
      ['En la electrólisis, el ánodo es el electrodo', ['donde ocurre la oxidación', 'donde ocurre la reducción', 'que gana masa de metal', 'que se conecta al polo negativo'], 'La definición no cambia nunca. En la electrólisis se conecta al polo positivo de la fuente.'],
    ],
    resuelto: () => { const E1 = 1.1037 - (Q.nernst(25) / 2) * 2; return { q: 'Calcula el voltaje a 25 °C de la pila Zn | Zn²⁺ (0,10 mol/L) ‖ Cu²⁺ (0,0010 mol/L) | Cu y la energía que entrega por mol de cinc.', pasos: [
      ['Potencial estándar', 'Cátodo menos ánodo.', '<i>E</i>° = 0,3419 − (−0,7618) = 1,1037 V'], ['Cociente de reacción', 'Zn + Cu²⁺ → Zn²⁺ + Cu; los metales no entran.', '<i>Q</i> = 0,10 ÷ 0,0010 = 100'], ['Ecuación de Nernst', 'Pasan 2 electrones.', `<i>E</i> = 1,1037 − (0,05916/2)·log 100 = ${num(E1, 3)} V`], ['Energía libre', '', `Δ<i>G</i> = −2 × 96.485 × ${num(E1, 3)} = ${num((-2 * 96485 * E1) / 1000, 1)} kJ/mol`],
    ], r: `${num(E1, 3)} V y hasta ${num((2 * 96485 * E1) / 1000, 0)} kJ de trabajo eléctrico por mol de cinc.` }; },
    practica: {
      titulo: 'Electrodeposición de cobre y ley de Faraday', objetivo: 'Comparar la masa de cobre depositada con la que predice la ley de Faraday y hallar la eficiencia de corriente.',
      materiales: ['Dos láminas de cobre lijadas', 'CuSO₄ 0,5 mol/L con H₂SO₄ 0,1 mol/L, 150 mL', 'Fuente de corriente continua de 0 a 1 A y amperímetro', 'Balanza de 0,001 g, cronómetro y cables', 'Alcohol para secar'],
      seguridad: ['El CuSO₄ es tóxico para los peces: recoge la solución para reutilizarla, no la viertas.', 'Contiene ácido: gafas y guantes.', 'No juntes los cables con la fuente encendida.'],
      pasos: ['Lija las láminas, lávalas con agua y alcohol, sécalas y pesa las dos.', 'Sumérgelas a 4 cm una de otra: la que se conecta al polo negativo es el cátodo.', 'Enciende la fuente, ajusta la corriente a 0,25 A y arranca el cronómetro.', 'Anota la corriente cada 2 minutos durante 30 minutos.', 'Apaga, saca el cátodo sin frotarlo, enjuágalo con agua y alcohol, sécalo y pésalo.', 'Pesa también el ánodo y compara lo que perdió.'],
      registro: { cols: ['Electrodo', 'Masa inicial (g)', 'Masa final (g)', 'Cambio (g)'], filas: [['Cátodo'], ['Ánodo']] },
      calculo: { campos: [['I', 'Corriente media', 'A', 0.25], ['t', 'Tiempo', 'min', 30], ['m1', 'Masa inicial del cátodo', 'g', 12.31], ['m2', 'Masa final del cátodo', 'g', 12.455]], formula: '<i>m</i> = <i>I·t·M</i>/(<i>n·F</i>)', f(v) { const q = v.I * v.t * 60, m = (q * 63.546) / (2 * 96485.33), d = v.m2 - v.m1; if (!(m > 0)) throw new Error('La corriente y el tiempo deben ser mayores que cero.'); return [['Carga que pasó', q, 'C', { d: 0 }], ['Masa teórica', m, 'g', { d: 4 }], ['Masa depositada', d, 'g', { d: 4 }], ['Eficiencia de corriente', (100 * d) / m, '%', { d: 1 }], ['Constante de Faraday que sale', d > 0 ? (q * 63.546) / (2 * d) : 'no se depositó cobre', d > 0 ? 'C/mol' : '', { d: 0, nota: 'valor aceptado: 96.485' }]]; } },
      analisis: ['¿Por qué no cambia la concentración de CuSO₄ durante el ensayo?', 'Si en el cátodo también sale hidrógeno, ¿la eficiencia sube o baja?', 'Con 1 A el depósito queda oscuro y se cae. ¿Qué límite se pasó?'],
      errores: ['Pesar el cátodo mojado.', 'No descontar que la corriente cambió durante el ensayo.'], fuentes: ['chang', 'bardFaulkner'],
    },
    fuentes: ['chang', 'brown', 'bard', 'bardFaulkner', 'crc'],
    escena: {
      cam: { az: 0.08, pol: 1.17, dist: 12.6, y: 2.3, ancho: 9 },
      crear(T3, g) {
        const o = { T: T3, g, e: [] }; o.va = T3.vaso({ r: 1.15, h: 2.4 }); o.vb = T3.vaso({ r: 1.15, h: 2.4 }); o.va.g.position.x = -2.6; o.vb.g.position.x = 2.6; g.add(o.va.g, o.vb.g);
        const me = { met: 0.88, rug: 0.32, propio: true }; o.ea = T3.placa(0.62, 2.9, 0.09, '#9EA7B8', { ...me, radio: 0.02 }); o.eb = T3.placa(0.62, 2.9, 0.09, '#C8743C', { ...me, radio: 0.02 }); o.ea.position.set(-2.75, 1.85, 0); o.eb.position.set(2.75, 1.85, 0); g.add(o.ea, o.eb);
        // Puente salino: tubo en U con gel, tapones y electrolito.
        const u = [[-1.95, 1.0, 0], [-1.95, 2.5, 0], [-1.6, 3.0, 0], [0, 3.08, 0], [1.6, 3.0, 0], [1.95, 2.5, 0], [1.95, 1.0, 0]]; const pu = T3.tubo(u, 0.17, '#DDF3F7', { op: 0.2, rug: 0.05, lado: 2, acabado: 'vidrio' }), gel = T3.tubo(u, 0.13, '#F3EBD6', { op: 0.6, rug: 0.12 }); pu.renderOrder = 4; gel.renderOrder = 2; g.add(gel, pu); [-1.95, 1.95].forEach((x) => { const t = T3.cilindro(0.17, 0.15, 0.16, '#F7F9FA', { rug: 0.9 }); t.position.set(x, 1.0, 0); g.add(t); });
        o.m = T3.medidor({ w: 1.7, titulo: 'voltímetro' }); o.m.g.position.set(0, 0, 1.7); g.add(o.m.g); const cable = [[-2.75, 3.3, 0], [-2.85, 3.9, 0.1], [-2.1, 4.3, 0.5], [-0.9, 3.6, 1.4], [-0.55, 1.2, 1.55], [-0.45, 0.35, 1.45]], c2 = cable.map(([x, y, z]) => [-x, y, z]).reverse(); [[cable, '#C2413B'], [c2, '#20292E']].forEach(([l, c]) => g.add(T3.tubo(l, 0.035, c, { rug: 0.6 }))); [-2.75, 2.75].forEach((x, i) => { const q = T3.placa(0.2, 0.3, 0.26, i ? '#20292E' : '#C2413B', { rug: 0.5, radio: 0.04 }); q.position.set(x, 3.24, 0); g.add(q); });
        o.via = new THREE.CatmullRomCurve3(cable.concat(c2).map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.35); for (let i = 0; i < 14; i++) { const s = T3.esfera(0.062, '#FFE36B', { emis: 1 }); g.add(s); o.e.push(s); }
        o.et = [-1, 1].map((s) => { const e = T3.etiqueta('', { alto: 0.36, fondo: true }); e.position.set(s * 4.05, 3.3, 0); g.add(e); return e; }); return o;
      },
      actualizar(o, r, p) {
        const an = r.anA, ca = E[p.a].color || '#DCEFF5', cb = E[p.b].color || '#DCEFF5';
        o.va.tinte(ca, 0.18 + 0.4 * Math.min(1, Math.log10(p.ca * 1e6) / 6.3)); o.vb.tinte(cb, 0.18 + 0.4 * Math.min(1, Math.log10(p.cb * 1e6) / 6.3));
        o.ea.material.color.copy(o.T.col(METAL[p.a])); o.eb.material.color.copy(o.T.col(METAL[p.b])); o.dir = an ? 1 : -1; o.vel = Math.min(1.2, 0.25 + r.E * 0.6); o.m.texto(num(r.E, 3), 'V'); o.et[0].texto(an ? 'ánodo (−)' : 'cátodo (+)'); o.et[1].texto(an ? 'cátodo (+)' : 'ánodo (−)');
      },
      animar(o, t) { const n = o.e.length; o.e.forEach((s, i) => { let u = (t * (o.vel || 0.5) * 0.12 + i / n) % 1; if (o.dir < 0) u = 1 - u; o.via.getPoint(u, s.position); }); },
    },
  });
})();
