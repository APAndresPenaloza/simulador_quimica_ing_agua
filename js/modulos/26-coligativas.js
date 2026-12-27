/* Unidad 5. Propiedades coligativas: presión de vapor (Raoult), ascenso ebulloscópico, descenso crioscópico y presión osmótica. */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM, { num, util } = F, T = (f) => Q.formulaTexto(f);
  QUIM.modulo({
    id: 'coligativas', sim: 'ΔT', grupo: 'general', unidad: 'U5', comp: 1, orden: 7.5, corto: 'Propiedades coligativas', titulo: 'Propiedades coligativas: presión de vapor, ebullición, congelación y ósmosis',
    claves: 'crioscopía ebulloscopía presión osmótica raoult van’t hoff congelación ebullición presión de vapor anticongelante',
    idea: 'Las propiedades coligativas dependen del número de partículas de soluto, no de su identidad: todas salen de que el soluto baja el potencial químico del disolvente.',
    controles: [
      { id: 'sv', et: 'Disolvente', tipo: 'lista', ini: 'agua', ops: Object.entries(D.SOLVENTES).map(([k, v]) => [k, `${v.nombre} (Kf ${num(v.Kf, 2)}, Kb ${num(v.Kb, 2)} °C·kg/mol)`]) },
      { id: 'so', et: 'Soluto', tipo: 'lista', ini: 'glicol', ops: Object.entries(D.SOLUTOS_COL).map(([k, v]) => [k, `${v.nombre}, ${F.plano(Q.formulaHTML(v.f)).replace(/<[^>]+>/g, '')} (i ideal = ${v.i})`]) },
      { id: 'gs', et: 'Masa de soluto', un: 'g', min: 0.1, max: 800, log: true, ini: 651 },
      { id: 'gd', et: 'Masa de disolvente', un: 'g', min: 10, max: 5000, paso: 5, ini: 2505 },
      { id: 'real', et: 'Usar el factor de van ’t Hoff medido (solo en agua)', tipo: 'si', ini: false },
      { id: 't', et: 'Temperatura para la presión osmótica y la de vapor', un: '°C', min: 0, max: 80, paso: 1, ini: 25 },
    ],
    escenarios: [['Anticongelante: etilenglicol', { sv: 'agua', so: 'glicol', gs: 651, gd: 2505 }], ['Sal en las carreteras', { sv: 'agua', so: 'NaCl', gs: 100, gd: 1000, real: true }], ['Suero fisiológico (0,9 %)', { sv: 'agua', so: 'NaCl', gs: 9, gd: 991, t: 37, real: true }], ['Masa molar en benceno', { sv: 'benceno', so: 'urea', gs: 2, gd: 100 }], ['Alcanfor no: ciclohexano, gran Kf', { sv: 'ciclohexano', so: 'glucosa', gs: 5, gd: 100 }], ['Agua de mar diluida', { sv: 'agua', so: 'MgCl2', gs: 20, gd: 1000, real: true }]],
    calcular(p) {
      if (p.sv !== 'agua' && ['NaCl', 'MgSO4', 'MgCl2', 'FeCl3'].includes(p.so)) throw new Error('Las sales iónicas casi no se disuelven en ese disolvente orgánico: elige un soluto molecular.');
      const r = Q.coligativas({ solvente: p.sv, soluto: p.so, gSoluto: p.gs, gSolvente: p.gd, real: p.real, t: p.t });
      const Pv = r.P0 !== null ? r.P0 * r.x1 : null, Kb0 = p.sv === 'agua' ? Q.constanteColigativa(100, 18.015, r.sv.dHvap) : null, Kf0 = p.sv === 'agua' ? Q.constanteColigativa(0, 18.015, r.sv.dHfus) : null;
      return { ...r, Pv, Kb0, Kf0, Mcal: Q.masaMolarCrioscopia(p.gs, p.gd, r.dTf, r.sv.Kf, r.i), h: (r.pi * 101325) / (997 * 9.80665) };
    },
    resultados: (r) => [
      ['Descenso del punto de congelación', r.dTf, '°C', { principal: 1, d: 2, nota: `se congela a ${num(r.Tf, 2)} °C` }], ['Ascenso del punto de ebullición', r.dTb, '°C', { principal: 1, d: 2, nota: `hierve a ${num(r.Tb, 2)} °C` }],
      ['Molalidad', r.m, 'mol/kg', { d: 3 }], ['Factor de van ’t Hoff usado', r.i, '', { d: 1 }], ['Masa molar del soluto', r.M, 'g/mol', { d: 2 }], ['Presión osmótica', r.pi, 'atm', { d: r.pi < 10 ? 3 : 1, nota: `columna de agua de ${num(r.h, r.h < 10 ? 2 : 0)} m` }],
      ['Fracción molar del disolvente', r.x1, '', { d: 4 }], ...(r.Pv !== null ? [['Presión de vapor del agua (pura → disolución)', `${num(r.P0, 3)} → ${num(r.Pv, 3)}`, 'kPa']] : []),
      ...(r.Kb0 ? [['Kb y Kf teóricos del agua (R·T²·M/ΔH)', `${num(r.Kb0, 3)} y ${num(r.Kf0, 3)}`, '°C·kg/mol', { nota: 'tabla: 0,52 y 1,86' }]] : []),
    ],
    revision: (r, p) => [
      { ok: r.m <= 1 ? true : null, t: r.m <= 1 ? `Molalidad ${num(r.m, 2)} mol/kg: disolución diluida, las fórmulas lineales funcionan bien.` : `Molalidad ${num(r.m, 2)} mol/kg: a esta concentración la disolución ya no es ideal y el efecto real difiere de la fórmula lineal.` },
      ...(p.real && p.sv !== 'agua' ? [{ ok: null, t: 'Los factores de van ’t Hoff medidos son de disoluciones acuosas; en este disolvente se usa el ideal.' }] : []),
      ...(r.so.i > 1 ? [{ ok: null, t: p.real ? `Con i medido (${num(r.so.im, 1)}) en lugar del ideal (${r.so.i}): los pares iónicos reducen el número efectivo de partículas.` : `Se usa i ideal = ${r.so.i}; en la realidad los iones se asocian y el efecto es algo menor (medido: ${num(r.so.im, 1)} a 0,05 m).` }] : []),
      ...(r.Tf < r.sv.Tf - 15 && p.sv === 'agua' ? [{ ok: null, t: 'Un descenso tan grande ya está cerca de la solubilidad del soluto o del punto eutéctico: no se puede bajar más sin límite.' }] : []),
    ],
    viendo: (r) => `A la izquierda hay ${r.sv.nombre} puro y a la derecha la disolución; los separa una membrana que deja pasar solo el disolvente. El disolvente entra hacia la disolución hasta que la columna sube lo equivalente a ${num(r.pi, r.pi < 10 ? 2 : 0)} atm de presión osmótica.`,
    ojo: 'La molalidad usa kilogramos de disolvente, no litros de disolución. Y en un electrolito hay que contar partículas: 1 mol de NaCl da casi 2 mol de iones, así que baja el punto de congelación casi el doble que 1 mol de azúcar.',
    modelo: (r, p) => [
      { t: 'Molalidad y partículas', f: '<i>m</i> = <i>n</i><sub>soluto</sub> ÷ kg de disolvente', s: `(${util(p.gs)} ÷ ${num(r.M, 2)}) ÷ ${num(p.gd / 1000, 3)} = <b>${num(r.m, 3)} mol/kg</b>; partículas: ${num(r.i, 1)} × ${num(r.m, 3)}` },
      { t: 'Crioscopía y ebulloscopía', f: 'Δ<i>T</i><sub>f</sub> = <i>i</i>·<i>K</i><sub>f</sub>·<i>m</i>;   Δ<i>T</i><sub>b</sub> = <i>i</i>·<i>K</i><sub>b</sub>·<i>m</i>', s: `${num(r.i, 1)} × ${num(r.sv.Kf, 2)} × ${num(r.m, 3)} = <b>${num(r.dTf, 2)} °C</b>;  ${num(r.i, 1)} × ${num(r.sv.Kb, 2)} × ${num(r.m, 3)} = <b>${num(r.dTb, 2)} °C</b>` },
      { t: 'Presión osmótica (van ’t Hoff)', f: 'π = <i>i</i>·<i>M</i>·<i>R</i>·<i>T</i>', s: `${num(r.i, 1)} × ${num(r.molar, 4)} × 0,082057 × ${num(p.t + 273.15, 2)} = <b>${num(r.pi, 3)} atm</b>` },
      { t: 'Ley de Raoult', f: '<i>P</i> = <i>x</i><sub>disolvente</sub>·<i>P</i>°', s: r.Pv !== null ? `${num(r.x1, 4)} × ${num(r.P0, 3)} kPa = <b>${num(r.Pv, 3)} kPa</b>` : `<i>x</i><sub>disolvente</sub> = ${num(r.x1, 4)}` },
    ],
    grafica(r, p) {
      const mm = Math.max(1, r.m * 1.6), l = (K) => [[0, 0], [mm, r.i * K * mm]];
      const g1 = { titulo: 'Los dos efectos crecen en línea recta con la molalidad; el de congelación es mayor porque Kf > Kb', ejeX: { et: 'Molalidad', un: 'mol/kg', min: 0, max: mm }, ejeY: { et: 'Cambio de temperatura', un: '°C', min: 0 }, series: [{ nombre: 'Descenso crioscópico', color: 1, puntos: l(r.sv.Kf) }, { nombre: 'Ascenso ebulloscópico', color: 2, puntos: l(r.sv.Kb) }], puntos: [{ x: r.m, y: r.dTf, et: `${num(r.dTf, 2)} °C` }, { x: r.m, y: r.dTb }] };
      if (p.sv !== 'agua') return g1;
      const pv = []; for (let t = 60; t <= 110; t += 1) pv.push([t, Q.presionVapor(t)]); const ps = pv.map(([t, v]) => [t, v * r.x1]);
      return [g1, { titulo: `La disolución necesita más temperatura para que su vapor llegue a 1 atm: hierve a ${num(r.Tb, 1)} °C`, ejeX: { et: 'Temperatura', un: '°C', min: 60, max: 110 }, ejeY: { et: 'Presión de vapor', un: 'kPa', min: 0 }, series: [{ nombre: 'Agua pura', color: 1, puntos: pv }, { nombre: 'Disolución (Raoult)', color: 2, puntos: ps }], refs: [{ y: 101.325, et: '1 atm', izq: 1 }] }];
    },
    niveles: 3,
    reto(z) {
      if (z.nivel === 1) { const m = z.paso(0.1, 2, 0.1); return { q: `¿Cuánto baja el punto de congelación del agua una disolución ${num(m, 1)} m de urea (no electrolito)? Kf = 1,86 °C·kg/mol.`, r: 1.86 * m, un: '°C', e: `ΔTf = Kf·m = 1,86 × ${num(m, 1)} = ${num(1.86 * m, 2)} °C.` }; }
      if (z.nivel === 2) { const c = z.paso(0.05, 0.5, 0.05), t = z.de([20, 25, 37]), pi = 2 * c * 0.082057 * (t + 273.15); return { q: `¿Qué presión osmótica tiene una disolución de NaCl ${num(c, 2)} M a ${t} °C, si se disocia por completo?`, r: pi, un: 'atm', e: `π = i·M·R·T = 2 × ${num(c, 2)} × 0,082057 × ${num(t + 273.15, 2)} = ${num(pi, 2)} atm.` }; }
      const s = z.de(['glucosa', 'urea', 'sacarosa']), M = Q.masaMolar(D.SOLUTOS_COL[s].f), g = z.paso(1, 10, 0.5), kg = z.paso(0.05, 0.5, 0.05), dT = (5.12 * (g / M)) / kg; return { q: `${num(g, 1)} g de un soluto molecular en ${num(kg * 1000, 0)} g de benceno bajan su punto de congelación ${num(dT, 3)} °C. Con Kf = 5,12 °C·kg/mol, ¿cuál es su masa molar?`, r: M, un: 'g/mol', tol: 0.01, e: `M = Kf·g ÷ (ΔTf·kg) = 5,12 × ${num(g, 1)} ÷ (${num(dT, 3)} × ${num(kg, 2)}) = ${num(M, 1)} g/mol (${D.SOLUTOS_COL[s].nombre}).` };
    },
    teoria: [
      { t: 'Por qué el soluto cambia las propiedades del disolvente', p: ['Un soluto no volátil diluye al disolvente y baja su potencial químico en la fase líquida, mientras el del sólido puro y el del vapor no cambian. Para volver al equilibrio hay que bajar la temperatura de congelación, subir la de ebullición o aplicar presión sobre la disolución. En disoluciones diluidas los tres efectos son proporcionales a la fracción de partículas de soluto.'] },
      { t: 'Ley de Raoult', p: ['La presión de vapor del disolvente sobre una disolución ideal es su fracción molar por la presión de vapor del disolvente puro. El descenso relativo de la presión de vapor es igual a la fracción molar del soluto.'], ec: '<i>P</i><sub>1</sub> = <i>x</i><sub>1</sub>·<i>P</i>°<sub>1</sub>;   Δ<i>P</i>/<i>P</i>° = <i>x</i><sub>2</sub>' },
      { t: 'Constantes ebulloscópica y crioscópica', p: ['Combinando Raoult con la ecuación de Clausius-Clapeyron se obtiene que el cambio de temperatura es proporcional a la molalidad. Las constantes dependen solo del disolvente: K = R·T²·M ÷ ΔH, con la temperatura de cambio de fase y la entalpía de vaporización o de fusión. Por eso Kf del agua (1,86) es mayor que Kb (0,51): la entalpía de fusión es mucho menor.'], ec: 'Δ<i>T</i> = <i>i</i>·<i>K</i>·<i>m</i>,   <i>K</i> = <i>RT</i>²<i>M</i>/Δ<i>H</i>' },
      { t: 'Presión osmótica', p: ['Si una membrana semipermeable separa el disolvente puro de la disolución, el disolvente pasa hacia la disolución. La presión que hay que aplicar para detener ese flujo es la presión osmótica; para disoluciones diluidas sigue la ecuación de van ’t Hoff, análoga a la del gas ideal. Es enorme: el agua de mar tiene unas 27 atm, y la ósmosis inversa la desala aplicando una presión mayor.'], ec: 'π = <i>i</i>·<i>M</i>·<i>R</i>·<i>T</i>' },
      { t: 'Electrolitos y factor de van ’t Hoff', p: ['Un electrolito fuerte se disocia en iones, y cada ion cuenta como partícula: i ideal es el número de iones por fórmula. En la práctica i es algo menor porque los iones de carga opuesta se asocian en pares, sobre todo con cargas dobles: el MgSO₄ 0,05 m tiene i = 1,3 en lugar de 2.'] },
    ],
    supuestos: ['Disoluciones ideales y diluidas: las fórmulas son lineales en la molalidad y pierden exactitud por encima de 1 mol/kg.', 'Soluto no volátil que no entra en el sólido que se congela.', 'Los factores de van ’t Hoff medidos son de disoluciones 0,050 m (Chang); a otra concentración cambian.', 'La molaridad para la presión osmótica se estima con el volumen del disolvente más el del soluto con densidad 1,5 g/mL.', 'La presión de vapor del agua sale de la ecuación de Antoine del laboratorio; para los otros disolventes solo se da la fracción molar.'],
    preguntas: [
      ['¿Por qué se echa sal y no azúcar a las carreteras con hielo, si las dos bajan el punto de congelación?', 'Por mol, la sal da dos partículas y el azúcar una; por gramo la diferencia es mayor, porque el NaCl pesa 58 g/mol y la sacarosa, 342. Un kilogramo de sal baja la temperatura casi 12 veces más que uno de azúcar.'],
      ['Calcula la presión osmótica de la sangre (unos 0,30 osmol/L a 37 °C) y explica por qué el suero se prepara al 0,9 % de NaCl.', '<i>π</i> = 0,30 × 0,08314 × 310 = 7,7 bar. El NaCl al 0,9 % tiene 9 ÷ 58,44 = 0,154 mol/L, es decir, 0,308 osmol/L: la misma presión. Con agua pura los glóbulos rojos se hincharían hasta romperse, y con más sal se arrugarían.'],
      ['Con la gráfica de presión de vapor, explica por qué el ascenso ebulloscópico es pequeño comparado con el descenso crioscópico.', 'Cerca de 100 °C la curva de vapor es muy empinada (3,6 kPa por grado) y una baja pequeña de presión se recupera con pocas décimas. En números, K = RT²M/ΔH, y fundir pide casi siete veces menos calor que vaporizar: 1,86 frente a 0,52 °C·kg/mol.'],
      ['¿Por qué el ciclohexano es mejor disolvente que el agua para medir masas molares por crioscopía?', 'Su constante es 20 °C·kg/mol, frente a 1,86. El mismo soluto baja la temperatura once veces más, y el error del termómetro pesa menos.'],
    ],
    quiz: [
      ['Todas son 0,1 mol/kg. ¿Cuál se congela a menor temperatura?', ['CaCl₂', 'NaCl', 'sacarosa', 'urea'], 'Da tres partículas por fórmula; el NaCl, dos, y las otras, una.'],
      ['Las propiedades coligativas dependen', ['del número de partículas disueltas', 'del tamaño de cada partícula', 'del color del soluto', 'de si el soluto es orgánico'], 'Un mol de iones Na⁺ y uno de moléculas de urea tienen el mismo efecto.'],
      ['Una membrana semipermeable separa agua pura de agua salada. El agua pasa', ['hacia el lado salado', 'hacia el lado puro', 'por igual en los dos sentidos', 'solo si se aplica presión'], 'Va de donde su potencial químico es mayor a donde es menor. Para invertirla hay que superar la presión osmótica.'],
      ['Una solución de glucosa 0,5 mol/kg hierve, a 1 atm, a', ['100,26 °C', '100,52 °C', '99,74 °C', '100,93 °C'], '0,52 × 0,5 = 0,26 °C por encima del agua pura.'],
      ['El factor de van ’t Hoff medido del NaCl 0,1 mol/kg es 1,87 y no 2 porque', ['parte de los iones se atraen y se mueven juntos', 'la sal no se disuelve por completo', 'parte del agua se evapora al medir', 'el ion sodio se hidroliza en el agua'], 'Cada ion se rodea de iones contrarios. El efecto crece con la concentración y con la carga.'],
    ],
    resuelto: () => { const m = (6.6 - 1.92) / 20, n = m * 0.05, M = 1.5 / n; return { q: 'Se disuelven 1,50 g de un compuesto apolar en 50,0 g de ciclohexano (congela a 6,60 °C; <i>K</i><sub>f</sub> = 20,0 °C·kg/mol). La solución congela a 1,92 °C. Halla la masa molar.', pasos: [
      ['Descenso', '', 'Δ<i>T</i> = 6,60 − 1,92 = 4,68 °C'], ['Molalidad', 'El compuesto no se ioniza: <i>i</i> = 1.', `<i>m</i> = 4,68 ÷ 20,0 = ${num(m, 3)} mol/kg`], ['Moles en 50,0 g de disolvente', '', `${num(m, 3)} × 0,0500 = ${num(n, 4)} mol`], ['Masa molar', '', `1,50 ÷ ${num(n, 4)} = ${num(M, 0)} g/mol`],
    ], r: `${num(M, 0)} g/mol, la del naftaleno (C₁₀H₈). Con agua el descenso habría sido de solo 0,44 °C, y además no se disuelve en ella.` }; },
    fuentes: ['chang', 'brown', 'atkins', 'petrucci'],
    escena: {
      cam: { az: 0.2, pol: 1.25, dist: 10.6, y: 2.4 },
      crear(T3, g) {
        const o = { T: T3, g }, r = 0.55, x = 1.2, V = { op: 0.17, rug: 0.05, lado: 2 }, bo = { op: 0.7, rug: 0.08 };
        [-x, x].forEach((px) => { const c = T3.cilindro(r, r, 4.2, '#DDF3F7', { ...V, abierto: true }); c.position.set(px, 2.75, 0); c.renderOrder = 4; const b = T3.aro(r, 0.022, '#EAF8FA', bo); b.rotation.x = Math.PI / 2; b.position.set(px, 4.85, 0); g.add(c, b); });
        const cu = T3.barra([-x - 0.1, 0.65, 0], [x + 0.1, 0.65, 0], r, '#DDF3F7', V); cu.renderOrder = 4; g.add(cu, T3.sombra(2.8)); [-x, x].forEach((px) => { const p = T3.placa(0.7, 0.14, 1.3, '#8FA0A8', { rug: 0.4, met: 0.3 }); p.position.set(px, 0.07, 0); g.add(p); });
        [-0.08, 0.08].forEach((d) => { const b = T3.cilindro(0.74, 0.74, 0.07, '#8FA0A8', { met: 0.75, rug: 0.35 }); b.rotation.z = Math.PI / 2; b.position.set(d, 0.65, 0); g.add(b); }); const mem = T3.cilindro(0.56, 0.56, 0.05, '#F2CF3B', { rug: 0.7, op: 0.9 }); mem.rotation.z = Math.PI / 2; mem.position.set(0, 0.65, 0); g.add(mem);
        const L = { op: 0.5, propio: true, rug: 0.08, acabado: 'liquido' }; o.izq = T3.cilindro(r * 0.93, r * 0.93, 1, '#7CC9E4', L); o.der = T3.cilindro(r * 0.93, r * 0.93, 1, '#7CC9E4', L); o.fondo = T3.barra([-x, 0.65, 0], [x, 0.65, 0], r * 0.93, '#7CC9E4', { op: 0.5, rug: 0.08 }); [o.izq, o.der, o.fondo].forEach((m) => { m.renderOrder = 2; }); g.add(o.izq, o.der, o.fondo);
        o.en = T3.enjambre({ n: 120, r: 0.05, color: '#E5484D', cil: { r: 0.48, h: 2 }, y0: 0.65, vel: 0.6 }); o.en.obj.position.x = x; g.add(o.en.obj); o.l1 = T3.barra([-x - 0.9, 0, 0], [x + 1.7, 0, 0], 0.01, '#FFFFFF', { emis: 0.4 }); o.l2 = T3.barra([x + 0.6, 0, 0], [x + 1.7, 0, 0], 0.01, '#FFFFFF', { emis: 0.4 }); o.cota = new THREE.Group(); g.add(o.l1, o.l2, o.cota);
        o.et = T3.etiqueta('', { alto: 0.4, fondo: true }); g.add(o.et); return o;
      },
      actualizar(o, r) { const dh = Math.min(2.2, 0.35 + Math.log10(1 + r.pi) * 0.9); o.hi = 2.55 - dh / 2; o.hd = 2.55 + dh / 2; o.en.meta(Math.min(120, 15 + r.m * r.i * 30)); o.et.texto(`π = ${num(r.pi, r.pi < 10 ? 2 : 0)} atm`); },
      animar(o, t, dt) {
        o.a = (o.a || 2.55) + ((o.hi || 2.55) - (o.a || 2.55)) * Math.min(1, dt * 2); o.b = (o.b || 2.55) + ((o.hd || 2.55) - (o.b || 2.55)) * Math.min(1, dt * 2);
        const s = (m, h, x) => { const a = h - 0.65; m.scale.y = a; m.position.set(x, 0.65 + a / 2, 0); }; s(o.izq, o.a, -1.2); s(o.der, o.b, 1.2); o.en.alto(Math.max(0.5, o.b - 0.7)); o.en.mover(dt); o.l1.position.y = o.a; o.l2.position.y = o.b; o.et.position.set(3.35, (o.a + o.b) / 2, 0);
      },
    },
  });
})();
