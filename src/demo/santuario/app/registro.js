import { SUCURSALES } from '../sucursales';
import { cambia, hora } from './almacen';
import { CLIENTES, PRECIO, SOCIOS } from './datos';
import { dice, hoyK } from './dia';
import { masMes } from './membresia';
import { abreSeguimiento } from './miApp';

// LA INSCRIPCIÓN, igual desde el sitio, la app, Recepción o Dirección: plan, datos, carta responsiva firmada, coach, pago y un resumen para revisar todo antes de confirmar.
// Al confirmar se crea el cliente, sale su correo de confirmación y la carta queda en revisión hasta que alguien del gimnasio la valida. Mientras, su pase no abre la entrada.
// PERSONAS DE EJEMPLO. No se cobra, no se manda ningún correo y la carta es un TEXTO DE EJEMPLO que tiene que revisar un abogado.
export const PARENTESCOS = ['Mamá o papá', 'Pareja', 'Hermana o hermano', 'Amistad', 'Otro'];
export const COBROS = { elite: { inscripcion: 0, anualidad: 0 }, santuario: { inscripcion: 1650, anualidad: 0 }, cancun: { inscripcion: 0, anualidad: 0 } };
export const lugarDe = (de) => (de === 'cancun' ? 'Santuario Cancún' : de === 'elite' ? 'Elite by Santuario' : 'Santuario');

/** El texto de la carta, con los datos de quien firma. Con `tutor`, la firma un adulto por el menor. */
export const CARTA = ({ nombre = '', de, tutor, emergencia, plan }) => {
  const quien = tutor ? `Yo, ${tutor}, responsable de ${nombre}, autorizo su participación y declaro lo siguiente a su nombre.` : `Yo, ${nombre}, me inscribo por voluntad propia en ${lugarDe(de)} y declaro lo siguiente.`;
  return [
    ['', `${quien}${plan ? ` Plan: ${plan}.` : ''}`],
    ['1. Sobre la actividad', `Entiendo que la calistenia, el trabajo en barras, anillas y paralelas${de === 'elite' ? ', el uso del sauna y la tina de agua fría' : ''} y el entrenamiento con peso implican esfuerzo físico y un riesgo de lesión.`],
    ['2. Sobre mi salud', `Declaro que ${tutor ? 'el menor puede' : 'puedo'} realizar ejercicio y que informé al gimnasio de cualquier lesión, padecimiento o indicación médica que deba tomarse en cuenta.`],
    ['3. Sobre las indicaciones', 'Seguiré las indicaciones del coach y el reglamento, usaré el equipo de forma correcta y avisaré de inmediato si siento dolor o malestar.'],
    ['4. En caso de emergencia', `Autorizo que se llame a los servicios médicos y a mi contacto de emergencia${emergencia?.nombre ? `: ${emergencia.nombre}, ${emergencia.cel}` : ''}.`],
    ['5. Sobre mis datos', 'Mis datos se usan únicamente para mi inscripción, mis pagos y mi seguimiento dentro del gimnasio.'],
  ];
};
export const AVISO_CARTA = 'Texto de ejemplo. El definitivo lo redacta o lo revisa el abogado del gimnasio.';

