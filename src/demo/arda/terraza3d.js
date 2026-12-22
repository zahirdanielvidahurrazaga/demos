import * as THREE from 'three';
import { brochazo, lino, obraParcial } from './obra';

// ─────────────────────────────────────────────────────────────────────────────
// LA TERRAZA EN 3D (18-dic-2026) — three puro, todo hecho en código (sin
// modelos bajados ni fotos): la terraza de noche con caballetes, mesas, velas y
// series de focos; abajo Puebla prendida; al fondo los volcanes; y enfrente LA
// ESTRELLA DE PUEBLA (80 m, 54 cabinas, LEDs que cambian de patrón).
//
// Todo se ve PINTADO: la escena se renderiza a una textura y un pase final
// (filtro Kuwahara = manchas de óleo) la mezcla con el lino del lienzo según
// una MÁSCARA que pinta la persona a brochazos. Sin pintar = lienzo en blanco.
//
// Medidas en metros. Terraza en y=0 (azotea a 24 m de la calle); la calle en
// y=-24. El barandal está en z=-6 y la Estrella hacia -z.
//
// API: montarTerraza(div, { alPintar }) → { pintar, completar, avance, camara,
// neon, ponerObra, destruir }
// ─────────────────────────────────────────────────────────────────────────────

const CALLE = -24;
export const ESTRELLA = new THREE.Vector3(34, 26, -235); // centro de la rueda
const RADIO = 40;

const movil = () => window.matchMedia('(max-width: 760px), (pointer: coarse)').matches;

function azar(semilla) {
  let s = semilla >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ── puntos de luz (LEDs, ventanas, focos): un shader para todos ─────────────
function materialLuces({ tam = 1, halo = false, rueda = false } = {}) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uT: { value: 0 }, uTam: { value: tam }, uPx: { value: 1 }, uNeon: { value: 0 }, uModo: { value: 0 } },
    vertexShader: /* glsl */`
      attribute vec3 color; attribute float fase; attribute float tam; attribute float ang;
      uniform float uT; uniform float uTam; uniform float uPx; uniform float uModo;
      varying vec3 vColor; varying float vBrillo;
      vec3 hsv(float h, float s, float v){ vec3 k = clamp(abs(mod(h*6.0+vec3(0,4,2),6.0)-3.0)-1.0,0.0,1.0); return v*mix(vec3(1),k,s); }
      void main(){
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        float tw = 0.75 + 0.25 * sin(uT * (1.5 + fase * 2.0) + fase * 40.0);
        vec3 c = color;
        ${rueda ? `
        // patrones de la Estrella: arcoíris que corre · destellos blancos · latido magenta/azul
        float m = uModo;
        vec3 arco = hsv(fract(ang / 6.2831 + uT * 0.06), 0.85, 1.0);
        float chispa = step(0.93, fract(sin(fase * 91.7 + floor(uT * 6.0)) * 437.5));
        vec3 blanco = mix(vec3(0.75,0.8,1.0), vec3(1.0), chispa);
        vec3 latido = mix(vec3(1.0,0.15,0.65), vec3(0.2,0.4,1.0), 0.5 + 0.5 * sin(ang * 3.0 - uT * 2.2));
        c = m < 1.0 ? mix(arco, blanco, m) : m < 2.0 ? mix(blanco, latido, m - 1.0) : mix(latido, arco, m - 2.0);
        tw = 0.85 + 0.15 * sin(uT * 3.0 + fase * 20.0);` : ''}
        vColor = c${rueda ? ' * 2.4' : ''}; vBrillo = tw;
        gl_PointSize = tam * uTam * uPx * (${halo ? '420.0' : '300.0'} / -mv.z);
      }`,
    fragmentShader: /* glsl */`
      varying vec3 vColor; varying float vBrillo; uniform float uNeon;
      void main(){
        float d = length(gl_PointCoord - 0.5) * 2.0;
        ${halo ? 'float a = pow(max(0.0, 1.0 - d), 2.0) * 0.34;' : 'float a = smoothstep(1.0, 0.35, d);'}
        gl_FragColor = vec4(vColor * vBrillo, a);
      }`,
  });
}

function puntos(pos, col, extra = {}, mat) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const n = pos.length / 3;
  const r = azar(n * 13);
  g.setAttribute('fase', new THREE.Float32BufferAttribute(extra.fase || Array.from({ length: n }, () => r()), 1));
  g.setAttribute('tam', new THREE.Float32BufferAttribute(extra.tam || Array.from({ length: n }, () => 1), 1));
  g.setAttribute('ang', new THREE.Float32BufferAttribute(extra.ang || new Array(n).fill(0), 1));
  const p = new THREE.Points(g, mat);
  p.frustumCulled = false;
  return p;
}

