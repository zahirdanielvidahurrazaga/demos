// La persona que hace dominadas. El archivo trae el cuerpo en malla ligera, su movimiento resumido en unas cuantas "formas base" y el relieve del músculo.
// Aquí se afina la malla (Catmull-Clark), se le pone el relieve y se calculan sus normales; después todo el movimiento corre en la tarjeta gráfica.
// Cómo se hizo: `scripts/santuario/persona/LEEME.md`. Modelo base: MakeHuman (CC0, uso comercial libre).
import * as THREE from 'three';

async function abrir(url) {
  const r = await fetch(url); if (!r.ok) throw new Error(`No llegó ${url}`);
  const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); const v = new DataView(b); const n = v.getUint32(0, true);
  const cab = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); const cuerpo = new Uint8Array(b, 4 + n); const sal = {};
  for (const [k, c] of Object.entries(cab.campos)) {
    const m = c.n * c.c; const bytes = cuerpo.subarray(c.en, c.en + m * c.b); const a = new Float32Array(m);
    for (let j = 0; j < c.c; j++) { let ac = 0; for (let i = 0; i < c.n; i++) { const q = j * c.n + i; ac += c.b === 2 ? ((bytes[q] | (bytes[q + m] << 8)) << 16) >> 16 : (bytes[q] << 24) >> 24; ac = c.b === 2 ? (ac << 16) >> 16 : (ac << 24) >> 24; a[i * c.c + j] = ac * c.e; } }
    sal[k] = a;
  }
  return { ...cab, d: sal };
}

/** Parte cada cuadro en cuatro. Devuelve los pesos (qué puntos viejos forman cada punto nuevo) y las caras nuevas. */
function afinar(Q, n) {
  const m = Q.length / 4; const llaves = new Float64Array(m * 4); for (let f = 0; f < m; f++) for (let k = 0; k < 4; k++) { const a = Q[f * 4 + k]; const b = Q[f * 4 + ((k + 1) % 4)]; llaves[f * 4 + k] = Math.min(a, b) * 65536 + Math.max(a, b); }
  const unicas = Float64Array.from(new Set(llaves)).sort(); const ne = unicas.length; const id = new Map(); unicas.forEach((k, i) => id.set(k, i));
  const lado = new Uint32Array(m * 4); const cuenta = new Uint8Array(ne); const caras = new Int32Array(ne * 2).fill(-1);
  for (let f = 0; f < m * 4; f++) { const e = id.get(llaves[f]); lado[f] = e; if (cuenta[e] < 2) caras[e * 2 + cuenta[e]] = f >> 2; cuenta[e] += 1; }
  const filas = Array.from({ length: n + ne + m }, () => new Map()); const pon = (r, i, w) => r.set(i, (r.get(i) || 0) + w);
  const val = new Uint8Array(n); const nf = new Uint8Array(n); const orilla = new Uint8Array(n); for (let e = 0; e < ne; e++) { const a = Math.floor(unicas[e] / 65536); const b = unicas[e] % 65536; val[a] += 1; val[b] += 1; if (cuenta[e] === 1) { orilla[a] = 1; orilla[b] = 1; } } for (let q = 0; q < m * 4; q++) nf[Q[q]] += 1;
  for (let f = 0; f < m; f++) { const r = filas[n + ne + f]; for (let k = 0; k < 4; k++) pon(r, Q[f * 4 + k], 0.25); }
  for (let e = 0; e < ne; e++) { const a = Math.floor(unicas[e] / 65536); const b = unicas[e] % 65536; const r = filas[n + e]; const w = cuenta[e] === 1 ? 0.5 : 0.25; pon(r, a, w); pon(r, b, w); if (cuenta[e] !== 1) for (let c = 0; c < 2; c++) for (let k = 0; k < 4; k++) pon(r, Q[caras[e * 2 + c] * 4 + k], 0.0625); }
  for (let i = 0; i < n; i++) if (!nf[i]) pon(filas[i], i, 1); else if (orilla[i]) pon(filas[i], i, 0.5); else pon(filas[i], i, (val[i] - 3) / val[i]);
  for (let f = 0; f < m; f++) for (let k = 0; k < 4; k++) { const i = Q[f * 4 + k]; if (!orilla[i]) for (let q = 0; q < 4; q++) pon(filas[i], Q[f * 4 + q], 0.25 / (val[i] * nf[i])); }
  for (let e = 0; e < ne; e++) { const a = Math.floor(unicas[e] / 65536); const b = unicas[e] % 65536; for (const i of [a, b]) { if (orilla[i]) { if (cuenta[e] === 1) { pon(filas[i], a, 0.125); pon(filas[i], b, 0.125); } } else { const w = 1 / (val[i] * val[i]); pon(filas[i], a, w); pon(filas[i], b, w); } } }
  const N = filas.length; const ini = new Uint32Array(N + 1); let t = 0; filas.forEach((r, i) => { ini[i] = t; t += r.size; }); ini[N] = t; const col = new Uint32Array(t); const pes = new Float32Array(t); let c = 0; for (const r of filas) for (const [i, w] of r) { col[c] = i; pes[c] = w; c += 1; }
  const F = new Uint32Array(m * 16); let q = 0; for (let k = 0; k < 4; k++) for (let f = 0; f < m; f++) { F[q++] = Q[f * 4 + k]; F[q++] = n + lado[f * 4 + k]; F[q++] = n + ne + f; F[q++] = n + lado[f * 4 + ((k + 3) % 4)]; }
  return { N, F, aplica(a, d) { const s = new Float32Array(N * d); for (let i = 0; i < N; i++) for (let j = ini[i]; j < ini[i + 1]; j++) { const o = col[j] * d; const w = pes[j]; for (let k = 0; k < d; k++) s[i * d + k] += a[o + k] * w; } return s; } };
}