/** Una firma de ejemplo para quien ya estaba inscrito: siempre la misma para el mismo nombre. */
export function garabato(nombre) {
  let q = [...nombre].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 99991, 7); const r = () => { q = (q * 48271) % 2147483647; return q / 2147483647; };
  const [uno, dos] = nombre.toLowerCase().split(' '); const alto = (c) => (/[ltdbhfk]/.test(c) ? 74 : /[gjpqy]/.test(c) ? -58 : 24 + r() * 11);
  const traza = (x0, letras, mayor) => { const t = []; let x = x0; letras.forEach((h, i) => { const sig = letras[i + 1] ?? h * 0.5; const ancho = i ? 34 + r() * 12 : mayor * 0.5; for (let p = i ? 0 : 3; p < 16; p += 1) { const u = p / 16; const a = Math.abs(h) * (1 - u) + Math.abs(sig) * u; const baja = h < 0 && u > 0.35 ? -h * Math.sin((u - 0.35) * 4.83) : 0; const y = a * Math.sin(u * 6.283 - 1.57) * -1; const fx = x + u * ancho - Math.sin(u * 6.283) * ancho * 0.44; t.push([fx + (180 - (178 - a + y)) * 0.3, 178 - a + y + baja]); } x += ancho; }); return [t, x]; };
  const [a, x1] = traza(160, [112, ...[...uno.slice(1, 7)].map(alto)], 150); const [b] = dos ? traza(x1 + 54, [96, ...[...dos.slice(1, 6)].map(alto)], 130) : [[]];
  const [px, py] = (dos ? b : a).at(-1); const c = [[px, py], [px + 150, py + 6], [px - 60, 268], [132, 236]]; const raya = Array.from({ length: 34 }, (_, i) => { const u = i / 33; const v = 1 - u; return [0, 1].map((k) => v * v * v * c[0][k] + 3 * v * v * u * c[1][k] + 3 * v * u * u * c[2][k] + u * u * u * c[3][k]); });
  return { w: 1000, h: 320, trazos: [a, b, raya].filter((t) => t.length).map((t) => t.map(([x, y]) => [Math.round(x), Math.round(y)])) };
}
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
/** Todo lo del alta de un cliente: desde cuándo está, qué día paga, sus datos, su inscripción, su anualidad y su carta. Lo de los clientes de muestra se calcula; lo de quien se inscribe en la demo viene de su solicitud. */
export function fichaDe(s, q) { const f = deFicha(s, q); const p = s.perfiles[q.id]; return p?.correo ? { ...f, correo: p.correo, cel: p.cel, nacimiento: p.nacimiento, emergencia: { ...f.emergencia, nombre: p.sos, cel: p.sosCel } } : f; }
function deFicha(s, q) {
  const m = s.membresias[q.id]; const sol = s.solicitudes.find((x) => x.socio === q.id); const c = s.cobros[q.de]; const i = Math.max(0, SOCIOS.findIndex((x) => x.id === q.id)); const dia = Number(m.proximo.slice(8));
  if (sol) return { desde: sol.k, dia, correo: sol.correo, cel: sol.cel, nacimiento: sol.nacimiento, emergencia: sol.emergencia, salud: sol.salud, inscripcion: sol.pago.inscripcion ? { k: sol.k, monto: sol.pago.inscripcion } : null, anualidad: c.anualidad ? { k: masMes(sol.k, 12), monto: c.anualidad } : null, carta: { estado: sol.estado, firma: sol.firma, k: sol.k, valido: sol.valido, tutor: sol.tutor }, coach: sol.coach, sol };
  const cl = CLIENTES.find((x) => x.id === q.id); let n = 2 + ((i * 5) % 13); if (cl) { const va = MES.indexOf(cl.desde); const hoy = Number(hoyK().slice(5, 7)) - 1; n = (hoy - va + 12) % 12 || 12; }
  const desde = masMes(m.proximo, -n); const p = q.nombre.split(' ')[0].normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); const falta = s.responsivas[q.id] !== true;
  return { desde, dia, correo: `${p}@ejemplo.mx`, cel: `22200001${String(10 + i)}`, nacimiento: `19${82 + ((i * 7) % 17)}-${String(1 + ((i * 5) % 12)).padStart(2, '0')}-${String(1 + ((i * 11) % 27)).padStart(2, '0')}`, emergencia: { nombre: ['Laura', 'Miguel', 'Rocío', 'Alberto', 'Teresa'][i % 5] + ' ' + (q.nombre.split(' ')[1] || ''), cel: `22200002${String(10 + i)}`, que: PARENTESCOS[i % 3] }, salud: '',
    inscripcion: c.inscripcion ? { k: desde, monto: c.inscripcion } : null, anualidad: c.anualidad ? { k: masMes(desde, n >= 12 ? 24 : 12), monto: c.anualidad } : null, carta: falta ? { estado: 'falta', firma: null } : { estado: 'validada', firma: garabato(q.nombre), k: desde, valido: { k: desde, quien: 'Recepción' } }, coach: q.coach };
}
export const ESTADO_CARTA = { falta: ['Falta firmarla', 'mal'], revision: ['En revisión', 'ojo'], validada: ['Validada', 'bien'], corregir: ['Se pidió corregir', 'mal'] };

