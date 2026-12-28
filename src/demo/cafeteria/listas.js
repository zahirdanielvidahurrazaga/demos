// ─────────────────────────────────────────────────────────────────────────────
// LISTAS DE LIMPIEZA (26-dic-2026). Cada punto dice de qué numeral sale:
//  · NOM-251-SSA1-2009 «Prácticas de higiene para el proceso de alimentos, bebidas…».
//    VIGENTE (DOF 1-mar-2010; en su revisión del 7-ene-2025 se confirmó sin cambios).
//  · NOM-127-SSA1-2021, tabla 9, para el rango de cloro del agua (0.2 a 1.5 mg/L).
// Sin numeral = costumbre de la barra, la norma no lo pide.
// Los textos de NORMA son un resumen nuestro, no la cita. El detalle se ajusta con ellos.
// ─────────────────────────────────────────────────────────────────────────────

const t = (id, area, texto, norma, valor) => ({ id, area, texto, ...(norma ? { norma } : {}), ...(valor ? { valor } : {}) });
const REFRI = { unidad: '°C', max: 7, ej: 4.2 };

export const LISTAS = {
  apertura: { nombre: 'Limpieza de apertura', corto: 'Apertura', tareas: [
    t('sano', 'Personal', 'Sin tos, fiebre, diarrea ni heridas en las manos', '5.12.1'),
    t('manos', 'Personal', 'Manos lavadas con jabón, hasta el codo', '5.12.4'),
    t('uniforme', 'Personal', 'Mandil limpio, cabello recogido, sin joyas ni esmalte', '7.6.2'),
    t('dinero', 'Personal', 'Guante para cobrar, si también preparas', '7.6.3'),
    t('cosas', 'Personal', 'Bolsas, chamarras y celular fuera de la barra', '5.12.6'),
    t('agua', 'Barra', 'Cloro en el agua de la llave', '5.8.1', { unidad: 'mg/L', min: 0.2, max: 1.5, ej: 0.6 }),
    t('lanzas', 'Barra', 'Purgar los grupos y limpiar las lancetas de vapor', '7.5.1'),
    t('barra', 'Barra', 'Lavar y desinfectar la barra', '7.5.4'),
    t('hielo', 'Barra', 'Hielo tapado, con su propio cucharón', '7.4.7'),
    t('refri', 'Refrigerador', 'Temperatura del refrigerador', '5.5.2', REFRI),
    t('caduca', 'Refrigerador', 'Nada caducado; leches tapadas y con fecha', '5.6.2'),
    t('salon', 'Salón', 'Piso, mesas, sillas y puerta limpios', '7.5.4'),
    t('bano', 'Baño', 'Baño limpio, con agua, jabón, papel y toallas', '5.3.8'),
    t('basura', 'Basura', 'Botes con bolsa nueva y tapa', '5.11.3'),
  ] },
  cambio: { nombre: 'Limpieza de cambio de turno', corto: 'Cambio de turno', tareas: [
    t('entra', 'Personal', 'Quien entra llega sano, limpio y se lava las manos', '5.12.4'),
    t('barra', 'Barra', 'Lavar y desinfectar la barra y los utensilios', '7.5.1'),
    t('lanzas', 'Barra', 'Purgar los grupos y limpiar las lancetas', '7.5.1'),
    t('trapos', 'Barra', 'Trapos limpios, uno para cada cosa', '7.5.10'),
    t('hielo', 'Barra', 'Hielo tapado y cucharón lavado', '7.4.7'),
    t('surtir', 'Barra', 'Dejar surtidos vasos, tapas y leches'),
    t('refri', 'Refrigerador', 'Temperatura del refrigerador', '5.5.2', REFRI),
    t('mesas', 'Salón', 'Mesas limpias y piso sin derrames', '7.5.5'),
    t('bano', 'Baño', 'Baño revisado, limpio y surtido', '5.9.7'),
    t('basura', 'Basura', 'Sacar las bolsas llenas', '5.11.2'),
  ] },
  cierre: { nombre: 'Limpieza de cierre', corto: 'Cierre', tareas: [
    t('retro', 'Barra', 'Retrolavado de los grupos con detergente', '7.5.2'),
    t('porta', 'Barra', 'Desarmar, lavar y desinfectar portafiltros, jarras y licuadora', '7.5.2'),
    t('charola', 'Barra', 'Vaciar y lavar la charola y el desagüe', '5.3.5'),
    t('barra', 'Barra', 'Lavar y desinfectar la barra', '7.5.4'),
    t('trapos', 'Barra', 'Lavar y desinfectar trapos y jergas', '7.5.9'),
    t('apagar', 'Barra', 'Máquina, luces y gas apagados'),
    t('guardar', 'Refrigerador', 'Tapar y ponerle fecha a lo que quedó abierto', '5.6.9'),
    t('refri', 'Refrigerador', 'Temperatura del refrigerador', '5.5.2', REFRI),
    t('mesas', 'Salón', 'Lavar y desinfectar las mesas', '7.5.5'),
    t('pisos', 'Salón', 'Barrer, trapear y acomodar las sillas', '7.5.4'),
    t('bano', 'Baño', 'Lavar y desinfectar el baño', '5.9.7'),
    t('basura', 'Basura', 'Sacar toda la basura y lavar los botes', '5.11.2'),
    t('quimicos', 'Bodega', 'Limpiadores cerrados, con nombre y lejos del café', '5.4.2'),
    t('escobas', 'Bodega', 'Escobas y trapeadores en su lugar', '5.4.6'),
  ] },
  mantenimiento: { nombre: 'Mantenimiento de la semana', corto: 'Mantenimiento', tareas: [
    t('filtro', 'Equipo', 'Revisar el filtro de agua'),
    t('duchas', 'Equipo', 'Desmontar y lavar las duchas de la máquina', '7.5.2'),
    t('muelas', 'Equipo', 'Limpiar las muelas del molino', '5.9.11'),
    t('termo', 'Equipo', 'Termómetro del refrigerador a la vista y funcionando', '5.2.5'),
    t('conden', 'Equipo', 'Refrigerador sin agua estancada ni polvo atrás', '5.2.4'),
    t('coladeras', 'Local', 'Coladeras limpias y con rejilla', '5.3.5'),
    t('tinaco', 'Local', 'Tinaco o cisterna tapado y limpio', '5.3.2'),
    t('paredes', 'Local', 'Paredes, techo y lámparas limpios', '7.5.4'),
    t('plaga', 'Local', 'Sin señales de plaga', '5.10.6'),
    t('extintor', 'Local', 'Extintor a la mano y vigente'),
  ] },
  recepcion: { nombre: 'Recepción de proveedor', corto: 'Recepción', tareas: [
    t('nota', 'Entrega', 'Lo que llegó coincide con la nota'),
    t('empaque', 'Entrega', 'Empaques íntegros, sin fugas ni humedad', '5.6.6'),
    t('temp', 'Entrega', 'Temperatura de lo refrigerado al recibir', '5.6.7', { unidad: '°C', max: 4, ej: 3.4, hacer: ['Se lo regresé al proveedor', 'Recibí solo lo que venía frío'] }),
    t('fecha', 'Entrega', 'Con caducidad vigente, de más de 7 días', '5.6.2'),
    t('orden', 'Almacén', 'Acomodado: lo más viejo al frente', '5.6.9'),
    t('piso', 'Almacén', 'Nada en el piso, todo en anaquel', '5.4.3'),
  ] },
};
export const DIARIAS = ['apertura', 'cambio', 'cierre'];

