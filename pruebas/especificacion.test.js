// node --test pruebas/especificacion.test.js   ·   Que el laboratorio cumpla su especificación (specs/) y que los documentos digan lo mismo que el código.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const RAIZ = path.join(__dirname, '..'), leer = (f) => fs.readFileSync(path.join(RAIZ, f), 'utf8'), hay = (f) => fs.existsSync(path.join(RAIZ, f));
const SPECS = fs.readdirSync(path.join(RAIZ, 'specs')).sort(), DOCS = SPECS.flatMap((d) => ['spec', 'plan', 'tasks'].map((x) => `specs/${d}/${x}.md`));
const PRUEBAS = fs.readdirSync(__dirname).filter((f) => f.includes('.test.')).map((f) => path.relative(RAIZ, path.join(__dirname, f)));

test('cada requisito tiene una prueba que lo nombra', () => {
  const ids = SPECS.flatMap((d) => [...leer(`specs/${d}/spec.md`).matchAll(/^- \*\*(FR-\d{3})\*\*/gm)].map((m) => m[1]));
  const citados = new Set(PRUEBAS.flatMap((f) => [...leer(f).matchAll(/\btest\(\s*(['"`])(.*?)\1/g)]).flatMap((m) => m[2].match(/FR-\d{3}/g) || []));
  assert.ok(ids.length, 'no hay requisitos'); assert.equal(new Set(ids).size, ids.length, 'hay números repetidos');
  assert.deepEqual(ids.filter((id) => !citados.has(id)), [], 'requisitos sin prueba'); assert.deepEqual([...citados].filter((id) => !ids.includes(id)), [], 'pruebas de requisitos que no existen');
});
test('la constitución, las especificaciones, los planes y las tareas están completos', () => {
  for (const f of ['.specify/memory/constitution.md', ...DOCS]) assert.doesNotMatch(leer(f), /\[[A-Z][A-Z0-9_ #]{3,}\]|NEEDS CLARIFICATION|ACTION REQUIRED/, f);
});
test('los archivos que nombran los documentos existen', () => {
  for (const f of ['CLAUDE.md', '.specify/memory/constitution.md', ...DOCS]) for (const [, x] of leer(f).matchAll(/`((?:\.?[A-Za-z_][\w-]*\/)+[\w.-]*|[\w-]+\.(?:js|mjs|html|json|md|css|py))`/g)) assert.ok(hay(x), `${f} nombra ${x}, que no existe`);
});

// ---------------------------------------------------------------- Requisitos que ya comprueba motor.test.js
const motor = leer('pruebas/motor.test.js');
/** La cuenta la hace motor.test.js; aquí se vigila que esa prueba siga existiendo. */
const enMotor = (...nombres) => () => { for (const n of nombres) assert.ok(motor.includes(`test('${n}'`) || motor.includes(`test(\`${n}\``), `motor.test.js ya no tiene «${n}»`); };
test('FR-001: cada módulo presenta su idea, su error común y controles que empiezan en un valor permitido', enMotor('módulo ${m.id}: contrato'));
test('FR-002: cada caso de ejemplo da resultados, ecuaciones y gráficas completos', enMotor('módulo ${m.id}: casos de ejemplo'));
test('FR-003: con cualquier combinación hay resultado o una explicación', enMotor('módulo ${m.id}: 400 combinaciones al azar y los extremos'));
test('FR-006: se entienden coma, punto, miles y notación científica', enMotor('se entienden las formas de escribir un número'));
test('FR-007: cada reto acepta la respuesta que muestra', enMotor('módulo ${m.id}: retos'));
test('FR-008, FR-022: la teoría, las preguntas y las guías están completas', enMotor('módulo ${m.id}: fundamento y fuentes'));
test('FR-009, FR-010: el simulacro toma las unidades del seguimiento, no repite y reconoce la respuesta correcta', enMotor('simulacro: cada seguimiento toma sus unidades, arma, califica y no repite'));
test('FR-011: el mismo código da el mismo examen', enMotor('simulacro: el mismo código da el mismo examen'));
test('FR-012: calculadoras, tablas y glosario responden', enMotor('calculadoras y tablas de datos: valores finitos y texto limpio'));
test('FR-020: el balanceo conserva los átomos y la carga', enMotor('balanceo: átomos y cargas iguales a los dos lados'));
test('FR-023: los recorridos solo pasan por temas que existen', enMotor('recorridos: temas sin repetir, y con menos de tres módulos no se muestran'));

// ---------------------------------------------------------------- El laboratorio, cargado como lo carga la página
const index = leer('index.html'), SCRIPTS = [...index.matchAll(/<script src="(js\/[^"?]+)/g)].map((m) => m[1]);
globalThis.window = globalThis; SCRIPTS.filter((f) => !/graficas/.test(f)).forEach((f) => require(path.join(RAIZ, f)));
const LAB = globalThis.QUIM, valor = (x) => (typeof x === 'function' ? x() : x), estudio = (m) => m;
const archivos = (d, ext) => fs.readdirSync(path.join(RAIZ, d), { recursive: true }).map((f) => path.posix.join(d, String(f).replace(/\\/g, '/'))).filter((f) => f.endsWith(ext)).sort();
const FUENTES = archivos('css', '.css').flatMap((f) => [...leer(f).matchAll(/url\(\s*['"]?([^'")]+)/g)].map((m) => m[1]).filter((u) => !/^(data:|#)/.test(u)).map((u) => [f, path.posix.join(path.posix.dirname(f), u)]));

test('FR-004: cada cálculo de referencia coincide y dice de dónde sale', () => { const l = LAB.verificar(); assert.ok(l.length > 50, String(l.length)); for (const c of l) assert.ok(c.ok && String(c.fuente || '').length > 3, `${c.que}: ${c.fuente}`); });
test('FR-008: cada módulo trae teoría, supuestos, problema resuelto, preguntas y fuentes', () => {
  for (const m of LAB.MODULOS) { const e = estudio(m); for (const k of ['teoria', 'supuestos', 'quiz', 'preguntas', 'fuentes']) assert.ok((e[k] || []).length, `${m.id}: sin ${k}`); assert.ok(valor(e.resuelto), `${m.id}: sin problema resuelto`); }
});
test('FR-013: abre desde una copia descargada y no pide nada a otros sitios', () => {
  const l = [...index.matchAll(/<(?:script|link|img|iframe|source)\b[^>]*?\b(?:src|href)="([^"]+)"/g)].map((m) => m[1]).filter((u) => !u.startsWith('data:')); assert.ok(l.length > 20);
  for (const u of l) { assert.doesNotMatch(u, /^(?:[a-z]+:)?\/\//i, `index.html pide ${u}`); assert.ok(hay(u.replace(/\?.*/, '')), `falta ${u}`); }
  for (const [f, u] of FUENTES) { assert.doesNotMatch(u, /^[a-z]+:/i, `${f} pide ${u}`); assert.ok(hay(u), `${f}: falta ${u}`); }
});
test('FR-014: después de la primera visita, publicado, abre sin conexión', async () => {
  // Un navegador de mentira: la red sale de esta carpeta y la copia es un Map. Se instala con red y luego se corta.
  const base = 'https://ejemplo.github.io/laboratorio/', copia = new Map(), oye = {}; let red = true;
  const url = (q) => new URL(typeof q === 'string' ? q : q.url, base).href, sinV = (u) => u.replace(/\?.*$/, '');
  const pedir = async (q) => { if (!red) throw new TypeError('sin conexión'); const f = decodeURIComponent(new URL(url(q)).pathname.replace('/laboratorio/', '')) || 'index.html'; return hay(f) ? new Response(fs.readFileSync(path.join(RAIZ, f))) : new Response('', { status: 404 }); };
  const caja = {
    put: async (q, r) => { copia.set(url(q), r); }, add: async (q) => { const r = await pedir(q); if (!r.ok) throw new Error(url(q)); copia.set(url(q), r); }, delete: async (q) => copia.delete(url(q)),
    match: async (q, o) => { const u = url(q), k = [...copia.keys()].find((x) => (o && o.ignoreSearch ? sinV(x) === sinV(u) : x === u)); return k && copia.get(k).clone(); },
    keys: async (q) => [...copia.keys()].filter((x) => sinV(x) === sinV(url(q))).map((x) => ({ url: x })),
  };
  const yo = { addEventListener: (t, f) => { oye[t] = f; }, skipWaiting() {}, clients: { claim: async () => {} } };
  require('node:vm').runInNewContext(leer('sw.js'), { self: yo, caches: { open: async () => caja }, fetch: pedir, URL, Response, location: new URL(base) });
  const espera = []; oye.install({ waitUntil: (p) => espera.push(p) }); await Promise.all(espera); red = false;
  for (const u of ['./', 'index.html', 'app.webmanifest', ...[...index.matchAll(/(?:src|href)="((?:js|css|lib)\/[^"]+)"/g)].map((m) => m[1]), ...FUENTES.map((x) => x[1])]) {
    let r; oye.fetch({ request: { url: url(u), method: 'GET', mode: 'no-cors' }, respondWith: (p) => { r = p; }, waitUntil() {} }); r = await r; assert.ok(r && r.ok, `sin conexión falta ${u}`);
  }
});
test('FR-015: lo que hace el estudiante no sale de su navegador', () => {
  for (const f of SCRIPTS) assert.doesNotMatch(leer(f), /\bfetch\s*\(|\bimportScripts\s*\(|XMLHttpRequest|sendBeacon|new WebSocket|EventSource|document\.cookie/, f);
  assert.doesNotMatch(index, /<form[^>]*\baction=/i);
});
test('FR-016: si el equipo no puede con el 3D, lo dice y sigue calculando', () => {
  const antes = globalThis.THREE; globalThis.THREE = { WebGLRenderer: class { constructor() { throw new Error('sin WebGL'); } } };
  try { assert.equal(LAB.tres.iniciar({}), false); } finally { globalThis.THREE = antes; }
  assert.match(index, /id="sin3d"[^>]*>[^<]*Los cálculos, las gráficas y los retos funcionan igual/);
});
test('FR-018: todos los archivos salen con la versión que corresponde a su contenido', () => {
  const v = new Set([...index.matchAll(/(?:src|href)="(?:js|css|lib)\/[^"?]+\.(?:js|css)(\?v=\w+)?"/g)].map((m) => m[1])); assert.equal(v.size, 1, 'hay versiones mezcladas');
  assert.deepEqual([...v], [`?v=${require('./version.js').version()}`], 'falta renovar la versión: node pruebas/version.js');
});
test('FR-019: el README dice las cantidades que hay de verdad', () => {
  const n = (f) => LAB.MODULOS.filter(f).length, t = leer('README.md');
  assert.ok(t.includes(`Tiene ${LAB.MODULOS.length} módulos: ${n((m) => !m.comp && m.grupo !== 'agua')} del programa de química general, ${n((m) => m.grupo === 'agua')} de química del agua y ${n((m) => m.comp)} complementarios.`), 'módulos');
  assert.ok(t.includes(`en ${n((m) => m.practica)} módulos, una guía`), 'guías');
});
test('FR-021: los límites y los puntajes del IRCA son los de la Resolución 2115 y están en un solo sitio', () => {
  const N = LAB.datos.NORMA, de = (id) => N.find((x) => x.id === id); assert.equal(N.reduce((s, x) => s + x.irca, 0), 100, 'los puntajes del IRCA suman 100');
  for (const [id, min, max, irca] of [['turb', undefined, 2, 15], ['pH', 6.5, 9, 1.5], ['cl2', 0.3, 2, 15], ['color', undefined, 15, 6], ['dureza', undefined, 300, 1], ['Fe', undefined, 0.3, 1.5], ['Al', undefined, 0.2, 3], ['NO3', undefined, 10, 1], ['NO2', undefined, 0.1, 3], ['F', undefined, 1, 1], ['ec', undefined, 0, 25], ['ct', undefined, 0, 15]]) { const x = de(id); assert.deepEqual([x.min, x.max, x.irca], [min, max, irca], id); }
  assert.equal(SCRIPTS.filter((f) => /\bNORMA\s*=(?!=)/.test(leer(f))).length, 1);
});
test('FR-022: la hoja de cada guía cambia cuando cambian los datos del estudiante', () => {
  for (const m of LAB.MODULOS.filter((x) => x.practica)) { const c = valor(m.practica).calculo; if (!c) continue; const v = Object.fromEntries(c.campos.map(([id, , , ini, ops]) => [id, ops ? ops.find((o) => String(o[0]) === String(ini))[0] : ini])), base = JSON.stringify(c.f(v)); assert.ok(c.campos.some(([id, , , ini, ops]) => { if (ops) return false; try { return JSON.stringify(c.f({ ...v, [id]: Number(ini) * 1.1 + 0.01 })) !== base; } catch (e) { return true; } }), `${m.id}: la hoja no usa los datos`); }
});
