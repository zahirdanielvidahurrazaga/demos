import { useMemo } from 'react';
import { PRECIO, SOCIOS } from './datos';
import { cambia, hora, socios, useSeguimiento } from './almacen';
import { aK, deK, dice, hoyK, masDias } from './dia';

// LA MEMBRESÍA Y SUS COBROS AUTOMÁTICOS, con las mismas reglas que Be Fit: el plan se cobra solo cada mes a la tarjeta guardada; si el banco rechaza el cobro se vuelve a intentar; al pausar se
// guardan los días que faltaban y al volver se regresan completos; al cancelar se entrena hasta el último día pagado.
// TODO ES DE PRUEBA: la tarjeta es de ejemplo, no hay pasarela y no se le cobra a nadie. En el gimnasio real esto lo hace la pasarela de pagos y aquí solo llega el aviso.
export const TARJETAS = [{ marca: 'Visa', fin: '4242', vence: '08/29' }, { marca: 'Mastercard', fin: '4444', vence: '11/28' }];
export const INTENTOS = 4; export const CADA = 3; // cuántas veces se intenta un cobro rechazado y cada cuántos días
export const masMes = (k, n = 1) => { const d = deK(k); const q = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); d.setDate(Math.min(q, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return aK(d); };
export const faltan = (k) => Math.round((deK(k) - deK(hoyK())) / 864e5);
export const conQue = (t) => `${t.marca} terminación ${t.fin}`;

/** Cómo arranca cada quien. `caja` = paga en recepción, sin tarjeta guardada; los demás se cobran solos. */
export function deArranque() {
  const hoy = hoyK(); const m = {};
  SOCIOS.forEach((q, i) => {
    const proximo = q.hoy ? masMes(hoy) : masDias(hoy, q.debe ? -q.debe : q.vence); const tarjeta = q.caja ? null : TARJETAS[i % 2]; const monto = PRECIO[q.plan]; const mal = q.debe && !q.caja;
    const historial = [1, 2, 3, 4, 5].slice(0, 5 - (i % 3)).map((n) => ({ id: `${q.id}${n}`, k: masMes(proximo, -n), monto, con: tarjeta ? conQue(tarjeta) : 'Efectivo', estado: 'pagado', solo: !!tarjeta }));
    if (mal) historial.unshift({ id: `${q.id}x`, k: proximo, monto, con: conQue(tarjeta), estado: 'rechazado', solo: true });
    m[q.id] = { plan: q.plan, estado: mal ? 'rechazada' : 'activa', auto: !!tarjeta, tarjeta, proximo, historial, ...(mal && { intento: 1 + Math.floor(q.debe / CADA), otraVez: masDias(proximo, CADA * (1 + Math.floor(q.debe / CADA))) }) };
  });
  return m;
}
const apunta = (m, x) => { m.historial.unshift({ id: `c${Date.now()}${m.historial.length}`, k: hoyK(), hora: hora(), ...x }); };
const pasaMes = (m) => { m.proximo = masMes(m.proximo < hoyK() ? hoyK() : m.proximo); if (m.cambio) { m.plan = m.cambio; delete m.cambio; } m.estado = 'activa'; delete m.intento; delete m.otraVez; };

/** El cobro que se hace solo el día que toca. `pasa` = lo acepta el banco. */
export const cobroSolo = (id, pasa = true) => cambia((s) => {
  const m = s.membresias[id]; if (!m?.tarjeta) return; const monto = PRECIO[m.cambio || m.plan]; const con = conQue(m.tarjeta);
  if (pasa) { apunta(m, { monto, con, estado: 'pagado', solo: true }); pasaMes(m); s.pagos[id] = { hora: hora(), k: hoyK(), monto, forma: 'Tarjeta', de: 'el cobro automático' }; } else { apunta(m, { monto, con, estado: 'rechazado', solo: true }); m.estado = 'rechazada'; m.intento = Math.min(INTENTOS, (m.intento || 0) + 1); m.otraVez = masDias(hoyK(), CADA); }
});
/** Para la demo: hoy le tocaba y el banco no aceptó el cobro. */
export const simulaRechazo = (id) => { cambia((s) => { s.membresias[id].proximo = hoyK(); }); cobroSolo(id, false); };
/** Tarjeta nueva. Si había un cobro rechazado, se intenta ahí mismo con la nueva. */
export const ponTarjeta = (id, t) => { cambia((s) => { const m = s.membresias[id]; m.tarjeta = t; m.auto = true; }); cambia((s) => { const m = s.membresias[id]; if (m.estado !== 'rechazada') return; const monto = PRECIO[m.plan]; apunta(m, { monto, con: conQue(t), estado: 'pagado', solo: false }); pasaMes(m); s.pagos[id] = { hora: hora(), k: hoyK(), monto, forma: 'Tarjeta', de: 'la app' }; }); };
export const ponAuto = (id, v) => cambia((s) => { s.membresias[id].auto = v; });
export const pausa = (id) => cambia((s) => { const m = s.membresias[id]; m.estado = 'pausa'; m.guardados = Math.max(0, faltan(m.proximo)); m.desde = hoyK(); });
export const cancela = (id) => cambia((s) => { const m = s.membresias[id]; if (m.estado === 'pausa') m.proximo = masDias(hoyK(), m.guardados || 0); m.estado = 'termina'; });
export const reactiva = (id) => cambia((s) => { const m = s.membresias[id]; if (m.estado === 'pausa') { m.proximo = masDias(hoyK(), m.guardados || 0); delete m.guardados; delete m.desde; } m.estado = 'activa'; });
export const cambiaPlan = (id, plan) => cambia((s) => { const m = s.membresias[id]; if (plan === m.plan) delete m.cambio; else m.cambio = plan; });

/** Lo que hay que decir de una membresía en una línea, igual en la app, en Recepción y en Dirección. */
export function resumen(m) {
  const f = dice(m.proximo).toLowerCase(); const n = faltan(m.proximo);
  if (m.estado === 'pausa') return { corto: 'En pausa', largo: `No se cobra nada. Tienes ${m.guardados} ${m.guardados === 1 ? 'día guardado' : 'días guardados'} para cuando regreses.`, tono: 'gris' };
  if (m.estado === 'termina') return { corto: 'Termina pronto', largo: `Puedes entrenar hasta el ${f}. Después no se cobra nada.`, tono: 'gris' };
  if (m.estado === 'porpagar') return { corto: 'Falta tu primer pago', largo: 'Tu registro está completo. Paga en recepción o aquí mismo y tu pase se activa.', tono: 'mal' };
  if (m.estado === 'rechazada') return { corto: 'Pago rechazado', largo: `Tu banco no aceptó el cobro. Lo volvemos a intentar el ${dice(m.otraVez).toLowerCase()}, o cambia tu tarjeta para pagar en este momento.`, tono: 'mal' };
  if (n < 0) return { corto: 'Vencida', largo: `Venció el ${f}. Puedes pagar aquí o en recepción.`, tono: 'mal' };
  return { corto: 'Activa', largo: m.auto && m.tarjeta ? `Se renueva sola el ${f}.` : `Pagada hasta el ${f}. Se paga en recepción o aquí.`, tono: 'bien' };
}
export const useMembresia = (id) => { const s = useSeguimiento(); const m = s.membresias[id]; return useMemo(() => ({ ...m, monto: PRECIO[m.plan], despues: PRECIO[m.cambio || m.plan], ...resumen(m) }), [m]); };
/** Los cobros automáticos que vienen, del más cercano al más lejano. */
export const porCobrar = (s, dias = 7) => socios(s).map((q) => ({ q, m: s.membresias[q.id] })).filter(({ m }) => m.auto && m.tarjeta && m.estado === 'activa' && faltan(m.proximo) >= 0 && faltan(m.proximo) <= dias).sort((a, b) => (a.m.proximo < b.m.proximo ? -1 : 1));
export const rechazados = (s) => socios(s).map((q) => ({ q, m: s.membresias[q.id] })).filter(({ m }) => m.estado === 'rechazada');
/** ¿Debe? Cuenta igual un cobro que rechazó el banco que un mes vencido de quien paga en recepción. En pausa o cancelada no debe nada. */
export const debe = (s, id) => { const m = s.membresias[id]; return !!m && (m.estado === 'rechazada' || (m.estado === 'activa' && faltan(m.proximo) < 0)); };
/** Cuántos días lleva vencido. */
export const atraso = (s, id) => Math.max(0, -faltan(s.membresias[id].proximo));
/** En qué va, en pocas palabras, para las listas de Dirección y Recepción. */
export function comoVa(s, id) {
  const m = s.membresias[id]; if (!m) return { t: 'Visita', tono: 'gris' }; const n = faltan(m.proximo);
  if (m.estado === 'porpagar') return { t: 'Falta su primer pago', tono: 'mal' }; if (m.estado === 'pausa') return { t: 'En pausa', tono: 'gris' }; if (m.estado === 'termina') return { t: 'Ya no renueva', tono: 'gris' }; if (m.estado === 'rechazada') return { t: 'Pago rechazado', tono: 'mal' }; if (n < 0) return { t: `Debe, ${-n} ${n === -1 ? 'día' : 'días'}`, tono: 'mal' };
  return { t: m.auto && m.tarjeta ? (n === 0 ? 'Se cobra hoy' : `Se cobra en ${n} ${n === 1 ? 'día' : 'días'}`) : n === 0 ? 'Vence hoy' : `Vence en ${n} ${n === 1 ? 'día' : 'días'}`, tono: 'bien' };
}
