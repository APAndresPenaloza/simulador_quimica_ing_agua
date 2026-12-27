/* Datos químicos del laboratorio. Cada grupo dice de dónde sale. Valores a 25 °C salvo que se indique otra cosa.
   Para corregir un dato se cambia aquí: el motor, los módulos y las pruebas lo toman de este archivo. */
(function (G) {
  'use strict';
  const QUIM = (G.QUIM = G.QUIM || {});
  const D = (QUIM.datos = {});

  // ---------------------------------------------------------------- Elementos
  // símbolo nombre masa(g/mol) electronegatividad(Pauling) grupo periodo bloque, en orden de Z.
  // Masas: pesos atómicos estándar abreviados de la IUPAC (CIAAW); los radiactivos sin valor estándar, isótopo de referencia.
  const TABLA = 'H hidrógeno 1.008 2.20 1 1 s|He helio 4.0026 - 18 1 s|Li litio 6.94 0.98 1 2 s|Be berilio 9.0122 1.57 2 2 s|B boro 10.81 2.04 13 2 p|C carbono 12.011 2.55 14 2 p|N nitrógeno 14.007 3.04 15 2 p|O oxígeno 15.999 3.44 16 2 p|F flúor 18.998 3.98 17 2 p|Ne neón 20.18 - 18 2 p|Na sodio 22.99 0.93 1 3 s|Mg magnesio 24.305 1.31 2 3 s|Al aluminio 26.982 1.61 13 3 p|Si silicio 28.085 1.90 14 3 p|P fósforo 30.974 2.19 15 3 p|S azufre 32.06 2.58 16 3 p|Cl cloro 35.45 3.16 17 3 p|Ar argón 39.95 - 18 3 p|K potasio 39.098 0.82 1 4 s|Ca calcio 40.078 1.00 2 4 s|Sc escandio 44.956 1.36 3 4 d|Ti titanio 47.867 1.54 4 4 d|V vanadio 50.942 1.63 5 4 d|Cr cromo 51.996 1.66 6 4 d|Mn manganeso 54.938 1.55 7 4 d|Fe hierro 55.845 1.83 8 4 d|Co cobalto 58.933 1.88 9 4 d|Ni níquel 58.693 1.91 10 4 d|Cu cobre 63.546 1.90 11 4 d|Zn zinc 65.38 1.65 12 4 d|Ga galio 69.723 1.81 13 4 p|Ge germanio 72.63 2.01 14 4 p|As arsénico 74.922 2.18 15 4 p|Se selenio 78.971 2.55 16 4 p|Br bromo 79.904 2.96 17 4 p|Kr kriptón 83.798 - 18 4 p|Rb rubidio 85.468 0.82 1 5 s|Sr estroncio 87.62 0.95 2 5 s|Y itrio 88.906 1.22 3 5 d|Zr circonio 91.222 1.33 4 5 d|Nb niobio 92.906 1.60 5 5 d|Mo molibdeno 95.95 2.16 6 5 d|Tc tecnecio 98 2.10 7 5 d|Ru rutenio 101.07 2.20 8 5 d|Rh rodio 102.91 2.28 9 5 d|Pd paladio 106.42 2.20 10 5 d|Ag plata 107.87 1.93 11 5 d|Cd cadmio 112.41 1.69 12 5 d|In indio 114.82 1.78 13 5 p|Sn estaño 118.71 1.96 14 5 p|Sb antimonio 121.76 2.05 15 5 p|Te telurio 127.6 2.10 16 5 p|I yodo 126.9 2.66 17 5 p|Xe xenón 131.29 2.60 18 5 p|Cs cesio 132.91 0.79 1 6 s|Ba bario 137.33 0.89 2 6 s|La lantano 138.91 1.10 3 6 d|Ce cerio 140.12 1.12 - 6 f|Pr praseodimio 140.91 1.13 - 6 f|Nd neodimio 144.24 1.14 - 6 f|Pm prometio 145 - - 6 f|Sm samario 150.36 1.17 - 6 f|Eu europio 151.96 - - 6 f|Gd gadolinio 157.25 1.20 - 6 f|Tb terbio 158.93 - - 6 f|Dy disprosio 162.5 1.22 - 6 f|Ho holmio 164.93 1.23 - 6 f|Er erbio 167.26 1.24 - 6 f|Tm tulio 168.93 1.25 - 6 f|Yb iterbio 173.05 - - 6 f|Lu lutecio 174.97 1.00 - 6 f|Hf hafnio 178.49 1.30 4 6 d|Ta tántalo 180.95 1.50 5 6 d|W wolframio 183.84 1.70 6 6 d|Re renio 186.21 1.90 7 6 d|Os osmio 190.23 2.20 8 6 d|Ir iridio 192.22 2.20 9 6 d|Pt platino 195.08 2.20 10 6 d|Au oro 196.97 2.40 11 6 d|Hg mercurio 200.59 1.90 12 6 d|Tl talio 204.38 1.80 13 6 p|Pb plomo 207.2 1.80 14 6 p|Bi bismuto 208.98 1.90 15 6 p|Po polonio 209 2.00 16 6 p|At astato 210 2.20 17 6 p|Rn radón 222 - 18 6 p|Fr francio 223 0.70 1 7 s|Ra radio 226 0.90 2 7 s|Ac actinio 227 1.10 3 7 d|Th torio 232.04 1.30 - 7 f|Pa protactinio 231.04 1.50 - 7 f|U uranio 238.03 1.70 - 7 f|Np neptunio 237 1.30 - 7 f|Pu plutonio 244 1.30 - 7 f|Am americio 243 - - 7 f|Cm curio 247 - - 7 f|Bk berkelio 247 - - 7 f|Cf californio 251 - - 7 f|Es einstenio 252 - - 7 f|Fm fermio 257 - - 7 f|Md mendelevio 258 - - 7 f|No nobelio 259 - - 7 f|Lr lawrencio 262 - - 7 f|Rf rutherfordio 267 - 4 7 d|Db dubnio 268 - 5 7 d|Sg seaborgio 271 - 6 7 d|Bh bohrio 274 - 7 7 d|Hs hasio 269 - 8 7 d|Mt meitnerio 276 - 9 7 d|Ds darmstatio 281 - 10 7 d|Rg roentgenio 281 - 11 7 d|Cn copernicio 285 - 12 7 d|Nh nihonio 286 - 13 7 p|Fl flerovio 289 - 14 7 p|Mc moscovio 288 - 15 7 p|Lv livermorio 293 - 16 7 p|Ts teneso 294 - 17 7 p|Og oganesón 294 - 18 7 p';
  // Colores para la vista 3D (convención CPK ajustada a fondo oscuro).
  const COLOR = { H: '#F4F7F8', C: '#5C6670', N: '#4C7DF0', O: '#E5484D', F: '#8FD46A', Na: '#A17BE0', Mg: '#57B36B', Al: '#B7C3CC', Si: '#D0AA72', P: '#F08A3C',
    S: '#F2CF3B', Cl: '#4CC36A', K: '#8B5FD6', Ca: '#5FB9B2', Cr: '#8193C9', Mn: '#B36FD1', Fe: '#D07A3F', Cu: '#D68A4C', Zn: '#8E97C9', Br: '#B24A3A', Ag: '#C9D2DA', I: '#7F45BF', Ba: '#4FA46E', Pb: '#7B8794' };
  D.ELEM = {};
  D.POR_Z = [null];
  TABLA.split('|').forEach((f, i) => {
    const [s, nombre, m, en, g, p, b] = f.split(' ');
    const e = { Z: i + 1, s, nombre, masa: Number(m), en: en === '-' ? null : Number(en), grupo: g === '-' ? null : Number(g), periodo: Number(p), bloque: b, color: COLOR[s] || '#A7B4BC' };
    D.ELEM[s] = e; D.POR_Z.push(e);
  });

  D.CTE = { R: 8.314462618, RL: 0.082057366, F: 96485.33212, NA: 6.02214076e23, T0: 273.15, g: 9.80665 };

  // ---------------------------------------------------------------- Agua
  // Calores específicos y latentes usuales en los textos de química general (Chang; Brown).
  D.AGUA = { cHielo: 2.09, cLiquida: 4.184, cVapor: 2.01, Lf: 334, Lv: 2257, M: 18.015 };

  // ---------------------------------------------------------------- Ácidos y bases
  // pKa a 25 °C (CRC Handbook; HClO, Morris 1966; H2CO3*, Plummer y Busenberg 1982). z0: carga de la especie más protonada.
  D.ACIDOS = {
    HCl: { nombre: 'ácido clorhídrico', f: 'HCl', fuerte: 1, n: 1 },
    HNO3: { nombre: 'ácido nítrico', f: 'HNO3', fuerte: 1, n: 1 },
    H2SO4: { nombre: 'ácido sulfúrico', f: 'H2SO4', fuerte: 1, pKa: [1.99], z0: -1, n: 2 },
    CH3COOH: { nombre: 'ácido acético', f: 'CH3COOH', pKa: [4.756], z0: 0, n: 1 },
    HF: { nombre: 'ácido fluorhídrico', f: 'HF', pKa: [3.20], z0: 0, n: 1 },
    HClO: { nombre: 'ácido hipocloroso', f: 'HClO', pKa: [7.54], z0: 0, n: 1 },
    H2CO3: { nombre: 'ácido carbónico (CO₂ disuelto)', f: 'H2CO3', pKa: [6.35, 10.33], z0: 0, n: 2 },
    H3PO4: { nombre: 'ácido fosfórico', f: 'H3PO4', pKa: [2.16, 7.21, 12.32], z0: 0, n: 3 },
    H2S: { nombre: 'ácido sulfhídrico', f: 'H2S', pKa: [7.05], z0: 0, n: 1 },
    'NH4+': { nombre: 'ion amonio', f: 'NH4^+', pKa: [9.25], z0: 1, cationes: -1, n: 1 },
  };
  D.BASES = {
    NaOH: { nombre: 'hidróxido de sodio', f: 'NaOH', fuerte: 1, n: 1 },
    KOH: { nombre: 'hidróxido de potasio', f: 'KOH', fuerte: 1, n: 1 },
    'Ca(OH)2': { nombre: 'hidróxido de calcio', f: 'Ca(OH)2', fuerte: 2, n: 2 },
    NH3: { nombre: 'amoníaco', f: 'NH3', pKa: [9.25], z0: 1, n: 1 },
    NaHCO3: { nombre: 'bicarbonato de sodio', f: 'NaHCO3', pKa: [6.35, 10.33], z0: 0, cationes: 1, n: 1 },
    Na2CO3: { nombre: 'carbonato de sodio', f: 'Na2CO3', pKa: [6.35, 10.33], z0: 0, cationes: 2, n: 2 },
  };
  // Intervalo de viraje y colores de la forma ácida y la básica (CRC Handbook).
  D.INDICADORES = {
    naranja: { nombre: 'Naranja de metilo', min: 3.1, max: 4.4, acido: '#E23B2E', base: '#F5B82E', a: 'rojo', b: 'amarillo' },
    verde: { nombre: 'Verde de bromocresol', min: 3.8, max: 5.4, acido: '#EBD13C', base: '#2A6FD0', a: 'amarillo', b: 'azul' },
    rojo: { nombre: 'Rojo de metilo', min: 4.4, max: 6.2, acido: '#D8314B', base: '#F0CF45', a: 'rojo', b: 'amarillo' },
    bromotimol: { nombre: 'Azul de bromotimol', min: 6.0, max: 7.6, acido: '#EBD13C', base: '#2468C8', a: 'amarillo', b: 'azul' },
    fenolftaleina: { nombre: 'Fenolftaleína', min: 8.2, max: 10.0, acido: '#DDEFF5', base: '#E0358B', a: 'incolora', b: 'rosada' },
  };
  // Indicador universal: color por unidad de pH (0 a 14).
  D.UNIVERSAL = ['#C8102E', '#D9231F', '#E8441B', '#F26B1D', '#F7941D', '#F9B91F', '#E9D12B', '#7DBE3C', '#3FA65A', '#1F9E86', '#1C86B8', '#2B62B5', '#41489F', '#553A8E', '#5E2B7D'];

  // ---------------------------------------------------------------- Producto de solubilidad, 25 °C (CRC Handbook)
  D.KPS = {
    CaCO3: [3.36e-9, { 'Ca^2+': 1, 'CO3^2-': 1 }], MgCO3: [6.82e-6, { 'Mg^2+': 1, 'CO3^2-': 1 }], FeCO3: [3.13e-11, { 'Fe^2+': 1, 'CO3^2-': 1 }],
    'CaSO4·2H2O': [3.14e-5, { 'Ca^2+': 1, 'SO4^2-': 1 }], BaSO4: [1.08e-10, { 'Ba^2+': 1, 'SO4^2-': 1 }], PbSO4: [2.53e-8, { 'Pb^2+': 1, 'SO4^2-': 1 }],
    'Mg(OH)2': [5.61e-12, { 'Mg^2+': 1, 'OH^-': 2 }], 'Ca(OH)2': [5.02e-6, { 'Ca^2+': 1, 'OH^-': 2 }], 'Fe(OH)2': [4.87e-17, { 'Fe^2+': 1, 'OH^-': 2 }],
    'Fe(OH)3': [2.79e-39, { 'Fe^3+': 1, 'OH^-': 3 }], AgCl: [1.77e-10, { 'Ag^+': 1, 'Cl^-': 1 }], CaF2: [3.45e-11, { 'Ca^2+': 1, 'F^-': 2 }], 'Ca3(PO4)2': [2.07e-33, { 'Ca^2+': 3, 'PO4^3-': 2 }],
  };

  // ---------------------------------------------------------------- Solubilidad en agua (g por 100 mL de agua)
  // Compilación de tablas de solubilidad (CRC; Wikipedia, «Solubility table»). Entre datos se interpola en línea recta.
  const S = (t, v) => t.map((x, i) => [x, v[i]]);
  const T10 = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
  D.SOLUTOS = {
    NaCl: { f: 'NaCl', nombre: 'cloruro de sodio', eq: 1, iones: ['Na^+', 'Cl^-'], n: [1, 1], sol: S(T10, [35.65, 35.72, 35.89, 36.09, 36.37, 36.69, 37.04, 37.46, 37.93, 38.47, 38.99]) },
    KNO3: { f: 'KNO3', nombre: 'nitrato de potasio', eq: 1, iones: ['K^+', 'NO3^-'], n: [1, 1], sol: S(T10, [13.3, 20.9, 31.6, 45.8, 63.9, 85.5, 110, 138, 169, 202, 246]) },
    KCl: { f: 'KCl', nombre: 'cloruro de potasio', eq: 1, iones: ['K^+', 'Cl^-'], n: [1, 1], sol: S([0, 10, 20, 30, 40, 50, 60, 80, 90, 100], [28, 31.2, 34.2, 37.2, 40.1, 42.6, 45.8, 51.3, 53.9, 56.3]) },
    Na2CO3: { f: 'Na2CO3', nombre: 'carbonato de sodio', eq: 2, iones: ['Na^+', 'CO3^2-'], n: [2, 1], sol: S([0, 10, 20, 30, 40, 60, 80, 90, 100], [7, 12.5, 21.5, 39.7, 49, 46, 43.9, 43.9, 45.5]) },
    'Al2(SO4)3': { f: 'Al2(SO4)3', nombre: 'sulfato de aluminio', eq: 6, iones: ['Al^3+', 'SO4^2-'], n: [2, 3], sol: S(T10, [31.2, 33.5, 36.4, 40.4, 45.8, 52.2, 59.2, 66.2, 73, 80.8, 89]) },
    'CuSO4·5H2O': { f: 'CuSO4·5H2O', nombre: 'sulfato de cobre(II) pentahidratado', eq: 2, iones: ['Cu^2+', 'SO4^2-'], n: [1, 1], color: '#1E7FD6', sol: S([0, 10, 20, 30, 40, 60, 80, 100], [23.1, 27.5, 32, 37.8, 44.6, 61.8, 83.8, 114]) },
    KMnO4: { f: 'KMnO4', nombre: 'permanganato de potasio', eq: 1, iones: ['K^+', 'MnO4^-'], n: [1, 1], color: '#7A1E8C', sol: S([0, 10, 20, 30, 40, 50, 60], [2.83, 4.31, 6.34, 9.03, 12.6, 16.9, 22.1]) },
    'Ca(OH)2': { f: 'Ca(OH)2', nombre: 'hidróxido de calcio', eq: 2, iones: ['Ca^2+', 'OH^-'], n: [1, 2], sol: S([0, 10, 20, 30, 40, 60, 80, 90, 100], [0.189, 0.182, 0.173, 0.16, 0.141, 0.121, 0.086, 0.076, 0.068]) },
    'CaSO4·2H2O': { f: 'CaSO4·2H2O', nombre: 'sulfato de calcio dihidratado (yeso)', eq: 2, iones: ['Ca^2+', 'SO4^2-'], n: [1, 1], sol: S([0, 10, 20, 30, 40, 60, 80, 100], [0.223, 0.244, 0.255, 0.264, 0.265, 0.244, 0.234, 0.205]) },
  };

  // ---------------------------------------------------------------- Iones del agua
  // lam: conductividad iónica equivalente a dilución infinita, 25 °C, S·cm²/eq (CRC Handbook).
  D.IONES = {
    Ca: { f: 'Ca^2+', nombre: 'calcio', z: 2, lam: 59.47 }, Mg: { f: 'Mg^2+', nombre: 'magnesio', z: 2, lam: 53.0 }, Na: { f: 'Na^+', nombre: 'sodio', z: 1, lam: 50.08 },
    K: { f: 'K^+', nombre: 'potasio', z: 1, lam: 73.48 }, NH4: { f: 'NH4^+', nombre: 'amonio', z: 1, lam: 73.5 }, Fe: { f: 'Fe^2+', nombre: 'hierro(II)', z: 2, lam: 54.0 }, Mn: { f: 'Mn^2+', nombre: 'manganeso(II)', z: 2, lam: 53.5 },
    H: { f: 'H^+', nombre: 'hidrógeno', z: 1, lam: 349.65 }, HCO3: { f: 'HCO3^-', nombre: 'bicarbonato', z: -1, lam: 44.5 }, CO3: { f: 'CO3^2-', nombre: 'carbonato', z: -2, lam: 69.3 }, Cl: { f: 'Cl^-', nombre: 'cloruro', z: -1, lam: 76.31 },
    SO4: { f: 'SO4^2-', nombre: 'sulfato', z: -2, lam: 80.0 }, NO3: { f: 'NO3^-', nombre: 'nitrato', z: -1, lam: 71.42 }, NO2: { f: 'NO2^-', nombre: 'nitrito', z: -1, lam: 71.8 }, F: { f: 'F^-', nombre: 'fluoruro', z: -1, lam: 55.4 }, OH: { f: 'OH^-', nombre: 'hidróxido', z: -1, lam: 198.0 },
  };

  // ---------------------------------------------------------------- Resolución 2115 de 2007 (agua para consumo humano, Colombia)
  // max/min: valores aceptables (arts. 2 a 4, 6, 7, 9 y 11). irca: puntaje de riesgo (art. 13, cuadro 6; suma 100).
  // En diciembre de 2026 la resolución sigue vigente; hay un proyecto de decreto (julio de 2026) que ordena actualizarla. Verificar antes de citarla.
  D.NORMA = [
    { id: 'color', nombre: 'Color aparente', un: 'UPC', max: 15, irca: 6, art: 2, d: 0 },
    { id: 'turb', nombre: 'Turbiedad', un: 'UNT', max: 2, irca: 15, art: 2, d: 1 },
    { id: 'pH', nombre: 'pH', un: '', min: 6.5, max: 9.0, irca: 1.5, art: 4, d: 1 },
    { id: 'cl2', nombre: 'Cloro residual libre', un: 'mg/L', min: 0.3, max: 2.0, irca: 15, art: 9, d: 2 },
    { id: 'alc', nombre: 'Alcalinidad total', un: 'mg/L CaCO₃', max: 200, irca: 1, art: 7, d: 0 },
    { id: 'Ca', nombre: 'Calcio', un: 'mg/L', max: 60, irca: 1, art: 7, d: 1 },
    { id: 'PO4', nombre: 'Fosfatos', un: 'mg/L', max: 0.5, irca: 1, art: 7, d: 2 },
    { id: 'Mn', nombre: 'Manganeso', un: 'mg/L', max: 0.1, irca: 1, art: 7, d: 2 },
    { id: 'Mo', nombre: 'Molibdeno', un: 'mg/L', max: 0.07, irca: 1, art: 7, d: 3 },
    { id: 'Mg', nombre: 'Magnesio', un: 'mg/L', max: 36, irca: 1, art: 7, d: 1 },
    { id: 'Zn', nombre: 'Zinc', un: 'mg/L', max: 3, irca: 1, art: 7, d: 2 },
    { id: 'dureza', nombre: 'Dureza total', un: 'mg/L CaCO₃', max: 300, irca: 1, art: 7, d: 0 },
    { id: 'SO4', nombre: 'Sulfatos', un: 'mg/L', max: 250, irca: 1, art: 7, d: 0 },
    { id: 'Fe', nombre: 'Hierro total', un: 'mg/L', max: 0.3, irca: 1.5, art: 7, d: 2 },
    { id: 'Cl', nombre: 'Cloruros', un: 'mg/L', max: 250, irca: 1, art: 7, d: 0 },
    { id: 'NO3', nombre: 'Nitratos', un: 'mg/L', max: 10, irca: 1, art: 6, d: 1 },
    { id: 'NO2', nombre: 'Nitritos', un: 'mg/L', max: 0.1, irca: 3, art: 6, d: 2 },
    { id: 'Al', nombre: 'Aluminio', un: 'mg/L', max: 0.2, irca: 3, art: 7, d: 2 },
    { id: 'F', nombre: 'Fluoruros', un: 'mg/L', max: 1.0, irca: 1, art: 6, d: 2 },
    { id: 'cot', nombre: 'Carbono orgánico total', un: 'mg/L', max: 5.0, irca: 3, art: 6, d: 1 },
    { id: 'ct', nombre: 'Coliformes totales', un: 'UFC/100 mL', max: 0, irca: 15, art: 11, d: 0 },
    { id: 'ec', nombre: 'Escherichia coli', un: 'UFC/100 mL', max: 0, irca: 25, art: 11, d: 0 },
  ];
  // Artículo 5: sustancias con efecto adverso reconocido en la salud (mg/L). El valor es el máximo aceptable.
  D.NORMA5 = [['Antimonio', 0.02], ['Arsénico', 0.01], ['Bario', 0.7], ['Cadmio', 0.003], ['Cianuro libre y disociable', 0.05], ['Cobre', 1], ['Cromo total', 0.05], ['Mercurio', 0.001], ['Níquel', 0.02], ['Plomo', 0.01], ['Selenio', 0.01], ['Trihalometanos totales', 0.2], ['Hidrocarburos aromáticos policíclicos', 0.01]];
  D.CONDUCTIVIDAD_MAX = 1000; // µS/cm, art. 3 (ajustable según el mapa de riesgo; no suma en el IRCA)
  D.NIVEL_IRCA = [[5, 'Sin riesgo', 'apta para consumo humano'], [14, 'Riesgo bajo', 'no apta, susceptible de mejoramiento'], [35, 'Riesgo medio', 'no apta para consumo humano'], [80, 'Riesgo alto', 'no apta para consumo humano'], [100, 'Inviable sanitariamente', 'no apta para consumo humano']];

  // Escala de dureza usada en hidroquímica (mg/L CaCO3; USGS).
  D.DUREZA = [[60, 'blanda'], [120, 'moderadamente dura'], [180, 'dura'], [Infinity, 'muy dura']];

  // ---------------------------------------------------------------- Moléculas e iones para la vista 3D
  // cen: átomo central; lig: ligandos (con «h» átomos colgados); geo: forma; ang: ángulo real; pl: pares libres del central; dip: momento dipolar (D);
  // haciaLig: el extremo negativo queda del lado de los ligandos aunque la electronegatividad no lo diga (ozono).
  D.MOLECULAS = [
    { id: 'H2O', f: 'H2O', nombre: 'agua', cen: 'O', lig: [['H'], ['H']], geo: 'angular', ang: 104.5, pl: 2, dip: 1.85, hib: 'sp³', nota: 'Los dos pares libres empujan los enlaces O–H y cierran el ángulo de 109,5° a 104,5°.' },
    { id: 'CO2', f: 'CO2', nombre: 'dióxido de carbono', cen: 'C', lig: [['O', 2], ['O', 2]], geo: 'lineal', ang: 180, pl: 0, dip: 0, hib: 'sp', nota: 'Los enlaces C=O son polares, pero apuntan en sentidos opuestos y se anulan.' },
    { id: 'NH3', f: 'NH3', nombre: 'amoníaco', cen: 'N', lig: [['H'], ['H'], ['H']], geo: 'piramidal trigonal', ang: 106.7, pl: 1, dip: 1.47, hib: 'sp³', nota: 'Un par libre: por eso acepta un protón y es una base.' },
    { id: 'NH4', f: 'NH4^+', nombre: 'ion amonio', cen: 'N', lig: [['H'], ['H'], ['H'], ['H']], geo: 'tetraédrica', ang: 109.5, pl: 0, dip: 0, hib: 'sp³', nota: 'Es el amoníaco con un protón más; predomina si el pH es menor que 9,25.' },
    { id: 'CH4', f: 'CH4', nombre: 'metano', cen: 'C', lig: [['H'], ['H'], ['H'], ['H']], geo: 'tetraédrica', ang: 109.5, pl: 0, dip: 0, hib: 'sp³', nota: 'Simétrica y apolar: casi no se disuelve en agua. Sale de la digestión anaerobia de lodos.' },
    { id: 'H2S', f: 'H2S', nombre: 'sulfuro de hidrógeno', cen: 'S', lig: [['H'], ['H']], geo: 'angular', ang: 92.1, pl: 2, dip: 0.97, hib: '≈ p³', nota: 'El azufre atrae menos que el oxígeno: no forma puentes de hidrógeno fuertes y ebulle a −60 °C.' },
    { id: 'HClO', f: 'HClO', nombre: 'ácido hipocloroso', cen: 'O', lig: [['H'], ['Cl']], geo: 'angular', ang: 103, pl: 2, dip: 1.3, hib: 'sp³', nota: 'La forma del cloro que más desinfecta: es neutra y atraviesa la pared de las bacterias.' },
    { id: 'Cl2', f: 'Cl2', nombre: 'cloro', cen: 'Cl', lig: [['Cl']], geo: 'diatómica', ang: 180, pl: 3, dip: 0, hib: '–', nota: 'Dos átomos iguales comparten por igual: enlace covalente apolar.' },
    { id: 'O2', f: 'O2', nombre: 'oxígeno', cen: 'O', lig: [['O', 2]], geo: 'diatómica', ang: 180, pl: 2, dip: 0, hib: 'sp²', nota: 'Apolar: por eso en el agua caben apenas unos 8 mg/L a 25 °C.' },
    { id: 'O3', f: 'O3', nombre: 'ozono', cen: 'O', lig: [['O', 2], ['O']], geo: 'angular', ang: 116.8, pl: 1, dip: 0.53, haciaLig: 1, hib: 'sp²', nota: 'Desinfectante muy fuerte, pero se descompone y no deja residual en la red.' },
    { id: 'SO2', f: 'SO2', nombre: 'dióxido de azufre', cen: 'S', lig: [['O', 2], ['O', 2]], geo: 'angular', ang: 119.3, pl: 1, dip: 1.63, hib: 'sp²', nota: 'Angular y polar: muy soluble. Forma lluvia ácida.' },
    { id: 'HCl', f: 'HCl', nombre: 'cloruro de hidrógeno', cen: 'Cl', lig: [['H']], geo: 'diatómica', ang: 180, pl: 3, dip: 1.11, hib: '–', nota: 'En agua se ioniza por completo: es el ácido clorhídrico.' },
    { id: 'CHCl3', f: 'CHCl3', nombre: 'cloroformo (trihalometano)', cen: 'C', lig: [['H'], ['Cl'], ['Cl'], ['Cl']], geo: 'tetraédrica', ang: 111, pl: 0, dip: 1.04, hib: 'sp³', nota: 'Subproducto de clorar agua con materia orgánica; la norma limita los trihalometanos a 0,2 mg/L.' },
    { id: 'BF3', f: 'BF3', nombre: 'trifluoruro de boro', cen: 'B', lig: [['F'], ['F'], ['F']], geo: 'trigonal plana', ang: 120, pl: 0, dip: 0, hib: 'sp²', nota: 'Sin pares libres y plana: los tres dipolos se anulan.' },
    { id: 'CO3', f: 'CO3^2-', nombre: 'ion carbonato', cen: 'C', lig: [['O', 2], ['O'], ['O']], geo: 'trigonal plana', ang: 120, pl: 0, dip: 0, hib: 'sp²', nota: 'Los tres enlaces C–O son iguales (resonancia). Con Ca²⁺ forma la incrustación.' },
    { id: 'NO3', f: 'NO3^-', nombre: 'ion nitrato', cen: 'N', lig: [['O', 2], ['O'], ['O']], geo: 'trigonal plana', ang: 120, pl: 0, dip: 0, hib: 'sp²', nota: 'Muy soluble y móvil: llega a los acuíferos desde los fertilizantes.' },
    { id: 'SO4', f: 'SO4^2-', nombre: 'ion sulfato', cen: 'S', lig: [['O', 2], ['O', 2], ['O'], ['O']], geo: 'tetraédrica', ang: 109.5, pl: 0, dip: 0, hib: 'sp³', nota: 'Simétrico; en el agua potable se acepta hasta 250 mg/L.' },
    { id: 'H3O', f: 'H3O^+', nombre: 'ion hidronio', cen: 'O', lig: [['H'], ['H'], ['H']], geo: 'piramidal trigonal', ang: 111, pl: 1, dip: null, hib: 'sp³', nota: 'Así viaja el H⁺ en el agua: pegado a una molécula de H₂O.' },
    { id: 'AlAq', f: '[Al(H2O)6]^3+', nombre: 'ion hexaacuaaluminio', cen: 'Al', lig: [['O', 1, 2], ['O', 1, 2], ['O', 1, 2], ['O', 1, 2], ['O', 1, 2], ['O', 1, 2]], geo: 'octaédrica', ang: 90, pl: 0, dip: 0, hib: 'sp³d²', nota: 'El Al³⁺ del coagulante rodeado de seis aguas: suelta protones y por eso baja el pH.' },
  ];

  // ---------------------------------------------------------------- Nomenclatura: fórmula, nombre aceptado, otro nombre, función, dónde aparece
  D.COMPUESTOS = [
    ['CaO', 'óxido de calcio', 'cal viva', 'Óxido', 'alcalinizante'], ['Fe2O3', 'óxido de hierro(III)', 'óxido férrico', 'Óxido', 'herrumbre'], ['MnO2', 'óxido de manganeso(IV)', 'dióxido de manganeso', 'Óxido', 'precipitado negro en tuberías'],
    ['CO2', 'dióxido de carbono', 'anhídrido carbónico', 'Óxido', 'acidez del agua natural'], ['SO2', 'dióxido de azufre', 'anhídrido sulfuroso', 'Óxido', 'lluvia ácida'], ['SiO2', 'dióxido de silicio', 'sílice', 'Óxido', 'arena de los filtros'],
    ['H2O2', 'peróxido de hidrógeno', 'agua oxigenada', 'Peróxido', 'oxidante'], ['NaOH', 'hidróxido de sodio', 'soda cáustica', 'Hidróxido', 'ajuste de pH'], ['Ca(OH)2', 'hidróxido de calcio', 'cal hidratada', 'Hidróxido', 'ablandamiento y ajuste de pH'],
    ['Mg(OH)2', 'hidróxido de magnesio', 'leche de magnesia', 'Hidróxido', 'lodo del ablandamiento'], ['Al(OH)3', 'hidróxido de aluminio', 'flóculo de alumbre', 'Hidróxido', 'coagulación'], ['Fe(OH)3', 'hidróxido de hierro(III)', 'hidróxido férrico', 'Hidróxido', 'remoción de hierro'],
    ['HCl', 'ácido clorhídrico', 'ácido muriático', 'Hidrácido', 'limpieza y titulación'], ['H2S', 'ácido sulfhídrico', 'sulfuro de hidrógeno', 'Hidrácido', 'olor a huevo podrido'], ['HF', 'ácido fluorhídrico', 'fluoruro de hidrógeno', 'Hidrácido', 'fluoración'],
    ['H2SO4', 'ácido sulfúrico', 'aceite de vitriolo', 'Oxácido', 'ajuste de pH'], ['HNO3', 'ácido nítrico', 'agua fuerte', 'Oxácido', 'preservar muestras de metales'], ['H2CO3', 'ácido carbónico', 'CO₂ disuelto', 'Oxácido', 'sistema carbonato'], ['H3PO4', 'ácido fosfórico', 'ácido ortofosfórico', 'Oxácido', 'control de corrosión'], ['HClO', 'ácido hipocloroso', 'cloro activo', 'Oxácido', 'desinfección'],
    ['NaCl', 'cloruro de sodio', 'sal común', 'Sal', 'salinidad'], ['CaCl2', 'cloruro de calcio', '–', 'Sal', 'dureza permanente'], ['FeCl3', 'cloruro de hierro(III)', 'cloruro férrico', 'Sal', 'coagulante'], ['NaF', 'fluoruro de sodio', '–', 'Sal', 'fluoración'],
    ['Al2(SO4)3', 'sulfato de aluminio', 'alumbre', 'Sal', 'coagulante'], ['CaSO4', 'sulfato de calcio', 'yeso (hidratado)', 'Sal', 'dureza permanente'], ['MgSO4', 'sulfato de magnesio', 'sal de Epsom (hidratada)', 'Sal', 'dureza permanente'], ['CuSO4', 'sulfato de cobre(II)', 'sulfato cúprico', 'Sal', 'alguicida'], ['FeSO4', 'sulfato de hierro(II)', 'sulfato ferroso', 'Sal', 'coagulante'],
    ['CaCO3', 'carbonato de calcio', 'caliza', 'Sal', 'incrustaciones'], ['Na2CO3', 'carbonato de sodio', 'ceniza de soda', 'Sal', 'ablandamiento'], ['NaHCO3', 'hidrogenocarbonato de sodio', 'bicarbonato de sodio', 'Sal', 'alcalinidad'], ['Ca(HCO3)2', 'hidrogenocarbonato de calcio', 'bicarbonato de calcio', 'Sal', 'dureza temporal'],
    ['NaClO', 'hipoclorito de sodio', 'blanqueador', 'Sal', 'desinfección'], ['Ca(ClO)2', 'hipoclorito de calcio', 'HTH', 'Sal', 'desinfección'], ['KMnO4', 'permanganato de potasio', '–', 'Sal', 'oxidar hierro y manganeso'], ['K2Cr2O7', 'dicromato de potasio', '–', 'Sal', 'ensayo de DQO'], ['KNO3', 'nitrato de potasio', 'salitre', 'Sal', 'fertilizante'], ['NH4Cl', 'cloruro de amonio', 'sal amoníaco', 'Sal', 'cloraminas'], ['AgCl', 'cloruro de plata', '–', 'Sal', 'ensayo de cloruros'],
  ];

  // Iones para armar fórmulas. rom y tr: estado de oxidación y nombre tradicional, solo si el metal tiene más de uno. ac: ácido que forma con H⁺.
  // bin: 1 si el nombre con prefijos (dicloruro, trióxido…) se usa. trad: nombre tradicional del anión cuando es distinto.
  D.CATIONES = {
    H: { f: 'H^+', nombre: 'hidrógeno' }, Na: { f: 'Na^+', nombre: 'sodio' }, K: { f: 'K^+', nombre: 'potasio' }, NH4: { f: 'NH4^+', nombre: 'amonio' }, Ag: { f: 'Ag^+', nombre: 'plata' },
    Mg: { f: 'Mg^2+', nombre: 'magnesio' }, Ca: { f: 'Ca^2+', nombre: 'calcio' }, Zn: { f: 'Zn^2+', nombre: 'zinc' }, Al: { f: 'Al^3+', nombre: 'aluminio' },
    Fe2: { f: 'Fe^2+', nombre: 'hierro', rom: 'II', tr: 'ferroso' }, Fe3: { f: 'Fe^3+', nombre: 'hierro', rom: 'III', tr: 'férrico' }, Cu1: { f: 'Cu^+', nombre: 'cobre', rom: 'I', tr: 'cuproso' }, Cu2: { f: 'Cu^2+', nombre: 'cobre', rom: 'II', tr: 'cúprico' },
    Mn2: { f: 'Mn^2+', nombre: 'manganeso', rom: 'II', tr: 'manganoso' }, Pb2: { f: 'Pb^2+', nombre: 'plomo', rom: 'II', tr: 'plumboso' },
  };
  D.ANIONES = {
    O: { f: 'O^2-', nombre: 'óxido', bin: 1 }, OH: { f: 'OH^-', nombre: 'hidróxido', bin: 1 }, F: { f: 'F^-', nombre: 'fluoruro', bin: 1, ac: 'fluorhídrico' }, Cl: { f: 'Cl^-', nombre: 'cloruro', bin: 1, ac: 'clorhídrico' }, S: { f: 'S^2-', nombre: 'sulfuro', bin: 1, ac: 'sulfhídrico' },
    NO3: { f: 'NO3^-', nombre: 'nitrato', ac: 'nítrico' }, NO2: { f: 'NO2^-', nombre: 'nitrito', ac: 'nitroso' }, SO4: { f: 'SO4^2-', nombre: 'sulfato', ac: 'sulfúrico' }, SO3: { f: 'SO3^2-', nombre: 'sulfito', ac: 'sulfuroso' },
    CO3: { f: 'CO3^2-', nombre: 'carbonato', ac: 'carbónico' }, HCO3: { f: 'HCO3^-', nombre: 'hidrogenocarbonato', trad: 'bicarbonato', ac: 'carbónico' }, PO4: { f: 'PO4^3-', nombre: 'fosfato', ac: 'fosfórico' }, ClO: { f: 'ClO^-', nombre: 'hipoclorito', ac: 'hipocloroso' }, MnO4: { f: 'MnO4^-', nombre: 'permanganato', ac: 'permangánico' },
  };

  // ---------------------------------------------------------------- Reacciones para balancear
  D.REACCIONES = [
    { id: 'alumbre', e: 'Al2(SO4)3 + Ca(HCO3)2 -> Al(OH)3 + CaSO4 + CO2', n: 'Coagulación con alumbre', tipo: 'doble desplazamiento', agua: 1, dice: 'El alumbre consume alcalinidad, forma el flóculo Al(OH)₃ y suelta CO₂, que baja el pH.' },
    { id: 'ablandar', e: 'Ca(HCO3)2 + Ca(OH)2 -> CaCO3 + H2O', n: 'Ablandamiento con cal', tipo: 'ácido-base con precipitación', agua: 1, dice: 'La cal convierte el bicarbonato en carbonato, y el calcio precipita: sale el doble del que entró con la dureza.' },
    { id: 'soda', e: 'CaCl2 + Na2CO3 -> CaCO3 + NaCl', n: 'Ablandamiento con soda', tipo: 'doble desplazamiento', agua: 1, dice: 'La dureza permanente (cloruros y sulfatos) sale con carbonato de sodio.' },
    { id: 'hierro', e: 'Fe^2+ + O2 + H2O -> Fe(OH)3 + H^+', n: 'Oxidación del hierro con aire', tipo: 'redox con precipitación', agua: 1, dice: 'El Fe²⁺ disuelto pasa a Fe³⁺ y precipita; los H⁺ consumen alcalinidad.' },
    { id: 'manganeso', e: 'Mn^2+ + MnO4^- + H2O -> MnO2 + H^+', n: 'Manganeso con permanganato', tipo: 'redox con precipitación', agua: 1, dice: 'El Mn²⁺ sube a +4 y el del permanganato baja de +7 a +4: los dos terminan como MnO₂.' },
    { id: 'cloro', e: 'Cl2 + H2O -> HClO + HCl', n: 'Cloro en agua', tipo: 'redox (dismutación)', agua: 1, dice: 'El mismo cloro se oxida a +1 (HClO, desinfectante) y se reduce a −1 (HCl).' },
    { id: 'quiebre', e: 'NH3 + HClO -> N2 + H2O + HCl', n: 'Punto de quiebre', tipo: 'redox', agua: 1, dice: 'El cloro oxida el amoníaco a N₂: 1,5 mol de Cl₂ por mol de N, o 7,6 mg de Cl₂ por mg de N.' },
    { id: 'nitrif', e: 'NH4^+ + O2 -> NO3^- + H^+ + H2O', n: 'Nitrificación', tipo: 'redox biológica', agua: 1, dice: 'Las bacterias gastan 4,57 mg de O₂ por cada mg de nitrógeno amoniacal.' },
    { id: 'dbo', e: 'C6H12O6 + O2 -> CO2 + H2O', n: 'Degradación de materia orgánica (DBO)', tipo: 'redox biológica', agua: 1, dice: 'Cada gramo de glucosa pide 1,07 g de O₂: eso es lo que mide la DBO última.' },
    { id: 'pirita', e: 'FeS2 + O2 + H2O -> Fe(OH)3 + H2SO4', n: 'Drenaje ácido de mina', tipo: 'redox', agua: 1, dice: 'La pirita expuesta al aire produce ácido sulfúrico y lodo ocre.' },
    { id: 'neutra', e: 'H2SO4 + NaOH -> Na2SO4 + H2O', n: 'Neutralización', tipo: 'neutralización', dice: 'Un ácido de dos protones necesita dos moles de base.' },
    { id: 'caliza', e: 'CaCO3 + HCl -> CaCl2 + CO2 + H2O', n: 'Ácido sobre caliza', tipo: 'doble desplazamiento con gas', dice: 'La efervescencia es CO₂: así se reconoce la caliza y se limpian incrustaciones.' },
    { id: 'agua', e: 'H2 + O2 -> H2O', n: 'Síntesis del agua', tipo: 'síntesis', dice: 'Dos volúmenes de H₂ por uno de O₂; al revés es la electrólisis.' },
    { id: 'metano', e: 'CH4 + O2 -> CO2 + H2O', n: 'Combustión del metano', tipo: 'combustión', dice: 'El biogás de los digestores de lodos se quema así para producir energía.' },
    { id: 'oxido', e: 'Fe + O2 -> Fe2O3', n: 'Corrosión del hierro', tipo: 'síntesis (redox)', dice: 'Versión simplificada de la herrumbre de una tubería.' },
    { id: 'amoniaco', e: 'N2 + H2 -> NH3', n: 'Síntesis del amoníaco', tipo: 'síntesis', dice: 'Proceso Haber-Bosch: la base de los fertilizantes nitrogenados.' },
  ];

  // ---------------------------------------------------------------- Aguas de ejemplo (composición ilustrativa, no son mediciones)
  D.AGUAS = {
    rio: { nombre: 'Río de montaña', Ca: 12, Mg: 3, Na: 6, K: 1.5, HCO3: 50, Cl: 5, SO4: 8, NO3: 1, Fe: 0.15, Mn: 0.02, NO2: 0.01, F: 0.1, Al: 0.05, PO4: 0.05, Zn: 0.01, Mo: 0, pH: 7.4, T: 23, turb: 8, color: 25, cl2: 0, cot: 2, ct: 800, ec: 120 },
    pozo: { nombre: 'Pozo con dureza y hierro', Ca: 88, Mg: 22, Na: 35, K: 3, HCO3: 340, Cl: 38, SO4: 42, NO3: 2, Fe: 1.4, Mn: 0.35, NO2: 0.02, F: 0.3, Al: 0.02, PO4: 0.1, Zn: 0.05, Mo: 0, pH: 6.9, T: 27, turb: 4, color: 18, cl2: 0, cot: 1, ct: 15, ec: 0 },
    costero: { nombre: 'Pozo costero salinizado', Ca: 95, Mg: 60, Na: 430, K: 14, HCO3: 290, Cl: 760, SO4: 125, NO3: 8, Fe: 0.2, Mn: 0.05, NO2: 0.02, F: 0.4, Al: 0.02, PO4: 0.05, Zn: 0.02, Mo: 0.01, pH: 7.3, T: 28, turb: 1, color: 5, cl2: 0, cot: 1, ct: 5, ec: 0 },
    red: { nombre: 'Agua tratada en la red', Ca: 20, Mg: 4, Na: 10, K: 2, HCO3: 48, Cl: 18, SO4: 27, NO3: 1.5, Fe: 0.05, Mn: 0.02, NO2: 0.01, F: 0.2, Al: 0.08, PO4: 0.05, Zn: 0.02, Mo: 0, pH: 7.3, T: 25, turb: 0.8, color: 5, cl2: 0.9, cot: 1.5, ct: 0, ec: 0 },
  };
  // ====================================================================== Datos de los módulos ampliados (versión 2)
  // Constantes físicas CODATA 2018 (Tiesinga et al., 2021).
  Object.assign(D.CTE, { h: 6.62607015e-34, c: 299792458, kB: 1.380649e-23, e: 1.602176634e-19, me: 9.1093837015e-31, u: 1.66053906660e-27, a0: 52.9177210903, Ry: 13.605693122994, hc: 1239.841984, uMeV: 931.49410242, mH: 1.00782503223, mn: 1.00866491595, meU: 5.48579909065e-4, bar: 1e5, atm: 101325 });

  // Propiedades periódicas, Z = 1…86: 1.ª y 2.ª energía de ionización (eV, NIST ASD), afinidad electrónica (eV; «<» = el anión no es estable,
  // «-» = sin dato) y radio covalente de enlace simple (pm; Pyykkö y Atsumi, 2009). Tomadas de la biblioteca mendeleev 1.4.
  const PER = '13.598 - 0.754 32|24.587 54.42 < 46|5.392 75.64 0.618 133|9.323 18.21 < 102|8.298 25.15 0.28 85|11.26 24.38 1.262 75|14.534 29.6 < 71|13.618 35.12 1.461 63|17.423 34.97 3.401 64|21.565 40.96 < 67|5.139 47.29 0.548 155|7.646 15.04 < 139|5.986 18.83 0.433 126|8.152 16.35 1.39 116|10.487 19.77 0.747 111|10.36 23.34 2.077 103|12.968 23.81 3.613 99|15.76 27.63 < 96|4.341 31.62 0.501 196|6.113 11.87 0.025 171|6.561 12.8 0.188 148|6.828 13.58 0.079 136|6.746 14.63 0.525 134|6.767 16.49 0.666 122|7.434 15.64 < 119|7.902 16.2 0.151 116|7.881 17.08 0.662 111|7.64 18.17 1.156 110|7.726 20.29 1.235 112|9.394 17.96 < 118|5.999 20.52 0.43 124|7.899 15.93 1.233 121|9.789 18.59 0.804 121|9.752 21.2 2.021 116|11.814 21.59 3.364 114|14 24.36 < 117|4.177 27.29 0.486 210|5.695 11.03 0.048 185|6.217 12.22 0.307 163|6.634 13.13 0.426 154|6.759 14.32 0.917 147|7.092 16.16 0.748 138|7.119 15.26 0.55 128|7.361 16.76 1.05 125|7.459 18.08 1.137 125|8.337 19.43 0.562 120|7.576 21.48 1.302 128|8.994 16.91 < 136|5.786 18.87 0.3 142|7.344 14.63 1.112 140|8.608 16.63 1.046 140|9.01 18.6 1.971 136|10.451 19.13 3.059 133|12.13 20.98 < 131|3.894 23.16 0.472 232|5.212 10 0.145 196|5.577 11.18 0.47 180|5.539 10.96 0.65 163|5.47 10.63 0.962 176|5.525 10.78 1.916 174|5.582 10.94 - 173|5.644 11.08 - 172|5.67 11.24 0.864 168|6.15 12.08 - 169|5.864 11.51 1.165 168|5.939 11.65 0.352 167|6.021 11.78 - 166|6.108 11.92 - 165|6.184 12.06 1.029 164|6.254 12.18 < 170|5.426 14.13 0.34 162|6.825 14.61 0.014 152|7.55 16.2 0.322 146|7.864 16.37 0.816 137|7.834 16.6 0.15 131|8.438 17 1.1 129|8.967 17 1.564 122|8.959 18.56 2.128 123|9.226 20.2 2.309 124|10.438 18.76 < 133|6.108 20.43 0.377 144|7.417 15.03 0.357 144|7.286 16.7 0.942 151|8.418 19.3 1.9 145|9.318 17.88 2.8 147|10.748 18.99 < 142';
  PER.split('|').forEach((f, i) => { const [a, b, c, d] = f.split(' '), e = D.POR_Z[i + 1]; if (!e) return; e.ie1 = Number(a); e.ie2 = b === '-' ? null : Number(b); e.ea = c === '-' ? null : c === '<' ? '<' : Number(c); e.rcov = Number(d); });

  // Isótopos: masa atómica (u, AME2020) y abundancia natural (% en número de átomos; 0 = radiactivo, sin abundancia estable). Biblioteca mendeleev 1.4.
  const ISO = 'H-1 1.00782503 99.9855|H-2 2.01410178 0.0145|H-3 3.01604928 0|He-3 3.01602932 0.0002|He-4 4.00260325 99.9998|Li-6 6.01512289 4.85|Li-7 7.01600343 95.15|Be-9 9.01218306 100|B-10 10.01293686 19.65|B-11 11.00930517 80.35|C-12 12.00000000 98.94|C-13 13.00335484 1.06|C-14 14.00324199 0|N-14 14.00307400 99.6205|N-15 15.00010890 0.3795|O-16 15.99491462 99.757|O-17 16.99913176 0.0384|O-18 17.99915961 0.2045|F-19 18.99840316 100|Ne-20 19.99244018 90.48|Ne-21 20.99384669 0.27|Ne-22 21.99138511 9.25|Na-23 22.98976928 100|Mg-24 23.98504169 78.965|Mg-25 24.98583697 10.011|Mg-26 25.98259297 11.025|Al-27 26.98153841 100|Si-28 27.97692653 92.2545|Si-29 28.97649466 4.672|Si-30 29.97377014 3.0735|P-31 30.97376200 100|S-32 31.97207117 94.85|S-33 32.97145891 0.763|S-34 33.96786701 4.365|S-36 35.96708069 0.0158|Cl-35 34.96885269 75.8|Cl-37 36.96590257 24.2|Ar-36 35.96754511 0.3336|Ar-38 37.96273210 0.0629|Ar-40 39.96238312 99.6035|K-39 38.96370648 93.2581|K-40 39.96399816 0.0117|K-41 40.96182526 6.7302|Ca-40 39.96259085 96.941|Ca-42 41.95861778 0.647|Ca-43 42.95876638 0.135|Ca-44 43.95548149 2.086|Ca-46 45.95368773 0.004|Ca-48 47.95252265 0.187|Sc-45 44.95590705 100|Ti-46 45.95262636 8.25|Ti-47 46.95175749 7.44|Ti-48 47.94794068 73.72|Ti-49 48.94786439 5.41|Ti-50 49.94478562 5.18|V-50 49.94715668 0.25|V-51 50.94395766 99.75|Cr-50 49.94604221 4.345|Cr-52 51.94050471 83.789|Cr-53 52.94064630 9.501|Cr-54 53.93887736 2.365|Mn-55 54.93804304 100|Fe-54 53.93960819 5.845|Fe-56 55.93493554 91.754|Fe-57 56.93539195 2.119|Fe-58 57.93327358 0.282|Co-59 58.93319352 100|Co-60 59.93381554 0|Ni-58 57.93534165 68.0769|Ni-60 59.93078513 26.2231|Ni-61 60.93105482 1.1399|Ni-62 61.92834475 3.6345|Ni-64 63.92796623 0.9256|Cu-63 62.92959712 69.15|Cu-65 64.92778948 30.85|Zn-64 63.92914178 49.17|Zn-66 65.92603364 27.73|Zn-67 66.92712742 4.04|Zn-68 67.92484423 18.45|Zn-70 69.92531917 0.61|Br-79 78.91833757 50.65|Br-81 80.91628820 49.35|Ag-107 106.90509151 51.839|Ag-109 108.90475578 48.161|I-127 126.90447259 100|Cs-133 132.90545196 100|Au-197 196.96657010 100|Pb-204 203.97304351 1.4|Pb-206 205.97446521 24.1|Pb-207 206.97589682 22.1|Pb-208 207.97665201 52.4|U-234 234.04095030 0.0054|U-235 235.04392812 0.7204|U-238 238.05078694 99.2742';
  D.ISOTOPOS = {};
  ISO.split('|').forEach((f) => { const [k, m, ab] = f.split(' '), [s, A] = k.split('-'); (D.ISOTOPOS[s] = D.ISOTOPOS[s] || []).push({ A: Number(A), m: Number(m), ab: Number(ab) }); });

  // Gases: temperatura crítica (K) y presión crítica (bar) (CRC Handbook; IAPWS para el agua). Las constantes de van der Waals salen de ellas.
  D.GASES = {
    He: { f: 'He', nombre: 'helio', Tc: 5.195, Pc: 2.283 }, Ne: { f: 'Ne', nombre: 'neón', Tc: 44.4, Pc: 26.62 }, Ar: { f: 'Ar', nombre: 'argón', Tc: 150.69, Pc: 48.63 },
    H2: { f: 'H2', nombre: 'hidrógeno', Tc: 33.145, Pc: 12.964 }, N2: { f: 'N2', nombre: 'nitrógeno', Tc: 126.19, Pc: 33.958 }, O2: { f: 'O2', nombre: 'oxígeno', Tc: 154.58, Pc: 50.43 },
    Cl2: { f: 'Cl2', nombre: 'cloro', Tc: 416.87, Pc: 76.42 }, CO2: { f: 'CO2', nombre: 'dióxido de carbono', Tc: 304.13, Pc: 73.77 }, CH4: { f: 'CH4', nombre: 'metano', Tc: 190.56, Pc: 45.99 },
    NH3: { f: 'NH3', nombre: 'amoníaco', Tc: 405.56, Pc: 113.63 }, H2O: { f: 'H2O', nombre: 'vapor de agua', Tc: 647.096, Pc: 220.64 }, C3H8: { f: 'C3H8', nombre: 'propano', Tc: 369.89, Pc: 42.51 },
    SO2: { f: 'SO2', nombre: 'dióxido de azufre', Tc: 430.64, Pc: 78.87 },
  };

  // Termoquímica a 298,15 K: ΔH°f (kJ/mol), ΔG°f (kJ/mol), S° (J/(mol·K)). Tablas NBS (Wagman et al., 1982), las mismas de los apéndices de Chang y de Brown.
  D.TERMO = {
    'H2(g)': [0, 0, 130.684], 'O2(g)': [0, 0, 205.138], 'N2(g)': [0, 0, 191.61], 'Cl2(g)': [0, 0, 223.066], 'C(s)': [0, 0, 5.74], 'C(diamante)': [1.895, 2.9, 2.377], 'S(s)': [0, 0, 31.8],
    'Fe(s)': [0, 0, 27.28], 'Al(s)': [0, 0, 28.33], 'Na(s)': [0, 0, 51.21], 'Ca(s)': [0, 0, 41.42], 'Mg(s)': [0, 0, 32.68], 'Cu(s)': [0, 0, 33.15],
    'H2O(l)': [-285.83, -237.129, 69.91], 'H2O(g)': [-241.818, -228.572, 188.825], 'H2O2(l)': [-187.78, -120.35, 109.6], 'O3(g)': [142.7, 163.2, 238.93],
    'CO(g)': [-110.525, -137.168, 197.674], 'CO2(g)': [-393.509, -394.359, 213.74], 'CH4(g)': [-74.81, -50.72, 186.264], 'C2H6(g)': [-84.68, -32.82, 229.6],
    'C2H4(g)': [52.26, 68.15, 219.56], 'C2H2(g)': [226.73, 209.2, 200.94], 'C3H8(g)': [-103.85, -23.49, 269.91], 'CH3OH(l)': [-238.66, -166.27, 126.8],
    'C2H5OH(l)': [-277.69, -174.78, 160.7], 'CH3COOH(l)': [-484.5, -389.9, 159.8], 'C6H12O6(s)': [-1273.3, -910.4, 212.1],
    'NH3(g)': [-46.11, -16.45, 192.45], 'NO(g)': [90.25, 86.55, 210.76], 'NO2(g)': [33.18, 51.31, 240.06], 'N2O4(g)': [9.16, 97.89, 304.29],
    'HCl(g)': [-92.307, -95.299, 186.908], 'SO2(g)': [-296.83, -300.194, 248.22], 'SO3(g)': [-395.72, -371.06, 256.76], 'H2SO4(l)': [-813.989, -690.003, 156.904],
    'NaCl(s)': [-411.153, -384.138, 72.13], 'NaOH(s)': [-425.609, -379.494, 64.455], 'NaHCO3(s)': [-950.81, -851, 101.7], 'Na2CO3(s)': [-1130.68, -1044.44, 134.98],
    'CaCO3(s)': [-1206.92, -1128.79, 92.9], 'CaO(s)': [-635.09, -604.03, 39.75], 'Ca(OH)2(s)': [-986.09, -898.49, 83.39], 'MgO(s)': [-601.7, -569.43, 26.94],
    'Fe2O3(s)': [-824.2, -742.2, 87.4], 'Al2O3(s)': [-1675.7, -1582.3, 50.92], 'CuO(s)': [-157.3, -129.7, 42.63],
  };
  // Entalpías de enlace promedio (kJ/mol; Brown et al., 2014, tabla 8.4). Sirven solo para gases y dan una estimación.
  D.ENLACES = { 'H–H': 436, 'C–H': 413, 'C–C': 348, 'C=C': 614, 'C≡C': 839, 'N–H': 391, 'N≡N': 941, 'O–H': 463, 'O=O': 495, 'C–O': 358, 'C=O': 799, 'H–Cl': 431, 'Cl–Cl': 242, 'C–Cl': 328 };

  // Potenciales estándar de reducción a 25 °C (V frente al electrodo estándar de hidrógeno; CRC Handbook, Haynes, 2016).
  D.POTENCIALES = {
    Li: { ion: 'Li^+', n: 1, E: -3.0401, nombre: 'litio' }, K: { ion: 'K^+', n: 1, E: -2.931, nombre: 'potasio' }, Ca: { ion: 'Ca^2+', n: 2, E: -2.868, nombre: 'calcio' }, Na: { ion: 'Na^+', n: 1, E: -2.71, nombre: 'sodio' },
    Mg: { ion: 'Mg^2+', n: 2, E: -2.372, nombre: 'magnesio' }, Al: { ion: 'Al^3+', n: 3, E: -1.662, nombre: 'aluminio' }, Zn: { ion: 'Zn^2+', n: 2, E: -0.7618, nombre: 'cinc', color: '#E8EEF2' },
    Fe: { ion: 'Fe^2+', n: 2, E: -0.447, nombre: 'hierro', color: '#CFE7C4' }, Cd: { ion: 'Cd^2+', n: 2, E: -0.403, nombre: 'cadmio' }, Ni: { ion: 'Ni^2+', n: 2, E: -0.257, nombre: 'níquel', color: '#7CCB8A' },
    Sn: { ion: 'Sn^2+', n: 2, E: -0.1375, nombre: 'estaño' }, Pb: { ion: 'Pb^2+', n: 2, E: -0.1262, nombre: 'plomo' }, H2: { ion: 'H^+', n: 2, E: 0, nombre: 'hidrógeno (EEH)', gas: true },
    Cu: { ion: 'Cu^2+', n: 2, E: 0.3419, nombre: 'cobre', color: '#3D8FD6' }, Ag: { ion: 'Ag^+', n: 1, E: 0.7996, nombre: 'plata' }, Au: { ion: 'Au^3+', n: 3, E: 1.498, nombre: 'oro', color: '#F2D27A' },
  };
  // Pares redox para el método del ion-electrón: oxidante, reductor y E° en medio ácido (V, CRC; null si no se usa).
  D.PARES = [
    { id: 'mno4', ox: 'MnO4^-', red: 'Mn^2+', E: 1.507, n: 'Permanganato → manganeso(II)' }, { id: 'mno4b', ox: 'MnO4^-', red: 'MnO2', E: 1.679, n: 'Permanganato → dióxido de manganeso' },
    { id: 'cr2o7', ox: 'Cr2O7^2-', red: 'Cr^3+', E: 1.232, n: 'Dicromato → cromo(III)' }, { id: 'h2o2', ox: 'H2O2', red: 'H2O', E: 1.776, n: 'Peróxido de hidrógeno → agua' },
    { id: 'hclo', ox: 'HClO', red: 'Cl^-', E: 1.482, n: 'Ácido hipocloroso → cloruro' }, { id: 'clo', ox: 'ClO^-', red: 'Cl^-', E: null, n: 'Hipoclorito → cloruro (medio básico)' }, { id: 'cl2', ox: 'Cl2', red: 'Cl^-', E: 1.35827, n: 'Cloro → cloruro' },
    { id: 'o2', ox: 'O2', red: 'H2O', E: 1.229, n: 'Oxígeno → agua' }, { id: 'mno2', ox: 'MnO2', red: 'Mn^2+', E: 1.224, n: 'Dióxido de manganeso → manganeso(II)' },
    { id: 'io3', ox: 'IO3^-', red: 'I2', E: 1.195, n: 'Yodato → yodo' }, { id: 'br2', ox: 'Br2', red: 'Br^-', E: 1.066, n: 'Bromo → bromuro' },
    { id: 'no3', ox: 'NO3^-', red: 'NO', E: 0.957, n: 'Nitrato → monóxido de nitrógeno' }, { id: 'no3b', ox: 'NO3^-', red: 'NO2', E: 0.803, n: 'Nitrato → dióxido de nitrógeno' },
    { id: 'ag', ox: 'Ag^+', red: 'Ag', E: 0.7996, n: 'Plata(I) → plata' }, { id: 'fe3', ox: 'Fe^3+', red: 'Fe^2+', E: 0.771, n: 'Hierro(III) → hierro(II)' },
    { id: 'o2h2o2', ox: 'O2', red: 'H2O2', E: 0.695, n: 'Oxígeno → peróxido de hidrógeno' }, { id: 'i2', ox: 'I2', red: 'I^-', E: 0.5355, n: 'Yodo → yoduro' },
    { id: 'cu', ox: 'Cu^2+', red: 'Cu', E: 0.3419, n: 'Cobre(II) → cobre' }, { id: 'sn', ox: 'Sn^4+', red: 'Sn^2+', E: 0.151, n: 'Estaño(IV) → estaño(II)' },
    { id: 's', ox: 'S', red: 'H2S', E: 0.142, n: 'Azufre → sulfuro de hidrógeno' }, { id: 's4o6', ox: 'S4O6^2-', red: 'S2O3^2-', E: 0.08, n: 'Tetrationato → tiosulfato' },
    { id: 'h', ox: 'H^+', red: 'H2', E: 0, n: 'Ion hidrógeno → hidrógeno' }, { id: 'so4', ox: 'SO4^2-', red: 'SO3^2-', E: null, n: 'Sulfato → sulfito' },
    { id: 'co2', ox: 'CO2', red: 'C2O4^2-', E: null, n: 'Dióxido de carbono → oxalato' }, { id: 'fe2', ox: 'Fe^2+', red: 'Fe', E: -0.447, n: 'Hierro(II) → hierro' },
    { id: 'zn', ox: 'Zn^2+', red: 'Zn', E: -0.7618, n: 'Cinc(II) → cinc' }, { id: 'bro3', ox: 'BrO3^-', red: 'Br^-', E: 1.423, n: 'Bromato → bromuro' },
    { id: 'acetico', ox: 'CH3COOH', red: 'C2H5OH', E: null, n: 'Ácido acético → etanol' }, { id: 'cno', ox: 'CNO^-', red: 'CN^-', E: null, n: 'Cianato → cianuro' },
    { id: 'nitrato', ox: 'NO3^-', red: 'NH4^+', E: 0.88, n: 'Nitrato → amonio' }, { id: 'arsenico', ox: 'H3AsO4', red: 'H3AsO3', E: 0.56, n: 'Arseniato → arsenito' },
  ];

  // Disolventes para propiedades coligativas (Chang y Goldsby, 2013, tabla 12.2): punto de congelación y ebullición normales (°C), Kf y Kb (°C·kg/mol), masa molar y densidad a 20–25 °C.
  D.SOLVENTES = {
    agua: { nombre: 'agua', f: 'H2O', Tf: 0, Kf: 1.86, Tb: 100, Kb: 0.52, rho: 0.997, dHvap: 40.66, dHfus: 6.01 }, benceno: { nombre: 'benceno', f: 'C6H6', Tf: 5.5, Kf: 5.12, Tb: 80.1, Kb: 2.53, rho: 0.876 },
    etanol: { nombre: 'etanol', f: 'C2H5OH', Tf: -117.3, Kf: 1.99, Tb: 78.4, Kb: 1.22, rho: 0.789 }, acetico: { nombre: 'ácido acético', f: 'CH3COOH', Tf: 16.6, Kf: 3.9, Tb: 117.9, Kb: 2.93, rho: 1.049 },
    ciclohexano: { nombre: 'ciclohexano', f: 'C6H12', Tf: 6.6, Kf: 20, Tb: 80.7, Kb: 2.79, rho: 0.779 },
  };
  // Solutos: factor de van ’t Hoff ideal y medido en disolución acuosa 0,0500 m (Chang y Goldsby, 2013, tabla 12.3).
  D.SOLUTOS_COL = {
    sacarosa: { nombre: 'sacarosa', f: 'C12H22O11', i: 1, im: 1 }, glucosa: { nombre: 'glucosa', f: 'C6H12O6', i: 1, im: 1 }, urea: { nombre: 'urea', f: 'CO(NH2)2', i: 1, im: 1 },
    glicol: { nombre: 'etilenglicol', f: 'C2H6O2', i: 1, im: 1 }, NaCl: { nombre: 'cloruro de sodio', f: 'NaCl', i: 2, im: 1.9 }, MgSO4: { nombre: 'sulfato de magnesio', f: 'MgSO4', i: 2, im: 1.3 },
    MgCl2: { nombre: 'cloruro de magnesio', f: 'MgCl2', i: 3, im: 2.7 }, FeCl3: { nombre: 'cloruro de hierro(III)', f: 'FeCl3', i: 4, im: 3.4 },
  };

  // Ley de Henry a 25 °C: KH (mol/(L·atm)), −d ln KH/d(1/T) (K), difusividad en agua (cm²/s) y fracción en el aire seco (Sander, 2015; Cussler, 2009).
  // El CO₂ usa la constante de Plummer y Busenberg (1982) para quedar igual al resto del laboratorio.
  D.HENRY = {
    O2: { nombre: 'oxígeno', KH: 1.27e-3, dT: 1500, D: 2.1e-5, aire: 0.2095 }, N2: { nombre: 'nitrógeno', KH: 6.4e-4, dT: 1300, D: 1.88e-5, aire: 0.7808 },
    CO2: { nombre: 'dióxido de carbono', KH: 3.4e-2, dT: 2400, D: 1.92e-5, aire: 4.2e-4 }, H2S: { nombre: 'sulfuro de hidrógeno', KH: 0.1, dT: 2100, D: 1.41e-5, aire: 0, pKa: 7.0 },
    CH4: { nombre: 'metano', KH: 1.4e-3, dT: 1600, D: 1.49e-5, aire: 1.9e-6 }, NH3: { nombre: 'amoníaco', KH: 59, dT: 4200, D: 1.64e-5, aire: 0 },
  };

  // Hidróxidos metálicos: M(OH)n(s) + n H⁺ = Mⁿ⁺ + n H₂O (log *Ks) y Mⁿ⁺ + i H₂O = M(OH)ᵢ + i H⁺ (log *βᵢ). Base WATEQ4F de PHREEQC, salvo
  // Fe(OH)₂, de Stumm y Morgan (1996). Límite en agua potable de la Resolución 2115 de 2007 (mg/L). Al y Fe(III) usan el modelo de la coagulación.
  D.METALES = {
    Cu: { nombre: 'cobre(II)', solido: 'Cu(OH)2', z: 2, logKs: 8.64, b: [-8.0, -13.68, -26.9, -39.6], norma: 1, color: '#5AA7E0' },
    Zn: { nombre: 'cinc', solido: 'Zn(OH)2', z: 2, logKs: 12.45, b: [-8.96, -16.9, -28.4, -41.2], norma: 3, color: '#EEF3F6' },
    Cd: { nombre: 'cadmio', solido: 'Cd(OH)2', z: 2, logKs: 13.65, b: [-10.08, -20.35, -33.3, -47.35], norma: 0.003, color: '#F1EDE4' },
    Ni: { nombre: 'níquel', solido: 'Ni(OH)2', z: 2, logKs: 10.8, b: [-9.86, -19.0, -30.0], norma: 0.02, color: '#8DD39B' },
    Pb: { nombre: 'plomo', solido: 'PbO', z: 2, logKs: 12.72, b: [-7.71, -17.12, -28.06, -39.7], norma: 0.01, color: '#F0E2B6' },
    Mn: { nombre: 'manganeso(II)', solido: 'Mn(OH)2', z: 2, logKs: 15.2, b: [-10.59, null, -34.8], norma: 0.1, color: '#E8D3C0' },
    Fe2: { nombre: 'hierro(II)', solido: 'Fe(OH)2', z: 2, logKs: 12.9, b: [-9.5, -20.57, -31.0], norma: 0.3, color: '#BFD9A8', el: 'Fe' },
    Al: { nombre: 'aluminio', solido: 'Al(OH)3', z: 3, logKs: 10.8, b: [-5.0, -10.1, -16.9, -22.7], norma: 0.2, color: '#F4F6F7' },
    Fe3: { nombre: 'hierro(III)', solido: 'Fe(OH)3', z: 3, logKs: 4.891, b: [-2.19, -5.67, -12.56, -21.6], norma: 0.3, color: '#C9783A', el: 'Fe' },
  };

  // Productos de solubilidad adicionales (25 °C; CRC Handbook, Haynes, 2016).
  Object.assign(D.KPS, {
    AgBr: [5.35e-13, { 'Ag^+': 1, 'Br^-': 1 }], AgI: [8.52e-17, { 'Ag^+': 1, 'I^-': 1 }], Ag2CrO4: [1.12e-12, { 'Ag^+': 2, 'CrO4^2-': 1 }], Ag2SO4: [1.2e-5, { 'Ag^+': 2, 'SO4^2-': 1 }],
    PbCl2: [1.7e-5, { 'Pb^2+': 1, 'Cl^-': 2 }], PbI2: [9.8e-9, { 'Pb^2+': 1, 'I^-': 2 }], BaCO3: [2.58e-9, { 'Ba^2+': 1, 'CO3^2-': 1 }], SrSO4: [3.44e-7, { 'Sr^2+': 1, 'SO4^2-': 1 }],
    'CaC2O4·H2O': [2.32e-9, { 'Ca^2+': 1, 'C2O4^2-': 1 }], MnCO3: [2.24e-11, { 'Mn^2+': 1, 'CO3^2-': 1 }], 'Ni(OH)2': [5.48e-16, { 'Ni^2+': 1, 'OH^-': 2 }], 'Cd(OH)2': [7.2e-15, { 'Cd^2+': 1, 'OH^-': 2 }],
  });
  // Bibliografía (APA 7). Cada módulo cita sus claves en «fuentes»; la página «Referencias» las reúne todas.
  D.BIBLIO = {
    chang: 'Chang, R. y Goldsby, K. A. (2013). <i>Química</i> (11.ª ed.). McGraw-Hill Interamericana.',
    brown: 'Brown, T. L., LeMay, H. E., Bursten, B. E., Murphy, C. J., Woodward, P. M. y Stoltzfus, M. W. (2014). <i>Química: la ciencia central</i> (12.ª ed.). Pearson Educación.',
    petrucci: 'Petrucci, R. H., Herring, F. G., Madura, J. D. y Bissonnette, C. (2011). <i>Química general: principios y aplicaciones modernas</i> (10.ª ed.). Pearson Educación.',
    atkins: 'Atkins, P. y de Paula, J. (2014). <i>Atkins’ physical chemistry</i> (10.ª ed.). Oxford University Press.',
    levine: 'Levine, I. N. (2014). <i>Quantum chemistry</i> (7.ª ed.). Pearson.',
    harris: 'Harris, D. C. (2016). <i>Quantitative chemical analysis</i> (9.ª ed.). W. H. Freeman.',
    pauling: 'Pauling, L. (1960). <i>The nature of the chemical bond</i> (3.ª ed.). Cornell University Press.',
    gillespie: 'Gillespie, R. J. y Hargittai, I. (1991). <i>The VSEPR model of molecular geometry</i>. Allyn and Bacon.',
    iupacRojo: 'Connelly, N. G., Damhus, T., Hartshorn, R. M. y Hutton, A. T. (Eds.). (2005). <i>Nomenclature of inorganic chemistry: IUPAC recommendations 2005</i>. RSC Publishing.',
    iupacPesos: 'Commission on Isotopic Abundances and Atomic Weights. (2021). <i>Standard atomic weights</i>. International Union of Pure and Applied Chemistry. https://www.ciaaw.org/atomic-weights.htm',
    codata: 'Tiesinga, E., Mohr, P. J., Newell, D. B. y Taylor, B. N. (2021). CODATA recommended values of the fundamental physical constants: 2018. <i>Reviews of Modern Physics, 93</i>(2), 025010. https://doi.org/10.1103/RevModPhys.93.025010',
    nist: 'Kramida, A., Ralchenko, Yu., Reader, J. y NIST ASD Team. (2023). <i>NIST Atomic Spectra Database</i> (versión 5.11) [Base de datos]. National Institute of Standards and Technology. https://physics.nist.gov/asd',
    ame: 'Wang, M., Huang, W. J., Kondev, F. G., Audi, G. y Naimi, S. (2021). The AME 2020 atomic mass evaluation (II). Tables, graphs and references. <i>Chinese Physics C, 45</i>(3), 030003. https://doi.org/10.1088/1674-1137/abddaf',
    pyykko: 'Pyykkö, P. y Atsumi, M. (2009). Molecular single-bond covalent radii for elements 1–118. <i>Chemistry – A European Journal, 15</i>(1), 186–197. https://doi.org/10.1002/chem.200800987',
    slater: 'Slater, J. C. (1930). Atomic shielding constants. <i>Physical Review, 36</i>(1), 57–64. https://doi.org/10.1103/PhysRev.36.57',
    mendeleev: 'Mentel, Ł. (2014–2024). <i>mendeleev: A Python resource for properties of chemical elements, ions and isotopes</i> (versión 1.4) [Software]. https://github.com/lmmentel/mendeleev',
    crc: 'Haynes, W. M. (Ed.). (2016). <i>CRC handbook of chemistry and physics</i> (97.ª ed.). CRC Press.',
    nbs: 'Wagman, D. D., Evans, W. H., Parker, V. B., Schumm, R. H., Halow, I., Bailey, S. M., Churney, K. L. y Nuttall, R. L. (1982). The NBS tables of chemical thermodynamic properties. <i>Journal of Physical and Chemical Reference Data, 11</i>(supl. 2).',
    iapws: 'Wagner, W. y Pruß, A. (2002). The IAPWS formulation 1995 for the thermodynamic properties of ordinary water substance for general and scientific use. <i>Journal of Physical and Chemical Reference Data, 31</i>(2), 387–535. https://doi.org/10.1063/1.1461829',
    kell: 'Kell, G. S. (1975). Density, thermal expansivity, and compressibility of liquid water from 0° to 150 °C. <i>Journal of Chemical and Engineering Data, 20</i>(1), 97–105. https://doi.org/10.1021/je60064a005',
    harned: 'Harned, H. S. y Hamer, W. J. (1933). The ionization constant of water and the dissociation of water in potassium chloride solutions from electromotive forces of cells without liquid junction. <i>Journal of the American Chemical Society, 55</i>(6), 2194–2206. https://doi.org/10.1021/ja01333a002',
    davies: 'Davies, C. W. (1962). <i>Ion association</i>. Butterworths.',
    robinson: 'Robinson, R. A. y Stokes, R. H. (1959). <i>Electrolyte solutions</i> (2.ª ed.). Butterworths.',
    pitzer: 'Pitzer, K. S. y Mayorga, G. (1973). Thermodynamics of electrolytes. II. Activity and osmotic coefficients for strong electrolytes with one or both ions univalent. <i>The Journal of Physical Chemistry, 77</i>(19), 2300–2308. https://doi.org/10.1021/j100638a009',
    bard: 'Bard, A. J., Parsons, R. y Jordan, J. (Eds.). (1985). <i>Standard potentials in aqueous solution</i>. Marcel Dekker.',
    bardFaulkner: 'Bard, A. J. y Faulkner, L. R. (2001). <i>Electrochemical methods: Fundamentals and applications</i> (2.ª ed.). John Wiley & Sons.',
    pourbaix: 'Pourbaix, M. (1974). <i>Atlas of electrochemical equilibria in aqueous solutions</i> (2.ª ed. en inglés). National Association of Corrosion Engineers.',
    snoeyink: 'Snoeyink, V. L. y Jenkins, D. (1980). <i>Water chemistry</i>. John Wiley & Sons.',
    stumm: 'Stumm, W. y Morgan, J. J. (1996). <i>Aquatic chemistry: Chemical equilibria and rates in natural waters</i> (3.ª ed.). John Wiley & Sons.',
    benjamin: 'Benjamin, M. M. (2015). <i>Water chemistry</i> (2.ª ed.). Waveland Press.',
    sawyer: 'Sawyer, C. N., McCarty, P. L. y Parkin, G. F. (2003). <i>Chemistry for environmental engineering and science</i> (5.ª ed.). McGraw-Hill.',
    crittenden: 'Crittenden, J. C., Trussell, R. R., Hand, D. W., Howe, K. J. y Tchobanoglous, G. (2012). <i>MWH’s water treatment: Principles and design</i> (3.ª ed.). John Wiley & Sons.',
    edzwald: 'Edzwald, J. K. (Ed.). (2011). <i>Water quality and treatment: A handbook on drinking water</i> (6.ª ed.). American Water Works Association y McGraw-Hill.',
    metcalf: 'Tchobanoglous, G., Stensel, H. D., Tsuchihashi, R. y Burton, F. (2014). <i>Wastewater engineering: Treatment and resource recovery</i> (5.ª ed.). Metcalf & Eddy y McGraw-Hill Education.',
    standard: 'American Public Health Association, American Water Works Association y Water Environment Federation. (2017). <i>Standard methods for the examination of water and wastewater</i> (23.ª ed.). APHA.',
    romeroCalidad: 'Romero Rojas, J. A. (2009). <i>Calidad del agua</i> (3.ª ed.). Escuela Colombiana de Ingeniería.',
    romeroPurificacion: 'Romero Rojas, J. A. (2006). <i>Purificación del agua</i> (2.ª ed.). Escuela Colombiana de Ingeniería.',
    arboleda: 'Arboleda Valencia, J. (2000). <i>Teoría y práctica de la purificación del agua</i> (3.ª ed.). McGraw-Hill.',
    res2115: 'Ministerio de la Protección Social y Ministerio de Ambiente, Vivienda y Desarrollo Territorial. (2007). <i>Resolución 2115 de 2007: por medio de la cual se señalan características, instrumentos básicos y frecuencias del sistema de control y vigilancia para la calidad del agua para consumo humano</i>. Bogotá, Colombia.',
    plummer: 'Plummer, L. N. y Busenberg, E. (1982). The solubilities of calcite, aragonite and vaterite in CO₂-H₂O solutions between 0 and 90 °C, and an evaluation of the aqueous model for the system CaCO₃-CO₂-H₂O. <i>Geochimica et Cosmochimica Acta, 46</i>(6), 1011–1040. https://doi.org/10.1016/0016-7037(82)90056-4',
    langelier: 'Langelier, W. F. (1936). The analytical control of anti-corrosion water treatment. <i>Journal AWWA, 28</i>(10), 1500–1521. https://doi.org/10.1002/j.1551-8833.1936.tb13785.x',
    ryznar: 'Ryznar, J. W. (1944). A new index for determining amount of calcium carbonate scale formed by a water. <i>Journal AWWA, 36</i>(4), 472–486. https://doi.org/10.1002/j.1551-8833.1944.tb20016.x',
    phreeqc: 'Parkhurst, D. L. y Appelo, C. A. J. (2013). <i>Description of input and examples for PHREEQC version 3</i> (U.S. Geological Survey Techniques and Methods, libro 6, cap. A43). U.S. Geological Survey. https://doi.org/10.3133/tm6A43',
    ball: 'Ball, J. W. y Nordstrom, D. K. (1991). <i>User’s manual for WATEQ4F, with revised thermodynamic data base and test cases for calculating speciation of major, trace, and redox elements in natural waters</i> (Open-File Report 91-183). U.S. Geological Survey. https://doi.org/10.3133/ofr91183',
    baes: 'Baes, C. F. y Mesmer, R. E. (1976). <i>The hydrolysis of cations</i>. John Wiley & Sons.',
    morris: 'Morris, J. C. (1966). The acid ionization constant of HOCl from 5 to 35°. <i>The Journal of Physical Chemistry, 70</i>(12), 3798–3805. https://doi.org/10.1021/j100884a007',
    chick: 'Chick, H. (1908). An investigation of the laws of disinfection. <i>Journal of Hygiene, 8</i>(1), 92–158. https://doi.org/10.1017/S0022172400006987',
    epa: 'U.S. Environmental Protection Agency. (1999). <i>Alternative disinfectants and oxidants guidance manual</i> (EPA 815-R-99-014).',
    benson: 'Benson, B. B. y Krause, D. (1984). The concentration and isotopic fractionation of oxygen dissolved in freshwater and seawater in equilibrium with the atmosphere. <i>Limnology and Oceanography, 29</i>(3), 620–632. https://doi.org/10.4319/lo.1984.29.3.0620',
    streeter: 'Streeter, H. W. y Phelps, E. B. (1925). <i>A study of the pollution and natural purification of the Ohio River</i> (Public Health Bulletin n.º 146). U.S. Public Health Service.',
    oconnor: 'O’Connor, D. J. y Dobbins, W. E. (1958). Mechanism of reaeration in natural streams. <i>Transactions of the American Society of Civil Engineers, 123</i>, 641–684.',
    davison: 'Davison, W. y Seed, G. (1983). The kinetics of the oxidation of ferrous iron in synthetic and natural waters. <i>Geochimica et Cosmochimica Acta, 47</i>(1), 67–79. https://doi.org/10.1016/0016-7037(83)90091-1',
    emerson: 'Emerson, K., Russo, R. C., Lund, R. E. y Thurston, R. V. (1975). Aqueous ammonia equilibrium calculations: Effect of pH and temperature. <i>Journal of the Fisheries Research Board of Canada, 32</i>(12), 2379–2383. https://doi.org/10.1139/f75-274',
    sander: 'Sander, R. (2015). Compilation of Henry’s law constants (version 4.0) for water as solvent. <i>Atmospheric Chemistry and Physics, 15</i>(8), 4399–4981. https://doi.org/10.5194/acp-15-4399-2015',
    lewis: 'Lewis, W. K. y Whitman, W. G. (1924). Principles of gas absorption. <i>Industrial & Engineering Chemistry, 16</i>(12), 1215–1220. https://doi.org/10.1021/ie50180a002',
    elimelech: 'Elimelech, M. y Phillip, W. A. (2011). The future of seawater desalination: Energy, technology, and the environment. <i>Science, 333</i>(6043), 712–717. https://doi.org/10.1126/science.1200488',
    mulder: 'Mulder, M. (1996). <i>Basic principles of membrane technology</i> (2.ª ed.). Kluwer Academic.',
    helfferich: 'Helfferich, F. (1962). <i>Ion exchange</i>. McGraw-Hill.',
    thomas: 'Thomas, H. C. (1944). Heterogeneous ion exchange in a flowing system. <i>Journal of the American Chemical Society, 66</i>(10), 1664–1666. https://doi.org/10.1021/ja01238a017',
    langmuir: 'Langmuir, I. (1918). The adsorption of gases on plane surfaces of glass, mica and platinum. <i>Journal of the American Chemical Society, 40</i>(9), 1361–1403. https://doi.org/10.1021/ja02242a004',
    freundlich: 'Freundlich, H. (1907). Über die Adsorption in Lösungen. <i>Zeitschrift für Physikalische Chemie, 57U</i>(1), 385–470. https://doi.org/10.1515/zpch-1907-5723',
    arrhenius: 'Arrhenius, S. (1889). Über die Reaktionsgeschwindigkeit bei der Inversion von Rohrzucker durch Säuren. <i>Zeitschrift für Physikalische Chemie, 4U</i>(1), 226–248. https://doi.org/10.1515/zpch-1889-0416',
    rutherford: 'Rutherford, E. (1911). The scattering of α and β particles by matter and the structure of the atom. <i>Philosophical Magazine, 21</i>(125), 669–688. https://doi.org/10.1080/14786440508637080',
    geiger: 'Geiger, H. y Marsden, E. (1909). On a diffuse reflection of the α-particles. <i>Proceedings of the Royal Society of London. Series A, 82</i>(557), 495–500. https://doi.org/10.1098/rspa.1909.0054',
    thomson: 'Thomson, J. J. (1897). Cathode rays. <i>Philosophical Magazine, 44</i>(269), 293–316. https://doi.org/10.1080/14786449708621070',
    bohr: 'Bohr, N. (1913). On the constitution of atoms and molecules. <i>Philosophical Magazine, 26</i>(151), 1–25. https://doi.org/10.1080/14786441308634955',
    gum: 'Joint Committee for Guides in Metrology. (2008). <i>Evaluation of measurement data: Guide to the expression of uncertainty in measurement</i> (JCGM 100:2008). Bureau International des Poids et Mesures.',
    shannon: 'Shannon, R. D. (1976). Revised effective ionic radii and systematic studies of interatomic distances in halides and chalcogenides. <i>Acta Crystallographica Section A, 32</i>(5), 751–767. https://doi.org/10.1107/S0567739476001551',
    housecroft: 'Housecroft, C. E. y Sharpe, A. G. (2018). <i>Inorganic chemistry</i> (5.ª ed.). Pearson.',
    huber: 'Huber, K. P. y Herzberg, G. (1979). <i>Molecular spectra and molecular structure: IV. Constants of diatomic molecules</i>. Van Nostrand Reinhold.',
    morse: 'Morse, P. M. (1929). Diatomic molecules according to the wave mechanics. II. Vibrational levels. <i>Physical Review, 34</i>(1), 57–64. https://doi.org/10.1103/PhysRev.34.57',
    israelachvili: 'Israelachvili, J. N. (2011). <i>Intermolecular and surface forces</i> (3.ª ed.). Academic Press.',
    london: 'London, F. (1937). The general theory of molecular forces. <i>Transactions of the Faraday Society, 33</i>, 8b–26. https://doi.org/10.1039/TF937330008B',
    bernal: 'Bernal, J. D. y Fowler, R. H. (1933). A theory of water and ionic solution, with particular reference to hydrogen and hydroxyl ions. <i>The Journal of Chemical Physics, 1</i>(8), 515–548. https://doi.org/10.1063/1.1749327',
    franks: 'Franks, F. (2000). <i>Water: A matrix of life</i> (2.ª ed.). Royal Society of Chemistry.',
    piper: 'Piper, A. M. (1944). A graphic procedure in the geochemical interpretation of water-analyses. <i>Eos, Transactions American Geophysical Union, 25</i>(6), 914–928. https://doi.org/10.1029/TR025i006p00914',
    stiff: 'Stiff, H. A. (1951). The interpretation of chemical water analysis by means of patterns. <i>Journal of Petroleum Technology, 3</i>(10), 15–17. https://doi.org/10.2118/951376-G',
    richards: 'Richards, L. A. (Ed.). (1954). <i>Diagnosis and improvement of saline and alkali soils</i> (Agriculture Handbook No. 60). U.S. Department of Agriculture.',
    appelo: 'Appelo, C. A. J. y Postma, D. (2005). <i>Geochemistry, groundwater and pollution</i> (2.ª ed.). Balkema.',
    seinfeld: 'Seinfeld, J. H. y Pandis, S. N. (2016). <i>Atmospheric chemistry and physics: From air pollution to climate change</i> (3.ª ed.). Wiley.',
  };

  // Materiales para medir densidad (g/cm³ a 20 °C). Los medios filtrantes son valores usuales de catálogo.
  D.MATERIALES = { aluminio: ['aluminio', 2.70, '#C9D3D8'], cuarzo: ['cuarzo (arena de filtro)', 2.65, '#EBD9B4'], calcita: ['calcita', 2.71, '#F4F1E6'], vidrio: ['vidrio sodocálcico', 2.50, '#CFE9E4'], pvc: ['PVC rígido', 1.40, '#8FA3AD'], antracita: ['antracita de filtro', 1.55, '#2B2F33'], granate: ['granate de filtro', 4.0, '#9B2F3A'], cinc: ['cinc', 7.13, '#B8C4CB'], hierro: ['hierro', 7.87, '#8A8F96'], laton: ['latón', 8.5, '#D9B24C'], cobre: ['cobre', 8.96, '#C9733B'], plomo: ['plomo', 11.34, '#6E7880'] };
  // Vidriería clase A: capacidad (mL) → tolerancia (mL). Harris (2016), con los límites de ASTM E288 (balones), E969 (pipetas) y E287 (buretas).
  D.VIDRIERIA = { balon: { 10: 0.02, 25: 0.03, 50: 0.05, 100: 0.08, 250: 0.12, 500: 0.2, 1000: 0.3 }, pipeta: { 1: 0.006, 2: 0.006, 5: 0.01, 10: 0.02, 20: 0.03, 25: 0.03, 50: 0.05, 100: 0.08 }, bureta: { 10: 0.02, 25: 0.03, 50: 0.05 } };
  // Láminas para la dispersión de partículas alfa: densidad (g/cm³) y radio atómico (pm).
  D.LAMINAS = { Au: { nombre: 'oro', rho: 19.3, r: 144 }, Pt: { nombre: 'platino', rho: 21.45, r: 139 }, Ag: { nombre: 'plata', rho: 10.49, r: 144 }, Cu: { nombre: 'cobre', rho: 8.96, r: 128 }, Al: { nombre: 'aluminio', rho: 2.70, r: 143 } };
  // Sales iónicas: tipo de red, distancia catión–anión r0 (pm, del parámetro de celda), exponente de Born, ΔH°f y ΔH°disolución (kJ/mol).
  D.SALES_RED = {
    NaCl: { c: 'Na', a: 'Cl', red: 'NaCl', r0: 282.0, n: 8, Hf: -411.2, Hs: 3.9 }, LiF: { c: 'Li', a: 'F', red: 'NaCl', r0: 201.3, n: 6, Hf: -616.0, Hs: 4.7 }, NaF: { c: 'Na', a: 'F', red: 'NaCl', r0: 231.7, n: 7, Hf: -576.6, Hs: 0.9 }, NaBr: { c: 'Na', a: 'Br', red: 'NaCl', r0: 298.7, n: 8.5, Hf: -361.1, Hs: -0.6 }, NaI: { c: 'Na', a: 'I', red: 'NaCl', r0: 323.6, n: 9.5, Hf: -287.8, Hs: -7.5 },
    KCl: { c: 'K', a: 'Cl', red: 'NaCl', r0: 314.6, n: 9, Hf: -436.5, Hs: 17.2 }, KBr: { c: 'K', a: 'Br', red: 'NaCl', r0: 329.9, n: 9.5, Hf: -393.8, Hs: 19.9 }, KI: { c: 'K', a: 'I', red: 'NaCl', r0: 353.3, n: 10.5, Hf: -327.9, Hs: 20.3 }, CsCl: { c: 'Cs', a: 'Cl', red: 'CsCl', r0: 357.1, n: 10.5, Hf: -443.0, Hs: 17.8 },
    MgO: { c: 'Mg', a: 'O', red: 'NaCl', r0: 210.6, n: 7, Hf: -601.6, Hs: null }, CaO: { c: 'Ca', a: 'O', red: 'NaCl', r0: 240.5, n: 8, Hf: -634.9, Hs: null }, CaF2: { c: 'Ca', a: 'F', red: 'CaF2', r0: 236.6, n: 8, Hf: -1228.0, Hs: 11.5 },
  };
  D.MADELUNG = { NaCl: 1.74756, CsCl: 1.76267, CaF2: 2.51939 };
  // Por mol de átomos gaseosos (kJ/mol): atomización, ionizaciones, afinidad electrónica (positiva si libera energía; para el oxígeno, la suma de los dos electrones) y radio iónico de Shannon (pm).
  D.IONICO = {
    Li: { z: 1, at: 159.3, ei: [520.2], r: 76 }, Na: { z: 1, at: 107.5, ei: [495.8], r: 102 }, K: { z: 1, at: 89.0, ei: [418.8], r: 138 }, Cs: { z: 1, at: 76.5, ei: [375.7], r: 167 }, Mg: { z: 2, at: 147.1, ei: [737.7, 1450.7], r: 72 }, Ca: { z: 2, at: 177.8, ei: [589.8, 1145.4], r: 100 },
    F: { z: -1, at: 79.4, ae: 328.2, r: 133 }, Cl: { z: -1, at: 121.3, ae: 348.6, r: 181 }, Br: { z: -1, at: 111.9, ae: 324.5, r: 196 }, I: { z: -1, at: 106.8, ae: 295.2, r: 220 }, O: { z: -2, at: 249.2, ae: -603, r: 140 },
  };
  // Moléculas diatómicas: distancia de equilibrio (pm), número de onda de vibración ωe (cm⁻¹), energía de disociación D0 (kJ/mol), orden de enlace y momento dipolar (D).
  D.DIATOMICAS = {
    H2: { a: 'H', b: 'H', re: 74.14, we: 4401.2, D0: 432.1, ord: 1, mu: 0 }, N2: { a: 'N', b: 'N', re: 109.77, we: 2358.6, D0: 941.6, ord: 3, mu: 0 }, O2: { a: 'O', b: 'O', re: 120.75, we: 1580.2, D0: 493.6, ord: 2, mu: 0 }, F2: { a: 'F', b: 'F', re: 141.19, we: 916.6, D0: 154.6, ord: 1, mu: 0 }, Cl2: { a: 'Cl', b: 'Cl', re: 198.79, we: 559.7, D0: 239.2, ord: 1, mu: 0 }, Br2: { a: 'Br', b: 'Br', re: 228.11, we: 325.3, D0: 190.1, ord: 1, mu: 0 }, I2: { a: 'I', b: 'I', re: 266.6, we: 214.5, D0: 148.8, ord: 1, mu: 0 },
    HF: { a: 'H', b: 'F', re: 91.68, we: 4138.3, D0: 566.2, ord: 1, mu: 1.83 }, HCl: { a: 'H', b: 'Cl', re: 127.46, we: 2990.9, D0: 427.8, ord: 1, mu: 1.11 }, HBr: { a: 'H', b: 'Br', re: 141.44, we: 2649.0, D0: 362.6, ord: 1, mu: 0.83 }, HI: { a: 'H', b: 'I', re: 160.92, we: 2309.0, D0: 294.7, ord: 1, mu: 0.45 }, CO: { a: 'C', b: 'O', re: 112.83, we: 2169.8, D0: 1070.2, ord: 3, mu: 0.11 }, NO: { a: 'N', b: 'O', re: 115.08, we: 1904.2, D0: 626.8, ord: 2.5, mu: 0.16 },
  };
  // Fuerzas entre moléculas iguales: momento dipolar (D), polarizabilidad en volumen (Å³), energía de ionización (eV), ebullición (°C), ΔHvap (kJ/mol) y si forma puentes de hidrógeno.
  D.FUERZAS = {
    H2O: { nombre: 'agua', mu: 1.85, al: 1.48, I: 12.6, Tb: 100, Hv: 40.7, ph: 4 }, NH3: { nombre: 'amoníaco', mu: 1.47, al: 2.26, I: 10.2, Tb: -33.3, Hv: 23.4, ph: 2 }, CH3OH: { nombre: 'metanol', mu: 1.69, al: 3.2, I: 10.9, Tb: 64.6, Hv: 35.2, ph: 2 }, C2H5OH: { nombre: 'etanol', mu: 1.69, al: 5.1, I: 10.5, Tb: 78.3, Hv: 38.6, ph: 2 },
    H2S: { nombre: 'sulfuro de hidrógeno', mu: 0.97, al: 3.8, I: 10.5, Tb: -60.3, Hv: 18.7, ph: 0 }, HCl: { nombre: 'cloruro de hidrógeno', mu: 1.08, al: 2.63, I: 12.7, Tb: -85.1, Hv: 16.2, ph: 0 }, HBr: { nombre: 'bromuro de hidrógeno', mu: 0.78, al: 3.61, I: 11.6, Tb: -66.4, Hv: 17.6, ph: 0 }, HI: { nombre: 'yoduro de hidrógeno', mu: 0.38, al: 5.44, I: 10.4, Tb: -35.6, Hv: 19.8, ph: 0 },
    CHCl3: { nombre: 'cloroformo', mu: 1.06, al: 8.2, I: 11.4, Tb: 61.2, Hv: 29.2, ph: 0 }, CO2: { nombre: 'dióxido de carbono', mu: 0, al: 2.9, I: 13.8, Tb: -78.5, Hv: 25.2, ph: 0, sub: 1 }, CH4: { nombre: 'metano', mu: 0, al: 2.6, I: 12.6, Tb: -161.5, Hv: 8.2, ph: 0 }, O2: { nombre: 'oxígeno', mu: 0, al: 1.58, I: 12.1, Tb: -183.0, Hv: 6.8, ph: 0 }, Cl2: { nombre: 'cloro', mu: 0, al: 4.61, I: 11.5, Tb: -34.0, Hv: 20.4, ph: 0 }, Ar: { nombre: 'argón', mu: 0, al: 1.63, I: 15.8, Tb: -185.8, Hv: 6.4, ph: 0 }, Xe: { nombre: 'xenón', mu: 0, al: 4.01, I: 12.1, Tb: -108.1, Hv: 12.6, ph: 0 },
  };
  // Puntos de ebullición (°C) de los hidruros, periodos 2 a 5.
  D.HIDRUROS = { 'Grupo 14': [['CH4', -161.5], ['SiH4', -112], ['GeH4', -88.5], ['SnH4', -52]], 'Grupo 15': [['NH3', -33.3], ['PH3', -87.7], ['AsH3', -62.5], ['SbH3', -17]], 'Grupo 16': [['H2O', 100], ['H2S', -60.3], ['H2Se', -41.3], ['H2Te', -2]], 'Grupo 17': [['HF', 19.5], ['HCl', -85.1], ['HBr', -66.4], ['HI', -35.6]] };

  // Más productos de solubilidad (25 °C; CRC Handbook). Cu(OH)₂ y Al(OH)₃ amorfo salen de los log Ks de D.METALES.
  Object.assign(D.KPS, {
    'Cu(OH)2': [10 ** (8.64 - 28), { 'Cu^2+': 1, 'OH^-': 2 }], 'Zn(OH)2': [3e-17, { 'Zn^2+': 1, 'OH^-': 2 }], 'Al(OH)3': [10 ** (10.8 - 42), { 'Al^3+': 1, 'OH^-': 3 }], 'Pb(OH)2': [1.43e-20, { 'Pb^2+': 1, 'OH^-': 2 }],
    Ag2CO3: [8.46e-12, { 'Ag^+': 2, 'CO3^2-': 1 }], PbCO3: [7.4e-14, { 'Pb^2+': 1, 'CO3^2-': 1 }], ZnCO3: [1.46e-10, { 'Zn^2+': 1, 'CO3^2-': 1 }], BaCrO4: [1.17e-10, { 'Ba^2+': 1, 'CrO4^2-': 1 }], Ag3PO4: [8.89e-17, { 'Ag^+': 3, 'PO4^3-': 1 }], 'FePO4·2H2O': [9.91e-16, { 'Fe^3+': 1, 'PO4^3-': 1 }], AlPO4: [9.84e-21, { 'Al^3+': 1, 'PO4^3-': 1 }], 'Mg3(PO4)2': [1.04e-24, { 'Mg^2+': 3, 'PO4^3-': 2 }],
  });
})(typeof window !== 'undefined' ? window : globalThis);
