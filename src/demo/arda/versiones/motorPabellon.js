// ─────────────────────────────────────────────────────────────────────────────
// C · EL PABELLÓN (concepto tomado de cartier.com/watchesandwonders): Arda
// como un pabellón con UNA SALA POR EXPERIENCIA. Cada sala es un escenario:
// pantalla curva gigante al fondo con Puebla y la Estrella, siluetas haciendo
// lo suyo y una sola luz cálida. Entre sala y sala, celosías colgando.
// Salas: 0 entrada · 1 El mirador (su terraza de verdad: muro de corazones,
// magueyes, pizarrón y la Estrella con la torre detrás, como en sus fotos de IG)
// · 2 Noche de Arte · 3 Noche Neón · 4 Taller · 5 Privada
//
// «Explorar» NO cambia de página: `enfocar(i)` lleva la cámara DENTRO de la
// sala (barras de cine). En Arte y Neón quedas frente a TU bastidor y lo
// pintas con el dedo/ratón (`pincel`, `limpiar`, `firmar`); en el mirador,
// tocar la Estrella le cambia el patrón de luces (`siguienteLuz`).
// ─────────────────────────────────────────────────────────────────────────────
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { azar, ciclo, crearCine, lerp, liberar, tramo } from './cine';
import { brillo, caballete, figura, puntoSuave, serieFocos } from './piezas3d';
import { CALLE, crearMundo } from './mundoPuebla';
import { apagador } from './sonido';
import { crearRonqueo } from './ronqueo';

const PASO = 26; // metros entre salas
const suaveIO = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);

// ── texturas pintadas a mano en canvas ──
function texMuroCorazones() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#E8DCC6'; x.fillRect(0, 0, 1024, 128);
  const tonos = ['#D8343C', '#E86A8E', '#3B6FC4', '#F2B630', '#2E9A6A', '#8A4FB8', '#F08A3C'];
  let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const corazon = (cx, cy, k) => { x.beginPath(); x.moveTo(cx, cy + k); x.bezierCurveTo(cx - k * 1.7, cy - k * 0.1, cx - k, cy - k * 1.2, cx, cy - k * 0.45); x.bezierCurveTo(cx + k, cy - k * 1.2, cx + k * 1.7, cy - k * 0.1, cx, cy + k); x.fill(); };
  for (let i = 0; i < 90; i += 1) { x.fillStyle = tonos[Math.floor(r() * tonos.length)]; corazon(r() * 1024, 18 + r() * 96, 7 + r() * 12); }
  for (let i = 0; i < 260; i += 1) { x.fillStyle = tonos[Math.floor(r() * tonos.length)]; x.beginPath(); x.arc(r() * 1024, r() * 128, 1.5 + r() * 2, 0, Math.PI * 2); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function texPizarron() {
  const c = document.createElement('canvas'); c.width = 320; c.height = 400; const x = c.getContext('2d');
  x.fillStyle = '#1C211E'; x.fillRect(0, 0, 320, 400);
  x.strokeStyle = 'rgba(240,240,230,0.85)'; x.fillStyle = 'rgba(240,240,230,0.9)'; x.lineWidth = 3; x.lineCap = 'round';
  x.beginPath(); x.arc(110, 150, 70, 0, Math.PI * 2); x.stroke(); // la Estrella en gis
  for (let i = 0; i < 16; i += 1) { const a = (i / 16) * Math.PI * 2; x.beginPath(); x.moveTo(110, 150); x.lineTo(110 + Math.cos(a) * 70, 150 + Math.sin(a) * 70); x.stroke(); }
  x.beginPath(); x.moveTo(110, 150); x.lineTo(70, 250); x.moveTo(110, 150); x.lineTo(150, 250); x.stroke();
  for (let i = 0; i < 6; i += 1) { const a = (i / 6) * Math.PI; x.beginPath(); x.moveTo(245 - Math.cos(a) * 34, 120 - Math.sin(a) * 34); x.lineTo(245 + Math.cos(a) * 34, 120 + Math.sin(a) * 34); x.stroke(); } // copo
  x.font = 'italic 46px Georgia, serif'; x.fillText('casa.arda', 52, 340);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function maguey(semilla = 1) {
  const g = new THREE.Group();
  const verde = new THREE.MeshStandardMaterial({ color: '#33502F', roughness: 0.7 });
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2 + semilla; const alto = 0.7 + ((i * 7 + semilla * 3) % 5) * 0.16;
    const hoja = new THREE.Mesh(new THREE.ConeGeometry(0.06, alto, 5), verde);
    hoja.geometry.translate(0, alto / 2, 0); hoja.position.y = 0.42; hoja.rotation.set(Math.sin(a) * 0.55, 0, Math.cos(a) * 0.55); g.add(hoja);
  }
  const maceta = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.28, 0.45, 20), new THREE.MeshStandardMaterial({ color: '#2A1E18', roughness: 0.9 }));
  maceta.position.y = 0.22; g.add(maceta);
  return g;
}

// bastidor en blanco para pintar (arte: lino con boceto a lápiz · neón: negro con gis)
function bastidor(neon) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 640; const x = c.getContext('2d');
  const base = () => {
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
    x.fillStyle = neon ? '#0C0912' : '#DCD3C4'; x.fillRect(0, 0, 512, 640);
    for (let i = 0; i < 2400; i += 1) { x.fillStyle = neon ? 'rgba(255,255,255,0.025)' : 'rgba(120,100,80,0.05)'; x.fillRect(Math.random() * 512, Math.random() * 640, 2, 1); }
    // boceto: horizonte, la Estrella, la torre (para que no dé miedo la hoja en blanco)
    x.strokeStyle = neon ? 'rgba(255,255,255,0.22)' : 'rgba(60,55,70,0.28)'; x.lineWidth = 1.6;
    x.beginPath(); x.moveTo(0, 470); x.bezierCurveTo(140, 455, 330, 480, 512, 462); x.stroke();
    x.beginPath(); x.arc(230, 250, 130, 0, Math.PI * 2); x.stroke();
    for (let i = 0; i < 24; i += 1) { const a = (i / 24) * Math.PI * 2; x.beginPath(); x.moveTo(230, 250); x.lineTo(230 + Math.cos(a) * 130, 250 + Math.sin(a) * 130); x.stroke(); }
    x.beginPath(); x.moveTo(230, 250); x.lineTo(160, 470); x.moveTo(230, 250); x.lineTo(300, 470); x.stroke();
    x.beginPath(); x.moveTo(380, 470); x.lineTo(380, 150); x.quadraticCurveTo(400, 70, 430, 40); x.quadraticCurveTo(470, 110, 470, 200); x.lineTo(470, 470); x.stroke();
  };
  base();
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const g = new THREE.Group();
  const madera = new THREE.MeshStandardMaterial({ color: '#6A4A33', roughness: 0.7 });
  const pata = (px, pz, rx) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.8, 0.04), madera); m.position.set(px, 0.88, pz); m.rotation.x = rx; m.rotation.z = -px * 0.25; g.add(m); };
  pata(-0.3, 0.05, -0.06); pata(0.3, 0.05, -0.06); pata(0, -0.34, 0.22);
  const lienzo = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: neon ? 1.15 : 0.035 }); // el blanco con más que esto se volvía foco
  const tela = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.78, 0.03), [madera, madera, madera, madera, lienzo, madera]);
  tela.position.set(0, 1.27, 0.06); tela.rotation.x = -0.08; g.add(tela);
  const repisa = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.03, 0.09), madera); repisa.position.set(0, 0.86, 0.09); g.add(repisa);
  let color = neon ? '#39FF88' : '#1E2350'; let tam = 1; let ultimo = null; let pintado = 0;
  const cerdas = Array.from({ length: 11 }, (_, k) => ({ o: (k - 5) * 2.6 + (Math.random() - 0.5), r: 2.6 + Math.random() * 2.2, a: 0.6 + Math.random() * 0.7 }));
  return {
    grupo: g, tela, tex,
    get pintado() { return pintado; },
    pincel(op) { if (op.color) color = op.color; if (op.tam) tam = op.tam; },
    soltar() { ultimo = null; },
    // un brochazo por CERDAS: a lo largo del trazo se estampan puntitos (uno por
    // cerda) con poca opacidad; así no se marcan uniones y se ve como óleo
    pintar(u, v) {
      const px = u * 512; const py = (1 - v) * 640;
      const de = ultimo || { x: px, y: py, nx: 0, ny: 1 };
      const dx = px - de.x; const dy = py - de.y; const l = Math.hypot(dx, dy);
      let nx = de.nx; let ny = de.ny;
      if (l > 0.5) { nx = -dy / l; ny = dx / l; }
      x.globalCompositeOperation = neon ? 'lighter' : 'source-over';
      x.fillStyle = color;
      const pasos = Math.max(1, Math.ceil(l / 2));
      for (let s = 1; s <= pasos; s += 1) {
        const f = s / pasos; const cx = de.x + dx * f; const cy = de.y + dy * f;
        for (let k = 0; k < cerdas.length; k += 1) {
          const c = cerdas[k]; const o = c.o * tam;
          x.globalAlpha = (neon ? 0.16 : 0.32) * c.a;
          x.beginPath(); x.arc(cx + nx * o, cy + ny * o, c.r * tam, 0, Math.PI * 2); x.fill();
        }
      }
      x.globalAlpha = 1; ultimo = { x: px, y: py, nx, ny }; pintado += l; tex.needsUpdate = true;
    },
    limpiar() { base(); pintado = 0; tex.needsUpdate = true; },
    // la obra a la mitad de tamaño, para colgarla en el muro (muro.js)
    foto() { const m = document.createElement('canvas'); m.width = 256; m.height = 320; m.getContext('2d').drawImage(c, 0, 0, 256, 320); return m.toDataURL('image/jpeg', 0.8); },
    firmar(nombre = 'tú') {
      x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
      x.fillStyle = neon ? '#FFFFFF' : '#3A2A22'; x.font = 'italic 30px Georgia, serif'; x.textAlign = 'right';
      x.fillText(`— ${nombre} · Casa Arda`, 492, 612); tex.needsUpdate = true;
    },
  };
}

// ── RONQUEO DE ATÚN ──────────────────────────────────────────────────────────
// Un aleta azul de ~1.9 m acostado de lado en la tabla, como se presenta antes
// de cortarlo. El cuerpo se arma por secciones (alto y ancho por separado:
// lomo alto, pedúnculo delgado con quillas) y la piel es una textura pintada:
// dorso azul marino tornasol, flanco plateado con las filas de puntos claros,
// opérculo y boca. Aletas: cola en media luna, pectoral larga en hoz, segunda
// dorsal y anal, pínulas amarillas con punta negra.
const LARGO_ATUN = 1.72;
const altoAtun = (u) => { const p = u < 0.34 ? Math.pow(Math.sin((u / 0.34) * Math.PI / 2), 0.62) : Math.pow(Math.cos(((u - 0.34) / 0.66) * Math.PI / 2), 1.25); return 0.205 * p + 0.03 * THREE.MathUtils.smoothstep(u, 0.5, 1); };
const anchoAtun = (u) => altoAtun(u) * (0.7 + 0.9 * THREE.MathUtils.smoothstep(u, 0.88, 1)); // las quillas del pedúnculo

