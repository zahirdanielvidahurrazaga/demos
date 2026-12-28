import { GRADOS } from '../datos';
import { MEDIDAS } from '../medidas';
import { SITIOS } from './sitios';
import { brochazo } from './brocha';

// ─────────────────────────────────────────────────────────────────────────────
// EL MURAL — un solo dibujo, y el scroll es la cámara que lo sube.
//
// Dos lienzos: atrás, papel + árbol + agua (canvas 2D, vectores: nítido a
// cualquier acercamiento y solo se repinta cuando la cámara se mueve); adelante,
// los animales (WebGL: cada uno es una malla que se dobla con su propio
// movimiento). Paradas: 0 portada · 1–9 un grado cada una · 10 el árbol entero.
//
// Entre parada y parada el papel cambia con un brochazo que entra por el lado
// hacia donde va la cámara. Del agua al zacate no hay brochazo: se sale a flote.
// ─────────────────────────────────────────────────────────────────────────────

export const ENTERO = 10;
const AGUA = '#7FD0CC'; const NIVEL = 1478; const TINTA = [21, 21, 26];
// de qué lado de la pantalla queda el animal (1 derecha, −1 izquierda); el texto va del otro
// orilla izquierda del ajolote, de arriba a abajo en veinteavos de su alto (0 = hasta la izquierda), y cuánto se mueve en la portada: al nadar y con el coletazo
const CONTORNO = [0.784, 0.364, 0.355, 0.306, 0.258, 0.263, 0.254, 0.228, 0.292, 0.341, 0.321, 0.128, 0.076, 0.048, 0.019, 0.005, 0.003, 0.003, 0.02, 0.045]; const NADA = 0.045; const COLA = 0.065;
export const LADO = { ajolote: 1, teporingo: 1, armadillo: -1, tlacuache: 1, cacomixtle: 1, mono: -1, jaguar: 1, tecolote: -1, quetzal: 1 };

// cuánto sube al brincar (en anchos): se le guarda ese aire para que las orejas no tapen el menú
const BRINCA = { teporingo: 0.18 };
// de dónde se agarra cada quien (−1 a 1 desde su centro): al verlo más chico ese punto no se mueve
const ANCLA = { teporingo: [0, 1], armadillo: [0, 1], cacomixtle: [0, 0.55], mono: [0.42, -1], jaguar: [0, 1], tecolote: [0, 1] };
const centro = (n, e) => { const [x, y, w] = SITIOS[n]; const [a, b] = ANCLA[n] || [0, 0]; const h = (w * MEDIDAS[n][1]) / MEDIDAS[n][0]; return [x + (a * w * (1 - e)) / 2, y + (b * h * (1 - e)) / 2, w]; };

const tope = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suave = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const mix = (a, b, t) => a + (b - a) * t;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const tinte = (h, con, k) => `rgb(${rgb(h).map((v, i) => Math.round(mix(v, con[i], k))).join(' ')})`;
const luz = (h) => { const [r, g, b] = rgb(h); return (r * 0.3 + g * 0.59 + b * 0.11) / 255; };
const papeles = [AGUA, ...GRADOS.map((g) => g.papel), '#FFFFFF'];
const tintas = papeles.map((p, i) => (i === ENTERO ? { papel: p, tono: '#DDE4FA', trazo: '#2342D6' }
  : luz(p) < 0.36 ? { papel: p, tono: tinte(p, [255, 255, 255], 0.09), trazo: tinte(p, TINTA, 0.42) }
    : { papel: p, tono: tinte(p, TINTA, 0.09), trazo: tinte(p, TINTA, 0.25) }));

