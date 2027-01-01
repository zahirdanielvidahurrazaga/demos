import { APP } from './cuentasApp';
import { CLIENTES, SOCIOS } from './datos';
import { dice, hoyK } from './dia';
import { debe } from './membresia';
import { planBase } from './nutricion';

// DE QUIÉN ES LA APP. Las cuentas de ejemplo usan a las personas de cuentasApp.js; quien se inscribe en la demo tiene la suya, que empieza en cero.
// También es la lista de clientes de cada coach: los de muestra y los que se van inscribiendo en entrenamiento personal.
export const esPersonal = (plan) => /^Personalizado|línea/.test(plan || '');
const CERO = { meta: 'Por definir con tu coach', nota: '', cuenta: true, sube: [], vino: [0, 0, 0, 0], racha: 0, habil: { front: [0, 0], muscle: [0, 0], manos: [0, 0] }, records: [], nuevo: true };
const deNuevo = (s, n) => ({ ...CERO, id: n.id, nombre: n.nombre, suc: n.de, de: n.de, plan: s.membresias[n.id]?.plan || n.plan, coach: n.coach || null, desde: dice(s.solicitudes.find((x) => x.socio === n.id)?.k || hoyK(), 'mes').toLowerCase() });
/** La persona de una cuenta, o `null` si todavía no se inscribe. */
export function yoDe(s, cuenta) { const id = cuenta?.cliente; if (!id) return null; const n = s.nuevos.find((x) => x.id === id); return Object.values(APP).find((x) => x.id === id) || (n ? deNuevo(s, n) : null); }
/** Un cliente de ejemplo con el cobro rechazado, para enseñar la app cuando alguien no paga. `null` si en esa sucursal nadie debe. */
export const quienDebe = (s, suc) => { const l = SOCIOS.filter((q) => q.de === suc && q.debe && !q.caja); return (l.find((q) => debe(s, q.id)) || l[0])?.id || null; };
export const yoSocio = (s, id) => { const q = SOCIOS.find((x) => x.id === id); return q ? { ...CERO, nuevo: false, id, nombre: q.nombre, suc: q.de, de: q.de, plan: s.membresias[id]?.plan || q.plan, coach: null, desde: 'agosto de 2026', meta: 'Mantener la constancia', vino: [3, 2, 3, 2], racha: 4, habil: { front: [0, 4], muscle: [0, 1], manos: [0, 20] } } : null; };
/** Los clientes de entrenamiento personal, con los nuevos al final. */
export const clientesDe = (s) => { const l = s.nuevos.filter((n) => n.de === 'elite' && esPersonal(s.membresias[n.id]?.plan || n.plan)); return l.length ? [...CLIENTES, ...l.map((n) => ({ ...deNuevo(s, n), meta: 'Por definir en su evaluación' }))] : CLIENTES; };
/** Al inscribirse se le abre su lugar en el seguimiento: programa vacío, plan de comida base y el saludo de su coach. */
export function abreSeguimiento(s, { id, nombre, coach, cuando }) {
  s.semanas[id] = {}; s.hechas[id] = {}; s.notas[id] = ''; s.leido[id] = true; s.plan[id] = planBase(); s.fases[id] = { nombre: 'Programa inicial', va: 1, de: 6 };
  s.mensajes[id] = coach ? [{ de: 'coach', texto: `Hola, ${nombre.split(' ')[0]}. Soy ${coach}, tu coach. En tu primera sesión hacemos tu evaluación y con eso diseño tu programa.`, cuando }] : [];
}
