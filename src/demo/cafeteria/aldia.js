// ─────────────────────────────────────────────────────────────────────────────
// EL DÍA AVANZA SOLO (26-dic-2026). Con el reloj, la gente entra y sale, se limpia, se
// vende y se abren y cierran cajas, aunque la pestaña haya estado cerrada o atrás.
// Lo llaman la siembra (de cero hasta ahorita) y la simulación (cada pocos segundos):
// cada cosa pasa una vez y a su hora. Nunca toca lo que lleva quien usa la demo: la
// caja 1 de UPAEP, su turno y sus listas. Si nadie la usó, ese turno se da por trabajado.
// Se importa en ciclo con datos.js y operacion.js: nada se usa al cargar.
// ─────────────────────────────────────────────────────────────────────────────
import {
  BEBIDAS, CAFES, CURVA, EQUIPO, FACTOR_DIA, MIN, PAGAN, RELEVO, SUCURSALES, TICKET_PROMEDIO,
  aNombreDe, ahoraDe, asistenciaHoy, dinero, elegir, empleadoDe, inicioDia, itemDe, nuevoId, precioLinea, quienCobra, retardoMin, sumarCafe, turnoEn,
} from './datos';
import { turnoDeHoy } from './operacion';
import { LISTAS, lecturaSana, tareasDe } from './listas';

const HORA = 3600000; const DIA = 24 * HORA;
const r = Math.random;
const mas = (n) => n * (0.85 + r() * 0.3); // de un día a otro nunca es igual
const barista = (suc, tu) => EQUIPO.find((p) => p.suc === suc && p.turno === tu).id;
const anotar = (e, x) => { e.bitacora.push({ id: nuevoId(), ...x }); e.bitacora.sort((a, b) => b.t - a.t); };

// ── quién entra y quién sale ────────────────────────────────────────────────
const TARDE = { e6: 17, e13: 38 }; // Daniela y Óscar llegaron tarde: algo que atender
function personal(e, h, hoy) {
  EQUIPO.forEach((p) => {
    const T = turnoEn(p.suc, turnoDeHoy(e, p.id)); if (!T) return;
    let a = asistenciaHoy(e, p.id);
    if (!a) {
      const llega = T.entra + (TARDE[p.id] ?? r() * 9 - 7) / 60;
      if (h < llega || (p.id === 'e2' && h < RELEVO)) return; // a Luis lo checa quien usa la Caja
      a = { id: nuevoId(), emp: p.id, dia: hoy, entrada: hoy + llega * HORA, salida: null, solo: true };
      e.asistencia.push(a);
      if (retardoMin(a) > 10) anotar(e, { t: a.entrada, suc: p.suc, tipo: 'retardo', texto: `${p.nombre} checó con ${retardoMin(a)} min de retardo`, quien: p.id });
    }
    if (a.solo && !a.salida && e.turno?.emp !== p.id && h >= T.sale + 0.12) a.salida = hoy + (T.sale + 0.02 + r() * 0.1) * HORA;
  });
}

// quien ya se fue dejó lo suyo hecho (una vez por tarea: si el encargado la despalomea, así se queda)
function tareas(e, hoy) {
  e.op.tareas.forEach((x) => {
    const a = asistenciaHoy(e, x.emp); if (x.hecha || x.auto || !a?.solo || !a.salida || x.t > a.salida) return;
    x.auto = true; x.hecha = Math.max(x.t + 4 * MIN, Math.min(a.salida - (20 + r() * 80) * MIN, x.para ? hoy + x.para * HORA - (8 + r() * 30) * MIN : Infinity));
  });
}

// ── lo que se vendió y los cafés del club, hora por hora ────────────────────
function ventas(e, s, h, hoy) {
  const hh = e.hoyHoras[s.id]; const f = FACTOR_DIA[new Date(ahoraDe(e)).getDay()] || 0.45; let van = 0; // si se abre en domingo, que no salga vacía
  const cand = e.socios.filter((x) => x.suc === s.id && !x.hoy && !x.cuenta && x.vence >= hoy && x.ultima > hoy - 5 * DIA);
  for (let x = s.abre; x < Math.min(h, s.cierra); x += 1) {
    const va = hh[x] || { ventas: 0, tickets: 0, gratis: 0, socio: 0 }; const parte = Math.min(1, h - x);
    const meta = CURVA[x] * s.peso * f * parte; const metaCafe = (CAFES[x] || 0) * s.peso * f * parte;
    const tickets = va.tickets < meta * 0.7 ? Math.max(0, Math.round(mas(meta)) - va.tickets) : 0;
    const gratis = va.gratis < metaCafe * 0.7 ? Math.max(0, Math.round(mas(metaCafe)) - va.gratis) : 0;
    if (!tickets && !gratis) continue;
    hh[x] = { ventas: va.ventas + Math.round(mas(tickets * TICKET_PROMEDIO)), tickets: va.tickets + tickets, gratis: va.gratis + gratis, socio: (va.socio || 0) + Math.round(tickets * 0.42) };
    for (let i = 0; i < gratis && cand.length; i += 1) { // y esos socios ya tomaron el suyo
      const [y] = cand.splice(Math.floor(r() * cand.length), 1); y.hoy = hoy + (x + r() * parte) * HORA; y.ultima = y.hoy; sumarCafe(y);
    }
    van += tickets;
  }
  return van;
}