function texAtun() {
  const W = 1024; const H = 512; const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  // alrededor (v): 0 = flanco de este lado · 0.25 = dorso · 0.5 = otro flanco · 0.75 = vientre
  const gr = x.createLinearGradient(0, 0, 0, H);
  [[0, '#B4BECA'], [0.06, '#8796AC'], [0.1, '#2C4670'], [0.14, '#16264A'], [0.19, '#0A1329'], [0.31, '#0A1329'], [0.36, '#16264A'], [0.4, '#2C4670'], [0.44, '#8796AC'], [0.5, '#B4BECA'], [0.6, '#CDD4DC'], [0.75, '#DCE1E6'], [0.9, '#CDD4DC'], [1, '#B4BECA']].forEach(([o, col]) => gr.addColorStop(o, col));
  x.fillStyle = gr; x.fillRect(0, 0, W, H);
  // franja tornasol azul eléctrico donde el dorso se vuelve flanco
  [[0.1, 0.022], [0.4, 0.022]].forEach(([v, a]) => { const g2 = x.createLinearGradient(0, (v - a) * H, 0, (v + a) * H); g2.addColorStop(0, 'rgba(70,120,200,0)'); g2.addColorStop(0.5, 'rgba(80,140,225,0.6)'); g2.addColorStop(1, 'rgba(70,120,200,0)'); x.fillStyle = g2; x.fillRect(0, (v - a) * H, W, a * 2 * H); });
  const r = azar(311);
  // filas transversales de puntos y rayitas plateadas en la parte baja del flanco
  for (let u = 0.3; u < 0.86; u += 0.021) {
    [[0.52, 0.68], [0.82, 0.98]].forEach(([v0, v1]) => {
      for (let v = v0; v < v1; v += 0.012) { if (r() < 0.25) continue; x.fillStyle = `rgba(236,242,248,${0.25 + r() * 0.35})`; x.beginPath(); x.ellipse((u + (r() - 0.5) * 0.004) * W, v * H, 1.6, r() < 0.4 ? 4 : 1.8, 0, 0, Math.PI * 2); x.fill(); }
    });
  }
  // línea lateral, cabeza más oscura, opérculo y boca
  x.strokeStyle = 'rgba(20,30,50,0.35)'; x.lineWidth = 1.5; [0.04, 0.46].forEach((v) => { x.beginPath(); x.moveTo(0.22 * W, v * H); x.bezierCurveTo(0.45 * W, (v + (v < 0.25 ? 0.02 : -0.02)) * H, 0.7 * W, (v + (v < 0.25 ? 0.05 : -0.05)) * H, 0.95 * W, (v + (v < 0.25 ? 0.01 : -0.01)) * H); x.stroke(); });
  const gc = x.createLinearGradient(0, 0, 0.22 * W, 0); gc.addColorStop(0, 'rgba(10,16,30,0.45)'); gc.addColorStop(1, 'rgba(10,16,30,0)'); x.fillStyle = gc; x.fillRect(0, 0, 0.22 * W, H);
  x.strokeStyle = 'rgba(12,18,34,0.75)'; x.lineWidth = 4;
  [[0, 0.24], [0.26, 0.5], [0.5, 0.74], [0.76, 1]].forEach(([v0, v1]) => { x.beginPath(); x.moveTo(0.175 * W, v0 * H); x.quadraticCurveTo(0.215 * W, ((v0 + v1) / 2) * H, 0.175 * W, v1 * H); x.stroke(); });
  x.strokeStyle = 'rgba(200,210,225,0.35)'; x.lineWidth = 2; [[0, 0.24], [0.76, 1]].forEach(([v0, v1]) => { x.beginPath(); x.moveTo(0.183 * W, v0 * H); x.quadraticCurveTo(0.223 * W, ((v0 + v1) / 2) * H, 0.183 * W, v1 * H); x.stroke(); });
  x.strokeStyle = 'rgba(8,10,18,0.9)'; x.lineWidth = 3; [0.965, 0.535].forEach((v) => { x.beginPath(); x.moveTo(0, v * H); x.lineTo(0.075 * W, (v + (v > 0.75 ? -0.035 : 0.035)) * H); x.stroke(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// carne de atún: rojo con las vetas de grasa en "W" (miótomos); `grasa` 0 akami → 1 otoro
function texLomo(grasa) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
  const base = new THREE.Color('#7A0F20').lerp(new THREE.Color('#D07C80'), grasa * 0.7);
  x.fillStyle = `#${base.getHexString()}`; x.fillRect(0, 0, 512, 256);
  const r = azar(90 + Math.round(grasa * 10));
  for (let i = -2; i < 26; i += 1) {
    const x0 = i * 22 + r() * 6; x.strokeStyle = `rgba(255,${225 + grasa * 20},${225 + grasa * 20},${0.12 + grasa * 0.45})`; x.lineWidth = 1.5 + grasa * 5;
    x.beginPath(); x.moveTo(x0, 0); x.quadraticCurveTo(x0 + 26, 64, x0, 128); x.quadraticCurveTo(x0 + 26, 192, x0, 256); x.stroke();
  }
  for (let i = 0; i < 400; i += 1) { x.fillStyle = `rgba(40,0,8,${r() * 0.12})`; x.fillRect(r() * 512, r() * 256, 2, 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}

function aletaHoz(pts, mat, grosor = 0.006) {
  const sh = new THREE.Shape(); sh.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i += 1) { const [a, b, ca, cb] = pts[i]; if (ca !== undefined) sh.quadraticCurveTo(ca, cb, a, b); else sh.lineTo(a, b); }
  const geo = new THREE.ExtrudeGeometry(sh, { depth: grosor, bevelEnabled: true, bevelSize: grosor * 0.5, bevelThickness: grosor * 0.5, bevelSegments: 1, curveSegments: 14 });
  geo.translate(0, 0, -grosor / 2); return new THREE.Mesh(geo, mat);
}

function atun() {
  const g = new THREE.Group(); const pez = new THREE.Group(); g.add(pez);
  // cuerpo por secciones: x a lo largo (hocico en -x), y dorso, z flanco
  const NU = 90; const NA = 56; const pos = []; const uv = []; const idx = [];
  for (let i = 0; i <= NU; i += 1) {
    const u = i / NU; const H = altoAtun(u); const Wd = anchoAtun(u); const cy = 0.012 * Math.sin(u * Math.PI) - 0.01 * (1 - u) * (1 - u);
    for (let j = 0; j <= NA; j += 1) {
      const v = j / NA; const a = v * Math.PI * 2; const sa = Math.sin(a);
      pos.push(-LARGO_ATUN / 2 + u * LARGO_ATUN, cy + H * sa * (sa < 0 ? 0.93 : 1), Wd * Math.cos(a) * (1 - 0.08 * Math.abs(sa)));
      uv.push(u, v);
      if (i < NU && j < NA) { const k = i * (NA + 1) + j; idx.push(k, k + NA + 1, k + 1, k + 1, k + NA + 1, k + NA + 2); }
    }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const piel = new THREE.MeshPhysicalMaterial({ map: texAtun(), roughness: 0.42, metalness: 0.12, clearcoat: 0.55, clearcoatRoughness: 0.3, iridescence: 0.25, iridescenceIOR: 1.5, envMapIntensity: 0.35 });
  const cuerpo = new THREE.Mesh(geo, piel); pez.add(cuerpo);
  const xDe = (u) => -LARGO_ATUN / 2 + u * LARGO_ATUN;
  const aletaOsc = new THREE.MeshPhysicalMaterial({ color: '#0E1626', roughness: 0.35, metalness: 0.3, clearcoat: 0.6 });
  const aletaGris = new THREE.MeshPhysicalMaterial({ color: '#4A4E46', roughness: 0.4, metalness: 0.2, clearcoat: 0.4 });
  // cola en media luna (vertical), con su base dura
  const cola = aletaHoz([[0, 0.02], [0.34, 0.44, 0.1, 0.2], [0.3, 0.42], [0.12, 0.0, 0.16, 0.16], [0.3, -0.42, 0.16, -0.16], [0.34, -0.44], [0, -0.02, 0.1, -0.2]], aletaOsc, 0.008);
  cola.position.set(xDe(1) - 0.02, 0.01, 0); pez.add(cola);
  // segunda dorsal y anal (hoz, gris amarillento) y primera dorsal plegada
  const dors2 = aletaHoz([[0, 0], [0.04, 0.2, -0.02, 0.12], [0.1, 0.16], [0.12, 0, 0.06, 0.06]], aletaGris, 0.005); dors2.position.set(xDe(0.56), altoAtun(0.56) * 0.92, 0); pez.add(dors2);
  const anal = dors2.clone(); anal.scale.y = -0.9; anal.position.set(xDe(0.6), -altoAtun(0.6) * 0.86, 0); pez.add(anal);
  const dors1 = aletaHoz([[0, 0], [0.04, 0.05], [0.3, 0.012, 0.18, 0.05], [0.3, 0]], aletaOsc, 0.004); dors1.position.set(xDe(0.27), altoAtun(0.27) * 0.97, 0); pez.add(dors1);
  // pectoral larga, recostada sobre el flanco de arriba
  const pect = aletaHoz([[0, 0.02], [0.5, -0.03, 0.22, 0.05], [0.47, -0.05], [0, -0.03, 0.2, -0.02]], aletaOsc, 0.005);
  pect.position.set(xDe(0.22), 0.0, anchoAtun(0.24) * 0.98); pect.rotation.set(0, -0.12, -0.08); pez.add(pect);
  const pelv = aletaHoz([[0, 0], [0.12, -0.03], [0.02, -0.02]], aletaOsc, 0.004); pelv.position.set(xDe(0.26), -altoAtun(0.26) * 0.9, 0.02); pez.add(pelv);
  // pínulas: amarillas con punta negra
  const amarillo = new THREE.MeshPhysicalMaterial({ color: '#F0C232', roughness: 0.4, clearcoat: 0.5, emissive: '#3A2A00' });
  const punta = new THREE.MeshStandardMaterial({ color: '#0B0E14', roughness: 0.5 });
  for (let i = 0; i < 9; i += 1) {
    const u = 0.68 + i * 0.033; const h = altoAtun(u); const tam = 0.045 - i * 0.002;
    [1, -1].forEach((s) => {
      if (s < 0 && i > 7) return;
      const f = aletaHoz([[0, 0], [tam * 0.5, tam], [tam * 1.1, tam * 0.9], [tam * 0.9, 0]], amarillo, 0.003); f.position.set(xDe(u), s * h * 0.96, 0); f.scale.y = s; pez.add(f);
      const pt = new THREE.Mesh(new THREE.SphereGeometry(tam * 0.16, 6, 4), punta); pt.position.set(xDe(u) + tam * 1.05, s * (h * 0.96 + tam * 0.92), 0); pez.add(pt);
    });
  }
  // quillas del pedúnculo
  [1, -1].forEach((s) => { const q = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8), aletaOsc); q.scale.set(0.09, 0.012, 0.02); q.position.set(xDe(0.95), 0.005, s * anchoAtun(0.95) * 0.95); pez.add(q); });
  // ojos: negro brillante con aro plateado
  const ojoM = new THREE.MeshPhysicalMaterial({ color: '#020306', roughness: 0.02, clearcoat: 1, metalness: 0.2 });
  const aroM = new THREE.MeshStandardMaterial({ color: '#C8CDD4', metalness: 0.9, roughness: 0.25 });
  [1, -1].forEach((s) => {
    const z = anchoAtun(0.085) * 0.86 * s;
    const ojo = new THREE.Mesh(new THREE.SphereGeometry(0.026, 20, 14), ojoM); ojo.scale.z = 0.55; ojo.position.set(xDe(0.085), 0.028, z); pez.add(ojo);
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.029, 0.006, 8, 28), aroM); aro.position.copy(ojo.position); aro.rotation.y = Math.PI / 2 - s * 0.35; aro.rotation.x = Math.PI / 2; aro.rotation.set(0, s > 0 ? 0.3 : -0.3, 0); pez.add(aro);
  });
  // acostado de lado: el flanco +z mira al techo, el dorso hacia el fondo
  pez.rotation.x = -Math.PI / 2; pez.position.y = anchoAtun(0.34) * 0.92;

  // ── los cortes: lomos en una charola negra y un plato con sashimi en abanico ──
  const charola = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.02, 0.3), new THREE.MeshStandardMaterial({ color: '#121212', roughness: 0.35, metalness: 0.2 })); charola.position.set(0.32, 0.01, 0.44); g.add(charola);
  const corte = new THREE.Shape(); corte.moveTo(-0.07, 0); corte.lineTo(0.07, 0); corte.quadraticCurveTo(0.065, 0.07, 0, 0.085); corte.quadraticCurveTo(-0.065, 0.07, -0.07, 0);
  const lomos = []; const rebanadas = [];
  [[0.06, 0.26, 0.05], [0.34, 0.24, 0.45], [0.6, 0.2, 0.95]].forEach(([x, l, grasa]) => {
    const tx = texLomo(grasa); tx.repeat.set(2.5, 2.5);
    const m = new THREE.MeshPhysicalMaterial({ map: tx, roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.35, sheen: 0.4, sheenColor: '#FFD0D0' });
    const geo2 = new THREE.ExtrudeGeometry(corte, { depth: l, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 3, curveSegments: 12 });
    geo2.translate(0, 0, -l / 2); geo2.rotateY(Math.PI / 2);
    const lomo = new THREE.Mesh(geo2, m); lomo.position.set(x, 0.022, 0.44); g.add(lomo); lomos.push(lomo);
  });
  const plato = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.025, 48), new THREE.MeshPhysicalMaterial({ color: '#E9E4DA', roughness: 0.25, clearcoat: 0.7 })); plato.position.set(-0.5, 0.012, 0.42); g.add(plato);
  // sashimi: rebanadas delgadas con orilla redonda, de los tres cortes, encimadas
  // como tejas sobre una hoja de shiso, con daikon rallado y wasabi
  const rebF = new THREE.Shape(); const RW = 0.055; const RH = 0.021; const RR = 0.012;
  rebF.moveTo(-RW + RR, -RH); rebF.lineTo(RW - RR, -RH); rebF.quadraticCurveTo(RW, -RH, RW, -RH + RR); rebF.lineTo(RW, RH - RR); rebF.quadraticCurveTo(RW, RH, RW - RR, RH);
  rebF.lineTo(-RW + RR, RH); rebF.quadraticCurveTo(-RW, RH, -RW, RH - RR); rebF.lineTo(-RW, -RH + RR); rebF.quadraticCurveTo(-RW, -RH, -RW + RR, -RH);
  const rebG = new THREE.ExtrudeGeometry(rebF, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 3, curveSegments: 6 });
  rebG.rotateX(-Math.PI / 2); rebG.center();
  const matsS = [0.05, 0.45, 0.95].map((gr) => { const t = texLomo(gr); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 8); return new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.25, sheen: 0.3 }); });
  const shiso = new THREE.Mesh(new THREE.CircleGeometry(0.075, 24), new THREE.MeshStandardMaterial({ color: '#3F7A2C', roughness: 0.55, side: THREE.DoubleSide }));
  shiso.scale.set(1.5, 0.8, 1); shiso.rotation.set(-Math.PI / 2, 0, 0.5); shiso.position.set(-0.49, 0.0255, 0.43); g.add(shiso); rebanadas.push(shiso);
  [0, 0, 0, 1, 1, 2, 2].forEach((k, i) => {
    const reb = new THREE.Mesh(rebG, matsS[k]);
    reb.position.set(-0.56 + i * 0.022, 0.031 + i * 0.0012, 0.47 - i * 0.016); reb.rotation.set(0, 0.55, -0.38); g.add(reb); rebanadas.push(reb);
  });
  const daikon = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 10), new THREE.MeshStandardMaterial({ color: '#F3F1EA', roughness: 0.95 }));
  daikon.scale.set(1, 0.55, 0.8); daikon.position.set(-0.4, 0.035, 0.33); g.add(daikon); rebanadas.push(daikon);
  const wasabi = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 8), new THREE.MeshStandardMaterial({ color: '#8DB04A', roughness: 0.8 })); wasabi.scale.y = 0.6; wasabi.position.set(-0.58, 0.034, 0.36); g.add(wasabi); rebanadas.push(wasabi);
  // cuchillo largo de ronqueo: hoja afilada en punta, virola y mango de madera
  const hojaF = new THREE.Shape(); hojaF.moveTo(0, -0.022); hojaF.lineTo(0.62, -0.01); hojaF.quadraticCurveTo(0.7, 0.0, 0.72, 0.02); hojaF.lineTo(0, 0.022);
  const cuchillo = new THREE.Group();
  const hoja = new THREE.Mesh(new THREE.ExtrudeGeometry(hojaF, { depth: 0.002, bevelEnabled: false }), new THREE.MeshPhysicalMaterial({ color: '#F1F3F5', metalness: 0.7, roughness: 0.2, clearcoat: 0.6, emissive: '#5A6068', emissiveIntensity: 0.35, side: THREE.DoubleSide }));
  hoja.position.z = -0.001; cuchillo.add(hoja);
  const mango = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.22, 12), new THREE.MeshStandardMaterial({ color: '#3B2416', roughness: 0.55 })); mango.rotation.z = Math.PI / 2; mango.position.set(-0.11, 0, 0); cuchillo.add(mango);
  cuchillo.position.set(-0.12, 0.02, -0.36); cuchillo.rotation.set(-Math.PI / 2, 0, -0.1); g.add(cuchillo);
  g.userData.ronqueo = { pez, cuerpo, lomos, rebanadas, cuchillo };
  return g;
}

