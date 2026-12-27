/* Comprobaciones del motor contra valores de referencia que no salen de este código: tablas publicadas, cálculos a mano y PHREEQC.
   La página las corre en «Verificación» y node en pruebas/motor.test.js. Cada caso: qué, cálculo, referencia, tolerancia absoluta y fuente. */
(function (G) {
  'use strict';
  const QUIM = (G.QUIM = G.QUIM || {});
  const Q = QUIM.motor, D = QUIM.datos, EQ = Q.EQ;
  const coef = (e) => Q.balancear(e).coef.join(' ');
  const agua = (k) => { const w = D.AGUAS[k], a = Q.analisisIonico(w); return { ...w, ...a, alc: (w.HCO3 / 61.016) * EQ }; };
  const is = (k) => { const w = agua(k); return Q.langelier({ pH: w.pH, t: w.T, Ca: w.Ca, alc: w.alc, sdt: w.sdt }).is; };
  const sp = () => Q.streeterPhelps({ L0: 20, D0: 1, k1: 0.3, k2: 0.6, u: 0.3, t: 20, cs: 9.09 });
  const integral = (n, l, f) => { const p = Q.distribucionRadial(n, l, 1, 6000); let s = 0; for (let i = 1; i < p.length; i++) s += ((p[i][0] - p[i - 1][0]) * (f(p[i][0]) * p[i][1] + f(p[i - 1][0]) * p[i - 1][1])) / 2; return s; };

  QUIM.CASOS = [
    // Química general
    ['general', 'Masa molar del CaCO₃', () => Q.masaMolar('CaCO3'), 100.09, 0.01, 'Suma de pesos atómicos IUPAC'],
    ['general', 'Masa molar del CuSO₄·5H₂O', () => Q.masaMolar('CuSO4·5H2O'), 249.68, 0.02, 'Suma de pesos atómicos IUPAC'],
    ['general', '% de N en el NH₄NO₃', () => Q.composicion('NH4NO3').N, 35.0, 0.02, 'Cálculo a mano: 2 × 14,007 ÷ 80,04'],
    ['general', 'Balanceo KMnO₄ + HCl', () => coef('KMnO4 + HCl -> KCl + MnCl2 + H2O + Cl2'), '2 16 2 2 8 5', 0, 'Balance de electrones a mano'],
    ['general', 'Balanceo dicromato + Fe(II)', () => coef('K2Cr2O7 + FeSO4 + H2SO4 -> K2SO4 + Cr2(SO4)3 + Fe2(SO4)3 + H2O'), '1 6 7 1 1 3 7', 0, 'Balance de electrones a mano'],
    ['general', 'Balanceo permanganato + agua oxigenada', () => coef('KMnO4 + H2O2 + H2SO4 -> MnSO4 + K2SO4 + O2 + H2O'), '2 5 3 2 1 5 8', 0, 'Balance de electrones a mano'],
    ['general', 'Balanceo de la pirita', () => coef('FeS2 + O2 + H2O -> Fe(OH)3 + H2SO4'), '4 15 14 4 8', 0, 'Drenaje ácido de mina, cálculo a mano'],
    ['general', 'Configuración del Fe³⁺', () => Q.textoConfig(Q.configuracion(26, 3)), '1s² 2s² 2p⁶ 3s² 3p⁶ 3d⁵', 0, 'Pierde primero los 4s'],
    ['general', 'Agua: ebullición a 101,325 kPa (°C)', () => Q.ebullicion(), 100, 0.05, 'Definición'],
    ['general', 'Agua: ebullición a 2.600 m (°C)', () => Q.ebullicion(Q.presionAltitud(2600)), 91.3, 0.2, 'Tablas de vapor, 73,7 kPa'],
    ['general', 'Agua: densidad a 25 °C (kg/m³)', () => Q.densidadAgua(25), 997.05, 0.02, 'CRC Handbook'],
    ['general', 'Agua: densidad máxima, cerca de 4 °C', () => Q.densidadAgua(3.98), 999.97, 0.01, 'CRC Handbook'],
    ['general', 'Calor: 100 g de 25 °C a vapor (kJ)', () => Q.calorAgua(100, 25, 100.01).total, 257.1, 0.1, 'A mano: 31,4 + 225,7'],
    ['general', 'Molaridad: 4 g de NaOH en 250 mL', () => Q.concentraciones('NaOH', 4, 0.25).molar, 0.4, 0.001, 'A mano'],
    ['general', 'pH de HCl 10⁻⁸ M (no es 8)', () => Q.pHsolucion('HCl', 1e-8), 6.98, 0.01, 'Balance de cargas, textos de química general'],
    ['general', 'pH de ácido acético 0,1 M', () => Q.pHsolucion('CH3COOH', 0.1), 2.88, 0.01, 'Ecuación cuadrática a mano'],
    ['general', 'pH de amoníaco 0,1 M', () => Q.pHsolucion('NH3', 0.1), 11.12, 0.01, 'Ecuación cuadrática a mano'],
    ['general', 'pH de NH₄Cl 0,1 M', () => Q.pHsolucion('NH4+', 0.1), 5.12, 0.01, 'A mano: √(Ka × 0,1), con pKa 9,25'],
    ['general', 'pH de H₃PO₄ 0,1 M', () => Q.pHsolucion('H3PO4', 0.1), 1.64, 0.01, 'Ecuación cuadrática a mano (primera disociación)'],
    ['general', 'Titulación acético–NaOH: media equivalencia', () => Q.pHtitulacion('CH3COOH', 0.1, 25, 0.1, 12.5), 4.76, 0.01, 'pH = pKa'],
    ['general', 'Titulación acético–NaOH: equivalencia', () => Q.pHtitulacion('CH3COOH', 0.1, 25, 0.1, 25), 8.73, 0.01, 'Hidrólisis del acetato 0,05 M'],
    ['general', 'H₂ + I₂ ⇌ 2HI, Kc = 54,3: [HI]', () => Q.equilibrio([-1, -1, 2], [1, 1, 0], 54.3).c[2], 1.573, 0.002, 'Raíz exacta a mano'],
    ['general', 'Solubilidad del AgCl (mol/L)', () => Q.solubilidadKps('AgCl') * 1e5, 1.33, 0.01, '√Kps, en 10⁻⁵ mol/L'],
    // Química del agua
    ['agua', 'pKa₁ del ácido carbónico a 25 °C', () => Q.constCarbonato(25).pK1, 6.35, 0.005, 'Plummer y Busenberg (1982)'],
    ['agua', 'pKa₂ del ácido carbónico a 25 °C', () => Q.constCarbonato(25).pK2, 10.33, 0.005, 'Plummer y Busenberg (1982)'],
    ['agua', 'pKs de la calcita a 25 °C', () => Q.constCarbonato(25).pKs, 8.48, 0.005, 'Plummer y Busenberg (1982)'],
    ['agua', 'pKw a 10 °C', () => Q.pKw(10), 14.53, 0.01, 'CRC Handbook'],
    ['agua', 'pH del agua pura en contacto con el aire', () => Q.pHaire(0, 25), 5.59, 0.01, 'PHREEQC, pCO₂ = 430 ppm'],
    ['agua', 'pH con 1 meq/L de alcalinidad y aire', () => Q.pHaire(EQ, 25, 4.3e-4, 0.001), 8.16, 0.01, 'PHREEQC'],
    ['agua', 'Índice de saturación: río', () => is('rio'), -1.2, 0.05, 'PHREEQC'],
    ['agua', 'Índice de saturación: pozo', () => is('pozo'), -0.1, 0.05, 'PHREEQC'],
    ['agua', 'Índice de saturación: pozo costero', () => is('costero'), 0.14, 0.05, 'PHREEQC'],
    ['agua', 'Conductividad del KCl 0,01 M (µS/cm)', () => Q.analisisIonico({ K: 390.98, Cl: 354.5 }).ce, 1413, 15, 'Patrón de calibración a 25 °C'],
    ['agua', 'Conductividad del pozo costero', () => agua('costero').ce, 3020, 150, 'PHREEQC (±5 %)'],
    ['agua', 'Cal para agua dura (mg/L CaCO₃)', () => Q.calSoda({ Ca: 95.2, Mg: 13.44, alc: 198, co2: 19.36 }).cal * EQ, 297.4, 0.3, 'A mano: CO₂ + HCO₃⁻ + Mg²⁺ en meq/L'],
    ['agua', 'Soda para la misma agua (mg/L CaCO₃)', () => Q.calSoda({ Ca: 95.2, Mg: 13.44, alc: 198, co2: 19.36 }).soda * EQ, 95.1, 0.3, 'A mano: Ca²⁺ + Mg²⁺ − HCO₃⁻ en meq/L'],
    ['agua', 'Alcalinidad que consume 1 mg de alumbre', () => Q.coagular({ dosis: 1, alc: 50, pH: 7.5 }).porMg, 0.5, 0.01, 'Valor de diseño usual'],
    ['agua', 'pH tras 30 mg/L de alumbre, alcalinidad 50', () => Q.coagular({ dosis: 30, alc: 50, pH: 7.5 }).pHf, 6.6, 0.05, 'PHREEQC con Al(OH)₃ amorfo'],
    ['agua', 'pH tras 35 mg/L de alumbre, alcalinidad 12', () => Q.coagular({ dosis: 35, alc: 12, pH: 6.8 }).pHf, 5.25, 0.06, 'PHREEQC con Al(OH)₃ amorfo'],
    ['agua', 'Aluminio disuelto tras 30 mg/L de alumbre (mg/L)', () => Q.coagular({ dosis: 30, alc: 50, pH: 7.5 }).disuelto, 0.208, 0.02, 'PHREEQC con Al(OH)₃ amorfo'],
    ['agua', 'pH tras 17 mg/L de FeCl₃, alcalinidad 60', () => Q.coagular({ tipo: 'ferrico', dosis: 17, alc: 60, pH: 7.4 }).pHf, 6.66, 0.05, 'PHREEQC con Fe(OH)₃ amorfo'],
    ['agua', 'pKa del HClO a 25 °C', () => Q.pKaHClO(25), 7.54, 0.005, 'Morris (1966)'],
    ['agua', 'CT Giardia 3-log: 10 °C, pH 7,5, 0,4 mg/L', () => Q.ctGiardia(10, 7.5, 0.4), 125, 8, 'Tabla de la EPA'],
    ['agua', 'CT Giardia 3-log: 20 °C, pH 7, 0,4 mg/L', () => Q.ctGiardia(20, 7, 0.4), 52, 4, 'Tabla de la EPA'],
    ['agua', 'Quiebre: mg de Cl₂ por mg de N', () => 1.5 * Q.masaMolar('Cl2') / Q.masaMolar('N'), 7.6, 0.02, '2NH₃ + 3HClO'],
    ['agua', 'Oxígeno de saturación a 20 °C', () => Q.odSaturacion(20), 9.09, 0.01, 'USGS DOTABLES'],
    ['agua', 'Oxígeno de saturación a 30 °C', () => Q.odSaturacion(30), 7.56, 0.01, 'USGS DOTABLES'],
    ['agua', 'Oxígeno a 20 °C y 35 g/kg de sal', () => Q.odSaturacion(20, 101.325, 35), 7.4, 0.01, 'Benson y Krause'],
    ['agua', 'Streeter-Phelps: tiempo crítico (días)', () => sp().tc, 2.14, 0.002, 'Integración numérica independiente'],
    ['agua', 'Streeter-Phelps: déficit crítico (mg/L)', () => sp().Dc, 5.263, 0.002, 'Integración numérica independiente'],
    ['agua', 'O₂ para oxidar 1 mg de Fe', () => Q.oxidar('Fe', 'O2').dosis, 0.14, 0.005, 'Valor de diseño usual'],
    ['agua', 'KMnO₄ para oxidar 1 mg de Mn', () => Q.oxidar('Mn', 'KMnO4').dosis, 1.92, 0.01, 'Valor de diseño usual'],
    ['agua', 'Cl₂ para oxidar 1 mg de Mn', () => Q.oxidar('Mn', 'Cl2').dosis, 1.29, 0.01, 'Valor de diseño usual'],
    ['agua', 'Suma de los puntajes del IRCA', () => D.NORMA.reduce((s, n) => s + n.irca, 0), 100, 0, 'Resolución 2115 de 2007, art. 13'],
    ['agua', 'IRCA con turbiedad 3 y cloro 0,1', () => Q.evaluarAgua({ ...D.AGUAS.red, turb: 3, cl2: 0.1, alc: 40, dureza: 66 }).irca, 30, 0.01, 'A mano: (15 + 15) ÷ 100'],
    // Versión 2: química general
    ['general', 'Energía de ionización del H (Bohr con masa reducida)', () => -Q.energiaNivel(1, 1, Q.masaNucleo(1)), 13.5984, 0.001, 'NIST ASD: 13,598 4 eV'],
    ['general', 'Energía de ionización del He⁺', () => -Q.energiaNivel(1, 2, Q.masaNucleo(2)), 54.4178, 0.004, 'NIST ASD: 54,417 8 eV'],
    ['general', 'Línea Hα del hidrógeno, 3 → 2 (nm, vacío)', () => Q.transicion(3, 2, 1, Q.masaNucleo(1)).lambda, 656.46, 0.02, 'NIST ASD: 656,46 nm en el vacío'],
    ['general', 'Línea Lyman α, 2 → 1 (nm)', () => Q.transicion(2, 1, 1, Q.masaNucleo(1)).lambda, 121.567, 0.003, 'NIST ASD: 121,567 nm'],
    ['general', '⟨r⟩ del orbital 3d integrado (a₀)', () => integral(3, 2, (r) => r), 10.5, 0.005, 'Analítico: (3n² − l(l + 1)) ÷ 2Z'],
    ['general', 'Normalización del orbital 4f', () => integral(4, 3, () => 1), 1, 0.001, 'Condición de normalización'],
    ['general', 'Primer nodo radial del 3s (a₀)', () => Q.nodosRadiales(3, 0)[0], 1.902, 0.001, 'Analítico: (3 − √3)·3/2'],
    ['general', 'Zef de Slater del 4s del Zn', () => Q.slater(30, '4s').zef, 4.35, 0.001, 'Biblioteca mendeleev (reglas de Slater)'],
    ['general', 'Zef de Slater del 3d del Fe', () => Q.slater(26, '3d').zef, 6.25, 0.001, 'Biblioteca mendeleev (reglas de Slater)'],
    ['general', 'Energía de enlace por nucleón del ⁵⁶Fe (MeV)', () => Q.nucleo('Fe', 56).BA, 8.7904, 0.0005, 'AME2020: 8 790,4 keV'],
    ['general', 'Masa atómica promedio del cloro', () => Q.masaPromedio('Cl'), 35.453, 0.004, 'IUPAC: 35,45'],
    ['general', 'Constante a de van der Waals del CO₂ (atm·L²/mol²)', () => Q.vanDerWaals('CO2').a / 1.01325, 3.59, 0.04, 'Chang y Goldsby, tabla 5.4'],
    ['general', 'Presión de 3,50 mol de NH₃ en 5,20 L a 47 °C, van der Waals (atm)', () => { const g = Q.vanDerWaals('NH3'); return Q.presionVdW(3.5, 5.2, 320.15, g.a, g.b) / 1.01325; }, 16.2, 0.06, 'Chang y Goldsby, ejemplo resuelto: 16,2 atm'],
    ['general', 'Velocidad cuadrática media del N₂ a 25 °C (m/s)', () => Q.velocidades(Q.masaMolar('N2'), 298.15).vrms, 515, 1, 'Chang y Goldsby: 515 m/s'],
    ['general', 'ΔH° de combustión del CH₄ (kJ/mol)', () => Q.termoReaccion([['CH4(g)', -1], ['O2(g)', -2], ['CO2(g)', 1], ['H2O(l)', 2]]).dH, -890.7, 1, 'NIST Chemistry WebBook: −890,7 kJ/mol'],
    ['general', 'ΔG° de la síntesis de NH₃ con ΔH° − TΔS° (kJ)', () => { const r = Q.termoReaccion([['N2(g)', -1], ['H2(g)', -3], ['NH3(g)', 2]]); return Q.gibbs(r.dH, r.dS, 25); }, -32.9, 0.15, 'Tablas NBS: 2 × ΔG°f = −32,9 kJ'],
    ['general', 'Temperatura de descomposición del CaCO₃ (°C)', () => { const r = Q.termoReaccion([['CaCO3(s)', -1], ['CaO(s)', 1], ['CO2(g)', 1]]); return Q.temperaturaCruce(r.dH, r.dS); }, 835, 5, 'Chang y Goldsby: unos 835 °C'],
    ['general', 'k a 350 K con Ea = 50,2 kJ/mol y k = 3,46·10⁻² s⁻¹ a 298 K', () => Q.arrhenius(3.46e-2, 24.85, 50.2, 76.85), 0.702, 0.002, 'Chang y Goldsby, ejemplo resuelto: 0,702 s⁻¹'],
    ['general', 'Descenso del punto de congelación: 651 g de etilenglicol en 2 505 g de agua (°C)', () => Q.coligativas({ soluto: 'glicol', gSoluto: 651, gSolvente: 2505 }).dTf, 7.79, 0.01, 'Chang y Goldsby, ejemplo resuelto: 7,79 °C'],
    ['general', 'Kb del agua con R·T²·M/ΔHvap', () => Q.constanteColigativa(100, 18.015, 40.66), 0.52, 0.01, 'Chang y Goldsby, tabla 12.2'],
    ['general', 'Solubilidad del AgCl en NaCl 0,10 M (mol/L)', () => Q.solubilidadComun('AgCl', { 'Cl^-': 0.1 }) * 1e9, 1.77, 0.01, 'A mano: Kps ÷ 0,10 (×10⁹)'],
    ['general', 'Solubilidad del Ag₂CrO₄ en agua (mmol/L)', () => Q.solubilidadComun('Ag2CrO4') * 1000, 0.0654, 0.0002, 'A mano: (Kps ÷ 4)^(1/3)'],
    ['general', 'E° de la pila de Daniell (V)', () => Q.celda('Zn', 1, 'Cu', 1).E0, 1.10, 0.005, 'Bard, Parsons y Jordan (1985)'],
    ['general', 'Pila Zn | Zn²⁺ 0,15 M || Cu²⁺ 0,25 M | Cu (V)', () => Q.celda('Zn', 0.15, 'Cu', 0.25).E, 1.11, 0.005, 'Chang y Goldsby, ejemplo resuelto: 1,11 V'],
    ['general', 'Cobre depositado con 1 A durante 1 h (g)', () => Q.electrolisis(1, 3600, D.ELEM.Cu.masa, 2), 1.1855, 0.001, 'A mano: I·t·M ÷ (2F)'],
    ['general', 'Ion-electrón: MnO₄⁻ + Fe²⁺ en medio ácido', () => { const r = Q.ionElectron('mno4', 'fe3'); return [r.izq['MnO4^-'], r.izq['Fe^2+'], r.izq['H^+'], r.der['Mn^2+'], r.der['Fe^3+'], r.der.H2O].join(' '); }, '1 5 8 1 5 4', 0, 'Chang y Goldsby: MnO₄⁻ + 5Fe²⁺ + 8H⁺ → Mn²⁺ + 5Fe³⁺ + 4H₂O'],
    ['general', 'Ion-electrón: MnO₄⁻ + Br⁻ en medio básico', () => { const r = Q.ionElectron('mno4b', 'bro3', 'basico'); return [r.izq['MnO4^-'], r.izq['Br^-'], r.izq.H2O, r.der.MnO2, r.der['BrO3^-'], r.der['OH^-']].join(' '); }, '2 1 1 2 1 2', 0, 'Chang y Goldsby: 2MnO₄⁻ + Br⁻ + H₂O → 2MnO₂ + BrO₃⁻ + 2OH⁻'],
    ['general', 'Ion-electrón: dicromato y etanol (alcoholímetro)', () => { const r = Q.ionElectron('cr2o7', 'acetico'); return [r.izq['Cr2O7^2-'], r.izq.C2H5OH, r.izq['H^+'], r.der['Cr^3+'], r.der.CH3COOH, r.der.H2O].join(' '); }, '2 3 16 4 3 11', 0, 'Brown et al.: 2Cr₂O₇²⁻ + 3C₂H₅OH + 16H⁺ → 4Cr³⁺ + 3CH₃COOH + 11H₂O'],
    ['general', 'Fórmula empírica de la vitamina C (40,92 % C, 4,58 % H)', () => Q.formulaEmpirica({ C: 40.92, H: 4.58, O: 54.5 }).f, 'C3H4O3', 0, 'Chang y Goldsby, ejemplo resuelto: C₃H₄O₃'],
    ['general', 'Combustión de 11,5 g de etanol: 22,0 g CO₂ y 13,5 g H₂O', () => Q.combustion(11.5, 22.0, 13.5).f, 'C2H6O', 0, 'Chang y Goldsby, ejemplo resuelto: C₂H₆O'],
    ['general', 'Capacidad amortiguadora del acetato 0,1/0,1 M (mol/L)', () => Q.amortiguadorSistema('CH3COOH', 0, 0.1, 0.1).beta, 0.1152, 0.0002, 'Analítico: 2,303·C·Ka·[H⁺] ÷ (Ka + [H⁺])²'],
    ['general', 'pH del acetato 0,1/0,1 M con 0,01 M de HCl', () => Q.amortiguadorSistema('CH3COOH', 0, 0.1, 0.1, -0.01).pH, 4.669, 0.005, 'Henderson-Hasselbalch: 4,756 + log(0,09 ÷ 0,11)'],
    // Versión 2: química del agua
    ['agua', 'NH₃ libre a 25 °C y pH 8 (%)', () => 100 * Q.fraccionNH3(8, 25), 5.4, 0.1, 'Emerson et al. (1975)'],
    ['agua', 'NH₃ libre a 30 °C y pH 8,5 (%)', () => 100 * Q.fraccionNH3(8.5, 30), 20.2, 0.3, 'Emerson et al. (1975)'],
    ['agua', 'Titulación de alcalinidad 200 mg/L a pH 10 con 2 meq/L de ácido', () => Q.pHcerrado(200 - 2 * EQ, Q.carbonoTotal(200, 10, 25, 0.005), 25, 0.005), 6.709, 0.03, 'PHREEQC 3 (phreeqc.dat)'],
    ['agua', 'Eh de equilibrio Fe(OH)₃/Fe²⁺ con 1,4 mg/L a pH 7 (V)', () => Q.pourbaixHierro(1.4 / 55845).ec(7), 0.092, 0.01, 'PHREEQC 3 (phreeqc.dat): 0,092 V'],
    ['agua', 'O₂ de saturación a 25 °C con la ley de Henry (mg/L)', () => Q.saturacionGas('O2', 25), 8.26, 0.05, 'Benson y Krause (1984): 8,26 mg/L'],
    ['agua', 'pH de un agua con alcalinidad 100 en equilibrio con el aire, 20 °C', () => Q.pHaire(100, 20, 4.2e-4, 0.002), 8.433, 0.02, 'PHREEQC 3 (phreeqc.dat)'],
    ['agua', 'Cd disuelto con Cd(OH)₂ a pH 11,5 (log mol/L)', () => Math.log10(Q.metalTotal('Cd', 11.5).total), -6.647, 0.05, 'PHREEQC 3 (phreeqc.dat)'],
    ['agua', 'Coeficiente osmótico del NaCl 0,5 mol/kg', () => Q.phiNaCl(0.5), 0.921, 0.002, 'Robinson y Stokes (1959)'],
    ['agua', 'Coeficiente osmótico del NaCl 1,0 mol/kg', () => Q.phiNaCl(1), 0.936, 0.002, 'Robinson y Stokes (1959)'],
    ['agua', 'Energía mínima de desalación, agua de mar al 50 % (kWh/m³)', () => Q.energiaMinima(Q.presionOsmoticaSDT(35000), 0.5), 1.06, 0.02, 'Elimelech y Phillip (2011): 1,06 kWh/m³'],
    ['agua', 'Volúmenes de lecho de un ablandador: 1,2 eq/L y dureza 282 mg/L', () => Q.intercambio({ dureza: 282, Q: 1, Vr: 100, cap: 1.2 }).BV, 213, 1, 'A mano: 1 200 ÷ 5,64 meq/L'],
  ].map(([grupo, que, calc, ref, tol, fuente]) => ({ grupo, que, calc, ref, tol, fuente }));

  /** Corre todos los casos. Los módulos pueden agregar los suyos con QUIM.CASOS.push({...}). */
  QUIM.verificar = () => QUIM.CASOS.map((c) => {
    let v; try { v = c.calc(); } catch (e) { return { ...c, v: e.message, ok: false }; }
    return { ...c, v, ok: typeof c.ref === 'string' ? v === c.ref : Math.abs(v - c.ref) <= c.tol + 1e-9 };
  });
})(typeof window !== 'undefined' ? window : globalThis);
