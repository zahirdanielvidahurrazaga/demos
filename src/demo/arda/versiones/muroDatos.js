import { useSyncExternalStore } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// EL MURO DE LA FAMILIA (21-dic-2026, idea de Zahir): los cuadros que pintas en
// el sitio (Noche de Arte y Noche Neón, en «Explorar») se firman y se cuelgan
// en un muro donde ves los de las demás personas.
// En la demo vive en este navegador (`demo_arda_muro`, aparte del almacén del
// día para que no se borre a medianoche). Los de «los demás» se pintan aquí
// mismo con el mismo boceto y pincel del bastidor, así se ven de verdad
// pintados a mano y no como imágenes de stock. En el sistema real: tabla
// `obras_web` + Storage y moderación desde el panel del dueño.
// ─────────────────────────────────────────────────────────────────────────────

const CLAVE = 'demo_arda_muro';
export const PALETAS = {
  arte: ['#1E2350', '#5B3A8C', '#E0507A', '#F28C38', '#F6C453', '#F4EFE6'],
  neon: ['#39FF88', '#FF3DCB', '#3DE7FF', '#FFE53D', '#B266FF', '#FFFFFF'],
};
const W = 256; const H = 320; // la mitad del bastidor: pesa ~15 KB en jpeg

function azar(s) {
  let v = s >>> 0;
  return () => { v = (v * 1664525 + 1013904223) >>> 0; return v / 4294967296; };
}

// mismo boceto que el bastidor del pabellón (horizonte, la Estrella, la torre)
export function bocetoEn(x, neon, esc = 1) {
  x.save(); x.scale(esc, esc);
  x.fillStyle = neon ? '#0C0912' : '#DCD3C4'; x.fillRect(0, 0, 512, 640);
  for (let i = 0; i < 1800; i += 1) { x.fillStyle = neon ? 'rgba(255,255,255,0.025)' : 'rgba(120,100,80,0.05)'; x.fillRect(Math.random() * 512, Math.random() * 640, 2, 1); }
  x.strokeStyle = neon ? 'rgba(255,255,255,0.22)' : 'rgba(60,55,70,0.28)'; x.lineWidth = 1.6;
  x.beginPath(); x.moveTo(0, 470); x.bezierCurveTo(140, 455, 330, 480, 512, 462); x.stroke();
  x.beginPath(); x.arc(230, 250, 130, 0, Math.PI * 2); x.stroke();
  for (let i = 0; i < 24; i += 1) { const a = (i / 24) * Math.PI * 2; x.beginPath(); x.moveTo(230, 250); x.lineTo(230 + Math.cos(a) * 130, 250 + Math.sin(a) * 130); x.stroke(); }
  x.beginPath(); x.moveTo(230, 250); x.lineTo(160, 470); x.moveTo(230, 250); x.lineTo(300, 470); x.stroke();
  x.beginPath(); x.moveTo(380, 470); x.lineTo(380, 150); x.quadraticCurveTo(400, 70, 430, 40); x.quadraticCurveTo(470, 110, 470, 200); x.lineTo(470, 470); x.stroke();
  x.restore();
}

// un brochazo por cerdas (igual que el pincel del bastidor), en coordenadas de
// 512×640. Se adelgaza en las puntas y las cerdas de la orilla se acaban antes:
// así no salen rectángulos.
function brochazo(x, pts, color, tam, neon, r) {
  const cerdas = Array.from({ length: 9 }, (_, k) => ({ o: (k - 4) * 2.4 + (r() - 0.5), rad: 2.2 + r() * 2.2, a: 0.55 + r() * 0.7, fin: 0.55 + r() * 0.45 - Math.abs(k - 4) * 0.05, ini: r() * 0.12 }));
  const largo = pts.slice(1).reduce((acc, p, i) => acc + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0) || 1;
  x.globalCompositeOperation = neon ? 'lighter' : 'source-over'; x.fillStyle = color;
  let hecho = 0;
  for (let i = 1; i < pts.length; i += 1) {
    const [ax, ay] = pts[i - 1]; const [bx, by] = pts[i];
    const dx = bx - ax; const dy = by - ay; const l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l; const ny = dx / l; const pasos = Math.ceil(l / 2.5);
    for (let s2 = 1; s2 <= pasos; s2 += 1) {
      const f = s2 / pasos; const u = (hecho + l * f) / largo;
      const grosor = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, u))), 0.45);
      const cx = ax + dx * f; const cy = ay + dy * f;
      for (const c of cerdas) {
        if (u > c.fin || u < c.ini) continue; // la cerda ya se secó
        x.globalAlpha = (neon ? 0.13 : 0.22) * c.a * (0.5 + grosor * 0.5);
        x.beginPath(); x.arc(cx + nx * c.o * tam * grosor, cy + ny * c.o * tam * grosor, c.rad * tam * (0.4 + grosor * 0.6), 0, Math.PI * 2); x.fill();
      }
    }
    hecho += l;
  }
  x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
}

