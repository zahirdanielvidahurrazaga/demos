// ─────────────────────────────────────────────────────────────────────────────
// OPERACIÓN (25-dic-2026): lo que hace falta para llevar las 4 barras. Vive en el
// mismo almacén que datos.js (e.op) y se siembra con él. OJO: datos.js importa este
// archivo y al revés; aquí NADA de datos.js se usa al cargar, solo dentro de funciones.
// Todo lo de aquí (proveedores, gastos, promos, opiniones) es de EJEMPLO.
// ─────────────────────────────────────────────────────────────────────────────
import {
  CURVA, DIA, EQUIPO, INSUMOS, MARGEN, MENU, MIN, RELEVO, SUCURSALES, TURNOS, ahoraDe, anularTicket, asistenciaHoy, avisarSocio, azar, cambiar, cierra, costoCafeGratis, costoReceta, habil,
  dinero, dinero2, empleadoDe, encargadoDe, lasDe, horaDecimal, inicioDia, insumosAlerta, nombreCorto, nuevoId, precioDe, precioLinea, proximoDia, retardoMin,
  socioDe, sucursalDe, turnoEn,
} from './datos';
import { DIARIAS, LISTAS, NORMA, TEMAS, conDetalle, detallesDe, fueraDeRango, hechosDe, lecturaSana, rangoDe, tareasDe } from './listas';

const HORA = 3600000;

export { LISTAS };

export const PROVEEDORES = [
  { id: 'altura', nombre: 'Café de Altura Sierra Norte', contacto: 'Rosa Méndez', tel: '222 000 0101', dias: 'Lunes', credito: 15, ins: ['cafe'] },
  { id: 'lacteos', nombre: 'Lácteos Cholula', contacto: 'Tomás Gil', tel: '222 000 0102', dias: 'Lun, mié y vie', credito: 7, ins: ['leche', 'vegetal'] },
  { id: 'polvos', nombre: 'Tés y Polvos del Centro', contacto: 'Lucía Prado', tel: '222 000 0103', dias: 'Jueves', credito: 15, ins: ['matcha', 'taro', 'lavanda', 'jarabe', 'chocolate', 'fruta'] },
  { id: 'empaques', nombre: 'Empaques Angelópolis', contacto: 'Raúl Nava', tel: '222 000 0104', dias: 'Martes', credito: 30, ins: ['vasoCal', 'vasoFrio'] },
];
export const proveedorDe = (ins) => PROVEEDORES.find((p) => p.ins.includes(ins));
// cuándo vuelve a surtir: { en: días que faltan, texto: 'mañana' | 'el martes 29' }
const SEMANA = { lun: 1, mar: 2, 'mié': 3, jue: 4, vie: 5, 'sáb': 6 };
export function proximaEntrega(p) {
  const ds = p.dias.toLowerCase().split(/,| y /).map((x) => SEMANA[x.trim().slice(0, 3)]).filter(Boolean);
  for (let i = 1; i <= 7; i += 1) { const d = new Date(inicioDia(i)); if (ds.includes(d.getDay()) && !cierra(d)) return { en: i, texto: i === 1 ? 'mañana' : `el ${d.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric' })}` }; }
  return { en: 7, texto: p.dias.toLowerCase() };
}

export const FIJOS = [
  { id: 'renta', nombre: 'Renta', monto: 21000 }, { id: 'nomina', nombre: 'Nómina', monto: 41000 },
  { id: 'luz', nombre: 'Luz, agua y gas', monto: 7800 }, { id: 'red', nombre: 'Internet y sistema', monto: 1450 },
];
export const CANALES = [
  { id: 'todas', nombre: 'Todas las barras', sub: 'Las 4 barras y el dueño' },
  { id: 'encargados', nombre: 'Encargados', sub: 'Los 4 encargados y el dueño' },
  { id: 'equipo', nombre: 'Mi barra', sub: 'Solo tu equipo' },
];
export const MOTIVOS_MERMA = ['Caducó', 'Se derramó', 'Se cortó', 'Bebida equivocada', 'Empaque roto'];
export const MESAS_POR = { upaep: 10, medicina: 8, bravo: 8, huexo: 6 };
export const PERMISOS = [
  { id: 'cobrar', nombre: 'Cobrar' }, { id: 'cancelar', nombre: 'Cancelar tickets' }, { id: 'inventario', nombre: 'Mover inventario' },
  { id: 'corte', nombre: 'Ver diferencias de caja' }, { id: 'precios', nombre: 'Cambiar precios' },
];
// peso de cada bebida en las ventas (para «más y menos vendidos» del historial de ejemplo)
const PESO_PROD = { americano: 17, latte: 15, icedlatte: 12, capuchino: 10, taro: 9, coldbrew: 7, frappemoka: 6, matcha: 6, lavender: 5, mocha: 4, chai: 3, mango: 3, frappefresa: 2.5, espresso: 2, hibisco: 1.6, tonic: 1.2 };

