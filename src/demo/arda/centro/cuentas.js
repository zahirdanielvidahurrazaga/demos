import {
  EXPERIENCIAS, MESES, PAQUETES, acomodarMesas, ahora, esperaDe, fechaCorta, fechaDe, fechaLarga, inicioDe, isoDe, nochePorId, ocupados, pesos,
  proximas, puntosDe, reservasDe, tel, yaPaso,
} from '../datos';

// Las cuentas de los dos centros de control (Anfitrión y Dueño): todo sale de los
// mismos datos que vende el sitio, para que un número nunca diga dos cosas.

export const gentes = (n) => `${n} ${n === 1 ? 'persona' : 'personas'}`;
export const debe = (r) => Math.max(0, r.total - r.pagado);
export const adentro = (r) => !!r.llegada?.abierta;
export const suma = (lista, de) => lista.reduce((s, x) => s + de(x), 0);
export const normal = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export const mayus = (t) => t.charAt(0).toUpperCase() + t.slice(1);
// «Lienzo y caballete, materiales y guía, botana y una bebida»
export const incluyeDe = (p) => p.incluye.map((x, i) => (i ? x.charAt(0).toLowerCase() + x.slice(1) : x)).join(', ');
export const COMO = { efectivo: 'Efectivo', tarjeta: 'Tarjeta', transferencia: 'Transferencia' };

export function hace(t) {
  const m = Math.max(0, Math.round((ahora() - t) / 60000));
  if (m < 1) return 'ahora';
  if (m < 60) return `hace ${m} min`;
  if (m < 24 * 60) return `hace ${Math.round(m / 60)} h`;
  return fechaCorta(isoDe(t));
}
export const enCuanto = (ms) => {
  const m = Math.max(1, Math.round(ms / 60000)); const h = Math.floor(m / 60);
  return h ? `${h} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`;
};

// ── ANFITRIÓN ────────────────────────────────────────────────────────────────
// La terraza (DE EJEMPLO, falta su plano real): mesas de dos en la orilla, frente
// a la Estrella, y mesas de cuatro al centro. En taller son estaciones de cuatro.
export function mesasDe(n) {
  const orilla = n.tipo === 'taller' ? 0 : Math.min(8, Math.floor(n.cupo / 4));
  const centro = Math.ceil((n.cupo - orilla * 2) / 4);
  return Array.from({ length: orilla + centro }, (_, i) => ({ id: i + 1, orilla: i < orilla, lugares: i < orilla ? 2 : 4 }));
}

// Quién va en cada mesa. Primero lo que el anfitrión movió a mano; luego la Cita
// Arda, que trae la orilla incluida; lo demás en la mesa libre donde mejor quepa.
// Si ya no hay mesas enteras se comparten, y un grupo grande junta dos o más.
export function acomodo(e, n) {
  const mesas = mesasDe(n).map((m) => ({ ...m, quien: [] }));
  const libre = (m) => m.lugares - suma(m.quien, (q) => q.n);
  const sentar = (r, faltan, gusto) => {
    let quedan = faltan;
    while (quedan > 0) {
      const hay = mesas.filter((m) => libre(m) > 0);
      if (!hay.length) return;
      const cabe = hay.filter((m) => libre(m) >= quedan);
      const m = (cabe.length ? cabe : hay).sort((a, b) => gusto(a) - gusto(b) || (cabe.length ? libre(a) - libre(b) : libre(b) - libre(a)) || a.id - b.id)[0];
      const k = Math.min(quedan, libre(m));
      m.quien.push({ r, n: k }); quedan -= k;
    }
  };
  const alCentro = (m) => (m.quien.length ? 2 : m.orilla ? 1 : 0);
  const alaOrilla = (m) => (m.quien.length ? 2 : m.orilla ? 0 : 1);
  const rs = reservasDe(e, n.id).sort((a, b) => a.creada - b.creada);
  const deMano = rs.filter((r) => n.mesas?.[r.id]);
  for (const r of deMano) {
    const m = mesas.find((x) => x.id === n.mesas[r.id]); const k = m ? Math.min(r.personas, libre(m)) : 0;
    if (k) m.quien.push({ r, n: k });
    sentar(r, r.personas - k, alCentro);
  }
  const solas = rs.filter((r) => !n.mesas?.[r.id]);
  for (const r of solas.filter((x) => x.paquete === 'cita')) sentar(r, r.personas, alaOrilla);
  for (const r of solas.filter((x) => x.paquete !== 'cita')) sentar(r, r.personas, alCentro);

  const de = {};
  for (const m of mesas) for (const q of m.quien) (de[q.r.id] ||= []).push(m.id);
  return { mesas, de };
}
const nombreMesa = (n) => (n.tipo === 'taller' ? ['Estación', 'Estaciones'] : ['Mesa', 'Mesas']);
export function mesaDe(n, plano, r) {
  const ids = plano.de[r.id] || [];
  if (!ids.length) return 'Sin mesa';
  const [una, varias] = nombreMesa(n);
  if (ids.length > 1) return `${varias} ${ids.slice(0, -1).join(', ')} y ${ids.at(-1)}`;
  return `${una} ${ids[0]}`;
}
export const enOrilla = (plano, r) => (plano.de[r.id] || []).some((id) => plano.mesas.find((m) => m.id === id)?.orilla);
// mover a alguien: si la mesa nueva ya tenía gente, se cambian de lugar. Lo demás se queda donde está
export function moverMesa(n, plano, resId, destino) {
  const nuevo = Object.fromEntries(Object.entries(plano.de).map(([id, ids]) => [id, ids[0]]));
  const antes = nuevo[resId];
  for (const q of plano.mesas.find((m) => m.id === destino).quien) if (q.r.id !== resId) nuevo[q.r.id] = antes;
  nuevo[resId] = destino;
  acomodarMesas(n.id, nuevo);
}

