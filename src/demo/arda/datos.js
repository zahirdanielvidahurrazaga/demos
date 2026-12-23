import { useSyncExternalStore } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// CASA ARDA — datos de la demo (sin base de datos)
//
// Todo vive en localStorage (`demo_arda_v1`) y las pestañas se sincronizan con
// el evento `storage`: abre Invitación en una pestaña y Anfitrión en otra, y
// el timbre llega al instante. Solo la pestaña líder simula (otros invitados
// que llegan a la puerta, reservas nuevas que entran por la web).
//
// Lo que es REAL del negocio (instagram.com/casa.arda, 15-dic-2026):
//   · Noches de Arte mar–sáb 8 pm a 12 am; los jueves son Noche Neón.
//   · Talleres gastroculturales los sábados 2 a 6 pm, por "capítulos" de una
//     "temporada" (dic-2026 = Temporada 12: Ramen, Casitas de jengibre, Merengue).
//   · Cerrado del 24 de diciembre al 5 de enero (su calendario lo tacha).
//   · "Desde $397". Hoy apartan con el 50% por WhatsApp.
// Lo INVENTADO (confirmar con ellos): precios de cada paquete, cupos, obras de
// cada noche, la dirección (de ejemplo) y los talleres de enero.
// ─────────────────────────────────────────────────────────────────────────────

const CLAVE = 'demo_arda_v5';
const LIDER = 'demo_arda_lider';
const YO = Math.random().toString(36).slice(2);
const DIA = 86400000;

export const NEGOCIO = {
  nombre: 'Casa Arda',
  lema: 'Arte · Cocina · Experiencias',
  zona: 'Cerca de la Estrella',
  // dirección de EJEMPLO: la real solo la tienen ellos
  direccion: 'Calle Lienzo 14, Reserva Territorial Atlixcáyotl',
  piso: 'Piso 4 · terraza',
  lat: 19.0317,
  lng: -98.2358,
  anfitrion: 'Karen',
};

export const EXPERIENCIAS = {
  arte: {
    id: 'arte', nombre: 'Noche de Arte', corto: 'Arte', inicio: 20, fin: 24, cupo: 36,
    frase: 'Pintas una obra distinta cada noche, con cena, vino y la mejor vista de Puebla.',
    foto: '/arda/act-arte.webp',
  },
  neon: {
    id: 'neon', nombre: 'Noche Neón', corto: 'Neón', inicio: 20, fin: 24, cupo: 30,
    frase: 'Apagamos la luz. Pintura fluorescente, luz negra y otra clase de inspiración.',
    foto: '/arda/act-neon.webp',
  },
  taller: {
    id: 'taller', nombre: 'Taller gastrocultural', corto: 'Taller', inicio: 14, fin: 18, cupo: 20,
    frase: 'La cocina como otra forma de crear. Cocinas, aprendes la historia y te lo comes.',
    foto: '/arda/act-taller.webp',
  },
};

export const PAQUETES = {
  lienzo: {
    id: 'lienzo', nombre: 'Lienzo', precio: 397, por: 'persona', para: ['arte', 'neon'],
    incluye: ['Lienzo y caballete', 'Materiales y guía', 'Botana y una bebida'],
  },
  cena: {
    id: 'cena', nombre: 'Lienzo y cena', precio: 597, por: 'persona', para: ['arte', 'neon'],
    incluye: ['Todo lo del Lienzo', 'Cena de tres tiempos', 'Copa de vino o mocktail'],
  },
  cita: {
    id: 'cita', nombre: 'Cita Arda', precio: 1290, por: 'pareja', fijo: 2, para: ['arte', 'neon'],
    incluye: ['Dos lienzos', 'Cena para dos', 'Botella de vino', 'Mesa en la orilla, frente a la Estrella'],
  },
  taller: {
    id: 'taller', nombre: 'Lugar en el taller', precio: 650, por: 'persona', para: ['taller'],
    incluye: ['Ingredientes y estación', 'Receta e historia del platillo', 'Te llevas lo que cocinas', 'Una bebida'],
  },
};
export const EXTRA_NEON = 50; // pintura fluorescente y luz UV, por persona

export const OCASIONES = ['Cita', 'Cumpleaños', 'Amigas', 'Aniversario', 'Solo yo', 'Empresa'];

// obras de ejemplo: "en cada fecha se crean obras distintas"
const OBRAS_ARTE = [
  { nombre: 'Girasol en azul', colores: ['#1F3FB8', '#F2E6CF', '#E9B23A'] },
  { nombre: 'Luna sobre el lago', colores: ['#0E2A3B', '#E7EEF2', '#6C8EA3'] },
  { nombre: 'Noche sobre la Estrella', colores: ['#141A3A', '#F2B65A', '#D14B6A'] },
  { nombre: 'Bosque en otoño', colores: ['#5A2A14', '#D9822B', '#F2D49B'] },
  { nombre: 'Koi', colores: ['#103A3A', '#E3582B', '#F4EEE2'] },
  { nombre: 'Atardecer en Cholula', colores: ['#E36B3A', '#F6C58B', '#3B2A4A'] },
  { nombre: 'Copas y velas', colores: ['#2A0F14', '#B5323F', '#F2C46A'] },
  { nombre: 'Cempasúchil', colores: ['#E88A12', '#5B1F4A', '#F5DDB0'] },
  { nombre: 'Mar de noche', colores: ['#06243B', '#2E7FA8', '#EADFC9'] },
  { nombre: 'Lluvia en el centro', colores: ['#2C3138', '#C9A15A', '#7E8B96'] },
];
const OBRAS_NEON = [
  { nombre: 'Medusas', colores: ['#FF2BD6', '#29F0FF', '#0A0614'] },
  { nombre: 'Galaxia', colores: ['#7A3CFF', '#29F0FF', '#FFE14A'] },
  { nombre: 'Calavera de luz', colores: ['#39FF88', '#FF2BD6', '#0A0614'] },
  { nombre: 'Ondas', colores: ['#29F0FF', '#FF7A1A', '#0A0614'] },
];
// talleres reales de diciembre (Temporada 12) + enero inventado (Temporada 13)
const TALLERES = {
  '2026-12-05': { nombre: 'Ramen oriental', temporada: 12, capitulo: 1 },
  '2026-12-12': { nombre: 'Casitas de jengibre', temporada: 12, capitulo: 2 },
  '2026-12-19': { nombre: 'Merengue navideño', temporada: 12, capitulo: 3 },
  '2027-01-09': { nombre: 'Pasta fresca a mano', temporada: 13, capitulo: 1 },
  '2027-01-16': { nombre: 'Chocolate de metate', temporada: 13, capitulo: 2 },
  '2027-01-23': { nombre: 'Mole poblano', temporada: 13, capitulo: 3 },
  '2027-01-30': { nombre: 'Sushi en casa', temporada: 13, capitulo: 4 },
};
// las obras que ya tienen su pintura: de aquí escoge el dueño al cambiar la de una noche
export const catalogoDe = (tipo) => (tipo === 'neon' ? OBRAS_NEON : tipo === 'arte' ? OBRAS_ARTE
  : [...Object.values(TALLERES), { nombre: 'Pan de muerto' }].map((t) => ({ nombre: t.nombre, colores: ['#7A3A1E', '#E8B04A', '#F3EDE4'] })));
const CERRADO = (iso) => iso >= '2026-12-24' && iso <= '2027-01-05';

const NOMBRES = ['Andrea', 'Diego', 'Valeria', 'Sofía', 'Mariana', 'Fernanda', 'Daniela', 'Luis', 'Emilio', 'Regina', 'Paola', 'Ximena', 'Rodrigo', 'Camila', 'Renata', 'Iván', 'Natalia', 'Jimena', 'Carlos', 'Ana', 'Miguel', 'Lucía', 'Pablo', 'Karla', 'Héctor', 'Alejandra', 'Gabriel', 'Brenda', 'Óscar', 'Itzel'];
const APELLIDOS = ['Torres', 'Hernández', 'Ramírez', 'Cruz', 'Flores', 'Morales', 'Rivera', 'Ortega', 'Castillo', 'Romero', 'Vargas', 'Mendoza', 'Aguilar', 'Rojas', 'Salinas', 'Méndez', 'Lozano', 'Ibarra'];

