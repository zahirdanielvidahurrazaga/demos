import { ORDEN, SUCURSALES } from '../../sucursales';
import { MESES, NUMEROS } from '../datos';
import { deK, hoyK } from '../dia';

// Lo que comparten las secciones de Dirección.
export const TRES = ORDEN;
export const nom = (k) => (k === 'cancun' ? 'Cancún' : k === 'todas' ? 'Todas' : SUCURSALES[k].nombre);
export const suma = (l, c) => l.reduce((n, k) => n + NUMEROS[k][c], 0); export const por = (a, b) => Math.round((a / b - 1) * 100);
export const cuales = (de) => (de === 'todas' ? TRES : [de]);
export const serie = (l, c) => MESES.santuario[c].map((_, i) => l.reduce((n, k) => n + MESES[k][c][i], 0));
// EL MES. Los números de ejemplo son los del último mes completo, así la demo cuadra el día 5 y el día 28. El mes en curso solo sale en la meta, en proporción a los días que van.
const mes = (n, como = 'long') => { const h = deK(hoyK()); return new Intl.DateTimeFormat('es-MX', { month: como }).format(new Date(h.getFullYear(), h.getMonth() - n, 1)).replace('.', ''); };
export const esteMes = () => mes(0); export const mesPasado = () => mes(1); export const antepasado = () => mes(2);
/** Los nombres de los últimos seis meses completos. */
export const ultimos = (largo = 'short') => [6, 5, 4, 3, 2, 1].map((n) => mes(n, largo));
/** Cómo va el mes en curso: lo que ha entrado, en cuánto cerraría a este ritmo y cuántos días le quedan. */
export function vaElMes(ks) {
  const h = deK(hoyK()); const dias = new Date(h.getFullYear(), h.getMonth() + 1, 0).getDate(); const cerraria = ks.reduce((n, k) => n + NUMEROS[k].entra * Math.min(1.08, NUMEROS[k].entra / NUMEROS[k].entraAntes), 0);
  return { va: Math.round((cerraria * h.getDate()) / dias / 100) * 100, cerraria: Math.round(cerraria / 1000) * 1000, quedan: dias - h.getDate() };
}
/** Baja una tabla para abrirla en Excel. */
export function bajaTabla(nombre, filas) {
  const t = `\ufeff${filas.map((f) => f.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(',')).join('\r\n')}`; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/csv;charset=utf-8' })); a.download = `${nombre}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
/** «Clases ilimitadas, Santuario». Si el plan ya dice la sucursal, no se repite. */
export const planEn = (plan, de) => (plan.includes(nom(de)) ? plan : `${plan}, ${nom(de)}`);
// LOS PERIODOS. Cada cifra dice de qué sucursal es y de qué fechas. La semana y el mes en curso se calculan en proporción a los días que van; el mes anterior es el último completo.
export const PERIODOS = [['semana', 'Esta semana'], ['mes', 'Este mes'], ['pasado', 'Mes anterior']]; const PESA = [0.2, 0.18, 0.19, 0.16, 0.16, 0.11, 0];
const fecha = (d, con = true) => new Intl.DateTimeFormat('es-MX', { day: 'numeric', ...(con && { month: 'long' }) }).format(d);
export function entraEn(ks, cual) {
  const h = deK(hoyK()); const dia = (h.getDay() + 6) % 7; const lunes = new Date(h); lunes.setDate(h.getDate() - dia); const va = PESA.slice(0, dia + 1).reduce((a, b) => a + b, 0);
  const de = (k) => (cual === 'pasado' ? NUMEROS[k].entra : cual === 'mes' ? vaElMes([k]).va : Math.round(((NUMEROS[k].entra / 4.35) * va) / 100) * 100); const por_ = ks.map((k) => [k, de(k)]); const un = lunes.getMonth() === h.getMonth();
  return { total: por_.reduce((n, [, x]) => n + x, 0), por: por_, t: cual === 'pasado' ? `Ingresos de ${mes(1)}` : cual === 'mes' ? `Ingresos de ${mes(0)}` : 'Ingresos de esta semana', d: cual === 'pasado' ? `Mes completo. ${por(suma(ks, 'entra'), suma(ks, 'entraAntes'))}% más que en ${mes(2)}` : cual === 'mes' ? (h.getDate() === 1 ? `Solo el ${fecha(h)}` : `Del 1 al ${fecha(h)}`) : dia === 0 ? `Solo el ${fecha(h)}` : `Del ${fecha(lunes, !un)} al ${fecha(h)}` };
}
/** «Las tres sucursales», «Elite by Santuario»… para los títulos. */
export const donde = (de) => (de === 'todas' ? 'las tres sucursales' : nom(de));
