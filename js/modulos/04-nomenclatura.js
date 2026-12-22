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
    id: 'nomenclatura', grupo: 'general', unidad: 'U3', orden: 4, corto: 'Fórmulas y nombres', titulo: 'Fórmulas y nombres',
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
    viendo: (r, p) => `Cada cubo representa una carga elemental. ${r.nC} ${T(C[p.c].f)} ${r.nC === 1 ? 'aporta' : 'aportan'} ${r.carga} ${r.carga === 1 ? 'carga positiva' : 'cargas positivas'} y ${r.nA} ${T(A[p.a].f)} ${r.nA === 1 ? 'aporta' : 'aportan'} ${r.carga} ${r.carga === 1 ? 'negativa' : 'negativas'}: las dos columnas tienen la misma altura porque la unidad fórmula es neutra.`,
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
    preguntas: ['¿Por qué el óxido de hierro(III) es Fe₂O₃ y no FeO₃?', 'Escribe la fórmula del hipoclorito de calcio y explica qué indican el prefijo y el sufijo del anión.', '¿Qué diferencia hay entre el sulfato de hierro(II) y el sulfato de hierro(III) en su uso como coagulante?', 'Una planta compra «sulfato de aluminio tipo A» con 17 % de Al₂O₃. ¿Qué fracción de la masa es aluminio?'],
    fuentes: ['iupacRojo', 'chang', 'brown', 'romeroPurificacion'],
    escena: {
      cam: { az: 0.3, pol: 1.28, dist: 9.8, y: 1.75, ancho: 7 },
      crear(T3, g) {
        const o = { T: T3, g, mod: {}, U: 0.56 }, b = T3.caja(4.4, 0.12, 1.7, '#24505F', { rug: 0.6 }); b.position.y = -0.08; g.add(T3.sombra(3.4), b);
        // Dos torres de hasta seis cargas; los huecos separan un ion del siguiente.
        o.tor = [[-0.95, '#E7A23B', '+'], [0.95, '#4FA3E0', '−']].map(([x, color, s]) => [...Array(6)].map(() => { const q = new THREE.Group(), c = T3.caja(1, 0.5, 1, color, { rug: 0.45 }), e = T3.etiqueta(s, { alto: 0.42 }); e.position.z = 0.62; q.add(c, e); q.position.x = x; g.add(q); return q; }));
        o.tope = T3.barra([-1.7, 0, 0], [1.7, 0, 0], 0.018, '#FFFFFF', { emis: 0.4 }); g.add(o.tope);
        o.et = [-1, 1].map((s) => { const e = T3.etiqueta('', { alto: 0.44 }); e.position.x = s * 1.5; g.add(e); return e; }); o.f = T3.etiqueta('', { alto: 0.62 }); o.f.position.set(0, -0.72, 0.9); g.add(o.f); return o;
      },
      modelo(o, k, cation) { const T3 = o.T; if (cation) return k === 'NH4' ? T3.racimo('NH4^+', 0.36) : T3.atomo(C[k].f.match(/^[A-Z][a-z]?/)[0], 0.46); return FORMA[k] ? T3.molecula(FORMA[k], { k: 0.36 }).g : /^[A-Z][a-z]?\^/.test(A[k].f) ? T3.atomo(k, 0.5) : T3.racimo(A[k].f, 0.36); },
      actualizar(o, r, p) {
        for (const l of Object.values(o.mod)) l.forEach((m) => { m.visible = false; }); let tope = 0;
        [[r.nC, r.zc, p.c, true], [r.nA, r.za, p.a, false]].forEach(([n, z, k, cat], j) => {
          const s = cat ? -1 : 1, id = (cat ? 'c' : 'a') + k, l = (o.mod[id] = o.mod[id] || []); while (l.length < n) { const m = this.modelo(o, k, cat); o.g.add(m); l.push(m); }
          o.tor[j].forEach((q, i) => { q.visible = i < n * z; if (!q.visible) return; const y = 0.28 + i * o.U + Math.floor(i / z) * 0.1; q.userData.y = y; q.position.y = y + 1.2 + i * 0.4; tope = Math.max(tope, y + 0.28); });
          for (let i = 0; i < n; i++) { const m = l[i], alto = z * o.U; m.visible = true; m.position.set(s * (2.25 + (alto < 1 && n > 1 && i % 2 ? 0.95 : 0)), 0.28 + (i + 0.5) * alto - 0.28 + i * 0.1, 0); }
          o.et[j].texto(`${n} ${T(cat ? C[k].f : A[k].f)}`);
        });
        o.tope.position.y = tope; o.et.forEach((e) => { e.position.y = tope + 0.45; }); o.f.texto(T(r.f));
      },
      animar(o, t, dt) { const k = Math.min(1, dt * 7); o.tor.forEach((l) => l.forEach((q) => { if (q.visible) q.position.y += (q.userData.y - q.position.y) * k; })); for (const l of Object.values(o.mod)) l.forEach((m, i) => { if (m.visible) m.rotation.y = Math.sin(t * 0.6 + i) * 0.5; }); },
    },
    casos: [
      { que: 'Fórmula de Al³⁺ con SO₄²⁻', calc: () => T(Q.compuesto('Al', 'SO4').f), ref: 'Al₂(SO₄)₃', tol: 0, fuente: '2 × (+3) + 3 × (−2) = 0' },
      { que: 'Nombres armados por reglas que coinciden con la tabla de compuestos', calc: () => { let n = 0; for (const c in C) for (const a in A) { const x = Q.compuesto(c, a); if ((c !== 'H' || a !== 'HCO3') && D.COMPUESTOS.some((y) => y[0] === x.f && y[1] === x.nombre && y[3] === x.funcion)) n++; } return n; }, ref: 34, tol: 0, fuente: 'Los 34 compuestos de dos iones de esa tabla, escrita aparte' },
    ],
  });
})();