// ── utilidades ──────────────────────────────────────────────────────────────
function azar(semilla) {
  let s = semilla >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const elegir = (r, arr) => arr[Math.floor(r() * arr.length)];
export const isoDe = (d) => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
export const fechaDe = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
const CODIGO = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const codigo = (r) => Array.from({ length: 4 }, () => CODIGO[Math.floor(r() * CODIGO.length)]).join('');
export const pesos = (n) => `$${Math.round(n || 0).toLocaleString('es-MX')}`;
export const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const fechaLarga = (iso) => { const d = fechaDe(iso); return `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`; };
export const fechaCorta = (iso) => { const d = fechaDe(iso); return `${DIAS[d.getDay()].slice(0, 3)} ${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}`; };
export const horaDe = (t) => new Date(t).toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' });
export const horario = (exp) => { const i = exp.inicio > 12 ? exp.inicio - 12 : exp.inicio; return exp.fin === 24 ? `${i} pm a 12 am` : `${i} a ${exp.fin - 12} pm`; };

// reloj de la demo: "Simular la noche" mueve la hora sin tocar el sistema
export const ahora = () => Date.now() + (estado?.desfase || 0);

// ── calendario ──────────────────────────────────────────────────────────────
function armarNoches(hoy) {
  const noches = [];
  let ia = 0; let ineon = 0;
  for (let k = -35; k <= 60; k += 1) {
    const d = new Date(hoy + k * DIA);
    const iso = isoDe(d);
    const dow = d.getDay();
    if (CERRADO(iso) || dow === 0 || dow === 1) continue;
    if (dow === 6 && TALLERES[iso]) {
      const t = TALLERES[iso];
      noches.push({ id: `${iso}-taller`, fecha: iso, tipo: 'taller', obra: { nombre: t.nombre, colores: ['#7A3A1E', '#E8B04A', '#F3EDE4'] }, temporada: t.temporada, capitulo: t.capitulo, cupo: EXPERIENCIAS.taller.cupo });
    }
    const tipo = dow === 4 ? 'neon' : 'arte';
    const obra = tipo === 'neon' ? OBRAS_NEON[ineon++ % OBRAS_NEON.length] : OBRAS_ARTE[ia++ % OBRAS_ARTE.length];
    noches.push({ id: `${iso}-${tipo}`, fecha: iso, tipo, obra, cupo: EXPERIENCIAS[tipo].cupo });
  }
  return noches;
}

export const precioDe = (paq, tipo, personas) => {
  const p = PAQUETES[paq];
  const base = p.por === 'pareja' ? p.precio : p.precio * personas;
  return base + (tipo === 'neon' ? EXTRA_NEON * personas : 0);
};

function sembrar() {
  const hoy = fechaDe(isoDe(Date.now())).getTime();
  const r = azar(Math.floor(hoy / DIA) * 7919);
  const r2 = azar(Math.floor(hoy / DIA) * 104729); // aparte, para que lo nuevo no mueva lo demás
  const noches = armarNoches(hoy);
  const deHoy = noches.find((n) => n.fecha === isoDe(hoy));
  if (deHoy) deHoy.listo = { lienzo: true, estacion: true }; // lo primero que se acomoda ya está listo
  const reservas = [];
  for (const n of noches) {
    const dias = (fechaDe(n.fecha).getTime() - hoy) / DIA;
    const dow = fechaDe(n.fecha).getDay();
    // los fines llenan; lo lejano todavía no
    let lleno = { 2: 0.45, 3: 0.5, 4: 0.7, 5: 0.92, 6: 0.97 }[dow] || 0.5;
    if (n.tipo === 'taller') lleno = 0.85;
    if (dias > 0) lleno *= Math.max(0.12, 1 - dias / 24);
    let ocupados = 0;
    const meta = Math.round(n.cupo * lleno * (0.85 + r() * 0.2));
    while (ocupados < meta) {
      const paq = n.tipo === 'taller' ? 'taller' : (r() < 0.32 ? 'cita' : r() < 0.55 ? 'cena' : 'lienzo');
      const personas = PAQUETES[paq].fijo || Math.min(n.cupo - ocupados, 1 + Math.floor(r() * r() * 6));
      if (personas <= 0) break;
      const nombre = `${elegir(r, NOMBRES)} ${elegir(r, APELLIDOS)}`;
      const total = precioDe(paq, n.tipo, personas);
      const liquidada = dias < 0 || r() < 0.4 || (dias === 0 && r2() < 0.45);
      const creada = fechaDe(n.fecha).getTime() - (1 + r() * 18) * DIA;
      const llegada = dias < 0 ? { timbre: fechaDe(n.fecha).getTime() + (n.tipo === 'taller' ? 13.8 : 19.8) * 3600000 + r() * 50 * 60000, como: r() < 0.6 ? 'pase' : 'lista' } : null;
      if (llegada) llegada.abierta = llegada.timbre + 8000;
      const id = `R${n.fecha.replace(/-/g, '')}${codigo(r)}`; const cod = `ARDA-${codigo(r)}`;
      const telefono = `222 ${100 + Math.floor(r() * 899)} ${1000 + Math.floor(r() * 8999)}`;
      const ocasion = paq === 'cita' ? 'Cita' : elegir(r, OCASIONES);
      reservas.push({
        id, codigo: cod, nocheId: n.id, paquete: paq, personas,
        nombre, telefono,
        ocasion: personas === 1 && ocasion !== 'Cumpleaños' ? 'Solo yo' : ocasion === 'Cita' && personas !== 2 ? 'Amigas' : ocasion, total, pagado: liquidada ? total : Math.round(total / 2),
        origen: r() < 0.7 ? 'web' : 'whatsapp', creada: creada < Date.now() - 3600000 ? creada : Date.now() - (2 + r() * 20 * 24) * 3600000, llegada,
        ...(r2() < 0.14 ? { alergias: [elegir(r2, ['Sin gluten', 'Vegetariano', 'Mariscos', 'Nueces', 'Sin lácteos'])] } : {}),
      });
      ocupados += personas;
    }
  }
  return {
    v: 8, dia: hoy, desfase: 0, noches, reservas,
    puerta: { modo: 'invitacion', bitacora: [], abierta: 0 },
    caja: [], // lo que cobra el anfitrión en la puerta: { t, reservaId, nocheId, monto, como }
    mias: [], // reservas hechas desde ESTE navegador (la "invitada")
    ...sembrarComunidad(noches, reservas, hoy, r),
  };
}

// ── almacén ─────────────────────────────────────────────────────────────────
let estado = null;
const oyentes = new Set();
function cargar() {
  try {
    const e = JSON.parse(localStorage.getItem(CLAVE) || 'null');
    if (e && e.v === 8 && e.dia === fechaDe(isoDe(Date.now())).getTime()) return e;
  } catch { /* se vuelve a sembrar */ }
  const e = sembrar();
  try { localStorage.removeItem('demo_arda_previo'); localStorage.setItem(CLAVE, JSON.stringify(e)); } catch { /* sin espacio: vive en memoria */ }
  return e;
}
const obtener = () => { if (!estado) estado = cargar(); return estado; };
function guardar(nuevo) {
  estado = nuevo;
  try { localStorage.setItem(CLAVE, JSON.stringify(nuevo)); } catch { /* en memoria */ }
  oyentes.forEach((f) => f());
}
// relee lo último guardado: si otra pestaña escribió y aún no llega su evento `storage`, no se pisa su cambio
function fresco() {
  try { const e = JSON.parse(localStorage.getItem(CLAVE) || 'null'); if (e && e.v === 8 && e.dia === obtener().dia) return e; } catch { /* la de memoria */ }
  return structuredClone(obtener());
}
const cambiar = (fn) => guardar(fn(fresco()));
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (ev) => {
    if (ev.key !== CLAVE || !ev.newValue) return;
    try { estado = JSON.parse(ev.newValue); aplicarPrecios(estado); oyentes.forEach((f) => f()); } catch { /* ignorar */ }
  });
}
// para quien necesita comparar el antes y el después (los avisos de la app)
export const leer = () => obtener();
export const alCambiar = (f) => { oyentes.add(f); return () => oyentes.delete(f); };
export const useArda = () => useSyncExternalStore((f) => { oyentes.add(f); return () => oyentes.delete(f); }, obtener);

export function soyLider() {
  try {
    const l = JSON.parse(localStorage.getItem(LIDER) || 'null');
    if (l && l.id !== YO && Date.now() - l.t < 15000) return false;
    localStorage.setItem(LIDER, JSON.stringify({ id: YO, t: Date.now() }));
  } catch { /* simula sola */ }
  return true;
}
// candado de cobro: dos clics seguidos (antes de que React repinte) no deben cobrar dos veces
let cobrando = false;
export const tomarCandado = () => (cobrando ? false : (cobrando = true));
export const soltarCandado = () => { cobrando = false; };
export function reiniciarDemo() { try { localStorage.removeItem(CLAVE); localStorage.removeItem(CLAVE_PREVIO); } catch { /* nada */ } estado = null; }

// ── consultas ───────────────────────────────────────────────────────────────
export const nochePorId = (e, id) => e.noches.find((n) => n.id === id);
export const reservasDe = (e, nocheId) => e.reservas.filter((x) => x.nocheId === nocheId && !x.cancelada);
export const ocupados = (e, nocheId) => reservasDe(e, nocheId).reduce((s, x) => s + x.personas, 0);
export const libres = (e, n) => (n.cerrada ? 0 : Math.max(0, n.cupo - ocupados(e, n.id) - ofrecidos(e, n.id)));
export const proximas = (e, desde = ahora()) => {
  const hoy = isoDe(desde);
  return e.noches.filter((n) => n.fecha >= hoy && !(n.fecha === hoy && new Date(desde).getHours() >= EXPERIENCIAS[n.tipo].fin - 1));
};
export const reservaPorId = (e, id) => e.reservas.find((x) => x.id === id);
export const nocheDeHoy = (e) => {
  const hoy = isoDe(ahora());
  const h = new Date(ahora()).getHours();
  const de = e.noches.filter((n) => n.fecha === hoy);
  return de.find((n) => h < EXPERIENCIAS[n.tipo].fin && h >= EXPERIENCIAS[n.tipo].inicio - 4) || de.find((n) => n.tipo !== 'taller') || de[0] || null;
};
// ventana en que se recibe gente: 45 min antes y hasta 1 h antes de cerrar
export function ventanaPuerta(n, t = ahora()) {
  const base = fechaDe(n.fecha).getTime();
  const exp = EXPERIENCIAS[n.tipo];
  const abre = base + exp.inicio * 3600000 - 45 * 60000;
  const cierra = base + (exp.fin - 1) * 3600000;
  return { abre, cierra, abierta: t >= abre && t <= cierra, falta: abre - t };
}

