// ─────────────────────────────────────────────────────────────────────────────
// LA ESTRELLA DE PUEBLA del pabellón (22-dic-2026). Referencia: foto de una
// rueda del mismo tipo (dos aros, cabinas blancas colgando en medio, LED por
// módulos, centro blanco). Todo se dibuja en el sombreador, en metros y con
// orillas suavizadas a lo que mide un pixel: no salen escalones en ninguna
// pantalla y el procesador no recalcula nada cuadro por cuadro.
// Se usa igual que crearEstrella (piezas3d.js), que siguen usando las demás
// versiones: { grupo, actualizar(t, modo), siguiente(), patron } + `luz`, el
// color que la rueda le echa a la ciudad.
// ─────────────────────────────────────────────────────────────────────────────
import * as THREE from 'three';

const PATRONES = ['sol', 'hielo', 'arcoiris', 'latido'];
const NUM = { sol: 0, hielo: 1, arcoiris: 2, latido: 3, neon: 4 };
const N = 54; // cabinas, y un rayo por cabina
const TAU = Math.PI * 2;

const COMUN = `precision highp float;
#define R 34.5
#define N 54.0
#define TAU 6.2831853
uniform float uT, uEntra, uFuerza; uniform int uA, uB; uniform vec3 uMedio;
vec3 hsl(float h, float s, float l){ vec3 k = clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0); return l + s * (k - 0.5) * (1.0 - abs(2.0 * l - 1.0)); }
// color del rayo i en el radio u (0 eje, 1 orilla)
vec3 patron(int m, float i, float u){
  if (m == 0) return hsl(mod(i, 2.0) > 0.5 ? 0.002 : 0.046, 1.0, 0.5) * (1.3 + 0.25 * sin(uT * 3.0 + i));
  if (m == 1) return mix(vec3(0.12, 0.55, 1.0), vec3(0.7, 0.9, 1.0), step(mod(i, 3.0), 0.5)) * (0.9 + 0.45 * max(0.0, sin(uT * 2.0 - i * 0.46542)));
  if (m == 2) return hsl(fract(i / N + uT * 0.06), 0.95, 0.54) * 1.2;
  if (m == 3) { float o = max(0.0, sin((u * 3.0 - uT * 1.6) * 3.14159)); return hsl(0.93, 0.92, 0.57) * (0.35 + 1.55 * o * o); }
  return hsl(fract(0.78 + 0.12 * sin(i * 0.34907 + uT * 2.0)), 1.0, 0.55) * 1.3;
}
// al cambiar de patrón, el nuevo barre del eje a la orilla con un destello al frente
vec3 led(float i, float u){
  i = mod(i, N); float f = smoothstep(u - 0.02, u + 0.18, uEntra);
  return mix(patron(uB, i, u) * 0.7, patron(uA, i, u), f) * (1.0 + 4.0 * f * (1.0 - f)) * uFuerza;
}
`;
// solo en el fragmento (usan derivadas)
const TRAZO = `
// raya de medio grosor h (m) a la distancia x: nunca más delgada que un pixel, pero sí más tenue
float raya(float x, float h, float px){ float w = max(h, px * 0.6); return (1.0 - smoothstep(w - px * 0.5, w + px * 0.5, x)) * h / w; }
// módulos de LED: s en módulos, k = parte encendida; de lejos se promedian
float modulos(float s, float k){ float f = max(fwidth(s), 1e-4); return mix(1.0 - smoothstep(k * 0.5 - f, k * 0.5 + f, abs(fract(s) - 0.5)), k, smoothstep(0.3, 0.8, f)); }
`;
const VERT = `attribute vec4 aD; varying vec4 vD; void main(){ vD = aD; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

// arma una malla de cuadros: cada vértice = posición (3) + datos (4)
function malla() {
  const p = []; const d = []; const ix = [];
  return {
    v(x, y, z, a, b, c, e) { p.push(x, y, z); d.push(a, b, c, e); return p.length / 3 - 1; },
    cuadro(a, b, c, e) { ix.push(a, b, c, b, e, c); },
    geo(radio) {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aD', new THREE.Float32BufferAttribute(d, 4)); g.setIndex(ix);
      g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), radio); return g;
    },
  };
}

// `suelo: false` = sin su charco de luz en la explanada (la galería la usa como maqueta detrás de un arco)
export function crearEstrellaPuebla({ intensidad = 1.25, suelo = true } = {}) {
  const R = 34.5; const g = new THREE.Group(); const rueda = new THREE.Group(); g.add(rueda);
  const luz = new THREE.Color(1, 0.4, 0.1);
  const u = { uT: { value: 0 }, uEntra: { value: 2 }, uFuerza: { value: intensidad }, uA: { value: 0 }, uB: { value: 0 }, uMedio: { value: luz }, uGiro: { value: 0 }, uAura: { value: 0.03 } };
  const pieza = (padre, geo, frag, orden, { vert = VERT, suma = false } = {}) => {
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      uniforms: u, vertexShader: vert, fragmentShader: COMUN + TRAZO + frag, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
      ...(suma ? { blending: THREE.AdditiveBlending } : { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }),
    }));
    m.renderOrder = orden; padre.add(m); return m;
  };
  const ACERO = 'vec3(0.075, 0.08, 0.115)'; let aura = null;

  // ── la bruma que la rueda pinta detrás: cada lado, del color de sus rayos ──
  {
    const m = malla(); const z = -R * 0.5; const c = m.v(0, 0, z, 0, 0, 0, 0); let a = 0;
    for (let i = 0; i <= N; i += 1) { const t = (i / N) * TAU; const b = m.v(Math.cos(t) * R * 2.7, Math.sin(t) * R * 2.7, z, 2.7, i, 0, 0); if (i) m.cuadro(c, a, b, b); a = b; }
    aura = pieza(rueda, m.geo(R * 3), `varying vec4 vD; varying vec3 vC; uniform float uAura;
      void main(){ float r = vD.x; float k = 0.62 * exp(-r * r * 1.5) + 0.38 * exp(-r * r * 0.42); k *= (1.0 - smoothstep(1.5, 2.7, r)); gl_FragColor = vec4(vC * k * uAura, 1.0); }`, -7, { suma: true,
      vert: `${COMUN} attribute vec4 aD; varying vec4 vD; varying vec3 vC;
        void main(){ vD = aD; vec3 c = vec3(0.0); for (int k = 0; k < 6; k++) c += led(aD.x > 0.0 ? aD.y + float(k) - 2.5 : float(k) * 9.0, 0.9); c /= 6.0;
          vC = c / max(0.3, dot(c, vec3(0.3, 0.55, 0.15))); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }` });
  }

  // ── patas: columnas que se ensanchan, con la luz de la rueda arriba y reflectores abajo ──
  const patas = (z0, z1, k, orden) => {
    const m = malla();
    [-1, 1].forEach((s) => {
      const x1 = s * R * 0.6; const y1 = -R * 1.304; const L = Math.hypot(x1, y1); const nx = -y1 / L; const ny = x1 / L; const f = [];
      for (let i = 0; i <= 1; i += 1) { const w = i ? 1.45 : 0.6; f.push(m.v(x1 * i - nx * w, y1 * i - ny * w, i ? z1 : z0, -1, i, L, k), m.v(x1 * i + nx * w, y1 * i + ny * w, i ? z1 : z0, 1, i, L, k)); }
      m.cuadro(f[0], f[1], f[2], f[3]);
    });
    pieza(g, m.geo(R * 1.6), `varying vec4 vD;
      void main(){ float x = vD.x, px = max(fwidth(vD.x), 1e-4); float al = clamp((1.0 - abs(x)) / px, 0.0, 1.0); float n = sqrt(max(0.0, 1.0 - x * x)); float alto = 1.0 - vD.y; float s = vD.y * vD.z;
        vec3 c = ${ACERO} * (0.25 + 0.5 * n) + vec3(0.5, 0.42, 0.85) * 0.42 * exp(-alto * 3.6) * (0.35 + 0.65 * n) + uMedio * (0.05 + 0.2 * pow(abs(x), 3.0)) * smoothstep(0.1, 1.0, alto);
        c *= 1.0 - 0.4 * raya(abs(fract(s / 7.0) - 0.5) * 7.0, 0.09, fwidth(s)); c *= vD.w; gl_FragColor = vec4(c * al, al); }`, orden);
  };
  patas(-R * 0.05, -R * 0.24, 0.6, -6.5);

  // ── aros: riel de afuera, riel de adentro y celosía; el de enfrente lleva la hilera de LED ──
  const aro = (z, frente, orden) => {
    const m = malla(); const S = 216; const r0 = R * 0.915; const r1 = R * 1.035; let a = -1; let b = -1;
    for (let i = 0; i <= S; i += 1) {
      const t = (i / S) * TAU; const c = Math.cos(t); const s = Math.sin(t); const q = (i / S) * N;
      const p0 = m.v(c * r0, s * r0, z, r0, q, 0, 0); const p1 = m.v(c * r1, s * r1, z, r1, q, 0, 0); if (i) m.cuadro(a, b, p0, p1); a = p0; b = p1;
    }
    pieza(rueda, m.geo(R * 1.1), `varying vec4 vD;
      void main(){ float r = vD.x, a = vD.y, pr = fwidth(vD.x); vec3 l = led(floor(a + 0.5), 1.0);
        float d = abs(r - mix(0.932 * R, R, abs(fract(a) - 0.5) * 2.0)) * 0.65;
        float m = max(max(raya(abs(r - R), 0.17, pr), raya(abs(r - 0.932 * R), 0.11, pr)), raya(d, 0.055, max(fwidth(d), 1e-4)) * 0.85) * step(r, R * 1.02);
        vec3 c = (${ACERO} * ${frente ? '1.0' : '0.6'} + l * ${frente ? '0.16' : '0.05'}) * m;
        ${frente ? `float x = abs(r - R - 0.04); c += mix(l, vec3(max(l.r, max(l.g, l.b))), 0.2) * raya(x, 0.13, pr) * modulos(a * 4.0, 0.62) * 1.6 + l * 0.16 * exp(-x * x * 7.0);` : ''}
        gl_FragColor = vec4(c, m); }`, orden);
  };
  aro(-R * 0.05, false, -6);

  // ── tirantes cruzados del eje al aro ──
  {
    const m = malla();
    for (let i = 0; i < N; i += 1) [-1, 1].forEach((s) => {
      const a1 = ((i + 0.5) / N) * TAU; const a0 = a1 + s * 0.55; const x0 = Math.cos(a0) * R * 0.07; const y0 = Math.sin(a0) * R * 0.07; const x1 = Math.cos(a1) * R * 0.935; const y1 = Math.sin(a1) * R * 0.935;
      const L = Math.hypot(x1 - x0, y1 - y0); const nx = (-(y1 - y0) / L) * 0.3; const ny = ((x1 - x0) / L) * 0.3; const z = -R * 0.04;
      m.cuadro(m.v(x0 - nx, y0 - ny, z, -0.3, 0.07, i, 0), m.v(x0 + nx, y0 + ny, z, 0.3, 0.07, i, 0), m.v(x1 - nx, y1 - ny, z, -0.3, 0.935, i, 0), m.v(x1 + nx, y1 + ny, z, 0.3, 0.935, i, 0));
    });
    pieza(rueda, m.geo(R), `varying vec4 vD; void main(){ float a = raya(abs(vD.x), 0.045, fwidth(vD.x)) * 0.8 * smoothstep(0.06, 0.3, vD.y); gl_FragColor = vec4((${ACERO} * 1.1 + uMedio * 0.07) * a, a); }`, -5.5);
  }

  // ── cabinas: siempre derechas; casco blanco que agarra el color del aro, cristal oscuro y luz tibia adentro ──
  {
    const m = malla(); let sem = 7; const az = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647; };
    for (let i = 0; i < N; i += 1) { const h = az(); const q = 1.7; m.cuadro(m.v(0, 0, 0, -q, -q, i, h), m.v(0, 0, 0, q, -q, i, h), m.v(0, 0, 0, -q, q, i, h), m.v(0, 0, 0, q, q, i, h)); }
    pieza(g, m.geo(R * 1.15), `varying vec4 vD; varying vec2 vDir;
      float caja(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
      void main(){ vec2 p = vD.xy; float px = max(fwidth(p.x), 1e-4), i = floor(vD.z + 0.5), h = vD.w; vec3 l = led(i, 1.0);
        float cuerpo = clamp(0.5 - caja(p, vec2(1.04, 1.12), 0.62) / px, 0.0, 1.0); float vidrio = clamp(0.5 - caja(p - vec2(0.0, 0.1), vec2(0.78, 0.74), 0.42) / px, 0.0, 1.0);
        float cerca = exp(-abs(dot(p - vec2(0.0, 0.85), vDir)) * 1.1); // la hilera de LED pasa justo enfrente
        vec3 casco = vec3(0.13, 0.135, 0.18) * (0.35 + 0.65 * smoothstep(-1.1, 1.1, p.y)) + l * (0.05 + 0.24 * cerca);
        vec2 g1 = p - vec2(-0.42 + 0.5 * h, -0.22), g2 = p - vec2(0.2 + 0.3 * h, -0.34); float dg = min(min(length(g1) - 0.16, caja(g1 + vec2(0.0, 0.52), vec2(0.27, 0.34), 0.16)), h > 0.55 ? min(length(g2) - 0.15, caja(g2 + vec2(0.0, 0.5), vec2(0.25, 0.33), 0.15)) : 9.0);
        float gente = step(0.3, h) * clamp(0.5 - dg / px, 0.0, 1.0);
        vec3 dentro = vec3(1.0, 0.62, 0.32) * (0.05 + 0.5 * h * h) * (0.45 + 0.55 * smoothstep(-0.7, 0.8, p.y)) * (1.0 - 0.85 * gente);
        vec3 c = mix(casco, dentro + l * 0.05 * smoothstep(0.1, 0.9, p.y - p.x * 0.4), vidrio) * cuerpo;
        c += l * raya(abs(p.y + 1.24), 0.05, px) * (1.0 - smoothstep(0.5, 0.62, abs(p.x))) * 0.9;
        gl_FragColor = vec4(c, cuerpo); }`, -5, {
      vert: `attribute vec4 aD; varying vec4 vD; varying vec2 vDir; uniform float uGiro;
        void main(){ vD = aD; float a = aD.z / 54.0 * 6.2831853 + uGiro; vDir = vec2(cos(a), sin(a)); gl_Position = projectionMatrix * modelViewMatrix * vec4(vDir * 34.5 + vec2(0.0, -0.85) + aD.xy, 0.0, 1.0); }` });
  }
  aro(R * 0.05, true, -4.5);

  // ── rayos: tira de LED por módulos + el resplandor de color a los lados ──
  {
    const m = malla(); const filas = [[0.09, 0.13], [0.34, 0.5], [0.965, 0.5]];
    for (let i = 0; i < N; i += 1) {
      const t = (i / N) * TAU; const c = Math.cos(t); const s = Math.sin(t); let a = -1; let b = -1;
      filas.forEach(([q, w], k) => { const r = q * R; const p0 = m.v(c * r + s * w, s * r - c * w, R * 0.05, -w, w, q, i); const p1 = m.v(c * r - s * w, s * r + c * w, R * 0.05, w, w, q, i); if (k) m.cuadro(a, b, p0, p1); a = p0; b = p1; });
    }
    pieza(rueda, m.geo(R), `varying vec4 vD;
      void main(){ float x = abs(vD.x), w = vD.y, q = vD.z, px = max(fwidth(vD.x), 1e-4); vec3 c = led(floor(vD.w + 0.5), q); float l = max(c.r, max(c.g, c.b)); float k = x / w;
        float eje = 0.22 + 0.78 * smoothstep(0.08, 0.38, q);
        vec3 col = mix(c, vec3(l), 0.1) * raya(x, min(0.17, w * 0.45), px) * modulos(q * 32.0, 0.7) * 1.3 + c * 0.4 * exp(-k * k * 4.6) * (1.0 - smoothstep(0.7, 1.0, k));
        gl_FragColor = vec4(col * eje, 1.0); }`, -4, { suma: true });
  }

  // ── el eje: disco perforado con anillos de luz y el centro blanco ──
  {
    const m = malla(); const q = R * 0.24; const z = R * 0.1; m.cuadro(m.v(-q, -q, z, -q, -q, 0, 0), m.v(q, -q, z, q, -q, 0, 0), m.v(-q, q, z, -q, q, 0, 0), m.v(q, q, z, q, q, 0, 0));
    pieza(rueda, m.geo(R * 0.4), `varying vec4 vD;
      void main(){ vec2 p = vD.xy; float d = length(p), px = max(fwidth(d), 1e-4); float al = clamp(0.5 - (d - 2.9) / px, 0.0, 1.0); float i = atan(p.y, p.x) / TAU * N; vec3 l = led(floor(i + 0.5), 0.06);
        vec3 c = (${ACERO} * 0.7 + uMedio * 0.05) * al; c += l * (raya(abs(d - 2.75), 0.08, px) * 1.3 + raya(abs(d - 1.85), 0.06, px) * 0.8);
        c += vec3(1.0, 0.96, 0.9) * (2.4 * exp(-d * d * 2.2) + 0.32 * exp(-d * d * 0.28) + 0.035 * exp(-d * 0.42) * (1.0 - smoothstep(5.0, 8.2, d))); gl_FragColor = vec4(c, al); }`, -3);
  }
  patas(R * 0.08, R * 0.24, 1, -3.5);

  // ── la luz de la rueda sobre la explanada ──
  if (suelo) {
    const m = malla(); const q = 95; m.cuadro(m.v(-q, -44.7, -q, -1, -1, 0, 0), m.v(q, -44.7, -q, 1, -1, 0, 0), m.v(-q, -44.7, q, -1, 1, 0, 0), m.v(q, -44.7, q, 1, 1, 0, 0));
    pieza(g, m.geo(140), 'varying vec4 vD; void main(){ float r = length(vD.xy); gl_FragColor = vec4(uMedio * 0.11 * exp(-r * r * 5.0) * (1.0 - smoothstep(0.7, 1.0, r)), 1.0); }', -7.5, { suma: true });
  }

  // ── el color de la rueda visto desde abajo (para teñir techos y calles): mismo cálculo que `patron` ──
  const c1 = new THREE.Color();
  const muestra = (n, t, i, sal) => {
    if (n === 0) { c1.setHSL(i % 2 ? 0.002 : 0.046, 1, 0.5).multiplyScalar(1.3); } else if (n === 1) { c1.setRGB(i % 3 ? 0.12 : 0.7, i % 3 ? 0.55 : 0.9, 1); } else if (n === 2) { c1.setHSL((i / N + t * 0.06) % 1, 0.95, 0.54).multiplyScalar(1.2); } else if (n === 3) { const o = Math.max(0, Math.sin((3 - t * 1.6) * Math.PI)); c1.setHSL(0.93, 0.92, 0.57).multiplyScalar(0.35 + 1.55 * o * o); } else { c1.setHSL((0.78 + 0.12 * Math.sin(i * 0.34907 + t * 2)) % 1, 1, 0.55).multiplyScalar(1.3); }
    sal.r += c1.r; sal.g += c1.g; sal.b += c1.b;
  };
  let patron = 0; let cambio = 0; let previo = 0; let manual = false; let desde = -9;
  return {
    grupo: g, rueda, luz, aura,
    get patron() { return PATRONES[patron]; },
    siguiente() { patron = (patron + 1) % PATRONES.length; manual = true; cambio = previo; },
    actualizar(t, modo = 'ciclo') {
      previo = t; const giro = t * 0.012; rueda.rotation.z = giro; u.uGiro.value = giro; u.uT.value = t;
      if (modo === 'ciclo' && !manual && t - cambio > 9) { patron = Math.floor(t / 9) % PATRONES.length; cambio = Math.floor(t / 9) * 9; }
      if (manual && t - cambio > 30) manual = false;
      const n = NUM[modo === 'ciclo' ? PATRONES[patron] : modo] ?? 0;
      if (n !== u.uA.value) { u.uB.value = u.uA.value; u.uA.value = n; desde = t; }
      u.uEntra.value = t - desde > 1.4 ? 2 : (t - desde) * 0.95;
      // promedio de los 6 rayos de abajo, con la misma energía sea cual sea el color
      const b = Math.round((((-Math.PI / 2 - giro) / TAU) * N) % N + N); luz.setRGB(0, 0, 0); for (let k = -3; k < 3; k += 1) muestra(n, t, (b + k + N) % N, luz);
      luz.multiplyScalar(intensidad / 6 / Math.max(0.55, (luz.r * 0.3 + luz.g * 0.55 + luz.b * 0.15) / 6 + 0.35));
    },
  };
}
