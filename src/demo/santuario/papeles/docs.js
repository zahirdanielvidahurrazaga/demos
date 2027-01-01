import { SUCURSALES, pesos } from '../sucursales';
import { dice } from '../app/dia';
import { AVISO_CARTA, CARTA, lugarDe } from '../app/registro';

// LOS PAPELES de la demo, escritos una sola vez: se ven en pantalla con Papel.jsx y se descargan con pdf.js. Carta responsiva, comprobante de pago, recibo de nómina y corte de caja. Ninguno es un comprobante fiscal.
const limpia = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const doc = (titulo, de, renglones, mas) => ({ titulo, de, archivo: limpia(titulo), renglones, ...mas });

/** La carta responsiva. `f` = { nombre, de, plan, nacimiento, tutor, emergencia, salud, firma, k, valido }. */
export function docCarta(f) {
  const r = [{ h: 'Carta responsiva' }, ...CARTA(f).flatMap(([s, p]) => [...(s ? [{ s }] : []), { p }])];
  r.push({ filas: [['Nombre', f.nombre], ...(f.nacimiento ? [['Fecha de nacimiento', dice(f.nacimiento, 'largo').replace(/^\S+ /, '') + ` de ${f.nacimiento.slice(0, 4)}`]] : []), ...(f.emergencia?.nombre ? [['Contacto de emergencia', `${f.emergencia.nombre}, ${f.emergencia.cel}`]] : []), ['Lesión o padecimiento', f.salud || 'Ninguno'], ['Sucursal', lugarDe(f.de)]] });
  if (f.firma) r.push({ firma: f.firma, pie: [f.tutor || f.nombre, `${f.tutor ? `Firma por ${f.nombre}. ` : ''}Firmada el ${dice(f.k, 'largo').toLowerCase()} de ${f.k.slice(0, 4)}`] });
  if (f.valido) r.push({ sello: `Validada por ${f.valido.quien} el ${dice(f.valido.k).toLowerCase()} de ${f.valido.k.slice(0, 4)}` }); r.push({ chico: AVISO_CARTA });
  return doc(`Carta responsiva de ${f.nombre}`, f.de, r);
}
/** Comprobante de un pago de un cliente. */
/** Folio de un cobro: iniciales y fecha, para que se encuentre fácil. */
export const folioDe = (nombre, k, n = '') => `${nombre.split(' ').slice(0, 2).map((x) => x[0]).join('')}-${k.replace(/-/g, '').slice(2)}${n}`;
export const docRecibo = ({ folio, nombre, de, k, hora, concepto, lineas, total, forma, correo }) => doc(`Comprobante ${folio} de ${nombre}`, de, [{ h: 'Comprobante de pago' }, { p: `${lugarDe(de)}. ${SUCURSALES[de].direccion}.` }, { filas: [['Folio', folio], ['Fecha', `${dice(k)} de ${k.slice(0, 4)}${hora ? `, ${hora}` : ''}`], ['Cliente', nombre], ...(correo ? [['Correo', correo]] : []), ['Forma de pago', forma], ...(lineas || [[concepto, total]]).map(([a, b]) => [a, pesos(b)])], total: ['Total pagado', pesos(total)] }, { chico: 'Comprobante de ejemplo. No es una factura ni un comprobante fiscal.' }], { correo });
/** Recibo de nómina de una quincena. */
export const docNomina = ({ e, n, pago, quincena }) => doc(`Recibo de nómina de ${e.nombre}`, e.de, [{ h: 'Recibo de nómina' }, { p: `${lugarDe(e.de)}. ${quincena}.` }, { filas: [['Nombre', e.nombre], ['Puesto', e.puesto], ['Sueldo de la quincena', pesos(n.fijo)], ...(n.porClase ? [[`${n.clases} clases`, pesos(n.porClase)]] : []), ...(n.personal ? [[`Entrenamiento personal, ${n.suyos} clientes`, pesos(n.personal)]] : []), ...(pago ? [['Forma de pago', pago.forma], ['Fecha de pago', `${dice(pago.k)} de ${pago.k.slice(0, 4)}, ${pago.hora}`]] : [['Estado', 'Por pagar']])], total: ['Total', pesos(n.total)] }, { firma: { w: 10, h: 10, trazos: [] }, pie: [e.nombre, 'Recibí el pago de esta quincena'] }, { chico: 'Recibo de ejemplo. No sustituye al recibo fiscal de nómina.' }]);
/** El corte de una caja. */
export const docCorte = (c, de) => doc(`Corte de caja de ${lugarDe(de)} del ${dice(c.k, 'corto')}`, de, [{ h: 'Corte de caja' }, { p: `${lugarDe(de)}. ${dice(c.k)} de ${c.k.slice(0, 4)}. Abrió a las ${c.abre} y cerró a las ${c.cierra}. Responsable: ${c.quien}.` }, { s: 'Efectivo' }, { filas: [['Fondo inicial', pesos(c.fondo)], ['Ventas en efectivo', pesos(c.efectivo)], ['Entradas', pesos(c.entradas)], ['Salidas', pesos(c.salidas)], ['Debería haber', pesos(c.esperado)], ['Se contó', pesos(c.contado)]], total: ['Diferencia', c.diferencia === 0 ? 'Sin diferencia' : `${c.diferencia > 0 ? '+' : '-'}${pesos(Math.abs(c.diferencia))}`] }, { s: 'Otros cobros' }, { filas: [['Tarjeta', pesos(c.tarjeta)], ['Transferencia', pesos(c.transferencia)]] }, ...(c.nota ? [{ s: 'Nota' }, { p: c.nota }] : [])]);
