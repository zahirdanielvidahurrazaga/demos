// ─────────────────────────────────────────────────────────────────────────────
// Piezas 3D que comparten A, C, D: la Estrella de Puebla (aro, rayos,
// cabinas y LEDs que cambian), siluetas como carteles, la ciudad en puntos,
// lienzos con la obra a medio pintar y focos.
// ─────────────────────────────────────────────────────────────────────────────
import * as THREE from 'three';
import { brochazo, lino } from '../obra';
import { azar, silueta } from './cine';

const brillo = (hex, k) => new THREE.Color(hex).multiplyScalar(k);

// textura de punto suave para luces
let texPunto = null;
export function puntoSuave() {
  if (texPunto) return texPunto;
  const c = document.createElement('canvas'); c.width = 64; c.height = 64;
  const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.8)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  texPunto = new THREE.CanvasTexture(c);
  return texPunto;
}

// LA ESTRELLA (como sale en las fotos de @casa.arda desde su terraza): lo que
// brilla son los RAYOS, franjas de luz de color que cambian de patrón, con un
// centro blanco muy fuerte; el aro lleva su hilera de LEDs y las cabinas
// cuelgan casi sin luz. Patrones: sol (rojo/naranja alternado), hielo (cian y
// blanco), arcoíris que gira y latido (pulso del centro hacia afuera).
// Devuelve { grupo, rueda, actualizar(t, modo), siguiente(), patron }
const PATRONES = ['sol', 'hielo', 'arcoiris', 'latido'];
export function crearEstrella({ radio = 40, estructura = '#C9CED8', intensidad = 2.2, cabinas = 54, rayos: nR = 48 } = {}) {
  const g = new THREE.Group();
  const rueda = new THREE.Group(); g.add(rueda);
  const mat = new THREE.MeshBasicMaterial({ color: brillo(estructura, 0.32), fog: true });
  const aro = (r, grosor, z = 0) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, grosor, 6, 200), mat); m.position.z = z; rueda.add(m); };
  aro(radio, radio * 0.011); aro(radio * 0.965, radio * 0.005); aro(radio, radio * 0.009, -radio * 0.07);
  aro(radio * 0.2, radio * 0.012); // anillo del centro
  // rayos de LUZ: una franja delgada por rayo con color por vértice (centro caliente → punta de color)
  const SEG = 10; const anchoR = radio * 0.009;
  const vp = []; const idx = [];
  for (let i = 0; i < nR; i += 1) {
    const a = (i / nR) * Math.PI * 2; const ca = Math.cos(a); const sa = Math.sin(a); const nx = -sa; const ny = ca;
    for (let k = 0; k <= SEG; k += 1) {
      const r = radio * (0.07 + (k / SEG) * 0.9); const w = anchoR * (1.2 - 0.5 * (k / SEG));
      vp.push(ca * r + nx * w, sa * r + ny * w, radio * 0.02, ca * r - nx * w, sa * r - ny * w, radio * 0.02);
      if (k < SEG) { const b = (i * (SEG + 1) + k) * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
    }
  }
  const geoR = new THREE.BufferGeometry(); geoR.setAttribute('position', new THREE.Float32BufferAttribute(vp, 3)); geoR.setIndex(idx);
  const colR = new Float32Array(vp.length); geoR.setAttribute('color', new THREE.BufferAttribute(colR, 3));
  const rayos = new THREE.Mesh(geoR, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  rueda.add(rayos);
  // estructura fina detrás de cada rayo (se ve cuando la luz baja)
  const pos = [];
  for (let i = 0; i < nR * 2; i += 1) { const a = (i / (nR * 2)) * Math.PI * 2; pos.push(0, 0, 0, Math.cos(a) * radio, Math.sin(a) * radio, -radio * 0.07); }
  rueda.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)), new THREE.LineBasicMaterial({ color: brillo(estructura, 0.22), transparent: true, opacity: 0.7 })));
  // el centro: núcleo blanco y su halo
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: puntoSuave(), color: brillo('#FFFFFF', 0.1), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
  halo.scale.setScalar(radio * 0.3); halo.position.z = radio * 0.03; g.add(halo);
  const nucleo = new THREE.Sprite(new THREE.SpriteMaterial({ map: puntoSuave(), color: brillo('#FFFFFF', 0.6), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
  nucleo.scale.setScalar(radio * 0.1); nucleo.position.z = radio * 0.04; g.add(nucleo);
  const eje = new THREE.Mesh(new THREE.CylinderGeometry(radio * 0.035, radio * 0.035, radio * 0.14, 16), mat); eje.rotation.x = Math.PI / 2; g.add(eje);
  // patas en A (dos pares), vigas de verdad
  const viga = (x0, y0, z0, x1, y1, z1, grosor) => {
    const a = new THREE.Vector3(x0, y0, z0); const b = new THREE.Vector3(x1, y1, z1); const l = a.distanceTo(b);
    const m = new THREE.Mesh(new THREE.BoxGeometry(grosor, l, grosor), mat); m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); g.add(m);
  };
  [-1, 1].forEach((s) => { viga(0, 0, radio * 0.07, s * radio * 0.58, -radio * 1.22, radio * 0.22, radio * 0.03); viga(0, 0, -radio * 0.07, s * radio * 0.58, -radio * 1.22, -radio * 0.26, radio * 0.03); });
  // cabinas (cuelgan derechas: se corrigen en actualizar), casi sin luz
  const cab = new THREE.InstancedMesh(new THREE.BoxGeometry(radio * 0.03, radio * 0.038, radio * 0.03), new THREE.MeshBasicMaterial({ color: brillo('#C98A50', 0.4) }), cabinas);
  g.add(cab);
  // LEDs del aro
  const N = 300; const lp = new Float32Array(N * 3); const lc = new Float32Array(N * 3);
  for (let i = 0; i < N; i += 1) { const a = (i / N) * Math.PI * 2; lp[i * 3] = Math.cos(a) * radio * 1.004; lp[i * 3 + 1] = Math.sin(a) * radio * 1.004; lp[i * 3 + 2] = radio * 0.03; }
  const leds = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(lp, 3)).setAttribute('color', new THREE.BufferAttribute(lc, 3)),
    new THREE.PointsMaterial({ size: radio * 0.028, map: puntoSuave(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, fog: false }));
  rueda.add(leds);

  const tmpM = new THREE.Object3D(); const col = new THREE.Color(); const blanco = new THREE.Color(1, 1, 1);
  let patron = 0; let cambio = -99; let previo = 0; let manual = false;
  // color de un rayo `i` en el radio relativo `u` (0 centro → 1 punta) para un patrón
  const colorDe = (nombre, t, i, u) => {
    if (nombre === 'sol') { col.setHSL(i % 2 ? 0.015 : 0.07, 1, 0.5); return 1.25 + 0.25 * Math.sin(t * 3 + i); }
    if (nombre === 'hielo') { col.setHSL(0.5, 0.85, 0.6 + 0.2 * (i % 3 === 0)); return 1.1 + 0.4 * Math.max(0, Math.sin(t * 2 - i * 0.5)); }
    if (nombre === 'arcoiris') { col.setHSL(((i / nR) + t * 0.06) % 1, 0.9, 0.55); return 1.25; }
    if (nombre === 'latido') { col.setHSL(0.93, 0.9, 0.58); const o = Math.max(0, Math.sin((u * 3 - t * 1.6) * Math.PI)); return 0.25 + 1.6 * o * o; }
    if (nombre === 'neon') { col.setHSL((0.78 + 0.12 * Math.sin(i * 0.4 + t * 2)) % 1, 1, 0.55); return 1.3; }
    col.setHSL(0.09 + 0.02 * Math.sin(i + t), 0.9, 0.58); return 1; // cálido
  };
  return {
    grupo: g, rueda, cabinas: cab,
    get patron() { return PATRONES[patron]; },
    siguiente() { patron = (patron + 1) % PATRONES.length; manual = true; cambio = previo; },
    actualizar(t, modo = 'ciclo') {
      previo = t;
      const giro = t * 0.012;
      rueda.rotation.z = giro;
      for (let i = 0; i < cabinas; i += 1) {
        const a = (i / cabinas) * Math.PI * 2 + giro;
        tmpM.position.set(Math.cos(a) * radio * 1.02, Math.sin(a) * radio * 1.02 - radio * 0.04, 0); tmpM.updateMatrix(); cab.setMatrixAt(i, tmpM.matrix);
      }
      cab.instanceMatrix.needsUpdate = true;
      if (modo === 'ciclo' && !manual && t - cambio > 9) { patron = Math.floor(t / 9) % PATRONES.length; cambio = Math.floor(t / 9) * 9; }
      if (manual && t - cambio > 30) manual = false;
      const nombre = modo === 'ciclo' ? PATRONES[patron] : modo;
      const entra = Math.min(1, (t - cambio) / 0.6); // al cambiar, la luz barre del centro hacia afuera
      for (let i = 0; i < nR; i += 1) {
        for (let k = 0; k <= SEG; k += 1) {
          const u = k / SEG; let v = colorDe(nombre, t, i, u) * intensidad;
          if (u > entra) v *= 0.08;
          v *= 0.12 + 0.88 * THREE.MathUtils.smoothstep(u, 0.08, 0.42); // cerca del eje los 48 rayos se enciman: ahí se apagan para no quemar
          const calor = Math.max(0, 1 - u * 6) * 0.7; // centro tibio, sin quemar
          const r = THREE.MathUtils.lerp(col.r, blanco.r, calor) * v; const gg = THREE.MathUtils.lerp(col.g, blanco.g, calor) * v; const b = THREE.MathUtils.lerp(col.b, blanco.b, calor) * v;
          const j = (i * (SEG + 1) + k) * 6; colR[j] = r; colR[j + 1] = gg; colR[j + 2] = b; colR[j + 3] = r; colR[j + 4] = gg; colR[j + 5] = b;
        }
      }
      geoR.attributes.color.needsUpdate = true;
      for (let i = 0; i < N; i += 1) {
        const u = i / N; colorDe(nombre, t + 0.4, Math.floor(u * nR), 1);
        const v = intensidad * 0.9 * (nombre === 'sol' ? (0.6 + 0.4 * (Math.sin(u * 300 + t * 6) > 0)) : 1);
        lc[i * 3] = col.r * v; lc[i * 3 + 1] = col.g * v; lc[i * 3 + 2] = col.b * v;
      }
      leds.geometry.attributes.color.needsUpdate = true;
    },
  };
}