// la estación de atrás: cazuelas de barro bruñido (oscuro, no naranja), molcajete y hierbas
function cazuela(i) {
  const g = new THREE.Group();
  const perfil = [[0, 0], [0.13, 0], [0.2, 0.025], [0.235, 0.07], [0.24, 0.1], [0.25, 0.115], [0.24, 0.12]].map(([a, b]) => new THREE.Vector2(a, b));
  const barro = new THREE.MeshPhysicalMaterial({ color: ['#5B2C1B', '#4A2418', '#653220'][i % 3], roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.5, side: THREE.DoubleSide });
  g.add(new THREE.Mesh(new THREE.LatheGeometry(perfil, 48), barro));
  const guiso = new THREE.Mesh(new THREE.CircleGeometry(0.225, 40), new THREE.MeshPhysicalMaterial({ color: ['#5E1A0E', '#7A4A16', '#2F3A14'][i % 3], roughness: 0.3, clearcoat: 0.6 })); guiso.rotation.x = -Math.PI / 2; guiso.position.y = 0.095; g.add(guiso);
  [-1, 1].forEach((s) => { const a = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.01, 8, 16, Math.PI), barro); a.position.set(s * 0.25, 0.1, 0); a.rotation.y = s > 0 ? -Math.PI / 2 : Math.PI / 2; g.add(a); });
  return g;
}
function molcajete() {
  const g = new THREE.Group(); const piedra = new THREE.MeshStandardMaterial({ color: '#2E2C2B', roughness: 0.95 });
  const perfil = [[0, 0.03], [0.1, 0.03], [0.13, 0.07], [0.14, 0.13], [0.12, 0.15], [0.09, 0.1], [0, 0.08]].map(([a, b]) => new THREE.Vector2(a, b));
  g.add(new THREE.Mesh(new THREE.LatheGeometry(perfil, 24), piedra));
  [0, 2.1, 4.2].forEach((a) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.04, 8), piedra); p.position.set(Math.cos(a) * 0.07, 0.015, Math.sin(a) * 0.07); g.add(p); });
  const salsa = new THREE.Mesh(new THREE.CircleGeometry(0.1, 24), new THREE.MeshPhysicalMaterial({ color: '#3F5A1E', roughness: 0.4, clearcoat: 0.4 })); salsa.rotation.x = -Math.PI / 2; salsa.position.y = 0.12; g.add(salsa);
  const mano = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.08, 4, 8), piedra); mano.position.set(0.05, 0.17, 0); mano.rotation.z = 0.7; g.add(mano);
  return g;
}
// planta grande en maceta de barro: hojas largas que se arquean (como las de su terraza)
function planta(semilla = 1, alto = 1.5) {
  const g = new THREE.Group(); const r = azar(semilla);
  const barro = new THREE.MeshStandardMaterial({ color: r() < 0.5 ? '#8A4A2E' : '#2B2420', roughness: 0.85 });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.25, 0.62, 28), barro); m.position.y = 0.31; g.add(m);
  const borde = new THREE.Mesh(new THREE.TorusGeometry(0.335, 0.025, 8, 28), barro); borde.rotation.x = Math.PI / 2; borde.position.y = 0.62; g.add(borde);
  const tierra = new THREE.Mesh(new THREE.CircleGeometry(0.31, 24), new THREE.MeshStandardMaterial({ color: '#1A1410', roughness: 1 })); tierra.rotation.x = -Math.PI / 2; tierra.position.y = 0.6; g.add(tierra);
  const tonos = ['#2F4A2A', '#3A5A30', '#28402A', '#4A6A36'];
  const n = 14 + Math.floor(r() * 8); const S = 12;
  for (let i = 0; i < n; i += 1) {
    const az = (i / n) * Math.PI * 2 + r() * 0.5; const L = alto * (0.55 + r() * 0.5); const caida = 0.35 + r() * 0.5; const w0 = 0.06 + r() * 0.05;
    const pos = []; const idx = [];
    for (let k = 0; k <= S; k += 1) {
      const t = k / S; const rad = L * t * (0.35 + caida * 0.55); const y = 0.6 + L * (Math.sin(t * Math.PI * 0.55) * (1 - caida * 0.5) - t * t * caida * 0.35);
      const cxp = Math.cos(az) * rad; const czp = Math.sin(az) * rad; const w = w0 * Math.sin(Math.PI * Math.min(1, t * 1.05 + 0.02)) ** 0.7;
      const px = -Math.sin(az) * w; const pz = Math.cos(az) * w;
      pos.push(cxp + px, y, czp + pz, cxp - px, y + w * 0.3, czp - pz);
      if (k) { const b = (k - 1) * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: tonos[Math.floor(r() * tonos.length)], roughness: 0.6, side: THREE.DoubleSide })));
  }
  return g;
}

function maceta(semilla) {
  const g = new THREE.Group(); const r = azar(semilla);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.11, 16), new THREE.MeshStandardMaterial({ color: '#6A3A26', roughness: 0.9 })); m.position.y = 0.055; g.add(m);
  const hoja = new THREE.MeshStandardMaterial({ color: '#3F6A2A', roughness: 0.7 });
  const hojas = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 6, 4), hoja, 26); const o = new THREE.Object3D();
  for (let i = 0; i < 26; i += 1) { o.position.set((r() - 0.5) * 0.12, 0.13 + r() * 0.13, (r() - 0.5) * 0.12); o.scale.set(0.6 + r() * 0.5, 0.3 + r() * 0.2, 1); o.rotation.set(r() * 3, r() * 3, r() * 3); o.updateMatrix(); hojas.setMatrixAt(i, o.matrix); }
  g.add(hojas); return g;
}

