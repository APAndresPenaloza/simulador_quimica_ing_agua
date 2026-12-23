/* Unidad 3. Electroquímica: celdas galvánicas, ecuación de Nernst, energía libre y electrólisis (leyes de Faraday). */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM, { num, util } = F, E = D.POTENCIALES, FAR = D.CTE.F;
  const METAL = { Zn: '#9EA7B8', Cu: '#C8743C', Ag: '#D9DEE3', Au: '#E8C24A', Fe: '#8A8F96', Ni: '#A9ADB0', Pb: '#6E7781', Sn: '#BFC5CA', Mg: '#C7CCD1', Al: '#D0D5DA', Cd: '#B5BAC0', Li: '#C9CED2', K: '#C9CED2', Ca: '#C9CED2', Na: '#C9CED2', H2: '#E4E7EA' };
  const ops = Object.entries(E).map(([k, v]) => [k, `${F.plano(Q.formulaHTML(v.ion)).replace(/<[^>]+>/g, '')}/${k === 'H2' ? 'H₂ (Pt)' : k}, ${v.nombre} (${num(v.E, 3)} V)`]);
  const ion = (k) => Q.formulaTexto(E[k].ion), sim = (k) => (k === 'H2' ? 'Pt | H₂' : k);
  QUIM.modulo({
    id: 'pilas', grupo: 'general', unidad: 'U3', comp: 1, orden: 5.6, corto: 'Pilas y electrólisis', titulo: 'Celdas electroquímicas: Nernst, energía libre y electrólisis',
    idea: 'En una pila la oxidación y la reducción ocurren en recipientes separados y los electrones viajan por un cable: el voltaje mide cuánto quiere ocurrir la reacción, y con una fuente externa se puede forzar al revés (electrólisis).',
    controles: [
      { id: 'a', et: 'Electrodo 1', tipo: 'lista', ini: 'Zn', ops }, { id: 'ca', et: 'Concentración del ion del electrodo 1', un: 'mol/L', min: 1e-6, max: 2, log: true, ini: 1 },
      { id: 'b', et: 'Electrodo 2', tipo: 'lista', ini: 'Cu', ops }, { id: 'cb', et: 'Concentración del ion del electrodo 2', un: 'mol/L', min: 1e-6, max: 2, log: true, ini: 1 },
      { id: 't', et: 'Temperatura', un: '°C', min: 0, max: 80, paso: 1, ini: 25 },
      { id: 'I', et: 'Electrólisis: corriente', un: 'A', min: 0.01, max: 50, log: true, ini: 1 }, { id: 'h', et: 'Tiempo de electrólisis', un: 'h', min: 0.1, max: 48, log: true, ini: 1 },
    ],
    escenarios: [['Pila de Daniell', { a: 'Zn', b: 'Cu', ca: 1, cb: 1 }], ['Daniell con Cu²⁺ diluido', { a: 'Zn', b: 'Cu', ca: 0.1, cb: 0.001 }], ['Celda de concentración de Cu', { a: 'Cu', b: 'Cu', ca: 0.001, cb: 1 }], ['Corrosión galvánica: hierro y cobre', { a: 'Fe', b: 'Cu', ca: 1e-5, cb: 1e-5 }], ['Ánodo de sacrificio: magnesio y hierro', { a: 'Mg', b: 'Fe', ca: 0.01, cb: 0.01 }], ['Plateado: 2 A durante 3 h', { a: 'Cu', b: 'Ag', I: 2, h: 3 }], ['Electrodo de hidrógeno frente a cinc', { a: 'H2', b: 'Zn', ca: 1, cb: 1 }]],
    calcular(p) {
      if (p.a === p.b && Math.abs(Math.log10(p.ca / p.cb)) < 0.01) throw new Error('Con el mismo electrodo a la misma concentración no hay voltaje: cambia una de las concentraciones.');
      const c = Q.celda(p.a, p.ca, p.b, p.cb, p.t), s = p.h * 3600, carga = p.I * s, cat = c.cat, X = E[cat], M = cat === 'H2' ? Q.masaMolar('H2') : D.ELEM[cat].masa, m = Q.electrolisis(p.I, s, M, X.n);
      const lgQ = Math.log10(c.Q), k = Q.nernst(p.t), anA = Q.potencialElectrodo(p.a, p.ca, p.t) < Q.potencialElectrodo(p.b, p.cb, p.t), cAn = anA ? p.ca : p.cb, cCat = anA ? p.cb : p.ca;
      return { ...c, s, carga, M, m, mole: carga / FAR, lgQ, k, cat, anA, lgK: c.concentracion ? 0 : (c.n * c.E0) / k, notacion: `${sim(c.an)} | ${ion(c.an)} (${util(cAn)} M) ‖ ${ion(c.cat)} (${util(cCat)} M) | ${sim(c.cat)}` };
    },
    resultados: (r, p) => [
      ['Voltaje de la pila (Nernst)', r.E, 'V', { principal: 1, d: 4 }], ['Voltaje estándar E°', r.concentracion ? 0 : r.E0, 'V', { principal: 1, d: 4 }],
      ['Notación de la celda', r.notacion, ''], ['Ánodo (oxidación, polo −)', `${r.an === 'H2' ? 'H₂' : r.an} → ${ion(r.an)}`, ''], ['Cátodo (reducción, polo +)', `${ion(r.cat)} → ${r.cat === 'H2' ? 'H₂' : r.cat}`, ''],
      ['Electrones por reacción (n)', String(r.n), ''], ['Cociente de reacción Q', r.Q, ''], ['ΔG = −nFE', r.dG, 'kJ', { d: 1 }], ['log₁₀ K = nE°/(2,303RT/F)', r.lgK, '', { d: 2 }],
      ['Carga que circula en la electrólisis', r.carga, 'C', { d: 0, nota: `${util(r.mole)} mol de electrones` }], [r.cat === 'H2' ? 'Hidrógeno producido' : `${r.cat} depositado en el cátodo`, r.m, 'g', { d: 3 }], ['Voltaje mínimo para invertir la pila', r.E, 'V', { d: 3, nota: 'la fuente debe superar este valor más los sobrepotenciales' }],
    ],
    revision: (r) => [
      { ok: true, t: `Los electrones salen del ${r.an === 'H2' ? 'electrodo de hidrógeno' : r.an} (ánodo) y llegan al ${r.cat === 'H2' ? 'electrodo de hidrógeno' : r.cat} (cátodo) por el cable; el puente salino cierra el circuito con iones.` },
      r.concentracion ? { ok: null, t: 'Celda de concentración: E° = 0 y el voltaje sale solo de la diferencia de concentraciones; se agota cuando las dos se igualan.' } : { ok: null, t: `ΔG < 0 y E > 0: la reacción ocurre sola. Con log K = ${num(r.lgK, 1)}, ${r.lgK > 3 ? 'llega casi a completarse' : 'queda en un equilibrio con cantidades apreciables de todo'}.` },
      ...(['Li', 'K', 'Ca', 'Na'].includes(r.an) ? [{ ok: false, t: `El ${r.an} reacciona directamente con el agua: en una pila real necesita un electrolito no acuoso.` }] : []),
    ],
    viendo: (r, p) => `Las esferas amarillas son electrones: salen del ánodo de ${r.an === 'H2' ? 'platino con H₂' : r.an} y viajan al cátodo de ${r.cat === 'H2' ? 'platino con H₂' : r.cat}. El voltímetro marca ${num(r.E, 3)} V. El ánodo se disuelve y el cátodo crece; si la fuente empuja corriente al revés con ${util(p.I)} A durante ${util(p.h)} h, se depositan ${num(r.m, 2)} g.`,
    ojo: 'El potencial estándar no se multiplica por los coeficientes: al balancear 2 Ag⁺ + Cu → 2 Ag + Cu²⁺, E° sigue siendo 0,80 − 0,34 V. Lo que sí escala con los coeficientes es ΔG = −nFE.',
    modelo: (r, p) => [
      { t: 'Potencial estándar de la celda', f: '<i>E</i>° = <i>E</i>°<sub>cátodo</sub> − <i>E</i>°<sub>ánodo</sub>', s: `${num(r.Xc.E, 4)} − (${num(r.Xa.E, 4)}) = <b>${num(r.concentracion ? 0 : r.E0, 4)} V</b>` },
      { t: 'Ecuación de Nernst', f: '<i>E</i> = <i>E</i>° − (2,303·<i>RT</i> ÷ <i>nF</i>)·log <i>Q</i>', s: `${num(r.concentracion ? 0 : r.E0, 4)} − (${num(r.k, 5)} ÷ ${r.n})·log(${util(r.Q)}) = <b>${num(r.E, 4)} V</b>` },
      { t: 'Energía libre y constante de equilibrio', f: 'Δ<i>G</i> = −<i>nFE</i>;   ln <i>K</i> = <i>nFE</i>° ÷ <i>RT</i>', s: `−${r.n} × 96 485 × ${num(r.E, 4)} = <b>${num(r.dG, 1)} kJ</b>` },
      { t: 'Leyes de Faraday', f: '<i>m</i> = <i>I</i>·<i>t</i>·<i>M</i> ÷ (<i>n</i><i>F</i>)', s: `${util(p.I)} × ${num(r.s, 0)} × ${num(r.M, 3)} ÷ (${r.Xc.n} × 96 485) = <b>${num(r.m, 3)} g</b>` },
    ],
    grafica(r, p) {
      const e0 = r.concentracion ? 0 : r.E0, pts = []; for (let x = -8; x <= 8; x += 0.25) pts.push([x, e0 - (r.k / r.n) * x]);
      const tt = []; for (let i = 0; i <= 40; i++) { const h = (p.h * 2 * i) / 40; tt.push([h, Q.electrolisis(p.I, h * 3600, r.M, r.Xc.n)]); }
      return [
        { titulo: `El voltaje baja ${num((r.k / r.n) * 1000, 1)} mV por cada factor de 10 en Q`, ejeX: { et: 'log₁₀ Q', min: -8, max: 8 }, ejeY: { et: 'Voltaje de la celda', un: 'V' }, series: [{ nombre: 'Nernst', color: 1, puntos: pts }], refs: [{ y: e0, et: 'E°', izq: 1 }, { y: 0, et: 'equilibrio: la pila está agotada', izq: 1 }], puntos: [{ x: Math.max(-8, Math.min(8, r.lgQ)), y: r.E, et: `${num(r.E, 3)} V` }] },
        { titulo: `La masa depositada crece en línea recta con el tiempo (${num(r.m / p.h, 3)} g por hora a ${util(p.I)} A)`, ejeX: { et: 'Tiempo', un: 'h', min: 0, max: p.h * 2 }, ejeY: { et: r.cat === 'H2' ? 'Hidrógeno' : `${r.cat} depositado`, un: 'g', min: 0 }, series: [{ nombre: 'Faraday', color: 5, puntos: tt }], puntos: [{ x: p.h, y: r.m, et: `${num(r.m, 2)} g` }] },
      ];
    },
    niveles: 3,
    reto(z) {
      const pares = Object.keys(E).filter((k) => !['Li', 'K', 'Ca', 'Na'].includes(k));
      if (z.nivel === 1) { let a = z.de(pares), b = z.de(pares); while (b === a) b = z.de(pares); const e = Math.abs(E[a].E - E[b].E); return { q: `¿Cuál es el potencial estándar de una pila formada por los pares ${ion(a)}/${a === 'H2' ? 'H₂' : a} (${num(E[a].E, 3)} V) y ${ion(b)}/${b === 'H2' ? 'H₂' : b} (${num(E[b].E, 3)} V)?`, r: e, un: 'V', abs: 0.001, e: `El de mayor potencial es el cátodo: E° = ${num(Math.max(E[a].E, E[b].E), 3)} − (${num(Math.min(E[a].E, E[b].E), 3)}) = ${num(e, 3)} V.` }; }
      if (z.nivel === 2) { const ca = z.de([1, 0.5, 0.1, 0.01]), cb = z.de([1, 0.5, 0.1, 0.01, 0.001]), x = Q.celda('Zn', ca, 'Cu', cb); return { q: `Calcula el voltaje a 25 °C de Zn | Zn²⁺ (${util(ca)} M) ‖ Cu²⁺ (${util(cb)} M) | Cu, con E° = 1,1037 V.`, r: x.E, un: 'V', abs: 0.002, e: `Q = [Zn²⁺]/[Cu²⁺] = ${util(x.Q)}; E = 1,1037 − (0,05916/2)·log Q = ${num(x.E, 4)} V.` }; }
      const k = z.de(['Cu', 'Ag', 'Ni', 'Zn']), I = z.paso(0.5, 10, 0.5), h = z.paso(0.5, 5, 0.5), m = Q.electrolisis(I, h * 3600, D.ELEM[k].masa, E[k].n); return { q: `¿Cuántos gramos de ${D.ELEM[k].nombre} se depositan con ${num(I, 1)} A durante ${num(h, 1)} h a partir de ${ion(k)}?`, r: m, un: 'g', e: `m = I·t·M ÷ (nF) = ${num(I, 1)} × ${num(h * 3600, 0)} × ${num(D.ELEM[k].masa, 3)} ÷ (${E[k].n} × 96 485) = ${num(m, 3)} g.` };
    },
    teoria: [
      { t: 'Celdas galvánicas', p: ['Si un metal se sumerge en la disolución de un ion más oxidante, la reacción ocurre en contacto directo y la energía se pierde como calor. Separando las semirreacciones en dos compartimentos unidos por un cable y un puente salino, los electrones hacen trabajo eléctrico al pasar por el circuito. El ánodo es donde ocurre la oxidación (polo negativo en una pila) y el cátodo donde ocurre la reducción.'] },
      { t: 'Potenciales estándar', p: ['No se puede medir el potencial de un electrodo solo: se mide frente al electrodo estándar de hidrógeno, al que se le asigna 0 V. La tabla de potenciales de reducción ordena las especies por su poder oxidante; el voltaje de una pila en condiciones estándar es la diferencia entre el potencial del cátodo y el del ánodo.'], ec: '<i>E</i>°<sub>celda</sub> = <i>E</i>°<sub>cátodo</sub> − <i>E</i>°<sub>ánodo</sub>' },
      { t: 'Ecuación de Nernst y equilibrio', p: ['Fuera de las condiciones estándar, el voltaje depende de las actividades a través del cociente de reacción. Cuando la pila se descarga, Q aumenta hasta igualar a K y el voltaje llega a cero. La relación ΔG = −nFE une la electroquímica con la termodinámica: E° grande significa K enorme.'], ec: '<i>E</i> = <i>E</i>° − (<i>RT</i>/<i>nF</i>)·ln <i>Q</i>;   <i>E</i>° = (<i>RT</i>/<i>nF</i>)·ln <i>K</i>' },
      { t: 'Electrólisis y leyes de Faraday', p: ['Con una fuente externa que supere el voltaje de la pila (más los sobrepotenciales), la reacción se fuerza al revés. La masa transformada en un electrodo es proporcional a la carga que circula: un mol de electrones lleva 96 485 C. Así se refinan el cobre y el aluminio, se cromean piezas y se produce cloro e hipoclorito en sitio para desinfectar agua.'], ec: '<i>m</i> = <i>Q</i>·<i>M</i> ÷ (<i>n</i>·<i>F</i>),   <i>Q</i> = <i>I</i>·<i>t</i>' },
      { t: 'Corrosión de tuberías', p: ['Dos metales distintos en contacto dentro del agua forman una pila: el menos noble (de potencial más bajo) se corroe. Por eso se evita unir hierro y cobre sin un aislante, y por eso un ánodo de sacrificio de magnesio o cinc protege tanques y tuberías de acero enterradas: se oxida él en lugar del hierro.'] },
    ],
    supuestos: ['Actividades iguales a las concentraciones (disoluciones diluidas); a concentraciones altas el voltaje real difiere unos milivoltios.', 'Sin sobrepotenciales ni resistencia interna: el voltaje es el de circuito abierto y la electrólisis tiene eficiencia de corriente del 100 %.', 'Los potenciales estándar son de 25 °C (CRC Handbook); la temperatura solo entra en el factor RT/nF de Nernst.', 'Los metales alcalinos y alcalinotérreos reaccionan con el agua: se incluyen para comparar potenciales, no como electrodos acuosos reales.'],
    preguntas: ['¿Por qué una pila de Daniell da más voltaje si se diluye la disolución de Zn²⁺ y menos si se diluye la de Cu²⁺?', 'En la celda de concentración de cobre, ¿cuál electrodo se disuelve y cuándo deja de funcionar?', '¿Cuánta carga hace falta para producir 1 kg de cloro por electrólisis de salmuera?', 'Explica con potenciales por qué el cinc del acero galvanizado lo protege aunque tenga rayones.'],
    fuentes: ['chang', 'brown', 'bard', 'bardFaulkner', 'crc'],
    escena: {
      cam: { az: 0.05, pol: 1.15, dist: 13, y: 2.2, ancho: 9 },
      crear(T3, g) {
        const o = { T: T3, g, e: [] }; o.va = T3.vaso({ r: 1.15, h: 2.4 }); o.vb = T3.vaso({ r: 1.15, h: 2.4 }); o.va.g.position.x = -2.6; o.vb.g.position.x = 2.6; g.add(o.va.g, o.vb.g);
        o.ea = T3.caja(0.5, 3, 0.12, '#9EA7B8', { met: 0.7, rug: 0.35, propio: true }); o.eb = T3.caja(0.5, 3, 0.12, '#C8743C', { met: 0.7, rug: 0.35, propio: true }); o.ea.position.set(-2.6, 1.9, 0); o.eb.position.set(2.6, 1.9, 0); g.add(o.ea, o.eb);
        const pv = '#F2F5F6'; [[[-1.7, 1.2, 0], [-1.7, 2.9, 0]], [[-1.7, 2.9, 0], [1.7, 2.9, 0]], [[1.7, 2.9, 0], [1.7, 1.2, 0]]].forEach(([a, b]) => g.add(T3.barra(a, b, 0.16, pv, { op: 0.55 })));
        o.ruta = [[-2.6, 3.4, 0], [-2.6, 4.6, 0], [2.6, 4.6, 0], [2.6, 3.4, 0]]; for (let i = 0; i < 3; i++) g.add(T3.barra(o.ruta[i], o.ruta[i + 1], 0.04, '#E1A23B', { met: 0.5 }));
        const vm = T3.caja(1.4, 0.8, 0.3, '#183F4D', { rug: 0.6 }); vm.position.set(0, 4.6, 0); g.add(vm); o.et = T3.etiqueta('1,10 V', { alto: 0.42 }); o.et.position.set(0, 4.62, 0.3); g.add(o.et);
        for (let i = 0; i < 9; i++) { const s = T3.esfera(0.08, '#F2CF3B', { emis: 0.7 }); g.add(s); o.e.push(s); } return o;
      },
      actualizar(o, r, p) {
        const aIsAn = r.anA, ca = E[p.a].color || '#DCEFF5', cb = E[p.b].color || '#DCEFF5';
        o.va.tinte(ca, 0.18 + 0.4 * Math.min(1, Math.log10(p.ca * 1e6) / 6.3)); o.vb.tinte(cb, 0.18 + 0.4 * Math.min(1, Math.log10(p.cb * 1e6) / 6.3));
        o.ea.material.color.copy(o.T.col(METAL[p.a])); o.eb.material.color.copy(o.T.col(METAL[p.b])); o.dir = aIsAn ? 1 : -1; o.vel = Math.min(1.2, 0.25 + r.E * 0.6); o.et.texto(`${num(r.E, 3)} V`);
      },
      animar(o, t) {
        const L = [0, 1.2, 5.2, 1.2], tot = 7.6; o.e.forEach((s, i) => { let d = ((t * (o.vel || 0.5) * 1.6 + (i * tot) / o.e.length) % tot); if (o.dir < 0) d = tot - d; let k = 0; while (k < 3 && d > L[k + 1]) { d -= L[k + 1]; k++; } const a = o.ruta[k], b = o.ruta[Math.min(3, k + 1)], f = Math.min(1, d / (L[k + 1] || 1)); s.position.set(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, 0.1); });
      },
    },
  });
})();