// ── el cielo y los volcanes ─────────────────────────────────────────────────
function cielo() {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { uNeon: { value: 0 } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: /* glsl */`
      varying vec3 vP; uniform float uNeon;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164))) * 43758.5453); }
      void main(){
        float y = vP.y;
        vec3 alto = mix(vec3(0.03,0.04,0.12), vec3(0.03,0.01,0.07), uNeon);
        vec3 medio = mix(vec3(0.13,0.08,0.22), vec3(0.16,0.02,0.28), uNeon);
        vec3 horiz = mix(vec3(0.55,0.27,0.2), vec3(0.45,0.05,0.42), uNeon);
        vec3 c = mix(horiz, medio, smoothstep(-0.02, 0.12, y));
        c = mix(c, alto, smoothstep(0.1, 0.55, y));
        // estrellas
        vec3 q = floor(vP * 420.0);
        float e = step(0.9985, h(q)) * smoothstep(0.05, 0.3, y);
        c += vec3(e) * 0.8;
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(4000, 32, 16), mat);
  return m;
}

function volcanes() {
  const g = new THREE.Group();
  // Popocatépetl (cono con cráter) e Iztaccíhuatl (la mujer dormida), muy lejos
  const perfil = (pts, x0, ancho, alto) => {
    const s = new THREE.Shape();
    s.moveTo(x0, CALLE - 40);
    pts.forEach(([u, v]) => s.lineTo(x0 + u * ancho, CALLE + v * alto));
    s.lineTo(x0 + ancho, CALLE - 40); s.closePath();
    return s;
  };
  const popo = perfil([[0, 0], [0.2, 0.25], [0.38, 0.72], [0.46, 0.98], [0.54, 0.98], [0.62, 0.74], [0.8, 0.3], [1, 0]], -1900, 1500, 520);
  const izta = perfil([[0, 0], [0.12, 0.35], [0.25, 0.62], [0.33, 0.72], [0.42, 0.66], [0.52, 0.82], [0.64, 0.78], [0.74, 0.6], [0.85, 0.5], [1, 0]], -3500, 1900, 470);
  const mat = new THREE.MeshBasicMaterial({ color: 0x241d3a, fog: false });
  const nieve = new THREE.MeshBasicMaterial({ color: 0x5c5b80, fog: false });
  [[popo, -2600], [izta, -3100]].forEach(([s, z]) => {
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), mat); m.position.z = z; g.add(m);
  });
  // capuchones de nieve (una franja arriba de cada uno)
  const capa = (x0, ancho, alto, z, pts) => {
    const s = new THREE.Shape();
    pts.forEach(([u, v], i) => (i ? s.lineTo(x0 + u * ancho, CALLE + v * alto) : s.moveTo(x0 + u * ancho, CALLE + v * alto)));
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), nieve); m.position.z = z + 1; g.add(m);
  };
  capa(-1900, 1500, 520, -2600, [[0.38, 0.72], [0.46, 0.98], [0.54, 0.98], [0.62, 0.74], [0.56, 0.8], [0.5, 0.76], [0.44, 0.81]]);
  capa(-3500, 1900, 470, -3100, [[0.25, 0.62], [0.33, 0.72], [0.42, 0.66], [0.52, 0.82], [0.64, 0.78], [0.7, 0.68], [0.6, 0.72], [0.5, 0.74], [0.4, 0.62], [0.32, 0.66]]);
  g.userData = { mat, nieve };
  return g;
}

// ── Puebla de noche ─────────────────────────────────────────────────────────
function ciudad(tamLuces) {
  const g = new THREE.Group();
  const r = azar(5);
  const pos = []; const col = []; const tam = [];
  const C = {
    sodio: [1.0, 0.62, 0.28], blanca: [1.0, 0.93, 0.82], fria: [0.75, 0.86, 1.0], roja: [1.0, 0.22, 0.18], verde: [0.4, 1.0, 0.6],
  };
  const pon = (x, y, z, c, t = 1) => { pos.push(x, y, z); col.push(...c); tam.push(t); };
  // calles: rejilla un poco girada con alumbrado de sodio
  const ang = 0.35; const ca = Math.cos(ang); const sa = Math.sin(ang);
  for (let i = -40; i <= 40; i += 1) {
    for (let j = 0; j < 260; j += 1) {
      const u = i * 48; const v = -j * 9 - 30;
      if (r() < 0.25) continue;
      const x = u * ca - v * sa; const z = u * sa + v * ca;
      if (z > -25 || Math.abs(x) > 2400) continue;
      pon(x + (r() - 0.5) * 3, CALLE + 0.5, z, r() < 0.8 ? C.sodio : C.blanca, 1.3);
    }
  }
  for (let j = 0; j < 60; j += 1) {
    for (let i = -260; i < 260; i += 1) {
      if (r() < 0.35) continue;
      const u = i * 9; const v = -j * 48 - 40;
      const x = u * ca - v * sa; const z = u * sa + v * ca;
      if (z > -25) continue;
      pon(x, CALLE + 0.5, z, r() < 0.75 ? C.sodio : C.blanca, 1.3);
    }
  }
  // ventanas de edificios
  for (let k = 0; k < 9000; k += 1) {
    const x = (r() - 0.5) * 3600; const z = -30 - r() * r() * 2600;
    const h = r() < 0.08 ? 20 + r() * 70 : r() * 14;
    const c = r() < 0.55 ? C.blanca : r() < 0.6 ? C.sodio : C.fria;
    pon(x, CALLE + 1 + h, z, c, 0.8 + r() * 0.5);
  }
  // luces rojas de antenas
  for (let k = 0; k < 40; k += 1) pon((r() - 0.5) * 2400, CALLE + 60 + r() * 60, -200 - r() * 1800, C.roja, 2.2);
  const p = puntos(pos, col, { tam }, materialLuces({ tam: tamLuces }));
  g.add(p);
  // siluetas de edificios cercanos (oscuros) para que la ciudad tenga cuerpo
  const n = 260;
  const geo = new THREE.BoxGeometry(1, 1, 1); geo.translate(0, 0.5, 0);
  const mat = new THREE.MeshLambertMaterial({ color: 0x0d0b16 });
  const inst = new THREE.InstancedMesh(geo, mat, n);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < n; i += 1) {
    const x = (r() - 0.5) * 900; const z = -40 - r() * 700;
    // nada tapa la vista a la Estrella: los de enfrente se quedan bajitos
    const enLaVista = Math.abs(x - z * (ESTRELLA.x / ESTRELLA.z)) < 80 && z > ESTRELLA.z - 40;
    const h = enLaVista ? 3 + r() * 8 : 4 + r() * r() * (z > -300 ? 18 : 60);
    m4.compose(new THREE.Vector3(x, CALLE, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ang, 0)), new THREE.Vector3(10 + r() * 28, h, 10 + r() * 28));
    inst.setMatrixAt(i, m4);
  }
  g.add(inst);
  // piso de la ciudad
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(8000, 8000), new THREE.MeshBasicMaterial({ color: 0x07060c }));
  piso.rotation.x = -Math.PI / 2; piso.position.y = CALLE - 0.2;
  g.add(piso);
  g.userData.luces = p;
  return g;
}

// ── LA ESTRELLA DE PUEBLA ───────────────────────────────────────────────────
function estrella(tamLuces) {
  const g = new THREE.Group();
  g.position.copy(ESTRELLA);
  g.rotation.y = -0.42; // de tres cuartos, para que se vea el grosor
  const acero = new THREE.MeshLambertMaterial({ color: 0x3a3e52, emissive: 0x0b0c18 });
  const rueda = new THREE.Group(); g.add(rueda);
  // aros
  [-3.2, 3.2].forEach((z) => {
    const aro = new THREE.Mesh(new THREE.TorusGeometry(RADIO, 0.45, 6, 180), acero); aro.position.z = z; rueda.add(aro);
    const aro2 = new THREE.Mesh(new THREE.TorusGeometry(RADIO * 0.93, 0.25, 6, 180), acero); aro2.position.z = z; rueda.add(aro2);
  });
  // rayos
  const rayos = 27;
  const lin = [];
  for (let i = 0; i < rayos; i += 1) {
    const a = (i / rayos) * Math.PI * 2;
    [-3.2, 3.2].forEach((z) => lin.push(0, 0, z * 0.4, Math.cos(a) * RADIO, Math.sin(a) * RADIO, z));
  }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lin, 3));
  rueda.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x4a4f68 })));
  // eje
  const eje = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 9, 24), acero); eje.rotation.x = Math.PI / 2; g.add(eje);
  // patas en A, de los dos lados
  const largo = ESTRELLA.y - CALLE;
  [-6, 6].forEach((z) => [-1, 1].forEach((s) => {
    const pata = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.3, largo * 1.08, 10), acero);
    pata.position.set(s * largo * 0.22, -largo / 2, z);
    pata.rotation.z = s * Math.atan2(largo * 0.44, largo) ;
    g.add(pata);
  }));
  // la base (el edificio de abordaje)
  const base = new THREE.Mesh(new THREE.BoxGeometry(46, 9, 24), new THREE.MeshLambertMaterial({ color: 0x17141f, emissive: 0x110a10 }));
  base.position.y = -largo + 4.5; g.add(base);
  // LEDs: los dos aros + los rayos
  const pos = []; const col = []; const angs = []; const tam = [];
  const nAro = 220;
  [-3.4, 3.4].forEach((z) => {
    for (let i = 0; i < nAro; i += 1) { const a = (i / nAro) * Math.PI * 2; pos.push(Math.cos(a) * RADIO, Math.sin(a) * RADIO, z); col.push(1, 1, 1); angs.push(a); tam.push(2.4); }
  });
  for (let i = 0; i < rayos; i += 1) {
    const a = (i / rayos) * Math.PI * 2;
    for (let j = 1; j <= 10; j += 1) { const rr = (j / 10) * RADIO; pos.push(Math.cos(a) * rr, Math.sin(a) * rr, 3.4); col.push(1, 1, 1); angs.push(a + j * 0.3); tam.push(1.6); }
  }
  const matLed = materialLuces({ tam: tamLuces, rueda: true });
  const matHalo = materialLuces({ tam: tamLuces * 5, halo: true, rueda: true });
  const leds = puntos(pos, col, { ang: angs, tam }, matLed);
  const halo = puntos(pos, col, { ang: angs, tam }, matHalo);
  rueda.add(leds); rueda.add(halo);
  // las 54 cabinas (cuelgan derechas aunque la rueda gire)
  const cabinas = [];
  const geoCab = new THREE.CapsuleGeometry(1.25, 1.4, 4, 10);
  const matCab = new THREE.MeshLambertMaterial({ color: 0x8a8fa8, emissive: 0x6a4a22 });
  for (let i = 0; i < 54; i += 1) {
    const c = new THREE.Mesh(geoCab, matCab);
    c.userData.a = (i / 54) * Math.PI * 2;
    g.add(c); cabinas.push(c);
  }
  // luz de la base hacia arriba
  const foco = new THREE.PointLight(0xff3db0, 900, 120, 1.6); foco.position.set(0, -largo + 12, 10); g.add(foco);
  g.userData = { rueda, cabinas, mats: [matLed, matHalo], acero };
  return g;
}

// ── texturas de la terraza ──────────────────────────────────────────────────
function texturaDeck() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const x = c.getContext('2d'); const r = azar(3);
  for (let i = 0; i < 16; i += 1) {
    const tono = 58 + r() * 22;
    x.fillStyle = `rgb(${tono + 18},${tono},${tono - 14})`; x.fillRect(0, i * 32, 512, 31);
    for (let k = 0; k < 40; k += 1) { x.strokeStyle = `rgba(30,18,10,${r() * 0.18})`; x.beginPath(); const y = i * 32 + r() * 30; x.moveTo(0, y); x.bezierCurveTo(170, y + r() * 4, 340, y - r() * 4, 512, y); x.stroke(); }
    x.fillStyle = 'rgba(0,0,0,0.6)'; x.fillRect(0, i * 32 + 31, 512, 1);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

function caballete(tex) {
  const g = new THREE.Group();
  const madera = new THREE.MeshStandardMaterial({ color: 0x8a5a34, roughness: 0.75 });
  const pata = (x, rz, rx) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.85, 0.045), madera); m.position.set(x, 0.9, 0); m.rotation.set(rx, 0, rz); g.add(m); };
  pata(-0.32, -0.12, 0.08); pata(0.32, 0.12, 0.08);
  const atras = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.8, 0.045), madera); atras.position.set(0, 0.85, 0.38); atras.rotation.x = -0.38; g.add(atras);
  const repisa = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.04, 0.09), madera); repisa.position.set(0, 0.82, -0.05); g.add(repisa);
  // el lienzo
  const marco = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.8, 0.03), new THREE.MeshStandardMaterial({ color: 0xe8dfcf, roughness: 0.9 }));
  marco.position.set(0, 1.25, -0.05); marco.rotation.x = 0.08; g.add(marco);
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0 });
  const lienzo = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.75), mat);
  lienzo.position.set(0, 1.25, -0.068); lienzo.rotation.set(0.08, Math.PI, 0); g.add(lienzo);
  g.userData = { lienzo: mat };
  return g;
}

function mesa(r) {
  const g = new THREE.Group();
  const tabla = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.06, 0.9), new THREE.MeshStandardMaterial({ color: 0x3a2618, roughness: 0.6 }));
  tabla.position.y = 0.76; g.add(tabla);
  const mantel = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.01, 0.4), new THREE.MeshStandardMaterial({ color: 0xd9cdb8, roughness: 1 }));
  mantel.position.y = 0.795; g.add(mantel);
  [[-1.2, -0.38], [1.2, -0.38], [-1.2, 0.38], [1.2, 0.38]].forEach(([x, z]) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.76, 0.06), new THREE.MeshStandardMaterial({ color: 0x2a1a10 })); p.position.set(x, 0.38, z); g.add(p);
  });
  // copas (torno) y botella
  const perfil = [[0, 0], [0.035, 0], [0.035, 0.005], [0.004, 0.012], [0.004, 0.09], [0.03, 0.11], [0.042, 0.16], [0.038, 0.2]].map(([a, b]) => new THREE.Vector2(a, b));
  const vidrio = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.2 });
  const vino = new THREE.MeshStandardMaterial({ color: 0x5a0d1c, roughness: 0.3, emissive: 0x220308 });
  const velas = [];
  for (let i = 0; i < 4; i += 1) {
    const copa = new THREE.Mesh(new THREE.LatheGeometry(perfil, 18), vidrio);
    copa.position.set(-1 + i * 0.66 + (r() - 0.5) * 0.1, 0.8, (i % 2 ? 0.22 : -0.22)); g.add(copa);
    const liq = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.03, 0.04, 14), vino); liq.position.copy(copa.position).y += 0.13; g.add(liq);
  }
  const botella = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.3, 14), new THREE.MeshStandardMaterial({ color: 0x0f2414, roughness: 0.2 }));
  botella.position.set(0.15, 0.95, 0.05); g.add(botella);
  for (let i = 0; i < 3; i += 1) {
    const vela = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.12 + r() * 0.08, 10), new THREE.MeshStandardMaterial({ color: 0xf1e6cf, emissive: 0x3a2008 }));
    vela.position.set(-0.6 + i * 0.6, 0.86, 0); g.add(vela);
    velas.push(new THREE.Vector3(vela.position.x, 0.97 + (vela.geometry.parameters.height - 0.12), 0));
  }
  g.userData.velas = velas;
  return g;
}

function maceta(r) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.55, 12), new THREE.MeshStandardMaterial({ color: 0x5a3020, roughness: 0.9 }));
  m.position.y = 0.27; g.add(m);
  const hoja = new THREE.MeshStandardMaterial({ color: 0x1f3a22, roughness: 0.8, flatShading: true });
  for (let i = 0; i < 5; i += 1) {
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.25 + r() * 0.25, 0), hoja);
    b.position.set((r() - 0.5) * 0.4, 0.75 + r() * 0.6, (r() - 0.5) * 0.4); g.add(b);
  }
  return g;
}

// ── la terraza ──────────────────────────────────────────────────────────────
function terraza(tamLuces) {
  const g = new THREE.Group();
  const r = azar(11);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(22, 14), new THREE.MeshStandardMaterial({ map: texturaDeck(), roughness: 0.7 }));
  piso.rotation.x = -Math.PI / 2; piso.position.z = 0; g.add(piso);
  // el edificio debajo
  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(22, 24, 14), new THREE.MeshLambertMaterial({ color: 0x120f14 }));
  cuerpo.position.y = -12.01; g.add(cuerpo);
  // pretil + vidrio + pasamanos, al frente y a los lados
  const muro = new THREE.MeshStandardMaterial({ color: 0x2a2420, roughness: 0.9 });
  const metal = new THREE.MeshStandardMaterial({ color: 0x1a1a1e, roughness: 0.4, metalness: 0.6 });
  const vidrio = new THREE.MeshStandardMaterial({ color: 0x9fb4c8, transparent: true, opacity: 0.08, roughness: 0.05 });
  const lado = (largo, x, z, ry) => {
    const s = new THREE.Group();
    const p = new THREE.Mesh(new THREE.BoxGeometry(largo, 0.45, 0.25), muro); p.position.y = 0.22; s.add(p);
    const v = new THREE.Mesh(new THREE.PlaneGeometry(largo, 0.62), vidrio); v.position.y = 0.76; s.add(v);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, largo, 8), metal); t.rotation.z = Math.PI / 2; t.position.y = 1.08; s.add(t);
    for (let k = 0; k <= largo; k += 1.5) { const poste = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.66, 0.04), metal); poste.position.set(-largo / 2 + k, 0.76, 0); s.add(poste); }
    s.position.set(x, 0, z); s.rotation.y = ry; g.add(s);
  };
  lado(22, 0, -7, 0); lado(14, -11, 0, Math.PI / 2); lado(14, 11, 0, Math.PI / 2);
  // muro de atrás (con puerta de luz cálida)
  const atras = new THREE.Mesh(new THREE.BoxGeometry(22, 3.4, 0.3), new THREE.MeshStandardMaterial({ color: 0x1c1714, roughness: 0.95 }));
  atras.position.set(0, 1.7, 7); g.add(atras);
  const puerta = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.3), new THREE.MeshBasicMaterial({ color: 0xffb066 }));
  puerta.position.set(-6, 1.15, 6.84); puerta.rotation.y = Math.PI; g.add(puerta);

  // postes y series de focos en zigzag
  const postes = [[-10.6, 6.6], [10.6, 6.6], [-10.6, -6.6], [10.6, -6.6], [-10.6, 0], [10.6, 0]];
  postes.forEach(([x, z]) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 3.6, 8), metal); p.position.set(x, 1.8, z); g.add(p); });
  const tramos = [[[-10.6, 3.5, 6.6], [10.6, 3.5, 0]], [[10.6, 3.5, 0], [-10.6, 3.5, -6.6]], [[-10.6, 3.5, 0], [10.6, 3.5, 6.6]], [[-10.6, 3.5, -6.6], [10.6, 3.5, -6.6]], [[10.6, 3.5, -6.6], [-10.6, 3.5, 0]]];
  const cable = []; const focosPos = []; const focosCol = []; const focosTam = [];
  const focosMesh = [];
  const geoFoco = new THREE.SphereGeometry(0.06, 10, 8);
  const matFoco = new THREE.MeshBasicMaterial({ color: 0xffd08a });
  tramos.forEach(([a, b]) => {
    const A = new THREE.Vector3(...a); const B = new THREE.Vector3(...b);
    const n = 40;
    let prev = null;
    for (let i = 0; i <= n; i += 1) {
      const t = i / n;
      const p = A.clone().lerp(B, t); p.y -= Math.sin(t * Math.PI) * 0.7; // catenaria
      if (prev) cable.push(prev.x, prev.y, prev.z, p.x, p.y, p.z);
      prev = p;
      if (i % 3 === 1) {
        const f = new THREE.Mesh(geoFoco, matFoco); f.position.copy(p).y -= 0.08; g.add(f); focosMesh.push(f);
        focosPos.push(p.x, p.y - 0.08, p.z); focosCol.push(1, 0.72, 0.4); focosTam.push(1);
      }
    }
  });
  const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(cable, 3));
  g.add(new THREE.LineSegments(cg, new THREE.LineBasicMaterial({ color: 0x050505 })));
  const matHaloFocos = materialLuces({ tam: tamLuces * 1.1, halo: true });
  const haloFocos = puntos(focosPos, focosCol, { tam: focosTam }, matHaloFocos);
  g.add(haloFocos);

  // tubos de luz negra (solo prenden los jueves)
  const tubos = [];
  [[-10.4, -3.3], [10.4, -3.3], [-10.4, 3.3], [10.4, 3.3]].forEach(([x, z]) => {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.2, 8), new THREE.MeshBasicMaterial({ color: 0x1a0d2a }));
    t.position.set(x, 2.6, z); g.add(t); tubos.push(t);
  });

  // caballetes en arco frente a la vista, con la obra de la noche a medio pintar
  const caballetes = [];
  const lugares = [[-6.5, -3.6, 0.5], [-3.6, -4.4, 0.25], [-0.6, -4.7, -0.05], [2.4, -4.5, -0.3], [5.4, -3.8, -0.55], [-2.2, -1.2, 0.6], [3.6, -1.0, -0.7]];
  lugares.forEach(([x, z, ry], i) => {
    const avance = [2.6, 1.4, 3, 0.7, 2, 1.8, 2.3][i];
    const tex = new THREE.CanvasTexture(obraParcial({ capas: avance, w: 320, h: 400 })); tex.colorSpace = THREE.SRGBColorSpace;
    const texNeon = new THREE.CanvasTexture(obraParcial({ capas: avance, neon: true, w: 320, h: 400 })); texNeon.colorSpace = THREE.SRGBColorSpace;
    const c = caballete(tex);
    c.position.set(x, 0, z); c.rotation.y = ry + Math.PI; // el lienzo mira hacia atrás (al pintor)
    c.userData.tex = tex; c.userData.texNeon = texNeon;
    // banco del pintor
    const banco = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.62, 12), new THREE.MeshStandardMaterial({ color: 0x2a1a10 }));
    banco.position.set(x + Math.sin(ry) * 0.9, 0.31, z + Math.cos(ry) * 0.9); g.add(banco);
    g.add(c); caballetes.push(c);
  });

  // mesas largas con velas
  const velas = [];
  [[-4, 2.6], [4, 2.6], [0, 4.8]].forEach(([x, z]) => {
    const m = mesa(r); m.position.set(x, 0, z); g.add(m);
    m.userData.velas.forEach((v) => velas.push(v.clone().add(m.position)));
  });
  const velaPos = []; const velaCol = []; const velaTam = [];
  velas.forEach((v) => { velaPos.push(v.x, v.y, v.z); velaCol.push(1, 0.6, 0.25); velaTam.push(0.6); });
  const llamas = puntos(velaPos, velaCol, { tam: velaTam }, materialLuces({ tam: tamLuces * 0.7 }));
  const halos = puntos(velaPos, velaCol, { tam: velaTam }, materialLuces({ tam: tamLuces * 1.6, halo: true }));
  g.add(llamas); g.add(halos);

  // macetas en las esquinas
  [[-10, -6], [10, -6], [-10, 6], [10, 6], [-10, 2], [10, 3]].forEach(([x, z]) => { const m = maceta(r); m.position.set(x * 0.95, 0, z * 0.95); g.add(m); });

  // luces cálidas reales (pocas)
  const calidas = [];
  [[-5, 3, -2], [5, 3, -2], [0, 3, 3.5]].forEach(([x, y, z]) => {
    const l = new THREE.PointLight(0xffa24a, 9, 13, 1.5); l.position.set(x, y, z); g.add(l); calidas.push(l);
  });
  const vela = new THREE.PointLight(0xff8a3a, 2.5, 5, 1.6); vela.position.set(0, 1.2, 2.6); g.add(vela);
  // luz negra (UV)
  const uv = new THREE.PointLight(0x7a2cff, 0, 22, 1.2); uv.position.set(0, 3, -1); g.add(uv);

  g.userData = { caballetes, focosMesh, matFoco, haloFocos, matHaloFocos, calidas, vela, uv, tubos, llamas, halos };
  return g;
}

// ── el pase final: Kuwahara + lino + máscara pintada ────────────────────────
function pasePintura() {
  return new THREE.ShaderMaterial({
    uniforms: {
      tEscena: { value: null }, tMascara: { value: null }, tLino: { value: null },
      uRes: { value: new THREE.Vector2(1, 1) }, uT: { value: 0 }, uNeon: { value: 0 }, uRadio: { value: 1.6 }, uAspecto: { value: 1 },
    },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: /* glsl */`
      uniform sampler2D tEscena; uniform sampler2D tMascara; uniform sampler2D tLino;
      uniform vec2 uRes; uniform float uT; uniform float uNeon; uniform float uRadio; uniform float uAspecto;
      varying vec2 vUv;
      // Kuwahara de 4 cuadrantes: cada pixel toma el promedio del cuadrante
      // más parejo → manchas de óleo que respetan las orillas
      vec3 kuwahara(vec2 uv){
        vec2 px = uRadio / uRes;
        vec3 m0=vec3(0),m1=vec3(0),m2=vec3(0),m3=vec3(0),s0=vec3(0),s1=vec3(0),s2=vec3(0),s3=vec3(0);
        for(int j=0;j<=3;j++){ for(int i=0;i<=3;i++){
          vec3 c;
          c = texture2D(tEscena, uv + vec2(-i,-j)*px).rgb; m0+=c; s0+=c*c;
          c = texture2D(tEscena, uv + vec2( i,-j)*px).rgb; m1+=c; s1+=c*c;
          c = texture2D(tEscena, uv + vec2(-i, j)*px).rgb; m2+=c; s2+=c*c;
          c = texture2D(tEscena, uv + vec2( i, j)*px).rgb; m3+=c; s3+=c*c;
        }}
        float n = 16.0;
        m0/=n; m1/=n; m2/=n; m3/=n;
        float v0 = dot(abs(s0/n - m0*m0), vec3(1)); float v1 = dot(abs(s1/n - m1*m1), vec3(1));
        float v2 = dot(abs(s2/n - m2*m2), vec3(1)); float v3 = dot(abs(s3/n - m3*m3), vec3(1));
        vec3 r = m0; float v = v0;
        if (v1 < v) { v = v1; r = m1; } if (v2 < v) { v = v2; r = m2; } if (v3 < v) { r = m3; }
        return r;
      }
      void main(){
        vec2 uvL = vec2(vUv.x * uAspecto, vUv.y) * 2.2;
        vec3 lin = texture2D(tLino, uvL).rgb;
        vec3 pint = kuwahara(vUv);
        // el tejido del lienzo se asoma también en lo pintado
        float tejido = dot(lin, vec3(0.333));
        pint *= mix(1.0, 0.82 + 0.25 * tejido, 0.55);
        // un poco más de color, como pigmento
        float l = dot(pint, vec3(0.299, 0.587, 0.114));
        pint = mix(vec3(l), pint, 1.18);
        float m = texture2D(tMascara, vUv).r;
        // orilla húmeda: donde el brochazo apenas cubre, el pigmento se junta
        float orilla = smoothstep(0.05, 0.45, m) * (1.0 - smoothstep(0.45, 0.95, m));
        vec3 base = mix(lin, vec3(0.03, 0.02, 0.05), uNeon);
        vec3 c = mix(base, pint, smoothstep(0.08, 0.7, m));
        c = mix(c, c * 0.62 + mix(vec3(0.08, 0.05, 0.12), vec3(0.6, 0.1, 0.8), uNeon) * 0.3, orilla * 0.8);
        // viñeta
        vec2 q = vUv - 0.5;
        c *= 1.0 - dot(q, q) * 0.55;
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    depthTest: false, depthWrite: false,
  });
}

