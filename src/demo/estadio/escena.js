import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/* Estadio Cuauhtémoc (Puebla) armado a mano, sin modelos de terceros.
   Medidas: estadio 257×222 m y cancha (OpenStreetMap), cancha de juego 105×68, altura ~36 m.
   Forma (fotos del club, Commons y mapas): gradas bajas de ~32 filas por bloques con
   escaleras y 24 túneles; en cada lado, bajo su techo: banda LED, palcos con vidrio y la
   grada alta ("Rampa", ~13 filas). Esquinas abiertas con pantallas; piel ETFE de paneles
   horizontales azules/turquesa/blancos sobre columnas, con remate de celosía blanca.
   Zonas con los nombres del mapa oficial (clubpuebla.com/lafranja/estadio-mapa-de-zonas).
   Filas, huella y peralte son estándar: el club no publica el plano de graderías.
   Ejes: x = largo (+x Cabecera Sur, −x Norte), +z Poniente, −z Oriente. */

export const ZONAS = [
  { id: 'plus', nombre: 'Platea Plus', nivel: 'Abajo · al centro', precio: 950, color: '#2a5bd7' },
  { id: 'pla-pon', nombre: 'Platea Poniente', nivel: 'Abajo · lateral', precio: 650, color: '#2a5bd7' },
  { id: 'pla-ori', nombre: 'Platea Oriente', nivel: 'Abajo · lateral', precio: 520, color: '#2a5bd7' },
  { id: 'cab-nor', nombre: 'Cabecera Norte', nivel: 'Abajo · detrás de la portería', precio: 280, color: '#b4433c' },
  { id: 'cab-sur', nombre: 'Cabecera Sur', nivel: 'Abajo · detrás de la portería', precio: 280, color: '#b4433c' },
  { id: 'ram-pon', nombre: 'Rampa Poniente', nivel: 'Arriba · techada', precio: 420, color: '#3c6fe0' },
  { id: 'ram-ori', nombre: 'Rampa Oriente', nivel: 'Arriba · techada', precio: 380, color: '#3c6fe0' },
  { id: 'ram-nor', nombre: 'Rampa Norte', nivel: 'Arriba · techada', precio: 220, color: '#3c6fe0' },
  { id: 'ram-sur', nombre: 'Rampa Sur', nivel: 'Arriba · techada', precio: 220, color: '#3c6fe0' },
  { id: 'lounge', nombre: 'Lounge Corona', nivel: 'Palcos · tras el vidrio', precio: 2400, color: '#1d222d' },
  { id: 'disc', nombre: 'Personas con discapacidad', nivel: 'Plataforma · acceso sin escalones', precio: 280, color: '#e8ecf3' },
];
const ZONA = Object.fromEntries(ZONAS.map((z) => [z.id, z]));

// ── Contorno: rectángulo redondeado alrededor de la cancha ───────────────────
const A0 = 61.5, B0 = 42, R0 = 12;          // borde interior de las gradas (m)
const CX = A0 - R0, CZ = B0 - R0;           // centros de las esquinas
const ORDEN = [7, 0, 1, 2, 3, 4, 5, 6];     // tramos en orden (las cabeceras quedan juntas)
const RECTOS = [0, 2, 4, 6];
const PIEL = 64.5;

// Tramos: 0 recta Sur (+x) · 1 esquina · 2 recta Poniente (+z) · 3 esquina ·
//         4 recta Norte (−x) · 5 esquina · 6 recta Oriente (−z) · 7 esquina
function largo(s, d) {
  if (s % 2) return (R0 + d) * Math.PI / 2;
  return s === 0 || s === 4 ? 2 * CZ : 2 * CX;
}
function punto(s, f, d) {
  if (s % 2) {
    const k = (s - 1) / 2, phi = (k + f) * Math.PI / 2;
    const c = [[CX, CZ], [-CX, CZ], [-CX, -CZ], [CX, -CZ]][k];
    const r = R0 + d, nx = Math.cos(phi), nz = Math.sin(phi);
    return { x: c[0] + r * nx, z: c[1] + r * nz, nx, nz };
  }
  if (s === 0) return { x: A0 + d, z: -CZ + 2 * CZ * f, nx: 1, nz: 0 };
  if (s === 2) return { x: CX - 2 * CX * f, z: B0 + d, nx: 0, nz: 1 };
  if (s === 4) return { x: -A0 - d, z: CZ - 2 * CZ * f, nx: -1, nz: 0 };
  return { x: -CX + 2 * CX * f, z: -B0 - d, nx: 0, nz: -1 };
}
// Al revés: de un punto (x, z) al tramo, la fracción y la distancia al borde
function inverso(x, z) {
  if (Math.abs(x) > CX && Math.abs(z) > CZ) {
    const k = x > 0 ? (z > 0 ? 0 : 3) : (z > 0 ? 1 : 2);
    const c = [[CX, CZ], [-CX, CZ], [-CX, -CZ], [CX, -CZ]][k];
    let phi = Math.atan2(z - c[1], x - c[0]);
    if (phi < 0) phi += 2 * Math.PI;
    return { s: 2 * k + 1, f: THREE.MathUtils.clamp(phi / (Math.PI / 2) - k, 0, 1), d: Math.hypot(x - c[0], z - c[1]) - R0 };
  }
  if (Math.abs(x) > CX) return x > 0 ? { s: 0, f: (z + CZ) / (2 * CZ), d: x - A0 } : { s: 4, f: (CZ - z) / (2 * CZ), d: -x - A0 };
  return z > 0 ? { s: 2, f: (CX - x) / (2 * CX), d: z - B0 } : { s: 6, f: (x + CX) / (2 * CX), d: -z - B0 };
}

// ── Secciones ─────────────────────────────────────────────────────────────────
const BAJA = { filas: 32, d0: 1.0, huella: 0.8, y0: 1.4, peralte: 0.42 };
const BAJA_FIN = BAJA.d0 + BAJA.huella * BAJA.filas;       // 26.6 m
const PASILLO_Y = BAJA.y0 + BAJA.peralte * BAJA.filas;     // 14.84 m
const FRENTE = 27.4;                                       // cara de palcos y franja blanca
const PALCO_Y = 17.4, PALCO_TOPE = 20.0;
const ALTA = { filas: 13, d0: 28.0, huella: 0.85, y0: 21.0, peralte: 0.62 };
const ALTA_FIN = ALTA.d0 + ALTA.huella * ALTA.filas;       // 39.05 m
const ALTA_TOPE = ALTA.y0 + ALTA.peralte * ALTA.filas;     // 29.06 m
const FONDO = 40.5;                                        // muro trasero de la grada alta
const TECHO = { dIn: 17, dOut: 60, yIn: 33.0, yOut: 34.2, grosor: 2.6 };
const ALTO = { 0: [0.12, 0.88], 2: [0.1, 0.9], 4: [0.12, 0.88], 6: [0.1, 0.9] };   // dónde hay grada alta
const PIEL_Y0 = 4.5, PIEL_Y1 = 34.6;
const BLOQUES = (s) => (s % 2 ? 3 : s === 0 || s === 4 ? 4 : 7);
const TUNELES = { 0: [1, 2, 3], 4: [1, 2, 3], 2: [1, 2, 4, 5, 6], 6: [1, 2, 4, 5, 6], 1: [1, 2], 3: [1, 2], 5: [1, 2], 7: [1, 2] };
const PASO = 0.46, PASILLO_ANCHO = 1.1;

function zonaBaja(s, f) {
  if (s === 7 || s === 0 || s === 1) return 'cab-sur';
  if (s === 3 || s === 4 || s === 5) return 'cab-nor';
  if (s === 2) return f > 2 / 7 && f < 5 / 7 ? 'plus' : 'pla-pon';
  return 'pla-ori';
}
const ZONA_ALTA = { 0: 'ram-sur', 2: 'ram-pon', 4: 'ram-nor', 6: 'ram-ori' };

