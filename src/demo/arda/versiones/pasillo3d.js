// ─────────────────────────────────────────────────────────────────────────────
// LA GALERÍA (22-dic-2026): el muro de la familia es un pasillo de arcos con
// bóveda de ladrillo, zoclo de talavera y magueyes, con la Estrella de Puebla
// como rosetón al fondo. UN tramo se arma y se hornea en Blender (galeria.py en
// scripts/arda/pabellon) y aquí se repite las veces que haga falta. Cada luz
// viene horneada por separado: la escondida tras los arcos, la lámpara de cada
// cuadro (cálida; violeta en los de neón) y la noche de las ventanas; por eso
// aquí se prenden, se apagan y cambian de color sin calcular sombras.
//  · compu: los cuadros van alternados y al final está el balcón con la Estrella
//  · celular en vertical: todos del mismo lado; la cámara va viéndolos de frente
// ─────────────────────────────────────────────────────────────────────────────
import * as THREE from 'three';
import { crearCine, ciclo, liberar, lerp, suave } from './cine';
import { pide, textura } from './horneado';
import { crearEstrellaPuebla } from './estrellaPuebla';

const BASE = `${import.meta.env.BASE_URL || '/'}arda/pabellon/galeria`;
const VERSION = '2'; // súbelo al volver a hornear
const OJO = 1.62; const LEJOS = 23; // LEJOS: a cuántos metros se ve el final (el balcón va contigo hasta que llegas)
const CALIDA = new THREE.Color(1, 0.65, 0.38); const VIOLETA = new THREE.Color(0.40, 0.16, 1); const PAPEL = new THREE.Color(1, 0.74, 0.5);
const MARCOS = { arte: [0.13, 0.062, 0.034], neon: [0.018, 0.016, 0.02], mia: [0.34, 0.2, 0.075] };

// ── sombreadores ──
const V_TRAMO = `attribute float aId; attribute vec4 iT; attribute vec3 iL0, iLA, iLD, iMarco;
uniform float uE, uFin, uEspejo; uniform vec3 uCol[14];
varying vec2 vUv, vC; varying vec3 vP, vAlb, vL0, vLA, vLD; varying float vD, vId;
void main(){ vec3 p = position * uE; vUv = uv; vId = aId; vAlb = abs(aId - 4.0) < 0.5 ? iMarco : abs(aId - 6.0) < 0.5 && iMarco.r < 0.02 ? vec3(0.036, 0.030, 0.046) : uCol[int(aId + 0.5)];
  p.x *= iT.y; p.z += iT.x; float k = step(p.z, uFin); p.z = max(p.z, uFin); p.x = mix(p.x, sign(p.x) * 2.3, k); // lo que cae más allá del final se aplasta contra el muro
  vP = p; vC = iT.zw; vL0 = iL0; vLA = iLA; vLD = iLD; vec4 v = viewMatrix * vec4(p.x, p.y * uEspejo, p.z, 1.0); vD = -v.z; gl_Position = projectionMatrix * v; }`;
const F_LUZ = `precision highp float; uniform sampler2D tArcos, tLamp, tNoche, tMez; uniform vec3 uArco, uNoche, uRueda, uBruma; uniform float uFin, uSesgo;
varying vec2 vUv, vC; varying vec3 vP, vAlb, vL0, vLA, vLD; varying float vD, vId;
vec3 cubo(vec3 c){ return c * c * c * 4.0; }
void luces(vec2 uv, out vec3 a, out vec3 l, out vec3 n){ vec3 m = texture2D(tMez, uv, uSesgo).rgb;
  a = cubo(texture2D(tArcos, uv, uSesgo).rgb) * mix(vC.y, vC.x, m.r) * uArco;
  l = cubo(texture2D(tLamp, uv, uSesgo).rgb) * vL0; l /= 1.0 + 0.2 * max(l.r, max(l.g, l.b)); l += 0.5 * (m.g * m.g * m.g * vLA + m.b * m.b * m.b * vLD) * vec3(1.0, 0.82, 0.68);
  n = cubo(texture2D(tNoche, uv, uSesgo).rgb) * uNoche + uRueda * exp(-max(0.0, vP.z - uFin) * 0.42); }
vec3 bruma(vec3 c){ return mix(c, uBruma, 1.0 - exp(-vD * 0.022)); }`;
const FIN = 'gl_FragColor = vec4(bruma(c), vP.y); }'; // el alfa lleva la altura: con ella se desenfoca el reflejo
const F_MURO = `${F_LUZ} uniform sampler2D tApl;
void main(){ vec3 a, l, n; luces(vUv, a, l, n); vec3 g = abs(cross(dFdx(vP), dFdy(vP))); vec2 q = g.x > g.y && g.x > g.z ? vP.zy : (g.z > g.y ? vP.xy : vP.zx);
  float nube = texture2D(tApl, q * 0.137 + 0.31).r; float fino = texture2D(tApl, q * 1.9).r; vec2 r = (texture2D(tApl, q * 0.62).gb - 0.5) * (1.0 - smoothstep(4.0, 16.0, vD));
  vec3 c = vAlb * (0.62 + 0.76 * nube) * (0.88 + 0.24 * fino); c = mix(c, c * vec3(0.84, 1.02, 1.2), clamp((nube - 0.52) * 1.6, 0.0, 0.5));
  c *= a * (1.0 - r.x * 0.6) + l * (1.0 - r.y * 0.62) + n * (1.0 + r.x * 0.5); ${FIN}`;
const F_LADRILLO = `${F_LUZ} uniform sampler2D tLad, tLadR;
void main(){ vec3 a, l, n; luces(vUv, a, l, n); vec2 q = vec2(vP.z / 1.15, atan(vP.y - 2.75, vP.x) * 2.2 / 0.52);
  vec3 t = texture2D(tLad, q).rgb; vec3 r = texture2D(tLadR, q).rgb; float ve = texture2D(tLad, q * 0.093 + 0.4).g; r.gb = (r.gb - 0.5) * 2.0 * (1.0 - smoothstep(4.0, 20.0, vD));
  vec3 c = t * t * 0.8 * (0.72 + 0.62 * ve) * (0.62 + 0.5 * r.r); c *= a * max(0.0, 1.0 - r.g * 1.5) + (l + n) * (1.0 - r.b * 0.7); ${FIN}`;