// Lo que hay que tener listo antes de abrir: sale de lo que cada paquete incluye
export function preparar(e, n) {
  const rs = reservasDe(e, n.id);
  const de = (...ids) => suma(rs.filter((r) => ids.includes(r.paquete)), (r) => r.personas);
  const todos = suma(rs, (r) => r.personas);
  const citas = rs.filter((r) => r.paquete === 'cita').length;
  const lista = n.tipo === 'taller' ? [
    ['estacion', todos, 'juego de ingredientes', 'juegos de ingredientes', `Uno por persona, para ${n.obra.nombre.toLowerCase()}`],
    ['receta', todos, 'receta impresa', 'recetas impresas', 'Con la historia del platillo'],
    ['llevar', todos, 'empaque para llevar', 'empaques para llevar', 'Se llevan lo que cocinan'],
    ['bebida', todos, 'bebida', 'bebidas', 'Una por persona'],
  ] : [
    ['lienzo', todos, 'lienzo con caballete', 'lienzos con caballete', 'Pinceles, paleta y mandil'],
    ['neon', n.tipo === 'neon' ? todos : 0, 'juego de pintura fluorescente', 'juegos de pintura fluorescente', 'Y la luz negra probada'],
    ['cena', de('cena', 'cita'), 'cena de tres tiempos', 'cenas de tres tiempos', 'Lienzo y cena, y Cita Arda'],
    ['botana', de('lienzo'), 'botana con bebida', 'botanas con bebida', 'Las del paquete Lienzo'],
    ['copa', de('cena'), 'copa de vino o mocktail', 'copas de vino o mocktail', 'Las de Lienzo y cena'],
    ['botella', citas, 'botella de vino', 'botellas de vino', 'Una por cada Cita Arda'],
  ];
  return lista.filter(([, x]) => x > 0).map(([id, x, una, varias, nota]) => ({ id, n: x, que: x === 1 ? una : varias, nota }));
}
const FIESTAS = { Cumpleaños: 'Cumpleaños', Aniversario: 'Aniversario' };
export const festejos = (rs) => rs.filter((r) => FIESTAS[r.ocasion] || r.dedicatoria);
export const vienenPor = (r) => (r.personas === 1 ? { Cumpleaños: 'Es su cumpleaños' } : { Cita: 'Vienen en cita', Cumpleaños: 'Celebran un cumpleaños', Aniversario: 'Es su aniversario', Amigas: 'Vienen entre amigas', Empresa: 'Vienen de su empresa' }[r.ocasion] || '');