// «lo que pintó alguien más»: sigue el boceto con su paleta y su propio pulso.
// Muchos toques cortos y transparentes (como el pincel del bastidor), no
// franjas: así se ve pintado a mano y cada quien distinto.
function pintarSemilla(tipo, semilla, nombre) {
  const neon = tipo === 'neon'; const r = azar(semilla);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'); x.scale(W / 512, H / 640);
  bocetoEn(x, neon);
  const pal = PALETAS[neon ? 'neon' : 'arte'].filter((k) => !neon || k !== '#FFFFFF');
  const toma = () => pal[Math.floor(r() * pal.length)];
  const cielo = [toma(), toma()]; const tierra = neon ? toma() : pal[Math.floor(r() * 2)];
  const rayos = [toma(), toma()]; const torre = toma();
  const cuidado = 0.35 + r() * 0.65; // qué tan «dentro de la línea» pinta esta persona
  const toque = (px, py, ang, l, col, tam) => { const b = (r() - 0.5) * l * 0.18; brochazo(x, [[px, py], [px + Math.cos(ang) * l / 2 - Math.sin(ang) * b, py + Math.sin(ang) * l / 2 + Math.cos(ang) * b], [px + Math.cos(ang) * l, py + Math.sin(ang) * l]], col, tam, neon, r); };
  // cielo: toques cortos casi horizontales, dos colores que se mezclan (neón: pocos, el negro respira)
  const nCielo = neon ? 30 + r() * 30 : 150 + r() * 90;
  for (let i = 0; i < nCielo; i += 1) {
    const py = 10 + r() * 440; const px = r() * 520 - 20;
    if (Math.hypot(px - 230, py - 250) < 120 && r() < cuidado) continue; // rodea la Estrella
    toque(px, py, (r() - 0.5) * 0.3, 60 + r() * 90, py < 220 ? cielo[0] : cielo[r() < 0.6 ? 1 : 0], 0.9 + r() * 0.7);
  }
  // la Estrella: rayos finos desde el centro, cada uno un trazo
  const n = 10 + Math.floor(r() * 14);
  for (let i = 0; i < n; i += 1) {
    const a = (Math.floor(r() * 24) / 24) * Math.PI * 2 + (1 - cuidado) * (r() - 0.5) * 0.12;
    const l = 128 * (0.8 + r() * 0.25);
    toque(230 + Math.cos(a) * 14, 250 + Math.sin(a) * 14, a, l, rayos[i % 2], 0.32 + r() * 0.2);
  }
  // el aro, en tramos (a veces no se cierra)
  const tramos = 3 + Math.floor(r() * 4); const desde = r() * Math.PI * 2;
  for (let k = 0; k < tramos; k += 1) {
    const a0 = desde + (k / tramos) * Math.PI * 2; const a1 = a0 + (Math.PI * 2 / tramos) * (0.75 + r() * 0.3);
    const pts = Array.from({ length: 10 }, (_, j) => { const a = a0 + (a1 - a0) * (j / 9); const rr = 130 + (1 - cuidado) * (r() - 0.5) * 10; return [230 + Math.cos(a) * rr, 250 + Math.sin(a) * rr]; });
    brochazo(x, pts, rayos[k % 2], 0.4 + r() * 0.2, neon, r);
  }
  x.globalCompositeOperation = neon ? 'lighter' : 'source-over';
  x.fillStyle = neon ? '#FFFFFF' : '#F4EFE6'; x.globalAlpha = 0.8; x.beginPath(); x.arc(230, 250, 9, 0, Math.PI * 2); x.fill(); x.globalAlpha = 1;
  // la torre: trazos verticales dentro de su silueta
  if (r() < 0.8) for (let i = 0; i < 7; i += 1) { const px = 386 + i * 12 + (r() - 0.5) * 4; toque(px, 468, -Math.PI / 2 + (r() - 0.5) * 0.04, 220 + r() * 90, torre, 0.7); }
  // la tierra: toques horizontales apretados bajo el horizonte
  for (let i = 0; i < (neon ? 26 : 90) + r() * 20; i += 1) toque(r() * 560 - 40, 476 + r() * 160, (r() - 0.5) * 0.12, 70 + r() * 90, r() < 0.8 ? tierra : toma(), 1 + r() * 0.6);
  // neón: unas estrellitas; arte: unas luces de la ciudad
  for (let i = 0; i < 10 + r() * 14; i += 1) { const px = r() * 512; const py = neon ? r() * 420 : 455 + r() * 40; toque(px, py, r() * 6, 3 + r() * 5, neon ? toma() : '#F6C453', 0.35); }
  firmaEn(x, nombre, neon);
  return c.toDataURL('image/jpeg', 0.8);
}

