/* Motor de química del agua, versión 2: titulación de alcalinidad (P y T), nitrógeno amoniacal y nitrificación, diagrama Eh–pH del hierro,
   transferencia de gases y aireación, solubilidad de hidróxidos metálicos, ósmosis inversa e intercambio iónico.
   Se carga después de fisicoquimica.js y agrega sus funciones a QUIM.motor. Las fuentes están en references/api-motor.md de la skill. */
(function (G) {
  'use strict';
  const QUIM = G.QUIM, D = QUIM.datos, Q = QUIM.motor, C = D.CTE;
  const R = C.R, T0 = C.T0, EQ = Q.EQ, lg = Math.log10;
  const err = (t) => { throw new Error(t); };

  // ====================================================================== Alcalinidad: titulación con ácido fuerte (Standard Methods 2320 B)
  /** Titulación de Va mL de muestra (alcalinidad alc en mg/L CaCO₃ y pH) con ácido fuerte N (eq/L), en sistema cerrado: el CO₂ no escapa. */
  function titulacionAlcalinidad({ alc, pH, t = 25, Va = 100, N = 0.02, I = 0 }) {
    if (!(alc > 0)) err('La alcalinidad tiene que ser mayor que cero para titularla.');
    const Ct = Q.carbonoTotal(alc, pH, t, I), aEq = alc / EQ / 1000, vEq = (aEq * Va) / N; // mL de ácido hasta alcalinidad cero
    const pHv = (v) => Q.pHcerrado((((aEq * Va - (N * v)) / (Va + v)) * 1000) * EQ, (Ct * Va) / (Va + v), t, I);
    const hasta = (meta) => (pHv(0) <= meta ? 0 : Q.biseccion((v) => pHv(v) - meta, 0, vEq * 1.6 + 1, 80));
    const vP = hasta(8.3), v45 = hasta(4.5), aMg = (v) => (N * v * 50043.5) / Va; // mg/L como CaCO₃
    return { Ct, vEq, vP, v45, P: aMg(vP), T: aMg(v45), Teq: aMg(vEq), pHeq: pHv(vEq), pHv };
  }
  /** Especies de la alcalinidad a partir de P y T (mg/L CaCO₃) con las relaciones clásicas de Standard Methods 2320 B, tabla 2320:I. */
  function relacionesPT(P, T) {
    if (P <= 1e-9) return { OH: 0, CO3: 0, HCO3: T, caso: 'P = 0' };
    if (P < T / 2 - 1e-9) return { OH: 0, CO3: 2 * P, HCO3: T - 2 * P, caso: 'P < T/2' };
    if (Math.abs(P - T / 2) <= 1e-9) return { OH: 0, CO3: 2 * P, HCO3: 0, caso: 'P = T/2' };
    if (P < T - 1e-9) return { OH: 2 * P - T, CO3: 2 * (T - P), HCO3: 0, caso: 'P > T/2' };
    return { OH: T, CO3: 0, HCO3: 0, caso: 'P = T' };
  }
  /** Las mismas especies, exactas a partir del pH y la alcalinidad (mg/L CaCO₃ cada una). */
  function especiesAlcalinidad(alc, pH, t = 25, I = 0) { const c = Q.carbonato(alc, pH, t, I), oh = 10 ** (pH - Q.pKw(t)) / Q.gamma(1, I, t); return { OH: oh * 1000 * EQ, CO3: 2 * c.CO3 * 1000 * EQ, HCO3: c.HCO3 * 1000 * EQ, Ct: c.Ct, CO2: c.CO2 }; }

  // ====================================================================== Nitrógeno
  /** pKa del NH₄⁺ en función de la temperatura (Emerson et al., 1975): pKa = 0,09018 + 2729,92/T. */
  const pKaAmonio = (t = 25) => 0.09018 + 2729.92 / (t + T0);
  const fraccionNH3 = (pH, t = 25) => 1 / (1 + 10 ** (pKaAmonio(t) - pH));
  // Estequiometría por g de N (Metcalf y Eddy, 2014): nitrificación sin síntesis celular 4,57 g O₂ y 7,14 g CaCO₃; con síntesis 4,25 y 7,07.
  // Desnitrificación: 2,86 g de DQO por g de N-NO₃⁻ y se recuperan 3,57 g CaCO₃.
  const NITRO = { O2: 4.57, alc: 7.14, O2s: 4.25, alcs: 7.07, dqo: 2.86, recupera: 3.57 };
  /** Conversiones entre la especie y su nitrógeno: mg/L de la especie por mg/L de N. */
  const FACTOR_N = { 'NH4^+': 18.038 / 14.007, NH3: 17.031 / 14.007, 'NO2^-': 46.005 / 14.007, 'NO3^-': 62.004 / 14.007 };

  // ====================================================================== Diagrama Eh–pH (Pourbaix) del hierro
  // Fe³⁺ + e⁻ = Fe²⁺, log K = 13,02 y Fe(OH)₃(am) + 3H⁺ = Fe³⁺ + 3H₂O, log *Ks = 4,891 (phreeqc.dat); Fe(OH)₂(s) + 2H⁺ = Fe²⁺ + 2H₂O, log *Ks = 12,9
  // (Stumm y Morgan, 1996); Fe²⁺ + 2e⁻ = Fe(s), E° = −0,447 V (CRC). 25 °C, actividades iguales a las concentraciones.
  const FE = { lk: 13.02, ks3: 4.891, ks2: 12.9, Efe: -0.447 };
  /** Rectas, puntos de corte y regiones del diagrama Eh–pH del sistema Fe–H₂O para un hierro disuelto C (mol/L). E en V frente al EEH. */
  function pourbaixHierro(C = 1e-5, { pH0 = 0, pH1 = 14, E0 = -1.0, E1 = 1.4, pO2 = 1, pH2 = 1 } = {}) {
    const k = Q.nernst(25), lc = lg(C), E3 = k * FE.lk, pa = (FE.ks3 - lc) / 3, pb = (FE.ks2 - lc) / 2;
    const ec = (pH) => k * (FE.ks3 + FE.lk) - 3 * k * pH - k * lc, ee = (pH) => k * (FE.ks3 + FE.lk - FE.ks2) - k * pH, ef = FE.Efe + (k / 2) * lc, eg = (pH) => FE.Efe + (k / 2) * FE.ks2 - k * pH;
    const o2 = (pH) => 1.2291 - k * pH + (k / 4) * lg(pO2), h2 = (pH) => -k * pH - (k / 2) * lg(pH2);
    const regiones = [
      { id: 'Fe3', et: 'Fe³⁺', tono: 'c3', puntos: [[pH0, E3], [pa, E3], [pa, E1], [pH0, E1]], en: [Math.max(pH0 + 0.9, pa / 2), Math.min(E1 - 0.15, E3 + 0.3)] },
      { id: 'FeOH3', et: 'Fe(OH)₃(s)', tono: 'c2', puntos: [[pa, E1], [pa, E3], [pb, ec(pb)], [pH1, ee(pH1)], [pH1, E1]], en: [Math.min(pH1 - 2.2, pa + 5.5), Math.min(E1 - 0.25, ec(pa + 4) + 0.55)] },
      { id: 'Fe2', et: 'Fe²⁺', tono: 'c1', puntos: [[pH0, ef], [pb, ef], [pb, ec(pb)], [pa, E3], [pH0, E3]], en: [Math.min(3, pb / 2), (ef + E3) / 2 + 0.05] },
      { id: 'FeOH2', et: 'Fe(OH)₂(s)', tono: 'c5', puntos: [[pb, ef], [pH1, eg(pH1)], [pH1, ee(pH1)], [pb, ec(pb)]], en: [Math.min(pH1 - 1.1, pb + 2.3), (eg(pb + 2.3) + ee(pb + 2.3)) / 2] },
      { id: 'Fe', et: 'Fe(s)', tono: 'gris', puntos: [[pH0, E0], [pH1, E0], [pH1, eg(pH1)], [pb, ef], [pH0, ef]], en: [4, (E0 + ef) / 2 - 0.05] },
    ];
    const lineas = [
      [[pH0, E3], [pa, E3]], [[pa, E3], [pa, E1]], [[pa, E3], [pb, ec(pb)]], [[pb, ec(pb)], [pH1, ee(pH1)]], [[pb, ef], [pb, ec(pb)]], [[pH0, ef], [pb, ef]], [[pb, ef], [pH1, eg(pH1)]],
    ];
    /** Especie que predomina en el punto (pH, Eh). */
    const predomina = (pH, E) => (pH < pa ? (E > E3 ? 'Fe3' : E > ef ? 'Fe2' : 'Fe') : pH < pb ? (E > ec(pH) ? 'FeOH3' : E > ef ? 'Fe2' : 'Fe') : E > ee(pH) ? 'FeOH3' : E > eg(pH) ? 'FeOH2' : 'Fe');
    /** Hierro(II) disuelto (mol/L) en equilibrio con Fe(OH)₃ amorfo en el punto (pH, Eh). */
    const fe2Equilibrio = (pH, E) => 10 ** ((k * (FE.ks3 + FE.lk) - 3 * k * pH - E) / k);
    return { regiones, lineas, pa, pb, E3, ef, ec, ee, eg, o2, h2, predomina, fe2Equilibrio, k };
  }
  /** Eh frente al EEH a partir del potencial medido con un electrodo de referencia (V): Ag/AgCl con KCl saturado, +0,197 V; calomel saturado, +0,241 V. */
  const REFERENCIAS = { eeh: { n: 'Electrodo estándar de hidrógeno', E: 0 }, agcl: { n: 'Ag/AgCl, KCl saturado', E: 0.197 }, sce: { n: 'Calomel saturado', E: 0.241 } };

  // ====================================================================== Gases disueltos y aireación
  /** Constante de Henry (mol/(L·atm)) del gas g a t °C. */
  const henry = (g, t = 25) => (g === 'CO2' ? 10 ** -Q.constCarbonato(t).pKH : D.HENRY[g].KH * Math.exp(D.HENRY[g].dT * (1 / (t + T0) - 1 / 298.15)));
  /** Presión parcial (atm) del gas en el aire húmedo a t °C y h m sobre el nivel del mar. */
  const presionParcial = (g, t = 25, h = 0) => (D.HENRY[g].aire * (Q.presionAltitud(h) - Q.presionVapor(t))) / 101.325;
  /** Concentración de saturación (mg/L) del gas con presión parcial p (atm). */
  const saturacionGas = (g, t = 25, p = presionParcial(g, t)) => henry(g, t) * p * Q.masaMolar(g) * 1000;
  /** Constante de Henry adimensional H = Cgas/Cagua. */
  const henryAdim = (g, t = 25) => 1 / (henry(g, t) * C.RL * (t + T0));
  /** KLa (1/h) del gas g a partir del KLa del oxígeno a 20 °C: corrección θ = 1,024 y razón de difusividades a la ½ (teoría de penetración). */
  const kLa = (g, kLaO2, t = 20) => kLaO2 * 1.024 ** (t - 20) * Math.sqrt(D.HENRY[g].D / D.HENRY.O2.D);
  /** Transferencia en un tanque de mezcla completa durante h horas. Gases sin reacción: C = Cs − (Cs − C0)·e^(−KLa·t).
      CO₂ y H₂S: solo la forma molecular sale, así que se integra el total con el pH del sistema carbonato (alcalinidad fija). */
  function aireacion({ gas, C0, t = 20, kLaO2 = 2, horas = 4, alc = 100, pH0 = 6.5, h = 0, pasos = 240 }) {
    const K = kLa(gas, kLaO2, t), Cs = saturacionGas(gas, t, presionParcial(gas, t, h)), M = Q.masaMolar(gas), out = [];
    if (gas === 'CO2') {
      let Ct = Q.carbonoTotal(alc, pH0, t); const sat = Cs / M / 1000, dt = horas / pasos, d = (x) => { const p = Q.pHcerrado(alc, x, t); return -K * (x * Q.alfasCarbonato(p, t)[0] - sat); };
      for (let i = 0; i <= pasos; i++) { const p = Q.pHcerrado(alc, Ct, t); out.push({ h: i * dt, C: Ct * Q.alfasCarbonato(p, t)[0] * M * 1000, pH: p, Ct }); if (i < pasos) { const k1 = d(Ct), k2 = d(Ct + (dt * k1) / 2), k3 = d(Ct + (dt * k2) / 2), k4 = d(Ct + dt * k3); Ct += (dt * (k1 + 2 * k2 + 2 * k3 + k4)) / 6; } }
      return { K, Cs, serie: out, pHaire: Q.pHaire(alc, t, D.HENRY.CO2.aire), C0: out[0].C };
    }
    if (gas === 'H2S') { const a0 = 1 / (1 + 10 ** (pH0 - D.HENRY.H2S.pKa)), Ke = K * a0; for (let i = 0; i <= pasos; i++) { const x = (horas * i) / pasos; out.push({ h: x, C: C0 * Math.exp(-Ke * x), total: C0 * Math.exp(-Ke * x) }); } return { K, Ke, a0, Cs: 0, serie: out, C0 }; }
    for (let i = 0; i <= pasos; i++) { const x = (horas * i) / pasos; out.push({ h: x, C: Cs - (Cs - C0) * Math.exp(-K * x) }); }
    return { K, Cs, serie: out, C0 };
  }

  // ====================================================================== Solubilidad de hidróxidos metálicos
  /** Metal disuelto en equilibrio con su hidróxido u óxido (D.METALES) a un pH: libre, cada hidroxocomplejo y total (mol/L). γ = 1; sin complejos polinucleares. */
  function metalTotal(k, pH) {
    const x = D.METALES[k] || err(`No hay datos del metal ${k}.`), lib = 10 ** (x.logKs - x.z * pH), esp = [{ n: 0, c: lib }];
    x.b.forEach((lb, i) => { if (lb !== null) esp.push({ n: i + 1, c: lib * 10 ** (lb + (i + 1) * pH) }); });
    return { libre: lib, especies: esp, total: esp.reduce((a, e) => a + e.c, 0) };
  }
  /** pH de mínima solubilidad (búsqueda de sección dorada entre pH 5 y 14). */
  function pHMinimo(k) { let a = 5, b = 14; const f = (p) => lg(metalTotal(k, p).total), g = (Math.sqrt(5) - 1) / 2; for (let i = 0; i < 80; i++) { const c = b - g * (b - a), d = a + g * (b - a); if (f(c) < f(d)) b = d; else a = c; } const p = (a + b) / 2; return { pH: p, total: metalTotal(k, p).total }; }
  /** Intervalo de pH en el que el metal disuelto queda por debajo de L mg/L; null si nunca. */
  function intervaloBajo(k, L) {
    const x = D.METALES[k], M = D.ELEM[x.el || k].masa, meta = L / 1000 / M, m = pHMinimo(k); if (m.total > meta) return null;
    const f = (p) => lg(metalTotal(k, p).total) - lg(meta), a = f(2) > 0 ? Q.biseccion(f, 2, m.pH, 80) : 2, b = f(14) > 0 ? Q.biseccion(f, m.pH, 14, 80) : 14; return [a, b];
  }

  // ====================================================================== Ósmosis inversa
  /** Coeficiente osmótico del NaCl a 25 °C con el modelo de Pitzer (Pitzer y Mayorga, 1973): m en mol/kg. */
  function phiNaCl(m) { const A = 0.3915, s = Math.sqrt(m); return 1 - (A * s) / (1 + 1.2 * s) + m * (0.0765 + 0.2664 * Math.exp(-2 * s)) + m * m * 0.00127; }
  /** Molalidad de NaCl equivalente a SDT mg/L (densidad aproximada de la disolución de NaCl). */
  const molalidadSDT = (sdt) => { const g = sdt / 1000, rho = 997.05 + 0.694 * g; return g / 58.443 / ((rho - g) / 1000); };
  /** Presión osmótica (bar) de un agua con SDT mg/L tratada como NaCl: π = ν·m·φ·R·T·ρw. */
  const presionOsmoticaSDT = (sdt, t = 25) => { const m = molalidadSDT(sdt); return (2 * m * phiNaCl(m) * 0.0831446 * (t + T0) * Q.densidadAgua(t)) / 1000; };
  /** Un elemento de ósmosis inversa con concentración media logarítmica en el lado de alimentación.
      A: permeabilidad al agua (L/(m²·h·bar)); B: al soluto (L/(m²·h)); CP: polarización por concentración; dP: pérdida de presión (bar). */
  function osmosis({ sdt, t = 25, P, Y, A = 1, B = 0.05, CP = 1.1, dP = 1, eta = 0.8, erd = 0, Qp = 100 }) {
    if (!(Y > 0 && Y < 0.95)) err('La recuperación tiene que estar entre 1 % y 95 %.');
    if (sdt / (1 - Y) > 250000) err('Con esta recuperación el concentrado pasaría de 250 g/L de sal y precipitaría en la membrana: baja la recuperación.');
    const Cm = sdt * (Math.log(1 / (1 - Y)) / Y) * CP, pm = presionOsmoticaSDT(Cm, t), NDP0 = P - dP / 2 - pm;
    // Permeado: Cp = B·Cm/(Jw + B). Jw = A·(NDP₀ + π(Cp)) tiene una sola raíz (el lado derecho baja con Jw): se busca por bisección.
    let Jw = 0, Cp = Cm;
    if (NDP0 > 0) { Jw = Q.biseccion((J) => J - A * (NDP0 + presionOsmoticaSDT((B * Cm) / (J + B), t)), 0, A * (NDP0 + presionOsmoticaSDT(Cm, t)) + 1, 80); Cp = (B * Cm) / (Jw + B); }
    if (!(Jw > 0)) Cp = sdt; // sin flujo no hay permeado: el concentrado sale igual que la alimentación
    const rech = Jw > 0 ? 1 - Cp / sdt : 0, Cc = Jw > 0 ? (sdt - Y * Cp) / (1 - Y) : sdt, area = Jw > 0 ? (Qp * 1000) / 24 / Jw : Infinity, pf = presionOsmoticaSDT(sdt, t), pc = presionOsmoticaSDT(Cc, t);
    const sec = ((P / eta - erd * (P - dP) * (1 - Y)) / Y) * (1e5 / 3.6e6), min = (pf * (Math.log(1 / (1 - Y)) / Y) * 1e5) / 3.6e6;
    return { Cm, pm, pf, pc, NDP: NDP0 + presionOsmoticaSDT(Cp, t), Jw, Cp, rech, Cc, area, sec, min, funciona: Jw > 0 && P > pc + dP };
  }
  /** Energía mínima (kWh/m³ de permeado) para recuperar la fracción Y de un agua con presión osmótica π (bar), sin pérdidas (Elimelech y Phillip, 2011). */
  const energiaMinima = (pi, Y) => (pi * (Y > 1e-9 ? Math.log(1 / (1 - Y)) / Y : 1) * 1e5) / 3.6e6;

  // ====================================================================== Intercambio iónico (ablandamiento con resina catiónica fuerte en forma Na⁺)
  /** Capacidad de operación (eq/L de resina) según la dosis de sal (g NaCl/L de resina). Curva típica de fabricante, ilustrativa. */
  const capacidadOperacion = (dosis) => 1.6 * (1 - Math.exp(-dosis / 90));
  /** Ciclo de ablandamiento: dureza en mg/L CaCO₃, caudal en m³/h, resina en L, dosis de sal en g/L de resina. */
  function intercambio({ dureza, Q: caudal, Vr, dosis = 120, cap }) {
    if (!(dureza > 0)) err('Sin dureza no hay nada que intercambiar.');
    const qo = cap ?? capacidadOperacion(dosis), meq = dureza / 50.0435, BV = (qo * 1000) / meq, Vagua = (BV * Vr) / 1000, horas = Vagua / caudal;
    const sal = (dosis * Vr) / 1000, eqSal = (sal * 1000) / 58.443, eqQ = qo * Vr, eficiencia = eqQ / eqSal, salora = (sal * 1000) / eqQ;
    return { qo, meq, BV, Vagua, horas, Na: meq * 22.99, sal, eqSal, eqQ, eficiencia, gPorEq: salora, salmuera: (sal / 0.1) / 1.07, flujoBV: (caudal * 1000) / Vr };
  }
  /** Curva de ruptura con el modelo de Thomas en volúmenes de lecho: C/C0 = 1/(1 + exp(N·(1 − BV/BV50))). N fija la pendiente (ilustrativa). */
  const ruptura = (bv, BV50, N = 14) => 1 / (1 + Math.exp(N * (1 - bv / BV50)));

  // ====================================================================== Lluvia y calcita con aire (sistema abierto)
  /** Alcalinidad (mg/L CaCO₃) de una lluvia: cationes básicos menos aniones de ácido fuerte, todo en mg/L. Negativa si hay ácido libre. */
  const alcLluvia = ({ SO4 = 0, NO3 = 0, Cl = 0, NH4 = 0, Ca = 0, Na = 0 }) => EQ * ((2 * Ca) / 40.078 + Na / 22.99 + NH4 / 18.039 - (2 * SO4) / 96.06 - NO3 / 62.004 - Cl / 35.45);
  /** Agua en equilibrio con calcita y con un aire de presión parcial pco2 (atm); alc0 es la alcalinidad con que llega (mg/L CaCO₃). */
  function calcitaAbierta({ t = 25, pco2 = 4.3e-4, alc0 = 0, I = 0 } = {}) {
    const k = Q.constCarbonato(t), g1 = Q.gamma(1, I), g2 = Q.gamma(2, I), KH = 10 ** -k.pKH, K1 = 10 ** -k.pK1, K2 = 10 ** -k.pK2, Ks = 10 ** -k.pKs, Kw = 10 ** -k.pKw, co2 = KH * pco2;
    const est = (pH) => { const h = 10 ** -pH, HCO3 = (K1 * co2) / h / g1, CO3 = (K1 * K2 * co2) / (h * h) / g2, Ca = Ks / (CO3 * g2 * g2), OH = Kw / h / g1; return { h, HCO3, CO3, Ca, OH, f: 2 * Ca + alc0 / EQ / 1000 + h / g1 - HCO3 - 2 * CO3 - OH }; };
    const pH = Q.biseccion((x) => est(x).f, 4, 11), e = est(pH); return { pH, Ca: e.Ca * 40078, alc: (e.HCO3 + 2 * e.CO3 + e.OH - e.h) * EQ * 1000, HCO3: e.HCO3 * 61016, disuelve: e.Ca * 100087 };
  }

  // ====================================================================== Demanda química de oxígeno
  /** Oxígeno teórico para llevar CₙHₐO_bN_c hasta CO₂, H₂O y NH₃: g O₂ por g y coeficientes de la reacción. */
  function dqoTeorica(f) { const e = Q.analizar(f).el, n = e.C || 0, a = e.H || 0, b = e.O || 0, c = e.N || 0; for (const x in e) if (!['C', 'H', 'O', 'N', 'K', 'Na'].includes(x)) err('Escribe un compuesto con C, H, O y N.'); if (!n) err('El compuesto no tiene carbono.'); const m = (e.K || 0) + (e.Na || 0), o2 = n + (a + m) / 4 - b / 2 - (3 * c) / 4, M = Q.masaMolar(f); if (!(o2 > 0)) err('Ese compuesto ya está oxidado: no consume oxígeno.'); return { o2, M, dqo: (o2 * 31.998) / M, cot: (n * 12.011) / M, eox: (2 * b + 3 * c - a - m) / n, n, a, b, c }; }
  /** DQO (mg/L) por reflujo cerrado con dicromato: A mL de FAS en el blanco, B en la muestra, N normalidad del FAS, V mL de muestra (Standard Methods 5220 C). */
  const dqoTitulacion = (A, B, N, V) => ((A - B) * N * 8000) / V;

  Object.assign(Q, { alcLluvia, calcitaAbierta, dqoTeorica, dqoTitulacion });
  Object.assign(Q, {
    titulacionAlcalinidad, relacionesPT, especiesAlcalinidad, pKaAmonio, fraccionNH3, NITRO, FACTOR_N, FE, pourbaixHierro, REFERENCIAS,
    henry, presionParcial, saturacionGas, henryAdim, kLa, aireacion, metalTotal, pHMinimo, intervaloBajo,
    phiNaCl, molalidadSDT, presionOsmoticaSDT, osmosis, energiaMinima, capacidadOperacion, intercambio, ruptura,
  });
})(typeof window !== 'undefined' ? window : globalThis);