const F_TALAVERA = `${F_LUZ} uniform sampler2D tTal; void main(){ vec3 a, l, n; luces(vUv, a, l, n); vec3 t = texture2D(tTal, vec2(vP.x + vP.z, vP.y) / 0.3048).rgb; vec3 c = t * t * 0.8 * (a + l + n); ${FIN}`;
const F_PIEZAS = `${F_LUZ} uniform sampler2D tApl;
void main(){ vec3 a, l, n; luces(vUv, a, l, n); vec3 c = vAlb * (a + l + n);
  if (vId > 2.5 && vId < 4.5) { vec3 g = abs(cross(dFdx(vP), dFdy(vP))); float ve = texture2D(tApl, abs(vP.y - 1.66) > 0.73 ? vec2(vP.z * 0.5, vP.y * 9.0) : vec2(vP.z * 9.0, vP.y * 0.5)).r; c *= 0.6 + 0.8 * ve; }
  else if (vId > 4.5 && vId < 5.5) { vec3 g = cross(dFdx(vP), dFdy(vP)); g /= max(length(g), 1e-9); vec3 v = normalize(cameraPosition - vP); c *= 0.8 + 3.2 * pow(abs(dot(g, normalize(v + vec3(0.0, 0.9, 0.35)))), 14.0); }
  else if (vId > 10.5) c = vL0 * 2.6;
  ${FIN}`;
const F_PISO = `${F_LUZ} uniform sampler2D tEsp, tEspR, tReflejo; uniform vec2 uRes; uniform float uRefl;
vec3 refl(vec2 s, float lod){ return min(textureLod(tReflejo, s, lod).rgb, vec3(6.0)); }
void main(){ vec3 a, l, n; luces(vUv, a, l, n); vec2 q = mat2(0.7071, 0.7071, -0.7071, 0.7071) * vP.xz / 1.08; vec3 t = texture2D(tEsp, q).rgb; vec3 r = texture2D(tEspR, q).rgb; float cerca = (1.0 - smoothstep(3.0, 16.0, vD)); r.gb = (r.gb - 0.5) * 2.0 * cerca;
  vec3 c = t * t * 0.25 * (0.8 + 0.4 * r.r) * (a + l + n); vec3 v = normalize(cameraPosition - vP); float f = 0.03 + 0.97 * pow(1.0 - clamp(v.y, 0.0, 1.0), 5.0);
  vec2 s = gl_FragCoord.xy / uRes; s += r.gb * vec2(0.010, 0.022); float alto = textureLod(tReflejo, s, 4.0).a; float lod = clamp(1.2 + alto * 0.95, 1.2, 4.6); float p = 0.010 + 0.016 * clamp(alto, 0.0, 3.0); // la madera estira el reflejo hacia ti
  vec3 e = refl(s, lod) * 0.28 + (refl(s + vec2(0.0, p), lod) + refl(s - vec2(0.0, p), lod)) * 0.2 + (refl(s + vec2(0.0, p * 2.2), lod + 0.6) + refl(s - vec2(0.0, p * 2.2), lod + 0.6)) * 0.11 + (refl(s + vec2(0.0, p * 4.0), lod + 1.0) + refl(s - vec2(0.0, p * 4.0), lod + 1.0)) * 0.05;
  c += e * min(f * 1.15, 0.62) * uRefl * mix(1.0, 0.72 + 0.4 * r.r, cerca); ${FIN}`;
// lo que se ve por las ventanas: la misma noche, desenfocada, según hacia dónde miras
const F_VENTANA = `precision highp float; uniform sampler2D tCiudad; uniform vec3 uNoche, uBruma; varying vec3 vP; varying float vD;
void main(){ vec3 d = normalize(vP - cameraPosition); float al = d.y / max(length(d.xz), 0.05); float gi = atan(d.z, abs(d.x)); vec3 t = texture2D(tCiudad, vec2(abs(fract(gi * 0.55 + 0.25) * 2.0 - 1.0), clamp(0.27 + al * 0.62, 0.02, 0.98)), 1.5).rgb;
  vec3 c = pow(t, vec3(2.2)) * 1.5 + vec3(0.006, 0.010, 0.026); gl_FragColor = vec4(mix(c, uBruma, 1.0 - exp(-vD * 0.022)), vP.y); }`;
const V_VENTANA = `attribute vec4 iT; uniform float uFin, uEspejo; varying vec3 vP; varying float vD;
void main(){ vec3 p = position; p.x *= iT.y; p.z += iT.x; p.z = max(p.z, uFin); vP = p; vec4 v = viewMatrix * vec4(p.x, p.y * uEspejo, p.z, 1.0); vD = -v.z; gl_Position = projectionMatrix * v; }`;
// la luz de luna que cruza el aire desde cada ventana
const V_HAZ = `attribute vec4 iT; attribute vec3 aH; uniform float uFin, uEspejo; varying vec3 vH; varying float vK;
void main(){ vec3 p = position; p.x *= iT.y; p.z += iT.x; vH = aH; vec4 v = viewMatrix * vec4(p.x, p.y * uEspejo, p.z, 1.0); vK = smoothstep(0.0, 4.0, p.z - uFin) * smoothstep(0.6, 3.0, -v.z); gl_Position = projectionMatrix * v; }`;
const F_HAZ = `precision highp float; uniform vec3 uNoche; uniform float uT, uHaz; varying vec3 vH; varying float vK;
void main(){ float y = vH.y; float o = smoothstep(0.0, 0.09, y) * (1.0 - smoothstep(0.86, 1.0, y)); float rejas = 1.0; for (int i = 0; i < 3; i++) { float q = (y - (0.24 + 0.245 * float(i))) * 60.0; rejas *= 1.0 - 0.5 * exp(-q * q); } // q * q y no pow: con base negativa pow da un valor inválido
  float a = o * rejas * vH.z * pow(max(0.0, 1.0 - vH.x), 1.5) * smoothstep(0.0, 0.05, vH.x) * (0.86 + 0.14 * sin(vH.x * 9.0 - uT * 0.35 + y * 4.0)); gl_FragColor = vec4(uNoche * a * uHaz * vK, 0.0); }`;