// ── limpieza ────────────────────────────────────────────────────────────────
const deHoy = (e, suc, tipo, hoy) => e.op.listas.filter((l) => l.suc === suc && l.tipo === tipo && l.inicio >= hoy);
function firmar(e, suc, tipo, emp, inicio, min, hoy) {
  const suyas = deHoy(e, suc, tipo, hoy); if (suyas.some((l) => l.fin)) return;
  const [a] = suyas;
  if (!a) { const v = {}; LISTAS[tipo].tareas.forEach((x) => { if (x.valor) v[x.id] = lecturaSana(tipo, x.id, r); }); e.op.listas.push({ id: nuevoId(), suc, tipo, emp, inicio, fin: inicio + min * MIN, v }); return; }
  let t = Math.max(a.inicio, ...Object.values(a.hechos).map((x) => x.t)); // iba a medias: quien la empezó, la termina
  tareasDe(a).forEach((x) => { if (!a.hechos[x.id]) { t += 1.4 * MIN; a.hechos[x.id] = { t, emp: a.emp, ...(x.valor ? { valor: x.valor.ej } : {}) }; } });
  a.fin = t + MIN;
}
function limpieza(e, s, h, hoy) {
  const van = [['apertura', 'm', 6.65, 17], ['cambio', 'm', 13.9, 11], ['cierre', 't', s.cierra - 0.4, 26]];
  van.forEach(([tipo, tu, de, min]) => { if (h > de + min / 60 + 0.1) firmar(e, s.id, tipo, barista(s.id, tu), hoy + de * HORA + r() * 5 * MIN, min, hoy); });
}

// ── cajas ───────────────────────────────────────────────────────────────────
function corte(e, suc, emp, a, desde, hasta, parte, hoy) {
  const xs = Object.entries(e.hoyHoras[suc]).filter(([x]) => +x >= desde && +x < hasta).map((x) => x[1]); const suma = (k) => Math.round(xs.reduce((n, x) => n + x[k], 0) * parte);
  anotar(e, { t: hoy + a * HORA, suc, tipo: 'corte', texto: `Corte de ${empleadoDe(emp).nombre}: cuadró exacto. Fueron ${suma('tickets')} tickets, ${dinero(suma('ventas'))}`, monto: 0, quien: emp });
  return { emp, t: hoy + a * HORA };
}
function cajaSola(e, s, h, hoy) { // las de las otras barras; si el encargado hace el corte a mano, deja de moverse sola
  const c = e.cajas[s.id]; if (!c.sola) return;
  const abre = (tu, a) => Object.assign(c, { abierta: true, emp: barista(s.id, tu), t: hoy + a * HORA, turno: tu, cerro: null });
  const cierra = (a, desde, hasta) => Object.assign(c, { abierta: false, cerro: corte(e, s.id, c.emp, a, desde, hasta, 1, hoy), emp: null });
  if (!c.turno && h >= s.abre - 0.1) abre('m', s.abre - 0.1);
  if (c.turno === 'm' && c.abierta && h >= 14.8) { const a = 14.62 + r() * 0.12; cierra(a, s.abre, 15); abre('t', a + 0.05); }
  if (c.turno === 't' && c.abierta && h >= s.cierra + 0.15) cierra(s.cierra + 0.03 + r() * 0.1, 15, s.cierra);
}
// la caja 1 de UPAEP cuando nadie la usó en ese turno: limpieza, corte y salida, como lo pide el sistema
function caja1Sola(e, h, hoy, sinLuis) {
  const c = e.cajas.upaep; const { cierra } = SUCURSALES.find((s) => s.id === 'upaep'); if (c.abierta || (e.turno && e.turno.fase !== 'cerrado')) return;
  if (sinLuis && !c.cerro) { firmar(e, 'upaep', 'cambio', 'e2', hoy + 14.4 * HORA, 11, hoy); c.cerro = corte(e, 'upaep', 'e2', RELEVO - 0.05, 7, 15, 0.45, hoy); }
  if (h >= cierra + 0.12 && !(c.cerro?.t > hoy + RELEVO * HORA)) { firmar(e, 'upaep', 'cierre', 'e3', hoy + (cierra - 0.45) * HORA, 28, hoy); c.cerro = corte(e, 'upaep', 'e3', cierra + 0.05, 15, cierra, 0.5, hoy); }
}

