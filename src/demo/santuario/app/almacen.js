import { useSyncExternalStore } from 'react';
import { AVISOS, CLIENTES, MEDIDAS, MENSAJES, PRECIO, SOCIOS } from './datos';
import { ahora } from '../sitio/piezas';
import { elReloj } from '../sitio/fecha';
import { deK, fechasDeArranque, hoyK } from './dia';
import { deArranque, masMes } from './membresia';
import { EQUIPO, llegadasDeArranque, turnosDeArranque } from './equipo';
import { CHECKIN, FASES, HABITOS_HECHOS, RETO } from './cuentasApp';
import { EVALUACIONES, TIEMPOS } from './evaluacion';
import { comidaDeArranque, planesDeArranque } from './nutricion';
import { conSueno, saludDeArranque } from './salud';
import { juntaProductos, tiendaDeArranque } from './tienda';
import { citasDeArranque, voyDeArranque } from './agenda';
import { cajaDeArranque } from './caja';
import { medidasDeArranque } from './medidas';
import { abreSeguimiento } from './miApp';
import { PERFILES } from './perfiles';
import { promosDeArranque } from './promos';
import { COBROS, INES, solicitudesDeArranque } from './registro';
import { postulacionesDeArranque, vacantesDeArranque } from './vacantes';

// LO QUE COMPARTEN COACH Y CLIENTE. Vive en este navegador: lo que cambia uno le sale al otro al momento, también en otra pestaña.
// No hay base de datos. En un gimnasio real esto va en la nube y le llega a cada quien a su teléfono.
const LLAVE = 'santuario_seguimiento_25';
const nuevo = () => {
  const { dia, min } = ahora(); const hechas = {}; const DEJO = { emilio: 2, valeria: 1, bruno: 1 }; // series que dejaron sin hacer del último ejercicio
  const abierto = min >= 360 && min < 1290; // de noche ya no hay nadie adentro
  // lo que ya entrenaron esta semana antes de hoy
  for (const c of CLIENTES) { hechas[c.id] = {}; for (const [k, d] of Object.entries(c.semana)) if (Number(k) < dia && !(c.id === 'regina')) hechas[c.id][k] = d.ejs.map((x, i) => ({ n: Math.max(1, x.series - (i === d.ejs.length - 1 ? DEJO[c.id] || 0 : 0)), sintio: ['Bien', 'Pesado', 'Bien', 'Ligero'][(i + c.id.length) % 4] })); }
  const ines = INES(); const miembros = deArranque(); miembros.ines = ines.membresia;
  const entradas = [['tomas', 12], ['hugo', 26], ['camila', 34], ['mateo', 51], ['bruno', 58], ['paola', 66], ['jorge', 72]].map(([id, m]) => ({ id, min: abierto ? Math.max(360, min - m) : 1230 - m, sale: abierto ? null : 1290 - m }));
  const s = { nace: hoyK(), semanas: Object.fromEntries(CLIENTES.map((c) => [c.id, c.semana])), hechas, mensajes: MENSAJES, leido: { emilio: false }, notas: Object.fromEntries(CLIENTES.map((c) => [c.id, c.nota])), cambio: null, entradas,
    pagos: { ...Object.fromEntries(SOCIOS.filter((q) => q.hoy).map((q) => [q.id, { hora: '12:05 a.m.', k: hoyK(), monto: PRECIO[q.plan], forma: 'Tarjeta', de: 'el cobro automático' }])), ines: { hora: '8:20 a.m.', k: hoyK(), monto: 10000, forma: 'Tarjeta', de: 'el sitio' } }, // los que se cobraron solos en la madrugada
    // cuentas que se crean en el sitio, visitas, inscripciones, caja, promociones, perfiles de coach y vacantes
    cuentas: [], citas: citasDeArranque(), solicitudes: solicitudesDeArranque(), cobros: COBROS, caja: cajaDeArranque({ min }), promos: promosDeArranque(), anuncio: true, perfilesCoach: PERFILES, vacantes: vacantesDeArranque(), postulaciones: postulacionesDeArranque(), enviados: {}, coachDe: {}, soloPagos: true,
    avisos: AVISOS, leidos: [], fechas: fechasDeArranque(), medidas: medidasDeArranque(MEDIDAS), membresias: miembros, equipo: EQUIPO, turnos: turnosDeArranque(), llegadas: llegadasDeArranque({ dia, min }), nomina: {}, checkin: CHECKIN(), habitos: conSueno(HABITOS_HECHOS()), consultas: [], propios: {}, plan: planesDeArranque(), comida: comidaDeArranque(), super: {}, salud: saludDeArranque(), tienda: tiendaDeArranque(), grupo: {}, voy: voyDeArranque(abierto ? entradas : []), esfuerzo: {}, evalua: EVALUACIONES(), fotos: {}, tiempos: TIEMPOS(), billetera: {}, reto: RETO, perfiles: {}, nuevos: [ines.socio], responsivas: { ...Object.fromEntries(SOCIOS.map((q, i) => [q.id, i % 6 !== 4])), ines: false }, metas: {}, fases: Object.fromEntries(Object.entries(FASES).map(([id, [nombre, va, de]]) => [id, { nombre, va, de }])) };
  abreSeguimiento(s, { id: 'ines', nombre: ines.socio.nombre, coach: 'Andrea', cuando: 'Hoy, 8:30 a.m.' }); return s;
};
let estado = null; const oyen = new Set();
const lee = () => { try { const x = JSON.parse(localStorage.getItem(LLAVE)); if (x?.semanas && deK(hoyK()) - deK(x.nace) < 3 * 864e5) return x; } catch { /* sin permiso para guardar */ } return nuevo(); };
const toma = () => { if (!estado) { estado = lee(); juntaProductos(estado.tienda.nuevos); } return estado; };
/** Lo guardado en este momento, para leerlo fuera de una pantalla. */
export const ahoraMismo = () => toma();
const avisa = () => oyen.forEach((f) => f());
export function cambia(fn) { const s = structuredClone(toma()); fn(s); estado = s; juntaProductos(s.tienda.nuevos); try { localStorage.setItem(LLAVE, JSON.stringify(s)); } catch { /* sigue en memoria */ } avisa(); }
export const reinicia = () => { try { localStorage.removeItem(LLAVE); } catch { /* nada */ } estado = nuevo(); avisa(); };
// lo que dejaron las versiones anteriores ya no sirve y ocupa lugar en el navegador
if (typeof window !== 'undefined') try { for (const k of Object.keys(localStorage)) if (k.startsWith('santuario_seguimiento_') && k !== LLAVE) localStorage.removeItem(k); } catch { /* sin permiso para guardar */ }
if (typeof window !== 'undefined') window.addEventListener('storage', (e) => { if (e.key === LLAVE) { estado = lee(); juntaProductos(estado.tienda.nuevos); avisa(); } });
const oye = (f) => { oyen.add(f); return () => oyen.delete(f); };
export const useSeguimiento = () => useSyncExternalStore(oye, toma, toma);