const V_OBRA = `attribute vec2 aLuz; uniform float uEspejo; varying vec2 vO, vUv, vC; varying vec3 vP, vAlb, vL0, vLA, vLD; varying float vD, vId; uniform vec3 uL0; uniform vec2 uC;
void main(){ vO = uv; vUv = aLuz; vC = uC; vL0 = uL0; vLA = vec3(0.0); vLD = vec3(0.0); vAlb = vec3(1.0); vId = 13.0; vec4 p = modelMatrix * vec4(position, 1.0); vP = p.xyz; p.y *= uEspejo; vec4 v = viewMatrix * p; vD = -v.z; gl_Position = projectionMatrix * v; }`;
const F_OBRA = `${F_LUZ} uniform sampler2D tObra; uniform float uNeon, uHay; uniform vec3 uTinte; varying vec2 vO;
void main(){ vec3 a, l, n; luces(vUv, a, l, n); vec3 t = texture2D(tObra, vO).rgb; l *= 1.35 / (1.0 + 0.5 * max(l.r, max(l.g, l.b))); vec3 e = a + l * uTinte + n; vec3 c = t * e;
  if (uNeon > 0.5) { float k = max(t.r, max(t.g, t.b)); c = t * (0.35 + 1.9 * k * k) * dot(vL0, vec3(0.7)) + t * e * 0.4; } // pintura fluorescente: brilla sola con luz negra
  c = mix(vec3(0.05, 0.045, 0.04) * e, c, uHay); ${FIN}`;
const F_CEDULA = `${F_LUZ} uniform sampler2D tObra; varying vec2 vO; void main(){ vec3 a, l, n; luces(vUv, a, l, n); vec3 c = texture2D(tObra, vO).rgb * (a + l * 0.5 + n); ${FIN}`;
// el final: la noche detrás del arco, el barandal de herrería y quien la está mirando
const V_FIN = 'uniform float uEspejo; varying vec2 vUv; varying vec3 vP; void main(){ vUv = uv; vec4 p = modelMatrix * vec4(position, 1.0); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }';
const F_NOCHE = `precision highp float; uniform sampler2D tCiudad; uniform float uK; varying vec2 vUv; varying vec3 vP; void main(){ vec2 q = vec2(0.5 + (vUv.x - 0.5) * 1.236, (vUv.y * 1.0968 - 0.105) * 1.24); vec3 t = pow(texture2D(tCiudad, clamp(q, 0.003, 0.997)).rgb, vec3(2.2)); gl_FragColor = vec4(t * 1.7 * uK, max(0.0, vP.y)); }`;
// los techos que quedan delante de la Estrella: ahí se esconden sus patas (medidos sobre la placa de la ciudad)
const F_TECHOS = `precision highp float; uniform sampler2D tCiudad; uniform float uK; varying vec2 vUv; void main(){ vec2 q = vec2(0.5 + (vUv.x - 0.5) * 1.236, (vUv.y * 1.0968 - 0.105) * 1.24); float alto = -1.0; if (q.x > 0.28 && q.x < 0.3411) alto = 0.2107; else if (q.x >= 0.3411 && q.x < 0.408) alto = 0.2368; else if (q.x > 0.5964 && q.x < 0.7048) alto = 0.2293;
  float w = fwidth(vUv.y) * 1.36, m = 1.0 - smoothstep(alto - w * 0.5, alto + w * 0.5, q.y); if (m < 0.01) discard; vec3 t = pow(texture2D(tCiudad, clamp(q, 0.003, 0.997)).rgb, vec3(2.2)); gl_FragColor = vec4(t * 1.7 * uK * m, m); }`;
const F_MARCO = `precision highp float; uniform vec3 uRueda; varying vec3 vP; void main(){ vec2 p = vec2(vP.x, vP.y); float r = p.y > 2.75 ? length(p - vec2(0.0, 2.75)) : abs(p.x); if (r < 1.985) discard; gl_FragColor = vec4(vec3(0.006, 0.003, 0.003) + uRueda * 1.6 * exp(-(r - 1.985) * 26.0), abs(vP.y)); }`;
const F_REJA = `precision highp float; varying vec3 vP; uniform vec3 uRueda;
float ra(float d, float h){ float w = fwidth(d); return 1.0 - smoothstep(h - w * 0.5, h + w * 0.9, abs(d)); }
void main(){ float x = vP.x, y = abs(vP.y); float m = max(ra(y - 1.02, 0.024), max(ra(y - 0.86, 0.011), ra(y - 0.09, 0.013))); float b = (fract(x / 0.125 + 0.5) - 0.5) * 0.125; m = max(m, ra(b, 0.0075) * step(y, 0.86) * step(0.09, y));
  vec2 c = vec2((fract(x / 0.25 + 0.5) - 0.5) * 0.25, y - 0.94); m = max(m, ra(length(c) - 0.058, 0.007) * step(abs(y - 0.94), 0.08)); float k = clamp(1.0 / (fwidth(x) * 60.0), 0.0, 1.0); m = mix(0.34 * step(y, 1.04), m, k); if (m < 0.01) discard;
  gl_FragColor = vec4((vec3(0.004, 0.002, 0.004) + uRueda * 0.5 * smoothstep(0.99, 1.045, y)) * m, m); }`;
// la pareja va a una sola tinta (R = qué tan claro · G = la orilla que les enciende la Estrella · B = cuánto cubre)
const F_GENTE = `precision highp float; uniform sampler2D tGente; uniform vec3 uRueda; varying vec2 vUv; void main(){ vec3 t = texture2D(tGente, vUv).rgb; if (t.b < 0.01) discard; gl_FragColor = vec4(vec3(0.0050, 0.0022, 0.0040) * t.b + vec3(0.046, 0.0155, 0.0130) * t.r + uRueda * 4.4 * t.g, t.b); }`;

const instancias = (n, k, d = THREE.DynamicDrawUsage) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * k), k); a.setUsage(d); return a; };

