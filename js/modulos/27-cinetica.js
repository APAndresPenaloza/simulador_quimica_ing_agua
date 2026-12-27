/* Unidad 6. Cinética química: leyes integradas de orden 0, 1 y 2, vida media y ecuación de Arrhenius. */
(function () {
  const { motor: Q, formato: F } = QUIM, { num, util } = F;
  const UN = { 0: 'mol/(L·min)', 1: '1/min', 2: 'L/(mol·min)' }, LIN = { 0: '[A]', 1: 'ln [A]', 2: '1/[A]' };
  QUIM.modulo({
    id: 'cinetica', sim: 'k', grupo: 'general', unidad: 'U6', comp: 1, orden: 9.5, corto: 'Cinética química', titulo: 'Cinética: leyes de velocidad, vida media y Arrhenius',
    claves: 'velocidad de reacción orden vida media arrhenius energía de activación catalizador constante primer orden segundo orden',
    idea: 'La velocidad de una reacción depende de las concentraciones según su orden y de la temperatura según la energía de activación; la termodinámica dice si ocurre, la cinética dice cuándo.',
    controles: [
      { id: 'n', et: 'Orden de la reacción respecto a A', tipo: 'lista', ini: 1, ops: [[0, 'Orden cero'], [1, 'Primer orden'], [2, 'Segundo orden']] },
      { id: 'A0', et: 'Concentración inicial [A]₀', un: 'mol/L', min: 0.01, max: 2, paso: 0.01, ini: 0.5 },
      { id: 'k', et: 'Constante de velocidad k', un: '', min: 1e-4, max: 5, log: true, ini: 0.05, ayuda: 'A la temperatura de referencia. Unidades: mol/(L·min) en orden cero, 1/min en primer orden y L/(mol·min) en segundo.' },
      { id: 't', et: 'Tiempo transcurrido', un: 'min', min: 0, max: 10000, paso: 1, ini: 30, ayuda: 'Un día son 1 440 min; cinco días, 7 200 min.' },
      { id: 'Ea', et: 'Energía de activación', un: 'kJ/mol', min: 5, max: 200, paso: 1, ini: 60 },
      { id: 'T1', et: 'Temperatura de referencia', un: '°C', min: 0, max: 400, paso: 1, ini: 25 },
      { id: 'T2', et: 'Otra temperatura', un: '°C', min: 0, max: 450, paso: 1, ini: 35 },
    ],
    escenarios: [['Primer orden: N₂O₅', { n: 1, A0: 0.5, k: 0.0368, t: 30, Ea: 103, T1: 45, T2: 55 }], ['DBO: k = 0,23 por día, 5 días', { n: 1, A0: 0.3, k: 0.00016, t: 7200, Ea: 40, T1: 20, T2: 30 }], ['Segundo orden: 2 NO₂ → 2 NO + O₂', { n: 2, A0: 0.05, k: 0.54, t: 60, Ea: 111, T1: 300, T2: 330 }], ['Orden cero: superficie saturada', { n: 0, A0: 1, k: 0.01, t: 60 }], ['Regla de los 10 °C', { n: 1, Ea: 50, T1: 25, T2: 35 }], ['Ejemplo de Chang: Ea = 50,2 kJ/mol', { n: 1, k: 2.08, Ea: 50.2, T1: 25, T2: 77 }]],
    calcular(p) {
      const n = Number(p.n), c = Q.cinetica(n, p.A0, p.k, p.t), k2 = Q.arrhenius(p.k, p.T1, p.Ea, p.T2), c2 = Q.cinetica(n, p.A0, k2, p.t);
      const t90 = n === 0 ? (0.9 * p.A0) / p.k : n === 1 ? Math.log(10) / p.k : 9 / (p.k * p.A0), q10 = Q.arrhenius(1, p.T1, p.Ea, p.T1 + 10), fb1 = Q.fraccionBoltzmann(p.Ea, p.T1), fb2 = Q.fraccionBoltzmann(p.Ea, p.T2);
      return { n, c, k2, c2, t90, q10, fb1, fb2, conv: 100 * (1 - c.A / p.A0), A: Math.log(p.k) + (p.Ea * 1000) / (8.314 * (p.T1 + 273.15)) };
    },
    resultados: (r, p) => [
      ['[A] en el tiempo elegido', r.c.A, 'mol/L', { principal: 1 }], ['Vida media', r.c.t12, 'min', { principal: 1, nota: r.n === 1 ? 'no depende de la concentración' : r.n === 0 ? 'proporcional a [A]₀' : 'inversa a [A]₀' }],
      ['Fracción convertida', r.conv, '%', { d: 1 }], ['Tiempo para convertir el 90 %', r.t90, 'min'], ['Velocidad en ese momento', r.c.v, 'mol/(L·min)'],
      [`k a ${num(p.T2, 0)} °C (Arrhenius)`, r.k2, UN[r.n], { nota: `${num(r.k2 / p.k, 2)} veces la de ${num(p.T1, 0)} °C` }], [`[A] a ${num(p.T2, 0)} °C en el mismo tiempo`, r.c2.A, 'mol/L'],
      ['Factor por cada 10 °C (Q₁₀)', r.q10, '', { d: 2 }], ['Factor de Boltzmann e^(−Ea/RT)', `${util(r.fb1)} → ${util(r.fb2)}`, '', { nota: 'fracción de choques con energía suficiente' }], ['ln A (factor preexponencial)', r.A, '', { d: 2 }],
    ],
    revision: (r, p) => [
      { ok: null, t: r.n === 1 ? 'En primer orden la vida media es constante: cada vida media se consume la mitad de lo que queda, como en el decaimiento radiactivo.' : r.n === 0 ? 'En orden cero la velocidad no depende de [A]: típico de reacciones en una superficie o una enzima saturada; se acaba en un tiempo finito.' : 'En segundo orden cada vida media dura el doble que la anterior: la reacción se frena mucho al final.' },
      { ok: r.q10 >= 1.5 && r.q10 <= 3.5 ? true : null, t: `Con Ea = ${num(p.Ea, 0)} kJ/mol, la velocidad se multiplica por ${num(r.q10, 2)} cada 10 °C${r.q10 >= 1.5 && r.q10 <= 3.5 ? ', en el intervalo de la regla empírica (2 a 3).' : '.'}` },
      ...(r.n === 0 && r.c.A === 0 ? [{ ok: null, t: 'En este tiempo el reactivo ya se agotó: el orden cero deja de valer cuando [A] se acerca a cero.' }] : []),
    ],
    viendo: (r, p) => `Las esferas azules son el reactivo A y las rosadas el producto: a los ${num(p.t, 0)} min queda el ${num(100 - r.conv, 1)} % de A. Las partículas se mueven más rápido a mayor temperatura, pero lo que más cuenta es la pequeña fracción de choques con energía mayor que Ea, que crece de forma exponencial.`,
    ojo: 'El orden de reacción se mide, no se lee en los coeficientes de la ecuación balanceada: 2 N₂O₅ → 4 NO₂ + O₂ es de primer orden. Solo en una etapa elemental el orden coincide con la molecularidad.',
    modelo: (r, p) => [
      { t: `Ley integrada de orden ${r.n}`, f: r.n === 0 ? '[A] = [A]₀ − <i>k</i><i>t</i>' : r.n === 1 ? 'ln[A] = ln[A]₀ − <i>k</i><i>t</i>' : '1/[A] = 1/[A]₀ + <i>k</i><i>t</i>', s: r.n === 0 ? `${num(p.A0, 3)} − ${util(p.k)} × ${num(p.t, 0)} = <b>${util(r.c.A)} mol/L</b>` : r.n === 1 ? `[A] = ${num(p.A0, 3)} × e<sup>−${util(p.k)} × ${num(p.t, 0)}</sup> = <b>${util(r.c.A)} mol/L</b>` : `1/[A] = ${num(1 / p.A0, 3)} + ${util(p.k)} × ${num(p.t, 0)} → [A] = <b>${util(r.c.A)} mol/L</b>` },
      { t: 'Vida media', f: r.n === 0 ? '<i>t</i><sub>½</sub> = [A]₀ ÷ 2<i>k</i>' : r.n === 1 ? '<i>t</i><sub>½</sub> = ln 2 ÷ <i>k</i>' : '<i>t</i><sub>½</sub> = 1 ÷ (<i>k</i>[A]₀)', s: `<b>${util(r.c.t12)} min</b>` },
      { t: 'Ecuación de Arrhenius', f: 'ln(<i>k</i>₂/<i>k</i>₁) = (<i>E</i><sub>a</sub>/<i>R</i>)·(1/<i>T</i>₁ − 1/<i>T</i>₂)', s: `(${num(p.Ea * 1000, 0)} ÷ 8,314)·(1/${num(p.T1 + 273.15, 2)} − 1/${num(p.T2 + 273.15, 2)}) = ${num(Math.log(r.k2 / p.k), 3)} → <i>k</i>₂ = <b>${util(r.k2)}</b>` },
    ],
    grafica(r, p) {
      const tm = Math.max(p.t * 1.5, r.c.t12 * 3, 1), cur = (k) => { const o = []; for (let i = 0; i <= 100; i++) { const t = (tm * i) / 100; o.push([t, Q.cinetica(r.n, p.A0, k, t).A]); } return o; };
      const ar = []; for (let T = Math.min(p.T1, p.T2) - 10; T <= Math.max(p.T1, p.T2) + 10; T += 2) ar.push([1000 / (T + 273.15), Math.log(Q.arrhenius(p.k, p.T1, p.Ea, T))]);
      return [
        { titulo: `A ${num(p.T2, 0)} °C la misma reacción va ${num(r.k2 / p.k, 1)} veces más rápido`, ejeX: { et: 'Tiempo', un: 'min', min: 0, max: tm }, ejeY: { et: '[A]', un: 'mol/L', min: 0 }, series: [{ nombre: `${num(p.T1, 0)} °C`, color: 1, puntos: cur(p.k) }, { nombre: `${num(p.T2, 0)} °C`, color: 2, puntos: cur(r.k2) }], refs: [{ x: r.c.t12, et: 't½' }, { y: p.A0 / 2, et: '[A]₀/2', izq: 1 }], puntos: [{ x: p.t, y: r.c.A, et: util(r.c.A) }] },
        { titulo: `Gráfica de Arrhenius: la pendiente es −Ea/R = ${num(-p.Ea / 8.314, 2)} mil kelvin`, ejeX: { et: '1000/T', un: '1/K' }, ejeY: { et: 'ln k' }, series: [{ nombre: 'ln k', color: 4, puntos: ar.sort((a, b) => a[0] - b[0]) }], puntos: [{ x: 1000 / (p.T1 + 273.15), y: Math.log(p.k), et: `${num(p.T1, 0)} °C` }, { x: 1000 / (p.T2 + 273.15), y: Math.log(r.k2), et: `${num(p.T2, 0)} °C` }] },
      ];
    },
    niveles: 3,
    reto(z) {
      if (z.nivel === 1) { const k = z.paso(0.005, 0.2, 0.005); return { q: `Una reacción de primer orden tiene k = ${num(k, 3)} min⁻¹. ¿Cuál es su vida media?`, r: Math.LN2 / k, un: 'min', e: `t½ = ln 2 ÷ k = 0,6931 ÷ ${num(k, 3)} = ${num(Math.LN2 / k, 1)} min.` }; }
      if (z.nivel === 2) { const n = z.de([1, 2]), A0 = z.paso(0.1, 1, 0.05), k = z.paso(0.01, 0.1, 0.005), t = z.paso(5, 60, 5), A = Q.cinetica(n, A0, k, t).A; return { q: `Para A → productos de ${n === 1 ? 'primer' : 'segundo'} orden con k = ${num(k, 3)} ${UN[n]} y [A]₀ = ${num(A0, 2)} M, ¿cuánto vale [A] a los ${t} min?`, r: A, un: 'mol/L', e: n === 1 ? `[A] = ${num(A0, 2)}·e^(−${num(k, 3)}·${t}) = ${util(A)} M.` : `1/[A] = 1/${num(A0, 2)} + ${num(k, 3)}·${t} → [A] = ${util(A)} M.` }; }
      const Ea = z.paso(30, 120, 5), T1 = z.paso(15, 40, 5), T2 = T1 + z.paso(10, 40, 5), f = Q.arrhenius(1, T1, Ea, T2); return { q: `Si Ea = ${Ea} kJ/mol, ¿cuántas veces aumenta la constante de velocidad al pasar de ${T1} °C a ${T2} °C?`, r: f, un: 'veces', e: `k₂/k₁ = exp[(Ea/R)(1/T₁ − 1/T₂)] = exp[(${Ea * 1000}/8,314)(1/${num(T1 + 273.15, 2)} − 1/${num(T2 + 273.15, 2)})] = ${num(f, 2)}.` };
    },
    teoria: [
      { t: 'Velocidad y ley de velocidad', p: ['La velocidad de reacción es el cambio de concentración por unidad de tiempo, dividido por el coeficiente estequiométrico. La ley de velocidad la relaciona con las concentraciones: v = k[A]<sup>m</sup>[B]<sup>n</sup>. Los exponentes son los órdenes parciales y se determinan con experimentos, por el método de las velocidades iniciales o comparando qué gráfica de los datos sale recta.'], ec: '<i>v</i> = −(1/<i>a</i>)·d[A]/d<i>t</i> = <i>k</i>[A]<sup><i>m</i></sup>' },
      { t: 'Leyes integradas', p: ['Integrando la ley de velocidad se obtiene [A] en función del tiempo. Cada orden tiene su gráfica lineal: [A] contra t en orden cero, ln[A] contra t en primer orden y 1/[A] contra t en segundo orden; la pendiente da k. La vida media de primer orden no depende de la concentración inicial, lo que la vuelve útil para comparar.'] },
      { t: 'Teoría de colisiones y energía de activación', p: ['Para reaccionar, las moléculas tienen que chocar con la orientación adecuada y con energía mayor que la energía de activación, la altura de la barrera hasta el complejo activado. La fracción de choques con esa energía es proporcional a e<sup>−Ea/RT</sup>, y por eso un aumento pequeño de temperatura acelera mucho la reacción. Un catalizador abre un camino con menor Ea sin cambiar ΔH ni K.'], ec: '<i>k</i> = <i>A</i>·e<sup>−<i>E</i><sub>a</sub>/<i>RT</i></sup>' },
      { t: 'Cinética en ingeniería del agua', p: ['La demanda bioquímica de oxígeno sigue una cinética de primer orden (L = L₀e<sup>−kt</sup>, con k ≈ 0,23 d⁻¹ a 20 °C); el decaimiento del cloro en la red, la inactivación de microorganismos (ley de Chick) y la oxidación del hierro también se modelan así. La corrección por temperatura que usan los ingenieros, k<sub>T</sub> = k₂₀·θ<sup>T−20</sup> con θ ≈ 1,047 para la DBO, es una forma práctica de la ecuación de Arrhenius.'] },
    ],
    supuestos: ['Una sola especie A determina la velocidad; para leyes con varios reactivos se puede usar un exceso del otro (seudoorden).', 'Ea y el factor A no cambian con la temperatura en el intervalo considerado.', 'Temperatura constante durante la reacción (reactor isotérmico) y volumen constante.', 'Las partículas de la escena son ilustrativas: la proporción de reactivo y producto sí sale del cálculo.'],
    preguntas: [
      ['Tienes [A] contra t de un experimento. ¿Cómo decides el orden sin conocer k?', 'Se grafican [A], ln[A] y 1/[A] contra t: la que sale recta indica orden 0, 1 o 2. También sirven las vidas medias sucesivas: se reducen a la mitad en orden 0, son iguales en orden 1 y se duplican en orden 2.'],
      ['¿Por qué la vida media de primer orden sirve para fechar con carbono 14 y la de segundo orden no?', 'En primer orden t½ = ln 2/k y no depende de cuánto había: basta la fracción que queda. En segundo orden t½ = 1/(k[A]₀), y habría que conocer la cantidad inicial.'],
      ['Si la DBO de un río a 20 °C tiene k = 0,23 d⁻¹, ¿cuánto vale a 28 °C con θ = 1,047? Compara con Arrhenius.', '0,23 × 1,047⁸ = 0,33 d⁻¹. Con Arrhenius se obtiene lo mismo si la energía de activación es de unos 34 kJ/mol: en intervalos pequeños las dos ecuaciones son equivalentes.'],
      ['Un catalizador aumenta la velocidad 1.000 veces a 25 °C. ¿Cuánto bajó la energía de activación?', 'ΔEa = RT ln 1.000 = 8,314 × 298 × 6,91 = 17 kJ/mol, si el factor A no cambia. Una diferencia pequeña en energía es enorme en velocidad porque va en un exponente.'],
    ],
    quiz: [
      ['La reacción 2A + B → C tiene <i>v</i> = <i>k</i>[A][B]. Su orden global es', ['2', '3', '1', '0'], 'Se suman los exponentes de la ley de velocidad, que salen del experimento y no de los coeficientes.'],
      ['En una reacción de primer orden, después de tres vidas medias queda', ['12,5 %', '33 %', '25 %', '6,25 %'], '½ × ½ × ½ = 1/8.'],
      ['Al subir la temperatura la velocidad crece sobre todo porque', ['más moléculas superan la energía de activación', 'baja la energía de activación de la reacción', 'hay el doble de choques entre las moléculas', 'cambia el orden de la reacción al calentar'], 'Diez grados aumentan los choques un 2 %, pero la fracción con energía suficiente puede duplicarse.'],
      ['Un catalizador', ['abre un camino con menor energía de activación', 'aumenta la constante de equilibrio', 'aporta la energía que falta para reaccionar', 'se gasta en la reacción como un reactivo'], 'Se recupera al final y acelera por igual la reacción directa y la inversa.'],
      ['La constante de una reacción de segundo orden tiene unidades de', ['L/(mol·s)', 's⁻¹', 'mol/(L·s)', 'L²/(mol²·s)'], 'Al multiplicarla por (mol/L)² debe dar mol/(L·s).'],
    ],
    resuelto: () => { const k = Math.log(1.2 / 0.9) / 3, t = Math.log(1.2 / 0.3) / k, k3 = Q.arrhenius(k, 20, 45, 30); return { q: 'El cloro libre de un tanque a 20 °C baja de 1,20 a 0,90 mg/L en 3,0 h, con cinética de primer orden. ¿Cuándo llega a 0,30 mg/L? ¿Y si el agua está a 30 °C, con Ea = 45 kJ/mol?', pasos: [
      ['Constante a 20 °C', '', `<i>k</i> = ln(1,20/0,90) ÷ 3,0 = ${num(k, 4)} h⁻¹`], ['Tiempo hasta 0,30 mg/L', '', `<i>t</i> = ln(1,20/0,30) ÷ ${num(k, 4)} = ${num(t, 1)} h`], ['Constante a 30 °C', 'Con la ecuación de Arrhenius entre 293 y 303 K.', `<i>k</i> = ${num(k, 4)}·exp[(45.000/8,314)(1/293,15 − 1/303,15)] = ${num(k3, 4)} h⁻¹`], ['Nuevo tiempo', '', `ln 4 ÷ ${num(k3, 4)} = ${num(Math.log(4) / k3, 1)} h`],
    ], r: `${num(t, 1)} h a 20 °C y ${num(Math.log(4) / k3, 1)} h a 30 °C: en clima cálido el residual dura casi la mitad y puede hacer falta volver a clorar en la red.` }; },
    practica: {
      titulo: 'Decoloración de un colorante con hipoclorito', objetivo: 'Hallar el orden y la constante de velocidad siguiendo la absorbancia de un colorante de alimentos.',
      materiales: ['Colorante azul de alimentos, solución de absorbancia cercana a 0,8', 'Hipoclorito diluido, 0,05 % de cloro', 'Espectrofotómetro o colorímetro a 630 nm', 'Celdas de 1 cm, pipetas y cronómetro', 'Baño a 35 °C para la segunda parte'],
      seguridad: ['El hipoclorito mancha la ropa e irrita: gafas y guantes.', 'No lo mezcles con ácidos ni con amoníaco: salen gases tóxicos.', 'Los residuos van al desagüe con mucha agua.'],
      pasos: ['Lee la absorbancia del colorante con el mismo volumen de agua que usarás de hipoclorito: es A₀.', 'Mezcla en la celda 2,0 mL de colorante y 1,0 mL de hipoclorito, y arranca el cronómetro.', 'Lee la absorbancia cada 30 s durante 4 minutos.', 'Grafica A, ln A y 1/A contra el tiempo, y elige la recta.', 'Repite con el doble de hipoclorito y a 35 °C.'],
      registro: { cols: ['Tiempo (s)', 'Absorbancia', 'ln A', '1/A'], filas: [['0'], ['30'], ['60'], ['90'], ['120'], ['180'], ['240']] },
      calculo: { titulo: 'Constante con cuatro lecturas', campos: [['t1', 'Tiempo 1', 's', 0], ['A1', 'Absorbancia 1', '', 0.8], ['t2', 'Tiempo 2', 's', 60], ['A2', 'Absorbancia 2', '', 0.57], ['t3', 'Tiempo 3', 's', 120], ['A3', 'Absorbancia 3', '', 0.4], ['t4', 'Tiempo 4', 's', 180], ['A4', 'Absorbancia 4', '', 0.283]], formula: 'ln <i>A</i> = ln <i>A</i>₀ − <i>k·t</i>', f(v) { const t = [v.t1, v.t2, v.t3, v.t4], A = [v.A1, v.A2, v.A3, v.A4]; if (A.some((a) => !(a > 0)) || new Set(t).size < 4) throw new Error('Las absorbancias deben ser mayores que cero y los tiempos, distintos.'); const r1 = Q.recta(t, A.map(Math.log)), r2 = Q.recta(t, A.map((a) => 1 / a)); return [['Constante de primer orden', -r1.b, 's⁻¹', { cifras: 3 }], ['R² de ln A', r1.r2, '', { d: 4 }], ['R² de 1/A', r2.r2, '', { d: 4 }], ['Vida media', r1.b < 0 ? Math.LN2 / -r1.b : 'no baja', r1.b < 0 ? 's' : '', { d: 0 }]]; } },
      analisis: ['¿Cuál gráfica da la mejor recta? ¿Qué orden indica?', 'Al duplicar el hipoclorito, ¿cuánto cambia la constante? ¿Qué orden tiene respecto a él?', 'Con las constantes a dos temperaturas, halla la energía de activación.'],
      errores: ['Arrancar el cronómetro después de mezclar.', 'Usar absorbancias mayores que 1,5, donde la ley de Beer falla.'], fuentes: ['chang', 'atkins'],
    },
    fuentes: ['chang', 'brown', 'atkins', 'arrhenius', 'metcalf'],
    escena: {
      cam: { az: 0.5, pol: 1.17, dist: 9.6, y: 1.6 },
      crear(T3, g) { const o = { T: T3, g }; const b = T3.placa(4.4, 0.24, 3.4, '#8FA0A8', { rug: 0.4, met: 0.3 }); b.position.y = -0.15; o.v = T3.tanque([4, 3, 3], { agua: false }); g.add(o.v.g, b, T3.sombra(3.3)); o.a = T3.enjambre({ n: 160, r: 0.085, color: '#4C7DF0', caja: [3.9, 2.9, 2.9], y0: 0.05, vel: 1 }); o.b = T3.enjambre({ n: 160, r: 0.075, color: '#FF5C9A', caja: [3.9, 2.9, 2.9], y0: 0.05, vel: 1 }); g.add(o.a.obj, o.b.obj); o.et = T3.etiqueta('', { alto: 0.38, fondo: true }); o.et.position.set(0, 3.55, 0); g.add(o.et); return o; },
      actualizar(o, r, p) { const f = 1 - r.conv / 100; o.a.meta(160 * f); o.b.meta(160 * (1 - f)); o.vel = Math.sqrt((p.T1 + 273.15) / 298) * 1.1; o.et.texto(`${num(r.conv, 1)} % convertido`); },
      animar(o, t, dt) { o.a.vel = o.b.vel = o.vel || 1; o.a.mover(dt); o.b.mover(dt); },
    },
  });
})();