// ── lo que se puede hacer ──
export const horaDe = (min) => { const h = Math.floor(min / 60) % 24; return `${h % 12 || 12}:${String(Math.floor(min % 60)).padStart(2, '0')} ${h < 12 ? 'a.m.' : 'p.m.'}`; };
export const hora = () => new Intl.DateTimeFormat('es-MX', { timeZone: 'America/Mexico_City', hour: 'numeric', minute: '2-digit', hour12: true }).format(elReloj()).replace(/\s?([ap])\.?\s?m\.?/i, (_, a) => ` ${a.toLowerCase()}.m.`);
const fila = (s, id, dia, i) => { const d = (s.hechas[id][dia] ??= []); return (d[i] ??= { n: 0, sintio: '' }); };
export const marcaSerie = (id, dia, i, n) => cambia((s) => { const f = fila(s, id, dia, i); f.n = f.n === n ? n - 1 : n; if (f.n < n) f.sintio = ''; });
export const diSintio = (id, dia, i, v) => cambia((s) => { fila(s, id, dia, i).sintio = v; });
export const ponEj = (id, dia, i, campos) => cambia((s) => { Object.assign(s.semanas[id][dia].ejs[i], campos); s.cambio = { id, dia, i, n: (s.cambio?.n || 0) + 1 }; });
export const vioCambio = () => cambia((s) => { if (s.cambio) s.cambio.visto = true; });
export const quitaEj = (id, dia, i) => cambia((s) => { s.semanas[id][dia].ejs.splice(i, 1); s.hechas[id][dia]?.splice(i, 1); if (!s.semanas[id][dia].ejs.length) delete s.semanas[id][dia]; });
export const mueveEj = (id, dia, i, a) => cambia((s) => { const l = s.semanas[id][dia].ejs; if (a < 0 || a >= l.length) return; l.splice(a, 0, ...l.splice(i, 1)); const h = s.hechas[id][dia]; if (h) { while (h.length < l.length) h.push({ n: 0, sintio: '' }); h.splice(a, 0, ...h.splice(i, 1)); } });
export const agregaEj = (id, dia, ej, titulo) => cambia((s) => { const d = (s.semanas[id][dia] ??= { titulo, ejs: [] }); d.ejs.push(ej); });
export const subeTodo = (id, kg) => cambia((s) => { Object.values(s.semanas[id]).forEach((d) => d.ejs.forEach((x) => { if (x.kg) x.kg = Math.max(0, x.kg + kg); })); s.cambio = { id, todo: true, n: (s.cambio?.n || 0) + 1 }; });
export const pasaDia = (id, de, a) => cambia((s) => { const w = s.semanas[id]; if (!w[de]) return; const t = w[a]; w[a] = w[de]; if (t) w[de] = t; else delete w[de]; const h = s.hechas[id]; const u = h[a]; h[a] = h[de]; h[de] = u; });
export const escribe = (id, de, texto, extra = {}) => cambia((s) => { (s.mensajes[id] ??= []).push({ de, texto, cuando: `Hoy, ${hora()}`, ...extra }); s.leido[id] = de === 'coach'; });
export const lei = (id) => { if (toma().leido[id] === false) cambia((s) => { s.leido[id] = true; }); };
export const ponNota = (id, v) => cambia((s) => { s.notas[id] = v; });
/** Pone un programa completo con un toque: una plantilla o la semana de otro cliente. Lo ya entrenado esta semana se queda. */
export const ponPrograma = (id, semana, fase) => cambia((s) => { s.semanas[id] = structuredClone(semana); if (fase) s.fases[id] = fase; const { dia } = ahora(); for (const k of Object.keys(s.hechas[id])) if (Number(k) >= dia) delete s.hechas[id][k]; s.cambio = { id, todo: true, n: (s.cambio?.n || 0) + 1 }; });
export const ponFase = (id, f) => cambia((s) => { s.fases[id] = { ...s.fases[id], ...f }; });
// Recepción: quién entró y a qué hora se fue. Volver a pasar el pase registra la salida.
/** `en` es la sucursal donde entró o donde pagó, que puede no ser la de su plan. */
export const entra = (id, visita, en) => cambia((s) => { s.entradas = [{ id, min: ahora().min, sale: null, ...(visita && { visita }), ...(en && { en }) }, ...s.entradas.filter((x) => x.id !== id)].slice(0, 60); });
/** Cuántos están adentro ahorita en una sucursal: el mismo número en Recepción, en Dirección y en la app. */
export const adentro = (s, suc) => s.entradas.filter((e) => e.sale === null && (e.en || (e.visita || socios(s).find((q) => q.id === e.id))?.de) === suc).length;
export const saleDe = (id) => cambia((s) => { const e = s.entradas.find((x) => x.id === id && x.sale === null); if (e) e.sale = ahora().min; });
/** Un pago: cuánto, cómo y a qué hora. Lo registra Recepción o Dirección, o lo hace el cliente en su app. */
export const cobra = (id, monto, forma = 'Efectivo', de = 'recepción', con = forma, en) => cambia((s) => {
  s.pagos[id] = { hora: hora(), k: hoyK(), monto, forma, de, ...(en && { en }) }; const m = s.membresias[id]; if (!m || monto < 1000) return; if (m.estado === 'porpagar') { m.estado = 'activa'; m.proximo = masMes(hoyK()); delete m.debe; m.historial.unshift({ id: `c${Date.now()}`, k: hoyK(), hora: hora(), monto, con, estado: 'pagado', solo: false, que: 'Inscripción y primer mes' }); return; }
  m.historial.unshift({ id: `c${Date.now()}`, k: hoyK(), hora: hora(), monto, con, estado: 'pagado', solo: false }); m.proximo = masMes(m.proximo < hoyK() ? hoyK() : m.proximo); m.estado = 'activa'; delete m.intento; delete m.otraVez;
});
export const quitaPago = (id) => cambia((s) => { delete s.pagos[id]; const m = s.membresias[id]; if (m?.historial[0]?.k === hoyK() && m.historial[0].estado === 'pagado') { m.historial.shift(); m.proximo = masMes(m.proximo, -1); } });
// Dirección: avisos y fechas. Les salen a los clientes en su app.
export const avisar = (a) => cambia((s) => { s.avisos = [{ id: `a${Date.now()}`, cuando: `Hoy, ${hora()}`, ...a }, ...s.avisos]; });
export const borraAviso = (id) => cambia((s) => { s.avisos = s.avisos.filter((x) => x.id !== id); });
export const leiAvisos = () => { const t = toma(); if (t.avisos.some((a) => !t.leidos.includes(a.id))) cambia((s) => { s.leidos = s.avisos.map((a) => a.id); }); };
export const ponFecha = (f) => cambia((s) => { s.fechas = [...s.fechas, { id: `f${Date.now()}`, ...f }].sort((a, b) => (a.k < b.k ? -1 : 1)); });
export const quitaFecha = (id) => cambia((s) => { s.fechas = s.fechas.filter((x) => x.id !== id); });
/** Una medición de la báscula del gimnasio. */
export const mide = (id, m) => cambia((s) => { s.medidas[id] = [...(s.medidas[id] || []), { k: hoyK(), ...m }]; });
/** Todos los clientes: los de muestra y los que se inscriben en la demo. */
export const socios = (s) => (s.nuevos.length ? [...SOCIOS, ...s.nuevos] : SOCIOS);
export const ponMeta = (de, n) => cambia((s) => { s.metas[de] = n; });

