/* Unidad 3. Balanceo de ecuaciones, tipos de reacción y nombres. */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM, { num, util } = F;
  const RX = Object.fromEntries(D.REACCIONES.map((x) => [x.id, x]));
  const NOMBRE = {}; D.COMPUESTOS.forEach(([f, n]) => { NOMBRE[Q.analizar(f).txt] = n; }); D.MOLECULAS.forEach((m) => { NOMBRE[Q.analizar(m.f).txt] = NOMBRE[Q.analizar(m.f).txt] || m.nombre; });
  Object.entries({ 'H^+': 'ion hidrógeno', 'OH^-': 'ion hidróxido', 'Fe^2+': 'ion hierro(II)', 'Fe^3+': 'ion hierro(III)', 'Mn^2+': 'ion manganeso(II)', 'MnO4^-': 'ion permanganato', 'Ca^2+': 'ion calcio', 'Cl^-': 'ion cloruro', H2: 'hidrógeno', N2: 'nitrógeno', Fe: 'hierro', C6H12O6: 'glucosa', FeS2: 'disulfuro de hierro (pirita)', Na2SO4: 'sulfato de sodio', KCl: 'cloruro de potasio', MnCl2: 'cloruro de manganeso(II)' }).forEach(([f, n]) => { NOMBRE[Q.analizar(f).txt] = n; });
  const nombre = (f) => NOMBRE[Q.analizar(f).txt] || '';
  const enteros = (p, n) => { const v = String(p.co || '').split(',').map(Number); return v.length === n && v.every((x) => x >= 1 && x <= 30) ? v : Array(n).fill(1); };
  QUIM.modulo({
    id: 'reacciones', sim: 'Rx', grupo: 'general', unidad: 'U3', orden: 5, corto: 'Balancear reacciones', titulo: 'Balancear reacciones',
    claves: 'balanceo coeficientes ecuación iónica neta tipos de reacción síntesis descomposición desplazamiento combustión matriz espacio nulo',
    idea: 'Balancear una ecuación es conservar cada elemento y la carga eléctrica. Los coeficientes forman el espacio nulo de la matriz de composición y se escalan a los enteros más pequeños; según lo que cambia, la reacción es de síntesis, descomposición, desplazamiento, metátesis, combustión, neutralización, precipitación u óxido-reducción.',
    controles: [
      { id: 'rx', et: 'Reacción', tipo: 'lista', ini: 'alumbre', ops: D.REACCIONES.map((x) => [x.id, x.n]).concat([['libre', 'Escribir otra…']]), al: () => ({ co: '' }) },
      { id: 'ec', et: 'Ecuación', tipo: 'texto', ini: 'KMnO4 + HCl -> KCl + MnCl2 + H2O + Cl2', si: (p) => p.rx === 'libre', al: () => ({ co: '' }), ayuda: 'Escribe las cargas con ^: Fe^2+, SO4^2-. La flecha es -> o =.' },
    ],
    extra: { co: '' },
    escenarios: [['Coagulación', { rx: 'alumbre' }], ['Oxidar hierro', { rx: 'hierro' }], ['DBO', { rx: 'dbo' }], ['Ablandar con cal', { rx: 'ablandar' }], ['Escribir una', { rx: 'libre' }]],
    calcular(p) {
      const x = RX[p.rx], b = Q.balancear(x ? x.e : p.ec), n = b.especies.length, co = enteros(p, n), nr = b.reactivos.length;
      const lado = (e, i0, i1) => { let s = 0; for (let i = i0; i < i1; i++) s += co[i] * (e === 'carga' ? Q.analizar(b.especies[i]).carga : Q.analizar(b.especies[i]).el[e] || 0); return s; };
      const filas = b.filas.map((e) => ({ e, izq: lado(e, 0, nr), der: lado(e, nr, n) })), M = b.especies.map(Q.masaMolar), masa = (i0, i1) => { let s = 0; for (let i = i0; i < i1; i++) s += co[i] * M[i]; return s; };
      const listo = filas.every((f) => f.izq === f.der), minimo = listo && co.every((c, i) => c === b.coef[i]);
      return { x, b, co, nr, filas, listo, minimo, mi: masa(0, nr), md: masa(nr, n), redox: Q.redox(b) };
    },
    panel: {
      html(r) {
        const t = (i) => `<span class="paso"><span class="teclas"><button type="button" data-p="menos" data-v="${i}" aria-label="Quitar uno a ${F.esc(r.b.especies[i])}">−</button><b>${r.co[i]}</b><button type="button" data-p="mas" data-v="${i}" aria-label="Sumar uno a ${F.esc(r.b.especies[i])}">+</button></span><span>${Q.formulaHTML(r.b.especies[i])}</span></span>`, une = (a, b) => Array.from({ length: b - a }, (_, k) => t(a + k)).join('<span class="signo">+</span>');
        return `<h2>Coeficientes</h2><div class="pasos">${une(0, r.nr)}<span class="signo">→</span>${une(r.nr, r.co.length)}</div><div class="pasos"><button type="button" class="btn" data-p="resolver" data-v="1">Balancear</button><button type="button" class="btn sec" data-p="resolver" data-v="0">Volver a 1</button></div><table class="conteo"><thead><tr><th>Se conserva</th><th>Antes</th><th>Después</th><th></th></tr></thead><tbody>${r.filas.map((f) => `<tr><td>${f.e === 'carga' ? 'carga' : `${f.e}, ${D.ELEM[f.e].nombre}`}</td><td>${num(f.izq, 0)}</td><td>${num(f.der, 0)}</td><td class="${f.izq === f.der ? 'ok' : 'mal'}">${f.izq === f.der ? 'igual' : 'falta'}</td></tr>`).join('')}</tbody></table>`;
      },
      al(k, v, p, r) { const c = r.co.slice(); if (k === 'resolver') return { co: v === '1' ? r.b.coef.join(',') : '' }; c[v] = Math.max(1, Math.min(30, c[v] + (k === 'mas' ? 1 : -1))); return { co: c.join(',') }; },
    },
    resultados: (r) => [
      ...(r.x ? [['Tipo de reacción', r.x.tipo, '']] : []),
      ...(r.redox.length ? r.redox.map((x) => [x.tipo === 'oxida' ? 'Se oxida' : 'Se reduce', `${D.ELEM[x.el].nombre}, de ${num(x.de, 0)} a ${num(x.a, 0)}`.replace(/(de|a) (\d)/g, '$1 +$2').replace(/\+0/g, '0'), '']) : [['Números de oxidación', 'no cambian', '']]),
      ['Masa antes', r.mi, 'g', { cifras: 5 }], ['Masa después', r.md, 'g', { cifras: 5, nota: 'Por cada mol de ecuación, con los coeficientes que pusiste' }],
      ...r.b.especies.filter(nombre).map((f) => [Q.formulaTexto(f), nombre(f), '']),
    ],
    revision: (r) => [{ ok: r.listo, t: r.listo ? (r.minimo ? 'Balanceada con los coeficientes enteros más pequeños.' : 'Balanceada, pero los coeficientes se pueden simplificar.') : 'Todavía no: ajusta los coeficientes hasta que cada fila diga «igual».' }, ...(r.b.aviso ? [{ ok: null, t: r.b.aviso }] : [])],
    viendo: (r) => (r.listo ? `La balanza queda nivelada con ${num(r.mi, 1)} g a cada lado, como exige la conservación de la masa. ${r.x ? r.x.dice : ''}` : `La balanza se inclina: ${num(r.mi, 1)} g de reactivos frente a ${num(r.md, 1)} g de productos. Con estos coeficientes no se conservan los átomos; ajústalos hasta que cada elemento quede igual a ambos lados.`),
    ojo: 'Se cambian los coeficientes, nunca los subíndices. Escribir H₂O₂ en lugar de 2 H₂O no balancea nada: es otra sustancia, el agua oxigenada.',
    modelo(r) {
      const M = r.b.matriz, cab = r.b.especies.map(Q.formulaHTML);
      return [
        { t: 'Conservación de los átomos y la carga', f: '<b>A</b>·<b>x</b> = <b>0</b>', s: `<b>A</b> tiene una fila por elemento${r.b.filas.includes('carga') ? ' (y una por la carga)' : ''} y una columna por especie; los productos van con signo menos.` },
        { t: 'Matriz de composición', f: `<table><thead><tr><th></th>${cab.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${M.map((f, i) => `<tr><td>${r.b.filas[i]}</td>${f.map((v) => `<td>${num(v, 0)}</td>`).join('')}</tr>`).join('')}</tbody></table>` },
        { t: 'Solución', f: `rango ${r.b.rango}, ${r.b.especies.length} especies → ${F.cuantos(r.b.nulidad, 'grado de libertad', 'grados de libertad')}`, s: `<b>x</b> = (${r.b.coef.join(', ')}): el vector más pequeño del espacio nulo de <b>A</b> con números enteros.` },
        { t: 'Ecuación balanceada', f: Q.ecuacionHTML(r.b) },
      ];
    },
    grafica: (r) => ({ tipo: 'barras', titulo: r.listo ? 'Los mismos átomos a los dos lados' : 'Átomos a cada lado de la flecha', ejeY: { et: 'Átomos' }, cats: r.filas.filter((f) => f.e !== 'carga').map((f) => f.e), series: [{ nombre: 'Antes', color: 1, valores: r.filas.filter((f) => f.e !== 'carga').map((f) => f.izq) }, { nombre: 'Después', color: 2, valores: r.filas.filter((f) => f.e !== 'carga').map((f) => f.der) }] }),
    niveles: 3,
    reto(z) {
      if (z.nivel === 2) { const x = z.de(D.REACCIONES), b = Q.balancear(x.e), s = (l) => l.map(Q.formulaTexto).join(' + '), S = b.coef.reduce((a, c) => a + c, 0); return { q: `Balancea ${s(b.reactivos)} → ${s(b.productos)} con los enteros más pequeños. ¿Cuánto suman todos los coeficientes?`, r: S, un: '', tol: 0, abs: 0, e: `Queda ${Q.ecuacionHTML(b)}: ${b.coef.join(' + ')} = ${S}. Tipo: ${x.tipo}.` }; }
      if (z.nivel === 3) { let x, b, j; do { x = z.de(D.REACCIONES); b = Q.balancear(x.e); j = b.reactivos.length + b.productos.findIndex((f) => !f.includes('^')); } while (b.reactivos[0].includes('^') || j < b.reactivos.length); const f0 = b.especies[0], f1 = b.especies[j], M0 = Q.masaMolar(f0), M1 = Q.masaMolar(f1), m = z.paso(10, 100, 5), g = (m / M0) * (b.coef[j] / b.coef[0]) * M1; return { q: `Con la ecuación balanceada de «${x.n.toLowerCase()}», ¿cuántos gramos de ${Q.formulaTexto(f1)} se forman a partir de ${m} g de ${Q.formulaTexto(f0)} si los demás reactivos están en exceso?`, r: g, un: 'g', tol: 0.01, e: `${Q.ecuacionHTML(b)}. ${m} g ÷ ${num(M0, 2)} g/mol = ${util(m / M0, 4)} mol; × ${b.coef[j]}/${b.coef[0]} × ${num(M1, 2)} g/mol = ${util(g, 4)} g.` }; }
      const x = z.de(D.REACCIONES), b = Q.balancear(x.e), i = z.ent(0, b.especies.length - 1), s = (l) => l.map(Q.formulaTexto).join(' + '); return { q: `Balancea ${s(b.reactivos)} → ${s(b.productos)} con los enteros más pequeños. ¿Cuál es el coeficiente de ${Q.formulaTexto(b.especies[i])}?`, r: b.coef[i], un: '', tol: 0, abs: 0, e: `Queda ${Q.ecuacionHTML(b)}.` }; },
    teoria: [
      { t: 'Conservación de la masa y de la carga', p: ['En una reacción química los átomos se reorganizan: ninguno se crea ni se destruye, y la carga eléctrica total también se conserva (Lavoisier, 1789). Por eso la masa de los reactivos es igual a la de los productos; la diferencia que predice E = mc² para la energía de una reacción química es del orden de 10⁻⁹ g por mol, imposible de medir en una balanza.'] },
      { t: 'El balanceo como sistema lineal', p: ['Cada elemento aporta una ecuación: sus átomos en los reactivos, multiplicados por los coeficientes, igualan a los de los productos; en las ecuaciones iónicas se añade una fila para la carga. Si A es la matriz de composición (elementos por especies, con signo negativo para los reactivos), los coeficientes forman un vector ν del espacio nulo de A. Si ese espacio tiene dimensión uno, la proporción es única y se escala a los enteros más pequeños; si tiene dimensión dos o más, la ecuación combina reacciones independientes y hace falta información química adicional para fijar los coeficientes.'], ec: '<i>A</i>·ν = 0' },
      { t: 'Tipos de reacción', p: ['Las reacciones se clasifican por lo que cambia: síntesis (A + B → AB), descomposición (AB → A + B), desplazamiento simple (A + BC → AC + B), doble desplazamiento o metátesis (AB + CD → AD + CB), combustión (con O₂, da CO₂ y H₂O), neutralización (ácido + base → sal + agua) y precipitación (se forma un sólido poco soluble). Las de óxido-reducción, en las que cambian números de oxidación, atraviesan varias de esas categorías.'] },
      { t: 'Ecuaciones iónicas netas', p: ['En agua, los electrolitos fuertes se escriben disociados y los iones que no cambian, llamados espectadores, se cancelan. La ecuación neta muestra solo lo que reacciona: en el ablandamiento con soda, Ca²⁺ + CO₃²⁻ → CaCO₃(s), sin importar si el calcio venía como cloruro o como sulfato. Una ecuación neta bien escrita balancea átomos y carga.'] },
      { t: 'Reacciones del tratamiento de agua', p: ['La coagulación con sulfato de aluminio consume alcalinidad: Al₂(SO₄)₃ + 6 HCO₃⁻ → 2 Al(OH)₃ + 3 SO₄²⁻ + 6 CO₂. El cloro gaseoso se hidroliza: Cl₂ + H₂O → HOCl + H⁺ + Cl⁻. El hierro ferroso se oxida con el oxígeno del aire: 4 Fe²⁺ + O₂ + 10 H₂O → 4 Fe(OH)₃ + 8 H⁺. La cal ablanda el agua: Ca(HCO₃)₂ + Ca(OH)₂ → 2 CaCO₃ + 2 H₂O. Cada coeficiente se traduce en una dosis o en un subproducto que el operador debe prever.'] },
    ],
    supuestos: ['Las ecuaciones se balancean con el espacio nulo de la matriz de composición (átomos y carga); si su dimensión es mayor que uno, se avisa.', 'Los coeficientes se expresan como los enteros más pequeños.', 'La balanza compara la suma de masas molares por coeficientes a cada lado de la flecha.', 'Los estados físicos (s, l, g, ac) no intervienen en el balanceo.'],
    preguntas: [
      ['¿Por qué no se pueden cambiar los subíndices para balancear una ecuación?', 'Porque el subíndice dice qué sustancia es: H₂O₂ no es agua con más oxígeno, es otro compuesto. El coeficiente dice cuántas unidades hay, y eso sí se puede ajustar.'],
      ['Escribe la ecuación iónica neta del ablandamiento con soda y señala los iones espectadores.', 'Ca²⁺ + CO₃²⁻ → CaCO₃(s). Los espectadores son el Na⁺ de la soda y el anión que acompañaba al calcio (Cl⁻ o SO₄²⁻). El agua ablandada queda con más sodio.'],
      ['¿Qué significa que la matriz de composición tenga un espacio nulo de dimensión dos? Da un ejemplo.', 'Que en la ecuación caben dos reacciones independientes y hay infinitas formas de balancearla. C + O₂ → CO + CO₂ es la suma de quemar a CO y quemar a CO₂: hace falta otro dato, como la proporción CO/CO₂.'],
      ['En la oxidación del hierro ferroso con oxígeno, ¿quién se oxida, quién se reduce y por qué baja la alcalinidad?', '4 Fe²⁺ + O₂ + 10 H₂O → 4 Fe(OH)₃ + 8 H⁺. El hierro pasa de +2 a +3 y el oxígeno, de 0 a −2. Salen dos H⁺ por cada hierro: gastan 1,8 mg de alcalinidad (como CaCO₃) por mg de Fe²⁺.'],
    ],
    quiz: [
      ['Al balancear C₃H₈ + O₂ → CO₂ + H₂O, el coeficiente del O₂ es', ['5', '3', '4', '10'], '3 CO₂ y 4 H₂O llevan 10 átomos de oxígeno: 5 O₂.'],
      ['CaCO₃ → CaO + CO₂ es una reacción de', ['descomposición', 'síntesis', 'desplazamiento', 'neutralización'], 'Una sustancia se separa en dos. No es redox: ningún estado de oxidación cambia.'],
      ['En la ecuación iónica neta se quitan', ['los iones que no cambian', 'todos los sólidos', 'las moléculas de agua', 'los iones de carga +1'], 'Los espectadores no participan. Los sólidos y el agua que se forman sí se escriben.'],
      ['Una ecuación iónica está balanceada si se conservan', ['los átomos de cada elemento y la carga total', 'solo los átomos de cada elemento', 'el número de moléculas de cada lado', 'el volumen de los gases de cada lado'], 'Fe³⁺ + Cu → Fe²⁺ + Cu²⁺ tiene los átomos iguales y la carga no: le falta un 2 en el hierro.'],
      ['¿Cuál es una reacción redox?', ['Zn + Cu²⁺ → Zn²⁺ + Cu', 'Ag⁺ + Cl⁻ → AgCl', 'HCl + NaOH → NaCl + H₂O', 'CaO + H₂O → Ca(OH)₂'], 'El cinc pasa de 0 a +2 y el cobre, de +2 a 0. En las otras tres nadie cambia de estado de oxidación.'],
    ],
    resuelto: () => { const M = Q.masaMolar('Al2(SO4)3*14H2O'), c = 3 * Q.masaMolar('CaCO3'); return { q: 'Balancea por el método algebraico Al₂(SO₄)₃ + Ca(HCO₃)₂ → Al(OH)₃ + CaSO₄ + CO₂ y halla cuánta alcalinidad gasta cada mg de Al₂(SO₄)₃·14H₂O.', pasos: [
      ['Una letra por coeficiente', '', '<i>a</i> Al₂(SO₄)₃ + <i>b</i> Ca(HCO₃)₂ → <i>c</i> Al(OH)₃ + <i>d</i> CaSO₄ + <i>e</i> CO₂'], ['Un balance por elemento', '', 'Al: 2<i>a</i> = <i>c</i>;   S: 3<i>a</i> = <i>d</i>;   Ca: <i>b</i> = <i>d</i>;   C: 2<i>b</i> = <i>e</i>'], ['Dar valor a una letra', 'Con <i>a</i> = 1:', '<i>c</i> = 2;   <i>d</i> = 3;   <i>b</i> = 3;   <i>e</i> = 6'], ['Comprobar con el oxígeno', '', '12 + 18 = 30;   6 + 12 + 12 = 30'], ['Alcalinidad que se gasta', 'Tres moles de Ca(HCO₃)₂ equivalen a tres de CaCO₃.', `3 × 100,09 ÷ ${num(M, 1)} = ${num(c / M, 3)}`],
    ], r: `Al₂(SO₄)₃ + 3 Ca(HCO₃)₂ → 2 Al(OH)₃ + 3 CaSO₄ + 6 CO₂. Cada mg de sulfato gasta ${num(c / M, 2)} mg de alcalinidad como CaCO₃.` }; },
    fuentes: ['chang', 'brown', 'petrucci', 'iupacRojo', 'snoeyink'],
    escena: {
      cam: { az: 0.14, pol: 1.27, dist: 10.8, ancho: 7.9, y: 1.45 },
      crear(T, g) {
        const o = { T, g, ang: 0, meta: 0, viga: new THREE.Group() }, me = { rug: 0.24, met: 0.9 }, la = { rug: 0.3, met: 0.85 }, Y = 3.25; o.Y = Y; g.add(T.sombra(3)); const b = T.placa(3.2, 0.2, 1.5, '#2B3B43', { rug: 0.35 }); b.position.y = 0.1; g.add(b, T.barra([0, 0.2, 0], [0, Y, 0], 0.07, '#C9D3D7', me)); const c = T.esfera(0.13, '#C9A45A', la); c.position.y = Y; g.add(c);
        const esc = T.placa(0.9, 0.5, 0.05, '#F3F6F7', { rug: 0.6, radio: 0.05 }); esc.rotation.x = 0; esc.position.set(0, 0.62, 0.12); g.add(esc); o.aguja = new THREE.Group(); o.aguja.position.set(0, Y, 0.14); o.aguja.add(T.barra([0, 0, 0], [0, -2.55, 0], 0.018, '#C2413B')); g.add(o.aguja); for (let i = -3; i <= 3; i++) g.add(T.barra([i * 0.12, 0.72, 0.155], [i * 0.12, i ? 0.8 : 0.85, 0.155], 0.008, '#1F2E35'));
        o.viga.position.y = Y; o.viga.add(T.barra([-2.5, 0, 0], [2.5, 0, 0], 0.055, '#C9A45A', la)); [-2.5, 2.5].forEach((x) => { const e = T.esfera(0.085, '#C9D3D7', me); e.position.x = x; o.viga.add(e); }); g.add(o.viga);
        o.platos = [-2.5, 2.5].map((x) => { const p = new THREE.Group(); [0, 1, 2].forEach((i) => { const a = (i * 2 * Math.PI) / 3 + 0.5; p.add(T.barra([0, 0, 0], [1.12 * Math.cos(a), -1.62, 1.12 * Math.sin(a)], 0.012, '#D9E1E4', me)); }); const d = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [0.8, 0.02], [1.08, 0.1], [1.2, 0.24], [1.22, 0.25]].map(([a, h]) => new THREE.Vector2(a, h)), 64), T.mat('#C6CFD3', { met: 0.85, rug: 0.28, lado: 2 })); d.position.y = -1.85; p.add(d); p.userData.x = x; const c2 = new THREE.Group(); c2.position.y = -1.8; p.add(c2); p.userData.c = c2; g.add(p); return p; });
        return o;
      },
      actualizar(o, r) {
        const { T } = o, k = r.b.especies.join() + r.co.join(); o.meta = Math.max(-0.26, Math.min(0.26, ((r.mi - r.md) / Math.max(r.mi, r.md)) * 0.7)); if (o.k === k) return; o.k = k;
        o.platos.forEach((p, l) => {
          const c = p.userData.c, lista = []; c.clear(); for (let i = l ? r.nr : 0; i < (l ? r.co.length : r.nr); i++) for (let j = 0; j < r.co[i]; j++) lista.push(r.b.especies[i]);
          const n = Math.min(lista.length, 30), por = n > 14 ? 8 : n > 5 ? 5 : n, e = n > 18 ? 0.18 : n > 8 ? 0.22 : n > 3 ? 0.26 : 0.32; lista.slice(0, n).forEach((f, i) => { const m = T.racimo(f, e), cap = Math.floor(i / por), en = Math.min(por, n - cap * por), a = ((i % por) / en) * 6.283 + cap * 0.5, R = en === 1 ? 0 : 0.6; m.rotation.set(0, i * 1.7, 0); const bajo = new THREE.Box3().setFromObject(m).min.y; m.position.set(R * Math.cos(a), 0.08 + cap * 0.62 - bajo, R * Math.sin(a)); c.add(m); });
        });
      },
      animar(o, t, dt) { o.ang += (o.meta - o.ang) * Math.min(1, dt * 3.2); const a = o.ang + Math.sin(t * 1.3) * 0.005; o.viga.rotation.z = a; o.aguja.rotation.z = a; o.platos.forEach((p) => { const x = p.userData.x; p.position.set(x * Math.cos(a), o.Y + x * Math.sin(a), 0); p.userData.c.rotation.y = t * 0.1; }); },
    },
  });
})();