export function sembrarOperacion({ ahora, hoy, hist }) {
  const r = azar(Math.floor(hoy / DIA) + 77);
  const hace = (min) => ahora - min * MIN;
  // que nada de «hoy» caiga antes de abrir
  const hoyA = (h, m = 0) => Math.min(ahora - 4 * MIN, hoy + h * HORA + m * MIN);
  const ayer = (h, m = 0) => habil(-1) + h * HORA + m * MIN; // el último día que abrieron

  // LISTAS: un mes de historia (guardada compacta, ver hechosDe) y lo que va de hoy
  const listas = []; const azL = azar(Math.floor(hoy / DIA) + 251);
  const PORQUE = { retro: 'No había detergente para los grupos', trapos: 'No quedaban trapos limpios', bano: 'Se acabaron las toallas', surtir: 'No alcanzaron las tapas', basura: 'No pasó el camión', guardar: 'Se acabaron las etiquetas', escobas: 'Se rompió el trapeador' };
  const firmada = (suc, tipo, emp, t0, min, extra = {}) => {
    const v = {}; LISTAS[tipo].tareas.forEach((x) => { if (x.valor) v[x.id] = extra.v?.[x.id] ?? lecturaSana(tipo, x.id, azL); });
    listas.push({ id: nuevoId(), suc, tipo, emp, inicio: t0, fin: t0 + min * MIN, ...extra, v });
  };
  SUCURSALES.forEach((s, k) => {
    const m = EQUIPO.find((p) => p.suc === s.id && p.turno === 'm').id; const t = EQUIPO.find((p) => p.suc === s.id && p.turno === 't').id; const enc = encargadoDe(s.id).id;
    for (let d = 30; d >= 1; d -= 1) {
      const dia = inicioDia(-d); const ds = new Date(dia).getDay(); if (cierra(dia)) continue; // ese día no se abrió
      const caso = (tipo) => { // casi todo sale bien; lo que no, queda con su motivo
        const x = azL(); if (s.id === 'bravo' ? x < 0.03 : x < 0.006) return null;
        if (x > 0.955) { const con = LISTAS[tipo].tareas.filter((q) => PORQUE[q.id]); if (con.length) { const q = con[Math.floor(azL() * con.length)]; return { no: { [q.id]: PORQUE[q.id] } }; } }
        return {};
      };
      const quien = (id) => (azL() < 0.12 ? enc : id);
      const a = caso('apertura'); if (a) firmada(s.id, 'apertura', quien(m), dia + 6.62 * HORA + azL() * 9 * MIN, 15 + azL() * 7, a);
      // el refrigerador de UPAEP se calentó un día: así se ve una lectura fuera de rango con lo que se hizo
      const c = s.id === 'upaep' && (d === 6 || (d === 5 && cierra(inicioDia(-6)))) ? { v: { refri: 8.6 }, accion: { refri: 'La puerta se quedó abierta. Se cerró y a los 25 minutos ya estaba en 5 °C' } } : caso('cambio');
      if (c) firmada(s.id, 'cambio', quien(t), dia + 13.75 * HORA + azL() * 14 * MIN, 9 + azL() * 5, c);
      const z = d === 1 ? {} : caso('cierre'); if (z) firmada(s.id, 'cierre', quien(t), dia + (s.cierra - 0.45) * HORA + azL() * 8 * MIN, 22 + azL() * 9, z);
      if (ds === 1 + k) firmada(s.id, 'mantenimiento', enc, dia + 16 * HORA + azL() * 40 * MIN, 34 + azL() * 14);
      if (ds === 1 || ds === 3 || ds === 5) firmada(s.id, 'recepcion', quien(m), dia + (9.4 + k * 0.3) * HORA + azL() * 30 * MIN, 7 + azL() * 4);
    }
    // hoy, en UPAEP Ana Paula empezó la apertura y falta terminarla; lo demás del día lo pone aldia.js
    const h = (ahora - hoy) / HORA;
    if (s.id === 'upaep' && h < 13) {
      const t0 = Math.min(hoy + 6.75 * HORA, ahora - 40 * MIN); const hechos = {};
      ['sano', 'manos', 'uniforme', 'cosas', 'agua', 'lanzas', 'refri', 'caduca'].forEach((id, i) => { const x = LISTAS.apertura.tareas.find((q) => q.id === id); hechos[id] = { t: t0 + (i + 1) * 1.7 * MIN, emp: 'e4', ...(x.valor ? { valor: x.valor.ej } : {}) }; });
      listas.push({ id: nuevoId(), suc: s.id, tipo: 'apertura', emp: 'e4', inicio: t0, fin: null, hechos });
    }
  });
  // papeles que también pide la norma: curso anual de higiene (5.14.1) y constancia de fumigación (5.10.11)
  const papeles = {}; SUCURSALES.forEach((s, k) => {
    papeles[s.id] = { fumigacion: { t: hoy - (52 + k * 9) * DIA, vence: hoy + (38 - k * 9) * DIA, quien: 'Control de Plagas Angelópolis', licencia: '21-114-EJEMPLO' }, cursos: Object.fromEntries(EQUIPO.filter((p) => p.suc === s.id).map((p, i) => [p.id, hoy - (p.id === 'e3' ? 349 : 64 + i * 41 + k * 23) * DIA])) };
  });

  const chat = [
    { t: ayer(18, 12), canal: 'todas', de: 'e8', texto: 'Mañana hay evento en Paseo Bravo, voy a necesitar vasos calientes.' },
    { t: ayer(18, 20), canal: 'todas', de: 'e5', texto: 'Aquí nos sobran, avísame cuántos.' },
    { t: hace(46), canal: 'todas', de: 'e11', texto: '¿Alguien tiene vasos fríos? En la tarde me piden muchos frappés.' },
    { t: hace(31), canal: 'todas', de: 'e5', texto: 'Se me va a acabar la leche entera antes de las 2. Fer, te mandé la solicitud.' },
    { t: hace(70), canal: 'encargados', de: 'dueno', texto: 'Buenos días. Hoy reviso compras a las 12, mándenlas antes.' },
    { t: hace(58), canal: 'encargados', de: 'e8', texto: 'Listo, la mía ya está.' },
    { t: hace(64), canal: 'equipo', suc: 'upaep', de: 'e4', texto: 'Fer, el molino suena raro cuando va en fino.' },
    { t: hace(60), canal: 'equipo', suc: 'upaep', de: 'e1', texto: 'Gracias, ya lo levanté como incidencia.' },
  ].map((m) => ({ id: nuevoId(), ...m }));

  const traspasos = [
    { id: nuevoId(), folio: 'T-041', de: 'upaep', para: 'medicina', ins: 'leche', cant: 12000, estado: 'pedido', pide: 'e5', t: hace(33), pasos: [{ estado: 'pedido', t: hace(33), quien: 'e5' }] },
    { id: nuevoId(), folio: 'T-040', de: 'huexo', para: 'bravo', ins: 'vasoCal', cant: 100, estado: 'camino', pide: 'e8', t: hace(95), pasos: [{ estado: 'pedido', t: hace(95), quien: 'e8' }, { estado: 'aceptado', t: hace(88), quien: 'e11' }, { estado: 'camino', t: hace(20), quien: 'e12' }] },
    { id: nuevoId(), folio: 'T-039', de: 'medicina', para: 'upaep', ins: 'taro', cant: 500, estado: 'recibido', pide: 'e1', t: ayer(10), pasos: [{ estado: 'pedido', t: ayer(10), quien: 'e1' }, { estado: 'aceptado', t: ayer(10, 6), quien: 'e5' }, { estado: 'camino', t: ayer(10, 30), quien: 'e6' }, { estado: 'recibido', t: ayer(11, 4), quien: 'e4' }] },
  ];

  const autorizaciones = [
    { id: nuevoId(), suc: 'bravo', tipo: 'compra', titulo: '4 paquetes de vasos calientes', detalle: 'Empaques Angelópolis. Quedan pocos vasos y hay evento.', monto: 5200, pide: 'e8', t: hace(58), estado: 'pendiente', datos: { items: [{ ins: 'vasoCal', cant: 2000 }], prov: 'empaques' } },
    { id: nuevoId(), suc: 'medicina', tipo: 'gasto', titulo: 'Técnico para la máquina', detalle: 'Un grupo pierde presión desde ayer.', monto: 1450, pide: 'e5', t: hace(80), estado: 'pendiente' },
    { id: nuevoId(), suc: 'huexo', tipo: 'descuento', titulo: '10% para 25 americanos de una empresa', detalle: `Pedido para ${proximoDia()} a las 9.`, monto: 105, pide: 'e11', t: hace(24), estado: 'pendiente' },
    { id: nuevoId(), suc: 'upaep', tipo: 'compra', titulo: '500 g de matcha', detalle: 'Tés y Polvos del Centro.', monto: 800, pide: 'e1', t: ayer(12), estado: 'si', tR: ayer(12, 9), datos: { items: [{ ins: 'matcha', cant: 500 }], prov: 'polvos' } },
  ];

  // compras: 8 semanas de historial con el precio que ha ido cambiando
  const compras = [];
  for (let sem = 8; sem >= 1; sem -= 1) {
    PROVEEDORES.forEach((p, k) => {
      const suc = SUCURSALES[(sem + k) % 4].id;
      const items = p.ins.slice(0, 2 + (sem % 2)).map((ins) => {
        const sube = { cafe: 0.018, vegetal: 0.012, matcha: 0.02 }[ins] || 0.002;
        return { ins, cant: INSUMOS[ins].paquete * (2 + Math.floor(r() * 3)), costo: +(INSUMOS[ins].costo * (1 - sube * (sem - 1)) * (0.995 + r() * 0.01)).toFixed(4) };
      });
      const d0 = hoy - (sem * 7 - k) * DIA; const t = (cierra(d0) ? d0 - DIA : d0) + 10 * HORA;
      const total = Math.round(items.reduce((n, i) => n + i.cant * i.costo, 0));
      const vence = inicioDia(0, t) + p.credito * DIA;
      compras.push({ id: nuevoId(), folio: `C-${300 - sem * 4 + k}`, prov: p.id, suc, t, items, total, estado: 'recibida', vence, pagada: vence < hoy - DIA || sem > 3 });
    });
  }
  compras.push({ id: nuevoId(), folio: 'C-301', prov: 'polvos', suc: 'upaep', t: ayer(12, 9), items: [{ ins: 'matcha', cant: 500, costo: 1.6 }], total: 800, estado: 'pedida', vence: hoy + 14 * DIA, pagada: false });

  const gastos = [
    { t: ayer(16), suc: 'upaep', concepto: 'Garrafones y hielo', monto: 380 }, { t: ayer(11), suc: 'bravo', concepto: 'Artículos de limpieza', monto: 640 },
    { t: habil(-3) + 13 * HORA, suc: 'huexo', concepto: 'Cambio de chapa', monto: 890 }, { t: habil(-5) + 12 * HORA, suc: 'medicina', concepto: 'Garrafones y hielo', monto: 420 },
    { t: habil(-8) + 12 * HORA, suc: 'upaep', concepto: 'Artículos de limpieza', monto: 710 }, { t: habil(-12) + 12 * HORA, suc: 'bravo', concepto: 'Publicidad en Instagram', monto: 1500 },
    { t: habil(-15) + 12 * HORA, suc: 'huexo', concepto: 'Garrafones y hielo', monto: 360 }, { t: habil(-20) + 12 * HORA, suc: 'medicina', concepto: 'Pintura de la fachada', monto: 2300 },
  ].map((g) => ({ id: nuevoId(), ...g }));

  const tareas = [
    { suc: 'upaep', emp: 'e4', texto: 'Cambiar el cartel del mes', hecha: null }, { suc: 'upaep', emp: 'e2', texto: 'Contar vasos fríos antes de las 11', para: 11, hecha: null },
    { suc: 'upaep', emp: 'e3', texto: 'Limpiar los estantes de atrás', hecha: null }, { suc: 'upaep', emp: 'e4', texto: 'Rellenar jarabes', hecha: hoyA(7, 40) },
    { suc: 'medicina', emp: 'e6', texto: 'Acomodar la bodega', hecha: null }, { suc: 'bravo', emp: 'e9', texto: 'Preparar la barra para el evento', hecha: null },
  ].map((x) => ({ id: nuevoId(), t: hace(90), ...x }));

  const incidencias = [
    { suc: 'upaep', tipo: 'equipo', texto: 'El molino suena raro en molienda fina', quien: 'e1', t: hace(60), estado: 'abierta' },
    { suc: 'medicina', tipo: 'equipo', texto: 'Un grupo de la máquina pierde presión', quien: 'e5', t: ayer(17), estado: 'abierta' },
    { suc: 'upaep', tipo: 'pedido', texto: 'Se entregó un taro en lugar de un matcha. Se repuso.', quien: 'e4', t: ayer(12, 20), estado: 'resuelta', solucion: 'Se preparó de nuevo sin costo' },
    { suc: 'bravo', tipo: 'personal', texto: 'Sofía avisó que llega 20 min tarde', quien: 'e8', t: ayer(13), estado: 'resuelta', solucion: 'La cubrió Pablo' },
    { suc: 'upaep', tipo: 'queja', texto: 'El americano estaba tibio', quien: 'e1', cliente: 'Regina Flores', t: hace(35), estado: 'abierta' },
    { suc: 'upaep', tipo: 'queja', texto: 'Pidió deslactosada y le dieron leche entera', quien: 'e1', cliente: 'Marisol Vega', t: ayer(11, 10), estado: 'resuelta', solucion: 'Se le preparó otro sin costo' },
    { suc: 'upaep', tipo: 'queja', texto: 'La mesa 4 estaba sucia', quien: 'e4', cliente: 'Emilio Cano', t: habil(-3) + 9.4 * HORA, estado: 'resuelta', solucion: 'Se limpió en el momento' },
    { suc: 'huexo', tipo: 'queja', texto: 'Esperó 15 minutos por un frappé', quien: 'e11', cliente: 'Santiago Vargas', t: ayer(18), estado: 'resuelta', solucion: 'Se le ofreció una disculpa y su bebida' },
  ].map((x) => ({ id: nuevoId(), ...x }));

  const mesas = {};
  SUCURSALES.forEach((s) => { mesas[s.id] = Array.from({ length: MESAS_POR[s.id] }, (_, i) => { const x = r(); return { n: i + 1, estado: x < 0.45 ? 'ocupada' : x < 0.55 ? 'limpiar' : 'libre', t: hace(6 + Math.round(r() * 50)) }; }); });

  const especiales = [
    { suc: 'upaep', cliente: 'Coordinación de Medicina', texto: '20 americanos y 10 lattes en cajas', para: habil(1) + 9 * HORA, total: 1420, estado: 'confirmado' },
    { suc: 'upaep', cliente: 'Ximena Torres', texto: '12 tazas para un cumpleaños, 6 deslactosadas', para: habil(2) + 17 * HORA, total: 744, estado: 'por confirmar' },
    { suc: 'huexo', cliente: 'Despacho Rivera', texto: '25 americanos', para: habil(1) + 9 * HORA, total: 1050, estado: 'por confirmar' },
  ].map((x) => ({ id: nuevoId(), ...x }));

  const promos = [
    { nombre: 'Semana del taro', codigo: 'TARO', tipo: '%', valor: 20, item: 'taro', activa: true, usos: 86, venta: 4954, antes: 41, ahora: 68, barras: { upaep: 31, medicina: 22, bravo: 20, huexo: 13 } },
    { nombre: 'Trae a un amigo', codigo: 'AMIGO', tipo: '%', valor: 15, item: null, activa: true, usos: 52, venta: 3510, antes: 118, ahora: 129, barras: { upaep: 18, medicina: 14, bravo: 12, huexo: 8 } },
    { nombre: 'Regreso a clases', codigo: 'CLASES', tipo: '$', valor: 10, item: null, activa: false, usos: 143, venta: 9870, antes: 131, ahora: 152, barras: { upaep: 52, medicina: 38, bravo: 31, huexo: 22 } },
  ].map((x) => ({ id: nuevoId(), ...x }));

  const opiniones = [
    ['upaep', 'Regina', 5, 'Paso diario antes de clase y casi nunca hay fila.', 1], ['upaep', 'Emilio', 5, 'El taro es lo mejor de la zona.', 4, '¡Gracias, Emilio! Aquí te esperamos.'], ['upaep', 'Paula', 4, 'Rico y rápido, a veces falta lugar para sentarse.', 9, 'Gracias por decirnos, Paula. Ya estamos viendo cómo acomodar mejor las mesas.'],
    ['medicina', 'Camila', 5, 'Me salva las guardias. El cold brew está muy bien.', 2], ['medicina', 'Santiago', 4, 'Buen café y te atienden con ganas.', 6, '¡Gracias, Santiago! Le pasamos el mensaje al equipo.'],
    ['bravo', 'Valeria', 5, 'Me gusta irme caminando al parque con mi latte.', 3], ['bravo', 'Luis', 3, 'El café bien, pero ese día tardaron.', 5],
    ['huexo', 'Daniela', 5, 'Tranquilo para trabajar un rato.', 2], ['huexo', 'Renata', 4, 'Los frappés valen mucho la pena.', 8, 'Gracias, Renata. Prueba el de fresa la próxima.'],
  ].map(([suc, nombre, estrellas, texto, d, respuesta]) => ({ id: nuevoId(), suc, nombre, estrellas, texto, t: habil(-d) + 15 * HORA, ...(respuesta ? { respuesta } : {}) }));

  const caducidades = [
    { suc: 'upaep', ins: 'leche', cant: 6000, vence: hoy + DIA }, { suc: 'upaep', ins: 'vegetal', cant: 2000, vence: hoy + 3 * DIA }, { suc: 'upaep', ins: 'fruta', cant: 1000, vence: hoy },
    { suc: 'medicina', ins: 'fruta', cant: 1500, vence: hoy + 2 * DIA }, { suc: 'bravo', ins: 'leche', cant: 4000, vence: hoy + 2 * DIA }, { suc: 'huexo', ins: 'leche', cant: 9000, vence: hoy + 4 * DIA },
  ].map((x) => ({ id: nuevoId(), ...x }));

  const permisos = {}; const horarios = {}; const propinas = {};
  EQUIPO.forEach((p, i) => {
    const enc = p.turno === 'e';
    permisos[p.id] = { cobrar: true, cancelar: enc, inventario: enc || i % 3 === 0, corte: enc, precios: false };
    horarios[p.id] = [0, 1, 2, 3, 4, 5, 6].map((d) => (d === 6 ? '' : p.turno)); // lun..dom
    propinas[p.id] = { semana: Math.round(180 + r() * 420), ventas30: Math.round((enc ? 21000 : 62000) + r() * 26000) };
  });
  const cambios = [
    { emp: 'e4', dia: habil(2), de: 'm', a: 't', motivo: 'Tiene examen en la mañana', estado: 'pendiente', t: hace(110) },
    { emp: 'e10', dia: habil(3), de: 't', a: 'm', motivo: 'Cita médica', estado: 'pendiente', t: ayer(20) },
  ].map((x) => ({ id: nuevoId(), ...x }));

  // un año hacia atrás por mes (los últimos 30 días salen de hist)
  const f = [0.92, 0.95, 1.0, 0.9, 1.04, 0.78, 0.74, 1.08, 1.1, 1.12, 1.06, 1.02];
  const meses = {}; const antes = {};
  SUCURSALES.forEach((s) => {
    const base = hist[s.id].reduce((n, d) => n + d.ventas, 0); const bt = hist[s.id].reduce((n, d) => n + d.tickets, 0);
    meses[s.id] = f.map((x, i) => { const k = x * (0.84 + i * 0.012) * (0.97 + r() * 0.06); return { ventas: Math.round(base * k), tickets: Math.round(bt * k) }; });
    antes[s.id] = { d30: { ventas: Math.round(base * (0.9 + r() * 0.08)), tickets: Math.round(bt * (0.91 + r() * 0.07)) }, ano: Math.round(base * 12 * (0.76 + r() * 0.06)) };
  });
  const movs = [
    { t: ayer(12, 40), suc: 'upaep', tipo: 'salida', monto: 180, motivo: 'Hielo', emp: 'e2' }, { t: ayer(15), suc: 'bravo', tipo: 'salida', monto: 240, motivo: 'Garrafones', emp: 'e10' },
    { t: habil(-2) + 11 * HORA, suc: 'medicina', tipo: 'entrada', monto: 500, motivo: 'Cambio para la caja', emp: 'e6' },
  ].map((x) => ({ id: nuevoId(), ...x }));

  return {
    listas, papeles, chat, leido: {}, traspasos, autorizaciones, compras, gastos, tareas, incidencias, mesas, especiales, promos, opiniones, caducidades, permisos, horarios, propinas, cambios, meses, antes, movs,
    conteos: [], tolerancia: 0, // pesos de diferencia de caja que NO avisan al dueño
    avisos: [{ id: nuevoId(), t: ayer(20, 6), suc: 'medicina', tipo: 'caja', texto: 'Faltaron $85.00 en el corte de Iván Luna', leido: false }],
  };
}