// ── mesas, y lo último que se cobró en cada barra ───────────────────────────
function mesas(e, s, h, ahora, hoy) {
  const abierto = h >= s.abre && h < s.cierra;
  e.op.mesas[s.id].forEach((m) => {
    if (!abierto) { if (m.estado !== 'libre') Object.assign(m, { estado: 'libre', t: Math.min(ahora, hoy + s.cierra * HORA) }); return; }
    if (ahora - m.t > 75 * MIN) { const x = r(); Object.assign(m, { estado: x < 0.45 ? 'ocupada' : x < 0.55 ? 'limpiar' : 'libre', t: ahora - (4 + r() * 45) * MIN }); }
  });
}
function mostrador(e, ahora, hoy, antes, van) {
  const xs = []; const enBarra = [];
  SUCURSALES.forEach((s) => {
    const fin = Math.min(ahora, hoy + s.cierra * HORA); const piso = Math.max(antes, hoy + s.abre * HORA + 2 * MIN); let t = fin;
    for (let i = 0; i < 14; i += 1) {
      t -= (i < 3 ? 0.4 + r() * 0.8 : 1 + r() * 6) * MIN; if (t < piso) break;
      const app = r() < 0.22; const lineas = [{ id: elegir(r, BEBIDAS).id, mods: {}, cant: 1 }]; if (r() < 0.2) lineas.push({ id: elegir(r, BEBIDAS).id, mods: {}, cant: 1 });
      const x = { id: nuevoId(), suc: s.id, caja: app ? 'app' : 'caja2', ajeno: true, t, lineas, total: lineas.reduce((n, l) => n + precioLinea(e, l), 0), pago: app ? 'tarjeta' : elegir(r, PAGAN), socio: null, emp: app ? null : quienCobra(e, s.id, t), origen: app ? 'app' : 'caja' };
      xs.push(x);
      if (i < 3 && ahora < hoy + s.cierra * HORA) enBarra.push([x, i === 1 ? 'preparando' : 'nuevo']);
    }
  });
  e.folio += Math.max(van, xs.length);
  xs.sort((a, b) => b.t - a.t).forEach((x, i) => { x.folio = e.folio - i; });
  e.tickets = [...xs, ...e.tickets].sort((a, b) => b.t - a.t);
  e.pedidos = e.pedidos.filter((p) => p.mio || ahora - p.t < 25 * MIN); // los de hace rato ya se entregaron
  enBarra.forEach(([x, estado]) => e.pedidos.push({ id: nuevoId(), suc: x.suc, folio: x.folio, t: x.t, origen: x.origen, nombre: aNombreDe(r, e.pedidos, x.suc), items: x.lineas.map((l) => ({ id: l.id, nombre: itemDe(l.id).nombre, mods: {} })), estado, recoger: x.origen === 'app' ? ahora + 6 * MIN : null }));
}

export function ponerAlDia(e) {
  const ahora = ahoraDe(e); const hoy = inicioDia(0); const h = (ahora - hoy) / HORA; const antes = e.alDia || 0;
  if (ahora < antes + 15000) return e;
  const sinLuis = h >= RELEVO && !asistenciaHoy(e, 'e2');
  personal(e, h, hoy); tareas(e, hoy);
  const van = SUCURSALES.reduce((n, s) => n + ventas(e, s, h, hoy), 0); // antes que las cajas: el corte suma lo vendido
  SUCURSALES.forEach((s) => {
    if (s.id !== 'upaep') { limpieza(e, s, h, hoy); cajaSola(e, s, h, hoy); }
    mesas(e, s, h, ahora, hoy);
  });
  if (h >= 13 && e.turno?.fase !== 'limpieza') firmar(e, 'upaep', 'apertura', 'e2', hoy + 6.7 * HORA, 19, hoy);
  caja1Sola(e, h, hoy, sinLuis);
  if (ahora - antes > 12 * MIN) mostrador(e, ahora, hoy, antes, van); else e.folio += van;
  e.alDia = ahora;
  return e;
}