export function firmaEn(x, nombre, neon) {
  x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
  x.fillStyle = neon ? '#FFFFFF' : '#3A2A22'; x.font = 'italic 30px Georgia, serif'; x.textAlign = 'right';
  x.fillText(`— ${nombre} · Casa Arda`, 492, 612);
}

// ── «los demás»: nombre, sala y cuándo ──
const GENTE = [
  ['Valeria R.', 'arte', 2], ['Diego M.', 'neon', 3], ['Sofía C.', 'arte', 5], ['Mariana y Luis', 'arte', 9],
  ['Fernanda', 'neon', 14], ['Emilio O.', 'arte', 20], ['Regina', 'neon', 26], ['Paola V.', 'arte', 40],
  ['Ximena', 'arte', 55], ['Rodrigo A.', 'neon', 70], ['Camila', 'arte', 95], ['Renata L.', 'neon', 130],
  ['Iván', 'arte', 180], ['Natalia', 'arte', 240], ['Jimena F.', 'neon', 300], ['Carlos', 'arte', 400],
  ['Ana y Miguel', 'arte', 520], ['Lucía', 'neon', 610],
];
// 22-dic: cinco obras «producidas» (las pintó Codex como si fueran lienzos
// reales escaneados) para que el pasillo se vea bien desde la entrada. INVENTADAS.
const PRODUCIDAS = [
  ['obra-estrella-atardecer', 'La Estrella al atardecer', 'Valeria R.', 'arte', 64],
  ['obra-girasol-azul', 'Girasol en azul', 'Diego M.', 'arte', 58],
  ['obra-neon', 'La rueda que brilla', 'Emilio O.', 'neon', 41],
  ['obra-volcanes', 'Don Goyo despierta', 'Sofía C.', 'arte', 37],
  ['obra-terraza-noche', 'Nuestra primera cita', 'Mariana y Luis', 'arte', 29],
];
let semillas = null;
const semillasDe = () => {
  if (!semillas) {
    const base = Date.now();
    semillas = [
      ...PRODUCIDAS.map(([archivo, titulo, nombre, tipo, likes], k) => ({ id: `P${k}`, titulo, nombre, tipo, src: `/arda/obras/${archivo}.webp`, t: base - (12 + k * 9) * 60000, likes, de: 'otros', producida: true })),
      ...GENTE.map(([nombre, tipo, min], k) => ({ id: `S${k}`, nombre, tipo, t: base - min * 60000 * 7 - 3600000, likes: 3 + ((k * 37) % 41), semilla: 1000 + k * 7919, de: 'otros' })),
    ];
  }
  return semillas;
};
const cacheSrc = new Map();
export const srcDe = (o) => {
  if (o.src) return o.src;
  if (!cacheSrc.has(o.id)) cacheSrc.set(o.id, pintarSemilla(o.tipo, o.semilla, o.nombre));
  return cacheSrc.get(o.id);
};

// ── almacén ──
let estado = null; const oyentes = new Set();
const leer = () => {
  if (estado) return estado;
  try { estado = JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch { estado = null; }
  if (!estado || !Array.isArray(estado.mias)) estado = { mias: [], likes: [] };
  return estado;
};
const escribir = (nuevo) => {
  estado = nuevo;
  try { localStorage.setItem(CLAVE, JSON.stringify(nuevo)); } catch {
    // sin espacio: soltar las más viejas y reintentar
    nuevo.mias = nuevo.mias.slice(0, 6); try { localStorage.setItem(CLAVE, JSON.stringify(nuevo)); } catch { /* en memoria */ }
  }
  oyentes.forEach((f) => f());
};
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (ev) => { if (ev.key === CLAVE) { estado = null; oyentes.forEach((f) => f()); } });
}
export const useMuro = () => useSyncExternalStore((f) => { oyentes.add(f); return () => oyentes.delete(f); }, leer);

// todas, la más nueva primero; las tuyas marcadas
export const obrasDelMuro = (m) => [...m.mias.map((o) => ({ ...o, de: 'mia' })), ...semillasDe()]
  .map((o) => ({ ...o, likes: (o.likes || 0) + (m.likes.includes(o.id) ? 1 : 0), meGusta: m.likes.includes(o.id) }))
  .sort((a, b) => b.t - a.t);

export function colgar({ tipo, src, nombre, telefono }) {
  estado = null; const m = leer();
  const o = { id: `M${Date.now()}`, tipo, src, nombre: nombre || 'Anónimo', telefono: telefono || '', t: Date.now(), likes: 0 };
  escribir({ ...m, mias: [o, ...m.mias].slice(0, 24) });
  return o;
}
export const descolgar = (id) => { estado = null; const m = leer(); escribir({ ...m, mias: m.mias.filter((o) => o.id !== id) }); };
export const alternarLike = (id) => { estado = null; const m = leer(); escribir({ ...m, likes: m.likes.includes(id) ? m.likes.filter((x) => x !== id) : [...m.likes, id] }); };
