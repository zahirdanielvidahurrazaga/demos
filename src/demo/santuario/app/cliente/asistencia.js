import { diaCerrado, hoyK, masDias } from '../dia';

// LOS DÍAS QUE VINO. El inicio, Avances, el perfil y el pase cuentan de aquí, para que siempre digan lo mismo. Las semanas pasadas son DE MUESTRA.
const ORDEN = [[0, 2, 4, 1, 3, 5], [0, 1, 3, 4, 2, 5], [1, 2, 4, 0, 3, 5]];
/** Los días de esta semana en que ya vino, contando hoy si ya entrenó. En Elite salen de sus series marcadas. */
export function estaSemana(yo, s, dia) {
  const h = hoyK(); const hizo = (s.esfuerzo[yo.id] || []).some((q) => q.k === h);
  const l = yo.nuevo && yo.suc !== 'elite' ? [] : yo.suc === 'elite' ? Object.entries(s.hechas[yo.id] || {}).filter(([, x]) => x?.some((f) => f?.n)).map(([k]) => Number(k)) : [0, 1, 2, 3, 4, 5].filter((d) => d < dia && (d + yo.racha) % 3 !== 2 && !diaCerrado(masDias(h, d - dia)));
  return hizo && !l.includes(dia) ? [...l, dia] : l;
}
/** Cinco semanas, un cuadro por día, y cuántos días suman las últimas cuatro y las cinco. */
export function asistencia(yo, s, dia) {
  const h = hoyK(); const esta = estaSemana(yo, s, dia); const toca = yo.suc === 'elite' ? Object.keys(s.semanas[yo.id] || {}).map(Number) : null;
  const sem = [4, ...yo.vino].map((n, i) => { const van = i === 4 ? esta : (toca || ORDEN[i % 3]).slice(0, n); return [0, 1, 2, 3, 4, 5, 6].map((d) => { const atras = (4 - i) * 7 + (dia - d); const k = masDias(h, -atras); return { k, va: atras >= 0 && van.includes(d) && !diaCerrado(k), hoy: atras === 0, falta: atras < 0 }; }); });
  const suma = (l) => l.flat().filter((x) => x.va).length;
  return { sem, cinco: suma(sem), cuatro: suma(sem.slice(1)) };
}
