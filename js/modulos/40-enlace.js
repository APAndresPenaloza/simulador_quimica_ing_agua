/* Unidad 2. Enlace iónico: energía de red por Born-Landé y por el ciclo de Born-Haber, estructuras cristalinas y disolución. */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM, { num, util } = F, T = (f) => Q.formulaTexto(f), S = D.SALES_RED, IO = D.IONICO;
  const RED = { NaCl: ['cúbica tipo NaCl', '6 : 6'], CsCl: ['cúbica tipo CsCl', '8 : 8'], CaF2: ['tipo fluorita', '8 : 4'] }, car = (z) => `${Math.abs(z) > 1 ? Math.abs(z) : ''}${z > 0 ? '+' : '−'}`;
  const ion = (s, z) => T(`${s}^${Math.abs(z) > 1 ? Math.abs(z) : ''}${z > 0 ? '+' : '-'}`);
  QUIM.modulo({
    id: 'enlace', sim: 'Io', grupo: 'general', unidad: 'U2', orden: 2.9, corto: 'Enlace iónico', titulo: 'Enlace iónico y energía de red',
    claves: 'born haber landé madelung cristal red cloruro de sodio radio iónico electrovalente punto de fusión',
    idea: 'Un cristal iónico no tiene moléculas: cada ion atrae a todos los vecinos de signo contrario. La energía de esa red crece con la carga y baja con la distancia, y explica por qué el NaCl se disuelve con facilidad y el MgO funde a 2.825 °C.',
    controles: [
      { id: 'sal', et: 'Compuesto', tipo: 'lista', ini: 'NaCl', ops: Object.keys(S).map((k) => [k, T(k)]) }, { id: 'otra', et: 'Comparar con', tipo: 'lista', ini: 'MgO', ops: Object.keys(S).map((k) => [k, T(k)]) },
      { id: 'd', et: 'Distancia entre iones, respecto al equilibrio', un: '%', min: 75, max: 250, paso: 1, ini: 100, ayuda: 'Estira o comprime la red para ver cuánta energía cuesta.' }, { id: 'lleno', et: 'Dibujar los iones a su tamaño real', tipo: 'si', ini: false },
    ],
    escenarios: [['Sal de cocina', { sal: 'NaCl', otra: 'MgO', d: 100, lleno: false }], ['Doble carga: MgO', { sal: 'MgO', otra: 'NaF', d: 100, lleno: false }], ['Iones grandes: KI', { sal: 'KI', otra: 'LiF', d: 100, lleno: true }], ['Fluorita, casi insoluble', { sal: 'CaF2', otra: 'NaF', d: 100, lleno: false }], ['Cloruro de cesio: coordinación 8', { sal: 'CsCl', otra: 'NaCl', d: 100, lleno: true }], ['Red estirada al doble', { sal: 'NaCl', otra: 'KCl', d: 200, lleno: false }]],
    calcular(p) {
      const s = S[p.sal], h = Q.bornHaber(p.sal), l = Q.bornLande(p.sal), h2 = Q.bornHaber(p.otra), r = (s.r0 * p.d) / 100, E = Q.energiaRed(p.sal, r), c = IO[s.c], a = IO[s.a], dx = D.ELEM[s.a].en - D.ELEM[s.c].en;
      return { s, h, l, h2, r, E, c, a, dif: (100 * (l.U - h.U)) / h.U, hid: s.Hs === null ? null : s.Hs - h.U, sumR: c.r + a.r, dx, ion: 100 * (1 - Math.exp(-0.25 * dx * dx)), rr: c.r / a.r };
    },
    resultados: (r, p) => [
      ['Energía de red (ciclo de Born-Haber)', r.h.U, 'kJ/mol', { principal: 1, d: 0 }], ['Energía de red (Born-Landé)', r.l.U, 'kJ/mol', { principal: 1, d: 0 }], ['Diferencia entre los dos caminos', r.dif, '%', { d: 1, nota: 'el modelo de esferas cargadas no incluye enlace covalente ni fuerzas de dispersión' }],
      ['Distancia de equilibrio', r.s.r0, 'pm', { d: 0, nota: `suma de radios de Shannon: ${num(r.sumR, 0)} pm` }], ['Estructura', RED[r.s.red][0], '', { nota: `coordinación ${RED[r.s.red][1]}; constante de Madelung ${num(r.l.M, 4)}` }], ['Diferencia de electronegatividad', r.dx, '', { d: 2, nota: `carácter iónico estimado: ${num(r.ion, 0)} %` }],
      [`Energía por par a ${num(r.r, 0)} pm`, r.E, 'kJ/mol', { d: 0 }], ...(r.hid === null ? [['Al contacto con el agua', 'reacciona y forma hidróxido', '']] : [['Entalpía de disolución medida', r.s.Hs, 'kJ/mol', { d: 1 }], ['Entalpía de hidratación de los iones', r.hid, 'kJ/mol', { d: 0, nota: 'lo que devuelve el agua al rodearlos' }]]), [`Energía de red de ${T(p.otra)}`, r.h2.U, 'kJ/mol', { d: 0 }],
    ],
    revision: (r, p) => [
      { ok: Math.abs(r.dif) <= 8, t: Math.abs(r.dif) <= 8 ? `Los dos caminos difieren ${num(Math.abs(r.dif), 1)} %: el modelo iónico describe bien el ${T(p.sal)}.` : `Los dos caminos difieren ${num(Math.abs(r.dif), 1)} %: hay algo más que atracción entre esferas cargadas.` },
      { ok: null, t: r.hid === null ? 'El ion O²⁻ no existe en agua: toma un protón y forma OH⁻. Por eso los óxidos de metales alcalinotérreos dan bases.' : r.s.Hs > 5 ? `Disolverlo absorbe ${num(r.s.Hs, 1)} kJ/mol: el agua se enfría y la solubilidad sube con la temperatura.` : r.s.Hs < -1 ? `Disolverlo libera ${num(-r.s.Hs, 1)} kJ/mol.` : `La hidratación paga casi toda la energía de red: al disolverse el agua apenas cambia de temperatura (${num(r.s.Hs, 1)} kJ/mol).` },
      ...(p.d !== 100 ? [{ ok: false, t: `Fuera del equilibrio la red tiene ${num(r.E + r.l.U, 0)} kJ/mol más de energía: ${p.d > 100 ? 'la atracción la cierra' : 'la repulsión entre nubes electrónicas la abre'}.` }] : []),
    ],
    viendo: (r, p) => `Un trozo de la red de ${T(p.sal)}, ${RED[r.s.red][0]}: ${ion(r.s.c, r.c.z)} pequeños y ${ion(r.s.a, r.a.z)} grandes, a ${num(r.r, 0)} pm. Separarla en iones cuesta ${num(r.h.U, 0)} kJ/mol; la de ${T(p.otra)}, ${num(r.h2.U, 0)}.`,
    ojo: 'Hablar de «moléculas de NaCl». En el cristal cada Na⁺ tiene seis Cl⁻ a la misma distancia: NaCl es la proporción entre iones, una unidad fórmula. Al disolverse tampoco salen parejas: salen iones hidratados por separado.',
    modelo: (r, p) => [
      { t: 'Ecuación de Born-Landé', f: '<i>U</i> = (<i>N</i><sub>A</sub><i>M</i>·<i>z</i>₊<i>z</i>₋<i>e</i>²/4πε₀<i>r</i>₀)·(1 − 1/<i>n</i>)', s: `138.935 × ${num(r.l.M, 4)} × ${r.l.zc * r.l.za} ÷ ${num(r.s.r0, 1)} × (1 − 1/${num(r.s.n, 1)}) = <b>${num(r.l.U, 0)} kJ/mol</b>` },
      { t: 'Ciclo de Born-Haber', f: '<i>U</i> = Δ<i>H</i><sub>at</sub>(metal) + Δ<i>H</i><sub>at</sub>(no metal) + Σ<i>EI</i> − <i>AE</i> − Δ<i>H</i>°<sub>f</sub>', s: `${r.h.pasos.map(([, v]) => (v < 0 ? `(${num(v, 1)})` : num(v, 1))).join(' + ')} − (${num(r.h.Hf, 1)}) = <b>${num(r.h.U, 0)} kJ/mol</b>` },
      ...(r.hid === null ? [] : [{ t: 'Hidratación', f: 'Δ<i>H</i><sub>hid</sub> = Δ<i>H</i><sub>dis</sub> − <i>U</i>', s: `${num(r.s.Hs, 1)} − ${num(r.h.U, 0)} = ${num(r.hid, 0)} kJ/mol` }]), { t: 'Carácter iónico (Pauling)', f: '%<sub>i</sub> = 100·(1 − e<sup>−0,25(Δχ)²</sup>)', s: `Δχ = ${num(r.dx, 2)} → ${num(r.ion, 0)} %` },
    ],
    grafica(r, p) {
      const a = [...Array(90)].map((_, i) => 0.7 + i * 0.02), f = (s) => a.map((k) => [k * S[s].r0, Q.energiaRed(s, k * S[s].r0)]).filter((q) => q[1] < 1500), ps = r.h.pasos.map((x) => x[1]);
      return [{ titulo: 'Energía de la red al separar los iones', ejeX: { et: 'Distancia catión–anión', un: 'pm', min: 150, max: 650 }, ejeY: { et: 'Energía', un: 'kJ/mol', min: -Math.max(r.l.U, Q.bornLande(p.otra).U) * 1.1, max: Math.max(300, r.l.U * 0.4) }, series: [{ nombre: T(p.sal), color: 1, puntos: f(p.sal) }].concat(p.otra !== p.sal ? [{ nombre: T(p.otra), color: 3, puntos: f(p.otra) }] : []), puntos: [{ x: r.r, y: Math.min(r.E, Math.max(300, r.l.U * 0.4)), et: `${num(r.r, 0)} pm` }] },
        { tipo: 'barras', titulo: `Ciclo de Born-Haber del ${T(p.sal)}: lo que cuesta y lo que devuelve cada paso`, cats: ['Atomizar metal', 'Atomizar no metal', 'Ionizar metal', 'Afinidad electrónica', 'Formar la red', 'Formación total'], ejeY: { et: 'Entalpía', un: 'kJ/mol' }, series: [{ nombre: 'Paso', color: 1, colores: ps.map((v) => (v < 0 ? 5 : 1)).concat([5, 3]), valores: ps.concat([-r.h.U, r.h.Hf]) }] }];
    },
    niveles: 3,
    reto(z) {
      if (z.nivel === 1) { const [a, b] = z.de([['NaCl', 'MgO'], ['KCl', 'CaO'], ['NaF', 'MgO'], ['KBr', 'CaO']]), k = ((IO[S[b].c].z * -IO[S[b].a].z) / S[b].r0) / ((IO[S[a].c].z * -IO[S[a].a].z) / S[a].r0); return { q: `Por la ley de Coulomb, ¿cuántas veces mayor es la atracción en el ${T(b)} (r₀ = ${num(S[b].r0, 0)} pm) que en el ${T(a)} (r₀ = ${num(S[a].r0, 0)} pm)? Compara z₊z₋/r₀.`, r: k, un: 'veces', tol: 0.02, e: `${T(b)}: 4 ÷ ${num(S[b].r0, 0)}; ${T(a)}: 1 ÷ ${num(S[a].r0, 0)}. Cociente: ${num(k, 2)}.` }; }
      const s = z.de(z.nivel === 2 ? ['NaCl', 'KCl', 'LiF', 'NaF', 'KBr', 'NaBr'] : ['KI', 'NaI', 'MgO', 'CaO', 'CaF2', 'CsCl']);
      if (z.nivel === 2) { const h = Q.bornHaber(s), x = S[s]; return { q: `Calcula la energía de red del ${T(s)} con estos datos en kJ/mol: ΔH°f = ${num(x.Hf, 1)}; atomización del metal ${num(IO[x.c].at, 1)}; atomización del no metal ${num(IO[x.a].at, 1)}; ionización ${num(h.EI, 1)}; afinidad electrónica ${num(IO[x.a].ae, 1)} (libera).`, r: h.U, un: 'kJ/mol', tol: 0.005, e: `U = ${num(IO[x.c].at, 1)} + ${num(IO[x.a].at, 1)} + ${num(h.EI, 1)} − ${num(IO[x.a].ae, 1)} − (${num(x.Hf, 1)}) = ${num(h.U, 1)} kJ/mol.` }; }
      const l = Q.bornLande(s); return { q: `Halla la energía de red del ${T(s)} por Born-Landé: r₀ = ${num(l.r0, 1)} pm, constante de Madelung ${num(l.M, 4)}, cargas ${l.zc} y ${l.za}, n = ${num(l.n, 1)}. Usa N<sub>A</sub>e²/4πε₀ = 138.935 kJ·pm/mol.`, r: l.U, un: 'kJ/mol', tol: 0.01, e: `138.935 × ${num(l.M, 4)} × ${l.zc * l.za} ÷ ${num(l.r0, 1)} = ${num(l.coul, 0)}; por (1 − 1/${num(l.n, 1)}) da ${num(l.U, 0)} kJ/mol.` };
    },
    teoria: [
      { t: 'Por qué se forman iones', p: ['Pasar un electrón del sodio al cloro aislados cuesta 147 kJ/mol: la ionización (496) supera a la afinidad electrónica (349). Lo que hace estable al NaCl es la atracción entre los iones ya formados, que devuelve 787 kJ/mol al armar la red. La regla del octeto acierta con las cargas porque arrancar un electrón de una capa interna costaría diez veces más.'] },
      { t: 'La red cristalina', p: ['Los iones se ordenan para tener el mayor número de vecinos de signo contrario sin que se toquen los de igual signo. La razón de radios orienta la coordinación: 6 : 6 en el NaCl (0,56) y 8 : 8 en el CsCl (0,92). La constante de Madelung suma la atracción y la repulsión de todos los iones del cristal, no solo de los vecinos: vale 1,7476 en la red del NaCl.'], ec: '<i>E</i><sub>Coulomb</sub> = −<i>N</i><sub>A</sub><i>M</i>·<i>z</i>₊<i>z</i>₋<i>e</i>²/(4πε₀<i>r</i>)' },
      { t: 'Energía de red', p: ['Cuando las nubes electrónicas se tocan aparece una repulsión que crece como 1/rⁿ. En el equilibrio las dos fuerzas se igualan y la energía queda reducida en el factor (1 − 1/n). La energía de red crece con el producto de las cargas y disminuye con el tamaño: por eso la del MgO (3.790 kJ/mol) es casi cinco veces la del NaCl.'], ec: '<i>U</i> = (138.935·<i>M</i>·<i>z</i>₊<i>z</i>₋/<i>r</i>₀)·(1 − 1/<i>n</i>)', d: 'U en kJ/mol, r₀ en pm; n entre 5 y 12 según la configuración de los iones.' },
      { t: 'Ciclo de Born-Haber', p: ['La energía de red no se mide de forma directa. Por la ley de Hess se obtiene cerrando un ciclo: atomizar los elementos, ionizar el metal, dar los electrones al no metal y juntar los iones tiene que sumar la entalpía de formación. Si el valor del ciclo es mucho mayor que el de Born-Landé, el enlace tiene parte covalente.'], ec: 'Δ<i>H</i>°<sub>f</sub> = Δ<i>H</i><sub>at</sub> + Σ<i>EI</i> − <i>AE</i> − <i>U</i>' },
      { t: 'Propiedades de los compuestos iónicos', p: ['Son sólidos duros y quebradizos: un golpe desplaza una capa, enfrenta iones de igual signo y el cristal se parte. Funden a temperaturas altas y no conducen en sólido, pero sí fundidos o disueltos, porque entonces los iones se mueven. La conductividad de un agua natural mide justamente sus iones.'] },
      { t: 'Disolución en agua', p: ['Al disolver, el agua tiene que pagar la energía de red con la entalpía de hidratación: la atracción entre los iones y los dipolos del agua. Además, la constante dieléctrica del agua (78) debilita la atracción entre iones 78 veces. Con iones de carga 1 el balance queda cerca de cero; con iones pequeños y muy cargados, como en el CaF₂ o el Mg(OH)₂, la red gana y el sólido es poco soluble. La entropía también cuenta.'], ec: 'Δ<i>H</i><sub>dis</sub> = <i>U</i> + Δ<i>H</i><sub>hid</sub>' },
    ],
    supuestos: ['Los iones se tratan como esferas con carga entera y sin deformación.', 'No se incluyen fuerzas de dispersión, energía de punto cero ni la corrección de RT entre energía y entalpía (unos 5 kJ/mol).', 'La afinidad del oxígeno por dos electrones (+603 kJ/mol) no se mide: es el valor que se usa en las tablas para cerrar el ciclo de los óxidos.', 'Las distancias salen del parámetro de celda a 25 °C; la escena muestra un trozo de 27 a 64 iones de una red que se repite sin fin.'],
    preguntas: [
      ['¿Por qué el NaCl es quebradizo y el cobre se deja estirar?', 'Al deslizar una capa del cristal iónico quedan frente a frente iones de igual carga y se repelen: el cristal se abre. En el cobre los electrones son compartidos por todos los átomos y la unión se mantiene aunque las capas se muevan.'],
      ['El LiF tiene la mayor energía de red de los haluros alcalinos y es el menos soluble. ¿Es casualidad?', 'No. Los iones Li⁺ y F⁻ son los más pequeños, quedan muy cerca y la red es muy estable. Su hidratación también es grande, pero no alcanza a compensar: se disuelven solo 1,3 g/L.'],
      ['¿Qué error se comete al calcular la energía de red del AgCl con Born-Landé?', 'Sale más de 100 kJ/mol por debajo del valor del ciclo (unos 915 kJ/mol). La Ag⁺ deforma la nube del Cl⁻ y el enlace tiene parte covalente, que el modelo de esferas no cuenta. Por eso el AgCl es insoluble aunque sus cargas sean 1 y 1.'],
      ['¿Por qué el agua de mar conduce y la sal seca no?', 'En el sólido los iones están fijos en la red. Disueltos se mueven con el campo eléctrico y transportan carga. La conductividad sirve para estimar las sales disueltas.'],
    ],
    quiz: [
      ['¿Cuál de estos compuestos tiene mayor energía de red?', ['MgO', 'NaCl', 'KBr', 'LiF'], 'Cargas 2+ y 2− y radios pequeños: el producto de cargas multiplica por cuatro la atracción.'],
      ['En el cristal de NaCl, cada ion Na⁺ tiene como vecinos más cercanos', ['seis iones Cl⁻', 'un ion Cl⁻', 'cuatro iones Cl⁻', 'ocho iones Cl⁻'], 'La red tipo NaCl tiene coordinación 6 : 6. La de CsCl es 8 : 8.'],
      ['La energía de red se obtiene con el ciclo de Born-Haber porque', ['la entalpía no depende del camino (ley de Hess)', 'los gases son ideales', 'la reacción es siempre exotérmica', 'la red se puede fundir sin gastar energía'], 'Se cierra un ciclo con pasos que sí se miden y se despeja el que no.'],
      ['Un sólido iónico no conduce la electricidad porque', ['sus iones están fijos en la red', 'no tiene cargas', 'sus electrones están deslocalizados', 'es soluble en agua'], 'Hay cargas, pero no se mueven. Fundido o disuelto sí conduce.'],
      ['¿Qué paga la energía necesaria para romper la red al disolver NaCl?', ['La hidratación de los iones', 'La evaporación del agua', 'La agitación con la varilla', 'La energía de ionización del sodio'], 'El agua rodea los iones y libera casi la misma energía (783 kJ/mol) que cuesta la red (787). La agitación solo acelera el proceso.'],
    ],
    resuelto: () => { const h = Q.bornHaber('CaF2'), x = IO.Ca, f = IO.F; return { q: 'Halla la energía de red del CaF₂ con el ciclo de Born-Haber. Datos en kJ/mol: ΔH°f = −1.228,0; atomización del Ca 177,8; atomización del F 79,4 por átomo; ionizaciones del Ca 589,8 y 1.145,4; afinidad del F 328,2.', pasos: [
      ['Escribir los pasos', 'Cada fórmula necesita un Ca²⁺ y dos F⁻: los datos del flúor van multiplicados por 2.', 'Ca(s) + F₂(g) → Ca²⁺(g) + 2F⁻(g) → CaF₂(s)'], ['Llevar los elementos a átomos', '', '177,8 + 2 × 79,4 = 336,6 kJ/mol'], ['Ionizar el calcio dos veces', '', '589,8 + 1.145,4 = 1.735,2 kJ/mol'], ['Dar los electrones al flúor', 'Se libera energía: signo negativo.', '−2 × 328,2 = −656,4 kJ/mol'],
      ['Cerrar el ciclo', 'La suma de los pasos menos la energía de red es la entalpía de formación.', `<i>U</i> = 336,6 + 1.735,2 − 656,4 + 1.228,0 = ${num(h.U, 1)} kJ/mol`],
    ], r: `U = ${num(h.U, 0)} kJ/mol. Con Born-Landé da ${num(Q.bornLande('CaF2').U, 0)}: ${num(100 * (1 - Q.bornLande('CaF2').U / h.U), 1)} % menos.` }; },
    fuentes: ['housecroft', 'shannon', 'petrucci', 'atkins', 'crc'],
    casos: [{ que: 'Energía de red del NaCl, Born-Haber (kJ/mol)', calc: () => Q.bornHaber('NaCl').U, ref: 787, tol: 2, fuente: 'Housecroft y Sharpe (2018)' }, { que: 'Energía de red del NaCl, Born-Landé (kJ/mol)', calc: () => Q.bornLande('NaCl').U, ref: 753, tol: 3, fuente: 'A mano: 860,9 × 7/8' }],
    escena: {
      cam: { az: 0.52, pol: 1.16, dist: 11.5, y: 0, ancho: 7.5 }, mesa: false,
      crear: (T3, g) => ({ T: T3, g, w: g.add(new THREE.Group()).children[0], s: 1 }),
      actualizar(o, r, p) {
        const X = o.T, clave = `${p.sal}${p.lleno}`; o.meta = p.d / 100;
        if (o.k !== clave) {
          o.k = clave; o.w.clear(); const e = 1.18, esc = e / r.s.r0, rc = r.c.r * esc * (p.lleno ? 1 : 0.52), ra = r.a.r * esc * (p.lleno ? 1 : 0.52), C = [], A = [], red = r.s.red;
          if (red === 'NaCl') { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) ((i + j + k) % 2 ? A : C).push([i - 1.5, j - 1.5, k - 1.5]); }
          else if (red === 'CsCl') { const a = 2 / Math.sqrt(3); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) A.push([(i - 1) * a, (j - 1) * a, (k - 1) * a]); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) C.push([(i - 0.5) * a, (j - 0.5) * a, (k - 0.5) * a]); }
          else { const a = 4 / Math.sqrt(3), h = a / 2; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) if ((i + j + k) % 2 === 0) C.push([(i - 1) * h, (j - 1) * h, (k - 1) * h]); for (const i of [-0.5, 0.5]) for (const j of [-0.5, 0.5]) for (const k of [-0.5, 0.5]) A.push([i * h, j * h, k * h]); }
          const col = (s, z) => (z > 0 ? { Na: '#8E7CE0', K: '#8A5FD0', Li: '#C06BD8', Cs: '#6A4DB8', Mg: '#4FB0A0', Ca: '#5FBF6B' }[s] : { Cl: '#4FC46A', F: '#9FE08A', Br: '#B5532F', I: '#7A3FA0', O: '#E5484D' }[s]);
          o.L = C.map((q) => [q, rc, col(r.s.c, 1)]).concat(A.map((q) => [q, ra, col(r.s.a, -1)])).map(([q, R, c]) => { const m = X.esfera(R, c, { rug: 0.3, op: 1 }); o.w.add(m); return { q, m }; });
          o.B = []; if (!p.lleno) C.forEach((q) => A.forEach((w) => { const d = Math.hypot(q[0] - w[0], q[1] - w[1], q[2] - w[2]); if (d < 1.02) { const b = X.barra([0, 0, 0], [0, 1, 0], 0.03, '#CFE3E8', { op: 0.5, propio: true }); o.w.add(b); o.B.push({ a: q, b: w, m: b }); } })); o.e = e; o.s = o.meta; o.pone = 0;
        }
      },
      animar(o, t, dt) {
        const ds = (o.meta - o.s) * Math.min(1, dt * 5); o.s += ds; o.w.rotation.y = 0.22 * Math.sin(t * 0.25); if (Math.abs(ds) < 1e-5 && o.pone > 2) return; o.pone = (o.pone || 0) + 1; const k = o.e * o.s, z = Math.min(1, 1.35 / o.s); o.w.scale.setScalar(z);
        o.L.forEach(({ q, m }) => m.position.set(q[0] * k, q[1] * k, q[2] * k)); const Y = new THREE.Vector3(0, 1, 0), A = new THREE.Vector3(), B = new THREE.Vector3(), d = new THREE.Vector3(); o.B.forEach((b) => { A.set(...b.a).multiplyScalar(k); B.set(...b.b).multiplyScalar(k); d.subVectors(B, A); b.m.position.copy(A).add(B).multiplyScalar(0.5); b.m.scale.set(0.03, d.length(), 0.03); b.m.quaternion.setFromUnitVectors(Y, d.normalize()); });
      },
    },
  });
})();
