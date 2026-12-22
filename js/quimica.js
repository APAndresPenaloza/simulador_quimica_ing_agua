/* Motor de química: funciones puras, sin acceso a la página. Necesita datos.js.
   Unidades: g, mol, L, mol/L, °C, kPa, mg/L y meq/L; alcalinidad y dureza en mg/L como CaCO3 salvo que el nombre diga meq.
   Cada modelo dice en su comentario de dónde sale y hasta dónde vale. Las pruebas están en verificacion.js y pruebas/. */
(function (G) {
  'use strict';
  const QUIM = (G.QUIM = G.QUIM || {});
  const D = QUIM.datos;
  const { ELEM, POR_Z, CTE } = D;
  const T0 = CTE.T0;
  const lg = Math.log10;
  const err = (m) => { throw new Error(m); };

  // ====================================================================== Fórmulas
  const SUB = '₀₁₂₃₄₅₆₇₈₉', SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const normalizar = (s) => String(s).trim()
    .replace(/[₀-₉]/g, (c) => SUB.indexOf(c))
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]*[⁺⁻]/g, (t) => '^' + [...t].map((c) => (c === '⁺' ? '+' : c === '⁻' ? '-' : SUP.indexOf(c))).join(''))
    .replace(/[−–]/g, '-').replace(/[•∙*]/g, '·').replace(/\.(?=\d*[A-Z(\[])/g, '·').replace(/\s+/g, '')
    .replace(/\((s|l|g|ac|aq)\)$/i, '').replace(/[↓↑]$/, '');

  // Separa la carga: SO4^2-, SO4(2-), Ca2+, SO42-, Al(OH)4-, NH4+, Ca+2. Con un solo dígito tras un ion poliatómico, el dígito es subíndice.
  function separarCarga(s) {
    let m = s.match(/^(.*?)\^\{?(\d*)([+-])\}?$/) || s.match(/^(.*?)\((\d+)([+-])\)$/);
    if (m) return [m[1], (m[2] ? Number(m[2]) : 1) * (m[3] === '+' ? 1 : -1)];
    m = s.match(/^(.*?)\^?([+-])(\d+)$/);
    if (m) return [m[1], Number(m[3]) * (m[2] === '+' ? 1 : -1)];
    m = s.match(/^(.*?)(\d*)([+-])$/);
    if (!m) return [s, 0];
    const signo = m[3] === '+' ? 1 : -1, num = m[2], mono = /^[A-Z][a-z]?$/.test(m[1]);
    if (!num) return [m[1], signo];
    if (num.length === 1) return mono ? [m[1], signo * Number(num)] : [m[1] + num, signo];
    return [m[1] + num.slice(0, -1), signo * Number(num.slice(-1))];
  }

  const memoria = new Map();
  /** analizar('Al2(SO4)3') → { el: {Al:2,S:3,O:12}, carga: 0 }. Admite paréntesis, hidratos (·) y cargas. */
  function analizar(formula) {
    const txt = normalizar(formula);
    if (memoria.has(txt)) return memoria.get(txt);
    if (/^e\^?-$/.test(txt)) return { el: {}, carga: -1, base: 'e', txt };
    if (!txt) err('Escribe una fórmula.');
    const [base, carga] = separarCarga(txt);
    const el = {};
    for (const parte of base.split('·')) {
      const c = parte.match(/^(\d+(?:[.,]\d+)?)?(.+)$/);
      if (!c) err(`No entiendo la fórmula «${formula}».`);
      const k0 = c[1] ? Number(c[1].replace(',', '.')) : 1, s = c[2];
      let i = 0;
      const numero = () => { const m = s.slice(i).match(/^\d+/); if (!m) return 1; i += m[0].length; return Number(m[0]); };
      const grupo = (cierre) => {
        const acc = {};
        const sumar = (o, n) => { for (const e in o) acc[e] = (acc[e] || 0) + o[e] * n; };
        while (i < s.length) {
          const ch = s[i];
          if (ch === '(' || ch === '[') { i++; const g = grupo(ch === '(' ? ')' : ']'); sumar(g, numero()); }
          else if (ch === ')' || ch === ']') { if (ch !== cierre) err(`Paréntesis sin pareja en «${formula}».`); i++; return acc; }
          else {
            const m = s.slice(i).match(/^[A-Z][a-z]?/);
            if (!m) err(`No entiendo «${s.slice(i)}» en «${formula}». Los símbolos empiezan con mayúscula: Na, Cl, Ca.`);
            let e = m[0];
            if (!ELEM[e] && ELEM[e[0]]) e = e[0];
            if (!ELEM[e]) err(`«${m[0]}» no es un elemento.`);
            i += e.length; sumar({ [e]: 1 }, numero());
          }
        }
        if (cierre) err(`Falta cerrar un paréntesis en «${formula}».`);
        return acc;
      };
      const g = grupo('');
      for (const e in g) el[e] = (el[e] || 0) + g[e] * k0;
    }
    const r = { el, carga, base, txt };
    memoria.set(txt, r);
    return r;
  }
  const masaMolar = (f) => Object.entries(analizar(f).el).reduce((a, [e, n]) => a + ELEM[e].masa * n, 0);
  /** % en masa de cada elemento. */
  const composicion = (f) => { const M = masaMolar(f); return Object.fromEntries(Object.entries(analizar(f).el).map(([e, n]) => [e, (100 * n * ELEM[e].masa) / M])); };

  const signoCarga = (q) => (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '−');
  function formulaHTML(f) {
    const a = analizar(f);
    if (a.base === 'e') return 'e<sup>−</sup>';
    return a.base.split('·').map((p) => { const m = p.match(/^(\d+(?:[.,]\d+)?)?(.+)$/); return (m[1] || '') + m[2].replace(/(\d+)/g, '<sub>$1</sub>'); }).join('·') + (a.carga ? `<sup>${signoCarga(a.carga)}</sup>` : '');
  }
  function formulaTexto(f) {
    const a = analizar(f), sup = (t) => [...t].map((c) => (c === '+' ? '⁺' : c === '−' ? '⁻' : SUP[c])).join('');
    if (a.base === 'e') return 'e⁻';
    return a.base.split('·').map((p) => { const m = p.match(/^(\d+(?:[.,]\d+)?)?(.+)$/); return (m[1] || '') + m[2].replace(/\d/g, (d) => SUB[d]); }).join('·') + (a.carga ? sup(signoCarga(a.carga)) : '');
  }

  // ====================================================================== Balanceo (espacio nulo de la matriz de composición)
  const mcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
  const fr = (n, d = 1n) => { if (d < 0n) { n = -n; d = -d; } const g = mcd(n, d) || 1n; return [n / g, d / g]; };
  function espacioNulo(M) {
    const A = M.map((f) => f.map((x) => fr(BigInt(x)))), m = A.length, n = A[0].length, piv = [];
    let r = 0;
    for (let c = 0; c < n && r < m; c++) {
      let p = r; while (p < m && A[p][c][0] === 0n) p++;
      if (p === m) continue;
      [A[r], A[p]] = [A[p], A[r]];
      const [pn, pd] = A[r][c]; A[r] = A[r].map(([x, y]) => fr(x * pd, y * pn));
      for (let i = 0; i < m; i++) if (i !== r && A[i][c][0] !== 0n) { const [fn, fd] = A[i][c]; A[i] = A[i].map(([x, y], j) => { const [u, v] = A[r][j]; return fr(x * fd * v - fn * u * y, y * fd * v); }); }
      piv.push(c); r++;
    }
    const libres = [...Array(n).keys()].filter((c) => !piv.includes(c));
    return { rango: r, base: libres.map((l) => { const v = Array.from({ length: n }, () => fr(0n)); v[l] = fr(1n); piv.forEach((c, i) => { v[c] = fr(-A[i][l][0], A[i][l][1]); }); return v; }) };
  }
  const aEnteros = (v) => { let m = 1n; v.forEach(([, d]) => { m = (m / mcd(m, d)) * d; }); let e = v.map(([n, d]) => (n * m) / d); let g = 0n; e.forEach((x) => { g = mcd(g, x); }); if (g > 1n) e = e.map((x) => x / g); if (e.filter((x) => x < 0n).length > e.filter((x) => x > 0n).length) e = e.map((x) => -x); return e.map(Number); };

  /** Separa «A + B -> C» en especies; acepta ->, →, =, ⇌ y coeficientes ya escritos. */
  function leerEcuacion(txt) {
    const lados = String(txt).split(/\s*(?:<->|<=>|->|=>|→|⇌|⇄|=)\s*/);
    if (lados.length !== 2 || !lados[0].trim() || !lados[1].trim()) err('Escribe la ecuación con una flecha: H2 + O2 -> H2O');
    const esp = (l) => (/\s\+\s/.test(l) ? l.trim().split(/\s+\+\s+/) : l.trim().split(/\+(?=[A-Z(\[\d])/)).map((s) => {
      const m = s.trim().match(/^(\d+)\s*(?=[A-Za-z(\[])(.+)$/);
      const f = m ? m[2] : s.trim(); analizar(f);
      return { f, dado: m ? Number(m[1]) : null };
    });
    const R = esp(lados[0]), P = esp(lados[1]);
    return { reactivos: R.map((x) => x.f), productos: P.map((x) => x.f), dados: R.concat(P).map((x) => x.dado) };
  }
  /** balancear('Fe^2+ + O2 + H2O -> Fe(OH)3 + H^+') → { coef, reactivos, productos, filas, matriz, nulidad, aviso }. Conserva átomos y carga. */
  function balancear(txt) {
    const ec = typeof txt === 'string' ? leerEcuacion(txt) : txt, todas = ec.reactivos.concat(ec.productos), nr = ec.reactivos.length;
    const an = todas.map(analizar), filas = [...new Set(an.flatMap((a) => Object.keys(a.el)))];
    const izq = new Set(an.slice(0, nr).flatMap((a) => Object.keys(a.el))), der = new Set(an.slice(nr).flatMap((a) => Object.keys(a.el)));
    for (const e of filas) if (izq.has(e) !== der.has(e)) err(`No se puede balancear: ${ELEM[e].nombre} (${e}) aparece solo en un lado.`);
    const matriz = filas.map((e) => an.map((a, j) => (a.el[e] || 0) * (j < nr ? 1 : -1)));
    if (an.some((a) => a.carga)) { filas.push('carga'); matriz.push(an.map((a, j) => a.carga * (j < nr ? 1 : -1))); }
    if (matriz.some((f) => f.some((x) => !Number.isInteger(x)))) err('Usa subíndices enteros para balancear.');
    let { base, rango } = espacioNulo(matriz), nota = '';
    // Con peróxido y O2 producido, los átomos no bastan: el O2 sale del peróxido (balance de electrones).
    const per = an.findIndex((a, j) => j < nr && a.el.O && ox(todas[j]) && ox(todas[j]).O === -1), o2 = todas.findIndex((f, j) => j >= nr && an[j].txt === 'O2');
    if (base.length > 1 && per >= 0 && o2 >= 0) {
      const extra = matriz.concat([an.map((a, j) => (j === per ? a.el.O : j === o2 ? -2 : 0))]), e = espacioNulo(extra);
      if (e.base.length === 1) { base = e.base; rango = e.rango; nota = 'Los átomos solos admiten varias soluciones; se usó además que el O₂ proviene del peróxido.'; }
    }
    const salida = (coef, aviso) => ({ ...ec, especies: todas, coef, filas, matriz, rango, nulidad: base.length, aviso });
    if (!base.length) err('No tiene solución: revisa las fórmulas o si falta alguna especie.');
    if (base.length === 1) {
      const c = aEnteros(base[0]);
      if (c.some((x) => x < 0)) err(`«${todas[c.findIndex((x) => x < 0)]}» está en el lado equivocado de la ecuación.`);
      if (c.some((x) => x === 0)) err(`«${todas[c.indexOf(0)]}» no participa en la reacción.`);
      return salida(c, nota);
    }
    // Varias reacciones independientes: la combinación positiva más pequeña.
    const vs = base.map(aEnteros); let mejor = null;
    const probar = (v) => { if (v.every((x) => x > 0)) { const g = v.reduce((a, b) => Number(mcd(BigInt(a), BigInt(b)))), w = v.map((x) => x / g), s = w.reduce((a, b) => a + b, 0); if (!mejor || s < mejor.s) mejor = { s, w }; } };
    const rec = (k, acc) => { if (k === vs.length) return probar(acc); for (let t = -8; t <= 8; t++) rec(k + 1, acc.map((x, j) => x + t * vs[k][j])); };
    if (vs.length <= 3) rec(0, todas.map(() => 0));
    if (!mejor) err('La ecuación mezcla varias reacciones independientes; escríbelas por separado.');
    return salida(mejor.w, `Admite infinitas formas de balancear (${base.length} reacciones independientes); esta es la de coeficientes más pequeños: confirma que corresponde a la reacción real.`);
  }
  function ox(f) { return oxidacion(f); }
  const ecuacionHTML = (b, con = true) => { const t = (f, k) => (con && b.coef[k] !== 1 ? `<b>${b.coef[k]}</b> ` : '') + formulaHTML(f); const n = b.reactivos.length; return b.reactivos.map((f, i) => t(f, i)).join(' + ') + ' → ' + b.productos.map((f, i) => t(f, n + i)).join(' + '); };

  // ---------------------------------------------------------------- Números de oxidación por reglas (null si las reglas no alcanzan)
  function oxidacion(f) {
    const a = analizar(f), es = Object.keys(a.el), q = a.carga, r = {};
    if (!es.length) return null;
    if (es.length === 1) return { [es[0]]: q / a.el[es[0]] };
    if (a.base === 'FeS2') return { Fe: 2, S: -1 }; // disulfuro
    const fijo = { Li: 1, Na: 1, K: 1, Rb: 1, Cs: 1, Be: 2, Mg: 2, Ca: 2, Sr: 2, Ba: 2, Al: 3, Zn: 2, Ag: 1, F: -1 };
    es.forEach((e) => { if (e in fijo) r[e] = fijo[e]; });
    const metal = (e) => ['s', 'd', 'f'].includes(ELEM[e].bloque) && e !== 'H' && e !== 'He' || ['Al', 'Ga', 'In', 'Sn', 'Tl', 'Pb', 'Bi'].includes(e);
    if (a.el.H && !('H' in r)) r.H = es.every((e) => e === 'H' || metal(e)) ? -1 : 1;
    if (a.el.O) {
      const sinO = es.filter((e) => e !== 'O');
      if (a.el.F) r.O = undefined;
      else { r.O = -2; if (sinO.every((e) => e in r)) { const x = (q - sinO.reduce((s, e) => s + r[e] * a.el[e], 0)) / a.el.O; r.O = x; } }
    }
    let faltan = es.filter((e) => r[e] === undefined);
    if (faltan.length > 1) for (const e of ['Cl', 'Br', 'I', 'S']) if (faltan.includes(e) && faltan.length > 1 && faltan.every((x) => x === e || (ELEM[x].en || 0) < ELEM[e].en) && !a.el.O) { r[e] = e === 'S' ? -2 : -1; faltan = faltan.filter((x) => x !== e); }
    // Sales con oxoanión conocido: SO4, NO3, CO3, PO4, ClO… fijan al no metal y queda el metal.
    if (faltan.length === 2 && a.el.O) {
      const conocidos = [[/SO4/, 'S', 6], [/SO3/, 'S', 4], [/NO3/, 'N', 5], [/NO2/, 'N', 3], [/CO3/, 'C', 4], [/PO4/, 'P', 5], [/ClO4/, 'Cl', 7], [/ClO3/, 'Cl', 5], [/ClO(?!\d)/, 'Cl', 1]];
      for (const [re, e, v] of conocidos) if (re.test(a.base) && faltan.includes(e)) { r[e] = v; faltan = faltan.filter((x) => x !== e); break; }
    }
    if (faltan.length > 1) return null;
    const suma = es.filter((e) => !faltan.includes(e)).reduce((s, e) => s + r[e] * a.el[e], 0);
    if (faltan.length) r[faltan[0]] = (q - suma) / a.el[faltan[0]];
    else if (Math.abs(suma - q) > 1e-9) return null;
    return r;
  }
  /** Qué se oxida y qué se reduce en una ecuación balanceada: [{ el, de, a }]. */
  function redox(b) {
    const n = b.reactivos.length, ox = b.especies.map(oxidacion), out = [];
    for (const e of b.filas.filter((x) => x !== 'carga')) {
      const lado = (i0, i1) => { const s = new Set(); for (let i = i0; i < i1; i++) if (analizar(b.especies[i]).el[e]) { if (!ox[i]) return null; s.add(+ox[i][e].toFixed(3)); } return s; };
      const A = lado(0, n), B = lado(n, b.especies.length);
      if (!A || !B) continue;
      for (const x of A) for (const y of B) if (x !== y && !(A.has(y) && B.has(x))) out.push({ el: e, de: x, a: y, tipo: y > x ? 'oxida' : 'reduce' });
    }
    return out;
  }

  // ====================================================================== Nomenclatura
  const PREF = ['', '', 'di', 'tri', 'tetra'];
  // Combinaciones con la fórmula bien armada que no son sustancias de frasco (inestables o casi desconocidas).
  const RARO = new Set('NH4|NO2 NH4|MnO4 Ag|HCO3 Ag|ClO Zn|ClO Zn|NO2 Al|SO3 Al|NO2 Al|ClO Al|MnO4 Fe3|S Fe3|SO3 Fe3|NO2 Fe3|ClO Fe3|MnO4 Fe2|NO2 Cu2|HCO3 Cu2|SO3 Cu2|NO2 Cu2|ClO Cu2|MnO4 Mn2|NO2 Pb2|ClO Pb2|MnO4'.split(' '));
  // Reglas de solubilidad: s se disuelve, p poco, n casi nada, r reacciona con el agua.
  function enAgua(c, a) {
    if (c === 'H') return 's'; if (a === 'O') return ['Na', 'K', 'Ca'].includes(c) ? 'r' : 'n';
    if (['Na', 'K', 'NH4'].includes(c) || ['NO3', 'ClO', 'HCO3'].includes(a)) return 's';
    if (a === 'NO2' || a === 'MnO4') return c === 'Ag' ? 'p' : 's';
    if (a === 'Cl') return c === 'Ag' || c === 'Cu1' ? 'n' : c === 'Pb2' ? 'p' : 's';
    if (a === 'F') return c === 'Ag' ? 's' : 'p';
    if (a === 'SO4') return c === 'Pb2' ? 'n' : c === 'Ca' || c === 'Ag' ? 'p' : 's';
    if (a === 'OH') return c === 'Ca' ? 'p' : 'n';
    if (a === 'S') return c === 'Ca' || c === 'Mg' ? 'r' : 'n';
    return a === 'SO3' && c === 'Mg' ? 'p' : 'n';
  }
  function avisoCompuesto(c, a) {
    const hid = c === 'Al' ? 'Al(OH)₃' : 'Fe(OH)₃';
    if (c === 'H') return a === 'HCO3' || a === 'CO3' ? 'Es el CO₂ disuelto: fuera del agua se vuelve gas.' : ['SO3', 'ClO', 'NO2', 'MnO4'].includes(a) ? 'Solo existe disuelto en agua.' : '';
    if (c === 'NH4' && a === 'O') return 'No existe: el amonio le pasa un protón al óxido y quedan amoníaco y agua.';
    if (c === 'NH4' && a === 'OH') return 'Es amoníaco disuelto en agua, NH₃(ac): no se puede aislar.';
    if (c === 'NH4' && a === 'ClO') return 'No dura: el hipoclorito reacciona con el amonio y forma cloraminas.';
    if ((c === 'Al' || c === 'Fe3') && (a === 'CO3' || a === 'HCO3')) return `No dura en agua: se vuelve ${hid} y CO₂. Es lo que pasa al coagular.`;
    if (c === 'Al' && a === 'S') return 'Se descompone con el agua: da Al(OH)₃ y H₂S.';
    if ((c === 'Fe2' || c === 'Mn2') && (a === 'ClO' || a === 'MnO4')) return `No dura: el ${D.ANIONES[a].nombre} oxida al ${c === 'Fe2' ? 'Fe²⁺' : 'Mn²⁺'}. Así se retira el ${D.CATIONES[c].nombre} del agua.`;
    if (a === 'HCO3' && c === 'Fe2') return 'Solo existe disuelto: así viaja el hierro en el agua de pozo.';
    if (a === 'HCO3' && c === 'Ca') return 'Solo existe disuelto. Al calentar el agua pierde CO₂ y queda CaCO₃: la incrustación.';
    if (a === 'HCO3' && ['Mg', 'Mn2', 'Zn', 'Pb2'].includes(c)) return 'Solo existe disuelto en agua.';
    if (c === 'Cu1' && !['O', 'Cl', 'S'].includes(a)) return 'En agua el Cu⁺ no dura: pasa a Cu²⁺ y cobre metálico.';
    if (c === 'Cu2' && a === 'CO3') return 'En agua precipita como carbonato básico: la pátina verde del cobre.';
    if (c === 'Ag' && a === 'OH') return 'No es estable: pierde agua y queda Ag₂O.';
    return RARO.has(c + '|' + a) ? 'La fórmula está bien armada, pero el compuesto es inestable o muy raro.' : '';
  }
  /** compuesto('Al', 'SO4') → fórmula con las cargas cruzadas, nombres, función, conducta en agua y aviso. Claves de D.CATIONES y D.ANIONES. */
  function compuesto(ic, ia) {
    const c = D.CATIONES[ic], a = D.ANIONES[ia]; if (!c || !a) err('No tengo ese ion.');
    const zc = analizar(c.f).carga, za = -analizar(a.f).carga, g = zc % za === 0 ? za : za % zc === 0 ? zc : 1, nC = za / g, nA = zc / g;
    const raiz = (x) => x.f.split('^')[0], parte = (x, n) => (n === 1 ? raiz(x) : /\d|[A-Z].*[A-Z]/.test(raiz(x)) ? `(${raiz(x)})${n}` : raiz(x) + n);
    const agua = ic === 'H' && (ia === 'O' || ia === 'OH'), f = agua ? 'H2O' : ic === 'H' && ia === 'HCO3' ? 'H2CO3' : parte(c, nC) + parte(a, nA);
    const pre = (n, w) => (n === 1 ? (c.rom ? 'mono' + w : w) : PREF[n] + w).replace('monoó', 'monó'), tabla = D.COMPUESTOS.find((x) => x[0] === f), de = `de ${c.nombre}`;
    return {
      f, nC, nA, zc, za, carga: nC * zc,
      nombre: agua ? 'agua' : ic === 'H' ? `ácido ${a.ac}` : `${a.nombre} ${de}${c.rom ? `(${c.rom})` : ''}`,
      tradicional: agua ? 'agua' : ic === 'H' ? `ácido ${a.ac}` : `${a.trad || a.nombre} ${c.tr || de}`,
      prefijos: !a.bin || ['H', 'NH4'].includes(ic) ? null : `${pre(nA, a.nombre)} de ${PREF[nC]}${c.nombre}`,
      funcion: agua ? 'Agua' : ic === 'H' ? (a.bin ? 'Hidrácido' : 'Oxácido') : ia === 'O' ? 'Óxido' : ia === 'OH' ? 'Hidróxido' : 'Sal',
      clase: ic === 'H' || ia === 'O' || ia === 'OH' ? '' : ia === 'HCO3' ? 'sal ácida' : a.bin ? 'sal binaria' : 'oxisal',
      agua: enAgua(ic, ia), aviso: agua ? '' : avisoCompuesto(ic, ia), uso: tabla ? tabla[4] : '', comun: tabla && tabla[2] !== '–' ? tabla[2] : '',
    };
  }

  // ====================================================================== Estequiometría
  /** masas: g de cada reactivo en el orden de la ecuación (null o Infinity = en exceso). rendimiento en %. */
  function estequiometria(b, masas, rendimiento = 100) {
    const nr = b.reactivos.length, M = b.especies.map(masaMolar);
    const n0 = b.especies.map((_, i) => (i < nr ? (masas[i] === null || masas[i] === undefined ? Infinity : masas[i] / M[i]) : 0));
    const xi = n0.slice(0, nr).map((n, i) => n / b.coef[i]);
    const xiMax = Math.min(...xi), limite = xi.indexOf(xiMax), real = (xiMax * rendimiento) / 100;
    const nf = b.especies.map((_, i) => (i < nr ? n0[i] - b.coef[i] * real : b.coef[i] * real));
    return { M, n0, avances: xi, xiMax, xiReal: real, limite, exacto: xi.every((x) => Math.abs(x - xiMax) < 1e-9 * (xiMax || 1)), nf, mTeorica: b.especies.map((_, i) => (i < nr ? null : b.coef[i] * xiMax * M[i])), mf: nf.map((n, i) => n * M[i]) };
  }
  const volumenGas = (n, T = 0, P = 101.325) => (n * CTE.R * (T + T0)) / P; // L, gas ideal

  // ====================================================================== Átomo
  const ORDEN = '1s 2s 2p 3s 3p 4s 3d 4p 5s 4d 5p 6s 4f 5d 6p 7s 5f 6d 7p'.split(' ');
  const CAP = { s: 2, p: 6, d: 10, f: 14 }, LETRA = { s: 0, p: 1, d: 2, f: 3 };
  // Excepciones al orden de llenado: Z → cambios respecto a la regla.
  const EXC = { 24: { '4s': 1, '3d': 5 }, 29: { '4s': 1, '3d': 10 }, 41: { '5s': 1, '4d': 4 }, 42: { '5s': 1, '4d': 5 }, 44: { '5s': 1, '4d': 7 }, 45: { '5s': 1, '4d': 8 }, 46: { '5s': 0, '4d': 10 }, 47: { '5s': 1, '4d': 10 }, 57: { '4f': 0, '5d': 1 }, 58: { '4f': 1, '5d': 1 }, 64: { '4f': 7, '5d': 1 }, 78: { '6s': 1, '5d': 9 }, 79: { '6s': 1, '5d': 10 }, 89: { '5f': 0, '6d': 1 }, 90: { '5f': 0, '6d': 2 }, 91: { '5f': 2, '6d': 1 }, 92: { '5f': 3, '6d': 1 }, 93: { '5f': 4, '6d': 1 }, 96: { '5f': 7, '6d': 1 }, 103: { '6d': 0, '7p': 1 } };
  /** Configuración del estado fundamental; carga > 0 quita electrones del nivel más externo, carga < 0 sigue llenando. */
  function configuracion(Z, carga = 0) {
    const c = {}; let r = Z;
    for (const s of ORDEN) { if (r <= 0) break; const k = Math.min(CAP[s[1]], r); c[s] = k; r -= k; }
    Object.assign(c, EXC[Z] || {});
    for (let q = carga; q > 0; q--) { const s = Object.keys(c).filter((x) => c[x] > 0).sort((a, b) => b[0] - a[0] || LETRA[b[1]] - LETRA[a[1]])[0]; if (!s) break; c[s]--; }
    for (let q = carga; q < 0; q++) { const s = ORDEN.find((x) => (c[x] || 0) < CAP[x[1]]); c[s] = (c[s] || 0) + 1; }
    return Object.entries(c).filter(([, n]) => n > 0).sort((a, b) => a[0][0] - b[0][0] || LETRA[a[0][1]] - LETRA[b[0][1]]);
  }
  const textoConfig = (c) => c.map(([s, n]) => s + String(n).split('').map((d) => SUP[d]).join('')).join(' ');
  const capas = (c) => { const k = []; c.forEach(([s, n]) => { k[s[0] - 1] = (k[s[0] - 1] || 0) + n; }); return Array.from(k, (x) => x || 0); };
  const valencia = (Z) => { const g = POR_Z[Z].grupo; return g === null ? null : g <= 2 ? (Z === 2 ? 2 : g) : g >= 13 ? (Z === 2 ? 2 : g - 10) : g; };
  const tipoEnlace = (a, b) => { const d = Math.abs(ELEM[a].en - ELEM[b].en); return { d, tipo: d > 1.7 ? 'iónico' : d >= 0.4 ? 'covalente polar' : 'covalente apolar' }; };

  // ====================================================================== Agua: propiedades físicas
  const presionAltitud = (h) => 101.325 * (1 - 2.25577e-5 * h) ** 5.25588; // kPa, atmósfera estándar
  const presionVapor = (t) => 10 ** (8.07131 - 1730.63 / (233.426 + t)) * 0.1333224; // kPa, Antoine, 1–100 °C
  const ebullicion = (P = 101.325) => 1730.63 / (8.07131 - lg(P / 0.1333224)) - 233.426;
  const densidadAgua = (t) => (999.83952 + 16.945176 * t - 7.9870401e-3 * t ** 2 - 46.170461e-6 * t ** 3 + 105.56302e-9 * t ** 4 - 280.54253e-12 * t ** 5) / (1 + 16.87985e-3 * t); // kg/m³, Kell (1975)
  const viscosidadAgua = (t) => 2.414e-5 * 10 ** (247.8 / (t + T0 - 140)); // Pa·s
  const tensionAgua = (t) => { const x = 1 - (t + T0) / 647.096; return 235.8e-3 * x ** 1.256 * (1 - 0.625 * x); }; // N/m, IAPWS
  const dielectrica = (t) => 87.74 - 0.40008 * t + 9.398e-4 * t * t - 1.41e-6 * t ** 3; // Malmberg y Maryott (1956)
  /** Etapas de calentar (o enfriar) agua a presión constante; m en g, energía en kJ. Cada etapa: { n, de, a, q, c | L }. */
  function calorAgua(m, t1, t2, P = 101.325) {
    const A = D.AGUA, tb = ebullicion(P), inv = t2 < t1, a = Math.min(t1, t2), b = Math.max(t1, t2), et = [];
    const tramo = (x, y, c, n) => { const i = Math.max(a, x), f = Math.min(b, y); if (f > i) et.push(inv ? { n: 'enfriar ' + n, de: f, a: i, c, q: (m * c * (f - i)) / 1000 } : { n: 'calentar ' + n, de: i, a: f, c, q: (m * c * (f - i)) / 1000 }); };
    const fase = (t, L, n) => et.push({ n, de: t, a: t, L, q: (m * L) / 1000 });
    tramo(-Infinity, 0, A.cHielo, 'el hielo'); if (a < 0 && b > 0) fase(0, A.Lf, inv ? 'congelar' : 'fundir');
    tramo(0, tb, A.cLiquida, 'el agua'); if (a < tb && b > tb) fase(tb, A.Lv, inv ? 'condensar' : 'evaporar');
    tramo(tb, Infinity, A.cVapor, 'el vapor');
    const total = et.reduce((x, e) => x + e.q, 0);
    return { etapas: inv ? et.reverse() : et, total: inv ? -total : total, tb };
  }

  // ====================================================================== Soluciones
  /** Concentraciones de m gramos de soluto en V litros de solución. */
  function concentraciones(f, m, V, eq = 1) {
    const M = masaMolar(f), n = m / M;
    return { M, n, molar: n / V, normal: (n * eq) / V, mgL: (m * 1000) / V, mv: m / (V * 10) };
  }
  function interpolar(tabla, x) {
    if (x <= tabla[0][0]) return tabla[0][1];
    for (let i = 1; i < tabla.length; i++) if (x <= tabla[i][0]) { const [a, u] = tabla[i - 1], [b, v] = tabla[i]; return u + ((v - u) * (x - a)) / (b - a); }
    return tabla[tabla.length - 1][1];
  }
  const solubilidad = (id, t) => interpolar(D.SOLUTOS[id].sol, t);
  /** C1·V1 = C2·V2: deja en null lo que se busca. */
  function dilucion(c1, v1, c2, v2) { return c1 === null ? (c2 * v2) / v1 : v1 === null ? (c2 * v2) / c1 : c2 === null ? (c1 * v1) / v2 : (c1 * v1) / c2; }
  const osmotica = (i, C, t = 25) => i * C * CTE.R * (t + T0) / 100; // bar, C en mol/L (van't Hoff, soluciones diluidas)
  /** Solubilidad molar a partir de Kps en agua pura, sin otros equilibrios. */
  function solubilidadKps(id) { const [K, io] = D.KPS[id], nu = Object.values(io); return (K / nu.reduce((a, n) => a * n ** n, 1)) ** (1 / nu.reduce((a, b) => a + b, 0)); }

  // ====================================================================== Actividad iónica
  const debyeA = (t) => 1.82e6 * (dielectrica(t) * (t + T0)) ** -1.5;
  /** Coeficiente de actividad de Davies; vale hasta I ≈ 0,5 mol/L. */
  const gamma = (z, I, t = 25) => 10 ** (-debyeA(t) * z * z * (Math.sqrt(I) / (1 + Math.sqrt(I)) - 0.3 * I));
  const fuerzaIonicaSDT = (sdt) => 2.5e-5 * sdt; // mol/L a partir de mg/L de sólidos disueltos (Langelier)

  // ====================================================================== pH por balance de cargas
  const biseccion = (f, a, b, it = 90) => { let fa = f(a); for (let i = 0; i < it; i++) { const m = (a + b) / 2, fm = f(m); if (fa > 0 === fm > 0) { a = m; fa = fm; } else b = m; } return (a + b) / 2; };
  const pKw = (t = 25) => 4470.99 / (t + T0) - 6.0875 + 0.01706 * (t + T0); // Harned y Hamer (1933)
  /** Fracciones de cada especie de un ácido poliprótico, de la más protonada a la menos. */
  function fracciones(pKa, pH) { const t = [1]; pKa.forEach((pk, i) => t.push(t[i] * 10 ** (pH - pk))); const s = t.reduce((a, b) => a + b, 0); return t.map((x) => x / s); }
  /** sistemas: [{C, pKa, z0}]; fuerte: carga neta de iones espectadores en mol/L (cationes − aniones). Soluciones diluidas, γ = 1. */
  function pHde({ sistemas = [], fuerte = 0, pkw = 14 }) {
    const carga = (pH) => 10 ** -pH - 10 ** (pH - pkw) + fuerte + sistemas.reduce((s, x) => s + x.C * fracciones(x.pKa, pH).reduce((a, f, i) => a + f * (x.z0 - i), 0), 0);
    return biseccion(carga, -2, 16.5);
  }
  const sistemaDe = (id, C) => {
    const x = D.ACIDOS[id] || D.BASES[id]; if (!x) err(`No hay datos de «${id}».`);
    const base = id in D.BASES;
    return { sistemas: x.pKa ? [{ C, pKa: x.pKa, z0: x.z0 }] : [], fuerte: x.pKa ? (x.cationes || 0) * C : (base ? 1 : -1) * x.fuerte * C, n: x.n, base };
  };
  const pHsolucion = (id, C) => pHde(sistemaDe(id, C));
  /** pH al agregar Vt mL de titulante fuerte (Ct mol/L; base si el analito es ácido) a Va mL de analito. */
  function pHtitulacion(id, Ca, Va, Ct, Vt) {
    const s = sistemaDe(id, Ca), V = Va + Vt;
    return pHde({ sistemas: s.sistemas.map((x) => ({ ...x, C: (x.C * Va) / V })), fuerte: (s.fuerte * Va + (s.base ? -1 : 1) * Ct * Vt) / V });
  }
  const volumenEquivalencia = (id, Ca, Va, Ct) => (Ca * Va * sistemaDe(id, Ca).n) / Ct;
  const amortiguador = (pKa, ha, a) => pKa + lg(a / ha); // Henderson-Hasselbalch

  // ====================================================================== Equilibrio químico
  /** nu: coeficientes (reactivos negativos); c0: concentraciones iniciales; K: constante Kc. Devuelve el avance y las concentraciones. */
  function equilibrio(nu, c0, K) {
    const lo = Math.max(...nu.map((v, i) => (v > 0 ? -c0[i] / v : -Infinity))), hi = Math.min(...nu.map((v, i) => (v < 0 ? c0[i] / -v : Infinity)));
    const q = (x) => nu.reduce((s, v, i) => s + v * Math.log(Math.max(c0[i] + v * x, 1e-300)), 0) - Math.log(K);
    const e = 1e-12 * Math.max(1, hi - lo), xi = biseccion(q, lo + e, hi - e, 200);
    const c = c0.map((x, i) => x + nu[i] * xi);
    return { xi, c, Q0: cociente(nu, c0), K };
  }
  const cociente = (nu, c) => Math.exp(nu.reduce((s, v, i) => s + v * Math.log(Math.max(c[i], 1e-300)), 0));
  const vantHoff = (K1, t1, dH, t2) => K1 * Math.exp((-dH * 1000 / CTE.R) * (1 / (t2 + T0) - 1 / (t1 + T0))); // ΔH en kJ/mol

  // ====================================================================== Sistema carbonato (Plummer y Busenberg, 1982; 0–90 °C)
  const EQ = 50.0435; // mg CaCO3 por meq
  function constCarbonato(t = 25) {
    const T = t + T0, L = lg(T);
    return {
      pKH: -(108.3865 + 0.01985076 * T - 6919.53 / T - 40.45154 * L + 669365 / T ** 2),
      pK1: 356.3094 + 0.06091964 * T - 21834.37 / T - 126.8339 * L + 1684915 / T ** 2,
      pK2: 107.8871 + 0.03252849 * T - 5151.79 / T - 38.92561 * L + 563713.9 / T ** 2,
      pKs: 171.9065 + 0.077993 * T - 2839.319 / T - 71.595 * L, // calcita
      pKw: pKw(t),
    };
  }
  // Constantes en concentraciones (pH = −log de la actividad de H⁺) para fuerza iónica I.
  function condicionales(t, I) {
    const k = constCarbonato(t), g1 = gamma(1, I, t), g2 = gamma(2, I, t);
    return { ...k, K1: 10 ** -k.pK1 / g1, K2: (10 ** -k.pK2 * g1) / g2, KwOH: 10 ** -k.pKw / g1, KH: 10 ** -k.pKH, g1, g2 };
  }
  function alfasCarbonato(pH, t = 25, I = 0) { const c = condicionales(t, I), h = 10 ** -pH, d = h * h + h * c.K1 + c.K1 * c.K2; return [h * h / d, h * c.K1 / d, c.K1 * c.K2 / d]; }
  /** Carbono inorgánico total (mol/L) con alcalinidad en mg/L CaCO3 y pH. */
  function carbonoTotal(alc, pH, t = 25, I = 0) {
    const c = condicionales(t, I), a = alfasCarbonato(pH, t, I), h = 10 ** -pH / c.g1, oh = c.KwOH / 10 ** -pH;
    return Math.max(0, (alc / EQ / 1000 - oh + h) / (a[1] + 2 * a[2]));
  }
  function alcalinidadDe(Ct, pH, t = 25, I = 0) { const c = condicionales(t, I), a = alfasCarbonato(pH, t, I); return (Ct * (a[1] + 2 * a[2]) + c.KwOH / 10 ** -pH - 10 ** -pH / c.g1) * 1000 * EQ; }
  const pHcerrado = (alc, Ct, t = 25, I = 0) => biseccion((p) => alcalinidadDe(Ct, p, t, I) - alc, 2, 12.5);
  /** pH en equilibrio con el aire; pCO2 en atm (el aire tiene unas 4,3·10⁻⁴). */
  const pHaire = (alc, t = 25, pCO2 = 4.3e-4, I = 0) => biseccion((p) => { const a = alfasCarbonato(p, t, I); return alcalinidadDe((condicionales(t, I).KH * pCO2) / a[0], p, t, I) - alc; }, 3, 11.5);
  function carbonato(alc, pH, t = 25, I = 0) {
    const a = alfasCarbonato(pH, t, I), Ct = carbonoTotal(alc, pH, t, I), c = condicionales(t, I), e = 1e-3;
    const cb = (p) => alcalinidadDe(Ct, p, t, I) / EQ; // meq/L
    return { a, Ct, CO2: Ct * a[0], HCO3: Ct * a[1], CO3: Ct * a[2], pCO2: (Ct * a[0]) / c.KH, beta: (cb(pH + e) - cb(pH - e)) / (2 * e), k: c };
  }
  /** Índice de Langelier con actividades. Ca y SDT en mg/L, alc en mg/L CaCO3. */
  function langelier({ pH, t = 25, Ca, alc, sdt = 250 }) {
    const I = fuerzaIonicaSDT(sdt), c = condicionales(t, I), ca = (Ca / 40078) * c.g2;
    const co3 = (p) => carbonoTotal(alc, p, t, I) * alfasCarbonato(p, t, I)[2] * c.g2;
    const is = lg(ca * co3(pH)) + c.pKs;
    // pH de saturación con la misma alcalinidad, forma clásica: pHs = pK2 − pKs + pCa + pHCO3 + correcciones.
    const hco3 = carbonoTotal(alc, pH, t, I) * alfasCarbonato(pH, t, I)[1] * c.g1;
    const pHs = c.pK2 - c.pKs - lg(ca) - lg(hco3);
    return { is: pH - pHs, omega: 10 ** is, pHs, ryznar: 2 * pHs - pH, I };
  }

  // ====================================================================== Dureza y ablandamiento
  function dureza(Ca, Mg, alc) { const ca = (Ca * 2 / 40.078) * EQ, mg = (Mg * 2 / 24.305) * EQ, total = ca + mg, temporal = Math.min(total, alc); return { ca, mg, total, temporal, permanente: total - temporal, clase: D.DUREZA.find(([m]) => total <= m)[1] }; }
  /** Dosis teóricas de cal y soda para bajar Ca y Mg a los mínimos prácticos (meq/L → mg/L). co2 en mg/L de CO2. */
  function calSoda({ Ca, Mg, alc, co2 = 0, quitarMg = true, exceso = 0 }) {
    const ca = Ca * 2 / 40.078, mg = Mg * 2 / 24.305, hco = alc / EQ, c = co2 * 2 / 44.009, ex = exceso / EQ;
    // Con exceso de cal reacciona todo el bicarbonato (también el de Na y K) y el magnesio pide un equivalente más.
    const mgR = quitarMg ? mg : 0, sinEx = c + (quitarMg ? hco + mg : Math.min(ca, hco)), cal = sinEx + ex, soda = Math.max(0, ca + mgR - hco);
    const lodo = (ca + sinEx) * EQ + (mgR * 58.319) / 2; // CaCO3: el calcio del agua más el de la cal
    return { cal, soda, calCaO: cal * 56.077 / 2, calCaOH2: cal * 74.093 / 2, sodaNa2CO3: soda * 105.988 / 2, lodo };
  }

  // ====================================================================== Coagulación
  // acidez: equivalentes por mol si todo el metal precipita. hid: log K de las especies M(OH)ᵢ a partir de M³⁺; sol: log K de M(OH)₃ amorfo + 3H⁺ (PHREEQC, 25 °C).
  const HID = { Al: { hid: [0, -5.0, -10.1, -16.9, -22.7], sol: 10.8 }, Fe: { hid: [0, -2.19, -5.67, -12.56, -21.6], sol: 4.891 } };
  const COAG = {
    alumbre: { nombre: 'Sulfato de aluminio', f: 'Al2(SO4)3·14H2O', acidez: 6, lodo: 'Al(OH)3', nl: 2, metal: 'Al', pHmin: 5.8, pHmax: 7.5, max: 0.2 },
    ferrico: { nombre: 'Cloruro férrico', f: 'FeCl3', acidez: 3, lodo: 'Fe(OH)3', nl: 1, metal: 'Fe', pHmin: 4.5, pHmax: 9, max: 0.3 },
    sulfferrico: { nombre: 'Sulfato férrico', f: 'Fe2(SO4)3', acidez: 6, lodo: 'Fe(OH)3', nl: 2, metal: 'Fe', pHmin: 4.5, pHmax: 9, max: 0.3 },
  };
  /** Metal que queda disuelto (mol/L) y su carga neta (eq/L) a un pH, con MT mol/L de metal en total y M(OH)₃ amorfo como sólido. */
  function metalDisuelto(metal, pH, MT) {
    const { hid, sol } = HID[metal], c = hid.map((k, i) => 10 ** (sol - 3 * pH + k + i * pH)), S = c.reduce((x, y) => x + y, 0), f = Math.min(1, MT / S);
    return { total: S * f, carga: c.reduce((x, y, i) => x + y * (3 - i), 0) * f };
  }
  /** dosis en mg/L; alcalinidad y cal (mg/L de Ca(OH)2 agregada) → pH final con el CO2 retenido (sistema cerrado). El metal que no precipita no libera toda su acidez. */
  function coagular({ tipo = 'alumbre', dosis, alc, pH, t = 25, cal = 0 }) {
    const c = COAG[tipo], M = masaMolar(c.f), mol = dosis / M / 1000, MT = mol * c.nl, maximo = mol * 1000 * c.acidez * EQ, aporte = (cal * 2 / 74.093) * EQ, Ct = carbonoTotal(alc, pH, t), eq = 1000 * EQ;
    const pHf = dosis || cal ? biseccion((p) => alcalinidadDe(Ct, p, t) - (alc - maximo + aporte + metalDisuelto(c.metal, p, MT).carga * eq), 2, 12.5) : pH;
    const d = metalDisuelto(c.metal, pHf, MT), consumo = maximo - d.carga * eq, alcF = alc - consumo + aporte;
    return { M, porMg: (c.acidez * EQ) / M, consumo, alcF, pHf, flocs: (MT - d.total) * masaMolar(c.lodo) * 1000, co2: Math.max(0, Ct * alfasCarbonato(pHf, t)[0] - Ct * alfasCarbonato(pH, t)[0]) * 44009, disuelto: d.total * ELEM[c.metal].masa * 1000, metal: MT * ELEM[c.metal].masa * 1000, calPara: (meta) => Math.max(0, meta - (alc - maximo)) / EQ * 74.093 / 2, c };
  }

  // ====================================================================== Cloro
  const pKaHClO = (t = 25) => 3000 / (t + T0) - 10.0686 + 0.0253 * (t + T0); // Morris (1966), 5–35 °C
  const fraccionHClO = (pH, t = 25) => 1 / (1 + 10 ** (pH - pKaHClO(t)));
  /** CT (mg·min/L) para inactivar Giardia con cloro libre; ajuste de Smith, Clark et al. (1995) a las tablas de la EPA: 0 a 13 % por encima. */
  const ctGiardia = (t, pH, C, log = 3) => (t < 12.5 ? 0.353 * log * (12.006 + Math.exp(2.46 - 0.073 * t + 0.125 * C + 0.389 * pH)) : 0.361 * log * (-2.261 + Math.exp(2.69 - 0.065 * t + 0.111 * C + 0.361 * pH)));
  const ctVirus4log = (t) => interpolar([[0.5, 12], [5, 8], [10, 6], [15, 4], [20, 3], [25, 2]], t); // EPA, pH 6–9
  /** Cloro libre tras la demanda inmediata y un decaimiento de primer orden. t en min, k en 1/h. */
  const cloroResidual = (dosis, demanda, k, min) => Math.max(0, dosis - demanda) * Math.exp((-k * min) / 60);
  /** Curva de quiebre idealizada: nh en mg N/L, dosis de Cl2 en mg/L. Cl2:N en masa: 5,06 (monocloramina) y 7,59 (quiebre teórico). */
  function quiebre(nh, dosis) {
    const r1 = 70.9 / 14.007, r2 = 1.5 * r1, x = nh > 0 ? dosis / nh : Infinity;
    if (x <= r1) return { combinado: dosis, libre: 0, nh: nh - dosis / r1, zona: 'se forman cloraminas' };
    if (x < r2) { const queda = (r2 - x) / (r2 - r1); return { combinado: nh * r1 * queda, libre: 0, nh: 0, zona: 'se destruyen cloraminas' }; }
    return { combinado: 0, libre: dosis - nh * r2, nh: 0, zona: nh > 0 ? 'cloro libre después del quiebre' : 'cloro libre' };
  }
  const dosificar = (dosis, Q) => dosis * Q * 0.0864; // kg/día con mg/L y L/s

  // ====================================================================== Oxígeno disuelto
  /** Saturación (mg/L): Benson y Krause, como en Standard Methods y DOTABLES del USGS. P en kPa, S en g/kg. */
  function odSaturacion(t, P = 101.325, S = 0) {
    const T = t + T0, p = P / 101.325;
    const c = Math.exp(-139.34411 + 1.575701e5 / T - 6.642308e7 / T ** 2 + 1.2438e10 / T ** 3 - 8.621949e11 / T ** 4 - S * (1.7674e-2 - 10.754 / T + 2140.7 / T ** 2));
    const pv = Math.exp(11.8571 - 3840.7 / T - 216961 / T ** 2), th = 0.000975 - 1.426e-5 * t + 6.436e-8 * t * t;
    return c * p * ((1 - pv / p) * (1 - th * p)) / ((1 - pv) * (1 - th));
  }
  /** Streeter-Phelps. L0: DBO última, D0: déficit inicial (mg/L); k1, k2 a 20 °C (1/día); u en m/s. */
  function streeterPhelps({ L0, D0, k1, k2, u, t = 20, cs }) {
    const a = k1 * 1.047 ** (t - 20), b = k2 * 1.024 ** (t - 20), igual = Math.abs(b - a) < 1e-6;
    const D = (d) => (igual ? (a * d * L0 + D0) * Math.exp(-a * d) : (a * L0) / (b - a) * (Math.exp(-a * d) - Math.exp(-b * d)) + D0 * Math.exp(-b * d));
    let tc = igual ? (1 - D0 / L0) / a : Math.log((b / a) * (1 - (D0 * (b - a)) / (a * L0))) / (b - a);
    if (!(tc > 0)) tc = 0;
    const kmDia = u * 86.4, Dc = D(tc);
    return { a, b, tc, xc: tc * kmDia, Dc, odc: cs - Dc, od: (x) => cs - D(x / kmDia), dbo: (x) => L0 * Math.exp(-a * x / kmDia), kmDia };
  }
  const dbo5 = (L0, k) => L0 * (1 - Math.exp(-5 * k));

  // ====================================================================== Hierro y manganeso
  // mg de oxidante por mg de metal y mg CaCO3 de alcalinidad consumida por mg de metal, calculados con las ecuaciones balanceadas.
  const OXIDANTES = {
    O2: { nombre: 'Aire (O₂)', f: 'O2', Fe: 'Fe^2+ + O2 + H2O -> Fe(OH)3 + H^+', Mn: 'Mn^2+ + O2 + H2O -> MnO2 + H^+' },
    Cl2: { nombre: 'Cloro (como Cl₂)', f: 'Cl2', Fe: 'Fe^2+ + Cl2 + H2O -> Fe(OH)3 + Cl^- + H^+', Mn: 'Mn^2+ + Cl2 + H2O -> MnO2 + Cl^- + H^+' },
    KMnO4: { nombre: 'Permanganato de potasio', f: 'KMnO4', Fe: 'Fe^2+ + MnO4^- + H2O -> Fe(OH)3 + MnO2 + H^+', Mn: 'Mn^2+ + MnO4^- + H2O -> MnO2 + H^+' },
  };
  function oxidar(metal, ox) {
    const o = OXIDANTES[ox], b = balancear(o[metal]), M = ELEM[metal].masa, i = (f) => b.especies.indexOf(f), cm = b.coef[0];
    const nOx = b.coef[1] / cm, nH = b.coef[i('H^+')] / cm;
    const sol = (f) => (i(f) < 0 ? 0 : (b.coef[i(f)] / cm) * masaMolar(f));
    return { b, dosis: (nOx * masaMolar(o.f)) / M, alc: (nH * EQ) / M, lodo: (sol('Fe(OH)3') + sol('MnO2')) / M };
  }
  /** Fe(II) con aire: −d[Fe]/dt = k·[Fe]·pO2·[OH⁻]²; k = 2·10¹³ M⁻²·atm⁻¹·min⁻¹ en aguas dulces naturales, pH 6,5–7,4 (Davison y Seed, 1983; intervalo 1,5 a 3). */
  const kHierro = (pH, t = 20, pO2 = 0.21, k = 2e13) => k * pO2 * 10 ** (2 * (pH - pKw(t))); // 1/min
  const vidaMediaHierro = (pH, t, pO2) => Math.LN2 / kHierro(pH, t, pO2);

  // ====================================================================== Análisis de agua
  const MM = {}; for (const k in D.IONES) MM[k] = masaMolar(D.IONES[k].f);
  /** w: mg/L de cada ion (claves de D.IONES). Conductividad: Σ λ°·c·γ^(0,6/√|z|), como PHREEQC (Appelo, 2010); 25 °C. */
  function analisisIonico(w) {
    const io = []; let cat = 0, an = 0, sdt = 0, I = 0;
    for (const k in D.IONES) if (w[k] > 0) { const x = D.IONES[k], mmol = w[k] / MM[k], meq = mmol * Math.abs(x.z); io.push({ k, ...x, mg: w[k], mmol, meq }); if (x.z > 0) cat += meq; else an += meq; I += 0.5e-3 * mmol * x.z * x.z; sdt += k === 'HCO3' ? w[k] * 0.4917 : w[k]; }
    const ce = io.reduce((s, x) => s + x.lam * x.meq * gamma(x.z, I) ** (0.6 / Math.sqrt(Math.abs(x.z))), 0);
    const may = (f) => io.filter(f).sort((a, b) => b.meq - a.meq)[0];
    const c = may((x) => x.z > 0), a = may((x) => x.z < 0), na = (w.Na || 0) / MM.Na, camg = ((w.Ca || 0) * 2 / MM.Ca + (w.Mg || 0) * 2 / MM.Mg) / 2;
    return { iones: io, cationes: cat, aniones: an, error: cat + an ? (100 * (cat - an)) / (cat + an) : 0, sdt, I, ce, ras: camg > 0 ? na / Math.sqrt(camg) : 0, tipo: c && a ? `${a.nombre} de ${c.nombre}`.replace('bicarbonato', 'bicarbonatada').replace('cloruro', 'clorurada').replace('sulfato', 'sulfatada').replace('nitrato', 'nitratada').replace(/ de (\S+)$/, (_, m) => ' ' + ({ calcio: 'cálcica', magnesio: 'magnésica', sodio: 'sódica', potasio: 'potásica' }[m] || m)) : '' };
  }
  /** Compara con la Resolución 2115 de 2007 y calcula el IRCA de la muestra (art. 14): puntos que incumplen / puntos analizados × 100. */
  function evaluarAgua(m) {
    const filas = D.NORMA.filter((n) => m[n.id] !== undefined && m[n.id] !== null && m[n.id] !== '').map((n) => ({ ...n, v: m[n.id], ok: !(n.max !== undefined && m[n.id] > n.max + 1e-12) && !(n.min !== undefined && m[n.id] < n.min - 1e-12) }));
    const total = filas.reduce((s, f) => s + f.irca, 0), malos = filas.filter((f) => !f.ok).reduce((s, f) => s + f.irca, 0), irca = total ? (100 * malos) / total : 0;
    const nivel = D.NIVEL_IRCA.find(([t]) => irca <= t + 0.05) || D.NIVEL_IRCA[4];
    return { filas, puntos: total, malos, irca, nivel: nivel[1], nota: nivel[2] };
  }

  QUIM.motor = { analizar, masaMolar, composicion, formulaHTML, formulaTexto, leerEcuacion, balancear, espacioNulo, ecuacionHTML, oxidacion, redox, compuesto, estequiometria, volumenGas, configuracion, textoConfig, capas, valencia, tipoEnlace,
    presionAltitud, presionVapor, ebullicion, densidadAgua, viscosidadAgua, tensionAgua, dielectrica, calorAgua, concentraciones, interpolar, solubilidad, dilucion, osmotica, solubilidadKps, gamma, fuerzaIonicaSDT,
    pKw, fracciones, pHde, sistemaDe, pHsolucion, pHtitulacion, volumenEquivalencia, amortiguador, equilibrio, cociente, vantHoff,
    constCarbonato, alfasCarbonato, carbonoTotal, alcalinidadDe, pHcerrado, pHaire, carbonato, langelier, dureza, calSoda, COAG, coagular, metalDisuelto, pKaHClO, fraccionHClO, ctGiardia, ctVirus4log, cloroResidual, quiebre, dosificar,
    odSaturacion, streeterPhelps, dbo5, OXIDANTES, oxidar, kHierro, vidaMediaHierro, analisisIonico, evaluarAgua, EQ, biseccion };
})(typeof window !== 'undefined' ? window : globalThis);
