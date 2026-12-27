/* Unidad 4. Reactivo límite, rendimiento y sobrantes. */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM, { num, util } = F;
  // Reacción, masas de partida (g) y producto que interesa.
  const RX = {
    alumbre: ['Al2(SO4)3 + Ca(OH)2 -> Al(OH)3 + CaSO4', 'Coagulación: alumbre con cal', [30, 25], 'Al(OH)3', 'flóculo'], soda: ['CaCl2 + Na2CO3 -> CaCO3 + NaCl', 'Ablandamiento con soda', [55, 40], 'CaCO3', 'precipitado'],
    caliza: ['CaCO3 + HCl -> CaCl2 + CO2 + H2O', 'Caliza con ácido', [50, 30], 'CO2', 'gas'], neutra: ['H2SO4 + NaOH -> Na2SO4 + H2O', 'Neutralización', [49, 50], 'Na2SO4', 'sal'],
    agua: ['H2 + O2 -> H2O', 'Síntesis del agua', [4, 20], 'H2O', 'agua'], metano: ['CH4 + O2 -> CO2 + H2O', 'Combustión del metano', [16, 80], 'CO2', 'gas'], hierro: ['Fe + O2 -> Fe2O3', 'Corrosión del hierro', [100, 30], 'Fe2O3', 'herrumbre'], amoniaco: ['N2 + H2 -> NH3', 'Síntesis del amoníaco', [28, 10], 'NH3', 'gas'],
  };
  const B = Object.fromEntries(Object.entries(RX).map(([k, v]) => [k, Q.balancear(v[0])]));
  const T = (f) => Q.formulaTexto(f);
  QUIM.modulo({
    id: 'estequiometria', sim: 'Rl', grupo: 'general', unidad: 'U4', orden: 6, corto: 'Reactivo límite', titulo: 'Reactivo límite y rendimiento',
    claves: 'reactivo limitante exceso rendimiento teórico porcentual pureza moles coeficientes avance de reacción',
    idea: 'Los coeficientes de la ecuación balanceada son proporciones en moles. El reactivo limitante es el que permite el menor avance de reacción ξ = n/|ν|; ese avance fija el producto teórico, y el rendimiento real casi siempre es menor por equilibrio incompleto, reacciones secundarias o pérdidas.',
    controles: [
      { id: 'rx', et: 'Reacción', tipo: 'lista', ini: 'alumbre', ops: Object.entries(RX).map(([k, v]) => [k, v[1]]), al: (p) => ({ a: RX[p.rx][2][0], b: RX[p.rx][2][1] }) },
      { id: 'a', et: 'Masa del primer reactivo', un: 'g', min: 1, max: 500, paso: 1, ini: 30 },
      { id: 'b', et: 'Masa del segundo reactivo', un: 'g', min: 1, max: 500, paso: 1, ini: 25 },
      { id: 'rend', et: 'Rendimiento', un: '%', min: 5, max: 100, paso: 1, ini: 100 },
      { id: 'av', et: 'Avance de la reacción', un: '%', min: 0, max: 100, paso: 1, ini: 100, ayuda: 'Solo mueve la escena: 0 % es antes de mezclar, 100 % es el final.' },
    ],
    escenarios: [['Flóculo de alumbre', { rx: 'alumbre', a: 30, b: 25 }], ['Proporción exacta', { rx: 'agua', a: 4, b: 32 }], ['Caliza y ácido', { rx: 'caliza', a: 50, b: 30 }], ['Rendimiento del 80 %', { rx: 'soda', a: 55, b: 60, rend: 80 }]],
    calcular(p) { const b = B[p.rx], e = Q.estequiometria(b, [p.a, p.b], p.rend), ip = b.especies.indexOf(RX[p.rx][3]), otro = 1 - e.limite; return { b, ...e, ip, otro, casi: Math.abs(e.avances[0] - e.avances[1]) / e.xiMax < 0.01 }; },
    resultados: (r, p) => [
      ['Reactivo límite', r.casi ? 'casi exactos' : T(r.b.especies[r.limite]), '', { principal: 1 }], [`${T(r.b.especies[r.ip])} obtenido`, r.mf[r.ip], 'g', { principal: 1, cifras: 4 }],
      [`Máximo teórico de ${T(r.b.especies[r.ip])}`, r.mTeorica[r.ip], 'g', { cifras: 4 }], [`Sobra de ${T(r.b.especies[r.otro])}`, r.mf[r.otro], 'g', { cifras: 4 }],
      ...(p.rend < 100 ? [[`Queda sin reaccionar de ${T(r.b.especies[r.limite])}`, r.mf[r.limite], 'g']] : []), ['Avance máximo', r.xiMax, 'mol', { nota: 'Veces que ocurre la ecuación balanceada' }],
    ],
    revision(r, p) { const antes = p.a + p.b, des = r.mf.reduce((s, x) => s + x, 0); return [{ ok: Math.abs(antes - des) < 1e-6 * antes, t: `La masa se conserva: ${util(antes, 4)} g antes y ${util(des, 4)} g después.` }]; },
    viendo: (r, p) => `${p.av < 100 ? `Con el ${num(p.av, 0)} % del avance, los frascos de los reactivos se vacían y los de los productos se llenan.` : p.rend < 100 ? `${r.casi ? 'Los dos reactivos están casi en la proporción exacta' : `El ${T(r.b.especies[r.limite])} limita la reacción`}. Con un rendimiento del ${num(p.rend, 0)} % no se gasta todo: quedan ${util(r.mf[r.limite])} g de ${T(r.b.especies[r.limite])} y ${util(r.mf[r.otro])} g de ${T(r.b.especies[r.otro])}.` : r.casi ? 'Los dos reactivos se acaban casi al mismo tiempo: es la proporción exacta.' : `El ${T(r.b.especies[r.limite])} se agotó primero y detuvo la reacción; del ${T(r.b.especies[r.otro])} sobran ${util(r.mf[r.otro])} g.`} El nivel de cada frasco representa moles, no gramos.`,
    ojo: 'El reactivo límite no es el que pesa menos ni el que tiene menos moles. Es el que da el menor cociente entre sus moles y su coeficiente en la ecuación balanceada.',
    modelo(r, p) {
      const n = r.b.especies, c = r.b.coef;
      return [
        { t: 'Ecuación balanceada', f: Q.ecuacionHTML(r.b) },
        { t: 'Moles de cada reactivo', f: '<i>n</i> = <i>m</i> ÷ <i>M</i>', s: [0, 1].map((i) => `${T(n[i])}: ${util([p.a, p.b][i], 4)} ÷ ${num(r.M[i], 2)} = ${util(r.n0[i], 4)} mol`).join('<br>') },
        { t: 'Avance que permite cada uno', f: '<i>ξ</i> = <i>n</i> ÷ <i>ν</i>', s: [0, 1].map((i) => `${T(n[i])}: ${util(r.n0[i], 4)} ÷ ${c[i]} = ${util(r.avances[i], 4)} mol${i === r.limite && !r.casi ? ' ← el menor' : ''}`).join('<br>') },
        { t: 'Producto', f: '<i>m</i> = <i>ν</i>·<i>ξ</i>·<i>M</i>·<i>η</i>', s: `${c[r.ip]} × ${util(r.xiMax, 4)} × ${num(r.M[r.ip], 2)} × ${num(p.rend / 100, 2)} = <b>${util(r.mf[r.ip], 4)} g de ${T(n[r.ip])}</b>` },
      ];
    },
    grafica: (r) => ({ tipo: 'barras', titulo: 'Moles antes y después de reaccionar', ejeY: { et: 'Cantidad', un: 'mol' }, cats: r.b.especies.map(T), series: [{ nombre: 'Antes', color: 1, valores: r.n0 }, { nombre: 'Después', color: 2, valores: r.nf.map((x) => (Math.abs(x) < 1e-9 ? 0 : x)) }] }),
    niveles: 3,
    reto(z) {
      if (z.nivel === 2 && z.ent(0, 2) === 0) { const mc = z.ent(10, 80), M = Q.masaMolar('CaCO3'), n = mc / M, r = n * 22.4; return { q: `¿Qué volumen de CO₂, en condiciones normales (0 °C y 1 atm, 22,4 L/mol), se libera al disolver ${mc} g de CaCO₃ en ácido clorhídrico suficiente? CaCO₃ + 2 HCl → CaCl₂ + CO₂ + H₂O.`, r, un: 'L', tol: 0.02, e: `${mc} g ÷ ${util(M, 5)} g/mol = ${util(n, 4)} mol de CaCO₃, que dan los mismos moles de CO₂ (relación 1:1). ${util(n, 4)} mol × 22,4 L/mol = <b>${util(r, 4)} L</b>.` }; }
      if (z.nivel === 2) { const k = z.de(['alumbre', 'soda', 'caliza', 'neutra', 'agua', 'metano']), b = B[k], m = [z.ent(10, 80), z.ent(10, 80)], e = Q.estequiometria(b, m), j = 1 - e.limite; return { q: `Se mezclan ${m[0]} g de ${T(b.especies[0])} con ${m[1]} g de ${T(b.especies[1])}. ¿Cuántos gramos del reactivo en exceso quedan sin reaccionar?`, r: e.mf[j], un: 'g', tol: 0.02, abs: 0.01, e: `${Q.ecuacionHTML(b)}. Avances posibles: ${util(e.avances[0], 4)} y ${util(e.avances[1], 4)} mol; limita el ${T(b.especies[e.limite])} (ξ = ${util(e.xiMax, 4)} mol). Del ${T(b.especies[j])} se consumen ${b.coef[j]} × ${util(e.xiMax, 4)} mol y quedan ${util(e.nf[j], 4)} mol × ${num(e.M[j], 2)} g/mol = ${util(e.mf[j], 4)} g.` }; }
      if (z.nivel === 3) { const k = z.de(['alumbre', 'soda', 'caliza', 'neutra', 'metano']), b = B[k], m = [z.ent(20, 80), z.ent(20, 80)], e = Q.estequiometria(b, m), ip = b.especies.indexOf(RX[k][3]), teo = e.mTeorica[ip], real = Math.round(teo * z.paso(0.6, 0.95, 0.01) * 10) / 10, y = (100 * real) / teo; return { q: `Se mezclan ${m[0]} g de ${T(b.especies[0])} con ${m[1]} g de ${T(b.especies[1])} y se recuperan ${num(real, 1)} g de ${T(RX[k][3])}. ¿Cuál es el rendimiento porcentual?`, r: y, un: '%', abs: 0.3, e: `Limita el ${T(b.especies[e.limite])}; el máximo teórico es ${b.coef[ip]} × ${util(e.xiMax, 4)} mol × ${num(e.M[ip], 2)} g/mol = ${util(teo, 4)} g. Rendimiento = ${num(real, 1)} ÷ ${util(teo, 4)} × 100 = ${num(y, 1)} %.` }; }
      const k = z.de(['alumbre', 'soda', 'caliza', 'neutra', 'agua']), b = B[k], m = [z.ent(10, 80), z.ent(10, 80)], e = Q.estequiometria(b, m), ip = b.especies.indexOf(RX[k][3]);
      return { q: `Se mezclan ${m[0]} g de ${T(b.especies[0])} con ${m[1]} g de ${T(b.especies[1])}. ¿Cuántos gramos de ${T(RX[k][3])} se pueden formar como máximo?`, r: e.mTeorica[ip], un: 'g', tol: 0.02, e: `${Q.ecuacionHTML(b)}. Avances: ${util(e.avances[0], 4)} y ${util(e.avances[1], 4)} mol; limita el ${T(b.especies[e.limite])}. Producto: ${b.coef[ip]} × ${util(e.xiMax, 4)} × ${num(e.M[ip], 2)} = ${util(e.mTeorica[ip], 4)} g.` };
    },
    teoria: [
      { t: 'El mol y la masa molar', p: ['Desde 2019 el mol se define fijando la constante de Avogadro en N<sub>A</sub> = 6,022 140 76·10²³ mol⁻¹ exactamente. La masa molar de una sustancia, en g/mol, coincide numéricamente con la masa media de su unidad fórmula en u, y es el factor que convierte masas en cantidades de sustancia.'], ec: '<i>n</i> = <i>m</i>/<i>M</i>' },
      { t: 'Avance de reacción', p: ['Los coeficientes de la ecuación balanceada son proporciones en moles, no en masa. Si ν<sub>i</sub> es el coeficiente con signo (negativo para los reactivos), la cantidad de cada especie después de reaccionar es su cantidad inicial más ν<sub>i</sub>·ξ, donde ξ es el avance de la reacción en moles. Un solo número describe así la composición de toda la mezcla.'], ec: '<i>n</i><sub>i</sub> = <i>n</i><sub>i,0</sub> + ν<sub>i</sub>·ξ' },
      { t: 'Reactivo limitante y reactivo en exceso', p: ['Cada reactivo permitiría un avance máximo n<sub>i,0</sub>/|ν<sub>i</sub>|; la reacción se detiene en el menor de ellos, y el reactivo que lo fija es el limitante. El producto teórico sale de ese avance, y de los demás reactivos sobra n<sub>i,0</sub> − |ν<sub>i</sub>|·ξ<sub>máx</sub>. El limitante no es necesariamente el que está en menor masa: depende de su masa molar y de su coeficiente.'], ec: 'ξ<sub>máx</sub> = mín(<i>n</i><sub>i,0</sub>/|ν<sub>i</sub>|)' },
      { t: 'Rendimiento', p: ['El rendimiento porcentual compara lo que se obtiene con el máximo teórico. Es menor que 100 % por equilibrio incompleto, reacciones secundarias, pérdidas al filtrar o lavar e impurezas de los reactivos. Un rendimiento aparente mayor que 100 % delata un producto húmedo o contaminado.'], ec: 'Rendimiento = (<i>m</i><sub>real</sub>/<i>m</i><sub>teórica</sub>)·100 %' },
      { t: 'Estequiometría en la planta de tratamiento', p: ['Las dosis químicas se calculan por estequiometría y luego se ajustan con ensayos, porque el reactivo también reacciona con otras especies del agua. Cada mg/L de sulfato de aluminio comercial (Al₂(SO₄)₃·14H₂O) consume cerca de 0,50 mg/L de alcalinidad como CaCO₃ y genera unos 0,26 mg/L de Al(OH)₃, que se suma al lodo que la planta debe espesar, deshidratar y disponer.'] },
    ],
    supuestos: ['La reacción avanza hasta agotar el reactivo limitante (conversión completa), salvo cuando se da un rendimiento.', 'Reactivos puros y secos: no se descuentan humedad ni pureza comercial.', 'Masas molares con los pesos atómicos estándar de la IUPAC.', 'Los gases se tratan como ideales solo para pasar de moles a volumen.'],
    preguntas: [
      ['¿Por qué el reactivo limitante no es siempre el que está en menor masa?', 'Porque se comparan moles divididos por su coeficiente, no gramos. Con 10 g de H₂ (5 mol) y 64 g de O₂ (2 mol) hay menos masa de H₂, pero alcanza para 2,5 mol de O₂: el limitante es el oxígeno.'],
      ['En el ablandamiento con soda, ¿qué reactivo conviene dejar en exceso y por qué?', 'La soda: es barata y soluble, y su exceso empuja Ca²⁺ + CO₃²⁻ ⇌ CaCO₃, así que queda menos calcio en el agua. El costo es más sodio y un pH alto que después se baja con CO₂.'],
      ['Da tres razones por las que el rendimiento real de una precipitación es menor que el teórico.', 'Una parte queda disuelta (Kps), otra se pega al vaso o pasa por el filtro, y al lavar se redisuelve algo. También puede haber reacciones paralelas o reactivos impuros. Si pasa de 100 %, el sólido está húmedo o sucio.'],
      ['Calcula cuántos kilogramos de Al(OH)₃ seco produce al día una planta de 100 L/s que dosifica 30 mg/L de sulfato de aluminio comercial.', '30 × 2 × 78,00 ÷ 594,3 = 7,87 mg/L de Al(OH)₃. En un día pasan 8,64 millones de litros: 68 kg de sólido seco, más el de la turbiedad que se retira.'],
    ],
    quiz: [
      ['Se mezclan 2 mol de H₂ y 2 mol de O₂ para formar agua. Sobra', ['1 mol de O₂', '1 mol de H₂', 'nada', '0,5 mol de O₂'], '2 H₂ + O₂ → 2 H₂O: los 2 mol de H₂ gastan 1 mol de O₂.'],
      ['El reactivo limitante es el que', ['da el menor cociente entre moles y coeficiente', 'tiene la menor masa en la mezcla', 'tiene la menor masa molar de todos', 'tiene el menor coeficiente en la ecuación'], 'Ese cociente dice cuántas veces puede ocurrir la reacción con lo que hay.'],
      ['Se esperaban 25,0 g de producto y se obtuvieron 21,0 g. El rendimiento es', ['84 %', '119 %', '16 %', '4 %'], '100 × 21,0 ÷ 25,0 = 84 %.'],
      ['Un rendimiento de 108 % suele indicar que', ['el producto está húmedo o impuro', 'la reacción creó masa', 'la reacción llegó al equilibrio', 'sobró reactivo limitante'], 'La masa no se crea. Hay que secar hasta masa constante y volver a pesar.'],
      ['Un sulfato de aluminio tiene 90 % de pureza. Para agregar 45 g de sulfato puro hay que pesar', ['50,0 g', '40,5 g', '45,0 g', '49,5 g'], '45 ÷ 0,90 = 50 g. Multiplicar por 0,90 es el error más común.'],
    ],
    resuelto: () => { const Ma = Q.masaMolar('Al2(SO4)3'), Mc = Q.masaMolar('Ca(OH)2'), Mh = Q.masaMolar('Al(OH)3'), a = 40 / Ma, c = 20 / Mc, x = c / 3, m = 2 * x * Mh; return { q: 'Se mezclan 40,0 g de Al₂(SO₄)₃ y 20,0 g de Ca(OH)₂ en agua y se obtienen 12,1 g de Al(OH)₃ seco. Halla el limitante, lo que sobra y el rendimiento.', pasos: [
      ['Balancear', '', 'Al₂(SO₄)₃ + 3 Ca(OH)₂ → 2 Al(OH)₃ + 3 CaSO₄'], ['Pasar a moles', '', `40,0 ÷ ${num(Ma, 1)} = ${num(a, 4)} mol;   20,0 ÷ ${num(Mc, 2)} = ${num(c, 4)} mol`], ['Dividir por el coeficiente', 'El menor cociente señala al limitante.', `${num(a, 4)} ÷ 1 = ${num(a, 4)};   ${num(c, 4)} ÷ 3 = <b>${num(x, 4)}</b>`], ['Producto teórico', '', `2 × ${num(x, 4)} × ${num(Mh, 2)} = ${num(m, 1)} g`], ['Lo que sobra', '', `(${num(a, 4)} − ${num(x, 4)}) × ${num(Ma, 1)} = ${num((a - x) * Ma, 1)} g de Al₂(SO₄)₃`], ['Rendimiento', '', `100 × 12,1 ÷ ${num(m, 1)} = ${num(1210 / m, 0)} %`],
    ], r: `Limita la cal, sobran ${num((a - x) * Ma, 1)} g de sulfato de aluminio y el rendimiento es ${num(1210 / m, 0)} %.` }; },
    practica: {
      titulo: 'Precipitación del carbonato de calcio', objetivo: 'Hallar el reactivo limitante y el rendimiento al precipitar CaCO₃, y comprobar cuál reactivo sobró.',
      materiales: ['CaCl₂·2H₂O y Na₂CO₃ anhidro', 'Dos vasos de 100 mL y varilla', 'Papel de filtro, embudo y soporte', 'Balanza de 0,01 g', 'Estufa a 105 °C y desecador'],
      seguridad: ['El CaCl₂ se calienta al disolverse y reseca la piel.', 'El Na₂CO₃ irrita los ojos: usa gafas.', 'El CaCO₃ va a la basura común; el líquido, al desagüe.'],
      pasos: ['Pesa cerca de 2,00 g de CaCl₂·2H₂O y 1,00 g de Na₂CO₃, y disuelve cada uno en 25 mL de agua.', 'Mezcla las dos soluciones agitando y deja reposar 5 minutos.', 'Pesa el papel de filtro, filtra y lava el sólido tres veces con 5 mL de agua.', 'Guarda dos gotas del filtrado: agrega a una un poco de Na₂CO₃ y a la otra un poco de CaCl₂. La que se enturbia dice qué reactivo sobró.', 'Seca el papel con el sólido a 105 °C durante una hora, enfría en el desecador y pesa.'],
      registro: { cols: ['Dato', 'Ensayo 1', 'Ensayo 2'], filas: [['Masa de CaCl₂·2H₂O (g)'], ['Masa de Na₂CO₃ (g)'], ['Masa del papel (g)'], ['Papel con CaCO₃ seco (g)'], ['Reactivo que sobró']] },
      calculo: { campos: [['a', 'Masa de CaCl₂·2H₂O', 'g', 2], ['b', 'Masa de Na₂CO₃', 'g', 1], ['p', 'Masa del papel', 'g', 0.92], ['s', 'Papel con el sólido seco', 'g', 1.79]], formula: 'CaCl₂ + Na₂CO₃ → CaCO₃ + 2 NaCl', f(v) { const x = v.a / 147.014, y = v.b / 105.988, n = Math.min(x, y), t = n * 100.087, r = v.s - v.p; if (!(n > 0)) throw new Error('Las dos masas deben ser mayores que cero.'); return [['CaCl₂·2H₂O', x * 1000, 'mmol', { d: 2 }], ['Na₂CO₃', y * 1000, 'mmol', { d: 2 }], ['Reactivo limitante', Math.abs(x - y) < 1e-5 ? 'ninguno: están en proporción exacta' : x < y ? 'CaCl₂' : 'Na₂CO₃', ''], ['CaCO₃ teórico', t, 'g', { d: 3 }], ['Rendimiento', (100 * r) / t, '%', { d: 1 }]]; } },
      analisis: ['¿Coincide el limitante calculado con el que mostró la prueba de las gotas?', '¿Qué masa de CaCO₃ se disuelve en 50 mL de agua? ¿Explica lo que te faltó?', 'Si no lavas el sólido, ¿el rendimiento sube o baja?'],
      errores: ['Olvidar el agua de hidratación del CaCl₂ al calcular los moles.', 'Pesar el papel antes de que se enfríe.'], fuentes: ['chang', 'petrucci'],
    },
    fuentes: ['chang', 'brown', 'petrucci', 'codata', 'romeroPurificacion', 'crittenden'],
    escena: {
      cam: { az: 0.18, pol: 1.22, dist: 11.8, ancho: 10.4, y: 1.55 },
      crear: (T3, g) => ({ T: T3, g, jar: [], grupo: g.add(new THREE.Group()).children[0] }),
      actualizar(o, r, p) {
        // Una probeta por especie, todas con la misma escala en moles: se ve cómo bajan los reactivos y suben los productos.
        const { T: X } = o, k = r.b.especies.join(), n = r.b.especies.length, paso = Math.min(2.2, 8.8 / n), max0 = Math.max(...r.n0.filter(isFinite), ...r.nf), e10 = 10 ** Math.floor(Math.log10(max0)), max = [1, 1.5, 2, 3, 4, 5, 6, 8, 10].map((x) => x * e10).find((x) => x >= max0 * 0.999) || max0;
        if (o.k !== k || o.max !== max) {
          o.k = k; o.max = max; o.grupo.clear(); o.jar = r.b.especies.map((f, i) => { const g = new THREE.Group(), v = X.probeta({ r: 0.5, h: 2.7, max, un: 'mol', op: 0.72 }), x = (i - (n - 1) / 2) * paso + (i >= 2 ? 0.3 : -0.3), el = Object.keys(Q.analizar(f).el).sort((a, b) => (D.ELEM[b].masa * (b === 'O' || b === 'H' ? 0.02 : 1)) - (D.ELEM[a].masa * (a === 'O' || a === 'H' ? 0.02 : 1)))[0]; v.tinte(D.ELEM[el].color, 0.7); g.add(v.g); const e = X.etiqueta(T(f), { alto: 0.42 }), c = X.etiqueta('', { alto: 0.34, fondo: true }); e.position.set(0, 3.85, 0); c.position.set(0, 3.4, 0); const m = X.racimo(f, 0.17); m.position.set(0, 0.6, 0); g.add(e, c, m); g.position.x = x; o.grupo.add(g); return { v, m, g, c }; });
          const x = (1 - (n - 1) / 2) * paso + paso / 2; if (paso > 1.7) o.grupo.add(X.flecha([x - 0.3, 1.5, 0], [x + 0.3, 1.5, 0], '#EAF5F6', 0.045));
        }
        const a = p.av / 100; o.meta = r.n0.map((x, i) => Math.max(0, x + (r.nf[i] - x) * a)); if (!o.ver || o.ver.length !== o.meta.length) o.ver = o.meta.slice();
      },
      animar(o, t, dt) { (o.meta || []).forEach((m, i) => { o.ver[i] += (m - o.ver[i]) * Math.min(1, dt * 4); const j = o.jar[i]; j.v.volumen(o.ver[i]); j.c.texto(`${util(Math.max(0, m), 3)} mol`); j.m.visible = j.v.alto > 0.62; j.m.position.y = 0.2 + (j.v.alto - 0.2) * 0.5; j.m.rotation.y = t * 0.6 + i; }); },
    },
  });
})();