// Perfil de cada nivel [d1, y1, d2, y2] (para tocar, iluminar y el mapa)
const PERFIL = {
  baja: [BAJA.d0, BAJA.y0 + 0.35, BAJA_FIN, PASILLO_Y + 0.35],
  alta: [ALTA.d0, ALTA.y0 + 0.35, ALTA_FIN, ALTA_TOPE + 0.35],
  lounge: [FRENTE + 0.3, PALCO_Y + 0.4, 30.4, PALCO_Y + 0.75],
  disc: [BAJA_FIN + 0.05, PASILLO_Y + 0.3, FRENTE - 0.05, PASILLO_Y + 0.3],
};
const RANGOS = {
  'cab-sur': [['baja', [7, 0, 1], 0, 1]],
  'cab-nor': [['baja', [3, 4, 5], 0, 1]],
  plus: [['baja', [2], 2 / 7, 5 / 7]],
  'pla-pon': [['baja', [2], 0, 2 / 7], ['baja', [2], 5 / 7, 1]],
  'pla-ori': [['baja', [6], 0, 1]],
  'ram-sur': [['alta', [0], ...ALTO[0]]],
  'ram-pon': [['alta', [2], ...ALTO[2]]],
  'ram-nor': [['alta', [4], ...ALTO[4]]],
  'ram-ori': [['alta', [6], ...ALTO[6]]],
  lounge: [['lounge', [2], 0.3, 0.7]],
  disc: [['disc', [6], 0.3, 0.7]],
};

// Cintas que siguen el contorno (huellas, peraltes, muros, techos, piel)
class Malla {
  constructor() { this.p = []; this.uv = []; this.i = []; }
  tira(segs, d1, y1, d2, y2, { f0 = 0, f1 = 1, escU = 0, dU = null, v0 = 0, v1 = 1 } = {}) {
    let u0 = 0;
    for (const s of segs) {
      const n = s % 2 ? 16 : 1, base = this.p.length / 3, L = largo(s, dU ?? d1) * (f1 - f0);
      for (let k = 0; k <= n; k++) {
        const t = k / n, f = f0 + (f1 - f0) * t, a = punto(s, f, d1), b = punto(s, f, d2);
        this.p.push(a.x, y1, a.z, b.x, y2, b.z);
        const u = escU ? u0 + (t * L) / escU : t;
        this.uv.push(u, v0, u, v1);
      }
      if (escU) u0 += L / escU;
      for (let k = 0; k < n; k++) { const q = base + 2 * k; this.i.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
    }
    return this;
  }
  cuad(a, b, c, d) {
    const base = this.p.length / 3;
    this.p.push(...a, ...b, ...c, ...d);
    this.uv.push(0, 0, 1, 0, 1, 1, 0, 1);
    this.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
    return this;
  }
  // Tapa vertical en la orilla de un tramo (perfil d/y → polígono convexo)
  tapa(s, f, perfil) {
    const pts = perfil.map(([d, y]) => { const p = punto(s, f, d); return [p.x, y, p.z]; });
    const base = this.p.length / 3;
    for (const p of pts) { this.p.push(...p); this.uv.push(0, 0); }
    for (let k = 1; k < pts.length - 1; k++) this.i.push(base, base + k, base + k + 1);
    return this;
  }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setIndex(this.i);
    g.computeVertexNormals();
    return g;
  }
}

// ── Asientos (igual en cada carga; la pantalla consulta filas y asientos sin WebGL) ──
let SILLAS = null;
function generarSillas() {
  if (SILLAS) return SILLAS;
  const sillas = [], cuenta = {};
  function fila(nivel, segs, d, y, nFila, zonaDe, { fa = 0, fb = 1, paso = PASO, pasillos = true, tuneles = false } = {}) {
    for (const s of segs) {
      const L = largo(s, d), nb = pasillos ? BLOQUES(s) : 1, medio = PASILLO_ANCHO / 2;
      for (let j = 0; j < nb; j++) {
        let b0 = j / nb, b1 = (j + 1) / nb;
        const conIzq = pasillos && j > 0 && b0 >= fa, conDer = pasillos && j < nb - 1 && b1 <= fb;
        b0 = Math.max(b0, fa); b1 = Math.min(b1, fb);
        if (b1 <= b0) continue;
        const m0 = b0 * L + (conIzq ? medio : 0), m1 = b1 * L - (conDer ? medio : 0);
        const n = Math.floor((m1 - m0) / paso);
        const sobra = (m1 - m0 - n * paso) / 2;
        for (let k = 0; k < n; k++) {
          const f = (m0 + sobra + paso * (k + 0.5)) / L;
          if (tuneles && nFila >= 14 && nFila <= 17 && (TUNELES[s] || []).some((t) => Math.abs(f - t / BLOQUES(s)) * L < 1.7)) continue;
          const p = punto(s, f, d), zona = zonaDe(s, f), clave = zona + '|' + nFila;
          cuenta[clave] = (cuenta[clave] || 0) + 1;
          sillas.push({ zona, nivel, fila: nFila, num: cuenta[clave], s, f, x: p.x, y, z: p.z, nx: p.nx, nz: p.nz });
        }
      }
    }
  }
  for (let i = 0; i < BAJA.filas; i++) {
    fila('baja', ORDEN, BAJA.d0 + BAJA.huella * (i + 0.5), BAJA.y0 + BAJA.peralte * i, i + 1, zonaBaja, { tuneles: true });
  }
  for (let j = 0; j < ALTA.filas; j++) {
    for (const s of RECTOS) {
      fila('alta', [s], ALTA.d0 + ALTA.huella * (j + 0.5), ALTA.y0 + ALTA.peralte * j, j + 1, () => ZONA_ALTA[s], { fa: ALTO[s][0], fb: ALTO[s][1] });
    }
  }
  fila('lounge', [2], FRENTE + 0.9, PALCO_Y, 1, () => 'lounge', { fa: 0.3, fb: 0.7, paso: 0.62, pasillos: false });
  fila('lounge', [2], FRENTE + 2.1, PALCO_Y + 0.35, 2, () => 'lounge', { fa: 0.3, fb: 0.7, paso: 0.62, pasillos: false });
  fila('disc', [6], (BAJA_FIN + FRENTE) / 2, PASILLO_Y, 1, () => 'disc', { fa: 0.3, fb: 0.7, paso: 1.2, pasillos: false });

  // Índices: zona → fila → [asientos]; nivel|fila|tramo → [f ordenadas] (para tocar)
  const indice = {}, centro = {}, porTramo = {};
  sillas.forEach((s, i) => {
    ((indice[s.zona] ||= {})[s.fila] ||= []).push(i);
    const c = (centro[s.zona] ||= { x: 0, y: 0, z: 0, n: 0 });
    c.x += s.x; c.y += s.y; c.z += s.z; c.n++;
    (porTramo[`${s.nivel}|${s.fila}|${s.s}`] ||= []).push(i);
  });
  for (const c of Object.values(centro)) { c.x /= c.n; c.y /= c.n; c.z /= c.n; }
  for (const lista of Object.values(porTramo)) lista.sort((a, b) => sillas[a].f - sillas[b].f);
  SILLAS = { sillas, indice, centro, porTramo };
  return SILLAS;
}

// Filas de una zona y asientos por fila
export function infoZona(id) {
  const filas = generarSillas().indice[id] || {};
  const nums = Object.keys(filas).map(Number);
  return { filas: nums.length, asientos: (f) => filas[f]?.length || 0, lugares: nums.reduce((t, f) => t + filas[f].length, 0) };
}
export function posAsiento(id, f, n) {
  const { sillas, indice } = generarSillas(), i = indice[id]?.[f]?.[n - 1];
  return i == null ? null : { x: sillas[i].x, z: sillas[i].z };
}

// Plano 2D para el mapita (x a la derecha = Sur, z hacia abajo = Poniente, como el mapa del club)
export function planta() {
  const banda = (segs, fa, fb, d1, d2) => {
    const ida = [], vuelta = [];
    for (const s of segs) {
      const n = s % 2 ? 10 : 1;
      for (let k = 0; k <= n; k++) { const f = fa + (fb - fa) * (k / n); ida.push(punto(s, f, d1)); vuelta.push(punto(s, f, d2)); }
    }
    return 'M' + ida.concat(vuelta.reverse()).map((p) => `${p.x.toFixed(1)} ${p.z.toFixed(1)}`).join('L') + 'Z';
  };
  return {
    caja: '-134 -116 268 232',
    piel: banda(ORDEN, 0, 1, PIEL - 1.2, PIEL + 1.2),
    baja: banda(ORDEN, 0, 1, 0, BAJA_FIN),
    altas: RECTOS.map((s) => banda([s], ALTO[s][0], ALTO[s][1], FRENTE, ALTA_FIN)),
    techos: RECTOS.map((s) => banda([s], ALTO[s][0] - 0.02, ALTO[s][1] + 0.02, TECHO.dIn, TECHO.dOut)),
    zona: (id) => (RANGOS[id] || []).map(([t, segs, fa, fb]) => banda(segs, fa, fb, PERFIL[t][0] - 0.4, PERFIL[t][2] + 0.4)).join(''),
  };
}