// ── acciones ────────────────────────────────────────────────────────────────
export function reservar({ nocheId, paquete, personas, nombre, telefono, correo, ocasion, dedicatoria, alergias, pago, codigos = [] }) {
  const r = azar(Date.now());
  const e = obtener();
  const n = nochePorId(e, nocheId);
  if (!n || libres(e, n) < personas) return null; // se ocupó mientras pagaba
  const total = precioDe(paquete, n.tipo, personas);
  const id = `R${n.fecha.replace(/-/g, '')}${codigo(r)}`;
  const parte = Math.round(total / personas);
  const base = pago === 'total' ? total : pago === 'grupo' ? parte : Math.round(total / 2);
  const nueva = {
    id, codigo: `ARDA-${codigo(r)}`, nocheId, paquete, personas, nombre, telefono, correo, ocasion, dedicatoria, alergias,
    total, pagado: base, origen: 'web', creada: ahora(), llegada: null, mia: true,
    grupo: pago === 'grupo' ? { partes: personas, parte, pagaron: [{ nombre, t: ahora() }] } : undefined,
  };
  cambiar((x) => {
    x.reservas.push(nueva); x.mias.unshift(id);
    // códigos de regalo / saldo: cuentan como pagado
    let resta = base;
    for (const c of codigos) {
      const g = x.regalos.find((y) => y.codigo === c); if (!g || resta <= 0) continue;
      const usa = Math.min(resta, g.monto - g.usado); g.usado += usa; resta -= usa;
    }
    // los puntos salen de lo que se pagó con dinero, no con códigos
    sumarPuntos(x, tel(telefono), `${EXPERIENCIAS[n.tipo].nombre} · ${fechaCorta(n.fecha)}`, Math.max(0, resta), id);
    return x;
  });
  return nueva;
}
// `como` (efectivo, tarjeta, transferencia) solo lo manda el anfitrión: entra a la caja de la puerta
const aCaja = (x, r, monto, como) => { (x.caja ||= []).unshift({ t: ahora(), reservaId: r.id, nocheId: r.nocheId, monto, como }); };
export function liquidar(id, como) {
  cambiar((x) => {
    const r = x.reservas.find((y) => y.id === id); if (!r) return x;
    const resta = r.total - r.pagado; r.pagado = r.total;
    if (como && resta > 0) aCaja(x, r, resta, como);
    if (r.grupo) r.grupo.cubrio = true;
    sumarPuntos(x, tel(r.telefono), 'Liquidaste tu noche', resta, r.id);
    return x;
  });
}
// la invitada toca "Ya llegué": si la puerta está en modo invitación se abre sola
export function tocarTimbre(id) {
  cambiar((x) => {
    const r = x.reservas.find((y) => y.id === id); if (!r) return x;
    const t = ahora();
    r.llegada = { timbre: t, abierta: x.puerta.modo === 'invitacion' ? t + 1200 : null, como: x.puerta.modo === 'invitacion' ? 'invitación' : null };
    if (x.puerta.modo === 'invitacion') { x.puerta.abierta = t + 1200; x.puerta.bitacora.unshift({ t: t + 1200, reservaId: id, como: 'invitación' }); }
    return x;
  });
}
// el anfitrión recibe la mesa: leyendo su pase o desde la lista
export function recibir(id, como = 'pase') {
  cambiar((x) => {
    const r = x.reservas.find((y) => y.id === id); if (!r || r.llegada?.abierta) return x;
    const t = ahora();
    r.llegada = { timbre: t, abierta: t, como };
    x.puerta.bitacora.unshift({ t, reservaId: id, como });
    return x;
  });
}
// llegó sin reserva: se le vende ahí mismo, paga completo y entra
export function venderEnPuerta({ nocheId, paquete, personas, nombre, como }) {
  let id = null;
  cambiar((x) => {
    const n = nochePorId(x, nocheId); if (!n || libres(x, n) < personas) return x;
    const t = ahora(); const r = azar(Date.now()); const total = precioDe(paquete, n.tipo, personas);
    id = `R${n.fecha.replace(/-/g, '')}${codigo(r)}`;
    const nueva = { id, codigo: `ARDA-${codigo(r)}`, nocheId, paquete, personas, nombre, telefono: '', ocasion: '', total, pagado: total, origen: 'puerta', creada: t, llegada: { timbre: t, abierta: t, como: 'puerta' } };
    x.reservas.push(nueva); aCaja(x, nueva, total, como);
    x.puerta.bitacora.unshift({ t, reservaId: id, como: 'puerta' });
    return x;
  });
  return id;
}
// lo que hay que tener listo antes de abrir (Anfitrión → Cocina)
export const marcarListo = (nocheId, que) => cambiar((x) => { const n = nochePorId(x, nocheId); if (n) n.listo = { ...n.listo, [que]: !n.listo?.[que] }; return x; });
// quién va en cada mesa: { reservaId: mesa }. Si no se ha movido nada, se acomodan solas (centro/cuentas.js)
export const acomodarMesas = (nocheId, mesas) => cambiar((x) => { const n = nochePorId(x, nocheId); if (n) n.mesas = mesas; return x; });
export const deshacerLlegada = (id) => cambiar((x) => {
  const r = x.reservas.find((y) => y.id === id); if (r) r.llegada = null;
  x.puerta.bitacora = x.puerta.bitacora.filter((b) => b.reservaId !== id); return x;
});
// lo que manda el lector (el link del QR) o lo que escriben (ARDA-425S, 425s): cuentan los últimos 4
export function leerPase(e, texto) {
  const c = String(texto).toUpperCase().match(/([A-Z0-9]{4})[^A-Z0-9]*$/)?.[1];
  return c ? e.reservas.find((r) => !r.cancelada && r.codigo === `ARDA-${c}`) || null : null;
}
export function editarNoche(id, cambios) {
  cambiar((x) => { const n = x.noches.find((y) => y.id === id); if (n) { Object.assign(n, cambios); if (!n.cerrada && ('cupo' in cambios || 'cerrada' in cambios)) pasarLugar(x, id); } return x; });
}
export function editarPrecio(paq, precio) {
  PAQUETES[paq].precio = precio; // vive en memoria; basta para la demo
  cambiar((x) => { x.precios = { ...(x.precios || {}), [paq]: precio }; return x; });
}
// aplica precios editados guardados
function aplicarPrecios(e) { Object.entries(e?.precios || {}).forEach(([k, v]) => { if (PAQUETES[k]) PAQUETES[k].precio = v; }); }
(() => { try { aplicarPrecios(JSON.parse(localStorage.getItem(CLAVE) || 'null')); } catch { /* nada */ } })();

// "Simular la noche": lleva el reloj a las 7:58 pm de la próxima Noche de Arte/Neón
export function simularNoche() {
  const e = obtener();
  const hoy = isoDe(Date.now());
  const n = e.noches.find((x) => x.fecha >= hoy && x.tipo !== 'taller');
  if (!n) return;
  const objetivo = fechaDe(n.fecha).getTime() + 19 * 3600000 + 58 * 60000;
  cambiar((x) => { regresar(x); x.desfase = objetivo - Date.now(); return x; });
}
export const volverHoraReal = () => cambiar(regresar);

// simulación: otros invitados llegan a la puerta y entran reservas por la web
export function simular() {
  simularComunidad();
  const e = obtener();
  const t = ahora();
  const n = nocheDeHoy(e);
  // la barra: lo tuyo lo sirve alguien si nadie le dio «Listo»; de las otras mesas siempre queda uno por servir
  const nuevos = (e.pedidos || []).filter((p) => p.estado === 'nuevo' && p.nocheId === n?.id); const tuyo = (p) => tel(e.reservas.find((x) => x.id === p.reservaId)?.telefono) === tel(CLIENTE.telefono);
  const sale = nuevos.find((p) => tuyo(p) && t - p.t > 24000) || nuevos.filter((p) => !tuyo(p))[1];
  if (sale) { entregar(sale.id); return; }
  if (n && t > inicioDe(n) + 25 * 60000 && t < inicioDe(n) + 3.4 * 3600000 && (e.pedidos || []).filter((p) => p.nocheId === n.id).length < 14 && Math.random() < 0.34) {
    const dentro = reservasDe(e, n.id).filter((x) => x.llegada?.abierta && tel(x.telefono) !== tel(CLIENTE.telefono));
    const r = dentro[Math.floor(Math.random() * dentro.length)]; const de = CARTA[Math.floor(Math.random() * CARTA.length)];
    if (r) { pedir(r.id, [{ id: de.id, n: de.de === 'barra' ? Math.min(2, r.personas) : 1 }]); return; }
  }
  if (n) {
    const v = ventanaPuerta(n, t);
    if (v.abierta) {
      const pendientes = reservasDe(e, n.id).filter((x) => !x.llegada && !x.mia && tel(x.telefono) !== tel(CLIENTE.telefono)); // quien prueba la demo entra con su propio pase
      if (pendientes.length && Math.random() < 0.55) {
        const r = pendientes[Math.floor(Math.random() * pendientes.length)];
        cambiar((x) => {
          const y = x.reservas.find((z) => z.id === r.id);
          y.llegada = { timbre: t, abierta: t, como: 'pase' };
          x.puerta.bitacora.unshift({ t, reservaId: y.id, como: 'pase' });
          if (y.total > y.pagado && Math.random() < 0.6) { aCaja(x, y, y.total - y.pagado, elegir(Math.random, ['efectivo', 'tarjeta', 'tarjeta', 'transferencia'])); y.pagado = y.total; }
          return x;
        });
        return;
      }
    }
  }
  // tope: con la pestaña abierta horas llegaba a $90k en un día y la gráfica del dueño dejaba de ser creíble
  const deHoy = e.reservas.filter((x) => x.origen === 'web' && !x.mia && isoDe(x.creada) === isoDe(t)).length;
  if (deHoy < 6 && Math.random() < 0.12) {
    const futuras = proximas(e).slice(1, 20).filter((x) => libres(e, x) > 2);
    if (!futuras.length) return;
    const r = azar(t);
    const noche = elegir(r, futuras);
    const paq = noche.tipo === 'taller' ? 'taller' : elegir(r, ['lienzo', 'cena', 'cita', 'cita']);
    const personas = PAQUETES[paq].fijo || 2;
    const total = precioDe(paq, noche.tipo, personas);
    cambiar((x) => {
      x.reservas.push({ id: `R${noche.fecha.replace(/-/g, '')}${codigo(r)}`, codigo: `ARDA-${codigo(r)}`, nocheId: noche.id, paquete: paq, personas, nombre: `${elegir(r, NOMBRES)} ${elegir(r, APELLIDOS)}`, telefono: '222 000 0000', ocasion: paq === 'cita' ? 'Cita' : elegir(r, OCASIONES), total, pagado: Math.round(total / 2), origen: 'web', creada: t, llegada: null, nueva: true });
      return x;
    });
  }
}