// LA TORRE que sale detrás de la Estrella en sus fotos: alta, delgada, con un
// costado curvo que termina en punta, fachada azul-morada con franjas de luz.
export function crearTorre({ alto = 190, ancho = 34 } = {}) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 1024; const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, '#9CA8FF'); gr.addColorStop(0.35, '#4D4FB8'); gr.addColorStop(1, '#1A1640');
  x.fillStyle = gr; x.fillRect(0, 0, 256, 1024);
  const r = azar(77);
  for (let yy = 0; yy < 1024; yy += 9) { x.fillStyle = `rgba(10,10,40,${0.35 + r() * 0.3})`; x.fillRect(0, yy, 256, 3); }
  for (let xx = 0; xx < 256; xx += 16) { x.fillStyle = 'rgba(200,210,255,0.18)'; x.fillRect(xx, 0, 2, 1024); }
  for (let i = 0; i < 140; i += 1) { x.fillStyle = `rgba(255,240,220,${0.4 + r() * 0.6})`; x.fillRect(Math.floor(r() * 16) * 16 + 3, Math.floor(r() * 110) * 9 + 3, 10, 3); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const f = new THREE.Shape(); const w = ancho;
  f.moveTo(-w / 2, 0); f.lineTo(w / 2, 0); f.lineTo(w / 2, alto * 0.62);
  f.quadraticCurveTo(w * 0.45, alto * 0.86, -w * 0.05, alto); // costado curvo hasta la punta
  f.quadraticCurveTo(-w * 0.32, alto * 0.8, -w / 2, alto * 0.55); f.lineTo(-w / 2, 0);
  const geo = new THREE.ExtrudeGeometry(f, { depth: ancho * 0.5, bevelEnabled: false, curveSegments: 32 });
  geo.computeBoundingBox(); const uv = geo.attributes.uv; const ps = geo.attributes.position;
  for (let i = 0; i < uv.count; i += 1) uv.setXY(i, (ps.getX(i) + w / 2) / w, ps.getY(i) / alto);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, color: brillo('#ffffff', 0.85), fog: false }));
  const punta = new THREE.Sprite(new THREE.SpriteMaterial({ map: puntoSuave(), color: brillo('#FF4A5A', 3), blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  punta.scale.setScalar(4); punta.position.set(-w * 0.05, alto + 2, ancho * 0.25); m.add(punta);
  return m;
}

// el corazón de luz que sale a la derecha en todas sus fotos (desenfocado)
export function corazonLuz(tam = 14) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d');
  x.filter = 'blur(5px)'; x.fillStyle = '#fff';
  x.beginPath(); x.moveTo(64, 108); x.bezierCurveTo(10, 70, 18, 22, 64, 42); x.bezierCurveTo(110, 22, 118, 70, 64, 108); x.fill();
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), color: brillo('#FFE9C8', 2.2), blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  s.scale.setScalar(tam); return s;
}

