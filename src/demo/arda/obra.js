// ─────────────────────────────────────────────────────────────────────────────
// LA OBRA DE ESTA NOCHE — «Noche sobre la Estrella» (18-dic-2026)
//
// Se pinta con código, a brochazos (cerdas con jitter), en TRES capas como la
// enseña la instructora: fondo → figura → luces. La usan:
//   · ObraGuiada.jsx (la pintas tú, capa por capa)
//   · terraza3d.js (los lienzos de los caballetes, a medio pintar)
// `neon: true` = la misma obra para la Noche Neón (luz negra, fluorescente).
// Todo determinista con semilla: misma obra cada vez.
// ─────────────────────────────────────────────────────────────────────────────

export const OBRA_W = 800;
export const OBRA_H = 1000;

export const CAPAS = [
  {
    id: 'fondo', nombre: 'El cielo', ancho: 96,
    consejo: 'Brochazos largos, de lado a lado. Sin miedo a las orillas: el cielo nunca es parejo.',
  },
  {
    id: 'figura', nombre: 'La Estrella', ancho: 38,
    consejo: 'Sigue la rueda. Primero el aro, luego los rayos hacia el centro, y abajo la ciudad.',
  },
  {
    id: 'luces', nombre: 'Las luces', ancho: 22,
    consejo: 'Toques cortitos, con la punta. Aquí es donde la noche se prende.',
  },
];

export const PALETAS = {
  noche: {
    fondo: ['#0D1230', '#1D1D4A', '#3A2456', '#7A3E5C', '#C9744A'],
    figura: ['#E9DFC8', '#B9C2D6', '#13101F', '#2A2338'],
    luces: ['#F2B65A', '#F6E7B8', '#E8577A', '#7FD6E8', '#FFFFFF'],
  },
  neon: {
    fondo: ['#07040F', '#120827', '#1F0B3D', '#2B0F52', '#3A0E5E'],
    figura: ['#29F0FF', '#FF2BD6', '#0A0614', '#1A0B2E'],
    luces: ['#FFE14A', '#39FF88', '#FF2BD6', '#29F0FF', '#FFFFFF'],
  },
};

