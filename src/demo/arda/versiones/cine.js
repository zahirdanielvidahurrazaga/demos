// ─────────────────────────────────────────────────────────────────────────────
// CINE — la «cámara» que comparten las versiones A–E (18-dic-2026).
// La escena se dibuja a una textura y un pase final le pone lo que hace que
// no se vea videojuego: grano de película, viñeta, resplandor de las luces
// fuertes (HDR) y, si se pide, DUOTONO (todo a dos tintas, versión D).
// ─────────────────────────────────────────────────────────────────────────────
import * as THREE from 'three';

const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const FRAG = `
precision highp float;
uniform sampler2D tEscena; uniform vec2 uRes; uniform float uT, uGrano, uVineta, uBrillo, uDuo, uExpo;
uniform vec3 uTinta, uPapel; uniform float uDestello, uRayas, uBarras;
uniform sampler2D tB0, tB1, tB2, tB3;
varying vec2 vUv;
float azar(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec3 c = max(texture2D(tEscena, vUv).rgb, 0.0) * uExpo;
  // resplandor de lente: lo que pasa de 1, desenfocado en 4 tamaños (suave, sin puntitos)
  vec3 g = texture2D(tB0, vUv).rgb * 0.5 + texture2D(tB1, vUv).rgb * 0.6 + texture2D(tB2, vUv).rgb * 0.7 + texture2D(tB3, vUv).rgb * 0.8;
  c += g * 0.32 * uBrillo;
  // destello anamórfico: las luces fuertes se estiran de lado, azulado (como lente de cine)
  if (uRayas > 0.0) {
    vec3 h = vec3(0.0);
    for (int i = 1; i <= 12; i++) {
      float d = float(i) * 0.008; float w = 1.0 - float(i) / 13.0;
      h += (texture2D(tB1, vUv + vec2(d, 0.0)).rgb + texture2D(tB1, vUv - vec2(d, 0.0)).rgb) * w * w;
    }
    c += vec3(dot(h, vec3(0.3, 0.4, 0.3))) * vec3(0.45, 0.6, 1.0) * 0.035 * uRayas;
  }
  // viñeta
  vec2 q = vUv - 0.5; q.x *= uRes.x / uRes.y;
  c *= mix(1.0, (1.0 - smoothstep(0.25, 1.05, length(q))), uVineta);
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  // duotono: la luz de cada pixel elige entre tinta y papel
  if (uDuo > 0.0) {
    float l = dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114));
    vec3 d = mix(uTinta, uPapel, smoothstep(0.08, 0.92, l));
    gl_FragColor.rgb = mix(gl_FragColor.rgb, d, uDuo);
  }
  // destello blanco (cruzar una puerta de luz)
  gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.0, 0.97, 0.92), uDestello);
  // barras de cine (se cierran al acercarse a algo)
  float bb = uBarras * 0.11; if (vUv.y < bb || vUv.y > 1.0 - bb) gl_FragColor.rgb = vec3(0.0);
  // grano de película (si se pide) + un tramado de 1/255 para que el cielo no haga escalones
  float n = azar(vUv * uRes + fract(uT * 7.1) * 100.0) - 0.5;
  gl_FragColor.rgb += n * max(uGrano, 1.0 / 255.0);
}`;

// pases del resplandor: extraer lo brillante y desenfocar con gaussiana separable
// (max y min primero: un solo pixel inválido, al desenfocarse, se volvía un cuadro negro enorme)
const UMBRAL = `precision highp float; uniform sampler2D t; uniform float uExpo; varying vec2 vUv;
void main(){ vec3 c = min(max(texture2D(t, vUv).rgb, 0.0), 1000.0) * uExpo; float l = max(c.r, max(c.g, c.b));
  float k = clamp((l - 0.9) / 0.6, 0.0, 1.0); gl_FragColor = vec4(c * k * k * min(1.0, 6.0 / max(l, 1e-4)), 1.0); }`;
