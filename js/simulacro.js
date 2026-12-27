/* Simulacro de examen por seguimientos: mezcla preguntas de teoría (quiz) y problemas con números al azar (reto), mide el tiempo, califica sobre 5,0 y muestra la solución.
   Seguimiento 1: unidades 1 y 2. Seguimiento 2: unidades 3 y 4. Seguimiento 3: unidades 5 y 6, como el examen por seguimientos del curso.
   Con un código de examen, todos los que lo escriban reciben las mismas preguntas y los mismos números. */
(function (G) {
  'use strict';
  const QUIM = (G.QUIM = G.QUIM || {}), S = (QUIM.simulacro = {});
  const UN = { U1: 'Materia, energía y estructura atómica', U2: 'Enlace químico y fuerzas intermoleculares', U3: 'Nomenclatura y reacciones químicas', U4: 'Estequiometría', U5: 'Soluciones y unidades de concentración', U6: 'Equilibrio químico y ácido-base', A: 'Química del agua', C: 'Temas complementarios' };
  const SEG = [['s1', 'Seguimiento 1 (unidades 1 y 2)'], ['s2', 'Seguimiento 2 (unidades 3 y 4)'], ['s3', 'Seguimiento 3 (unidades 5 y 6)'], ['todo', 'Todo el curso'], ['agua', 'Química del agua'], ['comp', 'Temas complementarios (fuera del programa)']];
  const NIV = [['mix', 'Mezclado, como un examen'], ['1', 'Básico'], ['2', 'Intermedio'], ['3', 'Avanzado']], TIPO = [['mix', 'Teoría y problemas'], ['num', 'Solo problemas'], ['teo', 'Solo teoría']];
  /** Seguimiento de un módulo: lo dice su unidad; la química del agua y los complementarios van aparte. */
  S.seg = (m) => (m.comp ? 'comp' : m.grupo === 'agua' || !m.unidad ? 'agua' : `s${Math.ceil(Number(m.unidad.slice(1)) / 2)}`);
  const unidad = (m) => (m.comp ? 'C' : m.grupo === 'agua' || !m.unidad ? 'A' : m.unidad);
  S.UNIDADES = UN; S.SEG = SEG;
  let ex = null, cont = null, reloj = 0;
  const revuelto = (l, z) => l.map((x) => [z.ent(0, 1e6), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

  /** Módulos que evalúa cada opción. «Todo el curso» son los tres seguimientos. */
  S.modulos = (seg) => QUIM.MODULOS.filter((m) => (seg === 'todo' ? /^s\d$/.test(S.seg(m)) : S.seg(m) === seg));
  /** Las opciones que tienen módulos en este laboratorio; «todo» solo si junta más de un seguimiento. */
  S.opciones = () => SEG.filter(([s]) => (s === 'todo' ? new Set(S.modulos(s).map(S.seg)).size > 1 : S.modulos(s).length));
  /** Reparte las preguntas entre los módulos del seguimiento sin repetir enunciado; con pocos módulos puede dar menos de n. tipo: 'mix' (4 de teoría por cada 10), 'num' o 'teo'. */
  S.armar = (seg, n, z, nivel = 'mix', tipo = 'num') => {
    const ms = S.modulos(seg), o = [], ya = new Set(), conQ = revuelto(ms.filter((m) => m.quiz), z), conR = revuelto(ms.filter((m) => m.reto), z);
    const nT = tipo === 'teo' ? n : tipo === 'mix' && conQ.length ? Math.round(n * 0.4) : 0, bolsas = conQ.map((m) => revuelto(m.quiz, z));
    for (let i = 0; conQ.length && o.length < nT && i < 60 * n; i++) { const k = i % conQ.length, x = bolsas[k].pop(); if (!x) { if (bolsas.every((b) => !b.length)) break; continue; } if (ya.has(x[0])) continue; ya.add(x[0]); o.push({ q: x[0], ops: revuelto(x[1].map((t, j) => [t, j === 0]), z), e: x[2], m: conQ[k], teo: 1 }); }
    const faltan = n - o.length, p = []; let j = 0, mal = 0; for (let i = 0; p.length < faltan && i < n * 60 && conR.length; i++) {
      const m = conR[j % conR.length], nv = nivel === 'mix' ? z.ent(1, 3) : Number(nivel), q = m.reto({ ...z, nivel: Math.min(m.niveles || 1, nv) }), k = q.q.replace(/[\d.,−-]+/g, '#');
      // Si un módulo solo da enunciados parecidos a los que ya salieron, se pasa al siguiente.
      if (ya.has(q.q) || (ya.has(k) && i < n * 20)) { if (++mal > 6) { j++; mal = 0; } continue; }
      ya.add(q.q); ya.add(k); p.push({ ...q, m }); j++; mal = 0;
    }
    return o.concat(p).sort((a, b) => a.m.orden - b.m.orden || (b.teo || 0) - (a.teo || 0));
  };
  S.vale = (x, t) => (x.teo ? t !== '' && t !== null && t !== undefined && !!x.ops[Number(t)] && x.ops[Number(t)][1] : QUIM.formato.lecturas(t).some((v) => Math.abs(v - x.r) <= Math.max(x.abs || 0, (x.tol ?? 0.02) * Math.abs(x.r)) + 1e-9));
  S.abrir = (el) => { cont = el; if (ex && ex.vivo) return; inicio(); };

  const F = () => QUIM.formato, mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`, historial = () => QUIM.app.guardado.sim || [], nombreSeg = (s) => SEG.find((x) => x[0] === s)[1];
  function inicio() {
    clearInterval(reloj); ex = null; const P = QUIM.PROYECTO || {}, { num, esc } = F(), h = historial(), hay = S.opciones(), op = (l, x) => l.map(([v, t]) => `<option value="${v}"${v === x ? ' selected' : ''}>${t}</option>`).join('');
    cont.innerHTML = `<h1>Simulacro de examen</h1><p>Preguntas de teoría y problemas con números distintos cada vez. En los problemas se acepta coma o punto, notación científica (1,5e-4) y una diferencia pequeña por redondeo. La nota es sobre 5,0.</p><form><div class="sm-op"><label>Qué evaluar<select id="sm-seg">${op(hay, h[0] && h[0].s)}</select></label><label>Preguntas de<select id="sm-tipo">${op(TIPO, 'mix')}</select></label><label>Nivel de los problemas<select id="sm-v">${op(NIV, 'mix')}</select></label><label>Cantidad<select id="sm-n"><option>5</option><option selected>10</option><option>15</option><option>20</option></select></label><label>Tiempo<select id="sm-t"><option value="0">Sin límite</option><option value="30">30 minutos</option><option value="60" selected>60 minutos</option><option value="90">90 minutos</option></select></label><label>Código (opcional)<input type="text" id="sm-c" inputmode="numeric" maxlength="6" placeholder="Por ejemplo, 2026"><small>Quien escriba el mismo código y elija lo mismo recibe el mismo examen.</small></label></div><p style="margin-top:20px"><button class="btn">Empezar</button></p></form>${h.length ? `<h2>Tus últimos simulacros</h2><div class="tabla"><table><thead><tr><th>Fecha</th><th>Examen</th><th>Aciertos</th><th>Nota</th><th>Tiempo</th></tr></thead><tbody>${h.map((x) => `<tr><td>${esc(x.f)}</td><td>${nombreSeg(x.s)}</td><td>${x.b} de ${x.n}</td><td>${num((5 * x.b) / x.n, 1)}</td><td>${mmss(x.d)}</td></tr>`).join('')}</tbody></table></div>` : ''}${P.examen ? `<p>El <a href="${esc(P.examen)}" target="_blank" rel="noopener">examen por seguimientos</a> del curso está en otra página y cubre las mismas unidades.</p>` : ''}`;
    cont.querySelector('form').onsubmit = (e) => {
      e.preventDefault(); const v = (i) => cont.querySelector(i).value, seg = v('#sm-seg'), cod = v('#sm-c').replace(/\D/g, ''), z = QUIM.azar(cod ? Number(cod) : undefined);
      ex = { vivo: true, seg, cod, pide: Number(v('#sm-n')), l: S.armar(seg, Number(v('#sm-n')), z, v('#sm-v'), v('#sm-tipo')), t0: Date.now(), lim: Number(v('#sm-t')) * 60 }; examen();
    };
  }
  const leer = (x, i) => { if (x.teo) { const r = cont.querySelector(`[name="sm-${i}"]:checked`); return r ? r.value : ''; } return cont.querySelector('#sm-' + i).value.trim(); };
  function examen() {
    const { rico, esc } = F();
    cont.innerHTML = `<h1>${esc(nombreSeg(ex.seg))}</h1><div class="sm-barra"><span id="sm-h">0 de ${ex.l.length} respondidas</span><span id="sm-r"></span></div>${ex.l.length < ex.pide ? `<p>Con los temas de este laboratorio alcanzan ${ex.l.length} preguntas distintas.</p>` : ''}<form autocomplete="off"><ol class="sm-l">${ex.l.map((x, i) => `<li><small>Pregunta ${i + 1}, ${UN[unidad(x.m)].toLowerCase().replace(/^./, (c) => c.toUpperCase())}</small><p id="sm-q${i}">${rico(x.q)}</p>${x.teo ? `<div class="opc" role="radiogroup" aria-labelledby="sm-q${i}">${x.ops.map(([t], j) => `<label><input type="radio" name="sm-${i}" value="${j}"><span>${rico(t)}</span></label>`).join('')}</div>` : `<div class="resp"><label class="oculto" for="sm-${i}">Respuesta ${i + 1}</label><input type="text" id="sm-${i}" inputmode="decimal" placeholder="Tu respuesta"><span>${rico(x.un || '')}</span></div>`}</li>`).join('')}</ol><p style="margin-top:22px"><button class="btn">Terminar y calificar</button></p></form>`;
    const f = cont.querySelector('form'); f.oninput = () => { cont.querySelector('#sm-h').textContent = `${ex.l.filter((x, i) => leer(x, i) !== '').length} de ${ex.l.length} respondidas`; };
    const fin = () => {
      clearInterval(reloj); ex.l.forEach((x, i) => { x.t = leer(x, i); x.ok = S.vale(x, x.t); }); ex.dur = (Date.now() - ex.t0) / 1000; ex.vivo = false;
      const g = QUIM.app.guardado; g.sim = [{ f: new Date().toLocaleDateString('es-CO'), s: ex.seg, b: ex.l.filter((x) => x.ok).length, n: ex.l.length, d: Math.round(ex.dur) }].concat(historial()).slice(0, 8); QUIM.app.escribir(); nota();
    };
    f.onsubmit = (e) => { e.preventDefault(); fin(); };
    const tic = () => { const s = (Date.now() - ex.t0) / 1000, r = cont.querySelector('#sm-r'); if (!r) { clearInterval(reloj); return; } r.textContent = ex.lim ? `Quedan ${mmss(Math.max(0, ex.lim - s))}` : mmss(s); if (ex.lim && s >= ex.lim) fin(); };
    clearInterval(reloj); reloj = setInterval(tic, 1000); tic(); G.scrollTo(0, 0);
  }
  const respuesta = (x) => { const { rico, util } = F(); return x.teo ? rico(x.ops.find((o) => o[1])[0]) : `${rico(util(x.r, 4))} ${rico(x.un || '')}`; };
  function nota() {
    const { rico, esc, num } = F(), n = ex.l.length, b = ex.l.filter((x) => x.ok).length, us = [...new Set(ex.l.map((x) => unidad(x.m)))], fallo = [...new Map(ex.l.filter((x) => !x.ok).map((x) => [x.m.id, x.m])).values()];
    const dijo = (x) => (x.t === '' ? 'Sin responder.' : x.teo ? `Marcaste: ${rico(x.ops[Number(x.t)][0])}.` : `Escribiste ${esc(x.t)}.`);
    cont.innerHTML = `<h1>${b === n ? 'Todas correctas' : `${b} de ${n} correctas`}</h1><p class="sm-nota">${num((5 * b) / n, 1)}</p><p>${nombreSeg(ex.seg)}. Tiempo: ${mmss(ex.dur)}.${ex.cod ? ` Código: ${esc(ex.cod)}.` : ''}${fallo.length ? ' Para repasar: ' + fallo.map((m) => `<a href="#${m.id};vista=teoria">${rico(m.corto)}</a>`).join(', ') + '.' : ''}</p><div class="sm-un">${us.map((u) => { const l = ex.l.filter((x) => unidad(x.m) === u), k = l.filter((x) => x.ok).length; return `<div><span>${UN[u]}</span><i style="--k:${(100 * k) / l.length}%"></i><b>${k} de ${l.length}</b></div>`; }).join('')}</div><ol class="sm-l">${ex.l.map((x, i) => `<li><small>Pregunta ${i + 1}</small><p>${rico(x.q)}</p><p class="${x.ok ? 'bien' : 'mal'}"><b>${x.ok ? 'Correcta.' : dijo(x)} Respuesta: ${respuesta(x)}</b></p><p>${rico(x.e)}</p></li>`).join('')}</ol><p><button type="button" class="btn" id="sm-otro">Otro simulacro</button></p>`;
    cont.querySelector('#sm-otro').onclick = () => { inicio(); G.scrollTo(0, 0); }; G.scrollTo(0, 0);
  }
  /** Lo que se imprime: el examen en blanco si está en curso, o la nota con sus soluciones. */
  S.imprimible = () => { const { rico } = F(); if (!ex) return cont ? cont.innerHTML : ''; if (!ex.vivo) return cont.innerHTML; return `<h1>${nombreSeg(ex.seg)}</h1><p>Nombre: ____________________________ Fecha: ______________${ex.cod ? ` Código: ${ex.cod}` : ''}</p><ol class="lista">${ex.l.map((x) => `<li>${rico(x.q)}${x.teo ? `<ul class="lista">${x.ops.map(([t], j) => `<li style="list-style:none">${'abcd'[j]}) ${rico(t)}</li>`).join('')}</ul>` : ` <p>Respuesta: ____________ ${rico(x.un || '')}</p>`}</li>`).join('')}</ol>`; };
})(typeof window !== 'undefined' ? window : globalThis);