// ═════════════════════════════════════════════════════════════════════════════
// COMUNIDAD (v2, 15-dic-2026): cuenta con WhatsApp, puntos y niveles, fotos de
// cada noche (solo las ven los que fueron), colección de obras, lista de espera
// (la lógica de Be Fit: al formarte eliges "apártamelo solo" o "avísame y
// confirmo"; la oferta vence y pasa a la siguiente), grupos que pagan cada quien
// lo suyo, ceder tu lugar, regalos, plan B por lluvia y fiestas privadas.
// ═════════════════════════════════════════════════════════════════════════════

export const tel = (t) => String(t || '').replace(/\D/g, '').slice(-10);
export const CLIENTE = { telefono: '222 555 0142', nombre: 'Andrea Torres', correo: 'andrea@ejemplo.com' };
export const CODIGO_SMS = '482913'; // el que "llega" por WhatsApp en la demo
export const PLAZO_CAMBIOS = 48; // horas antes de la noche para cambiar fecha o pedir saldo
export const OFERTA_MIN = 120; // minutos para confirmar un lugar que se liberó

export const NIVELES = [
  { id: 'chispa', nombre: 'Chispa', desde: 0, mult: 1, beneficios: ['1 punto por cada $10', 'Regalo en tu cumpleaños'] },
  { id: 'flama', nombre: 'Flama', desde: 800, mult: 1.25, beneficios: ['25% más puntos', 'Reservas 3 días antes que todos', 'Regalo en tu cumpleaños'] },
  { id: 'hoguera', nombre: 'Hoguera', desde: 2000, mult: 1.5, beneficios: ['50% más puntos', 'Copa de bienvenida cada noche', 'Mesa en la orilla cuando haya', 'Preventa de cada temporada'] },
];
export const RETOS = [
  { id: 'neon', nombre: 'Prende la luz', texto: 'Ven a una Noche Neón', pts: 150 },
  { id: 'cinco', nombre: 'Cinco obras', texto: 'Junta 5 obras en tu colección', pts: 250, meta: 5 },
  { id: 'temporada', nombre: 'Temporada completa', texto: 'Los capítulos de una temporada de talleres', pts: 300, meta: 3 },
  { id: 'invita', nombre: 'Trae a alguien', texto: 'Alguien nuevo reserva con tu link', pts: 200, meta: 1 },
];
export const CANJES = [
  { id: 'copa', nombre: 'Copa de vino', pts: 250 },
  { id: 'postre', nombre: 'Postre de la casa', pts: 300 },
  { id: 'neon2', nombre: 'Extra Neón gratis para dos', pts: 350 },
  { id: 'lienzo', nombre: 'Lienzo grande 60×80', pts: 600 },
  { id: 'noche', nombre: 'Una noche de Lienzo', pts: 1200, monto: 397 },
];
export const REACCIONES = [['fuego', '🔥'], ['amor', '❤️'], ['risa', '😂'], ['aplauso', '👏']];
export const ALERGIAS = ['Ninguna', 'Vegetariano', 'Vegano', 'Sin gluten', 'Sin lácteos', 'Mariscos', 'Nueces'];
export const REGALOS = [
  { id: 'lienzo', nombre: 'Una noche de Lienzo', monto: 397, para: '1 persona' },
  { id: 'cena', nombre: 'Lienzo y cena para dos', monto: 1194, para: '2 personas' },
  { id: 'cita', nombre: 'Cita Arda', monto: 1290, para: 'pareja' },
  { id: 'taller', nombre: 'Un taller', monto: 650, para: '1 persona' },
];
export const TIPOS_PRIVADA = ['Cumpleaños', 'Empresa', 'Pedida de mano', 'Despedida', 'Aniversario', 'Otro'];

const FOTOS_TIPO = {
  arte: ['act-arte.webp', 'pinta-vino', 'mesa-velas', 'cena-oscura', 'pintando-noche', 'rueda', 'mesa-larga', 'ciudad'],
  neon: ['neon-gente', 'neon-pintura', 'neon-hilos', 'act-neon.webp'],
  taller: ['masa', 'cocina', 'act-taller.webp'],
};
// una que no haya salido ya esa noche (`vistas`); null si ya salieron todas
const fotoAzar = (r, tipo, vistas) => {
  const quedan = FOTOS_TIPO[tipo].map((x) => `/arda/${x.includes('.') ? x : `${x}.jpg`}`).filter((x) => !vistas.has(x));
  return quedan.length ? elegir(r, quedan) : null;
};
const reaccionesAzar = (r, mucho = 1) => ({
  fuego: Math.floor(r() * 14 * mucho), amor: Math.floor(r() * 10 * mucho), risa: Math.floor(r() * 5 * mucho), aplauso: Math.floor(r() * 6 * mucho),
});
const nombreAzar = (r) => `${elegir(r, NOMBRES)} ${elegir(r, APELLIDOS)}`;

// obras de Andrea de antes de este calendario (temporadas pasadas)
const HISTORIA = [
  { dias: 118, tipo: 'arte', obra: OBRAS_ARTE[5], paquete: 'cita', total: 1290 },
  { dias: 84, tipo: 'taller', obra: { nombre: 'Pan de muerto', colores: ['#8A4A1C', '#E9B65C', '#F6E7CF'] }, paquete: 'taller', total: 650, temporada: 11, capitulo: 2 },
  { dias: 63, tipo: 'neon', obra: OBRAS_NEON[1], paquete: 'cita', total: 1390 },
  { dias: 49, tipo: 'arte', obra: OBRAS_ARTE[7], paquete: 'cita', total: 1290 },
];