const BORRON = `precision highp float; uniform sampler2D t; uniform vec2 uDir; varying vec2 vUv;
void main(){ vec3 c = texture2D(t, vUv).rgb * 0.2270270270;
  c += (texture2D(t, vUv + uDir * 1.3846153846).rgb + texture2D(t, vUv - uDir * 1.3846153846).rgb) * 0.3162162162;
  c += (texture2D(t, vUv + uDir * 3.2307692308).rgb + texture2D(t, vUv - uDir * 3.2307692308).rgb) * 0.0702702703;
  gl_FragColor = vec4(c, 1.0); }`;

export function crearCine(contenedor, op = {}) {
  const { grano = 0.07, vineta = 0.55, brillo = 1, exposicion = 1, fondo = '#000000', alfa = false, rayas = 0 } = op;
  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: alfa, powerPreference: 'high-performance' });
  const tope = Math.min(window.devicePixelRatio || 1, 2);
  // piso: en celulares (pantallas de 3×) bajar a 1× se ve pixeleado; ahí nunca
  // se baja de 1.5 aunque la GPU no llegue a 60 (en ahorro de batería iOS topa
  // a 30 cuadros y antes eso lo tumbaba hasta 1×)
  const tactil = matchMedia('(pointer: coarse)').matches;
  const piso = tactil && (window.devicePixelRatio || 1) >= 2 ? 1.5 : 1;
  // resolución: arranca en la última que corrió fluida en esta compu (así no hay
  // segundos de tirones al entrar mientras la busca) y se ajusta midiendo la GPU
  const CLAVE = `cine_dpr_${Math.round(tope * 100)}`;
  const guardado = Number(localStorage.getItem(CLAVE));
  let dpr = guardado >= piso && guardado <= tope ? guardado : tope;
  // techo = el nivel más alto que se intenta: baja cuando uno falla (así no se
  // queda subiendo y bajando) y tras 25 s fluidos se vuelve a probar el de arriba
  let techo = tope; let inicio = 0; let bajo = 0; // inicio = primer cuadro; bajo = cuándo se bajó por última vez
  // ¿es la tarjeta o es el navegador? En ahorro de energía Chrome topa a 30 cuadros y bajar la nitidez no gana
  // nada: si en el piso va igual de lento que arriba, regresa a lo más nítido y así se queda (`tieso` = ese ritmo)
  let tieso = Number(sessionStorage.getItem('cine_tieso')) || 0; let arriba = 0; let prueba = 0; let visto = false;
  renderer.setPixelRatio(dpr);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(fondo, alfa ? 0 : 1);
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  contenedor.appendChild(renderer.domElement);

  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
  const pase = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false,
    uniforms: {
      tEscena: { value: rt.texture }, uRes: { value: new THREE.Vector2(1, 1) }, uT: { value: 0 },
      uGrano: { value: grano }, uVineta: { value: vineta }, uBrillo: { value: brillo }, uExpo: { value: exposicion },
      uDuo: { value: 0 }, uTinta: { value: new THREE.Color('#2A1F72') }, uPapel: { value: new THREE.Color('#F2E7D3') }, uDestello: { value: 0 }, uRayas: { value: rayas }, uBarras: { value: 0 },
    },
  });
  const escenaPase = new THREE.Scene();
  const plano = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), pase); escenaPase.add(plano);
  const camPase = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  // cadena del resplandor: 4 niveles (1/2, 1/4, 1/8, 1/16), cada uno con su par para el desenfoque
  const opRt = { type: THREE.HalfFloatType, depthBuffer: false };
  const niveles = [0, 1, 2, 3].map(() => ({ a: new THREE.WebGLRenderTarget(4, 4, opRt), b: new THREE.WebGLRenderTarget(4, 4, opRt) }));
  const umbral = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: UMBRAL, depthTest: false, depthWrite: false, uniforms: { t: { value: rt.texture }, uExpo: pase.uniforms.uExpo } });
  const borron = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: BORRON, depthTest: false, depthWrite: false, uniforms: { t: { value: null }, uDir: { value: new THREE.Vector2() } } });
  ['tB0', 'tB1', 'tB2', 'tB3'].forEach((k, i) => { pase.uniforms[k] = { value: niveles[i].a.texture }; });
  const pasada = (mat, destino) => { plano.material = mat; renderer.setRenderTarget(destino); renderer.render(escenaPase, camPase); };
  const resplandor = () => {
    let fuente = null;
    niveles.forEach((nv, i) => {
      if (i === 0) pasada(umbral, nv.a); else { borron.uniforms.t.value = fuente; borron.uniforms.uDir.value.set(0, 0); pasada(borron, nv.a); }
      const W = nv.a.width; const H = nv.a.height;
      borron.uniforms.t.value = nv.a.texture; borron.uniforms.uDir.value.set(1 / W, 0); pasada(borron, nv.b);
      borron.uniforms.t.value = nv.b.texture; borron.uniforms.uDir.value.set(0, 1 / H); pasada(borron, nv.a);
      fuente = nv.a.texture;
    });
    plano.material = pase;
  };

  const alMedir = new Set();
  let w = 1; let h = 1;
  const medir = () => {
    w = contenedor.clientWidth || window.innerWidth; h = contenedor.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    // MSAA solo hace falta con pocos pixeles: de 1.75× para arriba la resolución
    // ya suaviza las orillas y el MSAA (4 muestras en media precisión) costaba
    // 7 ms por cuadro a 2× en una M1
    const muestras = dpr >= 1.75 ? 0 : 4;
    if (rt.samples !== muestras) { rt.samples = muestras; rt.dispose(); }
    rt.setSize(Math.round(w * dpr), Math.round(h * dpr));
    niveles.forEach((nv, i) => { const k = 2 ** (i + 1); const W = Math.max(2, Math.round((w * dpr) / k)); const H = Math.max(2, Math.round((h * dpr) / k)); nv.a.setSize(W, H); nv.b.setSize(W, H); });
    pase.uniforms.uRes.value.set(w * dpr, h * dpr);
    alMedir.forEach((f) => f(w, h));
  };
  const ro = new ResizeObserver(medir); ro.observe(contenedor); medir();
  let ultimo = 0; let prom = 16.7; let ajuste = performance.now();
  const ponerDpr = (v, ahora) => { dpr = v; renderer.setPixelRatio(dpr); medir(); ajuste = ahora; prom = 16.7; localStorage.setItem(CLAVE, String(dpr)); };

  return {
    renderer, pase,
    get w() { return w; }, get h() { return h; },
    alMedir(f) { alMedir.add(f); f(w, h); },
    // sube texturas y compila sombreadores ANTES de verse (si no, se traba la primera vez).
    // OJO: con el MISMO destino con el que se pinta (`rt`): para la pantalla three arma otra versión
    // del sombreador, y la buena se compilaba tarde, justo al aparecer
    precalentar(escena, camara) {
      renderer.setRenderTarget(rt); renderer.compile(escena, camara); renderer.setRenderTarget(null);
      escena.traverse((o) => { const m = o.material; (Array.isArray(m) ? m : [m]).forEach((x) => { if (!x) return; Object.values(x).forEach((v) => { if (v?.isTexture) renderer.initTexture(v); }); }); });
    },
    // ESTRENO: dibuja una vez, a escondidas, algo que todavía no sale a cuadro. En iPhone cada material se
    // termina de armar en su primer dibujo: el atún daba un tirón justo antes de Talleres. Va en una capa
    // aparte (30) y el cuadro de verdad, que se pinta enseguida, lo tapa.
    estrenar(escena, camara, grupo) {
      const antes = [];
      grupo.traverse((o) => { antes.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; o.layers.enable(30); });
      for (let o = grupo.parent; o; o = o.parent) { antes.push([o, o.visible, o.frustumCulled]); o.visible = true; }
      const fondo0 = escena.background; escena.background = null; camara.layers.set(30);
      renderer.setRenderTarget(rt); renderer.render(escena, camara); renderer.setRenderTarget(null);
      camara.layers.set(0); escena.background = fondo0; antes.forEach(([o, v, f]) => { o.visible = v; o.frustumCulled = f; });
    },
    get dpr() { return dpr; },
    render(escena, camara, t) {
      pase.uniforms.uT.value = t;
      // calidad que se ajusta: si van ~2 s por debajo de 45 cuadros, baja la resolución
      const ahora = performance.now();
      const d0 = ultimo ? ahora - ultimo : 0;
      if (d0 > 0 && d0 < 100) prom = prom * 0.95 + d0 * 0.05; // un tirón suelto (o volver de otra pestaña) no cuenta
      ultimo = ahora;
      // sin contar el arranque (los primeros 3 s la GPU sigue subiendo texturas) ni tirones sueltos
      if (!inicio) { inicio = ahora; ajuste = ahora; }
      if (ahora - inicio > 3000 && ahora - ajuste > 1500 && d0 < 100) {
        if (prueba) { if (prom < prueba * 1.15) { tieso = prom; techo = tope; sessionStorage.setItem('cine_tieso', String(prom)); } prueba = 0; }
        if (prom < 17.4 && tieso) { tieso = 0; sessionStorage.removeItem('cine_tieso'); }
        const lento = prom > Math.max(19.5, tieso * 1.15);
        if (lento && dpr > piso) { arriba ||= prom; techo = Math.max(piso, dpr - 0.25); bajo = ahora; ponerDpr(techo, ahora); } // no alcanza 60: un nivel abajo
        else if (lento && tope > piso && !visto && (!arriba || prom > arriba * 0.85)) { visto = true; prueba = prom; ponerDpr(tope, ahora); }
        else if (prom < 17.4 && dpr < techo && ahora - ajuste > 6000) ponerDpr(Math.min(techo, dpr + 0.25), ahora); // fluido un rato: probar uno arriba
        else if (prom < 17.4 && dpr === techo && techo < tope && ahora - bajo > 25000) { techo += 0.25; ponerDpr(techo, ahora); }
      }
      renderer.setRenderTarget(rt); renderer.render(escena, camara);
      resplandor();
      renderer.setRenderTarget(null); renderer.render(escenaPase, camPase);
    },
    destruir() {
      ro.disconnect(); rt.dispose(); niveles.forEach((nv) => { nv.a.dispose(); nv.b.dispose(); }); umbral.dispose(); borron.dispose(); pase.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); // soltar el contexto regresa la memoria de video en el momento
    },
  };
}