// ── piezas ──────────────────────────────────────────────────────────────────
export const barrasDe = (suc) => SUCURSALES.filter((s) => !suc || s.id === suc);
export const quienDe = (id) => (id === 'dueno' ? 'Dirección' : empleadoDe(id)?.nombre || 'Sistema');
// en qué se cuenta a mano: litros y kilos, salvo lo que se compra en bolsitas (matcha) y los vasos
export const medidaDe = (ins) => { const { u, paquete } = INSUMOS[ins]; return u !== 'pz' && paquete >= 1000 ? { u: u === 'ml' ? 'L' : 'kg', k: 1000 } : { u, k: 1 }; };
export const cantidadDe = (ins, n) => { const u = INSUMOS[ins].u; const x = Math.round(n); return u === 'pz' ? `${x.toLocaleString('es-MX')} pz` : x >= 1000 ? `${(x / 1000).toLocaleString('es-MX', { maximumFractionDigits: 1 })} ${u === 'g' ? 'kg' : 'L'}` : `${x} ${u}`; };
const bitacora = (e, tipo, suc, texto, quien, monto) => e.bitacora.unshift({ id: nuevoId(), t: ahoraDe(e), suc, tipo, texto, quien, ...(monto != null ? { monto } : {}) });
export const avisarDueno = (e, tipo, suc, texto) => e.op.avisos.unshift({ id: nuevoId(), t: ahoraDe(e), suc, tipo, texto, leido: false });
export function leerAvisosDueno() { cambiar((e) => { e.op.avisos.forEach((a) => { a.leido = true; }); }); }

