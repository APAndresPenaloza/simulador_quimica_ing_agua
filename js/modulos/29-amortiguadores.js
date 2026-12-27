/* Unidad 6. Disoluciones amortiguadoras: pH exacto frente a Henderson-Hasselbalch, capacidad amortiguadora y diagrama log C–pH. */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM, { num, util } = F, T = (f) => Q.formulaTexto(f);
  // Pares: [id del sistema en D.ACIDOS, índice del par, forma ácida, forma básica, nombre]
  const PAR = {
    acetato: ['CH3COOH', 0, 'CH3COOH', 'CH3COO^-', 'Ácido acético / acetato'], carbonico: ['H2CO3', 0, 'H2CO3', 'HCO3^-', 'Ácido carbónico / bicarbonato'], bicarbonato: ['H2CO3', 1, 'HCO3^-', 'CO3^2-', 'Bicarbonato / carbonato'],
    fosfato1: ['H3PO4', 0, 'H3PO4', 'H2PO4^-', 'Ácido fosfórico / dihidrogenofosfato'], fosfato: ['H3PO4', 1, 'H2PO4^-', 'HPO4^2-', 'Dihidrogenofosfato / hidrogenofosfato'], fosfato3: ['H3PO4', 2, 'HPO4^2-', 'PO4^3-', 'Hidrogenofosfato / fosfato'],
    amonio: ['NH4+', 0, 'NH4^+', 'NH3', 'Amonio / amoníaco'], hipocloroso: ['HClO', 0, 'HClO', 'ClO^-', 'Ácido hipocloroso / hipoclorito'],
  };
  QUIM.modulo({
    id: 'amortiguadores', sim: 'β', grupo: 'general', unidad: 'U6', orden: 8.5, corto: 'Amortiguadores', titulo: 'Disoluciones amortiguadoras y capacidad amortiguadora',
    claves: 'buffer tampón solución reguladora henderson hasselbalch capacidad amortiguadora fosfato acetato amonio par conjugado',
    idea: 'Un par ácido-base conjugado en concentraciones parecidas resiste los cambios de pH: el ácido gasta la base que llega y la base gasta el ácido. Resiste más cuanto más concentrado está y cuanto más cerca está el pH del pKa.',
    controles: [
      { id: 'par', et: 'Par ácido-base conjugado', tipo: 'lista', ini: 'fosfato', ops: Object.entries(PAR).map(([k, v]) => [k, `${v[4]} (pKa ${num(D.ACIDOS[v[0]].pKa[v[1]], 2)})`]) },
      { id: 'CA', et: 'Concentración de la forma ácida', un: 'mol/L', min: 0.001, max: 1, log: true, ini: 0.05 },
      { id: 'CB', et: 'Concentración de la forma básica', un: 'mol/L', min: 0.001, max: 1, log: true, ini: 0.05 },
      { id: 'b', et: 'Ácido (−) o base (+) fuerte agregados', un: 'mmol/L', min: -200, max: 200, paso: 0.5, ini: 0 },
    ],
    escenarios: [['Fosfato a pH 7,2', { par: 'fosfato', CA: 0.05, CB: 0.05, b: 0 }], ['Fosfato con 10 mmol/L de HCl', { par: 'fosfato', CA: 0.05, CB: 0.05, b: -10 }], ['Acetato diluido: se rompe', { par: 'acetato', CA: 0.002, CB: 0.002, b: -2 }], ['Razón 20 : 1 de la sangre (a 25 °C)', { par: 'carbonico', CA: 0.0012, CB: 0.024, b: 0 }], ['Amonio: pH básico', { par: 'amonio', CA: 0.1, CB: 0.05, b: 0 }], ['Fuera del intervalo útil', { par: 'acetato', CA: 0.1, CB: 0.002, b: 0 }]],
    calcular(p) {
      const [id, j, fa, fb, n] = PAR[p.par], bb = p.b / 1000;
      const r = Q.amortiguadorSistema(id, j, p.CA, p.CB, bb), x = D.ACIDOS[id], Ct = p.CA + p.CB, fr = Q.fracciones(x.pKa, r.pH);
      const ref = Q.amortiguadorSistema(id, j, p.CA, p.CB, 0), agua = { pH: Q.pHde({ sistemas: [], fuerte: bb }) };
      return { ...r, id, j, fa, fb, n, Ct, fr, pH0: ref.pH, dpH: r.pH - ref.pH, aguaPH: agua.pH, bajar: r.acidoParaBajar(1) * 1000, subir: r.baseParaSubir(1) * 1000, ratio: p.CB / p.CA };
    },
    pH: (r) => r.pH,
    resultados: (r, p) => [
      ['pH exacto (balance de carga)', r.pH, '', { principal: 1, d: 3 }], ['pH con Henderson-Hasselbalch', r.HH === null ? 'no aplica: se agotó una de las formas' : num(r.HH, 3), '', { principal: 1 }],
      ['Capacidad amortiguadora β', r.beta * 1000, 'mmol/(L·pH)', { d: 2 }], ['Ácido fuerte para bajar 1 unidad de pH', r.bajar, 'mmol/L', { d: 2 }], ['Base fuerte para subir 1 unidad de pH', r.subir, 'mmol/L', { d: 2 }],
      ...(p.b !== 0 ? [['Cambio de pH por lo agregado', r.dpH, '', { d: 3, nota: `en agua pura habría quedado en pH ${num(r.aguaPH, 2)}` }]] : []),
      ['Razón base/ácido', r.ratio, '', { d: 3 }], ['Intervalo útil (pKa ± 1)', `${num(r.pKa - 1, 2)} a ${num(r.pKa + 1, 2)}`, ''], [`Fracción como ${T(r.fb)}`, 100 * r.fr[r.j + 1], '%', { d: 1 }],
    ],
    revision: (r) => [
      { ok: Math.abs(r.pH - r.pKa) <= 1, t: Math.abs(r.pH - r.pKa) <= 1 ? `El pH está a ${num(Math.abs(r.pH - r.pKa), 2)} del pKa: dentro del intervalo útil del amortiguador.` : `El pH está a ${num(Math.abs(r.pH - r.pKa), 2)} unidades del pKa: fuera de pKa ± 1, el amortiguador ya casi no amortigua.` },
      { ok: r.HH !== null && Math.abs(r.HH - r.pH) < 0.05, t: r.HH === null ? 'Henderson-Hasselbalch no se puede usar: una de las dos formas se acabó.' : Math.abs(r.HH - r.pH) < 0.05 ? 'Henderson-Hasselbalch coincide con el cálculo exacto (diferencia menor que 0,05).' : `Henderson-Hasselbalch se equivoca en ${num(Math.abs(r.HH - r.pH), 2)} unidades: la disolución es muy diluida o el pH está lejos de 7, y el agua aporta H⁺ u OH⁻ que la fórmula ignora.` },
    ],
    viendo: (r, p) => `El color del vaso es el del indicador universal a pH ${num(r.pH, 2)}. ${p.b < 0 ? `Se agregaron ${num(-p.b, 1)} mmol/L de ácido fuerte y el pH bajó solo ${num(-r.dpH, 2)} unidades; en agua pura habría quedado en ${num(r.aguaPH, 2)}.` : p.b > 0 ? `Se agregaron ${num(p.b, 1)} mmol/L de base fuerte y el pH subió solo ${num(r.dpH, 2)} unidades; en agua pura habría quedado en ${num(r.aguaPH, 2)}.` : `Para moverlo una unidad hay que agregar unos ${num(r.bajar, 1)} mmol/L de ácido fuerte.`}`,
    ojo: 'Un amortiguador no mantiene el pH fijo: lo cambia poco mientras quede suficiente de las dos formas. Si se agrega más ácido que la base disponible, el pH cae como en agua pura.',
    modelo: (r, p) => [
      { t: 'Henderson-Hasselbalch', f: 'pH = p<i>K</i><sub>a</sub> + log([A⁻] ÷ [HA])', s: `${num(r.pKa, 2)} + log((${util(p.CB)} ${p.b ? (p.b > 0 ? '+' : '−') + ' ' + util(Math.abs(p.b) / 1000) : ''}) ÷ (${util(p.CA)} ${p.b ? (p.b > 0 ? '−' : '+') + ' ' + util(Math.abs(p.b) / 1000) : ''})) = ${r.HH === null ? 'no aplica' : `<b>${num(r.HH, 3)}</b>`}` },
      { t: 'Balance de carga (cálculo exacto)', f: '[H⁺] + [Na⁺] − [Cl⁻] = [OH⁻] + Σ<i>z</i><sub>i</sub>·<i>C</i>·α<sub>i</sub>(pH)', s: `Se resuelve para el pH: <b>${num(r.pH, 3)}</b>` },
      { t: 'Capacidad amortiguadora', f: 'β = d<i>C</i><sub>base</sub>/dpH ≈ 2,303·(<i>C</i>·<i>K</i><sub>a</sub>[H⁺]/(<i>K</i><sub>a</sub> + [H⁺])² + [H⁺] + [OH⁻])', s: `<b>${num(r.beta * 1000, 2)} mmol/(L·pH)</b>; máxima en pH = p<i>K</i><sub>a</sub>: 2,303·C/4 = ${num((2.303 * r.Ct * 1000) / 4, 2)} mmol/(L·pH)` },
    ],
    grafica(r, p) {
      const x = r.x, pk = x.pKa, nombres = Array.from({ length: pk.length + 1 }, (_, i) => i), se = nombres.map((i) => { const o = []; for (let pH = 0; pH <= 14; pH += 0.1) o.push([pH, Math.log10(Math.max(1e-14, r.Ct * Q.fracciones(pk, pH)[i]))]); return { nombre: T(especie(r.id, i)), color: [1, 2, 3, 4][i] || 5, puntos: o }; });
      const h = [], oh = []; for (let pH = 0; pH <= 14; pH += 0.5) { h.push([pH, -pH]); oh.push([pH, pH - 14]); }
      const tit = []; const C = r.Ct; for (let i = 0; i <= 80; i++) { const b = -C + (2 * C * i) / 80, q = Q.amortiguadorSistema(r.id, r.j, p.CA, p.CB, b); tit.push([b * 1000, q.pH]); }
      return [
        { titulo: `Diagrama log C–pH: el par ${T(r.fa)}/${T(r.fb)} se cruza en pH = pKa = ${num(r.pKa, 2)}`, ejeX: { et: 'pH', min: 0, max: 14, paso: 2 }, ejeY: { et: 'log C (mol/L)', min: -10, max: 0 }, series: [...se, { nombre: 'H⁺', color: 5, guion: true, puntos: h }, { nombre: 'OH⁻', color: 5, guion: true, puntos: oh, sinLeyenda: true }], refs: [{ x: r.pH, et: `pH ${num(r.pH, 2)}` }] },
        { titulo: 'Curva de amortiguamiento: plana alrededor del pKa y empinada cuando se agota una forma', ejeX: { et: 'Ácido (−) o base (+) fuerte agregado', un: 'mmol/L' }, ejeY: { et: 'pH', min: 0, max: 14 }, series: [{ nombre: 'pH', color: 1, puntos: tit }], bandas: [{ y0: r.pKa - 1, y1: r.pKa + 1, tono: 'ok', et: 'pKa ± 1', izq: 1 }], puntos: [{ x: p.b, y: r.pH, et: `pH ${num(r.pH, 2)}` }] },
      ];
    },
    niveles: 3,
    reto(z) {
      if (z.nivel === 1) { const k = z.de(Object.keys(PAR)), [id, j] = PAR[k], pk = D.ACIDOS[id].pKa[j], a = z.paso(0.02, 0.5, 0.01), b = z.paso(0.02, 0.5, 0.01), pH = pk + Math.log10(b / a); return { q: `Un amortiguador tiene ${util(a)} M de ${T(PAR[k][2])} y ${util(b)} M de ${T(PAR[k][3])} (pKa = ${num(pk, 2)}). ¿Cuál es su pH según Henderson-Hasselbalch?`, r: pH, un: '', abs: 0.01, e: `pH = ${num(pk, 2)} + log(${util(b)}/${util(a)}) = ${num(pH, 2)}.` }; }
      if (z.nivel === 2) { const pH = z.paso(6.4, 8, 0.1), r = 10 ** (pH - 7.21); return { q: `¿Qué razón [HPO₄²⁻]/[H₂PO₄⁻] hace falta para un amortiguador de fosfato a pH ${num(pH, 1)}? (pKa₂ = 7,21)`, r, un: '', tol: 0.02, e: `[HPO₄²⁻]/[H₂PO₄⁻] = 10^(pH − pKa) = 10^(${num(pH - 7.21, 2)}) = ${num(r, 3)}.` }; }
      const a = z.paso(0.05, 0.2, 0.01), b = z.paso(0.05, 0.2, 0.01), h = z.paso(0.005, 0.03, 0.005), pH = 4.756 + Math.log10((b - h) / (a + h)); return { q: `A 1 L de amortiguador con ${num(a, 2)} M de CH₃COOH y ${num(b, 2)} M de CH₃COO⁻ (pKa 4,756) se le agregan ${num(h * 1000, 0)} mmol de HCl. ¿Cuál es el pH?`, r: pH, un: '', abs: 0.01, e: `El HCl convierte acetato en ácido: pH = 4,756 + log((${num(b, 2)} − ${num(h, 3)}) ÷ (${num(a, 2)} + ${num(h, 3)})) = ${num(pH, 2)}.` };
    },
    teoria: [
      { t: 'Cómo amortigua un par conjugado', p: ['Una disolución con un ácido débil HA y su base conjugada A⁻ neutraliza lo que se agrega: el H⁺ de un ácido fuerte reacciona con A⁻ y el OH⁻ de una base fuerte con HA. El pH cambia solo con el logaritmo de la razón A⁻/HA, de modo que agregar el 10 % de la base presente lo mueve menos de 0,1 unidades.'], ec: 'HA ⇌ H⁺ + A⁻;   pH = p<i>K</i><sub>a</sub> + log([A⁻]/[HA])' },
      { t: 'Límites de Henderson-Hasselbalch', p: ['La ecuación supone que las concentraciones de equilibrio de HA y A⁻ son las que se pusieron, es decir, que la disociación y la autoionización del agua son despreciables. Falla en disoluciones muy diluidas, con pH muy ácidos o muy básicos, o cuando una de las formas casi se agota; entonces hay que resolver el balance de carga, como hace este módulo.'] },
      { t: 'Capacidad amortiguadora', p: ['La capacidad β es la base fuerte que hay que agregar para subir una unidad de pH. Para un par monoprótico es máxima cuando pH = pKa y vale 2,303·C/4, donde C es la concentración total del par. Se duplica al duplicar C, y cae a la tercera parte a una unidad de distancia del pKa: por eso un amortiguador se elige con un pKa cercano al pH que se quiere mantener.'], ec: 'β = 2,303·[<i>C</i>·<i>K</i><sub>a</sub>[H⁺]/(<i>K</i><sub>a</sub> + [H⁺])² + [H⁺] + [OH⁻]]' },
      { t: 'Diagramas log C–pH', p: ['Representar el logaritmo de la concentración de cada especie contra el pH muestra de un vistazo qué forma predomina: las líneas de un par se cruzan en pH = pKa, y a una unidad de distancia la forma minoritaria está al 9 %. Son la herramienta de Snoeyink y Jenkins para resolver equilibrios de aguas naturales sin álgebra.'] },
      { t: 'Amortiguadores en el agua y en la vida', p: ['El sistema carbonato es el amortiguador natural de ríos, lagos y de la sangre (pH 7,4 con razón bicarbonato/CO₂ de 20). El fosfato amortigua dentro de las células y en los medios de cultivo; el par HClO/ClO⁻ (pKa 7,5) decide qué fracción del cloro desinfecta. En una planta, la alcalinidad del agua cruda es su capacidad amortiguadora frente al coagulante.'] },
    ],
    supuestos: ['Actividades iguales a las concentraciones (γ = 1); con fuerza iónica alta los pKa efectivos bajan algunas décimas.', 'Temperatura de 25 °C, pKw = 14 y pKa de D.ACIDOS.', 'Las formas se agregan como sales de sodio o como cloruros, que solo aportan iones espectadores.', 'Sistema cerrado: en el par carbónico no se pierde CO₂ al aire.'],
    preguntas: [
      ['¿Por qué un amortiguador de acetato 0,002 mol/L se rompe con 2 mmol/L de HCl y uno 0,1 mol/L casi no se mueve?', 'En el primero el ácido gasta todo el acetato y el pH cae al de una solución de ácido. En el segundo, con 0,05 de cada especie, solo convierte el 4 % y el pH baja 0,03.'],
      ['Quieres un amortiguador de pH 9. ¿Qué par de la lista eliges y por qué?', 'NH₄⁺/NH₃, con pKa 9,25, a menos de una unidad del pH que buscas. La razón [NH₃]/[NH₄⁺] debe ser 10^(9 − 9,25) = 0,56.'],
      ['En la sangre la razón HCO₃⁻/H₂CO₃ es 20 y el pKa 6,1. ¿Por qué amortigua bien aunque el pH esté 1,3 unidades por encima del pKa?', 'Porque es un sistema abierto. El ácido que llega convierte bicarbonato en CO₂, que se exhala en lugar de acumularse, y los riñones reponen el HCO₃⁻.'],
      ['Con el diagrama log C–pH, ¿en qué forma está casi todo el fosfato de un agua a pH 8?', 'Como HPO₄²⁻: el 86 %. El 14 % restante es H₂PO₄⁻, y el PO₄³⁻ no llega a 0,01 %. La razón sale de pH − pKa₂ = 8 − 7,21.'],
    ],
    quiz: [
      ['Un amortiguador resiste mejor cuando', ['pH = pKa y la concentración es alta', 'pH = 7 y la concentración es baja', 'hay mucho más ácido que base', 'solo está la base conjugada'], 'La capacidad es máxima con partes iguales y crece en proporción a la concentración total.'],
      ['Se mezclan volúmenes iguales de ácido acético 0,2 mol/L y NaOH 0,1 mol/L. Queda', ['un amortiguador de pH 4,76', 'acetato de sodio, pH 8,9', 'ácido acético, pH 2,7', 'agua con sal, pH 7'], 'La base convierte la mitad del ácido en acetato: quedan en partes iguales.'],
      ['Al diluir diez veces un amortiguador, su pH', ['casi no cambia, pero resiste diez veces menos', 'sube una unidad y resiste lo mismo', 'baja una unidad y resiste lo mismo', 'llega a 7 y deja de resistir'], 'La razón base/ácido es la misma. Lo que baja es la cantidad para neutralizar.'],
      ['¿Cuál pareja no forma un amortiguador?', ['HCl y NaCl', 'NH₄Cl y NH₃', 'NaH₂PO₄ y Na₂HPO₄', 'NaHCO₃ y Na₂CO₃'], 'El Cl⁻ es una base tan débil que no toma protones: no neutraliza nada.'],
      ['Para trabajar a pH 7,2 conviene el par', ['H₂PO₄⁻/HPO₄²⁻', 'CH₃COOH/CH₃COO⁻', 'NH₄⁺/NH₃', 'HF/F⁻'], 'Su pKa es 7,21. Los otros valen 4,76; 9,25 y 3,2.'],
    ],
    resuelto: () => { const r = 10 ** 0.24, b = (0.1 * r) / (1 + r), a = 0.1 - b, p = 4.76 + Math.log10((b - 0.01) / (a + 0.01)); return { q: 'Prepara 1 L de amortiguador de acetato de pH 5,00 con 0,100 mol/L en total (pKa = 4,76) y halla su pH después de agregar 10 mmol de HCl.', pasos: [
      ['Razón entre base y ácido', '', `[A⁻]/[HA] = 10^(5,00 − 4,76) = ${num(r, 2)}`], ['Repartir 0,100 mol', '', `[A⁻] = 0,100 × ${num(r, 2)}/${num(1 + r, 2)} = ${num(b, 4)};   [HA] = ${num(a, 4)} mol/L`], ['Cómo prepararlo', 'Se disuelven 0,100 mol de ácido acético y se neutraliza una parte con NaOH.', `NaOH = ${num(b * 1000, 1)} mmol = ${num(b * 40, 2)} g`], ['Agregar el HCl', 'Cada mol de H⁺ convierte un A⁻ en HA.', `[A⁻] = ${num(b - 0.01, 4)};   [HA] = ${num(a + 0.01, 4)}`], ['Nuevo pH', '', `4,76 + log(${num(b - 0.01, 4)}/${num(a + 0.01, 4)}) = ${num(p, 2)}`],
    ], r: `El pH baja de 5,00 a ${num(p, 2)}. En agua pura, el mismo ácido lo habría llevado a 2,00.` }; },
    practica: {
      titulo: 'Capacidad amortiguadora de tres aguas', objetivo: 'Comparar cuánto cambia el pH de agua destilada, agua de la llave y un amortiguador de fosfato al agregar el mismo ácido.',
      materiales: ['Agua destilada, agua de la llave y amortiguador de fosfato 0,01 mol/L de pH 7', 'HCl 0,0100 mol/L', 'pH-metro calibrado a pH 4 y 7', 'Bureta o jeringa de 10 mL', 'Vasos de 250 mL y agitador'],
      seguridad: ['El HCl 0,01 mol/L irrita los ojos: usa gafas.', 'Enjuaga el electrodo entre muestras.', 'Las soluciones van al desagüe con agua.'],
      pasos: ['Pon 100 mL de agua destilada en un vaso, agita y mide el pH.', 'Agrega HCl de 0,5 en 0,5 mL hasta 10 mL, y anota el pH cada vez que se estabilice.', 'Repite con el agua de la llave y con el amortiguador.', 'Grafica pH contra mmol de ácido por litro.', 'Halla la pendiente en la zona plana: su inverso es la capacidad amortiguadora.'],
      registro: { cols: ['HCl agregado (mL)', 'pH, destilada', 'pH, llave', 'pH, fosfato'], filas: [['0'], ['0,5'], ['1,0'], ['2,0'], ['4,0'], ['6,0'], ['8,0'], ['10,0']] },
      calculo: { campos: [['V', 'Volumen de muestra', 'mL', 100], ['C', 'Concentración del HCl', 'mol/L', 0.01], ['v', 'HCl agregado', 'mL', 4], ['p1', 'pH antes', '', 7.6], ['p2', 'pH después', '', 7.1]], formula: '<i>β</i> = (<i>C·v/V</i>)/|ΔpH|', f(v) { const d = Math.abs(v.p1 - v.p2), a = (1000 * v.C * v.v) / v.V; if (!(d > 0) || !(v.V > 0)) throw new Error('El pH debe cambiar y el volumen debe ser mayor que cero.'); return [['Ácido agregado', a, 'mmol/L', { d: 3 }], ['Cambio de pH', d, '', { d: 2 }], ['Capacidad amortiguadora', a / d, 'mmol/L por unidad de pH', { principal: 1 }]]; } },
      analisis: ['¿Qué especie del agua de la llave neutraliza el ácido?', '¿Por qué el pH del agua destilada recién sacada no es 7?', '¿Qué agua conviene para un acuario y por qué?'],
      errores: ['Leer el pH antes de que se estabilice.', 'Usar un pH-metro sin calibrar.'], fuentes: ['harris', 'snoeyink'],
    },
    fuentes: ['harris', 'snoeyink', 'stumm', 'chang', 'benjamin'],
    escena: {
      cam: { az: 0.36, pol: 1.3, dist: 13.4, y: 3.05, ancho: 6.8 },
      crear(T3, g) { const o = { T: T3, g, k: T3.titulador(g, { vaso: true, r: 1.2, cap: 250, medidor: 'pH-metro' }) }; g.position.x = -0.6; o.k.v.nivel(0.65); return o; },
      actualizar(o, r, p) { const { v, b, m, gota } = o.k, c = p.b < 0 ? '#E5484D' : '#4C7DF0'; v.tinte(QUIM.colorPH(r.pH), 0.62); b.volumen(Math.abs(p.b)); b.tinte(p.b === 0 ? '#BFE3F2' : QUIM.mezcla('#BFE3F2', c, 0.45), 0.66); gota.material.color.copy(o.T.col(c)); o.k.activo = p.b !== 0; m.texto(num(r.pH, 2), 'pH'); },
      animar(o, t) { o.k.animar(t); },
    },
  });
  function especie(id, i) { const L = { CH3COOH: ['CH3COOH', 'CH3COO^-'], H2CO3: ['H2CO3', 'HCO3^-', 'CO3^2-'], H3PO4: ['H3PO4', 'H2PO4^-', 'HPO4^2-', 'PO4^3-'], 'NH4+': ['NH4^+', 'NH3'], HClO: ['HClO', 'ClO^-'] }; return (L[id] || [])[i] || `especie ${i}`; }
})();