// luces de la ciudad DESENFOCADAS (bokeh) entre la terraza y la Estrella
export function bokeh({ n = 60, ancho = 300, y = 2, z = -60, fondo = 40, semilla = 5, tam = [2, 6] } = {}) {
  const g = new THREE.Group(); const r = azar(semilla);
  const c = document.createElement('canvas'); c.width = 64; c.height = 64; const x = c.getContext('2d');
  const gr = x.createRadialGradient(32, 32, 20, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.8, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.beginPath(); x.arc(32, 32, 31, 0, Math.PI * 2); x.fill();
  const tex = new THREE.CanvasTexture(c);
  const tonos = ['#FFB866', '#FFD9A0', '#9FC4FF', '#FF7A6A', '#FFFFFF'];
  for (let i = 0; i < n; i += 1) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: brillo(tonos[Math.floor(r() * tonos.length)], 0.5 + r() * 0.9), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.4, fog: false }));
    s.scale.setScalar(tam[0] + r() * (tam[1] - tam[0])); s.position.set((r() - 0.5) * ancho, y + r() * r() * 14, z - r() * fondo); g.add(s);
  }
  return g;
}

// cartel con silueta (siempre mira a la cámara en Y)
const cacheSil = new Map();
// contraluz: la silueta con un filo de luz del lado `lado` (-1 izq · 1 der) y
// arriba, para que la gente se lea contra el fondo oscuro sin perder lo de silueta
function conBorde(base, color, borde, lado) {
  const W = base.width; const H = base.height;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const filo = document.createElement('canvas'); filo.width = W; filo.height = H; const f = filo.getContext('2d');
  f.drawImage(base, 0, 0); f.globalCompositeOperation = 'source-in'; f.fillStyle = borde; f.fillRect(0, 0, W, H);
  f.globalCompositeOperation = 'destination-out'; f.drawImage(base, -lado * W * 0.008, H * 0.005); // lo que no tapa la copia corrida = el filo
  f.globalCompositeOperation = 'source-over';
  // cuerpo: un pelo más claro arriba (hombros y cara reciben la luz del lugar)
  x.drawImage(base, 0, 0); x.globalCompositeOperation = 'source-atop';
  const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,214,170,0.10)'); gr.addColorStop(0.5, 'rgba(255,214,170,0.04)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = gr; x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = 'source-over'; x.globalAlpha = 0.55; x.drawImage(filo, 0, 0); x.globalAlpha = 1;
  return c;
}

