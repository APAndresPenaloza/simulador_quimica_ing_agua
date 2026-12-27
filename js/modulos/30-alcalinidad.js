/* Agua. Alcalinidad: titulación con ácido fuerte, alcalinidad a la fenolftaleína (P) y total (T), relaciones de Standard Methods y especiación exacta. */
(function () {
  const { motor: Q, formato: F } = QUIM, { num, util } = F;
  const fin = (a) => (a <= 30 ? 4.9 : a <= 150 ? 4.9 - (0.3 * (a - 30)) / 120 : a <= 500 ? 4.6 - (0.3 * (a - 150)) / 350 : 4.3); // Standard Methods 2320 B
  QUIM.modulo({
    id: 'alcalinidad', sim: 'Alc', grupo: 'agua', orden: 10.5, corto: 'Alcalinidad y titulación', titulo: 'Alcalinidad: titulación, alcalinidad P y T y especies',
    claves: 'alcalinidad fenolftaleína total titulación h2so4 bicarbonato carbonato hidróxido p y t gran punto final',
    idea: 'La alcalinidad es la capacidad del agua para neutralizar ácido. Se mide titulando con ácido fuerte hasta pH 8,3 (alcalinidad a la fenolftaleína, P) y hasta 4,3–4,9 (alcalinidad total, T); de P y T se deducen OH⁻, CO₃²⁻ y HCO₃⁻.',
    controles: [
      { id: 'alc', et: 'Alcalinidad total de la muestra', un: 'mg/L CaCO₃', min: 5, max: 500, paso: 1, ini: 200 },
      { id: 'pH', et: 'pH de la muestra', un: '', min: 4.6, max: 11.5, paso: 0.05, ini: 10 },
      { id: 't', et: 'Temperatura', un: '°C', min: 5, max: 35, paso: 1, ini: 25 },
      { id: 'sdt', et: 'Sólidos disueltos totales', un: 'mg/L', min: 0, max: 2000, paso: 10, ini: 300, ayuda: 'Para la fuerza iónica y los coeficientes de actividad.' },
      { id: 'Va', et: 'Volumen de muestra titulado', un: 'mL', min: 25, max: 200, paso: 5, ini: 100 },
      { id: 'N', et: 'Normalidad del ácido (H₂SO₄ o HCl)', un: 'eq/L', min: 0.005, max: 0.1, paso: 0.005, ini: 0.02 },
    ],
    escenarios: [['Agua con carbonato (pH 10)', { alc: 200, pH: 10 }], ['Pozo bicarbonatado (pH 7,5)', { alc: 150, pH: 7.5 }], ['Agua ablandada con cal (pH 11)', { alc: 120, pH: 11, sdt: 400 }], ['Río blando de montaña', { alc: 25, pH: 7.2, sdt: 60, Va: 200 }], ['Laguna de oxidación al mediodía', { alc: 180, pH: 9.6, t: 30 }], ['Ácido 0,1 N: pocos mililitros', { alc: 200, pH: 8.6, N: 0.1 }]],
    calcular(p) {
      const I = Q.fuerzaIonicaSDT(Math.max(1, p.sdt)), tit = Q.titulacionAlcalinidad({ alc: p.alc, pH: p.pH, t: p.t, Va: p.Va, N: p.N, I }), ex = Q.especiesAlcalinidad(p.alc, p.pH, p.t, I), sm = Q.relacionesPT(tit.P, tit.T);
      const pf = fin(p.alc), vf = Q.biseccion((v) => tit.pHv(v) - pf, 0, tit.vEq * 1.6 + 1, 80);
      return { I, tit, ex, sm, pf, vf, Tf: (p.N * vf * 50043.5) / p.Va, CO2: ex.CO2 * 44010, Ct: ex.Ct * 1000 };
    },
    pH: (r, p) => p.pH,
    resultados: (r, p) => [
      ['Alcalinidad a la fenolftaleína P', r.tit.P, 'mg/L CaCO₃', { principal: 1, d: 1 }], ['Alcalinidad total T (hasta pH 4,5)', r.tit.T, 'mg/L CaCO₃', { principal: 1, d: 1 }],
      ['Volumen hasta pH 8,3', r.tit.vP, 'mL', { d: 2 }], ['Volumen hasta pH 4,5', r.tit.v45, 'mL', { d: 2 }], ['Punto de equivalencia real', r.tit.vEq, 'mL', { d: 2, nota: `pH ${num(r.tit.pHeq, 2)} en ese punto` }],
      ['pH final recomendado (Standard Methods)', r.pf, '', { d: 2, nota: `daría T = ${num(r.Tf, 1)} mg/L` }],
      ['OH⁻ (relaciones P-T | exacto)', `${num(r.sm.OH, 1)} | ${num(r.ex.OH, 1)}`, 'mg/L CaCO₃'], ['CO₃²⁻ (relaciones P-T | exacto)', `${num(r.sm.CO3, 1)} | ${num(r.ex.CO3, 1)}`, 'mg/L CaCO₃'], ['HCO₃⁻ (relaciones P-T | exacto)', `${num(r.sm.HCO3, 1)} | ${num(r.ex.HCO3, 1)}`, 'mg/L CaCO₃'],
      ['CO₂ libre', r.CO2, 'mg/L', { d: r.CO2 < 1 ? 3 : 1 }], ['Carbono inorgánico total', r.Ct, 'mmol/L', { d: 3 }], ['Fuerza iónica', r.I, 'mol/L'],
    ],
    revision: (r, p) => [
      { ok: null, t: `Caso ${r.sm.caso} de la tabla 2320:I de Standard Methods: ${r.sm.caso === 'P = 0' ? 'toda la alcalinidad es bicarbonato.' : r.sm.caso === 'P < T/2' ? 'hay carbonato y bicarbonato.' : r.sm.caso === 'P = T/2' ? 'solo carbonato.' : r.sm.caso === 'P > T/2' ? 'hidróxido y carbonato.' : 'solo hidróxido.'}` },
      { ok: Math.abs(r.sm.CO3 - r.ex.CO3) < 0.05 * p.alc + 2, t: Math.abs(r.sm.CO3 - r.ex.CO3) < 0.05 * p.alc + 2 ? 'Las relaciones de P y T coinciden con la especiación exacta a menos del 5 %.' : `Las relaciones de P y T se apartan de la especiación exacta (CO₃²⁻ ${num(r.sm.CO3, 0)} frente a ${num(r.ex.CO3, 0)} mg/L): suponen que OH⁻ y HCO₃⁻ no coexisten, lo que falla cerca de pH 10.` },
      { ok: Math.abs(r.tit.T - p.alc) < 0.02 * p.alc + 0.5, t: `Titular hasta pH 4,5 da ${num(r.tit.T, 1)} mg/L frente a ${num(p.alc, 0)} reales: el punto final fijo ${r.tit.T < p.alc ? 'queda un poco antes' : 'queda un poco después'} de la equivalencia (pH ${num(r.tit.pHeq, 2)}).` },
    ],
    viendo: (r, p) => `La bureta entrega ácido ${util(p.N)} N sobre ${p.Va} mL de muestra. ${p.pH > 8.3 ? `Con fenolftaleína la muestra empieza rosada y se decolora a los ${num(r.tit.vP, 2)} mL (pH 8,3).` : 'La muestra tiene pH menor que 8,3: la fenolftaleína queda incolora y P = 0.'} Con el indicador mixto verde de bromocresol y rojo de metilo vira de azul verdoso a rosado cerca de pH ${num(r.pf, 1)}, a los ${num(r.vf, 2)} mL.`,
    ojo: 'La alcalinidad no es el pH: un agua con pH 7,5 puede tener alcalinidad alta (mucho bicarbonato) y otra con pH 9 puede tener muy poca. El pH dice la acidez actual; la alcalinidad, cuánto ácido aguanta antes de que el pH caiga.',
    modelo: (r, p) => [
      { t: 'Definición de alcalinidad', f: 'Alc = [HCO₃⁻] + 2[CO₃²⁻] + [OH⁻] − [H⁺]   (eq/L)', s: `${num(r.ex.HCO3, 1)} + ${num(r.ex.CO3, 1)} + ${num(r.ex.OH, 1)} ≈ <b>${num(p.alc, 1)} mg/L CaCO₃</b>` },
      { t: 'Alcalinidad a partir de la titulación', f: 'Alc = <i>N</i>·<i>V</i><sub>ácido</sub>·50 000 ÷ <i>V</i><sub>muestra</sub>', s: `P = ${util(p.N)} × ${num(r.tit.vP, 2)} × 50 000 ÷ ${p.Va} = <b>${num(r.tit.P, 1)}</b>;  T = ${util(p.N)} × ${num(r.tit.v45, 2)} × 50 000 ÷ ${p.Va} = <b>${num(r.tit.T, 1)} mg/L</b>` },
      { t: 'Curva de titulación (sistema cerrado)', f: 'Alc(<i>v</i>) = (Alc·<i>V</i><sub>a</sub> − <i>N</i>·<i>v</i>) ÷ (<i>V</i><sub>a</sub> + <i>v</i>);   <i>C</i><sub>T</sub>(<i>v</i>) = <i>C</i><sub>T</sub>·<i>V</i><sub>a</sub> ÷ (<i>V</i><sub>a</sub> + <i>v</i>)', s: `Con <i>C</i><sub>T</sub> = ${num(r.Ct, 3)} mmol/L se resuelve el pH de cada punto con las constantes de Plummer y Busenberg y actividades de Davies (I = ${util(r.I)}).` },
    ],
    grafica(r, p) {
      const vm = r.tit.vEq * 1.35 + 0.5, pts = []; for (let i = 0; i <= 90; i++) { const v = (vm * i) / 90; pts.push([v, r.tit.pHv(v)]); }
      return [
        { titulo: `Dos saltos: el de pH 8,3 (CO₃²⁻ → HCO₃⁻) a los ${num(r.tit.vP, 1)} mL y el de la alcalinidad total a los ${num(r.tit.vEq, 1)} mL`, ejeX: { et: 'Ácido agregado', un: 'mL', min: 0, max: vm }, ejeY: { et: 'pH', min: 2, max: 12 }, series: [{ nombre: 'pH', color: 1, puntos: pts }], bandas: [{ y0: 8.2, y1: 10, tono: 'gris', et: 'fenolftaleína', izq: 1 }, { y0: 4.4, y1: 5.4, tono: 'gris', et: 'verde de bromocresol y rojo de metilo', izq: 1 }], refs: [...(r.tit.vP > 0 ? [{ x: r.tit.vP, et: 'P', fila: 0 }] : []), { x: r.tit.vEq, et: 'equivalencia', fila: 1 }], puntos: [{ x: r.vf, y: r.pf, et: `pH ${num(r.pf, 1)}` }] },
        { tipo: 'barras', titulo: 'Especies de la alcalinidad: relaciones de P y T frente a la especiación exacta', cats: ['OH⁻', 'CO₃²⁻', 'HCO₃⁻'], ejeY: { et: 'Alcalinidad', un: 'mg/L CaCO₃', min: 0 }, series: [{ nombre: 'Relaciones P-T', color: 1, valores: [r.sm.OH, r.sm.CO3, r.sm.HCO3] }, { nombre: 'Exacto', color: 3, valores: [r.ex.OH, r.ex.CO3, r.ex.HCO3] }] },
      ];
    },
    niveles: 3,
    reto(z) {
      if (z.nivel === 1) { const Va = z.de([50, 100]), N = 0.02, v = z.paso(2, 25, 0.1), a = (N * v * 50000) / Va; return { q: `Una muestra de ${Va} mL gasta ${num(v, 1)} mL de H₂SO₄ 0,02 N hasta pH 4,5. ¿Cuál es su alcalinidad total?`, r: a, un: 'mg/L CaCO₃', e: `Alc = N·V·50 000 ÷ Vmuestra = 0,02 × ${num(v, 1)} × 50 000 ÷ ${Va} = ${num(a, 1)} mg/L como CaCO₃.` }; }
      if (z.nivel === 2) { const T = z.paso(100, 300, 10), P = z.paso(10, Math.floor(T / 2 / 10) * 10 - 10, 10), h = T - 2 * P; return { q: `Un agua tiene P = ${P} y T = ${T} mg/L como CaCO₃. Según las relaciones de Standard Methods, ¿cuánta alcalinidad de bicarbonato tiene?`, r: h, un: 'mg/L CaCO₃', abs: 0.5, e: `P < T/2: CO₃²⁻ = 2P = ${2 * P} y HCO₃⁻ = T − 2P = ${h} mg/L como CaCO₃ (× 1,22 = ${num(h * 1.2193, 0)} mg/L de HCO₃⁻).` }; }
      const a = z.paso(50, 250, 10), pH = z.paso(6.5, 8, 0.1), c = Q.carbonato(a, pH).CO2 * 44010; return { q: `Un agua de pozo tiene alcalinidad ${a} mg/L como CaCO₃ y pH ${num(pH, 1)} a 25 °C. ¿Cuánto CO₂ libre tiene?`, r: c, un: 'mg/L', tol: 0.03, e: `Casi toda la alcalinidad es HCO₃⁻: [HCO₃⁻] ≈ ${num(a / 50043.5 * 1000, 3)} mmol/L; [CO₂] = [H⁺][HCO₃⁻]/K₁ = ${num(c, 1)} mg/L. Ese CO₂ es el que la aireación quita.` };
    },
    teoria: [
      { t: 'Qué es la alcalinidad', p: ['Es la suma de las bases que pueden aceptar protones al titular hasta el punto de equivalencia del ácido carbónico. En aguas naturales la aportan sobre todo el bicarbonato, el carbonato y el hidróxido; en menor medida silicatos, boratos, fosfatos y bases orgánicas. Se expresa en mg/L de CaCO₃ (50 mg de CaCO₃ por meq) para poder sumar especies de distinta carga.'], ec: 'Alc = [HCO₃⁻] + 2[CO₃²⁻] + [OH⁻] − [H⁺]' },
      { t: 'Alcalinidad P y T', p: ['Titulando con ácido fuerte, a pH 8,3 casi todo el carbonato pasó a bicarbonato: el ácido gastado hasta allí es la alcalinidad a la fenolftaleína P. Hasta el punto de equivalencia del CO₂ (pH 4,3 a 4,9, según cuánto carbono haya) se mide la alcalinidad total T. Standard Methods recomienda el punto final según la alcalinidad esperada, o un pH fijo de 4,5 para trabajo de rutina.'] },
      { t: 'Relaciones de P y T', p: ['Si se supone que OH⁻ y HCO₃⁻ no pueden coexistir en cantidades apreciables, cinco casos reparten T entre las tres especies (tabla 2320:I). Es una aproximación: cerca de pH 10 las tres coexisten y el cálculo con las constantes de equilibrio, que hace este módulo, es más exacto. Con el pH, la alcalinidad y la temperatura se obtiene todo el sistema carbonato.'] },
      { t: 'Por qué importa en tratamiento', p: ['La alcalinidad es la reserva que el agua gasta cuando se le agrega un coagulante ácido: cada mg/L de sulfato de aluminio consume unos 0,5 mg/L de alcalinidad, y si no alcanza hay que agregar cal o soda. También entra en el índice de Langelier (corrosión e incrustación), en la nitrificación (7,14 mg CaCO₃ por mg de N) y en la Resolución 2115, que fija un máximo de 200 mg/L.'] },
    ],
    supuestos: ['Sistema cerrado durante la titulación: el CO₂ que se forma no escapa. En la práctica se agita poco cerca del punto final.', 'Solo el sistema carbonato y el agua aportan alcalinidad; boratos, silicatos y fosfatos se ignoran.', 'Actividades con la ecuación de Davies a partir de los sólidos disueltos; constantes de Plummer y Busenberg (1982).', 'La dilución por el ácido agregado se tiene en cuenta en la curva.'],
    preguntas: [
      ['¿Por qué el punto final de la alcalinidad total depende de cuánta alcalinidad tenga la muestra?', 'Al terminar, el bicarbonato queda como CO₂ disuelto, y ese CO₂ fija el pH. Con más alcalinidad hay más CO₂ y el pH de equivalencia es menor: cerca de 4,9 para 30 mg/L, 4,6 para 150 y 4,3 para 500.'],
      ['Un agua tiene P = T. ¿Qué especie aporta la alcalinidad y qué pH aproximado tiene?', 'Solo OH⁻: todo el ácido se gastó antes de pH 8,3. Con 50 mg/L hay 1 meq/L de hidróxido y el pH es 11.'],
      ['Si la muestra se agita mucho y pierde CO₂ durante la titulación, ¿el punto final se adelanta o se atrasa?', 'Se atrasa. Con menos CO₂ el pH queda más alto y hace falta algo más de ácido para llegar al pH elegido: la alcalinidad sale un poco mayor que la real.'],
      ['Para coagular con 40 mg/L de alumbre un agua con 25 mg/L de alcalinidad, ¿alcanza la alcalinidad? ¿Cuánta cal agregarías?', 'El alumbre gasta 40 × 0,505 = 20 mg/L y quedan 5: es muy poco y el pH cae. Para dejar 30 mg/L de reserva faltan 25, que piden 25 × 0,74 = 18,5 mg/L de Ca(OH)₂.'],
    ],
    quiz: [
      ['La alcalinidad total se titula con ácido hasta un pH', ['cercano a 4,5', 'igual a 7,0', 'cercano a 8,3', 'cercano a 10,3'], 'Ahí todo el HCO₃⁻ se convirtió en CO₂. A 8,3 se termina el CO₃²⁻ y es la alcalinidad P.'],
      ['Si la alcalinidad a la fenolftaleína es cero, la muestra solo tiene', ['HCO₃⁻', 'CO₃²⁻', 'OH⁻', 'CO₂'], 'Su pH ya es menor que 8,3. Es el caso de casi todas las aguas naturales.'],
      ['Para 100 mL de muestra se gastan 12,0 mL de H₂SO₄ 0,02 eq/L. La alcalinidad es', ['120 mg/L', '12 mg/L', '240 mg/L', '60 mg/L'], '12,0 × 0,02 × 50.000 ÷ 100 = 120. Con esos volúmenes, cada mL son 10 mg/L.'],
      ['Con P = 30 y T = 100 mg/L, el carbonato vale, como CaCO₃,', ['60 mg/L', '30 mg/L', '70 mg/L', '100 mg/L'], 'P es menor que la mitad de T: el CO₃²⁻ es 2P y el resto, 40, es HCO₃⁻.'],
      ['¿Qué agua puede neutralizar más ácido?', ['la de pH 7,2 y alcalinidad 250 mg/L', 'la de pH 9,0 y alcalinidad 40 mg/L', 'la de pH 8,5 y alcalinidad 100 mg/L', 'la de pH 10 y alcalinidad 60 mg/L'], 'El pH mide lo que hay en el momento; la alcalinidad, cuánto ácido aguanta.'],
    ],
    resuelto: () => { const f = (v) => (v * 0.02 * 50043) / 100, P = f(2.4), T = f(15.6), r = Q.relacionesPT(P, T); return { q: 'Una muestra de 100 mL gasta 2,4 mL de H₂SO₄ 0,0200 eq/L hasta pH 8,3 y 15,6 mL en total hasta pH 4,5. Halla las alcalinidades P y T, y las especies.', pasos: [
      ['Alcalinidad P', '', `2,4 × 0,0200 × 50.043 ÷ 100 = ${num(P, 0)} mg/L`], ['Alcalinidad T', '', `15,6 × 0,0200 × 50.043 ÷ 100 = ${num(T, 0)} mg/L`], ['Comparar', `P es menor que la mitad de T: hay carbonato y bicarbonato, sin hidróxido.`], ['Carbonato', 'Hasta pH 8,3 solo se tituló su mitad.', `2P = ${num(r.CO3, 0)} mg/L como CaCO₃ → × 0,600 = ${num((r.CO3 * 60.009) / 100.087, 0)} mg/L de CO₃²⁻`], ['Bicarbonato', '', `T − 2P = ${num(r.HCO3, 0)} mg/L como CaCO₃ → × 1,219 = ${num((r.HCO3 * 61.017) / 50.043, 0)} mg/L de HCO₃⁻`],
    ], r: `P = ${num(P, 0)} y T = ${num(T, 0)} mg/L; ${num((r.CO3 * 60.009) / 100.087, 0)} mg/L de CO₃²⁻ y ${num((r.HCO3 * 61.017) / 50.043, 0)} mg/L de HCO₃⁻.` }; },
    practica: {
      titulo: 'Alcalinidad de un agua natural', objetivo: 'Medir las alcalinidades a la fenolftaleína y total de dos aguas, y deducir qué especies las aportan.',
      materiales: ['H₂SO₄ 0,0200 eq/L normalizado', 'pH-metro calibrado, o fenolftaleína y verde de bromocresol con rojo de metilo', 'Bureta de 25 mL y erlenmeyer de 250 mL', 'Muestra de pozo o río y muestra de la llave', 'Tiosulfato, si la muestra tiene cloro'],
      seguridad: ['El ácido diluido irrita los ojos: usa gafas.', 'No filtres ni agites la muestra: pierde CO₂.', 'Los residuos van al desagüe con agua.'],
      pasos: ['Toma la muestra llenando el frasco hasta el borde y analízala el mismo día.', 'Mide 100 mL, agrega una gota de tiosulfato si hay cloro, y anota el pH.', 'Si el pH pasa de 8,3, agrega fenolftaleína y titula hasta que desaparezca el rosado: ese volumen es V_P.', 'Sigue con el segundo indicador, o con el pH-metro, hasta pH 4,5. El volumen total es V_T.', 'Haz tres repeticiones de cada muestra.'],
      registro: { cols: ['Muestra', 'pH inicial', 'V_P (mL)', 'V_T (mL)'], filas: [['Pozo, 1'], ['Pozo, 2'], ['Pozo, 3'], ['Llave, 1'], ['Llave, 2'], ['Llave, 3']] },
      calculo: { campos: [['V', 'Volumen de muestra', 'mL', 100], ['N', 'Normalidad del ácido', 'eq/L', 0.02], ['p', 'Volumen hasta pH 8,3', 'mL', 0], ['t', 'Volumen total hasta pH 4,5', 'mL', 15.2]], formula: 'Alc = <i>V</i><sub>ácido</sub>·<i>N</i>·50.043/<i>V</i><sub>muestra</sub>', f(v) { if (!(v.V > 0) || v.p > v.t || v.p < 0) throw new Error('El volumen total debe ser mayor o igual que el de la fenolftaleína.'); const P = (v.p * v.N * 50043) / v.V, T = (v.t * v.N * 50043) / v.V, r = Q.relacionesPT(P, T); return [['Alcalinidad a la fenolftaleína', P, 'mg/L CaCO₃', { d: 1 }], ['Alcalinidad total', T, 'mg/L CaCO₃', { principal: 1, d: 1 }], ['OH⁻', r.OH, 'mg/L CaCO₃', { d: 1 }], ['CO₃²⁻', r.CO3, 'mg/L CaCO₃', { d: 1 }], ['HCO₃⁻', r.HCO3, 'mg/L CaCO₃', { d: 1 }]]; } },
      analisis: ['¿Cuál de las dos aguas aguanta más coagulante sin que el pH baje demasiado?', 'Compara la alcalinidad con la dureza. ¿Hay dureza permanente?', '¿Qué especies además de las del carbonato pueden aportar alcalinidad?'],
      errores: ['Dejar la muestra destapada desde el día anterior.', 'Tomar el mismo punto final para aguas con alcalinidades muy distintas.'], fuentes: ['standard', 'sawyer'],
    },
    fuentes: ['standard', 'snoeyink', 'benjamin', 'sawyer', 'plummer', 'romeroCalidad'],
    escena: {
      cam: { az: 0.36, pol: 1.3, dist: 14, y: 3.2, ancho: 6.8 },
      crear(T3, g) { const o = { T: T3, g, k: T3.titulador(g, { cap: 50, medidor: 'pH-metro' }) }; g.position.x = -0.6; o.et = T3.etiqueta('', { alto: 0.36, fondo: true }); o.et.position.set(2.2, 5.1, 0); g.add(o.et); return o; },
      actualizar(o, r, p) { const rosa = p.pH > 8.3 ? Math.min(1, (p.pH - 8.3) / 1.5) : 0, { v, b, m } = o.k; v.tinte(rosa > 0 ? QUIM.mezcla('#E9E2EE', '#D63384', rosa) : '#3FA7B5', rosa > 0 ? 0.6 : 0.5).nivel(0.45); b.volumen(Math.min(50, r.vf)); m.texto(num(p.pH, 2), 'pH'); o.et.texto(`${num(r.vf, 2)} mL hasta pH ${num(r.pf, 1)}`); },
      animar(o, t) { o.k.animar(t); },
    },
  });
})();
