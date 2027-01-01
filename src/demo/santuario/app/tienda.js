import { cambia, hora, socios } from './almacen';
import { deK, hoyK, masDias } from './dia';
import { conQue } from './membresia';

// LA TIENDA: productos que se recogen en recepción, programas que se abren en la app, cupones y el código para invitar. Lo que se compra en la app baja del inventario, sale en Recepción por entregar y entra al corte del día.
// PRECIOS, EXISTENCIAS Y PEDIDOS INVENTADOS, y el cobro es de prueba. Ojo en producción: Apple deja cobrar con tarjeta lo que se recoge en el gimnasio; los programas digitales, dentro de la app de iPhone, van con la compra de Apple.
export const FOTO = (p) => (p.foto || (p.tipo === 'programa' ? `/santuario/ejercicios/${p.portada}.webp` : `/santuario/tienda/${p.id}.webp`));
// «rapido» = se vende en el mostrador y se entrega en la mano (agua, electrolitos): no sale en la tienda de la app ni queda por entregar
export const TIPOS = [['equipo', 'Equipo'], ['ropa', 'Ropa'], ['programa', 'Programas']]; export const TODOS_TIPOS = [...TIPOS, ['rapido', 'En el mostrador']];
export const PRODUCTOS = [
  { id: 'anillas', tipo: 'equipo', nombre: 'Anillas de madera', precio: 1290, dice: 'El par, con correas de cuatro metros y las medidas marcadas para colgarlas parejas.' },
  { id: 'paralelas', tipo: 'equipo', nombre: 'Paralelas de piso', precio: 980, dice: 'Barra de madera y patas de acero con goma. Para fondos, planche y parada de manos en tu casa.' },
  { id: 'ligas', tipo: 'equipo', nombre: 'Ligas de resistencia', precio: 620, dice: 'Tres ligas: ligera, media y fuerte. Te ayudan en la dominada y sirven para calentar.' },
  { id: 'munequeras', tipo: 'equipo', nombre: 'Muñequeras', precio: 340, dice: 'El par, de algodón con elástico. Dan firmeza en fondos y parada de manos.' },
  { id: 'magnesia', tipo: 'equipo', nombre: 'Magnesia', precio: 190, dice: 'Un frasco líquido y dos bloques. Mejor agarre en la barra y en las anillas.' },
  { id: 'termo', tipo: 'equipo', nombre: 'Termo', precio: 560, dice: 'De acero, 750 ml. Mantiene el agua fría todo el entrenamiento.' },
  { id: 'playera', tipo: 'ropa', nombre: 'Playera', precio: 480, tallas: ['CH', 'M', 'G', 'XG'], dice: 'Algodón pesado, corte recto y el símbolo al frente.' },
  { id: 'toalla', tipo: 'ropa', nombre: 'Toalla', precio: 290, dice: 'De algodón, 50 por 90 centímetros. Para entrenar y para el sauna.' },
  { id: 'agua', tipo: 'rapido', nombre: 'Agua natural', precio: 20, dice: 'Botella de 600 ml.' },
  { id: 'electrolitos', tipo: 'rapido', nombre: 'Electrolitos', precio: 38, dice: 'Lata de 355 ml, sin azúcar.' },
  { id: 'barra', tipo: 'rapido', nombre: 'Barra de proteína', precio: 45, dice: 'De cacao, 60 gramos.' },
  { id: 'p-dominada', tipo: 'programa', portada: 'dominada', nombre: 'Tu primera dominada', precio: 690, semanas: 8, dice: 'Tres días a la semana. Empieza desde cero y termina con la barbilla arriba de la barra.', dias: [['Jalón', ['escapular', 'dominadaLenta', 'remo']], ['Pierna', ['sentadilla', 'zancada', 'femoral']], ['Empuje', ['lagartija', 'fondoSolo', 'hollow']]] },
  { id: 'p-manos', tipo: 'programa', portada: 'manos', nombre: 'Parada de manos', precio: 590, semanas: 6, dice: 'Quince minutos al día. De la pared a sostenerte treinta segundos solo.', dias: [['Línea', ['hollow', 'pike', 'manos']], ['Fuerza', ['pike', 'lagartija', 'plancha']], ['Equilibrio', ['manos', 'hollow']]] },
  { id: 'p-muscle', tipo: 'programa', portada: 'muscle', nombre: 'Primer muscle up', precio: 790, semanas: 10, dice: 'Tres días a la semana. Pide diez dominadas y diez fondos seguidos.', dias: [['Jalón explosivo', ['dominada', 'muscle', 'remo']], ['Empuje', ['fondo', 'fondoSolo', 'pike']], ['Centro', ['frontAhora', 'piernas', 'hollow']]] },
];
export const PROD = Object.fromEntries(PRODUCTOS.map((p) => [p.id, p]));
/** Suma a la lista los productos que agrega Dirección. */
export const juntaProductos = (l = []) => l.forEach((p) => { PROD[p.id] = p; const i = PRODUCTOS.findIndex((x) => x.id === p.id); if (i < 0) PRODUCTOS.push(p); else PRODUCTOS[i] = p; });
const H = (elite, santuario, cancun) => ({ elite, santuario, cancun });
const quienEra = (id, nombre, de) => ({ id, nombre, de });
// ventas de días anteriores, de ejemplo: hace cuántos días, quién y qué
const ANTES = [[5, 'daniel', 'Daniel Robles', 'elite', [['toalla'], ['munequeras']]], [21, 'daniel', 'Daniel Robles', 'elite', [['anillas'], ['magnesia']]], [17, 'camila', 'Camila Duarte', 'santuario', [['termo']]], [8, 'arturo', 'Arturo Leal', 'elite', [['playera', 2, 'G'], ['termo']]], [9, 'bruno', 'Bruno Téllez', 'elite', [['paralelas'], ['magnesia', 2]]], [10, 'noemi', 'Noemí Castro', 'santuario', [['ligas']]], [11, 'lorena', 'Lorena Prado', 'elite', [['toalla'], ['playera', 1, 'CH']]], [12, 'gael', 'Gael Pech', 'cancun', [['magnesia', 2], ['munequeras']]], [13, 'emilio', 'Emilio Cárdenas', 'elite', [['ligas'], ['magnesia']]], [15, 'mateo', 'Mateo Galván', 'santuario', [['anillas'], ['playera', 1, 'M']]], [16, 'regina', 'Regina Solís', 'elite', [['p-muscle'], ['munequeras']]], [18, 'ximena', 'Ximena Robledo', 'cancun', [['playera', 2, 'CH'], ['toalla']]], [19, 'sofia', 'Sofía Barrera', 'elite', [['termo'], ['toalla', 2]]], [20, 'jorge', 'Jorge Ibarra', 'santuario', [['magnesia'], ['toalla']]], [22, 'tomas', 'Tomás Arriaga', 'elite', [['anillas'], ['magnesia', 3]]], [24, 'pablo', 'Pablo Neri', 'santuario', [['p-manos']]], [25, 'rodrigo', 'Rodrigo Peña', 'elite', [['playera', 3, 'M']]], [27, 'paola', 'Paola Quiroz', 'cancun', [['ligas'], ['termo']]]];
const DEL_MOSTRADOR = ['elite', 'santuario', 'cancun'].flatMap((de, d) => [1, 3, 5, 8, 11, 14, 18, 23, 27].map((n, i) => [n, de, i % 3 === 2 ? [['electrolitos', 1 + (d + i) % 2]] : i % 3 ? [['agua', 1 + (i + d) % 3], ['barra']] : [['agua', 2 + (i + d) % 2]]]));
export const PREMIO = 200; // lo que se abona por cada invitado que se inscribe
export const tiendaDeArranque = () => {
  const hoy = hoyK(); const P = (id, n, q, lineas, estado, cupon = null, menos = 0) => { const sub = lineas.reduce((a, l) => a + PROD[l[0]].precio * (l[1] || 1), 0); return { id, k: masDias(hoy, -n), hora: '7:20 p.m.', quien: q, lineas: lineas.map(([p, c = 1, talla]) => ({ id: p, n: c, talla })), sub, cupon, menos, saldo: 0, total: sub - menos, forma: 'Tarjeta', de: 'la app', estado }; };
  return {
    hay: { anillas: H(5, 3, 1), paralelas: H(4, 2, 2), ligas: H(9, 7, 5), munequeras: H(2, 6, 4), magnesia: H(14, 18, 11), termo: H(6, 1, 3), playera: H(12, 16, 7), toalla: H(8, 5, 6), agua: H(34, 48, 29), electrolitos: H(16, 22, 9), barra: H(11, 8, 1) }, nuevos: [], apagados: [],
    pedidos: [P('1046', 0, quienEra('tomas', 'Tomás Arriaga', 'elite'), [['munequeras']], 'listo'), P('1045', 0, quienEra('camila', 'Camila Duarte', 'santuario'), [['playera', 1, 'M'], ['magnesia']], 'listo', 'ENERO15', 72), P('1044', 1, quienEra('sofia', 'Sofía Barrera', 'elite'), [['anillas'], ['ligas']], 'entregado'), P('1043', 2, quienEra('paola', 'Paola Quiroz', 'cancun'), [['termo']], 'entregado'), P('1042', 4, quienEra('valeria', 'Valeria Montes', 'elite'), [['p-manos']], 'entregado', 'PROGRAMA100', 100), P('1041', 6, quienEra('rodrigo', 'Rodrigo Peña', 'elite'), [['paralelas'], ['toalla', 2]], 'entregado'), P('1040', 9, quienEra('hugo', 'Hugo Medina', 'santuario'), [['p-dominada']], 'entregado'), ...[...ANTES].sort((a, b) => a[0] - b[0]).map(([n, id, nombre, de, l], i) => P(String(1039 - i), n, quienEra(id, nombre, de), l, 'entregado')), ...DEL_MOSTRADOR.map(([n, de, l], i) => ({ ...P(`R${210 - i}`, n, { id: 'mostrador', nombre: 'Venta en recepción', de }, l, 'entregado'), hora: '8:05 a.m.', de: 'recepción', forma: i % 3 ? 'Tarjeta' : 'Efectivo' }))].sort((a, b) => (a.k < b.k ? 1 : a.k > b.k ? -1 : 0)),
    // `en` = sucursal donde sirve; `para` = qué descuenta (la tienda, la inscripción, el primer mes o una visita); `desde` y `hasta` lo programan
    cupones: [
      { id: 'SAUNA200', titulo: 'En la visita con sauna y agua fría', tipo: '$', valor: 200, para: 'visita', solo: 'visita-spa', en: 'elite', desde: hoy, hasta: masDias(hoy, 30), usos: 3, tope: 50, activo: true, terminos: 'Válido solo en la visita con sauna y agua fría. Un uso por persona. No se combina con otros descuentos.' },
      { id: 'SININSCRIPCION', titulo: 'Inscripción sin costo', tipo: '%', valor: 100, para: 'inscripcion', en: 'santuario', desde: hoy, hasta: masDias(hoy, 30), usos: 5, tope: 40, activo: true, terminos: 'Para personas que se inscriben por primera vez. El primer mes se paga completo.' },
      { id: 'ENERO15', titulo: 'En ropa', tipo: '%', valor: 15, para: 'ropa', en: 'todas', desde: masDias(hoy, -3), hasta: masDias(hoy, 32), usos: 11, tope: 60, activo: true, terminos: 'Un uso por persona. Se aplica al pagar en la app o en recepción.' },
      { id: 'RACHA10', titulo: 'En toda la tienda', tipo: '%', valor: 10, para: 'todo', en: 'todas', desde: masDias(hoy, -20), hasta: masDias(hoy, 21), usos: 6, tope: null, activo: true, racha: 8, terminos: 'Se obtiene con ocho semanas seguidas de asistencia.' },
      { id: 'PROGRAMA100', titulo: 'En programas', tipo: '$', valor: 100, para: 'programa', en: 'todas', desde: masDias(hoy, -12), hasta: masDias(hoy, 14), usos: 4, tope: 40, activo: true, terminos: 'Un uso por persona, en cualquier programa de la tienda.' },
      { id: 'FEBRERO10', titulo: 'En equipo', tipo: '%', valor: 10, para: 'equipo', en: 'todas', desde: masDias(hoy, 31), hasta: masDias(hoy, 58), usos: 0, tope: 100, activo: true, terminos: 'Un uso por persona.' },
    ],
    invitados: [{ n: 1, por: 'daniel', nombre: 'Marcos Téllez', estado: 'inscrito', k: masDias(hoy, -12) }, { n: 2, por: 'daniel', nombre: 'Inés Rojo', estado: 'vino', k: masDias(hoy, -3) }, { n: 3, por: 'camila', nombre: 'Aldo Rivas', estado: 'inscrito', k: masDias(hoy, -20) }, { n: 4, por: 'paola', nombre: 'Jimena Can', estado: 'inscrito', k: masDias(hoy, -9) }],
    saldo: { daniel: PREMIO, camila: PREMIO, paola: PREMIO }, bolsa: {}, cupon: {}, sigue: 1047,
  };
};