// piso de MOSAICO DE PASTA (el de las casonas de Puebla) en tonos quemados:
// flor de cuatro pétalos por pieza, junta fina y un poco de desgaste
function texMosaico() {
  const N = 4; const P = 256; const c = document.createElement('canvas'); c.width = N * P; c.height = N * P; const x = c.getContext('2d');
  const r = azar(1907);
  for (let i = 0; i < N; i += 1) for (let j = 0; j < N; j += 1) {
    const ox = i * P; const oy = j * P; const k = 0.9 + r() * 0.2;
    const tono = (h) => { const cc = new THREE.Color(h).multiplyScalar(k); return `#${cc.getHexString()}`; };
    x.fillStyle = tono('#2E241F'); x.fillRect(ox, oy, P, P);
    x.save(); x.translate(ox + P / 2, oy + P / 2);
    x.fillStyle = tono('#41322A'); for (let a = 0; a < 4; a += 1) { x.rotate(Math.PI / 2); x.beginPath(); x.ellipse(0, -P * 0.2, P * 0.09, P * 0.2, 0, 0, Math.PI * 2); x.fill(); }
    x.strokeStyle = tono('#56402F'); x.lineWidth = 3; x.beginPath(); x.arc(0, 0, P * 0.42, 0, Math.PI * 2); x.stroke();
    x.fillStyle = tono('#6A4A30'); x.beginPath(); x.arc(0, 0, P * 0.05, 0, Math.PI * 2); x.fill();
    x.fillStyle = tono('#382A23'); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { x.beginPath(); x.arc(a * P / 2, b * P / 2, P * 0.16, 0, Math.PI * 2); x.fill(); });
    x.restore();
    for (let q = 0; q < 160; q += 1) { x.fillStyle = `rgba(0,0,0,${r() * 0.12})`; x.fillRect(ox + r() * P, oy + r() * P, 2 + r() * 3, 2 + r() * 3); }
    x.fillStyle = '#0E0A08'; x.fillRect(ox, oy, P, 3); x.fillRect(ox, oy, 3, P); // junta
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; return t;
}
// tapete de lana (tejido de telar): franjas tierra con greca sencilla en las orillas
function texTapete() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 1024; const x = c.getContext('2d'); const r = azar(55);
  x.fillStyle = '#5A2A1C'; x.fillRect(0, 0, 256, 1024);
  for (let y = 0; y < 1024; y += 2) { x.fillStyle = `rgba(${r() < 0.5 ? '255,220,180' : '0,0,0'},${r() * 0.07})`; x.fillRect(0, y, 256, 1); }
  x.fillStyle = '#2A1410'; x.fillRect(0, 0, 22, 1024); x.fillRect(234, 0, 22, 1024);
  x.fillStyle = '#C9A06A'; x.fillRect(26, 0, 6, 1024); x.fillRect(224, 0, 6, 1024);
  x.fillStyle = '#C9A06A'; for (let y = 0; y < 1024; y += 64) { x.beginPath(); x.moveTo(128, y + 10); x.lineTo(150, y + 32); x.lineTo(128, y + 54); x.lineTo(106, y + 32); x.closePath(); x.fill(); x.fillStyle = '#5A2A1C'; x.beginPath(); x.moveTo(128, y + 22); x.lineTo(138, y + 32); x.lineTo(128, y + 42); x.lineTo(118, y + 32); x.closePath(); x.fill(); x.fillStyle = '#C9A06A'; }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// degradado vertical (luz que baja desde una tira)
