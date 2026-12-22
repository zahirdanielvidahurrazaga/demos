// ─────────────────────────────────────────────────────────────────────────────
// LA NOCHE PINTADA — escena en capas (18-dic-2026)
//
// Zahir: la terraza 3D «se siente videojuego». Aquí no hay 3D: es UNA PINTURA
// hecha a brochazos, separada en capas como un teatro de papel (cielo →
// volcanes → ciudad lejana → la Estrella → ciudad cercana → terraza → focos).
// Al bajar, la «cámara» se mete dentro del cuadro: cada capa se acerca y se
// mueve según su profundidad. Lo único vivo son las luces (LEDs de la
// Estrella, ventanas, focos, velas) y el humo del Popo.
//
// Misma API que terraza3d.js para que el sitio no cambie:
//   montarEscena(div, { alPintar }) → { pintar, completar, avance,
//   camara({x,y,z}), neon(bool), ponerObra(canvas), destruir }
// Coordenadas «virtuales» del cuadro: 2400 × 1500.
// ─────────────────────────────────────────────────────────────────────────────

import { brochazo as brochazoBase, lino, obraParcial } from './obra';

// brochazo con cuerpo: en el cuadro grande las cerdas delgadas se veían como rayas
function brochazo(x, x0, y0, x1, y1, ancho, color, r, op = {}) {
  if (op.grosor) return brochazoBase(x, x0, y0, x1, y1, ancho, color, r, op);
  const cerdas = op.cerdas || Math.max(4, Math.round(ancho / 5));
  const g = ancho / cerdas;
  return brochazoBase(x, x0, y0, x1, y1, ancho, color, r, { alfa: [0.45, 0.95], ...op, cerdas, grosor: [g * 1.2, g * 2.2] });
}

const W = 2400; const H = 1500;
const CX = W / 2; const CY = H / 2;
const HORIZONTE = 1000;
export const RUEDA2D = { x: 1560, y: 690, r: 245 };