// qué pide cada numeral, en corto y con nuestras palabras
export const NORMA = {
  '5.2.4': 'Refrigeradores sin agua acumulada.',
  '5.2.5': 'Todo refrigerador lleva termómetro, funcionando y donde se pueda ver.',
  '5.3.2': 'Cisternas y tinacos tapados y protegidos.',
  '5.3.5': 'Desagües con rejilla, sin basura ni agua estancada.',
  '5.3.8': 'Baño con agua, jabón, papel, toallas o secador, bote con tapa y letrero de lavarse las manos.',
  '5.4.2': 'Limpiadores y químicos aparte de los alimentos, cerrados y con nombre.',
  '5.4.3': 'Los insumos van en anaquel o tarima limpia.',
  '5.4.6': 'Escobas, trapeadores y fibras en un lugar específico.',
  '5.5.2': 'El refrigerador se mantiene a 7 °C como máximo.',
  '5.6.2': 'No se usa nada caducado.',
  '5.6.6': 'No se reciben empaques dañados.',
  '5.6.7': 'Lo refrigerado se recibe a 4 °C o menos; si llega más caliente, se rechaza.',
  '5.6.9': 'Insumos identificados: lo primero que entra es lo primero que sale.',
  '5.8.1': 'El agua debe ser potable, con registro diario del cloro residual libre.',
  '5.9.7': 'Baños limpios y desinfectados, sin usarlos de bodega.',
  '5.9.11': 'El equipo se limpia según lo que necesita cada proceso.',
  '5.10.6': 'Sin señales de plaga en las áreas de trabajo.',
  '5.11.2': 'La basura sale cada vez que haga falta y por lo menos una vez al día.',
  '5.11.3': 'Botes identificados y con tapa.',
  '5.12.1': 'Quien tenga tos, fiebre, diarrea, vómito o heridas no prepara bebidas hasta estar bien.',
  '5.12.4': 'Las manos se lavan al empezar, al regresar y cada vez que se ensucien.',
  '5.12.6': 'La ropa y las cosas personales se guardan fuera del área de trabajo.',
  '7.4.7': 'El hielo se sirve solo con cucharón o pinzas, nunca con vidrio ni con las manos.',
  '7.5.1': 'Equipo y utensilios se limpian al final del día o en el cambio de turno, y lo que toca bebidas se desinfecta.',
  '7.5.2': 'Lo que se desarma se desarma, se lava y se desinfecta al terminar la jornada.',
  '7.5.4': 'Barra, mesas, sillas, pisos, paredes y lámparas, limpios y en buen estado.',
  '7.5.5': 'Mesas limpias después de cada servicio y desinfectadas al terminar el día.',
  '7.5.9': 'Trapos y jergas se lavan y desinfectan seguido.',
  '7.5.10': 'Un trapo para cada cosa: barra, superficies, mesas y pisos.',
  '7.6.2': 'Uniforme limpio, cabello recogido, uñas cortas sin esmalte y sin joyas.',
  '7.6.3': 'Quien prepara y también cobra usa guante o protección para no tocar el dinero.',
};
// los mismos numerales por tema, para verlos juntos
export const TEMAS = [
  { nombre: 'Quien atiende', nums: ['5.12.1', '5.12.4', '7.6.2', '7.6.3', '5.12.6'] },
  { nombre: 'Agua y hielo', nums: ['5.8.1', '7.4.7', '5.3.2'] },
  { nombre: 'Refrigerador y caducidad', nums: ['5.5.2', '5.2.5', '5.6.2', '5.2.4'] },
  { nombre: 'Barra y equipo', nums: ['7.5.1', '7.5.2', '7.5.9', '7.5.10', '5.9.11', '5.3.5'] },
  { nombre: 'Salón y baño', nums: ['7.5.4', '7.5.5', '5.3.8', '5.9.7'] },
  { nombre: 'Basura, limpiadores y plagas', nums: ['5.11.2', '5.11.3', '5.4.2', '5.4.6', '5.10.6'] },
  { nombre: 'Lo que llega del proveedor', nums: ['5.6.7', '5.6.6', '5.6.9', '5.4.3'] },
];
export const FUENTES = [
  { nombre: 'NOM-251-SSA1-2009, texto oficial', url: 'https://dof.gob.mx/nota_detalle_popup.php?codigo=5133449' },
  { nombre: 'Estado de la norma, Secretaría de Economía', url: 'https://platiica.economia.gob.mx/normalizacion/nom-251-ssa1-2009/' },
  { nombre: 'NOM-127-SSA1-2021, cloro en el agua', url: 'https://dof.gob.mx/nota_detalle_popup.php?codigo=5650705' },
];