export function montarPasillo(raiz, { obras, srcDe, alPaso, alEnfoque, alLugar, alListo, alAvance, inicio = null }) {
  const N = obras.length; const fila = raiz.clientWidth < raiz.clientHeight * 0.8; // en vertical, todos los cuadros del mismo lado
  const tactil = matchMedia('(pointer: coarse)').matches; const chica = fila || tactil; const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cine = crearCine(raiz, { grano: 0.012, vineta: 0.62, brillo: 0.85, exposicion: 1, fondo: '#050203', rayas: 0.35 });
  const { renderer } = cine; const lienzo = renderer.domElement; const escena = new THREE.Scene(); escena.matrixWorldAutoUpdate = true;
  const FOV = fila ? 58 : 45; const camara = new THREE.PerspectiveCamera(FOV, 1, 0.08, 90); camara.rotation.order = 'YXZ';
  const reflejo = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const u = { uE: { value: 1 }, uFin: { value: -LEJOS }, uEspejo: { value: 1 }, uSesgo: { value: 0 }, uT: { value: 0 }, uArco: { value: new THREE.Color(1, 0.50, 0.21) }, uNoche: { value: new THREE.Color(0.30, 0.43, 1) }, uRueda: { value: new THREE.Color(0, 0, 0) }, uBruma: { value: new THREE.Color(0.020, 0.0075, 0.0045) }, uCol: { value: Array.from({ length: 14 }, () => new THREE.Color()) }, uRes: { value: new THREE.Vector2(1, 1) }, uRefl: { value: 1 }, uHaz: { value: 0.085 }, tReflejo: { value: reflejo.texture } };
  ['tArcos', 'tLamp', 'tNoche', 'tMez', 'tApl', 'tLad', 'tLadR', 'tEsp', 'tEspR', 'tTal', 'tCiudad'].forEach((k) => { u[k] = { value: null }; });
  let vivo = true; let datos = null; let parar = () => {}; const P = 3.2;
  const lado = (i) => (fila ? -1 : (i % 2 === 0 ? -1 : 1)); const zDe = (i) => -i * P;

  // ── paradas: la entrada, cada cuadro, tu lugar y el balcón ──
  const antes = fila ? 1.35 : 2.7; const finReal = zDe(N) - 2.5; const ENTRADA = 3.4; const LUGAR = zDe(N) + antes; const BALCON = zDe(N) + (fila ? 0.75 : 1.75);
  const paradas = [ENTRADA, ...Array.from({ length: N + 1 }, (_, i) => zDe(i) + antes), BALCON].filter((z, i, l) => i === 0 || z < l[i - 1] - 0.4);

  const e = { z: inicio === null ? ENTRADA + (quieto ? 0 : 1.3) : zDe(inicio) + antes, obj: inicio === null ? ENTRADA : zDe(inicio) + antes, x: 0, giro: 0, alza: 0, vel: 0, foco: null, corre: 0, t0: 0, px: 0, py: 0, ox: 0, oy: 0, toque: 0, paso: -1, ultimo: -1 };
  const cuadros = []; const NT = 12; let geo = null; let listo = false;

  // ── lo que se repite ──
  const at = { iT: instancias(NT, 4), iL0: instancias(NT, 3), iLA: instancias(NT, 3), iLD: instancias(NT, 3), iMarco: instancias(NT, 3) };
  const material = (vert, frag, mas = {}) => new THREE.ShaderMaterial({ uniforms: { ...u, ...(mas.uniforms || {}) }, vertexShader: vert, fragmentShader: frag, side: THREE.DoubleSide, ...Object.fromEntries(Object.entries(mas).filter(([k]) => k !== 'uniforms')) });
  const repetida = (g, m, orden = 0) => { g.instanceCount = NT; const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = orden; escena.add(o); return o; };

  const cargar = async () => {
    const s = chica ? '-c' : ''; const j = fila ? '-c' : ''; const v = `?v=${VERSION}`;
    const tx = (n, suf, aniso, rep) => textura(`${BASE}-${n}${suf}.avif${v}`, renderer, aniso, `${BASE}-${n}-c.webp${v}`).then((t) => { if (rep) { t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; } return t; });
    const [d, bin, ...t] = await Promise.all([
      pide(`${BASE}.json${v}`, 'json'), pide(`${BASE}.bin${v}`, 'arrayBuffer'),
      tx('arcos', j, 4), tx('lampara', j, 4), tx('noche', j, 4), tx('mezcla', j, 2), tx('aplanado-r', s, 4, true), tx('ladrillo', s, 8, true), tx('ladrillo-r', s, 8, true), tx('espiga', s, 8, true), tx('espiga-r', s, 8, true), tx('talavera', s, 8, true), tx('ciudad', '', 1), tx('pareja', '', 4),
    ]);
    if (!vivo) { t.forEach((x) => x.dispose()); return; }
    ['tArcos', 'tLamp', 'tNoche', 'tMez', 'tApl', 'tLad', 'tLadR', 'tEsp', 'tEspR', 'tTal', 'tCiudad'].forEach((k, i) => { u[k].value = t[i]; });
    datos = d; u.uE.value = d.malla.e; d.ids.forEach((n, i) => u.uCol.value[i].setRGB(...d.plano[n]));
    armar(bin, t[11]); t.forEach((x) => renderer.initTexture(x)); await Promise.all([0, 1, 2, 3, 4].map((i) => cuadros[(inicio || 0) + i]?.pedir()).filter(Boolean)); if (!vivo) return;
    cine.precalentar(escena, camara); mover(0, 0.016); pintar(0); listo = true; e.t0 = performance.now(); alListo?.();
  };

  let fin = null; let estrella = null; let muros = []; let piso = null; let haz = null; let techos = null;
  const armar = (bin, tGente) => {
    const { v, i, grupos } = datos.malla; const ib = new THREE.InterleavedBuffer(new Int16Array(bin, 0, v * 4), 4);
    geo = new THREE.InstancedBufferGeometry(); geo.setAttribute('position', new THREE.InterleavedBufferAttribute(ib, 3, 0, true)); geo.setAttribute('aId', new THREE.InterleavedBufferAttribute(ib, 1, 3, false)); geo.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(bin, v * 8, v * 2), 2, true)); geo.setIndex(new THREE.BufferAttribute(new Uint16Array(bin, v * 12, i), 1));
    Object.entries(at).forEach(([k, a]) => geo.setAttribute(k, a)); let o = 0; grupos.forEach((n, k) => { if (k < 4) geo.addGroup(o, n, k); o += n; });
    muros = [repetida(geo, [F_MURO, F_LADRILLO, F_TALAVERA, F_PIEZAS].map((f) => material(V_TRAMO, f)))];
    const gp = geo.clone(); Object.entries(at).forEach(([k, a]) => gp.setAttribute(k, a)); gp.clearGroups(); gp.setDrawRange(i - grupos[4], grupos[4]); piso = repetida(gp, material(V_TRAMO, F_PISO), 2);
    // ventanas y sus haces de luna
    const [vw, vs, va, fv] = datos.ventana; const xv = datos.A + fv + 0.02; const gv = new THREE.InstancedBufferGeometry(); gv.setAttribute('position', new THREE.Float32BufferAttribute([xv, vs - 0.2, -0.9, xv, vs - 0.2, 0.9, xv, va + vw + 0.2, 0.9, xv, va + vw + 0.2, -0.9], 3)); gv.setIndex([0, 1, 2, 0, 2, 3]); gv.setAttribute('iT', at.iT); muros.push(repetida(gv, material(V_VENTANA, F_VENTANA)));
    const hp = []; const ha = []; const hi = []; const cortes = 7; const dir = [-2.6, -2.03, -0.45];
    for (let k = 0; k < cortes; k += 1) { const q = (k + 0.5) / cortes * 2 - 1; const z0 = q * vw; const tope = va + Math.sqrt(Math.max(0, vw * vw - z0 * z0)); const b = hp.length / 3; [[vs, 0], [tope, 0], [tope, 1], [vs, 1]].forEach(([y, f]) => { const l = f * (y / 2.03); hp.push(datos.A + 0.1 + dir[0] * l, y + dir[1] * l, z0 + dir[2] * l); ha.push(f, y === vs ? 0 : 1, 1 / cortes); }); hi.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    const gh = new THREE.InstancedBufferGeometry(); gh.setAttribute('position', new THREE.Float32BufferAttribute(hp, 3)); gh.setAttribute('aH', new THREE.Float32BufferAttribute(ha, 3)); gh.setIndex(hi); gh.setAttribute('iT', at.iT); haz = repetida(gh, material(V_HAZ, F_HAZ, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 5);

    // el final del pasillo
    fin = new THREE.Group(); escena.add(fin); const pieza = (w, h, x, y, z, f, mas) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material(V_FIN, f, mas)); m.position.set(x, y, z); m.frustumCulled = false; fin.add(m); return m; };
    fin.userData.k = { value: 0 }; const noche = pieza(6.8, 6.8, 0, 2.75, -0.95, F_NOCHE, { uniforms: { uK: fin.userData.k }, depthWrite: false }); noche.renderOrder = -9;
    estrella = crearEstrellaPuebla({ intensidad: 1.25, suelo: false }); estrella.aura.renderOrder = -3.1; const es = 1.5 / 34.5; estrella.grupo.scale.setScalar(es); estrella.grupo.position.set(0, 2.72, -0.9); estrella.grupo.rotation.y = 0.12; fin.add(estrella.grupo); fin.userData.noche = noche;
    techos = pieza(6.8, 6.8, 0, 0, 0, F_TECHOS, { uniforms: { uK: fin.userData.k }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }); techos.renderOrder = -3.2; noche.add(techos);
    pieza(7, 7, 0, 2.2, 0, F_MARCO).renderOrder = -2;
    pieza(4, 1.1, 0, 0.55, 0.1, F_REJA, { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }).renderOrder = 0;
    pieza(1.42, 1.86, -0.52, 0.915, 0.42, F_GENTE, { uniforms: { tGente: { value: tGente } }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }).renderOrder = 1;

    for (let k = 0; k <= N; k += 1) cuadros.push(colgar(k));
  };

  // ── un cuadro (el último es «tu lugar», un lienzo en blanco) ──
  const LUZ_MURO = (y, z) => { const p = datos.pintura; const [a, b, , c] = p; const fz = (a[2] - z) / (a[2] - b[2]); const fy = (y - a[1]) / (c[1] - a[1]); return [a[3] + (b[3] - a[3]) * fz + (c[3] - a[3]) * fy, a[4] + (b[4] - a[4]) * fz + (c[4] - a[4]) * fy]; };
  function colgar(k) {
    const o = obras[k] || null; const s = lado(k); const g = new THREE.Group(); const { AW, AH, YC, A } = datos; const neon = o?.tipo === 'neon'; g.position.set(s * (A - 0.017), YC, zDe(k)); g.rotation.y = -s * Math.PI / 2; escena.add(g);
    const luzUv = (pg, dx, dy, w, h, prestada) => { const q = []; [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([a, b]) => { const zl = prestada ? prestada[0] + a * 0.02 : (dx + a * w / 2) * s; const yl = prestada ? prestada[1] + b * 0.02 : YC + dy + b * h / 2; q.push(...LUZ_MURO(yl, zl * (prestada ? 1 : 1))); }); pg.setAttribute('aLuz', new THREE.Float32BufferAttribute(q, 2)); return pg; };
    const un = { uL0: { value: new THREE.Color(0, 0, 0) }, uC: { value: new THREE.Vector2(0, 0) } }; const uo = { ...un, tObra: { value: null }, uNeon: { value: neon ? 1 : 0 }, uHay: { value: 0 }, uTinte: { value: new THREE.Color(1, 1, 1) } };
    const m = new THREE.Mesh(luzUv(new THREE.PlaneGeometry(AW, AH), 0, 0, AW, AH), material(V_OBRA, F_OBRA, { uniforms: uo, side: THREE.FrontSide })); m.userData.i = k; g.add(m);
    const marco = !o ? MARCOS.mia : o.de === 'mia' ? MARCOS.mia : MARCOS[neon ? 'neon' : 'arte']; const color = neon ? VIOLETA : CALIDA; let pedido = null; let tex = null; let ced = null;
    const c = { g, m, o, k, z: zDe(k), marco, color, on: 0, un, uo,
      pedir() {
        if (pedido) return pedido;
        const este = (o ? cargarObra(o) : Promise.resolve(lienzoVacio())).then((t) => { if (!vivo || !pedido) { t.dispose(); return; } tex = t; t.anisotropy = 4; renderer.initTexture(t); uo.tObra.value = t; c.entra = listo ? 0 : 1; uo.uHay.value = c.entra; }).catch(() => { setTimeout(() => { if (pedido === este) pedido = null; }, 1500); }); // sin red: se vuelve a pedir en un momento
        pedido = este;
        if (!ced) { const tc = o ? cedula(o, k) : null; if (tc) { const [w, h] = [0.23, 0.144]; ced = new THREE.Mesh(luzUv(new THREE.PlaneGeometry(w, h), 0, 0, w, h, [s * 0.02, YC - 0.5]), material(V_OBRA, F_CEDULA, { uniforms: { ...un, tObra: { value: tc } }, side: THREE.FrontSide })); ced.position.set(0.84, -0.46, 0.006); g.add(ced); } }
        return pedido;
      },
      soltar() { if (!pedido) return; pedido = null; uo.uHay.value = 0; uo.tObra.value = null; tex?.dispose(); tex = null; } };
    return c;
  }
  // cada obra se decodifica fuera del hilo principal (así caminar no da tirones); a las que no traen firma se las pinta aquí
  const cargarObra = async (o) => {
    const im = new Image(); im.src = srcDe(o); await im.decode(); let de = im; let t = null;
    if (o.firmar) {
      const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const k = c.width / 720; x.translate(c.width - 44 * k, c.height - 44 * k); x.rotate(-0.07); x.font = `${46 * k}px "Caveat Brush", "Caveat", cursive`; x.textAlign = 'right';
      x.fillStyle = 'rgba(14, 6, 8, 0.55)'; x.fillText(o.nombre, 2.5 * k, 2.5 * k); x.fillStyle = '#FBF1DF'; x.fillText(o.nombre, 0, 0); de = c;
    }
    try { t = new THREE.Texture(await createImageBitmap(de, { imageOrientation: 'flipY' })); t.flipY = false; } catch { t = new THREE.Texture(de); }
    t.onUpdate = () => { t.onUpdate = null; t.image.close?.(); }; // ya en la tarjeta: soltar la copia
    t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return t;
  };
  const deLienzo = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const SERIF = 'Cormorant, "Times New Roman", serif';
  function cedula(o, k) {
    const c = document.createElement('canvas'); c.width = 460; c.height = 288; const x = c.getContext('2d'); x.fillStyle = '#EFE7DA'; x.fillRect(0, 0, 460, 288); x.fillStyle = '#231A16'; x.textBaseline = 'alphabetic';
    const cabe = (t, px, peso) => { let s = px; do { x.font = `${peso} ${s}px ${SERIF}`; s -= 2; } while (x.measureText(t).width > 396 && s > 18); }; const ti = o.titulo || 'Sin título'; cabe(ti, 58, 600); x.fillText(ti, 32, 96); cabe(o.nombre, 46, 500); x.fillText(o.nombre, 32, 156);
    x.fillStyle = '#5E4F45'; x.font = `500 33px ${SERIF}`; x.fillText(o.tipo === 'neon' ? 'Pintura fluorescente' : 'Acrílico sobre tela', 32, 212); x.fillText(`Casa Arda, Nº ${N - k}`, 32, 254); return deLienzo(c);
  }
  function lienzoVacio() {
    const c = document.createElement('canvas'); c.width = 720; c.height = 900; const x = c.getContext('2d'); x.fillStyle = '#E9DFCF'; x.fillRect(0, 0, 720, 900); for (let i = 0; i < 5200; i += 1) { x.fillStyle = Math.random() < 0.5 ? 'rgba(120,96,70,0.06)' : 'rgba(255,255,255,0.10)'; x.fillRect(Math.random() * 720, Math.random() * 900, Math.random() < 0.5 ? 5 : 1.4, 1.4); }
    x.strokeStyle = 'rgba(74,54,44,0.42)'; x.lineWidth = 2.2; const cx = 360; const cy = 330; const r = 176; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.stroke(); x.beginPath(); x.arc(cx, cy, r * 0.9, 0, Math.PI * 2); x.stroke(); for (let i = 0; i < 20; i += 1) { const a = (i / 20) * Math.PI * 2; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); x.stroke(); } x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx - 96, 592); x.moveTo(cx, cy); x.lineTo(cx + 96, 592); x.moveTo(90, 594); x.bezierCurveTo(240, 582, 470, 606, 630, 590); x.stroke();
    x.fillStyle = '#3A2A22'; x.textAlign = 'center'; x.font = `600 66px ${SERIF}`; x.fillText('Aquí va el tuyo', 360, 728); x.font = `500 38px ${SERIF}`; x.fillStyle = '#6B574B'; x.fillText('Toca para pintarlo', 360, 786); return deLienzo(c);
  }

  // ── cámara ──
  const cerca = (z) => paradas.reduce((m, p) => (Math.abs(p - z) < Math.abs(m - z) ? p : m), paradas[0]);
  const mover = (t, dt) => {
    const quietud = performance.now() - e.toque; if (e.foco === null && !e.arrastra && quietud > 260 && listo) { const p = cerca(e.obj); e.obj += (p - e.obj) * (1 - Math.exp(-dt * 5)); } // al soltar, se acomoda frente al cuadro más cercano
    const z0 = e.z; const k = 1 - Math.exp(-dt * (e.foco === null ? 3.6 : 2.7)); const v0 = e.vel; e.z += (e.obj - e.z) * k; e.vel += ((e.z - z0) / Math.max(dt, 0.001) - v0) * (1 - Math.exp(-dt * 6));
    const rapido = Math.min(1, Math.abs(e.vel) / (fila ? 6.5 : 5)); const f = (antes - e.z) / P; const i0 = Math.max(0, Math.min(N, Math.floor(f))); const w = suave((f - i0 - 0.2) / 0.6); const ini = suave((f + (ENTRADA - antes) / P) / ((ENTRADA - antes) / P)); const bal = suave((LUGAR - e.z - 0.12) / (LUGAR - BALCON - 0.17)); // ini: de la entrada al primer cuadro · bal: de tu lugar al balcón
    let x; let giro; let alza = 0;
    if (e.foco !== null) { const s = lado(e.foco); const d = distFoco(); x = -s * (d - 2.18); giro = -s * Math.PI / 2; }
    else if (fila) { const s = -1; const abre = 0.42 * rapido; x = lerp(0, 1.44, ini) * (1 - bal); const a = Math.atan2(2.18 + 1.44, antes) - 0.06; giro = -s * a * (1 - abre) * ini * (1 - bal); alza = lerp(0.045, 0.0, ini); }
    else { const s = lerp(lado(i0), lado(i0 + 1), w); x = -s * 0.5 * ini * (1 - bal); const media = Math.atan(Math.tan((camara.fov * Math.PI) / 360) * camara.aspect); giro = -s * Math.max(0.26, Math.min(0.8, Math.atan2(2.18 + 0.5, antes - 0.68) - media + 0.07)) * (1 - 0.7 * rapido) * ini * (1 - bal); alza = 0.03 * (1 - ini); }
    if (bal > 0) alza = lerp(alza, fila ? 0.13 : 0.12, bal); const fov = lerp(FOV, fila ? 80 : 50, bal); if (Math.abs(fov - camara.fov) > 0.01) { camara.fov = fov; camara.updateProjectionMatrix(); } // en el balcón el lente se abre para que quepa toda la Estrella
    const kg = 1 - Math.exp(-dt * (e.foco === null ? 3.2 : 2.8)); e.x += (x - e.x) * kg; e.giro += (giro - e.giro) * kg; e.alza += (alza - e.alza) * kg;
    e.px += (e.ox - e.px) * (1 - Math.exp(-dt * 2.2)); e.py += (e.oy - e.py) * (1 - Math.exp(-dt * 2.2)); const mano = quieto ? 0 : 1; const pas = Math.sin(e.z * Math.PI * 2 / 1.35) * 0.008 * Math.min(1, Math.abs(e.vel) / 2) * mano; const kp = e.foco === null ? 1 : 0.35;
    camara.position.set(e.x + Math.cos(e.giro) * e.px * 0.10 * kp, OJO + pas + Math.sin(t * 0.8) * 0.004 * mano - e.py * 0.05 * kp, e.z - Math.sin(e.giro) * e.px * 0.10 * kp); camara.rotation.set(e.alza + (e.foco === null ? -e.py * 0.018 : 0), e.giro - (e.foco === null ? e.px * 0.035 : 0), 0);
    // al enfocar no se inclina la cámara: se recorre el lente (así el cuadro queda derecho y la ficha no lo tapa)
    const o = e.foco === null ? [0, 0] : fila ? [0, 0.135] : [0.11, 0.0]; e.lx = (e.lx || 0) + (o[0] - (e.lx || 0)) * kg; e.ly = (e.ly || 0) + (o[1] - (e.ly || 0)) * kg; if (Math.abs(e.lx) + Math.abs(e.ly) > 0.0005) camara.setViewOffset(1000 * camara.aspect, 1000, 1000 * camara.aspect * e.lx, 1000 * e.ly, 1000 * camara.aspect, 1000); else if (camara.view?.enabled) camara.clearViewOffset();
    camara.updateMatrixWorld(); u.uFin.value = Math.max(e.z - LEJOS, finReal);
  };
  const distFoco = () => { const tv = Math.tan((camara.fov * Math.PI) / 360); return fila ? Math.min(3.7, 1.33 / (0.84 * 2 * tv * camara.aspect)) : Math.min(3.8, Math.max(1.6 / (0.70 * 2 * tv), 1.33 / (0.5 * 2 * tv * camara.aspect))); };

  // ── luces: qué tan prendido está cada tramo ──
  const col = new THREE.Color();
  const luces = (t, dt) => {
    const s = listo ? (performance.now() - e.t0) / 1000 : 0; const z = e.z; const prende = (j, d) => (quieto || inicio !== null ? suave(s / 0.8) : (() => { const q = s - 0.7 - d - Math.max(0, j) * 0.17; return q <= 0 ? 0 : suave(q / 0.5) * (1 + 0.5 * Math.exp(-q * 5) * Math.sin(q * 26)); })());
    const lejos = (j) => suave((LEJOS - 0.6 - (z - zDe(j))) / 7.5); const atenua = e.foco === null ? 1 : 0.42; e.aten = (e.aten ?? 1) + (atenua - (e.aten ?? 1)) * (1 - Math.exp(-dt * 2.6));
    const arcoDe = (j) => (j > N + 1 ? 0 : lejos(j) * prende(j, 0) * 2.5 * e.aten); const jz = Math.round(-(z - antes * 0.6) / P);
    const lampDe = (j) => { if (j < 0 || j > N) return 0; const c = cuadros[j]; if (!c) return 0; const m = e.foco === null ? (j === jz ? 1.12 : 0.86) : (j === e.foco ? 1.2 : 0.2); c.on += (m - c.on) * (1 - Math.exp(-dt * 3)); return c.on * lejos(j) * prende(j, 0.35); };
    const j0 = Math.max(-1, Math.floor((-z - 1.5) / P)); const I = []; for (let j = j0 - 1; j <= j0 + NT; j += 1) I.push([arcoDe(j), lampDe(j), j >= 0 && j <= N ? cuadros[j]?.color : CALIDA]);
    for (let n = 0; n < NT; n += 1) {
      const j = j0 + n; const [a0, l0, c0] = I[n + 1]; const [aA, lA, cA] = I[n]; const [aD, lD, cD] = I[n + 2] || [0, 0, CALIDA]; const hay = j <= N + 1; at.iT.setXYZW(n, hay ? zDe(j) : 60, -lado(j < 0 ? j + 200 : j), a0, (aA * 0.65 + aD * 0.35)); const G = 1.75;
      at.iL0.setXYZ(n, c0.r * l0 * G, c0.g * l0 * G, c0.b * l0 * G); at.iLA.setXYZ(n, cA.r * lA * G, cA.g * lA * G, cA.b * lA * G); at.iLD.setXYZ(n, cD.r * lD * G, cD.g * lD * G, cD.b * lD * G); at.iMarco.setXYZ(n, ...(cuadros[j]?.marco || MARCOS.arte));
      const c = cuadros[j]; if (c) { col.copy(c.color === CALIDA ? PAPEL : c.color).multiplyScalar(l0 * G); c.un.uL0.value.copy(col); c.un.uC.value.set(a0, aA * 0.65 + aD * 0.35); }
    }
    Object.values(at).forEach((a) => { a.needsUpdate = true; });
    cuadros.forEach((c) => { const d = z - c.z; c.g.visible = d > -3.4 && c.z > u.uFin.value + 0.4; if (d > -7 && d < LEJOS + 2) c.pedir(); else if (d < -12 || d > LEJOS + 9) c.soltar(); if (c.entra < 1) { c.entra = Math.min(1, c.entra + dt * 1.8); c.uo.uHay.value = suave(c.entra); } });
    const kr = suave((s - 0.05) / 1.1); fin.userData.k.value = kr; fin.visible = true; estrella.grupo.visible = s > 0.05; estrella.actualizar(t, 'ciclo'); const q = Math.max(0.3, estrella.luz.r * 0.3 + estrella.luz.g * 0.55 + estrella.luz.b * 0.15); u.uRueda.value.copy(estrella.luz).multiplyScalar(0.10 * kr / q);
    fin.position.z = u.uFin.value; fin.userData.noche.position.x = e.x * 0.8; estrella.grupo.position.x = e.x * 0.82; u.uNoche.value.setRGB(0.30, 0.43, 1).multiplyScalar(1.5 * suave((s - 0.3) / 1.2)); u.uT.value = t;
  };

  const pintar = (t) => {
    // 1) el mundo de cabeza, a media resolución: es lo que refleja la madera
    u.uEspejo.value = -1; u.uSesgo.value = 1; fin.scale.y = -1; piso.visible = false; haz.visible = false; techos.visible = false; fin.updateMatrixWorld(true); renderer.setRenderTarget(reflejo); renderer.setClearColor(0x050203, 0); renderer.clear(); renderer.render(escena, camara); renderer.setRenderTarget(null);
    // 2) el mundo
    u.uEspejo.value = 1; u.uSesgo.value = 0; fin.scale.y = 1; piso.visible = true; haz.visible = true; techos.visible = true; fin.updateMatrixWorld(true); cine.render(escena, camara, t);
  };
  cine.alMedir((w, h) => { camara.aspect = w / h; camara.updateProjectionMatrix(); const d = cine.dpr || 1; u.uRes.value.set(Math.round(w * d), Math.round(h * d)); reflejo.setSize(Math.max(2, Math.round(w * d * 0.5)), Math.max(2, Math.round(h * d * 0.5))); });

  const avisa = () => { const f = (antes - e.z) / P; const i = Math.max(0, Math.min(N - 1, Math.round(f))); if (i !== e.paso) { e.paso = i; alPaso?.(i); } const zona = e.foco !== null ? 'foco' : e.z > ENTRADA - 0.55 ? 'entrada' : e.z < LUGAR - 0.32 ? 'balcon' : e.z < LUGAR + 1.2 ? 'lugar' : 'pasillo'; if (zona !== e.zona) { e.zona = zona; alAvance?.(zona); } };
  cargar().then(() => { if (!vivo || !listo) return; parar = ciclo(raiz, (t, dt) => { mover(t, dt); luces(t, dt); pintar(t); avisa(); }, { siempre: true }); if (inicio !== null) enfocar(inicio); }).catch((err) => { if (vivo) { console.error(err); alListo?.(err); } });

  // ── controles: rueda, arrastre, teclas y toque ──
  const limite = (z) => Math.max(BALCON, Math.min(ENTRADA, z)); const toco = () => { e.toque = performance.now(); };
  function enfocar(i) { if (i === null || i === undefined) { if (e.foco === null) return; e.foco = null; e.obj = limite(cerca(e.obj)); toco(); alEnfoque?.(null); return; } const k = Math.max(0, Math.min(N - 1, i)); e.foco = k; e.obj = zDe(k); alEnfoque?.(k); }
  const caminar = (d) => { if (e.foco !== null) enfocar(null); e.obj = limite(e.obj + d); toco(); };
  const parada = (d) => { if (e.foco !== null) { siguiente(d); return; } const k = paradas.indexOf(cerca(e.obj)); e.obj = paradas[Math.max(0, Math.min(paradas.length - 1, k + d))]; e.toque = performance.now(); };
  const siguiente = (d) => { if (e.foco === null) parada(d); else enfocar(Math.max(0, Math.min(N - 1, e.foco + d))); };
  const rueda = (ev) => { ev.preventDefault(); const d = Math.max(-120, Math.min(120, ev.deltaY + ev.deltaX)); if (e.foco !== null) { e.suma = (e.suma || 0) + d; if (Math.abs(e.suma) > 140) { e.suma = 0; enfocar(null); } return; } caminar(-d * 0.0052); };
  const rayo = new THREE.Raycaster(); const pt = new THREE.Vector2(); let baja = null;
  const abajo = (ev) => { baja = { x: ev.clientX, y: ev.clientY, uy: ev.clientY, ux: ev.clientX, t: performance.now(), v: 0, mov: false }; try { lienzo.setPointerCapture(ev.pointerId); } catch { /* */ } };
  const muevo = (ev) => {
    const r = lienzo.getBoundingClientRect(); if (ev.pointerType === 'mouse') { e.ox = ((ev.clientX - r.left) / r.width) * 2 - 1; e.oy = ((ev.clientY - r.top) / r.height) * 2 - 1; } if (!baja) { if (ev.pointerType === 'mouse' && listo) { const h = apunta(ev); lienzo.style.cursor = h !== null ? 'pointer' : 'grab'; } return; }
    const dy = ev.clientY - baja.uy; const dx = ev.clientX - baja.ux; baja.uy = ev.clientY; baja.ux = ev.clientX; if (!baja.mov && Math.hypot(ev.clientX - baja.x, ev.clientY - baja.y) > 7) baja.mov = true; if (!baja.mov) return; e.arrastra = true; lienzo.style.cursor = 'grabbing';
    if (e.foco !== null) return; const m = (Math.abs(dy) > Math.abs(dx) ? dy : dx) * (fila ? 0.0185 : 0.013); baja.v = baja.v * 0.6 + m * 0.4; e.obj = limite(e.obj + m); toco();
  };
  const apunta = (ev) => { const r = lienzo.getBoundingClientRect(); pt.set(((ev.clientX - r.left) / r.width) * 2 - 1, -(((ev.clientY - r.top) / r.height) * 2 - 1)); rayo.setFromCamera(pt, camara); const h = rayo.intersectObjects(cuadros.filter((c) => c.g.visible).map((c) => c.m), false)[0]; return h && h.distance < 12 ? h.object.userData.i : null; };
  const arriba = (ev) => {
    if (!baja) return; const b = baja; baja = null; e.arrastra = false; lienzo.style.cursor = 'grab';
    if (b.mov) { if (e.foco !== null) { const dx = ev.clientX - b.x; const dy = ev.clientY - b.y; if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy)) siguiente(dx < 0 ? 1 : -1); else if (Math.abs(dy) > 60) enfocar(null); return; } e.obj = limite(e.obj + b.v * (fila ? 9 : 6)); toco(); return; }
    if (!listo) return; const h = apunta(ev); if (h === null) { if (e.foco !== null) enfocar(null); return; } if (h === N) { alLugar?.(); return; } enfocar(h === e.foco ? null : h);
  };
  const tecla = (ev) => { if (/^(input|textarea|select)$/i.test(ev.target?.tagName || '') || (ev.key === ' ' && ev.target?.closest?.('button, a'))) return; const d = { ArrowUp: 1, w: 1, W: 1, ArrowRight: 1, ' ': 1, ArrowDown: -1, s: -1, S: -1, ArrowLeft: -1 }[ev.key]; if (ev.key === 'Enter' && e.foco === null && listo && ev.target === document.body) { if (e.zona === 'lugar') alLugar?.(); else enfocar(e.paso); return; } if (!d) return; ev.preventDefault(); parada(d); };
  lienzo.style.touchAction = 'none'; lienzo.style.cursor = 'grab'; lienzo.addEventListener('wheel', rueda, { passive: false }); lienzo.addEventListener('pointerdown', abajo); lienzo.addEventListener('pointermove', muevo); lienzo.addEventListener('pointerup', arriba); lienzo.addEventListener('pointercancel', () => { baja = null; e.arrastra = false; }); window.addEventListener('keydown', tecla);

  return {
    enfocar, siguiente, caminar, parada, estado: e, camara, u, cine, pintar,
    destruir() { vivo = false; parar(); window.removeEventListener('keydown', tecla); cuadros.forEach((c) => c.soltar()); Object.values(u).forEach((x) => x.value?.isTexture && x.value.dispose()); reflejo.dispose(); liberar(escena); cine.destruir(); },
  };
}