// ── utilerías de color ──
function azar(semilla) {
  let s = semilla >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const hexRgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const variar = (hex, r, c = 14) => { const v = hexRgb(hex).map((x) => Math.max(0, Math.min(255, x + Math.round((r() - 0.5) * 2 * c)))); return `rgb(${v})`; };
const mezclar = (a, b, t) => { const p = hexRgb(a); const q = hexRgb(b); return `#${p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join('')}`; };
const degradado = (cols, t) => { const x = Math.max(0, Math.min(0.9999, t)) * (cols.length - 1); const i = Math.floor(x); return mezclar(cols[i], cols[i + 1], x - i); };
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

const PAL = {
  noche: {
    cielo: ['#0A0F2C', '#161A46', '#2C2358', '#5A3561', '#A35C4E', '#D08A55'],
    volcan: '#231C38', volcanLuz: '#3A2E52', nieve: '#9096B6', humo: '#5A5470',
    lejos: '#1A1430', cerca: ['#120D1C', '#191324', '#20172C'],
    acero: '#BDB6CC', aro: '#E6DCC6', estructura: '#2B2440',
    madera: '#7A4A2C', maderaOsc: '#3E2617', deck: '#2B1D1A', muro: '#17101B', baranda: '#4A4256',
    mesa: '#3A2622', cable: '#1A1420', foco: '#F6D48A', planta: '#1C2A22',
    ventanas: ['#F2B65A', '#F6D48A', '#E89A5A', '#F6E7B8'],
  },
  neon: {
    cielo: ['#04020B', '#0B0520', '#150833', '#220B47', '#2E0D55', '#3B1062'],
    volcan: '#160930', volcanLuz: '#3D1A7A', nieve: '#7B4DFF', humo: '#5B2E9E',
    lejos: '#10061D', cerca: ['#09040F', '#0F0619', '#150822'],
    acero: '#29F0FF', aro: '#FF2BD6', estructura: '#1A0B30',
    madera: '#3A1466', maderaOsc: '#1C0A33', deck: '#120821', muro: '#0B0514', baranda: '#7B4DFF',
    mesa: '#1D0B33', cable: '#0E0619', foco: '#3A2A55', planta: '#0F1A2E',
    ventanas: ['#FF2BD6', '#29F0FF', '#39FF88', '#FFE14A'],
  },
};

// ── las capas (pintadas una vez) ──
// cada pintor recibe ctx en coordenadas virtuales
function pintaCielo(x, r, P, neon) {
  const g = x.createLinearGradient(0, 0, 0, HORIZONTE + 60);
  P.cielo.forEach((c, i) => g.addColorStop(i / (P.cielo.length - 1), c));
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (let y = -30; y < HORIZONTE + 80; y += 16 + r() * 12) {
    let xx = -100;
    while (xx < W + 100) {
      const largo = 200 + r() * 380;
      const col = degradado(P.cielo, y / (HORIZONTE + 60) + (r() - 0.5) * 0.07);
      brochazo(x, xx, y + (r() - 0.5) * 14, xx + largo, y + (r() - 0.5) * 30, 34 + r() * 30, () => variar(col, r, neon ? 9 : 15), r);
      xx += largo * (0.55 + r() * 0.3);
    }
  }
  // nubes bajas, largas
  for (let k = 0; k < 26; k += 1) {
    const y = 540 + r() * 330; const xx = r() * W; const largo = 300 + r() * 500;
    brochazo(x, xx, y, xx + largo, y + (r() - 0.5) * 20, 18 + r() * 16, () => variar(neon ? '#2A0C4E' : '#6A4566', r, 14), r, { alfa: [0.12, 0.35] });
  }
  // la luna
  if (!neon) {
    const lg = x.createRadialGradient(2050, 250, 10, 2050, 250, 260);
    lg.addColorStop(0, 'rgba(246,231,184,0.35)'); lg.addColorStop(1, 'rgba(246,231,184,0)');
    x.fillStyle = lg; x.fillRect(1780, 0, 540, 520);
    for (let k = 0; k < 22; k += 1) brochazo(x, 2018 + r() * 8, 222 + k * 3, 2082 + r() * 8, 224 + k * 3, 8, () => variar('#F3E4B6', r, 10), r, { cerdas: 4, alfa: [0.6, 1] });
  }
}

const POPO = [[180, 1000], [300, 860], [380, 740], [430, 655], [470, 640], [505, 648], [560, 740], [650, 860], [760, 960], [800, 1000]];
const IZTA = [[620, 1000], [720, 880], [820, 790], [900, 745], [960, 730], [1010, 742], [1080, 712], [1140, 724], [1200, 760], [1260, 790], [1330, 850], [1430, 930], [1520, 1000]];
function pintaVolcanes(x, r, P) {
  [IZTA, POPO].forEach((perfil, n) => {
    x.save();
    x.beginPath(); perfil.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.clip();
    const base = n ? P.volcan : mezclar(P.volcan, '#000000', 0.12);
    const g = x.createLinearGradient(0, 640, 0, HORIZONTE); g.addColorStop(0, mezclar(base, P.volcanLuz, 0.35)); g.addColorStop(1, base);
    x.fillStyle = g; x.fillRect(0, 600, W, 420);
    const pico = n ? 1010 : 470;
    for (let k = 0; k < 520; k += 1) {
      const a = 160 + r() * 1400; const b = 640 + r() * 370;
      const lado = a < pico ? -1 : 1; const l = 40 + r() * 90;
      const cima = n ? (a > 820 && a < 1200 ? 730 : 0) : 650;
      const nieve = cima && b < cima + 70 + r() * 40 ? 0.55 + r() * 0.35 : 0;
      const col = nieve ? mezclar(base, P.nieve, nieve) : mezclar(base, P.volcanLuz, r() * 0.25);
      brochazo(x, a, b, a + lado * l, b + l * (0.55 + r() * 0.3), 18 + r() * 16, () => variar(col, r, 8), r);
    }
    // luz de luna sobre las laderas del lado derecho
    for (let k = 0; k < 60; k += 1) {
      const a = 480 + r() * 1000; const b = 660 + r() * 260;
      brochazo(x, a, b, a + 30 + r() * 50, b + 20 + r() * 30, 14, () => variar(P.volcanLuz, r, 10), r, { alfa: [0.15, 0.4] });
    }
    x.restore();
  });
  // bruma del horizonte
  const g = x.createLinearGradient(0, 860, 0, HORIZONTE + 20);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, P === PAL.neon ? 'rgba(255,43,214,0.22)' : 'rgba(216,140,90,0.30)');
  x.fillStyle = g; x.fillRect(0, 860, W, 170);
}

function pintaLejos(x, r, P, luces) {
  let xx = -20;
  while (xx < W + 20) {
    const w = 14 + r() * 40; const h = 8 + r() * r() * 60;
    x.fillStyle = P.lejos; x.fillRect(xx, HORIZONTE - h, w, h + 40);
    for (let y = HORIZONTE - h; y < HORIZONTE + 40; y += 12) brochazo(x, xx, y, xx + w, y + (r() - 0.5) * 2, 7, () => variar(P.lejos, r, 7), r, { cerdas: 3, alfa: [0.75, 1] });
    xx += w * (0.7 + r() * 0.35);
  }
  for (let i = 0; i < 520; i += 1) {
    const px = r() * W; const py = HORIZONTE - r() * r() * 40 + r() * 34;
    luces.push({ capa: 2, x: px, y: py, t: 2.2 + r() * 2.2, k: 'ciudad', c: P.ventanas[Math.floor(r() * (r() < 0.75 ? 2 : 4))], f: r() * 6.28, w: 0.4 + r() * 2 });
  }
}