// ── lecturas ────────────────────────────────────────────────────────────────
export const fueraDeRango = (v, x) => x != null && ((v.max != null && x > v.max) || (v.min != null && x < v.min));
export const rangoDe = (v) => (v.min != null ? `Entre ${v.min} y ${v.max} ${v.unidad}` : `Máximo ${v.max} ${v.unidad}`);
export const QUE_HICISTE = {
  '°C': ['Bajé el termostato', 'Cerré bien la puerta', 'Pasé todo al otro refrigerador'],
  'mg/L': ['Usé agua de garrafón', 'Avisé para clorar el tinaco'],
};

// las tareas que sí aplican en esa lista (una entrega sin refrigerados no lleva temperatura)
// una lectura normal, para lo que se siembra
export const lecturaSana = (tipo, id, az) => +(id === 'agua' ? 0.45 + az() * 0.5 : id === 'temp' ? 2.4 + az() * 1.4 : (tipo === 'cambio' ? 4.3 : 3.4) + az() * 1.7).toFixed(1);
export const tareasDe = (l) => LISTAS[l.tipo].tareas.filter((x) => !l.omite?.includes(x.id));
// lo hecho, punto por punto. Las de días pasados se guardan compactas (v = lecturas, no = lo que no se pudo)
// y aquí se abren: así un mes de historia no pesa en el navegador.
export function hechosDe(l) {
  if (l.hechos) return l.hechos;
  const xs = tareasDe(l); const paso = (l.fin - l.inicio) / (xs.length + 1); const h = {};
  xs.forEach((x, i) => { h[x.id] = { t: Math.round(l.inicio + (i + 1) * paso), emp: l.emp, ...(x.valor ? { valor: l.v?.[x.id] ?? x.valor.ej } : {}), ...(l.no?.[x.id] ? { no: l.no[x.id] } : {}), ...(l.accion?.[x.id] ? { accion: l.accion[x.id] } : {}) }; });
  return h;
}
export const conDetalle = (x, h) => !!h && (!!h.no || (!!x.valor && fueraDeRango(x.valor, h.valor)));
export const detallesDe = (l) => { const h = hechosDe(l); return tareasDe(l).filter((x) => conDetalle(x, h[x.id])).map((x) => ({ x, h: h[x.id] })); };