// ── lo que hace el cliente en su app ──
/** «Voy a esta clase»: solo le avisa al coach cuántos vienen. No aparta lugar, porque las clases no tienen cupo. */
export const voyA = (id, k, h) => cambia((s) => { const c = `${k}|${h}`; const l = (s.voy[id] ??= []); s.voy[id] = l.includes(c) ? l.filter((x) => x !== c) : [...l, c].slice(-12); });
const deGrupo = (s, id, k) => ((s.grupo[id] ??= {})[k] ??= { v: {}, n: {} });
export const ponVersion = (id, k, i, v) => cambia((s) => { deGrupo(s, id, k).v[i] = v; });
export const marcaGrupo = (id, k, i, n) => cambia((s) => { deGrupo(s, id, k).n[i] = n; });
export const guardaSesion = (id, x) => cambia((s) => { if (s.cambio?.id === id) s.cambio.visto = true; s.esfuerzo[id] = [{ k: hoyK(), hora: hora(), ...x }, ...(s.esfuerzo[id] || []).filter((q) => q.k !== hoyK())].slice(0, 20); });
export const ponHabito = (id, cual) => cambia((s) => { const d = ((s.habitos[id] ??= {})[hoyK()] ??= {}); d[cual] = !d[cual]; });
export const mandaCheckin = (id, x) => cambia((s) => { s.checkin[id] = { k: hoyK(), hora: hora(), ...x }; });
export const leiCheckin = (id) => cambia((s) => { if (s.checkin[id]) s.checkin[id].leido = true; });
export const pideConsulta = (id, x) => cambia((s) => { s.consultas = [{ n: `q${Date.now()}`, id, estado: 'pide', ...x }, ...s.consultas.filter((q) => q.id !== id)]; });
export const ponConsulta = (n, estado) => cambia((s) => { const q = s.consultas.find((x) => x.n === n); if (q) q.estado = estado; });
export const quitaConsulta = (n) => cambia((s) => { s.consultas = s.consultas.filter((x) => x.n !== n); });
export const sumaReto = (id, n) => cambia((s) => { s.reto.va[id] = Math.max(0, (s.reto.va[id] || 0) + n); });
export const choca = (id) => cambia((s) => { s.reto.choca = s.reto.choca.includes(id) ? s.reto.choca.filter((x) => x !== id) : [...s.reto.choca, id]; });

export const guardaEvaluacion = (id, v) => cambia((s) => { const l = (s.evalua[id] ??= []); const k = hoyK(); if (l.at(-1)?.k === k) l.pop(); l.push({ k, v }); });
export const ponFoto = (id, f) => cambia((s) => { const l = (s.fotos[id] ??= []); l.push({ n: (l.at(-1)?.n || 0) + 1, k: hoyK(), f }); if (l.length > 6) l.splice(1, 1); });
export const quitaFoto = (id, n) => cambia((s) => { s.fotos[id] = (s.fotos[id] || []).filter((x) => x.n !== n); });
export const guardaTiempo = (id, x) => cambia((s) => { const l = (s.tiempos[id] ??= []); l.unshift({ n: (l[0]?.n || 0) + 1, k: hoyK(), hora: hora(), ...x }); l.splice(12); });
/** El reloj avisa a la app que algo llegó. */
export const llegaDelReloj = (texto) => window.dispatchEvent(new CustomEvent('sn-reloj', { detail: texto }));
export const guardaPase = (id, en) => cambia((s) => { if (en) s.billetera[id] = en; else delete s.billetera[id]; });