// lo que pidieron en las mesas y se cobró: en persona entra a la caja (con propina); desde la app va directo al banco
export function cajaDe(e, nocheId) {
  const mesas = (e.consumos || []).filter((c) => c.nocheId === nocheId).map((c) => ({ ...c, monto: c.monto + c.propina }));
  const movs = [...(e.caja || []).filter((c) => c.nocheId === nocheId), ...mesas.filter((c) => c.como)].sort((a, b) => b.t - a.t);
  return { movs, enApp: suma(mesas.filter((c) => !c.como), (c) => c.monto), total: suma(movs, (c) => c.monto), por: Object.keys(COMO).map((k) => ({ k, v: suma(movs.filter((c) => c.como === k), (c) => c.monto) })) };
}

// ── DUEÑO ────────────────────────────────────────────────────────────────────
// con las ventas cerradas la noche sigue en pie: solo se brinca la que no tiene a nadie
export const nocheActual = (e) => proximas(e).find((n) => !n.cerrada || ocupados(e, n.id) > 0) || proximas(e)[0] || null;
export const privadaDe = (e, n) => (n.privada && (e.privadas || []).find((p) => p.id === n.privada)) || null;
// qué tanto se pinta su cuadro: una privada ya vendió la terraza completa
export const vendida = (e, n) => (n.privada ? 1 : ocupados(e, n.id) / n.cupo);
export function saldoDe(e, n) {
  const rs = reservasDe(e, n.id); const privada = privadaDe(e, n); // la privada aparta con la mitad
  const total = suma(rs, (r) => r.total) + (privada?.estimado || 0); const cobrado = suma(rs, (r) => r.pagado) + (privada?.estimado || 0) / 2;
  return { rs, privada, total, cobrado, falta: total - cobrado, van: ocupados(e, n.id), deben: rs.filter((r) => debe(r)).length };
}
export const clavesMes = (y, m) => `${y}-${String(m + 1).padStart(2, '0')}`;
export function moverMes({ y, m }, k) { const d = new Date(y, m + k, 1); return { y: d.getFullYear(), m: d.getMonth() }; }

// lo que entró cada día: el pago al reservar cuenta ese día; lo cobrado en la puerta, la noche en que se cobró
function entradas(e) {
  const puerta = {};
  for (const c of e.caja || []) puerta[c.reservaId] = (puerta[c.reservaId] || 0) + c.monto;
  return [
    ...(e.caja || []).map((c) => ({ t: c.t, v: c.monto })),
    ...(e.consumos || []).map((c) => ({ t: c.t, v: c.monto })), // lo de las mesas, sin propina: esa es del equipo
    ...e.reservas.filter((r) => !r.cancelada).map((r) => ({ t: r.creada, v: r.pagado - (puerta[r.id] || 0) })),
    ...(e.privadas || []).filter((p) => p.estado === 'apartada').map((p) => ({ t: p.aparto || p.creada, v: p.estimado / 2 })),
  ];
}
export function dineroDe(e, mes) {
  const pre = clavesMes(mes.y, mes.m); const hoy = isoDe(ahora());
  const del = e.reservas.filter((r) => !r.cancelada && nochePorId(e, r.nocheId)?.fecha.startsWith(pre));
  const suyas = (e.privadas || []).filter((p) => p.estado === 'apartada' && p.fecha.startsWith(pre)); const deSuyas = suma(suyas, (p) => p.estimado);
  const mesas = (e.consumos || []).filter((c) => nochePorId(e, c.nocheId)?.fecha.startsWith(pre)); const deMesas = suma(mesas, (c) => c.monto);
  const vendido = suma(del, (r) => r.total) + deSuyas + deMesas; const cobrado = suma(del, (r) => r.pagado) + deSuyas / 2 + deMesas;
  const porDia = {};
  for (const x of entradas(e)) { const iso = isoDe(x.t); if (iso.startsWith(pre)) porDia[iso] = (porDia[iso] || 0) + x.v; }
  const fin = new Date(mes.y, mes.m + 1, 0).getDate();
  const dias = Array.from({ length: fin }, (_, i) => `${pre}-${String(i + 1).padStart(2, '0')}`).map((iso) => ({ iso, v: porDia[iso] || 0, futuro: iso > hoy }));
  const paquetes = Object.values(PAQUETES).map((p) => { const rs = del.filter((r) => r.paquete === p.id); return { id: p.id, nombre: p.nombre, v: suma(rs, (r) => r.total), n: suma(rs, (r) => (p.fijo ? 1 : r.personas)) }; }).concat({ id: 'privada', nombre: 'Terraza privada', v: deSuyas, n: suyas.length }, { id: 'mesas', nombre: 'Lo que piden en la mesa', v: deMesas, n: mesas.length }).filter((x) => x.n).sort((a, b) => b.v - a.v);
  const origen = [['web', 'En el sitio y la app'], ['whatsapp', 'Por WhatsApp'], ['espera', 'Lista de espera'], ['puerta', 'En la puerta']].map(([k, nombre]) => ({ k, nombre, n: del.filter((r) => r.origen === k).length })).filter((x) => x.n);
  const noches = e.noches.filter((n) => n.fecha.startsWith(pre)).map((n) => ({ n, ...saldoDe(e, n) })).filter((x) => x.falta > 0);
  return { vendido, cobrado, falta: vendido - cobrado, dias, entro: suma(dias, (d) => d.v), paquetes, origen, reservas: del.length, noches };
}