function normales(v, F, s) {
  s.fill(0);
  for (let f = 0; f < F.length; f += 4) {
    const a = F[f] * 3; const b = F[f + 1] * 3; const c = F[f + 2] * 3; const d = F[f + 3] * 3; const ux = v[c] - v[a]; const uy = v[c + 1] - v[a + 1]; const uz = v[c + 2] - v[a + 2]; const wx = v[d] - v[b]; const wy = v[d + 1] - v[b + 1]; const wz = v[d + 2] - v[b + 2];
    const x = uy * wz - uz * wy; const y = uz * wx - ux * wz; const z = ux * wy - uy * wx; for (const i of [a, b, c, d]) { s[i] += x; s[i + 1] += y; s[i + 2] += z; }
  }
  for (let i = 0; i < s.length; i += 3) { const l = Math.hypot(s[i], s[i + 1], s[i + 2]) || 1; s[i] /= l; s[i + 1] /= l; s[i + 2] /= l; }
  return s;
}

/** Mínimos cuadrados: matriz que lleva de los cuadros de muestra a las formas base. */
function ajuste(B, m, k) {
  const A = Array.from({ length: k }, (_, i) => Array.from({ length: 2 * k }, (_, j) => (j < k ? B.reduce((s, r) => s + r[i] * r[j], 0) + (i === j ? 1e-7 : 0) : j - k === i ? 1 : 0)));
  for (let i = 0; i < k; i++) { let p = i; for (let r = i + 1; r < k; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; [A[i], A[p]] = [A[p], A[i]]; const d = A[i][i]; A[i] = A[i].map((x) => x / d); for (let r = 0; r < k; r++) if (r !== i) { const f = A[r][i]; if (f) A[r] = A[r].map((x, j) => x - f * A[i][j]); } }
  return Array.from({ length: k }, (_, i) => Array.from({ length: m }, (_, q) => { let s = 0; for (let j = 0; j < k; j++) s += A[i][k + j] * B[q][j]; return s; }));
}
const respiro = () => new Promise((r) => { setTimeout(r, 0); });
const ANCHO = 1024;

/** Convierte una pieza (cuerpo o ropa) en geometría y texturas de movimiento. */
async function pieza(d, pre, NF, muestras) {
  const Q = d.d[`${pre}q`]; const n = d.d[`${pre}m`].length / 3; const K = d[`${pre}K`]; const co = d.d[`${pre}c`]; const af = afinar(Q, n); const { N, F } = af; const rel = d.d[`${pre}r`]; const amp = d.d.amp;
  await respiro();
  const B = muestras.map((k) => [1, ...Array.from({ length: K }, (_, i) => co[k * K + i])]); const inv = ajuste(B, muestras.length, K + 1);
  const alto = Math.ceil(N / ANCHO); const capas = K + 1; const P = new Float32Array(ANCHO * alto * capas * 4); const S = new Float32Array(ANCHO * alto * capas * 4); const nn = new Float32Array(N * 3); const base = new Float32Array(n * 3);
  for (let q = 0; q < muestras.length; q++) {
    const k = muestras[q]; base.set(d.d[`${pre}m`]); for (let i = 0; i < K; i++) { const c = co[k * K + i]; const f = d.d[`${pre}${i}`]; for (let j = 0; j < base.length; j++) base[j] += c * f[j]; }
    const w = af.aplica(base, 3); normales(w, F, nn); if (rel) { const a = amp[k]; for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) w[i * 3 + j] += nn[i * 3 + j] * rel[i] * a; normales(w, F, nn); }
    for (let c = 0; c < capas; c++) { const g = inv[c][q]; const o = c * ANCHO * alto * 4; for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) { P[o + i * 4 + j] += g * w[i * 3 + j]; S[o + i * 4 + j] += g * nn[i * 3 + j]; } }
    if (q % 2) await respiro();
  }
  const tex = (a) => { const t = new THREE.DataArrayTexture(a, ANCHO, alto, capas); t.format = THREE.RGBAFormat; t.type = THREE.FloatType; t.internalFormat = 'RGBA32F'; t.needsUpdate = true; return t; };
  const g = new THREE.BufferGeometry(); const pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) pos[i * 3 + j] = P[i * 4 + j];
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(N * 3).fill(1), 3)); g.setAttribute('sombraPropia', new THREE.BufferAttribute(Uint8Array.from(af.aplica(d.d[`${pre}o`], 3), (x) => Math.max(0, Math.min(255, x * 255))), 3, true));
  const I = new Uint32Array((F.length / 4) * 6); for (let f = 0, q = 0; f < F.length; f += 4) { I[q++] = F[f]; I[q++] = F[f + 1]; I[q++] = F[f + 2]; I[q++] = F[f]; I[q++] = F[f + 2]; I[q++] = F[f + 3]; }
  g.setIndex(new THREE.BufferAttribute(I, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, -1, 0), 4);
  return { g, K, co, uni: { formas: { value: tex(P) }, lados: { value: tex(S) }, cuanto: { value: new Float32Array(K) }, sube: { value: 0 } } };
}