function degradeVertical() {
  const c = document.createElement('canvas'); c.width = 4; c.height = 128; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 4, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// aplanado de cal (como chukum) para el muro del arco: tono tierra con llana
function texAplanado() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d'); const r = azar(733);
  x.fillStyle = '#6B4E3C'; x.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 1400; i += 1) { const l = 40 + r() * 140; x.fillStyle = r() < 0.5 ? `rgba(255,230,200,${r() * 0.018})` : `rgba(30,15,8,${r() * 0.022})`; x.beginPath(); x.ellipse(r() * 1024, r() * 1024, l, l * (0.15 + r() * 0.3), r() * Math.PI, 0, Math.PI * 2); x.fill(); }
  for (let i = 0; i < 9000; i += 1) { x.fillStyle = `rgba(${r() < 0.5 ? '255,240,220' : '20,10,5'},${r() * 0.05})`; x.fillRect(r() * 1024, r() * 1024, 1.2, 1.2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}

export function montarPabellon(contenedor, { alListo } = {}) {
  let atunG = null; // el grupo del atún (para el ronqueo interactivo)
  const cine = crearCine(contenedor, { grano: 0, vineta: 0.5, brillo: 1, rayas: 1 });
  const escena = new THREE.Scene();
  escena.background = new THREE.Color('#0D0A09');
  escena.fog = new THREE.Fog('#0D0A09', 18, 60);
  const pmrem = new THREE.PMREMGenerator(cine.renderer);
  escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; escena.environmentIntensity = 0.12;
  const camara = new THREE.PerspectiveCamera(38, 1, 0.1, 4000);
  let movil = false; let fovBase = 38;
  cine.alMedir((w, h) => { movil = w < h; camara.aspect = w / h; fovBase = movil ? 62 : 38; camara.fov = fovBase; camara.updateProjectionMatrix(); });

  // EL MUNDO DE AFUERA (la vista real desde La Noria): lo ven todas las salas
  const mundo = crearMundo(); escena.add(mundo.grupo);
  const tirasPretil = [];
  const soloEnNeon = []; // cables y barra de la luz negra: de lado se veían como un marco flotando
  const tablilla = new THREE.MeshStandardMaterial({ color: '#C9965C', roughness: 0.6, metalness: 0.1 });
  // ── SALA 0: la entrada ──
  // la entrada: un muro oscuro con una PUERTA DE TABLILLAS; al bajar giran,
  // se levantan del centro hacia afuera y detrás aparece la Estrella
  const PUERTA_Z = 7;
  const tablillas = [];
  {
    const muroE = new THREE.Shape(); muroE.moveTo(-11, 0); muroE.lineTo(11, 0); muroE.lineTo(11, 16); muroE.lineTo(-11, 16); muroE.lineTo(-11, 0);
    const hueco = new THREE.Path(); hueco.moveTo(-3.1, 0.01); hueco.lineTo(3.1, 0.01); hueco.lineTo(3.1, 6.3); hueco.lineTo(-3.1, 6.3); hueco.lineTo(-3.1, 0.01); muroE.holes.push(hueco);
    const muro = new THREE.Mesh(new THREE.ShapeGeometry(muroE), new THREE.MeshStandardMaterial({ color: '#1C1512', roughness: 0.95, side: THREE.DoubleSide })); muro.position.z = PUERTA_Z + 0.08; escena.add(muro); // de las dos caras: desde el aro se ve por dentro
    const madera = new THREE.MeshStandardMaterial({ color: '#6A4428', roughness: 0.5, metalness: 0.05 });
    for (let i = 0; i < 20; i += 1) {
      const x0 = -2.85 + i * 0.3; const mt = madera.clone(); mt.color.offsetHSL((Math.sin(i * 7.3) * 0.5) * 0.012, 0, (Math.sin(i * 3.1) * 0.5) * 0.08);
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.285, 6.3, 0.07), mt);
      t.position.set(x0, 3.15, PUERTA_Z); t.userData.x0 = x0; escena.add(t); tablillas.push(t);
    }
    // la rendija: luz cálida que se cuela por debajo de la puerta y se refleja en el piso
    const rendija = new THREE.Mesh(new THREE.PlaneGeometry(6, 0.5), new THREE.MeshBasicMaterial({ map: puntoSuave(), color: brillo('#FFB25C', 2.2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    rendija.rotation.x = -Math.PI / 2; rendija.position.set(0, 0.015, PUERTA_Z + 0.3); rendija.scale.set(1, 1.6, 1); escena.add(rendija);
    // marco de latón y dos apliques cálidos
    const laton = new THREE.MeshStandardMaterial({ color: '#B8894A', roughness: 0.3, metalness: 0.8 });
    [[-3.15, 3.15, 0.08, 6.4], [3.15, 3.15, 0.08, 6.4], [0, 6.35, 6.4, 0.08]].forEach(([x, y, w, h]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.12), laton); m.position.set(x, y, PUERTA_Z + 0.1); escena.add(m); });
    [-4.4, 4.4].forEach((x) => {
      const ap = new THREE.Sprite(new THREE.SpriteMaterial({ map: puntoSuave(), color: brillo('#FFC27A', 3), blending: THREE.AdditiveBlending, depthWrite: false })); ap.scale.set(0.35, 0.6, 1); ap.position.set(x, 3.3, PUERTA_Z + 0.25); escena.add(ap);
      const l = new THREE.PointLight('#FFB070', 6, 5, 1.6); l.position.set(x, 3.3, PUERTA_Z + 0.6); escena.add(l);
    });
  }
  const luzEntrada = new THREE.SpotLight('#FFD2A0', 90, 30, 0.42, 0.85, 1.3); luzEntrada.position.set(0, 10, PUERTA_Z + 7); luzEntrada.target.position.set(0, 2.6, PUERTA_Z); escena.add(luzEntrada, luzEntrada.target);

  const salas = [];
  const foco = (cx, color, k = 110) => {
    const s = new THREE.SpotLight(color, k, 30, 0.42, 0.9, 1.4); s.position.set(cx + 2, 11, 1.5); s.target.position.set(cx, 0, -4.5); // desde más adentro de la sala: si no, la orilla del cono era una mancha junto a la cámara escena.add(s, s.target);
    // luz rasante y baja hacia el frente: que el mosaico del piso se lea y no quede un hueco negro
    const r = new THREE.PointLight(color, 14, 15, 1.3); r.position.set(cx - 1, 4.6, -0.6); escena.add(r); // lejos del centro del aro: si no, las cinco se juntaban en manchas
    return s;
  };
  const focoChico = (x, z, color, k = 14) => { const s = new THREE.SpotLight(color, k, 7, 0.5, 0.8, 1.5); s.position.set(x + 0.6, 3.2, z + 1.6); s.target.position.set(x, 1.2, z); escena.add(s, s.target); return s; };

  // 1 · El mirador: un muro con un arco y, del otro lado, SU terraza viendo la Estrella
  const estrella = mundo.estrella;
  {
    const cx = PASO;
    const muro = new THREE.Shape(); muro.moveTo(-13, 0); muro.lineTo(13, 0); muro.lineTo(13, 14); muro.lineTo(-13, 14); muro.lineTo(-13, 0);
    const arco = new THREE.Path(); arco.moveTo(-3.6, 0.01); arco.lineTo(3.6, 0.01); arco.lineTo(3.6, 4.4); arco.absarc(0, 4.4, 3.6, 0, Math.PI, false); arco.lineTo(-3.6, 0.01); muro.holes.push(arco);
    // muro con GROSOR (el arco tiene canto que agarra la luz) y aplanado de cal
    const tAp = texAplanado(); tAp.repeat.set(0.12, 0.12);
    const pared = new THREE.Mesh(new THREE.ExtrudeGeometry(muro, { depth: 0.55, bevelEnabled: false, curveSegments: 48 }), new THREE.MeshStandardMaterial({ map: tAp, color: '#D9C2B0', roughness: 0.92 }));
    pared.position.set(cx, 0, -6.55); escena.add(pared);
    const luzMuro = new THREE.PointLight('#FFB070', 34, 16, 1.4); luzMuro.position.set(cx - 3, 4, -1); escena.add(luzMuro);
    const rasante = new THREE.PointLight('#FFB880', 14, 15, 1.3); rasante.position.set(cx - 1, 3.4, 0.6); escena.add(rasante);
    // tapete que lleva la mirada al arco y farolitos de papel a los lados
    const tapete = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 12), new THREE.MeshStandardMaterial({ map: texTapete(), roughness: 0.95 })); tapete.rotation.x = -Math.PI / 2; tapete.position.set(cx, 0.006, 0.2); escena.add(tapete);
    [-1, 1].forEach((lado) => [0.6, -2.2, -4.8].forEach((z) => { // sin el par de enfrente: pegados a la cámara eran manchas
      const fa = new THREE.Group();
      const caja = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, 0.22), new THREE.MeshStandardMaterial({ color: '#F2D3A2', emissive: '#FF9F4A', emissiveIntensity: 0.5, roughness: 0.9 })); caja.position.y = 0.17; fa.add(caja);
      const tapa = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 0.26), new THREE.MeshStandardMaterial({ color: '#1A120D' })); tapa.position.y = 0.355; fa.add(tapa);
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: puntoSuave(), color: brillo('#FFA860', 0.18), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); halo.scale.set(0.55, 0.55, 1); halo.position.y = 0.2; fa.add(halo);
      fa.position.set(cx + lado * 1.75, 0, z); escena.add(fa);
    }));
    // marco de latón completo (como el de la puerta de entrada): jambas y medio punto
    const laton = new THREE.MeshPhysicalMaterial({ color: '#B8894A', roughness: 0.28, metalness: 0.85, clearcoat: 0.3 });
    const R0 = 3.6; const R1 = 3.74;
    const aro = new THREE.Shape(); aro.moveTo(-R1, 0); aro.lineTo(-R1, 4.4); aro.absarc(0, 4.4, R1, Math.PI, 0, true); aro.lineTo(R1, 0); aro.lineTo(R0, 0); aro.lineTo(R0, 4.4); aro.absarc(0, 4.4, R0, 0, Math.PI, false); aro.lineTo(-R0, 0);
    const marco = new THREE.Mesh(new THREE.ExtrudeGeometry(aro, { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 64 }), laton); marco.position.set(cx, 0, -6.0); escena.add(marco);
    // apliques de latón a los lados del arco
    [-5.4, 5.4].forEach((x) => {
      const placa = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 24), laton); placa.rotation.x = Math.PI / 2; placa.position.set(cx + x, 3.3, -5.98); escena.add(placa);
      const pantalla = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.12, 0.32, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#F3D7AE', emissive: '#FFB062', emissiveIntensity: 0.9, side: THREE.DoubleSide })); pantalla.position.set(cx + x, 3.36, -5.82); escena.add(pantalla);
      const brillo1 = new THREE.Sprite(new THREE.SpriteMaterial({ map: puntoSuave(), color: brillo('#FFB878', 0.45), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); brillo1.scale.set(0.7, 1.0, 1); brillo1.position.set(cx + x, 3.4, -5.94); escena.add(brillo1);
      const l = new THREE.PointLight('#FFB070', 5, 4.5, 1.6); l.position.set(cx + x, 3.3, -5.4); escena.add(l);
    });
    // la terraza del otro lado: piso, muro bajo de corazones pintados, magueyes, pizarrón, focos
    const pisoT = new THREE.Mesh(new THREE.PlaneGeometry(14, 5), new THREE.MeshStandardMaterial({ color: '#2A211C', roughness: 0.8 })); pisoT.rotation.x = -Math.PI / 2; pisoT.position.set(cx, 0.01, -8.2); escena.add(pisoT);
    const tm = texMuroCorazones();
    const liso = new THREE.MeshStandardMaterial({ color: '#E8DCC6' }); const pintado = new THREE.MeshStandardMaterial({ map: tm, roughness: 0.9 });
    const murito = new THREE.Mesh(new THREE.BoxGeometry(11, 0.95, 0.32), [liso, liso, liso, liso, pintado, pintado]);
    murito.position.set(cx, 0.475, -9.6); escena.add(murito);
    [[-4.3, 1], [-3.5, 2], [3.9, 3], [4.6, 4]].forEach(([x, sem]) => { const m = maguey(sem); m.position.set(cx + x, 0, -9.05); m.scale.setScalar(sem % 2 ? 1.15 : 0.9); escena.add(m); });
    const piz = new THREE.Group(); const tp = texPizarron();
    const tabla = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.9, 0.03), [tablilla, tablilla, tablilla, tablilla, new THREE.MeshStandardMaterial({ map: tp, roughness: 1, emissive: '#ffffff', emissiveMap: tp, emissiveIntensity: 0.08 }), tablilla]);
    tabla.position.y = 1.15; tabla.rotation.x = -0.1; piz.add(tabla);
    [-0.3, 0.3].forEach((px) => { const pt = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.6, 0.035), tablilla); pt.position.set(px, 0.78, 0.05); piz.add(pt); });
    piz.position.set(cx - 2.6, 0, -8.2); piz.rotation.y = 0.35; escena.add(piz);
    escena.add(serieFocos(new THREE.Vector3(cx - 5, 3.3, -7.2), new THREE.Vector3(cx + 5, 3.1, -9.4), { n: 22, comba: 0.5, k: 2.4, tam: 0.12 }));
    escena.add(serieFocos(new THREE.Vector3(cx - 5, 3.0, -9.4), new THREE.Vector3(cx + 5, 3.4, -7.4), { n: 22, comba: 0.6, k: 2.4, tam: 0.12 }));
    const calida = new THREE.PointLight('#FFB070', 14, 9, 1.4); calida.position.set(cx, 2.6, -7.6); escena.add(calida);
    [[-1.9, 'copa', 170], [-1.1, 'pie', 171], [1.6, 'copa', 172], [2.3, 'pie', 173]].forEach(([x, t, sem]) => { const f = figura(t, sem, 1.68, '#0A0708', { borde: '#FFCB96', lado: x < 0 ? -1 : 1 }); f.position.set(cx + x, 0, -9.1); f.rotation.y = Math.PI; escena.add(f); });
    salas.push(cx);
  }

  // 2 · Noche de Arte (+ TU bastidor en blanco al frente)
  let lienzoArte = null; let lienzoNeon = null;
  {
    const cx = PASO * 2; foco(cx, '#FFC890');
    [[-3, -4.4, 0.3, 'sentada'], [-1, -5, 0.1, 'pie'], [1.2, -5, -0.1, 'pie'], [3.2, -4.3, -0.3, 'sentada']].forEach(([x, z, ry, t], i) => {
      const c = caballete({ capas: 1 + (i % 3), semilla: 2412 + i }); c.position.set(cx + x, 0, z); c.rotation.y = ry; escena.add(c);
      const f = figura(t, 60 + i, 1.7, '#140E0B', { borde: '#FFD2A0', lado: x < 0 ? 1 : -1 }); f.position.set(cx + x - 0.5, 0, z + 0.9); escena.add(f);
    });
    lienzoArte = bastidor(false); lienzoArte.grupo.position.set(cx + 2.6, 0, -1.3); lienzoArte.grupo.rotation.y = -0.45; escena.add(lienzoArte.grupo); focoChico(cx + 2.6, -1.3, '#FFE2BC', 2.6);
    salas.push(cx);
  }
  // 3 · Noche Neón
  // Al entrar SE APAGA LA LUZ DE VERDAD (parpadeo, chasquido): se apagan las
  // luces cálidas del pabellón y casi toda la ciudad, la Estrella se pone neón,
  // y lo único que queda es la luz negra: obras, letrero, manchas en el piso,
  // polvo flotando y la tira del pretil.
  const uvs = []; const emisivosNeon = []; const soloNeon = []; const polvo = { pts: null, base: null };
  {
    const cx = PASO * 3; const s = foco(cx, '#7A3CFF', 90); s.userData.uv = true; uvs.push(s);
    for (let i = 0; i < 5; i += 1) {
      const c = caballete({ capas: 2 + (i % 2), neon: true, semilla: 2412 + i }); c.position.set(cx - 4 + i * 2, 0, -4.6 + Math.sin(i) * 0.5); c.rotation.y = (2 - i) * 0.12; escena.add(c);
      c.traverse((o) => { [o.material].flat().forEach((m) => { if (m?.emissiveIntensity > 0.5) { m.userData.e0 = m.emissiveIntensity; emisivosNeon.push(m); } }); });
      const f = figura(i % 2 ? 'pie' : 'copa', 80 + i, 1.7, '#0A0612', { borde: '#B99CFF', lado: i % 2 ? 1 : -1 }); f.position.set(cx - 4.5 + i * 2, 0, -3.7); escena.add(f);
    }
    lienzoNeon = bastidor(true); lienzoNeon.grupo.position.set(cx + 2.6, 0, -1.3); lienzoNeon.grupo.rotation.y = -0.45; escena.add(lienzoNeon.grupo);
    focoChico(cx + 2.6, -1.3, '#8A4CFF', 10).userData.uv = true;
    const telaN = lienzoNeon.tela.material[4]; telaN.userData.e0 = telaN.emissiveIntensity; emisivosNeon.push(telaN);
    const aditivo = (map, color = '#ffffff', k = 1) => new THREE.MeshBasicMaterial({ map, color: brillo(color, k), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    // manchas fluorescentes en el piso (salpicaduras y huellas de los que pintan)
    {
      const c = document.createElement('canvas'); c.width = 512; c.height = 320; const x = c.getContext('2d');
      const gr = x.createRadialGradient(256, 160, 6, 256, 160, 156); gr.addColorStop(0, 'rgba(140,90,255,0.55)'); gr.addColorStop(0.5, 'rgba(90,50,200,0.18)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = gr; x.fillRect(0, 0, 512, 320);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(12, 7.5), aditivo(t, '#ffffff', 0.6)); m.rotation.x = -Math.PI / 2; m.position.set(cx, 0.012, -5.2); escena.add(m); soloNeon.push(m.material);
    }
    // tira de luz negra en el pretil
    { const m = new THREE.Mesh(new THREE.BoxGeometry(21, 0.07, 0.07), aditivo(null, '#8E6BFF', 0.7)); m.position.set(cx, 1.08, -10.85); escena.add(m); soloNeon.push(m.material); }
    // polvo fluorescente flotando
    {
      const n = 110; const pp = new Float32Array(n * 3); const pc = new Float32Array(n * 3); const cc = new THREE.Color();
      for (let i = 0; i < n; i += 1) { pp.set([cx + (Math.random() - 0.5) * 12, Math.random() * 5.5, -8 + Math.random() * 10], i * 3); cc.set('#CDB8FF').multiplyScalar(0.7 + Math.random() * 0.6); pc.set([cc.r, cc.g, cc.b], i * 3); }
      const mat = new THREE.PointsMaterial({ size: 0.035, map: puntoSuave(), vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
      polvo.pts = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pp, 3)).setAttribute('color', new THREE.BufferAttribute(pc, 3)), mat);
      polvo.base = pp.slice(); escena.add(polvo.pts); soloNeon.push(mat);
    }
    const barra = new THREE.Mesh(new THREE.BoxGeometry(9, 0.035, 0.035), new THREE.MeshBasicMaterial({ color: brillo('#A88BFF', 3) })); barra.position.set(cx, 6.5, -1); escena.add(barra); soloEnNeon.push(barra);
    salas.push(cx);
  }
  // 4 · Taller gastrocultural (tarde) con vapor de las ollas
  const vapor = [];
  {
    const cx = PASO * 4; foco(cx, '#FFE0B0', 130);
    // la barra de atrás: madera oscura con cazuelas, molcajete y hierbas (como en sus fotos del taller)
    const madera = new THREE.MeshStandardMaterial({ color: '#4A3022', roughness: 0.62 });
    const mesa = new THREE.Mesh(new THREE.BoxGeometry(7, 0.08, 1.2), madera); mesa.position.set(cx, 0.92, -4.4); escena.add(mesa);
    const frente = new THREE.Mesh(new THREE.BoxGeometry(7, 0.86, 0.04), new THREE.MeshStandardMaterial({ color: '#2C1C14', roughness: 0.8 })); frente.position.set(cx, 0.45, -3.82); escena.add(frente);
    const texVapor = puntoSuave();
    [-2.6, -0.9, 0.9, 2.6].forEach((x, i) => {
      const ox = cx + x; const oz = -4.45;
      const anafre = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.05, 24), new THREE.MeshStandardMaterial({ color: '#16120F', roughness: 0.5, metalness: 0.4 })); anafre.position.set(ox, 0.985, oz); escena.add(anafre);
      const brasa = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.17, 32), new THREE.MeshBasicMaterial({ color: brillo('#FF6A1F', 0.9) })); brasa.rotation.x = -Math.PI / 2; brasa.position.set(ox, 0.96, oz + 0.001); escena.add(brasa);
      const caz = cazuela(i); caz.position.set(ox, 1.01, oz); escena.add(caz);
      for (let k = 0; k < 3; k += 1) { const v = new THREE.Sprite(new THREE.SpriteMaterial({ map: texVapor, color: '#FFF3E2', transparent: true, opacity: 0, depthWrite: false })); v.userData = { ox, oz, y0: 1.12, fase: k / 3 + i * 0.21 }; escena.add(v); vapor.push(v); }
    });
    const mol = molcajete(); mol.position.set(cx - 1.75, 0.96, -4.25); escena.add(mol);
    [[-0.1, 31], [0.05, 32], [1.75, 33], [3.25, 34]].forEach(([x, sem]) => { const mc = maceta(sem); mc.position.set(cx + x, 0.96, -4.75); escena.add(mc); });
    const tablaPan = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 0.3), new THREE.MeshStandardMaterial({ color: '#7A5634', roughness: 0.7 })); tablaPan.position.set(cx + 1.75, 0.975, -4.25); escena.add(tablaPan);
    const calidaT = new THREE.PointLight('#FFB070', 6, 6, 1.6); calidaT.position.set(cx, 2.4, -4.2); escena.add(calidaT);
    // la gente (con contraluz para que se lea)
    [[-2.9, 'pie', 1], [-1.95, 'copa', 1], [1.45, 'copa', -1], [2.4, 'pie', -1]].forEach(([x, t, lado], i) => { const f = figura(t, 100 + i, 1.72, '#1A120E', { borde: '#FFD7A8', lado }); f.position.set(cx + x, 0, -2.2 + (i % 2) * 0.35); escena.add(f); });
    const chef = figura('pie', 120, 1.8, '#1A120E', { borde: '#FFE2BC', lado: -1 }); chef.position.set(cx + 0.9, 0, -5.2); escena.add(chef);
    // RONQUEO DE ATÚN (en fechas especiales): mesa de acero con el atún en su tabla y una luz cenital
    const acero = new THREE.MeshPhysicalMaterial({ color: '#A7AFB7', metalness: 0.95, roughness: 0.28, clearcoat: 0.3 });
    const mesaA = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.05, 1.25), acero); mesaA.position.set(cx - 0.2, 0.88, -2.3); escena.add(mesaA);
    const repisa = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.03, 1.05), acero); repisa.position.set(cx - 0.2, 0.25, -2.3); escena.add(repisa);
    [[-1.28, -0.56], [1.28, -0.56], [-1.28, 0.56], [1.28, 0.56]].forEach(([a, b]) => { const pt = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.88, 10), acero); pt.position.set(cx - 0.2 + a, 0.44, -2.3 + b); escena.add(pt); });
    const tabla = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.05, 0.62), new THREE.MeshStandardMaterial({ color: '#8E8170', roughness: 0.9 })); tabla.position.set(cx - 0.2, 0.93, -2.45); escena.add(tabla); // tabla de corte
    const pez = atun(); pez.position.set(cx - 0.2, 0.955, -2.45); escena.add(pez); atunG = pez;
    const cenital = new THREE.SpotLight('#FFF0DC', 4.5, 6, 0.6, 0.9, 1.4); cenital.position.set(cx - 0.2, 3.4, -2.0); cenital.target.position.set(cx - 0.2, 0.9, -2.35); escena.add(cenital, cenital.target);
    const ronquero = figura('pie', 121, 2.02, '#1A120E', { borde: '#FFF0DC', lado: 1, gorro: true }); ronquero.position.set(cx - 0.35, 0, -3.25); escena.add(ronquero); // el chef, con su gorro
    salas.push(cx);
  }
  // 5 · Terraza privada
  const velas = [];
  {
    const cx = PASO * 5; foco(cx, '#FFB880', 70);
    const mesa = new THREE.Mesh(new THREE.BoxGeometry(9, 0.08, 1.3), new THREE.MeshStandardMaterial({ color: '#3A261B', roughness: 0.5 })); mesa.position.set(cx, 0.76, -4); escena.add(mesa);
    for (let i = 0; i < 12; i += 1) {
      const lado = i % 2 ? 1 : -1; const f = figura(i % 3 ? 'copa' : 'sentada', 140 + i, 1.66, '#140D0A', { borde: '#FFB76A', lado: i % 2 ? 1 : -1 });
      f.position.set(cx - 4 + Math.floor(i / 2) * 1.6, 0, -4 + lado * 0.95); escena.add(f);
      if (i < 8) { const v = new THREE.Sprite(new THREE.SpriteMaterial({ map: puntoSuave(), color: brillo('#FFB45C', 2.2), blending: THREE.AdditiveBlending, depthWrite: false })); v.scale.set(0.14, 0.24, 1); v.position.set(cx - 3.6 + i * 1.05, 0.95, -4 + (i % 2 ? 0.28 : -0.28)); escena.add(v); velas.push(v); }
    }
    const luzMesa = new THREE.PointLight('#FF9A4A', 16, 8, 1.5); luzMesa.position.set(cx, 1.6, -4); escena.add(luzMesa);
    salas.push(cx);
  }

  // ── EL ARO (como Cartier): las salas NO van en fila sino alrededor de la
  // cámara, en una azotea hexagonal. Cada sala ocupa un lado (60°) y la puerta
  // otro; al cambiar de sala la cámara GIRA sobre el centro, siempre hacia la
  // derecha: la sala vieja se va por la izquierda y la nueva entra de lado.
  // Se arman en fila (más fácil) y aquí se mueven a su lado del hexágono.
  const ZC = 8; // centro del aro (en coordenadas de cada sala: la cámara está ahí)
  const APO = 19.05; // del centro al pretil
  const ANG = [0, 60, 120, 240, 300].map((g) => THREE.MathUtils.degToRad(g)); // mirador, arte, neón, taller, privada (la puerta en 180)
  const EJE = new THREE.Vector3(0, 1, 0);
  const aAro = (phi, x, y, z, v = new THREE.Vector3()) => v.set(x, y, z - ZC).applyAxisAngle(EJE, -phi).add(tmpZ.set(0, 0, ZC));
  const tmpZ = new THREE.Vector3();
  const lado = (phi) => { const g = new THREE.Group(); g.position.set(0, 0, ZC); g.rotation.y = -phi; escena.add(g); const d = new THREE.Group(); d.position.z = -ZC; g.add(d); return d; };
  {
    escena.updateMatrixWorld(true);
    const dentroDe = ANG.map((phi, k) => { const d = lado(phi); d.position.x = -salas[k]; return d; });
    const entrada = new THREE.Group(); entrada.position.z = APO + ZC - PUERTA_Z - 0.08; escena.add(entrada);
    const caja = new THREE.Box3(); const c = new THREE.Vector3();
    escena.children.slice().forEach((o) => {
      if (o === mundo.grupo || dentroDe.includes(o.parent) || o === entrada || o.children.some((h) => dentroDe.includes(h))) return;
      caja.setFromObject(o); const x = caja.isEmpty() ? o.position.x : caja.getCenter(c).x;
      if (x < PASO * 0.5) entrada.add(o);
      else dentroDe[Math.max(0, Math.min(4, Math.round(x / PASO) - 1))].add(o);
    });
    entrada.traverse((o) => { if (o.isLight) o.userData.deEntrada = true; }); // con la puerta cerrada solo cuentan éstas
  }
  // LA ESTRELLA DETRÁS DE TODAS LAS SALAS (19-dic, pedido de Zahir): la ciudad gira
  // con la cámara alrededor del centro del aro, así cada sala ve el mismo fondo
  // que el mirador (la Estrella enfrente). La orientación real solo vale en el mirador.
  const giroMundo = new THREE.Group(); giroMundo.position.set(0, 0, ZC); escena.add(giroMundo);
  { const d = new THREE.Group(); d.position.z = -ZC; giroMundo.add(d); d.add(mundo.grupo); }
  // piso hexagonal de mosaico, pretil con pasamanos y tira cálida, magueyes y la fachada que baja a la calle
  {
    const R = APO / Math.cos(Math.PI / 6) - 0.25; const W = 2 * APO * Math.tan(Math.PI / 6);
    const tPiso = texMosaico(); tPiso.repeat.set((R * 2) / 1.6, (R * 2) / 1.6); // piezas de 40 cm
    const piso = new THREE.Mesh(new THREE.CircleGeometry(R, 6), new THREE.MeshStandardMaterial({ map: tPiso, color: '#B0A49C', roughness: 0.62, metalness: 0.04 })); // pasta casi mate: con 0.42 cada luz era una mancha en el piso
    piso.rotation.set(-Math.PI / 2, 0, Math.PI / 2); piso.position.set(0, 0, ZC); escena.add(piso);
    const concreto = new THREE.MeshStandardMaterial({ color: '#15110F', roughness: 1 });
    const tapa = new THREE.MeshBasicMaterial({ color: '#0B0908' }); // la tapa no brilla: si no, se veía una raya en el horizonte
    const pasam = new THREE.MeshStandardMaterial({ color: '#7A5233', roughness: 0.45 });
    const cTira = new THREE.MeshBasicMaterial({ color: brillo('#FFB86A', 1.6) });
    const cBanio = new THREE.MeshBasicMaterial({ map: degradeVertical(), color: brillo('#FF9F55', 0.55), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    tirasPretil.push(cTira, cBanio);
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 64; const x2 = cv.getContext('2d');
    x2.fillStyle = '#100C0B'; x2.fillRect(0, 0, 1024, 64);
    for (let i = 0; i < 120; i += 1) { const on = Math.random() < 0.3; x2.fillStyle = on ? `rgba(255,190,120,${0.5 + Math.random() * 0.5})` : 'rgba(30,26,30,1)'; x2.fillRect(4 + (i % 60) * 17, 8 + Math.floor(i / 60) * 28, 9, 14); }
    const tFach = new THREE.CanvasTexture(cv); tFach.colorSpace = THREE.SRGBColorSpace; tFach.wrapS = THREE.RepeatWrapping; tFach.repeat.x = 1;
    const fachada = new THREE.MeshBasicMaterial({ map: tFach, color: '#8a8080' });
    const zP = ZC - APO; // el pretil, en coordenadas del lado
    [0, 60, 120, 180, 240, 300].forEach((g, i) => {
      const d = lado(THREE.MathUtils.degToRad(g));
      const fa = new THREE.Mesh(new THREE.PlaneGeometry(W, -CALLE), fachada); fa.position.set(0, CALLE / 2, zP - 0.15); d.add(fa);
      if (g === 0 || g === 180) return; // el mirador trae su barandal; en 180 está la puerta
      const pr = new THREE.Mesh(new THREE.BoxGeometry(W, 1.05, 0.3), [concreto, concreto, tapa, concreto, concreto, concreto]); pr.position.set(0, 0.52, zP); d.add(pr);
      const pas = new THREE.Mesh(new THREE.BoxGeometry(W, 0.07, 0.36), pasam); pas.position.set(0, 1.085, zP + 0.02); d.add(pas);
      const tira = new THREE.Mesh(new THREE.BoxGeometry(W, 0.018, 0.02), cTira); tira.position.set(0, 1.035, zP + 0.18); d.add(tira);
      const banio = new THREE.Mesh(new THREE.PlaneGeometry(W, 1.0), cBanio); banio.position.set(0, 0.52, zP + 0.16); d.add(banio);
      [-7.3, 7.3].forEach((mx, j) => { const mg = maguey(30 + i * 2 + j); mg.position.set(mx, 0, zP + 0.7); mg.scale.setScalar(0.95); d.add(mg); });
    });
  }

  // plantas: en las esquinas de la azotea, a los lados del arco y junto a la puerta por dentro
  {
    const pon = (v, sem, al, esc = 1) => { const pl = planta(sem, al); pl.position.copy(v); pl.scale.setScalar(esc); escena.add(pl); };
    const R = APO / Math.cos(Math.PI / 6);
    for (let k = 0; k < 6; k += 1) pon(aAro(THREE.MathUtils.degToRad(30 + k * 60), 0, 0, ZC - (R - 1.7)), 60 + k, 1.7, 1.15);
    [-7.6, 7.6].forEach((px, j) => pon(aAro(0, px, 0, -5.7), 70 + j, 1.5));
    [-4.4, 4.4].forEach((px, j) => pon(new THREE.Vector3(px, 0, APO + ZC - 1.3), 80 + j, 1.4, 1.05));
  }

  // ── tomas: entrada → sala por sala. Cada toma dice a qué lado del aro ve (`ang`)
  // y su posición en coordenadas de esa sala (x relativa a su centro). Las
  // posiciones y el ángulo van en curvas suaves aparte: así el giro es continuo.
  // (las cuentas de `en` van a mano con CORTES de VersionC: sala i empieza en 0.12 + i*0.172)
  const ZE = APO + ZC - PUERTA_Z - 0.08; // la entrada, corrida hasta su lado del aro
  const T = [
    { en: 0, ang: 0, pos: [0, 2.3, PUERTA_Z + 8 + ZE], mira: [0, 3.1, PUERTA_Z - 4 + ZE], lejos: 60 },
    { en: 0.03, ang: 0, pos: [0, 2.25, PUERTA_Z + 6.4 + ZE], mira: [0, 3.2, -40], lejos: 80 },
    { en: 0.075, ang: 0, pos: [0.3, 2.05, PUERTA_Z - 2.6 + ZE], mira: [0, 3.6, -40], lejos: 120 },
  ];
  salas.forEach((cx, i) => {
    const a = 0.13 + i * 0.172; const ang = ANG[i];
    if (i === 0) {
      T.push({ en: a, ang, pos: [-2.5, 2.0, 9.5], mira: [-1.2, 4.2, -40], lejos: 120 });
      T.push({ en: a + 0.07, ang, pos: [-0.4, 1.9, 8.3], mira: [-0.8, 4.5, -40], lejos: 120 });
      T.push({ en: a + 0.115, ang, pos: [0.4, 1.85, 7.4], mira: [-0.3, 4.3, -40], lejos: 120 });
    } else {
      // dentro de la sala: avanza un poco de izquierda a derecha (el giro hace el resto)
      T.push({ en: a, ang, pos: [-1.3, 2.0, 7.6], mira: [-0.6, 2.5, -4], lejos: 60 });
      T.push({ en: a + 0.065, ang, pos: [0, 1.9, 6.9], mira: [0, 2.4, -4], lejos: 60 });
      T.push({ en: a + 0.115, ang, pos: [1.1, 1.85, 6.3], mira: [0.5, 2.35, -4], lejos: 60 });
    }
  });
  T.push({ en: 1, ang: ANG[4], pos: [1.8, 2.1, 7.2], mira: [0.4, 2.6, -4], lejos: 60 });
  const curvaPos = new THREE.CatmullRomCurve3(T.map((k) => new THREE.Vector3(...k.pos)), false, 'centripetal');
  const curvaMira = new THREE.CatmullRomCurve3(T.map((k) => new THREE.Vector3(...k.mira)), false, 'centripetal');
  const curvaAng = new THREE.CatmullRomCurve3(T.map((k, i) => new THREE.Vector3(k.ang, i * 0.01, 0)), false, 'catmullrom', 0.5);
  const tramoDe = (v) => {
    let i = 0; while (i < T.length - 2 && v > T[i + 1].en) i += 1;
    const f = Math.max(0, Math.min(1, (v - T[i].en) / (T[i + 1].en - T[i].en || 1)));
    return { u: (i + f) / (T.length - 1), lejos: lerp(T[i].lejos, T[i + 1].lejos, f) };
  };

  // ── «Explorar»: tomas DENTRO de cada sala ──
  // frente a un bastidor: su centro y su normal, a la distancia en que cabe entero
  const frenteA = (l) => {
    const centro = l.tela.getWorldPosition(new THREE.Vector3());
    const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(l.tela.getWorldQuaternion(new THREE.Quaternion()));
    const tg = Math.tan(THREE.MathUtils.degToRad(camara.fov / 2));
    if (movil) {
      // celular vertical: el bastidor (0.62 m de ancho) llena ~90% del ancho y sube
      // un poco para que la paleta de abajo no lo tape
      const dm = 0.31 / 0.66 / (tg * camara.aspect); // (el grupo del caballete va escalado)
      return { pos: centro.clone().addScaledVector(normal, dm), mira: centro.clone().add(new THREE.Vector3(0, -dm * tg * 0.3, 0)), lejos: 60 };
    }
    const d = 0.84 / tg / Math.min(1, camara.aspect * 0.9);
    return { pos: centro.clone().addScaledVector(normal, d).add(new THREE.Vector3(0, 0.02, 0)), mira: centro.clone().add(new THREE.Vector3(0, -0.05, 0)), lejos: 60 };
  };
  const FOCOS = [
    // el mirador: al borde de la azotea, viendo hacia abajo los techos, el río y la Estrella al fondo
    () => { const e = mundo.posEstrella(); const d = Math.hypot(e.x - 0.3, e.z + 5.6); const y = movil ? 2.3 : 1.62; // en celular más alto: el pretil pintado quedaba borroso abajo
      return { pos: new THREE.Vector3(0.3, y, -5.6), mira: new THREE.Vector3(e.x, y + d * Math.tan(movil ? 0.11 : 0.062), e.z), lejos: 120, fov: movil ? 44 : 27 }; },
    () => frenteA(lienzoArte),
    () => frenteA(lienzoNeon),
    () => {
      const t = { pos: aAro(ANG[3], -1.75, 1.62, -0.2), mira: aAro(ANG[3], -0.1, 1.26, -2.6), lejos: 60, // de frente: el chef con su gorro y el atardecer
        pos2: aAro(ANG[3], -1.5, 2.05, -0.55), mira2: aAro(ANG[3], -0.1, 0.95, -2.5) }; // mientras cortas: más desde arriba, para ver las líneas
      if (movil) { // vertical: más atrás para que quepa el atún entero
        t.pos = t.mira.clone().lerp(t.pos, 1.75); t.pos2 = t.mira2.clone().lerp(t.pos2, 1.9);
      }
      return t;
    },
    () => ({ pos: aAro(ANG[4], -6.3, 1.75, -4), mira: aAro(ANG[4], 1, 0.8, -4), lejos: 60 }),
  ];
  let enFoco = null; let focoDestino = null; let fz = 0; let focoActual = null;
  let vc = 0; const mTmp = new THREE.Vector3(); // vc: de la toma de frente a la de corte (taller)

  // pintar con el puntero (solo con el foco en Arte o Neón)
  const lienzoDe = (i) => (i === 1 ? lienzoArte : i === 2 ? lienzoNeon : null);
  const rayo = new THREE.Raycaster(); const ndc = new THREE.Vector2();
  const el = cine.renderer.domElement;
  const ron = crearRonqueo(atunG, { camara, el });
  let pintando = false; let toque = null;
  const golpe = (ev, l) => {
    const r = el.getBoundingClientRect(); ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    rayo.setFromCamera(ndc, camara);
    const hit = rayo.intersectObject(l.tela)[0];
    return hit?.uv && hit.face?.materialIndex === 4 ? hit.uv : null;
  };
  const abajo = (ev) => {
    if (enFoco === null) return;
    if (enFoco === 3) { ron.abajo(ev); return; }
    toque = { x: ev.clientX, y: ev.clientY };
    const l = lienzoDe(enFoco); if (!l) return;
    const uv = golpe(ev, l);
    if (uv) { pintando = true; el.setPointerCapture?.(ev.pointerId); l.pintar(uv.x, uv.y); }
  };
  const mueve = (ev) => {
    if (enFoco === 3) { ron.mueve(ev); return; }
    if (!pintando) return; const l = lienzoDe(enFoco); if (!l) return;
    const uv = golpe(ev, l);
    if (uv) l.pintar(uv.x, uv.y); else l.soltar();
  };
  const arriba = (ev) => {
    ron.arriba();
    if (pintando) { pintando = false; lienzoDe(enFoco)?.soltar(); }
    else if (enFoco === 0 && toque && Math.hypot(ev.clientX - toque.x, ev.clientY - toque.y) < 8) estrella.siguiente();
    toque = null;
  };
  el.addEventListener('pointerdown', abajo); el.addEventListener('pointermove', mueve); window.addEventListener('pointerup', arriba);

  // luces cálidas (todo menos la luz negra), para apagarlas en la Noche Neón
  const calidas = []; escena.traverse((o) => { if (o.isLight && !o.userData.uv && o.intensity > 0) calidas.push({ l: o, b: o.intensity }); });
  uvs.forEach((u2) => { u2.userData.b = u2.intensity; });
  escena.traverse((o) => { if (o.isLight && o.userData.uv && !uvs.includes(o)) { o.userData.b = o.intensity; uvs.push(o); } });
  // ── LUCES QUE SÍ SE VEN (rendimiento sin perder calidad): la GPU calcula
  // TODAS las luces en cada pixel aunque estén del otro lado del aro (17 luces =
  // 53 ms por cuadro). Las luces de la escena quedan como «fichas» (capa 31: no
  // se dibujan) y cada cuadro un juego FIJO de luces reales copia a las que
  // alcanzan a tocar lo que está en pantalla (su esfera de alcance cruza la
  // cámara), las más cercanas primero. El número de luces no cambia nunca, así
  // que no se recompilan sombreadores.
  const MAX_P = 8; const MAX_S = 4; // a veces tocan la pantalla 10: las más lejanas se desvanecen (abajo); con 10 fijas a 2× ya no daba 60
  const fichas = []; escena.traverse((o) => { if (o.isPointLight || o.isSpotLight) fichas.push(o); });
  fichas.forEach((l) => { l.layers.set(31); });
  const reales = (n, Clase) => Array.from({ length: n }, () => { const l = new Clase('#ffffff', 0); if (l.isSpotLight) escena.add(l.target); escena.add(l); return l; });
  const realesP = reales(MAX_P, THREE.PointLight); const realesS = reales(MAX_S, THREE.SpotLight);
  const vista = new THREE.Frustum(); const mVista = new THREE.Matrix4(); const bola = new THREE.Sphere(); const pL = new THREE.Vector3();
  const copiarLuces = (soloEntrada = false) => {
    camara.updateMatrixWorld(); mVista.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse); vista.setFromProjectionMatrix(mVista);
    const candP = []; const candS = [];
    fichas.forEach((l) => {
      if (!l.visible || l.intensity <= 0 || (soloEntrada && !l.userData.deEntrada)) return; // las de adentro no tocan la cara de afuera de la puerta
      l.getWorldPosition(pL);
      bola.set(pL, l.distance > 0 ? l.distance : 1e5);
      if (!vista.intersectsSphere(bola)) return;
      (l.isSpotLight ? candS : candP).push({ l, d: pL.distanceToSquared(camara.position), p: pL.clone() });
    });
    const llenar = (cand, pool) => {
      cand.sort((a, b) => a.d - b.d);
      // si sobran candidatas, las del final se desvanecen según qué tan cerca
      // están de la primera que se queda fuera: al intercambiarse dos luces las
      // dos valen ~0 en ese momento, así que nada brinca
      const fuera = cand.length > pool.length ? Math.sqrt(cand[pool.length].d) : Infinity;
      pool.forEach((r, i) => {
        const c = cand[i];
        if (!c) { r.intensity = 0; return; }
        const peso = fuera === Infinity ? 1 : THREE.MathUtils.smoothstep((fuera - Math.sqrt(c.d)) / fuera, 0, 0.2);
        const l = c.l; r.position.copy(c.p); r.color.copy(l.color); r.intensity = l.intensity * peso; r.distance = l.distance; r.decay = l.decay;
        if (l.isSpotLight) { r.angle = l.angle; r.penumbra = l.penumbra; l.target.getWorldPosition(r.target.position); r.target.updateMatrixWorld(); }
      });
    };
    llenar(candP, realesP); llenar(candS, realesS);
  };

  // precalentar: sube todas las texturas y compila todo ANTES de entrar
  // (ya con el juego fijo de luces: si no, se recompilaba al primer cuadro)
  camara.position.set(0, 2, 11); camara.lookAt(0, 3, -6);
  copiarLuces(); cine.precalentar(escena, camara);
  // la gente siempre da la cara a la cámara (al girar el aro ya no se ven de cartón)
  const gente = []; escena.traverse((o) => { if (o.userData.figura) gente.push(o); });
  const qTmp = new THREE.Quaternion(); const eTmp = new THREE.Euler(); const wTmp = new THREE.Vector3();
  gente.forEach((f) => { f.userData.padre = eTmp.setFromQuaternion(f.parent.getWorldQuaternion(qTmp), 'YXZ').y; });
  if (import.meta.env.DEV) window.__pab = { escena, camara, cine, ron }; // solo para depurar en local
  let oscuro = false; let tCambio = -9; let ap = 0; let uvk = 0;
  let meta = 0; let p = 0; let wAng = null;
  const raton = new THREE.Vector2(); const rs = new THREE.Vector2();
  const alMover = (ev) => raton.set(ev.clientX / window.innerWidth - 0.5, ev.clientY / window.innerHeight - 0.5);
  window.addEventListener('pointermove', alMover, { passive: true });
  const pos = new THREE.Vector3(); const mira = new THREE.Vector3(); const tmp = new THREE.Vector3();
  let primero = true; let tListo = 0; let ultimoL = 0; let seguidos = 0;
  const parar = ciclo(contenedor, (t, dt) => {
    p += (meta - p) * (1 - Math.exp(-dt * 2.6));
    rs.lerp(raton, 1 - Math.exp(-dt * 1.6));
    const { u, lejos } = tramoDe(p);
    curvaPos.getPoint(u, pos); curvaMira.getPoint(u, mira); const angCam = curvaAng.getPoint(u, tmp).x;
    aAro(angCam, pos.x, pos.y, pos.z, pos); aAro(angCam, mira.x, mira.y, mira.z, mira);
    // el fondo se queda atrás al girar y alcanza a la cámara después (21-dic, pedido de Zahir):
    // así la ciudad y la Estrella SÍ se ven girar al pasar de sala, y al quedarse quieto vuelve a centrarse
    if (wAng === null) wAng = angCam;
    wAng += (angCam - wAng) * (1 - Math.exp(-dt * 1.15));
    wAng = angCam - Math.max(-0.7, Math.min(0.7, angCam - wAng)); // máx ~40° de retraso aunque bajen rápido
    giroMundo.rotation.y = -wAng;
    const libre = 1 - fz; // en el foco el cursor no mueve la cámara (para pintar)
    pos.x += rs.x * 0.5 * libre; pos.y -= rs.y * 0.25 * libre;
    // celular (vertical): un poco más atrás y mirando más arriba, así la sala llena la mitad de abajo
    // y no queda medio teléfono de piso vacío; el cielo con la Estrella queda detrás del título
    if (movil) { pos.z += 0.6 * libre; mira.y += 1.3 * libre * Math.min(1, p / 0.06); }
    mira.x += rs.x * 1.4 * libre; mira.y -= rs.y * 0.7 * libre;
    // entrar / salir del foco
    if (focoDestino !== null) { fz = Math.min(1, fz + dt / 1.7); if (fz >= 1) enFoco = focoDestino; }
    else if (fz > 0) { fz = Math.max(0, fz - dt / 1.4); if (fz <= 0) focoActual = null; }
    let lj = lejos;
    if (focoActual && fz > 0) {
      const e = suaveIO(fz);
      const quieto = focoDestino === 1 || focoDestino === 2 || focoDestino === 3; // los bastidores y el ronqueo no respiran
      tmp.copy(focoActual.pos);
      if (focoActual.pos2) { vc += ((focoDestino === 3 ? ron.vista() : 0) - vc) * (1 - Math.exp(-dt * 2.4)); tmp.lerp(focoActual.pos2, suaveIO(vc)); mTmp.copy(focoActual.mira).lerp(focoActual.mira2, suaveIO(vc)); } else mTmp.copy(focoActual.mira);
      if (!quieto) { tmp.x += Math.sin(t * 0.3) * 0.08; tmp.y += Math.sin(t * 0.4) * 0.03; }
      pos.lerp(tmp, e); mira.lerp(mTmp, e); lj = lerp(lejos, focoActual.lejos, e);
    }
    camara.position.copy(pos); camara.lookAt(mira);
    gente.forEach((f) => { f.getWorldPosition(wTmp); f.rotation.y = Math.atan2(camara.position.x - wTmp.x, camara.position.z - wTmp.z) - f.userData.padre; });
    const fov = focoActual?.fov ? lerp(fovBase, focoActual.fov, suaveIO(fz)) : fovBase;
    if (Math.abs(camara.fov - fov) > 0.01) { camara.fov = fov; camara.updateProjectionMatrix(); }
    escena.fog.far = lj;
    cine.pase.uniforms.uBarras.value = movil ? 0 : suaveIO(fz); // en celular las barras de cine se comen la pantalla
    // la puerta: las tablillas giran y luego suben del centro hacia afuera
    tablillas.forEach((tb) => {
      const lado = Math.abs(tb.userData.x0);
      tb.rotation.y = tramo(p, 0.008, 0.04) * 1.42;
      tb.position.y = 3.15 + tramo(p, 0.03 + lado * 0.004, 0.058 + lado * 0.004) * 7.5;
    });
    // el mundo se queda quieto: el aro está en el origen de la vista real
    let sala = 0; // 0 entrada · 1 mirador … 5 privada, según hacia dónde ve la cámara
    if (p > 0.1) { let mejor = 9; ANG.forEach((g, k) => { const dd = Math.abs(Math.atan2(Math.sin(angCam - g), Math.cos(angCam - g))); if (dd < mejor) { mejor = dd; sala = k + 1; } }); }
    // Noche Neón: se apaga la luz de verdad (parpadea dos veces) y queda la luz negra
    const quiere = sala === 3;
    if (quiere !== oscuro) { oscuro = quiere; tCambio = t; if (!primero) apagador(oscuro); }
    const d = t - tCambio;
    if (oscuro) { ap = d < 0.12 ? 0.85 : d < 0.21 ? 0.1 : d < 0.36 ? 0.95 : d < 0.44 ? 0.35 : 1; uvk = Math.min(1, Math.max(0, (d - 0.5) / 0.9)); }
    else { ap = Math.max(0, ap - dt / 0.9); uvk = Math.max(0, uvk - dt / 0.6); }
    calidas.forEach((c) => { c.l.intensity = c.b * (1 - ap * 0.95); });
    tirasPretil.forEach((m) => { if (!m.userData.c0) m.userData.c0 = m.color.clone(); m.color.copy(m.userData.c0).multiplyScalar(1 - ap * 0.97); });
    escena.environmentIntensity = 0.12 * (1 - ap * 0.85);
    uvs.forEach((u2) => { u2.intensity = u2.userData.b * (0.12 + uvk * (1.05 + 0.12 * Math.sin(t * 2))); });
    emisivosNeon.forEach((m) => { m.emissiveIntensity = m.userData.e0 * (0.45 + uvk * 1.5); });
    soloNeon.forEach((m) => { m.opacity = uvk; });
    soloEnNeon.forEach((o) => { o.visible = sala === 3 || uvk > 0.01; });
    cine.pase.uniforms.uBrillo.value = 1 + uvk * 0.6;
    if (uvk > 0) { const ar = polvo.pts.geometry.attributes.position; for (let i = 0; i < ar.count; i += 1) { ar.setY(i, (polvo.base[i * 3 + 1] + t * 0.12 * (0.4 + (i % 5) * 0.15)) % 5.5); ar.setX(i, polvo.base[i * 3] + Math.sin(t * 0.5 + i) * 0.15); } ar.needsUpdate = true; }
    mundo.actualizar(t, dt, { cielo: sala === 4 ? 'tarde' : sala === 3 ? 'neon' : 'noche', apagon: ap });
    ron.actualizar(dt);
    velas.forEach((v, i) => { const s = 1 + 0.15 * Math.sin(t * 12 + i * 2); v.scale.set(0.14 * s, 0.24 * s, 1); });
    vapor.forEach((v) => { const k = (t * 0.25 + v.userData.fase) % 1; v.position.set(v.userData.ox + Math.sin(k * 6 + v.userData.fase * 9) * 0.07, v.userData.y0 + k * 0.85, v.userData.oz); v.scale.setScalar(0.18 + k * 0.6); v.material.opacity = Math.sin(k * Math.PI) * 0.06; });
    copiarLuces(p < 0.008); // puerta cerrada: solo las luces de la entrada
    cine.render(escena, camara, t);
    if (primero) primero = false;
    // «listo» (la carga llega a 100 %) cuando ya corre FLUIDO: 20 cuadros seguidos
    // sin tirón, o a los 4 s; antes avisaba en el primer cuadro y lo primero que
    // se veía eran los tirones de la GPU calentando
    if (alListo) {
      const ahoraL = performance.now(); if (!tListo) tListo = ahoraL;
      seguidos = ahoraL - ultimoL < 22 ? seguidos + 1 : 0; ultimoL = ahoraL;
      if (seguidos >= 20 || ahoraL - tListo > 4000) { const f = alListo; alListo = null; requestAnimationFrame(f); }
    }
  });
  return {
    avance(v) { meta = v; },
    // i = índice de sala (0 mirador … 4 privada) o null para regresar al scroll
    enfocar(i) {
      if (focoDestino === 3 && i !== 3) ron.salir();
      if (i === null) { focoDestino = null; enFoco = null; pintando = false; el.style.touchAction = ''; el.style.cursor = ''; return; }
      focoDestino = i; enFoco = null; focoActual = FOCOS[i]();
      if (i === 3) ron.empezar();
      el.style.touchAction = 'none'; el.style.cursor = i === 1 || i === 2 ? 'crosshair' : i === 0 ? 'pointer' : '';
    },
    pincel(op) { lienzoArte.pincel(op); lienzoNeon.pincel(op); },
    limpiar(i) { lienzoDe(i)?.limpiar(); },
    firmar(i, nombre) { lienzoDe(i)?.firmar(nombre); },
    pintado(i) { return lienzoDe(i)?.pintado || 0; },
    foto(i) { return lienzoDe(i)?.foto() || null; },
    siguienteLuz() { estrella.siguiente(); return estrella.patron; },
    ronqueo: ron,
    destruir() {
      parar(); window.removeEventListener('pointermove', alMover); window.removeEventListener('pointerup', arriba);
      el.removeEventListener('pointerdown', abajo); el.removeEventListener('pointermove', mueve);
      liberar(escena); pmrem.dispose(); cine.destruir();
    },
  };
}
