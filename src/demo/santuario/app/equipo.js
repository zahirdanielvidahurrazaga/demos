import { SUCURSALES } from '../sucursales';
import { clasesDe, enMin } from '../sitio/piezas';
import { cambia, hora } from './almacen';
import { hoyK } from './dia';

// EL EQUIPO. Quién trabaja en cada sucursal, qué clases da, a qué hora llegó y cuánto se le paga. Nombres, sueldos y horarios INVENTADOS (el repo es público: aquí no va nadie real).
// `pago`: quincena = sueldo fijo cada quincena; clase = lo que gana por cada clase que da; parte = porcentaje de sus clientes de entrenamiento personal.
export const PUESTOS = ['Coach', 'Recepción', 'Administración', 'Limpieza'];
export const PERMISOS = [['clientes', 'Ver clientes'], ['programas', 'Cambiar programas'], ['cobrar', 'Registrar pagos'], ['avisos', 'Enviar avisos'], ['numeros', 'Ver ingresos y sueldos']];
const DE = { Coach: ['clientes', 'programas'], Recepción: ['clientes', 'cobrar'], Administración: ['clientes', 'programas', 'cobrar', 'avisos', 'numeros'], Limpieza: [] };
export const permisosDe = (puesto) => DE[puesto] || [];
const p = (id, nombre, puesto, de, desde, entra, sale, pago, mas = {}) => ({ id, nombre, puesto, de, desde, entra, sale, dias: [0, 1, 2, 3, 4], pago, permisos: DE[puesto], papeles: { contrato: true, identificacion: true, auxilios: puesto === 'Coach' }, ...mas });
export const EQUIPO = [
  p('diego', 'Diego Saldaña', 'Coach', 'santuario', 'enero de 2023', '5:45', '10:30', { quincena: 4500, clase: 180 }, { nota: 'Coach principal. Da jalón y habilidades.' }),
  p('mariana', 'Mariana Lozano', 'Coach', 'santuario', 'agosto de 2024', '16:45', '21:30', { quincena: 3500, clase: 170 }),
  p('sergio', 'Sergio Pineda', 'Coach', 'santuario', 'marzo de 2025', '8:45', '18:30', { quincena: 3500, clase: 170 }, { dias: [0, 1, 2, 3, 4, 5], papeles: { contrato: true, identificacion: true, auxilios: false } }),
  p('fernanda', 'Fernanda Rueda', 'Recepción', 'santuario', 'febrero de 2025', '6:00', '14:00', { quincena: 5200 }),
  p('paulina', 'Paulina Soto', 'Administración', 'santuario', 'enero de 2023', '9:00', '18:00', { quincena: 9500 }, { nota: 'Lleva Santuario y Elite.' }),
  p('andrea', 'Andrea Luna', 'Coach', 'elite', 'junio de 2024', '6:00', '13:00', { quincena: 5000, clase: 220, parte: 40 }, { nota: 'Entrenamiento personal y clases de la mañana.' }),
  p('iker', 'Iker Zamora', 'Coach', 'elite', 'septiembre de 2024', '14:00', '20:00', { quincena: 5000, clase: 220, parte: 40 }, { dias: [0, 1, 2, 3, 4, 5] }),
  p('bernardo', 'Bernardo Beltrán', 'Coach', 'elite', 'abril de 2025', '16:00', '20:00', { quincena: 3500, clase: 200, parte: 35 }, { dias: [0, 1, 2, 3], papeles: { contrato: false, identificacion: true, auxilios: true } }),
  p('julieta', 'Julieta Mora', 'Recepción', 'elite', 'junio de 2024', '7:00', '15:00', { quincena: 5600 }),
  p('rosa', 'Rosa Peña', 'Limpieza', 'elite', 'mayo de 2024', '10:00', '16:00', { quincena: 4200 }),
  p('renzo', 'Renzo Aguilar', 'Coach', 'cancun', 'marzo de 2026', '6:45', '20:30', { quincena: 5000, clase: 190 }, { nota: 'Hyrox y calistenia.' }),
  p('valentina', 'Valentina Cruz', 'Coach', 'cancun', 'mayo de 2026', '15:30', '20:30', { quincena: 3800, clase: 180 }, { nota: 'Kids y calistenia.' }),
  p('omar', 'Omar Tun', 'Recepción', 'cancun', 'marzo de 2026', '7:00', '15:00', { quincena: 5000 }),
];
// El horario de Cancún se publica cada semana en su Instagram: este es DE MUESTRA y solo sale en la app y en Dirección, nunca en el sitio.
const CANCUN = { clases: { semana: [['7:00', '8:00', 'Calistenia'], ['8:30', '9:30', 'Hyrox'], ['17:00', '18:00', 'Kids'], ['18:00', '19:00', 'Calistenia'], ['19:30', '20:30', 'Hyrox']], sabado: [['9:00', '10:30', 'Hyrox']], domingo: [] } };
export const horario = (suc, dia) => clasesDe(SUCURSALES[suc].clases ? SUCURSALES[suc] : CANCUN, dia);
/** Quién da cada clase de la semana: { santuario: { 0: { '6:00': 'diego' } } }. */
export function turnosDeArranque() {
  const quien = { santuario: (h, d) => (d === 5 ? (h === '8:00' ? 'diego' : 'sergio') : enMin(h) < 540 ? 'diego' : enMin(h) < 1020 ? 'sergio' : h === '17:00' ? 'sergio' : 'mariana'), elite: (h, d) => (d === 5 ? 'iker' : enMin(h) < 720 ? 'andrea' : d < 4 && h === '18:00' ? 'bernardo' : 'iker'), cancun: (h) => (h === '17:00' || h === '18:00' ? 'valentina' : 'renzo') };
  return Object.fromEntries(Object.entries(quien).map(([suc, f]) => [suc, Object.fromEntries([0, 1, 2, 3, 4, 5].map((d) => [d, Object.fromEntries(horario(suc, d).map(([h]) => [h, f(h, d)]))]))]));
}
/** Los que ya llegaron hoy, según su horario y la hora que es. */
export function llegadasDeArranque({ dia, min }) { return Object.fromEntries(EQUIPO.filter((e) => e.dias.includes(dia) && enMin(e.entra) <= min).map((e, i) => [e.id, { k: hoyK(), min: enMin(e.entra) + [-6, -3, 4, -8, 2, -1][i % 6], sale: enMin(e.sale) <= min ? enMin(e.sale) + (i % 5) : null }])); }

