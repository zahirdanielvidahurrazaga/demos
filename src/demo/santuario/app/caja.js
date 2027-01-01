import { cambia, hora } from './almacen';
import { habilHace, hoyK } from './dia';

// LA CAJA DE CADA SUCURSAL, con el mismo recorrido que usamos en pilates: se abre contando el fondo, se cobra, se apuntan entradas y salidas de efectivo y se cierra contando otra vez. El corte compara lo contado con lo que debería haber.
// CANTIDADES DE EJEMPLO. Sin caja abierta, Recepción no cobra.
export const BILLETES = [1000, 500, 200, 100, 50, 20]; export const MONEDAS = [10, 5, 2, 1];
export const cajaDeArranque = ({ min }) => {
  const h = hoyK(); const abre = min >= 360 && min < 1290; const corte = (n, quien, fondo, e, t, tr, dif = 0) => ({ id: `k${n}${quien}`, k: habilHace(n), abre: '6:04 a.m.', cierra: '9:12 p.m.', quien, fondo, efectivo: e, tarjeta: t, transferencia: tr, entradas: 0, salidas: 0, esperado: fondo + e, contado: fondo + e + dif, diferencia: dif, nota: dif ? 'Faltó cambio de una venta de agua.' : '' });
  const de = (quien, fondo, cortes) => ({ abierta: abre ? { k: h, hora: '6:02 a.m.', quien, fondo, movs: [] } : null, cortes });
  return { elite: de('Julieta Mora', 1500, [corte(1, 'Julieta Mora', 1500, 4620, 17800, 3800), corte(2, 'Julieta Mora', 1500, 3980, 20400, 0), corte(3, 'Julieta Mora', 1500, 5210, 9200, 10000)]), santuario: de('Fernanda Rueda', 1000, [corte(1, 'Fernanda Rueda', 1000, 6350, 8250, 1450, -50), corte(2, 'Fernanda Rueda', 1000, 4700, 6600, 0), corte(3, 'Fernanda Rueda', 1000, 7100, 4950, 1650)]), cancun: de('Omar Tun', 800, [corte(1, 'Omar Tun', 800, 3300, 2900, 0), corte(2, 'Omar Tun', 800, 2150, 4350, 0)]) };
};
/** Los pagos de hoy de una sucursal, con quién y por dónde entraron. Cuenta en la sucursal donde se cobró, aunque su plan sea de otra. `q` viene en los que no son de un cliente inscrito (visitas, tienda). */
export const pagosDeHoy = (s, lista, ks) => Object.entries(s.pagos).map(([id, p]) => ({ id, ...p, q: p.q || lista.find((x) => x.id === id) })).filter((p) => p.q && (p.k || hoyK()) === hoyK() && ks.includes(p.en || p.q.de)).map((p) => ({ ...p, en: p.en || p.q.de }));
/** Cómo va la caja: lo cobrado en el mostrador por forma de pago, las entradas y salidas, y cuánto efectivo debería haber. */
export function arqueo(s, lista, suc) {
  const c = s.caja[suc].abierta; const aqui = pagosDeHoy(s, lista, [suc]).filter((p) => p.de === 'recepción'); const por = (f) => aqui.filter((p) => p.forma === f).reduce((n, p) => n + p.monto, 0); const mov = (t) => (c?.movs || []).filter((m) => m.tipo === t).reduce((n, m) => n + m.monto, 0);
  const efectivo = por('Efectivo'); return { aqui, efectivo, tarjeta: por('Tarjeta'), transferencia: por('Transferencia'), entradas: mov('entrada'), salidas: mov('salida'), fondo: c?.fondo || 0, esperado: (c?.fondo || 0) + efectivo + mov('entrada') - mov('salida'), cobrado: aqui.reduce((n, p) => n + p.monto, 0) };
}
export const abreCaja = (suc, quien, fondo) => cambia((s) => { s.caja[suc].abierta = { k: hoyK(), hora: hora(), quien, fondo, movs: [] }; });
export const mueveCaja = (suc, tipo, monto, nota) => cambia((s) => { s.caja[suc].abierta.movs.unshift({ id: Date.now(), hora: hora(), tipo, monto, nota }); });
/** Cierra y guarda el corte. Los pagos que ya se contaron se marcan para que no salgan en la siguiente caja. */
export function cierraCaja(suc, a, contado, nota) {
  let id; cambia((s) => { const c = s.caja[suc]; id = `k${Date.now()}`; c.cortes.unshift({ id, k: hoyK(), abre: c.abierta.hora, cierra: hora(), quien: c.abierta.quien, fondo: a.fondo, efectivo: a.efectivo, tarjeta: a.tarjeta, transferencia: a.transferencia, entradas: a.entradas, salidas: a.salidas, esperado: a.esperado, contado, diferencia: contado - a.esperado, nota }); c.abierta = null; a.aqui.forEach((p) => { if (s.pagos[p.id]) s.pagos[p.id].de = 'recepción, ya en corte'; }); }); return id;
}
