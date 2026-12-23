/* Simulacro de examen por seguimientos: arma un examen con los retos de los módulos, mide el tiempo, califica sobre 5,0 y muestra la solución de cada pregunta.
   Seguimiento 1: unidades 1 y 2. Seguimiento 2: unidades 3 y 4. Seguimiento 3: unidades 5 y 6, como el examen por seguimientos del curso. */
(function (G) {
  'use strict';
  const QUIM = (G.QUIM = G.QUIM || {}), S = (QUIM.simulacro = {});
  const UN = { U1: 'Materia, energía y estructura atómica', U2: 'Enlace químico y fuerzas intermoleculares', U3: 'Nomenclatura y reacciones químicas', U4: 'Estequiometría', U5: 'Soluciones y unidades de concentración', U6: 'Equilibrio químico y ácido-base', A: 'Química del agua', C: 'Temas complementarios' };
  const SEG = [['s1', 'Seguimiento 1 (unidades 1 y 2)'], ['s2', 'Seguimiento 2 (unidades 3 y 4)'], ['s3', 'Seguimiento 3 (unidades 5 y 6)'], ['todo', 'Todo el curso'], ['agua', 'Química del agua (cierre aplicado)'], ['comp', 'Temas complementarios (fuera del programa)']];
  const NIV = [['mix', 'Mezclado, como un examen'], ['1', 'Básico'], ['2', 'Intermedio'], ['3', 'Avanzado']];
  /** Seguimiento de un módulo: lo dice su unidad; la química del agua y los complementarios van aparte. */
  S.seg = (m) => (m.comp ? 'comp' : m.grupo === 'agua' || !m.unidad ? 'agua' : `s${Math.ceil(Number(m.unidad.slice(1)) / 2)}`);
  const unidad = (m) => (m.comp ? 'C' : m.grupo === 'agua' || !m.unidad ? 'A' : m.unidad);
  S.UNIDADES = UN; S.SEG = SEG;
  let ex = null, cont = null, z = null, reloj = 0;

  /** Reparte las preguntas entre los módulos del seguimiento sin repetir enunciado. */
  S.armar = (seg, n, azar, nivel = 'mix') => {
    const ms = QUIM.MODULOS.filter((m) => m.reto && (seg === 'todo' ? /^s\d$/.test(S.seg(m)) : S.seg(m) === seg)), o = [], ya = new Set(), orden = ms.map((m) => [m, azar.ent(0, 1e6)]).sort((a, b) => a[1] - b[1]).map((q) => q[0]);
    for (let i = 0; o.length < n && i < n * 40; i++) {
      const m = orden[o.length % orden.length], nv = nivel === 'mix' ? azar.ent(1, 3) : Number(nivel), q = m.reto({ ...azar, nivel: Math.min(m.niveles || 1, nv) }), k = q.q.replace(/[\d.,−-]+/g, '#');
      if (ya.has(q.q) || (ya.has(k) && i < n * 20)) continue;
      ya.add(q.q); ya.add(k); o.push({ ...q, m });
    }
    return o.sort((a, b) => a.m.orden - b.m.orden);
  };
  S.vale = (x, t) => QUIM.formato.lecturas(t).some((v) => Math.abs(v - x.r) <= Math.max(x.abs || 0, (x.tol ?? 0.02) * Math.abs(x.r)) + 1e-9);
  S.abrir = (el, azar) => { cont = el; z = azar; if (ex && ex.vivo) return; inicio(); };

  const F = () => QUIM.formato, mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  function inicio() {
    clearInterval(reloj); ex = null; const P = QUIM.PROYECTO || {};
    cont.innerHTML = `<h1>Simulacro de examen</h1><p>Las preguntas salen de los retos de los módulos, al azar y con números distintos cada vez. Responde con un número: se acepta coma o punto, notación científica (1,5e-4) y una diferencia pequeña por redondeo. La nota es sobre 5,0.</p>${P.examen ? `<p>Cada seguimiento cubre las mismas unidades del programa que el <a href="${P.examen}" target="_blank" rel="noopener" style="color:var(--pri)">examen por seguimientos</a>, que además tiene preguntas de teoría.</p>` : ''}<form><div class="sm-op"><label>Qué evaluar<select id="sm-seg">${SEG.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label><label>Nivel<select id="sm-v">${NIV.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label><label>Preguntas<select id="sm-n"><option>5</option><option selected>10</option><option>15</option></select></label><label>Tiempo<select id="sm-t"><option value="0">Sin límite</option><option value="30">30 minutos</option><option value="60" selected>60 minutos</option><option value="90">90 minutos</option></select></label></div><p style="margin-top:20px"><button class="btn">Empezar</button></p></form>`;
    cont.querySelector('form').onsubmit = (e) => { e.preventDefault(); const seg = cont.querySelector('#sm-seg').value; ex = { vivo: true, seg, l: S.armar(seg, Number(cont.querySelector('#sm-n').value), z, cont.querySelector('#sm-v').value), t0: Date.now(), lim: Number(cont.querySelector('#sm-t').value) * 60 }; examen(); };
  }
  function examen() {
    const { rico, esc } = F();
    cont.innerHTML = `<h1>${esc(SEG.find((s) => s[0] === ex.seg)[1])}</h1><div class="sm-barra"><span id="sm-h">0 de ${ex.l.length} respondidas</span><span id="sm-r"></span></div><form autocomplete="off"><ol class="sm-l">${ex.l.map((x, i) => `<li><small>Pregunta ${i + 1}, ${UN[unidad(x.m)]}</small><p>${rico(x.q)}</p><div class="resp"><label class="oculto" for="sm-${i}">Respuesta ${i + 1}</label><input type="text" id="sm-${i}" inputmode="decimal" placeholder="Tu respuesta"><span>${rico(x.un || '')}</span></div></li>`).join('')}</ol><p style="margin-top:22px"><button class="btn">Terminar y calificar</button></p></form>`;
    const f = cont.querySelector('form'), caja = (i) => cont.querySelector('#sm-' + i);
    f.oninput = () => { cont.querySelector('#sm-h').textContent = `${ex.l.filter((_, i) => caja(i).value.trim()).length} de ${ex.l.length} respondidas`; };
    const fin = () => { clearInterval(reloj); ex.l.forEach((x, i) => { x.t = caja(i).value.trim(); x.ok = S.vale(x, x.t); }); ex.dur = (Date.now() - ex.t0) / 1000; ex.vivo = false; nota(); };
    f.onsubmit = (e) => { e.preventDefault(); fin(); };
    const tic = () => { const s = (Date.now() - ex.t0) / 1000, r = cont.querySelector('#sm-r'); if (!r) { clearInterval(reloj); return; } r.textContent = ex.lim ? `Quedan ${mmss(Math.max(0, ex.lim - s))}` : mmss(s); if (ex.lim && s >= ex.lim) fin(); };
    clearInterval(reloj); reloj = setInterval(tic, 1000); tic(); G.scrollTo(0, 0);
  }
  function nota() {
    const { rico, esc, util, num } = F(), n = ex.l.length, b = ex.l.filter((x) => x.ok).length, us = [...new Set(ex.l.map((x) => unidad(x.m)))], fallo = [...new Map(ex.l.filter((x) => !x.ok).map((x) => [x.m.id, x.m])).values()];
    cont.innerHTML = `<h1>${b === n ? 'Todas correctas' : `${b} de ${n} correctas`}</h1><p class="sm-nota">${num((5 * b) / n, 1)}</p><p>Tiempo: ${mmss(ex.dur)}.${fallo.length ? ' Para repasar: ' + fallo.map((m) => `<a href="#${m.id}" style="color:var(--pri)">${rico(m.corto)}</a>`).join(', ') + '.' : ''}</p><div class="sm-un">${us.map((u) => { const l = ex.l.filter((x) => unidad(x.m) === u), k = l.filter((x) => x.ok).length; return `<div><span>${UN[u]}</span><i style="--k:${(100 * k) / l.length}%"></i><b>${k} de ${l.length}</b></div>`; }).join('')}</div><ol class="sm-l">${ex.l.map((x, i) => `<li><small>Pregunta ${i + 1}</small><p>${rico(x.q)}</p><p class="${x.ok ? 'bien' : 'mal'}"><b>${x.ok ? 'Correcta.' : x.t ? `Escribiste ${esc(x.t)}.` : 'Sin responder.'} Respuesta: ${rico(util(x.r, 4))} ${rico(x.un || '')}</b></p><p>${rico(x.e)}</p></li>`).join('')}</ol><p><button type="button" class="btn" id="sm-otro">Otro simulacro</button></p>`;
    cont.querySelector('#sm-otro').onclick = () => { inicio(); G.scrollTo(0, 0); }; G.scrollTo(0, 0);
  }
})(typeof window !== 'undefined' ? window : globalThis);