/** Lo que se paga al inscribirse, renglón por renglón. */
export function desglose(s, { de, plan, cupon }) {
  const c = s.cobros[de]; const mes = PRECIO[plan]; const lineas = []; if (c.inscripcion) lineas.push(['Inscripción, un solo pago', c.inscripcion]); if (c.anualidad) lineas.push(['Anualidad', c.anualidad]); lineas.push(['Primer mes', mes]); const sub = lineas.reduce((n, [, v]) => n + v, 0);
  const k = cupon && s.tienda.cupones.find((x) => x.id === cupon); const sobre = k ? (k.para === 'inscripcion' ? c.inscripcion : k.para === 'plan' ? mes : 0) : 0; const menos = k ? (k.tipo === '%' ? Math.round((sobre * k.valor) / 100) : Math.min(sobre, k.valor)) : 0;
  return { lineas, sub, menos, total: sub - menos, inscripcion: c.inscripcion - (k?.para === 'inscripcion' ? menos : 0), mes };
}
/** ¿Sirve este código para inscribirse o para una visita? Devuelve el cupón o por qué no. */
export function revisaCodigo(s, codigo, { de, para, tipo }) {
  const c = s.tienda.cupones.find((x) => x.id === codigo.trim().toUpperCase()); const h = hoyK(); if (!c) return { mal: 'Ese código no existe. Revisa cómo está escrito.' }; if (!c.activo) return { mal: 'Ese código ya no está activo.' }; if (c.desde && c.desde > h) return { mal: `Ese código empieza el ${dice(c.desde).toLowerCase()}.` }; if (c.hasta < h) return { mal: 'Ese código ya venció.' }; if (c.tope && c.usos >= c.tope) return { mal: 'Ese código ya llegó a su límite de usos.' };
  if (!para.includes(c.para)) return { mal: ['inscripcion', 'plan'].includes(c.para) ? 'Ese código es para inscripciones.' : c.para === 'visita' ? 'Ese código es para visitas.' : 'Ese código es para la tienda de la app.' }; if (c.en && c.en !== 'todas' && c.en !== de) return { mal: `Ese código es para ${SUCURSALES[c.en].nombre}.` };
  if (c.solo && c.solo !== tipo) return { mal: 'Ese código es para otra visita. Revisa sus condiciones.' };
  if (c.para === 'inscripcion' && !s.cobros[de].inscripcion) return { mal: 'Esta sucursal no cobra inscripción.' }; return { c };
}
export const edad = (k) => { if (!k) return null; const h = hoyK(); return Number(h.slice(0, 4)) - Number(k.slice(0, 4)) - (h.slice(5) < k.slice(5) ? 1 : 0); };