function pintaEstrella(x, r, P, neon) {
  const { x: cx, y: cy, r: R } = RUEDA2D;
  const piso = 1062;
  // patas en A
  [[-1, 175], [1, 175], [-1, 118], [1, 118]].forEach(([s, d]) => {
    for (let k = 0; k < 6; k += 1) brochazo(x, cx + s * 6, cy + 10 + k * 70, cx + s * (6 + d * ((k + 1) / 6)), cy + 10 + (k + 1) * 75, 13, () => variar(P.estructura, r, 12), r, { cerdas: 5, alfa: [0.8, 1] });
  });
  // tirantes entre patas
  for (let k = 1; k < 5; k += 1) { const y = cy + k * 90; const d = 175 * (k * 90) / (piso - cy); brochazo(x, cx - d, y, cx + d, y, 4, () => variar(P.estructura, r, 12), r, { cerdas: 3 }); }
  // rayos
  for (let i = 0; i < 27; i += 1) {
    const a = (i / 27) * Math.PI * 2;
    brochazo(x, cx + Math.cos(a) * 16, cy + Math.sin(a) * 16, cx + Math.cos(a) * R, cy + Math.sin(a) * R, 4, () => variar(neon ? '#2A1650' : P.acero, r, 16), r, { cerdas: 3, alfa: [0.3, 0.7], grosor: [1, 2.2] });
  }
  // dos aros
  [[R, 14, P.aro], [R * 0.9, 7, P.acero]].forEach(([rr, ancho, col]) => {
    for (let i = 0; i < 48; i += 1) {
      const a0 = (i / 48) * Math.PI * 2; const a1 = ((i + 1.15) / 48) * Math.PI * 2;
      brochazo(x, cx + Math.cos(a0) * rr, cy + Math.sin(a0) * rr, cx + Math.cos(a1) * rr, cy + Math.sin(a1) * rr, ancho, () => variar(neon ? mezclar(col, '#000000', 0.55) : col, r, 14), r, { cerdas: 4, alfa: [0.5, 0.95] });
    }
  });
  // cabinas colgando, derechas
  for (let i = 0; i < 54; i += 1) {
    const a = (i / 54) * Math.PI * 2;
    const px = cx + Math.cos(a) * (R + 4); const py = cy + Math.sin(a) * (R + 4);
    x.fillStyle = variar(neon ? '#1A0B30' : '#2F2A3E', r, 10); x.globalAlpha = 0.95;
    x.beginPath(); x.roundRect(px - 9, py + 3, 18, 20, 5); x.fill();
    x.fillStyle = neon ? 'rgba(41,240,255,0.25)' : 'rgba(246,212,138,0.45)';
    x.fillRect(px - 6, py + 7, 12, 6); x.globalAlpha = 1;
  }
  x.fillStyle = P.aro; x.beginPath(); x.arc(cx, cy, 18, 0, Math.PI * 2); x.fill();
  // la base, que se pierde entre los edificios
  for (let y = piso - 30; y < piso + 10; y += 6) brochazo(x, cx - 220, y, cx + 220, y + 2, 8, () => variar(P.estructura, r, 8), r, { cerdas: 4, alfa: [0.8, 1] });
}

function lucesEstrella(luces) {
  const { x: cx, y: cy, r: R } = RUEDA2D;
  [[R, 108, 0], [R * 0.9, 90, 1]].forEach(([rr, n, aro]) => {
    for (let i = 0; i < n; i += 1) { const a = (i / n) * Math.PI * 2; luces.push({ capa: 3, x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr, t: aro ? 6 : 8, k: 'led', a, aro }); }
  });
  for (let i = 0; i < 27; i += 1) {
    const a = (i / 27) * Math.PI * 2;
    for (let j = 1; j < 7; j += 1) luces.push({ capa: 3, x: cx + Math.cos(a) * R * (j / 7), y: cy + Math.sin(a) * R * (j / 7), t: 5, k: 'led', a, rayo: j / 7 });
  }
  luces.push({ capa: 3, x: cx, y: cy, t: 30, k: 'centro' });
}

function pintaCerca(x, r, P, luces) {
  // azoteas y edificios más cerca: bajan del horizonte hacia la terraza
  for (let fila = 0; fila < 5; fila += 1) {
    const y0 = HORIZONTE + 10 + fila * 34;
    let xx = -40 + r() * 40;
    while (xx < W + 40) {
      const w = 40 + r() * (70 + fila * 30); const h = 16 + r() * (30 + fila * 24);
      const col = P.cerca[Math.floor(r() * 3)];
      x.fillStyle = col; x.fillRect(xx, y0 - h, w, h + 60);
      for (let y = y0 - h; y < y0 + 60; y += 14) brochazo(x, xx, y, xx + w, y + (r() - 0.5) * 3, 10, () => variar(col, r, 7), r, { cerdas: 4, alfa: [0.85, 1] });
      // ventanas
      const n = Math.floor(r() * (3 + fila * 2));
      for (let i = 0; i < n; i += 1) {
        luces.push({ capa: 4, x: xx + 6 + r() * (w - 12), y: y0 - h + 8 + r() * (h + 30), t: 3 + fila * 0.8 + r() * 2, k: 'ventana', c: P.ventanas[Math.floor(r() * (r() < 0.8 ? 2 : 4))], f: r() * 6.28, w: 0.2 + r() * 0.8 });
      }
      xx += w * (0.85 + r() * 0.25);
    }
  }
  // un par de avenidas con alumbrado
  [[0, 1062, 900, 1092], [1300, 1100, 2400, 1070]].forEach(([a, b, c, d]) => {
    for (let i = 0; i <= 30; i += 1) { const t = i / 30; luces.push({ capa: 4, x: a + (c - a) * t, y: b + (d - b) * t + (r() - 0.5) * 3, t: 5, k: 'calle', c: '#F0A050', f: r() * 6.28 }); }
  });
}