function sembrarComunidad(noches, reservas, hoy, r) {
  const yo = CLIENTE;
  const t0 = Date.now();
  const historia = HISTORIA.map((h, i) => ({ id: `H${i + 1}`, fecha: isoDe(hoy - h.dias * DIA), tipo: h.tipo, obra: h.obra, paquete: h.paquete, temporada: h.temporada, capitulo: h.capitulo }));
  const movs = [{ t: hoy - 120 * DIA, texto: 'Bienvenida a Casa Arda', pts: 100 }];
  HISTORIA.forEach((h, i) => movs.push({ t: hoy - h.dias * DIA + 23 * 3600000, texto: `${EXPERIENCIAS[h.tipo].nombre} · ${h.obra.nombre}`, pts: Math.floor(h.total / 10), ref: historia[i].id }));
  movs.push({ t: hoy - 62 * DIA, texto: 'Reto: Prende la luz', pts: 150 });
  movs.push({ t: hoy - 48 * DIA, texto: 'Canje: Copa de vino', pts: -250 });

  // sus tres noches de este calendario (ya pasaron)
  const pasadas = noches.filter((n) => fechaDe(n.fecha).getTime() < hoy);
  const suyas = [
    pasadas.filter((n) => n.tipo === 'arte').at(-2),
    pasadas.filter((n) => n.tipo === 'neon').at(-2),
    pasadas.find((n) => n.tipo === 'taller'),
  ].filter(Boolean);
  const fotos = [];
  for (const n of suyas) {
    const paq = n.tipo === 'taller' ? 'taller' : 'cita';
    const personas = paq === 'taller' ? 1 : 2;
    const total = precioDe(paq, n.tipo, personas);
    const base = fechaDe(n.fecha).getTime();
    const llega = base + (EXPERIENCIAS[n.tipo].inicio - 0.2) * 3600000;
    const id = `R${n.fecha.replace(/-/g, '')}${codigo(r)}`;
    reservas.push({ id, codigo: `ARDA-${codigo(r)}`, nocheId: n.id, paquete: paq, personas, nombre: yo.nombre, telefono: yo.telefono, ocasion: paq === 'cita' ? 'Cita' : 'Solo yo', total, pagado: total, origen: 'web', creada: base - 6 * DIA, llegada: { timbre: llega, abierta: llega + 1200, como: 'invitación' } });
    movs.push({ t: base + 23 * 3600000, texto: `${EXPERIENCIAS[n.tipo].nombre} · ${n.obra.nombre}`, pts: Math.floor(total / 10 * 1.25), ref: id });
    // fotos de esa noche: las suben los que fueron
    const cuantas = { arte: 7, neon: 4, taller: 3 }[n.tipo];
    const vistas = new Set();
    for (let k = 0; k < cuantas; k += 1) {
      const src = fotoAzar(r, n.tipo, vistas); vistas.add(src);
      const deYo = k === 1;
      fotos.push({ id: `F${n.id}${k}`, nocheId: n.id, autor: deYo ? yo.nombre : nombreAzar(r), tel: deYo ? tel(yo.telefono) : '', src, t: base + (EXPERIENCIAS[n.tipo].inicio + 0.5 + k * 0.4) * 3600000, r: reaccionesAzar(r, deYo ? 1.6 : 1), yo: [] });
      { const f = fotos[fotos.length - 1]; if (!deYo && r() < 0.4) { f.yo = ['fuego']; f.r.fuego += 1; } }
    }
  }

  // su cumpleaños: en 6 días. Lo celebra con 6 amigas; cada quien paga lo suyo
  const cumple = isoDe(hoy + 6 * DIA);
  const nCumple = noches.find((n) => n.fecha >= cumple && n.tipo === 'arte');
  const grupoId = `R${(nCumple?.fecha || cumple).replace(/-/g, '')}GRUP`;
  if (nCumple) {
    const parte = precioDe('cena', 'arte', 1);
    reservas.push({
      id: grupoId, codigo: `ARDA-${codigo(r)}`, nocheId: nCumple.id, paquete: 'cena', personas: 6, nombre: yo.nombre, telefono: yo.telefono,
      ocasion: 'Cumpleaños', dedicatoria: 'Mis 28 con mis personas favoritas', alergias: ['Sin gluten'], total: parte * 6, pagado: parte * 3, origen: 'web', creada: t0 - 2 * DIA,
      grupo: { partes: 6, parte, pagaron: [{ nombre: yo.nombre, t: t0 - 2 * DIA }, { nombre: 'Fernanda Ruiz', t: t0 - 2 * DIA + 3600000 }, { nombre: 'Majo Ibarra', t: t0 - DIA }] },
      llegada: null,
    });
    movs.push({ t: t0 - 2 * DIA, texto: `Tu parte · ${fechaCorta(nCumple.fecha)}`, pts: Math.floor(parte / 10 * 1.25), ref: grupoId });
  }

  // el sábado está lleno: se liberó un lugar para 2 y le toca a ella confirmar
  const espera = [];
  const sab = noches.find((n) => n.tipo === 'arte' && fechaDe(n.fecha).getDay() === 6 && fechaDe(n.fecha).getTime() > hoy && n.id !== nCumple?.id);
  if (sab) {
    let lleno = reservas.filter((x) => x.nocheId === sab.id).reduce((s, x) => s + x.personas, 0);
    while (lleno < sab.cupo - 2) {
      const personas = Math.min(2, sab.cupo - 2 - lleno);
      const total = precioDe('lienzo', 'arte', personas);
      reservas.push({ id: `R${sab.fecha.replace(/-/g, '')}${codigo(r)}`, codigo: `ARDA-${codigo(r)}`, nocheId: sab.id, paquete: 'lienzo', personas, nombre: nombreAzar(r), telefono: '222 000 0000', ocasion: elegir(r, OCASIONES), total, pagado: Math.round(total / 2), origen: 'web', creada: t0 - 3 * DIA, llegada: null });
      lleno += personas;
    }
    espera.push({ id: 'E1', nocheId: sab.id, paquete: 'cena', personas: 2, nombre: yo.nombre, telefono: yo.telefono, auto: false, estado: 'oferta', ofertaVence: t0 + 96 * 60000, creada: t0 - 3 * DIA });
    espera.push({ id: 'E2', nocheId: sab.id, paquete: 'lienzo', personas: 2, nombre: nombreAzar(r), telefono: '222 000 0000', auto: true, estado: 'espera', creada: t0 - 2 * DIA });
    espera.push({ id: 'E3', nocheId: sab.id, paquete: 'cita', personas: 2, nombre: nombreAzar(r), telefono: '222 000 0000', auto: false, estado: 'espera', creada: t0 - DIA });
  }

  const regalos = [];
  for (let k = 0; k < 9; k += 1) {
    const g = elegir(r, REGALOS);
    regalos.push({ codigo: `REGALO-${codigo(r)}`, tipo: 'regalo', nombre: g.nombre, monto: g.monto, usado: r() < 0.35 ? g.monto : 0, de: nombreAzar(r), para: nombreAzar(r), mensaje: '', creado: t0 - (1 + r() * 30) * DIA });
  }
  // las privadas piden la terraza completa: caen entre semana, en noches sin nadie más, y la ya apartada no se vende
  const sola = (tipo, dias) => {
    const n = noches.find((y) => y.tipo === tipo && y !== nCumple && fechaDe(y.fecha).getTime() >= hoy + dias * DIA && fechaDe(y.fecha).getDay() < 5);
    const otra = n && noches.find((y) => y.tipo === tipo && y.fecha > n.fecha);
    if (otra) reservas.filter((x) => x.nocheId === n.id).forEach((x) => { x.nocheId = otra.id; }); // quien ya la tenía pasa a la que sigue
    return n;
  };
  const suya = sola('arte', 24);
  if (suya) Object.assign(suya, { cerrada: true, privada: 'P3' });
  const privadas = [
    { id: 'P1', nombre: 'Despacho Ríos', telefono: '222 310 2244', tipo: 'Empresa', experiencia: 'arte', personas: 28, fecha: sola('arte', 16)?.fecha || '', cena: true, estimado: 28 * 597, estado: 'nueva', creada: t0 - 5 * 3600000, nota: 'Cena con todo el despacho' },
    { id: 'P2', nombre: 'Valeria Méndez', telefono: '222 908 1177', tipo: 'Cumpleaños', experiencia: 'neon', personas: 18, fecha: sola('neon', 20)?.fecha || '', cena: false, estimado: 18 * 447, estado: 'cotizada', creada: t0 - 2 * DIA, nota: 'Sus 30, quiere Neón' },
    { id: 'P3', nombre: 'Rodrigo Salinas', telefono: '222 441 0090', tipo: 'Pedida de mano', experiencia: 'arte', personas: 2, fecha: suya?.fecha || '', cena: true, estimado: 9500, estado: 'apartada', creada: t0 - 6 * DIA, aparto: t0 - 5 * DIA, nota: 'Toda la terraza para dos, que ella no sepa' },
  ];

  return {
    sesion: null,
    cuentas: { [tel(yo.telefono)]: { telefono: yo.telefono, nombre: yo.nombre, correo: yo.correo, cumple, movs, historia, obras: {}, retos: { neon: true } } },
    fotos, espera, regalos, privadas, avisos: [],
  };
}

// ── consultas de la comunidad ───────────────────────────────────────────────
export const ofrecidos = (e, nocheId) => (e.espera || []).filter((x) => x.nocheId === nocheId && x.estado === 'oferta' && x.ofertaVence > ahora()).reduce((s, x) => s + x.personas, 0);
export const cuentaDe = (e) => (e.sesion && e.cuentas?.[e.sesion]) || null;
export const misReservas = (e, t = e.sesion) => (t ? e.reservas.filter((x) => !x.cancelada && tel(x.telefono) === t) : []);
export const misEsperas = (e, t = e.sesion) => (t ? (e.espera || []).filter((x) => tel(x.telefono) === t && ['espera', 'oferta'].includes(x.estado)) : []);
export const posicionEspera = (e, x) => (e.espera || []).filter((y) => y.nocheId === x.nocheId && ['espera', 'oferta'].includes(y.estado) && y.creada <= x.creada).length;
export const esperaDe = (e, nocheId) => (e.espera || []).filter((x) => x.nocheId === nocheId && ['espera', 'oferta'].includes(x.estado)).sort((a, b) => a.creada - b.creada);
export const inicioDe = (n) => fechaDe(n.fecha).getTime() + EXPERIENCIAS[n.tipo].inicio * 3600000;
export const yaPaso = (n, t = ahora()) => fechaDe(n.fecha).getTime() + EXPERIENCIAS[n.tipo].fin * 3600000 < t;
export const puedeCambiar = (n, t = ahora()) => inicioDe(n) - t > PLAZO_CAMBIOS * 3600000;

export function nivelDe(ganados) {
  let nivel = NIVELES[0];
  for (const x of NIVELES) if (ganados >= x.desde) nivel = x;
  const sig = NIVELES[NIVELES.indexOf(nivel) + 1] || null;
  return { nivel, sig, avance: sig ? (ganados - nivel.desde) / (sig.desde - nivel.desde) : 1 };
}
export function puntosDe(c) {
  if (!c) return { ganados: 0, saldo: 0, ...nivelDe(0) };
  const ganados = c.movs.filter((m) => m.pts > 0).reduce((s, m) => s + m.pts, 0);
  const saldo = c.movs.reduce((s, m) => s + m.pts, 0);
  return { ganados, saldo, ...nivelDe(ganados) };
}
// las obras de una persona: las de temporadas pasadas + cada noche a la que vino
export function obrasDe(e, c) {
  if (!c) return [];
  const t = tel(c.telefono);
  const deNoches = misReservas(e, t)
    .map((x) => ({ x, n: nochePorId(e, x.nocheId) }))
    .filter(({ n }) => n && yaPaso(n))
    .map(({ x, n }) => ({ id: n.id, fecha: n.fecha, tipo: n.tipo, obra: n.obra, temporada: n.temporada, capitulo: n.capitulo, reservaId: x.id }));
  return [...c.historia, ...deNoches].map((o) => ({ ...o, foto: c.obras?.[o.id] || null })).sort((a, b) => b.fecha.localeCompare(a.fecha));
}
export const fotosDe = (e, nocheId, conOcultas = false) => (e.fotos || []).filter((f) => f.nocheId === nocheId && (conOcultas || !f.oculta)).sort((a, b) => a.t - b.t);
// solo ven las fotos los que fueron (o tienen lugar esa noche)
export const puedeVerFotos = (e, nocheId, t = e.sesion) => misReservas(e, t).some((x) => x.nocheId === nocheId);
export const fotosAbiertas = (n, t = ahora()) => t >= inicioDe(n) - 45 * 60000;
export function codigosDe(e, t = e.sesion) {
  return (e.regalos || []).filter((g) => g.dueno === t && g.monto - g.usado > 0);
}
export const buscarCodigo = (e, cod) => (e.regalos || []).find((g) => g.codigo === String(cod || '').trim().toUpperCase() && g.monto - g.usado > 0) || null;

