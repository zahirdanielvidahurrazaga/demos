import { SUCURSALES, hora } from '../../sucursales';
import { primero } from '../equipo';
import { dice } from '../dia';

// Lo que dice cada historia, ya en palabras: `deSesion` al terminar de entrenar, `deClase` para invitar a una clase.
const tiempo = (seg, min) => { const m = seg ? Math.floor(seg / 60) : min; return m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}` : seg && m < 10 ? `${m}:${String(seg % 60).padStart(2, '0')}` : `${m} min`; };
const baja = (t) => t[0].toLowerCase() + t.slice(1);
/** `q` = una sesión guardada: { k, titulo, min, seg, ejs: [{ id, nombre, series, meta, peso }] } */
export const deSesion = (yo, q) => { const ejs = (q.ejs || []).map((e) => ({ ...e, linea: `${e.nombre}: ${e.series} series de ${baja(e.meta)}${e.peso && /kg/.test(e.peso) ? `, ${e.peso}` : ''}` })); const series = ejs.reduce((n, e) => n + e.series, 0); return { de: yo.suc, clip: ejs.find((e) => e.id)?.id || 'dominadaSola', arriba: dice(q.k), titulo: q.titulo, ejs, datos: [['Tiempo', tiempo(q.seg, q.min)], ...(series ? [['Series', String(series)], ['Ejercicios', String(ejs.length)]] : [])], nombre: `entrenamiento-${q.k}` }; };
/** `c` = { k, a: '19:00', toca, coach, clip } */
export const deClase = (yo, c) => ({ de: yo.suc, clip: c.clip || 'dominadaSola', arriba: 'Hoy entreno, ¿vienes?', titulo: c.toca, linea: `${dice(c.k)}, ${hora(c.a)}`, datos: [['Coach', c.coach ? primero(c.coach) : 'Del gimnasio'], ['Lugar', SUCURSALES[yo.suc].nombre]], nombre: `clase-${c.k}-${c.a.replace(':', '')}` });
