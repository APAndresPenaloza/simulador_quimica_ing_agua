/* Agua. Mezclar dos aguas. Es el módulo más sencillo: para crear otro, cópialo a js/modulos/NN-nombre.js y cambia cada parte.
   Los campos están explicados en references/contrato-modulo.md de la skill simulador-quimica-agua. */
(function () {
  const { motor: Q, formato: F, datos: D } = QUIM, { num, util } = F;
  const LIM = D.NORMA.find((n) => n.id === 'Cl').max; // el límite sale de datos.js: si la norma cambia, se corrige en un solo sitio
  const mezclar = (q1, c1, q2, c2) => (q1 * c1 + q2 * c2) / (q1 + q2);

  QUIM.modulo({
    id: 'mezcla', sim: 'Mz', grupo: 'agua', unidad: '', orden: 17, corto: 'Mezclar dos aguas', titulo: 'Mezclar dos aguas',
    claves: 'balance de masa dilución conservativo cloruros caudal pozo salobre intrusión salina ph de la mezcla',
    idea: 'Al mezclar corrientes se conserva la masa de cada sustancia conservativa: la concentración final es el promedio ponderado por el caudal. El pH no se promedia: se conservan la alcalinidad y el carbono inorgánico total, y con ellos se recalcula. Con ese balance se dimensiona la mezcla de un pozo salobre con agua dulce para cumplir la norma.',
    controles: [
      { id: 'Q1', et: 'Caudal del pozo', un: 'L/s', min: 0, max: 60, paso: 0.5, ini: 9 }, { id: 'C1', et: 'Cloruros del pozo', un: 'mg/L', min: 0, max: 2000, paso: 10, ini: 760 },
      { id: 'Q2', et: 'Caudal del río', un: 'L/s', min: 0, max: 60, paso: 0.5, ini: 20 }, { id: 'C2', et: 'Cloruros del río', un: 'mg/L', min: 0, max: 500, paso: 1, ini: 9 },
    ],
    escenarios: [['Apenas cumple', { Q1: 9, C1: 760, Q2: 20, C2: 9 }], ['Mitad y mitad', { Q1: 15, C1: 760, Q2: 15, C2: 9 }], ['Río en verano', { Q1: 9, C1: 760, Q2: 8, C2: 14 }], ['Pozo con intrusión marina', { Q1: 5, C1: 1900, Q2: 30, C2: 9 }]],

    // Solo cuentas: sin tocar la página. Un error con mensaje claro se muestra en la ficha.
    calcular(p) {
      const Qt = p.Q1 + p.Q2; if (Qt === 0) throw new Error('Abre al menos una de las dos llaves: sin caudal no hay mezcla.');
      const C = mezclar(p.Q1, p.C1, p.Q2, p.C2);
      // Cuánto pozo cabe con ese río: solo tiene sentido si el límite queda entre las dos aguas.
      const maxPozo = p.C2 > LIM ? 0 : p.C1 <= LIM ? Infinity : (p.Q2 * (LIM - p.C2)) / (p.C1 - LIM);
      return { Qt, C, x: p.Q1 / Qt, maxPozo, kgd: Q.dosificar(C, Qt) };
    },
    resultados: (r, p) => [
      ['Cloruros de la mezcla', num(r.C, 0), 'mg/L', { principal: 1 }], ['Parte que viene del pozo', num(r.x * 100, 0), '%', { principal: 1 }],
      ['Pozo que se puede usar con este río', r.maxPozo === Infinity ? 'todo' : util(r.maxPozo), r.maxPozo === Infinity ? '' : 'L/s', { nota: `Para no pasar de ${num(LIM, 0)} mg/L` }], ['Caudal de la mezcla', r.Qt, 'L/s'], ['Cloruros que pasan en un día', r.kgd, 'kg/día'],
    ],
    revision: (r) => [{ ok: r.C <= LIM, t: `Cloruros hasta ${num(LIM, 0)} mg/L.`, f: 'Resolución 2115 de 2007, art. 7' }],
    viendo: (r, p) => (p.Q1 === 0 ? 'Toda el agua viene del río.' : p.Q2 === 0 ? 'Toda el agua viene del pozo: no hay dilución.' : `El ${num(r.x * 100, 0)} % del caudal de la mezcla viene del pozo. ${r.C <= LIM ? 'La dilución con el río basta para cumplir el límite de cloruros.' : p.C2 > LIM ? 'El río también supera el límite: la mezcla no puede cumplirlo.' : 'La mezcla aún supera el límite: hay que reducir el caudal del pozo o aumentar el del río.'}`),
    ojo: 'Promediar las dos concentraciones solo sirve si los caudales son iguales; con caudales distintos se pondera con el caudal. Y el pH no se promedia: se mezclan la alcalinidad y el carbono total, y con ellos se calcula el pH.',
    modelo: (r, p) => [
      { t: 'Balance de masa', f: '<i>C</i> = (<i>Q</i>₁·<i>C</i>₁ + <i>Q</i>₂·<i>C</i>₂) ÷ (<i>Q</i>₁ + <i>Q</i>₂)', s: `(${util(p.Q1)} × ${num(p.C1, 0)} + ${util(p.Q2)} × ${num(p.C2, 0)}) ÷ ${util(r.Qt)} = <b>${num(r.C, 0)} mg/L</b>` },
      ...(r.maxPozo > 0 && r.maxPozo < Infinity ? [{ t: 'Pozo máximo', f: '<i>Q</i>₁ = <i>Q</i>₂·(<i>C</i><sub>máx</sub> − <i>C</i>₂) ÷ (<i>C</i>₁ − <i>C</i><sub>máx</sub>)', s: `${util(p.Q2)} × (${num(LIM, 0)} − ${num(p.C2, 0)}) ÷ (${num(p.C1, 0)} − ${num(LIM, 0)}) = <b>${util(r.maxPozo)} L/s</b>` }] : []),
    ],
    grafica(r, p) {
      const m = Math.max(10, p.Q1 * 1.6, r.maxPozo < Infinity ? r.maxPozo * 1.6 : 0), pt = []; for (let i = 0; i <= 60; i++) { const q = (m * i) / 60; if (q + p.Q2 > 0) pt.push([q, mezclar(q, p.C1, p.Q2, p.C2)]); }
      return { titulo: r.maxPozo === Infinity ? 'Con este pozo la mezcla cumple siempre' : r.maxPozo === 0 ? 'Con este río no hay mezcla que cumpla' : `El pozo puede dar hasta ${util(r.maxPozo)} L/s`, ejeX: { et: 'Caudal del pozo', un: 'L/s', min: 0, max: m }, ejeY: { et: 'Cloruros de la mezcla', un: 'mg/L', min: 0, max: Math.max(LIM * 1.3, r.C * 1.15, pt[pt.length - 1][1] * 1.05) }, bandas: [{ y0: 0, y1: LIM, tono: 'ok', et: `hasta ${num(LIM, 0)} mg/L`, izq: true }], series: [{ nombre: 'Cloruros', color: 1, puntos: pt }], puntos: [{ x: p.Q1, y: r.C, et: `${num(r.C, 0)} mg/L` }] };
    },
    // z.ent(a, b): entero; z.paso(a, b, k): de k en k; z.de([...]): uno de la lista.
    niveles: 3,
    reto(z) {
      if (z.nivel === 2) { const c1 = z.paso(400, 1500, 50), c2 = z.ent(5, 60), c = z.paso(100, 240, 10), x = (100 * (c - c2)) / (c1 - c2); return { q: `Un pozo tiene ${num(c1, 0)} mg/L de cloruros y el río ${c2} mg/L. ¿Qué porcentaje del caudal total puede venir del pozo para que la mezcla quede en ${c} mg/L?`, r: x, un: '%', tol: 0.01, e: `Con una fracción x del pozo: x·${num(c1, 0)} + (1 − x)·${c2} = ${c}, así que x = (${c} − ${c2}) ÷ (${num(c1, 0)} − ${c2}) = ${num(x, 1)} %.` }; }
      if (z.nivel === 3) { if (z.ent(0, 1)) { const q2 = z.ent(10, 60), c2 = z.ent(5, 60), c1 = z.paso(400, 1500, 50), q1 = (q2 * (LIM - c2)) / (c1 - LIM); return { q: `El río aporta ${q2} L/s con ${c2} mg/L de cloruros y un pozo salobre tiene ${num(c1, 0)} mg/L. ¿Cuál es el caudal máximo del pozo para que la mezcla no pase de ${LIM} mg/L?`, r: q1, un: 'L/s', tol: 0.01, e: `(q·${num(c1, 0)} + ${q2}·${c2}) ÷ (q + ${q2}) = ${LIM}, así que q = ${q2} × (${LIM} − ${c2}) ÷ (${num(c1, 0)} − ${LIM}) = ${util(q1, 3)} L/s. Conviene dejar un margen porque la salinidad del pozo varía.` }; } const a1 = z.paso(80, 250, 10), p1 = z.paso(6.4, 7.2, 0.1), a2 = z.paso(20, 80, 5), p2 = z.paso(7.6, 8.4, 0.1), q1 = z.ent(5, 30), q2 = z.ent(5, 30), C1 = Q.carbonoTotal(a1, p1), C2 = Q.carbonoTotal(a2, p2), am = mezclar(q1, a1, q2, a2), Cm = mezclar(q1, C1, q2, C2), pH = Q.pHcerrado(am, Cm), ing = mezclar(q1, p1, q2, p2); return { q: `Se mezclan ${q1} L/s de un pozo (alcalinidad ${a1} mg/L, pH ${num(p1, 1)}) con ${q2} L/s de agua superficial (${a2} mg/L, pH ${num(p2, 1)}), sin contacto con el aire y a 25 °C. ¿Cuál es el pH de la mezcla?`, r: pH, un: '', tol: 0, abs: 0.05, e: `Carbono total: ${num(C1 * 1000, 3)} y ${num(C2 * 1000, 3)} mmol/L. La mezcla conserva la alcalinidad (${num(am, 1)} mg/L) y el carbono (${num(Cm * 1000, 3)} mmol/L); el pH que cumple ambos es ${num(pH, 2)}. Promediar los pH daría ${num(ing, 2)}, un error de ${num(Math.abs(ing - pH), 2)} unidades.` }; }
      const q1 = z.ent(2, 20), q2 = z.ent(5, 40), c1 = z.paso(400, 1500, 50), c2 = z.ent(5, 60), c = mezclar(q1, c1, q2, c2);
      return { q: `Un pozo da ${q1} L/s con ${num(c1, 0)} mg/L de cloruros y un río da ${q2} L/s con ${c2} mg/L. ¿Cuántos mg/L de cloruros tiene la mezcla?`, r: c, un: 'mg/L', e: `(${q1} × ${num(c1, 0)} + ${q2} × ${c2}) ÷ ${q1 + q2} = ${num(c, 0)} mg/L.` };
    },
    teoria: [
      { t: 'Balance de masa en un nudo', p: ['En estado estacionario, lo que entra a un punto de mezcla sale de él. Para una sustancia conservativa, que no reacciona ni precipita (cloruros, sodio y, de forma aproximada, los sólidos disueltos y la conductividad), la concentración final es el promedio de las entradas ponderado por sus caudales.'], ec: '<i>C</i><sub>m</sub> = (<i>Q</i>₁<i>C</i>₁ + <i>Q</i>₂<i>C</i>₂)/(<i>Q</i>₁ + <i>Q</i>₂)' },
      { t: 'Dimensionar una mezcla', p: ['Despejando la fracción de caudal de la fuente salobre se obtiene la proporción máxima que cumple un objetivo. Como las concentraciones de los pozos y de los ríos cambian con las estaciones, se diseña con la peor condición esperada y se deja un margen de seguridad.'], ec: '<i>x</i> = (<i>C</i><sub>objetivo</sub> − <i>C</i>₂)/(<i>C</i>₁ − <i>C</i>₂)' },
      { t: 'Por qué el pH no se promedia', p: ['El pH es un logaritmo y depende de equilibrios. Al mezclar en un sistema cerrado se conservan la alcalinidad y el carbono inorgánico total, y el pH final es el que satisface ambos balances. Por ejemplo, partes iguales de dos aguas con 100 mg/L de alcalinidad y pH 6 y 8 dan una mezcla de pH cercano a 6,3, no 7. Por la misma no linealidad, mezclar dos aguas saturadas en calcita puede dar un agua que la disuelve o una que la precipita.'] },
      { t: 'Mezclas y norma', p: ['La mezcla es una forma barata de aprovechar fuentes con algún exceso, pero solo sirve para sustancias conservativas y siempre que la otra fuente sea de buena calidad. Para cloruros la Resolución 2115 de 2007 admite 250 mg/L; diluir no resuelve contaminantes microbiológicos ni sustancias que deben retirarse, como el arsénico.'] },
    ],
    supuestos: ['Mezcla completa e instantánea, en estado estacionario.', 'Cloruros y sodio conservativos: no reaccionan ni precipitan.', 'Para el pH, sistema cerrado (sin intercambio de CO₂ con el aire) y alcalinidad solo carbonatada, a 25 °C.', 'Límite de cloruros de la Resolución 2115 de 2007 tomado de datos.js.'],
    preguntas: [
      ['¿Por qué no se puede promediar el pH de dos aguas para obtener el de la mezcla?', 'El pH es un logaritmo y las especies reaccionan entre sí al mezclarse. Se conservan la alcalinidad y el carbono inorgánico total: esos sí se promedian, y con ellos se recalcula. Mitad y mitad de pH 6 y pH 8, con 100 mg/L de alcalinidad, da 6,3 y no 7.'],
      ['Si el pozo salobre aumenta sus cloruros en época seca, ¿cómo cambia el caudal máximo que se puede tomar de él?', 'Baja: Q₂ = Q₁(C<sub>máx</sub> − C₁)/(C₂ − C<sub>máx</sub>). Con 50 L/s de río a 20 mg/L y meta de 250, se pueden tomar 15,3 L/s si el pozo tiene 1.000 mg/L y solo 9,2 si llega a 1.500.'],
      ['¿Qué sustancias se pueden tratar como conservativas en una mezcla y cuáles no?', 'Conservativas: cloruro, sodio, bromuro, sulfato si hay oxígeno, y la alcalinidad y el carbono total mientras no precipite ni escape nada. No conservativas: pH, oxígeno, cloro residual, hierro y amonio.'],
      ['Propón un balance para mezclar tres fuentes y cumplir a la vez los límites de cloruros y de sulfatos.', 'Una desigualdad por sustancia: ΣQᵢCᵢ/ΣQᵢ ≤ límite. Con el caudal total fijo quedan dos incógnitas; se dibuja la región que cumple las dos y dentro de ella se elige la combinación más barata.'],
    ],
    quiz: [
      ['30 L/s con 20 mg/L y 10 L/s con 500 mg/L de cloruros dan', ['140 mg/L', '260 mg/L', '125 mg/L', '380 mg/L'], '(30 × 20 + 10 × 500) ÷ 40 = 140. Promediar sin los caudales da 260.'],
      ['Al mezclar dos aguas se conserva', ['la masa de cada sustancia que no reacciona', 'el pH promedio de las dos aguas', 'el cloro residual de la primera', 'el índice de Langelier de las dos'], 'Por eso los balances se hacen con cloruros o con sodio.'],
      ['Si se mezclan dos aguas en equilibrio con la calcita y con distinto CO₂, la mezcla', ['puede disolver calcita', 'siempre precipita calcita', 'queda siempre en pH 7', 'pierde todo su calcio'], 'Es la corrosión por mezcla, una de las causas de las cavernas en caliza.'],
      ['Con río de 15 mg/L y pozo de 1.200 mg/L, para no pasar de 250 el pozo puede aportar hasta', ['20 % del caudal', '50 % del caudal', '5 % del caudal', '35 % del caudal'], '(250 − 15) ÷ (1.200 − 15) = 0,20.'],
      ['Para saber cuánta agua de mar entró a un acuífero se usa el cloruro porque', ['no reacciona y el mar tiene mucho', 'pesa más que el sodio', 'cambia de color', 'se evapora con el agua'], 'Con 19.000 mg/L en el mar, un aumento de 190 mg/L indica cerca del 1 %.'],
    ],
    resuelto: () => { const c1 = Q.carbonoTotal(60, 7.8, 25), c2 = Q.carbonoTotal(240, 6.7, 25), a = 120, c = (40 * c1 + 20 * c2) / 60, pH = Q.pHcerrado(a, c, 25); return { q: 'Se mezclan 40 L/s de río (pH 7,8; alcalinidad 60 mg/L) con 20 L/s de pozo (pH 6,7; alcalinidad 240 mg/L), a 25 °C y sin perder CO₂. Halla el pH de la mezcla.', pasos: [
      ['Alcalinidad', 'Se promedia por caudal.', '(40 × 60 + 20 × 240) ÷ 60 = 120 mg/L CaCO₃'], ['Carbono total de cada agua', 'Con su pH y su alcalinidad.', `río: ${num(c1 * 1000, 2)} mmol/L;   pozo: ${num(c2 * 1000, 2)} mmol/L`], ['Carbono total de la mezcla', '', `(40 × ${num(c1 * 1000, 2)} + 20 × ${num(c2 * 1000, 2)}) ÷ 60 = ${num(c * 1000, 2)} mmol/L`], ['Separar el CO₂', 'La alcalinidad es casi toda HCO₃⁻: 120/50,04 = 2,40 mmol/L.', `[CO₂] ≈ ${num(c * 1000, 2)} − 2,40 = ${num(c * 1000 - 2.398, 2)} mmol/L`], ['pH', '', `6,35 + log(2,40/${num(c * 1000 - 2.398, 2)}) = ${num(pH, 2)}`],
    ], r: `pH ${num(pH, 2)}, más cerca del pozo aunque aporta la tercera parte del agua: trae mucho CO₂. El promedio simple habría dado ${num((40 * 7.8 + 20 * 6.7) / 60, 1)}.` }; },
    fuentes: ['crittenden', 'stumm', 'benjamin', 'res2115'],
    escena: {
      cam: { az: 0.32, pol: 1.22, dist: 10.5, y: 1.75, ancho: 7.4 }, // ancho: lo que debe caber en un celular
      crear(T, g) {
        const o = { v: T.vaso({ r: 1.5, h: 2.5, color: '#6CC3E4', op: 0.4 }) }; g.add(o.v.g); o.v.nivel(0.82);
        // Cada tubo entra por un lado y deja caer un chorro tan grueso como su caudal.
        o.t = [-1, 1].map((s) => {
          const tubo = T.barra([s * 3.4, 3.55, 0], [s * 0.75, 3.55, 0], 0.2, '#9FB2BA', { rug: 0.35, met: 0.6 }), boca = T.barra([s * 0.75, 3.64, 0], [s * 0.75, 3.2, 0], 0.2, '#9FB2BA', { rug: 0.35, met: 0.6 }), chorro = T.cilindro(1, 1, 1.4, s < 0 ? '#E9C27A' : '#7CC9E4', { op: 0.75, rug: 0.12 });
          chorro.position.set(s * 0.75, 2.5, 0); const et = T.etiqueta('', { alto: 0.4 }); et.position.set(s * 2.5, 4.15, 0); g.add(tubo, boca, chorro, et); return { chorro, et };
        });
        o.sal = T.enjambre({ n: 260, r: 0.07, color: '#FFD98A', cil: { r: 1.42, h: 1.65 }, y0: 0.06, vel: 0.6 }); g.add(o.sal.obj);
        o.et = T.etiqueta('', { alto: 0.46 }); o.et.position.set(0, -0.55, 1.5); g.add(o.et); return o;
      },
      actualizar(o, r, p) {
        o.sal.meta((260 * r.C) / 1000); o.et.texto(`mezcla: ${num(r.C, 0)} mg/L`); // 1.000 mg/L llenan el vaso de puntos
        [[p.Q1, p.C1, 'pozo'], [p.Q2, p.C2, 'río']].forEach(([q, c, n], i) => { const k = 0.18 * Math.sqrt(q / 60) + 0.02; o.t[i].chorro.visible = q > 0; o.t[i].chorro.scale.set(k, 1, k); o.t[i].et.texto(`${n}: ${num(c, 0)} mg/L`); });
      },
      animar(o, t, dt) { o.sal.mover(dt); },
    },
    casos: [{ que: 'Mezclar 10 L/s con 760 mg/L y 20 L/s con 9 mg/L', calc: () => mezclar(10, 760, 20, 9), ref: 259.33, tol: 0.01, fuente: 'Cuenta a mano: (7.600 + 180) ÷ 30' }],
  });
})();
