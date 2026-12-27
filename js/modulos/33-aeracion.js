/* Agua. Gases disueltos y aireación: ley de Henry, modelo de dos películas (KLa), absorción de oxígeno y desorción de CO₂ y H₂S con su efecto en el pH. */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM, { num, util } = F, T = (f) => Q.formulaTexto(f);
  const GASES = ['O2', 'CO2', 'H2S', 'CH4', 'N2'];
  QUIM.modulo({
    id: 'aeracion', sim: 'Kₗ', grupo: 'agua', orden: 14.5, corto: 'Gases y aireación', titulo: 'Gases disueltos y aireación: ley de Henry y transferencia de masa',
    claves: 'aireación ley de henry kla transferencia de masa co2 h2s amoníaco stripping cascada torre saturación gas disuelto',
    idea: 'Un gas se disuelve hasta que su concentración en el agua es proporcional a su presión parcial (ley de Henry); la aireación acerca el agua a ese equilibrio a una velocidad KLa·(Cs − C), que agrega oxígeno y quita CO₂ y H₂S.',
    controles: [
      { id: 'gas', et: 'Gas', tipo: 'lista', ini: 'O2', ops: GASES.map((g) => [g, `${F.plano(Q.formulaHTML(g)).replace(/<[^>]+>/g, '')}, ${D.HENRY[g].nombre}`]) },
      { id: 'C0', et: 'Concentración inicial en el agua', un: 'mg/L', min: 0, max: 40, paso: 0.1, ini: 1, si: (p) => p.gas !== 'CO2' },
      { id: 'alc', et: 'Alcalinidad', un: 'mg/L CaCO₃', min: 10, max: 400, paso: 5, ini: 150, si: (p) => p.gas === 'CO2' },
      { id: 'pH0', et: 'pH inicial', un: '', min: 5, max: 8.5, paso: 0.05, ini: 6.5, si: (p) => p.gas === 'CO2' || p.gas === 'H2S' },
      { id: 't', et: 'Temperatura del agua', un: '°C', min: 5, max: 35, paso: 0.5, ini: 20 },
      { id: 'h', et: 'Altitud', un: 'm s. n. m.', min: 0, max: 3500, paso: 50, ini: 0 },
      { id: 'k', et: 'KLa del oxígeno a 20 °C', un: '1/h', min: 0.1, max: 30, log: true, ini: 2, ayuda: 'Cascadas y bandejas: 1 a 10 h⁻¹; difusores de burbuja fina: 5 a 20 h⁻¹.' },
      { id: 'hr', et: 'Tiempo de aireación', un: 'h', min: 0.1, max: 24, log: true, ini: 3 },
    ],
    escenarios: [['Oxigenar agua de pozo anóxica', { gas: 'O2', C0: 0, t: 25, k: 2, hr: 3 }], ['Quitar el CO₂ agresivo de un pozo', { gas: 'CO2', alc: 150, pH0: 6.5, k: 3, hr: 2 }], ['Olor a huevo podrido: H₂S', { gas: 'H2S', C0: 3, pH0: 6.8, k: 4, hr: 1 }], ['H₂S con pH alto: casi no sale', { gas: 'H2S', C0: 3, pH0: 8.5, k: 4, hr: 1 }], ['Oxígeno en el páramo (3000 m)', { gas: 'O2', C0: 2, t: 10, h: 3000, k: 2, hr: 3 }], ['Metano de un pozo', { gas: 'CH4', C0: 15, t: 22, k: 3, hr: 1.5 }]],
    calcular(p) {
      const g = p.gas, x = D.HENRY[g], KH = Q.henry(g, p.t), pp = Q.presionParcial(g, p.t, p.h), Cs = Q.saturacionGas(g, p.t, pp), H = Q.henryAdim(g, p.t);
      const a = Q.aireacion({ gas: g, C0: p.C0, t: p.t, kLaO2: p.k, horas: p.hr, alc: p.alc, pH0: p.pH0, h: p.h }), s = a.serie, ult = s[s.length - 1], C0 = s[0].C;
      const rem = g === 'O2' || g === 'N2' ? (Cs - C0 > 1e-9 ? (100 * (ult.C - C0)) / (Cs - C0) : 100) : C0 > 1e-9 ? (100 * (C0 - ult.C)) / C0 : 0;
      const t90 = g === 'CO2' ? null : Math.log(10) / (a.Ke || a.K);
      if (g === 'O2' && p.C0 > Cs * 1.6) throw new Error(`Con ${num(p.C0, 1)} mg/L el agua estaría muy sobresaturada (la saturación es ${num(Cs, 2)} mg/L): revisa el dato.`);
      return { g, x, KH, pp, Cs, H, a, s, ult, C0, rem, t90, tasa: a.K * (Cs - C0) };
    },
    pH: (r, p) => (r.g === 'CO2' ? r.ult.pH : r.g === 'H2S' ? p.pH0 : undefined),
    resultados: (r, p) => [
      [`${T(r.g)} al final de la aireación`, r.ult.C, 'mg/L', { principal: 1, d: 2 }], ['Concentración de saturación', r.Cs, 'mg/L', { principal: 1, d: r.Cs < 0.1 ? 4 : 2, nota: r.Cs < 0.01 ? 'casi cero: no hay ese gas en el aire' : `presión parcial ${util(r.pp)} atm` }],
      [r.g === 'O2' || r.g === 'N2' ? 'Avance hacia la saturación' : 'Remoción', r.rem, '%', { d: 1 }], ['KLa para este gas', r.a.K, '1/h', { d: 2, nota: 'corregido por temperatura y difusividad' }],
      ...(r.g === 'H2S' ? [['Fracción como H₂S volátil', 100 * r.a.a0, '%', { d: 1, nota: 'el HS⁻ no se despoja' }]] : []), ...(r.t90 ? [['Tiempo para el 90 % del cambio', r.t90, 'h', { d: 2 }]] : []),
      ...(r.g === 'CO2' ? [['pH al final', r.ult.pH, '', { d: 2, nota: `en equilibrio con el aire llegaría a ${num(r.a.pHaire, 2)}` }], ['CO₂ inicial (de la alcalinidad y el pH)', r.C0, 'mg/L', { d: 1 }]] : []),
      ['Constante de Henry', r.KH, 'mol/(L·atm)'], ['Henry adimensional (Cgas/Cagua)', r.H, '', { nota: r.H > 1 ? 'muy volátil: sale fácil con aire' : r.H > 0.01 ? 'se despoja si se usa suficiente aire' : 'muy soluble: cuesta despojarlo' }], ['Velocidad inicial de transferencia', r.tasa, 'mg/(L·h)', { d: 2 }],
    ],
    revision: (r, p) => [
      r.g === 'O2' ? { ok: r.ult.C >= 4, t: r.ult.C >= 4 ? `El agua termina con ${num(r.ult.C, 1)} mg/L de oxígeno: suficiente para oxidar hierro y quitar el sabor a agua de pozo.` : `Quedan ${num(r.ult.C, 1)} mg/L de oxígeno: más tiempo o un aireador con mayor KLa.` }
        : r.g === 'CO2' ? { ok: r.ult.pH >= 7.5, t: r.ult.pH >= 7.5 ? `El pH sube de ${num(p.pH0, 2)} a ${num(r.ult.pH, 2)}: el agua deja de ser agresiva para las tuberías.` : `El pH solo llega a ${num(r.ult.pH, 2)}: falta aireación o habrá que neutralizar con cal o soda.` }
          : r.g === 'H2S' ? { ok: r.a.a0 > 0.5, t: r.a.a0 > 0.5 ? `A pH ${num(p.pH0, 1)} el ${num(100 * r.a.a0, 0)} % está como H₂S volátil: la aireación lo quita bien.` : `A pH ${num(p.pH0, 1)} solo el ${num(100 * r.a.a0, 0)} % es H₂S volátil: conviene bajar el pH o usar oxidación química.` }
            : { ok: null, t: `El ${D.HENRY[r.g].nombre} es poco soluble (H = ${num(r.H, 1)}): la aireación lo quita con facilidad.` },
      { ok: null, t: `La saturación baja con la temperatura y la altitud: a ${num(p.h, 0)} m la presión es ${num(Q.presionAltitud(p.h), 1)} kPa.` },
    ],
    viendo: (r, p) => `Las burbujas suben desde los difusores del fondo del tanque. ${r.g === 'O2' ? `El oxígeno pasa del aire al agua: el azul más intenso indica más oxígeno disuelto (${num(r.ult.C, 1)} de ${num(r.Cs, 1)} mg/L posibles).` : `El ${D.HENRY[r.g].nombre} pasa del agua a las burbujas y se va con el aire: quedan ${num(r.ult.C, 2)} mg/L.`}`,
    ojo: 'La saturación de oxígeno no es fija: a 30 °C es 7,6 mg/L y a 10 °C, 11,3 mg/L, y en Bogotá (2600 m) es cerca de un 27 % menor que en Santa Marta a la misma temperatura. Comparar un oxígeno medido con 9 mg/L sin corregir por temperatura y altitud lleva a conclusiones falsas.',
    modelo: (r, p) => [
      { t: 'Ley de Henry', f: '<i>C</i><sub>s</sub> = <i>K</i><sub>H</sub>·<i>p</i><sub>gas</sub>·<i>M</i>', s: `${util(r.KH)} mol/(L·atm) × ${util(r.pp)} atm × ${num(Q.masaMolar(r.g), 2)} g/mol × 1000 = <b>${util(r.Cs)} mg/L</b>` },
      { t: 'Modelo de dos películas (Lewis y Whitman)', f: 'd<i>C</i>/d<i>t</i> = <i>K</i><sub>L</sub><i>a</i>·(<i>C</i><sub>s</sub> − <i>C</i>)   →   <i>C</i> = <i>C</i><sub>s</sub> − (<i>C</i><sub>s</sub> − <i>C</i>₀)·e<sup>−<i>K</i><sub>L</sub><i>a</i>·<i>t</i></sup>', s: r.g === 'CO2' ? 'Para el CO₂ solo la forma molecular sale: se integra el carbono total con el pH que fija la alcalinidad (Runge-Kutta de cuarto orden).' : r.g === 'H2S' ? `Solo sale el H₂S: <i>K</i><sub>L</sub><i>a</i> efectivo = ${num(r.a.K, 2)} × ${num(r.a.a0, 3)} = ${num(r.a.Ke, 3)} h⁻¹` : `${num(r.Cs, 2)} − (${num(r.Cs, 2)} − ${num(r.C0, 2)})·e<sup>−${num(r.a.K, 3)} × ${util(p.hr)}</sup> = <b>${num(r.ult.C, 2)} mg/L</b>` },
      { t: 'KLa de otro gas y de otra temperatura', f: '<i>K</i><sub>L</sub><i>a</i><sub>X</sub> = <i>K</i><sub>L</sub><i>a</i><sub>O₂,20</sub>·1,024<sup><i>T</i>−20</sup>·(<i>D</i><sub>X</sub>/<i>D</i><sub>O₂</sub>)<sup>½</sup>', s: `${util(p.k)} × 1,024<sup>${num(p.t - 20, 1)}</sup> × (${util(r.x.D)}/${util(D.HENRY.O2.D)})<sup>½</sup> = ${num(r.a.K, 3)} h⁻¹` },
    ],
    grafica(r, p) {
      const g1 = { titulo: r.g === 'O2' || r.g === 'N2' ? `El ${D.HENRY[r.g].nombre} se acerca a la saturación cada vez más despacio` : `El ${D.HENRY[r.g].nombre} sale rápido al principio y luego más despacio`, ejeX: { et: 'Tiempo de aireación', un: 'h', min: 0, max: p.hr }, ejeY: { et: `${T(r.g)} disuelto`, un: 'mg/L', min: 0 }, series: [{ nombre: T(r.g), color: 1, puntos: r.s.map((q) => [q.h, q.C]) }], refs: [{ y: r.Cs, et: 'saturación', izq: 1 }], puntos: [{ x: p.hr, y: r.ult.C, et: `${num(r.ult.C, 2)} mg/L` }] };
      if (r.g !== 'CO2') return g1;
      return [g1, { titulo: `Al salir el CO₂ el pH sube de ${num(p.pH0, 2)} a ${num(r.ult.pH, 2)}, sin agregar ningún químico`, ejeX: { et: 'Tiempo de aireación', un: 'h', min: 0, max: p.hr }, ejeY: { et: 'pH' }, series: [{ nombre: 'pH', color: 2, puntos: r.s.map((q) => [q.h, q.pH]) }], refs: [{ y: r.a.pHaire, et: 'equilibrio con el aire', izq: 1 }] }];
    },
    niveles: 3,
    reto(z) {
      if (z.nivel === 1) { const t = z.de([10, 15, 20, 25, 30]), cs = Q.saturacionGas('O2', t, 0.2095); return { q: `Con la ley de Henry (K<sub>H</sub> del O₂ a ${t} °C = ${util(Q.henry('O2', t))} mol/(L·atm)) y una presión parcial de 0,2095 atm, ¿cuál es la saturación de oxígeno?`, r: cs, un: 'mg/L', e: `Cs = K<sub>H</sub>·p·M = ${util(Q.henry('O2', t))} × 0,2095 × 31 998 mg/mol = ${num(cs, 2)} mg/L (sin descontar el vapor de agua).` }; }
      if (z.nivel === 2) { const k = z.paso(0.5, 8, 0.5), f = z.de([0.5, 0.8, 0.9, 0.95]), t = -Math.log(1 - f) / k; return { q: `Un aireador tiene KLa = ${num(k, 1)} h⁻¹. Partiendo de agua sin oxígeno, ¿cuántas horas tarda en llegar al ${num(f * 100, 0)} % de la saturación?`, r: t, un: 'h', e: `C/Cs = 1 − e^(−KLa·t) → t = −ln(1 − ${num(f, 2)}) ÷ ${num(k, 1)} = ${num(t, 2)} h.` }; }
      const cs = z.paso(8, 9.5, 0.1), c1 = z.paso(1, 3, 0.1), k = z.paso(1, 6, 0.5), t = z.paso(0.2, 1, 0.1), c2 = cs - (cs - c1) * Math.exp(-k * t); return { q: `En una prueba de aireación, el oxígeno pasa de ${num(c1, 1)} a ${num(c2, 2)} mg/L en ${num(t, 1)} h, con Cs = ${num(cs, 1)} mg/L. ¿Cuánto vale KLa?`, r: k, un: '1/h', tol: 0.02, e: `KLa = ln[(Cs − C₁)/(Cs − C₂)] ÷ t = ln[(${num(cs - c1, 2)})/(${num(cs - c2, 2)})] ÷ ${num(t, 1)} = ${num(k, 2)} h⁻¹.` };
    },
    teoria: [
      { t: 'Ley de Henry', p: ['En equilibrio, la concentración de un gas disuelto es proporcional a su presión parcial sobre el agua: C = K<sub>H</sub>·p. K<sub>H</sub> disminuye al subir la temperatura (los gases se disuelven menos en agua caliente) y es muy distinta entre gases: el NH₃ y el CO₂ son mucho más solubles que el O₂, el N₂ o el CH₄. La forma adimensional H = C<sub>gas</sub>/C<sub>agua</sub> dice qué tan fácil se despoja: con H > 1 el gas prefiere el aire.'], ec: '<i>C</i><sub>s</sub> = <i>K</i><sub>H</sub>·<i>p</i>;   <i>H</i> = 1/(<i>K</i><sub>H</sub>·<i>R</i>·<i>T</i>)' },
      { t: 'Teoría de las dos películas', p: ['Lewis y Whitman (1924) propusieron que la resistencia a la transferencia está en dos películas delgadas a cada lado de la interfase. Para gases poco solubles, como el O₂, controla la película líquida y el flujo es K<sub>L</sub>·(C<sub>s</sub> − C); multiplicado por el área de interfase por volumen (a) da el coeficiente volumétrico K<sub>L</sub>a, que caracteriza a cada aireador. Para gases muy solubles, como el NH₃, controla la película gaseosa y hacen falta grandes caudales de aire.'], ec: 'd<i>C</i>/d<i>t</i> = <i>K</i><sub>L</sub><i>a</i>·(<i>C</i><sub>s</sub> − <i>C</i>)' },
      { t: 'Equipos de aireación', p: ['En potabilización se usan cascadas, bandejas con coque, torres empacadas y aireadores por aspersión para agregar oxígeno (oxidar hierro y manganeso) y quitar CO₂, H₂S, metano y compuestos volátiles. En aguas residuales, difusores de burbuja fina y aireadores mecánicos superficiales suministran el oxígeno de la degradación biológica, que suele ser el mayor gasto de energía de la planta.'] },
      { t: 'Gases que reaccionan con el agua', p: ['El CO₂ y el H₂S son ácidos débiles: solo su forma molecular es volátil. Al despojar CO₂ el sistema carbonato se reacomoda (HCO₃⁻ + H⁺ → CO₂ + H₂O) y el pH sube sin cambiar la alcalinidad, lo que corrige la agresividad de aguas de pozo. El H₂S (pKa ≈ 7) se despoja bien a pH bajo; a pH 8 casi todo es HS⁻, que no sale.'] },
    ],
    supuestos: ['Tanque de mezcla completa con KLa constante; la saturación usa la presión parcial del aire húmedo a la altitud dada.', 'Constantes de Henry de Sander (2015) con corrección de van ’t Hoff; para el CO₂ se usa la de Plummer y Busenberg, coherente con el resto del laboratorio.', 'KLa de otros gases escalado con la raíz de la razón de difusividades (teoría de penetración) y θ = 1,024 para la temperatura; son aproximaciones de diseño.', 'Para el H₂S se supone pH constante; el CO₂ se despoja con alcalinidad fija.', 'No se consideran las burbujas que se saturan antes de salir ni la presión hidrostática en tanques profundos.'],
    preguntas: [
      ['¿Por qué un agua de pozo con 40 mg/L de CO₂ corroe las tuberías aunque su alcalinidad sea alta? ¿Qué hace la aireación con su índice de Langelier?', 'El CO₂ mantiene bajo el pH y negativo el índice: el agua disuelve la capa de CaCO₃ que protege el tubo. Al airear se va el CO₂, el pH sube y el índice se acerca a cero sin gastar cal. La alcalinidad no cambia.'],
      ['Compara el tiempo para despojar el 90 % del H₂S a pH 6,5 y a pH 8. ¿Qué conviene hacer antes de airear?', 'Solo se escapa el H₂S neutro: es el 76 % a pH 6,5 y el 9 % a pH 8. A pH 8 tarda unas ocho veces más. Conviene airear con el pH bajo, o acidular un poco, porque al irse el CO₂ el pH sube y frena la salida.'],
      ['¿Por qué el amoníaco no se despoja bien en una cascada aunque se suba el pH?', 'Porque es muy soluble: su constante de Henry es 1.900 veces menor que la del CO₂. El aire se satura enseguida y hacen falta miles de litros de aire por litro de agua, que solo da una torre.'],
      ['Una planta en el páramo y otra en la costa usan el mismo aireador. ¿Cuál logra más oxígeno disuelto y por qué?', 'Quedan casi iguales. A 3.500 m y 8 °C la saturación es de 7,6 mg/L; al nivel del mar y 28 °C, de 7,8. En el páramo hay menos presión, que resta, y agua más fría, que suma.'],
    ],
    quiz: [
      ['Según la ley de Henry, la concentración de un gas disuelto es proporcional a', ['su presión parcial', 'la presión total', 'la temperatura', 'su masa molar'], 'El oxígeno del agua depende del oxígeno del aire, no de los demás gases.'],
      ['Al airear un agua con mucho CO₂, su pH', ['sube', 'baja', 'no cambia', 'queda en 7'], 'Se va un ácido y la alcalinidad queda igual.'],
      ['La constante <i>K</i><sub>L</sub>a depende sobre todo de', ['la turbulencia y el área de contacto', 'la concentración de saturación', 'el pH del agua', 'la dureza'], 'Por eso se rompe el agua en gotas o el aire en burbujas finas.'],
      ['Cuando la concentración del gas en el agua llega a la de saturación', ['la transferencia neta es cero', 'la transferencia es máxima', 'el agua suelta todo el gas', 'la temperatura baja'], 'La fuerza que mueve el gas es Cs − C.'],
      ['¿Cuál se retira mejor con aire en un agua de pH 6?', ['H₂S', 'NH₄⁺', 'Fe³⁺', 'NO₃⁻'], 'Los iones no se evaporan. A pH 6 casi todo el sulfuro está como H₂S, un gas poco soluble.'],
    ],
    resuelto: () => { const t = Math.log(7 / 1.5) / 4, k = 4 * 1.024 ** 8; return { q: 'Un tanque a 20 °C con <i>K</i><sub>L</sub>a = 4,0 h⁻¹ recibe agua con 1,0 mg/L de oxígeno; la saturación es 8,0 mg/L. ¿Cuánto tarda en llegar a 6,5 mg/L? ¿Qué <i>K</i><sub>L</sub>a tendría a 28 °C?', pasos: [
      ['Balance del gas', '', 'd<i>C</i>/d<i>t</i> = <i>K</i><sub>L</sub>a·(<i>C</i><sub>s</sub> − <i>C</i>)'], ['Integrar', '', 'ln[(<i>C</i><sub>s</sub> − <i>C</i>₀)/(<i>C</i><sub>s</sub> − <i>C</i>)] = <i>K</i><sub>L</sub>a·<i>t</i>'], ['Reemplazar', '', `<i>t</i> = ln(7,0/1,5) ÷ 4,0 = ${num(t, 3)} h`], ['Corregir por temperatura', '', `<i>K</i><sub>L</sub>a = 4,0 × 1,024⁸ = ${num(k, 1)} h⁻¹`],
    ], r: `${num(t * 60, 0)} minutos. A 28 °C la constante sube a ${num(k, 1)} h⁻¹, pero la saturación baja: el tiempo casi no mejora.` }; },
    fuentes: ['crittenden', 'sander', 'lewis', 'metcalf', 'benson', 'plummer', 'arboleda'],
    escena: {
      cam: { az: 0.52, pol: 1.15, dist: 12, y: 1.45 },
      crear(T3, g) {
        const o = { T: T3, g }, me = { met: 0.78, rug: 0.32 }; o.v = T3.tanque([4.6, 2.7, 2.7], { nivel: 0.83 }); g.add(o.v.g, T3.sombra(3.4)); g.add(T3.tubo([[-3.2, 3.2, 0], [-2.55, 3.2, 0], [-2.15, 3.0, 0], [-2.15, 0.35, 0], [-2.0, 0.16, 0], [-1.8, 0.16, 0]], 0.075, '#8FA0A8', me)); for (let i = -1; i <= 1; i++) { g.add(T3.barra([-1.85, 0.16, i * 0.85], [1.95, 0.16, i * 0.85], 0.055, '#8FA0A8', me)); for (let j = 0; j < 5; j++) { const d = T3.cilindro(0.17, 0.14, 0.07, '#3C4C55', { rug: 0.8 }); d.position.set(-1.5 + j * 0.78, 0.24, i * 0.85); g.add(d); } } g.add(T3.barra([-1.85, 0.16, -0.85], [-1.85, 0.16, 0.85], 0.055, '#8FA0A8', me));
        o.bur = T3.enjambre({ n: 260, r: 0.05, color: '#F4FBFD', caja: [4.2, 1.95, 2.4], y0: 0.26, vel: 0.3, op: 0.85, forma: 'burbuja' }); g.add(o.bur.obj); o.m = T3.medidor({ w: 1.5, titulo: 'gas disuelto' }); o.m.g.position.set(3.4, 0, 1.3); o.m.g.rotation.y = -0.3; const s = T3.electrodo(2.3, [[0.25, 2.5, 0.1], [1.4, 2.2, 0.3], [1.9, 0.6, 0.2], [2.1, 0.22, 0.3]]); s.position.set(1.35, 0.9, 0.6); g.add(o.m.g, s); g.position.x = -0.4; return o;
      },
      actualizar(o, r) { const k = r.g === 'O2' ? Math.min(1, r.ult.C / Math.max(1, r.Cs)) : 0.45; o.v.tinte(QUIM.mezcla('#9FB9C2', '#2E8FD6', k), 0.36); o.bur.meta(70 + 190 * Math.min(1, Math.log10(1 + r.a.K * 3) / 1.3)); o.m.texto(util(r.ult.C, 3), 'mg/L'); },
      animar(o, t, dt) { o.bur.mover(dt, (P, U, a) => { U[a + 1] = Math.abs(U[a + 1]) * 0.5 + 0.9; if (P[a + 1] > 2.1) P[a + 1] = 0.28; }); },
    },
  });
})();