// la terraza: barandal, piso, caballetes, mesa
export const CABALLETES = [
  { x: 210, y: 770, w: 300, h: 375, piso: 1560 }, // el de cerca
  { x: 640, y: 960, w: 168, h: 210, piso: 1330 },
  { x: 900, y: 1048, w: 104, h: 130, piso: 1262 },
];
function pintaTerraza(x, r, P, neon, luces) {
  // vidrio con reflejos
  x.fillStyle = neon ? 'rgba(123,77,255,0.10)' : 'rgba(150,160,210,0.10)'; x.fillRect(0, 1120, W, 82);
  for (let k = 0; k < 40; k += 1) { const a = r() * W; brochazo(x, a, 1124, a + 60 + r() * 60, 1198, 10, neon ? 'rgba(160,120,255,0.25)' : 'rgba(220,225,245,0.22)', r, { cerdas: 4, alfa: [0.08, 0.22] }); }
  // postes y pasamanos
  for (let px = 80; px < W; px += 260) brochazo(x, px, 1114, px + 2, 1205, 7, () => variar(P.baranda, r, 10), r, { cerdas: 3 });
  brochazo(x, -20, 1116, W + 20, 1112, 10, () => variar(P.baranda, r, 12), r, { cerdas: 5, alfa: [0.7, 1] });
  // muro bajo
  for (let y = 1200; y < 1250; y += 8) brochazo(x, -20, y, W + 20, y + r() * 3, 11, () => variar(P.muro, r, 6), r, { cerdas: 4, alfa: [0.85, 1] });
  // el piso de madera, en perspectiva
  for (let i = 0; i < 26; i += 1) {
    const y = 1245 + Math.pow(i / 25, 1.7) * 270;
    const alto = 8 + (i / 25) * 22;
    let xx = -60;
    while (xx < W + 60) { const largo = 200 + r() * 300; brochazo(x, xx, y, xx + largo, y + (r() - 0.5) * 4, alto, () => variar(P.deck, r, 10), r, { alfa: [0.75, 1] }); xx += largo * 0.9; }
  }
  // charcos de luz cálida en el piso
  [[600, 1380, 420], [1950, 1390, 460], [1200, 1300, 300]].forEach(([a, b, rad]) => {
    const g = x.createRadialGradient(a, b, 10, a, b, rad);
    g.addColorStop(0, neon ? 'rgba(123,77,255,0.20)' : 'rgba(246,190,110,0.20)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(a - rad, b - rad, rad * 2, rad * 2);
  });
  // caballetes (la tela se dibuja aparte, para poder cambiarla)
  CABALLETES.forEach(({ x: cx, y, w, h, piso }) => {
    const ancho = Math.max(5, w * 0.05);
    const mad = () => variar(P.madera, r, 16); const osc = () => variar(P.maderaOsc, r, 12);
    brochazo(x, cx + w / 2, y - h * 0.16, cx + w / 2 + w * 0.06, piso - (piso - y) * 0.08, ancho * 0.9, osc, r, { cerdas: 4 }); // pata de atrás
    brochazo(x, cx + w * 0.3, y - h * 0.12, cx - w * 0.06, piso, ancho, mad, r, { cerdas: 5 });
    brochazo(x, cx + w * 0.7, y - h * 0.12, cx + w * 1.06, piso, ancho, mad, r, { cerdas: 5 });
    brochazo(x, cx - w * 0.04, y + h + ancho * 0.8, cx + w * 1.04, y + h + ancho * 0.8, ancho * 1.3, mad, r, { cerdas: 5, alfa: [0.8, 1] }); // repisa
    brochazo(x, cx + w * 0.42, y - h * 0.08, cx + w * 0.58, y - h * 0.08, ancho, mad, r, { cerdas: 4 }); // prensa de arriba
    // sombra de la tela y canto
    x.fillStyle = 'rgba(0,0,0,0.35)'; x.fillRect(cx + w * 0.02, y + h * 0.02, w, h);
    x.fillStyle = neon ? '#1A0B30' : '#D9CFBF'; x.fillRect(cx + w, y, Math.max(3, w * 0.025), h);
  });
  // la mesa con velas, a la derecha
  const mx = 2150; const my = 1330;
  for (let k = 0; k < 4; k += 1) brochazo(x, mx - 30 + k * 18, my + 20, mx - 50 + k * 30, 1520, 12, () => variar(P.cable, r, 8), r, { cerdas: 4 });
  x.save(); x.beginPath(); x.ellipse(mx, my, 300, 52, 0, 0, Math.PI * 2); x.clip();
  for (let y = my - 60; y < my + 60; y += 7) brochazo(x, mx - 320, y, mx + 320, y + r() * 3, 10, () => variar(P.mesa, r, 10), r, { alfa: [0.8, 1] });
  x.restore();
  brochazo(x, mx - 300, my + 6, mx + 300, my + 8, 6, () => variar(P.maderaOsc, r, 8), r, { cerdas: 3 });
  [[mx - 160, my - 8], [mx + 40, my - 22], [mx + 170, my + 4]].forEach(([a, b], i) => {
    // copas
    x.strokeStyle = neon ? 'rgba(41,240,255,0.55)' : 'rgba(235,225,215,0.55)'; x.lineWidth = 3;
    x.beginPath(); x.moveTo(a + 30, b); x.lineTo(a + 30, b - 34); x.stroke();
    x.beginPath(); x.ellipse(a + 30, b - 52, 17, 22, 0, 0, Math.PI); x.stroke();
    x.fillStyle = neon ? 'rgba(255,43,214,0.5)' : 'rgba(120,20,40,0.75)'; x.beginPath(); x.ellipse(a + 30, b - 46, 14, 12, 0, 0, Math.PI); x.fill();
    // vela en frasco
    if (i !== 1) {
      x.fillStyle = neon ? 'rgba(123,77,255,0.35)' : 'rgba(250,220,170,0.35)'; x.fillRect(a - 30, b - 34, 28, 34);
      luces.push({ capa: 5, x: a - 16, y: b - 30, t: 40, k: 'vela', f: r() * 6.28 });
    }
  });
  // plantas en las orillas
  [[40, 1450, 1], [2380, 1250, -1]].forEach(([a, b, s]) => {
    for (let k = 0; k < 26; k += 1) {
      const ang = -Math.PI / 2 + s * (r() - 0.2) * 1.3; const l = 120 + r() * 220;
      brochazo(x, a, b, a + Math.cos(ang) * l, b + Math.sin(ang) * l, 16 + r() * 14, () => variar(P.planta, r, 12), r, { cerdas: 6, alfa: [0.7, 1] });
    }
  });
  // la luz negra del barandal (solo se enciende en neón)
  for (let px = 0; px <= W; px += 60) luces.push({ capa: 5, x: px, y: 1112, t: 30, k: 'uv' });
}

function catenaria(x0, y0, x1, y1, caida, n) {
  const p = [];
  for (let i = 0; i <= n; i += 1) { const t = i / n; p.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * caida]); }
  return p;
}
const SERIES = [[-60, 70, 1250, 230, 120, 16], [1250, 230, 2460, 40, 130, 16], [-60, 330, 2460, 380, 160, 30]];
function pintaFocos(x, r, P, neon, luces) {
  SERIES.forEach(([a, b, c, d, caida, n], s) => {
    const p = catenaria(a, b, c, d, caida, n * 3);
    for (let i = 1; i < p.length; i += 1) brochazo(x, p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], 3, () => variar(P.cable, r, 6), r, { cerdas: 2, alfa: [0.8, 1], grosor: [1.5, 2.5] });
    for (let i = 1; i < n; i += 1) {
      const [px, py] = p[i * 3];
      x.fillStyle = P.cable; x.fillRect(px - 3, py, 6, 10);
      x.fillStyle = neon ? '#3A2A55' : '#F6E2B0'; x.beginPath(); x.ellipse(px, py + 20, 9, 12, 0, 0, Math.PI * 2); x.fill();
      luces.push({ capa: 6, x: px, y: py + 20, t: 34 + s * 4, k: 'foco', f: r() * 6.28 });
    }
  });
}