/** Confirma la inscripción: crea al cliente, su membresía y su pago. Devuelve el id del cliente. */
export function confirma(v) {
  const id = `n${Date.now()}`; let folio;
  cambia((s) => {
    const q = desglose(s, v); const pagado = v.forma !== 'En recepción'; const h = hoyK(); folio = 2041 + s.solicitudes.length; const con = v.forma === 'Tarjeta' || v.forma === 'Apple Pay' ? 'Tarjeta' : v.forma;
    s.nuevos = [...s.nuevos, { id, nombre: v.nombre, de: v.de, plan: v.plan, vence: 30, nuevo: true, coach: v.coach || undefined }]; s.responsivas[id] = false; abreSeguimiento(s, { id, nombre: v.nombre, coach: s.equipo.find((e) => e.id === v.coach)?.nombre, cuando: `Hoy, ${hora()}` });
    s.membresias[id] = { plan: v.plan, estado: pagado ? 'activa' : 'porpagar', auto: con === 'Tarjeta', tarjeta: con === 'Tarjeta' ? { marca: 'Visa', fin: '4242', vence: '08/29' } : null, proximo: pagado ? masMes(h) : h, historial: pagado ? [{ id: `c${id}`, k: h, hora: hora(), monto: q.total, con: v.forma, estado: 'pagado', solo: false, que: q.inscripcion ? 'Inscripción y primer mes' : 'Primer mes' }] : [], debe: pagado ? 0 : q.total };
    if (pagado && q.total) s.pagos[id] = { hora: hora(), k: h, monto: q.total, forma: con, de: v.origen === 'recepcion' ? 'recepción' : v.origen === 'direccion' ? 'dirección' : v.origen === 'app' ? 'la app' : 'el sitio' };
    s.solicitudes.unshift({ id: `i${folio}`, folio, socio: id, k: h, hora: hora(), origen: v.origen, de: v.de, plan: v.plan, nombre: v.nombre, nacimiento: v.nacimiento, correo: v.correo, cel: v.cel, emergencia: v.emergencia, salud: v.salud, tutor: v.tutor, firma: v.firma, coach: v.coach, estado: v.firma ? 'revision' : 'falta', pago: { ...q, forma: v.forma, pagado, cupon: v.cupon || null } });
    if (v.cupon) { const c = s.tienda.cupones.find((x) => x.id === v.cupon); if (c) c.usos += 1; } if (v.cuenta) { const c = s.cuentas.find((x) => x.id === v.cuenta); if (c) Object.assign(c, { cliente: id, de: v.de }); } if (v.cita) { const c = s.citas.find((x) => x.id === v.cita); if (c) c.estado = 'quedó'; }
  });
  return id;
}
export const valida = (id, quien = 'Dirección') => cambia((s) => { const x = s.solicitudes.find((q) => q.id === id); if (!x) return; x.estado = 'validada'; x.valido = { k: hoyK(), hora: hora(), quien }; s.responsivas[x.socio] = true; });
export const pideCorregir = (id, nota) => cambia((s) => { const x = s.solicitudes.find((q) => q.id === id); x.estado = 'corregir'; x.nota = nota; });
export const firmaCarta = (id, firma) => cambia((s) => { const x = s.solicitudes.find((q) => q.id === id); x.firma = firma; x.estado = 'revision'; x.k2 = hoyK(); });
/** Alguien de antes que firma apenas: se le abre su solicitud con la carta. */
export const firmaSocio = (q, firma, quien) => cambia((s) => { const f = fichaDe(s, q); s.solicitudes.unshift({ id: `i${Date.now()}`, folio: 2041 + s.solicitudes.length, socio: q.id, k: f.desde, hora: hora(), origen: 'recepcion', de: q.de, plan: s.membresias[q.id].plan, nombre: q.nombre, nacimiento: f.nacimiento, correo: f.correo, cel: f.cel, emergencia: f.emergencia, salud: '', tutor: '', firma, coach: q.coach, estado: 'validada', valido: { k: hoyK(), hora: hora(), quien }, pago: { inscripcion: f.inscripcion?.monto || 0, pagado: true, forma: 'Tarjeta' } }); s.responsivas[q.id] = true; });
export const ponCoachDe = (id, coach) => cambia((s) => { const n = s.nuevos.find((x) => x.id === id); if (n) { n.coach = coach; const c = s.equipo.find((e) => e.id === coach); if (c && !s.mensajes[id]?.length) s.mensajes[id] = [{ de: 'coach', texto: `Hola, ${n.nombre.split(' ')[0]}. Soy ${c.nombre}, tu coach. En tu primera sesión hacemos tu evaluación y con eso diseño tu programa.`, cuando: `Hoy, ${hora()}` }]; } const x = s.solicitudes.find((q) => q.socio === id); if (x) x.coach = coach; else s.coachDe = { ...s.coachDe, [id]: coach }; });
export const porValidar = (s, ks) => s.solicitudes.filter((x) => x.estado === 'revision' && ks.includes(x.de));
/** Por qué alguien no puede entrar todavía, o `null` si puede. Lo usan el lector de Recepción y la app. */
export function pendiente(s, id) { const x = s.solicitudes.find((q) => q.socio === id); const m = s.membresias[id]; if (m?.estado === 'porpagar') return { que: 'pago', t: 'Falta su primer pago', monto: m.debe }; if (x && x.estado === 'falta') return { que: 'firma', t: 'Falta firmar su carta responsiva', sol: x }; if (x && x.estado === 'revision') return { que: 'revision', t: 'Su carta responsiva está en revisión', sol: x }; if (x && x.estado === 'corregir') return { que: 'corregir', t: 'Falta corregir su carta responsiva', sol: x }; return null; }
export const solicitudesDeArranque = () => { const h = hoyK(); return [{ id: 'i2039', folio: 2039, socio: 'ines', k: h, hora: '8:20 a.m.', origen: 'sitio', de: 'elite', plan: 'Personalizado Lite', nombre: 'Inés Corona', nacimiento: '1993-04-18', correo: 'ines@ejemplo.mx', cel: '2220000140', emergencia: { nombre: 'Raúl Corona', cel: '2220000240', que: 'Hermana o hermano' }, salud: 'Molestia leve en el hombro derecho.', tutor: '', firma: garabato('Inés Corona'), coach: 'andrea', estado: 'revision', pago: { lineas: [['Primer mes', 10000]], sub: 10000, menos: 0, total: 10000, inscripcion: 0, mes: 10000, forma: 'Tarjeta', pagado: true, cupon: null } }]; };
export const INES = () => ({ socio: { id: 'ines', nombre: 'Inés Corona', de: 'elite', plan: 'Personalizado Lite', vence: 30, nuevo: true, coach: 'andrea' }, membresia: { plan: 'Personalizado Lite', estado: 'activa', auto: true, tarjeta: { marca: 'Visa', fin: '4242', vence: '08/29' }, proximo: masMes(hoyK()), historial: [{ id: 'cines', k: hoyK(), hora: '8:22 a.m.', monto: 10000, con: 'Tarjeta', estado: 'pagado', solo: false, que: 'Primer mes' }] } });
