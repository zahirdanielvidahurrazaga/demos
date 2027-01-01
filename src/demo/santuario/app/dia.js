import { SUCURSALES } from '../sucursales';
import { clasesDe, enMin } from '../sitio/piezas';
import { elReloj } from '../sitio/fecha';

// EL CALENDARIO Y CUÁNTA GENTE HAY. Días en que se cierra (los descansos obligatorios de ley), eventos de la casa y personas adentro por hora. Lo de por hora es DE MUESTRA.
const DESCANSOS = [['2026-12-25', 'Navidad'], ['2027-01-01', 'Año Nuevo'], ['2027-02-01', 'Día de la Constitución'], ['2027-03-15', 'Natalicio de Benito Juárez'], ['2027-05-01', 'Día del Trabajo'], ['2027-09-16', 'Día de la Independencia'], ['2027-11-15', 'Aniversario de la Revolución'], ['2027-12-25', 'Navidad']];
/** Si ese día el gimnasio cierra por descanso obligatorio. */
export const diaCerrado = (k) => DESCANSOS.some(([d]) => d === k);
/** El día de hoy en Puebla, como «2026-12-30». */
export const hoyK = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City' }).format(elReloj());
export const deK = (k) => new Date(`${k}T12:00:00`);
export const aK = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const masDias = (k, n) => { const d = deK(k); d.setDate(d.getDate() + n); return aK(d); };
/** El día número `n` hacia atrás en que sí se abrió: brinca domingos y días de descanso. */
export const habilHace = (n) => { let k = hoyK(); while (n > 0) { k = masDias(k, -1); if (deK(k).getDay() && !DESCANSOS.some(([x]) => x === k)) n -= 1; } return k; };
/** Ese mismo día, o el anterior en que sí se abrió. */
export const habil = (k) => { let d = k; while (!deK(d).getDay() || DESCANSOS.some(([x]) => x === d)) d = masDias(d, -1); return d; };
const LETRAS = { largo: { weekday: 'long', day: 'numeric', month: 'long' }, corto: { day: 'numeric', month: 'short' }, mes: { month: 'long', year: 'numeric' } };
export const dice = (k, como = 'largo') => { const t = new Intl.DateTimeFormat('es-MX', LETRAS[como]).format(deK(k)).replace(',', '').replace('.', ''); return t[0].toUpperCase() + t.slice(1); };

/** Fechas de arranque: los descansos que vienen y los eventos de muestra, siempre por delante de hoy. */
export function fechasDeArranque() {
  const h = hoyK(); const sabado = (n) => { const d = deK(h); d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7) + 7 * n); return aK(d); };
  return [...DESCANSOS.filter(([k]) => k >= h).slice(0, 5).map(([k, t]) => ({ id: k, k, tipo: 'cerrado', titulo: t, para: 'todas' })), { id: 'reto', k: sabado(2), tipo: 'evento', titulo: 'Termina el reto de dominadas', para: 'santuario' }, { id: 'taller', k: sabado(3), tipo: 'evento', titulo: 'Taller de parada de manos', para: 'elite' }, { id: 'hyrox', k: sabado(3), tipo: 'evento', titulo: 'Simulacro de Hyrox', para: 'cancun' }, { id: 'muscle', k: sabado(4), tipo: 'evento', titulo: 'Taller de muscle up', para: 'santuario' }].sort((a, b) => (a.k < b.k ? -1 : 1));
}

// cuántos hay por hora entre semana, de 6 a 21 (16 horas). El sábado es más parejo y acaba al mediodía.
const USUAL = { santuario: [19, 27, 22, 14, 9, 6, 5, 5, 6, 8, 12, 20, 36, 44, 34, 15], elite: [8, 13, 14, 10, 7, 5, 4, 4, 5, 6, 9, 11, 14, 12, 7, 3], cancun: [6, 12, 13, 9, 5, 3, 2, 2, 3, 5, 8, 14, 18, 17, 12, 4] };
const CUANTO = [1, 0.96, 1.04, 0.9, 0.78];
export const HORAS = Array.from({ length: 16 }, (_, i) => i + 6);
export function gente(suc, dia) {
  if (dia === 6) return suc === 'santuario' ? HORAS.map((h) => (h >= 8 && h < 12 ? 9 : 0)) : HORAS.map(() => 0);
  if (dia === 5) return HORAS.map((h, i) => (h >= 8 && h < 12 ? Math.round(USUAL[suc][i] * 0.4 + 14 * (suc === 'santuario' ? 1 : 0.5)) : 0));
  return USUAL[suc].map((n) => Math.round(n * CUANTO[dia]));
}
/** Lo que hay que saber para decidir a qué hora ir: cuántos hay ahorita y cuál es la hora más tranquila. */
export function ahorita(suc, t) {
  const g = gente(suc, t.dia); const i = Math.floor(t.min / 60) - 6; const abierto = i >= 0 && i < 16 && g[i] > 0; const max = Math.max(...USUAL[suc]); const f = (t.min % 60) / 60; const n = abierto ? Math.round(g[i] + ((g[i + 1] ?? g[i]) - g[i]) * f) : 0;
  const quedan = HORAS.map((h, k) => [h, g[k]]).filter(([h, x]) => x > 0 && h > t.min / 60); const calma = quedan.length ? quedan.reduce((a, b) => (b[1] < a[1] ? b : a)) : null;
  return { g, i, abierto, n, max, nivel: n / max > 0.66 ? 'lleno' : n / max > 0.33 ? 'normal' : 'tranquilo', calma: calma?.[0] ?? null };
}
/** A qué horas hay clase ese día, para marcarlas en la gráfica. */
export const horasDeClase = (suc, dia) => (SUCURSALES[suc].clases ? clasesDe(SUCURSALES[suc], dia).map(([a]) => Math.floor(enMin(a) / 60)) : []);

/** Baja la clase como evento: el teléfono la abre en su calendario y avisa una hora antes. */
export function alCalendario({ titulo, k, min, dura = 60, lugar }) {
  const p = (n) => String(n).padStart(2, '0'); const f = (m) => `${k.replaceAll('-', '')}T${p(Math.floor(m / 60))}${p(m % 60)}00`;
  const x = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Santuario//Demo//ES', 'BEGIN:VEVENT', `UID:${k}-${min}@santuario`, `DTSTART:${f(min)}`, `DTEND:${f(min + dura)}`, `SUMMARY:${titulo}`, `LOCATION:${lugar}`, 'BEGIN:VALARM', 'TRIGGER:-PT1H', 'ACTION:DISPLAY', `DESCRIPTION:${titulo}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const u = URL.createObjectURL(new Blob([x], { type: 'text/calendar' })); const a = document.createElement('a'); a.href = u; a.download = 'clase.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000);
}
