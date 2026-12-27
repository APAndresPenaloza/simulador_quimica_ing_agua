/* Unidad 1. Energía y estados del agua. */
(function () {
  const { motor: Q, formato: F } = QUIM, { num, util } = F;
  /** Temperatura y fracciones de hielo, líquido y vapor cuando ya se entregó la parte k (0 a 1) del calor. */
  function estado(r, p, k) {
    let q = Math.abs(r.total) * k, T = p.t1, f = p.t1 < 0 || (p.t1 === 0 && p.t2 < 0) ? [1, 0, 0] : p.t1 > r.tb ? [0, 0, 1] : [0, 1, 0];
    for (const e of r.etapas) {
      const x = e.q ? Math.min(1, q / e.q) : 1; T = e.de + (e.a - e.de) * x;
      if (e.n === 'fundir') f = [1 - x, x, 0]; else if (e.n === 'congelar') f = [x, 1 - x, 0]; else if (e.n === 'evaporar') f = [0, 1 - x, x]; else if (e.n === 'condensar') f = [0, x, 1 - x];
      q -= e.q; if (q <= 1e-9) break;
    }
    return { T, f };
  }
  QUIM.modulo({
    id: 'fases', sim: 'Tp', grupo: 'general', unidad: 'U1', orden: 2, corto: 'Energía y estados del agua', titulo: 'Energía y estados del agua',
    claves: 'calor latente específico fusión vaporización sublimación ebullición altitud curva de calentamiento hielo vapor evaporación',
    idea: 'Calentar agua suma calores sensibles (m·c·ΔT) y latentes (m·L). El calor de vaporización, 2257 J/g, es más de cinco veces el que lleva el agua de 0 a 100 °C, y la temperatura de ebullición baja con la presión, es decir, con la altitud.',
    controles: [
      { id: 'm', et: 'Masa de agua', un: 'g', min: 10, max: 1000, paso: 10, ini: 250 },
      { id: 't1', et: 'Temperatura inicial', un: '°C', min: -30, max: 130, paso: 1, ini: -10 },
      { id: 't2', et: 'Temperatura final', un: '°C', min: -30, max: 130, paso: 1, ini: 120 },
      { id: 'k', et: 'Calor entregado hasta ahora', un: '%', min: 0, max: 100, paso: 1, ini: 45 },
      { id: 'h', et: 'Altitud', un: 'm', min: 0, max: 5000, paso: 50, ini: 0, ayuda: 'Santa Marta, 0 m; Bogotá, 2.600 m; lagunas de la Sierra Nevada, 4.300 m.' },
    ],
    escenarios: [['De hielo a vapor', { m: 250, t1: -10, t2: 120, k: 45, h: 0 }], ['Agua hirviendo en Bogotá', { m: 1000, t1: 15, t2: 95, k: 40, h: 2600 }], ['Derretir granizo', { m: 500, t1: -5, t2: 20, k: 50, h: 2600 }], ['Condensar vapor', { m: 100, t1: 120, t2: 25, k: 50, h: 0 }]],
    calcular(p) { const P = Q.presionAltitud(p.h), r = Q.calorAgua(p.m, p.t1, p.t2, P), fase = r.etapas.filter((e) => e.L).reduce((s, e) => s + e.q, 0); return { ...r, P, fase, ahora: estado(r, p, p.k / 100) }; },
    resultados: (r, p) => [
      [r.total < 0 ? 'Calor que se libera' : 'Calor necesario', Math.abs(r.total), 'kJ', { principal: 1 }], ['Temperatura ahora', num(r.ahora.T, 1), '°C', { principal: 1 }],
      ...r.etapas.map((e) => [e.n[0].toUpperCase() + e.n.slice(1) + (e.c ? `, de ${num(e.de, 0)} a ${num(e.a, 0)} °C` : ` a ${num(e.de, 0)} °C`), e.q, 'kJ']),
      ['El agua hierve a', num(r.tb, 1), '°C', { nota: `Presión de ${num(r.P, 1)} kPa` }], ...(r.total > 0 ? [['Con una hornilla de 1.000 W', r.total / 60, 'min', { nota: 'Si no se perdiera calor' }]] : []),
    ],
    viendo: (r) => { const [s, l, v] = r.ahora.f, t = num(r.ahora.T, 0) + ' °C'; return s > 0 && l > 0 ? `A ${t} conviven hielo (${num(s * 100, 0)} %) y agua líquida. El calor latente rompe la red de puentes de hidrógeno del hielo: la temperatura no cambia hasta que todo se funde.` : l > 0 && v > 0 ? r.total < 0 ? `A ${t} el vapor se condensa: queda el ${num(v * 100, 0)} %. Al condensarse, las moléculas liberan el calor latente de vaporización.` : `A ${t} el agua hierve: el ${num(v * 100, 0)} % ya es vapor. El calor se invierte en vencer las fuerzas intermoleculares (calor latente), por eso la temperatura no cambia mientras dura la ebullición.` : s === 1 ? `Hielo a ${t}: cada molécula forma cuatro puentes de hidrógeno en una red hexagonal abierta, menos densa que el líquido; por eso el hielo flota.` : v === 1 ? `Vapor a ${t}: las moléculas se mueven libres y separadas, y las fuerzas intermoleculares son casi despreciables.` : `Agua líquida a ${t}: los puentes de hidrógeno se rompen y se rehacen en picosegundos, y las moléculas se deslizan unas sobre otras.`; },
    ojo: 'Mientras el agua hierve o el hielo se derrite, la temperatura no sube aunque siga entrando calor. Ese calor latente cambia el estado, no la temperatura.',
    modelo: (r, p) => [
      { t: 'Cambio de temperatura', f: '<i>Q</i> = <i>m</i>·<i>c</i>·Δ<i>T</i>', s: r.etapas.filter((e) => e.c).map((e) => `${num(p.m, 0)} × ${util(e.c, 4)} × ${num(Math.abs(e.a - e.de), 1)} = ${util(e.q, 4)} kJ`).join('<br>') || 'En este recorrido no cambia la temperatura' },
      { t: 'Cambio de estado', f: '<i>Q</i> = <i>m</i>·<i>L</i>', s: r.etapas.filter((e) => e.L).map((e) => `${num(p.m, 0)} × ${num(e.L, 0)} = ${util(e.q, 4)} kJ`).join('<br>') || 'En este recorrido no hay cambio de estado' },
      { t: 'Temperatura de ebullición (Antoine)', f: '<i>T</i> = 1.730,63 ÷ (8,07131 − log <i>P</i>) − 233,426', s: `<i>P</i> = ${num(r.P / 0.1333224, 0)} mmHg → <i>T</i> = <b>${num(r.tb, 1)} °C</b>` },
    ],
    grafica(r, p) {
      const baja = r.total < 0; let q = 0; const pt = [[0, p.t1]]; r.etapas.forEach((e) => { q += e.q; pt.push([q, e.a]); });
      return { titulo: r.fase / Math.abs(r.total || 1) > 0.5 ? `El ${num((100 * r.fase) / Math.abs(r.total), 0)} % del calor se va en cambiar de estado` : 'Temperatura mientras entra o sale calor', ejeX: { et: baja ? 'Calor liberado' : 'Calor entregado', un: 'kJ', min: 0 }, ejeY: { et: 'Temperatura', un: '°C', min: Math.min(-5, p.t1, p.t2) - 5, max: Math.max(p.t1, p.t2, 10) + 12 }, series: [{ nombre: 'Temperatura', color: 1, puntos: pt }], refs: [{ y: 0, et: 'fusión, 0 °C', izq: !baja && p.t1 >= 0 }, { y: r.tb, et: `ebullición, ${num(r.tb, 0)} °C`, izq: !baja }], puntos: [{ x: (Math.abs(r.total) * p.k) / 100, y: r.ahora.T, et: num(r.ahora.T, 0) + ' °C' }] };
    },
    niveles: 3,
    reto(z) {
      if (z.nivel === 2) { const m = z.paso(50, 500, 10), t1 = z.paso(-20, -2, 1), t2 = z.paso(20, 90, 5), q = m * (2.09 * -t1 + 334 + 4.184 * t2) / 1000; return { q: `¿Cuánto calor (kJ) hace falta para llevar ${m} g de hielo de ${num(t1, 0)} °C a agua líquida a ${t2} °C? (c<sub>hielo</sub> = 2,09 J/(g·°C), L<sub>f</sub> = 334 J/g, c<sub>agua</sub> = 4,184 J/(g·°C))`, r: q, un: 'kJ', e: `Tres tramos: calentar el hielo, fundirlo y calentar el agua. q = ${m}·2,09·${-t1} + ${m}·334 + ${m}·4,184·${t2} = ${num(m * 2.09 * -t1, 0)} + ${num(m * 334, 0)} + ${num(m * 4.184 * t2, 0)} J = ${num(q, 1)} kJ.` }; }
      if (z.nivel === 3) { const h = z.de([1000, 1500, 2000, 2600, 3000, 3600]), P = Q.presionAltitud(h), Tb = 1 / (1 / 373.15 - (8.314 * Math.log(P / 101.325)) / 40660) - 273.15; return { q: `Con la ecuación de Clausius-Clapeyron (ΔH<sub>vap</sub> = 40,66 kJ/mol), ¿a qué temperatura hierve el agua a ${h} m de altitud, donde la presión es ${num(P, 1)} kPa?`, r: Tb, un: '°C', abs: 0.3, e: `1/T = 1/373,15 − (R/ΔH)·ln(P/101,325) = 1/373,15 − (8,314/40 660)·ln(${num(P / 101.325, 3)}) → T = ${num(Tb + 273.15, 1)} K = ${num(Tb, 1)} °C.` }; }
      const m = z.paso(100, 900, 50), a = z.ent(15, 30), b = z.ent(60, 95); if (z.ent(0, 1)) return { q: `¿Cuántos kJ se necesitan para calentar ${m} g de agua de ${a} a ${b} °C? (c = 4,184 J/(g·°C))`, r: (m * 4.184 * (b - a)) / 1000, un: 'kJ', e: `Q = ${m} × 4,184 × ${b - a} = ${num(m * 4.184 * (b - a), 0)} J = ${util((m * 4.184 * (b - a)) / 1000, 4)} kJ.` }; return { q: `¿Cuántos kJ se llevan ${m} g de agua al evaporarse a 100 °C? (L = 2.257 J/g)`, r: (m * 2257) / 1000, un: 'kJ', e: `Q = ${m} × 2.257 = ${num(m * 2257, 0)} J = ${util((m * 2257) / 1000, 4)} kJ.` }; },
    teoria: [
      { t: 'Calor sensible y capacidad calorífica', p: ['Mientras no cambia de fase, el calor que recibe una sustancia sube su temperatura en proporción a su masa y a su calor específico. El del agua líquida, 4,18 J/(g·°C), es de los más altos que existen porque buena parte de la energía se gasta en romper puentes de hidrógeno; por eso los océanos y los embalses amortiguan los cambios de temperatura del clima.'], ec: '<i>q</i> = <i>m</i>·<i>c</i>·Δ<i>T</i>' },
      { t: 'Calor latente', p: ['Durante la fusión o la ebullición la temperatura no cambia: la energía separa las moléculas sin aumentar su energía cinética media. El agua necesita 334 J/g para fundirse y 2257 J/g para evaporarse a 100 °C. La evaporación de los océanos y la condensación en las nubes transportan así enormes cantidades de energía: es el motor del ciclo hidrológico.'], ec: '<i>q</i> = <i>m</i>·<i>L</i>' },
      { t: 'Diagrama de fases del agua', p: ['Las curvas de equilibrio sólido-líquido, líquido-vapor y sólido-vapor se cruzan en el punto triple (0,01 °C y 611,657 Pa), y la curva líquido-vapor termina en el punto crítico (373,946 °C y 22,064 MPa), según la formulación IAPWS-95. La curva sólido-líquido del agua tiene pendiente negativa: el hielo es menos denso que el agua líquida, y al aumentar la presión se funde.'] },
      { t: 'Presión de vapor y ebullición', p: ['Un líquido hierve cuando su presión de vapor iguala a la presión exterior. La ecuación de Clausius-Clapeyron relaciona la presión de vapor con la temperatura a través de la entalpía de vaporización. En Bogotá, a 2600 m, la presión es unos 74 kPa y el agua hierve cerca de 91 °C: los alimentos tardan más en cocinarse y hervir el agua para desinfectarla toma más tiempo.'], ec: 'ln(<i>P</i>₂/<i>P</i>₁) = −(Δ<i>H</i><sub>vap</sub>/<i>R</i>)·(1/<i>T</i>₂ − 1/<i>T</i>₁)' },
    ],
    supuestos: ['Calores específicos constantes en cada fase: hielo 2,09, agua 4,184 y vapor 2,01 J/(g·°C); calores latentes de 334 y 2257 J/g a 1 atm.', 'La temperatura de ebullición con la altitud sale de la presión de la atmósfera estándar y de la ecuación de Antoine.', 'Sin pérdidas de calor: toda la energía entregada la absorbe el agua.', 'El vapor sobrecalentado se trata como gas a presión constante.'],
    preguntas: [
      ['¿Por qué una quemadura con vapor a 100 °C es más grave que una con agua a 100 °C?', 'Cada gramo de vapor suelta 2.257 J al condensarse en la piel y otros 264 J al enfriarse hasta 37 °C. El agua líquida solo entrega los 264 J: casi diez veces menos.'],
      ['Con la gráfica de calentamiento, ¿qué tramo consume más energía y qué consecuencia tiene para el clima?', 'La vaporización, la meseta más larga. El agua que se evapora del mar se lleva esa energía y la entrega al condensarse en las nubes: así viaja el calor en la atmósfera. También por eso una zona con mar o bosque cambia menos de temperatura.'],
      ['¿Por qué el hielo flota y qué importancia tiene para la vida en un lago en invierno?', 'En el hielo cada molécula hace cuatro puentes de hidrógeno y queda una red abierta: 0,917 g/cm³ frente a 1,000 del líquido. El hielo cubre el lago y lo aísla; abajo queda agua a 4 °C, donde siguen vivos los peces.'],
      ['Calcula cuánto tarda en hervir 1 L de agua en Bogotá y en Santa Marta con la misma hornilla.', 'En Bogotá, de 17 a 91,4 °C: 311 kJ. En Santa Marta, de 28 a 100 °C: 301 kJ. Con 1 kW útil son 5,2 y 5,0 minutos, casi igual. Lo que cambia es la cocción: a 91 °C los alimentos tardan más.'],
    ],
    quiz: [
      ['Un agua hierve a 100 °C y 1 atm. Si subes la llama', ['sigue a 100 °C y se evapora más rápido', 'sube a más de 100 °C', 'deja de evaporarse', 'baja un poco su temperatura'], 'Todo el calor extra se usa en separar moléculas. La temperatura solo vuelve a subir cuando no queda líquido.'],
      ['Evaporar 1 kg de agua que ya está a 100 °C pide', ['2.257 kJ', '418 kJ', '334 kJ', '4,18 kJ'], 'Es el calor latente de vaporización. Los 334 kJ son los de fundir 1 kg de hielo y los 418, los de calentarlo de 0 a 100 °C.'],
      ['En Bogotá el agua hierve cerca de 91 °C porque', ['la presión atmosférica es menor', 'el aire es más frío', 'el agua tiene menos sales', 'la gravedad es menor'], 'El agua hierve cuando su presión de vapor iguala a la del aire: 74 kPa a 2.600 m, frente a 101 kPa al nivel del mar.'],
      ['En la curva de calentamiento el tramo del hielo es más empinado que el del agua porque', ['su calor específico es la mitad', 'tiene menos masa', 'su calor de fusión es menor', 'el hielo es mal conductor'], 'Con el mismo calor, el hielo (2,09 J/(g·°C)) sube el doble de grados que el agua (4,18).'],
      ['A 0 °C, el calor de sublimación del hielo es igual', ['al de fusión más el de vaporización', 'al de fusión solamente', 'al de vaporización menos el de fusión', 'al calor específico del hielo'], 'La entalpía no depende del camino: 334 + 2.501 = 2.835 J/g. Es un caso de la ley de Hess.'],
    ],
    resuelto: () => { const q = 500 * 4.184 * 20, g = 2.09 * 10 + 334 + 4.184 * 8, m = q / g; return { q: '¿Cuánto hielo a −10 °C hay que agregar a 500 g de agua a 28 °C para dejarla en 8 °C? No hay pérdidas de calor.', pasos: [
      ['Calor que pierde el agua', '', `500 × 4,184 × (28 − 8) = ${num(q, 0)} J`], ['Calor que toma cada gramo de hielo', 'Primero se calienta hasta 0 °C, luego se funde y al final el agua fría sube hasta 8 °C.', `2,09 × 10 + 334 + 4,184 × 8 = ${num(g, 1)} J/g`], ['Igualar', '', `<i>m</i> = ${num(q, 0)} ÷ ${num(g, 1)} = ${num(m, 0)} g`],
    ], r: `${num(m, 0)} g de hielo. El 86 % del enfriamiento lo hace la fusión: por eso el hielo enfría mucho más que la misma masa de agua a 0 °C.` }; },
    practica: {
      titulo: 'Calor de fusión del hielo', objetivo: 'Medir el calor latente de fusión con un calorímetro sencillo y comparar con el valor de tabla, 334 J/g.',
      materiales: ['Dos vasos de icopor, uno dentro del otro, con tapa', 'Termómetro de 0,1 °C', 'Balanza de 0,1 g', 'Agua a unos 40 °C y cubos de hielo', 'Toallas de papel'],
      seguridad: ['Mide la temperatura del agua antes de tocarla.', 'Seca de inmediato lo que se derrame.', 'El agua usada puede ir al desagüe.'],
      pasos: ['Pesa el calorímetro vacío, agrega unos 150 g de agua a 40 °C y vuelve a pesar.', 'Anota la temperatura cada 30 s durante 2 minutos, con la tapa puesta.', 'Toma dos cubos de hielo que lleven unos minutos fuera del congelador, sécalos con papel y échalos.', 'Agita suave hasta que no quede hielo y anota la temperatura más baja.', 'Pesa otra vez: el aumento es la masa de hielo.', 'Repite dos veces más.'],
      registro: { cols: ['Dato', 'Ensayo 1', 'Ensayo 2', 'Ensayo 3'], filas: [['Masa de agua (g)'], ['Temperatura inicial (°C)'], ['Temperatura final (°C)'], ['Masa de hielo (g)']] },
      calculo: { campos: [['m', 'Masa de agua', 'g', 150], ['T1', 'Temperatura inicial', '°C', 40], ['T2', 'Temperatura final', '°C', 17], ['h', 'Masa de hielo', 'g', 36]], formula: '<i>L</i> = <i>m·c</i>·(<i>T</i><sub>1</sub> − <i>T</i><sub>2</sub>)/<i>m</i><sub>hielo</sub> − <i>c·T</i><sub>2</sub>', f(v) { if (!(v.T1 > v.T2) || v.h <= 0) throw new Error('El agua tiene que enfriarse y la masa de hielo debe ser mayor que cero.'); const q = v.m * 4.184 * (v.T1 - v.T2), L = q / v.h - 4.184 * v.T2; return [['Calor que cedió el agua', q, 'J', { d: 0 }], ['Calor de fusión', L, 'J/g', { cifras: 4 }], ['Diferencia con 334 J/g', (100 * (L - 334)) / 334, '%', { d: 1 }]]; } },
      analisis: ['Si el hielo estaba mojado, parte de su masa ya era agua. ¿El calor de fusión te sale mayor o menor?', 'Conviene empezar tantos grados por encima del ambiente como se termina por debajo. ¿Por qué?', '¿Qué error aporta el calorímetro, que también se enfría? ¿Cómo lo medirías?'],
      errores: ['Usar hielo recién sacado del congelador: está a −18 °C y toma más calor.', 'Leer la temperatura antes de que se funda todo.'], fuentes: ['chang', 'petrucci'],
    },
    fuentes: ['chang', 'atkins', 'iapws', 'crc'],
    escena: {
      cam: { az: 0.55, pol: 1.2, dist: 13.2, y: 1.75 },
      crear(T, g) {
        const n = 108, W = 2.1, o = { T, n, W, H: 3.9, P: [], U: [], R: [], S: [], x: new THREE.Object3D() }, gO = new THREE.SphereGeometry(0.19, 22, 16), gH = new THREE.SphereGeometry(0.115, 18, 12);
        o.O = new THREE.InstancedMesh(gO, T.mat('#E5484D', { rug: 0.26 }), n); o.Hs = new THREE.InstancedMesh(gH, T.mat('#F4F7F8', { rug: 0.26 }), 2 * n); [o.O, o.Hs].forEach((m) => { m.frustumCulled = false; g.add(m); });
        const v = T.tanque([2 * W + 0.4, o.H + 0.3, 2 * W + 0.4], { agua: false }); g.add(v.g, T.sombra(3.6)); const pl = T.placa(5.2, 0.34, 5.2, '#D7E0E3', { rug: 0.4, radio: 0.16 }); pl.position.y = -0.21; g.add(pl); o.res = T.aro(1.7, 0.05, '#5B2B22', { propio: true, rug: 0.6 }); o.res.rotation.x = Math.PI / 2; o.res.position.y = -0.03; g.add(o.res); o.et = T.etiqueta('', { alto: 0.42, fondo: true }); o.et.position.set(0, 4.75, 0); g.add(o.et);
        for (let c = 0; c < 3; c++) for (let a = 0; a < 6; a++) for (let d = 0; d < 6; d++) { const x = (a - 2.5) * 0.7 + (d % 2 ? 0.18 : -0.18), y = 0.35 + c * 0.66 + ((a + d) % 2 ? 0.16 : 0), w = (d - 2.5) * 0.66; o.R.push([x, y, w]); o.P.push([x, y, w]); o.U.push([0, 0, 0].map(() => Math.random() - 0.5)); const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(((a + c) % 2) * Math.PI, ((a * 2 + d) % 3) * 2.09, 0)); o.S.push({ q0: q, q: q.clone(), w: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(), f: Math.random() * 6 }); }
        return o;
      },
      actualizar(o, r) { o.f = r.ahora.f; o.t = r.ahora.T; o.et.texto(`${num(o.t, 0)} °C`); const k = Math.max(0, Math.min(1, (o.t + 20) / 160)); o.res.material.color.copy(o.T.col(QUIM.mezcla('#4A2A26', '#FF5A36', k))); o.res.material.emissive.copy(o.T.col('#FF4A26')); o.res.material.emissiveIntensity = k * 0.9; },
      animar(o, t, dt) {
        const [s, , v] = o.f || [0, 1, 0], nS = Math.round(s * o.n), nV = Math.round(v * o.n), an = 0.91, h = [[Math.sin(an) * 0.24, -Math.cos(an) * 0.24], [-Math.sin(an) * 0.24, -Math.cos(an) * 0.24]], V = new THREE.Vector3(), m = new THREE.Matrix4(), dq = new THREE.Quaternion(), cal = Math.sqrt(Math.max(0.2, (o.t + 273) / 300));
        for (let i = 0; i < o.n; i++) {
          const P = o.P[i], U = o.U[i], S = o.S[i], est = i < nS ? 0 : i >= o.n - nV ? 2 : 1;
          if (est === 0) { for (let k = 0; k < 3; k++) P[k] += (o.R[i][k] + Math.sin(t * 9 + S.f + k * 2) * 0.025 * cal - P[k]) * Math.min(1, dt * 5); S.q.slerp(S.q0, Math.min(1, dt * 4)); }
          else { const vel = est === 2 ? 2.6 * cal : 0.75 * cal, top = est === 2 ? o.H - 0.2 : 1.75; for (let k = 0; k < 3; k++) { U[k] += (Math.random() - 0.5) * 3 * dt; U[k] *= 1 - 0.25 * dt; const l = Math.hypot(...U) || 1; P[k] += (U[k] / l) * vel * dt; } if (P[1] < 0.2) { P[1] = 0.2; U[1] = Math.abs(U[1]); } if (P[1] > top) { if (est === 1) P[1] -= Math.min(P[1] - top, dt * 3); else P[1] = top; U[1] = -Math.abs(U[1]); } for (const k of [0, 2]) if (Math.abs(P[k]) > o.W - 0.1) { P[k] = Math.sign(P[k]) * (o.W - 0.1); U[k] *= -1; } dq.setFromAxisAngle(S.w, dt * (est === 2 ? 4 : 1.6)); S.q.premultiply(dq); }
          m.makeRotationFromQuaternion(S.q); m.setPosition(P[0], P[1], P[2]); o.O.setMatrixAt(i, m); h.forEach(([a, b], j) => { V.set(a, b, 0).applyQuaternion(S.q); m.makeTranslation(P[0] + V.x, P[1] + V.y, P[2] + V.z); o.Hs.setMatrixAt(2 * i + j, m); });
        }
        o.O.instanceMatrix.needsUpdate = o.Hs.instanceMatrix.needsUpdate = true;
      },
    },
  });
})();
