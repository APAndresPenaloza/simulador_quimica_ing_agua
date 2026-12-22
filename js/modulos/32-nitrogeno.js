/* Agua. Nitrógeno: equilibrio amonio-amoníaco, nitrificación y desnitrificación, demanda de oxígeno y alcalinidad, y límites de nitrato y nitrito. */
(function () {
  const { motor: Q, formato: F } = QUIM, { num, util } = F, FN = Q.FACTOR_N, NI = Q.NITRO;
  QUIM.modulo({
    id: 'nitrogeno', grupo: 'agua', orden: 13.5, corto: 'Nitrógeno', titulo: 'Nitrógeno en el agua: amoníaco, nitrificación y nitratos',
    idea: 'El nitrógeno pasa por varios estados de oxidación en el agua: el amonio (−3) se nitrifica a nitrito y nitrato (+5) consumiendo oxígeno y alcalinidad, y la fracción tóxica de amoníaco libre depende del pH y la temperatura.',
    controles: [
      { id: 'NT', et: 'Nitrógeno amoniacal total', un: 'mg/L N', min: 0.1, max: 60, log: true, ini: 25 },
      { id: 'pH', et: 'pH', un: '', min: 6, max: 11, paso: 0.05, ini: 7.5 },
      { id: 't', et: 'Temperatura', un: '°C', min: 0, max: 35, paso: 0.5, ini: 20 },
      { id: 'alc', et: 'Alcalinidad disponible', un: 'mg/L CaCO₃', min: 0, max: 500, paso: 5, ini: 220 },
      { id: 'NO3', et: 'Nitrato presente', un: 'mg/L NO₃⁻', min: 0, max: 100, paso: 0.5, ini: 4 },
      { id: 'NO2', et: 'Nitrito presente', un: 'mg/L NO₂⁻', min: 0, max: 5, paso: 0.01, ini: 0.05 },
      { id: 'sint', et: 'Contar la síntesis de biomasa en la nitrificación', tipo: 'si', ini: false },
    ],
    escenarios: [['Agua residual doméstica', { NT: 25, pH: 7.5, t: 20, alc: 220 }], ['Laguna al mediodía: pH 9', { NT: 15, pH: 9, t: 28, alc: 180 }], ['Río frío y neutro', { NT: 0.5, pH: 7, t: 10, alc: 60, NO3: 2 }], ['Pozo agrícola con nitratos', { NT: 0.2, pH: 7.2, t: 24, NO3: 48, NO2: 0.3 }], ['Alcalinidad insuficiente', { NT: 40, pH: 7.2, alc: 150 }], ['Despojo de amoníaco a pH 11', { NT: 30, pH: 11, t: 25 }]],
    calcular(p) {
      const pKa = Q.pKaAmonio(p.t), f = Q.fraccionNH3(p.pH, p.t), nh3N = p.NT * f, nh4N = p.NT - nh3N, kO = p.sint ? NI.O2s : NI.O2, kA = p.sint ? NI.alcs : NI.alc;
      const O2 = kO * p.NT, alcG = kA * p.NT, no3N = p.NO3 / FN['NO3^-'], no2N = p.NO2 / FN['NO2^-'], NO3fin = (no3N + no2N + p.NT * (p.sint ? 0.98 : 1)) * FN['NO3^-'];
      return { pKa, f, nh3N, nh4N, nh3: nh3N * FN.NH3, nh4: nh4N * FN['NH4^+'], O2, alcG, resta: p.alc - alcG, no3N, no2N, NO3fin, cloro: 7.6 * p.NT, dqo: NI.dqo * (no3N + p.NT), recupera: NI.recupera * p.NT };
    },
    pH: (r, p) => p.pH,
    resultados: (r, p) => [
      ['Amoníaco libre (NH₃)', 100 * r.f, '% del total', { principal: 1, d: 2 }], ['NH₃ no ionizado', r.nh3, 'mg/L NH₃', { principal: 1 }],
      ['pKa del NH₄⁺ a esta temperatura', r.pKa, '', { d: 3 }], ['Ion amonio', r.nh4, 'mg/L NH₄⁺', { d: 2 }],
      ['Oxígeno para nitrificar todo el amonio', r.O2, 'mg/L O₂', { d: 1 }], ['Alcalinidad que consume la nitrificación', r.alcG, 'mg/L CaCO₃', { d: 0, nota: r.resta >= 50 ? `quedan ${num(r.resta, 0)} mg/L` : r.resta >= 0 ? `quedan solo ${num(r.resta, 0)} mg/L` : `faltan ${num(-r.resta, 0)} mg/L` }],
      ['Nitrato al terminar la nitrificación', r.NO3fin, 'mg/L NO₃⁻', { d: 1 }], ['Nitrato y nitrito como N', `${num(r.no3N, 2)} y ${num(r.no2N, 3)}`, 'mg/L N'],
      ['Cloro para el punto de quiebre (7,6 : 1)', r.cloro, 'mg/L Cl₂', { d: 0 }], ['DQO para desnitrificar todo el N oxidado', r.dqo, 'mg/L', { d: 0, nota: `se recuperan ${num(r.recupera, 0)} mg/L de alcalinidad` }],
    ],
    revision: (r, p) => [
      { ok: p.NO3 <= 10, t: p.NO3 <= 10 ? `Nitrato: ${num(p.NO3, 1)} mg/L ≤ 10 mg/L de la Resolución 2115.` : `Nitrato: ${num(p.NO3, 1)} mg/L supera los 10 mg/L de la Resolución 2115 (riesgo de metahemoglobinemia en lactantes).` },
      { ok: p.NO2 <= 0.1, t: p.NO2 <= 0.1 ? `Nitrito: ${num(p.NO2, 2)} mg/L ≤ 0,1 mg/L de la norma.` : `Nitrito: ${num(p.NO2, 2)} mg/L supera 0,1 mg/L: indica nitrificación incompleta o contaminación reciente.` },
      { ok: r.resta >= 50, t: r.resta >= 50 ? 'La alcalinidad alcanza para nitrificar y queda una reserva de más de 50 mg/L, que mantiene el pH.' : 'La alcalinidad no deja una reserva de 50 mg/L: el pH caería y la nitrificación se frenaría. Habría que dosificar cal o bicarbonato.' },
      { ok: null, t: `El NH₃ libre es el ${num(100 * r.f, 2)} % del total; cada unidad de pH lo multiplica casi por 10 mientras pH < pKa (${num(r.pKa, 2)}).` },
    ],
    viendo: (r, p) => `En el vaso, las esferas azules son NH₄⁺ disuelto y las amarillas, NH₃ libre: a pH ${num(p.pH, 2)} y ${num(p.t, 0)} °C son el ${num(100 * r.f, 1)} % del total. Las amarillas que suben representan el amoníaco que se escapa al aire; a pH 11 casi todo es NH₃ y se puede despojar con aire.`,
    ojo: 'Hay que fijarse en cómo se expresa el nitrógeno: 10 mg/L de NO₃⁻ son solo 2,26 mg/L de N-NO₃⁻. La Resolución 2115 da el límite como ion nitrato; muchos laboratorios y normas extranjeras lo dan como nitrógeno (10 mg/L N-NO₃⁻ son 44 mg/L de NO₃⁻).',
    modelo: (r, p) => [
      { t: 'Equilibrio amonio-amoníaco', f: 'NH₄⁺ ⇌ NH₃ + H⁺;   <i>f</i><sub>NH₃</sub> = 1 ÷ (1 + 10<sup>p<i>K</i>a − pH</sup>)', s: `p<i>K</i>a = 0,09018 + 2729,92 ÷ ${num(p.t + 273.15, 2)} = ${num(r.pKa, 3)};  <i>f</i> = 1 ÷ (1 + 10<sup>${num(r.pKa - p.pH, 3)}</sup>) = <b>${num(100 * r.f, 2)} %</b>` },
      { t: 'Nitrificación', f: 'NH₄⁺ + 2 O₂ → NO₃⁻ + 2 H⁺ + H₂O', s: `O₂: 2 × 32 ÷ 14 = 4,57 g/g N${p.sint ? ' (4,25 con síntesis)' : ''} → ${num(r.O2, 1)} mg/L;  alcalinidad: 2 × 50 ÷ 14 = 7,14 g CaCO₃/g N${p.sint ? ' (7,07 con síntesis)' : ''} → ${num(r.alcG, 0)} mg/L` },
      { t: 'Desnitrificación', f: 'NO₃⁻ + 5 e⁻ + 6 H⁺ → ½ N₂ + 3 H₂O', s: `DQO = 5 × 8 ÷ 14 = 2,86 g/g N; devuelve la mitad de la alcalinidad: 3,57 g CaCO₃/g N` },
      { t: 'Conversiones', f: 'NO₃⁻ = 4,43 × N-NO₃⁻;   NO₂⁻ = 3,28 × N-NO₂⁻;   NH₃ = 1,22 × N-NH₃', s: `${num(p.NO3, 1)} mg/L NO₃⁻ = ${num(r.no3N, 2)} mg/L N` },
    ],
    grafica(r, p) {
      const curva = (t) => { const o = []; for (let pH = 6; pH <= 11.01; pH += 0.05) o.push([pH, 100 * Q.fraccionNH3(pH, t)]); return o; };
      return [
        { titulo: `La fracción de NH₃ libre crece con el pH y la temperatura: a ${num(p.t, 0)} °C llega al 50 % en pH ${num(r.pKa, 2)}`, ejeX: { et: 'pH', min: 6, max: 11 }, ejeY: { et: 'NH₃ libre', un: '% del total', min: 0, max: 100 }, series: [{ nombre: '10 °C', color: 1, puntos: curva(10) }, { nombre: '20 °C', color: 4, puntos: curva(20) }, { nombre: '30 °C', color: 2, puntos: curva(30) }], puntos: [{ x: p.pH, y: 100 * r.f, et: `${num(100 * r.f, 1)} %` }] },
        { tipo: 'barras', titulo: 'Formas del nitrógeno en la muestra, todas como mg/L de N', cats: ['N-NH₄⁺', 'N-NH₃', 'N-NO₂⁻', 'N-NO₃⁻'], ejeY: { et: 'Nitrógeno', un: 'mg/L N', min: 0 }, series: [{ nombre: 'mg/L N', valores: [r.nh4N, r.nh3N, r.no2N, r.no3N], colores: [1, 3, 2, 4] }], refs: [{ y: 10 / FN['NO3^-'], et: 'límite de nitrato como N' }] },
      ];
    },
    niveles: 3,
    reto(z) {
      if (z.nivel === 1) { const n = z.paso(2, 60, 1); return { q: `Un laboratorio reporta ${n} mg/L de NO₃⁻. ¿Cuántos mg/L de nitrógeno de nitrato (N-NO₃⁻) son?`, r: n / FN['NO3^-'], un: 'mg/L N', e: `N-NO₃⁻ = NO₃⁻ × 14,007 ÷ 62,004 = ${n} ÷ 4,427 = ${num(n / FN['NO3^-'], 2)} mg/L.` }; }
      if (z.nivel === 2) { const pH = z.paso(7, 10, 0.1), t = z.paso(10, 30, 5), f = 100 * Q.fraccionNH3(pH, t); return { q: `¿Qué porcentaje del nitrógeno amoniacal está como NH₃ libre a pH ${num(pH, 1)} y ${t} °C? Usa pKa = 0,09018 + 2729,92/T.`, r: f, un: '%', tol: 0.02, e: `pKa = ${num(Q.pKaAmonio(t), 3)}; f = 1/(1 + 10^(pKa − pH)) = ${num(f, 2)} %.` }; }
      const n = z.paso(10, 50, 1), Qd = z.paso(500, 5000, 100), O2 = (4.57 * n * Qd) / 1000, alc = (7.14 * n * Qd) / 1000; return { q: `Una planta nitrifica ${n} mg/L de N amoniacal en ${Qd} m³/d. ¿Cuántos kg de oxígeno por día exige solo la nitrificación?`, r: O2, un: 'kg O₂/d', e: `4,57 g O₂/g N × ${n} g/m³ × ${Qd} m³/d = ${num(O2, 0)} kg/d. Además consume ${num(alc, 0)} kg/d de alcalinidad como CaCO₃.` };
    },
    teoria: [
      { t: 'El ciclo del nitrógeno en el agua', p: ['El nitrógeno orgánico de las proteínas y la urea se hidroliza a amonio (amonificación). En presencia de oxígeno, bacterias autótrofas lo oxidan en dos pasos: las Nitrosomonas a nitrito y las Nitrobacter (y Nitrospira) a nitrato. Sin oxígeno, bacterias heterótrofas usan el nitrato como aceptor de electrones y lo reducen a N₂ gaseoso (desnitrificación). El nitrógeno pasa de −3 a +5 y de vuelta a 0.'] },
      { t: 'Equilibrio amonio-amoníaco', p: ['El amonio es un ácido débil con pKa ≈ 9,25 a 25 °C, que baja con la temperatura (Emerson et al., 1975). A pH neutro casi todo está como NH₄⁺; la forma no ionizada NH₃ es la que atraviesa las branquias y es tóxica para los peces, y también la que puede despojarse con aire si se sube el pH por encima de 10,5.'], ec: 'p<i>K</i>a = 0,09018 + 2729,92/<i>T</i>' },
      { t: 'Estequiometría de la nitrificación', p: ['Oxidar 1 g de N amoniacal a nitrato consume 4,57 g de O₂ y libera dos H⁺, que gastan 7,14 g de alcalinidad como CaCO₃. Si se cuenta el nitrógeno y el carbono que van a la biomasa nueva, los valores bajan a 4,25 y 7,07 (Metcalf y Eddy, 2014). En una planta de lodos activados la nitrificación puede ser más de un tercio de la demanda de aire.'] },
      { t: 'Nitratos y nitritos en el agua potable', p: ['El nitrato en el agua de consumo viene sobre todo de fertilizantes y de pozos sépticos. En los lactantes se reduce a nitrito, que oxida la hemoglobina a metahemoglobina (síndrome del bebé azul). Por eso la Resolución 2115 limita el nitrato a 10 mg/L y el nitrito a 0,1 mg/L; el amonio consume cloro (punto de quiebre) y forma cloraminas.'] },
    ],
    supuestos: ['Actividades iguales a las concentraciones; el pKa del amonio sigue la ecuación de Emerson et al. (1975).', 'La nitrificación se calcula completa: todo el N amoniacal pasa a nitrato.', 'La relación de 7,6 mg de Cl₂ por mg de N es la estequiométrica del punto de quiebre; en la práctica se necesita de 8 a 10.', 'No se considera el nitrógeno orgánico ni la asimilación por algas.'],
    preguntas: ['¿Por qué una laguna de estabilización puede despojar amoníaco al mediodía y no de noche?', 'Un agua residual tiene 40 mg/L de N amoniacal y 150 mg/L de alcalinidad. ¿Puede nitrificarse sin agregar alcalinidad? ¿Cuánta cal haría falta?', 'Si un laboratorio reporta 30 mg/L de N-NO₃⁻, ¿cumple la Resolución 2115?', '¿Por qué la desnitrificación recupera parte de la alcalinidad y qué ventaja tiene eso en una planta?'],
    fuentes: ['metcalf', 'emerson', 'sawyer', 'res2115', 'standard', 'crittenden'],
    escena: {
      cam: { az: 0.55, pol: 1.2, dist: 9, y: 1.8 },
      crear(T3, g) { const o = { T: T3, g }; o.v = T3.vaso({ r: 1.25, h: 2.4, color: '#7CC9E4', op: 0.4 }); o.v.nivel(0.7); g.add(o.v.g); o.a = T3.enjambre({ n: 140, r: 0.07, color: '#4C7DF0', cil: { r: 1.15, h: 1.55 }, y0: 0.08, vel: 0.6 }); o.b = T3.enjambre({ n: 140, r: 0.07, color: '#F2CF3B', cil: { r: 1.15, h: 1.55 }, y0: 0.08, vel: 0.6 }); o.c = T3.enjambre({ n: 50, r: 0.05, color: '#F2CF3B', cil: { r: 1.0, h: 1.6 }, y0: 1.75, vel: 0.5, op: 0.8 }); g.add(o.a.obj, o.b.obj, o.c.obj); return o; },
      actualizar(o, r) { o.a.meta(140 * (1 - r.f) + 1); o.b.meta(140 * r.f + (r.f > 0.002 ? 1 : 0)); o.c.meta(50 * Math.min(1, r.f * 1.4)); },
      animar(o, t, dt) { o.a.mover(dt); o.b.mover(dt); o.c.mover(dt, (P, U, a) => { U[a + 1] += 0.08; if (P[a + 1] > 3.2) P[a + 1] = 1.8; }); },
    },
  });
})();
