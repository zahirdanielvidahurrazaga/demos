import * as THREE from 'three';
import { acerca, escena3d } from './escena3d';

// ─────────────────────────────────────────────────────────────────────────────
// LA CORTINA — lino simulado (Verlet): el riel manda arriba, lo demás cuelga,
// pesa y se mece. La luz del estudio de atrás se le trasluce y el nombre va
// impreso en la tela, así que se dobla con ella.
// ─────────────────────────────────────────────────────────────────────────────
const NX = 108; const NY = 34; const HOLGURA = 1.24;
const VER = 'varying vec3 vN; varying vec2 vU; varying vec4 vP; varying vec3 vV; void main(){ vN = normalMatrix * normal; vU = uv; vec4 m = modelViewMatrix * vec4(position, 1.); vV = -m.xyz; vP = projectionMatrix * m; gl_Position = vP; }';
const CUBRE = 'vec2 cubre(vec2 u){ float a = uTam.x / uTam.y; float b = uImg.x / uImg.y; vec2 k = a > b ? vec2(1., b / a) : vec2(a / b, 1.); return vec2(uFoco, .5) + (u - .5) * k * uAcerca + vec2(clamp(0., -(uFoco - .5 * k.x), 1. - uFoco - .5 * k.x), 0.); }';
const FRA = `precision highp float; varying vec3 vN; varying vec2 vU; varying vec4 vP; varying vec3 vV; uniform sampler2D uAtras; uniform sampler2D uTexto; uniform vec2 uTam; uniform vec2 uImg; uniform float uFoco; uniform float uAcerca; uniform vec3 uTela; uniform vec3 uTinta; uniform vec3 uLuz; uniform float uPrende;
${CUBRE}
float az(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 45758.5); }
void main(){ vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; vec2 u = vP.xy / vP.w * .5 + .5;
 vec3 atras = textureLod(uAtras, cubre(u + n.xy * .05), 5.6).rgb; float cara = abs(n.z);
 float dif = max(0., dot(n, normalize(vec3(-.62, .35, .7)))); float luz = .26 + dif * .86;
 vec2 h = vU * vec2(1500., 900.); float trama = .5 + .25 * (sin(h.x) + sin(h.y)) ; trama = mix(.5, trama, smoothstep(1.6, .3, fwidth(h.x))); float hilo = az(vec2(floor(vU.x * 900.), floor(vU.y * 30.))) * .5 + az(vec2(floor(vU.x * 60.), floor(vU.y * 620.))) * .5;
 vec3 c = uTela * luz * (.95 + .05 * trama + .05 * (hilo - .5)); float pasa = pow(cara, 1.7);
 c = mix(c, c * .55 + atras * uTela * 1.25, .52 * pasa) ; c *= mix(.6, 1., smoothstep(.05, .75, cara));
 float t = texture2D(uTexto, vU).a; c = mix(c, uTinta * (.45 + luz * .75), t * .95);
 float orilla = smoothstep(.0, .004, 1. - vU.x) ; c *= mix(.82, 1., smoothstep(.006, .012, 1. - vU.x)); c *= uLuz * uPrende; gl_FragColor = vec4(c, orilla);
 #include <colorspace_fragment>
}`;
const FRA_FONDO = `precision highp float; varying vec2 vU; uniform sampler2D uAtras; uniform vec2 uTam; uniform vec2 uImg; uniform float uFoco; uniform float uAcerca; uniform float uClaro; uniform float uSombra;
${CUBRE}
void main(){ vec3 c = texture2D(uAtras, cubre(vU)).rgb; float s = smoothstep(uSombra + .1, uSombra - .02, vU.x); c *= mix(1., .55, s); c *= uClaro; float b = smoothstep(.85, .1, vU.y) * smoothstep(1.05, .35, vU.x); c *= 1. - b * .6; gl_FragColor = vec4(c, 1.);
 #include <colorspace_fragment>
}`;

function letrero(palabra, alto, prop) {
  const c = document.createElement('canvas'); c.width = alto ? 1024 : 2048; c.height = Math.round(Math.min(2600, c.width * prop)); const x = c.getContext('2d'); let t = 720; const pone = () => { x.font = `500 ${t}px Manrope, "Avenir Next", system-ui, sans-serif`; x.letterSpacing = `${-t * 0.055}px`; }; pone(); const max = c.width * 0.73; const m = x.measureText(palabra).width; if (m > max) { t *= max / m; pone(); }
  x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillStyle = '#fff'; x.fillText(palabra, c.width / 2 - t * 0.02, c.height * (alto ? 0.5 : 0.52) + t * 0.27); const q = new THREE.CanvasTexture(c); q.generateMipmaps = true; q.minFilter = THREE.LinearMipmapLinearFilter; q.anisotropy = 8; return q;
}

