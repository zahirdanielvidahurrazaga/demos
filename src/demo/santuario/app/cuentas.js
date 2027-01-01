import { EJERCICIOS } from './datos';
import { faltan } from './membresia';
import { clientesDe } from './miApp';

// Lo que se calcula con el seguimiento: cuánto lleva cada quien hoy y a quién hay que voltear a ver primero.
export const sesion = (s, id, dia) => {
  const d = s.semanas[id]?.[dia]; if (!d) return null; const h = s.hechas[id]?.[dia] || [];
  const total = d.ejs.reduce((n, x) => n + x.series, 0); const van = d.ejs.reduce((n, x, i) => n + Math.min(x.series, h[i]?.n || 0), 0);
  return { ...d, h, total, van, acabo: total > 0 && van >= total };
};
export const mideTxt = (x) => { const m = EJERCICIOS[x.ej].mide; return m === 'seg' ? `${x.meta} segundos` : `${x.meta} ${x.meta === 1 ? 'repetición' : 'repeticiones'}`; };
export const corto = (x) => { const m = EJERCICIOS[x.ej].mide; return `${x.series} × ${x.meta}${m === 'seg' ? ' s' : ''}${x.kg ? `, ${x.kg} kg` : ''}`; };
// El «+» es peso extra colgado del cuerpo; en pierna se carga tal cual.
export const kgTxt = (x) => (x.kg ? `${EJERCICIOS[x.ej].grupo === 'Pierna' ? '' : '+'}${x.kg} kg` : 'Sin peso');

/** Qué hay que saber de esta persona ahorita, y qué tan urgente es (0 es lo primero). */
export function pulso(s, c, dia) {
  const x = sesion(s, c.id, dia); const hechas = Object.entries(s.hechas[c.id] || {}).filter(([k, l]) => Number(k) <= dia && l?.some((f) => f?.n)).length; const debia = Object.keys(s.semanas[c.id] || {}).filter((k) => Number(k) < dia).length;
  if (x?.van && !x.acabo) return { orden: 0, texto: `Entrenando ahora, ${x.van} de ${x.total} series`, vivo: true };
  if (s.leido[c.id] === false) return { orden: 1, texto: 'Te escribió', ve: 'mensajes' };
  if (c.nuevo && !Object.keys(s.semanas[c.id] || {}).length) return { orden: 1, texto: 'Se acaba de inscribir, falta su evaluación', ve: 'ficha', nuevo: true };
  if (debia >= 1 && !hechas) return { orden: 2, texto: 'No ha venido esta semana', ve: 'mensajes' };
  const q = s.checkin[c.id]; if (q && !q.leido) return { orden: 3, texto: q.molestia === 2 ? 'Mandó su check-in: le duele algo' : 'Mandó su check-in', ve: 'revision' };
  const m = s.membresias[c.id]; if (m && !m.auto && faltan(m.proximo) <= 5) return { orden: 3, texto: 'Su plan está por vencer', ve: 'ficha' };
  if (x?.acabo) return { orden: 5, texto: 'Ya terminó la de hoy' };
  return x ? { orden: 4, texto: `Hoy le toca ${x.titulo.toLowerCase()}` } : { orden: 6, texto: 'Hoy descansa' };
}
/** Qué tanto cumple su programa: series hechas de las que tocaban antes de hoy, en porcentaje. */
export const cumple = (s, id, dia) => { let van = 0; let total = 0; Object.keys(s.semanas[id]).filter((k) => Number(k) < dia).forEach((k) => { const x = sesion(s, id, k); van += x.van; total += x.total; }); return total ? Math.round((van / total) * 100) : null; };
export const ordenados = (s, coach, dia) => clientesDe(s).filter((c) => c.coach === coach).map((c) => ({ c, p: pulso(s, c, dia) })).sort((a, b) => a.p.orden - b.p.orden);
