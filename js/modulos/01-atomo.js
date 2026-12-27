/* Unidad 1. Átomos, isótopos e iones. */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM;
  // Isótopos estables de Z = 1 a 36 (los de vida media mayor que 10¹⁸ años se cuentan como estables).
  const ESTABLES = '1 2|3 4|6 7|9|10 11|12 13|14 15|16 17 18|19|20 21 22|23|24 25 26|27|28 29 30|31|32 33 34 36|35 37|36 38 40|39 41|40 42 43 44 46 48|45|46 47 48 49 50|51|50 52 53 54|55|54 56 57 58|59|58 60 61 62 64|63 65|64 66 67 68 70|69 71|70 72 73 74 76|75|74 76 77 78 80 82|79 81|78 80 82 83 84 86'.split('|').map((x) => x.split(' ').map(Number));
  const carga = (q) => (q === 0 ? '' : (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '−'));
  QUIM.modulo({
    id: 'atomo', sim: 'At', grupo: 'general', unidad: 'U1', orden: 1, corto: 'Átomos e iones', titulo: 'Átomos, isótopos e iones',
    claves: 'número atómico másico isótopo ion protón neutrón electrón configuración electrónica defecto de masa energía nuclear tritio deuterio',
    idea: 'El número atómico Z fija el elemento y su química; el número de neutrones distingue los isótopos y la diferencia entre protones y electrones da la carga del ion. La masa de un núcleo es menor que la suma de sus partículas: ese defecto de masa es la energía que lo mantiene unido.',
    controles: [
      { id: 'Z', et: 'Protones (Z)', min: 1, max: 36, paso: 1, ini: 8 },
      { id: 'N', et: 'Neutrones', min: 0, max: 50, paso: 1, ini: 8 },
      { id: 'e', et: 'Electrones', min: 0, max: 39, paso: 1, ini: 8 },
    ],
    escenarios: [['Oxígeno-16', { Z: 8, N: 8, e: 8 }], ['Oxígeno-18', { Z: 8, N: 10, e: 8 }], ['Ca²⁺ (dureza)', { Z: 20, N: 20, e: 18 }], ['Cl⁻', { Z: 17, N: 18, e: 18 }], ['Fe³⁺', { Z: 26, N: 30, e: 23 }], ['Tritio', { Z: 1, N: 2, e: 1 }]],
    calcular(p) {
      const el = D.POR_Z[p.Z], q = p.Z - p.e, A = p.Z + p.N, conf = p.e ? Q.configuracion(p.Z, q) : [], es = ESTABLES[p.Z - 1];
      return { el, q, A, conf, capas: Q.capas(conf), estable: es.includes(A), es, gas: [2, 10, 18, 36].includes(p.e) };
    },
    resultados: (r, p) => [
      ['Especie', `<sup>${r.A}</sup>${r.el.s}<sup>${carga(r.q)}</sup>`, '', { principal: 1 }], ['Elemento', r.el.nombre, '', { principal: 1 }],
      ['Número másico (A)', r.A, '', { d: 0 }], ['Carga', r.q === 0 ? 'neutro' : `${F.num(Math.abs(r.q), 0)}${r.q > 0 ? '+' : '−'}`, ''], ['Configuración electrónica', r.conf.length ? Q.textoConfig(r.conf) : 'sin electrones', ''],
      ['Electrones de valencia del átomo neutro', Q.valencia(p.Z), '', { d: 0 }], ['Grupo y periodo', `${r.el.grupo} y ${r.el.periodo}`, ''], ['Masa atómica promedio del elemento', r.el.masa, 'g/mol', { cifras: 5 }],
    ],
    revision: (r) => [
      { ok: r.estable, t: r.estable ? `${r.el.s}-${r.A} es un isótopo estable.` : `${r.el.s}-${r.A} no es estable. Los isótopos estables tienen A = ${r.es.join(', ')}.` },
      { ok: Math.abs(r.q) > 4 ? false : null, t: Math.abs(r.q) > 4 ? 'Una carga así no existe en solución: los iones monoatómicos rara vez pasan de 4.' : r.gas && r.q ? 'Quedó con la configuración de un gas noble: por eso este ion es tan común.' : r.q ? 'Es un ion: cambió el número de electrones, no el elemento.' : 'Átomo neutro: tantos electrones como protones.' },
    ],
    viendo: (r, p) => `En el núcleo hay ${F.cuantos(p.Z, 'protón (rosado)', 'protones (rosados)')} y ${F.cuantos(p.N, 'neutrón (gris)', 'neutrones (grises)')}; alrededor, ${F.cuantos(p.e, 'electrón', 'electrones')} en ${F.cuantos(r.capas.length, 'nivel', 'niveles')}. El dibujo no está a escala: si el núcleo tuviera este tamaño, los electrones estarían a más de cien metros.`,
    ojo: 'Al formar un catión de hierro, cobre o zinc salen primero los electrones 4s y después los 3d, aunque el 4s se haya llenado antes. Por eso el Fe³⁺ termina en 3d⁵ y no en 4s² 3d³.',
    modelo: (r, p) => [
      { t: 'Número másico', f: '<i>A</i> = <i>Z</i> + <i>N</i>', s: `<i>A</i> = ${p.Z} + ${p.N} = <b>${r.A}</b>` },
      { t: 'Carga', f: '<i>q</i> = <i>Z</i> − <i>e</i>', s: `<i>q</i> = ${p.Z} − ${p.e} = <b>${r.q > 0 ? '+' : ''}${F.num(r.q, 0)}</b>` },
      { t: 'Capacidad de un nivel', f: 'máximo de electrones en el nivel <i>n</i> = 2<i>n</i>²', s: r.capas.map((x, i) => `<i>n</i> = ${i + 1}: ${x} de ${2 * (i + 1) ** 2}`).join('; ') || 'sin electrones' },
    ],
    grafica: (r) => ({ tipo: 'barras', titulo: 'Electrones en cada nivel', ejeY: { et: 'Electrones', max: 34 }, cats: ['n = 1', 'n = 2', 'n = 3', 'n = 4'], series: [{ nombre: 'Tiene', color: 1, valores: [0, 1, 2, 3].map((i) => r.capas[i] || 0) }, { nombre: 'Capacidad', color: 3, valores: [2, 8, 18, 32] }] }),
    niveles: 3,
    reto(z) {
      if (z.nivel === 2) { const s = z.de(['Cl', 'B', 'Cu', 'Br', 'Ag', 'Mg', 'Si']), L = D.ISOTOPOS[s].filter((x) => x.ab > 0), M = Q.masaPromedio(s), t = L.map((x) => `${F.num(x.ab, 2)} % de ${s}-${x.A} (${F.num(x.m, 4)} u)`); return { q: `El ${D.ELEM[s].nombre} natural tiene ${t.slice(0, -1).join(', ')} y ${t[t.length - 1]}. ¿Cuál es su masa atómica promedio?`, r: M, un: 'u', abs: 0.002, e: `Promedio ponderado por la abundancia: ${L.map((x) => `${F.num(x.ab / 100, 4)} × ${F.num(x.m, 4)}`).join(' + ')} = ${F.num(M, 3)} u, el valor de la tabla periódica.` }; }
      if (z.nivel === 3) { const [s, A] = z.de([['He', 4], ['C', 12], ['O', 16], ['Fe', 56], ['Ni', 62], ['U', 238], ['Li', 7], ['N', 14]]), n = Q.nucleo(s, A); return { q: `La masa atómica del ${s}-${A} es ${F.num(n.m, 6)} u. Con m(¹H) = 1,007825 u y m(n) = 1,008665 u, ¿cuál es su energía de enlace por nucleón?`, r: n.BA, un: 'MeV', abs: 0.002, e: `Δm = ${n.Z} × 1,007825 + ${n.N} × 1,008665 − ${F.num(n.m, 6)} = ${F.num(n.dm, 6)} u; B = Δm × 931,494 MeV/u = ${F.num(n.B, 2)} MeV; ÷ ${A} = ${F.num(n.BA, 3)} MeV por nucleón.` }; }
      const [s, Z, q, A] = z.de([['Na', 11, 1, 23], ['Mg', 12, 2, 24], ['Al', 13, 3, 27], ['Cl', 17, -1, 35], ['Ca', 20, 2, 40], ['Fe', 26, 2, 56], ['Fe', 26, 3, 56], ['S', 16, -2, 32], ['K', 19, 1, 39], ['Cu', 29, 2, 63], ['Zn', 30, 2, 64], ['Mn', 25, 2, 55]]), n = z.ent(0, 1);
      return n ? { q: `¿Cuántos electrones tiene el ion ${s}${F.sup(String(Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '-'))}? (Z = ${Z})`, r: Z - q, un: 'electrones', tol: 0, e: `e⁻ = Z − carga = ${Z} − (${q > 0 ? '+' : ''}${F.num(q, 0)}) = ${Z - q}.` } : { q: `¿Cuántos neutrones tiene el ${D.ELEM[s].nombre}-${A}? (Z = ${Z})`, r: A - Z, un: 'neutrones', tol: 0, e: `N = A − Z = ${A} − ${Z} = ${A - Z}.` };
    },
    teoria: [
      { t: 'Partículas del átomo y notación', p: ['El átomo tiene un núcleo con protones (carga +1, 1,00728 u) y neutrones (sin carga, 1,00866 u), rodeado de electrones (carga −1, 0,000549 u). El número atómico Z cuenta los protones y define el elemento; el número másico A = Z + N cuenta los nucleones. En un ion, la carga es Z menos el número de electrones.'], ec: '<sup>A</sup><sub>Z</sub>X<sup>carga</sup>,   <i>A</i> = <i>Z</i> + <i>N</i>' },
      { t: 'Isótopos y masa atómica promedio', p: ['Los isótopos de un elemento tienen el mismo Z y distinto N: su química es casi igual, pero su masa y su estabilidad nuclear cambian. La masa atómica de la tabla periódica es el promedio de las masas de los isótopos ponderado por su abundancia natural; la IUPAC la revisa periódicamente.'], ec: '<i>M</i> = Σ <i>x</i><sub>i</sub>·<i>m</i><sub>i</sub>' },
      { t: 'Configuración electrónica', p: ['Los electrones ocupan orbitales en orden de energía creciente (principio de Aufbau, regla n + l), con a lo sumo dos por orbital y espines opuestos (exclusión de Pauli), y llenando primero los orbitales de igual energía con espines paralelos (regla de Hund). El Cr y el Cu son excepciones por la estabilidad de las subcapas d semillenas y llenas. Al formar cationes, los metales de transición pierden primero los electrones ns.'] },
      { t: 'Defecto de masa y energía de enlace nuclear', p: ['Un núcleo pesa menos que sus protones y neutrones por separado: la diferencia Δm, multiplicada por c², es la energía de enlace (1 u equivale a 931,494 MeV). La energía de enlace por nucleón crece hasta un máximo cerca del ⁵⁶Fe y el ⁶²Ni y luego baja: por eso la fusión de núcleos ligeros y la fisión de núcleos pesados liberan energía.'], ec: '<i>B</i> = Δ<i>m</i>·<i>c</i>²,   Δ<i>m</i> = <i>Z</i>·<i>m</i>(¹H) + <i>N</i>·<i>m</i><sub>n</sub> − <i>m</i><sub>átomo</sub>' },
      { t: 'Isótopos en hidrología', p: ['Los isótopos estables ²H y ¹⁸O del agua cambian de proporción al evaporarse y condensarse, y sirven para saber de dónde viene el agua de un acuífero o un río. El tritio (³H, vida media 12,3 años), producido por las pruebas nucleares de los años sesenta, permite estimar si un agua subterránea se recargó hace pocas décadas.'] },
    ],
    supuestos: ['El dibujo del átomo usa capas concéntricas (modelo de Bohr) solo para contar electrones; la descripción real son orbitales (módulo de orbitales).', 'Masas isotópicas de la evaluación AME2020 y abundancias de la biblioteca mendeleev.', 'La configuración sigue el orden de Aufbau con las excepciones conocidas del Cr, el Cu y algunos metales del período 5.', 'La energía de enlace se calcula con masas atómicas (los electrones se cancelan usando la masa del ¹H).'],
    preguntas: [
      ['¿Por qué el ³⁵Cl y el ³⁷Cl tienen casi la misma química pero distinta masa?', 'Los dos tienen 17 protones y 17 electrones con la misma configuración, y la química la hacen los electrones. Se diferencian en dos neutrones, que solo cambian la masa (5,7 % más). Queda un efecto pequeño: los enlaces con el isótopo pesado vibran más despacio y cuesta un poco más romperlos.'],
      ['Escribe la configuración del Fe, del Fe²⁺ y del Fe³⁺. ¿Por qué el Fe²⁺ pasa a Fe³⁺ en agua oxigenada?', 'Fe: [Ar] 3d⁶ 4s². Fe²⁺: [Ar] 3d⁶. Fe³⁺: [Ar] 3d⁵. El 3d⁵ semilleno ayuda, pero lo que decide es el oxígeno: su potencial (1,23 V) supera al del par Fe³⁺/Fe²⁺ (0,77 V), y el Fe³⁺ sale de la disolución al precipitar como Fe(OH)₃.'],
      ['Con la curva de energía de enlace por nucleón, explica por qué el uranio se fisiona y el hidrógeno se fusiona.', 'El uranio tiene 7,6 MeV por nucleón y sus fragmentos, cerca de 8,5: al partirse, cada nucleón queda más ligado y sobran unos 200 MeV por núcleo. El hidrógeno no tiene energía de enlace, y al formar ⁴He llega a 7,07 MeV por nucleón. Los dos caminos van hacia el máximo de la curva, cerca del ⁵⁶Fe y el ⁶²Ni.'],
      ['¿Qué información da el tritio sobre la edad del agua de un pozo?', 'Su vida media es de 12,3 años y su pico fue en 1963, por las pruebas nucleares. Si el agua no tiene tritio medible, se recargó antes de 1953 más o menos; si lo tiene, hay una parte reciente. Midiendo también el ³He que deja al decaer se calcula la edad.'],
    ],
    quiz: [
      ['El ion ⁵⁶Fe³⁺ (Z = 26) tiene', ['26 protones, 30 neutrones y 23 electrones', '26 protones, 30 neutrones y 29 electrones', '23 protones, 33 neutrones y 26 electrones', '26 protones, 56 neutrones y 23 electrones'], 'N = 56 − 26 = 30. La carga 3+ dice que faltan tres electrones: 26 − 3 = 23. El número de protones no cambia.'],
      ['El cobre natural tiene 69 % de ⁶³Cu y 31 % de ⁶⁵Cu. Su masa atómica queda', ['más cerca de 63 que de 65', 'justo en 64', 'más cerca de 65 que de 63', 'distinta en cada muestra de cobre'], 'Es un promedio ponderado: 0,69 × 62,93 + 0,31 × 64,93 = 63,55 u.'],
      ['¿Cuál tiene la misma configuración que el argón?', ['Ca²⁺', 'Na⁺', 'Fe²⁺', 'Zn²⁺'], 'El calcio pierde sus dos electrones 4s y queda con 18. El Na⁺ queda como el neón; el Fe²⁺ y el Zn²⁺ conservan electrones 3d.'],
      ['La masa de un núcleo de helio es menor que la suma de sus protones y neutrones porque', ['al formarse liberó energía, y con ella parte de su masa', 'los neutrones pierden su masa al unirse', 'no se cuenta la masa de los electrones', 'el núcleo es más denso que las partículas sueltas'], 'El defecto de masa, 0,0304 u, equivale a 28,3 MeV: la energía que haría falta para volver a separarlos.'],
      ['El cobre neutro termina en 3d¹⁰ 4s¹ y no en 3d⁹ 4s² porque', ['con la subcapa d llena la energía total es menor', 'el 4s solo admite un electrón en los metales', 'el cobre siempre está como Cu⁺', 'el 3d se llena antes que el 4s en todos los átomos'], 'Las energías del 3d y del 4s son muy parecidas, y tener el 3d lleno compensa. Con el cromo pasa algo similar: 3d⁵ 4s¹.'],
    ],
    resuelto: () => { const { num } = F, n = Q.nucleo('O', 16), s = 8 * 1.007825 + 8 * 1.008665; return { q: 'Halla la energía de enlace por nucleón del oxígeno-16. Masas: ¹⁶O = 15,994915 u; ¹H = 1,007825 u; neutrón = 1,008665 u.', pasos: [
      ['Contar las partículas', '8 protones y 8 neutrones. Se usa la masa del ¹H, que ya trae su electrón, porque la del ¹⁶O también incluye los suyos.'], ['Sumar las masas sueltas', '', `8 × 1,007825 + 8 × 1,008665 = ${num(s, 6)} u`], ['Restar la masa del átomo', '', `Δ<i>m</i> = ${num(s, 6)} − 15,994915 = ${num(s - 15.994915, 6)} u`], ['Pasar la masa a energía', 'Por <i>E</i> = <i>mc</i>², 1 u equivale a 931,494 MeV.', `<i>B</i> = ${num(s - 15.994915, 6)} × 931,494 = ${num(n.B, 1)} MeV`], ['Repartir entre los nucleones', '', `${num(n.B, 1)} ÷ 16 = ${num(n.BA, 2)} MeV`],
    ], r: `${num(n.BA, 2)} MeV por nucleón. Por mol son ${num((n.B * 96.485) / 1000, 1)}·10⁹ kJ, millones de veces la energía de un enlace químico.` }; },
    fuentes: ['chang', 'brown', 'iupacPesos', 'ame', 'mendeleev'],
    escena: {
      cam: { az: 0.5, pol: 1.12, dist: 10.4, y: 0, gira: 0.05 },
      crear(T, g) {
        const o = { T, g, nuc: new THREE.Group(), ca: [] }; g.add(o.nuc);
        // Cada capa es una esfera translúcida; los electrones la recorren en planos distintos.
        for (let i = 0; i < 4; i++) { const R = 1.45 + i * 0.78, q = new THREE.Group(), b = T.esfera(R, ['#8FD3E8', '#8FD3E8', '#8FD3E8', '#8FD3E8'][i], { op: 0.2, rug: 0.12, acabado: 'burbuja' }); b.renderOrder = 2 + i; b.userData.sinSombra = true; q.add(b); q.userData = { R, e: [] }; g.add(q); o.ca.push(q); }
        return o;
      },
      actualizar(o, r, p) {
        const T = o.T, n = p.Z + p.N; o.nuc.clear(); const k = 0.2 * Math.min(1, Math.cbrt(40 / Math.max(n, 1))) + 0.06, orden = Array.from({ length: n }, (_, i) => Math.floor(((i + 1) * p.Z) / n) > Math.floor((i * p.Z) / n));
        orden.forEach((pr, i) => { const b = T.esfera(k, pr ? '#E8467F' : '#9FB0B8', { rug: 0.3 }), q = n > 1 ? Math.cbrt(i + 0.3) * k * 0.92 : 0, y = 1 - (2 * ((i * 7) % n + 0.5)) / n, w = Math.sqrt(Math.max(0, 1 - y * y)), t = i * 2.39996; b.position.set(q * w * Math.cos(t), q * y, q * w * Math.sin(t)); o.nuc.add(b); });
        o.ca.forEach((q, i) => { q.userData.e.forEach((b) => q.remove(b)); q.userData.e = []; const c = r.capas[i] || 0; q.visible = c > 0; for (let j = 0; j < c; j++) { const b = T.esfera(0.085, '#7FE3FF', { emis: 0.9 }); b.userData = { f: (j / c) * 6.28318 + i, inc: Math.acos(1 - (2 * (j + 0.5)) / c), nod: j * 2.39996 }; q.add(b); q.userData.e.push(b); } });
      },
      animar(o, t) { o.nuc.rotation.y = t * 0.25; o.ca.forEach((q, i) => q.userData.e.forEach((b) => { const u = b.userData, w = u.f + t * (1.1 / (i + 1)), R = q.userData.R, x = R * Math.cos(w), y = R * Math.sin(w), ci = Math.cos(u.inc), si = Math.sin(u.inc), cn = Math.cos(u.nod), sn = Math.sin(u.nod); b.position.set(x * cn - y * ci * sn, y * si, x * sn + y * ci * cn); })); },
    },
  });
})();