export function crearTela(lienzo, { escenas, alListo }) {
  const u = { uAtras: { value: null }, uTexto: { value: null }, uTam: { value: new THREE.Vector2(1, 1) }, uImg: { value: new THREE.Vector2(1600, 900) }, uFoco: { value: 0.5 }, uAcerca: { value: 1 }, uTela: { value: new THREE.Color('#efe3cf') }, uTinta: { value: new THREE.Color('#2b2312') }, uLuz: { value: new THREE.Color('#fff') }, uPrende: { value: 1 }, uClaro: { value: 1 }, uSombra: { value: 0 } };
  let ancho = 6; let altoM = 3; let W2 = 3; const M = (NX + 1) * (NY + 1); const p = new Float32Array(M * 3); const v = new Float32Array(M * 3); let nace = false; let letreros = []; let eraAlto = null;
  const s = { a: 0, va: 0, fondo: 0, agarra: -1, gx: 0, gy: 0, ray: [9, 9], golpe: 0, lx: 0, ly: 0 };
  const x = escena3d(lienzo, { fov: 30, alMedir: (z) => {
    z.cam.position.set(0, 0, 7); altoM = 2 * Math.tan((15 * Math.PI) / 180) * 7 * 1.16; W2 = Math.tan((15 * Math.PI) / 180) * 7 * z.cam.aspect; ancho = W2 * 2 * 1.14; u.uTam.value.set(z.W, z.H); nace = false;
    const prop = altoM / ancho; if (Math.abs((eraAlto ?? 9) - prop) > 0.02) { eraAlto = prop; letreros.forEach((q) => q.dispose()); letreros = escenas.map((e) => letrero(e.palabra, z.alto, prop)); u.uTexto.value = letreros[s.fondo]; }
  } });
  const { esc, cam, r } = x; r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = false;
  const fondo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, .9999, 1.); }', fragmentShader: FRA_FONDO, depthWrite: false })); fondo.frustumCulled = false; fondo.renderOrder = -1; esc.add(fondo);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3).setUsage(THREE.DynamicDrawUsage)); const uv = new Float32Array(M * 2); const id = []; const en = (i, j) => j * (NX + 1) + i;
  for (let j = 0; j <= NY; j += 1) for (let i = 0; i <= NX; i += 1) { uv[en(i, j) * 2] = i / NX; uv[en(i, j) * 2 + 1] = 1 - j / NY; if (i < NX && j < NY) id.push(en(i, j), en(i, j + 1), en(i + 1, j), en(i + 1, j), en(i, j + 1), en(i + 1, j + 1)); }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(id); const tela = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: VER, fragmentShader: FRA, side: THREE.DoubleSide, transparent: true })); tela.frustumCulled = false; esc.add(tela);
  document.fonts?.load('500 100px Manrope').then(() => { letreros.forEach((q) => q.dispose()); letreros = escenas.map((e) => letrero(e.palabra, x.alto, altoM / ancho)); u.uTexto.value = letreros[s.fondo]; });

  const cuadros = []; let van = 0; let vivo = true;
  escenas.forEach((e, i) => new THREE.TextureLoader().load(e.foto, (t) => { if (!vivo) { t.dispose(); return; } t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; cuadros[i] = t; van += 1; if (i === s.fondo) { u.uAtras.value = t; u.uImg.value.set(t.image.width, t.image.height); } r.initTexture(t); alListo(van / escenas.length); }, undefined, () => { van += 1; alListo(van / escenas.length); }));

  const riel = (i, a, t, q) => { // dónde va cada argolla: al abrir se junta a la izquierda en pliegues
    const pl = Math.max(5, Math.round(ancho * 1.75)); const lleno = ancho * HOLGURA; const span = ancho * (1 - a) + Math.min(ancho * 0.17, 0.75) * a; const w = lleno / pl; const h = span / pl; const A = Math.sqrt(Math.max(0, w * w - h * h)) / 4.3; const k = i / NX;
    q[0] = -ancho / 2 + k * span; q[1] = altoM / 2; q[2] = Math.sin(k * pl * Math.PI * 2) * A + Math.sin(k * 5 + t * 0.3) * 0.02;
  };
  const q = [0, 0, 0]; const DX = () => (ancho * HOLGURA) / NX; const DY = () => altoM / NY;
  const siembra = () => { for (let i = 0; i <= NX; i += 1) { riel(i, s.a, 0, q); for (let j = 0; j <= NY; j += 1) { const e = en(i, j) * 3; p[e] = v[e] = q[0]; p[e + 1] = v[e + 1] = q[1] - j * DY(); p[e + 2] = v[e + 2] = q[2]; } } nace = true; };
  const ata = (a, b, l, k) => { const i = a * 3; const j = b * 3; const dx = p[j] - p[i]; const dy = p[j + 1] - p[i + 1]; const dz = p[j + 2] - p[i + 2]; const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6; const f = ((d - l) / d) * 0.5 * k; p[i] += dx * f; p[i + 1] += dy * f; p[i + 2] += dz * f; p[j] -= dx * f; p[j + 1] -= dy * f; p[j + 2] -= dz * f; };
  const paso = (t) => {
    const g0 = -9.8 / 14400; const dx = DX(); const dy = DY(); const [mx, my] = s.ray; const empX = Math.max(-0.05, Math.min(0.05, mx - s.lx)); s.lx = mx; s.ly = my;
    for (let j = 1; j <= NY; j += 1) { const baja = j / NY; for (let i = 0; i <= NX; i += 1) { const e = en(i, j) * 3; const X = p[e]; const Y = p[e + 1]; const Z = p[e + 2]; const vi = (Math.sin(X * 1.1 + t * 0.9) + Math.sin(X * 2.3 - t * 1.4 + Y)) * 0.000035 * baja; const r2 = (X - mx) * (X - mx) + (Y - my) * (Y - my); const em = Math.exp(-r2 * 3.2); p[e] += (X - v[e]) * 0.986 + em * empX * 0.03; p[e + 1] += (Y - v[e + 1]) * 0.986 + g0; p[e + 2] += (Z - v[e + 2]) * 0.978 + vi - em * Math.abs(empX) * 0.05; v[e] = X; v[e + 1] = Y; v[e + 2] = Z; } }
    for (let i = 0; i <= NX; i += 1) { riel(i, s.a, t, q); const e = en(i, 0) * 3; p[e] = q[0]; p[e + 1] = q[1]; p[e + 2] = q[2]; }
    for (let n = 0; n < 4; n += 1) {
      for (let j = 0; j < NY; j += 1) for (let i = 0; i <= NX; i += 1) ata(en(i, j), en(i, j + 1), dy, 1);
      for (let j = 1; j <= NY; j += 1) for (let i = 0; i < NX; i += 1) { ata(en(i, j), en(i + 1, j), dx, 0.9); if (i < NX - 1) ata(en(i, j), en(i + 2, j), dx * 1.96, 0.12); }
      for (let i = 0; i <= NX; i += 1) { riel(i, s.a, t, q); const e = en(i, 0) * 3; p[e] = q[0]; p[e + 1] = q[1]; p[e + 2] = q[2]; }
      if (s.agarra >= 0) { const e = s.agarra * 3; p[e] += (s.gx - p[e]) * 0.5; p[e + 1] += (s.gy - p[e + 1]) * 0.3; p[e + 2] += (0.34 - p[e + 2]) * 0.3; }
    }
  };
  const aMundo = (o) => [(o.x / o.W - 0.5) * 2 * W2, (0.5 - o.y / o.H) * 2 * Math.tan((15 * Math.PI) / 180) * 7]; let resto = 0;
  return {
    s,
    orilla: () => ((p[en(NX, Math.floor(NY / 2)) * 3] / W2) * 0.5 + 0.5) * x.W, // px: hasta dónde tapa
    apunta(o) { s.ray = aMundo(o); },
    agarra(o) { const [X, Y] = aMundo(o); let m = 0.5; s.agarra = -1; for (let i = 0; i < M; i += 1) { const d = Math.hypot(p[i * 3] - X, p[i * 3 + 1] - Y); if (d < m) { m = d; s.agarra = i; } } s.gx = X; s.gy = Y; return s.agarra >= 0; },
    jala(o) { [s.gx, s.gy] = aMundo(o); }, suelta() { s.agarra = -1; },
    /** abre 0..1 lo que pide la mano o el paso; cual: qué escena va atrás (cambia con la tela cerrada) */
    pinta(t, dt, { abre, cual, jalando, quieto }) {
      const meta = cual === s.fondo ? abre : 0; const antes = s.a; s.a = quieto ? meta : acerca(s.a, meta, dt, jalando ? 70 : 520); s.va = (s.a - antes) / Math.max(1, dt);
      if (cual !== s.fondo) { if (!s.pidio) { s.pidio = true; u.uTexto.value = letreros[cual]; } if (s.a < 0.035) { s.fondo = cual; s.pidio = false; if (cuadros[cual]) { u.uAtras.value = cuadros[cual]; u.uImg.value.set(cuadros[cual].image.width, cuadros[cual].image.height); } } } else if (s.pidio) { s.pidio = false; u.uTexto.value = letreros[cual]; }
      if (!nace) siembra(); resto = Math.min(resto + dt, 34); let c = 0; while (resto >= 8.33 && c < 3) { paso(t); resto -= 8.33; c += 1; }
      const e = escenas[s.fondo]; u.uFoco.value = x.alto ? e.foco : 0.5; u.uAcerca.value = 0.985 - 0.05 * (1 - s.a); u.uClaro.value = 0.66 + 0.34 * s.a; u.uSombra.value = (p[en(NX, NY >> 1) * 3] / W2) * 0.5 + 0.5; u.uLuz.value.lerp(new THREE.Color(escenas[cual].luz), 0.06);
      g.attributes.position.needsUpdate = true; g.computeVertexNormals(); r.render(esc, cam);
    },
    cierra() { vivo = false; cuadros.forEach((q2) => q2?.dispose()); letreros.forEach((q2) => q2.dispose()); x.cierra(); },
  };
}
