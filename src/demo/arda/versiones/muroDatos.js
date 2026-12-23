import { useSyncExternalStore } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// EL MURO DE LA FAMILIA (21-dic-2026, idea de Zahir): los cuadros que pintas en
// el sitio (Noche de Arte y Noche Neón, en «Explorar») se firman y se cuelgan
// en un muro donde ves los de las demás personas.
// En la demo vive en este navegador (`demo_arda_muro`, aparte del almacén del
// día para que no se borre a medianoche). En el sistema real: tabla `obras_web`
// + Storage y moderación desde el panel del dueño.
// ─────────────────────────────────────────────────────────────────────────────

const CLAVE = 'demo_arda_muro';

// ── «los demás» (INVENTADOS): pinturas hechas con Codex. Las de /obras ya traen firma;
// a las de /cuadros (las mismas del calendario) se las pone el pasillo al colgarlas.
// Va una de neón cada tres o cuatro: tiñe de violeta su tramo del pasillo ──
const PRODUCIDAS = [
  ['obras/obra-estrella-atardecer', 'La Estrella al atardecer', 'Valeria R.', 'arte', 64],
  ['obras/obra-girasol-azul', 'Girasol en azul', 'Diego M.', 'arte', 58],
  ['obras/obra-neon', 'La rueda que brilla', 'Emilio O.', 'neon', 41],
  ['obras/obra-volcanes', 'Don Goyo despierta', 'Sofía C.', 'arte', 37],
  ['obras/obra-terraza-noche', 'Nuestra primera cita', 'Mariana y Luis', 'arte', 29],
  ['cuadros/koi', 'Koi', 'Fernanda', 'arte', 52],
  ['cuadros/medusas', 'Medusas', 'Regina', 'neon', 47],
  ['cuadros/lluvia-en-el-centro', 'Lluvia en el centro', 'Paola V.', 'arte', 61],
  ['cuadros/luna-sobre-el-lago', 'Luna sobre el lago', 'Ximena', 'arte', 33],
  ['cuadros/bosque-en-otono', 'Bosque en otoño', 'Rodrigo A.', 'arte', 26],
  ['cuadros/calavera-de-luz', 'Calavera de luz', 'Camila', 'neon', 55],
  ['cuadros/atardecer-en-cholula', 'Atardecer en Cholula', 'Renata L.', 'arte', 48],
  ['cuadros/mar-de-noche', 'Mar de noche', 'Iván', 'arte', 22],
  ['cuadros/galaxia', 'Galaxia', 'Natalia', 'neon', 39],
  ['cuadros/cempasuchil', 'Cempasúchil', 'Jimena F.', 'arte', 31],
  ['cuadros/noche-sobre-la-estrella', 'Noche sobre la Estrella', 'Ana y Miguel', 'arte', 44],
  ['cuadros/ondas', 'Ondas', 'Carlos', 'neon', 18],
  ['cuadros/girasol-en-azul', 'Girasol en azul', 'Lucía', 'arte', 27],
];
let semillas = null;
const semillasDe = () => {
  if (!semillas) {
    const base = Date.now();
    semillas = PRODUCIDAS.map(([archivo, titulo, nombre, tipo, likes], k) => ({ id: `P${k}`, titulo, nombre, tipo, src: `/arda/${archivo}.webp`, firmar: archivo.startsWith('cuadros/'), t: base - Math.round(12 * 1.62 ** k) * 60000, likes, de: 'otros' }));
  }
  return semillas;
};
export const srcDe = (o) => o.src;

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