// los clientes: en la demo se agrupa por nombre (los teléfonos de ejemplo son al azar); en el real, por WhatsApp
export function clientesDe(e) {
  const hoy = isoDe(ahora()); const m = new Map();
  for (const r of e.reservas) {
    const n = !r.cancelada && nochePorId(e, r.nocheId); if (!n) continue;
    const cuenta = e.cuentas?.[tel(r.telefono || '')]; const k = cuenta ? tel(r.telefono) : r.nombre;
    const c = m.get(k) || { id: k, nombre: r.nombre, gastado: 0, ultima: '', proxima: '', ocasiones: [], obras: [], nivel: cuenta ? puntosDe(cuenta).nivel.nombre : '' };
    c.gastado += r.pagado;
    const ya = c.obras.find((o) => o.n.id === n.id); // dos reservas la misma noche = un solo cuadro
    if (ya) ya.personas += r.personas; else c.obras.push({ n, personas: r.personas });
    if (n.fecha >= hoy && (!c.proxima || n.fecha < c.proxima)) c.proxima = n.fecha;
    if (n.fecha < hoy && n.fecha > c.ultima) c.ultima = n.fecha;
    if (r.ocasion && !c.ocasiones.includes(r.ocasion)) c.ocasiones.push(r.ocasion);
    m.set(k, c);
  }
  return [...m.values()].map((c) => ({
    ...c, vino: c.obras.filter((o) => o.n.fecha < hoy).length, obras: c.obras.sort((a, b) => b.n.fecha.localeCompare(a.n.fecha)),
    sinVenir: c.ultima ? Math.floor((ahora() - fechaDe(c.ultima).getTime()) / 86400000) : 0,
  })).sort((a, b) => b.gastado - a.gastado);
}
export const VISTAS_CLIENTES = {
  todos: () => true,
  vuelven: (c) => c.vino >= 2,
  vienen: (c) => !!c.proxima,
  perdidos: (c) => !c.proxima && c.vino > 0 && c.sinVenir > 21,
};