// ciclo de animación que se pausa fuera de pantalla. PAUSA.n > 0 detiene todos menos los `siempre`:
// lo usa la galería, para que el pabellón que queda detrás no gaste tarjeta de video
export const PAUSA = { n: 0 };
export function ciclo(contenedor, fn, { siempre = false } = {}) {
  let visible = true; let raf = 0; const t0 = performance.now(); let previo = t0;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
  io.observe(contenedor);
  const paso = () => {
    raf = requestAnimationFrame(paso);
    if (!visible || document.hidden || (PAUSA.n > 0 && !siempre)) { previo = performance.now(); return; }
    const ahora = performance.now();
    fn((ahora - t0) / 1000, Math.min(0.05, (ahora - previo) / 1000));
    previo = ahora;
  };
  paso();
  return () => { cancelAnimationFrame(raf); io.disconnect(); };
}

// liberar todo lo de una escena
export function liberar(escena) {
  escena.traverse((o) => {
    o.geometry?.dispose?.();
    const m = o.material; (Array.isArray(m) ? m : [m]).forEach((x) => { if (!x) return; Object.values(x).forEach((v) => v?.isTexture && v.dispose()); x.dispose?.(); });
  });
}

// utilerías
export const lerp = (a, b, t) => a + (b - a) * t;
export const suave = (t) => { const x = Math.max(0, Math.min(1, t)); return x * x * (3 - 2 * x); };
export const tramo = (p, a, b) => suave((p - a) / (b - a));
export function azar(semilla) {
  let s = semilla >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// interpola entre fotogramas clave { en, ...valores } (vectores como arrays)
export function clave(claves, p) {
  let i = 0;
  while (i < claves.length - 2 && p > claves[i + 1].en) i += 1;
  const a = claves[i]; const b = claves[i + 1] || a;
  const f = b.en === a.en ? 0 : suave((p - a.en) / (b.en - a.en));
  const r = {};
  Object.keys(a).forEach((k) => {
    if (k === 'en') return;
    const x = a[k]; const y = b[k] ?? x;
    r[k] = Array.isArray(x) ? x.map((v, j) => lerp(v, y[j], f)) : (typeof x === 'number' ? lerp(x, y, f) : (f < 0.5 ? x : y));
  });
  return r;
}

// una silueta de persona dibujada en un canvas (para usar como cartel en 3D)
export function silueta(tipo = 'pie', { color = '#040306', semilla = 1, alto = 512, gorro = false } = {}) {
  // personas con anatomía (cabeza = 1/7.5 del alto, hombros, cintura, cadera,
  // piernas que se adelgazan), peinado y ropa al azar por semilla
  const r = azar(semilla);
  const c = document.createElement('canvas'); c.width = alto * 0.6; c.height = alto;
  const x = c.getContext('2d'); const W = c.width; const H = c.height;
  x.fillStyle = color; x.strokeStyle = color; x.lineCap = 'round'; x.lineJoin = 'round';
  const u = H / 100; const cx = W / 2;
  // con gorro de chef la persona se encoge un poco y baja para que quepa el gorro
  if (gorro) { x.translate(cx, 15.5 * u); x.scale(0.84, 0.84); x.translate(-cx, 0); }
  const P = (a, b) => [cx + a * u, b * u];
  const ovalo = (a, b, rx, ry, rot = 0) => { x.beginPath(); x.ellipse(cx + a * u, b * u, rx * u, ry * u, rot, 0, Math.PI * 2); x.fill(); };
  const forma = (pts) => { x.beginPath(); pts.forEach((q, i) => { if (q.length === 2) { const [px, py] = P(q[0], q[1]); if (i) x.lineTo(px, py); else x.moveTo(px, py); } else { const [a1, b1] = P(q[0], q[1]); const [a2, b2] = P(q[2], q[3]); x.quadraticCurveTo(a1, b1, a2, b2); } }); x.closePath(); x.fill(); };
  // miembro que se adelgaza: de (a,b) a (c,d) pasando por un codo/rodilla
  const miembro = (pts, g0, g1) => { for (let i = 1; i < pts.length; i += 1) { const t0 = (i - 1) / (pts.length - 1); const t1 = i / (pts.length - 1); const [ax, ay] = P(...pts[i - 1]); const [bx, by] = P(...pts[i]); const n = 8; for (let k = 0; k < n; k += 1) { const t = t0 + (t1 - t0) * (k / n); x.lineWidth = (g0 + (g1 - g0) * t) * u; x.beginPath(); x.moveTo(ax + (bx - ax) * (k / n), ay + (by - ay) * (k / n)); x.lineTo(ax + (bx - ax) * ((k + 1) / n), ay + (by - ay) * ((k + 1) / n)); x.stroke(); } } };
  const pelo0 = Math.floor(r() * 5); const pelo = gorro ? 0 : pelo0; // 0 corto · 1 largo · 2 chongo · 3 cola · 4 rizado (con gorro, corto)
  const falda = r() < 0.42; const saco = !falda && r() < 0.5; const ancho = 0.92 + r() * 0.16;
  const cabeza = (hx, hy) => {
    ovalo(hx, hy, 4.4, 5.5);
    if (pelo === 1) forma([[hx - 4.8, hy - 2], [hx - 5.4, hy + 6, hx - 6, hy + 12], [hx + 6, hy + 12], [hx + 5.4, hy + 6, hx + 4.8, hy - 2]]);
    if (pelo === 2) ovalo(hx + 0.5, hy - 5.6, 2.6, 2.4);
    if (pelo === 3) { ovalo(hx - 4.6, hy - 1.5, 2, 2); forma([[hx - 5, hy - 1], [hx - 7.5, hy + 4, hx - 6, hy + 9], [hx - 4.5, hy + 9], [hx - 5.5, hy + 4, hx - 3.5, hy]]); }
    if (pelo === 4) [[-3, -4], [0, -5.5], [3, -4], [-4.5, -1], [4.5, -1]].forEach(([a, b]) => ovalo(hx + a, hy + b, 2.6, 2.4));
    x.fillRect(cx + (hx - 1.6) * u, (hy + 4.5) * u, 3.2 * u, 3.5 * u); // cuello
  };
  const torso = (y0, k = 1) => { // hombros en y0
    const h = ancho * k;
    forma([[-8.6 * h, y0 + 1.2], [-9.2 * h, y0 - 0.2, -7 * h, y0 - 0.8], [7 * h, y0 - 0.8], [9.2 * h, y0 - 0.2, 8.6 * h, y0 + 1.2], [7 * h, y0 + 12, 6 * h, y0 + 20], [7.4 * h, y0 + 26], [-7.4 * h, y0 + 26], [-7 * h, y0 + 12, -8.6 * h, y0 + 1.2]]);
    if (saco) forma([[-8.8 * h, y0 + 1], [-8.4 * h, y0 + 18, -8 * h, y0 + 30], [8 * h, y0 + 30], [8.4 * h, y0 + 18, 8.8 * h, y0 + 1]]);
    if (falda) forma([[-7 * h, y0 + 22], [-10.5 * h, y0 + 40, -11 * h, y0 + 47], [11 * h, y0 + 47], [10.5 * h, y0 + 40, 7 * h, y0 + 22]]);
  };
  const piernas = (y0, abierto = 1) => { // de la cadera (y0) al piso (98)
    miembro([[-3.4, y0], [-3.6 * abierto, (y0 + 97) / 2], [-3.8 * abierto, 95.5]], 6.2, 2.6);
    miembro([[3.4, y0], [3.5 * abierto, (y0 + 97) / 2], [3.9 * abierto, 95.5]], 6.2, 2.6);
    ovalo(-4.6 * abierto, 97, 2.8, 1.4); ovalo(4.8 * abierto, 97, 2.8, 1.4);
  };
  if (tipo === 'sentada') {
    cabeza(0, 34); torso(43, 0.95);
    miembro([[-3, 67], [9, 68], [11, 94]], 6.4, 2.6); miembro([[3.5, 67], [15, 69], [17, 94]], 6, 2.6);
    ovalo(12, 96, 2.6, 1.3); ovalo(18, 96, 2.6, 1.3);
    miembro([[-8, 45], [-10, 56], [-2, 62]], 3.4, 2.2); miembro([[8, 45], [13, 55], [19, 50]], 3.4, 2.2);
    x.fillRect(cx - 9 * u, 69 * u, 24 * u, 2.4 * u); x.lineWidth = 1.3 * u; x.beginPath(); x.moveTo(cx - 7 * u, 71 * u); x.lineTo(cx - 9 * u, 97 * u); x.moveTo(cx + 13 * u, 71 * u); x.lineTo(cx + 15 * u, 97 * u); x.stroke();
  } else {
    cabeza(0, 7.5); torso(16);
    piernas(41, falda ? 0.9 : 1.05);
    if (tipo === 'copa') {
      miembro([[8, 18], [10.5, 29], [6.5, 26]], 3.3, 2.2); // brazo doblado con la copa
      x.lineWidth = 0.5 * u; x.beginPath(); x.moveTo(cx + 6.5 * u, 25.5 * u); x.lineTo(cx + 6.5 * u, 20 * u); x.stroke();
      forma([[4.6, 16.5], [6.5, 21.5, 8.4, 16.5]]); x.fillRect(cx + 5.2 * u, 21.6 * u, 2.6 * u, 0.5 * u);
      miembro([[-8, 18], [-9.6, 31], [-8.6, 42]], 3.3, 2.2);
    } else {
      miembro([[8, 18], [14, 27], [21, 22]], 3.3, 2.2); // brazo con pincel (o cuchillo, el chef)
      if (!gorro) { x.lineWidth = 0.8 * u; x.beginPath(); x.moveTo(cx + 21 * u, 22 * u); x.lineTo(cx + 25 * u, 18 * u); x.stroke(); }
      miembro([[-8, 18], [-9.6, 31], [-8.6, 42]], 3.3, 2.2);
    }
  }
  if (gorro) {
    // gorro de chef (toque), en la misma tinta que la silueta y de UNA pieza:
    // banda pegada a la frente, cuerpo que se abre y copa esponjada en tres
    // bultos; los pliegues son ranuras finas (se ve el fondo a través)
    const Q = (a, b) => P(a, b);
    x.beginPath();
    x.moveTo(...Q(-4.9, 4.4));
    x.lineTo(...Q(-4.9, 0.7));
    x.lineTo(...Q(-5.8, -6.6));
    x.bezierCurveTo(...Q(-8.4, -7.2), ...Q(-8.6, -11.4), ...Q(-6.2, -12.6));
    x.bezierCurveTo(...Q(-6.4, -15.8), ...Q(-2.6, -17), ...Q(-0.6, -15.4));
    x.bezierCurveTo(...Q(1, -17.4), ...Q(5.6, -16.6), ...Q(5.9, -13.2));
    x.bezierCurveTo(...Q(8.6, -12.6), ...Q(8.8, -7.6), ...Q(5.8, -6.6));
    x.lineTo(...Q(4.9, 0.7));
    x.lineTo(...Q(4.9, 4.4));
    x.quadraticCurveTo(...Q(0, 5.3), ...Q(-4.9, 4.4));
    x.closePath(); x.fill();
    x.save(); x.globalCompositeOperation = 'destination-out'; x.lineWidth = 0.22 * u; x.lineCap = 'round';
    x.beginPath(); x.moveTo(...Q(-4.6, 0.9)); x.quadraticCurveTo(...Q(0, 1.5), ...Q(4.6, 0.9)); x.stroke(); // borde de la banda
    x.lineWidth = 0.16 * u; [-2.6, 0, 2.6].forEach((a) => { x.beginPath(); x.moveTo(...Q(a, -0.6)); x.lineTo(...Q(a * 1.12, -4.6)); x.stroke(); }); x.lineWidth = 0.22 * u; // pliegues, apenas
    x.beginPath(); x.moveTo(...Q(-4.4, -7.6)); x.quadraticCurveTo(...Q(-3.2, -10.6), ...Q(-4.2, -12.6)); x.stroke(); // entre bultos
    x.beginPath(); x.moveTo(...Q(3.9, -7.6)); x.quadraticCurveTo(...Q(3, -10.8), ...Q(4.2, -13)); x.stroke();
    x.restore();
    x.lineWidth = 1 * u; x.beginPath(); x.moveTo(cx + 21 * u, 22 * u); x.lineTo(cx + 32 * u, 15 * u); x.stroke(); // cuchillo largo
    x.setTransform(1, 0, 0, 1, 0, 0);
  }
  return c;
}