export const cuantos = (lineas) => lineas.reduce((n, l) => n + l.n, 0);
export const sub = (lineas) => lineas.reduce((n, l) => n + PROD[l.id].precio * l.n, 0);
export const bolsaDe = (s, id) => s.tienda.bolsa[id] || [];
export const comprados = (s, id) => s.tienda.pedidos.filter((p) => p.quien.id === id).flatMap((p) => p.lineas).filter((l) => PROD[l.id].tipo === 'programa').map((l) => l.id);
export const porEntregar = (s, id) => s.tienda.pedidos.filter((p) => p.estado === 'listo' && (!id || p.quien.id === id));
export const nombraLinea = (l) => `${l.n > 1 ? `${l.n} ` : ''}${PROD[l.id].nombre.toLowerCase()}${l.n > 1 && !/s/.test(PROD[l.id].nombre.split(' ')[0].slice(-1)) ? 's' : ''}${l.talla ? `, talla ${l.talla}` : ''}`;
export const nombraTodo = (p) => { const t = p.lineas.map(nombraLinea).join(' y '); return t[0].toUpperCase() + t.slice(1); };
/** El código de cada quien para invitar: su nombre y un número suyo. */
export const codigoDe = (yo) => `${yo.nombre.split(' ')[0].normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase()}${(yo.id.length * 7 + yo.id.charCodeAt(1)) % 90 + 10}`;
const vale = (c, l) => c.para === 'todo' || PROD[l.id].tipo === c.para;
/** Revisa un cupón contra lo que hay en la bolsa: cuánto quita o por qué no pasa. */
export function revisa(s, codigo, lineas, quien) {
  const c = s.tienda.cupones.find((x) => x.id === codigo.trim().toUpperCase()); if (!c) return { mal: 'Ese cupón no existe. Revisa cómo está escrito.' };
  if (!c.activo) return { mal: 'Ese cupón ya no está activo.' }; if (c.desde && c.desde > hoyK()) return { mal: 'Ese cupón todavía no empieza.' }; if (['visita', 'inscripcion', 'plan'].includes(c.para)) return { mal: 'Ese código es para inscripciones y visitas, no para la tienda.' }; if (c.en && c.en !== 'todas' && quien && c.en !== quien.de) return { mal: 'Ese cupón es de otra sucursal.' }; if (c.hasta < hoyK()) return { mal: 'Ese cupón ya venció.' }; if (c.tope && c.usos >= c.tope) return { mal: 'Ese cupón ya se acabó.' };
  if (quien && s.tienda.pedidos.some((p) => p.cupon === c.id && p.quien.id === quien.id)) return { mal: 'Ya usaste ese cupón.' }; if (c.racha && quien && (quien.racha ?? 0) < c.racha) return { mal: `Ese cupón se gana con ${c.racha} semanas seguidas.` };
  const base = sub(lineas.filter((l) => vale(c, l))); if (!base) return { c, mal: `Ese cupón es solo para ${c.para === 'ropa' ? 'ropa' : c.para === 'equipo' ? 'equipo' : 'programas'}.` };
  return { c, menos: c.tipo === '%' ? Math.round((base * c.valor) / 100) : Math.min(base, c.valor) };
}
export const dinero = (c) => (c.tipo === '%' ? `${c.valor}%` : `$${c.valor}`);
export const cuanto = (s, lineas, codigo, quien, conSaldo = true) => { const a = sub(lineas); const r = codigo ? revisa(s, codigo, lineas, quien) : null; const menos = r?.menos || 0; const saldo = conSaldo && quien ? Math.min(s.tienda.saldo[quien.id] || 0, a - menos) : 0; return { sub: a, menos, saldo, total: a - menos - saldo, c: r?.c, mal: r?.mal }; };