const TROZO = (K) => /* glsl */`
  uniform highp sampler2DArray formas; uniform highp sampler2DArray lados; uniform float cuanto[${K}];
  vec3 junta(highp sampler2DArray t) { ivec2 c = ivec2(gl_VertexID % ${ANCHO}, gl_VertexID / ${ANCHO}); vec3 r = texelFetch(t, ivec3(c, 0), 0).xyz; for (int i = 0; i < ${K}; i++) r += cuanto[i] * texelFetch(t, ivec3(c, i + 1), 0).xyz; return r; }
`;
/** `piedra` le da un grano muy fino, como de escultura. */
export function vestir(material, p, piedra) {
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, p.uni);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${TROZO(p.K)}\nattribute vec3 sombraPropia; uniform float sube; varying float vOc; varying vec3 vQ;`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize(junta(lados));').replace('#include <begin_vertex>', 'vec3 transformed = junta(formas); { float u = clamp(sube, 0., 1.); vOc = dot(sombraPropia, vec3((1. - u) * (1. - 2. * u), 4. * u * (1. - u), u * (2. * u - 1.))); vQ = position; }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vOc; varying vec3 vQ;
      float az(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float ruido(vec3 x) { vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(az(i), az(i + vec3(1, 0, 0)), f.x), mix(az(i + vec3(0, 1, 0)), az(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(az(i + vec3(0, 0, 1)), az(i + vec3(1, 0, 1)), f.x), mix(az(i + vec3(0, 1, 1)), az(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`).replace('#include <aomap_fragment>', 'float oc = clamp(vOc, 0., 1.); reflectedLight.indirectDiffuse *= oc; reflectedLight.indirectSpecular *= oc * oc; reflectedLight.directSpecular *= mix(.45, 1., oc);');
    if (piedra) s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n float g1 = ruido(vQ * 420.); float g2 = ruido(vQ * 38.); float lejania = clamp(1.6 - vViewPosition.z * .22, 0., 1.); diffuseColor.rgb *= 1. + ((g1 - .5) * .10 + (g2 - .5) * .07) * lejania;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n { vec3 dx = dFdx(-vViewPosition); vec3 dy = dFdy(-vViewPosition); float h = ruido(vQ * 420.) * .00028 * lejania; vec3 r1 = cross(dy, normal); vec3 r2 = cross(normal, dx); float de = dot(dx, r1); vec3 gr = sign(de) * (dFdx(h) * r1 + dFdy(h) * r2); normal = normalize(abs(de) * normal - gr); }');
  };
  material.customProgramCacheKey = () => `forma${p.K}${piedra ? 'p' : ''}`; return material;
}
export function sombraDe(p) {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, p.uni); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${TROZO(p.K)}`).replace('#include <begin_vertex>', 'vec3 transformed = junta(formas);'); };
  m.customProgramCacheKey = () => `honda${p.K}`; return m;
}

export async function traerPersona(url) {
  const d = await abrir(url); const { NF, T } = d; const sube = d.d.u;
  // las muestras van repartidas por el ciclo; el resto de los cuadros sale de ellas
  const cada = (m) => Array.from({ length: m }, (_, i) => Math.round((i * NF) / m) % NF);
  const cuerpo = await pieza(d, 'c', NF, cada(18)); const ropa = await pieza(d, 'r', NF, cada(Math.max(26, d.rK * 2)));
  const cubica = (a, b, c, e, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - e + t * (3 * (b - c) + e - a)));
  return {
    cuerpo, ropa, T,
    /** Pone la postura del segundo `t` del ciclo; devuelve qué tan arriba va, de 0 a 1. */
    ponle(t) {
      const x = (((t / T) % 1) + 1) % 1 * NF; const i = Math.floor(x); const f = x - i; const [a, b, c, e] = [i - 1, i, i + 1, i + 2].map((q) => (q + NF) % NF);
      for (const p of [cuerpo, ropa]) for (let k = 0; k < p.K; k++) p.uni.cuanto.value[k] = cubica(p.co[a * p.K + k], p.co[b * p.K + k], p.co[c * p.K + k], p.co[e * p.K + k], f);
      const u = cubica(sube[a], sube[b], sube[c], sube[e], f); cuerpo.uni.sube.value = u; ropa.uni.sube.value = u; return u;
    },
  };
}