// ── montar ──────────────────────────────────────────────────────────────────
export function montarTerraza(contenedor, { alPintar } = {}) {
  const chico = movil();
  const dpr = Math.min(window.devicePixelRatio || 1, chico ? 1 : 1.25);
  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  contenedor.appendChild(renderer.domElement);
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:inherit';

  const escena = new THREE.Scene();
  escena.fog = new THREE.FogExp2(0x1a1230, 0.0011);
  const camara = new THREE.PerspectiveCamera(42, 1, 0.05, 9000);

  const tamLuces = chico ? 1.2 : 1;
  const cielo1 = cielo(); escena.add(cielo1);
  const volc = volcanes(); escena.add(volc);
  const ciu = ciudad(tamLuces); escena.add(ciu);
  const est = estrella(tamLuces); escena.add(est);
  const ter = terraza(tamLuces); escena.add(ter);

  const hemi = new THREE.HemisphereLight(0x5060a8, 0x1a0e08, 0.55); escena.add(hemi);
  const luna = new THREE.DirectionalLight(0x9fb0ff, 0.35); luna.position.set(-40, 60, 30); escena.add(luna);

  // render a textura + pase de pintura
  const rt = new THREE.WebGLRenderTarget(2, 2, { samples: chico ? 0 : 4, type: THREE.HalfFloatType });
  rt.texture.colorSpace = THREE.LinearSRGBColorSpace;
  const pase = pasePintura();
  pase.uniforms.tEscena.value = rt.texture;
  pase.uniforms.uRadio.value = chico ? 1.2 : 1.6;
  const texLino = new THREE.CanvasTexture(lino(512, 512)); texLino.wrapS = texLino.wrapT = THREE.RepeatWrapping; texLino.colorSpace = THREE.SRGBColorSpace;
  pase.uniforms.tLino.value = texLino;
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), pase);
  const escenaPase = new THREE.Scene(); escenaPase.add(quad);
  const camPase = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  // la máscara (lo que la persona ya pintó)
  const mascara = document.createElement('canvas');
  const mctx = mascara.getContext('2d');
  const texMascara = new THREE.CanvasTexture(mascara);
  texMascara.minFilter = THREE.LinearFilter; texMascara.generateMipmaps = false;
  pase.uniforms.tMascara.value = texMascara;
  let completa = false;

  let w = 1; let h = 1;
  const medir = () => {
    w = contenedor.clientWidth || 1; h = contenedor.clientHeight || 1;
    renderer.setSize(w, h, false);
    camara.aspect = w / h; camara.updateProjectionMatrix();
    rt.setSize(Math.round(w * dpr), Math.round(h * dpr));
    pase.uniforms.uRes.value.set(w * dpr, h * dpr);
    pase.uniforms.uAspecto.value = w / h;
    // la máscara guarda lo pintado al cambiar de tamaño
    const antes = document.createElement('canvas'); antes.width = mascara.width; antes.height = mascara.height;
    if (mascara.width) antes.getContext('2d').drawImage(mascara, 0, 0);
    const nuevoAlto = Math.round(900 * (h / w));
    if (mascara.height !== nuevoAlto) texMascara.dispose(); // WebGL2 no deja cambiar el tamaño de una textura ya reservada
    mascara.width = 900; mascara.height = nuevoAlto;
    mctx.fillStyle = completa ? '#fff' : '#000'; mctx.fillRect(0, 0, mascara.width, mascara.height);
    if (antes.width && !completa) mctx.drawImage(antes, 0, 0, mascara.width, mascara.height);
    texMascara.needsUpdate = true;
    [est.userData.mats, [ter.userData.matHaloFocos]].flat().forEach((m) => { m.uniforms.uPx.value = dpr * (h / 900); });
    ciu.userData.luces.material.uniforms.uPx.value = dpr * (h / 900);
    ter.userData.llamas.material.uniforms.uPx.value = dpr * (h / 900);
    ter.userData.halos.material.uniforms.uPx.value = dpr * (h / 900);
  };
  const ro = new ResizeObserver(medir); ro.observe(contenedor); medir();

  // ── pintar ──
  const blanco = () => `rgb(${230 + Math.floor(Math.random() * 25)},${230 + Math.floor(Math.random() * 25)},${230 + Math.floor(Math.random() * 25)})`;
  function pintar(x0, y0, x1, y1, ancho = 0.09) {
    // coordenadas en 0..1 de la pantalla
    const W = mascara.width; const H = mascara.height;
    mctx.globalCompositeOperation = 'lighter';
    // primero la carga de pintura (cuerpo), luego las cerdas encima
    mctx.globalAlpha = 0.35; mctx.strokeStyle = '#fff'; mctx.lineCap = 'round'; mctx.lineWidth = ancho * W * 0.75;
    mctx.beginPath(); mctx.moveTo(x0 * W, y0 * H); mctx.lineTo(x1 * W, y1 * H); mctx.stroke(); mctx.globalAlpha = 1;
    brochazo(mctx, x0 * W, y0 * H, x1 * W, y1 * H, ancho * W, blanco, Math.random, { alfa: [0.25, 0.75], grosor: [2, 6] });
    mctx.globalCompositeOperation = 'source-over';
    texMascara.needsUpdate = true;
  }
  function avance() {
    if (completa) return 1;
    const d = mctx.getImageData(0, 0, mascara.width, mascara.height).data;
    let si = 0; let n = 0;
    for (let i = 0; i < d.length; i += 4 * 61) { n += 1; if (d[i] > 90) si += 1; }
    return si / n;
  }
  // termina de pintarse sola, a brochazos rápidos
  let auto = null;
  function completar(dur = 1400) {
    if (completa || auto) return;
    const t0 = performance.now();
    const filas = 9;
    auto = () => {
      const t = Math.min(1, (performance.now() - t0) / dur);
      for (let k = 0; k < 3; k += 1) {
        const f = Math.floor(Math.random() * filas);
        const y = (f + 0.5) / filas + (Math.random() - 0.5) * 0.08;
        const x = Math.random();
        pintar(x - 0.25, y + (Math.random() - 0.5) * 0.05, x + 0.25, y + (Math.random() - 0.5) * 0.05, 0.16);
      }
      if (t >= 1) {
        completa = true; auto = null;
        mctx.fillStyle = '#fff'; mctx.fillRect(0, 0, mascara.width, mascara.height); texMascara.needsUpdate = true;
        alPintar?.(1);
      }
    };
  }

  // ── cámara (la mueve el sitio con el scroll) ──
  const meta = { pos: new THREE.Vector3(1.6, 1.62, 5.6), mira: new THREE.Vector3(14, 6, -120), fov: 44 };
  const actual = { pos: meta.pos.clone(), mira: meta.mira.clone(), fov: meta.fov };
  const raton = new THREE.Vector2();
  const alMover = (ev) => { raton.set((ev.clientX / window.innerWidth - 0.5) * 2, (ev.clientY / window.innerHeight - 0.5) * 2); };
  window.addEventListener('pointermove', alMover, { passive: true });
  function camaraA({ pos, mira, fov }) { meta.pos.copy(pos); meta.mira.copy(mira); if (fov) meta.fov = fov; }

  // ── neón ──
  let neonMeta = 0; let neonV = 0;
  function neon(on) { neonMeta = on ? 1 : 0; }
  function aplicarNeon(v) {
    const u = ter.userData;
    pase.uniforms.uNeon.value = v * 0.6;
    cielo1.material.uniforms.uNeon = cielo1.material.uniforms.uNeon || { value: 0 };
    cielo1.material.uniforms.uNeon.value = v;
    u.calidas.forEach((l) => { l.intensity = 9 * (1 - v); });
    u.vela.intensity = 2.5 * (1 - v * 0.8);
    u.uv.intensity = 60 * v;
    u.matFoco.color.setRGB(1 - v * 0.82, 0.82 - v * 0.78, 0.54 - v * 0.3);
    u.focosMesh.forEach((f) => { f.visible = v < 0.6; });
    u.matHaloFocos.uniforms.uTam.value = tamLuces * 1.1 * (1 - v * 0.9);
    u.tubos.forEach((t) => t.material.color.setRGB(0.1 + v * 0.5, 0.05 + v * 0.1, 0.16 + v * 0.84));
    hemi.color.setRGB(0.31 + v * 0.1, 0.38 - v * 0.3, 0.66 + v * 0.3);
    hemi.intensity = 0.55 + v * 0.2;
    u.caballetes.forEach((c) => {
      const m = c.userData.lienzo;
      const quiere = v > 0.5 ? c.userData.texNeon : c.userData.tex;
      if (m.map !== quiere) { m.map = quiere; m.emissiveMap = quiere; m.needsUpdate = true; }
      m.emissiveIntensity = v * 0.9;
    });
    escena.fog.color.setRGB(0.1 - v * 0.06, 0.07 - v * 0.05, 0.19 - v * 0.05);
  }

  // la obra que pintó la persona, en el caballete del centro
  function ponerObra(lienzoObra) {
    const c = ter.userData.caballetes[5]; // el que se ve de cerca en «Arte»
    const tex = new THREE.CanvasTexture(lienzoObra); tex.colorSpace = THREE.SRGBColorSpace;
    c.userData.tex = tex;
    c.userData.lienzo.map = tex; c.userData.lienzo.emissiveMap = tex; c.userData.lienzo.needsUpdate = true;
  }

  // ── el ciclo ──
  const reloj = new THREE.Clock();
  let visible = true;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 });
  io.observe(contenedor);
  const cab = est.userData.cabinas;
  let raf = 0;
  const ciclo = () => {
    raf = requestAnimationFrame(ciclo);
    if (!visible || document.hidden) return;
    const dt = Math.min(0.05, reloj.getDelta());
    const t = reloj.elapsedTime;
    if (auto) auto();
    // cámara suave + un poquito de paralaje con el cursor
    const k = 1 - Math.exp(-dt * 2.6);
    actual.pos.lerp(meta.pos, k); actual.mira.lerp(meta.mira, k); actual.fov += (meta.fov - actual.fov) * k;
    camara.position.copy(actual.pos);
    camara.position.x += raton.x * 0.12; camara.position.y -= raton.y * 0.06;
    camara.lookAt(actual.mira);
    if (Math.abs(camara.fov - actual.fov) > 0.01) { camara.fov = actual.fov; camara.updateProjectionMatrix(); }
    // la rueda gira despacio; las cabinas cuelgan derechas
    const giro = t * 0.035;
    est.userData.rueda.rotation.z = giro;
    cab.forEach((c) => { const a = c.userData.a + giro; c.position.set(Math.cos(a) * (RADIO + 0.2), Math.sin(a) * (RADIO + 0.2) - 1.6, 0); });
    // patrones de LEDs: cambian cada ~9 s con fundido
    const ciclo9 = (t / 9) % 3; const fr = ciclo9 % 1;
    const modo = Math.floor(ciclo9) + (fr > 0.82 ? (fr - 0.82) / 0.18 : 0);
    est.userData.mats.forEach((m) => { m.uniforms.uT.value = t; m.uniforms.uModo.value = modo % 3; });
    [ciu.userData.luces.material, ter.userData.matHaloFocos, ter.userData.llamas.material, ter.userData.halos.material].forEach((m) => { m.uniforms.uT.value = t; });
    ter.userData.vela.intensity *= 0.96 + Math.random() * 0.08;
    neonV += (neonMeta - neonV) * (1 - Math.exp(-dt * 3));
    aplicarNeon(neonV);
    renderer.setRenderTarget(rt); renderer.render(escena, camara);
    renderer.setRenderTarget(null); renderer.render(escenaPase, camPase);
  };
  ciclo();

  return {
    pintar, completar, avance, camara: camaraA, neon, ponerObra,
    lienzo: renderer.domElement,
    destruir() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      window.removeEventListener('pointermove', alMover);
      escena.traverse((o) => { o.geometry?.dispose?.(); const m = o.material; (Array.isArray(m) ? m : [m]).forEach((x) => { if (!x) return; Object.values(x).forEach((v) => v?.isTexture && v.dispose()); x.dispose?.(); }); });
      rt.dispose(); pase.dispose(); texLino.dispose(); texMascara.dispose();
      renderer.dispose(); renderer.domElement.remove();
    },
  };
}
