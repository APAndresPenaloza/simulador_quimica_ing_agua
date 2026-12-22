/* Unidad 3. Balanceo de ecuaciones, tipos de reacción y nombres. */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM, { num, util } = F;
  const RX = Object.fromEntries(D.REACCIONES.map((x) => [x.id, x]));
  const NOMBRE = {}; D.COMPUESTOS.forEach(([f, n]) => { NOMBRE[Q.analizar(f).txt] = n; }); D.MOLECULAS.forEach((m) => { NOMBRE[Q.analizar(m.f).txt] = NOMBRE[Q.analizar(m.f).txt] || m.nombre; });
  Object.entries({ 'H^+': 'ion hidrógeno', 'OH^-': 'ion hidróxido', 'Fe^2+': 'ion hierro(II)', 'Fe^3+': 'ion hierro(III)', 'Mn^2+': 'ion manganeso(II)', 'MnO4^-': 'ion permanganato', 'Ca^2+': 'ion calcio', 'Cl^-': 'ion cloruro', H2: 'hidrógeno', N2: 'nitrógeno', Fe: 'hierro', C6H12O6: 'glucosa', FeS2: 'disulfuro de hierro (pirita)', Na2SO4: 'sulfato de sodio', KCl: 'cloruro de potasio', MnCl2: 'cloruro de manganeso(II)' }).forEach(([f, n]) => { NOMBRE[Q.analizar(f).txt] = n; });
  const nombre = (f) => NOMBRE[Q.analizar(f).txt] || '';
  const enteros = (p, n) => { const v = String(p.co || '').split(',').map(Number); return v.length === n && v.every((x) => x >= 1 && x <= 30) ? v : Array(n).fill(1); };
  QUIM.modulo({
    id: 'reacciones', grupo: 'general', unidad: 'U3', orden: 5, corto: 'Balancear reacciones', titulo: 'Balancear reacciones',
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
    preguntas: ['¿Por qué no se pueden cambiar los subíndices para balancear una ecuación?', 'Escribe la ecuación iónica neta del ablandamiento con soda y señala los iones espectadores.', '¿Qué significa que la matriz de composición tenga un espacio nulo de dimensión dos? Da un ejemplo.', 'En la oxidación del hierro ferroso con oxígeno, ¿quién se oxida, quién se reduce y por qué baja la alcalinidad?'],
    fuentes: ['chang', 'brown', 'petrucci', 'iupacRojo', 'snoeyink'],
    escena: {
      cam: { az: 0.12, pol: 1.28, dist: 10.5, ancho: 7.6, y: 1.1 },
      crear(T, g) {
        const o = { T, g, ang: 0, meta: 0, viga: new THREE.Group() }, me = { rug: 0.3, met: 0.75 }; g.add(T.sombra(3.4)); const b = T.cilindro(0.95, 1.1, 0.16, '#24505F', { rug: 0.5 }); b.position.y = 0.08; g.add(b, T.barra([0, 0.1, 0], [0, 2.65, 0], 0.075, '#B9C9CF', me)); const pv = T.esfera(0.16, '#F2CF3B', { rug: 0.3, met: 0.4 }); pv.position.y = 2.7; g.add(pv);
        o.viga.position.y = 2.7; o.viga.add(T.barra([-2.5, 0, 0], [2.5, 0, 0], 0.06, '#B9C9CF', me)); g.add(o.viga);
        o.platos = [-2.5, 2.5].map((x) => { const p = new THREE.Group(); p.add(T.barra([0, 0, 0], [-0.85, -1.5, 0], 0.014, '#B9C9CF'), T.barra([0, 0, 0], [0.85, -1.5, 0], 0.014, '#B9C9CF'), T.barra([0, 0, 0], [0, -1.5, 0.85], 0.014, '#B9C9CF'), T.barra([0, 0, 0], [0, -1.5, -0.85], 0.014, '#B9C9CF')); const d = T.cilindro(1.12, 0.95, 0.1, '#DDE8EB', { rug: 0.35, met: 0.3 }); d.position.y = -1.55; p.add(d); p.userData.x = x; const c = new THREE.Group(); c.position.y = -1.5; p.add(c); p.userData.c = c; g.add(p); return p; });
        return o;
      },
      actualizar(o, r) {
        const { T } = o, k = r.b.especies.join() + r.co.join(); o.meta = Math.max(-0.3, Math.min(0.3, ((r.mi - r.md) / Math.max(r.mi, r.md)) * 0.7)); if (o.k === k) return; o.k = k;
        o.platos.forEach((p, l) => {
          const c = p.userData.c, lista = []; c.clear(); for (let i = l ? r.nr : 0; i < (l ? r.co.length : r.nr); i++) for (let j = 0; j < r.co[i]; j++) lista.push(r.b.especies[i]);
          const n = Math.min(lista.length, 30), por = n > 14 ? 9 : n > 5 ? 5 : n, e = n > 18 ? 0.2 : n > 8 ? 0.24 : 0.3; lista.slice(0, n).forEach((f, i) => { const m = T.racimo(f, e), cap = Math.floor(i / por), en = Math.min(por, n - cap * por), a = ((i % por) / en) * 6.283 + cap * 0.5, R = en === 1 ? 0 : 0.62; m.position.set(R * Math.cos(a), 0.36 + cap * 0.62, R * Math.sin(a)); m.rotation.set(i, i * 1.7, 0); c.add(m); });
        });
      },
      animar(o, t, dt) { o.ang += (o.meta - o.ang) * Math.min(1, dt * 3.2); const a = o.ang + Math.sin(t * 1.3) * 0.006; o.viga.rotation.z = a; o.platos.forEach((p) => { const x = p.userData.x; p.position.set(x * Math.cos(a), 2.7 + x * Math.sin(a), 0); p.userData.c.rotation.y = t * 0.12; }); },
    },
  });
})();
