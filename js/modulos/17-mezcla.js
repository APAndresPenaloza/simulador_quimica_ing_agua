/* Agua. Mezclar dos aguas. Es el módulo más sencillo: para crear otro, cópialo a js/modulos/NN-nombre.js y cambia cada parte.
   Los campos están explicados en references/contrato-modulo.md de la skill simulador-quimica-agua. */
(function () {
  const { motor: Q, formato: F, datos: D } = QUIM, { num, util } = F;
  const LIM = D.NORMA.find((n) => n.id === 'Cl').max; // el límite sale de datos.js: si la norma cambia, se corrige en un solo sitio
  const mezclar = (q1, c1, q2, c2) => (q1 * c1 + q2 * c2) / (q1 + q2);

  QUIM.modulo({
    id: 'mezcla', grupo: 'agua', unidad: '', orden: 17, corto: 'Mezclar dos aguas', titulo: 'Mezclar dos aguas',
    idea: 'Un pozo salobre se puede aprovechar si se mezcla con la cantidad justa de agua dulce.',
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
    viendo: (r, p) => (p.Q1 === 0 ? 'Toda el agua viene del río.' : p.Q2 === 0 ? 'Toda el agua viene del pozo: no hay con qué diluirla.' : `De cada 100 litros de la mezcla, ${num(r.x * 100, 0)} vienen del pozo. ${r.C <= LIM ? 'El agua del río alcanza a diluir la sal.' : p.C2 > LIM ? 'El río también viene salado: mezclar no resuelve el problema.' : 'La sal del pozo todavía manda: falta agua dulce o sobra pozo.'}`),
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
    reto(z) {
      const q1 = z.ent(2, 20), q2 = z.ent(5, 40), c1 = z.paso(400, 1500, 50), c2 = z.ent(5, 60), c = mezclar(q1, c1, q2, c2);
      return { q: `Un pozo da ${q1} L/s con ${num(c1, 0)} mg/L de cloruros y un río da ${q2} L/s con ${c2} mg/L. ¿Cuántos mg/L de cloruros tiene la mezcla?`, r: c, un: 'mg/L', e: `(${q1} × ${num(c1, 0)} + ${q2} × ${c2}) ÷ ${q1 + q2} = ${num(c, 0)} mg/L.` };
    },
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