// ── acciones de la comunidad ────────────────────────────────────────────────
function sumarPuntos(x, t, texto, monto, ref) {
  const c = x.cuentas?.[t]; if (!c || !monto) return;
  const { nivel } = nivelDe(c.movs.filter((m) => m.pts > 0).reduce((s, m) => s + m.pts, 0));
  c.movs.push({ t: ahora(), texto, pts: Math.floor(monto / 10 * nivel.mult), ref });
}
export function entrar(telefono, extra = {}) {
  const t = tel(telefono);
  cambiar((x) => {
    if (!x.cuentas[t]) {
      x.cuentas[t] = { telefono, nombre: extra.nombre || 'Invitada', correo: extra.correo || '', cumple: extra.cumple || '', movs: [{ t: ahora(), texto: 'Bienvenida a Casa Arda', pts: 100 }], historia: [], obras: {}, retos: {} };
    }
    x.sesion = t;
    return x;
  });
}
export const existeCuenta = (telefono) => !!obtener().cuentas?.[tel(telefono)];
export const salir = () => cambiar((x) => { x.sesion = null; return x; });

export function subirFoto(nocheId, src) {
  cambiar((x) => {
    const c = x.cuentas[x.sesion];
    x.fotos.push({ id: `F${Date.now()}`, nocheId, autor: c?.nombre || 'Invitada', tel: x.sesion, src, t: ahora(), r: { fuego: 0, amor: 0, risa: 0, aplauso: 0 }, yo: [], nueva: true });
    return x;
  });
}
export const borrarFoto = (id) => cambiar((x) => { x.fotos = x.fotos.filter((f) => f.id !== id); return x; });
export const ocultarFoto = (id, oculta = true) => cambiar((x) => { const f = x.fotos.find((y) => y.id === id); if (f) f.oculta = oculta; return x; });
export function reaccionar(id, tipo) {
  cambiar((x) => {
    const f = x.fotos.find((y) => y.id === id); if (!f) return x;
    if (f.yo.includes(tipo)) { f.yo = f.yo.filter((y) => y !== tipo); f.r[tipo] = Math.max(0, f.r[tipo] - 1); } else { f.yo.push(tipo); f.r[tipo] += 1; }
    return x;
  });
}
export function subirObra(obraId, src) {
  cambiar((x) => {
    const c = x.cuentas[x.sesion]; if (!c) return x;
    const nueva = !c.obras[obraId];
    c.obras[obraId] = src;
    if (nueva) c.movs.push({ t: ahora(), texto: 'Subiste la foto de tu obra', pts: 20 });
    return x;
  });
}
export function canjear(id) {
  const cj = CANJES.find((y) => y.id === id);
  let cupon = null;
  cambiar((x) => {
    const c = x.cuentas[x.sesion]; if (!c) return x;
    if (c.movs.reduce((s, m) => s + m.pts, 0) < cj.pts) return x;
    c.movs.push({ t: ahora(), texto: `Canje: ${cj.nombre}`, pts: -cj.pts });
    cupon = { codigo: `ARDA-PTS-${codigo(azar(Date.now()))}`, tipo: cj.monto ? 'saldo' : 'cupon', nombre: cj.nombre, monto: cj.monto || 0, usado: 0, dueno: x.sesion, creado: ahora() };
    if (cj.monto) x.regalos.push(cupon);
    c.cupones = [...(c.cupones || []), cupon];
    return x;
  });
  return cupon;
}

// lista de espera (de Be Fit): no se cobra al formarte
export function entrarEspera({ nocheId, paquete, personas, nombre, telefono, auto }) {
  const id = `E${Date.now()}`;
  cambiar((x) => { x.espera.push({ id, nocheId, paquete, personas, nombre, telefono, auto: !!auto, estado: 'espera', creada: ahora() }); return x; });
  return id;
}
export const salirEspera = (id) => cambiar((x) => { const y = x.espera.find((z) => z.id === id); if (y) y.estado = 'salio'; pasarLugar(x, y?.nocheId); return x; });
export const cambiarAuto = (id, auto) => cambiar((x) => { const y = x.espera.find((z) => z.id === id); if (y) y.auto = auto; return x; });
function confirmarEspera(x, y) {
  const n = x.noches.find((m) => m.id === y.nocheId);
  const total = precioDe(y.paquete, n.tipo, PAQUETES[y.paquete].fijo || y.personas);
  const id = `R${n.fecha.replace(/-/g, '')}${codigo(azar(Date.now()))}`;
  x.reservas.push({ id, codigo: `ARDA-${codigo(azar(Date.now() + 7))}`, nocheId: n.id, paquete: y.paquete, personas: y.personas, nombre: y.nombre, telefono: y.telefono, ocasion: 'Cita', total, pagado: Math.round(total / 2), origen: 'espera', creada: ahora(), llegada: null, deEspera: true });
  y.estado = 'confirmada'; y.reservaId = id;
  sumarPuntos(x, tel(y.telefono), `Lugar de la lista · ${fechaCorta(n.fecha)}`, Math.round(total / 2), id);
  return id;
}
// se liberó un lugar: el primero que quepa lo toma (si eligió automático) o recibe la oferta
function pasarLugar(x, nocheId) {
  if (!nocheId) return;
  const n = x.noches.find((m) => m.id === nocheId);
  const usados = x.reservas.filter((r) => r.nocheId === nocheId && !r.cancelada).reduce((s, r) => s + r.personas, 0);
  const ofrec = x.espera.filter((y) => y.nocheId === nocheId && y.estado === 'oferta' && y.ofertaVence > ahora()).reduce((s, y) => s + y.personas, 0);
  let libre = n.cupo - usados - ofrec;
  for (const y of x.espera.filter((z) => z.nocheId === nocheId && z.estado === 'espera').sort((a, b) => a.creada - b.creada)) {
    if (y.personas > libre) continue;
    if (y.auto) confirmarEspera(x, y); else { y.estado = 'oferta'; y.ofertaVence = ahora() + OFERTA_MIN * 60000; }
    libre -= y.personas;
  }
}
export function aceptarOferta(id) {
  let resId = null;
  cambiar((x) => { const y = x.espera.find((z) => z.id === id); if (y && y.estado === 'oferta' && y.ofertaVence > ahora()) resId = confirmarEspera(x, y); return x; });
  return resId;
}
export const declinarOferta = (id) => cambiar((x) => { const y = x.espera.find((z) => z.id === id); if (y) { y.estado = 'cedio'; pasarLugar(x, y.nocheId); } return x; });

// cambios: hasta 48 h antes se cambia de fecha o se pide saldo a favor; después, se cede
export function cambiarFecha(resId, nocheId) {
  cambiar((x) => {
    const r = x.reservas.find((y) => y.id === resId); if (!r) return x;
    const antes = r.nocheId; r.nocheId = nocheId; r.cambio = { de: antes, t: ahora() }; r.lluvia = false;
    pasarLugar(x, antes);
    return x;
  });
}
export function saldoAFavor(resId) {
  let cod = null;
  cambiar((x) => {
    const r = x.reservas.find((y) => y.id === resId); if (!r) return x;
    r.cancelada = true;
    cod = { codigo: `SALDO-${codigo(azar(Date.now()))}`, tipo: 'saldo', nombre: 'Saldo a favor', monto: r.pagado, usado: 0, dueno: tel(r.telefono), creado: ahora() };
    x.regalos.push(cod);
    pasarLugar(x, r.nocheId);
    return x;
  });
  return cod;
}
export function cederLugar(resId, { nombre, telefono }) {
  cambiar((x) => {
    const r = x.reservas.find((y) => y.id === resId); if (!r) return x;
    r.cedida = { de: r.nombre, deTel: tel(r.telefono), t: ahora() };
    r.nombre = nombre; r.telefono = telefono; r.dedicatoria = ''; r.codigo = `ARDA-${codigo(azar(Date.now()))}`;
    return x;
  });
}
export const cedidasPor = (e, t = e.sesion) => e.reservas.filter((x) => x.cedida?.deTel === t);
// grupo: el que organiza paga su parte; los demás con su link
export function pagarParte(resId, nombre) {
  cambiar((x) => {
    const r = x.reservas.find((y) => y.id === resId); if (!r?.grupo || r.grupo.pagaron.length >= r.grupo.partes) return x;
    r.grupo.pagaron.push({ nombre, t: ahora() });
    r.pagado = Math.min(r.total, r.pagado + r.grupo.parte);
    return x;
  });
}

export function comprarRegalo({ regalo, monto, de, para, telefono, mensaje, cuando }) {
  const g = REGALOS.find((y) => y.id === regalo);
  const nuevo = { codigo: `REGALO-${codigo(azar(Date.now()))}`, tipo: 'regalo', nombre: g ? g.nombre : `Saldo de ${pesos(monto)}`, monto: g ? g.monto : monto, usado: 0, de, para, telefono, mensaje, cuando, creado: ahora(), mio: true };
  cambiar((x) => { x.regalos.push(nuevo); sumarPuntos(x, x.sesion, `Regalaste ${nuevo.nombre}`, nuevo.monto); return x; });
  return nuevo;
}

