/* Unidad 1. Propiedades periódicas: carga nuclear efectiva, energía de ionización, afinidad electrónica, radio y electronegatividad. */
(function () {
  const { motor: Q, datos: D, formato: F } = QUIM, { num, util } = F, E = D.POR_Z;
  const PROP = {
    ie1: { n: 'Primera energía de ionización', un: 'eV', v: (e) => e.ie1, d: 2 }, ie2: { n: 'Segunda energía de ionización', un: 'eV', v: (e) => e.ie2, d: 2 },
    ea: { n: 'Afinidad electrónica', un: 'eV', v: (e) => (typeof e.ea === 'number' ? e.ea : e.ea === '<' ? 0 : null), d: 2 }, rcov: { n: 'Radio covalente', un: 'pm', v: (e) => e.rcov, d: 0 },
    en: { n: 'Electronegatividad de Pauling', un: '', v: (e) => e.en, d: 2 }, zef: { n: 'Carga nuclear efectiva del electrón de valencia', un: '', v: (e) => Q.slater(e.Z, Q.subcapaValencia(e.Z)).zef, d: 2 },
  };
  const NOBLES = [2, 10, 18, 36, 54, 86], nEst = { 1: 1, 2: 2, 3: 3, 4: 3.7, 5: 4, 6: 4.2 }; // número cuántico efectivo de Slater
  const posicion = (e) => (e.grupo ? [e.grupo, e.periodo] : [e.Z - 58 + 4, 8.4]); // lantánidos en una fila aparte
  const simbolo = (t) => { const s = String(t || '').trim(); const k = s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(); return D.ELEM[k] && D.ELEM[k].Z <= 86 ? D.ELEM[k] : null; };
  function anomalia(e) {
    const a = E[e.Z - 1]; if (!a || a.periodo !== e.periodo || e.ie1 >= a.ie1) return null;
    const c = Q.configuracion(e.Z), ult = c[c.length - 1][0], nP = (c.find(([s]) => s === ult) || [0, 0])[1];
    if (ult.endsWith('p') && nP === 1) return `La energía de ionización del ${e.s} es menor que la del ${a.s}: su electrón más externo entra en una subcapa p nueva, más alejada y apantallada por los electrones s.`;
    if (ult.endsWith('p') && nP === 4) return `La energía de ionización del ${e.s} es menor que la del ${a.s}: en p⁴ un orbital tiene dos electrones y su repulsión facilita quitar uno.`;
    return `La energía de ionización del ${e.s} es menor que la del ${a.s}, contra la tendencia del período.`;
  }
  QUIM.modulo({
    id: 'periodica', sim: 'Zₑ', grupo: 'general', unidad: 'U1', orden: 1.4, corto: 'Propiedades periódicas', titulo: 'Propiedades periódicas y carga nuclear efectiva',
    claves: 'tabla periódica slater apantallamiento radio atómico energía de ionización afinidad electrónica electronegatividad pauling grupo periodo',
    idea: 'Las tendencias de la tabla periódica salen de dos números: la carga nuclear efectiva Z<sub>ef</sub> que siente el electrón de valencia y el número cuántico principal de su capa.',
    controles: [
      { id: 'el', et: 'Elemento (símbolo, hasta el Rn)', tipo: 'texto', ini: 'O', ayuda: 'Por ejemplo Na, Fe, Br o Cs.' },
      { id: 'prop', et: 'Propiedad que se grafica y se ve en la tabla', tipo: 'lista', ini: 'ie1', ops: Object.entries(PROP).map(([k, v]) => [k, v.n]) },
    ],
    escenarios: [['Oxígeno: anomalía de la ionización', { el: 'O', prop: 'ie1' }], ['Sodio: Z<sub>ef</sub> baja', { el: 'Na', prop: 'zef' }], ['Hierro: 4s frente a 3d', { el: 'Fe', prop: 'zef' }], ['Flúor: la mayor electronegatividad', { el: 'F', prop: 'en' }], ['Cesio: el átomo más grande', { el: 'Cs', prop: 'rcov' }], ['Cloro: afinidad electrónica', { el: 'Cl', prop: 'ea' }]],
    calcular(p) {
      const e = simbolo(p.el); if (!e) throw new Error('Escribe el símbolo de un elemento del H al Rn, por ejemplo Na o Fe.');
      const cfg = Q.configuracion(e.Z), sub = Q.subcapaValencia(e.Z), sl = Q.slater(e.Z, sub), d3 = cfg.some(([s]) => s.endsWith('d')) ? cfg.filter(([s]) => s.endsWith('d')).pop()[0] : null;
      const sld = d3 && e.bloque === 'd' ? Q.slater(e.Z, d3) : null, n = Number(sub[0]), est = (13.6 * sl.zef * sl.zef) / nEst[n] ** 2, P = PROP[p.prop];
      const serie = E.slice(1, 87).map((x) => [x.Z, P.v(x)]).filter(([, v]) => v !== null && v !== undefined), per = E.slice(1, 87).filter((x) => x.periodo === e.periodo && x.grupo);
      return { e, cfg, sub, sl, sld, d3, n, est, P, serie, per, salto: e.ie2 ? e.ie2 / e.ie1 : null, anom: anomalia(e), valor: P.v(e) };
    },
    resultados: (r) => [
      [`Z<sub>ef</sub> del electrón ${r.sub}`, r.sl.zef, '', { principal: 1, d: 2, nota: `Z = ${r.e.Z}, apantallamiento σ = ${num(r.sl.sigma, 2)}` }], ['Primera energía de ionización', r.e.ie1, 'eV', { principal: 1, d: 3 }],
      ['Configuración electrónica', Q.textoConfig(r.cfg), ''], ...(r.sld ? [[`Z<sub>ef</sub> de un electrón ${r.d3}`, r.sld.zef, '', { d: 2, nota: 'los d apantallan poco a los 4s, pero los 4s no apantallan a los 3d' }]] : []),
      ['Energía de ionización en kJ/mol', r.e.ie1 * 96.4853, 'kJ/mol', { d: 0 }], ...(r.e.ie2 ? [['Segunda energía de ionización', r.e.ie2, 'eV', { d: 2, nota: `IE₂/IE₁ = ${num(r.salto, 2)}` }]] : []),
      ['Estimación con Slater: 13,6·Z<sub>ef</sub>²/n*²', r.est, 'eV', { d: 2, nota: `n* = ${num(nEst[r.n], 1)}; es solo una aproximación gruesa` }],
      ['Afinidad electrónica', typeof r.e.ea === 'number' ? num(r.e.ea, 3) + ' eV' : r.e.ea === '<' ? 'el anión no es estable' : 'sin dato', ''],
      ['Radio covalente (enlace simple)', r.e.rcov, 'pm', { d: 0 }], ['Electronegatividad de Pauling', r.e.en === null ? 'sin valor (gas noble)' : num(r.e.en, 2), ''], ['Bloque, grupo y período', `${r.e.bloque}, ${r.e.grupo ? 'grupo ' + r.e.grupo : 'lantánido'}, período ${r.e.periodo}`, ''],
    ],
    revision: (r) => [
      ...(r.anom ? [{ ok: null, t: r.anom }] : []),
      ...(r.salto && r.salto > 4 ? [{ ok: null, t: `IE₂ es ${num(r.salto, 1)} veces IE₁: el segundo electrón saldría de una capa interna, con configuración de gas noble.` }] : []),
      { ok: null, t: r.e.bloque === 'd' ? `En los metales de transición Z<sub>ef</sub> del 4s casi no crece a lo largo del período, porque cada protón nuevo lo compensa un electrón d interno: por eso sus radios e ionizaciones cambian poco.` : `A lo largo de un período Z<sub>ef</sub> sube unas 0,65 unidades por elemento; en un grupo casi no cambia, pero n crece y el electrón queda más lejos.` },
    ],
    viendo: (r) => `Cada barra es un elemento y su altura es ${r.P.n.toLowerCase()}${r.P.un ? ` (${r.P.un})` : ''}. El ${r.e.nombre} está resaltado${r.valor === null ? ' (no tiene dato de esta propiedad)' : `: ${num(r.valor, r.P.d)}${r.P.un ? ' ' + r.P.un : ''}`}. Las filas son los períodos y las columnas los grupos; los lantánidos van en la fila de abajo.`,
    ojo: 'Más electrones no significa átomo más grande: a lo largo de un período el radio baja, porque los electrones nuevos entran en la misma capa y apantallan poco, mientras la carga nuclear sube una unidad cada vez.',
    modelo: (r) => [
      { t: 'Carga nuclear efectiva (Slater, 1930)', f: '<i>Z</i><sub>ef</sub> = <i>Z</i> − σ', s: `σ = 0,35·(mismo grupo) + 0,85·(capa n − 1) + 1,00·(capas más internas) = ${num(r.sl.sigma, 2)}; <i>Z</i><sub>ef</sub> = ${r.e.Z} − ${num(r.sl.sigma, 2)} = <b>${num(r.sl.zef, 2)}</b>` },
      { t: 'Energía del electrón con la carga efectiva', f: '<i>E</i> ≈ −13,6 eV·<i>Z</i><sub>ef</sub>² ÷ <i>n</i>*²', s: `13,6 × ${num(r.sl.zef, 2)}² ÷ ${num(nEst[r.n], 1)}² = ${num(r.est, 2)} eV, frente a ${num(r.e.ie1, 2)} eV medidos` },
      { t: 'Electronegatividad de Pauling', f: 'Δχ = |χ<sub>A</sub> − χ<sub>B</sub>| = 0,102·√(<i>D</i><sub>AB</sub> − √(<i>D</i><sub>AA</sub><i>D</i><sub>BB</sub>))', s: 'D en kJ/mol: el exceso de energía del enlace A–B sobre el promedio de A–A y B–B mide su carácter iónico.' },
    ],
    grafica(r) {
      const se = [{ nombre: r.P.n, color: 1, puntos: r.serie }], v = r.valor;
      return [
        { titulo: `${r.P.n} del H al Rn: ${r.P.un === 'pm' ? 'máximos en los alcalinos' : r.P.n.startsWith('Primera') ? 'máximos en los gases nobles' : 'patrón que se repite en cada período'}`, ejeX: { et: 'Número atómico Z', min: 1, max: 86 }, ejeY: { et: r.P.n, un: r.P.un, min: 0 }, series: se, refs: NOBLES.map((z, i) => ({ x: z, et: E[z].s, fila: i % 2 })), puntos: v === null ? [] : [{ x: r.e.Z, y: v, et: r.e.s }] },
        { tipo: 'barras', titulo: `${r.P.n} en el período ${r.e.periodo}`, cats: r.per.map((x) => x.s), ejeY: { et: r.P.n, un: r.P.un, min: 0 }, series: [{ nombre: r.P.n, color: 1, valores: r.per.map((x) => r.P.v(x) ?? 0) }], destacar: r.per.findIndex((x) => x.Z === r.e.Z) },
      ];
    },
    niveles: 3,
    reto(z) {
      if (z.nivel === 1) { const Z = z.de([3, 5, 6, 7, 8, 9, 11, 12, 13, 15, 16, 17]), sub = Q.subcapaValencia(Z), s = Q.slater(Z, sub); return { q: `Con las reglas de Slater, ¿cuánto vale Z<sub>ef</sub> para un electrón ${sub} del ${E[Z].nombre} (${E[Z].s})?`, r: s.zef, un: '', abs: 0.01, e: `${Q.textoConfig(Q.configuracion(Z))}: σ = ${num(s.sigma, 2)}, así que Z<sub>ef</sub> = ${Z} − ${num(s.sigma, 2)} = ${num(s.zef, 2)}.` }; }
      if (z.nivel === 2) { const Z = z.de([19, 20, 21, 25, 26, 29, 30, 31, 35]), s = Q.slater(Z, '4s'); return { q: `¿Cuánto vale Z<sub>ef</sub> para un electrón 4s del ${E[Z].nombre} (${E[Z].s}) con las reglas de Slater?`, r: s.zef, un: '', abs: 0.01, e: `Los electrones de la capa 3 (incluidos los 3d) apantallan 0,85 cada uno y los de las capas 1 y 2, 1,00: σ = ${num(s.sigma, 2)} y Z<sub>ef</sub> = ${num(s.zef, 2)}.` }; }
      const a = z.de(['C', 'N', 'O', 'Si', 'P', 'S']), b = z.de(['H', 'F', 'Cl', 'Br', 'I']), L = D.ELEM[a].rcov + D.ELEM[b].rcov; return { q: `Estima la longitud del enlace simple ${a}–${b} con los radios covalentes de Pyykkö (${a}: ${D.ELEM[a].rcov} pm; ${b}: ${D.ELEM[b].rcov} pm).`, r: L, un: 'pm', abs: 0.5, e: `d ≈ r(${a}) + r(${b}) = ${D.ELEM[a].rcov} + ${D.ELEM[b].rcov} = ${L} pm. La diferencia de electronegatividad acorta un poco el enlace real.` };
    },
    teoria: [
      { t: 'Apantallamiento y carga nuclear efectiva', p: ['En un átomo con varios electrones, cada electrón siente la atracción del núcleo disminuida por la repulsión de los demás. Slater resumió ese efecto en reglas empíricas: los electrones del mismo grupo apantallan 0,35, los de la capa n − 1 apantallan 0,85 a un electrón s o p, y los más internos apantallan por completo. Los electrones d y f apantallan poco porque sus orbitales penetran poco hacia el núcleo.'], ec: '<i>Z</i><sub>ef</sub> = <i>Z</i> − σ' },
      { t: 'Energía de ionización', p: ['Es la energía mínima para arrancar un electrón de un átomo gaseoso en su estado fundamental. Crece a lo largo de un período porque Z<sub>ef</sub> aumenta y baja en un grupo porque el electrón está en una capa de n mayor. Las excepciones del período 2 y 3 (B < Be, O < N) muestran la estructura en subcapas: el electrón p nuevo está más apantallado, y el cuarto electrón p comparte orbital.'], ec: 'X(g) → X⁺(g) + e⁻    Δ<i>H</i> ≈ <i>IE</i>' },
      { t: 'Afinidad electrónica', p: ['Es la energía liberada al agregar un electrón al átomo gaseoso. Los halógenos tienen las mayores porque completan su capa p; los gases nobles, el berilio, el magnesio y el nitrógeno forman aniones inestables (afinidad negativa), porque el electrón tendría que entrar en una subcapa nueva o en un orbital ya ocupado.'] },
      { t: 'Radio atómico y electronegatividad', p: ['El radio covalente es la mitad de la distancia entre dos átomos iguales unidos por un enlace simple; la tabla de Pyykkö y Atsumi (2009) da radios coherentes para los 118 elementos. La electronegatividad mide la tendencia de un átomo enlazado a atraer el par compartido: Pauling la dedujo del exceso de energía de los enlaces polares, y sigue las mismas tendencias que Z<sub>ef</sub> ÷ r.'] },
    ],
    supuestos: ['Las reglas de Slater son empíricas: sirven para tendencias, no para calcular energías con exactitud (la estimación 13,6·Z<sub>ef</sub>²/n*² puede fallar por un factor de 1,5).', 'Los valores medidos (energías de ionización del NIST, radios de Pyykkö, afinidades) vienen de la biblioteca mendeleev; los lantánidos sin dato de afinidad aparecen en cero.', 'La afinidad electrónica de los aniones inestables se grafica como cero.', 'Se usa la configuración del estado fundamental con las excepciones conocidas (Cr, Cu, Mo, Ag, Au…).'],
    preguntas: [
      ['¿Por qué la energía de ionización del Ga es casi igual a la del Al, a pesar de tener 18 protones más?', 'Entre los dos se llenó la subcapa 3d, que apantalla mal: el electrón 4p del galio siente más carga efectiva. Eso compensa que esté en una capa más lejana, y quedan 6,00 eV frente a 5,99 eV.'],
      ['Explica con Z<sub>ef</sub> por qué un metal de transición pierde primero los electrones 4s y no los 3d.', 'Con las reglas de Slater, en el hierro Z<sub>ef</sub> vale 3,75 para el 4s y 6,25 para el 3d. El 4s siente menos carga y está más lejos, así que sale primero. El orden de llenado no es el de salida.'],
      ['¿Qué relación hay entre el salto IE₂/IE₁ y el número de electrones de valencia?', 'El salto grande aparece al arrancar el primer electrón de una capa interna. En el sodio IE₂/IE₁ = 47,3/5,1 = 9,2: solo tiene uno de valencia. En el magnesio la razón es 2,0 y el salto llega con el tercero.'],
      ['¿Por qué el radio del Cs es mayor que el del Rb si su Z<sub>ef</sub> es parecida?', 'Con Slater los dos tienen Z<sub>ef</sub> = 2,2, pero el electrón externo del Cs está en n = 6 y el del Rb en n = 5. A igual carga efectiva, el orbital de mayor n es más grande: 232 pm frente a 210 pm.'],
    ],
    quiz: [
      ['De izquierda a derecha en un periodo, el radio atómico disminuye porque', ['crece la carga nuclear efectiva sobre la misma capa', 'se pierden electrones de valencia uno por uno', 'aumenta el número de capas ocupadas', 'los neutrones atraen cada vez más a los electrones'], 'Cada elemento suma un protón y un electrón de la misma capa, que apantalla poco: la nube se contrae.'],
      ['¿Cuál tiene la mayor primera energía de ionización?', ['N', 'O', 'C', 'B'], 'N: 14,5 eV; O: 13,6. En el oxígeno ya hay dos electrones en un mismo orbital 2p: se repelen y uno sale con menos energía.'],
      ['¿Cuál de estos iones es el más pequeño?', ['Al³⁺', 'Na⁺', 'Mg²⁺', 'F⁻'], 'Los cuatro tienen 10 electrones. El aluminio tiene 13 protones y los atrae más.'],
      ['Las energías de ionización de un elemento son 6,0; 18,8; 28,4 y 120 eV. Está en el grupo', ['13', '1', '2', '14'], 'El salto aparece al quitar el cuarto electrón: tiene tres de valencia. Es el aluminio.'],
      ['La electronegatividad mide', ['cuánto atrae un átomo los electrones de un enlace', 'la energía para quitarle un electrón a un átomo aislado', 'la energía que libera un átomo aislado al ganar un electrón', 'la carga del ion más estable del elemento'], 'Es una propiedad del átomo dentro de un enlace. Las de los átomos aislados son la energía de ionización y la afinidad electrónica.'],
    ],
    resuelto: () => { const a = Q.slater(17, '3p'), b = Q.slater(11, '3s'); return { q: 'Con las reglas de Slater, calcula la carga nuclear efectiva para un electrón 3p del cloro (Z = 17) y compárala con la del electrón 3s del sodio.', pasos: [
      ['Agrupar la configuración', '', 'Cl: (1s²) (2s² 2p⁶) (3s² 3p⁵)'], ['Sumar el apantallamiento', 'Los otros 6 electrones del mismo grupo aportan 0,35; los 8 de la capa anterior, 0,85; los 2 de más adentro, 1,00.', `<i>σ</i> = 6 × 0,35 + 8 × 0,85 + 2 × 1,00 = ${num(a.sigma, 2)}`], ['Restar', '', `<i>Z</i><sub>ef</sub> = 17 − ${num(a.sigma, 2)} = ${num(a.zef, 2)}`], ['Repetir con el sodio', '(1s²) (2s² 2p⁶) (3s¹): nadie más en su grupo.', `<i>σ</i> = 8 × 0,85 + 2 × 1,00 = ${num(b.sigma, 2)};   <i>Z</i><sub>ef</sub> = ${num(b.zef, 2)}`],
    ], r: `Cl: ${num(a.zef, 1)}; Na: ${num(b.zef, 1)}. En la misma capa, el cloro atrae casi tres veces más: por eso es más pequeño, cuesta más ionizarlo y gana un electrón en lugar de perderlo.` }; },
    fuentes: ['slater', 'nist', 'pyykko', 'mendeleev', 'brown', 'chang', 'pauling'],
    escena: {
      cam: { az: 0.12, pol: 0.86, dist: 24, y: 0.6, ancho: 20.4 }, mesa: 17, piso: -0.12,
      crear(T3, g) {
        const o = { T: T3, g, b: [] }, base = T3.placa(19.4, 0.12, 10.2, '#16333D', { rug: 0.6, radio: 0.2 }); base.position.set(-0.05, -0.06, 0.55); g.add(base);
        // Una sola textura con los 86 símbolos; la cara de arriba de cada barra toma su recuadro.
        const N = 10, K = 128, c = document.createElement('canvas'); c.width = c.height = N * K; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.textAlign = 'center'; x.fillStyle = '#0B2A35';
        for (let z = 1; z <= 86; z++) { const u = (z - 1) % N, v = Math.floor((z - 1) / N); x.font = '700 58px Archivo, "Segoe UI", sans-serif'; x.fillText(E[z].s, (u + 0.5) * K, (v + 0.66) * K); x.font = '600 24px Archivo, "Segoe UI", sans-serif'; x.fillText(String(z), (u + 0.5) * K, (v + 0.24) * K); }
        const tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 8;
        for (let z = 1; z <= 86; z++) { const e = E[z], [cc, f] = posicion(e), ge = new THREE.BoxGeometry(0.9, 1, 0.9), uv = ge.attributes.uv, u = (z - 1) % N, v = Math.floor((z - 1) / N); for (let i = 0; i < uv.count; i++) { if (i >= 8 && i < 12) uv.setXY(i, (u + uv.getX(i)) / N, 1 - (v + 1 - uv.getY(i)) / N); else uv.setXY(i, (u + 0.03) / N, 1 - (v + 0.03) / N); } const m = new THREE.Mesh(ge, T3.acabado(new THREE.MeshStandardMaterial({ map: tx, roughness: 0.42 }), 'mate')); m.position.set(cc - 9.5, 0.5, f - 4.4); m.userData = { e }; g.add(m); o.b.push(m); }
        o.marca = T3.etiqueta('O', { alto: 0.8, fondo: true }); g.add(o.marca); return o;
      },
      actualizar(o, r) {
        const vals = o.b.map((m) => r.P.v(m.userData.e)), max = Math.max(...vals.filter((v) => v !== null && v !== undefined)), colores = { s: '#E9897E', p: '#EBCF6B', d: '#7CC7BE', f: '#B9A0E6' };
        o.b.forEach((m, i) => { const v = vals[i], h = v === null || v === undefined ? 0.06 : 0.14 + (4.2 * Math.max(0, v)) / max, sel = m.userData.e.Z === r.e.Z; m.userData.h = h; m.material.color.copy(o.T.col(sel ? '#FFFFFF' : colores[m.userData.e.bloque])); m.material.emissive = o.T.col(sel ? '#FFFFFF' : '#000000'); m.material.emissiveIntensity = sel ? 0.25 : 0; });
        const sel = o.b.find((m) => m.userData.e.Z === r.e.Z); o.marca.texto(`${r.e.s}  ${r.valor === null ? 'sin dato' : num(r.valor, r.P.d)}`); o.marca.position.set(sel.position.x, sel.userData.h + 0.9, sel.position.z);
      },
      animar(o, t, dt) { o.b.forEach((m) => { const h = m.userData.h || 0.06, s = m.scale.y + (h - m.scale.y) * Math.min(1, dt * 5); m.scale.y = s; m.position.y = s / 2; }); },
    },
  });
})();
