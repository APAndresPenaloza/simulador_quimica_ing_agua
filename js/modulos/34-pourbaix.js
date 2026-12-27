/* Agua. Diagrama Eh–pH (Pourbaix) del hierro: zonas de predominio, estabilidad del agua y lectura de una muestra con su potencial redox. */
(function () {
  const { motor: Q, formato: F } = QUIM, { num, util } = F, FE = 55845;
  const NOMBRE = { Fe3: 'Fe³⁺ disuelto', Fe2: 'Fe²⁺ disuelto', FeOH3: 'Fe(OH)₃ sólido (óxido férrico)', FeOH2: 'Fe(OH)₂ sólido', Fe: 'hierro metálico' };
  const COLOR = { Fe3: '#E2B54A', Fe2: '#CFE7C4', FeOH3: '#C26A2E', FeOH2: '#8FB07A', Fe: '#8A8F96' };
  QUIM.modulo({
    id: 'pourbaix', sim: 'Eh', grupo: 'agua', orden: 15.5, corto: 'Diagrama Eh–pH del hierro', titulo: 'Diagrama Eh–pH (Pourbaix) del hierro',
    claves: 'potencial redox diagrama pourbaix hierro predominancia estabilidad corrosión anóxico electrodo',
    idea: 'El potencial redox y el pH juntos deciden en qué forma está el hierro: disuelto como Fe²⁺ en un pozo sin oxígeno, precipitado como Fe(OH)₃ cuando se oxida, o metálico solo a potenciales que el agua no soporta.',
    controles: [
      { id: 'C', et: 'Hierro disuelto que marca el límite de las zonas', un: 'mg/L', min: 0.001, max: 100, log: true, ini: 0.5, ayuda: 'Las fronteras con los sólidos se dibujan para esta concentración.' },
      { id: 'pH', et: 'pH de la muestra', un: '', min: 1, max: 13, paso: 0.05, ini: 6.9 },
      { id: 'E', et: 'Potencial redox medido', un: 'mV', min: -800, max: 1200, paso: 5, ini: -100 },
      { id: 'ref', et: 'Electrodo de referencia del medidor', tipo: 'lista', ini: 'agcl', ops: Object.entries(Q.REFERENCIAS).map(([k, v]) => [k, `${v.n} (+${num(v.E * 1000, 0)} mV)`]) },
    ],
    escenarios: [['Pozo anóxico con hierro', { pH: 6.9, E: -100, ref: 'agcl', C: 1.4 }], ['El mismo pozo después de airear', { pH: 7.3, E: 250, ref: 'agcl', C: 1.4 }], ['Drenaje ácido de mina', { pH: 2.5, E: 550, ref: 'agcl', C: 50 }], ['Tubería de hierro en agua anóxica', { pH: 7.5, E: -700, ref: 'agcl', C: 0.01 }], ['Agua clorada en la red', { pH: 7.5, E: 500, ref: 'agcl', C: 0.05 }], ['Agua ablandada con cal (pH 11)', { pH: 11, E: -350, ref: 'agcl', C: 0.1 }]],
    calcular(p) {
      const c = p.C / FE, d = Q.pourbaixHierro(c), Eh = p.E / 1000 + Q.REFERENCIAS[p.ref].E, zona = d.predomina(p.pH, Eh), fe2 = d.fe2Equilibrio(p.pH, Eh) * FE;
      const aguaOk = Eh <= d.o2(p.pH) + 1e-9 && Eh >= d.h2(p.pH) - 1e-9;
      return { c, d, Eh, zona, fe2, aguaOk, pe: Eh / d.k, Eneed: p.pH < d.pb ? (p.pH < d.pa ? d.E3 : d.ec(p.pH)) : d.ee(p.pH) };
    },
    resultados: (r, p) => [
      ['Especie que predomina', NOMBRE[r.zona], '', { principal: 1 }], ['Eh frente al electrodo de hidrógeno', r.Eh * 1000, 'mV', { principal: 1, d: 0 }],
      ['pe = Eh ÷ 0,05916', r.pe, '', { d: 2 }], ['Fe²⁺ máximo en equilibrio con Fe(OH)₃ aquí', r.fe2, 'mg/L', { nota: r.fe2 > 1000 ? 'el sólido no es estable: todo el hierro puede estar disuelto' : '' }],
      [`Eh mínimo para oxidar el hierro(II) a pH ${num(p.pH, 2)}`, r.Eneed * 1000, 'mV', { d: 0, nota: p.pH < r.d.pa ? 'a este pH se forma Fe³⁺ disuelto' : `y precipitarlo como Fe(OH)₃, con ${util(p.C)} mg/L de hierro` }],
      ['pH en que precipita Fe(OH)₃ desde Fe³⁺', r.d.pa, '', { d: 2 }], ['pH en que precipita Fe(OH)₂ desde Fe²⁺', r.d.pb, '', { d: 2 }],
      ['Límites del agua a este pH (H₂ y O₂)', `${num(r.d.h2(p.pH) * 1000, 0)} y ${num(r.d.o2(p.pH) * 1000, 0)}`, 'mV'],
    ],
    revision: (r, p) => [
      { ok: r.aguaOk, t: r.aguaOk ? 'El punto está entre las líneas del agua: el agua es estable a ese potencial.' : r.Eh > r.d.o2(p.pH) ? 'El potencial está por encima de la línea del O₂: el agua se oxidaría y liberaría oxígeno. Revisa la medida o el electrodo de referencia.' : 'El potencial está por debajo de la línea del H₂: el agua se reduciría a hidrógeno. Es posible solo con un reductor muy fuerte.' },
      r.zona === 'Fe2' ? { ok: null, t: p.pH < r.d.pa ? `El hierro está disuelto como Fe²⁺. Al oxidarlo (Eh > ${num(r.Eneed * 1000, 0)} mV) pasaría a Fe³⁺, que a pH ${num(p.pH, 1)} sigue disuelto: para precipitarlo hay que neutralizar por encima de pH ${num(r.d.pa, 1)}.` : `El hierro está disuelto como Fe²⁺ y el agua sale transparente; al contacto con el aire se oxida y precipita. Para quitarlo hay que subir el Eh por encima de ${num(r.Eneed * 1000, 0)} mV (aireación, cloro o permanganato) y filtrar.` }
        : r.zona === 'FeOH3' ? { ok: true, t: 'El hierro está oxidado y precipitado como Fe(OH)₃: se puede retirar por sedimentación y filtración.' }
          : r.zona === 'Fe3' ? { ok: null, t: 'A este pH tan ácido el Fe³⁺ sigue disuelto aunque esté oxidado: hay que neutralizar para precipitarlo.' }
            : { ok: null, t: r.zona === 'Fe' ? 'Zona del hierro metálico: solo a potenciales muy bajos, como en una tubería protegida catódicamente.' : 'Fe(OH)₂ blanco verdoso: aparece en aguas básicas sin oxígeno, como en el ablandamiento con cal.' },
    ],
    viendo: (r) => `El vaso muestra cómo se vería el hierro en esa agua: ${r.zona === 'Fe2' ? 'transparente, con el Fe²⁺ disuelto' : r.zona === 'FeOH3' ? 'turbia, con flóculos pardos de Fe(OH)₃ que se asientan' : r.zona === 'Fe3' ? 'amarillenta, con Fe³⁺ disuelto' : r.zona === 'FeOH2' ? 'con un precipitado verdoso de Fe(OH)₂' : 'sin hierro disuelto: es estable el metal'}. En el diagrama, el punto rosado es la muestra.`,
    ojo: 'El potencial que da un medidor de ORP casi nunca está referido al electrodo de hidrógeno: con un electrodo de Ag/AgCl hay que sumar unos 200 mV. Además, en aguas naturales el ORP es una medida mixta y lenta; sirve para ubicarse en el diagrama, no como dato termodinámico exacto.',
    modelo: (r, p) => [
      { t: 'Ecuación de Nernst para cada frontera', f: '<i>E</i> = <i>E</i>° − (0,05916/<i>n</i>)·log <i>Q</i>', s: 'Cada línea del diagrama es una semirreacción en equilibrio; si consume H⁺, su potencial baja 0,05916·(m/n) V por unidad de pH.' },
      { t: 'Fe(OH)₃ / Fe²⁺', f: 'Fe(OH)₃ + 3H⁺ + e⁻ = Fe²⁺ + 3H₂O;   <i>E</i> = 1,0596 − 0,1775·pH − 0,05916·log[Fe²⁺]', s: `A pH ${num(p.pH, 2)} y [Fe²⁺] = ${util(r.c)} M: <i>E</i> = <b>${num(r.d.ec(p.pH) * 1000, 0)} mV</b>` },
      { t: 'Fe³⁺ / Fe²⁺ y Fe²⁺ / Fe', f: 'Fe³⁺ + e⁻ = Fe²⁺: <i>E</i> = 0,770 V;   Fe²⁺ + 2e⁻ = Fe: <i>E</i> = −0,447 + 0,0296·log[Fe²⁺]', s: `Con el hierro elegido: ${num(r.d.E3, 3)} V y ${num(r.d.ef, 3)} V` },
      { t: 'Estabilidad del agua', f: 'O₂ + 4H⁺ + 4e⁻ = 2H₂O: <i>E</i> = 1,229 − 0,05916·pH;   2H⁺ + 2e⁻ = H₂: <i>E</i> = −0,05916·pH', s: `Del medidor al electrodo de hidrógeno: ${num(p.E, 0)} + ${num(Q.REFERENCIAS[p.ref].E * 1000, 0)} = <b>${num(r.Eh * 1000, 0)} mV</b>` },
    ],
    grafica(r, p) {
      const d = r.d, L = d.lineas.map((s, i) => ({ nombre: `frontera ${i + 1}`, color: 1, puntos: s, sinCursor: true, sinLeyenda: true }));
      return { titulo: `La muestra cae en la zona de ${NOMBRE[r.zona]}`, alto: 360, ejeX: { et: 'pH', min: 0, max: 14, paso: 2 }, ejeY: { et: 'Eh', un: 'V', min: -1, max: 1.4 }, areas: d.regiones, series: [...L, { nombre: 'Línea del O₂ (aire)', color: 4, guion: true, puntos: [[0, d.o2(0)], [14, d.o2(14)]], sinCursor: true }, { nombre: 'Línea del H₂', color: 4, guion: true, puntos: [[0, d.h2(0)], [14, d.h2(14)]], sinCursor: true, sinLeyenda: true }], puntos: [{ x: p.pH, y: r.Eh, et: 'muestra' }] };
    },
    niveles: 3,
    reto(z) {
      if (z.nivel === 1) { const E = z.paso(-300, 500, 10); return { q: `Un medidor con electrodo de Ag/AgCl (KCl saturado) marca ${E} mV. ¿Cuál es el Eh frente al electrodo de hidrógeno?`, r: E + 197, un: 'mV', abs: 1, e: `Eh = E medido + 197 mV = ${E} + 197 = ${E + 197} mV.` }; }
      if (z.nivel === 2) { const pH = z.paso(6, 8, 0.1), mg = z.de([0.3, 0.5, 1, 2, 5]), c = mg / FE, E = 1.0596 - 0.17748 * pH - 0.05916 * Math.log10(c); return { q: `¿A qué Eh (V) está en equilibrio el Fe(OH)₃ amorfo con ${mg} mg/L de Fe²⁺ a pH ${num(pH, 1)}? Usa E = 1,0596 − 0,1775·pH − 0,05916·log[Fe²⁺].`, r: E, un: 'V', abs: 0.003, e: `[Fe²⁺] = ${mg} ÷ 55 845 = ${util(c)} M; E = 1,0596 − 0,1775 × ${num(pH, 1)} − 0,05916 × (${num(Math.log10(c), 2)}) = ${num(E, 3)} V.` }; }
      const pH = z.paso(6.5, 8, 0.1), E = z.paso(0, 0.2, 0.01), fe = 10 ** ((1.0596 - 0.17748 * pH - E) / 0.05916) * FE; return { q: `Un agua tiene pH ${num(pH, 1)} y Eh = ${num(E, 2)} V. ¿Cuántos mg/L de Fe²⁺ pueden quedar disueltos en equilibrio con Fe(OH)₃?`, r: fe, un: 'mg/L', tol: 0.03, e: `log[Fe²⁺] = (1,0596 − 0,1775 × ${num(pH, 1)} − ${num(E, 2)}) ÷ 0,05916 = ${num(Math.log10(fe / FE), 2)}; [Fe²⁺] = ${util(fe / FE)} M = ${util(fe)} mg/L.` };
    },
    teoria: [
      { t: 'Potencial redox y pe', p: ['Así como el pH mide la actividad del protón, el potencial redox Eh mide la tendencia del medio a aceptar o ceder electrones. Se define frente al electrodo estándar de hidrógeno; pe = Eh/(2,303RT/F) es su forma adimensional, útil porque cada unidad de pe equivale a un factor de 10 en la razón oxidado/reducido de un par de un electrón.'], ec: 'pe = <i>E</i><sub>h</sub>/0,05916 (25 °C)' },
      { t: 'Cómo se construye el diagrama', p: ['Cada frontera es una reacción en equilibrio con las actividades de las especies disueltas fijadas en un valor de referencia. Las fronteras horizontales son reacciones redox sin H⁺; las verticales, reacciones ácido-base o de precipitación sin electrones; las inclinadas, redox con H⁺. Las líneas punteadas del O₂ y el H₂ limitan la zona en que el agua misma es estable.'] },
      { t: 'El hierro en el agua', p: ['En pozos profundos y en el fondo de lagos estratificados no hay oxígeno: el Eh es bajo y el hierro está como Fe²⁺ disuelto, incoloro. Al airear, el Eh sube y el punto cruza la frontera hacia el Fe(OH)₃: el agua se pone turbia y parda, mancha la ropa y los sanitarios. La planta lo aprovecha oxidando y filtrando; la Resolución 2115 limita el hierro a 0,3 mg/L.'] },
      { t: 'Corrosión de tuberías', p: ['El hierro metálico solo es estable por debajo de la línea del hidrógeno: en el agua siempre tiende a oxidarse. La protección catódica baja el potencial de la tubería hasta la zona del metal, y las capas de óxido o de carbonato (agua con índice de Langelier positivo) la aíslan del agua.'] },
    ],
    supuestos: ['Solo cinco especies: Fe³⁺, Fe²⁺, Fe(OH)₃ amorfo, Fe(OH)₂ y Fe metálico. Se ignoran los hidroxocomplejos (FeOH²⁺, Fe(OH)₄⁻), los carbonatos (siderita) y los sulfuros, que en aguas reales cambian algunas fronteras.', 'Constantes de phreeqc.dat para el Fe³⁺/Fe²⁺ y el Fe(OH)₃ amorfo, de Stumm y Morgan (1996) para el Fe(OH)₂ y del CRC para el Fe²⁺/Fe; 25 °C y actividades iguales a las concentraciones.', 'La línea del O₂ se dibuja con la presión parcial del aire; la del H₂, con 1 atm.', 'El Eh medido se toma como si fuera de equilibrio; en la práctica el ORP de aguas naturales es una medida aproximada.'],
    preguntas: [
      ['¿Por qué el agua de un pozo sale transparente y a las pocas horas se pone parda en el tanque?', 'En el acuífero el Eh es bajo y el punto está en el campo del Fe²⁺. En el tanque el oxígeno lo sube varios cientos de milivoltios, el punto pasa al campo del Fe(OH)₃ y precipita.'],
      ['Con el diagrama, ¿qué hace más fácil precipitar el hierro: subir el pH o subir el potencial? ¿Por qué se airea y a veces también se agrega cal?', 'Las dos cosas. La frontera entre Fe²⁺ y Fe(OH)₃ baja 177 mV por unidad de pH: subir el pH de 6 a 7 equivale a subir el Eh 177 mV. El aire aporta el oxidante y la cal, además de mover el punto, acelera la reacción cien veces por unidad.'],
      ['¿Qué pasa en el fondo de un embalse estratificado cuando se acaba el oxígeno? ¿Qué le hace eso a la captación?', 'El Eh baja y el Fe(OH)₃ del sedimento se reduce a Fe²⁺ soluble. Con él se sueltan manganeso y fósforo. Si la toma está en el fondo, llega hierro disuelto a la planta: conviene captar a otro nivel o airear el embalse.'],
      ['Explica con el diagrama por qué un clavo de hierro se corroe en agua aireada.', 'El hierro metálico solo es estable por debajo de la línea en que el agua da hidrógeno: no comparte ningún campo con ella. Con oxígeno pasa a Fe²⁺ y luego a óxido. En concreto, a pH 12 o 13, se cubre de una capa que lo protege.'],
    ],
    quiz: [
      ['Una línea vertical en un diagrama Eh–pH indica un equilibrio', ['ácido-base, sin electrones', 'redox, sin H⁺', 'con un gas', 'que depende de la temperatura'], 'Si no hay electrones, el potencial no influye. Una línea horizontal es lo contrario.'],
      ['Por encima de la línea O₂/H₂O', ['el agua se oxida y suelta O₂', 'el agua se reduce y suelta H₂', 'el agua hierve', 'el hierro es metálico'], 'Es el límite superior de estabilidad del agua. El inferior es la línea del H₂.'],
      ['Un electrodo de Ag/AgCl marca +150 mV. El Eh es cercano a', ['+347 mV', '−47 mV', '+150 mV', '+391 mV'], 'Hay que sumar el potencial de la referencia, 197 mV, frente al electrodo de hidrógeno.'],
      ['El diagrama no dice', ['cuánto tarda en formarse la especie estable', 'a qué pH predomina cada una', 'a qué potencial predomina cada una', 'cuáles son sólidas'], 'Es termodinámica. El Fe²⁺ puede durar horas en agua aireada a pH 6.'],
      ['Con pH 7 y Eh = 0 V, el hierro disuelto está como', ['Fe²⁺', 'Fe³⁺', 'Fe(OH)₄⁻', 'Fe metálico'], 'Es lo común en aguas subterráneas sin oxígeno.'],
    ],
    resuelto: () => { const c = 5 / FE, E0 = 0.771 + 0.05916 * 4.891, E = E0 - 0.17748 * 6.8 - 0.05916 * Math.log10(c); return { q: 'Un agua de pozo tiene pH 6,8 y 5 mg/L de Fe²⁺. El electrodo de Ag/AgCl marca −180 mV. ¿Es estable el Fe²⁺? ¿A qué Eh empieza a precipitar Fe(OH)₃?', pasos: [
      ['Pasar a Eh', 'La referencia de Ag/AgCl está a +197 mV.', 'Eh = −180 + 197 = +17 mV'], ['Escribir el equilibrio', '', 'Fe(OH)₃ + 3 H⁺ + e⁻ ⇌ Fe²⁺ + 3 H₂O'], ['Potencial estándar', 'Del par Fe³⁺/Fe²⁺ y de la solubilidad del Fe(OH)₃ amorfo (log <i>K</i> = 4,89).', `<i>E</i>° = 0,771 + 0,05916 × 4,89 = ${num(E0, 3)} V`], ['Concentración', '', `5 ÷ 55.845 = ${util(c)} mol/L`], ['Ecuación de Nernst', '', `<i>E</i> = ${num(E0, 3)} − 0,1775 × 6,8 − 0,05916·log(${util(c)}) = ${num(E, 3)} V`],
    ], r: `A +17 mV el Fe²⁺ es estable. Empieza a precipitar cuando el Eh pasa de ${num(1000 * E, 0)} mV, y el contacto con el aire lo sube enseguida.` }; },
    fuentes: ['pourbaix', 'stumm', 'benjamin', 'phreeqc', 'crc', 'res2115'],
    escena: {
      cam: { az: 0.42, pol: 1.2, dist: 9.6, y: 1.5 },
      crear(T3, g) { const o = { T: T3, g }; g.position.x = -0.9; o.v = T3.vaso({ r: 1.25, h: 2.5, color: '#E6F1F5', op: 0.4 }); o.v.nivel(0.8); g.add(o.v.g); o.f = T3.enjambre({ n: 170, r: 0.05, color: '#C26A2E', cil: { r: 1.12, h: 1.75 }, y0: 0.08, vel: 0.25, emis: 0.02, forma: 'grumo' }); o.lo = T3.lecho({ r: 1.17, color: '#C26A2E', rizo: 0.5 }); o.lo.position.y = 0.05; g.add(o.f.obj, o.lo); o.clavo = new THREE.Group(); const cu = T3.cilindro(0.055, 0.055, 2.1, '#8A8F96', { met: 0.9, rug: 0.35 }), ca = T3.cilindro(0.16, 0.16, 0.06, '#8A8F96', { met: 0.9, rug: 0.35 }), pu = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.2, 18), T3.mat('#8A8F96', { met: 0.9, rug: 0.35 })); ca.position.y = 1.07; pu.position.y = -1.15; pu.rotation.x = Math.PI; o.clavo.add(cu, ca, pu); o.clavo.position.set(-0.35, 1.3, 0.25); o.clavo.rotation.z = -0.32; g.add(o.clavo);
        const e = T3.electrodo(2.7, [[0.2, 2.95, 0.1], [1.3, 2.7, 0.2], [1.9, 0.9, 0.2], [2.1, 0.25, 0.3]]); e.position.set(0.55, 0.3, -0.1); o.m = T3.medidor({ w: 1.6, titulo: 'potencial redox' }); o.m.g.position.set(2.9, 0, 0.7); o.m.g.rotation.y = -0.3; g.add(e, o.m.g); return o; },
      actualizar(o, r, p) { const z = r.zona, sol = z === 'FeOH3' || z === 'FeOH2'; o.v.tinte(z === 'FeOH3' ? '#D9B38C' : COLOR[z] || '#E6F1F5', z === 'FeOH3' ? 0.55 : 0.4); o.f.color(COLOR[z]).meta(sol ? 150 : 0); o.lo.material.color.copy(o.T.col(COLOR[z])); o.lo.alto(sol ? 0.16 : 0); o.clavo.visible = z === 'Fe' || z === 'Fe2'; o.m.texto(num(p.E, 0), 'mV'); },
      animar(o, t, dt) { o.f.mover(dt, (P, U, a) => { U[a + 1] -= 0.02; }); },
    },
  });
})();
