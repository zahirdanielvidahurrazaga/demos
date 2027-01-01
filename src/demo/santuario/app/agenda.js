import { SUCURSALES, hora } from '../sucursales';
import { cambia, hora as ahoraEs } from './almacen';
import { SOCIOS } from './datos';
import { deK, dice, hoyK, masDias } from './dia';
import { horario } from './equipo';

// LAS VISITAS. Se agendan en el sitio con una cuenta, traen su folio y su código QR, salen en Recepción para recibirlas y en Dirección hasta que la persona se inscribe.
// PERSONAS DE EJEMPLO y sin cobro real: aquí no se manda ningún correo.
const v = (folio, mas) => ({ folio, id: `v${folio}`, correo: '', cel: '', cuenta: null, monto: 0, pago: null, estado: 'agendada', ...mas });
export const citasDeArranque = () => {
  const h = hoyK();
  return [v(318, { nombre: 'Natalia Ruelas', de: 'elite', tipo: 'visita-spa', que: 'Visita con sauna y agua fría', k: masDias(h, 1), hora: '7:30', monto: 800, pago: 'Tarjeta', correo: 'natalia@ejemplo.mx', plan: 'Full Access' }), v(317, { nombre: 'Óscar Méndez', de: 'santuario', tipo: 'visita', que: 'Visita a una clase', k: masDias(h, 1), hora: '18:30', monto: 200, correo: 'oscar@ejemplo.mx' }), v(316, { nombre: 'Elena Chi', de: 'cancun', tipo: 'visita', que: 'Primera clase', k: masDias(h, 2), hora: '', correo: 'elena@ejemplo.mx' }), v(314, { nombre: 'Héctor Lima', de: 'elite', tipo: 'visita', que: 'Visita a una clase', k: masDias(h, -2), hora: '9:00', monto: 400, pago: 'Efectivo', correo: 'hector@ejemplo.mx', plan: 'Personalizado Lite', estado: 'vino' })];
};
export const QR_VISITA = (c) => `VISITA:${c.folio}`;
/** «Mañana a las 7:30 a.m.» */
export const cuando = (c) => { const h = hoyK(); const d = c.k === h ? 'Hoy' : c.k === masDias(h, 1) ? 'Mañana' : c.k === masDias(h, -1) ? 'Ayer' : dice(c.k); return `${d}${c.hora ? ` a las ${hora(c.hora)}` : ''}`; };
export const enDonde = (de) => (de === 'cancun' ? 'Santuario Cancún' : SUCURSALES[de].nombre);
/** Guarda la visita y devuelve su folio. */
export function agenda(x) { let c; cambia((s) => { const folio = Math.max(318, ...s.citas.map((q) => q.folio)) + 1; c = v(folio, { ...x, hizo: ahoraEs() }); s.citas.unshift(c); if (c.pago && c.monto) s.pagos[c.id] = { hora: ahoraEs(), k: hoyK(), monto: c.monto, forma: c.pago, de: 'el sitio', q: { nombre: `${c.nombre}, visita`, de: c.de } }; }); return c; }
export const ponCita = (id, estado) => cambia((s) => { const c = s.citas.find((q) => q.id === id); if (c) c.estado = estado; });
export const pagaCita = (id, forma) => cambia((s) => { const c = s.citas.find((q) => q.id === id); if (!c) return; c.pago = forma; s.pagos[c.id] = { hora: ahoraEs(), k: hoyK(), monto: c.monto, forma, de: 'recepción', q: { nombre: `${c.nombre}, visita`, de: c.de } }; });

const aMin = (h) => { const [a, b] = `${h}`.split(':').map(Number); return a * 60 + (b || 0); };
/** Quién ya avisó que va a clase en estos días. DE MUESTRA: a Daniel, a Camila y a Paola se les deja sin marcar, para que se pruebe en su app; Regina es la que no ha venido esta semana. Quien está adentro aparece en la clase de la hora a la que entró, y quien lleva días sin venir, en ninguna. */
export function voyDeArranque(entradas = []) {
  const v = {}; const h = hoyK(); const l = SOCIOS.filter((q) => !['daniel', 'camila', 'paola'].includes(q.id));
  for (let d = 0; d < 7; d += 1) { const k = masDias(h, d); const dia = (deK(k).getDay() + 6) % 7; l.forEach((q, i) => { if (q.falta >= 10 || (!d && q.id === 'regina')) return; const c = horario(q.de, dia).filter((x) => x[2] !== 'Kids'); const e = !d && entradas.find((x) => x.id === q.id); if (e) { const cerca = c.find((x) => Math.abs(aMin(x[0]) - e.min) <= 35); if (cerca) (v[q.id] ??= []).push(`${k}|${cerca[0]}`); return; } if (c.length && (i * 3 + d) % 4 !== 1) (v[q.id] ??= []).push(`${k}|${c[(i * 7 + d * 3 + (i >> 1)) % c.length][0]}`); }); }
  return v;
}