// ── listas ──────────────────────────────────────────────────────────────────
export const listaAbierta = (e, suc, tipo) => e.op.listas.find((l) => l.suc === suc && l.tipo === tipo && !l.fin && l.inicio >= inicioDia(0));
export const listaDeHoy = (e, suc, tipo) => e.op.listas.filter((l) => l.suc === suc && l.tipo === tipo && l.fin && l.inicio >= inicioDia(0)).pop();
// al entrar toca la apertura si nadie la ha firmado hoy; si ya está, es cambio de turno. Al salir, según la hora.
export const momentoEntrada = (e, suc) => (listaDeHoy(e, suc, 'apertura') ? 'cambio' : 'apertura');
export const momentoSalida = (e, suc, emp) => (empleadoDe(emp)?.turno === 't' || new Date(ahoraDe(e)).getHours() >= sucursalDe(suc).cierra - 2 ? 'cierre' : 'cambio');
export function empezarLista(suc, tipo, emp, omite) {
  return cambiar((e) => {
    const ya = listaAbierta(e, suc, tipo); if (ya) return ya.id;
    const l = { id: nuevoId(), suc, tipo, emp, inicio: ahoraDe(e), fin: null, hechos: {}, ...(omite?.length ? { omite } : {}) };
    e.op.listas.push(l); return l.id;
  });
}
export function marcarTarea(id, tarea, emp, dato = {}) {
  cambiar((e) => {
    const l = e.op.listas.find((x) => x.id === id); if (!l || l.fin) return;
    if (l.hechos[tarea] && !Object.keys(dato).length) delete l.hechos[tarea];
    else l.hechos[tarea] = { t: ahoraDe(e), emp, ...dato };
  });
}
export function llenarLista(id, emp) {
  cambiar((e) => {
    const l = e.op.listas.find((x) => x.id === id); if (!l || l.fin) return;
    tareasDe(l).forEach((x) => { const h = l.hechos[x.id]; if (!h || falta(x, h)) l.hechos[x.id] = { t: ahoraDe(e), emp, ...(x.valor ? { valor: x.valor.ej } : {}) }; });
  });
}
// una lectura fuera de rango no cuenta como hecha hasta decir qué se hizo
const falta = (x, h) => !h || (x.valor && fueraDeRango(x.valor, h.valor) && !h.accion);
export const pendientesLista = (l) => tareasDe(l).filter((x) => falta(x, l.hechos[x.id])).length;
export function firmarLista(id, emp) {
  return cambiar((e) => {
    const l = e.op.listas.find((x) => x.id === id); if (!l || l.fin || pendientesLista(l)) return false;
    l.fin = ahoraDe(e); l.emp = emp;
    const T = LISTAS[l.tipo]; const mal = detallesDe(l);
    mal.forEach(({ x, h }) => {
      e.op.incidencias.unshift({ id: nuevoId(), suc: l.suc, tipo: 'limpieza', t: l.fin, quien: emp, estado: 'abierta', texto: x.valor && !h.no ? `${x.texto}: ${h.valor} ${x.valor.unidad} (${rangoDe(x.valor).replace(/^./, (c) => c.toLowerCase())}). ${h.accion}` : `Quedó pendiente: ${x.texto.toLowerCase()}. ${h.no || ''}` });
    });
    bitacora(e, 'limpieza', l.suc, `${T.nombre} firmada por ${quienDe(emp)}${mal.length ? `, ${mal.length} con detalle` : ', completa'}`, emp);
    if (e.turno && e.turno.suc === l.suc && e.turno.emp === emp) {
      if (e.turno.fase === 'limpieza') e.turno.fase = e.cajas[l.suc].abierta && e.cajas[l.suc].emp === emp ? 'vender' : 'abrir';
      else if (e.turno.fase === 'vender') e.turno.limpio = l.fin; // ya puede hacer su corte y salir
    }
    return true;
  });
}
export function registrarCurso(suc, emp) { cambiar((e) => { e.op.papeles[suc].cursos[emp] = ahoraDe(e); bitacora(e, 'limpieza', suc, `${quienDe(emp)} tomó el curso de higiene del año`, emp); }); }
export function registrarFumigacion(suc, quien) { cambiar((e) => { const p = e.op.papeles[suc].fumigacion; p.t = ahoraDe(e); p.vence = inicioDia(90); bitacora(e, 'limpieza', suc, 'Constancia de fumigación al día', quien); }); }

