/* Agua. Ósmosis inversa: presión osmótica (Pitzer), flujo de agua y de sal, recuperación, concentrado y energía específica. */
(function () {
  const { motor: Q, formato: F } = QUIM, { num, util } = F;
  QUIM.modulo({
    id: 'osmosis', grupo: 'agua', orden: 18.5, corto: 'Ósmosis inversa', titulo: 'Ósmosis inversa: presión osmótica, flujo, recuperación y energía',
    idea: 'Si a un agua salada se le aplica una presión mayor que su presión osmótica, el agua atraviesa la membrana y la sal se queda: el flujo es proporcional a la presión neta, y cuanto más permeado se saca, más se concentra lo que queda y más energía cuesta.',
    controles: [
      { id: 'sdt', et: 'Sólidos disueltos del agua de alimentación', un: 'mg/L', min: 200, max: 45000, log: true, ini: 35000 },
      { id: 'P', et: 'Presión aplicada', un: 'bar', min: 2, max: 82, paso: 0.5, ini: 60 },
      { id: 'Y', et: 'Recuperación (permeado ÷ alimentación)', un: '%', min: 5, max: 90, paso: 1, ini: 45 },
      { id: 'A', et: 'Permeabilidad al agua de la membrana', un: 'L/(m²·h·bar)', min: 0.5, max: 8, paso: 0.1, ini: 1.2, ayuda: 'Agua de mar: 1 a 1,5; agua salobre: 3 a 6.' },
      { id: 'B', et: 'Permeabilidad a la sal', un: 'L/(m²·h)', min: 0.01, max: 1, log: true, ini: 0.05 },
      { id: 't', et: 'Temperatura', un: '°C', min: 10, max: 35, paso: 1, ini: 25 },
      { id: 'erd', et: 'Eficiencia del recuperador de energía (0 si no hay)', un: '%', min: 0, max: 96, paso: 1, ini: 0 },
      { id: 'Qp', et: 'Permeado que se necesita', un: 'm³/d', min: 1, max: 100000, log: true, ini: 1000 },
    ],
    escenarios: [['Agua de mar, sin recuperador', { sdt: 35000, P: 60, Y: 45, A: 1.2, B: 0.05, erd: 0 }], ['Agua de mar con intercambiador de presión', { sdt: 35000, P: 60, Y: 45, A: 1.2, B: 0.05, erd: 95 }], ['Pozo salobre de la costa', { sdt: 3000, P: 12, Y: 75, A: 4, B: 0.3, erd: 0 }], ['Presión insuficiente', { sdt: 35000, P: 40, Y: 45, A: 1.2 }], ['Recuperación demasiado alta', { sdt: 35000, P: 70, Y: 70, A: 1.2 }], ['Agua fría: flujo menor', { sdt: 3000, P: 12, Y: 75, A: 4 * 0.78, B: 0.3, t: 12 }]],
    calcular(p) {
      const Y = p.Y / 100, o = Q.osmosis({ sdt: p.sdt, t: p.t, P: p.P, Y, A: p.A, B: p.B, erd: p.erd / 100, Qp: p.Qp });
      return { ...o, Y, m: Q.molalidadSDT(p.sdt), phi: Q.phiNaCl(Q.molalidadSDT(p.sdt)), Qf: p.Qp / Y, Qc: (p.Qp / Y) * (1 - Y) };
    },
    resultados: (r, p) => [
      ['Flujo de permeado', r.Jw, 'L/(m²·h)', { principal: 1, d: 1 }], ['Sólidos en el permeado', r.Jw > 0 ? r.Cp : 'sin permeado', r.Jw > 0 ? 'mg/L' : '', { principal: 1, d: 0 }],
      ['Presión osmótica del agua de alimentación', r.pf, 'bar', { d: 2, nota: `coeficiente osmótico φ = ${num(r.phi, 3)}` }], ['Presión osmótica media en la membrana', r.pm, 'bar', { d: 1, nota: 'con concentración media logarítmica y polarización 1,1' }],
      ['Presión neta de impulsión', r.NDP, 'bar', { d: 1 }], ['Rechazo de sales', r.Jw > 0 ? num(100 * r.rech, 2) + ' %' : 'no aplica', ''], ['Sólidos en el concentrado', r.Cc, 'mg/L', { d: 0, nota: `presión osmótica ${num(r.pc, 1)} bar` }],
      ['Área de membrana necesaria', r.Jw > 0 ? r.area : 'no hay flujo', r.Jw > 0 ? 'm²' : '', { d: 0 }], ['Caudal de alimentación y de concentrado', `${num(r.Qf, 0)} y ${num(r.Qc, 0)}`, 'm³/d'],
      ['Energía específica de la bomba', r.sec, 'kWh/m³', { d: 2, nota: `mínimo termodinámico ${num(r.min, 2)} kWh/m³` }],
    ],
    revision: (r, p) => [
      { ok: r.funciona, t: r.funciona ? `La presión aplicada (${num(p.P, 1)} bar) supera la presión osmótica del concentrado (${num(r.pc, 1)} bar): hay flujo en todo el módulo.` : `La presión aplicada no supera la presión osmótica del concentrado (${num(r.pc, 1)} bar): al final del módulo el agua deja de pasar. Sube la presión o baja la recuperación.` },
      { ok: r.Jw >= 8 && r.Jw <= 35, t: r.Jw >= 8 && r.Jw <= 35 ? `Flujo de ${num(r.Jw, 1)} L/(m²·h): en el intervalo usual de diseño (unos 12 a 30).` : r.Jw < 8 ? `Flujo de ${num(r.Jw, 1)} L/(m²·h): muy bajo; haría falta demasiada membrana.` : `Flujo de ${num(r.Jw, 1)} L/(m²·h): muy alto; favorece la polarización y el ensuciamiento.` },
      { ok: r.Jw > 0 && r.Cp <= 500, t: r.Jw <= 0 ? 'Sin flujo no hay permeado que evaluar.' : r.Cp <= 500 ? `El permeado tiene ${num(r.Cp, 0)} mg/L de sólidos disueltos: apto para consumo en cuanto a salinidad.` : `El permeado tiene ${num(r.Cp, 0)} mg/L: hace falta una segunda etapa o una membrana más selectiva.` },
      { ok: null, t: `La bomba gasta ${num(r.sec / r.min, 1)} veces el mínimo termodinámico${p.erd ? '' : '; un recuperador de energía en el concentrado bajaría mucho el consumo'}.` },
    ],
    viendo: (r, p) => `El agua de alimentación entra presurizada por la izquierda. Las moléculas de agua (azules) atraviesan la membrana amarilla hacia el permeado; los iones (rojos) se quedan y se concentran hacia la salida del concentrado, que lleva ${num(r.Cc / 1000, 1)} g/L de sal.`,
    ojo: 'La presión que hay que superar no es la osmótica del agua de entrada, sino la del concentrado al final del módulo: con 50 % de recuperación el agua de mar se duplica en sal y su presión osmótica pasa de unos 28 a más de 55 bar.',
    modelo: (r, p) => [
      { t: 'Presión osmótica (van ’t Hoff con coeficiente osmótico)', f: 'π = ν·<i>m</i>·φ·<i>R</i>·<i>T</i>·ρ<sub>w</sub>', s: `2 × ${num(r.m, 4)} mol/kg × ${num(r.phi, 3)} × 0,08314 × ${num(p.t + 273.15, 2)} × 0,997 = <b>${num(r.pf, 2)} bar</b>` },
      { t: 'Flujo de agua y de sal (modelo de disolución-difusión)', f: '<i>J</i><sub>w</sub> = <i>A</i>·(Δ<i>P</i> − Δπ);   <i>J</i><sub>s</sub> = <i>B</i>·(<i>C</i><sub>m</sub> − <i>C</i><sub>p</sub>);   <i>C</i><sub>p</sub> = <i>J</i><sub>s</sub>/<i>J</i><sub>w</sub>', s: `<i>J</i><sub>w</sub> = ${num(p.A, 2)} × ${num(r.NDP, 1)} = <b>${num(r.Jw, 1)} L/(m²·h)</b>;  <i>C</i><sub>p</sub> = ${util(p.B)} × ${num(r.Cm, 0)} ÷ (${num(r.Jw, 1)} + ${util(p.B)}) = <b>${num(r.Cp, 0)} mg/L</b>` },
      { t: 'Balance de masa', f: '<i>C</i><sub>c</sub> = (<i>C</i><sub>f</sub> − <i>Y</i>·<i>C</i><sub>p</sub>) ÷ (1 − <i>Y</i>)', s: `(${num(p.sdt, 0)} − ${num(r.Y, 2)} × ${num(r.Cp, 0)}) ÷ ${num(1 - r.Y, 2)} = <b>${num(r.Cc, 0)} mg/L</b>` },
      { t: 'Energía', f: '<i>E</i> = [<i>P</i>/η<sub>bomba</sub> − η<sub>ERD</sub>·(<i>P</i> − Δ<i>P</i>)·(1 − <i>Y</i>)] ÷ <i>Y</i>;   <i>E</i><sub>mín</sub> = π<sub>f</sub>·ln[1/(1 − <i>Y</i>)] ÷ <i>Y</i>', s: `1 bar = 0,0278 kWh/m³ → <b>${num(r.sec, 2)} kWh/m³</b> (mínimo ${num(r.min, 2)})` },
    ],
    grafica(r, p) {
      const pp = [], pi = []; for (let P = 0; P <= 82; P += 1) { const o = Q.osmosis({ sdt: p.sdt, t: p.t, P, Y: r.Y, A: p.A, B: p.B, erd: p.erd / 100 }); pp.push([P, o.Jw]); }
      const ey = [], em = []; for (let y = 5; y <= 85; y += 2.5) { const Y = y / 100; if (p.sdt / (1 - Y) > 250000) break; const o = Q.osmosis({ sdt: p.sdt, t: p.t, P: Math.max(p.P, 1), Y, A: p.A, B: p.B, erd: p.erd / 100 }); ey.push([y, o.sec]); em.push([y, Q.energiaMinima(o.pf, Y)]); }
      return [
        { titulo: `No hay flujo hasta superar unos ${num(r.pm, 0)} bar de presión osmótica media; después crece en línea recta`, ejeX: { et: 'Presión aplicada', un: 'bar', min: 0, max: 82 }, ejeY: { et: 'Flujo de permeado', un: 'L/(m²·h)', min: 0 }, series: [{ nombre: 'Flujo', color: 1, puntos: pp }], refs: [{ x: r.pf, et: 'π de entrada', fila: 0 }, { x: r.pc, et: 'π del concentrado', fila: 1 }], puntos: [{ x: p.P, y: r.Jw, et: `${num(r.Jw, 1)} L/(m²·h)` }] },
        { titulo: 'La energía real y la mínima según la recuperación: el recuperador de energía acerca una a la otra', ejeX: { et: 'Recuperación', un: '%', min: 5, max: 85 }, ejeY: { et: 'Energía específica', un: 'kWh/m³', min: 0 }, series: [{ nombre: 'Bomba a la presión elegida', color: 2, puntos: ey }, { nombre: 'Mínimo termodinámico', color: 5, puntos: em, guion: true }], puntos: [{ x: p.Y, y: r.sec, et: `${num(r.sec, 2)} kWh/m³` }] },
      ];
    },
    niveles: 3,
    reto(z) {
      if (z.nivel === 1) { const c = z.paso(0.05, 0.6, 0.05), t = z.de([20, 25]), pi = 2 * c * 0.08314 * (t + 273.15); return { q: `Con van ’t Hoff ideal, ¿qué presión osmótica tiene una disolución de NaCl ${num(c, 2)} M a ${t} °C?`, r: pi, un: 'bar', e: `π = i·M·R·T = 2 × ${num(c, 2)} × 0,08314 × ${num(t + 273.15, 2)} = ${num(pi, 2)} bar.` }; }
      if (z.nivel === 2) { const C = z.paso(2000, 40000, 1000), Y = z.de([0.4, 0.5, 0.6, 0.75]), Cp = z.paso(50, 300, 10), Cc = (C - Y * Cp) / (1 - Y); return { q: `Una planta trata agua con ${C} mg/L, recupera el ${num(Y * 100, 0)} % y el permeado tiene ${Cp} mg/L. ¿Qué concentración tiene el concentrado?`, r: Cc, un: 'mg/L', e: `Cc = (Cf − Y·Cp) ÷ (1 − Y) = (${C} − ${num(Y, 2)} × ${Cp}) ÷ ${num(1 - Y, 2)} = ${num(Cc, 0)} mg/L.` }; }
      const A = z.paso(1, 5, 0.5), P = z.paso(15, 70, 5), pi = z.paso(5, Math.min(40, P - 5), 1), J = A * (P - pi); return { q: `Una membrana con A = ${num(A, 1)} L/(m²·h·bar) trabaja a ${P} bar con una presión osmótica media de ${pi} bar del lado de la alimentación. ¿Qué flujo de agua da?`, r: J, un: 'L/(m²·h)', e: `Jw = A·(ΔP − Δπ) = ${num(A, 1)} × (${P} − ${pi}) = ${num(J, 1)} L/(m²·h).` };
    },
    teoria: [
      { t: 'Ósmosis y ósmosis inversa', p: ['En la ósmosis natural el agua pasa espontáneamente a través de una membrana semipermeable hacia la disolución más concentrada, porque su potencial químico allí es menor. Si del lado salado se aplica una presión mayor que la presión osmótica, el flujo se invierte: el agua sale hacia el lado diluido y las sales quedan retenidas. Así funcionan las plantas desaladoras y muchos purificadores domésticos.'], ec: 'π = −(<i>RT</i>/<i>V</i>̄<sub>w</sub>)·ln <i>a</i><sub>w</sub> ≈ ν·<i>m</i>·φ·<i>RT</i>ρ<sub>w</sub>' },
      { t: 'Coeficiente osmótico', p: ['La ecuación de van ’t Hoff supone disolución ideal. En el agua de mar (unos 0,6 mol/kg de NaCl equivalente) el coeficiente osmótico φ es cercano a 0,92, y la presión osmótica real es un 8 % menor que la ideal. El modelo de Pitzer reproduce los coeficientes medidos de Robinson y Stokes con un error menor que 0,001.'] },
      { t: 'Modelo de disolución-difusión', p: ['En las membranas de poliamida el agua y los iones se disuelven en el polímero y difunden a través de él. El flujo de agua es proporcional a la presión neta (ΔP − Δπ) y el de sal a la diferencia de concentración, casi independiente de la presión: por eso al subir la presión el permeado sale más limpio. La sal que se acumula junto a la membrana (polarización por concentración) aumenta la presión osmótica efectiva y favorece las incrustaciones.'], ec: '<i>J</i><sub>w</sub> = <i>A</i>(Δ<i>P</i> − Δπ);   <i>J</i><sub>s</sub> = <i>B</i>(<i>C</i><sub>m</sub> − <i>C</i><sub>p</sub>)' },
      { t: 'Recuperación y energía', p: ['La recuperación es la fracción del agua de alimentación que sale como permeado. Recuperar más ahorra agua cruda y pretratamiento, pero concentra la salmuera, sube la presión necesaria y aumenta el riesgo de que precipiten carbonato de calcio, yeso o sílice. La energía mínima para desalar agua de mar al 50 % es de 1,06 kWh/m³ (Elimelech y Phillip, 2011); las plantas modernas, con intercambiadores de presión que recuperan el 95 % de la energía del concentrado, gastan de 2,5 a 3,5 kWh/m³.'] },
    ],
    supuestos: ['La sal se trata como NaCl a 25 °C con el coeficiente osmótico de Pitzer; las aguas salobres reales tienen otros iones y φ algo distinto.', 'Un solo elemento con concentración media logarítmica en el lado de alimentación, polarización por concentración de 1,1 y pérdida de presión de 1 bar.', 'A y B no cambian con la temperatura en el cálculo (la permeabilidad real baja cerca de 3 % por °C por debajo de 25 °C; el escenario de agua fría la corrige a mano).', 'Bomba con 80 % de eficiencia; sin pretratamiento ni bombeo de captación.'],
    preguntas: ['¿Por qué una planta de agua de mar recupera 40–50 % y una de agua salobre 75–85 %?', 'Si subes la presión, ¿por qué el permeado sale con menos sal aunque B no cambie?', 'Calcula cuánta salmuera produce una planta de 1000 m³/d al 45 % y propón qué hacer con ella.', 'Con la segunda gráfica, ¿qué parte de la energía se pierde si no hay recuperador?'],
    fuentes: ['mulder', 'crittenden', 'elimelech', 'pitzer', 'robinson', 'edzwald'],
    escena: {
      cam: { az: 0.35, pol: 1.15, dist: 11, y: 1.4 },
      crear(T3, g) {
        const o = { T: T3, g }; const c = T3.caja(6, 2.6, 2.2, '#DDF3F7', { op: 0.12, rug: 0.06, lado: 2 }); c.position.y = 1.3; c.renderOrder = 4; g.add(c, T3.sombra(3.4));
        const mem = T3.caja(6, 0.05, 2.15, '#F2CF3B', { op: 0.55, emis: 0.15 }); mem.position.y = 1.0; g.add(mem);
        o.sal = T3.enjambre({ n: 220, r: 0.07, color: '#E5484D', caja: [5.8, 1.45, 2.0], y0: 1.08, vel: 0.5 }); o.agF = T3.enjambre({ n: 120, r: 0.05, color: '#58B4F0', caja: [5.8, 1.45, 2.0], y0: 1.08, vel: 0.8 }); o.agP = T3.enjambre({ n: 140, r: 0.05, color: '#58B4F0', caja: [5.8, 0.9, 2.0], y0: 0.05, vel: 0.8 });
        g.add(o.sal.obj, o.agF.obj, o.agP.obj); o.flecha = T3.flecha([-3.6, 1.8, 0], [-3.05, 1.8, 0], '#F4F7F8', 0.05); g.add(o.flecha); o.et = T3.etiqueta('', { alto: 0.34 }); o.et.position.set(0, 3.1, 0); g.add(o.et); return o;
      },
      actualizar(o, r, p) { o.sal.meta(Math.min(220, 20 + 200 * Math.log10(1 + p.sdt / 1000) / 1.7)); o.agP.meta(r.Jw > 0 ? Math.min(140, 20 + r.Jw * 4) : 0); o.flujo = Math.min(1.5, r.Jw / 20); o.et.texto(`${num(p.P, 0)} bar, ${num(r.Jw, 1)} L/(m²·h)`); },
      animar(o, t, dt) {
        const f = o.flujo || 0; o.sal.mover(dt, (P, U, a) => { U[a] += 0.02; if (P[a] > 2.8) P[a] = -2.8; });
        o.agF.mover(dt, (P, U, a) => { U[a + 1] -= 0.05 * f; }); o.agP.mover(dt, (P, U, a) => { U[a] += 0.01; if (P[a] > 2.8) P[a] = -2.8; });
      },
    },
  });
})();