// ── cómo se mueve cada quien ────────────────────────────────────────────────
// u, v: 0–1 dentro del dibujo; t en segundos. Devuelve el corrimiento en anchos del animal.
const { sin, cos, abs, min, max, PI } = Math;
const MUEVE = {
  ajolote: (u, v, t) => { const k = (1 - u) ** 1.4; return [cos(t * 2.4 - u * 5) * 0.012 * k + (u > 0.4 && v < 0.45 ? sin(t * 3.4 + v * 16) * 0.007 : 0), sin(t * 2.4 - u * 5.4) * 0.062 * k + sin(t * 1.2) * 0.012]; },
  teporingo: (u, v, t) => { const f = (t * 0.42) % 1; const b = f < 0.42 ? sin((f / 0.42) * PI) : 0; const gira = f < 0.42 ? cos((f / 0.42) * PI) * 0.09 : 0; const apl = f > 0.42 && f < 0.56 ? sin(((f - 0.42) / 0.14) * PI) * 0.05 : 0; const cx = u - 0.5; const cy = v - 0.5; return [cy * gira, -cx * gira - b * 0.17 + (1 - v) * apl + (v < 0.32 && u < 0.72 ? -b * 0.02 : 0)]; },
  armadillo: (u, v, t) => [sin(t * 0.5) * 0.022, abs(sin(t * 2.2)) * -0.008 + (u < 0.24 ? sin(t * 1.8 + u * 14) * 0.03 * ((0.24 - u) / 0.24) : 0) + (u > 0.72 ? sin(t * 1.1) * 0.008 * ((u - 0.72) / 0.28) : 0)],
  tlacuache: (u, v, t) => { const s = sin(t * 1.3); const c = tope((v - 0.68) / 0.32); return [s * 0.008 + sin(t * 1.5 + v * 5) * 0.045 * c, -s * 0.013 + cos(t * 1.5 + v * 5) * 0.012 * c]; },
  cacomixtle: (u, v, t) => { const c = tope((v - 0.54) / 0.46) ** 1.3; const h = tope((0.36 - v) / 0.36); return [sin(t * 1.5 + v * 3) * 0.1 * c + sin(t * 0.8) * 0.014 * h, sin(t * 0.8 + 1) * 0.006 * h]; },
  mono: (u, v, t) => { const a = sin(t * 1.35) * 0.12; const x = u - 0.7; const y = v * 1.4; const l = tope((v - 0.58) / 0.42); return [-y * a + sin(t * 1.35 - 0.9) * -0.05 * l, x * a]; },
  jaguar: (u, v, t) => { const c = u < 0.3 ? tope((0.56 - v) / 0.56) ** 1.2 * tope((0.3 - u) / 0.1) : 0; const h = tope((u - 0.6) / 0.2); return [sin(t * 1.6 + v * 6) * 0.05 * c, sin(t * 1.3) * -0.006 * tope((0.75 - v) / 0.4) + sin(t * 0.9) * 0.01 * h]; },
  tecolote: (u, v, t) => { const h = tope((0.4 - v) / 0.12); const a = tope((u - 0.64) / 0.36); return [sin(t * 0.7) * 0.016 * h, sin(t * 1.4) * -0.007 * tope((0.86 - v) / 0.4) + sin(t * 2.6) * -0.05 * a]; },
  quetzal: (u, v, t) => { const f = sin(t * 4.6); const i = tope((0.44 - u) / 0.44) * tope((0.56 - v) / 0.3); const d = tope((u - 0.62) / 0.38) * tope((v - 0.36) / 0.3); const c = tope((v - 0.5) / 0.5) * tope((0.56 - u) / 0.3); return [sin(t * 2 + v * 6) * 0.03 * c, f * 0.11 * i - f * 0.09 * d - sin(t * 4.6 - 0.7) * 0.016 + sin(t * 2.2 + u * 7) * 0.02 * c]; },
};