export function figura(tipo, semilla, alto = 1.7, color = '#040306', { borde = null, lado = 1, gorro = false } = {}) {
  const k = `${tipo}-${semilla}-${color}-${borde}-${lado}-${gorro}`;
  if (!cacheSil.has(k)) {
    const base = silueta(tipo, { semilla, color, gorro });
    const t = new THREE.CanvasTexture(borde ? conBorde(base, color, borde, lado) : base); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; cacheSil.set(k, t);
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(alto * 0.6, alto), new THREE.MeshBasicMaterial({ map: cacheSil.get(k), transparent: true, alphaTest: 0.5, fog: true, side: THREE.DoubleSide }));
  m.geometry.translate(0, alto / 2, 0); m.userData.figura = true; // el motor las voltea hacia la cámara
  return m;
}

// ciudad de noche en puntos
export function ciudad({ n = 5000, ancho = 900, fondo = 700, y = -40, color = '#FFB866', semilla = 9, tam = 1.6 } = {}) {
  const r = azar(semilla); const p = new Float32Array(n * 3); const c = new Float32Array(n * 3); const base = new THREE.Color(color);
  for (let i = 0; i < n; i += 1) {
    p[i * 3] = (r() - 0.5) * ancho; p[i * 3 + 1] = y + r() * r() * 6; p[i * 3 + 2] = -r() * fondo;
    const k = 0.6 + r() * 1.8; const frio = r() < 0.18;
    c[i * 3] = (frio ? 0.7 : base.r) * k; c[i * 3 + 1] = (frio ? 0.8 : base.g) * k; c[i * 3 + 2] = (frio ? 1 : base.b) * k;
  }
  return new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(p, 3)).setAttribute('color', new THREE.BufferAttribute(c, 3)),
    new THREE.PointsMaterial({ size: tam, map: puntoSuave(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
}

// lienzo en caballete: cada alumno pinta OTRA cosa (girasoles, volcanes, retrato,
// abstracto, la Estrella, un bodegón…), a brochazos y a medio terminar
const TEMAS = ['girasoles', 'volcanes', 'abstracto', 'retrato', 'estrella', 'bodegon', 'mar'];
function cuadroVariado({ semilla = 1, neon = false, capas = 2, w = 320, h = 400 } = {}) {
  const r = azar(semilla * 7 + 3); const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  if (neon) { x.fillStyle = '#0B0812'; x.fillRect(0, 0, w, h); } else x.drawImage(lino(w, h), 0, 0);
  const tema = TEMAS[semilla % TEMAS.length];
  const N = neon ? ['#39FF88', '#FF3DB8', '#FFE13D', '#3DD9FF', '#B66BFF'] : null;
  const col = (a) => (N ? N[Math.floor(r() * N.length)] : a[Math.floor(r() * a.length)]);
  const b = (x0, y0, x1, y1, an, cc, op) => brochazo(x, x0 * w, y0 * h, x1 * w, y1 * h, an * w, cc, r, { cerdas: Math.max(8, Math.round((an * w) / 1.4)), grosor: [2.2, 5.5], alfa: [0.6, 1], ...op });
  const fondo = (arriba, abajo, corte = 0.6) => {
    if (N) { x.fillStyle = '#0B0812'; x.fillRect(0, 0, w, h); for (let y = 0; y < 1; y += 0.07) b(0.02, y, 0.98, y + 0.01, 0.05, 'rgba(60,40,90,0.5)', { alfa: [0.2, 0.4] }); return; } // en neón el fondo es negro: solo brilla lo pintado
    // base de color plana (la imprimatura) y encima las pinceladas que le dan textura
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, arriba[0]); g.addColorStop(Math.max(0.01, corte - 0.02), arriba[arriba.length - 1]); g.addColorStop(Math.min(0.99, corte + 0.02), abajo[0]); g.addColorStop(1, abajo[abajo.length - 1]);
    x.fillStyle = g; x.fillRect(w * 0.02, h * 0.02, w * 0.96, h * 0.96);
    for (let y = 0; y < corte; y += 0.04) b(0.02, y + 0.02, 0.98, y + 0.03 + (r() - 0.5) * 0.02, 0.06, col(arriba));
    for (let y = corte; y < 1; y += 0.04) b(0.02, y + 0.02, 0.98, y + 0.02 + (r() - 0.5) * 0.02, 0.06, col(abajo));
  };
  const hasta = Math.min(3, Math.max(2, capas)); // capas: qué tan avanzado va (siempre se ve el motivo)
  const mancha = (px, py, rx, ry, cc) => { x.fillStyle = cc; x.beginPath(); x.ellipse(px * w, py * h, rx * w, ry * h, (r() - 0.5) * 0.4, 0, Math.PI * 2); x.fill(); b(px - rx * 0.6, py - ry * 0.2, px + rx * 0.5, py - ry * 0.3, rx * 0.7, 'rgba(255,255,255,0.35)', { alfa: [0.2, 0.5] }); };
  if (tema === 'girasoles') {
    fondo(['#2E5E7A', '#3D7391', '#244B63'], ['#6B4A2B', '#8A6236'], 0.62);
    if (hasta > 1) for (let i = 0; i < 4; i += 1) { const cx = 0.25 + i * 0.17 + (r() - 0.5) * 0.06; const cy = 0.3 + r() * 0.2; b(cx, cy + 0.08, cx + (r() - 0.5) * 0.05, 0.75, 0.025, col(['#3F6B2A', '#557F35'])); for (let k = 0; k < 10; k += 1) { const a = (k / 10) * Math.PI * 2; mancha(cx + Math.cos(a) * 0.05, cy + Math.sin(a) * 0.04, 0.03, 0.018, col(['#F2B62B', '#E89B1E', '#FFD24A'])); } mancha(cx, cy, 0.035, 0.03, '#4A2A14'); }
  } else if (tema === 'volcanes') {
    fondo(['#E89A6A', '#F2B98A', '#C9756A'], ['#4A3B52', '#3A2E45'], 0.58);
    if (hasta > 1) { const monte = (px, py, base, cc) => { x.fillStyle = cc; x.beginPath(); x.moveTo((px - base) * w, 0.6 * h); x.lineTo((px - 0.03) * w, py * h); x.lineTo((px + 0.03) * w, py * h); x.lineTo((px + base) * w, 0.6 * h); x.fill(); }; monte(0.32, 0.22, 0.34, '#4E4060'); monte(0.72, 0.3, 0.3, '#5E4E70'); for (let k = 0; k < 9; k += 1) { const t = k / 8; b(0.05 + t * 0.35, 0.58, 0.32, 0.22 + t * 0.02, 0.04, col(['#5A4A6A', '#6B5878', '#4A3D5A']), { alfa: [0.3, 0.6] }); } x.fillStyle = '#F4EEE6'; [[0.32, 0.22, 0.07], [0.72, 0.3, 0.055]].forEach(([px, py, k]) => { x.beginPath(); x.moveTo((px - k) * w, (py + k * 0.9) * h); x.lineTo((px - 0.03) * w, py * h); x.lineTo((px + 0.03) * w, py * h); x.lineTo((px + k) * w, (py + k * 0.9) * h); x.fill(); }); }
    if (hasta > 2) for (let k = 0; k < 5; k += 1) b(0.32, 0.2 - k * 0.03, 0.36 + k * 0.03, 0.17 - k * 0.035, 0.03, 'rgba(240,230,225,0.8)');
  } else if (tema === 'abstracto') {
    x.fillStyle = N ? '#120C1C' : '#E9E0CF'; x.fillRect(w * 0.02, h * 0.02, w * 0.96, h * 0.96);
    for (let k = 0; k < (hasta > 1 ? 34 : 16); k += 1) { const x0 = r(); const y0 = r(); b(x0, y0, x0 + (r() - 0.5) * 0.6, y0 + (r() - 0.5) * 0.3, 0.05 + r() * 0.07, col(['#D2462E', '#1F3A5F', '#E8B84A', '#F0E6D6', '#2B2622'])); }
  } else if (tema === 'retrato') {
    fondo(['#7A2E2E', '#8E3A34', '#6A2626'], ['#7A2E2E', '#5E2222'], 0.99);
    mancha(0.5, 0.4, 0.13, 0.11, col(['#D9A27A', '#C98E66'])); // cara
    if (hasta > 1) { b(0.33, 0.3, 0.67, 0.3, 0.12, '#2A1A14'); b(0.32, 0.32, 0.34, 0.62, 0.08, '#2A1A14'); b(0.68, 0.32, 0.66, 0.62, 0.08, '#2A1A14'); mancha(0.5, 0.86, 0.3, 0.16, col(['#1F3A5F', '#2C4A72'])); x.fillStyle = '#D9A27A'; x.fillRect(0.46 * w, 0.5 * h, 0.08 * w, 0.1 * h); }
    if (hasta > 2) { b(0.44, 0.4, 0.46, 0.4, 0.02, '#1A1210'); b(0.54, 0.4, 0.56, 0.4, 0.02, '#1A1210'); b(0.46, 0.5, 0.54, 0.5, 0.02, '#A3443A'); }
  } else if (tema === 'estrella') {
    fondo(['#0E1440', '#1B2258', '#2A2A6A'], ['#1A1426', '#241A30'], 0.7);
    if (hasta > 1) for (let k = 0; k < 16; k += 1) { const a = (k / 16) * Math.PI * 2; x.strokeStyle = 'rgba(255,255,255,0.5)'; x.lineWidth = 2; x.beginPath(); x.arc(0.5 * w, 0.4 * h, 0.3 * w, 0, Math.PI * 2); x.stroke(); b(0.5, 0.4, 0.5 + Math.cos(a) * 0.3, 0.4 + Math.sin(a) * 0.24, 0.012, col(['#FF5A8A', '#5AD2FF', '#FFE07A', '#B07AFF'])); }
    if (hasta > 2) for (let k = 0; k < 30; k += 1) b(r(), 0.72 + r() * 0.06, r(), 0.73 + r() * 0.06, 0.012, '#FFC27A');
  } else if (tema === 'bodegon') {
    fondo(['#3A4A3A', '#465646'], ['#8A6A4A', '#7A5A3A'], 0.66);
    if (hasta > 1) { x.fillStyle = '#2E5A3A'; x.beginPath(); x.moveTo(0.64 * w, 0.66 * h); x.lineTo(0.66 * w, 0.42 * h); x.lineTo(0.67 * w, 0.3 * h); x.lineTo(0.73 * w, 0.3 * h); x.lineTo(0.74 * w, 0.42 * h); x.lineTo(0.78 * w, 0.66 * h); x.fill(); mancha(0.28, 0.6, 0.09, 0.07, col(['#C23A2A', '#D04A30'])); mancha(0.47, 0.62, 0.1, 0.075, col(['#E8B84A', '#F0C85A'])); mancha(0.37, 0.65, 0.07, 0.05, '#7A3A5A'); }
    if (hasta > 2) b(0.12, 0.7, 0.88, 0.7, 0.03, '#F0E6D6');
  } else { // mar
    fondo(['#9FC4D8', '#B8D6E4', '#F2D2B0'], ['#1F5A7A', '#2A6E8E', '#184A66'], 0.5);
    if (hasta > 1) for (let k = 0; k < 8; k += 1) { const y = 0.55 + k * 0.055; b(0.05 + r() * 0.2, y, 0.5 + r() * 0.45, y + 0.01, 0.012, 'rgba(240,248,255,0.8)'); }
    if (hasta > 2) mancha(0.72, 0.28, 0.06, 0.05, '#FFE2A8');
  }
  // lo que falta por pintar: el lino se queda limpio en una orilla (a medio terminar)
  if (capas % 1 > 0 || capas < 3) { const g = x.createLinearGradient(w * 0.62, 0, w, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, neon ? 'rgba(11,8,18,0.92)' : 'rgba(237,230,218,0.9)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }
  return c;
}
export function caballete({ capas = 2, neon = false, semilla = 2412 } = {}) {
  const g = new THREE.Group();
  const madera = new THREE.MeshStandardMaterial({ color: '#5A3E2B', roughness: 0.8 });
  const pata = (x, z, rx) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.75, 0.035), madera); m.position.set(x, 0.85, z); m.rotation.x = rx; m.rotation.z = -x * 0.25; g.add(m); };
  pata(-0.28, 0.05, -0.06); pata(0.28, 0.05, -0.06); pata(0, -0.32, 0.22);
  const tex = new THREE.CanvasTexture(cuadroVariado({ neon, capas, semilla, w: 320, h: 400 })); tex.colorSpace = THREE.SRGBColorSpace;
  const tela = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.78, 0.03), [madera, madera, madera, madera, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: neon ? 0.9 : 0.03 }), madera]);
  tela.position.set(0, 1.25, 0.06); tela.rotation.x = -0.08; g.add(tela);
  const repisa = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.03, 0.08), madera); repisa.position.set(0, 0.85, 0.08); g.add(repisa);
  return g;
}