/** Lo que se entrena en una clase: el nombre propio de esa hora o lo que marca el programa de ese día. */
export const queToca = (suc, dia, c) => c?.[2] || SUCURSALES[suc].programa?.[dia] || 'Calistenia';
/** La clase que sigue, sin contar los días cerrados. `faltan` = en cuántos días. */
export function sigueClase(suc, { dia, min }, cierra = () => null) {
  for (let d = 0; d < 8; d += 1) { const k = (dia + d) % 7; const c = !cierra(d) && horario(suc, k).filter((x) => x[2] !== 'Kids').find(([h]) => d > 0 || enMin(h) > min - 10); if (c) return { dia: k, faltan: d, clase: c }; }
  return null;
}
export const daClase = (s, suc, dia, h) => s.equipo.find((e) => e.id === s.turnos[suc]?.[dia]?.[h]);

export const primero = (nombre) => nombre.split(' ')[0];
export const clasesQueDa = (s, id) => Object.entries(s.turnos).flatMap(([suc, dias]) => Object.entries(dias).flatMap(([d, hs]) => Object.entries(hs).filter(([, q]) => q === id).map(([h]) => ({ suc, dia: Number(d), h })))).sort((a, b) => a.dia - b.dia || enMin(a.h) - enMin(b.h));
/** Lo que se le paga esta quincena: sueldo, clases y su parte de entrenamiento personal. */
export function nomina(s, e, clientes, precio) {
  const clases = clasesQueDa(s, e.id).length * 2; const suyos = clientes.filter((c) => c.coach === e.id); const personal = e.pago.parte ? Math.round((suyos.reduce((n, c) => n + precio[c.plan], 0) * e.pago.parte) / 200) : 0; const porClase = clases * (e.pago.clase || 0);
  return { clases, porClase, personal, suyos: suyos.length, fijo: e.pago.quincena, total: e.pago.quincena + porClase + personal };
}
/** Dónde anda ahorita: si ya llegó, si descansa o si va tarde. */
export function andaEn(s, e, { dia, min }) {
  const l = s.llegadas[e.id]; if (l?.k === hoyK()) return l.sale !== null && l.sale !== undefined ? { t: 'Ya salió', tono: 'gris' } : { t: `Llegó a las ${reloj(l.min)}`, tono: 'bien' };
  if (!e.dias.includes(dia)) return { t: 'Descansa hoy', tono: 'gris' }; if (min > enMin(e.entra) + 10) return { t: 'No ha llegado', tono: 'mal' }; return { t: `Entra a las ${reloj(enMin(e.entra))}`, tono: 'gris' };
}
export const reloj = (m) => `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, '0')} ${m < 720 ? 'a.m.' : 'p.m.'}`;
// ── lo que se puede hacer ──
export const checa = (id, min) => cambia((s) => { const l = s.llegadas[id]; if (l?.k === hoyK() && (l.sale ?? null) === null) l.sale = min; else s.llegadas[id] = { k: hoyK(), min, sale: null }; });
export const ponTurno = (suc, dia, h, id) => cambia((s) => { s.turnos[suc][dia][h] = id; });
export const ponPermiso = (id, cual) => cambia((s) => { const e = s.equipo.find((x) => x.id === id); e.permisos = e.permisos.includes(cual) ? e.permisos.filter((x) => x !== cual) : [...e.permisos, cual]; });
export const ponPapel = (id, cual) => cambia((s) => { const e = s.equipo.find((x) => x.id === id); e.papeles[cual] = !e.papeles[cual]; });
export const cambiaEmpleado = (id, campos) => cambia((s) => { Object.assign(s.equipo.find((x) => x.id === id), campos); });
export const contrata = (v) => { const id = `e${Date.now()}`; cambia((s) => { s.equipo.push(p(id, v.nombre, v.puesto, v.de, 'hoy', '8:00', '14:00', { quincena: Number(v.quincena) || 0, ...(v.puesto === 'Coach' && { clase: 180 }) }, { papeles: { contrato: false, identificacion: false, auxilios: false }, nuevo: true })); }); return id; };
export const daDeBaja = (id) => cambia((s) => { s.equipo = s.equipo.filter((x) => x.id !== id); });
export const FORMAS_NOMINA = ['Transferencia', 'Efectivo', 'Cheque'];
export const pagaNomina = (id, monto, forma) => cambia((s) => { s.nomina[id] = { k: hoyK(), hora: hora(), monto, forma }; });
export const quitaNomina = (id) => cambia((s) => { delete s.nomina[id]; delete s.enviados[`nomina-${id}`]; });
/** Su contacto, de ejemplo. */
export const contactoDe = (s, e) => ({ correo: e.correo || `${e.nombre.split(' ')[0].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()}@ejemplo.mx`, cel: e.cel || `22200003${String(10 + Math.max(0, s.equipo.findIndex((x) => x.id === e.id)))}` });

/** Quién dijo «Voy» a una clase, de los clientes de esa sucursal. */
export const quienVa = (s, l, suc, k, h) => l.filter((q) => q.de === suc && (s.voy[q.id] || []).includes(`${k}|${h}`));
/** Qué se entrena en una de las clases de `clasesQueDa`. */
export const tocaEn = (x) => queToca(x.suc, x.dia, horario(x.suc, x.dia).find(([h]) => h === x.h));