export const activarLluvia = (nocheId, si = true) => cambiar((x) => {
  const n = x.noches.find((y) => y.id === nocheId); if (!n) return x;
  n.lluvia = si ? { t: ahora() } : null; n.cerrada = si || !!n.privada; // con plan B ya nadie más reserva esa noche
  x.reservas.filter((r) => r.nocheId === nocheId && !r.cancelada).forEach((r) => { r.lluvia = si; });
  return x;
});

export function solicitarPrivada(d) {
  const id = `P${Date.now()}`;
  cambiar((x) => { x.privadas.unshift({ ...d, id, estado: 'nueva', creada: ahora() }); return x; });
  return id;
}
// la noche que pide una privada (los talleres son de tarde: no estorban)
export const nocheDePrivada = (e, p) => e.noches.find((n) => n.fecha === p.fecha && n.tipo !== 'taller') || null;
// al apartarla, esa noche es suya y deja de venderse; si se cae, vuelve a la venta
export const moverPrivada = (id, estado) => cambiar((x) => {
  const p = x.privadas.find((y) => y.id === id); if (!p) return x;
  p.estado = estado; p.aparto = estado === 'apartada' ? ahora() : null;
  const n = nocheDePrivada(x, p);
  if (n && estado === 'apartada') Object.assign(n, { cerrada: true, privada: id });
  else if (n?.privada === id) Object.assign(n, { cerrada: false, privada: null });
  return x;
});
export function estimarPrivada({ personas, experiencia, cena, fecha }) {
  const base = experiencia === 'taller' ? 650 : PAQUETES[cena ? 'cena' : 'lienzo'].precio + (experiencia === 'neon' ? EXTRA_NEON : 0);
  const dow = fecha ? fechaDe(fecha).getDay() : 5;
  const finde = dow === 5 || dow === 6;
  const gente = Math.max(personas, 12);
  return Math.round(gente * base * (finde ? 1 : 0.9) / 10) * 10;
}

// simulación de la comunidad (solo la pestaña líder)
export function simularComunidad() {
  const e = obtener();
  const t = ahora();
  cambiar((x) => {
    // ofertas que vencieron → a la siguiente
    for (const y of x.espera.filter((z) => z.estado === 'oferta' && z.ofertaVence <= t)) { y.estado = 'vencida'; pasarLugar(x, y.nocheId); }
    // las amigas pagan su parte
    for (const r of x.reservas.filter((z) => z.grupo && !z.grupo.cubrio && z.pagado < z.total && z.grupo.pagaron.length < z.grupo.partes && !z.cancelada)) {
      // siempre queda la última parte para que se vea el "recordarles", salvo a 2 días de la noche
      const n = nochePorId(x, r.nocheId);
      const cerca = n && inicioDe(n) - t < 2 * DIA;
      if (r.grupo.pagaron.length < r.grupo.partes - (cerca ? 0 : 2) && Math.random() < 0.006) {
        const nombre = nombreAzar(azar(t + r.grupo.pagaron.length));
        r.grupo.pagaron.push({ nombre, t }); r.pagado = Math.min(r.total, r.pagado + r.grupo.parte);
      }
    }
    // reaccionan a las fotos de los últimos días
    const recientes = x.fotos.filter((f) => t - f.t < 4 * DIA && !f.oculta);
    if (recientes.length && Math.random() < 0.35) {
      const f = recientes.find((y) => y.tel === x.sesion && Math.random() < 0.6) || recientes[Math.floor(Math.random() * recientes.length)];
      const [k] = REACCIONES[Math.floor(Math.random() * (Math.random() < 0.7 ? 2 : 4))];
      f.r[k] += 1;
    }
    // durante la noche, los invitados suben fotos
    const n = nocheDeHoy(x);
    if (n && ventanaPuerta(n, t).abierta && t > inicioDe(n) && Math.random() < 0.18 && fotosDe(x, n.id).length < 14) {
      const rr = azar(t); const src = fotoAzar(rr, n.tipo, new Set(x.fotos.filter((f) => f.nocheId === n.id).map((f) => f.src)));
      if (src) x.fotos.push({ id: `F${t}`, nocheId: n.id, autor: nombreAzar(rr), tel: '', src, t, r: { fuego: 0, amor: 0, risa: 0, aplauso: 0 }, yo: [] });
    }
    return x;
  });
  return e;
}

// ═════════════════════════════════════════════════════════════════════════════
// LA APP DURANTE LA NOCHE (23-dic-2026): en qué va la noche de cada quien, lo que
// se pide desde la mesa y los cuatro momentos que enseña la demo.
// ═════════════════════════════════════════════════════════════════════════════
const finDe = (n) => fechaDe(n.fecha).getTime() + EXPERIENCIAS[n.tipo].fin * 3600000;

// 'sin' noche · 'lejos' · 'cerca' (ya se puede llegar) · 'adentro' · 'ayer' (terminó hace menos de día y medio)
export function faseDe(e, t = ahora()) {
  const todas = misReservas(e).map((r) => ({ r, n: nochePorId(e, r.nocheId) })).filter(({ n }) => n).sort((a, b) => inicioDe(a.n) - inicioDe(b.n));
  const sigue = todas.find(({ n }) => !yaPaso(n, t)) || null;
  const ayer = todas.filter(({ n }) => yaPaso(n, t) && t - finDe(n) < 1.5 * DIA).at(-1) || null;
  if (sigue?.r.llegada?.abierta) return { fase: 'adentro', ...sigue, todas };
  if (sigue && ventanaPuerta(sigue.n, t).abierta) return { fase: 'cerca', ...sigue, todas };
  if (ayer) return { fase: 'ayer', ...ayer, sigue, todas };
  return sigue ? { fase: 'lejos', ...sigue, todas } : { fase: 'sin', r: null, n: null, todas };
}

// CARTA DE EJEMPLO: falta la de la casa, con sus precios. `canje` = también se puede ir con un cupón de puntos
export const CARTA = [
  { id: 'tinto', nombre: 'Copa de tinto', varios: 'Copas de tinto', nota: 'El de la casa', precio: 140, de: 'barra', canje: 'Copa de vino' },
  { id: 'mocktail', nombre: 'Mocktail de jamaica', varios: 'Mocktails de jamaica', nota: 'Sin alcohol', precio: 110, de: 'barra' },
  { id: 'carajillo', nombre: 'Carajillo', varios: 'Carajillos', nota: 'Para la segunda capa', precio: 160, de: 'barra' },
  { id: 'agua', nombre: 'Agua mineral', varios: 'Aguas minerales', nota: '', precio: 45, de: 'barra' },
  { id: 'tabla', nombre: 'Tabla para compartir', varios: 'Tablas para compartir', nota: 'Quesos, uvas y pan', precio: 320, de: 'cocina' },
  { id: 'postre', nombre: 'Postre de la casa', varios: 'Postres de la casa', nota: 'El de esta noche', precio: 130, de: 'cocina', canje: 'Postre de la casa' },
  // lo de pintar no se cobra: es la razón por la que uno levanta la mano
  { id: 'pincel', nombre: 'Un pincel limpio', precio: 0, de: 'taller' },
  { id: 'agua-pincel', nombre: 'Cambiar el agua', precio: 0, de: 'taller' },
  { id: 'mandil', nombre: 'Otro mandil', precio: 0, de: 'taller' },
  { id: 'guia', nombre: 'Que venga quien guía', precio: 0, de: 'taller' },
];
// «2 copas de tinto, 1 postre de la casa, un pincel limpio»: lo que no se cobra va sin número
export const enPalabras = (cosas, uno = '1 ') => cosas.map(({ id, n, nombre }) => { const de = CARTA.find((x) => x.id === id); return n > 1 ? `${n} ${de?.varios || nombre}` : `${de?.precio ? uno : ''}${nombre}`; }).join(', ').toLowerCase();
export const avisarCocina = (resId, cambios) => cambiar((x) => { const r = x.reservas.find((y) => y.id === resId); if (r) { Object.assign(r, cambios); r.avisada = ahora(); } return x; });
export const marcarWallet = (resId) => cambiar((x) => { const r = x.reservas.find((y) => y.id === resId); if (r) r.wallet = true; return x; });
export const pedidosDe = (e, resId) => (e.pedidos || []).filter((p) => p.reservaId === resId);
export const cuentaDeMesa = (e, resId) => pedidosDe(e, resId).filter((p) => p.total > 0 && !p.pagado);
export const cuponesDe = (c) => (c?.cupones || []).filter((x) => !x.monto && !x.usadoEn);