// ── los animales ────────────────────────────────────────────────────────────
const N = 24;
function crearFiguras(lienzo) {
  const gl = lienzo.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const sh = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;attribute vec2 q;varying vec2 v;uniform vec2 d;void main(){v=q;gl_Position=vec4(p+d,0.,1.);}'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec2 v;uniform sampler2D s;uniform float a;void main(){gl_FragColor=texture2D(s,v)*a;}'));
  gl.linkProgram(pr); gl.useProgram(pr);
  const [lp, lq] = [gl.getAttribLocation(pr, 'p'), gl.getAttribLocation(pr, 'q')];
  const [ua, ud] = [gl.getUniformLocation(pr, 'a'), gl.getUniformLocation(pr, 'd')];
  const uv = new Float32Array((N + 1) ** 2 * 2); const pos = new Float32Array(uv.length); const ind = new Uint16Array(N * N * 6);
  for (let j = 0, k = 0; j <= N; j += 1) for (let i = 0; i <= N; i += 1) { uv[k++] = i / N; uv[k++] = j / N; }
  for (let j = 0, k = 0; j < N; j += 1) for (let i = 0; i < N; i += 1) { const a = j * (N + 1) + i; ind.set([a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1], k); k += 6; }
  const bq = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bq); gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW); gl.enableVertexAttribArray(lq); gl.vertexAttribPointer(lq, 2, gl.FLOAT, false, 0, 0);
  const bp = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.bufferData(gl.ARRAY_BUFFER, pos.byteLength, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ind, gl.STATIC_DRAW);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const tex = {};
  const cargar = async (n, lado) => {
    const una = async (capa) => {
      const im = new Image(); im.src = `/escuela/animales/${n}${capa}.svg`; await im.decode();
      const [w, h] = MEDIDAS[n]; const k = lado / Math.max(w, h); const c = document.createElement('canvas');
      c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    };
    tex[n] = [await una('-c'), await una('-t')];
  };
  return {
    cargar, lista: (n) => !!tex[n],
    limpiar(w, h) { gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); },
    // x, y centro en px · w ancho en px · giro en rad · espejo 1 o −1 · corrido = desfase de la tinta en px
    pinta(n, { x, y, w, giro = 0, espejo = 1, alfa = 1, corrido = [0, 0], t }, W, H) {
      if (!tex[n] || alfa <= 0.004) return;
      const [mw, mh] = MEDIDAS[n]; const h = (w * mh) / mw; const c = cos(giro); const s = sin(giro); const f = MUEVE[n];
      if (x + w < 0 || x - w > W || y + h < 0 || y - h > H) return;
      for (let k = 0; k < uv.length; k += 2) {
        const u = uv[k]; const v = uv[k + 1]; const [dx, dy] = f(u, v, t);
        const px = (u - 0.5 + dx) * w * espejo; const py = (v - 0.5) * h + dy * w;
        pos[k] = ((x + px * c - py * s) / W) * 2 - 1; pos[k + 1] = 1 - ((y + px * s + py * c) / H) * 2;
      }
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos); gl.uniform1f(ua, alfa);
      [[0, 0], corrido].forEach(([ox, oy], i) => { gl.bindTexture(gl.TEXTURE_2D, tex[n][i]); gl.uniform2f(ud, (ox / W) * 2, (-oy / H) * 2); gl.drawElements(gl.TRIANGLES, ind.length, gl.UNSIGNED_SHORT, 0); });
    },
    soltar() { Object.values(tex).flat().forEach((x) => gl.deleteTexture(x)); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}

// ── la cámara ───────────────────────────────────────────────────────────────
// `p` llega del scroll (0–10). En cada parada se queda quieta un rato para leer.
export const camino = (p) => { const i = Math.floor(p); const f = p - i; return f < 0.2 ? i : f > 0.8 ? i + 1 : i + (f - 0.2) / 0.6; };

