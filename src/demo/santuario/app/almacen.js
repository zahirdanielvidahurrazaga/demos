import { useSyncExternalStore } from 'react';
import { CLIENTES, MENSAJES } from './datos';
import { ahora } from '../sitio/piezas';

// LO QUE COMPARTEN COACH Y CLIENTE. Vive en este navegador: lo que cambia uno le sale al otro al momento, también en otra pestaña.
// No hay base de datos. En un gimnasio real esto va en la nube y le llega a cada quien a su teléfono.
const LLAVE = 'santuario_seguimiento_3';
const nuevo = () => {
  const { dia } = ahora(); const hechas = {};
  // lo que ya entrenaron esta semana antes de hoy
  for (const c of CLIENTES) { hechas[c.id] = {}; for (const [k, d] of Object.entries(c.semana)) if (Number(k) < dia && !(c.id === 'regina')) hechas[c.id][k] = d.ejs.map((x, i) => ({ n: x.series, sintio: ['Bien', 'Pesado', 'Bien', 'Ligero'][(i + c.id.length) % 4] })); }
  return { semanas: Object.fromEntries(CLIENTES.map((c) => [c.id, c.semana])), hechas, mensajes: MENSAJES, leido: { emilio: false }, notas: Object.fromEntries(CLIENTES.map((c) => [c.id, c.nota])), cambio: null, entradas: [{ id: 'hugo', hora: '9:04 a.m.' }, { id: 'tomas', hora: '7:26 a.m.' }], pagos: {} };
};
let estado = null; const oyen = new Set();
const lee = () => { try { const x = JSON.parse(localStorage.getItem(LLAVE)); if (x?.semanas) return x; } catch { /* sin permiso para guardar */ } return nuevo(); };
const toma = () => (estado ??= lee());
const avisa = () => oyen.forEach((f) => f());
export function cambia(fn) { const s = structuredClone(toma()); fn(s); estado = s; try { localStorage.setItem(LLAVE, JSON.stringify(s)); } catch { /* sigue en memoria */ } avisa(); }
export const reinicia = () => { try { localStorage.removeItem(LLAVE); } catch { /* nada */ } estado = nuevo(); avisa(); };
if (typeof window !== 'undefined') window.addEventListener('storage', (e) => { if (e.key === LLAVE) { estado = lee(); avisa(); } });
const oye = (f) => { oyen.add(f); return () => oyen.delete(f); };
export const useSeguimiento = () => useSyncExternalStore(oye, toma, toma);

// ── lo que se puede hacer ──
const hora = () => new Intl.DateTimeFormat('es-MX', { timeZone: 'America/Mexico_City', hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date()).replace(/\s?([ap])\.?\s?m\.?/i, (_, a) => ` ${a.toLowerCase()}.m.`);
const fila = (s, id, dia, i) => { const d = (s.hechas[id][dia] ??= []); return (d[i] ??= { n: 0, sintio: '' }); };
export const marcaSerie = (id, dia, i, n) => cambia((s) => { const f = fila(s, id, dia, i); f.n = f.n === n ? n - 1 : n; if (f.n < n) f.sintio = ''; });
export const diSintio = (id, dia, i, v) => cambia((s) => { fila(s, id, dia, i).sintio = v; });
export const ponEj = (id, dia, i, campos) => cambia((s) => { Object.assign(s.semanas[id][dia].ejs[i], campos); s.cambio = { id, dia, i, n: (s.cambio?.n || 0) + 1 }; });
export const quitaEj = (id, dia, i) => cambia((s) => { s.semanas[id][dia].ejs.splice(i, 1); s.hechas[id][dia]?.splice(i, 1); if (!s.semanas[id][dia].ejs.length) delete s.semanas[id][dia]; });
export const mueveEj = (id, dia, i, a) => cambia((s) => { const l = s.semanas[id][dia].ejs; if (a < 0 || a >= l.length) return; l.splice(a, 0, ...l.splice(i, 1)); const h = s.hechas[id][dia]; if (h) { while (h.length < l.length) h.push({ n: 0, sintio: '' }); h.splice(a, 0, ...h.splice(i, 1)); } });
export const agregaEj = (id, dia, ej, titulo) => cambia((s) => { const d = (s.semanas[id][dia] ??= { titulo, ejs: [] }); d.ejs.push(ej); });
export const subeTodo = (id, kg) => cambia((s) => { Object.values(s.semanas[id]).forEach((d) => d.ejs.forEach((x) => { if (x.kg) x.kg = Math.max(0, x.kg + kg); })); s.cambio = { id, todo: true, n: (s.cambio?.n || 0) + 1 }; });
export const pasaDia = (id, de, a) => cambia((s) => { const w = s.semanas[id]; if (!w[de]) return; const t = w[a]; w[a] = w[de]; if (t) w[de] = t; else delete w[de]; const h = s.hechas[id]; const u = h[a]; h[a] = h[de]; h[de] = u; });
export const escribe = (id, de, texto, extra = {}) => cambia((s) => { (s.mensajes[id] ??= []).push({ de, texto, cuando: `Hoy, ${hora()}`, ...extra }); s.leido[id] = de === 'coach'; });
export const lei = (id) => { if (toma().leido[id] === false) cambia((s) => { s.leido[id] = true; }); };
export const ponNota = (id, v) => cambia((s) => { s.notas[id] = v; });
export const entra = (id) => cambia((s) => { s.entradas = [{ id, hora: hora() }, ...s.entradas.filter((x) => x.id !== id)].slice(0, 30); });
export const cobra = (id) => cambia((s) => { s.pagos[id] = hora(); });
export const visitas = () => { try { return JSON.parse(localStorage.getItem('santuario_visitas') || '[]'); } catch { return []; } };
