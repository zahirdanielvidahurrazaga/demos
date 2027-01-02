import { enMin, ahora } from '../sitio/piezas';
import { horaDe } from './almacen';
import { asistencia } from './cliente/asistencia';
import { APP } from './cuentasApp';
import { diaCerrado, hoyK, masDias } from './dia';
import { horario, queToca } from './equipo';
import { SOCIOS } from './datos';

// EL HISTORIAL DE ENTRADAS de un cliente: qué día vino, a qué hora entró y salió, y a qué. Sirve para aclarar si alguien ya usó sus clases (Recepción y la ficha de Dirección). Lo de hoy sale del lector; lo de antes es DE MUESTRA y siempre igual para la misma persona.
const PORSEMANA = (plan) => (/^2 clases/.test(plan) ? 2 : /^3 clases/.test(plan) ? 3 : /Lite/.test(plan) ? 3 : 4); const DIAS_DE = [[0, 2, 4, 1, 3, 5], [1, 3, 5, 0, 2, 4], [0, 1, 3, 4, 2, 5], [1, 2, 4, 0, 3, 5]];
export const limite = (plan) => (/^(\d) clases/.test(plan) ? Number(plan[0]) : plan === 'Clases' ? 6 : null);
export function historialDe(s, q) {
  const { dia, min } = ahora(); const h = hoyK(); const plan = s.membresias[q.id]?.plan || q.plan; const i = Math.max(0, SOCIOS.findIndex((x) => x.id === q.id)); const app = APP[q.de]?.id === q.id && APP[q.de]; let dias = [];
  if (q.nuevo) dias = []; else if (app) dias = asistencia(app, s, dia).sem.flat().filter((x) => x.va && !x.hoy).map((x) => x.k);
  else for (let w = 0; w < 5; w += 1) { const toca = DIAS_DE[i % 4].slice(0, w === 0 && q.usa ? q.usa[0] : Math.max(1, PORSEMANA(plan) - ((i + w) % 3 === 0 ? 1 : 0))).sort(); const l = w === 0 && q.usa ? [dia - 1, dia - 2, dia - 3].filter((d) => d >= 0).slice(0, q.usa[0]) : toca; l.forEach((d) => { const atras = w * 7 + (dia - d); const k = masDias(h, -atras); if (atras > 0 && !diaCerrado(k) && !(q.falta && atras < q.falta)) dias.push(k); }); }
  const lista = [...new Set(dias)].sort().reverse().map((k, n) => { const d = (new Date(`${k}T12:00:00`).getDay() + 6) % 7; const l = horario(q.de, d).filter((c) => c[2] !== 'Kids'); const c = l[(i + (d % 2)) % Math.max(1, l.length)] || ['8:00', '9:30']; const a = enMin(c[0]) - 4 - ((i + n) % 6); return { k, entra: horaDe(a), sale: horaDe(enMin(c[1]) + 3 + ((i + n) % 9)), que: /abierto/i.test(plan) ? 'Gimnasio abierto' : /^Personalizado/.test(plan) ? 'Sesión con su coach' : `Clase de ${queToca(q.de, d, c).toLowerCase()}` }; });
  const e = s.entradas.find((x) => x.id === q.id); if (e && min >= e.min) lista.unshift({ k: h, entra: horaDe(e.min), sale: e.sale === null ? null : horaDe(e.sale), que: e.sale === null ? 'Está entrenando' : 'Ya salió' });
  const lunes = masDias(h, -dia); const mes = h.slice(0, 7); const semana = lista.filter((x) => x.k >= lunes).length; const tope = limite(plan);
  return { lista, semana, mes: lista.filter((x) => x.k.startsWith(mes)).length, treinta: lista.filter((x) => x.k >= masDias(h, -30)).length, tope, agotadas: tope !== null && semana >= tope };
}
