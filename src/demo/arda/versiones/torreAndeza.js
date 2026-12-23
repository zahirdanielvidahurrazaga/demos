// ─────────────────────────────────────────────────────────────────────────────
// TORRE ANDEZA (23-dic-2026): la que se está construyendo junto a la Estrella.
// Modelada con los renders oficiales (Bustamante Arrieta / Grupo JV): 40 pisos en
// un solo volumen que gira 1.5° por nivel. Vista desde la terraza (al norte): un
// canto recto y vertical del lado de la rueda y, del otro, la falda que se abre en
// curva hacia abajo, escalón por escalón, hasta las terrazas de la base.
// Una malla y una textura (un solo dibujo por cuadro). Origen = centro del canto
// recto, al nivel de la calle; el canto mira a +z y la falda se abre hacia +x.
// ─────────────────────────────────────────────────────────────────────────────
import * as THREE from 'three';
import { azar } from './cine';

const PISOS = 40;
const ALTO = 160;
const CANTO = 19; // ancho del canto recto
const FONDO = 30; // lo que mide hacia atrás
const FALDA = 78; // cuánto sale la falda en la base
// lo que se abre cada piso: poco arriba, muchísimo en los últimos de abajo
const vuelo = (i) => FALDA * (1 - i / (PISOS - 1)) ** 2.15;
// la textura: [0, .62] falda · [.62, .88] canto · [.88, 1] costado de concreto
const U = { falda: [0, 0.62], canto: [0.62, 0.88], muro: [0.88, 1] };

function fachada() {
  const W = 1024; const F = 48; const H = PISOS * F; const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); const r = azar(1505);
  for (let i = 0; i < PISOS; i += 1) {
    const y = H - (i + 1) * F; const k = i / (PISOS - 1); const corona = i === PISOS - 1; const base = i < 4;
    for (const [zona, [a, b]] of Object.entries(U)) {
      const x0 = Math.round(a * W); const w = Math.round((b - a) * W);
      // la piedra clara: de noche toma el azul del cielo arriba y lo cálido de la calle abajo
      const p = zona === 'muro' ? 0.62 : 1; const piedra = [(74 + 20 * (1 - k)) * p, (82 + 6 * (1 - k)) * p, (122 - 12 * (1 - k)) * p].map(Math.round);
      x.fillStyle = `rgb(${piedra})`; x.fillRect(x0, y, w, F);
      if (zona === 'muro') { x.fillStyle = 'rgba(10,12,28,0.35)'; x.fillRect(x0, y + F - 3, w, 3); if (r() < 0.8) { x.fillStyle = `rgba(255,226,184,${0.35 + r() * 0.4})`; x.fillRect(x0 + w * 0.44, y + 16, w * 0.14, 20); } continue; }
      // la franja de ventanas, corrida de lado a lado
      const m = zona === 'canto' ? 10 : 0; const vy = y + (corona ? 6 : 15); const vh = corona ? 34 : 26;
      x.fillStyle = '#10152E'; x.fillRect(x0 + m, vy, w - m * 2, vh);
      const n = zona === 'canto' ? 12 : 30; const paso = (w - m * 2) / n; let tramo = 0; let luz = 0;
      for (let j = 0; j < n; j += 1) {
        if (tramo <= 0) { tramo = 4 + Math.floor(r() * 9); const v = r(); luz = corona || base ? 0.95 : v < 0.24 ? 0.12 : v < 0.5 ? 0.45 : 0.85; }
        tramo -= 1;
        x.fillStyle = `rgba(255,226,184,${luz * (0.88 + r() * 0.12)})`; x.fillRect(x0 + m + j * paso + 0.75, vy + 2, paso - 1.5, vh - 4);
      }
      // filo de luz en la losa: es lo que dibuja la curva de lejos
      x.fillStyle = 'rgba(214,224,255,0.75)'; x.fillRect(x0, y, w, 3);
      x.fillStyle = 'rgba(8,10,24,0.5)'; x.fillRect(x0, y + F - 4, w, 4);
    }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export function crearTorreAndeza() {
  const pos = []; const uv = []; const h = ALTO / PISOS; const m = CANTO / 2; const largo = Math.hypot(FALDA, FONDO);
  // una pared recta de (ax, az) a (bx, bz) en el piso i
  const pared = (i, ax, az, bx, bz, u0, u1) => {
    const y0 = i * h; const y1 = y0 + h; const v0 = i / PISOS; const v1 = (i + 1) / PISOS;
    pos.push(ax, y0, az, bx, y0, bz, bx, y1, bz, ax, y0, az, bx, y1, bz, ax, y1, az);
    uv.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1);
  };
  const [f0, f1] = U.falda; const [c0, c1] = U.canto; const [w0, w1] = U.muro;
  for (let i = 0; i < PISOS; i += 1) {
    const v = vuelo(i); const L = Math.hypot(v, FONDO);
    pared(i, -m, -FONDO, -m, 0, w0, w1); // costado de concreto, del lado de la rueda
    pared(i, -m, 0, m, 0, c0, c1); // el canto recto
    pared(i, m, 0, m + v, -FONDO, f0, f0 + (f1 - f0) * (L / largo)); // la falda: gira y crece piso por piso
    pared(i, m + v, -FONDO, -m, -FONDO, w0, w1); // la espalda
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const torre = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: fachada(), color: '#E6E4F2', side: THREE.DoubleSide }));
  torre.name = 'andeza'; return torre;
}
