/* Agua. Sistema carbonato, alcalinidad y capacidad amortiguadora. */
(function () {
  const { motor: Q, formato: F } = QUIM, { num, util } = F, AIRE = 4.3e-4;
  QUIM.modulo({
    id: 'carbonatos', sim: 'CO₂', grupo: 'agua', unidad: '', orden: 10, corto: 'Carbonatos y alcalinidad', titulo: 'Carbonatos y alcalinidad',
    claves: 'bicarbonato carbonato dióxido de carbono carbono inorgánico alcalinidad ph equilibrio con el aire sistema carbonato bjerrum',
    idea: 'El carbono inorgánico disuelto se reparte entre CO₂, HCO₃⁻ y CO₃²⁻ según el pH (pK₁ ≈ 6,35 y pK₂ ≈ 10,33 a 25 °C). La alcalinidad mide cuánto ácido fuerte neutraliza el agua y, junto con el pH, fija el carbono total; el sistema amortigua mejor cerca de pK₁, y en contacto con el aire tiende al pH de equilibrio con el CO₂ atmosférico.',
    controles: [
      { id: 'modo', et: 'El agua está', tipo: 'lista', ini: 'medido', ops: [['medido', 'Con el pH que se midió'], ['aire', 'En equilibrio con el aire']] },
      { id: 'pH', et: 'pH', min: 4.5, max: 10.5, paso: 0.05, ini: 7.4, si: (p) => p.modo === 'medido' },
      { id: 'alc', et: 'Alcalinidad total', un: 'mg/L CaCO₃', min: 5, max: 400, paso: 1, ini: 60 },
      { id: 't', et: 'Temperatura', un: '°C', min: 0, max: 40, paso: 1, ini: 25 },
    ],
    escenarios: [['Río de montaña', { modo: 'medido', pH: 7.4, alc: 41, t: 23 }], ['Pozo con mucho CO₂', { modo: 'medido', pH: 6.9, alc: 279, t: 27 }], ['El mismo pozo, aireado', { modo: 'aire', alc: 279, t: 27 }], ['Agua de poca alcalinidad', { modo: 'medido', pH: 6.5, alc: 10, t: 20 }], ['Después de la cal', { modo: 'medido', pH: 9.8, alc: 70, t: 25 }]],
    calcular(p) {
      const pH = p.modo === 'aire' ? Q.pHaire(p.alc, p.t, AIRE) : p.pH, c = Q.carbonato(p.alc, pH, p.t); if (c.Ct <= 0) throw new Error(`Con ${num(p.alc, 0)} mg/L de alcalinidad el pH no puede llegar a ${num(pH, 2)}: solo el OH⁻ ya pesaría más. Sube la alcalinidad o baja el pH.`);
      return { pH, ...c, mgCO2: c.CO2 * 44009, mgHCO3: c.HCO3 * 61016, mgCO3: c.CO3 * 60008, veces: c.pCO2 / AIRE, pHaire: Q.pHaire(p.alc, p.t, AIRE) };
    },
    pH: (r) => r.pH,
    resultados: (r) => [
      ['pH', num(r.pH, 2), '', { principal: 1 }], ['Bicarbonato', r.mgHCO3, 'mg/L HCO₃⁻', { principal: 1 }], ['CO₂ disuelto', r.mgCO2, 'mg/L'], ['Carbonato', r.mgCO3, 'mg/L CO₃²⁻'], ['Carbono inorgánico total', r.Ct * 1000, 'mmol/L'],
      ['CO₂ frente al del aire', r.veces, util(r.veces) === '1' ? 'vez' : 'veces', { nota: r.veces > 1.15 ? 'Tiende a escaparse: al airear, el pH sube' : r.veces < 0.87 ? 'Tiende a entrar: al airear, el pH baja' : 'En equilibrio con el aire' }], ['pH si se airea por completo', num(r.pHaire, 2), ''], ['Capacidad amortiguadora', r.beta, 'meq/L por unidad de pH'],
    ],
    revision: (r, p) => [{ ok: r.pH >= 6.5 && r.pH <= 9, t: 'pH entre 6,5 y 9,0 para consumo humano.', f: 'Resolución 2115 de 2007, art. 4' }, { ok: p.alc <= 200, t: 'Alcalinidad total hasta 200 mg/L de CaCO₃.', f: 'Resolución 2115 de 2007, art. 7' }, { ok: p.alc >= 30 ? true : false, t: p.alc >= 30 ? 'Tiene alcalinidad para amortiguar una dosis moderada de coagulante.' : 'Con menos de 30 mg/L, un poco de ácido o de coagulante tumba el pH.', f: 'Criterio de operación' }],
    viendo: (r, p) => { const [a, b, c] = r.a.map((x) => num(x * 100, x < 0.01 ? 2 : 0)); return `A pH ${num(r.pH, 1)}, de cada 100 átomos de carbono inorgánico disuelto ${a} son CO₂ (blanco), ${b} son bicarbonato (azul) y ${c} carbonato (ámbar). ${r.veces > 1.15 ? `El CO₂ disuelto es ${util(r.veces)} veces el de equilibrio con el aire: el agua se desgasifica y su pH sube.` : r.veces < 0.87 ? 'El CO₂ disuelto está por debajo del equilibrio con el aire: el agua lo absorbe y su pH baja.' : 'El CO₂ disuelto está en equilibrio con el aire: lo que entra iguala a lo que sale.'}`; },
    ojo: 'Alcalinidad no significa agua básica. Un agua puede tener pH 7 y 200 mg/L de alcalinidad: la alcalinidad dice cuánto ácido aguanta, no qué pH tiene.',
    modelo: (r, p) => [
      { t: 'Equilibrios', f: 'CO₂ + H₂O ⇌ H⁺ + HCO₃⁻ ⇌ 2H⁺ + CO₃²⁻', s: `A ${num(p.t, 0)} °C: p<i>K</i>₁ = ${num(r.k.pK1, 2)}, p<i>K</i>₂ = ${num(r.k.pK2, 2)}, p<i>K</i><sub>H</sub> = ${num(r.k.pKH, 2)}` },
      { t: 'Alcalinidad', f: 'Alc = [HCO₃⁻] + 2[CO₃²⁻] + [OH⁻] − [H⁺]', s: `${util(r.HCO3 * 1000, 4)} + 2 × ${util(r.CO3 * 1000)} + ${util(10 ** (r.pH - r.k.pKw) * 1000)} − ${util(10 ** -r.pH * 1000)} = <b>${util(p.alc / Q.EQ, 4)} meq/L</b> = ${num(p.alc, 0)} mg/L de CaCO₃` },
      { t: 'Fracción de bicarbonato', f: '<i>α</i>₁ = <i>K</i>₁[H⁺] ÷ ([H⁺]² + <i>K</i>₁[H⁺] + <i>K</i>₁<i>K</i>₂)', s: `<i>α</i>₁ = <b>${num(r.a[1], 3)}</b>` },
      { t: 'Contacto con el aire (ley de Henry)', f: '[CO₂] = <i>K</i><sub>H</sub>·<i>p</i><sub>CO₂</sub>', s: `<i>p</i><sub>CO₂</sub> = ${util(r.pCO2)} atm; en el aire, ${util(AIRE)} atm (430 ppm)` },
    ],
    grafica(r, p) {
      const s = [0, 1, 2].map((i) => { const q = []; for (let x = 4; x <= 12.001; x += 0.08) q.push([x, 100 * Q.alfasCarbonato(x, p.t)[i]]); return q; }), ac = []; for (let i = 0; i <= 60; i++) { const x = (p.alc * 1.15 * i) / 60; ac.push([x, Q.pHcerrado(p.alc - x, r.Ct, p.t)]); }
      const j = r.a.indexOf(Math.max(...r.a)), n = ['CO₂ disuelto', 'bicarbonato', 'carbonato'][j];
      return [{ titulo: `A pH ${num(r.pH, 1)} manda el ${n}: ${num(r.a[j] * 100, 0)} %`, ejeX: { et: 'pH', min: 4, max: 12 }, ejeY: { et: 'Parte del carbono inorgánico', un: '%', min: 0, max: 100 }, series: [{ nombre: 'CO₂ disuelto', color: 2, puntos: s[0] }, { nombre: 'HCO₃⁻', color: 1, puntos: s[1] }, { nombre: 'CO₃²⁻', color: 3, puntos: s[2] }], refs: [{ x: r.pH, et: `pH ${num(r.pH, 1)}`, alto: 0.52 }] },
        { titulo: 'El pH resiste hasta que se gasta la alcalinidad', ejeX: { et: 'Ácido fuerte agregado', un: 'mg/L CaCO₃', min: 0, max: p.alc * 1.15 }, ejeY: { et: 'pH', min: 3, max: Math.max(9, Math.ceil(r.pH)) }, series: [{ nombre: 'pH sin dejar escapar el CO₂', color: 1, puntos: ac }], refs: [{ x: p.alc, et: 'alcalinidad gastada' }, { y: 6.5, et: 'mínimo 6,5' }], puntos: [{ x: 0, y: r.pH, et: `pH ${num(r.pH, 1)}` }] }];
    },
    niveles: 3,
    reto(z) {
      if (z.nivel === 2) { const alc = z.paso(30, 300, 10), pH = z.paso(6.5, 8.3, 0.1), a = Q.alfasCarbonato(pH), Ct = Q.carbonoTotal(alc, pH) * 1000; return { q: `Un agua a 25 °C tiene ${alc} mg/L de alcalinidad (como CaCO₃) y pH ${num(pH, 1)}. ¿Cuál es su carbono inorgánico total C<sub>T</sub> en mmol/L?`, r: Ct, un: 'mmol/L', tol: 0.02, e: `A pH ${num(pH, 1)}: α₁ = ${num(a[1], 3)} y α₂ = ${util(a[2], 3)}. La alcalinidad, ${num(alc / 50.04, 3)} meq/L, es casi C<sub>T</sub>(α₁ + 2α₂): C<sub>T</sub> = ${num(alc / 50.04, 3)} ÷ ${num(a[1] + 2 * a[2], 3)} = ${num(Ct, 3)} mmol/L. De ese total, ${num(Ct * a[0], 3)} mmol/L es CO₂ disuelto.` }; }
      if (z.nivel === 3) { const alc = z.paso(20, 250, 10), k = Q.constCarbonato(25), co2 = 10 ** -k.pKH * AIRE, hco = alc / 50043.5, ap = k.pK1 + Math.log10(hco / co2), pH = Q.pHaire(alc, 25, AIRE); return { q: `Un agua con ${alc} mg/L de alcalinidad se deja en contacto con el aire (p<sub>CO₂</sub> = ${util(AIRE, 2)} atm) a 25 °C hasta el equilibrio. ¿Qué pH alcanza?`, r: pH, un: '', tol: 0, abs: 0.06, e: `[CO₂] = K<sub>H</sub>·p<sub>CO₂</sub> = 10^−${num(k.pKH, 3)} × ${util(AIRE, 2)} = ${util(co2, 3)} mol/L y [HCO₃⁻] ≈ ${util(hco, 3)} mol/L, así que pH ≈ pK₁ + log([HCO₃⁻]/[CO₂]) = ${num(k.pK1, 3)} + ${num(Math.log10(hco / co2), 3)} = ${num(ap, 2)}. El cálculo exacto, con CO₃²⁻ y OH⁻, da ${num(pH, 2)}.` }; }
      const b = z.paso(30, 300, 5), a = (b / 61.016) * Q.EQ; if (z.ent(0, 1)) return { q: `Un agua de pH 7,5 tiene ${b} mg/L de HCO₃⁻ y casi nada de carbonato. ¿Cuál es su alcalinidad en mg/L de CaCO₃?`, r: a, un: 'mg/L', e: `${b} ÷ 61,02 = ${num(b / 61.016, 3)} meq/L; × 50,04 = ${num(a, 0)} mg/L de CaCO₃.` }; const pH = z.paso(5.5, 7.5, 0.1), f = 100 / (1 + 10 ** (pH - 6.35)); return { q: `A 25 °C, pKa₁ = 6,35. ¿Qué porcentaje del carbono está como CO₂ a pH ${num(pH, 1)}? (ignora el carbonato)`, r: f, un: '%', abs: 0.8, tol: 0, e: `% CO₂ = 100 ÷ (1 + 10^(pH − pKa₁)) = 100 ÷ (1 + 10^${num(pH - 6.35, 2)}) = ${num(f, 1)} %.` }; },
    teoria: [
      { t: 'Especies del carbono inorgánico', p: ['El CO₂ disuelto (que incluye el H₂CO₃ verdadero, menos del 0,2 %) se disocia en HCO₃⁻ y CO₃²⁻. Las fracciones α₀, α₁ y α₂ de cada especie dependen solo del pH y de la temperatura: el CO₂ predomina por debajo de pK₁, el bicarbonato entre pK₁ y pK₂, y el carbonato por encima de pK₂. El simulador usa las constantes de Plummer y Busenberg (1982), válidas de 0 a 90 °C.'], ec: 'α₀ = [H⁺]²/([H⁺]² + <i>K</i>₁[H⁺] + <i>K</i>₁<i>K</i>₂)' },
      { t: 'Alcalinidad', p: ['La alcalinidad es la suma equivalente de las bases que se pueden titular con ácido fuerte hasta el punto del CO₂ (pH cercano a 4,5). En la mayoría de las aguas naturales la dan el bicarbonato, el carbonato y el hidróxido; boratos, silicatos, fosfatos y ácidos orgánicos aportan poco. Agregar o quitar CO₂ cambia el pH y el carbono total, pero no la alcalinidad: por eso es la variable conservativa con la que se razona.'], ec: 'Alc = [HCO₃⁻] + 2[CO₃²⁻] + [OH⁻] − [H⁺]' },
      { t: 'Sistema abierto y sistema cerrado', p: ['En un sistema cerrado (una tubería, una muestra tapada) el carbono total no cambia. En uno abierto el CO₂ disuelto queda fijado por la ley de Henry: con 4,3·10⁻⁴ atm de CO₂ en el aire hay unos 1,5·10⁻⁵ mol/L (0,64 mg/L), y el agua pura queda en pH 5,6. Un agua subterránea con mucho CO₂ lo pierde al salir al aire, sube de pH y puede precipitar carbonato de calcio.'], ec: '[CO₂] = <i>K</i><sub>H</sub>·<i>p</i><sub>CO₂</sub>' },
      { t: 'Capacidad amortiguadora', p: ['La capacidad amortiguadora β es la base (o el ácido) que hay que agregar para cambiar el pH en una unidad. En el sistema carbonato es máxima cerca de pK₁ y de pK₂ y mínima hacia pH 8,3, entre las dos. Un agua con menos de unos 40 mg/L de alcalinidad está poco amortiguada: el coagulante, la nitrificación o la lluvia ácida le cambian mucho el pH.'], ec: 'β = d<i>C</i><sub>B</sub>/dpH' },
      { t: 'Por qué importa en la planta', p: ['La alcalinidad se gasta al coagular (unos 0,5 mg/L por mg de sulfato de aluminio), al nitrificar (7,14 mg/L por mg de nitrógeno amoniacal oxidado) y al clorar con cloro gaseoso. También interviene en el índice de Langelier: un agua blanda y poco alcalina disuelve el carbonato de calcio y corroe las tuberías.'] },
    ],
    supuestos: ['Constantes de Plummer y Busenberg (1982) entre 0 y 90 °C, con coeficientes de actividad de Davies.', 'Alcalinidad solo del sistema carbonato y del agua: sin boratos, silicatos, fosfatos ni ácidos orgánicos.', 'Sistema abierto en equilibrio con p<sub>CO₂</sub> = 4,3·10⁻⁴ atm; sistema cerrado con carbono total constante.', 'El pH es la actividad del H⁺, y el CO₂ disuelto incluye el H₂CO₃ verdadero.'],
    preguntas: [
      ['¿Por qué burbujear CO₂ en un agua baja su pH pero no cambia su alcalinidad?', 'La alcalinidad suma cargas: [HCO₃⁻] + 2[CO₃²⁻] + [OH⁻] − [H⁺]. El CO₂ entra sin carga y forma tantos H⁺ como HCO₃⁻, que se anulan en la suma. Lo que sube es el carbono total.'],
      ['Un agua subterránea de pH 6,8 sube a pH 8 al dejarla abierta. ¿Qué pasó y qué riesgo trae para las tuberías?', 'Perdió CO₂: el agua del subsuelo lo trae a presiones de 10 a 100 veces la del aire. Al salir el gas crece el CO₃²⁻ y el agua queda sobresaturada en CaCO₃: puede incrustar tuberías y calentadores.'],
      ['¿Por qué la capacidad amortiguadora del sistema carbonato es mínima cerca de pH 8,3?', 'Porque está a mitad de camino entre los dos pKa (6,35 y 10,33): casi todo es HCO₃⁻ y hay muy poco CO₂ y muy poco CO₃²⁻ para neutralizar lo que llegue. Por eso allí hay un salto de pH al titular.'],
      ['Calcula el CO₂ disuelto (mg/L) de un agua con 150 mg/L de alcalinidad a pH 7,0 y a pH 8,0.', '29,6 mg/L a pH 7,0 y 2,9 mg/L a pH 8,0. Con la misma alcalinidad, cada unidad de pH cambia el CO₂ diez veces.'],
    ],
    quiz: [
      ['A pH 7,5 y 25 °C, la especie que predomina es', ['HCO₃⁻', 'CO₂ disuelto', 'CO₃²⁻', 'H₂CO₃ sin disociar'], 'El 93 %. El CO₂ solo pasa de la mitad por debajo de pH 6,35, y el CO₃²⁻, por encima de 10,33.'],
      ['Un agua con 10 mg/L de alcalinidad recibe un poco de ácido. Su pH', ['baja mucho', 'casi no cambia', 'sube un poco', 'queda en 7'], 'Tiene solo 0,2 meq/L para neutralizar: es un agua sensible a la acidificación.'],
      ['Al agregar Na₂CO₃ a un agua', ['suben la alcalinidad y el pH', 'sube la alcalinidad y baja el pH', 'baja la alcalinidad', 'solo cambia el sodio'], 'El CO₃²⁻ aporta dos equivalentes por mol y toma protones del agua.'],
      ['100 mg/L de alcalinidad como CaCO₃ equivalen a', ['2 meq/L', '1 meq/L', '100 meq/L', '0,5 meq/L'], 'El peso equivalente del CaCO₃ es 50 mg/meq.'],
      ['En un embalse con algas el pH sube durante el día porque', ['la fotosíntesis gasta CO₂', 'el sol evapora el ácido', 'las algas sueltan cal', 'el oxígeno es una base'], 'De noche la respiración devuelve el CO₂ y el pH baja otra vez.'],
    ],
    resuelto: () => { const c = Q.carbonato(180, 7.2, 25), a2 = Q.alcalinidadDe(c.Ct, 8.2, 25), d = a2 - 180; return { q: 'Un agua a 25 °C tiene pH 7,2 y 180 mg/L de alcalinidad como CaCO₃. Halla el bicarbonato, el CO₂ y la dosis de NaOH para subirla a pH 8,2 sin contacto con el aire.', pasos: [
      ['Bicarbonato', 'A este pH casi toda la alcalinidad es HCO₃⁻.', `180 ÷ 50.043 = ${util(180 / 50043)} mol/L → ${num(c.HCO3 * 61017, 0)} mg/L`], ['CO₂', 'De la primera constante, pK₁ = 6,35:', `[CO₂] = [HCO₃⁻]·10^(6,35 − 7,2) = ${util(c.CO2)} mol/L → ${num(c.CO2 * 44009, 1)} mg/L`], ['Carbono total', 'No cambia, porque el recipiente está cerrado.', `<i>C</i><sub>T</sub> = ${util(c.Ct)} mol/L`], ['Alcalinidad a pH 8,2', 'Con el mismo carbono total y las nuevas fracciones:', `${num(a2, 1)} mg/L`], ['Dosis', 'El NaOH aporta un equivalente por mol: 40 mg por cada 50 mg de CaCO₃.', `(${num(a2, 1)} − 180) × 40/50 = ${num((d * 39.997) / 50.043, 1)} mg/L`],
    ], r: `${num(c.HCO3 * 61017, 0)} mg/L de HCO₃⁻, ${num(c.CO2 * 44009, 1)} mg/L de CO₂ y ${num((d * 39.997) / 50.043, 1)} mg/L de NaOH, que convierten el CO₂ en bicarbonato.` }; },
    fuentes: ['stumm', 'snoeyink', 'plummer', 'benjamin', 'sawyer', 'standard'],
    escena: {
      cam: { az: 0.45, pol: 1.16, dist: 11, y: 1.7 },
      crear(T, g) {
        const o = { T }, A = [4.6, 2.3, 2.6]; g.add(T.sombra(3.6)); o.v = T.tanque([A[0] + 0.12, 3.5, A[2] + 0.12], { nivel: 0.66, color: '#5FB9E0', op: 0.34 }); g.add(o.v.g);
        const en = (c, r) => { const q = T.enjambre({ n: 190, r, color: c, caja: [A[0] - 0.1, A[1] - 0.06, A[2] - 0.1], y0: 0.05, vel: 0.55 }); g.add(q.obj); return q; }; o.q = [en('#F4F7F8', 0.068), en('#37B4F2', 0.075), en('#F6B73C', 0.075)];
        o.aire = T.enjambre({ n: 26, r: 0.068, color: '#F4F7F8', caja: [A[0] - 0.1, 1.05, A[2] - 0.1], y0: A[1] + 0.12, vel: 0.9 }); g.add(o.aire.obj); o.fl = [T.flecha([0, 0, 0], [0, 0.95, 0], '#FFFFFF', 0.04), T.flecha([0, 0.95, 0], [0, 0, 0], '#FFFFFF', 0.04)]; o.fl.forEach((f) => { f.position.set(A[0] / 2 + 0.55, A[1] - 0.45, 0); g.add(f); }); o.et = T.etiqueta('CO₂', { alto: 0.42 }); o.et.position.set(A[0] / 2 + 0.55, A[1] + 0.85, 0); g.add(o.et); return o;
      },
      actualizar(o, r) { const N = Math.min(185, 45 + 46 * Math.log2(1 + r.Ct * 1000)); r.a.forEach((x, i) => o.q[i].meta(x * N + (x > 0.004 ? 1 : 0))); o.fl[0].visible = r.veces > 1.15; o.fl[1].visible = r.veces < 0.87; o.et.visible = o.fl[0].visible || o.fl[1].visible; },
      animar(o, t, dt) { o.q.forEach((e) => e.mover(dt)); o.aire.mover(dt); const y = 1.85 + Math.sin(t * 2.4) * 0.1; o.fl.forEach((f) => { f.position.y = y; }); },
    },
  });
})();
