/* Unidad 1. Gases ideales y reales: ecuación de van der Waals, factor de compresibilidad y teoría cinética. */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM, { num, util } = F, RB = 0.0831446262, ATM = 1.01325, NA = D.CTE.NA, kB = D.CTE.kB;
  const COLOR = { He: '#F2E6A0', Ne: '#FF8A5C', Ar: '#B79CF0', H2: '#F4F7F8', N2: '#4C7DF0', O2: '#E5484D', Cl2: '#8FD46A', CO2: '#9AA6AE', CH4: '#F2CF3B', NH3: '#7BE0B0', H2O: '#7CC9E4', C3H8: '#F08A3C', SO2: '#E8C547' };
  const ops = Object.entries(D.GASES).map(([k, v]) => [k, `${F.plano(Q.formulaHTML(v.f)).replace(/<[^>]+>/g, '')}, ${v.nombre}`]);
  const T = (f) => Q.formulaTexto(f);
  QUIM.modulo({
    id: 'gases', sim: 'PV', grupo: 'general', unidad: 'U1', comp: 1, orden: 2.3, corto: 'Gases ideales y reales', titulo: 'Gases: ecuación de estado, van der Waals y teoría cinética',
    claves: 'ley de boyle charles avogadro dalton van der waals compresibilidad maxwell boltzmann graham presión parcial teoría cinética',
    idea: 'El gas ideal supone moléculas puntuales que no se atraen; van der Waals corrige el volumen propio (b) y las atracciones (a), y el factor de compresibilidad Z mide cuánto se aparta el gas real.',
    controles: [
      { id: 'gas', et: 'Gas', tipo: 'lista', ini: 'CO2', ops },
      { id: 'n', et: 'Cantidad de gas', un: 'mol', min: 0.1, max: 20, paso: 0.1, ini: 1 },
      { id: 'V', et: 'Volumen del recipiente', un: 'L', min: 0.05, max: 50, log: true, ini: 0.5 },
      { id: 't', et: 'Temperatura', un: '°C', min: -150, max: 600, paso: 5, ini: 25 },
      { id: 'otro', et: 'Gas para comparar velocidades', tipo: 'lista', ini: 'He', ops },
    ],
    escenarios: [['CO₂ comprimido: Z < 1', { gas: 'CO2', n: 1, V: 0.5, t: 25 }], ['Hidrógeno a alta presión: Z > 1', { gas: 'H2', n: 10, V: 0.5, t: 25 }], ['NH₃ del ejemplo de Chang', { gas: 'NH3', n: 3.5, V: 5.2, t: 47 }], ['Aire casi ideal', { gas: 'N2', n: 1, V: 24.5, t: 25 }], ['Cloro de un cilindro', { gas: 'Cl2', n: 5, V: 2, t: 20 }], ['Vapor de agua sobrecalentado', { gas: 'H2O', n: 1, V: 1, t: 400 }]],
    calcular(p) {
      const g = Q.vanDerWaals(p.gas), Tk = p.t + 273.15, M = Q.masaMolar(g.f); if (Tk <= 5) throw new Error('La temperatura tiene que estar por encima del cero absoluto.');
      if (p.V <= p.n * g.b * 1.02) throw new Error(`Ese volumen es casi el que ocupan las propias moléculas (n·b = ${util(p.n * g.b)} L): el gas ya sería un líquido o un sólido.`);
      const Pid = (p.n * RB * Tk) / p.V, Pv = Q.presionVdW(p.n, p.V, Tk, g.a, g.b); if (Pv <= 0) throw new Error('Con este volumen y esta temperatura van der Waals da una presión negativa: la sustancia estaría condensada.');
      const Z = (Pv * p.V) / (p.n * RB * Tk), raices = Q.raicesVdW(Pv, Tk, g.a, g.b), v = Q.velocidades(M, Tk), o = D.GASES[p.otro], Mo = Q.masaMolar(o.f), vo = Q.velocidades(Mo, Tk);
      const d = Math.cbrt((3 * g.b * 1e-3) / (2 * Math.PI * NA)), lib = (kB * Tk) / (Math.SQRT2 * Math.PI * d * d * Pv * 1e5);
      return { g, Tk, M, Pid, Pv, Z, raices, v, o, Mo, vo, d, lib, Tr: Tk / g.Tc, Pr: Pv / g.Pc, dos: raices.length > 1 && Tk < g.Tc, frac: (p.n * g.b) / p.V, atr: (g.a * p.n * p.n) / (p.V * p.V) };
    },
    resultados: (r, p) => [
      ['Presión con van der Waals', r.Pv / ATM, 'atm', { principal: 1, d: r.Pv / ATM < 10 ? 3 : 1 }], ['Factor de compresibilidad Z', r.Z, '', { principal: 1, d: 3 }],
      ['Presión si fuera ideal', r.Pid / ATM, 'atm', { d: r.Pid / ATM < 10 ? 3 : 1, nota: `el real se aparta ${num(Math.abs(100 * (r.Pv - r.Pid) / r.Pid), 1)} %` }],
      ['Constante a', r.g.a / ATM, 'atm·L²/mol²', { d: 3 }], ['Constante b', r.g.b, 'L/mol', { d: 4 }], ['Volumen que ocupan las moléculas (n·b ÷ V)', 100 * r.frac, '%', { d: 2 }], ['Presión que «se pierde» por atracción (a·n²/V²)', r.atr / ATM, 'atm', { d: 3 }],
      ['Temperatura y presión reducidas (T/Tc, P/Pc)', `${num(r.Tr, 2)} y ${num(r.Pr, 3)}`, '', { nota: `Tc = ${num(r.g.Tc, 1)} K, Pc = ${num(r.g.Pc / ATM, 1)} atm` }],
      ['Velocidad cuadrática media', r.v.vrms, 'm/s', { d: 0, nota: `más probable ${num(r.v.vmp, 0)} m/s; media ${num(r.v.vmedia, 0)} m/s` }], ['Energía cinética media', (1.5 * 8.314 * r.Tk) / 1000, 'kJ/mol', { d: 3 }],
      [`Efusión del ${T(r.g.f)} frente al ${T(r.o.f)}`, Math.sqrt(r.Mo / r.M), 'veces', { d: 3, nota: 'ley de Graham: √(M₂ ÷ M₁)' }], ['Camino libre medio estimado', r.lib * 1e9, 'nm', { d: 1, nota: `diámetro molecular estimado con b: ${num(r.d * 1e12, 0)} pm` }],
    ],
    revision: (r) => [
      Math.abs(r.Z - 1) < 0.05 ? { ok: true, t: `El gas se comporta casi como ideal: Z = ${num(r.Z, 3)}, a menos del 5 % de 1.` } : r.Z < 1 ? { ok: null, t: `Z = ${num(r.Z, 3)} < 1: dominan las atracciones entre moléculas y el gas ejerce menos presión que uno ideal.` } : { ok: null, t: `Z = ${num(r.Z, 3)} > 1: domina el volumen propio de las moléculas, que deja menos espacio libre.` },
      ...(r.dos ? [{ ok: false, t: `Por debajo de la temperatura crítica (${num(r.g.Tc, 0)} K) y a esta presión, van der Waals admite líquido y vapor: parte del ${T(r.g.f)} podría condensarse.` }] : []),
      { ok: null, t: r.Tr > 2 && r.Pr < 0.3 ? 'Temperatura reducida alta y presión reducida baja: es la región donde la ley ideal funciona bien.' : 'Cerca del punto crítico (T/Tc y P/Pc del orden de 1) la ley ideal falla más.' },
    ],
    viendo: (r, p) => `El émbolo encierra ${num(p.n, 1)} mol de ${r.g.nombre} en ${util(p.V)} L. Las esferas se mueven más rápido al subir la temperatura (v ∝ √(T/M)); al bajar el volumen hay más choques contra las paredes por segundo y la presión sube a ${num(r.Pv / ATM, r.Pv / ATM < 10 ? 2 : 1)} atm.`,
    ojo: 'La temperatura de la ley de los gases va en kelvin. Con grados Celsius, a 0 °C la presión daría cero y a −10 °C saldría negativa.',
    modelo: (r, p) => [
      { t: 'Gas ideal', f: '<i>PV</i> = <i>nRT</i>', s: `<i>P</i> = ${num(p.n, 2)} × 0,082057 × ${num(r.Tk, 2)} ÷ ${util(p.V)} = <b>${num(r.Pid / ATM, 3)} atm</b>` },
      { t: 'Van der Waals', f: '(<i>P</i> + <i>a</i><i>n</i>²/<i>V</i>²)(<i>V</i> − <i>nb</i>) = <i>nRT</i>', s: `<i>P</i> = ${num(p.n, 2)}·<i>R</i>·${num(r.Tk, 1)} ÷ (${util(p.V)} − ${num(p.n * r.g.b, 4)}) − ${num(r.g.a / ATM, 3)}·${num(p.n, 2)}² ÷ ${util(p.V)}² = <b>${num(r.Pv / ATM, 3)} atm</b>` },
      { t: 'Constantes desde el punto crítico', f: '<i>a</i> = 27<i>R</i>²<i>T</i><sub>c</sub>² ÷ (64<i>P</i><sub>c</sub>);   <i>b</i> = <i>RT</i><sub>c</sub> ÷ (8<i>P</i><sub>c</sub>)', s: `<i>T</i><sub>c</sub> = ${num(r.g.Tc, 2)} K, <i>P</i><sub>c</sub> = ${num(r.g.Pc, 2)} bar` },
      { t: 'Teoría cinética', f: '<i>v</i><sub>rms</sub> = √(3<i>RT</i> ÷ <i>M</i>);   <i>E</i><sub>c</sub> = (3/2)<i>RT</i>', s: `√(3 × 8,314 × ${num(r.Tk, 1)} ÷ ${util(r.M / 1000, 4)} kg/mol) = <b>${num(r.v.vrms, 0)} m/s</b>` },
    ],
    grafica(r) {
      const Pmax = Math.max(60, Math.min(800, (r.Pv / ATM) * 2.2)), pts = (Tk) => { const o = []; for (let i = 1; i <= 80; i++) { const P = (Pmax * i) / 80; const c = Q.compresibilidad(P * ATM, Tk, r.g.a, r.g.b); o.push([P, c.Z]); } return o; };
      const vmax = r.v.vmp * 3.2, mb = (M) => { const o = []; for (let i = 0; i <= 120; i++) { const v = (vmax * i) / 120; o.push([v, Q.maxwell(v, M, r.Tk) * 1000]); } return o; };
      return [
        { titulo: r.Z < 1 ? 'A esta temperatura Z baja de 1 antes de subir: primero ganan las atracciones' : 'A esta temperatura Z ya está por encima de 1: gana el volumen de las moléculas', ejeX: { et: 'Presión', un: 'atm', min: 0, max: Pmax }, ejeY: { et: 'Factor de compresibilidad Z' }, series: [{ nombre: `${T(r.g.f)} a ${num(r.Tk - 273.15, 0)} °C`, color: 1, puntos: pts(r.Tk) }, { nombre: `${T(r.g.f)} a 2·T`, color: 3, puntos: pts(2 * r.Tk), guion: true }], refs: [{ y: 1, et: 'gas ideal', izq: 1 }], puntos: [{ x: r.Pv / ATM, y: r.Z, et: `Z = ${num(r.Z, 3)}` }] },
        { titulo: `Las moléculas más livianas son más rápidas y su distribución es más ancha`, ejeX: { et: 'Rapidez', un: 'm/s', min: 0, max: Math.max(vmax, r.vo.vmp * 3.2) }, ejeY: { et: 'Fracción de moléculas por m/s', un: '×10⁻³', min: 0 }, series: [{ nombre: T(r.g.f), color: 1, puntos: mb(r.M), area: true }, { nombre: T(r.o.f), color: 2, puntos: mb(r.Mo) }], refs: [{ x: r.v.vmp, et: 'v más probable', fila: 0 }, { x: r.v.vrms, et: 'v cuadrática media', fila: 1 }] },
      ];
    },
    niveles: 3,
    reto(z) {
      if (z.nivel === 1) { const n = z.paso(0.5, 5, 0.5), V = z.paso(2, 30, 1), t = z.paso(0, 100, 5), P = (n * 0.082057 * (t + 273.15)) / V; return { q: `¿Qué presión ejercen ${num(n, 1)} mol de un gas ideal en ${V} L a ${t} °C?`, r: P, un: 'atm', e: `P = nRT ÷ V = ${num(n, 1)} × 0,082057 × ${num(t + 273.15, 2)} ÷ ${V} = ${num(P, 3)} atm.` }; }
      if (z.nivel === 2) { const g = z.de(['CO2', 'NH3', 'Cl2', 'CH4']), c = Q.vanDerWaals(g), n = z.paso(1, 5, 0.5), V = z.paso(1, 6, 0.5), Tk = 273.15 + z.paso(0, 80, 10), P = Q.presionVdW(n, V, Tk, c.a, c.b) / ATM; return { q: `Con van der Waals (a = ${num(c.a / ATM, 3)} atm·L²/mol², b = ${num(c.b, 4)} L/mol), ¿qué presión ejercen ${num(n, 1)} mol de ${T(c.f)} en ${num(V, 1)} L a ${num(Tk - 273.15, 0)} °C?`, r: P, un: 'atm', e: `P = nRT ÷ (V − nb) − a·n²/V² = ${num((n * 0.082057 * Tk) / (V - n * c.b), 3)} − ${num((c.a / ATM) * n * n / (V * V), 3)} = ${num(P, 3)} atm.` }; }
      const g = z.de(['O2', 'CO2', 'Cl2', 'SO2', 'CH4']), t = z.paso(20, 90, 5), tx = t * Math.sqrt(Q.masaMolar(g) / Q.masaMolar('He')); return { q: `Un volumen de helio tarda ${t} s en escapar por un orificio. ¿Cuánto tarda el mismo volumen de ${T(g)} en las mismas condiciones?`, r: tx, un: 's', e: `Graham: t₂/t₁ = √(M₂/M₁) = √(${num(Q.masaMolar(g), 2)} ÷ 4,003) = ${num(tx / t, 3)}; t = ${num(tx, 1)} s.` };
    },
    teoria: [
      { t: 'Ecuación de estado y teoría cinética', p: ['La ley del gas ideal resume las leyes de Boyle, Charles y Avogadro. La teoría cinética la deduce suponiendo moléculas puntuales en movimiento al azar, choques elásticos y ninguna fuerza entre ellas: la presión es el impulso que transfieren a las paredes por unidad de área y tiempo, y la energía cinética media de traslación solo depende de la temperatura.'], ec: '<i>PV</i> = <i>nRT</i>;   <i>E</i><sub>c</sub> = (3/2)<i>RT</i> por mol' },
      { t: 'Distribución de Maxwell-Boltzmann', p: ['Las moléculas no tienen todas la misma rapidez. La fracción con rapidez entre v y v + dv sigue la distribución de Maxwell-Boltzmann; de ella salen la rapidez más probable √(2RT/M), la media √(8RT/πM) y la cuadrática media √(3RT/M). Al subir la temperatura o bajar la masa molar, la curva se ensancha y se corre a la derecha: más moléculas superan una energía dada, lo que explica la evaporación y la velocidad de las reacciones.'], ec: '<i>f</i>(<i>v</i>) = 4π(<i>M</i>/2π<i>RT</i>)<sup>3/2</sup> <i>v</i>² e<sup>−<i>Mv</i>²/2<i>RT</i></sup>' },
      { t: 'Gases reales y van der Waals', p: ['A presión alta o temperatura baja fallan los dos supuestos del gas ideal. El término b resta el volumen que ocupan las moléculas (unas cuatro veces su volumen propio por mol) y el término a·n²/V² resta la presión que se pierde porque las moléculas que van a chocar con la pared son atraídas hacia el interior. Las dos constantes se obtienen del punto crítico, donde la isoterma tiene un punto de inflexión horizontal.'], ec: '(<i>P</i> + <i>a</i><i>n</i>²/<i>V</i>²)(<i>V</i> − <i>nb</i>) = <i>nRT</i>' },
      { t: 'Factor de compresibilidad y estados correspondientes', p: ['Z = PV/(nRT) vale 1 en el gas ideal. A presiones moderadas Z < 1 porque dominan las atracciones; a presiones altas Z > 1 porque domina el volumen excluido. Gases distintos a la misma temperatura y presión reducidas (T/Tc, P/Pc) tienen casi el mismo Z: es el principio de los estados correspondientes que usan los diagramas generalizados de ingeniería.'] },
      { t: 'Aplicaciones en ingeniería del agua', p: ['El aire de los difusores de aireación, el biogás de un digestor (metano y CO₂) y el cloro de los cilindros se dimensionan con estas ecuaciones. El cloro se almacena licuado: a 20 °C se condensa a unos 6,8 bar, por eso el cilindro tiene líquido abajo y gas arriba, y el caudal que puede entregar depende del calor que absorbe para evaporarse.'] },
    ],
    supuestos: ['Van der Waals es la ecuación de gas real más sencilla: da tendencias correctas, pero puede equivocarse en un 10 % o más cerca del punto crítico; en ingeniería se usan Peng-Robinson o tablas.', 'Las constantes a y b salen de Tc y Pc (CRC Handbook); por eso coinciden con la tabla de Chang en 1 % a 2 %.', 'Cuando la cúbica tiene tres raíces se toma la de gas (la mayor).', 'El diámetro molecular se estima con b y sirve solo para el orden de magnitud del camino libre medio.', 'Las moléculas de la escena son ilustrativas: su número y su rapidez son proporcionales, no reales.'],
    preguntas: [
      ['¿Por qué el H₂ tiene Z > 1 casi a cualquier presión a 25 °C, mientras el CO₂ tiene Z < 1?', 'El H₂ casi no se atrae (a = 0,25 bar·L²/mol²) y a 25 °C solo se nota el volumen de sus moléculas. El CO₂ se atrae 15 veces más (a = 3,66) y ocupa menos de lo que predice el gas ideal. A presiones muy altas también pasa a Z > 1: en este modelo, desde unos 410 bar.'],
      ['Con la gráfica de Z, ¿a qué presión el CO₂ a 25 °C se aparta un 10 % del gas ideal?', 'Cerca de 22 bar, donde Z = 0,90. A 1 bar la diferencia es de 0,4 %: para el aire y los gases del agua, la ecuación ideal basta.'],
      ['¿Qué gases de la lista se acercan más al ideal a temperatura ambiente y por qué?', 'Helio, neón, hidrógeno y nitrógeno: a 1 bar se apartan menos de 0,1 %. Son partículas pequeñas y apolares, con poca atracción. Los que más se apartan son el propano, el SO₂, el cloro y el agua.'],
      ['Explica con la distribución de Maxwell-Boltzmann por qué el agua se evapora a temperatura ambiente aunque no hierva.', 'Siempre hay moléculas en la cola de la distribución con energía suficiente para escapar de la superficie. Al irse las más rápidas, el resto queda más frío: por eso el sudor refresca. Al calentar, esa cola crece mucho.'],
    ],
    quiz: [
      ['Un gas a 25 °C se calienta hasta 50 °C en un recipiente rígido. Su presión', ['sube cerca de 8 %', 'se duplica', 'no cambia', 'sube 25 %'], 'Cuenta la temperatura absoluta: 323 ÷ 298 = 1,08.'],
      ['A la misma temperatura, las moléculas de H₂ y las de O₂ tienen la misma', ['energía cinética media', 'velocidad media', 'cantidad de movimiento', 'densidad a igual presión'], 'La energía media solo depende de T: (3/2)kT. El H₂ va cuatro veces más rápido porque pesa 16 veces menos.'],
      ['En la ecuación de van der Waals, b representa', ['el volumen que ocupan las propias moléculas', 'la atracción entre las moléculas', 'la presión a la que el gas se licúa', 'la energía cinética por mol'], 'El término (V − nb) es el espacio libre. La atracción está en a·n²/V².'],
      ['Un gas real se parece más a uno ideal cuando está a', ['baja presión y alta temperatura', 'alta presión y baja temperatura', 'alta presión y alta temperatura', 'baja presión y baja temperatura'], 'Lejos unas de otras y rápidas, las moléculas casi no notan su volumen ni su atracción.'],
      ['A 2.600 m la presión es de 74 kPa. La presión parcial de O₂ en el aire seco es de unos', ['15 kPa', '21 kPa', '74 kPa', '7 kPa'], '0,21 × 74 = 15,5 kPa. La proporción de oxígeno es la misma que en la costa; lo que baja es la presión total.'],
    ],
    resuelto: () => { const n = 3000 / 44.009, T = 298.15, v = Q.vanDerWaals('CO2'), pi = (n * RB * T) / 40, pr = Q.presionVdW(n, 40, T, v.a, v.b); return { q: 'Un tanque de 40 L guarda 3,00 kg de CO₂ a 25 °C. Compara la presión del gas ideal con la de van der Waals (a = 3,657 bar·L²/mol²; b = 0,04285 L/mol).', pasos: [
      ['Moles', '', `<i>n</i> = 3.000 ÷ 44,01 = ${num(n, 2)} mol`], ['Gas ideal', 'Con <i>R</i> = 0,083145 bar·L/(mol·K).', `<i>P</i> = ${num(n, 2)} × 0,083145 × 298,15 ÷ 40 = ${num(pi, 1)} bar`], ['Volumen libre', 'Las moléculas ocupan parte del tanque.', `<i>V</i> − <i>nb</i> = 40 − ${num(n, 2)} × 0,04285 = ${num(40 - n * v.b, 2)} L`], ['Atracción', '', `<i>an</i>²/<i>V</i>² = 3,657 × ${num(n, 2)}² ÷ 40² = ${num((v.a * n * n) / 1600, 2)} bar`], ['Van der Waals', '', `<i>P</i> = ${num((n * RB * T) / (40 - n * v.b), 2)} − ${num((v.a * n * n) / 1600, 2)} = ${num(pr, 1)} bar`],
    ], r: `${num(pr, 1)} bar, ${num((100 * (pi - pr)) / pi, 0)} % menos que el ideal. A esta presión las atracciones pesan más que el volumen propio.` }; },
    practica: {
      titulo: 'Volumen molar del hidrógeno con magnesio y ácido', objetivo: 'Recoger sobre agua el hidrógeno que produce una masa conocida de magnesio y hallar el volumen molar y la constante R.',
      materiales: ['Cinta de magnesio de 30 mg (unos 3 cm), pesada con 0,1 mg', 'HCl 3 mol/L, 10 mL', 'Tubo graduado de 50 mL y tapón con un agujero', 'Hilo de cobre para sujetar el magnesio', 'Vaso de 600 mL con agua, termómetro y barómetro'],
      seguridad: ['El hidrógeno arde y puede explotar: trabaja sin llamas y con ventilación.', 'El HCl 3 mol/L quema la piel y los ojos: gafas y guantes.', 'Neutraliza el ácido que sobre con bicarbonato antes de verterlo.'],
      pasos: ['Pon 10 mL del ácido en el tubo y llénalo despacio con agua, sin que se mezclen.', 'Sujeta el magnesio con el hilo de cobre cerca de la boca y pon el tapón.', 'Invierte el tubo dentro del vaso con agua: el ácido baja y llega al metal.', 'Espera a que no salgan burbujas y golpea el tubo para soltar las que queden.', 'Iguala el nivel del agua dentro y fuera del tubo, y lee el volumen.', 'Anota la temperatura del agua y la presión del aire.'],
      registro: { cols: ['Dato', 'Ensayo 1', 'Ensayo 2', 'Ensayo 3'], filas: [['Masa de Mg (mg)'], ['Volumen de gas (mL)'], ['Temperatura (°C)'], ['Presión del aire (kPa)']] },
      calculo: { campos: [['m', 'Masa de magnesio', 'mg', 30], ['V', 'Volumen de gas', 'mL', 31.5], ['t', 'Temperatura', '°C', 25], ['P', 'Presión del aire', 'kPa', 101]], formula: '<i>P</i><sub>H₂</sub> = <i>P</i> − <i>P</i><sub>vapor</sub>;   <i>V</i><sub>m</sub> = <i>V</i>·(<i>P</i><sub>H₂</sub>/101,325)·(273,15/<i>T</i>)/<i>n</i>', f(v) { const n = v.m / 1000 / 24.305, pv = Q.presionVapor(v.t), p = v.P - pv, T = v.t + 273.15, Vn = ((v.V / 1000) * (p / 101.325) * 273.15) / T; if (!(p > 0) || !(n > 0)) throw new Error('Revisa la presión y la masa de magnesio.'); return [['Presión del H₂ seco', p, 'kPa', { d: 1 }], ['Moles de H₂', n * 1000, 'mmol', { d: 3 }], ['Volumen molar a 0 °C y 1 atm', Vn / n, 'L/mol', { d: 2, nota: 'valor aceptado: 22,41' }], ['Constante R', (p * v.V) / 1000 / (n * T), 'J/(mol·K)', { d: 2, nota: 'valor aceptado: 8,314' }]]; } },
      analisis: ['¿Qué pasa con el volumen molar si no restas la presión de vapor del agua?', 'Una burbuja de aire de 1 mL quedó en el tubo desde el principio. ¿Cuánto cambia el resultado?', 'Escribe la ecuación y di por qué un mol de Mg da un mol de H₂.'],
      errores: ['No limpiar la capa de óxido del magnesio con lija: parte de la masa no produce gas.', 'Leer el volumen sin igualar los niveles.'], fuentes: ['chang', 'brown'],
    },
    fuentes: ['chang', 'atkins', 'brown', 'crc'],
    escena: {
      cam: { az: 0.5, pol: 1.24, dist: 13.2, y: 2.75 },
      crear(T3, g) {
        const o = { T: T3, g, h: 3 }, me = { rug: 0.26, met: 0.88 }; g.add(T3.sombra(2.6)); const c = T3.cilindro(1.25, 1.25, 4.7, '#DDF3F7', { op: 0.17, rug: 0.05, lado: 2, abierto: true }); c.position.y = 2.5; c.renderOrder = 4; g.add(c); [0.14, 4.86].forEach((y) => { const b = T3.cilindro(1.42, 1.42, 0.24, '#8FA0A8', me); b.position.y = y; if (y > 1) { b.material = T3.mat('#8FA0A8', { ...me }); b.scale.set(1, 0.6, 1); b.visible = false; } g.add(b); });
        [0, 1, 2].forEach((i) => { const a = (i * 2 * Math.PI) / 3 + 0.5; g.add(T3.barra([1.36 * Math.cos(a), 0.2, 1.36 * Math.sin(a)], [1.36 * Math.cos(a), 5, 1.36 * Math.sin(a)], 0.04, '#C9D3D7', me)); }); const an = T3.aro(1.36, 0.06, '#8FA0A8', me); an.rotation.x = Math.PI / 2; an.position.y = 5; g.add(an);
        o.emb = new THREE.Group(); const disco = T3.cilindro(1.21, 1.21, 0.24, '#B7C3CC', me), junta = T3.cilindro(1.225, 1.225, 0.07, '#1F2E35', { rug: 0.7 }); o.emb.add(disco, junta, T3.barra([0, 0.1, 0], [0, 2.3, 0], 0.1, '#C9D3D7', me)); o.pesa = T3.cilindro(0.62, 0.62, 1, '#4A5B63', { rug: 0.35, met: 0.7 }); o.emb.add(o.pesa); g.add(o.emb);
        o.en = T3.enjambre({ n: 260, r: 0.062, color: '#9AA6AE', cil: { r: 1.15, h: 3 }, y0: 0.28, vel: 1.4 }); g.add(o.en.obj); o.m = T3.medidor({ w: 1.5, titulo: 'manómetro' }); o.m.g.position.set(2.7, 0, 0.7); o.m.g.rotation.y = -0.3; g.add(o.m.g, T3.tubo([[1.3, 0.45, 0.1], [1.9, 0.5, 0.2], [2.2, 0.2, 0.1], [2.5, 0.2, 0.15]], 0.05, '#1F2E35', { rug: 0.6 })); g.position.x = -0.7; return o;
      },
      actualizar(o, r, p) { o.meta = 0.5 + (3.6 * Math.log(p.V / 0.05)) / Math.log(1000); o.en.color(COLOR[p.gas] || '#9AA6AE').meta(40 + 11 * p.n); o.vel = 0.5 * Math.sqrt(r.Tk / r.M) / Math.sqrt(298 / 44); const P = r.Pv / ATM; o.m.texto(num(P, P < 10 ? 2 : P < 100 ? 1 : 0), 'atm'); const h = Math.max(0.05, Math.min(1.5, 0.28 * Math.log10(1 + Math.max(0, P)) + 0.05)); o.pesa.scale.y = h; o.pesa.position.y = 2.3 + h / 2; },
      animar(o, t, dt) { o.h += ((o.meta || 3) - o.h) * Math.min(1, dt * 4); o.emb.position.y = 0.26 + o.h + 0.12; o.en.alto(o.h); o.en.vel = Math.min(6, o.vel || 1.4); o.en.mover(dt); },
    },
  });
})();