function pintaCielo2(luces, r) { // estrellas que titilan
  for (let i = 0; i < 160; i += 1) luces.push({ capa: 0, x: r() * W, y: r() * r() * 700, t: 2 + r() * 3.2, k: 'estrella', f: r() * 6.28, w: 0.5 + r() * 2.5 });
}

const CAPAS = [
  { d: 0.0, pinta: (x, r, P, n) => pintaCielo(x, r, P, n) },
  { d: 0.08, pinta: (x, r, P) => pintaVolcanes(x, r, P) },
  { d: 0.16, pinta: (x, r, P, n, l) => pintaLejos(x, r, P, l) },
  { d: 0.24, pinta: (x, r, P, n) => pintaEstrella(x, r, P, n) },
  { d: 0.36, pinta: (x, r, P, n, l) => pintaCerca(x, r, P, l) },
  { d: 0.78, pinta: (x, r, P, n, l) => pintaTerraza(x, r, P, n, l) },
  { d: 1.0, pinta: (x, r, P, n, l) => pintaFocos(x, r, P, n, l) },
];

// ── destellos (sprites de luz) ──
const sprites = new Map();
function sprite(color) {
  if (sprites.has(color)) return sprites.get(color);
  const c = lienzo(64, 64); const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.12, color); g.addColorStop(0.4, `${color}55`); g.addColorStop(1, `${color}00`);
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  sprites.set(color, c);
  return c;
}
const hsl = (h) => { const f = (n) => { const k = (n + h / 30) % 12; const v = 0.5 - 0.5 * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return Math.round(v * 255).toString(16).padStart(2, '0'); }; return `#${f(0)}${f(8)}${f(4)}`; };
const ARCOIRIS = Array.from({ length: 24 }, (_, i) => hsl(i * 15));

