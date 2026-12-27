/* Escena 3D: un solo lienzo con luz de estudio, piezas de laboratorio, instrumentos y moléculas listas para armar, y cámara que se gira con el dedo, el ratón o el teclado.
   Los módulos usan QUIM.tres (aquí, T). Si no hay WebGL, iniciar() devuelve false y el resto de la página sigue funcionando. */
(function (G) {
  'use strict';
  const QUIM = (G.QUIM = G.QUIM || {}), T = (QUIM.tres = {}), D = QUIM.datos;
  let ren, esc, cam, cont, luz, mesa, act = null, visible = true, quieto = false, ult = 0, reloj = 0, pedido = 0, sucio = true, lentos = 0;
  const orb = { az: 0.6, pol: 1.15, dist: 9, y: 0, min: 2.6, max: 34, tocado: false, va: 0, vp: 0, mano: false };
  const suave = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const col = (c) => new THREE.Color(c).convertSRGBToLinear();
  const PI = Math.PI;

  // ------------------------------------------------------------ Arranque, luz y cámara
  T.iniciar = (el) => {
    cont = el;
    if (!G.THREE) return false;
    try { ren = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return false; }
    ren.setPixelRatio(Math.min(2, G.devicePixelRatio || 1)); ren.outputEncoding = THREE.sRGBEncoding;
    // Curva propia: comprime solo las luces altas y conserva el tono, para que el color de cada sustancia sea el mismo que en las gráficas.
    THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace(/vec3 CustomToneMapping\([^}]*\}/, 'vec3 CustomToneMapping( vec3 color ) { color *= toneMappingExposure; float m = max( color.r, max( color.g, color.b ) ); float f = m < 0.52 ? m : 0.52 + 0.46 * ( 1.0 - exp( - ( m - 0.52 ) / 0.46 ) ); return color * ( f / max( m, 0.0001 ) ); }');
    ren.toneMapping = THREE.CustomToneMapping; ren.toneMappingExposure = 0.92;
    ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap;
    const cv = ren.domElement; cv.tabIndex = 0; cv.setAttribute('role', 'img'); el.prepend(cv);
    esc = new THREE.Scene(); cam = new THREE.PerspectiveCamera(34, 1, 0.1, 120); esc.fog = new THREE.Fog(col('#0f4152'), 8, 30);
    esc.add(new THREE.HemisphereLight(0xe6f5f8, 0x1b3a45, 0.34));
    luz = new THREE.DirectionalLight(0xfff4e6, 1.5); luz.position.set(4.6, 10, 6.2); luz.castShadow = true; luz.shadow.mapSize.set(1024, 1024); luz.shadow.radius = 4; luz.shadow.bias = -0.0012; luz.shadow.normalBias = 0.06;
    Object.assign(luz.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 }); esc.add(luz);
    const contra = new THREE.DirectionalLight(0xa9defa, 0.75); contra.position.set(-6, 4, -7); esc.add(contra);
    ambiente(); mesa = bancada(); esc.add(mesa); controles(cv);
    new ResizeObserver(medir).observe(el); medir();
    new IntersectionObserver((e) => { visible = e[0].isIntersecting; pedir(); }, { threshold: 0.02 }).observe(el);
    document.addEventListener('visibilitychange', pedir);
    return true;
  };
  // Reflejos de estudio: cuarto oscuro con un difusor en el techo y dos tiras verticales, que dibujan las líneas de brillo del vidrio.
  function ambiente() {
    try {
      const s = new THREE.Scene(), g = new THREE.BoxGeometry(1, 1, 1), m = (c, i) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide });
      const pared = new THREE.Mesh(g, m('#5c7883', 0.42)); pared.scale.set(20, 13, 20); s.add(pared);
      [[0, 6.3, 0, 8, 0.1, 5, 5.2, '#ffffff'], [-9.8, 0.8, 3, 0.1, 8, 1.6, 6.5, '#f3fbff'], [-9.8, 0.8, 6.4, 0.1, 8, 0.5, 4, '#f3fbff'], [8.2, 1.2, 9.8, 1.8, 8, 0.1, 4.6, '#fff6e8'], [9.8, 0.5, -5, 0.1, 6, 2.4, 1.6, '#cfe9f5'], [0, -6.4, 0, 14, 0.1, 14, 0.1, '#16323c']].forEach(([x, y, z, a, b, c, i, k]) => { const v = new THREE.Mesh(g, m(k, i)); v.position.set(x, y, z); v.scale.set(a, b, c); s.add(v); });
      const p = new THREE.PMREMGenerator(ren); esc.environment = p.fromScene(s, 0.02).texture; p.dispose();
    } catch (e) { /* sin reflejos */ }
  }
  // Mesón: un disco que recibe las sombras y se pierde en el fondo. Aparece solo si la escena apoya algo en y = 0.
  function bancada() {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 20, 128, 128, 126); g.addColorStop(0, '#fff'); g.addColorStop(0.22, '#cfcfcf'); g.addColorStop(0.48, '#6a6a6a'); g.addColorStop(0.75, '#1f1f1f'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    const m = new THREE.Mesh(new THREE.CircleGeometry(1, 72), new THREE.MeshStandardMaterial({ color: col('#134455'), roughness: 0.62, metalness: 0, transparent: true, opacity: 0.85, alphaMap: new THREE.CanvasTexture(c), depthWrite: false, envMapIntensity: 0.32, fog: false }));
    m.rotation.x = -PI / 2; m.receiveShadow = true; m.renderOrder = -6; m.visible = false; return m;
  }
  function medir() { const w = cont.clientWidth, h = cont.clientHeight; if (!w || !h) return; ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); sucio = true; if (quieto) dibujar(); else pedir(); }
  T.medir = () => { if (ren) medir(); };
  T.interno = () => ({ ren, esc, cam, luz, mesa, orb });
  const polar = (v) => Math.max(0.2, Math.min(1.72, v));
  function controles(cv) {
    const p = new Map(); let d0 = 0, tm = 0;
    cv.addEventListener('pointerdown', (e) => { p.set(e.pointerId, [e.clientX, e.clientY]); try { cv.setPointerCapture(e.pointerId); } catch (x) { /* puntero ya liberado */ } orb.tocado = true; orb.mano = true; orb.va = orb.vp = 0; tm = e.timeStamp; if (p.size === 2) { const [a, b] = [...p.values()]; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
    cv.addEventListener('pointermove', (e) => {
      const q = p.get(e.pointerId); if (!q) return;
      const dx = e.clientX - q[0], dy = e.clientY - q[1], dt = Math.max(8, e.timeStamp - tm); tm = e.timeStamp; p.set(e.pointerId, [e.clientX, e.clientY]);
      if (p.size === 2) { const [a, b] = [...p.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d0) T.acercar(d0 / d); d0 = d; }
      else { orb.az -= dx * 0.008; orb.pol = polar(orb.pol - dy * 0.006); orb.va = -(dx * 8) / dt; orb.vp = -(dy * 6) / dt; }
      sucio = true; pedir();
    });
    const fin = (e) => { p.delete(e.pointerId); d0 = 0; if (!p.size) { orb.mano = false; if (e.timeStamp - tm > 60 || !suave()) orb.va = orb.vp = 0; pedir(); } }; cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin);
    cv.addEventListener('wheel', (e) => { if (!e.ctrlKey && document.activeElement !== cv) return; e.preventDefault(); T.acercar(Math.exp(e.deltaY * 0.001)); }, { passive: false });
    cv.addEventListener('keydown', (e) => { const k = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }[e.key]; if (k) { orb.az += k[0]; orb.pol = polar(orb.pol + k[1]); } else if (e.key === '+') T.acercar(0.9); else if (e.key === '-') T.acercar(1.1); else return; e.preventDefault(); orb.tocado = true; sucio = true; pedir(); });
  }
  T.acercar = (k) => { orb.dist = Math.max(orb.min, Math.min(orb.max, orb.dist * k)); sucio = true; pedir(); };
  T.centrar = () => { if (act) Object.assign(orb, { az: 0.6, pol: 1.15, dist: 9, y: 0 }, act.cam, { tocado: false, va: 0, vp: 0 }); sucio = true; pedir(); };

  // ------------------------------------------------------------ Ciclo de dibujo
  function pedir() { if (ren && !quieto && !pedido && visible && !document.hidden) { ult = 0; pedido = requestAnimationFrame(paso); } }
  function paso(ms) {
    pedido = 0; if (quieto || !visible || document.hidden) return;
    const real = ult ? (ms - ult) / 1000 : 0.016, dt = Math.min(0.05, real); if (ult) rinde(real); ult = ms;
    const s = suave(), mueve = s && act && act.animar, gira = s && act && act.cam.gira && !orb.tocado; if (mueve) { reloj += dt; act.animar(act.o, reloj, dt); }
    if (gira) orb.az += act.cam.gira * dt;
    const inercia = !orb.mano && Math.abs(orb.va) + Math.abs(orb.vp) > 0.02; if (inercia) { orb.az += orb.va * dt; orb.pol = polar(orb.pol + orb.vp * dt); const k = Math.exp(-dt * 4.5); orb.va *= k; orb.vp *= k; }
    if (mueve || gira || inercia || sucio) dibujar();
    if (mueve || gira || inercia) pedido = requestAnimationFrame(paso);
  }
  // En equipos lentos baja primero la resolución y luego las sombras, en lugar de dejar la escena a saltos.
  function rinde(dt) {
    lentos = dt > 0.042 && dt < 0.5 ? lentos + 1 : Math.max(0, lentos - 0.5); if (lentos < 45) return; lentos = 0; const pr = ren.getPixelRatio();
    if (pr > 1) { ren.setPixelRatio(Math.max(1, pr * 0.7)); medir(); } else if (luz.castShadow) luz.castShadow = false;
  }
  function dibujar() {
    sucio = false; if (!act) return;
    // En pantallas angostas la cámara se aleja lo necesario para que quepa el ancho de la escena (cam.ancho).
    const c = act.cam, cabe = c.ancho ? (c.ancho * 1.06) / (2 * Math.tan((cam.fov * PI) / 360) * cam.aspect) / (c.dist || 9) : cam.aspect < 1 ? 1 / Math.max(0.55, cam.aspect) : 1, r = orb.dist * Math.max(1, cabe), s = Math.sin(orb.pol);
    cam.position.set(r * s * Math.sin(orb.az), orb.y + r * Math.cos(orb.pol), r * s * Math.cos(orb.az)); cam.lookAt(0, orb.y, 0); esc.fog.near = r * 1.02; esc.fog.far = r * 2.5; ren.render(esc, cam);
  }
  const guardadas = new Map();
  // Lo opaco da sombra; lo transparente no, porque un vidrio con sombra negra se ve falso.
  const sombrear = (g) => g.traverse((m) => { if (m.isMesh && m.castShadow === false && !m.userData.sinSombra && m.material && !m.material.transparent && m.material.isMeshStandardMaterial) { m.castShadow = true; m.receiveShadow = !m.isInstancedMesh; } });
  /** Muestra la escena de un módulo; la crea la primera vez. def: { cam: { az, pol, dist, y, ancho, gira }, mesa, crear(T, g, r, p) → o, actualizar(o, r, p), animar(o, t, dt) }. */
  T.mostrar = (id, def, r, p) => {
    if (!ren) return;
    if (act) act.g.visible = false;
    let a = guardadas.get(id);
    if (!a) {
      const g = new THREE.Group(); esc.add(g); apoyos = 0; a = { g, def, cam: def.cam || {}, o: def.crear(T, g, r, p) || {} }; a.animar = def.animar && ((o, t, dt) => def.animar(o, t, dt));
      a.mesa = def.mesa === undefined ? (apoyos ? 7.5 : 0) : def.mesa === true ? 7.5 : Number(def.mesa) || 0; guardadas.set(id, a);
    }
    a.g.visible = true; act = a; mesa.visible = a.mesa > 0; mesa.scale.setScalar(a.mesa || 1); mesa.position.y = def.piso ?? -0.012; if (def.actualizar) def.actualizar(a.o, r, p); sombrear(a.g); T.centrar();
  };
  let apoyos = 0; // cuántas piezas con base se crearon en la escena actual
  T.actualizar = (r, p) => { if (act && act.def.actualizar) { act.def.actualizar(act.o, r, p); sombrear(act.g); } if (act && !suave() && act.animar) act.animar(act.o, reloj, 0.3); sucio = true; pedir(); };
  T.quieto = (q) => { quieto = q; if (!q) pedir(); };
  /** Avanza y dibuja n cuadros a mano: sirve para pruebas, capturas e informes. */
  T.cuadro = (n = 1, dt = 0.033) => { if (!ren || !act) return; for (let i = 0; i < n; i++) { reloj += dt; if (act.animar) act.animar(act.o, reloj, dt); } dibujar(); };
  /** PNG de la escena con su fondo. */
  T.capturar = () => {
    if (!ren || !act) return null; dibujar(); const s = ren.domElement, c = document.createElement('canvas'); c.width = s.width; c.height = s.height; const x = c.getContext('2d'), g = x.createRadialGradient(c.width / 2, c.height * 0.4, 0, c.width / 2, c.height * 0.4, c.width * 0.62);
    g.addColorStop(0, '#17586c'); g.addColorStop(1, '#0b3442'); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height); x.drawImage(s, 0, 0); return c.toDataURL('image/png');
  };

  // ------------------------------------------------------------ Materiales
  const mats = new Map(), geos = new Map();
  const geo = (k, f) => { if (!geos.has(k)) geos.set(k, f()); return geos.get(k); };
  T.col = col; T.geo = geo;
  // Tres acabados sobre el material estándar: vidrio (borde opaco, centro casi invisible), líquido (más color donde la luz recorre más agua) y sólido con un filo de luz.
  const NV = 'float nv = clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0);\n', FIN = 'float br = max(max(totalSpecular.r, totalSpecular.g), totalSpecular.b);\nfloat alfa = clamp(base + br * 0.85, 0.0, 0.97);\ngl_FragColor = vec4((totalDiffuse * base + totalEmissiveRadiance * base + totalSpecular * 0.9) / max(alfa, 0.001), alfa);';
  const ACABADO = {
    vidrio: NV + 'float base = clamp(diffuseColor.a * mix(0.34, 4.4, pow(1.0 - nv, 2.3)), 0.0, 0.8);\n' + FIN,
    burbuja: NV + 'float base = clamp(diffuseColor.a * mix(0.10, 1.5, pow(1.0 - nv, 1.7)), 0.0, 0.95);\n' + FIN,
    liquido: NV + 'float base = 1.0 - pow(max(0.0, 1.0 - diffuseColor.a), 0.42 + 1.05 * nv);\n' + FIN,
    solido: NV + 'outgoingLight += vec3(0.10, 0.20, 0.25) * pow(1.0 - nv, 3.2);\n#include <output_fragment>',
  };
  const REFLEJO = { vidrio: 1, burbuja: 1, liquido: 0.5, solido: 0.55, mate: 0.5 };
  T.acabado = (m, tipo) => { m.envMapIntensity = REFLEJO[tipo] ?? 0.6; if (!ACABADO[tipo]) return m; m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <output_fragment>', ACABADO[tipo]); }; m.customProgramCacheKey = () => 'q3-' + tipo; m.userData.acabado = tipo; return m; };
  /** Material; con { op } menor que 1 es transparente. propio: true para poder cambiarle el color sin afectar a otros. acabado: 'vidrio' | 'liquido' | 'burbuja' | 'solido' | 'mate'. */
  T.mat = (color, { op = 1, rug = 0.38, met = 0, emis = 0, propio = false, lado, acabado } = {}) => {
    const ac = acabado || (op >= 0.95 ? 'solido' : rug <= 0.15 && op < 0.3 ? 'vidrio' : rug <= 0.15 ? 'liquido' : 'mate'), k = [color, op, rug, met, emis, lado, ac].join(); if (!propio && mats.has(k)) return mats.get(k);
    const m = new THREE.MeshStandardMaterial({ color: col(color), roughness: rug, metalness: met, transparent: op < 1, opacity: op, depthWrite: op >= 0.95, side: lado === 2 ? THREE.DoubleSide : THREE.FrontSide });
    if (emis) { m.emissive = col(color); m.emissiveIntensity = emis; } T.acabado(m, ac); if (!propio) mats.set(k, m); return m;
  };
  const poner = (m, x, y, z) => { m.position.set(x, y, z); return m; };
  const malla = (g, m) => new THREE.Mesh(g, m), v2 = (l) => l.map(([x, y]) => new THREE.Vector2(x, y));
  const textura = (w, h, pinta) => { const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t; };

  // ------------------------------------------------------------ Piezas simples
  T.esfera = (r, color, o) => { const m = malla(geo('esf', () => new THREE.SphereGeometry(1, 40, 28)), T.mat(color, o)); m.scale.setScalar(r); return m; };
  T.cilindro = (r1, r2, h, color, o = {}) => malla(geo(`cil${r1},${r2},${h},${o.abierto}`, () => new THREE.CylinderGeometry(r1, r2, h, 56, 1, !!o.abierto)), T.mat(color, o));
  T.caja = (w, h, d, color, o) => malla(geo(`caj${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)), T.mat(color, o));
  /** Caja con las aristas verticales redondeadas: equipos, bases y tapas. */
  T.placa = (w, h, d, color, o = {}) => {
    const rr = Math.min(o.radio ?? 0.1, w / 2.1, d / 2.1), m = malla(geo(`pla${w},${h},${d},${rr}`, () => { const b = Math.min(0.03, h * 0.2), s = new THREE.Shape(), x = w / 2 - b, y = d / 2 - b; s.moveTo(-x + rr, -y); s.lineTo(x - rr, -y); s.quadraticCurveTo(x, -y, x, -y + rr); s.lineTo(x, y - rr); s.quadraticCurveTo(x, y, x - rr, y); s.lineTo(-x + rr, y); s.quadraticCurveTo(-x, y, -x, y - rr); s.lineTo(-x, -y + rr); s.quadraticCurveTo(-x, -y, -x + rr, -y); const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 8 }); g.translate(0, 0, b - h / 2); g.rotateX(-PI / 2); return g; }), T.mat(color, o)); return m;
  };
  T.aro = (r, gr, color, o) => malla(geo(`aro${r},${gr}`, () => new THREE.TorusGeometry(r, gr, 12, 96)), T.mat(color, o));
  /** Barra entre dos puntos [x,y,z]. */
  T.barra = (a, b, r, color, o) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), m = malla(geo('uni', () => new THREE.CylinderGeometry(1, 1, 1, 24)), T.mat(color, o)); m.scale.set(r, d.length(), r); m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return m; };
  /** Tubo que pasa por varios puntos: mangueras, cables y tuberías. */
  T.tubo = (pts, r, color, o = {}) => malla(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), !!o.cerrado, 'catmullrom', o.tension ?? 0.35), o.pasos || 72, r, 14, !!o.cerrado), T.mat(color, o));
  T.flecha = (a, b, color, r = 0.04) => { const g = new THREE.Group(), A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length(), n = d.clone().normalize(), c = A.clone().addScaledVector(n, Math.max(0.01, L - r * 5)); g.add(T.barra(a, c.toArray(), r, color, { emis: 0.25 })); const k = malla(geo('cono', () => new THREE.ConeGeometry(1, 1, 24)), T.mat(color, { emis: 0.25 })); k.scale.set(r * 2.6, r * 5, r * 2.6); k.position.copy(c).addScaledVector(n, r * 2.5); k.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); g.add(k); return g; };
  /** Sombra de contacto: además de oscurecer el apoyo, avisa que la escena tiene piso. */
  T.sombra = (r) => { apoyos++; const t = geo('sombra', () => textura(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(0,10,15,.66)'); g.addColorStop(0.55, 'rgba(0,10,15,.3)'); g.addColorStop(1, 'rgba(0,10,15,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); })); const m = malla(geo('plano', () => new THREE.PlaneGeometry(2, 2)), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false, toneMapped: false })); m.rotation.x = -PI / 2; m.scale.setScalar(r); m.renderOrder = -4; return m; };
  /** Letrero que siempre mira a la cámara; entiende ₂ y ²⁺. Con .texto(t) cambia. fondo: color de la placa, o true para la placa oscura. */
  T.etiqueta = (t, { alto = 0.34, color = '#FFFFFF', fondo = '' } = {}) => {
    const c = document.createElement('canvas'), x = c.getContext('2d'), tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; tx.minFilter = THREE.LinearFilter; if (fondo === true) fondo = 'rgba(4,26,34,.72)';
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false })); s.renderOrder = 9;
    s.texto = (txt) => {
      if (s.userData.t === txt) return s; s.userData.t = txt;
      const P = 64, pz = trozos(txt); let w = 0; pz.forEach((q) => { x.font = fuente(P * q[1]); q[3] = x.measureText(q[0]).width; w += q[3]; });
      c.width = Math.ceil(w + 44); c.height = P * 1.5; if (fondo) { x.fillStyle = fondo; x.beginPath(); if (x.roundRect) x.roundRect(0, 4, c.width, c.height - 8, 20); else x.rect(0, 0, c.width, c.height); x.fill(); }
      else { x.shadowColor = 'rgba(2,20,28,.9)'; x.shadowBlur = 9; }
      x.fillStyle = color; x.textBaseline = 'middle'; let X = 22; pz.forEach((q) => { x.font = fuente(P * q[1]); x.fillText(q[0], X, c.height / 2 + 3 + P * q[2]); X += q[3]; });
      tx.dispose(); tx.needsUpdate = true; s.scale.set((alto * c.width) / c.height, alto, 1); return s;
    };
    return s.texto(t);
  };
  const fuente = (px, peso = 600) => `${peso} ${px}px Archivo, "Segoe UI", system-ui, sans-serif`;
  const trozos = (txt) => [...String(txt).matchAll(/([₀-₉]+)|([⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+)|([^₀-₉⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+)/g)].map((m) => (m[1] ? [[...m[1]].map((q) => '₀₁₂₃₄₅₆₇₈₉'.indexOf(q)).join(''), 0.66, 0.2] : m[2] ? [[...m[2]].map((q) => (q === '⁺' ? '+' : q === '⁻' ? '−' : '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(q))).join(''), 0.66, -0.34] : [m[3], 1, 0]));

  // ------------------------------------------------------------ Instrumentos
  /** Pantalla de cristal líquido; .texto('7,00', 'pH') la cambia. */
  T.pantalla = (w = 1, h = 0.45, { tinta = '#0B2A20', luzp = '#B9D8C2' } = {}) => {
    const K = 256, c = document.createElement('canvas'); c.width = Math.round((K * w) / h); c.height = K; const x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4;
    const m = malla(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, fog: false })); m.userData.sinSombra = true;
    m.texto = (a, un = '') => { const k = a + '|' + un; if (m.userData.t === k) return m; m.userData.t = k; x.fillStyle = luzp; x.fillRect(0, 0, c.width, c.height); x.strokeStyle = 'rgba(10,40,34,.35)'; x.lineWidth = 10; x.strokeRect(0, 0, c.width, c.height); let p = K * 0.62; x.font = fuente(p, 700); const lu = un ? 0.44 : 0; const an = () => { x.font = fuente(p, 700); const A = x.measureText(a).width; x.font = fuente(p * lu, 600); return A + (un ? x.measureText(un).width + p * 0.2 : 0); }; while (an() > c.width * 0.88 && p > 30) p *= 0.92; const L = an(); let X = (c.width - L) / 2; x.fillStyle = tinta; x.textBaseline = 'middle'; x.font = fuente(p, 700); x.fillText(a, X, K * 0.54); X += x.measureText(a).width + p * 0.2; if (un) { x.font = fuente(p * lu, 600); x.fillText(un, X, K * 0.62); } t.needsUpdate = true; return m; };
    return m.texto(' ');
  };
  /** Medidor de mesa (pH-metro, conductímetro, termómetro digital, multímetro) con pantalla inclinada. .texto(valor, unidad). */
  T.medidor = ({ w = 1.5, titulo = '', color = '#E9EEF0' } = {}) => {
    const g = new THREE.Group(), cu = T.placa(w, 0.34, w * 0.78, color, { rug: 0.45, radio: 0.12 }); cu.position.y = 0.17; const caj = T.placa(w * 0.92, 0.62, 0.26, '#2A3F48', { rug: 0.5, radio: 0.06 }); caj.position.set(0, 0.56, -w * 0.2); caj.rotation.x = -0.42; g.add(T.sombra(w * 0.95), cu, caj);
    const p = T.pantalla(w * 0.8, 0.42); p.position.set(0, 0.6, -w * 0.2 + 0.15); p.rotation.x = -0.42; g.add(p); for (let i = 0; i < 4; i++) { const b = T.cilindro(0.06, 0.06, 0.05, i ? '#5B7580' : '#C2413B', { rug: 0.6 }); b.position.set((i - 1.5) * 0.22, 0.36, w * 0.22); g.add(b); }
    if (titulo) { const e = decal(titulo, w * 0.7, 0.13, '#27414B'); e.rotation.x = -PI / 2; e.position.set(0, 0.345, w * 0.33); g.add(e); }
    return { g, texto: (a, b) => p.texto(a, b) };
  };
  const decal = (txt, w, h, color = '#FFFFFF') => { const t = textura(512, Math.round((512 * h) / w), (x, W, H) => { x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; let p = H * 0.82; x.font = fuente(p); while (x.measureText(txt).width > W * 0.96 && p > 8) { p *= 0.94; x.font = fuente(p); } x.fillText(txt, W / 2, H / 2 + 1); }); const m = malla(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); m.userData.sinSombra = true; return m; };
  T.decal = decal;
  /** Electrodo combinado con cable; la punta queda en (0, 0, 0). */
  T.electrodo = (h = 2.6, cable) => { const g = new THREE.Group(), c = T.barra([0, 0.28, 0], [0, h * 0.72, 0], 0.085, '#CFE3E8', { op: 0.55, rug: 0.1 }), t = T.barra([0, h * 0.7, 0], [0, h, 0], 0.12, '#1F2E35', { rug: 0.5 }), b = T.esfera(0.105, '#9FD3E0', { op: 0.6, rug: 0.08 }), i = T.barra([0, 0.12, 0], [0, h * 0.7, 0], 0.03, '#C9A86A', { met: 0.6, rug: 0.4 }); b.position.y = 0.16; g.add(i, c, t, b); if (cable) g.add(T.tubo([[0, h, 0], ...cable], 0.03, '#1A262C', { rug: 0.7 })); return g; };
  /** Agitador magnético con plato cerámico; el plato queda en y = 0.42. */
  T.agitador = ({ w = 2.3 } = {}) => { const g = new THREE.Group(), b = T.placa(w, 0.34, w * 1.08, '#DDE5E8', { rug: 0.4, radio: 0.12 }); b.position.set(0, 0.17, w * 0.06); const p = T.cilindro(w * 0.43, w * 0.45, 0.08, '#F7F9FA', { rug: 0.22 }); p.position.y = 0.38; g.add(T.sombra(w * 0.95), b, p); [-1, 1].forEach((s) => { const k = T.cilindro(0.13, 0.15, 0.12, '#24343B', { rug: 0.4 }); k.rotation.x = PI / 2; k.position.set(s * w * 0.27, 0.17, w * 0.62); g.add(k); }); const l = T.esfera(0.035, '#5CE08B', { emis: 1 }); l.position.set(0, 0.2, w * 0.605); g.add(l); return { g, y: 0.42 }; };
  /** Balanza analítica; .texto(valor, unidad). El plato queda en y = 0.62. */
  T.balanza = ({ w = 2.3, cabina = false } = {}) => { const g = new THREE.Group(), b = T.placa(w, 0.4, w * 1.05, '#E4EAEC', { rug: 0.4, radio: 0.14 }); b.position.set(0, 0.2, 0.2); const p = T.cilindro(w * 0.3, w * 0.3, 0.05, '#C6CFD3', { met: 0.85, rug: 0.25 }); p.position.set(0, 0.58, -0.15); const e = T.cilindro(0.09, 0.09, 0.16, '#9AA7AD', { met: 0.8, rug: 0.3 }); e.position.set(0, 0.48, -0.15); const s = T.pantalla(w * 0.52, 0.26); s.position.set(0, 0.3, w * 0.55 + 0.235); s.rotation.x = -0.12; g.add(T.sombra(w), b, e, p, s); if (cabina) { const v = T.tanque([w * 0.86, 1.7, w * 0.74], { agua: false }); v.g.position.set(0, 0.42, -0.15); g.add(v.g); } return { g, y: 0.61, z: -0.15, texto: (a, u) => s.texto(a, u) }; };

  // ------------------------------------------------------------ Vidriería
  const VID = { op: 0.17, rug: 0.05, lado: 2, acabado: 'vidrio' }, BOR = { op: 0.75, rug: 0.08, acabado: 'liquido' };
  const vidrio = () => T.mat('#DDF3F7', VID);
  const liquidoMat = (color, op) => T.mat(color, { op, rug: 0.08, propio: true, acabado: 'liquido' });
  /** Escala serigrafiada sobre una pared cilíndrica o cónica: marcas y números blancos. */
  function escala(r0, r1, y0, y1, { max, un = 'mL', n, sub = 5, ang = 0.62, az = 0.12, bajar = false, tam = 1 }) {
    // Divide la escala en pasos redondos (1, 2, 2,5 o 5 por una potencia de diez) y rotula con los decimales que hagan falta.
    if (max && !n) n = [5, 4, 6, 3, 8].find((q) => { const p = max / q, m = p / 10 ** Math.floor(Math.log10(p) + 1e-9); return [1, 2, 2.5, 5].some((x) => Math.abs(m - x) < 1e-6); }) || 5; n = n || 5; const dec = max ? Math.max(0, -Math.floor(Math.log10(max / n) + 1e-9) + (/^25/.test(String(max / n).replace(/^[0.]+/, '').replace('.', '')) ? 1 : 0)) : 0;
    const ex = max && un ? 0.09 : 0, H = 1024, alto = (y1 - y0) * (1 + ex), W = Math.max(96, Math.round((H * ang * (r0 + r1)) / 2 / alto)), h0 = (H * ex) / (1 + ex);
    const t = textura(W, H, (x) => {
      x.strokeStyle = x.fillStyle = 'rgba(244,252,253,.94)'; x.lineWidth = 11 * tam; const N = n * sub;
      for (let i = 0; i <= N; i++) { const y = H - 14 - ((H - 28 - h0) * i) / N, g = i % sub === 0; x.beginPath(); x.moveTo(W * 0.04, y); x.lineTo(W * (g ? 0.42 : 0.24), y); x.stroke(); if (g && max && (bajar ? true : i)) { const v = bajar ? max * (1 - i / N) : (max * i) / N, txt = QUIM.formato.num(v, dec); let p = Math.min(W * 0.34, ((H / n) * 0.42)) * tam; x.font = fuente(p); while (x.measureText(txt).width > W * 0.5 && p > 9) { p *= 0.93; x.font = fuente(p); } x.textBaseline = 'middle'; x.fillText(txt, W * 0.47, Math.max(p * 0.5, Math.min(H - p * 0.5, y))); } }
      if (max && un) { const p = Math.min(W * 0.3, 60) * tam; x.font = fuente(p); x.textBaseline = 'middle'; x.fillText(un, W * 0.47, h0 * 0.36); }
    });
    const m = malla(new THREE.CylinderGeometry(r1 * 1.006, r0 * 1.006, alto, 20, 1, true, az - ang / 2, ang), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, opacity: 0.92 })); m.position.y = y0 + alto / 2; m.renderOrder = 5; m.userData.sinSombra = true; return m;
  }
  // Borde con pico para verter, en el ángulo a.
  const pico = (r, a, k = 0.15) => (t) => { let d = t - a; d = Math.atan2(Math.sin(d), Math.cos(d)); return r + k * Math.exp(-((d / 0.2) ** 2)); };
  const anillo = (f, y, g) => malla(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([...Array(72)].map((_, i) => { const t = (i / 72) * 2 * PI, r = f(t); return new THREE.Vector3(r * Math.sin(t), y, r * Math.cos(t)); }), true), 144, g, 8, true), T.mat('#EAF8FA', BOR));
  const superficie = (m, r) => { const s = malla(geo('disco', () => new THREE.CircleGeometry(1, 56)), m); s.rotation.x = -PI / 2; s.scale.setScalar(r); s.renderOrder = 3; return s; };
  /** Vaso de precipitados con el fondo en y = 0. .nivel(0..1) y .tinte(color, opacidad). max: capacidad en mL de la escala. */
  T.vaso = ({ r = 1, h = 2.2, color = '#7CC9E4', op = 0.45, marcas = 4, max, un, az } = {}) => {
    const g = new THREE.Group(), f = pico(r * 1.03, -2.2, r * 0.13); g.add(poner(T.sombra(r * 1.75), 0, 0.006, 0));
    const pg = new THREE.LatheGeometry(v2([[0.001, 0.03], [r * 0.9, 0.03], [r * 0.97, 0.05], [r, 0.14], [r, h - 0.16], [r * 1.005, h - 0.08], [r * 1.03, h]]), 72), ps = pg.attributes.position; for (let i = 0; i < ps.count; i++) { const x = ps.getX(i), y = ps.getY(i), z = ps.getZ(i); if (y < h - 0.3) continue; const q = Math.hypot(x, z), t = Math.atan2(x, z), k = 1 + ((f(t) - r * 1.03) / q) * ((y - h + 0.3) / 0.3) ** 1.6; ps.setX(i, x * k); ps.setZ(i, z * k); }
    const pared = malla(pg, vidrio()); pared.renderOrder = 4; const fb = T.aro(r * 0.93, 0.03, '#EAF8FA', { op: 0.5, rug: 0.08 }); fb.rotation.x = PI / 2; fb.position.y = 0.035; g.add(pared, anillo(f, h, 0.024), fb);
    const m = liquidoMat(color, op), q = malla(geo(`liqv${r}`, () => new THREE.CylinderGeometry(r * 0.965, r * 0.955, 1, 60, 1, true)), m), s = superficie(m, r * 0.965), me = T.aro(r * 0.955, 0.018, '#F1FBFD', { op: 0.5, rug: 0.05, acabado: 'liquido' }), fo = superficie(m, r * 0.94); me.rotation.x = PI / 2; q.renderOrder = 2; me.renderOrder = 3; fo.position.y = 0.045; fo.renderOrder = 1; g.add(q, s, me, fo);
    if (marcas || max) g.add(escala(r, r, 0.1, h * 0.86, { max, un, n: marcas || 5, sub: max ? 5 : 2, ang: 0.66, az: az ?? 0.35 }));
    const o = { g, r, h, mat: m, alto: 0, nivel(k) { o.alto = Math.max(0.001, h * 0.84 * k); q.scale.y = o.alto; q.position.y = o.alto / 2 + 0.045; s.position.y = me.position.y = o.alto + 0.045; q.visible = s.visible = me.visible = fo.visible = k > 0.004; return o; }, volumen: (mL) => o.nivel(Math.min(1.1, (mL / (max || 1)) * ((h * 0.76) / (h * 0.84)) + 0.065)), tinte(c, p) { m.color.copy(col(c)); if (p !== undefined) m.opacity = p; return o; } };
    return o.nivel(0.7);
  };
  /** Matraz Erlenmeyer; mismo manejo que el vaso. */
  T.matraz = ({ r = 1.1, color = '#DDEFF5', op = 0.5, max } = {}) => {
    const g = new THREE.Group(), hc = r * 1.5, cu = r * 0.34, R = (y) => (y < 0.12 ? r - 0.1 * (1 - y / 0.12) ** 2 : y < hc ? r - ((r - cu) * (y - 0.12)) / (hc - 0.12) : cu); g.add(poner(T.sombra(r * 1.7), 0, 0.006, 0));
    const per = [[0.001, 0.02], [r * 0.86, 0.02], [r * 0.96, 0.05], [r, 0.14]]; for (let i = 1; i <= 8; i++) { const k = i / 8; per.push([r - (r - cu) * k, 0.14 + (hc - 0.14) * k]); } per.push([cu * 0.995, hc + 0.08], [cu, hc + r * 0.5], [cu * 1.12, hc + r * 0.58], [cu * 1.16, hc + r * 0.61]);
    const p = malla(new THREE.LatheGeometry(v2(per), 64), vidrio()); p.renderOrder = 4; g.add(p); const a = T.aro(cu * 1.16, 0.024, '#EAF8FA', BOR); a.rotation.x = PI / 2; a.position.y = hc + r * 0.61; const b = T.aro(r * 0.92, 0.026, '#EAF8FA', { op: 0.45, rug: 0.08 }); b.rotation.x = PI / 2; b.position.y = 0.03; g.add(a, b);
    if (max !== 0) g.add(escala(R(hc * 0.14), R(hc * 0.72), hc * 0.14, hc * 0.72, { max, n: 4, sub: 1, ang: 0.5, az: 0.35, tam: 0.8 }));
    const m = liquidoMat(color, op), q = malla(new THREE.BufferGeometry(), m), s = superficie(m, 1), me = malla(geo('aro1', () => new THREE.TorusGeometry(1, 0.016, 10, 80)), T.mat('#F1FBFD', { op: 0.5, rug: 0.05, acabado: 'liquido' })); me.rotation.x = PI / 2; q.renderOrder = 2; me.renderOrder = 3; g.add(q, s, me);
    const o = { g, r, mat: m, alto: 0, R, boca: hc + r * 0.61, nivel(k) { const y = Math.max(0.03, hc * 0.8 * k); if (Math.abs(y - o.alto) < 0.004) return o; o.alto = y; q.geometry.dispose(); const l = [[0.001, 0.035], [r * 0.85, 0.035]]; for (let i = 1; i <= 7; i++) { const z = 0.035 + ((y - 0.035) * i) / 7; l.push([R(z) * 0.958, z]); } q.geometry = new THREE.LatheGeometry(v2(l), 60); s.position.y = me.position.y = y; const rs = R(y) * 0.958; s.scale.setScalar(rs); me.scale.setScalar(rs); return o; }, tinte(c, p2) { m.color.copy(col(c)); if (p2 !== undefined) m.opacity = p2; return o; } };
    return o.nivel(0.5);
  };
  /** Soporte universal con varilla en (x, z) y pinza doble que sujeta algo en (0, y, 0). */
  T.soporte = ({ x = -1.35, z = -0.75, h = 6, y = [4] } = {}) => { const g = new THREE.Group(), me = { rug: 0.28, met: 0.85 }, b = T.placa(1.5, 0.12, 2.1, '#E3E9EB', { rug: 0.4, radio: 0.08 }); b.position.set(x + 0.3, 0.06, z + 0.25); g.add(T.sombra(1.5), b, T.barra([x, 0.1, z], [x, h, z], 0.055, '#C3CDD2', me)); g.children[0].position.set(x + 0.3, 0.004, z + 0.25); y.forEach((q) => { g.add(T.barra([x, q, z], [0, q, 0], 0.045, '#AEBAC0', me)); const n = T.placa(0.24, 0.2, 0.24, '#5B6B73', { rug: 0.5, met: 0.3, radio: 0.04 }); n.position.set(x, q, z); const p = T.placa(0.3, 0.16, 0.34, '#3C4C55', { rug: 0.6, radio: 0.08 }); p.position.set(-0.04, q, -0.03); p.scale.set(1.2, 1, 1.25); g.add(n, p); }); return g; };
  /** Bureta con soporte; .nivel(1 = llena) o .volumen(mL gastados) si se da cap. La punta queda en (0, y, 0). */
  T.bureta = ({ y = 3, h = 3.4, r = 0.14, cap = 50, soporte = true } = {}) => {
    const g = new THREE.Group(), y0 = y + 0.62, t = T.cilindro(r, r, h, '#DDF3F7', { ...VID, op: 0.24, abierto: true }); t.position.y = y0 + h / 2; t.renderOrder = 4; g.add(t); const br = T.aro(r * 1.06, 0.016, '#EAF8FA', BOR); br.rotation.x = PI / 2; br.position.y = y0 + h; g.add(br);
    const m = liquidoMat('#BFE3F2', 0.6), q = malla(geo('uni', () => new THREE.CylinderGeometry(1, 1, 1, 24)), m); q.renderOrder = 2; g.add(q, escala(r, r, y0 + 0.08, y0 + h - 0.14, { max: cap, un: '', sub: 5, ang: 2.1, az: 0.35, bajar: true, tam: 0.95 }));
    const pu = malla(new THREE.LatheGeometry(v2([[0.028, 0], [0.036, 0.02], [0.05, 0.28], [r * 0.6, 0.42], [r, 0.62]]), 28), vidrio()); pu.position.y = y; pu.renderOrder = 4; g.add(pu); const ca = T.barra([-0.2, y + 0.42, 0], [0.24, y + 0.42, 0], 0.075, '#F4F7F8', { rug: 0.35 }), ma = T.placa(0.07, 0.36, 0.1, '#2F6FB0', { rug: 0.4, radio: 0.03 }); ma.position.set(0.28, y + 0.42, 0); g.add(ca, ma); if (soporte) g.add(T.soporte({ h: y0 + h * 0.86, y: [y0 + h * 0.62, y0 + h * 0.2] }));
    const o = { g, mat: m, nivel(k) { const a = Math.max(0.001, (h - 0.14) * k); q.scale.set(r * 0.88, a, r * 0.88); q.position.y = y0 + 0.02 + a / 2; q.visible = k > 0.002; return o; }, volumen: (v) => o.nivel(Math.max(0.004, 1 - v / cap)), tinte(c, p) { m.color.copy(col(c)); if (p !== undefined) m.opacity = p; return o; } };
    return o.nivel(1);
  };
  /** Montaje completo de titulación: agitador magnético, matraz o vaso, bureta con soporte, gota, mosca y, si se pide, pH-metro con electrodo. */
  T.titulador = (g, { vaso = false, r = 1.12, cap = 50, medidor = '', y = 3.05, h = 3.1 } = {}) => {
    const a = T.agitador({ w: 2.5 }), v = vaso ? T.vaso({ r: r * 0.98, h: r * 1.95, marcas: 4 }) : T.matraz({ r }), b = T.bureta({ y, h, cap }), o = { a, v, b, activo: true }; v.g.position.y = a.y; g.add(a.g, v.g, b.g);
    o.gota = malla(new THREE.SphereGeometry(0.062, 18, 14), T.mat('#BFE3F2', { op: 0.85, rug: 0.06, propio: true, acabado: 'liquido' })); o.gota.renderOrder = 5; o.mosca = T.barra([-0.3, 0, 0], [0.3, 0, 0], 0.062, '#FFFFFF', { rug: 0.3 }); o.mosca.position.y = a.y + 0.12; const mo = new THREE.Group(); mo.position.y = a.y + 0.12; mo.add(T.barra([-0.28, 0, 0], [0.28, 0, 0], 0.06, '#FFFFFF', { rug: 0.3 })); o.mosca = mo; g.add(o.gota, mo);
    if (medidor) { o.m = T.medidor({ titulo: medidor, w: 1.5 }); o.m.g.position.set(2.75, 0, 0.55); o.m.g.rotation.y = -0.25; const e = T.electrodo(vaso ? 2.5 : 3.1, [[0.15, vaso ? 2.8 : 3.4, 0.05], [1.2, vaso ? 2.6 : 2.9, 0.1], [2.1, 0.9, -0.2], [2.35, 0.25, -0.15]].map(([x, yy, z]) => [x, yy, z])); e.position.set(vaso ? 0.62 : 0.2, a.y + 0.22, vaso ? 0 : -0.02); e.rotation.z = vaso ? 0 : -0.06; g.add(o.m.g, e); o.e = e; }
    o.animar = (t) => { const k = (t * 0.85) % 1, y0 = y - 0.02, y1 = a.y + v.alto + 0.04, c = o.activo; o.gota.visible = c && k < 0.93; const q = k < 0.35 ? 0 : (k - 0.35) / 0.58; o.gota.position.set(0, y0 - 0.05 - (y0 - y1) * q * q, 0); const e = k < 0.35 ? 0.35 + 0.65 * (k / 0.35) : 1; o.gota.scale.set(e, e * (k < 0.35 ? 1 : 1.18), e); mo.rotation.y = t * 9; };
    return o;
  };
  /** Probeta graduada; .volumen(mL). */
  T.probeta = ({ r = 0.42, h = 3, max = 100, un = 'mL', color = '#7CC9E4', op = 0.45 } = {}) => {
    const g = new THREE.Group(), f = pico(r * 1.05, -2.2, r * 0.22), b = malla(geo(`hex${r}`, () => new THREE.CylinderGeometry(r * 1.75, r * 1.85, 0.14, 6)), T.mat('#DDF3F7', { op: 0.3, rug: 0.06, acabado: 'vidrio' })); b.position.y = 0.07; const p = T.cilindro(r, r, h, '#DDF3F7', { ...VID, abierto: true }); p.position.y = h / 2 + 0.14; p.renderOrder = 4; b.renderOrder = 4; g.add(T.sombra(r * 2.6), b, p, anillo(f, h + 0.14, 0.02), escala(r, r, 0.2, 0.2 + h * 0.86, { max, un, sub: 5, ang: 1.5, az: 0.35 }));
    const m = liquidoMat(color, op), q = malla(geo('unia', () => new THREE.CylinderGeometry(1, 1, 1, 48, 1, true)), m), s = superficie(m, r * 0.95), me = malla(geo('aro1', () => new THREE.TorusGeometry(1, 0.016, 10, 80)), T.mat('#F1FBFD', { op: 0.6, rug: 0.05, acabado: 'liquido' })); me.rotation.x = PI / 2; me.scale.setScalar(r * 0.95); q.renderOrder = 2; g.add(q, s, me);
    const o = { g, r, mat: m, alto: 0, y: (v) => 0.2 + (h * 0.86 * v) / max, volumen(v) { const y = o.y(v), a = Math.max(0.001, y - 0.15); o.alto = y; q.scale.set(r * 0.95, a, r * 0.95); q.position.y = 0.15 + a / 2; s.position.y = me.position.y = y; q.visible = s.visible = me.visible = v > 0.01; return o; }, nivel: (k) => o.volumen(k * max), tinte(c, p2) { m.color.copy(col(c)); if (p2 !== undefined) m.opacity = p2; return o; } };
    return o.volumen(max * 0.6);
  };
  /** Matraz aforado; .nivel(1) llega al aforo. */
  T.balon = ({ r = 0.95, color = '#7CC9E4', op = 0.45, rotulo = '' } = {}) => {
    const g = new THREE.Group(), cu = r * 0.17, hb = r * 1.55, hn = r * 1.75, R = (y) => { const u = y / hb; return y <= 0.001 ? r * 0.55 : u < 1 ? Math.max(cu, r * Math.sqrt(Math.max(0, 1 - ((u - 0.42) / 0.62) ** 2))) : cu; };
    const per = [[0.001, 0.02], [r * 0.6, 0.02]]; for (let i = 1; i <= 26; i++) { const y = (hb * i) / 26; per.push([Math.max(cu, R(y)), y]); } per.push([cu, hb + hn], [cu * 1.35, hb + hn + 0.03], [cu * 1.35, hb + hn + 0.1]);
    const p = malla(new THREE.LatheGeometry(v2(per), 64), vidrio()); p.renderOrder = 4; const af = T.aro(cu * 1.03, 0.011, '#FFFFFF', { emis: 0.3 }), ya = hb + hn * 0.42; af.rotation.x = PI / 2; af.position.y = ya; const ta = T.cilindro(cu * 1.15, cu * 0.8, 0.26, '#2F6FB0', { rug: 0.4 }); ta.position.y = hb + hn + 0.2; g.add(T.sombra(r * 1.5), p, af, ta);
    if (rotulo) { const e = decal(rotulo, r * 0.8, r * 0.26); e.position.set(0, hb * 0.42, r * 1.0); g.add(e); }
    const m = liquidoMat(color, op), q = malla(new THREE.BufferGeometry(), m), s = superficie(m, 1); q.renderOrder = 2; g.add(q, s); let N = [0], acum = 0; for (let i = 1; i <= 80; i++) { const y = (ya * i) / 80; acum += R(y) ** 2; N.push(acum); }
    const o = { g, r, mat: m, tapa: ta, alto: 0, yAforo: ya, nivel(k) { const V = k * acum; let i = 1; while (i < 80 && N[i] < V) i++; const y = Math.max(0.05, (ya * (i - 1 + (V - N[i - 1]) / Math.max(1e-9, N[i] - N[i - 1]))) / 80); if (Math.abs(y - o.alto) < 0.003) return o; o.alto = y; q.geometry.dispose(); const l = [[0.001, 0.03], [r * 0.55, 0.03]]; for (let j = 1; j <= 24; j++) { const z = 0.03 + ((y - 0.03) * j) / 24; l.push([Math.max(cu, R(z)) * 0.955, z]); } q.geometry = new THREE.LatheGeometry(v2(l), 56); s.position.y = y; s.scale.setScalar(Math.max(cu, R(y)) * 0.955); q.visible = s.visible = k > 0.003; return o; }, tinte(c, p2) { m.color.copy(col(c)); if (p2 !== undefined) m.opacity = p2; return o; } };
    return o.nivel(1);
  };
  /** Tubo de ensayo con el fondo en y = 0. */
  T.tuboEnsayo = ({ r = 0.26, h = 2, color = '#7CC9E4', op = 0.5 } = {}) => { const g = new THREE.Group(), per = [...Array(9)].map((_, i) => { const a = (i / 8) * (PI / 2); return [Math.max(0.001, r * Math.sin(a)), r - r * Math.cos(a)]; }).concat([[r, h], [r * 1.12, h + 0.02]]), p = malla(new THREE.LatheGeometry(v2(per), 40), vidrio()); p.renderOrder = 4; const m = liquidoMat(color, op), q = malla(new THREE.BufferGeometry(), m), s = superficie(m, r * 0.94); q.renderOrder = 2; g.add(p, q, s); const o = { g, mat: m, alto: 0, nivel(k) { const y = Math.max(r * 1.02, h * 0.92 * k); o.alto = y; q.geometry.dispose(); q.geometry = new THREE.LatheGeometry(v2([...Array(9)].map((_, i) => { const a = (i / 8) * (PI / 2); return [Math.max(0.001, r * 0.94 * Math.sin(a)), r - r * 0.94 * Math.cos(a)]; }).concat([[r * 0.94, y]])), 36); s.position.y = y; return o; }, tinte(c, p2) { m.color.copy(col(c)); if (p2 !== undefined) m.opacity = p2; return o; } }; return o.nivel(0.6); };
  /** Frasco de reactivo con tapa y rótulo. */
  T.frasco = ({ r = 0.6, h = 1.5, rotulo = '', color = '#8A4B22', op = 0.62 } = {}) => { const g = new THREE.Group(), p = malla(new THREE.LatheGeometry(v2([[0.001, 0.02], [r * 0.94, 0.02], [r, 0.08], [r, h * 0.72], [r * 0.9, h * 0.82], [r * 0.42, h * 0.95], [r * 0.4, h * 1.08]]), 48), T.mat(color, { op, rug: 0.08, lado: 2, acabado: 'liquido' })); p.renderOrder = 3; const t = T.cilindro(r * 0.47, r * 0.47, h * 0.2, '#1E2A30', { rug: 0.5 }); t.position.y = h * 1.13; g.add(T.sombra(r * 1.6), p, t); if (rotulo) { const l = malla(new THREE.CylinderGeometry(r * 1.012, r * 1.012, h * 0.42, 24, 1, true, -0.62, 1.24), new THREE.MeshStandardMaterial({ map: textura(512, 300, (x) => { x.fillStyle = '#F8FAFA'; x.fillRect(0, 0, 512, 300); x.fillStyle = '#C2413B'; x.fillRect(0, 0, 512, 26); x.fillStyle = '#10303B'; const pz = trozos(rotulo); let P = 120, w; do { P *= 0.94; w = 0; pz.forEach((q) => { x.font = fuente(P * q[1], 700); w += q[3] = x.measureText(q[0]).width; }); } while (w > 460); let X = (512 - w) / 2; x.textBaseline = 'middle'; pz.forEach((q) => { x.font = fuente(P * q[1], 700); x.fillText(q[0], X, 165 + P * q[2]); X += q[3]; }); }), roughness: 0.7 })); l.position.y = h * 0.4; l.renderOrder = 4; g.add(l); } return { g }; };
  /** Tanque de vidrio [ancho, alto, fondo] con aristas y agua; .nivel(0..1), .tinte(color, op). */
  T.tanque = ([w, h, d], { agua = true, nivel = 0.85, color = '#7CC9E4', op = 0.36, arista = 0.022 } = {}) => {
    const g = new THREE.Group(), v = T.caja(w, h, d, '#DDF3F7', { op: 0.12, rug: 0.05, lado: 2, acabado: 'vidrio' }); v.position.y = h / 2 + 0.01; v.renderOrder = 6; g.add(v); const E = { op: 0.62, rug: 0.08, acabado: 'liquido' }, X = w / 2, Z = d / 2; [[-X, -Z], [X, -Z], [X, Z], [-X, Z]].forEach(([x, z], i, l) => { const [a, b] = l[(i + 1) % 4]; g.add(T.barra([x, 0, z], [x, h, z], arista, '#D9F1F6', E), T.barra([x, 0, z], [a, 0, b], arista, '#D9F1F6', E), T.barra([x, h, z], [a, h, b], arista, '#D9F1F6', E)); });
    const m = liquidoMat(color, op), q = malla(new THREE.BoxGeometry(w - 0.05, 1, d - 0.05), m), s = malla(new THREE.PlaneGeometry(w - 0.05, d - 0.05), T.mat('#E4F7FB', { op: 0.3, rug: 0.05, acabado: 'liquido' })); s.rotation.x = -PI / 2; q.renderOrder = 2; s.renderOrder = 3; if (agua) g.add(q, s);
    const o = { g, vidrio: v, mat: m, w, h, d, alto: 0, nivel(k) { o.alto = Math.max(0.001, h * k); q.scale.y = o.alto; q.position.y = o.alto / 2 + 0.012; s.position.y = o.alto + 0.014; return o; }, tinte(c, p) { m.color.copy(col(c)); if (p !== undefined) m.opacity = p; return o; } }; return o.nivel(nivel);
  };
  /** Lecho de sólido con la superficie irregular: precipitados, lodos, arena. .alto(h) cambia el espesor. */
  T.lecho = ({ r = 1, color = '#F4F6F7', h = 0.3, rug = 0.95, rizo = 0.12 } = {}) => {
    const n = 34, a = 56, pos = [], idx = [], R = azarFijo(7), F = [...Array(7)].map(() => [R() * 6.283, 1.2 + R() * 3.4, R() * 6.283]), al = (x, z) => F.reduce((s, [t, k, f]) => s + Math.sin((x * Math.cos(t) + z * Math.sin(t)) * k + f), 0) / 7;
    for (let i = 0; i <= n; i++) for (let j = 0; j <= a; j++) { const q = (i / n) * r, t = (j / a) * 2 * PI, x = q * Math.sin(t), z = q * Math.cos(t); pos.push(x, 1 + rizo * (al(x / r * 3, z / r * 3) + 0.25 * (1 - (q / r) ** 2)), z); } for (let j = 0; j <= a; j++) { const t = (j / a) * 2 * PI; pos.push(r * Math.sin(t), 0, r * Math.cos(t)); }
    const w = a + 1; for (let i = 0; i < n; i++) for (let j = 0; j < a; j++) { const p = i * w + j; idx.push(p, p + w, p + 1, p + 1, p + w, p + w + 1); } for (let j = 0; j < a; j++) { const p = n * w + j, q = (n + 1) * w + j; idx.push(p, q, p + 1, p + 1, q, q + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = malla(g, T.mat(color, { rug, propio: true, acabado: 'solido', lado: 2 })); m.alto = (x) => { m.visible = x > 0.006; m.scale.y = Math.max(0.004, x); return m; }; return m.alto(h);
  };
  const azarFijo = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  T.azarFijo = azarFijo;

  // ------------------------------------------------------------ Moléculas
  const RAD = { H: 0.3, C: 0.46, N: 0.45, O: 0.44, F: 0.42, Cl: 0.56, S: 0.58, P: 0.58, B: 0.44, Al: 0.6, Fe: 0.6, Mn: 0.6, Ca: 0.66, Na: 0.62, K: 0.7, Mg: 0.58, Cu: 0.58 };
  T.radio = (s) => RAD[s] || 0.55;
  T.atomo = (s, k = 1) => T.esfera(T.radio(s) * k, (D.ELEM[s] || {}).color || '#A7B4BC', { rug: 0.24 });
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  /** Direcciones de los ligandos y de los pares libres según la geometría. */
  function direcciones(d) {
    const a = (d.ang * PI) / 360, n = d.lig.length, tetra = [V(1, 1, 1), V(-1, -1, 1), V(-1, 1, -1), V(1, -1, -1)].map((v) => v.normalize());
    if (d.geo === 'angular') { const pl = d.pl === 2 ? [V(0, 0.55, 0.83), V(0, 0.55, -0.83)] : [V(0, 1, 0)]; return [[V(Math.sin(a), -Math.cos(a), 0), V(-Math.sin(a), -Math.cos(a), 0)], pl.slice(0, d.pl)]; }
    if (d.geo === 'lineal') return [[V(1, 0, 0), V(-1, 0, 0)], []];
    if (d.geo === 'trigonal plana') return [[0, 1, 2].map((i) => V(Math.sin((i * 2 * PI) / 3), Math.cos((i * 2 * PI) / 3), 0)), []];
    if (d.geo === 'piramidal trigonal') { const s = Math.sin(a) * 2 / Math.sqrt(3), c = Math.sqrt(1 - s * s); return [[0, 1, 2].map((i) => V(s * Math.cos((i * 2 * PI) / 3 + 0.5), -c, s * Math.sin((i * 2 * PI) / 3 + 0.5))), [V(0, 1, 0)]]; }
    if (d.geo === 'octaédrica') return [[V(1, 0, 0), V(-1, 0, 0), V(0, 1, 0), V(0, -1, 0), V(0, 0, 1), V(0, 0, -1)], []];
    if (d.geo === 'tetraédrica') return [tetra.slice(0, n), tetra.slice(n, n + d.pl)];
    return [[V(1, 0, 0)], []];
  }
  T.direcciones = direcciones;
  /** Molécula de D.MOLECULAS con esferas y barras; devuelve { g, dirs, dip } (dip: dirección del dipolo, hacia el extremo negativo). */
  T.molecula = (d, { k = 1, pares = false } = {}) => {
    const g = new THREE.Group(), [dirs, pl] = direcciones(d), diat = d.geo === 'diatómica', c0 = diat ? V(-0.55, 0, 0) : V(0, 0, 0), dip = V(0, 0, 0), EN = '#D5DEE2';
    const at = [], EL = (x) => (D.ELEM[x] || {}).en || 2.2, pon = (s, p, e = 1, con = '', ord = 1) => { const a = T.atomo(s, e); a.position.copy(p); g.add(a); const q = con ? 0.22 * (EL(con) - EL(s)) * ord : 0; at.push({ s, p: p.toArray(), R: T.radio(s) * e * 1.9 + 0.12, q }); if (con) { const z = at.find((x) => x !== at[at.length - 1] && x.ref === con) || at[0]; z.q -= q; } return a; };
    pon(d.cen, c0);
    d.lig.forEach(([s, orden = 1, hs = 0], i) => {
      const u = dirs[i], L = 0.62 * (T.radio(d.cen) + T.radio(s)) + 0.52, p = c0.clone().addScaledVector(u, L), lat = d.geo === 'trigonal plana' || d.geo === 'angular' ? V(0, 0, 1).cross(u).normalize() : Math.abs(u.y) > 0.95 ? V(1, 0, 0) : V(0, 1, 0).cross(u).normalize();
      for (let j = 0; j < orden; j++) { const o = lat.clone().multiplyScalar((j - (orden - 1) / 2) * 0.19); g.add(T.barra(c0.clone().add(o).toArray(), p.clone().add(o).toArray(), orden > 1 ? 0.06 : 0.085, EN, { rug: 0.4 })); }
      pon(s, p, 1, d.cen, orden); dip.addScaledVector(u, (D.ELEM[s].en || 0) - (D.ELEM[d.cen].en || 0));
      for (let j = 0; j < hs; j++) { const w = u.clone().addScaledVector(lat, j ? 1.1 : -1.1).normalize(), q = p.clone().addScaledVector(w, 0.6); g.add(T.barra(p.toArray(), q.toArray(), 0.06, EN, { rug: 0.4 })); const io = at.length - 1 - j; pon('H', q, 0.8); at[at.length - 1].q = 0.28; at[io].q -= 0.28; }
    });
    const lob = new THREE.Group(); (diat ? [] : pl).forEach((u) => { const e = T.esfera(1, '#F2CF3B', { op: 0.5, rug: 0.12, acabado: 'burbuja' }); e.scale.set(0.27, 0.46, 0.27); e.position.copy(u).multiplyScalar(0.74); e.quaternion.setFromUnitVectors(V(0, 1, 0), u); lob.add(e); }); lob.visible = pares; g.add(lob);
    if (d.haciaLig) dirs.forEach((u) => dip.add(u)); else if (d.pl && !diat) pl.forEach((u) => dip.addScaledVector(u, 0.6)); g.scale.setScalar(k);
    return { g, dirs, dip: dip.lengthSq() > 1e-4 ? dip.normalize() : null, pares: lob, centro: c0, at };
  };
  /** Envolvente molecular coloreada por el potencial de las cargas parciales: rojo donde se acumula carga negativa, azul donde falta.
      at: [{ p: [x, y, z], R, q }], con el centro de la molécula en el origen. Vale para moléculas compactas, donde cada dirección corta la superficie una vez. */
  T.potencial = (at, { op = 0.62, vmax } = {}) => {
    const g = new THREE.IcosahedronGeometry(1, 24), p = g.attributes.position, n = p.count, c = new Float32Array(n * 3), v = new Float32Array(n), u = V(0, 0, 0);
    for (let i = 0; i < n; i++) { u.fromBufferAttribute(p, i).normalize(); let S = 0; const k = 7; at.forEach((a) => { const b = u.x * a.p[0] + u.y * a.p[1] + u.z * a.p[2], d = b * b - (a.p[0] ** 2 + a.p[1] ** 2 + a.p[2] ** 2) + a.R * a.R; if (d > 0) S += Math.exp(k * (b + Math.sqrt(d))); }); const r = Math.log(Math.max(S, 1.0001)) / k; p.setXYZ(i, u.x * r, u.y * r, u.z * r); let w = 0; at.forEach((a) => { w += a.q / Math.max(0.2, Math.hypot(u.x * r - a.p[0], u.y * r - a.p[1], u.z * r - a.p[2])); }); v[i] = w; }
    const m = vmax || Math.max(0.02, ...v.map(Math.abs)), E = [[-1, '#D7263D'], [-0.5, '#F4A259'], [0, '#8BD17C'], [0.5, '#4FB3E8'], [1, '#2B4EC6']].map(([x, h]) => [x, col(h)]); for (let i = 0; i < n; i++) { const x = Math.max(-1, Math.min(1, v[i] / m)); let j = 0; while (j < 3 && x > E[j + 1][0]) j++; const f = (x - E[j][0]) / (E[j + 1][0] - E[j][0]), A = E[j][1], Z = E[j + 1][1]; c.set([A.r + (Z.r - A.r) * f, A.g + (Z.g - A.g) * f, A.b + (Z.b - A.b) * f], 3 * i); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); const M = T.acabado(new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: op, roughness: 0.1, depthWrite: false }), 'liquido'), q = malla(g, M); q.renderOrder = 3; q.userData.sinSombra = true; return q;
  };
  // Grupos poliatómicos con su geometría, para armar sales y ácidos sin amontonar átomos. [centro, ligandos, geometría, ángulo, H en los oxígenos]
  const GRUPOS = { SO4: ['S', 4, 'tetraédrica', 109.5], PO4: ['P', 4, 'tetraédrica', 109.5], MnO4: ['Mn', 4, 'tetraédrica', 109.5], CrO4: ['Cr', 4, 'tetraédrica', 109.5], ClO4: ['Cl', 4, 'tetraédrica', 109.5], SiO4: ['Si', 4, 'tetraédrica', 109.5], CO3: ['C', 3, 'trigonal plana', 120], NO3: ['N', 3, 'trigonal plana', 120], ClO3: ['Cl', 3, 'piramidal trigonal', 106], SO3: ['S', 3, 'piramidal trigonal', 106], NO2: ['N', 2, 'angular', 115], ClO2: ['Cl', 2, 'angular', 110] };
  const RE_GRUPO = new RegExp('^(' + Object.keys(GRUPOS).join('|') + ')(?![0-9a-z])');
  const armarGrupo = (k, hs = 0) => { const [c, n, g, ang] = GRUPOS[k]; return T.molecula({ cen: c, lig: [...Array(n)].map((_, i) => ['O', 1, i < hs ? 1 : 0]), geo: g, ang, pl: g === 'angular' ? 1 : 0 }).g; };
  const hidroxilo = () => T.molecula({ cen: 'O', lig: [['H']], geo: 'diatómica', ang: 180, pl: 0 }).g;
  /** Lista de piezas de una fórmula: iones monoatómicos, grupos poliatómicos, hidroxilos y aguas. null si no se sabe partir. */
  function piezas(f) {
    const [base, ...agu] = f.replace(/\^.*$/, '').split('·'), o = []; let s = base, H = 0; const nH = s.match(/^H(\d*)(?=[A-Z(])/); if (nH && !/^H2O$|^H2O2$|^HCl$/.test(base)) { H = Number(nH[1] || 1); s = s.slice(nH[0].length); }
    while (s) {
      let m; if ((m = s.match(/^\((\w+)\)(\d*)/))) { const n = Number(m[2] || 1); for (let i = 0; i < n; i++) o.push(m[1]); s = s.slice(m[0].length); } else if ((m = s.match(RE_GRUPO))) { o.push(m[1]); s = s.slice(m[1].length); } else if ((m = s.match(/^OH(?![a-z\d])/))) { o.push('OH'); s = s.slice(2); } else if ((m = s.match(/^HCO3(?!\d)/))) { o.push('HCO3'); s = s.slice(4); } else if ((m = s.match(/^HPO4(?!\d)/))) { o.push('HPO4'); s = s.slice(4); } else if ((m = s.match(/^HSO4(?!\d)/))) { o.push('HSO4'); s = s.slice(4); } else if ((m = s.match(/^NH4(?!\d)/))) { o.push('NH4'); s = s.slice(3); } else if ((m = s.match(/^([A-Z][a-z]?)(\d*)/))) { const n = Number(m[2] || 1); for (let i = 0; i < n; i++) o.push(m[1]); s = s.slice(m[0].length); } else return null;
    }
    agu.forEach((a) => { const m = a.match(/^(\d*)H2O$/); if (m) for (let i = 0; i < Math.min(6, Number(m[1] || 1)); i++) o.push('H2O'); }); return { o, H };
  }
  const deLista = (id) => D.MOLECULAS.find((m) => m.id === id);
  function pieza(k, hs) { if (GRUPOS[k]) return armarGrupo(k, hs); if (k === 'OH') return hidroxilo(); if (/^H(CO3|PO4|SO4)$/.test(k)) return armarGrupo(k.slice(1), 1); if (k === 'NH4' || k === 'H2O') return T.molecula(deLista(k)).g; return D.ELEM[k] ? T.atomo(k) : null; }
  /** Cualquier fórmula en 3D: la geometría real si está en la lista; si es una sal, un ácido o un hidróxido, sus iones ordenados; si no, un racimo compacto. */
  T.racimo = (f, k = 0.4) => {
    const a = QUIM.motor.analizar(f), d = D.MOLECULAS.find((m) => QUIM.motor.analizar(m.f).txt === a.txt); if (d) return T.molecula(d, { k }).g;
    const g = new THREE.Group(), pz = piezas(f), poli = pz && pz.o.some((x) => x.length > 2 || x === 'OH');
    if (pz && (poli || pz.o.length <= 3)) {
      const metal = (x) => D.ELEM[x] && (D.ELEM[x].en || 0) < 2.1 && x !== 'H', cat = pz.o.filter((x) => metal(x) || x === 'NH4'), an = pz.o.filter((x) => !(metal(x) || x === 'NH4')), tot = cat.length + an.length, gr = (x) => (x.length > 2 ? 1.35 : 0.5); let hs = pz.H;
      if (tot && tot <= 14) {
        const eje = cat.length && an.length, R = eje ? 1.15 * Math.max(1, Math.cbrt(an.length / 2)) + (an.some((x) => gr(x) > 1) ? 0.55 : 0.1) : 0, dn = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0], [0.7, 0.7, 0], [-0.7, -0.7, 0], [0, 0.7, 0.7], [0, -0.7, -0.7]];
        const dir = an.length === 1 ? [[1, 0, 0]] : an.length === 2 ? dn.slice(0, 2) : an.length === 3 ? [0, 1, 2].map((i) => [Math.cos((i * 2 * PI) / 3), 0, Math.sin((i * 2 * PI) / 3)]) : an.length === 4 ? [[1, 1, 1], [-1, -1, 1], [-1, 1, -1], [1, -1, -1]].map((v) => v.map((q) => q / 1.732)) : dn;
        an.forEach((x, i) => { const h1 = GRUPOS[x] ? Math.min(hs, GRUPOS[x][1]) : 0; hs -= h1; const m = pieza(x, h1); if (!m) return; const u = dir[i % dir.length]; if (eje || an.length > 1) m.position.set(u[0] * (R || 0.9), u[1] * (R || 0.9), u[2] * (R || 0.9)); m.rotation.y = i * 0.9; g.add(m); });
        const c2 = cat.length === 1 ? [[0, 0, 0]] : cat.length === 2 ? (an.length === 1 ? [[-R * 0.72, 0.5, 0], [R * 1.9, -0.3, 0]] : [[0, 0.72, 0], [0, -0.72, 0]]) : cat.map((_, i) => { const t = (i / cat.length) * 2 * PI; return [0.9 * Math.cos(t), (i % 2 ? 0.8 : -0.8), 0.9 * Math.sin(t)]; });
        cat.forEach((x, i) => { const m = pieza(x, 0); if (!m) return; m.position.set(...(eje ? c2[i] : [i * 1.1 - (cat.length - 1) * 0.55, 0, 0])); g.add(m); }); for (let i = 0; i < hs; i++) { const h = T.atomo('H'); h.position.set(Math.cos(i * 2.1) * 0.8, 0.5, Math.sin(i * 2.1) * 0.8); g.add(h); }
        const b = new THREE.Box3().setFromObject(g), c = b.getCenter(V(0, 0, 0)), e = new THREE.Group(); g.children.slice().forEach((m) => { m.position.sub(c); e.add(m); }); e.scale.setScalar(k * (tot > 6 ? 0.8 : 1)); return e;
      }
    }
    const at = Object.entries(a.el).sort((x, y) => (D.ELEM[y[0]].masa * (y[0] === 'O' ? 0.3 : 1)) - (D.ELEM[x[0]].masa * (x[0] === 'O' ? 0.3 : 1))).flatMap(([s, n]) => Array(Math.min(n, 24)).fill(s)), N = at.length;
    at.forEach((s, i) => { const b = T.atomo(s), q = i ? Math.cbrt(i) * 0.62 : 0, y = N > 1 ? 1 - (2 * (i + 0.5)) / N : 0, w = Math.sqrt(1 - y * y), t = i * 2.39996; b.position.set(q * w * Math.cos(t), q * y, q * w * Math.sin(t)); g.add(b); }); g.scale.setScalar(k); return g;
  };

  /** Hielo Ih a escala: cada O con cuatro vecinos a 2,76 Å y dos H por molécula, uno por cada puente (reglas de Bernal y Fowler). radio y alto en Å del prisma hexagonal; el eje c mira a la cámara. */
  T.hielo = ({ radio = 8, alto = 11, k = 0.42, semilla = 7, puentes = true } = {}) => {
    const g = new THREE.Group(), R = azarFijo(semilla), a = 4.52, c = 7.36, P = [], v = [];
    for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) for (let h = -2; h <= 2; h++) [[1 / 3, 2 / 3, 0.0625], [2 / 3, 1 / 3, -0.0625], [1 / 3, 2 / 3, 0.4375], [2 / 3, 1 / 3, 0.5625]].forEach(([x, y, z]) => {
      const X = a * (i + x - 1) + a * -0.5 * (j + y - 1) + a / 2, Y = a * 0.8660254 * (j + y - 1) + a * 0.8660254 / 3, Z = c * (h + z) - c / 4, q = [0, 1, 2].map((w) => Math.abs(X * Math.cos((w * PI) / 3) + Y * Math.sin((w * PI) / 3)));
      if (Math.max(...q) < radio && Math.abs(Z) < alto / 2) P.push(V(X, Y, Z));
    });
    const n = P.length, vec = P.map(() => []); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (P[i].distanceTo(P[j]) < 2.95) { const e = { i, j, de: R() < 0.5 ? i : j }; v.push(e); vec[i].push(e); vec[j].push(e); }
    // Cada molécula cede como máximo dos H: se invierten puentes hasta que ninguna ceda tres.
    const da = (i) => vec[i].filter((e) => e.de === i).length; for (let t = 0; t < 40000; t++) { const i = Math.floor(R() * n), s = da(i); if (s > 2) { const l = vec[i].filter((e) => e.de === i), e = l[Math.floor(R() * l.length)]; e.de = e.i === i ? e.j : e.i; } else if (vec[i].length === 4 && s < 2) { const l = vec[i].filter((e) => e.de !== i), e = l[Math.floor(R() * l.length)]; e.de = i; } }
    const Hs = []; P.forEach((o, i) => { const u = vec[i].filter((e) => e.de === i).slice(0, 2).map((e) => P[e.i === i ? e.j : e.i].clone().sub(o).normalize()), ya = vec[i].map((e) => P[e.i === i ? e.j : e.i].clone().sub(o).normalize()); while (u.length < 2) { let m = null, b = 9; for (let t = 0; t < 60; t++) { const d = V(R() - 0.5, R() - 0.5, R() - 0.5).normalize(), x = Math.max(-1, ...ya.concat(u).map((y) => d.dot(y))); if (x < b) { b = x; m = d; } } u.push(m); } u.forEach((d) => Hs.push([i, o.clone().addScaledVector(d, 0.98)])); });
    const inst = (geom, mat, N) => { const m = new THREE.InstancedMesh(geom, mat, N); m.frustumCulled = false; g.add(m); return m; }, O = inst(new THREE.SphereGeometry(0.72 * k, 26, 18), T.mat('#E5484D', { rug: 0.26 }), n), H = inst(new THREE.SphereGeometry(0.47 * k, 20, 14), T.mat('#F4F7F8', { rug: 0.26 }), Hs.length);
    const L = v.filter((e) => puentes), B = L.length ? inst(new THREE.CylinderGeometry(0.075 * k, 0.075 * k, 1, 8), T.mat('#8FD0EA', { op: 0.55, propio: true }), L.length) : null, m = new THREE.Matrix4(), q = new THREE.Quaternion(), Y0 = V(0, 1, 0), fase = P.map(() => [R() * 6.28, R() * 6.28, R() * 6.28]);
    const pon = (A) => { P.forEach((o, i) => O.setMatrixAt(i, m.makeTranslation((o.x + A[i][0]) * k, (o.y + A[i][1]) * k, (o.z + A[i][2]) * k))); Hs.forEach(([i, h], j) => H.setMatrixAt(j, m.makeTranslation((h.x + A[i][0]) * k, (h.y + A[i][1]) * k, (h.z + A[i][2]) * k))); if (B) L.forEach((e, j) => { const s = e.de, r = e.i === s ? e.j : e.i, d = P[r].clone().sub(P[s]).normalize(), x0 = P[s].clone().addScaledVector(d, 1.42), x1 = P[r].clone().addScaledVector(d, -0.7); m.compose(x0.clone().add(x1).multiplyScalar(k / 2), q.setFromUnitVectors(Y0, d), V(1, x0.distanceTo(x1) * k, 1)); B.setMatrixAt(j, m); }); [O, H, B].forEach((x) => { if (x) x.instanceMatrix.needsUpdate = true; }); };
    const cero = P.map(() => [0, 0, 0]); pon(cero);
    return { g, n, puentes: v.length, vibrar(t, amp) { pon(fase.map((f, i) => [0, 1, 2].map((w) => (amp / k) * Math.sin(t * (2.2 + (i % 5) * 0.3) + f[w])))); } };
  };

  // ------------------------------------------------------------ Enjambre de partículas
  const unir = (L) => { const g = new THREE.BufferGeometry(), P = [], N = []; L.forEach((x) => { const y = x.index ? x.toNonIndexed() : x; P.push(...y.attributes.position.array); N.push(...y.attributes.normal.array); }); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return g; };
  T.unir = unir;
  // Un flóculo o un grano: varias bolitas deformes pegadas, con caras visibles.
  const grumo = (s, n = 7) => { const R = azarFijo(s), L = []; for (let i = 0; i < n; i++) { const q = new THREE.IcosahedronGeometry(0.42 + R() * 0.24, 1), p = q.attributes.position, f = [R() * 9, R() * 9]; for (let j = 0; j < p.count; j++) { const x = p.getX(j), y = p.getY(j), z = p.getZ(j), k = 1 + 0.16 * Math.sin(x * 7 + f[0]) * Math.cos(y * 6 + z * 5 + f[1]); p.setXYZ(j, x * k, y * k, z * k); } q.computeVertexNormals(); const t = R() * 6.283, u = 2 * R() - 1, w = Math.sqrt(1 - u * u), d = i ? 0.55 + R() * 0.2 : 0; q.translate(d * w * Math.cos(t), d * u, d * w * Math.sin(t)); L.push(q); } return unir(L); };
  const FORMA = { bola: () => new THREE.SphereGeometry(1, 20, 14), burbuja: () => new THREE.SphereGeometry(1, 20, 14), grumo: () => grumo(11), cristal: () => new THREE.BoxGeometry(1.35, 1.35, 1.35), prisma: () => new THREE.CylinderGeometry(0.5, 0.5, 2.1, 6), bacilo: () => new THREE.CapsuleGeometry(0.45, 1.3, 6, 14) };
  const M4 = () => new THREE.Matrix4();
  /** n partículas que se mueven dentro de una caja [ancho, alto, fondo] o de un cilindro { r, h } apoyado en y0. .meta(k): cuántas se ven.
      forma: 'bola' | 'burbuja' | 'grumo' | 'cristal' | 'prisma' | 'bacilo'. */
  T.enjambre = ({ n = 60, r = 0.08, color = '#FFFFFF', caja, cil, y0 = 0, vel = 0.5, op = 1, emis = 0.1, forma = 'bola', rug }) => {
    const bur = forma === 'burbuja', mt = T.mat(color, bur ? { op: Math.min(op, 0.9), rug: 0.04, propio: true, acabado: 'burbuja' } : { op, rug: rug ?? (forma === 'bola' ? 0.26 : 0.8), emis, propio: true, acabado: op < 0.95 ? 'liquido' : 'solido' }), m = new THREE.InstancedMesh(geo('en-' + forma, FORMA[forma]), mt, n), P = new Float32Array(n * 3), U = new Float32Array(n * 3), z = M4(), giro = forma !== 'bola' && !bur, Q = giro ? [...Array(n)].map(() => new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.random() * 6.3, Math.random() * 6.3, Math.random() * 6.3))) : null, S = [...Array(n)].map(() => (bur ? 0.55 + Math.random() * 0.8 : giro ? 0.75 + Math.random() * 0.5 : 1)), vp = new THREE.Vector3(), vs = new THREE.Vector3(), dq = new THREE.Quaternion(), ej = new THREE.Vector3(0.36, 0.86, 0.36).normalize(); m.frustumCulled = false; if (bur) m.renderOrder = 3;
    const reg = caja ? { w: caja[0] / 2, h: caja[1], d: caja[2] / 2 } : { R: cil.r, h: cil.h }; let visto = n, meta = n, esc1 = r;
    const nace = (i) => { if (caja) { P[3 * i] = (Math.random() * 2 - 1) * reg.w; P[3 * i + 2] = (Math.random() * 2 - 1) * reg.d; } else { const a = Math.random() * 6.283, q = Math.sqrt(Math.random()) * reg.R; P[3 * i] = q * Math.cos(a); P[3 * i + 2] = q * Math.sin(a); } P[3 * i + 1] = y0 + Math.random() * reg.h; for (let k = 0; k < 3; k++) U[3 * i + k] = (Math.random() * 2 - 1); };
    for (let i = 0; i < n; i++) nace(i);
    const o = { obj: m, mat: mt, P, U, reg, vel, y0, meta(k) { meta = Math.max(0, Math.min(n, Math.round(k))); return o; }, ya() { visto = meta; return o; }, radio(x) { esc1 = x; return o; }, alto(h) { reg.h = h; return o; }, color(c) { mt.color.copy(col(c)); mt.emissive.copy(col(c)); return o; }, nace,
      mover(dt, fuerza) {
        visto += Math.sign(meta - visto) * Math.min(Math.abs(meta - visto), Math.max(1, Math.abs(meta - visto) * 0.12)); const N = Math.round(visto), f = Math.sqrt(dt) * 1.6; if (giro) dq.setFromAxisAngle(ej, dt * 0.7 * o.vel);
        for (let i = 0; i < N; i++) {
          const a = 3 * i; for (let k = 0; k < 3; k++) { U[a + k] = U[a + k] * (1 - 0.6 * dt) + (Math.random() - 0.5) * f; P[a + k] += U[a + k] * o.vel * dt; }
          if (fuerza) fuerza(P, U, a, dt, i);
          if (P[a + 1] < y0 + r) { P[a + 1] = y0 + r; U[a + 1] = Math.abs(U[a + 1]); } if (P[a + 1] > y0 + reg.h - r) { P[a + 1] = y0 + reg.h - r; U[a + 1] = -Math.abs(U[a + 1]); }
          if (caja) { if (Math.abs(P[a]) > reg.w - r) { P[a] = Math.sign(P[a]) * (reg.w - r); U[a] *= -1; } if (Math.abs(P[a + 2]) > reg.d - r) { P[a + 2] = Math.sign(P[a + 2]) * (reg.d - r); U[a + 2] *= -1; } }
          else { const q = Math.hypot(P[a], P[a + 2]), L = reg.R - r; if (q > L) { P[a] *= L / q; P[a + 2] *= L / q; U[a] *= -0.8; U[a + 2] *= -0.8; } }
          const e = esc1 * S[i]; if (giro) { Q[i].premultiply(dq); z.compose(vp.set(P[a], P[a + 1], P[a + 2]), Q[i], vs.set(e, e, e)); } else { z.makeScale(e, e, e); z.setPosition(P[a], P[a + 1], P[a + 2]); } m.setMatrixAt(i, z);
        }
        m.count = N; m.instanceMatrix.needsUpdate = true;
      } };
    o.mover(0.016); return o;
  };
})(typeof window !== 'undefined' ? window : globalThis);
