import { EVENTOS, HOY, HOY_K, clave, deClave, fechaLarga, hayClases, mas, siguienteClase } from '../datos';

// Las cuentas del calendario. Las usan el sitio, la app de papás y Dirección, así los tres dicen lo mismo.
export const CICLO = [8, 9, 10, 11, 12, 1, 2, 3, 4, 5, 6, 7].map((m) => [m > 7 ? 2026 : 2027, m]);   // agosto a julio
const EMPIEZA = EVENTOS[0].f; const ACABA = EVENTOS[EVENTOS.length - 1].f;
const elDia = (f) => fechaLarga(f).replace(',', '');
const finde = (f) => [0, 6].includes(f.getDay());

export const nombreDelMes = (i, corto) => new Date(CICLO[i][0], CICLO[i][1] - 1, 1).toLocaleDateString('es-MX', { month: corto ? 'short' : 'long' }).replace('.', '');
export const mesDe = (k) => Math.max(0, CICLO.findIndex(([a, m]) => k.startsWith(`${a}-${String(m).padStart(2, '0')}`)));
export const MES_HOY = mesDe(HOY_K);
export const eventosDia = (k) => EVENTOS.filter((x) => (x.a ? k >= x.f && k <= x.a : x.f === k));

// Cómo se pinta un día: nada (fuera del ciclo), fin (fin de semana), vacío (hay clases) o el tipo de lo que pasa.
export function tipoDia(f) {
  const k = clave(f); if (k < EMPIEZA || k > ACABA) return 'nada';
  const x = eventosDia(k).find((y) => y.tipo !== 'libre' && !(y.a && finde(f)));
  return x ? x.tipo : hayClases(f) ? '' : finde(f) && !eventosDia(k).some((y) => y.tipo === 'libre') ? 'fin' : 'libre';
}

// Los días de un mes, con los huecos de antes para que empiece en lunes
export function cuadros(i) {
  const [a, m] = CICLO[i]; const hueco = (new Date(a, m - 1, 1).getDay() + 6) % 7; const n = new Date(a, m, 0).getDate();
  return { hueco, filas: Math.ceil((hueco + n) / 7), dias: Array.from({ length: n }, (_, d) => { const f = new Date(a, m - 1, d + 1); const k = clave(f); const t = tipoDia(f); return { k, d: d + 1, tipo: t, que: t && !['nada', 'fin'].includes(t) ? eventosDia(k) : [] }; }) };
}
export const eventosMes = (i) => { const [a, m] = CICLO[i]; const de = clave(new Date(a, m - 1, 1)); const hasta = clave(new Date(a, m, 0)); return EVENTOS.filter((x) => x.f <= hasta && (x.a || x.f) >= de); };

// Primero lo que le importa a la familia («No hay clases») y luego por qué
export function comoSeLee(x) {
  if (x.a && x.tipo === 'libre') return [x.t, `Regresan el ${elDia(siguienteClase(deClave(x.a)))}.`];
  if (x.a) return [x.t, `Del ${deClave(x.f).getDate()} al ${fechaLarga(deClave(x.a)).replace(/^\S+ /, '')}.`];
  const [por, no] = x.t.split(', no '); return no ? [`No ${no}`, `${por}.`] : [x.t, x.n || ''];
}

// La pregunta de cada noche: ¿mañana hay clases?
export function manana() {
  const m = mas(HOY, 1); const lunes = finde(m); const sig = lunes ? mas(m, m.getDay() === 6 ? 2 : 1) : m; const hay = hayClases(sig); let f = hay ? mas(sig, 1) : siguienteClase(sig);
  if (hay) for (let i = 0; i < 90 && (finde(f) || hayClases(f)); i += 1) f = mas(f, 1);
  return [`${lunes ? 'El lunes' : 'Mañana'} ${hay ? 'sí' : 'no'} hay clases`, hay ? `El próximo día sin clases es el ${elDia(f)}.` : `Regresan el ${elDia(f)}.`];
}