// `quieto`: sin animaciones, la cámara cambia de parada en seco.
export async function crearMural({ fondo, figuras, alAvanzar, techo = () => 0, titulo = () => [], quieto = false }) {
  const gl = crearFiguras(figuras); if (!gl) return null;
  const ctx = fondo.getContext('2d', { alpha: false });
  const arbol = await (await fetch('/escuela/arbol.json')).json();
  const trozo = (l) => l.map(([x0, y0, x1, y1, d]) => ({ x0, y0, x1, y1, p: new Path2D(d) }));
  const tono = trozo(arbol.tono); const trazo = trozo(arbol.trazo);
  let W = 1; let H = 1; let dpr = 1; let vistas = []; let movil = false; let cielo = 0; let menu = 0; let portada = { k: 1, dx: 0, dy: 0, aire: 0 };   // menu: hasta dónde baja · cielo: lo mismo, pero en celular va encima del dibujo y no cuenta
  let meta = 0; let p = 0; let visible = true; let raf = 0; let antes = 0; let vx = 0; let vy = 0; let ultimo = null; let sucio = true; let vivo = true;
  const E = 0.72;   // en las paradas los animales van más chicos respecto al árbol, para que el árbol se sienta enorme
  const nado = { x: 0, y: 0, vx: 0, vy: 0, giro: 0, espejo: 1, tx: null, ty: null };

  function vista(i) {
    if (i === ENTERO) {
      const z = movil ? Math.min(W / 1080, (H * 0.47) / 2060) : Math.min((H - cielo - 8) / 1815, (W * 0.6) / 1120);
      return movil ? { x: 500, y: 775 - (H * 0.052) / z, z } : { x: 500 - (W * 0.17) / z, y: 905 - cielo / 2 / z, z };
    }
    const n = GRADOS[Math.max(0, i - 1)].animal; const [x, y, w] = centro(n, E); const h = (w * MEDIDAS[n][1]) / MEDIDAS[n][0];
    const libre = H - cielo; const caja = i === 0 ? (movil ? [W * 0.92, H * 0.5] : [W * 0.5, Math.min(H * 0.78, libre * 0.87)]) : movil ? [W * 0.82, H * 0.375] : [W * 0.385, Math.min(H * 0.71, libre * 0.86)];
    const salto = movil ? 0 : (BRINCA[n] || 0) * w; const z = Math.min(caja[0] / (w * E), caja[1] / ((h + salto) * E));
    const sx = movil ? 0 : LADO[n] * W * (i === 0 ? 0.224 : 0.2); const sy = movil ? -H * (i === 0 ? 0.112 : 0.115) : i === 0 ? cielo / 2 : Math.max(H * 0.035, cielo + (h / 2 + salto) * E * z + 6 - H / 2);
    return { x: x - sx / z, y: y - sy / z, z };
  }
  // «Salen volando»: al final el quetzal deja la copa y se va por la derecha
  const vuelo = () => {
    const { y, z } = vistas[ENTERO]; const w = 275 * z * 2; const orilla = (movil ? W / 2 : W * 0.67) + 500 * z;
    return { w, x: Math.min(W - w * 0.58, orilla + w * (movil ? 0.3 : 0.62)), y: movil ? H / 2 - y * z + w * 0.2 : cielo + w * 0.62 };
  };
  // La portada: el ajolote más grande que quepa a la derecha del título sin tocarlo, con la letra y la ventana que sea.
  // titulo() = cada renglón: hasta dónde llega (d) y entre qué alturas va (a, b).
  function acomoda() {
    const b = punto(vistas[0], 'ajolote'); const renglones = movil ? [] : titulo(); if (!renglones.length) return { k: 1, dx: 0, dy: 0, aire: movil ? W : 0 };
    // si no cabe, primero baja (la cola pasa por debajo del renglón) y luego se hace más chico
    for (let k = 1; ; k -= 0.02) for (let s = 0; s < 9; s++) {
      const a = b.w * k; const h = (a * MEDIDAS.ajolote[1]) / MEDIDAS.ajolote[0]; const dy = (max(0, H * 1.02 - h / 2 - b.y) * s) / 8; const y0 = b.y + dy - h / 2;
      const pide = max(0, ...renglones.map((r) => { const cerca = CONTORNO.filter((_, i) => { const m = a * (i > 9 ? NADA + COLA : NADA + 0.012); return ((i + 1) * h) / 20 > r.a - m - y0 && (i * h) / 20 < r.b + m - y0; }); return cerca.length ? r.d + W * 0.018 + (0.5 - min(...cerca)) * a : 0; }));
      const x = max(W * 0.724, pide); if (x + a / 2 <= W * 0.985 || k < 0.6) return { k, dx: min(x, W * 0.985 - a / 2) - b.x, dy, aire: max(0, x - pide) };
    }
  }
  function medir() {
    const r = fondo.parentElement.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); movil = W < 820 || (W <= 1100 && W / H <= 10 / 11); menu = techo(); cielo = movil ? 0 : menu;
    dpr = Math.min(window.devicePixelRatio || 1, movil ? 2.5 : 2);
    [fondo, figuras].forEach((c) => { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); });
    vistas = Array.from({ length: ENTERO + 1 }, (_, i) => vista(i)); portada = acomoda(); sucio = true;
  }
  const camara = (q) => {
    const i = Math.min(ENTERO - 1, Math.floor(q)); const t = q - i; const a = vistas[i]; const b = vistas[i + 1]; const k = suave(t);
    const z = Math.exp(mix(Math.log(a.z), Math.log(b.z), k)) * (i === 0 || i === 9 ? 1 : 1 - 0.2 * sin(PI * k));
    return { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), z, i, t, k };
  };

  function arbolCon(cam, c) {
    ctx.fillStyle = c.papel; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(W / 2 - cam.x * cam.z, H / 2 - cam.y * cam.z); ctx.scale(cam.z, cam.z);
    const x0 = cam.x - W / 2 / cam.z; const x1 = cam.x + W / 2 / cam.z; const y0 = cam.y - H / 2 / cam.z; const y1 = Math.min(NIVEL + 10, cam.y + H / 2 / cam.z);
    [[tono, c.tono], [trazo, c.trazo]].forEach(([l, col]) => { ctx.fillStyle = col; l.forEach((o) => { if (o.x1 > x0 && o.x0 < x1 && o.y1 > y0 && o.y0 < y1) ctx.fill(o.p); }); });
    ctx.restore();
  }
  function agua(cam, t) {
    const y = H / 2 + (NIVEL - cam.y) * cam.z; if (y > H + 30) return;
    const a = 9 * cam.z; const l = 78 * cam.z; const x0 = W / 2 - cam.x * cam.z; ctx.fillStyle = AGUA; ctx.beginPath(); ctx.moveTo(0, H + 5);
    for (let x = 0; x <= W + 12; x += 12) ctx.lineTo(x, y + a * sin(((x - x0) / l) * 2 + t * 1.1) + a * 0.45 * sin(((x - x0) / l) * 3.3 - t * 0.7));
    ctx.lineTo(W + 12, H + 5); ctx.closePath(); ctx.fill();
    // corrientes: pinceladas que van pasando, gordas en medio y flacas en las puntas
    ctx.fillStyle = 'rgb(255 255 255 / .3)';
    for (let k = 0; k < 15; k += 1) {
      const wy = NIVEL + 44 + ((k * 61) % 330); const largo = 34 + ((k * 37) % 58); const wx = ((k * 173 + t * (9 + (k % 4) * 4)) % 1500) - 350;
      const sx = x0 + wx * cam.z; const sy = H / 2 + (wy - cam.y) * cam.z; if (sy < y + 20 * cam.z || sy > H + 20) continue;
      const L = largo * cam.z; const c = sin(t * 0.8 + k) * 5 * cam.z; const g = (1.1 + (k % 3) * 0.8) * cam.z;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(sx + L / 2, sy + c - g, sx + L, sy); ctx.quadraticCurveTo(sx + L / 2, sy + c + g, sx, sy); ctx.fill();
    }
  }
  const avance = (i, k) => {
    const b = vistas[i + 1]; const a = vistas[i]; const dx = b.x - a.x; const dy = b.y - a.y; const m = Math.hypot(dx, dy) || 1; const u = i === 9 ? [0, 1] : [dx / m, dy / m];
    const R = Math.hypot(W, H) / 2; const largo = R * 0.42; return { u, R, largo, d: mix(R + largo * 0.65, -R - largo * 1.05, tope((k - 0.06) / 0.88)) };
  };
  const papelEn = ({ i, k }) => (x, y) => { if (i < 2) return k > 0.5 ? i + 1 : i; const { u, d } = avance(i, k); return k > 0 && (x - W / 2) * u[0] + (y - H / 2) * u[1] >= d ? i + 1 : i; };
  function pintaFondo(cam, t) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const { i, k } = cam; const base = Math.max(2, i);     // arriba del agua ya es el papel del zacate
    arbolCon(cam, tintas[base]);
    if (i >= 2 && k > 0) {
      const { u, R, largo, d } = avance(i, k);
      ctx.save(); ctx.clip(brochazo(W / 2, H / 2, u[0], u[1], d, R, largo)); arbolCon(cam, tintas[i + 1]); ctx.restore();
    }
    agua(cam, t);
  }

  const punto = (cam, n, e = E) => { const [x, y, w] = centro(n, e); return { x: W / 2 + (x - cam.x) * cam.z, y: H / 2 + (y - cam.y) * cam.z, w: w * e * cam.z }; };
  function pintaFiguras(cam, q, t, dt) {
    gl.limpiar(fondo.width, fondo.height);
    const fin = tope((q - 9) / 1); const e = mix(E, 1, suave(fin)); const corrido = [tope(-vx * 0.05, -9, 9), tope(-vy * 0.05, -9, 9)];
    GRADOS.forEach((g, j) => {
      const s = j + 1; const lejos = q < s ? s - q : q - s; const n = g.animal; const b = punto(cam, n, e);
      let alfa = s === 1 && q < 1 ? 1 : tope((0.92 - lejos) / 0.3); if (fin > 0) alfa = s === 9 ? 1 : tope((fin * 1.9 - 0.5 - (8 - j) * 0.075) / 0.16);
      let giro = 0; let espejo = 1; let { x, y } = b;
      if (n === 'ajolote' && q < 1) { const k = 1 - suave(tope(q)); b.w *= mix(1, portada.k, k); x += portada.dx * k; y += portada.dy * k; }
      if (n === 'ajolote' && q < 1) {
        // en la portada nada hacia donde está el cursor
        const libre = tope(1 - q * 1.6); const lim = b.w * 0.42; const der = max(0, W * 0.99 - x - b.w / 2); const ox = nado.tx === null ? tope(sin(t * 0.33) * lim * (movil ? 0.12 : 0.2), -portada.aire, max(0, der)) : tope(nado.tx - x, -W * (movil ? 0.2 : 0.16), der); const oy = nado.ty === null ? sin(t * 0.52) * b.w * (movil ? 0.055 : NADA) : tope(nado.ty - y, -H * 0.12, H * 0.13); const sube = max(0, y - b.w / 2 - menu + 8);
        const f = 1 - Math.exp(-dt * 1.5); nado.vx += (ox - nado.x) * f * 0.5; nado.vy += (max(oy, -sube) - nado.y) * f * 0.5; const r = Math.exp(-dt * 2.6); nado.vx *= r; nado.vy *= r; nado.x += nado.vx * dt * 3; nado.y += nado.vy * dt * 3;
        nado.giro += (tope(nado.vy * 0.0035, -0.3, 0.3) - nado.giro) * f; x += nado.x * libre; y += nado.y * libre; giro = nado.giro * libre;
      }
      if (n === 'quetzal' && fin > 0) { const v = vuelo(); const k = suave(fin); x = mix(x, v.x, k); y = mix(y, v.y, k) - sin(fin * PI) * H * 0.05 + sin(t * 1.3) * 5 * k; b.w = mix(b.w, v.w, k); }
      gl.pinta(n, { x: x * dpr, y: y * dpr, w: b.w * dpr * (fin > 0 && s < 9 ? 0.7 + 0.3 * suave(alfa) : 1), giro, espejo, alfa, corrido: corrido.map((v) => v * dpr), t: t + j * 1.7 }, fondo.width, fondo.height);
    });
  }

  function cuadro(ahora) {
    raf = 0; if (!vivo) return;
    const dt = Math.min(0.05, (ahora - antes) / 1000 || 0.016); antes = ahora; const t = quieto ? 0.6 : ahora / 1000;
    p += (meta - p) * (1 - Math.exp(-dt * 7.5)); if (abs(meta - p) < 0.0004) p = meta;
    const q = quieto ? Math.round(meta) : tope(camino(p), 0, ENTERO); const cam = camara(q);
    if (ultimo) { vx = mix(vx, ((cam.x - ultimo.x) * cam.z) / dt / 10, 0.3); vy = mix(vy, ((cam.y - ultimo.y) * cam.z) / dt / 10, 0.3); }
    const movio = !ultimo || abs(cam.x - ultimo.x) + abs(cam.y - ultimo.y) + abs(cam.z - ultimo.z) > 1e-4; ultimo = cam;
    const hayAgua = H / 2 + (NIVEL - cam.y) * cam.z < H + 30;
    if (movio || sucio || hayAgua) { pintaFondo(cam, t); sucio = false; }
    pintaFiguras(cam, q, t, dt); alAvanzar?.(p, q, papelEn(cam));
    if (visible && !document.hidden && !quieto) raf = requestAnimationFrame(cuadro);
  }
  const arranca = () => { if (!raf && visible && vivo && !document.hidden) { antes = performance.now(); raf = requestAnimationFrame(cuadro); } };
  document.addEventListener('visibilitychange', arranca);
  medir();
  const lado = () => Math.round(tope(Math.min(W * (movil ? 0.9 : 0.46), H * 0.8) * dpr, 420, 1150));
  await gl.cargar('ajolote', lado());

  return {
    arranca, medir() { medir(); arranca(); },
    // los demás se preparan de uno en uno para no trabar la portada
    async resto(alCargar) { for (const g of GRADOS.slice(1)) { if (!vivo) return; await gl.cargar(g.animal, lado()); alCargar?.(g.animal); await new Promise((r) => { setTimeout(r, 30); }); } },
    ir(x, ya) { meta = tope(x, 0, ENTERO); if (ya) p = meta; arranca(); },
    ver(v) { visible = v; arranca(); },
    puntero(x, y) { nado.tx = x; nado.ty = y; },
    // dónde quedó cada quien en el árbol entero, para poder tocarlos
    lugares: () => { const cam = vistas[ENTERO]; return GRADOS.map((g) => { const b = g.animal === 'quetzal' ? vuelo() : punto(cam, g.animal, 1); return { id: g.id, x: b.x, y: b.y, w: b.w }; }); },
    soltar() { vivo = false; cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', arranca); gl.soltar(); },
  };
}
