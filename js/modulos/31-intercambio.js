/* Agua. Intercambio iónico: ablandamiento con resina catiónica fuerte en forma sodio, ciclo de servicio, regeneración y curva de ruptura. */
(function () {
  const { motor: Q, formato: F } = QUIM, { num, util } = F;
  QUIM.modulo({
    id: 'intercambio', sim: 'R⁻', grupo: 'agua', orden: 11.5, corto: 'Intercambio iónico', titulo: 'Intercambio iónico: ablandamiento, ruptura y regeneración',
    claves: 'resina catiónica zeolita ablandador salmuera regeneración ruptura capacidad selectividad sodio',
    idea: 'Una resina catiónica en forma sodio cambia cada Ca²⁺ o Mg²⁺ del agua por dos Na⁺ hasta que se satura; entonces se regenera con salmuera, que invierte el equilibrio por la masa de sodio.',
    controles: [
      { id: 'dur', et: 'Dureza del agua de entrada', un: 'mg/L CaCO₃', min: 20, max: 800, paso: 5, ini: 282 },
      { id: 'Q', et: 'Caudal tratado', un: 'm³/h', min: 0.1, max: 50, log: true, ini: 1 },
      { id: 'Vr', et: 'Volumen de resina', un: 'L', min: 10, max: 5000, log: true, ini: 100 },
      { id: 'dosis', et: 'Dosis de sal en la regeneración', un: 'g NaCl/L de resina', min: 50, max: 300, paso: 5, ini: 120, ayuda: 'Más sal regenera más resina, pero cada gramo extra rinde menos.' },
      { id: 'meta', et: 'Dureza máxima a la salida', un: 'mg/L CaCO₃', min: 1, max: 60, paso: 1, ini: 17, ayuda: '17 mg/L (1 grano por galón) es el límite usual de un agua «blanda».' },
    ],
    escenarios: [['Pozo duro de la costa', { dur: 282, Q: 1, Vr: 100, dosis: 120 }], ['Dosis baja: más eficiente', { dur: 282, dosis: 70 }], ['Dosis alta: más capacidad', { dur: 282, dosis: 250 }], ['Caldera industrial', { dur: 150, Q: 10, Vr: 1500, dosis: 160, meta: 2 }], ['Hogar con agua muy dura', { dur: 600, Q: 0.3, Vr: 25, dosis: 150 }]],
    calcular(p) {
      if (p.meta >= p.dur * 0.95) throw new Error('La dureza que se acepta a la salida tiene que ser menor que la de entrada; si no, no hace falta ablandar.');
      const x = Q.intercambio({ dureza: p.dur, Q: p.Q, Vr: p.Vr, dosis: p.dosis }), BV50 = x.BV, N = 14, BVr = BV50 * (1 + Math.log((p.meta / p.dur) / (1 - p.meta / p.dur)) / N);
      if (x.flujoBV > 40) throw new Error(`El caudal es ${num(x.flujoBV, 0)} volúmenes de lecho por hora: demasiado para que la resina alcance a intercambiar (lo usual es 8 a 40). Aumenta la resina o baja el caudal.`);
      return { ...x, BV50, BVr: Math.max(0, BVr), Vutil: (Math.max(0, BVr) * p.Vr) / 1000, horasUtil: (Math.max(0, BVr) * p.Vr) / 1000 / p.Q, aumentoNa: x.Na, sal1: (p.dosis * p.Vr) / 1000 };
    },
    resultados: (r, p) => [
      ['Volúmenes de lecho hasta la ruptura', r.BVr, 'BV', { principal: 1, d: 0, nota: `con salida ≤ ${p.meta} mg/L` }], ['Agua blanda por ciclo', r.Vutil, 'm³', { principal: 1, d: 1 }],
      ['Duración del ciclo de servicio', r.horasUtil, 'h', { d: 1 }], ['Capacidad de operación de la resina', r.qo, 'eq/L', { d: 2, nota: 'curva típica de fabricante para esta dosis' }], ['Dureza que entra', r.meq, 'meq/L', { d: 2 }],
      ['Sodio que se agrega al agua', r.aumentoNa, 'mg/L', { d: 0 }], ['Sal por regeneración', r.sal1, 'kg', { d: 1 }], ['Eficiencia de la regeneración', 100 * r.eficiencia, '%', { d: 0, nota: `${num(r.gPorEq, 0)} g de NaCl por equivalente removido (el mínimo teórico es 58,4)` }],
      ['Salmuera al 10 % por regeneración', r.salmuera, 'L', { d: 0 }], ['Carga hidráulica', r.flujoBV, 'BV/h', { d: 1 }],
    ],
    revision: (r, p) => [
      { ok: r.flujoBV >= 8 && r.flujoBV <= 40, t: `Carga de ${num(r.flujoBV, 1)} BV/h ${r.flujoBV >= 8 && r.flujoBV <= 40 ? 'dentro de' : 'fuera de'} lo recomendado (8 a 40 BV/h).` },
      { ok: r.horasUtil >= 8 ? true : null, t: r.horasUtil >= 8 ? `El ciclo dura ${num(r.horasUtil, 0)} h: no hay que regenerar más de una vez al día.` : `El ciclo dura solo ${num(r.horasUtil, 1)} h: habría que regenerar muy seguido; conviene más resina.` },
      { ok: r.aumentoNa < 200 ? null : false, t: `El ablandamiento sube el sodio ${num(r.aumentoNa, 0)} mg/L${r.aumentoNa >= 200 ? ', por encima del valor guía de sabor de 200 mg/L: para beber se puede ablandar solo una parte del caudal.' : '. Para personas con dieta baja en sodio, el agua de beber puede tomarse antes del ablandador.'}` },
    ],
    viendo: (r, p) => `El agua dura entra por arriba de la columna. Las esferas de resina se vuelven claras a medida que cambian su Na⁺ por Ca²⁺ y Mg²⁺: el frente de saturación baja hasta que la dureza aparece a la salida, a los ${num(r.BVr, 0)} volúmenes de lecho (${num(r.Vutil, 1)} m³ de agua).`,
    ojo: 'Un ablandador no quita sales: cambia calcio y magnesio por sodio, y el agua blanda tiene los mismos sólidos disueltos (o un poco más en masa). Para bajar las sales hace falta ósmosis inversa o desmineralización con resinas catiónica y aniónica.',
    modelo: (r, p) => [
      { t: 'Reacción de intercambio', f: '2 R–Na + Ca²⁺ ⇌ R₂–Ca + 2 Na⁺', s: 'La resina prefiere Ca²⁺ sobre Na⁺ (selectividad unas 3 a 6 veces mayor), por eso ablanda; la regeneración funciona porque la salmuera tiene un exceso enorme de Na⁺.' },
      { t: 'Volúmenes de lecho', f: 'BV = <i>q</i><sub>op</sub> (eq/L) × 1000 ÷ dureza (meq/L)', s: `${num(r.qo, 2)} × 1000 ÷ ${num(r.meq, 2)} = ${num(r.BV, 0)} BV al 50 % de la ruptura` },
      { t: 'Curva de ruptura (forma de Thomas)', f: '<i>C</i>/<i>C</i>₀ = 1 ÷ (1 + e<sup><i>N</i>(1 − BV/BV<sub>50</sub>)</sup>)', s: `Con <i>N</i> = 14, la salida llega a ${p.meta} mg/L a los <b>${num(r.BVr, 0)} BV</b>` },
      { t: 'Eficiencia de la sal', f: 'η = equivalentes removidos ÷ equivalentes de NaCl', s: `(${num(r.qo, 2)} × ${util(p.Vr)}) ÷ (${num(r.sal1 * 1000, 0)} ÷ 58,44) = <b>${num(100 * r.eficiencia, 0)} %</b>` },
    ],
    grafica(r, p) {
      const bm = r.BV50 * 1.6, c = [], n = []; for (let i = 0; i <= 100; i++) { const b = (bm * i) / 100, f = Q.ruptura(b, r.BV50); c.push([b, f * p.dur]); n.push([b, (1 - f) * r.aumentoNa]); }
      const ds = []; for (let d = 50; d <= 300; d += 10) { const x = Q.intercambio({ dureza: p.dur, Q: p.Q, Vr: p.Vr, dosis: d }); ds.push([d, 100 * x.eficiencia]); }
      return [
        { titulo: `La dureza sale casi en cero hasta los ${num(r.BVr, 0)} BV y luego sube en forma de S`, ejeX: { et: 'Agua tratada', un: 'volúmenes de lecho', min: 0, max: bm }, ejeY: { et: 'Concentración a la salida', un: 'mg/L', min: 0 }, series: [{ nombre: 'Dureza (mg/L CaCO₃)', color: 1, puntos: c }, { nombre: 'Sodio agregado (mg/L)', color: 3, puntos: n, guion: true }], refs: [{ y: p.meta, et: 'meta de dureza', izq: 1 }, { x: r.BVr, et: 'regenerar' }] },
        { titulo: 'Más sal da más capacidad, pero cada gramo rinde menos: la eficiencia cae', ejeX: { et: 'Dosis de sal', un: 'g/L de resina', min: 50, max: 300 }, ejeY: { et: 'Eficiencia de la sal', un: '%', min: 0, max: 100 }, series: [{ nombre: 'Eficiencia', color: 5, puntos: ds }], puntos: [{ x: p.dosis, y: 100 * r.eficiencia, et: `${num(100 * r.eficiencia, 0)} %` }] },
      ];
    },
    niveles: 3,
    reto(z) {
      if (z.nivel === 1) { const d = z.paso(100, 500, 10); return { q: `¿Cuántos meq/L de dureza tiene un agua con ${d} mg/L como CaCO₃?`, r: d / 50.04, un: 'meq/L', e: `${d} ÷ 50,04 mg/meq = ${num(d / 50.04, 2)} meq/L.` }; }
      if (z.nivel === 2) { const q = z.paso(0.9, 1.5, 0.1), d = z.paso(150, 450, 10), bv = (q * 1000) / (d / 50.04); return { q: `Una resina con capacidad de operación ${num(q, 1)} eq/L trata un agua con ${d} mg/L de dureza como CaCO₃. ¿Cuántos volúmenes de lecho trata antes de saturarse?`, r: bv, un: 'BV', e: `BV = ${num(q, 1)} × 1000 meq/L ÷ ${num(d / 50.04, 2)} meq/L = ${num(bv, 0)}.` }; }
      const d = z.paso(150, 400, 10), na = (d / 50.04) * 22.99; return { q: `¿Cuánto sube el sodio de un agua con ${d} mg/L de dureza como CaCO₃ si se ablanda por completo?`, r: na, un: 'mg/L', e: `Cada meq de dureza se cambia por un meq de Na⁺: ${num(d / 50.04, 2)} meq/L × 22,99 mg/meq = ${num(na, 0)} mg/L.` };
    },
    teoria: [
      { t: 'Resinas de intercambio', p: ['Son esferas de poliestireno entrecruzado con divinilbenceno que llevan grupos funcionales cargados: sulfonato (–SO₃⁻) en las catiónicas fuertes, carboxilato en las débiles, amonio cuaternario en las aniónicas fuertes. Cada grupo retiene un contraión que puede cambiarse por otro de la disolución. La capacidad total de una resina catiónica fuerte es de unos 1,9 a 2,0 eq por litro de lecho.'] },
      { t: 'Selectividad y equilibrio', p: ['La resina no retiene todos los iones por igual: prefiere los de mayor carga y, entre los de igual carga, los de menor radio hidratado. La secuencia típica es Ba²⁺ > Pb²⁺ > Ca²⁺ > Mg²⁺ > K⁺ > NH₄⁺ > Na⁺ > H⁺. Por eso una resina en forma Na⁺ ablanda, y por eso hay que usar mucho más NaCl que la dureza retenida para regenerarla.'], ec: '<i>K</i><sub>Ca/Na</sub> = (<i>q</i><sub>Ca</sub>·[Na⁺]²) ÷ (<i>q</i><sub>Na</sub>²·[Ca²⁺])' },
      { t: 'Ciclo de servicio y curva de ruptura', p: ['Al pasar el agua, la resina se satura desde arriba y una zona de intercambio avanza hacia abajo. Mientras esa zona no llega al fondo, la salida es casi blanda; cuando llega, la dureza sube en forma de S hasta igualar la de entrada. El ciclo se corta antes, en el punto de ruptura, y se regenera.'] },
      { t: 'Regeneración y eficiencia', p: ['La regeneración pasa salmuera (8 a 12 % de NaCl) a contracorriente o en el mismo sentido, y luego se enjuaga. La capacidad de operación crece con la dosis de sal pero con rendimientos decrecientes: con 80 g/L se recupera cerca de 1 eq/L y con 240 g/L cerca de 1,5 eq/L. La salmuera agotada, rica en cloruros, es el principal problema ambiental del ablandamiento.'] },
    ],
    supuestos: ['La capacidad de operación sale de una curva típica de resina catiónica fuerte (1,6·(1 − e^(−dosis/90)) eq/L); la de un producto real está en su ficha técnica.', 'La forma de la curva de ruptura usa el modelo de Thomas con una pendiente fija (N = 14), ilustrativa: depende del caudal, el tamaño de las esferas y la temperatura.', 'Toda la dureza se intercambia por sodio; se ignoran el hierro, el manganeso y la fuga de dureza por regeneración incompleta.', 'El volumen de salmuera se calcula al 10 % y con densidad 1,07 kg/L.'],
    preguntas: [
      ['¿Por qué no conviene ablandar con resina un agua con hierro disuelto?', 'El Fe²⁺ se intercambia como el calcio, pero dentro de la resina se oxida a Fe(OH)₃, que la salmuera no arrastra. Ensucia los granos y les quita capacidad. Primero hay que retirar el hierro.'],
      ['Si se duplica la dosis de sal, ¿se duplica el agua blanda por ciclo? Usa la segunda gráfica.', 'No. De 120 a 240 g de sal por litro de resina, la capacidad pasa de 1,18 a 1,49 eq/L: solo 26 % más agua. El gasto de sal por equivalente retirado sube de 102 a 161 g.'],
      ['¿Qué alternativa al ablandamiento con resina no agrega sodio al agua? Compara con el ablandamiento con cal.', 'La cal: precipita el calcio y el magnesio, y baja los sólidos disueltos. Deja cerca de 80 mg/L de dureza y mucho lodo. La resina llega casi a cero, pero agrega sodio y produce salmuera. La nanofiltración es otra opción sin sodio.'],
      ['Una caldera exige menos de 2 mg/L de dureza. ¿Qué cambia en el diseño frente a un ablandador doméstico?', 'Más sal por litro de resina y regeneración a contracorriente, para que el agua salga por la zona mejor regenerada. Suele haber dos columnas en serie y un medidor de dureza en línea para cortar antes de la fuga.'],
    ],
    quiz: [
      ['Por cada Ca²⁺ que retiene, una resina en forma sodio suelta', ['2 Na⁺', '1 Na⁺', '2 H⁺', '1 Mg²⁺'], 'Se conserva la carga: un ion de +2 se cambia por dos de +1.'],
      ['El agua ablandada con resina tiene', ['casi los mismos sólidos disueltos, con más sodio', 'muchos menos sólidos disueltos y sin sodio', 'menos alcalinidad y la misma dureza', 'un pH cercano a 3 y más cloruro'], 'Se cambia un catión por otro. El bicarbonato, el cloruro y el sulfato siguen ahí.'],
      ['La salmuera regenera la resina porque', ['su alta concentración de Na⁺ invierte el equilibrio', 'el cloruro disuelve el calcio retenido', 'la sal calienta la resina y suelta el calcio', 'la resina siempre prefiere el Na⁺ al Ca²⁺'], 'En agua diluida la resina prefiere el Ca²⁺. Con mucho sodio esa preferencia se vence.'],
      ['La ruptura de una columna es el momento en que', ['la dureza empieza a aparecer en la salida', 'se rompen los granos de resina', 'se acaba la sal', 'el caudal cae a cero'], 'Indica que la zona de intercambio llegó al fondo: hay que regenerar.'],
      ['Una resina catiónica fuerte, en agua diluida, retiene más', ['Ca²⁺', 'Na⁺', 'K⁺', 'H⁺'], 'La afinidad crece con la carga y, a igual carga, con el tamaño del ion sin hidratar.'],
    ],
    resuelto: () => { const e = 280 / 50.043, V = (60 * 1.2) / e; return { q: 'Un hotel gasta 12 m³/día de agua con 280 mg/L de dureza. Su ablandador tiene 60 L de resina que trabaja a 1,2 eq/L y se regenera con 120 g de sal por litro. ¿Cada cuánto se regenera, cuánta sal gasta y cuánto sodio agrega?', pasos: [
      ['Dureza en equivalentes', '', `280 ÷ 50,04 = ${num(e, 2)} meq/L = ${num(e, 2)} eq/m³`], ['Capacidad de la columna', '', '60 L × 1,2 eq/L = 72 eq'], ['Agua por ciclo', '', `72 ÷ ${num(e, 2)} = ${num(V, 1)} m³ → ${num((V / 12) * 24, 0)} h`], ['Sal por regeneración', '', '60 × 120 g = 7,2 kg'], ['Sodio que se agrega', 'Un equivalente de Na⁺ por cada uno de dureza.', `${num(e, 2)} × 22,99 = ${num(e * 22.99, 0)} mg/L`],
    ], r: `Se regenera cada ${num((V / 12) * 24, 0)} horas con 7,2 kg de sal, y el agua sale con ${num(e * 22.99, 0)} mg/L más de sodio: conviene dejar sin ablandar la que se usa para beber.` }; },
    fuentes: ['crittenden', 'helfferich', 'thomas', 'edzwald', 'romeroPurificacion'],
    escena: {
      cam: { az: 0.45, pol: 1.25, dist: 14, y: 3.25 },
      crear(T3, g) {
        const o = { T: T3, g, n: 620, d: [] }, me = { met: 0.78, rug: 0.32 }, R = T3.azarFijo(4); const c = T3.cilindro(1, 1, 5, '#DDF3F7', { op: 0.17, rug: 0.05, lado: 2, abierto: true }); c.position.y = 2.95; c.renderOrder = 4; g.add(c, T3.sombra(2));
        [0.4, 5.5].forEach((y) => { const b = T3.cilindro(1.14, 1.14, 0.2, '#8FA0A8', me); b.position.y = y; g.add(b); }); [0, 1, 2].forEach((i) => { const a = (i * 2 * Math.PI) / 3 + 0.4; g.add(T3.barra([1.02 * Math.cos(a), 0, 1.02 * Math.sin(a)], [1.02 * Math.cos(a), 0.4, 1.02 * Math.sin(a)], 0.07, '#5B6B73', { rug: 0.5 })); }); g.add(T3.tubo([[-2.3, 6.35, 0], [-0.6, 6.35, 0], [0, 6.2, 0], [0, 5.6, 0]], 0.13, '#8FA0A8', me), T3.tubo([[0, 0.35, 0], [0, 0.18, 0], [0.7, 0.16, 0], [2.3, 0.16, 0]], 0.13, '#8FA0A8', me)); const l1 = T3.etiqueta('agua dura', { alto: 0.36, fondo: true }), l2 = T3.etiqueta('agua blanda', { alto: 0.36, fondo: true }); l1.position.set(-2.1, 6.85, 0); l2.position.set(2.2, 0.65, 0); g.add(l1, l2);
        o.m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), T3.acabado(new THREE.MeshStandardMaterial({ roughness: 0.3 }), 'solido'), o.n); o.m.frustumCulled = false; const M = new THREE.Matrix4(); for (let i = 0; i < o.n; i++) { const a = R() * 6.283, q = Math.sqrt(R()) * 0.87, y = 0.62 + (4.1 * (i + R())) / o.n, s = 0.095 + R() * 0.035; M.makeScale(s, s, s); M.setPosition(q * Math.cos(a), y, q * Math.sin(a)); o.m.setMatrixAt(i, M); o.d.push(y); } g.add(o.m); o.cN = T3.col('#C9783A'); o.cC = T3.col('#F2E6C9');
        o.agua = T3.enjambre({ n: 80, r: 0.042, color: '#7CC9E4', cil: { r: 0.9, h: 4.7 }, y0: 0.55, vel: 1.2 }); g.add(o.agua.obj); return o;
      },
      actualizar(o, r) { o.bv = r.BVr; },
      animar(o, t, dt) { const ciclo = (t * 0.05) % 1, frente = 4.75 - ciclo * 4.2, c = new THREE.Color(); o.d.forEach((y, i) => { const k = Math.max(0, Math.min(1, (y - frente) / 0.5 + 0.5)); o.m.setColorAt(i, c.copy(o.cN).lerp(o.cC, k)); }); o.m.instanceColor.needsUpdate = true; o.agua.mover(dt, (P, U, a) => { U[a + 1] -= 0.06; }); },
    },
  });
})();
