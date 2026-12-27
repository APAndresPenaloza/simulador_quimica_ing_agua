/* Unidad 3. Funciones inorgánicas: del elemento al óxido, del óxido al ácido o al hidróxido, y de los dos a la sal. */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM, { num, util, rico } = F, T = (f) => Q.formulaTexto(f);
  // via: cómo se llega al hidróxido. 'agua' si el óxido reacciona con agua; si no, se precipita desde el cloruro.
  const ME = { Na: ['Na', 1, 'agua', 'básico'], K: ['K', 1, 'agua', 'básico'], Ca: ['Ca', 2, 'agua', 'básico'], Mg: ['Mg', 2, 'agua', 'básico'], Al: ['Al', 3, '', 'anfótero'], Zn: ['Zn', 2, '', 'anfótero'], Fe2: ['Fe', 2, '', 'básico'], Fe3: ['Fe', 3, '', 'básico'], Cu2: ['Cu', 2, '', 'básico'], Mn2: ['Mn', 2, '', 'básico'], Pb2: ['Pb', 2, '', 'anfótero'] };
  const NM = {
    S6: { el: 'S', ox: 6, simple: 'S', oxi: 'SO3', sis: 'trióxido de azufre', st: 'óxido de azufre(VI)', tr: 'anhídrido sulfúrico', ac: 'H2SO4', an: 'SO4', hid: 'dihidrogeno(tetraoxidosulfato)', agua: 'La lluvia ácida lo trae del SO₂ de los combustibles.' },
    S4: { el: 'S', ox: 4, simple: 'S', oxi: 'SO2', sis: 'dióxido de azufre', st: 'óxido de azufre(IV)', tr: 'anhídrido sulfuroso', ac: 'H2SO3', an: 'SO3', hid: 'dihidrogeno(trioxidosulfato)', agua: 'Sirve para quitar el exceso de cloro.' },
    N5: { el: 'N', ox: 5, simple: 'N2', oxi: 'N2O5', sis: 'pentaóxido de dinitrógeno', st: 'óxido de nitrógeno(V)', tr: 'anhídrido nítrico', ac: 'HNO3', an: 'NO3', hid: 'hidrogeno(trioxidonitrato)', agua: 'El nitrato en agua potable no debe pasar de 10 mg/L.' },
    N3: { el: 'N', ox: 3, simple: 'N2', oxi: 'N2O3', sis: 'trióxido de dinitrógeno', st: 'óxido de nitrógeno(III)', tr: 'anhídrido nitroso', ac: 'HNO2', an: 'NO2', hid: 'hidrogeno(dioxidonitrato)', agua: 'El nitrito indica contaminación reciente: límite 0,1 mg/L.' },
    P5: { el: 'P', ox: 5, simple: 'P', oxi: 'P2O5', sis: 'pentaóxido de difósforo', st: 'óxido de fósforo(V)', tr: 'anhídrido fosfórico', ac: 'H3PO4', an: 'PO4', hid: 'trihidrogeno(tetraoxidofosfato)', agua: 'El fosfato alimenta las algas.' },
    C4: { el: 'C', ox: 4, simple: 'C', oxi: 'CO2', sis: 'dióxido de carbono', st: 'óxido de carbono(IV)', tr: 'anhídrido carbónico', ac: 'H2CO3', an: 'CO3', hid: 'dihidrogeno(trioxidocarbonato)', agua: 'Es el sistema que fija el pH de las aguas naturales.' },
    Cl1: { el: 'Cl', ox: 1, simple: 'Cl2', oxi: 'Cl2O', sis: 'óxido de dicloro', st: 'óxido de cloro(I)', tr: 'anhídrido hipocloroso', ac: 'HClO', an: 'ClO', hid: 'hidrogeno(oxidoclorato)', agua: 'El HClO es el desinfectante más usado.' },
    HCl: { el: 'Cl', ox: -1, simple: 'Cl2', ac: 'HCl', an: 'Cl', hid: 'cloruro de hidrógeno (gas puro)', hidracido: 1, agua: 'Se usa para bajar el pH y limpiar incrustaciones.' }, HF: { el: 'F', ox: -1, simple: 'F2', ac: 'HF', an: 'F', hid: 'fluoruro de hidrógeno (gas puro)', hidracido: 1, agua: 'El fluoruro protege los dientes hasta 1 mg/L.' }, H2S: { el: 'S', ox: -2, simple: 'S', ac: 'H2S', an: 'S', hid: 'sulfuro de hidrógeno (gas puro)', hidracido: 1, agua: 'Da olor a huevo a los pozos sin oxígeno.' },
  };
  const FUERTE = ['H2SO4', 'HNO3', 'HCl'], ec = (t) => { const b = Q.balancear(t); return { b, h: Q.ecuacionHTML(b) }; };
  QUIM.modulo({
    id: 'funciones', sim: 'Fn', grupo: 'general', unidad: 'U3', orden: 4.5, corto: 'Funciones inorgánicas', titulo: 'Funciones inorgánicas: óxidos, bases, ácidos y sales',
    claves: 'óxido básico óxido ácido anhídrido hidróxido oxácido hidrácido sal neutra sal ácida nomenclatura stock sistemática tradicional anfótero',
    idea: 'Las funciones se construyen una de otra: metal con oxígeno da un óxido básico y este un hidróxido; no metal con oxígeno da un óxido ácido y este un oxácido. Cuando el ácido y la base se encuentran, forman sal y agua.',
    controles: [
      { id: 'm', et: 'Metal', tipo: 'lista', ini: 'Ca', ops: Object.keys(ME).map((k) => [k, `${D.CATIONES[k].nombre}${D.CATIONES[k].rom ? `(${D.CATIONES[k].rom})` : ''}`]) }, { id: 'n', et: 'No metal y su estado de oxidación', tipo: 'lista', ini: 'C4', ops: Object.entries(NM).map(([k, x]) => [k, x.hidracido ? `${D.ELEM[x.el].nombre}, hidrácido ${T(x.ac)}` : `${D.ELEM[x.el].nombre} +${x.ox}`]) },
      { id: 'g', et: 'Masa de hidróxido que se neutraliza', un: 'g', min: 1, max: 500, log: true, ini: 74, ayuda: 'Para calcular cuánto ácido y cuánta sal corresponden.' },
    ],
    escenarios: [['Caliza: calcio y carbono', { m: 'Ca', n: 'C4', g: 74 }], ['Alumbre: aluminio y azufre(VI)', { m: 'Al', n: 'S6', g: 78 }], ['Hipoclorito de calcio', { m: 'Ca', n: 'Cl1', g: 74 }], ['Cloruro férrico, coagulante', { m: 'Fe3', n: 'HCl', g: 107 }], ['Nitrato de potasio, fertilizante', { m: 'K', n: 'N5', g: 56 }], ['Fosfato de magnesio', { m: 'Mg', n: 'P5', g: 58 }]],
    calcular(p) {
      const [el, z, via, car] = ME[p.m], N = NM[p.n], oxM = Q.compuesto(p.m, 'O'), base = Q.compuesto(p.m, 'OH'), sal = Q.compuesto(p.m, N.an), clor = Q.compuesto(p.m, 'Cl');
      const e = { oxM: ec(`${el} + O2 -> ${oxM.f}`), base: via === 'agua' ? ec(`${oxM.f} + H2O -> ${base.f}`) : ec(`${clor.f} + NaOH -> ${base.f} + NaCl`), sal: ec(`${N.ac} + ${base.f} -> ${sal.f} + H2O`) };
      if (N.hidracido) e.ac = ec(`H2 + ${N.simple} -> ${N.ac}`); else { e.oxN = ec(`${N.simple} + O2 -> ${N.oxi}`); e.ac = ec(`${N.oxi} + H2O -> ${N.ac}`); }
      const c = e.sal.b.coef, nb = p.g / Q.masaMolar(base.f), mA = ((nb * c[0]) / c[1]) * Q.masaMolar(N.ac), mS = ((nb * c[2]) / c[1]) * Q.masaMolar(sal.f), fA = FUERTE.includes(N.ac), fB = ['Na', 'K', 'Ca'].includes(p.m), sol = sal.agua, pH = fA && fB ? 'neutra' : fA ? 'ácida' : fB ? 'básica' : 'depende de las dos constantes';
      return { el, z, via, car, N, oxM, base, sal, e, nb, mA, mS, mW: ((nb * c[3]) / c[1]) * 18.015, fA, fB, sol, pH, ox: N.ox, frac: (f) => (100 * (Q.analizar(f).el[el] || 0) * D.ELEM[el].masa) / Q.masaMolar(f) };
    },
    resultados: (r, p) => [
      ['Sal que se forma', T(r.sal.f), '', { principal: 1, nota: r.sal.nombre }], ['Nombre', r.sal.nombre, '', { principal: 1 }],
      ['Óxido del metal', T(r.oxM.f), '', { nota: `${r.oxM.nombre}; óxido ${r.car}` }], ['Hidróxido', T(r.base.f), '', { nota: r.base.nombre }], ...(r.N.hidracido ? [] : [['Óxido del no metal', T(r.N.oxi), '', { nota: `${r.N.sis}; óxido ácido` }]]), [r.N.hidracido ? 'Hidrácido' : 'Oxácido', T(r.N.ac), '', { nota: `ácido ${D.ANIONES[r.N.an].ac}, ${r.fA ? 'fuerte' : 'débil'}` }],
      ['Ácido que neutraliza la base', r.mA, 'g'], ['Sal producida', r.mS, 'g'], ['Agua producida', r.mW, 'g'], ['Solubilidad de la sal', { s: 'soluble', p: 'poco soluble', n: 'casi insoluble', r: 'reacciona con el agua' }[r.sol] || 'no se conoce estable', ''], ['Su disolución en agua es', r.pH, ''],
    ],
    revision: (r, p) => [
      { ok: null, t: r.via === 'agua' ? `${T(r.oxM.f)} reacciona con el agua y da ${T(r.base.f)}${p.m === 'Mg' ? ', muy despacio y solo en parte' : ''}.` : `${T(r.oxM.f)} no reacciona con el agua: ${T(r.base.f)} se obtiene al agregar una base a una sal soluble del metal.` },
      { ok: null, t: r.car === 'anfótero' ? `${T(r.oxM.f)} es anfótero: se disuelve tanto en ácidos como en bases fuertes.` : 'Los óxidos de metales con carga baja son básicos.' },
      { ok: Q.analizar(r.sal.f).carga === 0, t: `La sal es neutra: ${r.sal.nC} × (+${r.sal.zc}) y ${r.sal.nA} × (−${r.sal.za}) suman cero.` }, { ok: null, t: r.N.agua }, ...(r.sal.aviso ? [{ ok: false, t: r.sal.aviso }] : []),
    ],
    viendo: (r) => `Arriba, el metal pasa a ${T(r.oxM.f)} y luego a ${T(r.base.f)}. Abajo, el no metal ${r.N.hidracido ? `se une al hidrógeno y da ${T(r.N.ac)}` : `pasa a ${T(r.N.oxi)} y luego a ${T(r.N.ac)}`}. Al juntarse dan ${T(r.sal.f)} y agua.`,
    ojo: 'Creer que todo óxido metálico da un hidróxido al mojarse. El óxido de hierro no se disuelve ni reacciona: por eso el óxido de una tubería no vuelve básica el agua. Solo reaccionan los de los metales alcalinos y alcalinotérreos.',
    panel: { html: (r) => { const f = (q, a, b, c2) => `<tr><td>${rico(T(q))}</td><td>${rico(a)}</td><td>${rico(b)}</td><td>${rico(c2)}</td></tr>`, s = D.ANIONES[r.N.an]; return `<h2>Tres nomenclaturas</h2><div class="tabla"><table class="conteo"><thead><tr><th>Fórmula</th><th>Sistemática</th><th>De Stock</th><th>Tradicional</th></tr></thead><tbody>${f(r.oxM.f, r.oxM.prefijos || r.oxM.nombre, r.oxM.nombre, r.oxM.tradicional)}${f(r.base.f, r.base.prefijos || r.base.nombre, r.base.nombre, r.base.tradicional)}${r.N.hidracido ? '' : f(r.N.oxi, r.N.sis, r.N.st, r.N.tr)}${f(r.N.ac, r.N.hid, `ácido ${s.ac}`, `ácido ${s.ac}`)}${f(r.sal.f, r.sal.prefijos || r.sal.nombre, r.sal.nombre, r.sal.tradicional)}</tbody></table></div>`; }, al: () => null },
    modelo: (r, p) => [
      { t: 'Óxido básico', f: 'metal + O₂ → óxido', s: r.e.oxM.h }, { t: 'Hidróxido', f: r.via === 'agua' ? 'óxido básico + H₂O → hidróxido' : 'sal soluble + base → hidróxido + sal', s: r.e.base.h }, ...(r.N.hidracido ? [] : [{ t: 'Óxido ácido', f: 'no metal + O₂ → óxido', s: r.e.oxN.h }]), { t: r.N.hidracido ? 'Hidrácido' : 'Oxácido', f: r.N.hidracido ? 'H₂ + no metal → hidrácido' : 'óxido ácido + H₂O → oxácido', s: r.e.ac.h },
      { t: 'Neutralización', f: 'ácido + base → sal + agua', s: `${r.e.sal.h}<br>${util(p.g)} g de ${T(r.base.f)} = ${util(r.nb)} mol → <b>${util(r.mS)} g de ${T(r.sal.f)}</b>` },
    ],
    grafica(r, p) {
      const fs = [r.oxM.f, r.base.f, r.sal.f], n = D.CATIONES[p.m].nombre;
      return [{ tipo: 'barras', titulo: `Cuánto ${n} hay en cada compuesto`, cats: fs.map(T), ejeY: { et: `${n.charAt(0).toUpperCase() + n.slice(1)} en masa`, un: '%', min: 0, max: 100 }, series: [{ nombre: n, color: 1, valores: fs.map(r.frac) }] }, { tipo: 'barras', titulo: 'Masas que entran y salen en la neutralización', cats: [T(r.base.f), T(r.N.ac), T(r.sal.f), 'H₂O'], ejeY: { et: 'Masa', un: 'g', min: 0 }, series: [{ nombre: 'Masa', color: 1, colores: [1, 1, 5, 5], valores: [p.g, r.mA, r.mS, r.mW] }] }];
    },
    niveles: 3,
    reto(z) {
      const m = z.de(Object.keys(ME)), k = z.de(['S6', 'N5', 'P5', 'C4', 'HCl', 'Cl1']), N = NM[k], sal = Q.compuesto(m, N.an), base = Q.compuesto(m, 'OH');
      if (z.nivel === 1) { const el = Q.analizar(sal.f).el, n = Object.values(el).reduce((a, b) => a + b, 0); return { q: `¿Cuántos átomos en total tiene una unidad fórmula de ${sal.nombre}?`, r: n, un: 'átomos', abs: 0, e: `La fórmula es ${T(sal.f)}: ${Object.entries(el).map(([a, b]) => `${b} ${a}`).join(' + ')} = ${n}.` }; }
      if (z.nivel === 2) { const b = ec(`${N.ac} + ${base.f} -> ${sal.f} + H2O`).b, i = z.ent(0, 3), s = b.coef.reduce((a, c) => a + c, 0), v = z.de([true, false]); return v ? { q: `Balancea la neutralización ${T(N.ac)} + ${T(base.f)} → ${T(sal.f)} + H₂O con los menores enteros. ¿Cuál es el coeficiente de ${T(b.especies[i])}?`, r: b.coef[i], un: '', abs: 0, e: `Coeficientes: ${b.coef.join(', ')} en ese orden.` } : { q: `Balancea ${T(N.ac)} + ${T(base.f)} → ${T(sal.f)} + H₂O con los menores enteros. ¿Cuánto suman todos los coeficientes?`, r: s, un: '', abs: 0, e: `${b.coef.join(' + ')} = ${s}.` }; }
      const g = z.paso(10, 200, 5), b = ec(`${N.ac} + ${base.f} -> ${sal.f} + H2O`).b.coef, v = (((g / Q.masaMolar(base.f)) * b[2]) / b[1]) * Q.masaMolar(sal.f); return { q: `¿Cuántos gramos de ${sal.nombre} salen al neutralizar por completo ${num(g, 0)} g de ${base.nombre} con ácido ${D.ANIONES[N.an].ac}?`, r: v, un: 'g', tol: 0.01, e: `${num(g, 0)} ÷ ${num(Q.masaMolar(base.f), 2)} = ${util(g / Q.masaMolar(base.f))} mol de base; × ${b[2]}/${b[1]} × ${num(Q.masaMolar(sal.f), 2)} g/mol = ${util(v)} g de ${T(sal.f)}.` };
    },
    teoria: [
      { t: 'Óxidos', p: ['Los óxidos de los metales con estados de oxidación bajos son básicos: tienen el ion O²⁻, que toma protones. Los de los no metales, y los de metales en estados altos como el CrO₃ y el Mn₂O₇, son ácidos y covalentes. En medio están los anfóteros: Al₂O₃, ZnO, PbO y SnO reaccionan con ácidos y con bases.', 'En los peróxidos (H₂O₂, Na₂O₂) el oxígeno tiene número de oxidación −1: el sodio que arde al aire da sobre todo Na₂O₂, no Na₂O.'], ec: '4M + <i>n</i>O₂ → 2M₂O<sub><i>n</i></sub>', d: 'n, carga del ion metálico; si es par, la fórmula se simplifica.' },
      { t: 'Hidróxidos', p: ['Los óxidos de sodio, potasio, calcio y bario reaccionan con el agua y liberan mucho calor: apagar la cal viva (CaO) calienta el agua hasta hervirla. Los demás hidróxidos son poco solubles y se obtienen por precipitación. Así salen el Al(OH)₃ y el Fe(OH)₃ que forman los flóculos de una planta.'], ec: 'CaO + H₂O → Ca(OH)₂;   Δ<i>H</i> = −65 kJ' },
      { t: 'Oxácidos', p: ['Se nombran según el estado de oxidación del átomo central: -ico el más común o mayor, -oso el menor, hipo-…-oso el más bajo y per-…-ico el más alto. Al pasar al anión, -ico cambia a -ato y -oso a -ito. En general, con más oxígenos el ácido es más fuerte: HClO (pKa 7,5) < HClO₂ (2,0) < HClO₃ (−1) < HClO₄ (−10).'], ec: 'hipoclor<b>oso</b> → hipoclor<b>ito</b>;   clór<b>ico</b> → clor<b>ato</b>' },
      { t: 'Hidrácidos', p: ['Son los haluros y el sulfuro de hidrógeno disueltos en agua: HF, HCl, HBr, HI y H₂S. El gas puro se nombra como cloruro de hidrógeno; su disolución, como ácido clorhídrico. La fuerza crece hacia abajo en el grupo, porque el enlace H–X es más largo y débil: el HF es un ácido débil y el HI, muy fuerte.'] },
      { t: 'Sales', p: ['Una sal neutra perdió todos los hidrógenos del ácido; una ácida conserva alguno (NaHCO₃, hidrogenocarbonato de sodio); una básica conserva grupos OH⁻, como la malaquita, Cu₂(OH)₂CO₃, que se ve en las tuberías de cobre. Los hidratos llevan agua en proporción fija: Al₂(SO₄)₃·18H₂O.', 'La disolución de una sal no siempre es neutra: la de un ácido débil con base fuerte (Na₂CO₃) es básica y la de un ácido fuerte con base débil (FeCl₃, Al₂(SO₄)₃) es ácida. Por eso el coagulante baja el pH.'] },
      { t: 'Tres maneras de nombrar', p: ['La sistemática de composición dice cuántos átomos hay (trióxido de dihierro). La de Stock indica la carga del metal con números romanos (óxido de hierro(III)). La tradicional usa terminaciones (óxido férrico). La IUPAC recomienda las dos primeras y acepta los nombres comunes de los oxácidos.'] },
    ],
    supuestos: ['Se muestra el producto de libro: el sodio y el potasio, al arder, dan sobre todo peróxido y superóxido.', 'La neutralización se calcula completa y con ácido en la cantidad exacta.', 'El H₂CO₃ y el H₂SO₃ no se aíslan: en agua son casi todo CO₂ y SO₂ disueltos.', 'El carácter ácido o básico de la disolución de la sal se deduce de la fuerza del ácido y de la base; el valor del pH se calcula en los módulos de pH.'],
    preguntas: [
      ['¿Por qué la lluvia es ácida aunque no haya contaminación?', 'El CO₂ del aire es un óxido ácido: al disolverse forma H₂CO₃ y deja el agua en pH 5,6. Se habla de lluvia ácida por debajo de ese valor, cuando se suman SO₂ y óxidos de nitrógeno.'],
      ['Se agrega CaO a un agua ácida de mina. Escribe las dos reacciones.', 'CaO + H₂O → Ca(OH)₂ y Ca(OH)₂ + H₂SO₄ → CaSO₄ + 2H₂O. Un óxido básico neutraliza un ácido; además, el pH alto precipita los metales como hidróxidos.'],
      ['El Al(OH)₃ se disuelve en HCl y también en NaOH. ¿Qué indica?', 'Que es anfótero: con ácido da Al³⁺ y con exceso de base da Al(OH)₄⁻. En una planta esto fija un intervalo de pH, cerca de 6 a 7, donde el aluminio residual es mínimo.'],
      ['¿Qué nombre tiene el NaHSO₃ y qué función es?', 'Hidrogenosulfito de sodio (bisulfito): una sal ácida del ácido sulfuroso. Se usa para eliminar el exceso de cloro, que lo oxida a sulfato.'],
    ],
    quiz: [
      ['¿Cuál de estos óxidos da un ácido al reaccionar con agua?', ['SO₃', 'CaO', 'Na₂O', 'Fe₂O₃'], 'Los óxidos de no metales son ácidos: SO₃ + H₂O → H₂SO₄. CaO y Na₂O dan bases; Fe₂O₃ no reacciona con agua.'],
      ['La fórmula del nitrito de magnesio es', ['Mg(NO₂)₂', 'Mg(NO₃)₂', 'Mg₃N₂', 'MgNO₂'], 'Nitrito es NO₂⁻, carga 1−: hacen falta dos por cada Mg²⁺. Nitrato es NO₃⁻ y nitruro, N³⁻.'],
      ['El FeCl₃ disuelto en agua da una solución', ['ácida, porque el Fe³⁺ toma OH⁻ del agua', 'neutra, como toda sal', 'básica, porque tiene cloruro', 'neutra, porque el HCl es fuerte'], 'La sal viene de un ácido fuerte y una base débil: el Fe³⁺ se hidroliza y libera H⁺.'],
      ['El nombre de Stock del Cu₂O es', ['óxido de cobre(I)', 'óxido de cobre(II)', 'dióxido de cobre', 'óxido cúprico'], 'Dos cobres neutralizan un O²⁻: cada uno tiene carga 1+. El tradicional es óxido cuproso.'],
      ['Un óxido anfótero es el que', ['reacciona con ácidos y con bases', 'no reacciona con nada', 'tiene dos estados de oxidación', 'se disuelve en agua sin reaccionar'], 'Ejemplos: Al₂O₃, ZnO y PbO.'],
    ],
    resuelto: () => ({ q: 'Escribe las reacciones para obtener fosfato de calcio a partir de calcio, fósforo, oxígeno y agua, y nómbralo de tres maneras. ¿Cuántos gramos salen de 100 g de hidróxido de calcio?', pasos: [
      ['Óxido básico y base', '', `${ec('Ca + O2 -> CaO').h};   ${ec('CaO + H2O -> Ca(OH)2').h}`], ['Óxido ácido y ácido', 'El fósforo con estado de oxidación +5 forma P₂O₅ (la molécula real es P₄O₁₀).', `${ec('P + O2 -> P2O5').h};   ${ec('P2O5 + H2O -> H3PO4').h}`], ['Neutralización', 'Tres Ca²⁺ (+6) compensan dos PO₄³⁻ (−6).', ec('H3PO4 + Ca(OH)2 -> Ca3(PO4)2 + H2O').h], ['Nombres', 'Bis(tetraoxidofosfato) de tricalcio, fosfato de calcio y fosfato cálcico.'], ['Masa de sal', 'Tres moles de base dan uno de sal.', `100 ÷ ${num(Q.masaMolar('Ca(OH)2'), 2)} ÷ 3 × ${num(Q.masaMolar('Ca3(PO4)2'), 2)} = ${num((100 / Q.masaMolar('Ca(OH)2') / 3) * Q.masaMolar('Ca3(PO4)2'), 1)} g`],
    ], r: `Salen ${num((100 / Q.masaMolar('Ca(OH)2') / 3) * Q.masaMolar('Ca3(PO4)2'), 0)} g de Ca₃(PO₄)₂.` }),
    fuentes: ['iupacRojo', 'chang', 'petrucci', 'brown', 'housecroft'],
    escena: {
      cam: { az: 0, pol: 1.3, dist: 11, y: 0, ancho: 11.2 }, mesa: false,
      crear: (X, g) => ({ T: X, g, w: g.add(new THREE.Group()).children[0], pz: [] }),
      actualizar(o, r, p) {
        const X = o.T, k = p.m + p.n; if (o.k === k) return; o.k = k; o.w.clear(); o.pz = []; const N = r.N;
        const pon = (f, x, y, e, et) => { const q = new THREE.Group(), m = X.racimo(f, e * 1.32); q.add(m); q.position.set(x, y, 0); const t = X.etiqueta(T(f), { alto: 0.4 }); t.position.set(x, y - 1.18, 0.2); const c = X.etiqueta(et, { alto: 0.29, color: '#CFE3E8' }); c.position.set(x, y - 1.55, 0.2); o.w.add(q, t, c); o.pz.push(q); }, fl = (a, b) => o.w.add(X.flecha(a, b, '#A3C9D1', 0.035));
        const y1 = 1.55, y2 = -1.25; pon(r.el, -4.6, y1, 0.75, 'metal'); pon(r.oxM.f, -2.1, y1, 0.42, `óxido ${r.car}`); pon(r.base.f, 0.6, y1, 0.42, 'hidróxido'); fl([-3.9, y1, 0], [-3.1, y1, 0]); fl([-1.05, y1, 0], [-0.45, y1, 0]);
        pon(N.simple, -4.6, y2, 0.62, 'no metal'); if (N.hidracido) { pon(N.ac, 0.6, y2, 0.55, 'hidrácido'); fl([-3.8, y2, 0], [-0.4, y2, 0]); } else { pon(N.oxi, -2.1, y2, 0.42, 'óxido ácido'); pon(N.ac, 0.6, y2, 0.42, 'oxácido'); fl([-3.9, y2, 0], [-3.1, y2, 0]); fl([-1.05, y2, 0], [-0.45, y2, 0]); }
        pon(r.sal.f, 4.0, 0.35, 0.56, 'sal'); fl([1.7, y1 - 0.25, 0], [2.75, 0.75, 0]); fl([1.7, y2 + 0.25, 0], [2.75, 0, 0]);
      },
      animar(o, t) { o.pz.forEach((q, i) => { q.rotation.y = t * 0.45 + i; }); },
    },
  });
})();