// `cosas` = [{ id, n, cupon? }]. Cae en Anfitrión → Cocina con su mesa
export function pedir(resId, cosas) {
  let id = null;
  cambiar((x) => {
    const r = x.reservas.find((y) => y.id === resId); if (!r?.llegada?.abierta) return x;
    const c = x.cuentas[tel(r.telefono)];
    const lista = cosas.filter((y) => y.n > 0).map((y) => {
      const de = CARTA.find((z) => z.id === y.id);
      const cupon = y.cupon && c?.cupones?.find((z) => z.codigo === y.cupon && !z.usadoEn);
      if (cupon) cupon.usadoEn = ahora();
      return { id: de.id, nombre: de.nombre, de: de.de, n: y.n, total: de.precio * (y.n - (cupon ? 1 : 0)), puntos: !!cupon };
    });
    if (!lista.length) return x;
    id = `C${Date.now()}`;
    (x.pedidos ||= []).unshift({ id, reservaId: r.id, nocheId: r.nocheId, nombre: r.nombre, cosas: lista, total: lista.reduce((a, y) => a + y.total, 0), t: ahora(), estado: 'nuevo' });
    return x;
  });
  return id;
}
export const entregar = (id) => cambiar((x) => { const p = x.pedidos?.find((y) => y.id === id); if (p) { p.estado = 'va'; p.listo = ahora(); } return x; });
// la cuenta de la mesa se paga desde el teléfono, con propina; o en persona (`como`), en Anfitrión → Caja
export function pagarCuenta(resId, propina = 0, como = '') {
  let pago = 0;
  cambiar((x) => {
    const r = x.reservas.find((y) => y.id === resId); const abiertos = cuentaDeMesa(x, resId); if (!r || !abiertos.length) return x;
    const consumo = abiertos.reduce((a, p) => a + p.total, 0); pago = consumo + propina;
    abiertos.forEach((p) => { p.pagado = ahora(); });
    (x.consumos ||= []).unshift({ t: ahora(), reservaId: r.id, nocheId: r.nocheId, monto: consumo, propina, ...(como && { como }) });
    sumarPuntos(x, tel(r.telefono), 'Lo que pediste en la mesa', consumo, r.id);
    return x;
  });
  return pago;
}

// ── LOS CUATRO MOMENTOS ─────────────────────────────────────────────────────
// La noche de quien tenga la sesión abierta (Andrea si no hay nadie), contada en cuatro: mueve el reloj y deja todo como estaría a
// esa hora. Antes de adelantar guarda lo que había; al regresar, queda intacto.
export const MOMENTOS = ['antes', 'llegar', 'durante', 'despues'];
export const momentoDe = (e) => e.momento?.m || 'antes';
const CLAVE_PREVIO = 'demo_arda_previo';
const SE_GUARDA = ['reservas', 'fotos', 'espera', 'caja', 'puerta', 'cuentas', 'regalos', 'privadas', 'noches', 'pedidos', 'consumos'];
let previo = null;
function recordar(x) {
  previo = structuredClone(Object.fromEntries(SE_GUARDA.map((k) => [k, x[k] ?? []])));
  try { localStorage.setItem(CLAVE_PREVIO, JSON.stringify(previo)); } catch { /* en memoria */ }
}
function regresar(x) {
  if (x.momento) {
    let p = previo;
    try { p = JSON.parse(localStorage.getItem(CLAVE_PREVIO) || 'null') || p; } catch { /* la de memoria */ }
    if (p) Object.assign(x, p);
  }
  previo = null; try { localStorage.removeItem(CLAVE_PREVIO); } catch { /* nada */ }
  x.momento = null; x.desfase = 0;
  return x;
}
const AMIGAS = ['Dani Rojas', 'Vale Ortega', 'Regina Cruz', 'Paola Nava', 'Ximena Gil'];
function ponerFotos(x, n, cuantas, desde, cada) {
  const r = azar(inicioDe(n) + cuantas); const vistas = new Set(fotosDe(x, n.id, true).map((f) => f.src));
  for (let k = vistas.size; k < cuantas; k += 1) {
    const src = fotoAzar(r, n.tipo, vistas); if (!src) return;
    vistas.add(src); const yo = k === 2;
    x.fotos.push({ id: `F${n.id}m${k}`, nocheId: n.id, autor: yo ? x.cuentas?.[x.sesion]?.nombre || CLIENTE.nombre : k % 3 ? AMIGAS[k % AMIGAS.length] : nombreAzar(r), tel: yo ? x.sesion : '', src, t: desde + k * cada, r: reaccionesAzar(r, yo ? 1.4 : 0.8), yo: [] });
  }
}
export function irAMomento(m) {
  let va = MOMENTOS.indexOf(m); let pudo = true;
  cambiar((x) => {
    if (va <= MOMENTOS.indexOf(momentoDe(x))) regresar(x);
    if (va <= 0) return x;
    const quien = x.sesion || tel(CLIENTE.telefono); // quien acaba de apartar en el sitio sigue con SU noche
    const suya = x.momento?.r || x.reservas.filter((r) => !r.cancelada && tel(r.telefono) === quien).map((r) => ({ r, n: nochePorId(x, r.nocheId) }))
      .filter(({ n }) => n && inicioDe(n) > Date.now()).sort((a, b) => inicioDe(a.n) - inicioDe(b.n))[0]?.r.id;
    if (!suya) { va = 0; pudo = false; return x; }
    if (!x.momento) recordar(x);
    x.sesion = quien;
    x.momento = { m, r: suya };
    const r = x.reservas.find((y) => y.id === suya); const n = nochePorId(x, r.nocheId); const ini = inicioDe(n);
    const otras = x.reservas.filter((y) => y.nocheId === n.id && y.id !== r.id && !y.cancelada);
    const entra = (y, t) => { if (!y.llegada?.abierta) { y.llegada = { timbre: t, abierta: t, como: 'pase' }; x.puerta.bitacora.unshift({ t, reservaId: y.id, como: 'pase' }); } };
    // al llegar: las amigas ya pusieron su parte y unos cuantos ya subieron
    for (let k = 0; r.grupo && r.grupo.pagaron.length < r.grupo.partes; k += 1) r.grupo.pagaron.push({ nombre: AMIGAS[k % AMIGAS.length], t: ini - (k + 2) * DIA });
    if (r.grupo) r.pagado = r.total;
    otras.forEach((y, k) => { if (va > 1 || k % 3 === 0) entra(y, ini - (22 - (k % 14)) * 60000); });
    if (va > 1) { // durante: todos sentados, las primeras fotos y dos mesas que ya pidieron
      entra(r, ini - 9 * 60000);
      ponerFotos(x, n, 5, ini + 14 * 60000, 7 * 60000);
      x.pedidos ||= [];
      if (!x.pedidos.some((p) => p.nocheId === n.id)) {
        otras.slice(0, 2).forEach((y, k) => { const c = CARTA[k ? 4 : 2]; const de = k ? 1 : 2; x.pedidos.push({ id: `Cm${k}${n.id}`, reservaId: y.id, nocheId: n.id, nombre: y.nombre, cosas: [{ id: c.id, nombre: c.nombre, de: c.de, n: de, total: c.precio * de }], total: c.precio * de, t: ini + (44 - k * 9) * 60000, estado: k ? 'va' : 'nuevo', listo: k ? ini + 41 * 60000 : undefined }); });
      }
    }
    if (va > 2) { // después: la noche completa en fotos y todo servido
      ponerFotos(x, n, 9, ini + 14 * 60000, 21 * 60000);
      x.pedidos.forEach((p) => { if (p.nocheId === n.id) { p.estado = 'va'; p.listo ||= ini + 120 * 60000; } });
      // dos de los que vinieron despertaron con ganas de la siguiente obra
      const man = fechaDe(n.fecha).getTime() + DIA; const sig = x.noches.filter((y) => y.tipo === n.tipo && !y.cerrada && y.fecha > n.fecha && libres(x, y) > 4).sort((a, b) => (a.fecha < b.fecha ? -1 : 1));
      otras.slice(-2).forEach((y, k) => { const z = sig[k]; const id = `V${k}${n.id}`; if (!z || x.reservas.some((q) => q.id === id)) return; const total = precioDe('cena', z.tipo, 2); x.reservas.push({ id, codigo: `ARDA-${codigo(azar(inicioDe(z) + k))}`, nocheId: z.id, paquete: 'cena', personas: 2, nombre: y.nombre, telefono: y.telefono, ocasion: '', total, pagado: Math.round(total / 2), origen: 'web', creada: man + (k ? 9.6 : 10.4) * 3600000, llegada: null, vuelve: true }); });
    }
    x.desfase = [0, ini - 12 * 60000, ini + 50 * 60000, fechaDe(n.fecha).getTime() + DIA + 11 * 3600000][va] - Date.now();
    return x;
  });
  return pudo;
}

// ── corazones: las fechas guardadas (la app y el calendario del sitio comparten la lista)
const CLAVE_GUARDADAS = 'demo_arda_app_avisame';
const leerGuardadas = () => { try { return localStorage.getItem(CLAVE_GUARDADAS) || '[]'; } catch { return '[]'; } };
const oirGuardadas = (f) => {
  window.addEventListener('storage', f); window.addEventListener('arda-guardadas', f);
  return () => { window.removeEventListener('storage', f); window.removeEventListener('arda-guardadas', f); };
};
const listaDe = (txt) => { try { return JSON.parse(txt); } catch { return []; } };
export function useGuardadas() {
  const ids = listaDe(useSyncExternalStore(oirGuardadas, leerGuardadas));
  const alternar = (id) => {
    const hoy = listaDe(leerGuardadas());
    const sig = hoy.includes(id) ? hoy.filter((x) => x !== id) : [...hoy, id];
    try { localStorage.setItem(CLAVE_GUARDADAS, JSON.stringify(sig)); } catch { /* nada */ }
    window.dispatchEvent(new Event('arda-guardadas'));
  };
  return [ids, alternar];
}

// tamaño de los cuadros en el calendario (lista · medianos · grandes), como en las carpetas de Windows
const CLAVE_TAMANO = 'demo_arda_cal_tamano';
const leerTamano = () => { try { const t = localStorage.getItem(CLAVE_TAMANO); return ['medianos', 'grandes'].includes(t) ? t : 'lista'; } catch { return 'lista'; } };
export function useTamano() {
  const tamano = useSyncExternalStore(oirGuardadas, leerTamano);
  return [tamano, (t) => { try { localStorage.setItem(CLAVE_TAMANO, t); } catch { /* nada */ } window.dispatchEvent(new Event('arda-guardadas')); }];
}
