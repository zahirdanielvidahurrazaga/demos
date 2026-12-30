import { SUCURSALES } from '../../sucursales';
import { MESES, NUMEROS } from '../datos';

// Lo que comparten las secciones de Dirección.
export const TRES = ['santuario', 'elite', 'cancun'];
export const nom = (k) => (k === 'cancun' ? 'Cancún' : k === 'todas' ? 'Todas' : SUCURSALES[k].nombre);
export const suma = (l, c) => l.reduce((n, k) => n + NUMEROS[k][c], 0); export const por = (a, b) => Math.round((a / b - 1) * 100);
export const cuales = (de) => (de === 'todas' ? TRES : [de]);
export const serie = (l, c) => MESES.santuario[c].map((_, i) => l.reduce((n, k) => n + MESES[k][c][i], 0));
/** Los nombres de los últimos seis meses. */
export const ultimos = () => { const f = new Intl.DateTimeFormat('es-MX', { month: 'short' }); const h = new Date(); return [5, 4, 3, 2, 1, 0].map((n) => f.format(new Date(h.getFullYear(), h.getMonth() - n, 1)).replace('.', '')); };
/** Baja una tabla para abrirla en Excel. */
export function bajaTabla(nombre, filas) {
  const t = `\ufeff${filas.map((f) => f.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(',')).join('\r\n')}`; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/csv;charset=utf-8' })); a.download = `${nombre}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
/** «Clases ilimitadas, Santuario». Si el plan ya dice la sucursal, no se repite. */
export const planEn = (plan, de) => (plan.includes(nom(de)) ? plan : `${plan}, ${nom(de)}`);