export const mete = (id, prod, talla) => cambia((s) => { const b = (s.tienda.bolsa[id] ??= []); const l = b.find((x) => x.id === prod && x.talla === talla); if (l) { if (PROD[prod].tipo !== 'programa') l.n += 1; } else b.push({ id: prod, talla, n: 1 }); });
export const ponCuantos = (id, i, n) => cambia((s) => { const b = s.tienda.bolsa[id]; if (n < 1) b.splice(i, 1); else b[i].n = n; if (!b.length) delete s.tienda.cupon[id]; });
export const ponCupon = (id, codigo) => cambia((s) => { if (codigo) s.tienda.cupon[id] = codigo; else delete s.tienda.cupon[id]; });
/** Se compra: baja del inventario, cuenta el cupón, usa el saldo y entra al corte del día. Devuelve el número del pedido. */
export function compra(quien, lineas, { cupon, conSaldo = true, forma, de = 'la app' }) {
  let id; cambia((s) => {
    const t = s.tienda; const q = cuanto(s, lineas, cupon, quien, conSaldo); id = String(t.sigue); t.sigue += 1; const fisico = lineas.some((l) => !['programa', 'rapido'].includes(PROD[l.id].tipo)); const m = s.membresias[quien.id]; const con = forma || (m?.tarjeta ? 'Tarjeta' : 'Efectivo'); const debe = con === 'En recepción' && q.total > 0;
    t.pedidos.unshift({ id, k: hoyK(), hora: hora(), quien: { id: quien.id, nombre: quien.nombre, de: quien.de }, lineas, sub: q.sub, cupon: q.menos ? q.c.id : null, menos: q.menos, saldo: q.saldo, total: q.total, forma: con, de, estado: fisico && de === 'la app' ? 'listo' : 'entregado', ...(debe && { debe: true }) });
    lineas.forEach((l) => { const h = t.hay[l.id]; if (h) h[quien.de] = Math.max(0, h[quien.de] - l.n); }); if (q.menos) t.cupones.find((c) => c.id === q.c.id).usos += 1; if (q.saldo) t.saldo[quien.id] -= q.saldo; delete t.bolsa[quien.id]; delete t.cupon[quien.id];
    if (q.total && !debe) s.pagos[`t${id}`] = { hora: hora(), k: hoyK(), monto: q.total, forma: con === 'Apple Pay' ? 'Tarjeta' : con, de, q: { nombre: `${quien.nombre}, tienda`, de: quien.de } };
  }); return id;
}
export const conQuePaga = (s, id) => { const m = s.membresias[id]; return m?.tarjeta ? conQue(m.tarjeta) : null; };
/** Se entrega en recepción. Si quedó por pagar, `forma` es cómo lo paga ahí. */
export const entrega = (id, forma) => cambia((s) => { const p = s.tienda.pedidos.find((x) => x.id === id); if (!p) return; p.estado = 'entregado'; if (p.debe) { delete p.debe; p.forma = forma || 'Efectivo'; s.pagos[`t${id}`] = { hora: hora(), k: hoyK(), monto: p.total, forma: p.forma, de: 'recepción', q: { nombre: `${p.quien.nombre}, tienda`, de: p.quien.de } }; } });
/** Lo que se ve en la tienda de la app: sin lo del mostrador ni lo que apagó Dirección. */
export const enTienda = (s) => PRODUCTOS.filter((p) => p.tipo !== 'rapido' && !s.tienda.apagados.includes(p.id));
export const comprasDe = (s, id) => s.tienda.pedidos.filter((p) => p.quien.id === id);
export const surte = (prod, suc, d) => cambia((s) => { const h = s.tienda.hay[prod]; h[suc] = Math.max(0, h[suc] + d); });
export const guardaCupon = (c) => cambia((s) => { const l = s.tienda.cupones; const i = l.findIndex((x) => x.id === c.id); if (i < 0) l.unshift({ usos: 0, activo: true, ...c }); else l[i] = { ...l[i], ...c }; });
/** En qué va un cupón hoy. */
export const comoVaCupon = (c) => { const h = hoyK(); return !c.activo ? ['Apagado', 'gris'] : c.hasta < h ? ['Vencido', 'gris'] : c.desde && c.desde > h ? ['Programado', 'ojo'] : c.tope && c.usos >= c.tope ? ['Se agotó', 'gris'] : ['Activo', 'bien']; };
export const PARA = [['visita', 'Visitas'], ['inscripcion', 'Inscripción'], ['plan', 'Primer mes'], ['todo', 'Toda la tienda'], ['equipo', 'Equipo'], ['ropa', 'Ropa'], ['programa', 'Programas']];
/** Dirección agrega o cambia un producto. Los de origen se cambian guardando su copia en `nuevos`. */
export const guardaProducto = (p, hay) => cambia((s) => { const l = s.tienda.nuevos; const id = p.id || `x${Date.now()}`; const i = l.findIndex((x) => x.id === id); const q = { ...p, id }; if (i < 0) l.push(q); else l[i] = q; if (hay) s.tienda.hay[id] = hay; else s.tienda.hay[id] ??= { elite: 0, santuario: 0, cancun: 0 }; });
export const prendeProducto = (id) => cambia((s) => { const l = s.tienda.apagados; s.tienda.apagados = l.includes(id) ? l.filter((x) => x !== id) : [...l, id]; });
export const prendeCupon = (id) => cambia((s) => { const c = s.tienda.cupones.find((x) => x.id === id); c.activo = !c.activo; });
export const quienInvita = (s, codigo) => socios(s).find((q) => codigoDe(q) === codigo.trim().toUpperCase());
export const llegaInvitado = (por, nombre) => cambia((s) => { s.tienda.invitados.unshift({ n: Date.now(), por, nombre, estado: 'vino', k: hoyK() }); });
/** Se inscribió: a quien lo invitó se le abona en la tienda. */
export const seInscribio = (n) => cambia((s) => { const x = s.tienda.invitados.find((q) => q.n === n); if (!x || x.estado === 'inscrito') return; x.estado = 'inscrito'; s.tienda.saldo[x.por] = (s.tienda.saldo[x.por] || 0) + PREMIO; });
export const vencePronto = (k) => Math.round((deK(k) - deK(hoyK())) / 864e5);