// ── Texturas dibujadas en canvas ──────────────────────────────────────────────
function lienzo(w, h, dibujar, { srgb = true } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  dibujar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const repetir = (t) => { t.wrapS = THREE.RepeatWrapping; return t; };
const FUENTE = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif';

function texturaCancha() {
  const m = 12, L = 105, W = 68, c = W / 2;
  return lienzo(L * m, W * m, (g, w, h) => {
    for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#3c8a3a' : '#4a9a42'; g.fillRect(i * w / 16, 0, w / 16 + 1, h); }
    g.strokeStyle = 'rgba(255,255,255,.94)'; g.fillStyle = '#fff'; g.lineWidth = 2.6;
    const r = (x, y, ww, hh) => g.strokeRect(x * m, y * m, ww * m, hh * m);
    const marca = (x, y) => { g.beginPath(); g.arc(x * m, y * m, 0.3 * m, 0, Math.PI * 2); g.fill(); };
    r(0.1, 0.1, L - 0.2, W - 0.2);
    g.beginPath(); g.moveTo(L / 2 * m, 0); g.lineTo(L / 2 * m, h); g.stroke();
    g.beginPath(); g.arc(L / 2 * m, c * m, 9.15 * m, 0, Math.PI * 2); g.stroke();
    marca(L / 2, c);
    const a = Math.acos(5.5 / 9.15);
    for (const lado of [0, 1]) {
      const xp = lado ? L - 11 : 11;
      r(lado ? L - 16.5 : 0, c - 20.16, 16.5, 40.32);
      r(lado ? L - 5.5 : 0, c - 9.16, 5.5, 18.32);
      marca(xp, c);
      g.beginPath();
      if (lado) g.arc(xp * m, c * m, 9.15 * m, Math.PI - a, Math.PI + a);
      else g.arc(xp * m, c * m, 9.15 * m, -a, a);
      g.stroke();
    }
    for (const [x, y, a0] of [[0, 0, 0], [L, 0, Math.PI / 2], [L, W, Math.PI], [0, W, 1.5 * Math.PI]]) {
      g.beginPath(); g.arc(x * m, y * m, m, a0, a0 + Math.PI / 2); g.stroke();
    }
  });
}

// Piel: paneles horizontales en columnas, con olas de color (foto "Acceso 7")
function texturaPiel() {
  return repetir(lienzo(1024, 1024, (g, w, h) => {
    g.fillStyle = '#f2f6fb'; g.fillRect(0, 0, w, h);
    const tonos = ['#1550c4', '#1f66d6', '#2f8fdf', '#39a9d8', '#7cc4ee', '#c6e2f6', '#ffffff', '#aab9d7'];
    const cols = 10, filas = 24, cw = w / cols, fh = h / filas;
    for (let c = 0; c < cols; c++) {
      for (let f = 0; f < filas; f++) {
        const ola = 0.5 + 0.32 * Math.sin(c * 0.95 + f * 0.42) + 0.18 * Math.sin(f * 1.7 - c * 0.6);
        const i = THREE.MathUtils.clamp(Math.floor((ola + (Math.random() - 0.5) * 0.55) * tonos.length), 0, tonos.length - 1);
        const grad = g.createLinearGradient(0, f * fh, 0, (f + 1) * fh);
        grad.addColorStop(0, tonos[i]); grad.addColorStop(1, new THREE.Color(tonos[i]).multiplyScalar(0.9).getStyle());
        g.fillStyle = grad;
        g.fillRect(c * cw + 3, f * fh + 2, cw - 6, fh - 4);
      }
    }
    g.fillStyle = 'rgba(255,255,255,.95)';
    for (let c = 0; c <= cols; c++) g.fillRect(c * cw - 3, 0, 6, h);
  }));
}

// Celosía blanca (estructura de la piel por dentro y remate de arriba); con transparencia
function texturaCelosia(diagonales) {
  const t = repetir(lienzo(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = '#ffffff'; g.lineWidth = 7;
    g.strokeRect(3, 3, w - 6, h - 6);
    if (diagonales) { g.beginPath(); g.moveTo(0, h); g.lineTo(w / 2, 0); g.lineTo(w, h); g.stroke(); }
    else { g.lineWidth = 4; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); }
  }));
  t.wrapT = THREE.RepeatWrapping;
  return t;
}

