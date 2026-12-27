/* Unidad 3. Reacciones redox: método del ion-electrón en medio ácido o básico, potencial de la reacción y titulaciones redox. */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM, { num, util } = F, P = D.PARES;
  const COL = { 'MnO4^-': '#7A1E8C', 'Mn^2+': '#F7E9EF', 'Cr2O7^2-': '#E8781E', 'Cr^3+': '#4C8C4A', 'Fe^3+': '#D9A441', 'Fe^2+': '#CFE7C4', 'Cu^2+': '#3D8FD6', I2: '#8A4B1E', Br2: '#B24A3A', Cl2: '#C8E07A', MnO2: '#5A4030', 'IO3^-': '#E6F1F5' };
  const corto = (x) => `${F.plano(Q.formulaHTML(x.ox)).replace(/<[^>]+>/g, '')}/${F.plano(Q.formulaHTML(x.red)).replace(/<[^>]+>/g, '')}`;
  const principal = (f) => { const a = Q.analizar(f), e = Object.keys(a.el).find((k) => k !== 'O' && k !== 'H') || (a.el.O ? 'O' : 'H'), o = Q.oxidacion(f); return { e, n: o ? o[e] : null }; };
  const sig = (n) => (n > 0 ? '+' : n < 0 ? '−' : '') + num(Math.abs(n), Number.isInteger(n) ? 0 : 2);
  QUIM.modulo({
    id: 'redox', sim: 'e⁻', grupo: 'general', unidad: 'U3', orden: 5.3, corto: 'Redox: ion-electrón', titulo: 'Reacciones redox por el método del ion-electrón',
    claves: 'oxidación reducción agente oxidante reductor semirreacción medio ácido básico estado de oxidación permanganometría dicromato titulación',
    idea: 'Una reacción redox se separa en dos semirreacciones: en cada una se igualan los átomos, luego el oxígeno con agua, el hidrógeno con H⁺ y la carga con electrones; al final los electrones perdidos y ganados tienen que ser los mismos.',
    controles: [
      { id: 'ox', et: 'Par que se reduce (contiene al oxidante)', tipo: 'lista', ini: 'mno4', ops: P.map((x) => [x.id, x.n]) },
      { id: 'red', et: 'Par que se oxida (contiene al reductor)', tipo: 'lista', ini: 'fe3', ops: P.map((x) => [x.id, x.n]), ayuda: 'Se usa al revés: su forma reducida es la que pierde electrones.' },
      { id: 'medio', et: 'Medio', tipo: 'lista', ini: 'acido', ops: [['acido', 'Ácido (con H⁺)'], ['basico', 'Básico (con OH⁻)']] },
      { id: 'c', et: 'Titulación: concentración del oxidante', un: 'mol/L', min: 0.001, max: 0.5, log: true, ini: 0.02 },
      { id: 'v', et: 'Volumen de oxidante gastado', un: 'mL', min: 0.1, max: 50, paso: 0.05, ini: 18.4 },
      { id: 'va', et: 'Volumen de la muestra titulada', un: 'mL', min: 1, max: 100, paso: 0.5, ini: 25 },
    ],
    escenarios: [['Permanganato y hierro(II)', { ox: 'mno4', red: 'fe3', medio: 'acido' }], ['Alcoholímetro: dicromato y etanol', { ox: 'cr2o7', red: 'acetico', medio: 'acido' }], ['Permanganato y oxalato (estandarización)', { ox: 'mno4', red: 'co2', medio: 'acido', c: 0.02, v: 24.6, va: 25 }], ['Permanganato y bromuro, medio básico', { ox: 'mno4b', red: 'bro3', medio: 'basico' }], ['Hipoclorito destruye cianuro', { ox: 'clo', red: 'cno', medio: 'basico' }], ['Manganeso en el agua: Mn²⁺ y MnO₄⁻', { ox: 'mno4b', red: 'mno2', medio: 'acido' }], ['Yodometría: tiosulfato', { ox: 'i2', red: 's4o6', medio: 'acido', c: 0.05, v: 12.5, va: 20 }], ['Nitrificación: amonio a nitrato', { ox: 'o2', red: 'nitrato', medio: 'acido' }]],
    calcular(p) {
      const r = Q.ionElectron(p.ox, p.red, p.medio), a = r.izq, b = r.der, okA = JSON.stringify(Object.entries(r.comprobar.el).sort()) === JSON.stringify(Object.entries(r.conteoDer.el).sort()), okQ = Math.abs(r.comprobar.q - r.conteoDer.q) < 1e-9;
      const nuOx = a[r.P1.ox], nuRed = a[r.P2.red]; if (!nuOx || !nuRed) throw new Error(p.medio === 'basico' && (r.P1.ox === 'H^+' || r.P2.red === 'H^+') ? 'En medio básico el H⁺ no aparece como reactivo: usa el medio ácido con ese par.' : 'Con estos dos pares el oxidante o el reductor se cancela en la suma: elige pares que no compartan especies.');
      const molOx = (p.c * p.v) / 1000, molRed = (molOx * nuRed) / nuOx, cRed = molRed / (p.va / 1000);
      const o1 = principal(r.P1.ox), o2 = principal(r.P1.red), o3 = principal(r.P2.red), o4 = principal(r.P2.ox), fe = r.E0 === null ? null : r.E0;
      return { ...r, okA, okQ, nuOx, nuRed, molOx, molRed, cRed, o1, o2, o3, o4, dG: fe === null ? null : (-r.n * 96.48533 * fe), lk: fe === null ? null : (r.n * fe) / 0.05916 };
    },
    resultados: (r, p) => [
      ['Ecuación iónica neta', `${Q.ladoHTML(r.izq)} → ${Q.ladoHTML(r.der)}`, '', { principal: 1 }], ['Electrones transferidos', String(r.n), '', { principal: 1 }],
      ['Elemento que se reduce', `${r.o1.e}: ${sig(r.o1.n)} → ${sig(r.o2.n)}`, ''], ['Elemento que se oxida', `${r.o3.e}: ${sig(r.o3.n)} → ${sig(r.o4.n)}`, ''],
      ...(r.E0 !== null ? [['E° de la reacción', r.E0, 'V', { d: 3, nota: `E°(cátodo) ${num(r.E1, 3)} V − E°(ánodo) ${num(r.E2, 3)} V${p.medio === 'basico' ? ', corregidos a pH 14' : ''}` }], ['ΔG° = −nFE°', r.dG, 'kJ', { d: 1 }], ['log₁₀ K = nE°/0,05916', r.lk, '', { d: 1 }]] : [['E° de la reacción', 'sin potencial tabulado para uno de los pares', '']]),
      [`Moles de ${Q.formulaTexto(r.P1.ox)} gastados`, r.molOx * 1000, 'mmol', { d: 4 }], [`Concentración del ${Q.formulaTexto(r.P2.red)} en la muestra`, r.cRed, 'mol/L', { d: 5, nota: `relación ${r.nuOx} : ${r.nuRed}` }],
    ],
    revision: (r) => [
      { ok: r.okA, t: r.okA ? 'Átomos iguales a los dos lados de la flecha.' : 'Los átomos no cuadran: revisa los pares elegidos.' },
      { ok: r.okQ, t: r.okQ ? `Carga neta igual a los dos lados: ${sig(r.comprobar.q) || '0'}.` : 'La carga no cuadra.' },
      r.E0 === null ? { ok: null, t: 'Uno de los pares no tiene E° en la tabla: el balance es correcto, pero no se puede decir si la reacción es espontánea.' } : { ok: r.E0 > 0, t: r.E0 > 0 ? `E° > 0: la reacción es espontánea en condiciones estándar.` : `E° < 0: en condiciones estándar ocurre al revés; habría que cambiar concentraciones o pH.` },
    ],
    viendo: (r, p) => { const e = (k) => (k === 1 ? 'un electrón' : `${num(k, Number.isInteger(k) ? 0 : 2)} electrones`); return `La bureta entrega ${num(p.v, 2)} mL de ${Q.formulaTexto(r.P1.ox)} ${util(p.c)} M sobre ${num(p.va, 1)} mL de muestra. Cada ${Q.formulaTexto(r.P1.ox)} toma ${e(r.n / r.nuOx)} y cada ${Q.formulaTexto(r.P2.red)} cede ${e(r.n / r.nuRed)}; por eso reaccionan en proporción ${r.nuOx} : ${r.nuRed} y la muestra tiene ${util(r.cRed)} mol/L.`; },
    ojo: 'En medio básico no se escribe H⁺: se balancea primero como si fuera ácido y luego se suma a los dos lados un OH⁻ por cada H⁺, que se junta con él para formar agua. Escribir H⁺ y OH⁻ en la misma ecuación es un error.',
    modelo(r, p) {
      const paso = (s) => s.pasos.map(([t, L, R], i) => `${i + 1}. ${t}: ${Q.ladoHTML(L)} → ${Q.ladoHTML(R)}`).join('<br>');
      return [
        { t: `Reducción: ${Q.formulaHTML(r.P1.ox)} → ${Q.formulaHTML(r.P1.red)}`, f: `${Q.ladoHTML(r.s1.izq)} → ${Q.ladoHTML(r.s1.der)}`, s: paso(r.s1) },
        { t: `Oxidación: ${Q.formulaHTML(r.P2.red)} → ${Q.formulaHTML(r.P2.ox)}`, f: `${Q.ladoHTML(r.s2.der)} → ${Q.ladoHTML(r.s2.izq)}`, s: paso(r.s2) },
        { t: 'Igualar electrones y sumar', f: `(reducción) × ${r.k1} + (oxidación) × ${r.k2}`, s: `${Q.ladoHTML(r.izq)} → ${Q.ladoHTML(r.der)}` },
        { t: 'Titulación redox', f: '<i>C</i><sub>red</sub> = <i>C</i><sub>ox</sub>·<i>V</i><sub>ox</sub>·(ν<sub>red</sub>/ν<sub>ox</sub>) ÷ <i>V</i><sub>muestra</sub>', s: `${util(p.c)} × ${num(p.v, 2)} × (${r.nuRed}/${r.nuOx}) ÷ ${num(p.va, 1)} = <b>${util(r.cRed)} mol/L</b>` },
      ];
    },
    grafica(r) {
      const L = P.filter((x) => x.E !== null).sort((a, b) => b.E - a.E);
      return { tipo: 'barras', sinCifras: false, titulo: r.E0 === null ? 'Escala de potenciales estándar de reducción' : r.E0 > 0 ? 'El oxidante está más arriba en la escala que el reductor: la reacción es espontánea' : 'El oxidante está más abajo que el reductor: así no reacciona', cats: L.map(corto), ejeY: { et: 'E° de reducción (medio ácido)', un: 'V' }, series: [{ nombre: 'E°', valores: L.map((x) => x.E), colores: L.map((x) => (x.id === r.P1.id ? 2 : x.id === r.P2.id ? 4 : 1)) }] };
    },
    niveles: 3,
    reto(z) {
      if (z.nivel === 1) { const f = z.de(['MnO4^-', 'Cr2O7^2-', 'SO4^2-', 'NO3^-', 'ClO^-', 'S2O3^2-', 'H2O2', 'NH4^+', 'C2O4^2-', 'IO3^-']), x = principal(f); return { q: `¿Cuál es el número de oxidación del ${x.e} en ${Q.formulaTexto(f)}?`, r: x.n, un: '', abs: 0.01, e: `La suma de los números de oxidación es la carga del ion (${Q.analizar(f).carga}); el O vale −2 (−1 en peróxidos) y el H +1. Queda ${x.e} = ${sig(x.n)}.` }; }
      if (z.nivel === 2) { const [a, b, m] = z.de([['mno4', 'fe3', 'acido'], ['cr2o7', 'i2', 'acido'], ['mno4', 'co2', 'acido'], ['h2o2', 'fe3', 'acido'], ['no3', 'cu', 'acido'], ['mno4b', 'bro3', 'basico'], ['cr2o7', 'acetico', 'acido']]), x = Q.ionElectron(a, b, m), A = D.PARES.find((q) => q.id === a), B = D.PARES.find((q) => q.id === b); return { q: `Al balancear ${Q.formulaTexto(A.ox)} + ${Q.formulaTexto(B.red)} → ${Q.formulaTexto(A.red)} + ${Q.formulaTexto(B.ox)} en medio ${m === 'acido' ? 'ácido' : 'básico'}, ¿cuántos electrones se transfieren en total?`, r: x.n, un: '', abs: 0, e: `Las semirreacciones toman ${x.s1.n} y ceden ${x.s2.n} electrones; el mínimo común múltiplo es ${x.n}. Ecuación balanceada: ${Q.ladoHTML(x.izq)} → ${Q.ladoHTML(x.der)}.` }; }
      const c = z.paso(0.01, 0.05, 0.005), v = z.paso(10, 35, 0.1), va = z.de([10, 20, 25, 50]), h = z.de(['fe', 'h2o2']), k = h === 'fe' ? 5 : 2.5, C = (c * v * k) / va; return { q: `Una muestra de ${va} mL con ${h === 'fe' ? 'Fe²⁺' : 'H₂O₂'} se titula en medio ácido con KMnO₄ ${num(c, 3)} M y gasta ${num(v, 1)} mL. ¿Qué concentración tiene la muestra?`, r: C, un: 'mol/L', e: `${h === 'fe' ? 'MnO₄⁻ + 5Fe²⁺ + 8H⁺ → Mn²⁺ + 5Fe³⁺ + 4H₂O: 5 mol de Fe²⁺ por mol de MnO₄⁻' : '2MnO₄⁻ + 5H₂O₂ + 6H⁺ → 2Mn²⁺ + 5O₂ + 8H₂O: 5/2 mol de H₂O₂ por mol de MnO₄⁻'}. C = ${num(c, 3)} × ${num(v, 1)} × ${num(k, 1)} ÷ ${va} = ${util(C)} M.` };
    },
    teoria: [
      { t: 'Oxidación, reducción y números de oxidación', p: ['Oxidarse es perder electrones y reducirse es ganarlos; las dos cosas ocurren a la vez porque los electrones no quedan libres en disolución. El número de oxidación es la carga que tendría un átomo si todos sus enlaces fueran iónicos: el O vale −2 (salvo en peróxidos), el H +1 con no metales y la suma da la carga de la especie. El oxidante es la especie que contiene al elemento que se reduce.'] },
      { t: 'Método del ion-electrón', p: ['Cada semirreacción se balancea por separado en este orden: (1) los átomos distintos de O e H, (2) el oxígeno agregando H₂O, (3) el hidrógeno agregando H⁺, (4) la carga agregando electrones del lado más positivo. Luego se multiplica cada semirreacción para que los electrones ganados sean iguales a los perdidos y se suman, cancelando lo que aparece a los dos lados.'], ec: 'MnO₄⁻ + 8H⁺ + 5e⁻ → Mn²⁺ + 4H₂O' },
      { t: 'Medio básico', p: ['En disolución básica casi no hay H⁺. Se balancea igual que en medio ácido y al final se agrega a los dos lados un OH⁻ por cada H⁺; cada par H⁺ + OH⁻ se convierte en H₂O y se cancelan las aguas sobrantes. El resultado es el mismo que si se hubiera trabajado con OH⁻ desde el principio.'] },
      { t: 'Potencial y espontaneidad', p: ['Cada semirreacción tiene un potencial estándar de reducción. La reacción es espontánea si E° = E°(oxidante) − E°(reductor) > 0, y su constante de equilibrio crece exponencialmente con E°: con E° = 0,3 V y n = 2 ya es K ≈ 10¹⁰. En medio básico los potenciales de los pares que consumen H⁺ bajan 0,05916·(m/n) V por unidad de pH.'], ec: 'Δ<i>G</i>° = −<i>nF</i><i>E</i>°;   log <i>K</i> = <i>nE</i>°/0,05916 a 25 °C' },
      { t: 'Redox en el tratamiento de agua', p: ['El permanganato oxida el Fe²⁺ y el Mn²⁺ del agua de pozo a óxidos insolubles que se filtran; el cloro y el hipoclorito desinfectan, oxidan el amonio (punto de quiebre) y destruyen el cianuro de efluentes mineros; las bacterias nitrificantes obtienen su energía oxidando NH₄⁺ a NO₃⁻ con O₂. En el laboratorio, la permanganometría y la yodometría miden concentraciones de oxidantes y reductores, por ejemplo el cloro residual y la DQO.'] },
    ],
    supuestos: ['Los coeficientes se obtienen con el método del ion-electrón y se comprueban contando átomos y carga; coinciden con el balanceo algebraico del módulo de reacciones.', 'Los potenciales son estándar (actividad 1, 25 °C, CRC Handbook). En medio básico se corrigen a pH 14 con la ecuación de Nernst.', 'Que una reacción sea espontánea no dice nada de su velocidad: el MnO₄⁻ con el oxalato necesita calentar y el propio Mn²⁺ la cataliza.', 'La titulación supone que la reacción es completa y que el punto final coincide con el de equivalencia.'],
    preguntas: [
      ['¿Por qué en la permanganometría no hace falta indicador?', 'El MnO₄⁻ es violeta intenso y el Mn²⁺, casi incoloro. Mientras quede reductor cada gota se decolora; la primera de exceso tiñe todo de rosado, y ese es el punto final.'],
      ['Balancea a mano MnO₄⁻ + H₂O₂ en medio ácido y compara: ¿quién es el reductor y qué gas sale?', '2 MnO₄⁻ + 5 H₂O₂ + 6 H⁺ → 2 Mn²⁺ + 5 O₂ + 8 H₂O. El reductor es el H₂O₂: su oxígeno pasa de −1 a 0 y sale como O₂. Frente al Fe²⁺ hace lo contrario y actúa como oxidante.'],
      ['Un pozo tiene Mn²⁺. ¿Qué ventaja tiene oxidarlo con permanganato frente a hacerlo con aire? Usa los potenciales.', 'En medio ácido el O₂ (1,23 V) apenas iguala al par MnO₂/Mn²⁺ (1,22 V); el MnO₄⁻/MnO₂ (1,68 V) lo supera de sobra. A pH 7 el aire ya puede, pero tarda días; el permanganato lo hace en minutos.'],
      ['En la nitrificación, ¿cuántos electrones cede cada nitrógeno y de dónde sale la acidez que se produce?', 'Ocho: pasa de −3 en el NH₄⁺ a +5 en el NO₃⁻. NH₄⁺ + 2 O₂ → NO₃⁻ + 2 H⁺ + H₂O. Los dos H⁺ salen del propio amonio y gastan 7,14 mg de CaCO₃ por mg de N.'],
    ],
    quiz: [
      ['En MnO₄⁻ → Mn²⁺ cada manganeso gana', ['5 electrones', '2 electrones', '7 electrones', '3 electrones'], 'Pasa de +7 a +2. En medio neutro solo llega a MnO₂ y gana 3.'],
      ['El agente oxidante es la especie que', ['se reduce', 'se oxida', 'cede electrones', 'aumenta su estado de oxidación'], 'Oxida a la otra quitándole electrones, y por eso él se reduce.'],
      ['En medio ácido, los oxígenos que faltan se igualan con', ['H₂O', 'O₂', 'OH⁻', 'H₂O₂'], 'Primero el oxígeno con agua, después el hidrógeno con H⁺ y al final la carga con electrones.'],
      ['En Cl₂ + 2 OH⁻ → Cl⁻ + ClO⁻ + H₂O el cloro', ['se oxida y se reduce a la vez', 'solo se oxida', 'solo se reduce', 'no cambia de estado de oxidación'], 'Es una dismutación: de 0 pasa a −1 y a +1. Así se fabrica el blanqueador.'],
      ['¿Cuántos moles de Fe²⁺ oxida un mol de Cr₂O₇²⁻ en medio ácido?', ['6', '3', '2', '1'], 'Son dos cromos que pasan de +6 a +3: 6 electrones. Es la base del análisis de DQO.'],
    ],
    resuelto: () => { const n = 18.4 * 0.02, f = 5 * n, c = f / 25; return { q: 'Al titular 25,00 mL de una solución de Fe²⁺ en medio ácido se gastan 18,40 mL de KMnO₄ 0,0200 mol/L. Balancea la reacción y halla la concentración de hierro.', pasos: [
      ['Semirreacción de reducción', '', 'MnO₄⁻ + 8 H⁺ + 5 e⁻ → Mn²⁺ + 4 H₂O'], ['Semirreacción de oxidación', 'Se multiplica por 5 para igualar los electrones.', 'Fe²⁺ → Fe³⁺ + e⁻'], ['Sumar', '', 'MnO₄⁻ + 5 Fe²⁺ + 8 H⁺ → Mn²⁺ + 5 Fe³⁺ + 4 H₂O'], ['Milimoles de permanganato', '', `18,40 × 0,0200 = ${num(n, 4)} mmol`], ['Milimoles de hierro', '', `5 × ${num(n, 4)} = ${num(f, 3)} mmol`], ['Concentración', '', `${num(f, 3)} ÷ 25,00 = ${num(c, 4)} mol/L`],
    ], r: `${num(c, 4)} mol/L, es decir, ${num(c * 55.845, 2)} g/L de Fe²⁺.` }; },
    practica: {
      titulo: 'Hierro en una tableta por permanganometría', objetivo: 'Determinar los miligramos de hierro de una tableta de sulfato ferroso y compararlos con lo que dice la etiqueta.',
      materiales: ['Tableta de sulfato ferroso', 'KMnO₄ 0,00500 mol/L normalizado', 'H₂SO₄ 1 mol/L, 50 mL', 'Balón aforado de 100 mL, pipeta de 25 mL y bureta', 'Mortero, embudo y papel de filtro'],
      seguridad: ['El KMnO₄ mancha la piel y es oxidante; el H₂SO₄ quema: gafas y guantes.', 'No calientes la muestra: el Fe²⁺ se oxida con el aire.', 'Recoge los residuos con manganeso aparte.'],
      pasos: ['Pesa y muele la tableta.', 'Disuelve el polvo en 50 mL de H₂SO₄ 1 mol/L, filtra al balón y completa a 100 mL.', 'Pasa 25,00 mL a un erlenmeyer y agrega 10 mL de H₂SO₄.', 'Titula con el KMnO₄ hasta un rosado que dure 30 segundos.', 'Haz un blanco con agua y ácido, y resta su volumen.', 'Repite hasta que dos volúmenes difieran menos de 0,1 mL.'],
      registro: { cols: ['Ensayo', 'Lectura inicial (mL)', 'Lectura final (mL)', 'Volumen gastado (mL)'], filas: [['Blanco'], ['1'], ['2'], ['3']] },
      calculo: { campos: [['V', 'KMnO₄ gastado, sin el blanco', 'mL', 10.7], ['C', 'Concentración del KMnO₄', 'mol/L', 0.005], ['a', 'Volumen titulado', 'mL', 25], ['T', 'Volumen total de la solución', 'mL', 100], ['e', 'Hierro según la etiqueta', 'mg', 60]], formula: '<i>m</i><sub>Fe</sub> = 5·<i>V·C</i>·55,845·(<i>V</i><sub>total</sub>/<i>V</i><sub>titulado</sub>)', f(v) { const m = (5 * v.V * v.C * 55.845 * v.T) / v.a; if (!(v.a > 0) || !(m > 0)) throw new Error('Los volúmenes y la concentración deben ser mayores que cero.'); return [['Hierro en la parte titulada', 5 * v.V * v.C, 'mmol', { d: 4 }], ['Hierro en la tableta', m, 'mg', { d: 1 }], ['Respecto a la etiqueta', (100 * m) / v.e, '%', { d: 1 }]]; } },
      analisis: ['¿Por qué se acidula con H₂SO₄ y no con HCl?', 'Si la titulación tarda media hora, ¿el resultado sale alto o bajo?', '¿Cómo cambia el cálculo si usas dicromato?'],
      errores: ['Tomar como punto final un rosado que desaparece enseguida.', 'Titular sin suficiente ácido: se forma MnO₂ pardo.'], fuentes: ['harris', 'chang'],
    },
    fuentes: ['chang', 'brown', 'harris', 'bard', 'crc', 'sawyer'],
    escena: {
      cam: { az: 0.4, pol: 1.28, dist: 14, y: 3.2 },
      crear(T3, g) { const o = { T: T3, g, k: T3.titulador(g, { cap: 50 }) }; o.et = T3.etiqueta('', { alto: 0.38, fondo: true }); o.et.position.set(1.75, 4.6, 0); g.add(o.et); return o; },
      actualizar(o, r, p) { const cOx = COL[r.P1.ox] || '#D8ECF2', cRe = COL[r.P1.red] || '#E6F1F5', { v, b, gota } = o.k; v.tinte(QUIM.mezcla('#E6F1F5', cRe, 0.55), 0.55).nivel(0.3 + Math.min(0.5, (p.va + p.v) / 220)); b.volumen(Math.min(50, p.v)); b.tinte(cOx, 0.78); gota.material.color.copy(o.T.col(cOx)); o.et.texto(`${num(p.v, 2)} mL`); },
      animar(o, t) { o.k.animar(t); },
    },
  });
})();