// humo del Popocatépetl
function bocanada(r) {
  const c = lienzo(200, 140); const x = c.getContext('2d');
  for (let k = 0; k < 9; k += 1) {
    const a = 50 + r() * 100; const b = 45 + r() * 50; const rad = 22 + r() * 30;
    const g = x.createRadialGradient(a, b, 0, a, b, rad);
    g.addColorStop(0, 'rgba(150,142,170,0.22)'); g.addColorStop(1, 'rgba(150,142,170,0)');
    x.fillStyle = g; x.fillRect(a - rad, b - rad, rad * 2, rad * 2);
  }
  return c;
}

export function montarEscena(contenedor, { alPintar } = {}) {
  const lienzoVista = lienzo(10, 10);
  lienzoVista.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  contenedor.appendChild(lienzoVista);
  const ctx = lienzoVista.getContext('2d');

  // calidad de las capas según la pantalla
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const q = Math.max(0.5, Math.min(1, (window.innerWidth * dpr) / 2200));

  function pintarJuego(neon) {
    const P = PAL[neon ? 'neon' : 'noche'];
    const luces = [];
    const capas = CAPAS.map((cap, i) => {
      const c = lienzo(W * q, H * q); const x = c.getContext('2d');
      x.scale(q, q);
      cap.pinta(x, azar(900 + i * 17), P, neon, luces);
      return c;
    });
    if (!neon) { lucesEstrella(luces); pintaCielo2(luces, azar(5)); }
    const tela = CABALLETES.map((_, i) => obraParcial({ neon, capas: [2.5, 3, 1.6][i], semilla: 2412 + (neon ? 0 : 0), w: 360, h: 450 }));
    return { capas, luces, tela };
  }
  const noche = pintarJuego(false);
  let neonJ = null; // se pinta la primera vez que se pide
  const humo = Array.from({ length: 3 }, (_, i) => bocanada(azar(40 + i)));

  // ── tapa de lino (lo que se pinta para ver) ──
  let vw = 1; let vh = 1;
  const mascara = lienzo(900, 500); const mctx = mascara.getContext('2d');
  let tapa = lienzo(10, 10); let tctx = tapa.getContext('2d');
  let grano = lienzo(10, 10);
  let completa = false; let tapaAlfa = 1; let tFin = 0;
  function rehacerTapa() {
    tapa = lienzo(vw, vh); tctx = tapa.getContext('2d');
    const tile = lino(512, 512, '#EEE7DB');
    tctx.fillStyle = tctx.createPattern(tile, 'repeat'); tctx.fillRect(0, 0, vw, vh);
    tctx.globalCompositeOperation = 'destination-out';
    tctx.drawImage(mascara, 0, 0, vw, vh);
    tctx.globalCompositeOperation = 'source-over';
    grano = lienzo(vw, vh); const g = grano.getContext('2d');
    g.fillStyle = g.createPattern(lino(512, 512, '#808080'), 'repeat'); g.fillRect(0, 0, vw, vh);
  }
  const medir = () => {
    const w = contenedor.clientWidth || window.innerWidth; const h = contenedor.clientHeight || window.innerHeight;
    vw = Math.round(w * dpr); vh = Math.round(h * dpr);
    lienzoVista.width = vw; lienzoVista.height = vh;
    const nuevoAlto = Math.round(900 * (h / w));
    if (mascara.height !== nuevoAlto) {
      const antes = lienzo(mascara.width, mascara.height); antes.getContext('2d').drawImage(mascara, 0, 0);
      mascara.height = nuevoAlto; mctx.drawImage(antes, 0, 0, 900, nuevoAlto);
    }
    rehacerTapa();
  };
  const ro = new ResizeObserver(medir); ro.observe(contenedor); medir();

  function pintar(x0, y0, x1, y1, ancho = 0.09) {
    const M = mascara.width; const N = mascara.height;
    mctx.globalAlpha = 0.6; mctx.strokeStyle = '#fff'; mctx.lineCap = 'round'; mctx.lineWidth = ancho * M * 0.8;
    mctx.beginPath(); mctx.moveTo(x0 * M, y0 * N); mctx.lineTo(x1 * M, y1 * N); mctx.stroke(); mctx.globalAlpha = 1;
    brochazo(mctx, x0 * M, y0 * N, x1 * M, y1 * N, ancho * M, '#fff', Math.random, { alfa: [0.5, 1], grosor: [2, 6] });
    // en la tapa, a resolución completa: borra con las mismas cerdas
    tctx.globalCompositeOperation = 'destination-out';
    tctx.globalAlpha = 0.6; tctx.strokeStyle = '#000'; tctx.lineCap = 'round'; tctx.lineWidth = ancho * vw * 0.8;
    tctx.beginPath(); tctx.moveTo(x0 * vw, y0 * vh); tctx.lineTo(x1 * vw, y1 * vh); tctx.stroke(); tctx.globalAlpha = 1;
    brochazo(tctx, x0 * vw, y0 * vh, x1 * vw, y1 * vh, ancho * vw, '#000', Math.random, { alfa: [0.5, 1], grosor: [2 * dpr, 6 * dpr] });
    tctx.globalCompositeOperation = 'source-over';
  }
  function avance() {
    if (completa) return 1;
    const d = mctx.getImageData(0, 0, mascara.width, mascara.height).data;
    let si = 0; let n = 0;
    for (let i = 3; i < d.length; i += 4 * 61) { n += 1; if (d[i] > 120) si += 1; }
    return si / n;
  }
  let auto = null;
  function completar(dur = 1400) {
    if (completa || auto) return;
    const t0 = performance.now();
    auto = () => {
      const t = Math.min(1, (performance.now() - t0) / dur);
      for (let k = 0; k < 3; k += 1) {
        const y = (Math.floor(Math.random() * 9) + 0.5) / 9 + (Math.random() - 0.5) * 0.08; const xx = Math.random();
        pintar(xx - 0.25, y + (Math.random() - 0.5) * 0.05, xx + 0.25, y + (Math.random() - 0.5) * 0.05, 0.16);
      }
      if (t >= 1) { completa = true; auto = null; tFin = performance.now(); alPintar?.(1); }
    };
  }

  // ── cámara: se mete en el cuadro ──
  const meta = { x: 0, y: 0, z: 1 }; const cam = { ...meta };
  const raton = { x: 0, y: 0 }; const ratonS = { x: 0, y: 0 };
  const alMover = (ev) => { raton.x = (ev.clientX / window.innerWidth - 0.5) * 2; raton.y = (ev.clientY / window.innerHeight - 0.5) * 2; };
  window.addEventListener('pointermove', alMover, { passive: true });
  function camara({ x = 0, y = 0, z = 1 }) { meta.x = x; meta.y = y; meta.z = z; }

  let neonMeta = 0; let neonV = 0;
  function neon(on) {
    neonMeta = on ? 1 : 0;
    if (on && !neonJ) neonJ = pintarJuego(true);
  }
  let obraPropia = null;
  function ponerObra(c) { obraPropia = c; }

  // transformación de una capa según su profundidad
  function xf(d) {
    const k = 0.2 + 0.8 * d;
    const s0 = Math.max(vw / 2150, vh / 1300);
    const por = vw < vh ? 330 : vw < vh * 1.4 ? 150 : 0; // en vertical, la Estrella al centro
    const zl = 1 + (cam.z - 1) * k;
    const s = s0 * zl;
    // en pantallas anchas el centro baja hacia el horizonte (si no, se ve puro cielo)
    const vista = Math.min(1300, vh / s0);
    const baja = Math.max(0, (1300 - vista) * 0.32);
    const fx = CX + (cam.x + por) * k - ratonS.x * 24 * d; const fy = CY + baja * (1 - k * 0.3) + cam.y * k - ratonS.y * 14 * d;
    return { s, ox: vw / 2 - fx * s, oy: vh / 2 - fy * s };
  }

  function dibujarLuces(lista, capa, T, t, alfaJuego, modo, vNeon) {
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < lista.length; i += 1) {
      const l = lista[i]; if (l.capa !== capa) continue;
      let col = l.c || '#F6D48A'; let a = 1; let tam = l.t;
      switch (l.k) {
        case 'estrella': a = 0.45 + 0.55 * Math.abs(Math.sin(t * l.w + l.f)); col = '#E8E6FF'; break;
        case 'ciudad': a = 0.55 + 0.45 * Math.sin(t * l.w + l.f); break;
        case 'ventana': a = 0.7 + 0.3 * Math.sin(t * l.w + l.f); break;
        case 'calle': a = 0.8; break;
        case 'foco': a = (0.85 + 0.15 * Math.sin(t * 3 + l.f)) * (1 - vNeon); col = '#F6CF85'; break;
        case 'vela': a = 0.7 + 0.25 * Math.sin(t * 11 + l.f) + Math.random() * 0.12; col = vNeon > 0.5 ? '#B48CFF' : '#F4A64C'; break;
        case 'uv': a = vNeon * (0.45 + 0.15 * Math.sin(t * 2 + l.x)); col = '#8A4DFF'; break;
        case 'centro': a = 0.9; col = '#FFFFFF'; break;
        case 'led': {
          const ang = l.a + (l.rayo ? 0 : 0);
          if (modo === 0) { // arcoíris que corre
            col = ARCOIRIS[Math.floor(((ang / (Math.PI * 2)) * 24 + t * 6 + (l.rayo || 0) * 8) % 24 + 24) % 24]; a = 0.95;
          } else if (modo === 1) { // destellos blancos
            const s = Math.sin(t * 9 + l.x * 0.37 + l.y * 0.11); col = '#FFF6E6'; a = s > 0.6 ? 1 : 0.18;
          } else { // latido rosa/azul desde el centro
            const onda = Math.sin(t * 3 - (l.rayo ?? 1) * 6); col = onda > 0 ? '#FF3DDB' : '#3D8BFF'; a = 0.35 + 0.65 * Math.abs(onda);
          }
          a *= 1 + vNeon * 0.3;
          break;
        }
        default:
      }
      if (a <= 0.01) continue;
      const px = T.ox + l.x * T.s; const py = T.oy + l.y * T.s; const r = tam * T.s * 1.6;
      if (px < -r || py < -r || px > vw + r || py > vh + r) continue;
      ctx.globalAlpha = Math.min(1, a) * alfaJuego;
      ctx.drawImage(sprite(col), px - r, py - r, r * 2, r * 2);
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }

  function dibujarJuego(J, alfa, t, modo, vNeon) {
    if (!J || alfa <= 0.001) return;
    J.capas.forEach((c, i) => {
      const T = xf(CAPAS[i].d);
      ctx.globalAlpha = alfa;
      ctx.drawImage(c, T.ox, T.oy, W * T.s, H * T.s);
      ctx.globalAlpha = 1;
      if (i === 1) { // el humo del Popo, en la capa de volcanes
        humo.forEach((h, k) => {
          const f = ((t / 26 + k / 3) % 1);
          const px = T.ox + (470 + f * 260) * T.s; const py = T.oy + (620 - f * 220) * T.s; const sz = (110 + f * 260) * T.s;
          ctx.globalAlpha = alfa * Math.sin(f * Math.PI) * 0.8;
          ctx.drawImage(h, px - sz / 2, py - sz * 0.35, sz, sz * 0.7);
        });
        ctx.globalAlpha = 1;
      }
      if (i === 5) { // las telas de los caballetes
        CABALLETES.forEach((cab, k) => {
          const img = k === 0 && obraPropia ? obraPropia : J.tela[k];
          ctx.globalAlpha = alfa;
          const bx = T.ox + cab.x * T.s; const by = T.oy + cab.y * T.s; const bw = cab.w * T.s; const bh = cab.h * T.s;
          ctx.drawImage(img, bx, by, bw, bh);
          // bastidor: orilla clara de tela y una sombra de luz cálida desde arriba
          ctx.strokeStyle = vNeon > 0.5 ? 'rgba(123,77,255,0.6)' : 'rgba(225,212,190,0.85)'; ctx.lineWidth = Math.max(1, bw * 0.018);
          ctx.strokeRect(bx, by, bw, bh);
          const sombra = ctx.createLinearGradient(0, by, 0, by + bh);
          sombra.addColorStop(0, 'rgba(255,220,160,0.10)'); sombra.addColorStop(1, 'rgba(0,0,0,0.28)');
          ctx.fillStyle = sombra; ctx.fillRect(bx, by, bw, bh);
        });
        ctx.globalAlpha = 1;
      }
      dibujarLuces(J.luces, i, T, t, alfa, modo, vNeon);
      // las luces de la Estrella y las estrellas viven en el juego de noche: también se ven en neón
      if (J === neonJ && (i === 0 || i === 3)) dibujarLuces(noche.luces, i, T, t, alfa, modo, vNeon);
    });
  }

  // ── el ciclo ──
  let visible = true;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 });
  io.observe(contenedor);
  let raf = 0; let previo = performance.now(); const t0 = previo;
  const ciclo = () => {
    raf = requestAnimationFrame(ciclo);
    if (!visible || document.hidden) return;
    const ahora = performance.now();
    const dt = Math.min(0.05, (ahora - previo) / 1000); previo = ahora;
    const t = (ahora - t0) / 1000;
    if (auto) auto();
    const k = 1 - Math.exp(-dt * 2.4);
    cam.x += (meta.x - cam.x) * k; cam.y += (meta.y - cam.y) * k; cam.z += (meta.z - cam.z) * k;
    ratonS.x += (raton.x - ratonS.x) * k; ratonS.y += (raton.y - ratonS.y) * k;
    neonV += (neonMeta - neonV) * (1 - Math.exp(-dt * 3));
    const ciclo9 = (t / 9) % 3; const modo = Math.floor(ciclo9);

    ctx.fillStyle = '#07060E'; ctx.fillRect(0, 0, vw, vh);
    dibujarJuego(noche, 1, t, modo, neonV);
    if (neonJ) dibujarJuego(neonJ, neonV, t, modo, neonV);
    // grano de tela y viñeta: todo es un cuadro
    ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = 0.22; ctx.drawImage(grano, 0, 0); ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    const v = ctx.createRadialGradient(vw / 2, vh / 2, Math.min(vw, vh) * 0.35, vw / 2, vh / 2, Math.max(vw, vh) * 0.75);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.45)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, vw, vh);
    // la tapa de lino
    if (completa && tapaAlfa > 0) tapaAlfa = Math.max(0, 1 - (ahora - tFin) / 700);
    if (tapaAlfa > 0) { ctx.globalAlpha = tapaAlfa; ctx.drawImage(tapa, 0, 0); ctx.globalAlpha = 1; }
  };
  ciclo();

  return {
    pintar, completar, avance, camara, neon, ponerObra,
    lienzo: lienzoVista,
    destruir() {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      window.removeEventListener('pointermove', alMover);
      lienzoVista.remove();
    },
  };
}