// Bandas LED con textos genéricos (sin marcas reales)
function texturaLed(bloques) {
  return repetir(lienzo(1024, 64, (g, w, h) => {
    const ancho = w / bloques.length;
    bloques.forEach(([fondo, tinta, txt], i) => {
      g.fillStyle = fondo; g.fillRect(i * ancho, 0, ancho, h);
      g.fillStyle = tinta; g.font = `700 38px ${FUENTE}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(txt, i * ancho + ancho / 2, h / 2 + 2);
    });
  }));
}

function texturaPalcos() {
  return repetir(lienzo(256, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#2b3954'); gr.addColorStop(0.55, '#141d31'); gr.addColorStop(1, '#0d1424');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(0, 0, w, h * 0.35);
    g.fillStyle = '#e9ecf1'; g.fillRect(0, 0, 6, h);
  }));
}

function texturaPanza() {
  return repetir(lienzo(256, 256, (g, w, h) => {
    g.fillStyle = '#4a4c52'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.10)'; g.lineWidth = 3;
    for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(0, k * h / 4); g.lineTo(w, k * h / 4); g.stroke(); }
    g.strokeStyle = 'rgba(0,0,0,.25)';
    g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke();
    g.fillStyle = '#fff8e6';
    for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(w * (k + 0.5) / 4, h * 0.06, 4, 0, Math.PI * 2); g.fill(); }
  }));
}

function texturaTecho() {
  return repetir(lienzo(256, 256, (g, w, h) => {
    g.fillStyle = '#f7f8fa'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(120,128,140,.25)'; g.lineWidth = 2;
    for (let k = 0; k <= 8; k++) { g.beginPath(); g.moveTo(k * w / 8, 0); g.lineTo(k * w / 8, h); g.stroke(); }
  }));
}

function texturaPantalla() {
  return lienzo(512, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, '#0b2a7a'); gr.addColorStop(1, '#06132f');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `700 96px ${FUENTE}`; g.fillText('VAMOS PUEBLA', w / 2, h * 0.44);
    g.fillStyle = '#ffd23f'; g.fillRect(w * 0.3, h * 0.7, w * 0.4, 5);
    g.fillStyle = 'rgba(255,255,255,.75)'; g.font = `600 30px ${FUENTE}`; g.fillText('KΛIZΣN', w / 2, h * 0.84);
  });
}

function texturaHalo() {
  return lienzo(128, 128, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}

function texturaRayo() {
  return lienzo(4, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,1)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }, { srgb: false });
}

function texturaNube() {
  return lienzo(256, 128, (g, w, h) => {
    for (let k = 0; k < 9; k++) {
      const x = w * (0.2 + Math.random() * 0.6), y = h * (0.45 + Math.random() * 0.2), r = h * (0.22 + Math.random() * 0.2);
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }
  });
}

// Letras "PUEBLA" en las butacas de la Platea Oriente (como en el estadio)
function mascaraLetras() {
  const c = document.createElement('canvas');
  c.width = 600; c.height = 120;
  const g = c.getContext('2d');
  g.font = `700 132px ${FUENTE}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('PUEBLA', 300, 66);
  const datos = g.getImageData(0, 0, 600, 120).data;
  return (u, v) => u >= 0 && u <= 1 && v >= 0 && v <= 1 && datos[(Math.floor(v * 119) * 600 + Math.floor(u * 599)) * 4 + 3] > 120;
}

function geoAsiento() {
  const pan = new THREE.BoxGeometry(0.42, 0.09, 0.38);
  pan.translate(0, 0.42, -0.03);
  const resp = new THREE.BoxGeometry(0.42, 0.44, 0.06);
  resp.rotateX(0.14);
  resp.translate(0, 0.66, 0.16);
  return mergeGeometries([pan, resp]);
}

// ── La escena ─────────────────────────────────────────────────────────────────
export function crearEstadio(host, { alTocar } = {}) {
  const { sillas, indice, porTramo } = generarSillas();
  const movil = window.matchMedia?.('(pointer: coarse)').matches;

  const escena = new THREE.Scene();
  escena.background = lienzo(16, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#2a66c2'); gr.addColorStop(0.45, '#6fa3de'); gr.addColorStop(0.8, '#c9def2'); gr.addColorStop(1, '#dbe7f2');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  escena.fog = new THREE.Fog('#d6e3ef', 750, 3600);

  const render = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  render.setPixelRatio(Math.min(window.devicePixelRatio || 1, movil ? 1.5 : 1.75));
  render.toneMapping = THREE.ACESFilmicToneMapping;
  render.toneMappingExposure = 1.0;
  render.shadowMap.enabled = true;
  render.shadowMap.type = THREE.PCFShadowMap;
  host.appendChild(render.domElement);
  const aniso = render.capabilities.getMaxAnisotropy();

  const camara = new THREE.PerspectiveCamera(40, 1, 0.1, 6000);
  const controles = new OrbitControls(camara, render.domElement);
  controles.enableDamping = true;
  controles.dampingFactor = 0.08;
  controles.enablePan = false;

  // Luz de tarde: el sol viene del poniente y la sombra del techo cae sobre la cancha
  escena.add(new THREE.HemisphereLight('#dceaff', '#6d604f', 1.05));
  const sol = new THREE.DirectionalLight('#fff1dc', 2.7);
  sol.position.set(70, 210, 240);
  sol.castShadow = true;
  sol.shadow.mapSize.set(movil ? 2048 : 4096, movil ? 2048 : 4096);
  Object.assign(sol.shadow.camera, { left: -150, right: 150, top: 150, bottom: -150, near: 10, far: 900 });
  sol.shadow.bias = -0.0004;
  sol.shadow.normalBias = 0.6;
  escena.add(sol);

  const mat = (o) => new THREE.MeshStandardMaterial({ roughness: 0.85, side: THREE.DoubleSide, ...o });
  const agregar = (geo, material, { sombra = true, recibe = true } = {}) => {
    const m = new THREE.Mesh(geo, material);
    m.castShadow = sombra; m.receiveShadow = recibe;
    escena.add(m);
    return m;
  };

  // Suelo, plaza con pasto, montañas y nubes
  const suelo = agregar(new THREE.PlaneGeometry(8000, 8000), new THREE.MeshStandardMaterial({ color: '#a9a596', roughness: 1 }), { sombra: false });
  suelo.rotation.x = -Math.PI / 2; suelo.position.y = -0.2;
  const plaza = agregar(new THREE.CircleGeometry(185, 80), new THREE.MeshStandardMaterial({ color: '#cfcbc2', roughness: 1 }), { sombra: false });
  plaza.rotation.x = -Math.PI / 2; plaza.position.y = -0.1;
  for (let k = 0; k < 6; k++) {
    const pasto = agregar(new THREE.RingGeometry(150, 178, 24, 1, k * Math.PI / 3 + 0.15, Math.PI / 3 - 0.3), new THREE.MeshStandardMaterial({ color: '#7da164', roughness: 1 }), { sombra: false });
    pasto.rotation.x = -Math.PI / 2; pasto.position.y = -0.05;
  }
  {
    const n = 160, p = [], idx = [];
    for (let k = 0; k <= n; k++) {
      const a = (k / n) * Math.PI * 2, r = 2700;
      const alto = 140 + 120 * Math.sin(a * 3.1) + 90 * Math.sin(a * 7.3 + 1) + 60 * Math.sin(a * 13.7);
      p.push(Math.cos(a) * r, -5, Math.sin(a) * r, Math.cos(a) * r, Math.max(40, alto + (k % 37 === 0 ? 260 : 0)), Math.sin(a) * r);
      if (k < n) { const q = 2 * k; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx);
    escena.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#8ea3b9', side: THREE.DoubleSide })));
  }
  const texNube = texturaNube();
  for (let k = 0; k < 16; k++) {
    const nube = new THREE.Sprite(new THREE.SpriteMaterial({ map: texNube, transparent: true, opacity: 0.85, depthWrite: false, fog: false }));
    const a = k * 2.3 + Math.random(), r = 900 + Math.random() * 900;
    nube.position.set(Math.cos(a) * r, 280 + Math.random() * 260, Math.sin(a) * r);
    nube.scale.set(320 + Math.random() * 260, 110 + Math.random() * 60, 1);
    escena.add(nube);
  }

  // Cancha: terracota junto a las gradas, pasto y la cancha rayada
  const forma = new THREE.Shape();
  ORDEN.forEach((s, j) => {
    const n = s % 2 ? 16 : 1;
    for (let k = 0; k <= n; k++) { const p = punto(s, k / n, 0); if (j === 0 && k === 0) forma.moveTo(p.x, -p.z); else forma.lineTo(p.x, -p.z); }
  });
  const terracota = agregar(new THREE.ShapeGeometry(forma), mat({ color: '#9a5843', side: THREE.FrontSide }), { sombra: false });
  terracota.rotation.x = -Math.PI / 2;
  const orilla = agregar(new THREE.PlaneGeometry(114, 78), mat({ color: '#468f3e', side: THREE.FrontSide }), { sombra: false });
  orilla.rotation.x = -Math.PI / 2; orilla.position.y = 0.02;
  const texCancha = texturaCancha();
  texCancha.anisotropy = aniso;
  const cancha = agregar(new THREE.PlaneGeometry(105, 68), mat({ map: texCancha, roughness: 0.95, side: THREE.FrontSide }), { sombra: false });
  cancha.rotation.x = -Math.PI / 2; cancha.position.y = 0.04;

  // Porterías y vallas LED junto a la cancha
  const blanco = mat({ color: '#ffffff', roughness: 0.4 });
  const red = new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.25, depthWrite: false });
  for (const lado of [-1, 1]) {
    const x = lado * 52.5;
    for (const z of [-3.66, 3.66]) { const poste = agregar(new THREE.BoxGeometry(0.12, 2.44, 0.12), blanco); poste.position.set(x, 1.22, z); }
    const larguero = agregar(new THREE.BoxGeometry(0.12, 0.12, 7.44), blanco); larguero.position.set(x, 2.44, 0);
    const malla = agregar(new THREE.BoxGeometry(2, 2.44, 7.32), red, { sombra: false }); malla.position.set(x + lado * 1.05, 1.22, 0);
  }
  const texValla = texturaLed([['#0d2a78', '#fff', 'LA FRANJA'], ['#ffffff', '#0d2a78', 'VAMOS PUEBLA'], ['#c8102e', '#fff', 'ESTADIO CUAUHTÉMOC'], ['#0a1633', '#fff', 'KΛIZΣN']]);
  const valla = (largoV, x, z, rotY) => {
    const t = texValla.clone(); t.needsUpdate = true; t.repeat.set(largoV / 26, 1);
    const geo = new THREE.PlaneGeometry(largoV, 0.9), m = new THREE.MeshBasicMaterial({ map: t });
    for (const giro of [0, Math.PI]) {
      const v = agregar(geo, m, { sombra: false, recibe: false });
      v.position.set(x, 0.5, z); v.rotation.y = rotY + giro;
      v.translateZ(0.03);
    }
  };
  valla(96, 0, 38.6, Math.PI); valla(96, 0, -38.6, 0); valla(58, 57.6, 0, -Math.PI / 2); valla(58, -57.6, 0, Math.PI / 2);

  // Concreto: gradas bajas (con escaleras), pasillo, grada alta, muros
  const TODOS = ORDEN;
  const conc = new Malla();
  conc.tira(TODOS, 0, BAJA.y0, BAJA.d0, BAJA.y0);
  for (let i = 0; i < BAJA.filas; i++) {
    const d = BAJA.d0 + BAJA.huella * i, y = BAJA.y0 + BAJA.peralte * i;
    conc.tira(TODOS, d, y, d + BAJA.huella, y).tira(TODOS, d + BAJA.huella, y, d + BAJA.huella, y + BAJA.peralte);
  }
  conc.tira(TODOS, BAJA_FIN, PASILLO_Y, FRENTE, PASILLO_Y);
  conc.tira(TODOS, FRENTE + 0.3, 0, FRENTE + 0.3, PASILLO_Y);
  for (const s of RECTOS) {
    const o = { f0: ALTO[s][0], f1: ALTO[s][1] };
    conc.tira([s], FRENTE, PALCO_Y, 31, PALCO_Y, o).tira([s], 31, PALCO_Y, 31, ALTA.y0 - 0.4, o);
    conc.tira([s], FRENTE, ALTA.y0, ALTA.d0, ALTA.y0, o);
    for (let j = 0; j < ALTA.filas; j++) {
      const d = ALTA.d0 + ALTA.huella * j, y = ALTA.y0 + ALTA.peralte * j;
      conc.tira([s], d, y, d + ALTA.huella, y, o).tira([s], d + ALTA.huella, y, d + ALTA.huella, y + ALTA.peralte, o);
    }
    conc.tira([s], ALTA_FIN, ALTA_TOPE, FONDO, ALTA_TOPE, o).tira([s], FONDO, 0, FONDO, ALTA_TOPE + 2.2, o);
  }
  // Escalón del Lounge (palcos del poniente)
  conc.tira([2], FRENTE + 1.5, PALCO_Y, FRENTE + 1.5, PALCO_Y + 0.35, { f0: 0.3, f1: 0.7 }).tira([2], FRENTE + 1.5, PALCO_Y + 0.35, 31, PALCO_Y + 0.35, { f0: 0.3, f1: 0.7 });
  agregar(conc.geo(), mat({ color: '#c3c0ba', roughness: 0.92 }));

  // Muro frente a la cancha (azul marino) y su pantalla LED
  agregar(new Malla().tira(TODOS, 0, 0, 0, BAJA.y0).geo(), mat({ color: '#14234a' }));
  const texLed = texturaLed([['#0b1f5c', '#fff', 'VAMOS PUEBLA'], ['#0b1f5c', '#ffd23f', 'LA FRANJA'], ['#0b1f5c', '#fff', 'KΛIZΣN']]);
  agregar(new Malla().tira(TODOS, -0.05, 0.2, -0.05, 1.25, { escU: 24 }).geo(), new THREE.MeshBasicMaterial({ map: texLed, side: THREE.DoubleSide }), { sombra: false, recibe: false });

  // Franja blanca alrededor, banda LED, palcos, segunda franja, barandal de vidrio
  const blancoMate = mat({ color: '#f1f2f4', roughness: 0.6 });
  agregar(new Malla().tira(TODOS, FRENTE, PASILLO_Y, FRENTE, PASILLO_Y + 1.36).geo(), blancoMate);
  const texPatro = texturaLed([['#c8102e', '#fff', 'VAMOS PUEBLA'], ['#0d2a78', '#fff', 'LA FRANJA'], ['#ffffff', '#c8102e', 'ESTADIO CUAUHTÉMOC'], ['#0d2a78', '#fff', 'KΛIZΣN']]);
  const texPalcos = texturaPalcos();
  const vidrio = new THREE.MeshStandardMaterial({ color: '#b6d3ee', transparent: true, opacity: 0.28, roughness: 0.08, metalness: 0.3, depthWrite: false, side: THREE.DoubleSide });
  const banda = new Malla(), palcos = new Malla(), franja2 = new Malla(), baranda = new Malla(), tapas = new Malla();
  for (const s of RECTOS) {
    const [fa, fb] = ALTO[s], o = { f0: fa, f1: fb };
    banda.tira([s], FRENTE - 0.02, PASILLO_Y + 1.36, FRENTE - 0.02, PALCO_Y, { ...o, escU: 26 });
    palcos.tira([s], FRENTE, PALCO_Y, FRENTE, PALCO_TOPE, { ...o, escU: 3.4 });
    franja2.tira([s], FRENTE, PALCO_TOPE, FRENTE, ALTA.y0, o);
    baranda.tira([s], FRENTE + 0.2, ALTA.y0, FRENTE + 0.2, ALTA.y0 + 1.0, o);
    for (const f of [fa, fb]) tapas.tapa(s, f, [[FRENTE + 0.3, 0], [FONDO, 0], [FONDO, ALTA_TOPE + 2.2], [ALTA_FIN, ALTA_TOPE + 1.2], [FRENTE, ALTA.y0 + 0.9]]);
  }
  agregar(banda.geo(), new THREE.MeshBasicMaterial({ map: texPatro, side: THREE.DoubleSide }), { sombra: false, recibe: false });
  agregar(palcos.geo(), new THREE.MeshStandardMaterial({ map: texPalcos, transparent: true, opacity: 0.78, roughness: 0.15, metalness: 0.4, side: THREE.DoubleSide }), { sombra: false });
  agregar(franja2.geo(), blancoMate);
  agregar(baranda.geo(), vidrio, { sombra: false, recibe: false });
  agregar(tapas.geo(), mat({ color: '#e7e6e2' }));

  // Techos: uno por lado, blancos arriba, gris oscuro abajo con luces en el borde
  const techoArr = new Malla(), panza = new Malla(), frente = new Malla(), filo = new Malla();
  const T = TECHO;
  for (const s of RECTOS) {
    const o = { f0: ALTO[s][0] - 0.02, f1: ALTO[s][1] + 0.02 };
    techoArr.tira([s], T.dIn, T.yIn + T.grosor, T.dOut, T.yOut + T.grosor, { ...o, escU: 6 });
    panza.tira([s], T.dIn, T.yIn, T.dOut, T.yOut, { ...o, escU: 14 });
    frente.tira([s], T.dIn, T.yIn, T.dIn, T.yIn + T.grosor - 0.4, o);
    filo.tira([s], T.dIn - 0.03, T.yIn + T.grosor - 0.4, T.dIn - 0.03, T.yIn + T.grosor, o);
    for (const f of [o.f0, o.f1]) frente.tapa(s, f, [[T.dIn, T.yIn], [T.dOut, T.yOut], [T.dOut, T.yOut + T.grosor], [T.dIn, T.yIn + T.grosor]]);
  }
  const texTecho = texturaTecho(), texPanza = texturaPanza();
  texPanza.anisotropy = aniso;
  // Los techos se vuelven translúcidos al elegir (dejan ver la Rampa y el Lounge) y opacos en tu vista
  const matsTecho = [mat({ map: texTecho, roughness: 0.5 }), mat({ map: texPanza, roughness: 0.9 }), mat({ color: '#5c6068', roughness: 0.7 }), mat({ color: '#f1f2f4', roughness: 0.6 })];
  matsTecho.forEach((m) => { m.transparent = true; });
  [techoArr, panza, frente, filo].forEach((g, k) => agregar(g.geo(), matsTecho[k]));
  let techoOp = 1;
  // Columnas que cargan los techos
  {
    const g = new THREE.BoxGeometry(1.4, 1, 1.4), puntos = [];
    for (const s of RECTOS) for (let f = ALTO[s][0] + 0.04; f <= ALTO[s][1] - 0.04 + 1e-6; f += (ALTO[s][1] - ALTO[s][0] - 0.08) / 4) puntos.push(punto(s, f, T.dOut - 1.5));
    const cols = new THREE.InstancedMesh(g, mat({ color: '#a9a8a4' }), puntos.length);
    puntos.forEach((p, i) => cols.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(p.x, T.yOut / 2, p.z), new THREE.Quaternion(), new THREE.Vector3(1, T.yOut, 1))));
    cols.castShadow = true; escena.add(cols);
  }

  // Piel ETFE: abombada, sobre columnas, con celosía blanca por dentro y arriba
  const texPiel = texturaPiel();
  texPiel.anisotropy = aniso;
  const piel = new Malla(), NB = 10, alturaPiel = PIEL_Y1 - PIEL_Y0;
  const bombeo = (y) => PIEL + 1.8 * Math.sin(Math.PI * (y - PIEL_Y0) / alturaPiel);
  for (let b = 0; b < NB; b++) {
    const y1 = PIEL_Y0 + alturaPiel * b / NB, y2 = PIEL_Y0 + alturaPiel * (b + 1) / NB;
    piel.tira(TODOS, bombeo(y1), y1, bombeo(y2), y2, { escU: 32, dU: PIEL, v0: b / NB, v1: (b + 1) / NB });
  }
  agregar(piel.geo(), mat({ map: texPiel, roughness: 0.35, metalness: 0.05 }));
  const celosia = new THREE.MeshStandardMaterial({ map: texturaCelosia(false), color: '#ffffff', alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6 });
  agregar(new Malla().tira(TODOS, PIEL - 1.6, PIEL_Y0, PIEL - 1.6, PIEL_Y1, { escU: 6.4, v0: 0, v1: 5 }).geo(), celosia, { sombra: false });
  const remate = new THREE.MeshStandardMaterial({ map: texturaCelosia(true), color: '#ffffff', alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6 });
  agregar(new Malla().tira(TODOS, PIEL + 0.2, PIEL_Y1, PIEL - 1.4, PIEL_Y1 + 1.8, { escU: 3.2 }).geo(), remate, { sombra: false });
  {
    const pasoC = 6.4, puntos = [];
    for (const s of ORDEN) { const n = Math.max(1, Math.round(largo(s, PIEL) / pasoC)); for (let k = 0; k < n; k++) puntos.push(punto(s, k / n, PIEL)); }
    const cols = new THREE.InstancedMesh(new THREE.BoxGeometry(0.7, PIEL_Y0, 0.7), mat({ color: '#8d8f94' }), puntos.length);
    puntos.forEach((p, i) => cols.setMatrixAt(i, new THREE.Matrix4().makeTranslation(p.x, PIEL_Y0 / 2, p.z)));
    cols.castShadow = true; escena.add(cols);
  }

  // Pantallas en las esquinas
  const texPantalla = texturaPantalla();
  for (const s of [1, 3, 5, 7]) {
    const p = punto(s, 0.5, 44);
    const grupo = new THREE.Group();
    const marco = new THREE.Mesh(new THREE.BoxGeometry(15, 8, 0.8), mat({ color: '#1a1d24' }));
    const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(14.2, 7.2), new THREE.MeshBasicMaterial({ map: texPantalla }));
    pantalla.position.z = 0.42;
    grupo.add(marco, pantalla);
    grupo.position.set(p.x, 21, p.z);
    grupo.lookAt(0, 18, 0);
    marco.castShadow = true;
    escena.add(grupo);
    const poste = agregar(new THREE.BoxGeometry(1.2, 17, 1.2), mat({ color: '#9c9ea3' }));
    poste.position.set(p.x, 8.5, p.z);
  }

  // Bocas de los 24 túneles
  {
    const bocas = [], dT = BAJA.d0 + BAJA.huella * 15.5, yT = BAJA.y0 + BAJA.peralte * 13;
    for (const [s, lista] of Object.entries(TUNELES)) for (const t of lista) bocas.push({ s: +s, f: t / BLOQUES(+s) });
    const marco = new THREE.InstancedMesh(new THREE.BoxGeometry(3.2, 2.5, 3.0), mat({ color: '#b6b3ab', roughness: 0.9 }), bocas.length);
    const hueco = new THREE.PlaneGeometry(2.3, 2.05);
    hueco.rotateY(Math.PI); hueco.translate(0, -0.2, -1.52);
    const boca = new THREE.InstancedMesh(hueco, new THREE.MeshBasicMaterial({ color: '#15171c' }), bocas.length);
    const barandal = new THREE.BoxGeometry(3.3, 0.08, 0.08);
    barandal.translate(0, 1.85, -1.4);
    const tubos = new THREE.InstancedMesh(barandal, mat({ color: '#e9ebee', roughness: 0.4, metalness: 0.5 }), bocas.length);
    bocas.forEach(({ s, f }, i) => {
      const p = punto(s, f, dT);
      const m4 = new THREE.Matrix4().compose(new THREE.Vector3(p.x, yT + 1.25, p.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.atan2(p.nx, p.nz), 0)), new THREE.Vector3(1, 1, 1));
      marco.setMatrixAt(i, m4); boca.setMatrixAt(i, m4); tubos.setMatrixAt(i, m4);
    });
    marco.castShadow = true; marco.receiveShadow = true;
    escena.add(marco, boca, tubos);
  }

  // ── Butacas ────────────────────────────────────────────────────────────────
  const letra = mascaraLetras();
  const C = { azul: '#2149b3', rojo: '#9d3531', alto: '#2452bf', lounge: '#20242c', disc: '#eef1f6', letra: '#f4f6fa' };
  const base = sillas.map((s) => {
    let hex = C.azul;
    if (s.nivel === 'baja') {
      if (s.s % 2) hex = C.rojo;
      if (s.s === 6 && letra((s.f - 0.17) / 0.66, 1 - (s.fila - 6) / 22)) hex = C.letra;
    } else hex = C[s.nivel] || C.alto;
    if (s.nivel === 'alta') hex = C.alto;
    return new THREE.Color(hex).multiplyScalar((s.fila % 2 ? 0.96 : 1.03) * (0.96 + Math.random() * 0.06));
  });
  const geoSilla = geoAsiento();
  const sillasMesh = new THREE.InstancedMesh(geoSilla, new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.04 }), sillas.length);
  const matriz = (s, escala = 1) => new THREE.Matrix4().compose(
    new THREE.Vector3(s.x, s.y, s.z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.atan2(s.nx, s.nz), 0)),
    new THREE.Vector3(escala * (s.nivel === 'disc' ? 1.6 : 1), escala, escala * (s.nivel === 'disc' ? 1.6 : 1)));
  sillas.forEach((s, i) => { sillasMesh.setMatrixAt(i, matriz(s)); sillasMesh.setColorAt(i, base[i]); });
  sillasMesh.receiveShadow = true;
  escena.add(sillasMesh);

  // Superficies invisibles para saber qué butaca está bajo el cursor (rápido)
  const toques = [];
  const superficie = (nivel, segs, fa, fb) => {
    const [d1, y1, d2, y2] = PERFIL[nivel];
    const m = new THREE.Mesh(new Malla().tira(segs, d1, y1, d2, y2, { f0: fa, f1: fb }).geo(), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
    m.visible = false; m.userData.nivel = nivel;
    escena.add(m); toques.push(m);
  };
  superficie('baja', TODOS, 0, 1);
  for (const s of RECTOS) superficie('alta', [s], ...ALTO[s]);
  superficie('lounge', [2], 0.3, 0.7);
  superficie('disc', [6], 0.3, 0.7);

  // Brillo por zona (una "alfombra" de luz sobre sus gradas)
  const alfombras = {};
  for (const [id, partes] of Object.entries(RANGOS)) {
    const m = new Malla();
    for (const [nivel, segs, fa, fb] of partes) {
      const [d1, y1, d2, y2] = PERFIL[nivel];
      m.tira(segs, d1, y1 + 0.55, d2, y2 + 0.55, { f0: fa, f1: fb });
    }
    const malla = new THREE.Mesh(m.geo(), new THREE.MeshBasicMaterial({ color: '#9ee2ff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    malla.visible = false;
    escena.add(malla);
    alfombras[id] = malla;
  }

  // Butaca bajo el cursor (blanca) y butaca elegida (amarilla, con halo y rayo)
  const texHalo = texturaHalo();
  const hacerResalte = (color, tamHalo) => {
    const g = new THREE.Group();
    const silla = new THREE.Mesh(geoSilla, new THREE.MeshBasicMaterial({ color }));
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texHalo, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    halo.scale.setScalar(tamHalo); halo.position.y = 0.6;
    g.add(silla, halo); g.visible = false;
    escena.add(g);
    return { g, silla, halo };
  };
  const bajoCursor = hacerResalte('#ffffff', 2.6);
  const elegida = hacerResalte('#ffd23f', 4.2);
  const rayo = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 16, 16, 1, true),
    new THREE.MeshBasicMaterial({ color: '#ffd23f', alphaMap: texturaRayo(), transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  rayo.position.y = 8.9;
  elegida.g.add(rayo);
  const colocar = (r, i) => {
    if (i < 0) { r.g.visible = false; return; }
    const s = sillas[i];
    r.g.position.set(s.x, s.y, s.z);
    r.g.rotation.set(0, Math.atan2(s.nx, s.nz), 0);
    r.silla.scale.setScalar(s.nivel === 'disc' ? 1.6 : 1.1);
    r.g.visible = true;
  };

  // Etiqueta que sigue al cursor
  const tip = document.createElement('div');
  tip.className = 'es-tip';
  host.appendChild(tip);
  const pesos = (n) => '$' + n.toLocaleString('es-MX');

  // ── Colores según lo que se ve ────────────────────────────────────────────────
  const GRIS = new THREE.Color('#5f6672'), LUZ = new THREE.Color('#d6efff'), tmp = new THREE.Color();
  let modo = 'general', zonaSel = null, zonaLuz = null, sillaSel = -1, sillaLuz = -1;
  function pintar() {
    for (let i = 0; i < sillas.length; i++) {
      const z = sillas[i].zona;
      tmp.copy(base[i]);
      if (z === zonaLuz) tmp.lerp(LUZ, 0.38);
      else if (modo === 'zona' && zonaSel && z !== zonaSel) tmp.lerp(GRIS, 0.55).multiplyScalar(0.85);
      sillasMesh.setColorAt(i, tmp);
    }
    sillasMesh.instanceColor.needsUpdate = true;
    for (const [id, m] of Object.entries(alfombras)) m.visible = id === zonaLuz || (modo === 'zona' && id === zonaSel);
  }

  // ── Cámara: vuelos suaves (curva + giro sin voltereta) ───────────────────────
  let anim = null;
  const ARRIBA = new THREE.Vector3(0, 1, 0);
  const aspecto = () => (host.clientWidth || 1) / (host.clientHeight || 1);
  const suave = (k) => k * k * k * (k * (k * 6 - 15) + 10);
  const yawPitch = (d) => [Math.atan2(d.x, d.z), Math.asin(THREE.MathUtils.clamp(d.y, -1, 1))];
  const deYawPitch = (y, p, out) => out.set(Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p));
  function configurar(m) {
    modo = m;
    controles.autoRotate = false;
    if (m === 'vista') {
      Object.assign(controles, { enableZoom: false, rotateSpeed: -0.32, minDistance: 0.6, maxDistance: 0.6, minPolarAngle: 0.6, maxPolarAngle: 2.25 });
    } else {
      Object.assign(controles, { enableZoom: true, rotateSpeed: 0.55, zoomSpeed: 0.8, minDistance: m === 'zona' ? 14 : 90, maxDistance: m === 'zona' ? 160 : 650, minPolarAngle: 0.1, maxPolarAngle: 1.45 });
    }
  }
  function volar(p1, t1, { fov = 40, dur = 2.4, m, c1, c2, giro = [0, 1] }) {
    const p0 = camara.position.clone(), lejos = p0.distanceTo(p1);
    c1 ||= p0.clone().lerp(p1, 1 / 3).addScaledVector(ARRIBA, lejos * 0.1);
    c2 ||= p0.clone().lerp(p1, 2 / 3).addScaledVector(ARRIBA, lejos * 0.1);
    const yp0 = yawPitch(camara.getWorldDirection(new THREE.Vector3()));
    anim = { p0, c1, c2, p1, t1, yp0, yp1: yawPitch(t1.clone().sub(p1).normalize()), f0: camara.fov, f1: fov, ini: performance.now(), dur: dur * 1000, m, giro };
    controles.enabled = false;
    ocultarTip();
  }
  const bezier = new THREE.CubicBezierCurve3();
  const tv = new THREE.Vector3(), dv = new THREE.Vector3();
  function pasoAnim(ahora) {
    const a = anim, k = Math.min(1, (ahora - a.ini) / a.dur), e = suave(k);
    bezier.v0.copy(a.p0); bezier.v1.copy(a.c1); bezier.v2.copy(a.c2); bezier.v3.copy(a.p1);
    bezier.getPoint(e, camara.position);
    const kr = suave(THREE.MathUtils.clamp((k - a.giro[0]) / (a.giro[1] - a.giro[0]), 0, 1));
    let dy = a.yp1[0] - a.yp0[0];
    dy = ((dy + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    deYawPitch(a.yp0[0] + dy * kr, a.yp0[1] + (a.yp1[1] - a.yp0[1]) * kr, dv);
    camara.lookAt(tv.copy(camara.position).add(dv));
    camara.fov = a.f0 + (a.f1 - a.f0) * e;
    camara.updateProjectionMatrix();
    if (k >= 1) {
      anim = null;
      controles.target.copy(a.t1);
      configurar(a.m);
      controles.enabled = true;
      controles.update();
      pintar();
    }
  }

  // Cuánto de la pantalla queda libre (el panel tapa abajo en celular y a la derecha en compu)
  const libre = () => {
    const w = host.clientWidth || 1, h = host.clientHeight || 1;
    return w >= 900 ? { x: (w - 420) / w, y: 1, ox: 210, oy: 0 } : { x: 1, y: 0.56, ox: 0, oy: Math.round(h * 0.22) };
  };
  const vistaGeneral = () => {
    const a = aspecto(), vertical = a < 0.9, fov = vertical ? 50 : 40, l = libre();
    const t = Math.tan(THREE.MathUtils.degToRad(fov / 2));
    const dir = vertical ? new THREE.Vector3(0.62, 0.78, 0.08) : new THREE.Vector3(0.1, 0.74, 0.66);
    const [anchoM, altoM] = vertical ? [112, 122] : [134, 98];      // medio estadio a lo ancho / alto de la imagen
    const dist = Math.max(anchoM / (t * a * l.x), altoM / (t * l.y)) * 1.04;
    return { pos: dir.normalize().multiplyScalar(dist), mira: new THREE.Vector3(0, 4, 0), fov };
  };
  const encuadre = (i) => {
    const s = sillas[i], dentro = new THREE.Vector3(-s.nx, 0, -s.nz), vertical = aspecto() < 0.9;
    const arriba = s.nivel === 'alta' || s.nivel === 'lounge';     // bajo el techo: cámara casi a su altura
    const mira = new THREE.Vector3(s.x, s.y + 0.5, s.z);
    const pos = mira.clone().addScaledVector(dentro, vertical ? 48 : 38).addScaledVector(ARRIBA, arriba ? (vertical ? 6 : 4) : (vertical ? 18 : 14));
    return { pos, mira, fov: vertical ? 50 : 40 };
  };
  const ojoDe = (i) => {
    const s = sillas[i];
    const ojo = new THREE.Vector3(s.x + s.nx * 0.08, s.y + 1.18, s.z + s.nz * 0.08);
    const mira = ojo.clone().add(new THREE.Vector3(s.x * 0.3, 0, s.z * 0.3).sub(ojo).normalize().multiplyScalar(0.6));
    return { ojo, mira, dentro: new THREE.Vector3(-s.nx, 0, -s.nz) };
  };
  const buscar = (id, f, n) => indice[id]?.[f]?.[n - 1] ?? -1;
  let sillaVista = -1;

  function general() {
    const desdeVista = modo === 'vista' && !anim && sillaVista >= 0;
    zonaSel = null; sillaSel = -1; zonaLuz = null; modo = 'general';
    colocar(elegida, -1); colocar(bajoCursor, -1); pintar();
    const v = vistaGeneral();
    const op = { fov: v.fov, dur: 2.6, m: 'general' };
    if (desdeVista) { const { ojo, dentro } = ojoDe(sillaVista); op.c1 = ojo.clone().addScaledVector(dentro, 14).addScaledVector(ARRIBA, 6); op.giro = [0.05, 0.8]; }
    volar(v.pos, v.mira, op);
  }
  function verZona(id, f, n) {
    const i = buscar(id, f, n);
    if (i < 0) return;
    const desdeVista = modo === 'vista' && !anim && sillaVista >= 0;
    zonaSel = id; zonaLuz = null; sillaSel = i; modo = 'zona';
    colocar(elegida, i); colocar(bajoCursor, -1); pintar();
    const { pos, mira, fov } = encuadre(i), op = { fov, dur: 2.4, m: 'zona' };
    if (desdeVista) { const { ojo, dentro } = ojoDe(sillaVista); op.c1 = ojo.clone().addScaledVector(dentro, 12).addScaledVector(ARRIBA, 4); op.giro = [0.05, 0.75]; op.dur = 2.6; }
    volar(pos, mira, op);
  }
  function marcar(id, f, n) {
    const i = buscar(id, f, n);
    if (i < 0 || i === sillaSel) return;
    const cambiaZona = id !== zonaSel;
    zonaSel = id; sillaSel = i;
    colocar(elegida, i);
    if (cambiaZona) pintar();
    const { pos, mira } = encuadre(i);
    if (anim && anim.m === 'zona') {           // en pleno vuelo: solo se mueve el destino
      anim.c2.add(pos.clone().sub(anim.p1));
      anim.p1 = pos; anim.t1 = mira; anim.yp1 = yawPitch(mira.clone().sub(pos).normalize());
    } else if (!anim && modo === 'zona') {     // desliza la cámara conservando el ángulo
      const desplaza = mira.clone().sub(controles.target);
      volar(camara.position.clone().add(desplaza), mira, { fov: camara.fov, dur: 0.9, m: 'zona', c1: camara.position.clone().addScaledVector(desplaza, 1 / 3), c2: camara.position.clone().addScaledVector(desplaza, 2 / 3) });
    }
  }
  function verAsiento(id, f, n) {
    const i = buscar(id, f, n);
    if (i < 0) return;
    const { ojo, mira, dentro } = ojoDe(i);
    sillaVista = i; zonaSel = null; zonaLuz = null; sillaSel = -1; modo = 'vista';
    colocar(elegida, -1); colocar(bajoCursor, -1); pintar();
    const llega = ojo.clone().addScaledVector(dentro, 12).addScaledVector(ARRIBA, 3.5);
    volar(ojo, mira, { fov: 64, dur: 3.0, m: 'vista', c1: camara.position.clone().lerp(llega, 0.5).addScaledVector(ARRIBA, 5), c2: llega, giro: [0.3, 0.97] });
  }
  function resaltar(id) {
    if (modo !== 'general' || anim) return;
    zonaLuz = id || null;
    pintar();
  }
  function zoom(factor) {
    if (anim || modo === 'vista') return;
    const t = controles.target, dir = camara.position.clone().sub(t);
    const dist = THREE.MathUtils.clamp(dir.length() * factor, controles.minDistance, controles.maxDistance);
    const pos = t.clone().add(dir.setLength(dist));
    volar(pos, t.clone(), { fov: camara.fov, dur: 0.6, m: modo, c1: camara.position.clone().lerp(pos, 1 / 3), c2: camara.position.clone().lerp(pos, 2 / 3) });
  }
  function centrar() {
    if (anim) return;
    if (modo === 'general') { const v = vistaGeneral(); volar(v.pos, v.mira, { fov: v.fov, dur: 1.4, m: 'general' }); }
    else if (modo === 'zona' && sillaSel >= 0) { const e = encuadre(sillaSel); volar(e.pos, e.mira, { fov: e.fov, dur: 1.2, m: 'zona' }); }
    else if (modo === 'vista' && sillaVista >= 0) { const { ojo, mira } = ojoDe(sillaVista); volar(ojo, mira, { fov: 64, dur: 0.9, m: 'vista', c1: ojo.clone(), c2: ojo.clone() }); }
  }

  // ── Cursor y toques ─────────────────────────────────────────────────────────
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), dom = render.domElement;
  function sillaEn(cx, cy) {
    const r = dom.getBoundingClientRect();
    ptr.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camara);
    const hit = ray.intersectObjects(toques, false)[0];
    if (!hit) return -1;
    const nivel = hit.object.userData.nivel, { s, f, d } = inverso(hit.point.x, hit.point.z);
    let fila = 1;
    if (nivel === 'baja') fila = THREE.MathUtils.clamp(Math.floor((d - BAJA.d0) / BAJA.huella) + 1, 1, BAJA.filas);
    else if (nivel === 'alta') fila = THREE.MathUtils.clamp(Math.floor((d - ALTA.d0) / ALTA.huella) + 1, 1, ALTA.filas);
    else if (nivel === 'lounge') fila = d < FRENTE + 1.5 ? 1 : 2;
    const lista = porTramo[`${nivel}|${fila}|${s}`];
    if (!lista?.length) return -1;
    let lo = 0, hi = lista.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (sillas[lista[mid]].f < f) lo = mid; else hi = mid; }
    return Math.abs(sillas[lista[lo]].f - f) <= Math.abs(sillas[lista[hi]].f - f) ? lista[lo] : lista[hi];
  }
  function ocultarTip() { tip.classList.remove('on'); dom.style.cursor = ''; }
  function mostrarTip(html, cx, cy) {
    const r = host.getBoundingClientRect();
    tip.innerHTML = html;
    tip.style.transform = `translate(${Math.min(cx - r.left + 16, r.width - 220)}px, ${Math.max(8, cy - r.top - 52)}px)`;
    tip.classList.add('on');
    dom.style.cursor = 'pointer';
  }
  function hover(cx, cy) {
    const i = sillaEn(cx, cy);
    if (i < 0) {
      if (modo === 'general' && zonaLuz) { zonaLuz = null; pintar(); }
      if (sillaLuz >= 0) { sillaLuz = -1; colocar(bajoCursor, -1); }
      ocultarTip();
      return;
    }
    const s = sillas[i], z = ZONA[s.zona];
    if (modo === 'general') {
      if (zonaLuz !== s.zona) { zonaLuz = s.zona; pintar(); }
      mostrarTip(`<b>${z.nombre}</b><span>${z.nivel} · desde ${pesos(z.precio)}</span>`, cx, cy);
    } else if (modo === 'zona') {
      if (sillaLuz !== i) { sillaLuz = i; colocar(bajoCursor, i === sillaSel ? -1 : i); }
      mostrarTip(`<b>Fila ${s.fila} · Asiento ${s.num}</b><span>${z.nombre} · ${pesos(z.precio)}</span>`, cx, cy);
    }
  }
  let pendiente = null, abajo = null;
  const alMover = (e) => { if (e.pointerType !== 'touch') pendiente = [e.clientX, e.clientY]; };
  const alSalir = () => { pendiente = null; if (zonaLuz && modo === 'general') { zonaLuz = null; pintar(); } sillaLuz = -1; colocar(bajoCursor, -1); ocultarTip(); };
  const alBajar = (e) => { abajo = [e.clientX, e.clientY]; };
  const alSubir = (e) => {
    const a = abajo; abajo = null;
    if (!a || anim || modo === 'vista' || Math.hypot(e.clientX - a[0], e.clientY - a[1]) > 6) return;
    const i = sillaEn(e.clientX, e.clientY);
    if (i >= 0) { const s = sillas[i]; alTocar?.({ zona: s.zona, fila: s.fila, asiento: s.num }); }
  };
  dom.addEventListener('pointermove', alMover);
  dom.addEventListener('pointerleave', alSalir);
  dom.addEventListener('pointerdown', alBajar);
  dom.addEventListener('pointerup', alSubir);

  function medir() {
    const w = host.clientWidth || 1, h = host.clientHeight || 1;
    render.setSize(w, h);
    camara.aspect = w / h;
    const l = libre();
    camara.setViewOffset(w, h, l.ox, l.oy, w, h);   // el centro de la imagen queda en la parte libre
    camara.updateProjectionMatrix();
  }
  const obs = new ResizeObserver(medir);
  obs.observe(host);
  medir();

  // Entrada: baja desde lo alto, sin girar
  {
    const v = vistaGeneral();
    camara.position.copy(v.pos.clone().multiplyScalar(3.2).add(new THREE.Vector3(-260, 300, 0)));
    camara.lookAt(0, 0, 0);
    controles.target.set(0, 0, 0);
    configurar('general');
    volar(v.pos, v.mira, { fov: v.fov, dur: 3.4, m: 'general' });
  }

  let raf = 0;
  function cuadro(ahora) {
    raf = requestAnimationFrame(cuadro);
    if (anim) pasoAnim(ahora);
    else {
      controles.update();
      if (pendiente) { const [x, y] = pendiente; pendiente = null; if (modo !== 'vista') hover(x, y); }
    }
    const pulso = 0.5 + 0.5 * Math.sin(ahora / 260);
    const zonaVista = zonaLuz || (modo === 'zona' ? zonaSel : null);
    const meta = modo === 'vista' ? 1 : /^ram-|^lounge/.test(zonaVista || '') ? 0.1 : 0.32;
    if (Math.abs(meta - techoOp) > 0.002) {
      techoOp += (meta - techoOp) * 0.09;
      for (const m of matsTecho) { m.opacity = techoOp; m.depthWrite = techoOp > 0.97; }
    }
    for (const [id, m] of Object.entries(alfombras)) if (m.visible) m.material.opacity = id === zonaLuz ? 0.16 + 0.14 * pulso : 0.09;
    if (elegida.g.visible) { elegida.halo.scale.setScalar(3.4 + 1.6 * pulso); elegida.halo.material.opacity = 0.65 + 0.35 * pulso; }
    if (bajoCursor.g.visible) bajoCursor.halo.material.opacity = 0.7 + 0.3 * pulso;
    render.render(escena, camara);
  }
  raf = requestAnimationFrame(cuadro);

  function destruir() {
    cancelAnimationFrame(raf);
    obs.disconnect();
    dom.removeEventListener('pointermove', alMover);
    dom.removeEventListener('pointerleave', alSalir);
    dom.removeEventListener('pointerdown', alBajar);
    dom.removeEventListener('pointerup', alSubir);
    controles.dispose();
    const vistos = new Set();
    escena.traverse((o) => {
      o.geometry?.dispose();
      for (const m of [].concat(o.material || [])) {
        if (vistos.has(m)) continue;
        vistos.add(m);
        for (const k of ['map', 'alphaMap']) m[k]?.dispose();
        m.dispose();
      }
    });
    escena.background?.dispose?.();
    render.dispose();
    dom.remove();
    tip.remove();
  }

  return { general, verZona, marcar, verAsiento, resaltar, zoom, centrar, destruir };
}