const diaDe = (iso) => (iso ? [MESES[fechaDe(iso).getMonth()].slice(0, 3), fechaDe(iso).getDate()] : ['fecha', '—']);
// lo que le toca al dueño hoy, de lo más urgente a lo menos; cada cosa trae a dónde ir
// (`ir`) y qué enseñar a la izquierda: el cuadro de esa noche (`n`) o un número (`num`)
export function pendientesDe(e) {
  const t = ahora(); const lista = [];
  for (const p of (e.privadas || []).filter((x) => x.estado === 'nueva')) {
    lista.push({ id: p.id, titulo: `${p.nombre} pide la terraza`, texto: `${p.tipo} para ${p.personas}, ${p.fecha ? fechaLarga(p.fecha) : 'sin fecha'}. Serían ${pesos(p.estimado)}.`, boton: 'Contestar', ir: { sec: 'privadas' }, num: diaDe(p.fecha) });
  }
  const futuras = proximas(e).filter((n) => !yaPaso(n));
  for (const n of futuras) {
    const cola = esperaDe(e, n.id);
    const esperan = suma(cola, (x) => x.personas);
    if (esperan) lista.push({ id: `e${n.id}`, titulo: `${gentes(esperan)} ${esperan === 1 ? 'espera' : 'esperan'} lugar`, texto: `${n.obra.nombre}, ${fechaLarga(n.fecha)}. Si caben más, sube los lugares.`, boton: 'Abrir noche', ir: { noche: n.id, ver: 'espera' }, n });
  }
  const floja = futuras.find((n) => !n.cerrada && inicioDe(n) - t > 0 && inicioDe(n) - t < 16 * 86400000 && ocupados(e, n.id) / n.cupo < 0.4);
  if (floja) lista.push({ id: `f${floja.id}`, titulo: `Falta llenar ${floja.obra.nombre}`, texto: `${mayus(fechaLarga(floja.fecha))} va en ${ocupados(e, floja.id)} de ${floja.cupo}.`, boton: 'Invitar', ir: { noche: floja.id }, n: floja });
  const cot = (e.privadas || []).find((x) => x.estado === 'cotizada' && t - x.creada > 86400000);
  if (cot) lista.push({ id: `c${cot.id}`, titulo: `${cot.nombre} no ha contestado`, texto: `Su cotización de ${pesos(cot.estimado)} se mandó ${hace(cot.creada)}.`, boton: 'Ver', ir: { sec: 'privadas' }, num: diaDe(cot.fecha) });
  const perdidos = clientesDe(e).filter(VISTAS_CLIENTES.perdidos);
  if (perdidos.length) lista.push({ id: 'perdidos', titulo: 'No han vuelto', texto: 'Vinieron hace más de tres semanas y no tienen otra fecha.', boton: 'Verlos', ir: { sec: 'clientes', filtro: 'perdidos' }, num: ['personas', perdidos.length] });
  return lista.slice(0, 5);
}

// lo último que pasó en la casa: reservas, llegadas, cobros y fotos
export function ultimoDe(e) {
  const deNoche = (id) => nochePorId(e, id);
  const quien = (id) => e.reservas.find((r) => r.id === id);
  return [
    ...e.reservas.filter((r) => !r.cancelada && r.origen !== 'puerta' && deNoche(r.nocheId)).map((r) => ({ id: r.id, t: r.creada, que: `${r.nombre} reservó ${PAQUETES[r.paquete].nombre}`, de: `${mayus(fechaCorta(deNoche(r.nocheId).fecha))}, ${gentes(r.personas)}`, v: r.pagado, nueva: r.nueva || r.mia })),
    ...e.puerta.bitacora.filter((b) => quien(b.reservaId)).map((b) => ({ id: `l${b.reservaId}`, t: b.t, que: `Llegó ${quien(b.reservaId).nombre}`, de: gentes(quien(b.reservaId).personas) })),
    ...(e.caja || []).filter((c) => quien(c.reservaId)).map((c) => ({ id: `c${c.t}${c.reservaId}`, t: c.t + 1, que: `Pagó ${quien(c.reservaId).nombre} en la puerta`, de: COMO[c.como], v: c.monto })),
    ...(e.consumos || []).filter((c) => quien(c.reservaId)).map((c) => ({ id: `q${c.t}`, t: c.t, que: `${quien(c.reservaId).nombre} pagó lo que pidió`, de: c.como ? COMO[c.como] : 'Desde la app', v: c.monto })),
    ...(e.fotos || []).filter((f) => deNoche(f.nocheId)).map((f) => ({ id: f.id, t: f.t, que: `${f.autor} subió una foto`, de: deNoche(f.nocheId).obra.nombre })),
  ].filter((x) => x.t <= ahora() + 1000).sort((a, b) => b.t - a.t).slice(0, 6);
}

export const invitacion = (n, l) => `${n.obra.nombre} en Casa Arda.\n${mayus(fechaLarga(n.fecha))}, ${EXPERIENCIAS[n.tipo].nombre}.\n${l > 6 ? 'Aparta tu lugar' : l === 1 ? 'Queda 1 lugar' : `Quedan ${l} lugares`}: ${window.location.origin}/eventos/arda`;
