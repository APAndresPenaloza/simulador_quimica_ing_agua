/* Motor de química general, versión 2: átomo hidrogenoide y orbitales, carga nuclear efectiva (Slater), núcleo y defecto de masa,
   gases reales y teoría cinética, termoquímica y energía libre, cinética, propiedades coligativas, solubilidad con ion común,
   celdas electroquímicas y electrólisis, método del ion-electrón, fórmula empírica y amortiguadores.
   Se carga después de quimica.js y agrega sus funciones a QUIM.motor. Las fuentes de cada fórmula están en references/api-motor.md. */
(function (G) {
  'use strict';
  const QUIM = G.QUIM, D = QUIM.datos, Q = QUIM.motor, C = D.CTE;
  const R = C.R, T0 = C.T0, FAR = C.F, RB = 0.0831446262, RA = C.RL, lg = Math.log10, LN10 = Math.LN10;
  const err = (t) => { throw new Error(t); };
  const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a)), mcm = (a, b) => Math.abs(a * b) / mcd(a, b);
  const fact = (n) => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; };
  const nernst = (t = 25) => (R * (t + T0) * LN10) / FAR; // V por unidad de log10; 0,05916 V a 25 °C

  // ====================================================================== Átomo hidrogenoide
  /** Polinomio generalizado de Laguerre L_k^α(x), por recurrencia. */
  function laguerre(k, a, x) { if (k === 0) return 1; let p0 = 1, p1 = 1 + a - x; for (let i = 1; i < k; i++) { const p2 = ((2 * i + 1 + a - x) * p1 - (i + a) * p0) / (i + 1); p0 = p1; p1 = p2; } return p1; }
  /** Función radial normalizada R_nl(r) de un átomo hidrogenoide; r en radios de Bohr (a₀), R en a₀^(−3/2). */
  function radial(n, l, r, Z = 1) {
    const rho = (2 * Z * r) / n, N = Math.sqrt((2 * Z / n) ** 3 * (fact(n - l - 1) / (2 * n * fact(n + l))));
    return N * Math.exp(-rho / 2) * rho ** l * laguerre(n - l - 1, 2 * l + 1, rho);
  }
  const radioMaximo = (n, l, Z = 1) => (3 * n * n + 6 * n + 6) / Z;
  /** P(r) = r²·R², la densidad de probabilidad radial, en N+1 puntos de 0 a r máximo. */
  function distribucionRadial(n, l, Z = 1, N = 400) { const rm = radioMaximo(n, l, Z), p = []; for (let i = 0; i <= N; i++) { const r = (rm * i) / N, f = radial(n, l, r, Z); p.push([r, r * r * f * f]); } return p; }
  /** ⟨r⟩ analítico, en a₀ (Levine, 2014). */
  const radioMedio = (n, l, Z = 1) => (3 * n * n - l * (l + 1)) / (2 * Z);
  /** Posiciones de los nodos radiales (a₀): raíces de la función radial. Son n − l − 1. */
  function nodosRadiales(n, l, Z = 1) {
    const f = (r) => radial(n, l, r, Z), rm = radioMaximo(n, l, Z), out = [], N = 3000; let a = 1e-6, fa = f(a);
    for (let i = 1; i <= N; i++) { const b = (rm * (i + 0.3819)) / N, fb = f(b); if (fa * fb < 0) out.push(Q.biseccion(f, a, b, 80)); a = b; fa = fb; } // malla corrida: un nodo no cae justo en un punto
    return out;
  }
  /** Probabilidad acumulada P(r < x) y radio que encierra la fracción q, por integración trapezoidal. */
  function acumulada(n, l, Z = 1, N = 1600) { const p = distribucionRadial(n, l, Z, N), c = [0]; for (let i = 1; i < p.length; i++) c.push(c[i - 1] + ((p[i][1] + p[i - 1][1]) / 2) * (p[i][0] - p[i - 1][0])); return { p, c }; }
  function radioQueEncierra(n, l, q = 0.9, Z = 1) { const { p, c } = acumulada(n, l, Z), tot = c[c.length - 1]; const i = c.findIndex((v) => v >= q * tot); if (i <= 0) return p[p.length - 1][0]; const k = (q * tot - c[i - 1]) / (c[i] - c[i - 1]); return p[i - 1][0] + k * (p[i][0] - p[i - 1][0]); }
  const masaReducida = (M) => (M ? 1 / (1 + C.meU / M) : 1);
  /** Masa del núcleo (u) del isótopo más abundante del elemento de número atómico Z. */
  function masaNucleo(Z) { const s = D.POR_Z[Z].s, iso = (D.ISOTOPOS[s] || []).slice().sort((a, b) => b.ab - a.ab)[0]; return iso ? iso.m - Z * C.meU : null; }
  /** Energía del nivel n (eV) de un ion hidrogenoide de carga nuclear Z; con masa reducida si se da la masa del núcleo M (u). */
  const energiaNivel = (n, Z = 1, M) => (-C.Ry * Z * Z * masaReducida(M)) / (n * n);
  /** Transición entre los niveles ni → nf: energía del fotón (eV), longitud de onda en el vacío (nm) y frecuencia (Hz). */
  function transicion(ni, nf, Z = 1, M) { const dE = energiaNivel(ni, Z, M) - energiaNivel(nf, Z, M); return { dE, lambda: C.hc / Math.abs(dE), nu: (Math.abs(dE) * C.e) / C.h, emision: dE > 0 }; }
  const SERIES = { 1: 'Lyman', 2: 'Balmer', 3: 'Paschen', 4: 'Brackett', 5: 'Pfund', 6: 'Humphreys' };
  // Parte angular real (sin normalizar) como polinomio en x, y, z del vector unitario.
  const ANGULAR = {
    0: { s: { n: 's', f: () => 1 } },
    1: { z: { n: 'p<sub>z</sub>', f: (x, y, z) => z }, x: { n: 'p<sub>x</sub>', f: (x) => x }, y: { n: 'p<sub>y</sub>', f: (x, y) => y } },
    2: { z2: { n: 'd<sub>z²</sub>', f: (x, y, z) => 3 * z * z - 1 }, xz: { n: 'd<sub>xz</sub>', f: (x, y, z) => x * z }, yz: { n: 'd<sub>yz</sub>', f: (x, y, z) => y * z }, x2y2: { n: 'd<sub>x²−y²</sub>', f: (x, y) => x * x - y * y }, xy: { n: 'd<sub>xy</sub>', f: (x, y) => x * y } },
    3: { z3: { n: 'f<sub>z³</sub>', f: (x, y, z) => z * (5 * z * z - 3) }, xz2: { n: 'f<sub>xz²</sub>', f: (x, y, z) => x * (5 * z * z - 1) }, yz2: { n: 'f<sub>yz²</sub>', f: (x, y, z) => y * (5 * z * z - 1) }, xyz: { n: 'f<sub>xyz</sub>', f: (x, y, z) => x * y * z }, zx2y2: { n: 'f<sub>z(x²−y²)</sub>', f: (x, y, z) => z * (x * x - y * y) }, x3: { n: 'f<sub>x(x²−3y²)</sub>', f: (x, y) => x * (x * x - 3 * y * y) }, y3: { n: 'f<sub>y(3x²−y²)</sub>', f: (x, y) => y * (3 * x * x - y * y) } },
  };
  const azarCon = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  /** Nube de puntos con densidad |ψ|²: r por inversión de la distribución radial y la dirección por rechazo con |Y|². Signo de ψ en cada punto. */
  function nubeOrbital(n, l, m, Z = 1, N = 6000, semilla = 11) {
    const A = (ANGULAR[l] || {})[m]; if (!A) err('Ese orbital no existe con ese número cuántico l.');
    const rnd = azarCon(semilla), dir = () => { const z = 2 * rnd() - 1, f = 2 * Math.PI * rnd(), s = Math.sqrt(1 - z * z); return [s * Math.cos(f), s * Math.sin(f), z]; };
    const { p, c } = acumulada(n, l, Z, 1200), tot = c[c.length - 1]; let ym = 0; for (let i = 0; i < 3000; i++) ym = Math.max(ym, A.f(...dir()) ** 2); ym *= 1.1;
    const pos = new Float32Array(N * 3), signo = new Int8Array(N);
    for (let k = 0; k < N; k++) {
      const u = rnd() * tot; let a = 0, b = c.length - 1; while (b - a > 1) { const h = (a + b) >> 1; if (c[h] < u) a = h; else b = h; }
      const r = p[a][0] + (p[b][0] - p[a][0]) * ((u - c[a]) / Math.max(1e-300, c[b] - c[a])); let d, y, i = 0;
      do { d = dir(); y = A.f(...d); i++; } while (rnd() * ym > y * y && i < 500);
      pos[3 * k] = d[0] * r; pos[3 * k + 1] = d[2] * r; pos[3 * k + 2] = d[1] * r; signo[k] = Math.sign(y * radial(n, l, r, Z)) || 1; // z del orbital hacia arriba en la escena
    }
    return { pos, signo, r90: radioQueEncierra(n, l, 0.9, Z) };
  }

  // ====================================================================== Carga nuclear efectiva (Slater, 1930) y núcleo
  // Grupos de Slater: (1s)(2s,2p)(3s,3p)(3d)(4s,4p)(4d)(4f)(5s,5p)(5d)(5f)(6s,6p)… La clave n·10 + (0 para s y p, 1 para d, 2 para f) los ordena.
  const grupoSlater = (s) => { const n = Number(s[0]), l = 'spdf'.indexOf(s[1]); return { n, l, k: n * 10 + (l <= 1 ? 0 : l - 1) }; };
  /** Zef = Z − σ para un electrón de la subcapa sub (p. ej. '4s', '3d') del átomo o ion; σ con las reglas de Slater (1930). */
  function slater(Z, sub, carga = 0) {
    const cfg = Q.configuracion(Z, carga), yo = grupoSlater(sub); if (!cfg.some(([s]) => s === sub)) err(`El ${D.POR_Z[Z].s} no tiene electrones ${sub}.`);
    let sigma = 0;
    for (const [s, k] of cfg) {
      const a = grupoSlater(s), n = s === sub ? k - 1 : k;
      if (a.k === yo.k) sigma += n * (yo.n === 1 ? 0.3 : 0.35); // mismo grupo
      else if (a.k < yo.k) sigma += n * (yo.l <= 1 ? (a.n === yo.n - 1 ? 0.85 : a.n <= yo.n - 2 ? 1 : 0.85) : 1); // grupos a la izquierda; los de la derecha no apantallan
    }
    return { Z, sigma, zef: Z - sigma };
  }
  /** Capa de valencia (la subcapa ocupada de mayor n, y dentro de ella la de mayor l entre s y p). */
  function subcapaValencia(Z, carga = 0) { const c = Q.configuracion(Z, carga), nm = Math.max(...c.map(([s]) => Number(s[0]))), ult = c.filter(([s]) => Number(s[0]) === nm).sort((a, b) => 'spdf'.indexOf(b[0][1]) - 'spdf'.indexOf(a[0][1]))[0]; return ult[0]; }
  /** Energía de enlace nuclear del isótopo s-A: defecto de masa (u), B total y por nucleón (MeV). Masas atómicas AME2020. */
  function nucleo(s, A) {
    const iso = (D.ISOTOPOS[s] || []).find((x) => x.A === A); if (!iso) err(`No hay datos del isótopo ${s}-${A}.`);
    const Z = D.ELEM[s].Z, N = A - Z, dm = Z * C.mH + N * C.mn - iso.m;
    return { Z, N, A, m: iso.m, ab: iso.ab, dm, B: dm * C.uMeV, BA: (dm * C.uMeV) / A };
  }
  /** Masa atómica promedio ponderada por la abundancia natural de los isótopos. */
  function masaPromedio(s) { const l = (D.ISOTOPOS[s] || []).filter((x) => x.ab > 0), t = l.reduce((a, x) => a + x.ab, 0); if (!t) return null; return l.reduce((a, x) => a + x.m * x.ab, 0) / t; }

  // ====================================================================== Gases reales y teoría cinética
  /** Constantes de van der Waals a partir del punto crítico: a = 27R²Tc²/(64Pc) (L²·bar/mol²) y b = RTc/(8Pc) (L/mol). */
  function vanDerWaals(g) { const x = D.GASES[g]; if (!x) err(`No hay datos del gas ${g}.`); return { a: (27 * RB * RB * x.Tc * x.Tc) / (64 * x.Pc), b: (RB * x.Tc) / (8 * x.Pc), ...x }; }
  /** Presión (bar) de n mol en V litros a T kelvin con la ecuación de van der Waals. */
  const presionVdW = (n, V, T, a, b) => (n * RB * T) / (V - n * b) - (a * n * n) / (V * V);
  /** Raíces reales de la cúbica de van der Waals en el volumen molar (L/mol) a P (bar) y T (K), de menor a mayor. */
  function raicesVdW(P, T, a, b) {
    const A2 = -(b + (RB * T) / P), A1 = a / P, A0 = (-a * b) / P, q = (3 * A1 - A2 * A2) / 9, r = (9 * A2 * A1 - 27 * A0 - 2 * A2 ** 3) / 54, d = q ** 3 + r * r;
    if (d > 0) { const s = Math.cbrt(r + Math.sqrt(d)), t = Math.cbrt(r - Math.sqrt(d)); return [s + t - A2 / 3]; }
    const th = Math.acos(Math.max(-1, Math.min(1, r / Math.sqrt(-(q ** 3))))), m = 2 * Math.sqrt(-q);
    return [0, 1, 2].map((k) => m * Math.cos((th + 2 * Math.PI * k) / 3) - A2 / 3).filter((v) => v > b).sort((x, y) => x - y);
  }
  /** Factor de compresibilidad Z = PV/(RT) con la raíz de gas (la mayor). */
  function compresibilidad(P, T, a, b) { const r = raicesVdW(P, T, a, b), V = r[r.length - 1]; return { V, Z: (P * V) / (RB * T), raices: r }; }
  /** Velocidades moleculares (m/s): más probable, media y cuadrática media. M en g/mol, T en K. */
  function velocidades(Mg, T) { const M = Mg / 1000; return { vmp: Math.sqrt((2 * R * T) / M), vmedia: Math.sqrt((8 * R * T) / (Math.PI * M)), vrms: Math.sqrt((3 * R * T) / M) }; }
  /** Distribución de Maxwell-Boltzmann de rapideces f(v), en s/m. */
  const maxwell = (v, Mg, T) => { const a = Mg / 1000 / (2 * R * T); return 4 * Math.PI * (a / Math.PI) ** 1.5 * v * v * Math.exp(-a * v * v); };
  /** Fracción de moléculas con rapidez mayor que v (integral de Maxwell-Boltzmann). */
  const fraccionMayor = (v, Mg, T) => { const x = v * Math.sqrt(Mg / 1000 / (2 * R * T)); return 1 - erf(x) + (2 / Math.sqrt(Math.PI)) * x * Math.exp(-x * x); };
  function erf(x) { const t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; } // Abramowitz y Stegun 7.1.26
  /** Razón de velocidades de efusión de los gases 1 y 2 (ley de Graham). */
  const graham = (M1, M2) => Math.sqrt(M2 / M1);

  // ====================================================================== Termoquímica y energía libre
  /** esp: [[clave de D.TERMO, ν]], ν negativo en los reactivos. ΔH° (kJ), ΔS° (J/K) y ΔG° a 298,15 K (kJ) con las tablas. */
  function termoReaccion(esp) { let H = 0, Gt = 0, S = 0; for (const [k, v] of esp) { const x = D.TERMO[k]; if (!x) err(`No hay datos termodinámicos de ${k}.`); H += v * x[0]; Gt += v * x[1]; S += v * x[2]; } return { dH: H, dS: S, dG298: Gt }; }
  /** ΔG° (kJ) a t °C con ΔH° y ΔS° constantes. */
  const gibbs = (dH, dS, t = 25) => dH - ((t + T0) * dS) / 1000;
  /** K = exp(−ΔG°/RT). */
  const constanteGibbs = (dG, t = 25) => Math.exp((-dG * 1000) / (R * (t + T0)));
  /** Temperatura (°C) a la que ΔG° cambia de signo: T = ΔH°/ΔS°; null si no la hay. */
  const temperaturaCruce = (dH, dS) => (dS !== 0 && dH / dS > 0 ? (dH * 1000) / dS - T0 : null);
  /** ΔH estimado con entalpías de enlace: Σ rotos − Σ formados (kJ). Solo para especies gaseosas. */
  function entalpiaEnlaces(rotos, formados) { const s = (o) => Object.entries(o).reduce((a, [k, n]) => a + n * (D.ENLACES[k] ?? err(`Falta la entalpía del enlace ${k}.`)), 0); return { rotos: s(rotos), formados: s(formados), dH: s(rotos) - s(formados) }; }
  /** Calorímetro a presión constante: q de la disolución y del calorímetro (J), con capacidad calorífica del vaso Ccal (J/°C). */
  const calorimetro = ({ m, c = 4.184, dT, Ccal = 0 }) => ({ q: m * c * dT + Ccal * dT });
  /** ΔH a partir de ΔU de una bomba calorimétrica: ΔH = ΔU + Δn(gas)·R·T (kJ/mol). */
  const deUaH = (dU, dn, t = 25) => dU + (dn * R * (t + T0)) / 1000;
  /** Constante crioscópica o ebulloscópica teórica: K = R·T²·M/ΔH (°C·kg/mol), con M en g/mol y ΔH en kJ/mol. */
  const constanteColigativa = (Tc, Mg, dH) => (R * (Tc + T0) ** 2 * Mg) / (dH * 1e6);

  // ====================================================================== Cinética
  /** Ley integrada para A → productos de orden 0, 1 o 2: [A] (mol/L) a tiempo t y vida media (unidades de t). */
  function cinetica(orden, A0, k, t) {
    if (!(k > 0)) err('La constante de velocidad tiene que ser mayor que cero.');
    if (orden === 0) return { A: Math.max(0, A0 - k * t), t12: A0 / (2 * k), v: t < A0 / k ? k : 0, lineal: ['[A]', (a) => a] };
    if (orden === 1) return { A: A0 * Math.exp(-k * t), t12: Math.LN2 / k, v: k * A0 * Math.exp(-k * t), lineal: ['ln [A]', (a) => Math.log(a)] };
    if (orden === 2) { const A = A0 / (1 + k * A0 * t); return { A, t12: 1 / (k * A0), v: k * A * A, lineal: ['1/[A]', (a) => 1 / a] }; }
    err('El orden tiene que ser 0, 1 o 2.');
  }
  /** Constante de velocidad a t2 (°C) con la ecuación de Arrhenius, conocida k1 a t1 y Ea (kJ/mol). */
  const arrhenius = (k1, t1, Ea, t2) => k1 * Math.exp(((Ea * 1000) / R) * (1 / (t1 + T0) - 1 / (t2 + T0)));
  /** Energía de activación (kJ/mol) a partir de dos constantes de velocidad. */
  const energiaActivacion = (k1, t1, k2, t2) => (R * Math.log(k2 / k1)) / (1 / (t1 + T0) - 1 / (t2 + T0)) / 1000;
  /** Fracción de moléculas con energía mayor que Ea (factor de Boltzmann). */
  const fraccionBoltzmann = (Ea, t) => Math.exp((-Ea * 1000) / (R * (t + T0)));

  // ====================================================================== Propiedades coligativas
  /** Disolución de un soluto no volátil de D.SOLUTOS_COL en un disolvente de D.SOLVENTES. Masas en g; t en °C para la presión osmótica. */
  function coligativas({ solvente = 'agua', soluto, gSoluto, gSolvente, real = false, t = 25 }) {
    const sv = D.SOLVENTES[solvente], so = D.SOLUTOS_COL[soluto]; if (!sv || !so) err('Elige un disolvente y un soluto de la lista.');
    if (!(gSolvente > 0)) err('La masa del disolvente tiene que ser mayor que cero.');
    const M = Q.masaMolar(so.f), n = gSoluto / M, m = n / (gSolvente / 1000), i = real && solvente === 'agua' ? so.im : so.i;
    const ns = gSolvente / Q.masaMolar(sv.f), x1 = ns / (ns + i * n), V = (gSolvente / sv.rho + gSoluto / 1.5) / 1000; // volumen aproximado de la disolución, L
    const molar = n / V, pi = i * molar * RA * (t + T0);
    return { M, n, m, i, dTf: i * sv.Kf * m, dTb: i * sv.Kb * m, Tf: sv.Tf - i * sv.Kf * m, Tb: sv.Tb + i * sv.Kb * m, x1, molar, pi, sv, so, P0: solvente === 'agua' ? Q.presionVapor(t) : null };
  }
  /** Masa molar (g/mol) de un soluto a partir del descenso del punto de congelación medido. */
  const masaMolarCrioscopia = (gSoluto, gSolvente, dTf, Kf, i = 1) => (i * Kf * gSoluto) / (dTf * (gSolvente / 1000));

  // ====================================================================== Solubilidad y producto de solubilidad
  /** Cociente iónico Q de la sal id con las concentraciones c = {ion: mol/L}. */
  function cocienteIonico(id, c) { const [, io] = D.KPS[id]; return Object.entries(io).reduce((a, [ion, nu]) => a * (c[ion] || 0) ** nu, 1); }
  /** Solubilidad molar (mol/L) de la sal id en una disolución que ya trae iones previos = {ion: mol/L}; con coeficientes de Davies si se da I. */
  function solubilidadComun(id, previos = {}, I = 0) {
    const [K, io] = D.KPS[id] || err(`No hay Kps de ${id}.`), ions = Object.entries(io), g = (ion) => (I > 0 ? Q.gamma(Q.analizar(ion).carga, I) : 1);
    const f = (ls) => { const s = 10 ** ls; return ions.reduce((a, [ion, nu]) => a + nu * Math.log(((previos[ion] || 0) + nu * s) * g(ion)), 0) - Math.log(K); };
    if (f(-40) >= 0) return 0; // los iones que ya hay superan el Kps: precipita, no se disuelve más
    return 10 ** Q.biseccion(f, -40, 2, 200);
  }
  /** Concentración del ion «agente» que hace empezar la precipitación de la sal id cuando el otro ion está a c mol/L. */
  function inicioPrecipitacion(id, agente, c) { const [K, io] = D.KPS[id], otro = Object.keys(io).find((x) => x !== agente); return (K / c ** io[otro]) ** (1 / io[agente]); }

  // ====================================================================== Electroquímica
  /** Potencial de un electrodo metal | ion (o de hidrógeno) con la ecuación de Nernst, a t °C; c = actividad del ion (≈ mol/L). */
  const potencialElectrodo = (k, c, t = 25) => { const x = D.POTENCIALES[k]; return x.E + (nernst(t) * lg(Math.max(c, 1e-300))) / (x.gas ? 1 : x.n); };
  /** Celda galvánica con los electrodos a y b (claves de D.POTENCIALES) y las concentraciones de sus iones (mol/L). El cátodo es el de mayor potencial. */
  function celda(a, ca, b, cb, t = 25) {
    const Ea = potencialElectrodo(a, ca, t), Eb = potencialElectrodo(b, cb, t), A = D.POTENCIALES[a], B = D.POTENCIALES[b];
    const catB = Eb >= Ea, cat = catB ? b : a, an = catB ? a : b, Xc = D.POTENCIALES[cat], Xa = D.POTENCIALES[an], cC = catB ? cb : ca, cA = catB ? ca : cb;
    const n = mcm(Xc.n, Xa.n), E0 = Xc.E - Xa.E, E = Math.abs(Eb - Ea), nuA = n / Xa.n, nuC = n / Xc.n;
    const Qr = (Xa.gas ? cA ** 2 : cA) ** nuA / (Xc.gas ? cC ** 2 : cC) ** nuC; // para el electrodo de hidrógeno el ion entra al cuadrado (2 H⁺)
    return { cat, an, Xc, Xa, n, E0, E, nuA, nuC, Q: Qr, dG: (-n * FAR * E) / 1000, dG0: (-n * FAR * E0) / 1000, K: 10 ** ((n * E0) / nernst(t)), Ecat: catB ? Eb : Ea, Ean: catB ? Ea : Eb, A, B, concentracion: a === b };
  }
  /** Masa (g) depositada o disuelta por electrólisis: m = I·t·M/(n·F); I en A, t en s. */
  const electrolisis = (I, s, Mg, n) => (I * s * Mg) / (n * FAR);

  // ====================================================================== Método del ion-electrón
  const conteo = (lado) => { const el = {}; let q = 0; for (const [f, k] of Object.entries(lado)) { if (f === 'e^-') { q -= k; continue; } const a = Q.analizar(f); for (const e in a.el) el[e] = (el[e] || 0) + k * a.el[e]; q += k * a.carga; } return { el, q }; };
  const sumar = (o, f, k) => { o[f] = (o[f] || 0) + k; if (!o[f]) delete o[f]; };
  /** Semirreacción de reducción ox → red balanceada en medio ácido o básico, con los pasos del método. */
  function semirreaccion(ox, red, medio = 'acido') {
    const a = Q.analizar(ox), b = Q.analizar(red), pasos = [], els = [...new Set([...Object.keys(a.el), ...Object.keys(b.el)])].filter((e) => e !== 'O' && e !== 'H');
    const base = els.length ? els[0] : a.el.O && b.el.O ? 'O' : 'H'; if (!a.el[base] || !b.el[base]) err(`El ${base} no está en las dos especies: ${ox} y ${red} no forman un par redox.`);
    const g = mcd(a.el[base], b.el[base]); let x = b.el[base] / g, y = a.el[base] / g;
    for (const e of els) if ((a.el[e] || 0) * x !== (b.el[e] || 0) * y) err(`No se puede igualar el ${e} entre ${ox} y ${red}.`);
    const L = { [ox]: x }, Rr = { [red]: y }; pasos.push(['Átomos distintos de O e H', { ...L }, { ...Rr }]);
    let c1 = conteo(L), c2 = conteo(Rr), dO = (c1.el.O || 0) - (c2.el.O || 0); if (dO > 0) sumar(Rr, 'H2O', dO); if (dO < 0) sumar(L, 'H2O', -dO); pasos.push(['Oxígeno con H₂O', { ...L }, { ...Rr }]);
    c1 = conteo(L); c2 = conteo(Rr); const dH = (c1.el.H || 0) - (c2.el.H || 0); if (dH > 0) sumar(Rr, 'H^+', dH); if (dH < 0) sumar(L, 'H^+', -dH); pasos.push(['Hidrógeno con H⁺', { ...L }, { ...Rr }]);
    c1 = conteo(L); c2 = conteo(Rr); const dq = c1.q - c2.q; if (dq > 0) sumar(L, 'e^-', dq); if (dq < 0) sumar(Rr, 'e^-', -dq); pasos.push(['Carga con electrones', { ...L }, { ...Rr }]);
    const mH = (L['H^+'] || 0) - (Rr['H^+'] || 0);
    if (medio === 'basico') { for (const [S, O] of [[L, Rr], [Rr, L]]) { const k = S['H^+'] || 0; if (k) { delete S['H^+']; sumar(S, 'H2O', k); sumar(O, 'OH^-', k); } } const w = Math.min(L.H2O || 0, Rr.H2O || 0); if (w) { sumar(L, 'H2O', -w); sumar(Rr, 'H2O', -w); } pasos.push(['Medio básico: OH⁻ a los dos lados', { ...L }, { ...Rr }]); }
    const n = L['e^-'] || -(Rr['e^-'] || 0); if (!(n > 0)) err(`${ox} → ${red} no es una reducción: el número de oxidación no baja.`);
    const neto = {}; for (const f in L) sumar(neto, f, -L[f]); for (const f in Rr) sumar(neto, f, Rr[f]);
    return { izq: L, der: Rr, pasos, n, neto, mH };
  }
  /** Ecuación iónica neta: reducción del par po (D.PARES) y oxidación del reductor del par pr. Devuelve las dos semirreacciones, la suma y E°. */
  function ionElectron(po, pr, medio = 'acido') {
    const P1 = D.PARES.find((x) => x.id === po), P2 = D.PARES.find((x) => x.id === pr); if (!P1 || !P2) err('Elige dos pares de la lista.'); if (po === pr) err('Elige dos pares distintos: uno se reduce y el otro se oxida.');
    const s1 = semirreaccion(P1.ox, P1.red, medio), s2 = semirreaccion(P2.ox, P2.red, medio), L = mcm(s1.n, s2.n), k1 = L / s1.n, k2 = L / s2.n, neto = {};
    for (const f in s1.neto) sumar(neto, f, k1 * s1.neto[f]); for (const f in s2.neto) sumar(neto, f, -k2 * s2.neto[f]);
    const orden = [P1.ox, P2.red, P1.red, P2.ox], pos = (f) => (orden.includes(f) ? orden.indexOf(f) : f === 'H^+' ? 10 : f === 'OH^-' ? 11 : 12), izq = {}, der = {};
    for (const f of Object.keys(neto).sort((x, y) => pos(x) - pos(y))) (neto[f] < 0 ? (izq[f] = -neto[f]) : (der[f] = neto[f]));
    const g = Object.values(izq).concat(Object.values(der)).reduce(mcd); for (const o of [izq, der]) for (const f in o) o[f] /= g;
    const Eb = (P, s) => (P.E === null ? null : medio === 'basico' ? P.E - (nernst() * 14 * s.mH) / s.n : P.E), E1 = Eb(P1, s1), E2 = Eb(P2, s2);
    return { P1, P2, s1, s2, k1, k2, n: L / g, izq, der, E0: E1 !== null && E2 !== null ? E1 - E2 : null, E1, E2, comprobar: conteo(izq), conteoDer: conteo(der) };
  }
  /** Texto de un lado de una ecuación: «5 Fe²⁺ + 8 H⁺». */
  const ladoHTML = (o) => Object.entries(o).sort((a, b) => (a[0] === 'e^-') - (b[0] === 'e^-')).map(([f, k]) => `${k !== 1 ? k + ' ' : ''}${f === 'e^-' ? 'e<sup>−</sup>' : Q.formulaHTML(f)}`).join(' + ');

  // ====================================================================== Fórmula empírica y molecular
  const ORDEN_HILL = (a, b) => (a === 'C' ? -1 : b === 'C' ? 1 : a === 'H' ? -1 : b === 'H' ? 1 : a.localeCompare(b));
  /** masas: {elemento: g} (o % en masa). Moles, razones, factor entero y subíndices de la fórmula empírica. */
  function formulaEmpirica(masas) {
    const ent = Object.entries(masas).filter(([, v]) => v > 0); if (ent.length < 2) err('Hacen falta al menos dos elementos con masa mayor que cero.');
    for (const [e] of ent) if (!D.ELEM[e]) err(`No reconozco el elemento ${e}.`);
    const n = Object.fromEntries(ent.map(([e, m]) => [e, m / D.ELEM[e].masa])), min = Math.min(...Object.values(n)), r = Object.fromEntries(Object.entries(n).map(([e, v]) => [e, v / min]));
    let k = 1, mejor = Infinity; for (const f of [1, 2, 3, 4, 5, 6, 7, 8]) { const d = Math.max(...Object.values(r).map((v) => Math.abs(v * f - Math.round(v * f)))); if (d <= 0.1) { k = f; mejor = d; break; } if (d < mejor) { mejor = d; k = f; } }
    const sub = Object.fromEntries(Object.entries(r).map(([e, v]) => [e, Math.round(v * k)])), els = Object.keys(sub).sort(ORDEN_HILL);
    const f = els.map((e) => e + (sub[e] > 1 ? sub[e] : '')).join('');
    return { n, r, k, sub, f, desvio: mejor, M: Q.masaMolar(f) };
  }
  /** Análisis por combustión de una muestra de CxHyOz (g): masas de CO₂ y H₂O (g). */
  function combustion(muestra, mCO2, mH2O) {
    const C_ = (mCO2 * D.ELEM.C.masa) / Q.masaMolar('CO2'), H = (mH2O * 2 * D.ELEM.H.masa) / Q.masaMolar('H2O'), O = muestra - C_ - H;
    if (O < -0.01 * muestra) err('El carbono y el hidrógeno pesan más que la muestra: revisa las masas.');
    return { C: C_, H, O: Math.max(0, O), ...formulaEmpirica(O > 0.005 * muestra ? { C: C_, H, O } : { C: C_, H }) };
  }
  /** Agua de hidratación: moles de H₂O por mol de sal anhidra. */
  const aguaHidratacion = (mHidrato, mAnhidra, fAnhidra) => (mHidrato - mAnhidra) / Q.masaMolar('H2O') / (mAnhidra / Q.masaMolar(fAnhidra));

  // ====================================================================== Amortiguadores
  /** Sistema ácido de D.ACIDOS o D.BASES con CA mol/L de la especie j y CB de la j+1 (sales de Na⁺ o Cl⁻) y una base fuerte añadida b (mol/L; negativa = ácido). */
  function amortiguadorSistema(id, j, CA, CB, b = 0) {
    const x = D.ACIDOS[id] || D.BASES[id]; if (!x || !x.pKa) err(`«${id}» no es un sistema ácido-base débil.`); if (j < 0 || j >= x.pKa.length) err('Ese par no existe en este sistema.');
    const z0 = x.z0, fuerte = CA * (j - z0) + CB * (j + 1 - z0) + b, s = { sistemas: [{ C: CA + CB, pKa: x.pKa, z0 }], fuerte };
    const pH = Q.pHde(s), carga = (pH0, f) => 10 ** -pH0 - 10 ** (pH0 - 14) + f + (CA + CB) * Q.fracciones(x.pKa, pH0).reduce((a, v, i) => a + v * (z0 - i), 0);
    const baseNecesaria = (pH0) => -carga(pH0, 0); // fuerte total que da ese pH
    const beta = (baseNecesaria(pH + 1e-3) - baseNecesaria(pH - 1e-3)) / 2e-3;
    const HH = x.pKa[j] + lg((CB + b) / (CA - b));
    return { pH, HH: Number.isFinite(HH) ? HH : null, beta, pKa: x.pKa[j], x, j, fuerte, baseNecesaria, acidoParaBajar: (d) => baseNecesaria(pH) - baseNecesaria(pH - d), baseParaSubir: (d) => baseNecesaria(pH + d) - baseNecesaria(pH) };
  }
  /** Capacidad amortiguadora analítica de un par monoprótico: β = 2,303·([H⁺] + [OH⁻] + C·Ka·[H⁺]/(Ka + [H⁺])²). */
  const betaAnalitica = (C, pKa, pH) => { const h = 10 ** -pH, Ka = 10 ** -pKa; return LN10 * (h + 1e-14 / h + (C * Ka * h) / (Ka + h) ** 2); };

  // ====================================================================== Medida e incertidumbre
  /** Incertidumbre estándar de una tolerancia ±a con distribución rectangular (GUM): a/√3. */
  const uRect = (a) => a / Math.sqrt(3);
  /** Densidad por desplazamiento: m (g), V1 y V2 (mL), con incertidumbres estándar uM y uV de cada lectura. */
  function densidad(m, V1, V2, uM, uV) { const dV = V2 - V1; if (!(dV > 0)) err('El volumen no cambió: usa una muestra más grande o una probeta más fina.'); const rho = m / dV, rm = uM / m, rv = (Math.SQRT2 * uV) / dV; return { rho, dV, rm, rv, u: rho * Math.hypot(rm, rv) }; }
  /** Recta de mínimos cuadrados y = a + b·x con sus errores estándar (Harris, 2016, cap. 4). */
  function recta(xs, ys) {
    const n = xs.length, mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n, Sxx = xs.reduce((s, x) => s + (x - mx) ** 2, 0), Sxy = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0), Syy = ys.reduce((s, y) => s + (y - my) ** 2, 0);
    if (!(Sxx > 0)) err('Todos los patrones tienen la misma concentración: no hay recta.');
    const b = Sxy / Sxx, a = my - b * mx, SSE = Math.max(0, Syy - b * Sxy), sy = n > 2 ? Math.sqrt(SSE / (n - 2)) : 0; return { a, b, r2: Syy > 0 ? (Sxy * Sxy) / (Sxx * Syy) : 1, sy, n, mx, my, Sxx, sb: sy / Math.sqrt(Sxx), sa: sy * Math.sqrt(1 / n + (mx * mx) / Sxx) };
  }
  /** Concentración de una muestra leída k veces sobre la recta y su incertidumbre estándar. */
  const porRecta = (f, y, k = 1) => { const x = (y - f.a) / f.b; return { x, u: (f.sy / Math.abs(f.b)) * Math.sqrt(1 / k + 1 / f.n + (y - f.my) ** 2 / (f.b * f.b * f.Sxx)) }; };

  // ====================================================================== Dispersión de Rutherford
  const KE2 = (C.e / (4 * Math.PI * 8.8541878128e-12)) * 1e9; // e²/(4πε₀) en MeV·fm: 1,43996
  /** Partículas alfa de E MeV contra una lámina de Z, ρ (g/cm³), M (g/mol) y espesor e (µm): D, distancia mínima (fm); b, parámetro de impacto para el ángulo th (°), y fracción desviada más de th. */
  function rutherford({ Z, E, th = 90, rho, M, e = 0.4 }) {
    const Dm = (2 * Z * KE2) / E, b = (Dm / 2) / Math.tan((th * Math.PI) / 360), n = ((rho * 1e6) / M) * C.NA, f = n * e * 1e-6 * Math.PI * (b * 1e-15) ** 2;
    return { D: Dm, b, n, f };
  }
  const radioNuclear = (A) => 1.2 * Math.cbrt(A); // fm

  // ====================================================================== Enlace iónico: energía de red (kJ/mol, positiva: separar la red en iones gaseosos)
  const KRED = (C.NA * C.e * C.e / (4 * Math.PI * 8.8541878128e-12)) * 1e12 / 1000; // N_A·e²/(4πε₀) en kJ·pm/mol: 138.935
  function bornLande(id) { const s = D.SALES_RED[id] || err(`No tengo la red de ${id}.`), zc = D.IONICO[s.c].z, za = -D.IONICO[s.a].z, M = D.MADELUNG[s.red]; return { U: ((KRED * M * zc * za) / s.r0) * (1 - 1 / s.n), coul: (KRED * M * zc * za) / s.r0, M, zc, za, r0: s.r0, n: s.n }; }
  /** Ciclo de Born–Haber: pasos en kJ/mol y energía de red que lo cierra. */
  function bornHaber(id) {
    const s = D.SALES_RED[id] || err(`No tengo datos de ${id}.`), c = D.IONICO[s.c], a = D.IONICO[s.a], na = c.z / -a.z, EI = c.ei.reduce((x, y) => x + y, 0), p = [['Atomizar el metal', c.at], ['Atomizar el no metal', na * a.at], ['Ionizar el metal', EI], ['Ganancia de electrones', -na * a.ae]], sub = p.reduce((x, y) => x + y[1], 0);
    return { pasos: p, Hf: s.Hf, U: sub - s.Hf, na, EI };
  }
  /** Energía de un par en la red (kJ/mol) a la distancia r: atracción de Madelung y repulsión de Born, con mínimo en r0. */
  const energiaRed = (id, r) => { const { coul, n, r0 } = bornLande(id); return -coul * (r0 / r) + ((coul / n) * (r0 / r) ** n); };

  // ====================================================================== Enlace covalente: curva de Morse
  /** Constantes de una diatómica: masa reducida (u), constante de fuerza k (N/m), De (kJ/mol) y a (pm⁻¹) de la curva de Morse. */
  function diatomica(id) {
    const m = D.DIATOMICAS[id] || err(`No tengo la molécula ${id}.`), ma = D.ELEM[m.a].masa, mb = D.ELEM[m.b].masa, mu = (ma * mb) / (ma + mb), w = 2 * Math.PI * C.c * m.we * 100, k = mu * C.u * w * w, cero = (0.5 * C.h * C.c * m.we * 100 * C.NA) / 1000, De = m.D0 + cero, a = Math.sqrt(k / ((2 * De * 1000) / C.NA)) * 1e-12;
    return { ...m, mred: mu, k, De, cero, am: a, E: (r) => De * ((1 - Math.exp(-a * (r - m.re))) ** 2 - 1), ionico: m.mu ? (100 * m.mu * 3.33564e-30) / (C.e * m.re * 1e-12) : 0 };
  }

  // ====================================================================== Fuerzas entre moléculas
  /** Constantes C6 (10⁻⁷⁹ J·m⁶) entre dos moléculas iguales: Keesom, Debye y London (Israelachvili, 2011, cap. 6). */
  function fuerzasVdW(id, t = 25) {
    const m = D.FUERZAS[id] || err(`No tengo datos de ${id}.`), kT = C.kB * (t + T0), u2 = (m.mu * 3.33564e-30) ** 2 / (4 * Math.PI * 8.8541878128e-12), al = m.al * 1e-30, k = (u2 * u2) / (3 * kT) / 1e-79, d = (2 * u2 * al) / 1e-79, l = (0.75 * al * al * m.I * C.e) / 1e-79, tot = k + d + l;
    return { ...m, k, d, l, tot, kT, energia: (r) => ((-tot * 1e-79) / (r * 1e-12) ** 6) * C.NA / 1000 };
  }
  /** Ascenso capilar (m) por la ley de Jurin: r en m, ángulo de contacto en grados. */
  const capilaridad = (t, r, th = 0) => (2 * Q.tensionAgua(t) * Math.cos((th * Math.PI) / 180)) / (Q.densidadAgua(t) * C.g * r);
  const RHO_HIELO = 916.7; // kg/m³ a 0 °C

  // ====================================================================== Mezcla de disoluciones de electrolitos
  const AB = [['H^+', 'OH^-', 'H2O'], ['H^+', 'CO3^2-', 'HCO3^-'], ['H^+', 'HCO3^-', 'CO2'], ['H^+', 'PO4^3-', 'HPO4^2-'], ['H^+', 'HPO4^2-', 'H2PO4^-'], ['OH^-', 'HCO3^-', 'CO3^2-'], ['OH^-', 'NH4^+', 'NH3']];
  /** c: { ion: mol/L } después de mezclar y antes de reaccionar. Primero reaccionan ácidos y bases, luego precipita el sólido más sobresaturado hasta Q = Kps, y así hasta que no quede ninguno. extra: otros sólidos { fórmula: [Kps, iones] }. */
  function reaccionarIones(c0, extra = {}) {
    const c = { ...c0 }, ab = [], sol = [], ops = Object.entries({ ...D.KPS, ...extra }).map(([f, [K, io]]) => ({ f, K, io: Object.entries(io) }));
    AB.forEach(([x, y, z]) => { const n = Math.min(c[x] || 0, c[y] || 0); if (n > 1e-9) { c[x] -= n; c[y] -= n; if (z !== 'H2O') c[z] = (c[z] || 0) + n; ab.push({ x, y, z, n }); } });
    for (let v = 0; v < 8; v++) {
      let m = null; for (const s of ops) { if (!s.io.every(([i]) => c[i] > 1e-12)) continue; const si = lg(s.io.reduce((a, [i, n]) => a * c[i] ** n, 1) / s.K); if (si > 1e-3 && (!m || si > m.si)) m = { ...s, si }; }
      if (!m) break; let a = 0, b = Math.min(...m.io.map(([i, n]) => c[i] / n)); for (let i = 0; i < 90; i++) { const x = (a + b) / 2; if (m.io.reduce((p, [k, n]) => p * Math.max(0, c[k] - n * x) ** n, 1) > m.K) a = x; else b = x; }
      m.io.forEach(([k, n]) => { c[k] = Math.max(0, c[k] - n * a); }); const y = sol.find((s) => s.f === m.f); if (y) y.n += a; else sol.push({ f: m.f, n: a, si: m.si, K: m.K, io: m.io });
    }
    return { c, ab, sol: sol.filter((s) => s.n > 1e-9) };
  }

  Object.assign(Q, { uRect, densidad, recta, porRecta, KE2, rutherford, radioNuclear, KRED, bornLande, bornHaber, energiaRed, diatomica, fuerzasVdW, capilaridad, RHO_HIELO, reaccionarIones });
  Object.assign(Q, {
    laguerre, radial, distribucionRadial, radioMedio, nodosRadiales, radioQueEncierra, masaNucleo, energiaNivel, transicion, SERIES, ANGULAR, nubeOrbital, azarCon,
    slater, subcapaValencia, nucleo, masaPromedio, vanDerWaals, presionVdW, raicesVdW, compresibilidad, velocidades, maxwell, fraccionMayor, erf, graham,
    termoReaccion, gibbs, constanteGibbs, temperaturaCruce, entalpiaEnlaces, calorimetro, deUaH, constanteColigativa, cinetica, arrhenius, energiaActivacion, fraccionBoltzmann,
    coligativas, masaMolarCrioscopia, cocienteIonico, solubilidadComun, inicioPrecipitacion, nernst, potencialElectrodo, celda, electrolisis,
    semirreaccion, ionElectron, ladoHTML, formulaEmpirica, combustion, aguaHidratacion, amortiguadorSistema, betaAnalitica, mcm, mcd,
  });
})(typeof window !== 'undefined' ? window : globalThis);
