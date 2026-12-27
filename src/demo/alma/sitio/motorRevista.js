import * as THREE from 'three';
import { acerca, suave } from './escena3d';
import { ARTICULOS, FILAS, FOTOS, LETRAS, MED, abreLetra, pagina, palabra } from './paginas';

// ─────────────────────────────────────────────────────────────────────────────
// LA REVISTA — una revista de verdad sobre una mesa. Sus fotos están vivas y la
// cámara se mete en ellas: de lejos la foto va recortada a su página (uA); al
// entrar se acomoda a la pantalla (uB) y deja de ser papel. Entre la modelo y el
// muro va la palabra gigante: cada video trae pegada abajo la silueta de ella.
// Todo sale de un solo número, u, que es qué tanto se ha bajado (ver MARCAS).
// ─────────────────────────────────────────────────────────────────────────────
const W = 2; const H = (W * MED.h) / MED.w; const COLS = 30; const HOJAS = 7; const TAN = Math.tan((13 * Math.PI) / 180); const RUTA = '/alma/revista/';
const L0 = 3.75; const PASO = 3.5; const FIN = L0 + PASO * ARTICULOS.length;
export const MARCAS = { total: FIN + 1.9, portada: 0, indice: 3.4, dentro: (j) => L0 + j * PASO + 2.72, leer: (j) => L0 + j * PASO + 1.2, fin: FIN + 1.6 };
const lim = (x) => Math.max(0, Math.min(1, x));

// encuadre de cada toma. pag/pan = centro x de la figura en la página y en pantalla; ancho = cuánto del
// video se ve a lo ancho en un celular; piso = qué tan arriba se sienta el video en vertical; ty/tw = la palabra.
const TOMAS = {
  portada: { pag: 0.44, pan: 0.5, y: 0.42, ancho: 0.42, piso: 0, ty: 0.56, tw: 0.8, tyA: 0.66 },
  basics: { pag: 0.62, pan: 0.5, y: 0.2, ancho: 0.74, piso: 0.3, ty: 0.62, tw: 0.74, tyA: 0.66 },
  flow: { pag: 0.5, pan: 0.5, y: 0.2, ancho: 0.5, piso: 0.26, ty: 0.55, tw: 0.8, tyA: 0.63 },
  barre: { pag: 0.51, pan: 0.5, y: 0.3, ancho: 0.4, piso: 0.1, ty: 0.55, tw: 0.84, tyA: 0.66 },
  stretch: { pag: 0.44, pan: 0.5, y: 0.2, ancho: 0.8, piso: 0.3, ty: 0.6, tw: 0.86, tyA: 0.62 },
  power: { pag: 0.45, pan: 0.5, y: 0.45, ancho: 0.52, piso: 0.1, ty: 0.55, tw: 0.86, tyA: 0.66 },
};

const FRAG = /* glsl */`
uniform sampler2D uPag; uniform sampler2D uVid; uniform sampler2D uTit; uniform vec4 uRect; uniform vec4 uA; uniform vec4 uB; uniform vec4 uTA; uniform vec4 uTB; uniform vec2 uRes;
uniform float uHay; uniform float uK; uniform float uPuro; uniform float uEntra; uniform float uT; uniform float uCortes[10]; uniform float uLetras; uniform float uLuz;
float azar(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float letras(vec2 t) {
  if (t.x < 0. || t.x > 1. || t.y < 0. || t.y > 1.) return 0.;
  float i = 0.; for (int n = 1; n < 10; n++) i += step(uCortes[n], t.x);
  float e = clamp(uEntra * 1.7 - i / max(uLetras, 1.) * .7, 0., 1.); e = 1. - pow(1. - e, 3.); float y = t.y + (1. - e) * 1.05;
  return y > 1. ? 0. : texture2D(uTit, vec2(t.x, y)).a;
}
vec3 pelicula(vec2 r, vec2 s) {
  vec2 f = mix(uA.xy + r * uA.zw, uB.xy + s * uB.zw, uK); float fuera = max(-f.y, f.y - 1.); f = clamp(f, vec2(.002, .003), vec2(.998, .997));
  vec3 c = texture2D(uVid, vec2(f.x, (1. + f.y * 2.) / 3.)).rgb;
  if (fuera > 0.) { c *= .2; for (int n = 1; n < 5; n++) { float d = float(n) * min(fuera, .25) * .22; c += (texture2D(uVid, vec2(clamp(f.x - d, .002, .998), (1. + f.y * 2.) / 3.)).rgb + texture2D(uVid, vec2(clamp(f.x + d, .002, .998), (1. + f.y * 2.) / 3.)).rgb) * .1; } } // en vertical sobra pantalla: el muro y el piso siguen, sin rayas
  float ella = smoothstep(.3, .75, texture2D(uVid, vec2(f.x, f.y / 3.)).r);
  float a = letras((mix(r, s, uK) - mix(uTA.xy, uTB.xy, uK)) / mix(uTA.zw, uTB.zw, uK)) * (1. - ella);
  float l = dot(c, vec3(.3, .59, .11)); c = mix(c, vec3(.985, .94, .85) * (.5 + l * .95), a * .96); // la palabra recibe la misma luz y sombra que el muro
  return c;
}`;