// cada día con sus tres listas. estado: bien · detalle · falta · curso · espera · cerrado
export const horaDeLista = (suc, tipo) => ({ apertura: 7, cambio: 14, cierre: sucursalDe(suc).cierra })[tipo];
export function diasLimpieza(e, suc, n = 14, tipos = DIARIAS) {
  const hoy = inicioDia(0); const h = (ahoraDe(e) - hoy) / HORA; const xs = [];
  for (let d = n - 1; d >= 0; d -= 1) {
    const dia = inicioDia(-d); const sig = inicioDia(-d + 1); const cerrado = d > 0 && cierra(dia); const L = {};
    tipos.forEach((tipo) => {
      const l = e.op.listas.filter((x) => x.suc === suc && x.tipo === tipo && x.inicio >= dia && x.inicio < sig).sort((a, b) => (b.fin || Infinity) - (a.fin || Infinity))[0];
      const fin = l && !l.fin ? e.op.listas.filter((x) => x.suc === suc && x.tipo === tipo && x.fin && x.inicio >= dia && x.inicio < sig).pop() || l : l;
      L[tipo] = { l: fin, estado: cerrado ? 'cerrado' : fin?.fin ? (detallesDe(fin).length ? 'detalle' : 'bien') : fin ? 'curso' : d === 0 && h < horaDeLista(suc, tipo) + 0.75 ? 'espera' : 'falta' };
    });
    xs.push({ dia, cerrado, ...L });
  }
  return xs;
}
// LA cuenta de cumplimiento (la usan Encargado y Dueño): puntos hechos de los que tocaban, sin contar hoy
export function cumplimiento(e, suc, n = 30) {
  let tocaban = 0; let hechos = 0; let firmadas = 0; let faltaron = 0; const mal = [];
  diasLimpieza(e, suc, n + 1).slice(0, -1).forEach((D) => { if (D.cerrado) return; DIARIAS.forEach((tipo) => {
    const { l } = D[tipo]; const k = LISTAS[tipo].tareas.length; tocaban += k;
    if (!l?.fin) { faltaron += 1; mal.push({ dia: D.dia, tipo }); return; }
    firmadas += 1; const det = detallesDe(l); hechos += k - det.length; det.forEach((q) => mal.push({ dia: D.dia, tipo, l, ...q }));
  }); });
  return { pct: tocaban ? (hechos / tocaban) * 100 : 0, firmadas, faltaron, listas: firmadas + faltaron, mal: mal.reverse() };
}
// por numeral: cuántas veces se revisó en 30 días, cuántas salió bien y la última vez
export function porNumeral(e, suc, n = 30) {
  const desde = inicioDia(-n); const R = Object.fromEntries(Object.keys(NORMA).map((k) => [k, { veces: 0, bien: 0, ultima: null, listas: new Set() }]));
  Object.entries(LISTAS).forEach(([tipo, L]) => L.tareas.forEach((x) => { if (x.norma) R[x.norma].listas.add(tipo); }));
  e.op.listas.forEach((l) => { if (l.suc !== suc || l.inicio < desde) return; const h = hechosDe(l); tareasDe(l).forEach((x) => { const q = x.norma && h[x.id]; if (!q) return; const r = R[x.norma]; r.veces += 1; if (!conDetalle(x, q)) r.bien += 1; if (!r.ultima || q.t > r.ultima.t) r.ultima = q; }); });
  return R;
}
export const temasDe = (e, suc) => { const R = porNumeral(e, suc); return TEMAS.map((T) => { const xs = T.nums.map((num) => ({ num, texto: NORMA[num], ...R[num] })); const v = xs.reduce((n, x) => n + x.veces, 0); return { ...T, xs, pct: v ? (xs.reduce((n, x) => n + x.bien, 0) / v) * 100 : 0 }; }); };
// lecturas de una tarea (temperatura, cloro) de la más vieja a la más nueva
export function lecturas(e, suc, tarea, n = 14) {
  const desde = inicioDia(-n); const xs = [];
  e.op.listas.forEach((l) => { if (l.suc !== suc || l.inicio < desde) return; const x = tareasDe(l).find((q) => q.id === tarea && q.valor); const h = x && hechosDe(l)[tarea]; if (h && h.valor != null) xs.push({ t: h.t, v: h.valor, emp: h.emp, tipo: l.tipo, accion: h.accion, fuera: fueraDeRango(x.valor, h.valor) }); });
  return xs.sort((a, b) => a.t - b.t);
}
export function filasLimpieza(e, suc, n = 30) {
  const desde = inicioDia(-n); const f = [['Fecha', 'Lista', 'Área', 'Punto', 'NOM-251', 'Resultado', 'Quién', 'Hora', 'Nota']];
  e.op.listas.filter((l) => l.suc === suc && l.inicio >= desde).sort((a, b) => b.inicio - a.inicio).forEach((l) => { const h = hechosDe(l); tareasDe(l).forEach((x) => { const q = h[x.id]; const d = new Date(q?.t || l.inicio); f.push([d.toLocaleDateString('es-MX'), LISTAS[l.tipo].corto, x.area, x.texto, x.norma || '', !q ? 'Pendiente' : q.no ? 'No se pudo' : x.valor ? `${q.valor} ${x.valor.unidad}` : 'Hecho', q ? quienDe(q.emp) : '', q ? d.toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' }) : '', q?.no || q?.accion || '']); }); });
  return f;
}

// ── chat interno ────────────────────────────────────────────────────────────
export const mensajesDe = (e, canal, suc) => e.op.chat.filter((m) => m.canal === canal && (canal !== 'equipo' || m.suc === suc));
export const sinLeer = (e, quien, canal, suc) => { const l = e.op.leido[`${quien}:${canal}`] || 0; return mensajesDe(e, canal, suc).filter((m) => m.t > l && m.de !== quien).length; };
export const sinLeerTotal = (e, quien, suc) => CANALES.filter((c) => (c.id !== 'equipo' || suc) && (c.id !== 'encargados' || quien === 'dueno' || empleadoDe(quien)?.turno === 'e')).reduce((n, c) => n + sinLeer(e, quien, c.id, suc), 0);
export function leerCanal(quien, canal) { cambiar((e) => { e.op.leido[`${quien}:${canal}`] = ahoraDe(e); }); }
const decir = (e, canal, de, texto, extra = {}) => e.op.chat.push({ id: nuevoId(), t: ahoraDe(e), canal, de, texto, ...extra });
export function mandarMensaje(canal, de, texto, suc) {
  cambiar((e) => {
    decir(e, canal, de, texto.trim(), canal === 'equipo' ? { suc } : {});
    // DEMO: alguien contesta a los pocos segundos (lo suelta simularOperacion)
    const otros = canal === 'equipo' ? EQUIPO.filter((p) => p.suc === suc && p.id !== de) : EQUIPO.filter((p) => p.turno === 'e' && p.id !== de);
    const ins = Object.keys(INSUMOS).find((k) => texto.toLowerCase().includes({ cafe: 'café', vasoCal: 'vasos cal', vasoFrio: 'vasos fr', vegetal: 'avena' }[k] || INSUMOS[k].nombre.toLowerCase().split(' ')[0]));
    let quien = otros[Math.floor(Math.random() * otros.length)]; let resp = 'Enterado, gracias.';
    if (ins && canal !== 'equipo') { // contesta quien más tiene
      const mejor = otros.filter((p) => p.suc !== suc).sort((a, b) => e.insumos[b.suc][ins] - e.insumos[a.suc][ins])[0];
      if (mejor) { quien = mejor; resp = `Aquí en ${sucursalDe(mejor.suc).nombre} tengo ${cantidadDe(ins, e.insumos[mejor.suc][ins])}. Pídemelo por traspaso y te lo mando.`; }
    }
    if (quien) e.op.porDecir = { t: Date.now() + 5000, canal, de: quien.id, texto: resp, suc };
  });
}

// ── traspasos entre barras ──────────────────────────────────────────────────
export const PASOS_TRASPASO = { pedido: 'Pedido', aceptado: 'Preparando', camino: 'En camino', recibido: 'Recibido', rechazado: 'No se pudo' };
export const colchon = (e, suc, ins) => Math.max(0, e.insumos[suc][ins] - INSUMOS[ins].uso * sucursalDe(suc).peso * 1.5); // lo que puede prestar sin quedarse corta
export function pedirTraspaso({ de, para, ins, cant, pide, nota }) {
  return cambiar((e) => {
    const folio = `T-0${42 + e.op.traspasos.length - 3}`; const t = ahoraDe(e);
    e.op.traspasos.unshift({ id: nuevoId(), folio, de, para, ins, cant, nota, estado: 'pedido', pide, t, pasos: [{ estado: 'pedido', t, quien: pide }], mio: true });
    decir(e, 'todas', pide, `${sucursalDe(de).nombre}: ¿me mandas ${cantidadDe(ins, cant)} de ${INSUMOS[ins].nombre.toLowerCase()} a ${sucursalDe(para).nombre}?`, { folio });
    return folio;
  });
}
function pasoTraspaso(e, x, estado, quien) {
  const orden = ['pedido', 'aceptado', 'camino', 'recibido'];
  if (estado !== 'rechazado' && orden.indexOf(estado) !== orden.indexOf(x.estado) + 1) return false;
  if (estado === 'rechazado' && x.estado !== 'pedido') return false;
  if (estado === 'camino') { x.cant = Math.min(x.cant, Math.floor(e.insumos[x.de][x.ins])); e.insumos[x.de][x.ins] -= x.cant; }
  if (estado === 'recibido') e.insumos[x.para][x.ins] += x.cant;
  x.estado = estado; x.pasos.push({ estado, t: ahoraDe(e), quien });
  const q = `${cantidadDe(x.ins, x.cant)} de ${INSUMOS[x.ins].nombre.toLowerCase()}`;
  if (estado === 'aceptado') decir(e, 'todas', quien, `Sí tengo. Te preparo ${q}.`, { folio: x.folio });
  if (estado === 'camino') decir(e, 'todas', quien, `Ya van en camino ${q} a ${sucursalDe(x.para).nombre}.`, { folio: x.folio });
  if (estado === 'rechazado') decir(e, 'todas', quien, `Esta vez no me alcanza para mandarte ${INSUMOS[x.ins].nombre.toLowerCase()}.`, { folio: x.folio });
  if (estado === 'recibido') bitacora(e, 'traspaso', x.para, `Traspaso ${x.folio}: ${q}, de ${sucursalDe(x.de).nombre} a ${sucursalDe(x.para).nombre}`, quien);
  return true;
}
export function moverTraspaso(id, estado, quien) { return cambiar((e) => { const x = e.op.traspasos.find((y) => y.id === id); return x ? pasoTraspaso(e, x, estado, quien) : false; }); }

// ── autorizaciones a distancia ──────────────────────────────────────────────
export const TIPOS_AUT = { compra: 'Compra', descuento: 'Descuento', cancelacion: 'Cancelación', devolucion: 'Devolución', gasto: 'Gasto' };
export const pendientesAut = (e, suc) => e.op.autorizaciones.filter((a) => a.estado === 'pendiente' && (!suc || a.suc === suc));
export function pedirAutorizacion(a) {
  cambiar((e) => {
    e.op.autorizaciones.unshift({ id: nuevoId(), t: ahoraDe(e), estado: 'pendiente', ...a });
    avisarDueno(e, 'autorizar', a.suc, `${quienDe(a.pide)} pide autorizar: ${a.titulo} (${dinero(a.monto)})`);
  });
}
export function responderAutorizacion(id, si, nota = '') {
  cambiar((e) => {
    const a = e.op.autorizaciones.find((x) => x.id === id); if (!a || a.estado !== 'pendiente') return;
    a.estado = si ? 'si' : 'no'; a.tR = ahoraDe(e); a.nota = nota;
    bitacora(e, 'autorizacion', a.suc, `Dirección ${si ? 'autorizó' : 'no autorizó'}: ${a.titulo} (${dinero(a.monto)})${nota ? `. ${nota}` : ''}`, 'dueno', a.monto);
    if (!si) return;
    if (a.tipo === 'compra' && a.datos) {
      const p = PROVEEDORES.find((x) => x.id === a.datos.prov);
      e.op.compras.push({ id: nuevoId(), folio: `C-${302 + e.op.compras.length - 33}`, prov: p.id, suc: a.suc, t: a.tR, items: a.datos.items.map((i) => ({ ...i, costo: INSUMOS[i.ins].costo })), total: a.monto, estado: 'pedida', vence: inicioDia(p.credito), pagada: false });
    }
    if (a.tipo === 'gasto') e.op.gastos.unshift({ id: nuevoId(), t: a.tR, suc: a.suc, concepto: a.titulo, monto: a.monto });
    if (a.tipo === 'cancelacion' || a.tipo === 'devolucion') {
      anularTicket(e, e.tickets.find((x) => x.id === a.datos?.ticket), a.detalle, 'dueno');
    }
  });
}

// ── inventario y compras ────────────────────────────────────────────────────
export function recibirCompra(id, llego, quien) {
  cambiar((e) => {
    const c = e.op.compras.find((x) => x.id === id); if (!c || c.estado !== 'pedida') return;
    c.items.forEach((i) => { const n = llego[i.ins] ?? i.cant; i.llego = n; e.insumos[c.suc][i.ins] += n; });
    c.total = Math.round(c.items.reduce((n, i) => n + i.llego * i.costo, 0));
    c.estado = 'recibida'; c.tRecibida = ahoraDe(e);
    const falto = c.items.filter((i) => i.llego < i.cant);
    bitacora(e, 'compra', c.suc, `Llegó la compra ${c.folio} (${dinero(c.total)})${falto.length ? `. Faltante: ${falto.map((i) => `${cantidadDe(i.ins, i.cant - i.llego)} de ${INSUMOS[i.ins].nombre.toLowerCase()}`).join(', ')}` : ', completa'}`, quien, c.total);
  });
}
export function pagarCompra(id) { cambiar((e) => { const c = e.op.compras.find((x) => x.id === id); if (c && !c.pagada) { c.pagada = true; c.tPago = ahoraDe(e); bitacora(e, 'compra', c.suc, `Se pagó ${c.folio} a ${PROVEEDORES.find((p) => p.id === c.prov).nombre} (${dinero(c.total)})`, 'dueno', c.total); } }); }
export function guardarConteo(suc, contado, quien) {
  return cambiar((e) => {
    let valor = 0; const lineas = [];
    Object.entries(contado).forEach(([ins, n]) => {
      const habia = Math.round(e.insumos[suc][ins]); const dif = n - habia; const { u, k } = medidaDe(ins);
      if (Math.abs(dif) <= (k > 1 ? 60 : u === 'pz' ? 0 : 3)) return; // se cuenta con un decimal: menos que eso es redondeo
      lineas.push({ ins, habia, n, dif }); valor += dif * INSUMOS[ins].costo; e.insumos[suc][ins] = n;
    });
    e.op.conteos.unshift({ id: nuevoId(), t: ahoraDe(e), suc, quien, lineas, valor });
    bitacora(e, 'conteo', suc, `Conteo físico: ${lineas.length ? `${lineas.length} con diferencia (${valor < 0 ? 'faltan' : 'sobran'} ${dinero2(Math.abs(valor))})` : 'todo cuadró'}`, quien, Math.round(valor));
    if (valor < -200) avisarDueno(e, 'inventario', suc, `El conteo físico salió con ${dinero(Math.abs(valor))} menos`);
    return { lineas, valor };
  });
}
export function tirarCaducado(id, quien) {
  cambiar((e) => {
    const c = e.op.caducidades.find((x) => x.id === id); if (!c) return;
    const n = Math.min(c.cant, e.insumos[c.suc][c.ins]);
    e.insumos[c.suc][c.ins] -= n; e.op.caducidades = e.op.caducidades.filter((x) => x.id !== id);
    e.mermas.unshift({ id: nuevoId(), t: ahoraDe(e), suc: c.suc, ins: c.ins, cant: n, motivo: 'Caducó', emp: quien });
    bitacora(e, 'merma', c.suc, `Merma: ${cantidadDe(c.ins, n)} de ${INSUMOS[c.ins].nombre.toLowerCase()} (caducó)`, quien);
  });
}
export function ponerAgotado(id, suc, si, quien) {
  cambiar((e) => {
    const k = `${suc}:${id}`; if (si) e.agotados[k] = ahoraDe(e); else delete e.agotados[k];
    bitacora(e, 'agotado', suc, `${MENU.find((m) => m.id === id).nombre}: ${si ? 'agotado' : 'ya hay otra vez'}`, quien);
  });
}
export const agotadoEn = (e, suc, id) => {
  if (e.agotados[`${suc}:${id}`]) return true;
  const it = MENU.find((m) => m.id === id);
  return Object.entries(it?.receta || {}).some(([ins, c]) => (ins === 'leche' ? e.insumos[suc].leche < c && e.insumos[suc].vegetal < c : (e.insumos[suc][ins] ?? 0) < c));
};
// variación de precio de cada insumo entre su primera y su última compra
export function preciosInsumos(e) {
  return Object.keys(INSUMOS).map((ins) => {
    const xs = e.op.compras.filter((c) => c.items.some((i) => i.ins === ins)).sort((a, b) => a.t - b.t).map((c) => ({ t: c.t, costo: c.items.find((i) => i.ins === ins).costo }));
    if (xs.length < 2) return null;
    const a = xs[0].costo; const b = xs[xs.length - 1].costo;
    return { ins, serie: xs, de: a, a: b, pct: ((b - a) / a) * 100 };
  }).filter(Boolean).sort((x, y) => y.pct - x.pct);
}

// ── equipo, incidencias, mesas, pedidos especiales ──────────────────────────
export function nuevaTarea(suc, emp, texto) { cambiar((e) => { e.op.tareas.unshift({ id: nuevoId(), suc, emp, texto, t: ahoraDe(e), hecha: null }); }); }
export function hacerTarea(id) { cambiar((e) => { const x = e.op.tareas.find((y) => y.id === id); if (x) x.hecha = x.hecha ? null : ahoraDe(e); }); }
export function nuevaIncidencia(x) { cambiar((e) => { e.op.incidencias.unshift({ id: nuevoId(), t: ahoraDe(e), estado: 'abierta', ...x }); bitacora(e, 'incidencia', x.suc, x.texto, x.quien); }); }
export function resolverIncidencia(id, solucion) { cambiar((e) => { const x = e.op.incidencias.find((y) => y.id === id); if (x) { x.estado = 'resuelta'; x.solucion = solucion; x.tR = ahoraDe(e); } }); }
export function responderCambio(id, si, quien) {
  cambiar((e) => {
    const c = e.op.cambios.find((x) => x.id === id); if (!c || c.estado !== 'pendiente') return;
    c.estado = si ? 'si' : 'no';
    if (si) { const d = (new Date(c.dia).getDay() + 6) % 7; e.op.horarios[c.emp][d] = c.a; }
    bitacora(e, 'turno', empleadoDe(c.emp).suc, `Cambio de turno de ${empleadoDe(c.emp).nombre}: ${si ? 'aprobado' : 'no aprobado'}`, quien);
  });
}
const deHora = (t) => { const d = new Date(t); return d.getHours() + d.getMinutes() / 60; };
export const horario = (T) => [T.entra, T.sale].map((h) => reloj(h).replace(':00', '')).join(' a ');
export const reloj = (h) => { const H = Math.floor(h); const m = Math.round((h - H) * 60); return `${((H + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${H >= 12 ? 'p.m.' : 'a.m.'}`; };
// cómo va cada quien hoy: UNA sola cuenta para «El día en la barra» y Asistencia. hecho = [entró, hasta]
export function comoVa(e, p) {
  const tu = turnoDeHoy(e, p.id); const T = turnoEn(p.suc, tu); const h = horaDecimal(e); const a = asistenciaHoy(e, p.id);
  if (a) {
    const tarde = retardoMin(a); const hecho = [deHora(a.entrada), a.salida ? deHora(a.salida) : h];
    if (a.salida) return { tu, hecho, tipo: 'salio', texto: `Salió a ${lasDe(a.salida)}` };
    return tarde > 10 ? { tu, hecho, tipo: 'tarde', texto: `Llegó ${tarde} min tarde` } : { tu, hecho, tipo: 'bien', texto: `Desde ${lasDe(a.entrada)}` };
  }
  if (!T) return { tu, tipo: 'libre', texto: 'Descansa hoy' };
  if (h < T.entra) return { tu, tipo: 'espera', texto: `Entra a ${Math.floor(T.entra) % 12 === 1 ? 'la' : 'las'} ${reloj(T.entra)}` };
  if (p.id === 'e2' && h < RELEVO) return { tu, tipo: 'espera', texto: 'Le toca abrir la caja 1' }; // DEMO: lo checa quien usa la Caja
  if (h > T.sale) return { tu, tipo: 'falta', texto: 'No vino hoy' };
  const min = Math.round((h - T.entra) * 60);
  return min > 10 ? { tu, tipo: 'falta', texto: `No ha checado, van ${min} min` } : { tu, tipo: 'espera', texto: 'Por llegar' };
}
export const turnoDeHoy = (e, emp) => { const d = (new Date(ahoraDe(e)).getDay() + 6) % 7; return e.op.horarios[emp][d] || (d === 6 ? empleadoDe(emp).turno : ''); };
export function ponerTurno(emp, dia) { cambiar((e) => { const o = ['', 'm', 't']; const h = e.op.horarios[emp]; h[dia] = empleadoDe(emp).turno === 'e' ? (h[dia] ? '' : 'e') : o[(o.indexOf(h[dia]) + 1) % 3]; }); }
export function ponerPermiso(emp, p) { cambiar((e) => { e.op.permisos[emp][p] = !e.op.permisos[emp][p]; }); }
export function tocarMesa(suc, n) { cambiar((e) => { const m = e.op.mesas[suc].find((x) => x.n === n); m.estado = { libre: 'ocupada', ocupada: 'limpiar', limpiar: 'libre' }[m.estado]; m.t = ahoraDe(e); }); }
export function nuevoEspecial(x) { cambiar((e) => { e.op.especiales.unshift({ id: nuevoId(), estado: 'por confirmar', ...x }); }); }
export function moverEspecial(id, estado) { cambiar((e) => { const x = e.op.especiales.find((y) => y.id === id); if (x) x.estado = estado; }); }

// ── promociones, cupones y opiniones ────────────────────────────────────────
export function guardarPromo(p) { cambiar((e) => { e.op.promos.unshift({ id: nuevoId(), activa: true, usos: 0, venta: 0, antes: 0, ahora: 0, ...p, codigo: p.codigo.toUpperCase() }); }); }
export function prenderPromo(id) { cambiar((e) => { const p = e.op.promos.find((x) => x.id === id); if (p) p.activa = !p.activa; }); }
// lo que quita un cupón: con producto, en cada uno; sin producto, sobre toda la cuenta
export function descuentoPromo(e, codigo, lineas, socio) {
  const p = codigo && promoDe(e, codigo); if (!p) return 0;
  const xs = lineas.filter((l) => !l.gratis && (!p.item || l.id === p.item)); const suma = xs.reduce((n, l) => n + precioLinea(e, l, socio), 0);
  if (!suma) return 0;
  return Math.round(Math.min(suma, p.tipo === '%' ? (suma * p.valor) / 100 : p.valor * (p.item ? xs.reduce((n, l) => n + (l.cant || 1), 0) : 1)));
}
export const promoDe = (e, codigo) => e.op.promos.find((p) => p.activa && p.codigo === String(codigo || '').trim().toUpperCase());
export function opinar({ socio, suc, estrellas, texto }) {
  cambiar((e) => {
    const s = socioDe(e, socio);
    e.op.opiniones.unshift({ id: nuevoId(), suc, nombre: nombreCorto(s?.nombre || 'Cliente'), estrellas, texto: texto.trim(), t: ahoraDe(e), mia: true });
    if (estrellas <= 3) e.op.incidencias.unshift({ id: nuevoId(), suc, tipo: 'queja', t: ahoraDe(e), quien: null, cliente: s?.nombre, estado: 'abierta', texto: texto.trim() || `Calificó con ${estrellas} de 5` });
  });
}
export function responderOpinion(id, respuesta) { cambiar((e) => { const o = e.op.opiniones.find((x) => x.id === id); if (o) o.respuesta = respuesta; }); }
export function calificacion(e, suc) { const xs = e.op.opiniones.filter((o) => !suc || o.suc === suc); return { n: xs.length, prom: xs.length ? xs.reduce((n, o) => n + o.estrellas, 0) / xs.length : 0 }; }

// ── dinero ──────────────────────────────────────────────────────────────────
export function agregarGasto(g) { cambiar((e) => { e.op.gastos.unshift({ id: nuevoId(), t: ahoraDe(e), ...g }); }); }
export const PERIODOS = { dia: { nombre: 'Hoy', dias: 1 }, semana: { nombre: '7 días', dias: 7 }, mes: { nombre: '30 días', dias: 30 }, ano: { nombre: '12 meses', dias: 365 } };
// UNA sola cuenta de ventas por periodo: la usan panel, comparación, dinero y Excel
// «hoy» se compara con el mismo día de la semana pasada; si ese día no se abrió, con el anterior que sí
export const contraDia = (v) => (v.antes ? `contra hace ${['', 'una semana', 'dos semanas', 'tres semanas', 'cuatro semanas'][v.semanas]} a esta hora` : 'Hoy normalmente no se abre');
export function ventasDe(e, periodo, suc = null) {
  const ids = suc ? [suc] : SUCURSALES.map((s) => s.id);
  const z = { ventas: 0, tickets: 0, gratis: 0, antes: 0, antesTickets: 0, semanas: 1, serie: [] };
  const suma = (i, k, etiqueta, v, t) => { z.serie[i] ||= { k, etiqueta, ventas: 0, tickets: 0 }; z.serie[i].ventas += v; z.serie[i].tickets += t; };
  const ahora = new Date(ahoraDe(e)); const hh = ahora.getHours() + ahora.getMinutes() / 60;
  const horas = Object.keys(CURVA).map(Number); const tot = horas.reduce((n, x) => n + CURVA[x], 0);
  const hecho = horas.reduce((n, x) => n + CURVA[x] * Math.min(1, Math.max(0, hh - x)), 0) / tot;
  ids.forEach((id) => {
    const H = e.hist[id]; const hoy = Object.entries(e.hoyHoras[id] || {});
    const hv = hoy.reduce((n, [, x]) => n + x.ventas, 0); const ht = hoy.reduce((n, [, x]) => n + x.tickets, 0); const hg = hoy.reduce((n, [, x]) => n + x.gratis, 0);
    if (periodo === 'dia') {
      horas.forEach((x, i) => suma(i, x, `${x > 12 ? x - 12 : x} ${x >= 12 ? 'pm' : 'am'}`, e.hoyHoras[id]?.[x]?.ventas || 0, e.hoyHoras[id]?.[x]?.tickets || 0));
      const k = [1, 2, 3, 4].find((x) => H[H.length - 7 * x]?.tickets) || 1; const d = H[H.length - 7 * k]; z.semanas = k; z.antes += d.ventas * hecho; z.antesTickets += d.tickets * hecho; z.ventas += hv; z.tickets += ht; z.gratis += hg;
    } else if (periodo === 'ano') {
      const M = e.op.meses[id].slice(1); const f = new Date();
      M.forEach((m, i) => { const d = new Date(f.getFullYear(), f.getMonth() - 11 + i, 1); suma(i, i, d.toLocaleDateString('es-MX', { month: 'short' }), m.ventas, m.tickets); });
      const v30 = H.reduce((n, d) => n + d.ventas, 0); const t30 = H.reduce((n, d) => n + d.tickets, 0);
      suma(11, 11, f.toLocaleDateString('es-MX', { month: 'short' }), v30, t30);
      z.ventas += M.reduce((n, m) => n + m.ventas, 0) + v30; z.tickets += M.reduce((n, m) => n + m.tickets, 0) + t30; z.gratis += H.reduce((n, d) => n + d.gratis, 0) * 12; z.antes += e.op.antes[id].ano; z.antesTickets += (e.op.antes[id].ano / 78);
    } else {
      const n = periodo === 'semana' ? 7 : 30; const L = H.slice(-(n - 1));
      L.forEach((d, i) => { suma(i, d.dia, new Date(d.dia).toLocaleDateString('es-MX', n === 7 ? { weekday: 'short' } : { day: 'numeric', month: 'short' }), d.ventas, d.tickets); z.ventas += d.ventas; z.tickets += d.tickets; z.gratis += d.gratis; });
      suma(n - 1, 'hoy', 'Hoy', hv, ht); z.ventas += hv; z.tickets += ht; z.gratis += hg;
      if (n === 7) H.slice(-13, -6).forEach((d, i) => { const k = i === 6 ? hecho : 1; z.antes += d.ventas * k; z.antesTickets += d.tickets * k; }); // el día de hace una semana cuenta solo hasta esta hora, igual que hoy
      else { z.antes += e.op.antes[id].d30.ventas; z.antesTickets += e.op.antes[id].d30.tickets; }
    }
  });
  z.hecho = hecho; z.promedio = z.tickets ? z.ventas / z.tickets : 0; z.antesPromedio = z.antesTickets ? z.antes / z.antesTickets : 0;
  return z;
}
// los días de fiesta que cayeron en el periodo: explican el hueco en la gráfica
export const sinAbrir = (periodo) => (['semana', 'mes'].includes(periodo) ? Array.from({ length: PERIODOS[periodo].dias - 1 }, (_, i) => inicioDia(-i - 1)).filter((d) => cierra(d) && new Date(d).getDay() !== 0) : []);
export function finanzas(e, periodo, suc = null) {
  const v = ventasDe(e, periodo, suc); const n = suc ? 1 : SUCURSALES.length;
  const dias = PERIODOS[periodo].dias; const desde = inicioDia(-(dias - 1));
  const activos = e.socios.filter((s) => s.vence >= inicioDia(0) && (!suc || s.suc === suc)).length;
  // «hoy» se compara parejo: lo fijo cuenta solo por la parte del día que ya pasó
  const parte = periodo === 'dia' ? v.hecho : dias; const club = Math.round((activos * e.club.precio * parte) / 30);
  const insumos = Math.round(v.ventas * (1 - MARGEN) + v.gratis * costoCafeGratis());
  const fijos = FIJOS.map((f) => ({ ...f, monto: Math.round((f.monto * n * parte) / 30) }));
  // de los gastos variables hay 30 días de ejemplo: el año se estima con el promedio
  const listaVar = e.op.gastos.filter((g) => (!suc || g.suc === suc) && g.t >= (periodo === 'ano' ? inicioDia(-29) : desde));
  const variables = Math.round(listaVar.reduce((a, g) => a + g.monto, 0) * (periodo === 'ano' ? 12 : 1));
  const merma = Math.round(e.mermas.filter((m) => (!suc || m.suc === suc) && m.t >= desde).reduce((a, m) => a + m.cant * INSUMOS[m.ins].costo, 0));
  const ingresos = v.ventas + club; const egresos = insumos + fijos.reduce((a, f) => a + f.monto, 0) + variables + merma;
  return { v, club, insumos, fijos, variables, listaVar, merma, ingresos, egresos, utilidad: ingresos - egresos, margen: ingresos ? (ingresos - egresos) / ingresos : 0 };
}
export function rentabilidad(e, suc = null) {
  const t30 = ventasDe(e, 'mes', suc).tickets; const tot = Object.values(PESO_PROD).reduce((a, b) => a + b, 0);
  return MENU.map((m) => { const precio = precioDe(e, m.id); const costo = costoReceta(m.id); const uds = Math.round((t30 * PESO_PROD[m.id]) / tot); return { id: m.id, nombre: m.nombre, precio, costo, margen: precio ? (precio - costo) / precio : 0, deja: precio - costo, uds, total: uds * (precio - costo) }; }).sort((a, b) => b.uds - a.uds);
}
// ¿con cuántos tickets se paga un día? Lo fijo del mes, menos lo que ya deja el club, entre lo que deja cada ticket
export function equilibrio(e, suc = null) {
  const f = finanzas(e, 'mes', suc); const abre = 26; // días abiertos al mes
  const fijo = f.fijos.reduce((n, x) => n + x.monto, 0) + f.variables + f.merma + f.v.gratis * costoCafeGratis() - f.club;
  const deja = (f.v.ventas / Math.max(1, f.v.tickets)) * MARGEN;
  return { tickets: Math.max(0, Math.ceil(fijo / deja / abre)), normal: Math.round(f.v.tickets / abre), hoy: ventasDe(e, 'dia', suc).tickets, deja };
}
export const porPagar = (e) => e.op.compras.filter((c) => !c.pagada).sort((a, b) => a.vence - b.vence);

// ── predicción de demanda: promedio del mismo día de la semana, ajustado por temporada ──
const TEMPORADA = [0.95, 1, 1, 0.92, 1.03, 0.8, 0.75, 1.08, 1.1, 1.1, 1.05, 0.9];
export function prediccion(e, suc) {
  const H = e.hist[suc].filter((d) => d.tickets); const base = H.reduce((n, d) => n + d.tickets, 0) / H.length;
  const recientes = H.slice(-6).reduce((n, d) => n + d.tickets, 0) / 6; // una semana son 6 días abiertos
  const tendencia = Math.min(1.12, Math.max(0.88, recientes / base));
  return [1, 2, 3, 4, 5, 6, 7].map((i) => {
    const dia = inicioDia(i); const w = new Date(dia).getDay(); if (cierra(dia)) return { dia, tickets: 0, n: 0 };
    const mismos = H.filter((d) => new Date(d.dia).getDay() === w);
    const t = (mismos.reduce((n, d) => n + d.tickets, 0) / Math.max(1, mismos.length)) * tendencia;
    const mes = new Date(dia).getMonth(); const cambio = TEMPORADA[mes] / TEMPORADA[new Date(H[H.length - 1].dia).getMonth()];
    return { dia, tickets: Math.round(t * cambio), n: mismos.length };
  });
}
// lo que hay que comprar para la semana que viene según esa predicción
export function compraSugerida(e, suc) {
  const P = prediccion(e, suc); const tickets = P.reduce((n, d) => n + d.tickets, 0);
  const normal = 150 * sucursalDe(suc).peso; const k = tickets / normal; // días «normales» que equivale la semana
  return insumosAlerta(e, suc).map((x) => {
    const ocupa = x.uso * sucursalDe(suc).peso * k; const camino = e.op.compras.filter((c) => c.suc === suc && c.estado === 'pedida').reduce((n, c) => n + (c.items.find((i) => i.ins === x.id)?.cant || 0), 0);
    const falta = ocupa - x.hay - camino; const paq = falta > 0 ? Math.ceil(falta / x.paquete) : 0;
    return { ...x, ocupa, camino, paq, cant: paq * x.paquete, monto: Math.round(paq * x.paquete * x.costo), prov: proveedorDe(x.id)?.id };
  });
}

// ── comparación entre barras e indicadores del equipo ───────────────────────
export function compararBarras(e, periodo) {
  return SUCURSALES.map((s) => { const f = finanzas(e, periodo, s.id); return { ...s, ...f, ventas: f.v.ventas, tickets: f.v.tickets, promedio: f.v.promedio, delta: f.v.antes ? ((f.v.ventas - f.v.antes) / f.v.antes) * 100 : 0, estrellas: calificacion(e, s.id).prom, bajos: insumosAlerta(e, s.id).filter((i) => i.dias < 1).length }; }).sort((a, b) => b.ventas - a.ventas);
}
export function indicadores(e, emp) {
  const p = empleadoDe(emp); const xs = e.asistencia.filter((a) => a.emp === emp);
  const ret = xs.filter((a) => (a.entrada - (a.prog ?? a.dia + TURNOS[p.turno].entra * HORA)) / MIN > 10).length;
  const tareas = e.op.tareas.filter((t) => t.emp === emp); const listas = e.op.listas.filter((l) => l.emp === emp && l.fin).length;
  return { dias: xs.length, retardos: ret, puntual: xs.length ? Math.round(((xs.length - ret) / xs.length) * 100) : 0, hechas: tareas.filter((t) => t.hecha).length, tareas: tareas.length, listas, ...e.op.propinas[emp], comision: Math.round(e.op.propinas[emp].ventas30 * 0.01), hoy: asistenciaHoy(e, emp) };
}

// ── pasaporte de barras ─────────────────────────────────────────────────────
export const sellosPasaporte = (s) => SUCURSALES.map((x) => ({ ...x, t: s?.pasaporte?.[x.id] || null }));
export const pasaporteCompleto = (s) => !!s && SUCURSALES.every((x) => s.pasaporte?.[x.id]);
// se llama desde cada compra del socio (caja, app o café gratis)
export function sellarPasaporte(e, s, suc) {
  if (!s) return false; s.pasaporte ||= {};
  if (s.pasaporte[suc]) return false;
  s.pasaporte[suc] = ahoraDe(e); const n = SUCURSALES.filter((x) => s.pasaporte[x.id]).length;
  avisarSocio(e, s.id, n === SUCURSALES.length ? `¡Pasaporte completo! Ya visitaste las ${n} barras: ${e.club.premioPasaporte.toLowerCase()} te espera.` : `Nuevo pin: ${sucursalDe(suc).nombre}. Llevas ${n} de ${SUCURSALES.length} barras.`, 'pin');
  return true;
}
export function canjearPasaporte(id) { cambiar((e) => { const s = socioDe(e, id); if (pasaporteCompleto(s) && !s.pasaportePremio) s.pasaportePremio = { t: ahoraDe(e), codigo: `PAS-${s.codigo.slice(3)}` }; }); }
export function visitarBarra(id, suc) { cambiar((e) => { sellarPasaporte(e, socioDe(e, id), suc); }); }

// ── Excel ───────────────────────────────────────────────────────────────────
export function bajarExcel(nombre, filas) {
  const celda = (x) => { let s = String(x ?? ''); if (typeof x !== 'number' && /^[=+\-@\t]/.test(s)) s = `'${s}`; return `"${s.replace(/"/g, '""')}"`; };
  const url = URL.createObjectURL(new Blob([`\ufeff${filas.map((f) => f.map(celda).join(',')).join('\r\n')}`], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = `${nombre}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 2000);
}

// ── simulación: las otras barras contestan solas ────────────────────────────
export function simularOperacion(e) {
  const d = e.op.porDecir; if (d && Date.now() > d.t) { decir(e, d.canal, d.de, d.texto, d.canal === 'equipo' ? { suc: d.suc } : {}); e.op.porDecir = null; }
  const t = ahoraDe(e);
  e.op.traspasos.forEach((x) => {
    const seg = (t - x.pasos[x.pasos.length - 1].t) / 1000;
    if (x.de !== 'upaep' && x.estado === 'pedido' && seg > 8) pasoTraspaso(e, x, colchon(e, x.de, x.ins) >= x.cant ? 'aceptado' : 'rechazado', encargadoDe(x.de).id);
    else if (x.de !== 'upaep' && x.estado === 'aceptado' && seg > 14) pasoTraspaso(e, x, 'camino', encargadoDe(x.de).id);
    else if (x.para !== 'upaep' && x.estado === 'camino' && seg > (x.mio ? 45 : 1500)) pasoTraspaso(e, x, 'recibido', encargadoDe(x.para).id);
  });
}