// serie de focos colgando entre dos puntos (catenaria)
export function serieFocos(a, b, { n = 18, comba = 0.8, color = '#FFC27A', k = 1.8, tam = 0.11 } = {}) {
  const g = new THREE.Group(); const pts = [];
  const p = new Float32Array(n * 3);
  for (let i = 0; i <= 40; i += 1) { const t = i / 40; const v = new THREE.Vector3().lerpVectors(a, b, t); v.y -= Math.sin(t * Math.PI) * comba; pts.push(v); }
  g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#100c0a' })));
  for (let i = 0; i < n; i += 1) { const t = (i + 0.5) / n; const v = new THREE.Vector3().lerpVectors(a, b, t); v.y -= Math.sin(t * Math.PI) * comba + 0.06; p.set([v.x, v.y, v.z], i * 3); }
  g.add(new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(p, 3)), new THREE.PointsMaterial({ size: tam, map: puntoSuave(), color: brillo(color, k), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
  return g;
}

export { brillo };

// panorama pintado de Puebla con la Estrella, para pantallas curvas
export function panorama(modo = 'noche', w = 2400, h = 700) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  const r = azar(modo.length * 13);
  const cielos = { noche: ['#070A1C', '#1B1F4A', '#5B3A5E'], neon: ['#05010E', '#1E0740', '#4A0E6E'], tarde: ['#3B4A7A', '#D8865A', '#F2C17A'] };
  const [a, b, d] = cielos[modo] || cielos.noche;
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(0.62, b); g.addColorStop(0.82, d); x.fillStyle = g; x.fillRect(0, 0, w, h);
  if (modo !== 'tarde') for (let i = 0; i < 260; i += 1) { x.fillStyle = `rgba(255,255,255,${r() * 0.7})`; x.fillRect(r() * w, r() * h * 0.55, 1.5, 1.5); }
  // volcanes
  x.fillStyle = modo === 'tarde' ? 'rgba(90,70,110,0.75)' : 'rgba(25,22,50,0.9)';
  [[0.18, 0.2, 0.3], [0.36, 0.16, 0.26]].forEach(([cx, alto, an]) => { x.beginPath(); x.moveTo((cx - an) * w, h * 0.8); x.quadraticCurveTo((cx - an * 0.4) * w, h * (0.8 - alto * 0.4), (cx - 0.02) * w, h * (0.8 - alto)); x.lineTo((cx + 0.02) * w, h * (0.8 - alto)); x.quadraticCurveTo((cx + an * 0.4) * w, h * (0.8 - alto * 0.4), (cx + an) * w, h * 0.8); x.fill(); });
  // ciudad
  x.fillStyle = modo === 'tarde' ? '#4A3440' : '#0B0A16'; x.fillRect(0, h * 0.8, w, h * 0.2);
  for (let i = 0; i < 2600; i += 1) { const yy = h * (0.8 + r() * 0.2); x.fillStyle = modo === 'neon' ? `hsla(${280 + r() * 60},100%,65%,${0.4 + r() * 0.6})` : `rgba(255,${170 + r() * 60},${90 + r() * 60},${0.3 + r() * 0.7})`; x.fillRect(r() * w, yy, 2, 2); }
  // la torre curva detrás y la Estrella con rayos de luz (como en sus fotos)
  const cx = w * 0.62; const cy = h * 0.47; const R = h * 0.3;
  const tx = cx + R * 0.55; const tg = x.createLinearGradient(0, h * 0.02, 0, h * 0.8);
  tg.addColorStop(0, modo === 'tarde' ? '#8A90C0' : '#8E98F0'); tg.addColorStop(1, modo === 'tarde' ? '#3A3550' : '#24205A');
  x.fillStyle = tg; x.beginPath(); x.moveTo(tx - R * 0.32, h * 0.8); x.lineTo(tx - R * 0.32, h * 0.3); x.quadraticCurveTo(tx - R * 0.2, h * 0.08, tx - R * 0.02, h * 0.02); x.quadraticCurveTo(tx + R * 0.3, h * 0.2, tx + R * 0.32, h * 0.42); x.lineTo(tx + R * 0.32, h * 0.8); x.fill();
  x.fillStyle = 'rgba(10,10,40,0.4)'; for (let yy = h * 0.1; yy < h * 0.8; yy += 7) x.fillRect(tx - R * 0.32, yy, R * 0.64, 2);
  x.globalCompositeOperation = 'lighter';
  const tono = (i) => (modo === 'neon' ? `hsla(${285 + 40 * Math.sin(i)},100%,62%,` : modo === 'tarde' ? 'rgba(255,225,180,' : `hsla(${i % 2 ? 4 : 24},100%,58%,`);
  x.lineCap = 'round';
  for (let i = 0; i < 40; i += 1) { const a = (i / 40) * Math.PI * 2; const gg = x.createLinearGradient(cx, cy, cx + Math.cos(a) * R, cy + Math.sin(a) * R); gg.addColorStop(0, 'rgba(255,255,255,0.95)'); gg.addColorStop(0.25, `${tono(i)}0.9)`); gg.addColorStop(1, `${tono(i)}0.55)`); x.strokeStyle = gg; x.lineWidth = 4; x.beginPath(); x.moveTo(cx + Math.cos(a) * R * 0.08, cy + Math.sin(a) * R * 0.08); x.lineTo(cx + Math.cos(a) * R * 0.97, cy + Math.sin(a) * R * 0.97); x.stroke(); }
  const hg = x.createRadialGradient(cx, cy, 0, cx, cy, R * 0.32); hg.addColorStop(0, 'rgba(255,255,255,1)'); hg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = hg; x.beginPath(); x.arc(cx, cy, R * 0.32, 0, Math.PI * 2); x.fill();
  for (let i = 0; i < 160; i += 1) { const a = (i / 160) * Math.PI * 2; x.fillStyle = `${tono(i)}0.9)`; x.beginPath(); x.arc(cx + Math.cos(a) * R, cy + Math.sin(a) * R, 2.5, 0, Math.PI * 2); x.fill(); }
  x.globalCompositeOperation = 'source-over';
  x.strokeStyle = 'rgba(120,125,150,0.8)'; x.lineWidth = 4; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx - R * 0.55, h * 0.82); x.moveTo(cx, cy); x.lineTo(cx + R * 0.55, h * 0.82); x.stroke();
  // corazón de luz
  x.filter = 'blur(3px)'; x.fillStyle = 'rgba(255,236,205,0.9)'; const hx = cx + R * 1.6; const hy = h * 0.62; const k = 12;
  x.beginPath(); x.moveTo(hx, hy + k); x.bezierCurveTo(hx - k * 1.6, hy, hx - k, hy - k * 1.1, hx, hy - k * 0.4); x.bezierCurveTo(hx + k, hy - k * 1.1, hx + k * 1.6, hy, hx, hy + k); x.fill(); x.filter = 'none';
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
