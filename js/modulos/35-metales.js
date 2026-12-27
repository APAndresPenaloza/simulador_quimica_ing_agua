/* Agua. Precipitación de metales como hidróxidos: solubilidad con hidroxocomplejos, pH óptimo, carácter anfótero y cumplimiento de la norma. */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM, { num, util } = F, ME = D.METALES, T = (f) => Q.formulaTexto(f);
  const masa = (k) => D.ELEM[ME[k].el || k].masa, especie = (k, n) => { const s = ME[k].el || k, z = ME[k].z; if (n === 0) return T(`${s}^${z}+`); const q = z - n; return T(`${s}(OH)${n > 1 ? n : ''}`.replace('(OH)', n > 1 ? '(OH)' : 'OH') + (q === 0 ? '' : `^${Math.abs(q) > 1 ? Math.abs(q) : ''}${q > 0 ? '+' : '-'}`)); };
  QUIM.modulo({
    id: 'metales', sim: 'Pb', grupo: 'agua', orden: 15.7, corto: 'Metales e hidróxidos', titulo: 'Remoción de metales por precipitación de hidróxidos',
    claves: 'plomo cobre cinc cadmio níquel cromo hidróxido anfótero efluente industrial precipitación hidroxocomplejo solubilidad mínima',
    idea: 'Al subir el pH los metales precipitan como hidróxidos, pero no sin límite: los hidroxocomplejos solubles hacen que cada metal tenga un pH de mínima solubilidad, y los anfóteros se vuelven a disolver en medio muy básico.',
    controles: [
      { id: 'm', et: 'Metal', tipo: 'lista', ini: 'Zn', ops: Object.entries(ME).map(([k, v]) => [k, `${v.nombre} (sólido ${F.plano(Q.formulaHTML(v.solido)).replace(/<[^>]+>/g, '')})`]), al: (p) => ({ meta: ME[p.m].norma }) },
      { id: 'C0', et: 'Concentración inicial del metal', un: 'mg/L', min: 0.01, max: 500, log: true, ini: 20 },
      { id: 'pH', et: 'pH después de agregar el álcali', un: '', min: 4, max: 13, paso: 0.05, ini: 9 },
      { id: 'meta', et: 'Concentración máxima permitida', un: 'mg/L', min: 0.001, max: 10, log: true, ini: 3, ayuda: 'Al cambiar de metal se pone el límite de la Resolución 2115.' },
    ],
    escenarios: [['Cinc de un galvanizado', { m: 'Zn', C0: 20, pH: 9, meta: 3 }], ['Cinc a pH 12: se redisuelve', { m: 'Zn', C0: 20, pH: 12, meta: 3 }], ['Cobre de una mina', { m: 'Cu', C0: 50, pH: 9.5, meta: 1 }], ['Níquel de un electroplateado', { m: 'Ni', C0: 30, pH: 10.5, meta: 0.02 }], ['Cadmio: difícil de cumplir', { m: 'Cd', C0: 5, pH: 11, meta: 0.003 }], ['Aluminio residual de la coagulación', { m: 'Al', C0: 3, pH: 6.3, meta: 0.2 }], ['Manganeso: pide pH muy alto', { m: 'Mn', C0: 2, pH: 10, meta: 0.1 }]],
    calcular(p) {
      const x = ME[p.m], M = masa(p.m), C0 = p.C0 / 1000 / M, s = Q.metalTotal(p.m, p.pH), sat = s.total < C0, dis = Math.min(C0, s.total), f = dis / C0, prec = Math.max(0, C0 - s.total);
      const min = Q.pHMinimo(p.m), rango = Q.intervaloBajo(p.m, p.meta), dom = s.especies.reduce((a, e) => (e.c > a.c ? e : a)), Ms = Q.masaMolar(x.solido);
      return { x, M, C0, s, sat, dis, f, prec, min, rango, dom, Ms, mgDis: dis * M * 1000, rem: 100 * (1 - f), lodo: prec * Ms * 1000, NaOH: prec * x.z * 40.00 * 1000, cumple: dis * M * 1000 <= p.meta };
    },
    resultados: (r, p) => [
      ['Metal disuelto que queda', r.mgDis, 'mg/L', { principal: 1 }], ['Remoción', r.rem, '%', { principal: 1, d: 2 }],
      ['Solubilidad a este pH', r.s.total * r.M * 1000, 'mg/L', { nota: r.sat ? 'el agua está saturada: precipita' : 'mayor que lo que hay: no precipita' }], [`Lodo de ${T(r.x.solido)} formado`, r.lodo, 'mg/L', { d: 1 }],
      ['pH de mínima solubilidad', r.min.pH, '', { d: 2, nota: `${util(r.min.total * r.M * 1000)} mg/L` }], ['Intervalo de pH que cumple el límite', r.rango ? `${num(r.rango[0], 2)} a ${num(r.rango[1], 2)}` : 'ninguno: el hidróxido solo no alcanza', ''],
      ['Especie disuelta que predomina', especie(p.m, r.dom.n), '', { nota: `${num((100 * r.dom.c) / r.s.total, 0)} % de lo disuelto` }], ['NaOH estequiométrico para precipitar', r.NaOH, 'mg/L', { d: 1, nota: 'más el que se gasta en subir el pH y en la alcalinidad' }],
    ],
    revision: (r, p) => [
      { ok: r.cumple, t: r.cumple ? `Quedan ${util(r.mgDis)} mg/L: cumple el límite de ${util(p.meta)} mg/L.` : r.rango ? `Quedan ${util(r.mgDis)} mg/L: no cumple. El límite se alcanza entre pH ${num(r.rango[0], 1)} y ${num(r.rango[1], 1)}.` : `Quedan ${util(r.mgDis)} mg/L y ningún pH lo deja por debajo de ${util(p.meta)} mg/L: hacen falta sulfuros, coprecipitación, adsorción o intercambio iónico.` },
      ...(p.pH > r.min.pH + 1 && r.x.b.length >= 3 && r.x.b[2] !== null ? [{ ok: false, t: `El pH pasó el óptimo (${num(r.min.pH, 1)}): el hidróxido se redisuelve como ${especie(p.m, r.dom.n)}. Es el carácter anfótero.` }] : []),
      ...(p.m === 'Pb' ? [{ ok: null, t: 'En aguas reales el plomo se controla con carbonatos (cerusita, hidrocerusita), mucho menos solubles que el óxido.' }] : []),
    ],
    viendo: (r, p) => `${r.sat ? `Al llevar el pH a ${num(p.pH, 1)} precipita ${T(r.x.solido)}: los flóculos caen al fondo y se retiran como lodo (${num(r.lodo, 0)} mg/L).` : `A pH ${num(p.pH, 1)} el ${r.x.nombre} sigue disuelto: el agua no está saturada de ${T(r.x.solido)}.`} En el agua quedan ${util(r.mgDis)} mg/L.`,
    ojo: 'Subir más el pH no siempre precipita más metal. El cinc, el plomo, el aluminio y el cobre forman complejos solubles con el OH⁻ (como Zn(OH)₄²⁻) y vuelven a disolverse: hay un pH óptimo y es distinto para cada metal, lo que complica tratar mezclas.',
    modelo: (r, p) => [
      { t: 'Equilibrio con el sólido', f: `${T(r.x.solido)}(s) + ${r.x.z}H⁺ ⇌ ${especie(p.m, 0)} + ${r.x.z}H₂O;   log[M<sup>${r.x.z}+</sup>] = log *<i>K</i><sub>s</sub> − ${r.x.z}·pH`, s: `log *<i>K</i><sub>s</sub> = ${num(r.x.logKs, 2)} → [${especie(p.m, 0)}] = ${util(r.s.libre)} mol/L a pH ${num(p.pH, 2)}` },
      { t: 'Hidroxocomplejos', f: 'M<sup>z+</sup> + <i>i</i>H₂O ⇌ M(OH)<sub><i>i</i></sub> + <i>i</i>H⁺;   [M(OH)<sub><i>i</i></sub>] = *β<sub><i>i</i></sub>·[M<sup>z+</sup>] ÷ [H⁺]<sup><i>i</i></sup>', s: r.s.especies.map((e) => `${especie(p.m, e.n)}: ${util(e.c)} M`).join('; ') },
      { t: 'Solubilidad total', f: '<i>C</i><sub>T</sub> = [M<sup>z+</sup>]·(1 + Σ *β<sub><i>i</i></sub>/[H⁺]<sup><i>i</i></sup>)', s: `<b>${util(r.s.total)} mol/L = ${util(r.s.total * r.M * 1000)} mg/L</b>` },
    ],
    grafica(r, p) {
      const se = r.s.especies.map((e) => { const o = []; for (let pH = 4; pH <= 13.01; pH += 0.1) { const s = Q.metalTotal(p.m, pH), c = s.especies.find((q) => q.n === e.n).c; o.push([pH, Math.log10(Math.max(1e-12, c * r.M * 1000))]); } return { nombre: especie(p.m, e.n), color: [3, 1, 4, 2, 5][e.n] || 5, puntos: o, guion: true }; });
      const tot = []; for (let pH = 4; pH <= 13.01; pH += 0.1) tot.push([pH, Math.log10(Math.min(p.C0, Q.metalTotal(p.m, pH).total * r.M * 1000))]);
      const ks = Object.keys(ME), mins = ks.map((k) => Q.pHMinimo(k)), lg = (v) => Math.log10(v);
      return [
        { titulo: `El ${r.x.nombre} tiene su mínimo de solubilidad en pH ${num(r.min.pH, 1)}`, alto: 340, ejeX: { et: 'pH', min: 4, max: 13 }, ejeY: { et: 'log (mg/L de metal)', min: -6, max: Math.max(1, Math.ceil(lg(p.C0)) + 0.5) }, series: [{ nombre: 'Disuelto total', color: 1, puntos: tot }, ...se], refs: [{ y: lg(p.meta), et: 'límite', izq: 1 }, { x: p.pH, et: `pH ${num(p.pH, 1)}` }] },
        { tipo: 'barras', titulo: 'Mejor resultado posible con hidróxido frente al límite de la Resolución 2115 (log mg/L)', cats: ks.map((k) => ME[k].nombre.replace(/\(.*\)/, '').trim()), ejeY: { et: 'log₁₀ (mg/L)' }, series: [{ nombre: 'Mínimo con hidróxido', color: 1, valores: ks.map((k, i) => lg(mins[i].total * masa(k) * 1000)) }, { nombre: 'Límite de la norma', color: 3, valores: ks.map((k) => lg(ME[k].norma)) }] },
      ];
    },
    niveles: 3,
    reto(z) {
      if (z.nivel === 1) { const k = z.de(['Cu', 'Zn', 'Ni', 'Cd']), pH = z.paso(7, 9, 0.5), c = 10 ** (ME[k].logKs - 2 * pH) * masa(k) * 1000; return { q: `Con log *Ks = ${num(ME[k].logKs, 2)} para ${T(ME[k].solido)} + 2H⁺ ⇌ ${T(k + '^2+')} + 2H₂O, ¿cuántos mg/L de ${T(k + '^2+')} libre quedan a pH ${num(pH, 1)}?`, r: c, un: 'mg/L', e: `[M²⁺] = 10^(${num(ME[k].logKs, 2)} − 2 × ${num(pH, 1)}) = ${util(c / masa(k) / 1000)} M = ${util(c)} mg/L.` }; }
      if (z.nivel === 2) { const C0 = z.paso(5, 100, 5), Cf = z.paso(0.1, 3, 0.1); return { q: `Un efluente con ${C0} mg/L de metal sale del tratamiento con ${num(Cf, 1)} mg/L. ¿Qué porcentaje se removió?`, r: (100 * (C0 - Cf)) / C0, un: '%', abs: 0.05, e: `Remoción = (${C0} − ${num(Cf, 1)}) ÷ ${C0} × 100 = ${num((100 * (C0 - Cf)) / C0, 2)} %.` }; }
      const k = z.de(['Cu', 'Zn', 'Ni', 'Cd', 'Mn']), mg = z.de([0.1, 0.5, 1]), c = mg / 1000 / masa(k), pH = (ME[k].logKs - Math.log10(c)) / 2; return { q: `Sin contar los complejos, ¿a qué pH queda ${mg} mg/L de ${T(k + '^2+')} libre en equilibrio con su hidróxido (log *Ks = ${num(ME[k].logKs, 2)})?`, r: pH, un: '', abs: 0.02, e: `pH = (log *Ks − log[M²⁺]) ÷ 2 = (${num(ME[k].logKs, 2)} − (${num(Math.log10(c), 2)})) ÷ 2 = ${num(pH, 2)}. Con los complejos el disuelto real sería mayor.` };
    },
    teoria: [
      { t: 'Precipitación como hidróxido', p: ['Los metales pesados de efluentes industriales y de minería se suelen retirar subiendo el pH con cal o soda: el metal forma un hidróxido u óxido poco soluble que se separa por sedimentación y filtración. La concentración del ion libre baja z unidades logarítmicas por cada unidad de pH, como dice el producto de solubilidad escrito con H⁺.'], ec: 'log[M<sup>z+</sup>] = log *<i>K</i><sub>s</sub> − <i>z</i>·pH' },
      { t: 'Hidroxocomplejos y anfoterismo', p: ['El ion metálico también se combina con el OH⁻ en especies disueltas: MOH⁺, M(OH)₂ en disolución, M(OH)₃⁻, M(OH)₄²⁻. Sumándolas se obtiene la solubilidad total, que tiene forma de U en escala logarítmica: baja mientras domina el ion libre, toca un mínimo y vuelve a subir cuando dominan los aniones hidroxo. Los metales con esta subida marcada (Al, Zn, Pb, Cu) se llaman anfóteros.'], ec: '<i>C</i><sub>T</sub> = [M<sup>z+</sup>](1 + Σ *β<sub>i</sub>/[H⁺]<sup>i</sup>)' },
      { t: 'Límites del método', p: ['Cada metal tiene su pH óptimo, de modo que una mezcla de metales no se puede llevar al mínimo de todos a la vez. Los agentes complejantes de los efluentes (amoníaco, cianuro, EDTA) mantienen los metales disueltos. Cuando el hidróxido no alcanza el límite, se usan sulfuros (mucho menos solubles), coprecipitación con hierro, adsorción o intercambio iónico.'] },
      { t: 'Metales en el agua potable', p: ['La Resolución 2115 de 2007 limita, entre otros, el cobre a 1,0 mg/L, el cinc a 3,0, el níquel a 0,02, el plomo a 0,01, el cadmio a 0,003, el manganeso a 0,1, el hierro a 0,3 y el aluminio a 0,2 mg/L. El aluminio residual de la coagulación se controla justamente coagulando cerca de su pH de mínima solubilidad, alrededor de 6,3.'] },
    ],
    supuestos: ['Constantes de la base WATEQ4F de PHREEQC (Ball y Nordstrom, 1991; valores de Baes y Mesmer, 1976), salvo el Fe(OH)₂ (Stumm y Morgan, 1996). Las constantes de los hidroxocomplejos varían entre bases de datos y pueden mover el mínimo hasta un orden de magnitud.', 'Actividades iguales a las concentraciones, sin complejos polinucleares, sin carbonatos ni otros ligandos.', 'Equilibrio con el sólido amorfo recién precipitado; con el tiempo envejece y se vuelve menos soluble.', 'El NaOH calculado es solo el estequiométrico del metal precipitado.'],
    preguntas: [
      ['¿Por qué no conviene llevar a pH 12 un efluente con cinc, aunque se esté «agregando más base»?', 'El Zn(OH)₂ es anfótero: con mucho OH⁻ forma Zn(OH)₃⁻ y Zn(OH)₄²⁻, que son solubles. El mínimo está en pH 9,8, con 2,4 mg/L; a pH 12 quedan 10,8.'],
      ['Un efluente tiene cobre y níquel. ¿Qué pH elegirías y qué metal quedaría más lejos de su límite?', 'Cerca de pH 10, donde el níquel llega a su mínimo. Queda en 0,0005 mg/L, cuarenta veces por debajo de su límite de 0,02. El cobre se estanca en 0,58 mg/L desde pH 9, más cerca de su límite de 1.'],
      ['¿Por qué el aluminio residual del agua tratada sube si se coagula a pH 7,5 en vez de 6,3?', 'A pH 6,3 el Al(OH)₃ tiene su mínima solubilidad, 0,16 mg/L. A pH 7,5 predomina el Al(OH)₄⁻ y el equilibrio deja 1,1 mg/L, cinco veces el límite de 0,2.'],
      ['Si el cadmio no cumple con hidróxido, ¿qué alternativa química usarías y por qué?', 'Precipitarlo como sulfuro: el CdS es muchísimo menos soluble, no es anfótero y se forma a pH casi neutro, aunque hay que controlar el H₂S. También sirven la coprecipitación con Fe(OH)₃ y el intercambio iónico.'],
    ],
    quiz: [
      ['Un hidróxido anfótero se disuelve', ['en medio ácido y en medio muy básico', 'solo en medio ácido y caliente', 'solo en agua caliente y sin sales', 'a cualquier pH si hay mucha agua'], 'Con ácido queda el catión y con base fuerte, un hidroxocomplejo aniónico.'],
      ['Un efluente con varios metales', ['se trata por etapas o a un pH de compromiso', 'se lleva siempre a pH 14 para asegurar', 'no se puede tratar con hidróxidos', 'se neutraliza a pH 7 y se filtra'], 'Cada metal tiene su mínimo en un pH distinto.'],
      ['Si el efluente trae EDTA o amoníaco, el metal', ['sigue disuelto porque forma complejos', 'precipita más rápido que antes', 'se reduce y queda como polvo', 'se evapora junto con el agua'], 'Primero hay que destruir el complejo o usar sulfuro.'],
      ['Salen 500 m³/día con 2 mg/L de cinc. La carga es', ['1 kg/día', '0,25 kg/día', '10 kg/día', '1.000 kg/día'], '500 m³ × 2 g/m³ = 1.000 g. La norma de vertimientos puede limitar la concentración y también la carga.'],
      ['El Cr(VI) no precipita como hidróxido. Por eso primero', ['se reduce a Cr(III)', 'se oxida más', 'se diluye con agua', 'se calienta'], 'El cromato es un anión soluble. Con bisulfito a pH 2 o 3 pasa a Cr³⁺, que sí precipita.'],
    ],
    resuelto: () => { const c = 0.02 / 58693, pH = (10.8 - Math.log10(c)) / 2, na = (2 * 40 * 39.997) / 58.693, l = (40 * 92.708) / 58.693; return { q: 'Un taller de niquelado vierte 25 m³/h con 40 mg/L de Ni²⁺. ¿A qué pH queda en 0,02 mg/L? ¿Cuánta soda cáustica y cuánto lodo son? Para Ni(OH)₂ + 2 H⁺ ⇌ Ni²⁺ + 2 H₂O, log <i>K</i> = 10,8.', pasos: [
      ['Meta en mol/L', '', `0,02 ÷ 58.693 = ${util(c)} mol/L`], ['pH necesario', 'De log[Ni²⁺] = 10,8 − 2 pH:', `pH = (10,8 + ${num(-Math.log10(c), 2)})/2 = ${num(pH, 1)}`], ['Soda cáustica', 'Dos moles de NaOH por mol de níquel.', `40 × 2 × 40,00/58,69 = ${num(na, 0)} mg/L → ${num((na * 25) / 1000, 1)} kg/h`], ['Lodo seco', '', `40 × 92,71/58,69 = ${num(l, 0)} mg/L → ${num((l * 25) / 1000, 1)} kg/h`],
    ], r: `pH ${num(pH, 1)} en teoría; en planta se trabaja entre 10 y 10,5, por la velocidad y por los complejos. Son ${num((na * 25) / 1000, 1)} kg/h de NaOH, más el que pida la alcalinidad del agua, y ${num((l * 25) / 1000, 1)} kg/h de lodo seco, que es residuo peligroso.` }; },
    fuentes: ['benjamin', 'stumm', 'ball', 'baes', 'metcalf', 'res2115'],
    escena: {
      cam: { az: 0.5, pol: 1.17, dist: 8.6, y: 1.3 },
      crear(T3, g) { const o = { T: T3, g }; const a = T3.agitador({ w: 2.7 }); g.add(a.g); o.y = a.y; o.v = T3.vaso({ r: 1.22, h: 2.4, color: '#E6F1F5', op: 0.36 }); o.v.g.position.y = a.y; o.v.nivel(0.82); g.add(o.v.g); o.f = T3.enjambre({ n: 190, r: 0.05, color: '#EEF3F6', cil: { r: 1.12, h: 1.8 }, y0: a.y + 0.08, vel: 0.22, emis: 0.02, forma: 'grumo' }); g.add(o.f.obj); o.lodo = T3.lecho({ r: 1.14, color: '#EEF3F6', rizo: 0.4 }); o.lodo.position.y = a.y + 0.05; g.add(o.lodo); return o; },
      actualizar(o, r) { const k = r.sat ? Math.min(1, Math.log10(1 + r.lodo) / 2.6) : 0; o.f.color(r.x.color).meta(r.sat ? 25 + 165 * k : 0); o.lodo.material.color.copy(o.T.col(r.x.color)); o.lodo.alto(r.sat ? 0.04 + 0.42 * k : 0); o.v.tinte(r.sat ? '#D9ECF2' : QUIM.mezcla('#D9ECF2', r.x.color, 0.5), 0.36); },
      animar(o, t, dt) { o.f.mover(dt, (P, U, a, d) => { U[a + 1] -= 0.03; const x = P[a], z = P[a + 2], w = 0.7 * d; P[a] = x - z * w; P[a + 2] = z + x * w; }); },
    },
  });
})();
