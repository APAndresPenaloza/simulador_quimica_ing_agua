/* U3. Nomenclatura: cruzar las cargas, escribir la fórmula y nombrarla. */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM, { num } = F, T = Q.formulaTexto, C = D.CATIONES, A = D.ANIONES;
  const AGUA = { s: 'se disuelve', p: 'se disuelve poco', n: 'casi no se disuelve', r: 'reacciona con el agua' };
  // Forma de los aniones que no están en D.MOLECULAS.
  const FORMA = {
    OH: { cen: 'O', lig: [['H']], geo: 'diatómica', ang: 180, pl: 0 }, ClO: { cen: 'Cl', lig: [['O']], geo: 'diatómica', ang: 180, pl: 0 }, NO2: { cen: 'N', lig: [['O', 2], ['O']], geo: 'angular', ang: 115, pl: 1 },
    SO3: { cen: 'S', lig: [['O', 2], ['O'], ['O']], geo: 'piramidal trigonal', ang: 106, pl: 1 }, HCO3: { cen: 'C', lig: [['O', 2], ['O'], ['O', 1, 1]], geo: 'trigonal plana', ang: 120, pl: 0 },
    PO4: { cen: 'P', lig: [['O', 2], ['O'], ['O'], ['O']], geo: 'tetraédrica', ang: 109.5, pl: 0 }, MnO4: { cen: 'Mn', lig: [['O', 2], ['O', 2], ['O', 2], ['O']], geo: 'tetraédrica', ang: 109.5, pl: 0 },
  };
  const OXID = [['KMnO4', 'Mn'], ['K2Cr2O7', 'Cr'], ['HClO', 'Cl'], ['Ca(ClO)2', 'Cl'], ['H2SO4', 'S'], ['H2S', 'S'], ['SO2', 'S'], ['HNO3', 'N'], ['NaNO2', 'N'], ['NH4Cl', 'N'], ['MnO2', 'Mn'], ['Fe2O3', 'Fe'], ['FeCO3', 'Fe'], ['Na2CO3', 'C'], ['H3PO4', 'P']];
  const conSigno = (n) => (n > 0 ? '+' : n < 0 ? '−' : '') + num(Math.abs(n), 0);

  QUIM.modulo({
    id: 'nomenclatura', sim: 'Nm', grupo: 'general', unidad: 'U3', orden: 4, corto: 'Fórmulas y nombres', titulo: 'Fórmulas y nombres',
    claves: 'nombres iupac stock tradicional fórmula catión anión sal óxido hidróxido ácido subíndice número romano oxoanión',
    idea: 'Un compuesto iónico es eléctricamente neutro: los subíndices salen del mínimo común múltiplo de las cargas del catión y del anión. El nombre de la IUPAC dice esa composición, y el número romano de Stock, la carga del metal.',
    controles: [
      { id: 'c', et: 'Catión', tipo: 'lista', ini: 'Al', ops: Object.entries(C).map(([k, x]) => [k, `${T(x.f)}  ${x.nombre}${x.rom ? `(${x.rom})` : ''}`]) },
      { id: 'a', et: 'Anión', tipo: 'lista', ini: 'SO4', ops: Object.entries(A).map(([k, x]) => [k, `${T(x.f)}  ${x.nombre}`]) },
    ],
    escenarios: [['Alumbre', { c: 'Al', a: 'SO4' }], ['Cal hidratada', { c: 'Ca', a: 'OH' }], ['Dureza temporal', { c: 'Ca', a: 'HCO3' }], ['Cloruro férrico', { c: 'Fe3', a: 'Cl' }], ['Hierro de pozo', { c: 'Fe2', a: 'HCO3' }], ['Desinfectante', { c: 'H', a: 'ClO' }]],
    calcular(p) {
      const x = Q.compuesto(p.c, p.a), an = A[p.a].f, el = Q.analizar(x.f).el, cen = Object.keys(Q.analizar(an).el).find((e) => e !== 'O' && e !== 'H'), ox = cen && /O/.test(an) ? Q.oxidacion(an)[cen] : null;
      return { ...x, M: Q.masaMolar(x.f), el, comp: Q.composicion(x.f), cen, ox };
    },
    resultados: (r) => [
      ['Fórmula', T(r.f), '', { principal: 1 }], ['Masa molar', num(r.M, 2), 'g/mol', { principal: 1 }], ['Nombre', r.nombre, ''], ...(r.tradicional !== r.nombre ? [['Nombre tradicional', r.tradicional, '']] : []),
      ...(r.prefijos && r.prefijos !== r.nombre ? [['Nombre con prefijos', r.prefijos, '']] : []), ...(r.comun && r.comun !== r.tradicional ? [['Nombre común', r.comun, '']] : []), ['Función química', r.funcion.toLowerCase() + (r.clase ? ` (${r.clase})` : ''), ''],
      ...(r.aviso || r.funcion === 'Agua' ? [] : [['En agua', AGUA[r.agua], '']]), ...(r.uso ? [['Dónde aparece', r.uso, '']] : []),
    ],
    revision: (r) => [{ ok: true, t: `Las cargas se cancelan: +${r.carga} y −${r.carga}.` }, ...(r.aviso ? [{ ok: null, t: r.aviso }] : [])],
    viendo: (r, p) => `Cada marca de los dos tubos es una carga elemental. ${r.nC} ${T(C[p.c].f)} ${r.nC === 1 ? 'aporta' : 'aportan'} ${r.carga} ${r.carga === 1 ? 'carga positiva' : 'cargas positivas'} y ${r.nA} ${T(A[p.a].f)} ${r.nA === 1 ? 'aporta' : 'aportan'} ${r.carga} ${r.carga === 1 ? 'negativa' : 'negativas'}: los dos niveles coinciden porque la unidad fórmula es neutra.`,
    ojo: 'El número romano dice cuánta carga tiene cada átomo del metal, no cuántos átomos hay. En el Fe₂O₃, óxido de hierro(III), hay dos hierros y cada uno es Fe³⁺.',
    modelo: (r, p) => [
      { t: 'Cargas iguales', f: '<i>n</i><sub>catión</sub>·<i>z</i><sub>catión</sub> = <i>n</i><sub>anión</sub>·<i>z</i><sub>anión</sub>', s: `${r.nC} × ${r.zc} = ${r.nA} × ${r.za} = <b>${r.carga}</b>` },
      { t: 'Masa molar', f: '<i>M</i> = Σ <i>n</i>·<i>A</i>', s: `${Object.entries(r.el).map(([e, n]) => `${n === 1 ? '' : n + ' × '}${num(D.ELEM[e].masa, 2)}`).join(' + ')} = <b>${num(r.M, 2)} g/mol</b>` },
      ...(r.ox !== null ? [{ t: `Número de oxidación del ${D.ELEM[r.cen].nombre}`, f: 'La suma de los números de oxidación es la carga del ion', s: `${T(A[p.a].f)}: <i>x</i>${p.a === 'HCO3' ? ' + 1' : ''} + ${Q.analizar(A[p.a].f).el.O} × (−2) = −${r.za} → <i>x</i> = <b>${conSigno(r.ox)}</b>` }] : []),
    ],
    grafica(r) { const l = Object.entries(r.comp).sort((x, y) => y[1] - x[1]); return { tipo: 'barras', titulo: `El ${num(l[0][1], 0)} % de la masa es ${D.ELEM[l[0][0]].nombre}`, ejeY: { et: 'Parte de la masa', un: '%', min: 0, max: 100 }, cats: l.map((x) => x[0]), series: [{ nombre: 'Masa', color: 1, valores: l.map((x) => x[1]) }] }; },
    niveles: 3,
    reto(z) {
      if (z.nivel === 2) { let x; do x = Q.compuesto(z.de(Object.keys(C).filter((k) => k !== 'H')), z.de(Object.keys(A))); while (x.aviso); const el = Q.analizar(x.f).el, M = Q.masaMolar(x.f), k = z.de(Object.keys(el)), w = (100 * el[k] * D.ELEM[k].masa) / M; return { q: `¿Qué porcentaje en masa de ${D.ELEM[k].nombre} tiene el ${x.nombre}?`, r: w, un: '%', abs: 0.05, e: `Fórmula ${T(x.f)}, M = ${num(M, 2)} g/mol: ${el[k]} × ${num(D.ELEM[k].masa, 2)} ÷ ${num(M, 2)} × 100 = ${num(w, 2)} %.${k === 'Cl' && x.f.includes('ClO') ? ' El «cloro disponible» de los productos comerciales se expresa como Cl₂ equivalente y da otro número.' : ''}` }; }
      if (z.nivel === 3) { const [f, ion, n, q, nom] = z.de([['Al2(SO4)3·14H2O', 'Al', 2, '³⁺', 'sulfato de aluminio comercial'], ['Al2(SO4)3·14H2O', 'SO4', 3, '²⁻', 'sulfato de aluminio comercial'], ['Ca(OH)2', 'OH', 2, '⁻', 'hidróxido de calcio'], ['FeCl3·6H2O', 'Fe', 1, '³⁺', 'cloruro férrico hexahidratado'], ['NaHCO3', 'HCO3', 1, '⁻', 'bicarbonato de sodio'], ['Na2CO3', 'CO3', 1, '²⁻', 'carbonato de sodio'], ['Ca(ClO)2', 'ClO', 2, '⁻', 'hipoclorito de calcio'], ['NaF', 'F', 1, '⁻', 'fluoruro de sodio']]), m = z.paso(5, 50, 5), Mf = Q.masaMolar(f), Mi = Q.masaMolar(ion), g = (m * n * Mi) / Mf; return { q: `¿Cuántos gramos de ${T(ion)}${q} hay en ${m} g de ${nom} (${T(f)})?`, r: g, un: 'g', e: `${m} g ÷ ${num(Mf, 2)} g/mol = ${num(m / Mf, 4)} mol; × ${n} ${T(ion)}${q} por unidad fórmula × ${num(Mi, 2)} g/mol = ${num(g, 2)} g.${f.includes('·') ? ' El agua de hidratación también pesa: por eso importa saber qué producto se dosifica.' : ''}` }; }
      if (z.ent(0, 2) === 0) { const [f, e] = z.de(OXID), n = Q.oxidacion(f)[e]; return { q: `¿Cuál es el número de oxidación del ${D.ELEM[e].nombre} en ${T(f)}?`, r: n, un: '', tol: 0, abs: 0.01, e: `La suma de todos da cero en un compuesto neutro: el ${D.ELEM[e].nombre} queda en ${conSigno(n)}.` }; }
      let x; do x = Q.compuesto(z.de(Object.keys(C).filter((k) => k !== 'H')), z.de(Object.keys(A))); while (x.aviso);
      const el = Q.analizar(x.f).el, M = Q.masaMolar(x.f); if (z.ent(0, 1)) return { q: `¿Cuál es la masa molar del ${x.nombre}?`, r: M, un: 'g/mol', tol: 0.01, e: `La fórmula es ${T(x.f)}: ${Object.entries(el).map(([s, n]) => `${n} × ${num(D.ELEM[s].masa, 2)}`).join(' + ')} = ${num(M, 2)} g/mol.` };
      const s = z.de(Object.keys(el)); return { q: `¿Cuántos átomos de ${D.ELEM[s].nombre} hay en una unidad de fórmula del ${x.nombre}?`, r: el[s], un: 'átomos', tol: 0, abs: 0.01, e: `Cargas ${x.zc}+ y ${x.za}−: la fórmula es ${T(x.f)}.` };
    },
    teoria: [
      { t: 'Iones y cargas', p: ['Los metales de los grupos 1, 2 y el aluminio forman cationes con carga igual a su número de electrones de valencia; los metales de transición pueden tener varias cargas (Fe²⁺ y Fe³⁺, Cu⁺ y Cu²⁺, Mn²⁺ a Mn⁷⁺ en compuestos). Los no metales forman aniones que completan su octeto (Cl⁻, O²⁻, S²⁻), y los oxoaniones son grupos covalentes con carga, como SO₄²⁻, NO₃⁻, CO₃²⁻ y PO₄³⁻.'] },
      { t: 'Fórmulas de compuestos iónicos', p: ['La unidad fórmula combina cationes y aniones en la menor proporción entera que hace cero la carga total. Con cargas +a y −b, los subíndices son b/m y a/m, donde m es el máximo común divisor. Los iones poliatómicos que se repiten van entre paréntesis: Al₂(SO₄)₃, Ca(OH)₂, Ca(HCO₃)₂.'], ec: 'Σ(cargas) = 0' },
      { t: 'Nomenclatura de la IUPAC', p: ['La IUPAC (2005) admite tres estilos. La nomenclatura estequiométrica indica las proporciones con prefijos (trióxido de dihierro); la de Stock indica la carga del metal con número romano (óxido de hierro(III)); la tradicional usa sufijos -oso e -ico (óxido férrico). Los oxoaniones terminan en -ato o en -ito según tengan más o menos oxígenos, y se añaden los prefijos per- e hipo- para los extremos (perclorato, clorato, clorito, hipoclorito).'] },
      { t: 'Compuestos del tratamiento de agua', p: ['El sulfato de aluminio y el cloruro férrico coagulan; la cal hidratada (hidróxido de calcio) y el carbonato de sodio ablandan y corrigen el pH; el hipoclorito de sodio y el de calcio desinfectan; el permanganato de potasio oxida hierro y manganeso; el fluoruro de sodio y el ácido fluosilícico fluoran. Leer bien la fórmula evita errores de dosificación: no es lo mismo una dosis de Al₂(SO₄)₃ anhidro que de su hidrato comercial.'] },
    ],
    supuestos: ['Solo compuestos binarios y ternarios formados por un catión y un anión de las tablas; no se incluyen compuestos covalentes moleculares ni ácidos en fase gaseosa.', 'Los nombres siguen las recomendaciones de la IUPAC de 2005 y los nombres comunes de uso en tratamiento de agua.', 'La masa molar usa los pesos atómicos estándar de la IUPAC.'],
    preguntas: [
      ['¿Por qué el óxido de hierro(III) es Fe₂O₃ y no FeO₃?', 'Porque el compuesto es neutro. El mínimo común múltiplo de 3 y 2 es 6: hacen falta dos Fe³⁺ (+6) y tres O²⁻ (−6). FeO₃ tendría carga −3.'],
      ['Escribe la fórmula del hipoclorito de calcio y explica qué indican el prefijo y el sufijo del anión.', 'Ca(ClO)₂. Hipo- e -ito marcan el estado de oxidación más bajo del cloro en sus oxoaniones, +1. La serie completa es ClO⁻ hipoclorito, ClO₂⁻ clorito, ClO₃⁻ clorato y ClO₄⁻ perclorato.'],
      ['¿Qué diferencia hay entre el sulfato de hierro(II) y el sulfato de hierro(III) en su uso como coagulante?', 'El FeSO₄ aporta Fe²⁺, muy soluble a pH neutro: hay que oxidarlo o subir el pH con cal para que forme flóculo. El Fe₂(SO₄)₃ aporta Fe³⁺, que precipita enseguida como Fe(OH)₃ en un intervalo amplio de pH.'],
      ['Una planta compra «sulfato de aluminio tipo A» con 17 % de Al₂O₃. ¿Qué fracción de la masa es aluminio?', 'En la alúmina, 2 × 26,98 ÷ 101,96 = 0,529 es aluminio. 17 % × 0,529 = 9,0 %: una dosis de 30 mg/L de producto lleva 2,7 mg/L de Al.'],
    ],
    quiz: [
      ['La fórmula del fosfato de calcio es', ['Ca₃(PO₄)₂', 'CaPO₄', 'Ca₂(PO₄)₃', 'Ca₃PO₄'], 'Tres Ca²⁺ suman +6 y dos PO₄³⁻, −6. El paréntesis indica que el subíndice multiplica a todo el ion.'],
      ['La fórmula del óxido de plomo(IV) es', ['PbO₂', 'PbO', 'Pb₂O₄', 'Pb₄O'], 'El número romano es la carga del metal: un Pb⁴⁺ pide dos O²⁻. En los iónicos se escribe la proporción más simple, PbO₂ y no Pb₂O₄.'],
      ['El NO₂⁻ es el ion', ['nitrito', 'nitrato', 'nitruro', 'hiponitrito'], 'Tiene un oxígeno menos que el nitrato, NO₃⁻. El nitruro es N³⁻, sin oxígeno.'],
      ['El H₂S disuelto en agua se llama ácido', ['sulfhídrico', 'sulfúrico', 'sulfuroso', 'hiposulfuroso'], 'Los ácidos sin oxígeno terminan en -hídrico. Los otros tres son oxácidos.'],
      ['En el NaHCO₃ el estado de oxidación del carbono es', ['+4', '+2', '−4', '+3'], '1 + 1 + x + 3(−2) = 0 da x = +4, el mismo que en el CO₂: por eso calentar bicarbonato no es una reacción redox.'],
    ],
    resuelto: () => { const M = Q.masaMolar('Fe2(SO4)3'), f = (2 * D.ELEM.Fe.masa * 100) / M; return { q: 'Escribe la fórmula y el nombre de Stock del compuesto que forman el Fe³⁺ y el SO₄²⁻, y halla su porcentaje de hierro.', pasos: [
      ['Igualar las cargas', 'El mínimo común múltiplo de 3 y 2 es 6.', '2 × (+3) + 3 × (−2) = 0'], ['Escribir la fórmula', 'El sulfato va entre paréntesis porque se repite.', 'Fe<sub>2</sub>(SO<sub>4</sub>)<sub>3</sub>'], ['Nombrar', 'Primero el anión y luego el metal con su carga: sulfato de hierro(III).'], ['Masa molar', '', `2 × 55,845 + 3 × 96,06 = ${num(M, 1)} g/mol`], ['Porcentaje de hierro', '', `100 × 111,69 ÷ ${num(M, 1)} = ${num(f, 1)} %`],
    ], r: `Fe₂(SO₄)₃, sulfato de hierro(III), con ${num(f, 1)} % de hierro.` }; },
    fuentes: ['iupacRojo', 'chang', 'brown', 'romeroPurificacion'],
    escena: {
      cam: { az: 0.22, pol: 1.3, dist: 10.6, y: 1.75, ancho: 8 },
      crear(T3, g) {
        const o = { T: T3, g, mod: {}, U: 0.42 }; g.add(T3.sombra(2.6));
        // Dos escalas de carga, como dos termómetros: una marca por carga elemental. A los lados, los iones que la aportan.
        const base = T3.placa(3.1, 0.14, 1.5, '#D7E0E3', { rug: 0.4 }); base.position.y = 0.07; g.add(base); o.tubo = [[-0.62, '#E7A23B', '+'], [0.62, '#3E9BD6', '−']].map(([x, color, s]) => { const v = T3.cilindro(0.3, 0.3, 3.2, '#DDF3F7', { op: 0.17, rug: 0.05, lado: 2, abierto: true }); v.position.set(x, 1.74, 0); v.renderOrder = 4; const c = T3.cilindro(0.245, 0.245, 1, color, { op: 0.82, rug: 0.1, acabado: 'liquido' }); c.position.x = x; g.add(v, c); const m = [...Array(6)].map((_, i) => { const e = T3.etiqueta(s, { alto: 0.34 }); e.position.set(x, 0.14 + (i + 0.5) * o.U, 0.3); g.add(e); const a = T3.aro(0.302, 0.009, '#FFFFFF', { emis: 0.35 }); a.rotation.x = Math.PI / 2; a.position.set(x, 0.14 + (i + 1) * o.U, 0); g.add(a); return { e, a }; }); return { c, m, x }; });
        o.nivel = T3.barra([-1.15, 0, 0], [1.15, 0, 0], 0.014, '#FFFFFF', { emis: 0.5 }); g.add(o.nivel);
        o.et = [-1, 1].map((s) => { const e = T3.etiqueta('', { alto: 0.4 }); e.position.set(s * 2.75, 3.72, 0); g.add(e); return e; }); o.f = T3.etiqueta('', { alto: 0.62, fondo: true }); o.f.position.set(0, 4.05, 0); g.add(o.f); return o;
      },
      modelo(o, k, cation) { const T3 = o.T; if (cation) return k === 'NH4' ? T3.racimo('NH4^+', 0.42) : T3.atomo(C[k].f.match(/^[A-Z][a-z]?/)[0], 0.62); return FORMA[k] ? T3.molecula(FORMA[k], { k: 0.42 }).g : /^[A-Z][a-z]?\^/.test(A[k].f) ? T3.atomo(k, 0.72) : T3.racimo(A[k].f, 0.42); },
      actualizar(o, r, p) {
        for (const l of Object.values(o.mod)) l.forEach((m) => { m.visible = false; });
        [[r.nC, r.zc, p.c, true], [r.nA, r.za, p.a, false]].forEach(([n, z, k, cat], j) => {
          const s = cat ? -1 : 1, id = (cat ? 'c' : 'a') + k, l = (o.mod[id] = o.mod[id] || []); while (l.length < n) { const m = this.modelo(o, k, cat); o.g.add(m); l.push(m); }
          o.tubo[j].meta = n * z * o.U; o.tubo[j].m.forEach((q, i) => { q.e.visible = i < n * z; q.a.visible = i < n * z && (i + 1) % z === 0; });
          const paso = Math.min(1.15, 3 / n); for (let i = 0; i < n; i++) { const m = l[i]; m.visible = true; m.position.set(s * (2.75 + (n > 3 ? (i % 2 ? 0.55 : -0.55) : 0)), 1.75 + (i - (n - 1) / 2) * (n > 3 ? paso * 0.62 : paso), 0); }
          o.et[j].texto(`${n} ${T(cat ? C[k].f : A[k].f)}`);
        });
        o.f.texto(T(r.f));
      },
      animar(o, t, dt) { o.tubo.forEach((q) => { q.h = (q.h || 0.05) + ((q.meta || 0.05) - (q.h || 0.05)) * Math.min(1, dt * 5); q.c.scale.y = q.h; q.c.position.y = 0.14 + q.h / 2; }); o.nivel.position.y = 0.14 + Math.max(...o.tubo.map((q) => q.h)); for (const l of Object.values(o.mod)) l.forEach((m, i) => { if (m.visible) m.rotation.y = t * 0.35 + i; }); },
    },
    casos: [
      { que: 'Fórmula de Al³⁺ con SO₄²⁻', calc: () => T(Q.compuesto('Al', 'SO4').f), ref: 'Al₂(SO₄)₃', tol: 0, fuente: '2 × (+3) + 3 × (−2) = 0' },
      { que: 'Nombres armados por reglas que coinciden con la tabla de compuestos', calc: () => { let n = 0; for (const c in C) for (const a in A) { const x = Q.compuesto(c, a); if ((c !== 'H' || a !== 'HCO3') && D.COMPUESTOS.some((y) => y[0] === x.f && y[1] === x.nombre && y[3] === x.funcion)) n++; } return n; }, ref: 34, tol: 0, fuente: 'Los 34 compuestos de dos iones de esa tabla, escrita aparte' },
    ],
  });
})();
