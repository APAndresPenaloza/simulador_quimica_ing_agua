// node --test pruebas/navegador.test.js   ·   Lo que solo se ve en un navegador. Usa Playwright si está instalado; si no, estas pruebas se saltan.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), http = require('node:http'), path = require('node:path'), { execSync } = require('node:child_process');
const RAIZ = path.join(__dirname, '..'), TIPO = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const chromium = (() => { for (const f of [() => require('playwright'), () => require(path.join(execSync('npm root -g', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(), 'playwright'))]) try { return f().chromium; } catch (e) { /* no está */ } return null; })();
const op = { skip: chromium ? false : 'no está Playwright', timeout: 240000 };
// Las escenas se arman y se actualizan de verdad, pero no se pinta cada cuadro: sin tarjeta gráfica sería lentísimo.
const SIN_PINTAR = ';{ const R = THREE.WebGLRenderer; THREE.WebGLRenderer = function (o) { const r = new R(o); r.render = () => {}; return r; }; }';
let nav, srv, base;
test.before(async () => {
  if (!chromium) return;
  srv = http.createServer((q, s) => { const f = path.join(RAIZ, decodeURIComponent(q.url.replace(/[?#].*$/, '')).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { s.writeHead(e ? 404 : 200, { 'Content-Type': TIPO[path.extname(f)] || 'application/octet-stream' }); s.end(f.endsWith('three.min.js') ? d + SIN_PINTAR : d); }); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r)); base = `http://127.0.0.1:${srv.address().port}/`;
  nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
});
test.after(async () => { if (nav) await nav.close(); if (srv) srv.close(); });
const abrir = async (hash = '', ancho = 1280) => {
  const c = await nav.newContext({ viewport: { width: ancho, height: 850 }, permissions: ['clipboard-read', 'clipboard-write'] }), p = await c.newPage(); p.errores = [];
  p.on('pageerror', (e) => p.errores.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') p.errores.push(m.text()); }); p.on('response', (r) => { if (r.status() >= 400) p.errores.push(`${r.status()} ${r.url()}`); });
  await p.goto(base + hash); await p.waitForSelector('#lista a', { state: 'attached' }); return p;
};
const ir = (p, h) => p.evaluate((x) => new Promise((r) => { if (location.hash === x) return r(); addEventListener('hashchange', () => setTimeout(r), { once: true }); location.hash = x; }), h);
const modulos = (p) => p.evaluate(() => QUIM.MODULOS.map((m) => m.id));

test('FR-002: cada módulo abre en sus cuatro pestañas y cada caso cambia los resultados', op, async () => {
  const p = await abrir();
  for (const id of await modulos(p)) {
    await ir(p, `#${id}`); const n = await p.locator('#casos button').count(), vistos = new Set();
    for (let i = 0; i < n; i++) { await p.evaluate((k) => document.querySelectorAll('#casos button')[k].click(), i); vistos.add(await p.evaluate(() => ['resultados', 'modelo', 'viendo'].map((x) => document.getElementById(x).textContent).join('|'))); }
    assert.ok(n >= 2 && vistos.size > 1, `${id}: los casos no cambian nada`); assert.doesNotMatch([...vistos].join(), /\bNaN\b|undefined|\[object/, id);
    for (const v of ['teoria', 'practicar', 'lab']) await ir(p, `#${id};vista=${v}`);
    assert.deepEqual(p.errores, [], id);
  }
  await p.context().close();
});
test('FR-005: el enlace de un caso abre el mismo módulo con los mismos valores', op, async () => {
  const p = await abrir(), estado = (q) => q.evaluate(() => document.getElementById('resultados').textContent + [...document.querySelectorAll('#controles input[type=text], #controles select')].map((x) => x.value).join(';'));
  for (const id of (await modulos(p)).filter((x, i) => i % 6 === 0)) {
    await ir(p, `#${id}`); await p.evaluate(() => { const l = document.querySelectorAll('#casos button'); l[l.length - 1].click(); }); const antes = await estado(p);
    await p.evaluate(() => document.querySelector('#acciones [data-a=enlace]').click()); await p.waitForFunction(async () => (await navigator.clipboard.readText()).includes('#')); const u = await p.evaluate(() => navigator.clipboard.readText()); assert.ok(u.includes(`#${id}`), u);
    const q = await abrir(u.slice(base.length)); assert.equal(await estado(q), antes, u); await q.context().close(); await p.evaluate(() => navigator.clipboard.writeText(''));
  }
  await p.context().close();
});
test('FR-010: el simulacro se califica sobre 5,0', op, async () => {
  for (const bien of [true, false]) {
    const p = await abrir('#simulacro'); await p.selectOption('#sm-n', '10'); await p.fill('#sm-c', '2026');
    const pide = await p.evaluate(() => ['sm-seg', 'sm-v', 'sm-tipo'].map((x) => document.getElementById(x).value)); await p.click('#examen form button');
    if (bien) await p.evaluate(([seg, nivel, tipo]) => {
      QUIM.simulacro.armar(seg, 10, QUIM.azar(2026), nivel, tipo).forEach((x, i) => { if (x.teo) document.querySelectorAll(`[name="sm-${i}"]`)[x.ops.findIndex((o) => o[1])].click(); else document.getElementById(`sm-${i}`).value = String(x.r).replace('.', ','); });
    }, pide);
    await p.evaluate(() => document.querySelector('#examen form').requestSubmit()); await p.waitForSelector('.sm-nota'); assert.equal(await p.textContent('.sm-nota'), bien ? '5,0' : '0,0'); assert.deepEqual(p.errores, []); await p.context().close();
  }
});
test('FR-015: el avance sigue ahí al volver a abrir', op, async () => {
  const p = await abrir(), id = (await modulos(p))[0]; await ir(p, `#${id}`); await ir(p, `#${id};vista=teoria`); const a = await p.evaluate((x) => QUIM.estudio.avance(x), id); assert.ok(a > 0);
  await p.goto(base); await p.reload(); await p.waitForSelector('#lista a', { state: 'attached' }); assert.equal(await p.evaluate((x) => QUIM.estudio.avance(x), id), a); await p.context().close();
});
test('FR-017: en un celular ningún módulo se sale de la pantalla', op, async () => {
  const p = await abrir('', 390), anchos = [];
  for (const id of ['inicio', 'simulacro', ...(await modulos(p)).flatMap((x) => [x, `${x};vista=teoria`, `${x};vista=practicar`, `${x};vista=lab`])]) { await ir(p, `#${id}`); const w = await p.evaluate(() => document.documentElement.scrollWidth); if (w > 391) anchos.push(`${id}: ${w}`); }
  assert.deepEqual(anchos, []); assert.deepEqual(p.errores, []); await p.context().close();
});