function azar(semilla) {
  let s = semilla >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const lienzoNuevo = (w = OBRA_W, h = OBRA_H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

function hexRgb(hex) { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function variar(hex, r, cuanto = 14) {
  const [a, b, c] = hexRgb(hex);
  const j = () => Math.round((r() - 0.5) * 2 * cuanto);
  const f = (v) => Math.max(0, Math.min(255, v + j()));
  return `rgb(${f(a)},${f(b)},${f(c)})`;
}
function mezclar(h1, h2, t) {
  const a = hexRgb(h1); const b = hexRgb(h2);
  return `#${a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
}
function degradado(colores, t) {
  const x = Math.max(0, Math.min(0.9999, t)) * (colores.length - 1);
  const i = Math.floor(x);
  return mezclar(colores[i], colores[i + 1], x - i);
}

// Un brochazo: muchas cerdas paralelas con jitter. Exportado: la obra guiada lo
// usa para pintar la máscara con la misma textura.
export function brochazo(ctx, x0, y0, x1, y1, ancho, color, r = Math.random, opciones = {}) {
  const { cerdas = Math.max(6, Math.round(ancho / 3)), alfa = [0.35, 0.9], grosor = [1.5, 4.5] } = opciones;
  const dx = x1 - x0; const dy = y1 - y0;
  const largo = Math.hypot(dx, dy) || 1;
  const nx = -dy / largo; const ny = dx / largo;
  ctx.lineCap = 'round';
  for (let k = 0; k < cerdas; k += 1) {
    const o = (k / (cerdas - 1 || 1) - 0.5) * ancho + (r() - 0.5) * 6;
    // las cerdas de la orilla cargan menos pintura
    const borde = 1 - Math.abs(k / (cerdas - 1 || 1) - 0.5) * 1.3;
    ctx.globalAlpha = (alfa[0] + r() * (alfa[1] - alfa[0])) * Math.max(0.25, borde);
    ctx.strokeStyle = typeof color === 'function' ? color() : color;
    ctx.lineWidth = grosor[0] + r() * (grosor[1] - grosor[0]);
    ctx.beginPath();
    ctx.moveTo(x0 + nx * o + (r() - 0.5) * 3, y0 + ny * o + (r() - 0.5) * 3);
    ctx.lineTo(x1 + nx * o + (r() - 0.5) * 3, y1 + ny * o + (r() - 0.5) * 3);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// trazo a lo largo de una curva (lista de puntos), en tramos
function trazo(ctx, puntos, ancho, color, r, op) {
  for (let i = 1; i < puntos.length; i += 1) brochazo(ctx, puntos[i - 1][0], puntos[i - 1][1], puntos[i][0], puntos[i][1], ancho, color, r, op);
}

// geometría compartida: la rueda y el horizonte
export const RUEDA = { cx: 470, cy: 470, r: 255 };
const HORIZONTE = 790;
const VOLCANES = [ // Popocatépetl e Iztaccíhuatl, lejos, a la izquierda
  [0, 790], [40, 720], [120, 650], [190, 600], [215, 596], [250, 640], [300, 690], [340, 660], [400, 640], [440, 650], [480, 690], [530, 720], [600, 760], [800, 790],
];

function capaFondo(pal, r, neon) {
  const c = lienzoNuevo(); const x = c.getContext('2d');
  // base de color para que no queden huecos
  const g = x.createLinearGradient(0, 0, 0, OBRA_H);
  pal.forEach((col, i) => g.addColorStop(i / (pal.length - 1), col));
  x.fillStyle = g; x.globalAlpha = 0.85; x.fillRect(0, 0, OBRA_W, OBRA_H); x.globalAlpha = 1;
  // brochazos horizontales, un poco curvos, con el color del degradado
  for (let y = -20; y < OBRA_H + 20; y += 15 + r() * 10) {
    let xx = -60;
    while (xx < OBRA_W + 60) {
      const largo = 120 + r() * 220;
      const t = y / OBRA_H + (r() - 0.5) * 0.08;
      const col = degradado(pal, t);
      brochazo(x, xx, y + (r() - 0.5) * 10, xx + largo, y + (r() - 0.5) * 22, 26 + r() * 24, () => variar(col, r, neon ? 10 : 16), r);
      xx += largo * (0.6 + r() * 0.3);
    }
  }
  // los volcanes, lejos
  x.save();
  x.beginPath(); VOLCANES.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.lineTo(800, 1000); x.lineTo(0, 1000); x.closePath(); x.clip();
  const volcan = neon ? '#2A0E4A' : '#2A2240';
  for (let y = 590; y < HORIZONTE + 10; y += 9) brochazo(x, -20, y + r() * 6, 820, y + r() * 8, 22, () => variar(volcan, r, 10), r);
  // nieve en las puntas
  x.restore();
  const nieve = neon ? '#7A3CFF' : '#9FA6C2';
  for (let k = 0; k < 26; k += 1) {
    const a = 150 + r() * 120; const b = 600 + r() * 30;
    brochazo(x, a, b, a + 10 + r() * 30, b + 18 + r() * 20, 8, () => variar(nieve, r, 12), r, { alfa: [0.2, 0.55] });
  }
  // el resplandor de la ciudad en el horizonte
  const glow = x.createLinearGradient(0, HORIZONTE - 120, 0, HORIZONTE + 30);
  glow.addColorStop(0, 'rgba(0,0,0,0)');
  glow.addColorStop(1, neon ? 'rgba(255,43,214,0.28)' : 'rgba(230,140,80,0.35)');
  x.fillStyle = glow; x.fillRect(0, HORIZONTE - 120, OBRA_W, 150);
  // la parte de abajo (la terraza, casi negra)
  for (let y = HORIZONTE; y < OBRA_H + 20; y += 12) brochazo(x, -40, y + r() * 6, 840, y + r() * 10, 26, () => variar(neon ? '#0A0614' : '#151020', r, 8), r);
  return c;
}

function puntosArco(cx, cy, rr, a0, a1, n) {
  const p = [];
  for (let i = 0; i <= n; i += 1) { const a = a0 + (a1 - a0) * (i / n); p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
  return p;
}

function capaFigura(pal, r) {
  const c = lienzoNuevo(); const x = c.getContext('2d');
  const { cx, cy, r: R } = RUEDA;
  const [aro, acero, ciudad, ciudad2] = pal;
  // patas (A) desde el centro hasta el piso
  const piso = HORIZONTE + 30;
  [[-1, 0.42], [1, 0.42], [-1, 0.25], [1, 0.25]].forEach(([s, f]) => {
    trazo(x, [[cx, cy], [cx + s * R * f * 0.5, (cy + piso) / 2], [cx + s * R * f, piso]], 12, () => variar(acero, r, 18), r, { cerdas: 5 });
  });
  // los rayos
  const rayos = 27;
  for (let i = 0; i < rayos; i += 1) {
    const a = (i / rayos) * Math.PI * 2;
    brochazo(x, cx + Math.cos(a) * 14, cy + Math.sin(a) * 14, cx + Math.cos(a) * R, cy + Math.sin(a) * R, 4, () => variar(acero, r, 20), r, { cerdas: 3, alfa: [0.4, 0.8], grosor: [1, 2.2] });
  }
  // dos aros
  for (let k = 0; k < 6; k += 1) {
    const a0 = (k / 6) * Math.PI * 2; const a1 = a0 + Math.PI / 3 + 0.08;
    trazo(x, puntosArco(cx, cy, R, a0, a1, 10), 12, () => variar(aro, r, 16), r, { cerdas: 5 });
    trazo(x, puntosArco(cx, cy, R * 0.9, a0 + 0.1, a1 + 0.1, 10), 6, () => variar(acero, r, 16), r, { cerdas: 3 });
  }
  // el centro
  x.fillStyle = aro; x.beginPath(); x.arc(cx, cy, 16, 0, Math.PI * 2); x.fill();
  // las cabinas, colgando
  for (let i = 0; i < 27; i += 1) {
    const a = (i / 27) * Math.PI * 2 + 0.06;
    const px = cx + Math.cos(a) * (R + 6); const py = cy + Math.sin(a) * (R + 6);
    x.fillStyle = variar(acero, r, 10); x.globalAlpha = 0.9;
    x.beginPath(); x.roundRect(px - 7, py, 14, 15, 4); x.fill(); x.globalAlpha = 1;
  }
  // la ciudad: edificios recortados en el horizonte
  let xx = -10;
  while (xx < OBRA_W + 10) {
    const w = 18 + r() * 46; const h = 20 + r() * (xx > 300 && xx < 650 ? 70 : 120);
    const col = r() < 0.5 ? ciudad : ciudad2;
    for (let y = HORIZONTE - h; y < OBRA_H; y += 8) brochazo(x, xx, y, xx + w, y + (r() - 0.5) * 3, 9, () => variar(col, r, 8), r, { cerdas: 4, alfa: [0.7, 1] });
    xx += w * (0.75 + r() * 0.3);
  }
  // el barandal de la terraza, abajo
  for (let y = OBRA_H - 120; y < OBRA_H; y += 8) brochazo(x, -20, y, 820, y + r() * 4, 10, () => variar(ciudad, r, 6), r, { cerdas: 4, alfa: [0.8, 1] });
  brochazo(x, -20, OBRA_H - 126, 820, OBRA_H - 122, 7, () => variar(acero, r, 20), r, { cerdas: 4 });
  return c;
}

function punto(x, px, py, rad, color, brillo, neon) {
  x.save();
  x.shadowColor = color; x.shadowBlur = brillo * (neon ? 2.2 : 1);
  x.fillStyle = color; x.beginPath(); x.arc(px, py, rad, 0, Math.PI * 2); x.fill();
  x.restore();
}

function capaLuces(pal, r, neon) {
  const c = lienzoNuevo(); const x = c.getContext('2d');
  const { cx, cy, r: R } = RUEDA;
  // la luna
  if (!neon) {
    const g = x.createRadialGradient(150, 160, 4, 150, 160, 120);
    g.addColorStop(0, 'rgba(246,231,184,0.55)'); g.addColorStop(1, 'rgba(246,231,184,0)');
    x.fillStyle = g; x.fillRect(20, 30, 260, 260);
    for (let k = 0; k < 14; k += 1) brochazo(x, 128 + r() * 10, 140 + k * 3, 168 + r() * 10, 142 + k * 3, 6, () => variar('#F6E7B8', r, 10), r, { cerdas: 3, alfa: [0.6, 1] });
  }
  // estrellas
  for (let i = 0; i < 70; i += 1) punto(x, r() * OBRA_W, r() * 560, 1.2 + r() * 2, variar(pal[4], r, 10), 8, neon);
  // los LEDs del aro: el arcoíris de la Estrella
  const n = 108;
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * Math.PI * 2;
    const col = pal[Math.floor((i / n) * 4 + (i % 3 === 0 ? 1 : 0)) % 4];
    punto(x, cx + Math.cos(a) * R, cy + Math.sin(a) * R, 5 + r() * 2, col, 22, neon);
  }
  // los rayos con luces
  for (let k = 0; k < 27; k += 3) {
    const a = (k / 27) * Math.PI * 2;
    for (let j = 1; j < 7; j += 1) punto(x, cx + Math.cos(a) * R * (j / 7), cy + Math.sin(a) * R * (j / 7), 2.8, pal[3], 12, neon);
  }
  punto(x, cx, cy, 10, pal[0], 30, neon);
  // ventanas de la ciudad y alumbrado
  for (let i = 0; i < 170; i += 1) {
    const px = r() * OBRA_W; const py = HORIZONTE - r() * 110 + 20;
    punto(x, px, py, 1.8 + r() * 2.2, r() < 0.7 ? pal[0] : pal[1], 10, neon);
  }
  // las series de focos de la terraza
  for (let s = 0; s < 2; s += 1) {
    const y0 = OBRA_H - 200 - s * 46;
    for (let i = 0; i < 16; i += 1) {
      const t = i / 15; const px = t * OBRA_W; const py = y0 + Math.sin(t * Math.PI) * 38;
      punto(x, px, py, 6.5, neon ? pal[1] : '#F6D48A', 26, neon);
    }
  }
  return c;
}

const cache = new Map();
export function obraPorCapas({ neon = false, semilla = 2412 } = {}) {
  const k = `${neon}-${semilla}`;
  if (cache.has(k)) return cache.get(k);
  const pal = PALETAS[neon ? 'neon' : 'noche'];
  const capas = {
    fondo: capaFondo(pal.fondo, azar(semilla), neon),
    figura: capaFigura(pal.figura, azar(semilla + 1)),
    luces: capaLuces(pal.luces, azar(semilla + 2), neon),
  };
  cache.set(k, capas);
  return capas;
}

// textura de lino (imprimación) para el fondo de los lienzos
export function lino(w = 512, h = 512, color = '#EDE6DA') {
  const c = lienzoNuevo(w, h); const x = c.getContext('2d');
  x.fillStyle = color; x.fillRect(0, 0, w, h);
  const r = azar(77);
  for (let i = 0; i < w * h * 0.04; i += 1) {
    x.fillStyle = `rgba(${r() < 0.5 ? '120,100,80' : '255,255,255'},${r() * 0.07})`;
    x.fillRect(r() * w, r() * h, 1 + r() * 2, 1);
  }
  x.strokeStyle = 'rgba(60,40,20,0.05)';
  for (let y = 0; y < h; y += 3) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y + 1); x.stroke(); }
  x.strokeStyle = 'rgba(60,40,20,0.035)';
  for (let xx = 0; xx < w; xx += 3) { x.beginPath(); x.moveTo(xx, 0); x.lineTo(xx + 1, h); x.stroke(); }
  return c;
}

// la obra a cierto avance (0..3 capas), para los caballetes
export function obraParcial({ neon = false, capas = 3, semilla = 2412, w = 400, h = 500 } = {}) {
  const c = lienzoNuevo(w, h); const x = c.getContext('2d');
  x.drawImage(lino(w, h), 0, 0);
  const o = obraPorCapas({ neon, semilla });
  ['fondo', 'figura', 'luces'].slice(0, Math.floor(capas)).forEach((id) => x.drawImage(o[id], 0, 0, w, h));
  const resto = capas % 1;
  if (resto > 0) {
    const id = ['fondo', 'figura', 'luces'][Math.floor(capas)];
    x.save(); x.beginPath(); x.rect(0, 0, w * resto, h); x.clip(); x.drawImage(o[id], 0, 0, w, h); x.restore();
  }
  return c;
}
