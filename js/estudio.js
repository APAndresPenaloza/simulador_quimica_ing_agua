/* Estudio: preguntas de teoría con explicación, problema resuelto paso a paso, preguntas de análisis con respuesta, guía de laboratorio con calculadora y avance.
   Cada módulo trae el contenido en los campos quiz, resuelto, preguntas y practica (references/contrato-modulo.md). */
(function (G) {
  'use strict';
  const QUIM = (G.QUIM = G.QUIM || {}), F = QUIM.formato, { rico, esc, util, num } = F, E = (QUIM.estudio = {});
  let app = null;

  // ---------------------------------------------------------------- Avance: v visto, t teoría abierta, r reto resuelto, q mejor fracción de aciertos en la teoría
  const PESO = { v: 0.15, t: 0.2, r: 0.35, q: 0.3 };
  const datos = () => { const g = QUIM.app.guardado; return (g.av = g.av || {}); };
  E.marca = (id, k, x = 1) => { const a = datos(), o = (a[id] = a[id] || {}); if (!(o[k] >= x)) { o[k] = x; QUIM.app.escribir(); } };
  E.avance = (id) => { const m = QUIM.MODULOS.find((x) => x.id === id), o = m && datos()[id]; if (!o) return 0; const ks = Object.keys(PESO).filter((k) => k === 'v' || (k === 't' && (m.teoria || []).length) || (k === 'r' && m.reto) || (k === 'q' && m.quiz)), s = ks.reduce((a, k) => a + PESO[k], 0); return Math.round((ks.reduce((a, k) => a + PESO[k] * (o[k] || 0), 0) / s) * 100) / 100; };
  E.global = () => { const l = QUIM.MODULOS; return l.reduce((a, m) => a + E.avance(m.id), 0) / Math.max(1, l.length); };
  E.borrar = () => { QUIM.app.guardado.av = {}; QUIM.app.escribir(); };

  const resolver = (x) => (typeof x === 'function' ? x() : x);
  E.modulo = (m, el, a) => { app = a; quiz(m, el.quiz); resuelto(m, el.resuelto); preguntas(m, el.preguntas); practica(m, el.practica); };

  // ---------------------------------------------------------------- Teoría: la primera opción del módulo es la correcta; en la página salen barajadas
  function quiz(m, el) {
    if (!m.quiz) { el.innerHTML = ''; return; }
    const z = QUIM.azar(), l = z.barajar(m.quiz).map(([q, ops, e]) => ({ q, e, ops: z.barajar(ops.map((t, i) => [t, i === 0])) })); let bien = 0, hechas = 0;
    const cuenta = () => (hechas ? `${bien} de ${hechas} correctas${hechas < l.length ? `, faltan ${l.length - hechas}` : ''}.` : `${l.length} preguntas. Elige una opción y lee la explicación.`);
    el.innerHTML = `<h2>Preguntas de teoría</h2><p class="cuenta" role="status">${cuenta()}</p><ol class="qz">${l.map((x, i) => `<li data-i="${i}"><p class="enun">${rico(x.q)}</p><div class="ops">${x.ops.map(([t], j) => `<button type="button" data-j="${j}"><span>${rico(t)}</span></button>`).join('')}</div><div class="exp" role="status"></div></li>`).join('')}</ol><p class="acc"><button type="button" class="btn sec" data-otra>Volver a empezar</button></p>`;
    el.onclick = (ev) => {
      if (ev.target.closest('[data-otra]')) { quiz(m, el); return; }
      const b = ev.target.closest('[data-j]'); if (!b) return; const li = b.closest('li'), x = l[li.dataset.i], ok = x.ops[b.dataset.j][1]; hechas++; bien += ok;
      li.querySelectorAll('[data-j]').forEach((c) => { c.disabled = true; if (x.ops[c.dataset.j][1]) c.classList.add('si'); }); if (!ok) b.classList.add('no');
      const e = li.querySelector('.exp'); e.classList.toggle('mal', !ok); e.innerHTML = `<b>${ok ? 'Correcto.' : 'No es esa.'}</b> ${rico(x.e)}`; el.querySelector('.cuenta').textContent = cuenta();
      if (hechas === l.length) { E.marca(m.id, 'q', bien / l.length); app.avances(); }
    };
  }

  // ---------------------------------------------------------------- Problema resuelto: primero se intenta, luego se destapa cada paso
  function resuelto(m, el) {
    const x = resolver(m.resuelto); if (!x) { el.innerHTML = ''; return; } let n = 0;
    const paso = ([t, p, ec]) => `<li><h3>${rico(t)}</h3>${p ? `<p>${rico(p)}</p>` : ''}${ec ? `<div class="gen">${app.flecha(rico(ec))}</div>` : ''}</li>`;
    const pinta = () => {
      const fin = n >= x.pasos.length; el.innerHTML = `<h2>Problema resuelto</h2><p>${rico(x.q)}</p><ol class="pasos-r">${x.pasos.slice(0, n).map(paso).join('')}</ol>${fin ? `<p class="respuesta">${rico(x.r)}</p>` : ''}<p class="acc">${fin ? '<button type="button" class="btn sec" data-r="0">Ocultar la solución</button>' : `<button type="button" class="btn" data-r="1">${n ? 'Siguiente paso' : 'Ver el primer paso'}</button><button type="button" class="btn sec" data-r="9">Ver toda la solución</button>`}</p>`;
    };
    el.onclick = (e) => { const b = e.target.closest('[data-r]'); if (!b) return; n = b.dataset.r === '0' ? 0 : b.dataset.r === '9' ? x.pasos.length : n + 1; pinta(); const f = el.querySelector('[data-r]'); if (f) f.focus({ preventScroll: true }); }; pinta();
  }

  function preguntas(m, el) {
    const l = m.preguntas || []; el.innerHTML = l.length ? `<h2>Preguntas de análisis</h2><p class="cuenta">Respóndelas en tu cuaderno y después compara.</p><ol class="abiertas">${l.map((x) => (typeof x === 'string' ? `<li><p>${rico(x)}</p></li>` : `<li><details><summary><span>${rico(x[0])}</span></summary>${[].concat(x[1]).map((y) => `<p>${rico(y)}</p>`).join('')}</details></li>`)).join('')}</ol>` : '';
  }

  // ---------------------------------------------------------------- Guía de laboratorio con su hoja de cálculo
  E.campos = (campos, v, pre) => campos.map(([id, et, un, ini, ops]) => `<div class="campo"><label for="${pre}-${id}">${rico(et)}</label><div class="fila">${ops ? `<select id="${pre}-${id}" data-k="${id}">${ops.map(([k, t]) => `<option value="${esc(k)}"${String(v[id]) === String(k) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>` : `<input type="text" inputmode="decimal" id="${pre}-${id}" data-k="${id}" value="${esc(v[id])}">`}${un ? `<span>${rico(un)}</span>` : ''}</div></div>`).join('');
  /** Lee los campos: número o lista; si uno no se entiende, lanza un error con su nombre. */
  E.leer = (campos, v) => Object.fromEntries(campos.map(([id, et, , , ops]) => { if (ops) return [id, ops.find((o) => String(o[0]) === String(v[id]))[0]]; const n = F.leer(v[id]); if (!isFinite(n)) throw new Error(`Escribe un número en «${F.plano(et)}».`); return [id, n]; }));
  E.lista = (rs) => `<dl>${rs.map(([e, v, u, o]) => `<div><dt>${rico(e)}${o && o.nota ? `<small>${rico(o.nota)}</small>` : ''}</dt><dd>${app ? app.valor(v, o) : rico(util(v))} <span>${rico(u || '')}</span></dd></div>`).join('')}</dl>`;
  function practica(m, el) {
    const g = resolver(m.practica); if (!g) { el.innerHTML = ''; return; }
    const lista = (t, l, c = 'lista') => (l && l.length ? `<section><h3>${t}</h3><ul class="${c}">${l.map((x) => `<li>${rico(x)}</li>`).join('')}</ul></section>` : ''), c = g.calculo, B = QUIM.datos.BIBLIO;
    const guardado = QUIM.app.guardado, v = c ? { ...Object.fromEntries(c.campos.map((x) => [x[0], typeof x[3] === 'number' ? String(x[3]).replace('.', ',') : x[3]])), ...((guardado.lab || {})[m.id] || {}) } : {};
    el.innerHTML = `<h2>${rico(g.titulo)}</h2><div class="guia"><p class="todo">${rico(g.objetivo)}</p>
      <section><h3>Procedimiento</h3><ol class="pasos-r">${g.pasos.map((p) => `<li><p>${rico(p)}</p></li>`).join('')}</ol></section>
      <div class="lado">${lista('Materiales y reactivos', g.materiales)}<section class="aviso-s"><h3>Seguridad y residuos</h3><ul class="lista">${g.seguridad.map((x) => `<li>${rico(x)}</li>`).join('')}</ul></section></div>
      ${g.registro ? `<section class="todo"><h3>Registro de datos</h3><div class="tabla"><table><thead><tr>${g.registro.cols.map((x) => `<th>${rico(x)}</th>`).join('')}</tr></thead><tbody>${g.registro.filas.map((f) => `<tr>${g.registro.cols.map((_, i) => `<td>${rico(f[i] ?? '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>` : ''}
      ${c ? `<section class="todo"><h3>${rico(c.titulo || 'Calcula con tus datos')}</h3><form autocomplete="off"><div class="campos">${E.campos(c.campos, v, 'lab')}</div></form><div class="salida" aria-live="polite"></div></section>` : ''}
      ${lista('Análisis de resultados', g.analisis)}${lista('Errores frecuentes', g.errores)}
      <p class="todo acc"><button type="button" class="btn sec" data-imprimir>Imprimir la guía</button></p>${g.fuentes ? `<p class="fuente todo">Basada en: ${g.fuentes.map((k) => rico(B[k]).replace(/<small>.*?<\/small>/, '')).join(' ')}</p>` : ''}</div>`;
    const pinta = () => { const s = el.querySelector('.salida'); if (!s) return; try { const x = E.leer(c.campos, v); s.innerHTML = (c.formula ? `<div class="gen">${app.flecha(rico(c.formula))}</div>` : '') + E.lista(c.f(x)); } catch (e) { s.innerHTML = `<p class="error">${rico(e.message)}</p>`; } };
    const f = el.querySelector('form'); if (f) { f.onsubmit = (e) => e.preventDefault(); f.oninput = (e) => { v[e.target.dataset.k] = e.target.value; guardado.lab = { ...guardado.lab, [m.id]: { ...v } }; app.escribir(); pinta(); }; }
    const b = el.querySelector('[data-imprimir]'); b.hidden = app.embebido; b.onclick = () => G.print(); pinta();
  }
})(typeof window !== 'undefined' ? window : globalThis);