function material(u) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.62, metalness: 0 }); m.defines = { ...m.defines, USE_UV: '' };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${FRAG}`)
      .replace('#include <map_fragment>', /* glsl */`
        vec2 hq = clamp(vUv, .0006, .9994); vec4 pg = texture2D(uPag, hq); vec3 base = pg.rgb; vec3 cine = vec3(0.); float dentro = 0.; vec2 scr = gl_FragCoord.xy / uRes;
        if (uHay > .5) { vec2 r = (hq - uRect.xy) / uRect.zw; dentro = step(0., r.x) * step(r.x, 1.) * step(0., r.y) * step(r.y, 1.); if (dentro > .5) { cine = pelicula(r, scr); base = mix(pow(cine, vec3(2.2)), pg.rgb, pg.a * (1. - uPuro)); } }
        diffuseColor.rgb = base;`)
      .replace('#include <dithering_fragment>', /* glsl */`#include <dithering_fragment>
        if (dentro > .5 && uPuro > 0.) {
          vec3 p = cine; p = mix(p, p * p * (3. - 2. * p), .35); float v = smoothstep(1.02, .3, length((scr - vec2(.54, .52)) * vec2(1., 1.1))); p *= .5 + .5 * v;
          p *= 1. - .5 * smoothstep(.5, 0., scr.y) * smoothstep(1., .1, scr.x * uLuz); p += (azar(gl_FragCoord.xy * .37 + fract(uT) * 61.) - .5) * .05;
          gl_FragColor.rgb = mix(gl_FragColor.rgb, p, uPuro);
        }`);
  };
  m.customProgramCacheKey = () => 'revista'; return m;
}

/** La luz de una ventana con una planta: se proyecta sobre la mesa. */
function ventana() {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.fillStyle = '#4a4438'; g.fillRect(0, 0, 1024, 1024); g.filter = 'blur(3px)'; g.fillStyle = '#fff'; g.save(); g.translate(512, 512); g.rotate(-0.22); for (let i = -1; i < 2; i += 1) for (let j = -1; j < 2; j += 1) g.fillRect(i * 268 - 122, j * 300 - 138, 244, 276); g.restore();
  g.filter = 'blur(4px)'; g.fillStyle = 'rgba(66,60,48,.92)'; let q = 7; const az = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
  for (let t = 0; t < 5; t += 1) { let x = 60 + t * 74; let y = 1010; let a = -1.35 + t * 0.09; for (let k = 0; k < 19; k += 1) { x += Math.cos(a) * 32; y += Math.sin(a) * 32; a += 0.028 + az() * 0.03; [-1, 1].forEach((l) => { g.save(); g.translate(x, y); g.rotate(a + l * (0.7 + az() * 0.3)); g.beginPath(); g.ellipse(44, 0, 46 - k * 1.5, 6.5, 0, 0, 7); g.fill(); g.restore(); }); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
/** Yeso de la mesa: puras manchas suaves (con grano, de cerca parecía tela). */
function yeso() {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.fillStyle = '#cfbd9f'; g.fillRect(0, 0, 1024, 1024); const az = Math.random;
  for (let i = 0; i < 150; i += 1) { const x = az() * 1024; const y = az() * 1024; const r = 60 + az() * 190; const d = g.createRadialGradient(x, y, 0, x, y, r); const cl = az() > 0.5 ? '232,214,184' : '168,146,112'; d.addColorStop(0, `rgba(${cl},.13)`); d.addColorStop(1, `rgba(${cl},0)`); g.fillStyle = d; g.fillRect(x - r, y - r, r * 2, r * 2); }
  const f = document.createElement('canvas'); f.width = f.height = 96; const q = f.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, 96, 96); // chica a propósito: el canvas trama los degradados y ampliada se veía como tela
  const t = new THREE.CanvasTexture(f); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.repeat.set(3, 3); t.anisotropy = 8; return t;
}

export function crearRevista(lienzo, { letra = 'bodoni', tipos = [], alListo } = {}) {
  const r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.setClearColor('#b39c78');
  const esc = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(26, 1, 0.04, 80); const hoja = new THREE.Group(); esc.add(hoja);
  esc.add(new THREE.HemisphereLight('#fff6ea', '#f3e9da', 1.7)); const gobo = ventana(); const sol = new THREE.SpotLight('#ffeed6', 2.35, 0, 0.62, 0.5, 0); sol.map = gobo; sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0012; sol.shadow.normalBias = 0.035; sol.shadow.radius = 5; sol.shadow.camera.near = 3; sol.shadow.camera.far = 24; sol.position.set(-5.5, 6, 8.5); esc.add(sol, sol.target);
  const tapa = yeso(); const mesa = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ map: tapa, roughness: 0.95, dithering: true })); mesa.receiveShadow = true; esc.add(mesa);
  const x = { r, W: 1, H: 1, alto: false }; const s = { mx: 0, my: 0, d: {} }; let vivo = true; const res = new THREE.Vector2(1, 1); const T = { value: 0 }; const luzTexto = { value: 1 };
  const blanco = new THREE.DataTexture(new Uint8Array([241, 231, 214, 255]), 1, 1); blanco.colorSpace = THREE.SRGBColorSpace; blanco.needsUpdate = true; const negro = new THREE.DataTexture(new Uint8Array([120, 104, 78, 255]), 1, 1); negro.needsUpdate = true; const nada = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); nada.needsUpdate = true;

  // las tomas: el primer cuadro mientras llega el video, y el video solo cuando se ve
  const suf = Math.min(window.innerWidth, window.innerHeight) < 700 ? '-c' : ''; const cines = {};
  const baja = (src) => new Promise((si) => { const im = new Image(); im.onload = () => si(im); im.onerror = () => si(null); im.src = src; });
  Object.keys(TOMAS).forEach((n) => { cines[n] = { u: { value: negro }, video: null, cartel: null, tex: null }; });
  const cartel = async (n) => { const c = cines[n]; const im = await baja(`${RUTA}${n}${suf}.webp`); if (!vivo || !im) return; const t = new THREE.Texture(im); t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; c.cartel = t; if (!c.tex) c.u.value = t; };
  const rueda = (n, toca) => {
    const c = cines[n]; if (!toca) { if (c.video && !c.video.paused) c.video.pause(); return; }
    if (!c.video) { const v = document.createElement('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'auto', src: `${RUTA}${n}${suf}.mp4` }); v.setAttribute('playsinline', ''); c.video = v; v.addEventListener('playing', () => { if (!vivo || c.tex) return; c.tex = new THREE.VideoTexture(v); c.tex.minFilter = THREE.LinearFilter; c.tex.generateMipmaps = false; c.u.value = c.tex; }, { once: true }); }
    if (c.video.paused && !c.pide) { c.pide = true; c.video.play().catch(() => {}).finally(() => { c.pide = false; }); }
  };

  // páginas y hojas
  const pags = Array.from({ length: HOJAS * 2 }, (_, n) => {
    const i = Math.floor((n - 3) / 2); const a = n >= 3 && n <= 12 && (ARTICULOS[i].lado < 0) === (n % 2 === 1) ? ARTICULOS[i] : null; const cine = n === 0 ? 'portada' : a?.cine; const rect = n === 0 ? [0, 0, 1, 1] : a?.rect || [0, 0, 1, 1];
    const u = { uPag: { value: blanco }, uVid: cine ? cines[cine].u : { value: negro }, uTit: { value: nada }, uRect: { value: new THREE.Vector4(...rect) }, uA: { value: new THREE.Vector4() }, uB: { value: new THREE.Vector4() }, uTA: { value: new THREE.Vector4(0, 0, 1, 1) }, uTB: { value: new THREE.Vector4(0, 0, 1, 1) }, uRes: { value: res }, uHay: { value: cine ? 1 : 0 }, uK: { value: 0 }, uPuro: { value: 0 }, uEntra: { value: n === 0 ? 1 : 0 }, uT: T, uCortes: { value: new Array(10).fill(2) }, uLetras: { value: 1 }, uLuz: luzTexto };
    return { n, u, cine, rect, art: a ? i : -1, aspecto: 3 };
  });
  const hojas = Array.from({ length: HOJAS }, (_, i) => {
    const pos = new THREE.BufferAttribute(new Float32Array((COLS + 1) * 6), 3); const caras = [0, 1].map((atras) => {
      const g = new THREE.BufferGeometry(); const uv = new Float32Array((COLS + 1) * 4); const nor = new THREE.BufferAttribute(new Float32Array((COLS + 1) * 6), 3); const idx = [];
      for (let c = 0; c <= COLS; c += 1) { const k = c / COLS; const q = atras ? 1 - k : k; uv.set([q, 0, q, 1], c * 4); if (c < COLS) { const a = c * 2; idx.push(...(atras ? [a, a + 1, a + 2, a + 2, a + 1, a + 3] : [a, a + 2, a + 1, a + 2, a + 3, a + 1])); } }
      g.setAttribute('position', pos); g.setAttribute('normal', nor); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); const m = new THREE.Mesh(g, material(pags[i * 2 + atras].u)); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; m.userData.pag = pags[i * 2 + atras]; hoja.add(m); return m;
    });
    return { i, pos, caras, t: -1, abre: -1 };
  });
  const dobla = (h, t, abre) => {
    if (Math.abs(h.t - t) < 1e-5 && Math.abs(h.abre - abre) < 1e-4) return; h.t = t; h.abre = abre; const e = suave(t); const comba = 1.25 * Math.sin(Math.PI * 2 * e); const z0 = ((HOJAS - 1 - h.i) * (1 - e) + h.i * e) * 0.011 + 0.006; let px = 0; let pz = z0; const p = h.pos.array; const ds = W / COLS;
    for (let c = 0; c <= COLS; c += 1) {
      const k = c / COLS; const reposo = (0.42 * Math.exp(-k * 9) - 0.045) * abre; const a = Math.max(-0.05, Math.min(Math.PI + 0.05, Math.PI * e + comba * (k - 0.35))) + reposo * (1 - 2 * e); if (c) { px += Math.cos(a) * ds; pz += Math.sin(a) * ds; } pz = Math.max(pz, z0 * 0.6);
      p.set([px, -H / 2, pz, px, H / 2, pz], c * 6); const nx = -Math.sin(a); const nz = Math.cos(a); h.caras[0].geometry.attributes.normal.array.set([nx, 0, nz, nx, 0, nz], c * 6); h.caras[1].geometry.attributes.normal.array.set([-nx, 0, -nz, -nx, 0, -nz], c * 6);
    }
    h.pos.needsUpdate = true; h.caras.forEach((m) => { m.geometry.attributes.normal.needsUpdate = true; m.geometry.computeBoundingSphere(); });
  };

  // imprime (y vuelve a imprimir si cambia la letra o llegan los textos)
  let fotos = null; let turno = 0;
  const imprime = async (id, tt) => {
    const yo = ++turno; const L = await abreLetra(id); if (!vivo || yo !== turno) return; const escala = suf ? 0.72 : 1;
    for (const p of pags) {
      const t = new THREE.CanvasTexture(pagina(p.n, { L, tipos: tt, fotos: fotos || {}, escala })); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (p.u.uPag.value !== blanco) p.u.uPag.value.dispose(); p.u.uPag.value = t; r.initTexture(t);
      if (p.cine) { const w = palabra(p.n === 0 ? 'ALMA' : ARTICULOS[p.art].corto, L); const q = new THREE.CanvasTexture(w.c); q.anisotropy = 4; if (p.u.uTit.value !== nada) p.u.uTit.value.dispose(); p.u.uTit.value = q; p.u.uCortes.value = w.cortes; p.u.uLetras.value = w.letras; p.aspecto = w.aspecto; r.initTexture(q); }
      await new Promise((si) => { setTimeout(si, 0); }); if (!vivo || yo !== turno) return;
    }
    encuadra();
  };
  function encuadra() {
    const as = cam.aspect; pags.forEach((p) => {
      if (!p.cine) return; const c = TOMAS[p.cine]; const [, , rw, rh] = p.rect; const ar = (rw * W) / (rh * H); const V = 16 / 9;
      const pw = Math.min(1, ar / V); const ph = Math.min(1, V / ar); p.u.uA.value.set(Math.max(0, Math.min(1 - pw, c.pag - pw / 2)), (1 - ph) * 0.3, pw, ph);
      if (x.alto) { const w = c.ancho; const h = (w * V) / as; p.u.uB.value.set(Math.max(0, Math.min(1 - w, c.pag - w / 2)), -c.piso * h, w, h); } else { const w = Math.min(1, as / V); const h = Math.min(1, V / as); p.u.uB.value.set((1 - w) * c.pan, (1 - h) * c.y, w, h); }
      const tb = x.alto ? 0.95 : Math.min(0.8, c.tw); let bw = tb; let bh = (bw * as) / p.aspecto; const tope = x.alto ? 0.3 : p.n ? 0.46 : 0.62; if (bh > tope) { bw *= tope / bh; bh = tope; } p.u.uTB.value.set((1 - bw) / 2 - (x.alto ? 0 : 0.02), !x.alto && p.n ? 0.415 : (x.alto ? c.tyA : c.ty) - bh / 2, bw, bh); // en compu la palabra se sienta arriba de los horarios
      if (p.n === 0) { const aw = 0.92; const ah = (aw * ar) / p.aspecto; p.u.uTA.value.set(0.04, 0.935 - ah, aw, ah); } else { const aw = 0.9; const ah = (aw * ar) / p.aspecto; p.u.uTA.value.set(0.05, 0.6 - ah / 2, aw, ah); }
    });
  }
  const medir = () => { x.W = lienzo.clientWidth || 1; x.H = lienzo.clientHeight || 1; r.setPixelRatio(Math.min(window.devicePixelRatio || 1, x.W < 760 ? 1.75 : 2)); r.setSize(x.W, x.H, false); r.getDrawingBufferSize(res); cam.aspect = x.W / x.H; x.alto = cam.aspect < 0.9; luzTexto.value = x.alto ? 0 : 1; cam.updateProjectionMatrix(); encuadra(); };
  const ro = new ResizeObserver(medir); ro.observe(lienzo); medir();

  (async () => {
    let hechos = 0; const uno = (p) => p.then((v) => { hechos += 1; alListo?.(Math.min(0.96, hechos / 9)); return v; }); const nombres = [...new Set(FOTOS)]; const [ims] = await Promise.all([Promise.all(nombres.map((f) => uno(baja(`${RUTA}f-${f}.webp`)))), uno(cartel('portada'))]);
    if (!vivo) return; fotos = Object.fromEntries(nombres.map((f, i) => [f, ims[i]])); await imprime(letra, tipos); if (!vivo) return; alListo?.(1); Object.keys(TOMAS).filter((n) => n !== 'portada').forEach(cartel);
  })();

  const rayo = new THREE.Raycaster(); const mira = new THREE.Vector3(); let ultimo = 0;
  Object.assign(x, {
    s, cines, apunta(px, py) { s.mx = px / x.W - 0.5; s.my = py / x.H - 0.5; },
    letra: (id, tt) => imprime(id, tt),
    /** qué hay bajo el dedo: { art } si es un artículo del índice o una foto viva */
    toca(px, py) { rayo.setFromCamera(new THREE.Vector2((px / x.W) * 2 - 1, 1 - (py / x.H) * 2), cam); const q = rayo.intersectObjects(hoja.children, false)[0]; if (!q) return null; const p = q.object.userData.pag; if (p.n === 2) { const f = Math.floor(((1 - q.uv.y) * MED.h - FILAS.y0) / FILAS.alto); return f >= 0 && f < ARTICULOS.length ? { art: f } : null; } if (p.n === 0) return { abre: true }; return p.art >= 0 || (p.n >= 3 && p.n <= 12) ? { art: Math.floor((p.n - 3) / 2) } : null; },
    pinta(t, dt, u, { quieto } = {}) {
      T.value = quieto ? 0 : t; const kp = 1 - suave((u - 0.5) / 1.35); const ks = ARTICULOS.map((_, j) => { const b = L0 + j * PASO; return suave((u - (b + 1.55)) / 0.85) * (1 - suave((u - (b + 3.12)) / 0.62)); });
      const giros = Array.from({ length: HOJAS }, (_, i) => lim(i === 0 ? (u - 2.1) / 0.95 : i === HOJAS - 1 ? (u - (FIN + 0.2)) / 0.95 : (u - (L0 + (i - 1) * PASO)) / 0.95));
      const abre = suave(giros[0]) * (1 - suave(giros[HOJAS - 1])); hojas.forEach((h, i) => dobla(h, giros[i], abre)); s.giros = giros; const der = giros.findIndex((g) => g < 1e-4); const izq = giros.findLastIndex((g) => g > 0.9999); hojas.forEach((h, i) => { const seVe = i === der || i === izq || (giros[i] >= 1e-4 && giros[i] <= 0.9999); h.caras.forEach((m) => { m.visible = seVe; }); }); // solo las de encima: las de abajo se asomaban por la orilla
      // cámara: mesa → página → adentro de la foto
      const alto = x.alto; const cierre = suave(giros[HOJAS - 1]); let mx = (W / 2) * (1 - suave(giros[0])) - (W / 2) * cierre; let my = 0; let z = alto ? (W * 1.12) / (2 * TAN * cam.aspect) : Math.max((H * 1.24) / (2 * TAN), (W * 2.12) / (2 * TAN * cam.aspect)); my += z * TAN * (alto ? 0.02 : 0.055); let ladea = 0.17;
      if (alto) { const lee = suave(giros[0]) * (1 - cierre); let lado = -1 + 2 * suave((u - 2.7) / 0.45); ARTICULOS.forEach((a, j) => { const b = L0 + j * PASO; const e = suave((u - (b + 0.25)) / 0.6); lado += (-a.lado - lado) * e; lado += (a.lado - lado) * suave((u - (b + 1.25)) / 0.4); }); mx += lado * (W / 2) * lee; }
      const vuelo = Math.sin(Math.PI * lim((u - 0.6) / 1.9)); ladea += vuelo * 0.34; let gira = vuelo * -0.07; const final = suave((u - (FIN + 0.7)) / 0.8); if (alto) { my -= final * 0.95; z *= 1 + final * 0.18; } else { mx += final * 1.28; z *= 1 - final * 0.06; }
      const metete = (k, p) => { if (k <= 0) return; const [rx, ry, rw, rh] = p.rect; const lado = p.n % 2 ? -1 : 1; const cx = lado < 0 ? -W + (rx + rw / 2) * W : (rx + rw / 2) * W; const cy = (ry + rh / 2 - 0.5) * H; const zc = (Math.min((rw * W) / (2 * TAN * cam.aspect), (rh * H) / (2 * TAN)) * 0.8); const kq = suave(Math.min(1, k * 1.35)); mx += (cx - mx) * kq; my += (cy - my) * kq; z = Math.exp(Math.log(z) + (Math.log(zc) - Math.log(z)) * k); ladea *= 1 - kq; gira *= 1 - kq; };
      const kt = Math.max(kp, ...ks); metete(kp, pags[0]); ks.forEach((k, j) => metete(k, pags.find((p) => p.art === j)));
      const vaiven = quieto ? 0 : 1 - kt; s.vx = acerca(s.vx || 0, s.mx * vaiven, dt, 420); s.vy = acerca(s.vy || 0, s.my * vaiven, dt, 420);
      cam.position.set(mx + s.vx * 0.5, my - z * ladea - s.vy * 0.4, z + 0.13); cam.up.set(Math.sin(gira), Math.cos(gira), 0); mira.set(mx, my, 0.1); cam.lookAt(mira);
      sol.position.x = -5.5 + (quieto ? 0 : Math.sin(t * 0.13) * 0.35); sol.target.position.set(mx * 0.5, 0, 0);
      // cada foto viva: qué tan adentro va, y su palabra
      pags.forEach((p) => {
        if (!p.cine) return; const k = p.n === 0 ? kp : ks[p.art]; const kk = suave((k - 0.3) / 0.7); p.u.uK.value = kk; p.u.uPuro.value = suave((k - 0.45) / 0.5); if (p.n) p.u.uEntra.value = suave((k - 0.62) / 0.38); else p.u.uEntra.value = s.sale ?? 1;
        const h = Math.floor(p.n / 2); const frente = p.n % 2 === 0; const seVe = frente ? giros[h] < 0.6 && (h === 0 || giros[h - 1] > 0.02) : giros[h] > 0.4 && (h === HOJAS - 1 || giros[h + 1] < 0.98); rueda(p.cine, seVe && !quieto && !document.hidden);
      });
      s.kt = kt; s.ks = ks; s.kp = kp; s.final = final; ultimo = u; r.render(esc, cam);
    },
    u: () => ultimo,
    cierra() { vivo = false; ro.disconnect(); Object.values(cines).forEach((c) => { if (c.video) { c.video.pause(); c.video.removeAttribute('src'); c.video.load(); } c.tex?.dispose(); c.cartel?.dispose(); }); pags.forEach((p) => { p.u.uPag.value.dispose(); p.u.uTit.value.dispose(); }); esc.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); [gobo, tapa, blanco, negro, nada].forEach((q) => q.dispose()); r.dispose(); },
  });
  return x;
}
export { LETRAS };
