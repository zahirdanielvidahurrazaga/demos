import { useSyncExternalStore } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// BARISTA COFFEE CLUB — datos de la demo (/cafeteria/barista, 1-dic-2026)
//
// Prospecto REAL: la cafetería del profe de Emprendimiento de Zahir
// (instagram.com/barista_coffee_club). Su modelo: el CLUB ($125, un termo y un
// café gratis cada mañana, precios de socio). Lo que no es público (precio
// exacto por mes, horarios, menú con precios) es INVENTADO y editable.
//
// Igual que Florería, POS y Clínica: SIN base de datos. Todo vive en
// localStorage (`demo_barista_v4`), las pestañas se sincronizan con el evento
// `storage` y solo la pestaña líder simula a los demás clientes. Se vuelve a
// sembrar cada día.
// ─────────────────────────────────────────────────────────────────────────────

export const DIA = 86400000;
export const MIN = 60000;
export function inicioDia(d = 0, base = Date.now()) {
  const f = new Date(base); f.setHours(0, 0, 0, 0); return f.getTime() + d * DIA;
}

export const NEGOCIO = {
  nombre: 'Barista Coffee Club',
  corto: 'Barista',
  lema: 'Café gratis todas las mañanas',
  ig: 'barista_coffee_club',
  fondo: 1000, // fondo de caja con el que abre cada turno
};

export const PALETA = {
  mostaza: '#EDB23B', mostazaHondo: '#D99A1E', teal: '#1E6B67', tealHondo: '#124B48', agua: '#86CFC6',
  naranja: '#E8672C', negro: '#151413', grafito: '#2A2826', hueso: '#F7F2E8', crema: '#FFF9EE', verde: '#1E5A3C',
};

// Los termos que de verdad venden (su IG, 2-dic): tres modelos y sus colores.
//   vaso  = vaso reusable con tapa (menta, negro, blanco con Larry)
//   termo = termo de acero con base metálica (azul marino, negro con BARISTA)
//   jarra = termo de 40 oz con asa (negro con la "U" plateada)
// estampa: 'u' (isotipo), 'larry' o 'barista' (letrero). claro = fondo claro → tinta oscura en UI.
export const MODELOS = [
  { id: 'vaso', nombre: 'Vaso reusable', corto: 'Vaso' },
  { id: 'termo', nombre: 'Termo de acero', corto: 'Termo' },
  { id: 'jarra', nombre: 'Termo 40 oz con asa', corto: '40 oz' },
];
export const TERMOS = [
  { id: 'vaso-menta', modelo: 'vaso', nombre: 'Vaso menta', color: 'Menta', cuerpo: '#A9DCCF', tapa: '#BFE6DC', tinta: '#E58A2E', estampa: 'u', claro: true },
  { id: 'vaso-negro', modelo: 'vaso', nombre: 'Vaso negro', color: 'Negro', cuerpo: '#1C1C1E', tapa: '#232325', tinta: '#D9A066', estampa: 'u' },
  { id: 'vaso-blanco', modelo: 'vaso', nombre: 'Vaso Larry', color: 'Blanco', cuerpo: '#F4F2EC', tapa: '#FBFAF6', tinta: '#F0A13A', estampa: 'larry', claro: true },
  { id: 'termo-marino', modelo: 'termo', nombre: 'Termo marino', color: 'Azul marino', cuerpo: '#22324D', tapa: '#1A1A1C', tinta: '#E9E9EA', estampa: 'u' },
  { id: 'termo-negro', modelo: 'termo', nombre: 'Termo negro', color: 'Negro', cuerpo: '#1C1C1E', tapa: '#1A1A1C', tinta: '#D8B06A', estampa: 'barista' },
  { id: 'jarra-negro', modelo: 'jarra', nombre: '40 oz negro', color: 'Negro', cuerpo: '#1E1E20', tapa: '#C9CBCE', tinta: '#D9DADC', estampa: 'u' },
];
// compatibilidad con estados guardados antes (colores sueltos)
const TERMO_VIEJO = { mostaza: 'vaso-menta', negro: 'jarra-negro', blanco: 'vaso-blanco', marino: 'termo-marino' };
export const termoDe = (id) => TERMOS.find((t) => t.id === (TERMO_VIEJO[id] || id)) || TERMOS[0];
export const termosDe = (modelo) => TERMOS.filter((t) => t.modelo === modelo);

// Coordenadas reales de sus 4 ubicaciones (links de su linktree); la del
// Centro es aproximada ("muy pronto, 2026"). Direcciones/horarios: inventados.
export const SUCURSALES = [
  { id: 'upaep', nombre: 'UPAEP', zona: 'Zona UPAEP · Santiago', abre: 7, cierra: 21, lat: 19.04719, lng: -98.21552, peso: 1.25 },
  { id: 'medicina', nombre: 'Medicina BUAP', zona: 'Plaza Ache · frente a Medicina', abre: 7, cierra: 20, lat: 19.03843, lng: -98.21338, peso: 1.05 },
  { id: 'bravo', nombre: 'Paseo Bravo', zona: 'A media cuadra del Paseo Bravo', abre: 7, cierra: 21, lat: 19.04733, lng: -98.20851, peso: 0.95 },
  { id: 'huexo', nombre: 'Huexotitla', zona: 'Huexotitla · 25 Sur', abre: 7, cierra: 20, lat: 19.02779, lng: -98.20859, peso: 0.8 },
];
export const PROXIMA = { id: 'centro', nombre: 'Centro Histórico', zona: 'Muy pronto · 2026', lat: 19.0433, lng: -98.1982 };
// Modelos 3D del sitio (Historia3D.jsx), de Sketchfab con licencia CC BY 4.0: el sitio los acredita (botón "Créditos 3D" en el pie).
export const CREDITOS_3D = [
  { que: 'Cafetera Sanremo F18 (Coffee Machine)', autor: 'hakangztk', url: 'https://sketchfab.com/3d-models/coffee-machine-03a9521a07184167bb4dbc9c4cf8fbb1' },
  { que: 'Vaso reusable (Coffee Shop Cup)', autor: 'DavidZerba', url: 'https://sketchfab.com/3d-models/coffee-shop-cup-37e6805f2b7a4158a1d61fe75f8e2a33' },
  { que: 'Termo de acero (Cream Travel Tumbler)', autor: 'Jerovdl', url: 'https://sketchfab.com/3d-models/cream-travel-tumbler-crafted-by-jerovdl-d7e0dec9ba384e6181dbbdc6cca74e8e' },
  { que: 'Termo 40 oz con asa (Tumbler 40 oz)', autor: 'JHON_22', url: 'https://sketchfab.com/3d-models/stanley-tumbler-travel-cup-40-oz-735b3bf2277a4c11b2e09272f158cb77' },
];

export const sucursalDe = (id) => SUCURSALES.find((s) => s.id === id) || SUCURSALES[0];

// ── insumos y recetas ───────────────────────────────────────────────────────
// costo = pesos por unidad; uso = lo que se gasta en un día normal en UNA sucursal
export const INSUMOS = {
  cafe: { nombre: 'Café en grano', u: 'g', costo: 0.38, paquete: 1000, uso: 2600 },
  leche: { nombre: 'Leche entera', u: 'ml', costo: 0.026, paquete: 12000, uso: 16000 },
  vegetal: { nombre: 'Leche de avena', u: 'ml', costo: 0.07, paquete: 6000, uso: 2200 },
  matcha: { nombre: 'Matcha', u: 'g', costo: 1.6, paquete: 500, uso: 160 },
  taro: { nombre: 'Polvo de taro', u: 'g', costo: 0.9, paquete: 1000, uso: 380 },
  lavanda: { nombre: 'Jarabe de lavanda', u: 'ml', costo: 0.22, paquete: 1000, uso: 160 },
  jarabe: { nombre: 'Jarabes (vainilla, caramelo…)', u: 'ml', costo: 0.18, paquete: 1000, uso: 420 },
  chocolate: { nombre: 'Chocolate', u: 'g', costo: 0.3, paquete: 1000, uso: 340 },
  fruta: { nombre: 'Bases de fruta', u: 'ml', costo: 0.16, paquete: 2000, uso: 1300 },
  vasoCal: { nombre: 'Vasos calientes', u: 'pz', costo: 2.6, paquete: 500, uso: 95 },
  vasoFrio: { nombre: 'Vasos fríos', u: 'pz', costo: 3.1, paquete: 500, uso: 70 },
};

// Vasos: `v` describe el dibujo (Vaso en marca.jsx): tipo + capas de abajo arriba.
export const CATEGORIAS = [
  { id: 'caliente', nombre: 'Calientes' },
  { id: 'frio', nombre: 'Fríos' },
  { id: 'especial', nombre: 'Especiales' },
  { id: 'refresher', nombre: 'Refreshers' },
];

export const MENU = [
  { id: 'americano', nombre: 'Americano', cat: 'caliente', precio: 42, gratis: true, texto: 'Café de altura de Puebla, tostado medio. El de todas las mañanas.', v: { tipo: 'caliente', capas: ['#3A2417'] }, receta: { cafe: 16, vasoCal: 1 } },
  { id: 'espresso', nombre: 'Espresso doble', cat: 'caliente', precio: 38, texto: 'Dos shots, crema espesa.', v: { tipo: 'taza', capas: ['#2B170D'] }, receta: { cafe: 18, vasoCal: 1 } },
  { id: 'capuchino', nombre: 'Capuchino', cat: 'caliente', precio: 58, leche: true, texto: 'Espresso, leche y mucha espuma.', v: { tipo: 'caliente', capas: ['#6B4329'] }, receta: { cafe: 18, leche: 160, vasoCal: 1 } },
  { id: 'latte', nombre: 'Latte', cat: 'caliente', precio: 58, leche: true, texto: 'Suave, cremoso, para empezar el día.', v: { tipo: 'caliente', capas: ['#8A5C3B'] }, receta: { cafe: 18, leche: 220, vasoCal: 1 } },
  { id: 'mocha', nombre: 'Mocha', cat: 'caliente', precio: 66, leche: true, texto: 'Espresso con chocolate y leche.', v: { tipo: 'caliente', capas: ['#4A2A1A'] }, receta: { cafe: 18, leche: 180, chocolate: 25, vasoCal: 1 } },
  { id: 'chai', nombre: 'Chai latte', cat: 'caliente', precio: 62, leche: true, texto: 'Especias, té negro y leche.', v: { tipo: 'caliente', capas: ['#B9895A'] }, receta: { leche: 220, jarabe: 30, vasoCal: 1 } },
  { id: 'icedlatte', nombre: 'Iced latte', cat: 'frio', precio: 62, leche: true, texto: 'Espresso sobre leche fría y hielo.', v: { tipo: 'frio', capas: ['#F3EBDD', '#A8784F', '#5A3622'], hielo: true }, receta: { cafe: 18, leche: 200, vasoFrio: 1 } },
  { id: 'coldbrew', nombre: 'Cold brew', cat: 'frio', precio: 56, texto: '18 horas en frío. Sin amargor.', v: { tipo: 'frio', capas: ['#3B2213'], hielo: true }, receta: { cafe: 24, vasoFrio: 1 } },
  { id: 'frappemoka', nombre: 'Frappé moka', cat: 'frio', precio: 74, leche: true, texto: 'Frappé de café con chocolate y crema.', v: { tipo: 'frappe', capas: ['#8B5E3C'], crema: '#FFF8EC' }, receta: { cafe: 18, leche: 160, chocolate: 30, vasoFrio: 1 } },
  { id: 'frappefresa', nombre: 'Frappé de fresa', cat: 'frio', precio: 72, leche: true, texto: 'Sin café. Fresa, leche y crema.', v: { tipo: 'frappe', capas: ['#F2A7B8'], crema: '#FFF4F2', jarabe: '#E8475F' }, receta: { leche: 160, fruta: 90, vasoFrio: 1 } },
  { id: 'taro', nombre: 'Taro', cat: 'especial', precio: 72, leche: true, texto: 'Nunca es mal momento para un taro.', v: { tipo: 'frio', capas: ['#C9B6E4', '#B7A0DA'], hielo: true }, receta: { taro: 35, leche: 220, vasoFrio: 1 } },
  { id: 'lavender', nombre: 'Lavender Haze', cat: 'especial', precio: 76, leche: true, texto: 'Matcha, leche y jarabe de lavanda.', v: { tipo: 'frio', capas: ['#D7CBEF', '#B9D58C'], hielo: true }, receta: { matcha: 4, lavanda: 20, leche: 200, vasoFrio: 1 } },
  { id: 'matcha', nombre: 'Matcha latte', cat: 'especial', precio: 68, leche: true, texto: 'Matcha ceremonial batido a mano.', v: { tipo: 'frio', capas: ['#F1EFE2', '#A9C978'], hielo: true }, receta: { matcha: 4, leche: 220, vasoFrio: 1 } },
  { id: 'tonic', nombre: 'Espresso naranja', cat: 'especial', precio: 64, texto: 'Espresso, agua tónica y naranja. Vitamina C.', v: { tipo: 'frio', capas: ['#F4B25B', '#3A2213'], hielo: true }, receta: { cafe: 18, fruta: 60, vasoFrio: 1 } },
  { id: 'mango', nombre: 'Mango & Passionfruit', cat: 'refresher', precio: 62, texto: 'Refresher de mango y maracuyá con perlas.', v: { tipo: 'frio', capas: ['#F6C431', '#F4D84E'], hielo: true, perlas: '#E58A1F' }, receta: { fruta: 120, vasoFrio: 1 } },
  { id: 'hibisco', nombre: 'Fresa & hibisco', cat: 'refresher', precio: 62, texto: 'Fresa, jamaica y limón. Rojo intenso.', v: { tipo: 'frio', capas: ['#C8213F', '#E2405A'], hielo: true }, receta: { fruta: 120, vasoFrio: 1 } },
];
export const itemDe = (id) => MENU.find((m) => m.id === id);
export const BEBIDAS = MENU.filter((m) => m.cat !== 'pan');
export const ESPECIALES_MES = ['lavender', 'taro', 'mango'];

export const MODS = {
  tamano: [{ id: 'chico', nombre: 'Chico 12 oz', extra: 0 }, { id: 'grande', nombre: 'Grande 16 oz', extra: 10 }],
  leche: [{ id: 'entera', nombre: 'Entera', extra: 0 }, { id: 'deslactosada', nombre: 'Deslactosada', extra: 0 }, { id: 'avena', nombre: 'Avena', extra: 12 }, { id: 'almendra', nombre: 'Almendra', extra: 12 }],
  extra: [{ id: 'shot', nombre: 'Shot extra', extra: 14 }, { id: 'vainilla', nombre: 'Vainilla', extra: 10 }, { id: 'caramelo', nombre: 'Caramelo', extra: 10 }, { id: 'avellana', nombre: 'Avellana', extra: 10 }],
};

// ── equipo ──────────────────────────────────────────────────────────────────
// turno m = 6:45–14:45 · t = 13:45–21:00 · e = encargada (8:00–17:00)
export const TURNOS = { m: { nombre: 'Mañana', entra: 6.75, sale: 14.75 }, t: { nombre: 'Tarde', entra: 13.75, sale: 21 }, e: { nombre: 'Encargada', entra: 8, sale: 17 } };
export const EQUIPO = [
  { id: 'e1', nombre: 'Fernanda Ríos', puesto: 'Encargada', suc: 'upaep', turno: 'e', gafete: 'BC-EMP-101', pin: '4821' },
  { id: 'e2', nombre: 'Luis Mora', puesto: 'Barista', suc: 'upaep', turno: 'm', gafete: 'BC-EMP-102' },
  { id: 'e3', nombre: 'Karla Méndez', puesto: 'Barista', suc: 'upaep', turno: 't', gafete: 'BC-EMP-103' },
  { id: 'e4', nombre: 'Ana Paula Cruz', puesto: 'Barista', suc: 'upaep', turno: 'm', gafete: 'BC-EMP-104' },
  { id: 'e5', nombre: 'Jorge Salas', puesto: 'Encargado', suc: 'medicina', turno: 'e', gafete: 'BC-EMP-201', pin: '3307' },
  { id: 'e6', nombre: 'Daniela Ortiz', puesto: 'Barista', suc: 'medicina', turno: 'm', gafete: 'BC-EMP-202' },
  { id: 'e7', nombre: 'Iván Luna', puesto: 'Barista', suc: 'medicina', turno: 't', gafete: 'BC-EMP-203' },
  { id: 'e8', nombre: 'Mariana Téllez', puesto: 'Encargada', suc: 'bravo', turno: 'e', gafete: 'BC-EMP-301', pin: '5190' },
  { id: 'e9', nombre: 'Pablo Reyes', puesto: 'Barista', suc: 'bravo', turno: 'm', gafete: 'BC-EMP-302' },
  { id: 'e10', nombre: 'Sofía Paredes', puesto: 'Barista', suc: 'bravo', turno: 't', gafete: 'BC-EMP-303' },
  { id: 'e11', nombre: 'Héctor Vidal', puesto: 'Encargado', suc: 'huexo', turno: 'e', gafete: 'BC-EMP-401', pin: '6044' },
  { id: 'e12', nombre: 'Brenda Solís', puesto: 'Barista', suc: 'huexo', turno: 'm', gafete: 'BC-EMP-402' },
  { id: 'e13', nombre: 'Óscar Lima', puesto: 'Barista', suc: 'huexo', turno: 't', gafete: 'BC-EMP-403' },
];
export const empleadoDe = (id) => EQUIPO.find((p) => p.id === id);
export const empleadoPorGafete = (g) => EQUIPO.find((p) => p.gafete.toUpperCase() === String(g || '').trim().toUpperCase());
export const encargadoDe = (suc) => EQUIPO.find((p) => p.suc === suc && p.turno === 'e');

// ── EL PASE SE SELLA (propuesta 15-dic-2026) ────────────────────────────────
// Cada mañana que el socio pasa por su americano, su pase lleva un sello (lo
// pone la barra al leer el termo). Los sellos se cuentan por MES y en el camino
// hay 3 premios; el último es el «Larry del mes»: un pin de Larry que cambia
// cada mes (diciembre = con bufanda) para coleccionar los 12. Pensado para que
// el socio venga más días (lo que el café gratis no garantiza) sin regalar dinero.
export const SELLOS = {
  meta: 20,
  premios: [
    { n: 5, corto: 'Shot extra', premio: 'Shot extra o leche vegetal sin costo, una vez' },
    { n: 12, corto: 'Especial', premio: 'Una bebida de especialidad en lugar del americano' },
    { n: 20, corto: 'Larry del mes', premio: 'El pin de Larry de este mes (colecciona los 12)' },
  ],
  larryDelMes: { mes: 'diciembre', bufanda: '#C8342B', texto: 'Larry de invierno, con su bufanda' },
};
export const sellosDe = (s) => Math.min(SELLOS.meta, s?.usos30 || 0);

// ── retos ("bebidas desbloqueadas") ─────────────────────────────────────────
export const RETOS = [
  { id: 'racha', titulo: '10 mañanas seguidas', premio: 'Una semana en tamaño grande', meta: 10 },
  { id: 'probar', titulo: 'Desbloquea 12 bebidas', premio: 'Termo edición Larry', meta: 12 },
  { id: 'especiales', titulo: 'Prueba los 3 especiales del mes', premio: 'Grande sin costo una semana', meta: 3 },
  { id: 'temprano', titulo: '5 cafés antes de las 8:00', premio: 'Shot extra gratis', meta: 5 },
  { id: 'amigo', titulo: 'Invita a un amigo al club', premio: 'Una semana más de club', meta: 1 },
];

// ── utilidades ──────────────────────────────────────────────────────────────
export const dinero = (n) => `$${Math.round(n).toLocaleString('es-MX')}`;
export const dinero2 = (n) => `$${(Math.round(n * 100) / 100).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const horaDe = (t) => new Date(t).toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' });
export const fechaCorta = (t) => new Date(t).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
export const nombreCorto = (n) => String(n || '').split(' ')[0];
export const iniciales = (n) => String(n || '').split(' ').filter(Boolean).slice(0, 2).map((x) => x[0]).join('').toUpperCase();

function azar(semilla) {
  let a = semilla >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const elegir = (r, arr) => arr[Math.floor(r() * arr.length)];
const nuevoId = () => Math.random().toString(36).slice(2, 9);

// curva de clientes por hora (UNA sucursal, día entre semana, tickets por hora)
export const CURVA = { 7: 15, 8: 19, 9: 15, 10: 11, 11: 9, 12: 9, 13: 11, 14: 10, 15: 7, 16: 8, 17: 9, 18: 8, 19: 5, 20: 3 };
const FACTOR_DIA = [0.45, 1, 1.05, 1, 1.05, 0.95, 0.7]; // dom..sáb (zona universitaria)
export const TICKET_PROMEDIO = 78;
export const MARGEN = 0.64; // lo que deja cada peso vendido después de insumos

// ── precios ─────────────────────────────────────────────────────────────────
export const precioDe = (e, id) => (e?.precios?.[id] ?? itemDe(id)?.precio ?? 0);
export const precioSocioDe = (e, id) => Math.round(precioDe(e, id) * (1 - (e?.club?.descuento ?? 0.15)));
export function precioLinea(e, l, socio) {
  if (l.gratis) return 0;
  const base = socio ? precioSocioDe(e, l.id) : precioDe(e, l.id);
  const m = l.mods || {};
  const extra = (MODS.tamano.find((x) => x.id === m.tamano)?.extra || 0)
    + (MODS.leche.find((x) => x.id === m.leche)?.extra || 0)
    + (m.extras || []).reduce((s, x) => s + (MODS.extra.find((y) => y.id === x)?.extra || 0), 0);
  return (base + extra) * (l.cant || 1);
}
export const textoMods = (m = {}) => [
  m.tamano === 'grande' ? 'Grande' : null,
  m.leche && m.leche !== 'entera' ? MODS.leche.find((x) => x.id === m.leche)?.nombre : null,
  ...(m.extras || []).map((x) => MODS.extra.find((y) => y.id === x)?.nombre),
  m.termo ? 'En su termo' : null,
].filter(Boolean).join(' · ');

// ── siembra ─────────────────────────────────────────────────────────────────
const NOMBRES = ['Andrea', 'Sofía', 'Valeria', 'Diego', 'Emilio', 'Mariana', 'Ximena', 'Santiago', 'Regina', 'Fernanda', 'Paula', 'Daniela', 'Camila', 'Renata', 'Luis', 'Jorge', 'Iván', 'Pablo', 'Sebastián', 'Natalia', 'Ana', 'María José', 'Carlos', 'Héctor', 'Montserrat', 'Alejandro', 'Rodrigo', 'Lucía', 'Isabel', 'Andrés', 'Tomás', 'Gabriela', 'Karla', 'Brenda', 'Óscar', 'Miguel', 'Valentina', 'Julia', 'Leonardo', 'Emiliano', 'Frida', 'Bruno', 'Aranza', 'Mauricio', 'Itzel'];
const APELLIDOS = ['Ruiz', 'García', 'Hernández', 'López', 'Martínez', 'Pérez', 'Sánchez', 'Ramírez', 'Flores', 'Torres', 'Morales', 'Vargas', 'Castillo', 'Romero', 'Herrera', 'Medina', 'Aguilar', 'Juárez', 'Domínguez', 'Rosas', 'Cortés', 'Bravo', 'Espinosa', 'Montiel', 'Toxqui', 'Zepeda', 'Cuautle', 'Tlapa'];

function sembrar() {
  const r = azar(Math.floor(inicioDia(0) / DIA) * 7919);
  const hoy = inicioDia(0);
  // De madrugada (antes de abrir) la demo amanece a las 8:30 am simuladas: si no,
  // quien la abra de noche vería todo vacío. El reloj de las pantallas lo marca.
  const real = Date.now();
  const ahora = real < hoy + 7 * 3600000 ? hoy + 8.5 * 3600000 : real;
  const horaAhora = new Date(ahora).getHours();
  const dSemana = new Date(ahora).getDay();

  // socios: ~110 por sucursal. vence = alta + múltiplos de 30 días
  const socios = [];
  let folio = 100;
  SUCURSALES.forEach((s) => {
    const n = Math.round(108 * s.peso);
    for (let i = 0; i < n; i++) {
      folio += 1;
      const nombre = `${elegir(r, NOMBRES)} ${elegir(r, APELLIDOS)}`;
      const antig = Math.floor(r() * 300) + 2; // días desde el alta
      const alta = hoy - antig * DIA;
      const estado = r();
      // 78% activos, 9% por vencer (0–3 días), 13% vencidos hace 1–20 días
      let vence;
      if (estado < 0.78) vence = hoy + (4 + Math.floor(r() * 26)) * DIA;
      else if (estado < 0.87) vence = hoy + Math.floor(r() * 4) * DIA;
      else vence = hoy - (1 + Math.floor(r() * 20)) * DIA;
      const fiel = r();
      const usos30 = vence < hoy ? Math.floor(fiel * 10) : Math.floor(6 + fiel * 18);
      // "en riesgo": activo pero sin venir hace 7+ días
      const ultima = vence >= hoy && r() < 0.14 ? hoy - (7 + Math.floor(r() * 12)) * DIA - 9 * 3600000 : hoy - Math.floor(r() * 4) * DIA - (7 + r() * 4) * 3600000;
      socios.push({
        id: `s${folio}`, nombre, tel: `222 ${100 + Math.floor(r() * 899)} ${1000 + Math.floor(r() * 8999)}`,
        codigo: `BC-${String(folio).padStart(4, '0')}`, termo: elegir(r, TERMOS).id, suc: s.id,
        alta, vence, usos30, ultima, gasto30: Math.round(usos30 * (20 + r() * 60) + r() * 180), hoy: 0, auto: vence >= hoy && r() < 0.55,
        probadas: 2 + Math.floor(r() * 9), temprano: Math.floor(r() * 6), invito: r() < 0.18,
      });
    }
  });

  // las cuentas de prueba
  const andrea = {
    id: 'andrea', nombre: 'Andrea Ruiz', tel: '222 318 4420', correo: 'andrea@demo.mx', codigo: 'BC-0142', termo: 'mostaza', suc: 'upaep',
    alta: hoy - 118 * DIA, vence: hoy + 9 * DIA, usos30: 19, ultima: hoy - DIA + 8.2 * 3600000, gasto30: 640, hoy: 0,
    probadas: ['americano', 'latte', 'icedlatte', 'taro', 'coldbrew', 'mango', 'capuchino'], temprano: 3, invito: false, racha: 6, cuenta: true, auto: true,
  };
  const diego = {
    id: 'diego', nombre: 'Diego Hernández', tel: '222 455 0912', correo: 'diego@demo.mx', codigo: 'BC-0388', termo: 'negro', suc: 'medicina',
    alta: hoy - 63 * DIA, vence: hoy - 3 * DIA, usos30: 11, ultima: hoy - 4 * DIA + 9 * 3600000, gasto30: 210, hoy: 0,
    probadas: ['americano', 'espresso', 'coldbrew'], temprano: 1, invito: false, racha: 0, cuenta: true, auto: false,
  };
  socios.unshift(andrea, diego);

  // historial de Andrea (para su app): 40 días
  const historial = [];
  for (let d = 40; d >= 1; d--) {
    const dia = hoy - d * DIA;
    const ds = new Date(dia).getDay();
    if (ds === 0 || (d > 6 && r() < 0.28)) continue;
    const t = dia + (7.4 + r() * 2.4) * 3600000;
    historial.push({ id: nuevoId(), t, tipo: 'gratis', suc: r() < 0.8 ? 'upaep' : 'bravo', texto: 'Americano en tu termo', total: 0 });
    if (r() < 0.32) {
      const it = elegir(r, ['latte', 'capuchino', 'taro', 'icedlatte', 'mango', 'coldbrew']);
      historial.push({ id: nuevoId(), t: t + 60000, tipo: 'compra', suc: 'upaep', texto: itemDe(it).nombre, total: Math.round(itemDe(it).precio * 0.85) });
    }
  }

  // ventas por hora de hoy y 30 días hacia atrás (agregados por sucursal)
  const hoyHoras = {};
  const hist = {};
  SUCURSALES.forEach((s) => {
    hoyHoras[s.id] = {};
    for (let h = s.abre; h <= Math.min(horaAhora, s.cierra - 1); h++) {
      const frac = h === horaAhora ? new Date(ahora).getMinutes() / 60 : 1;
      if (frac <= 0) continue;
      // la caja 1 de UPAEP arranca SIN turno: lo que lleva vendido hoy es de la caja 2
      const t = Math.round((CURVA[h] || 4) * s.peso * FACTOR_DIA[dSemana] * (0.85 + r() * 0.3) * frac);
      const gratis = h < 12 ? Math.round((h === 7 ? 18 : h === 8 ? 22 : h === 9 ? 13 : h === 10 ? 7 : 4) * s.peso * frac * (0.8 + r() * 0.4)) : 0;
      hoyHoras[s.id][h] = { ventas: Math.round(t * TICKET_PROMEDIO * (0.88 + r() * 0.24)), tickets: t, gratis, socio: Math.round(t * 0.42) };
    }
    hist[s.id] = [];
    for (let d = 30; d >= 1; d--) {
      const f = FACTOR_DIA[new Date(hoy - d * DIA).getDay()];
      const t = Math.round(150 * s.peso * f * (0.86 + r() * 0.28));
      hist[s.id].push({ dia: hoy - d * DIA, ventas: Math.round(t * TICKET_PROMEDIO * (0.9 + r() * 0.2)), tickets: t, gratis: Math.round(62 * s.peso * f * (0.8 + r() * 0.35)), nuevos: Math.floor(r() * 4 * s.peso), renov: Math.floor(r() * 6 * s.peso) });
    }
  });

  // inventario por sucursal (algunos bajos a propósito)
  const insumos = {};
  SUCURSALES.forEach((s) => {
    insumos[s.id] = {};
    Object.entries(INSUMOS).forEach(([k, ins]) => { insumos[s.id][k] = Math.round(ins.uso * s.peso * (2.2 + r() * 3.5)); });
  });
  insumos.upaep.matcha = 120; // alcanza para menos de un día
  insumos.huexo.vasoFrio = 38;
  insumos.bravo.vasoCal = 30;
  insumos.medicina.leche = 9000;

  // asistencia de 14 días (con un par de retardos, una falta y una salida olvidada)
  const asistencia = [];
  for (let d = 14; d >= 1; d--) {
    const dia = hoy - d * DIA;
    if (new Date(dia).getDay() === 0) continue;
    EQUIPO.forEach((p) => {
      const tu = TURNOS[p.turno];
      if ((p.id === 'e9' && d === 5) || (p.id === 'e3' && d === 8)) return; // faltas
      let tarde = -8 + r() * 11;
      if ((p.id === 'e7' && (d === 2 || d === 9)) || (p.id === 'e12' && d === 4) || (p.id === 'e4' && (d === 3 || d === 10))) tarde = 12 + r() * 14;
      const entrada = dia + tu.entra * 3600000 + tarde * MIN;
      const salida = p.id === 'e10' && d === 3 ? null : dia + tu.sale * 3600000 + (r() * 12 - 2) * MIN;
      asistencia.push({ id: nuevoId(), emp: p.id, dia, entrada, salida });
    });
  }
  // hoy: los que ya debían entrar (menos el turno de la caja 1 de UPAEP, que lo hace quien usa la demo, y Óscar que no ha checado)
  const turnoCaja = horaAhora < 14 ? 'm' : 't';
  EQUIPO.forEach((p) => {
    const tu = TURNOS[p.turno];
    const ya = (ahora - hoy) / 3600000 > tu.entra && (ahora - hoy) / 3600000 < tu.sale + 0.5;
    if (!ya) return;
    if (p.id === (turnoCaja === 'm' ? 'e2' : 'e3')) return; // el de la caja 1: lo checa quien usa la demo
    if (p.id === 'e13') return;
    const tarde = p.id === 'e6' ? 17 : -6 + r() * 9;
    asistencia.push({ id: nuevoId(), emp: p.id, dia: hoy, entrada: hoy + tu.entra * 3600000 + tarde * MIN, salida: null });
  });

  // pedidos en barra (algunos en curso)
  const pedidos = [];
  SUCURSALES.forEach((s) => {
    for (let i = 0; i < 3; i++) {
      const it = elegir(r, BEBIDAS);
      pedidos.push({ id: nuevoId(), suc: s.id, t: ahora - (i * 70 + 30) * 1000, origen: i === 2 ? 'app' : 'caja', nombre: `${elegir(r, NOMBRES)}`, items: [{ id: it.id, nombre: it.nombre, mods: {} }], estado: i === 0 ? 'nuevo' : i === 1 ? 'preparando' : 'nuevo', recoger: i === 2 ? ahora + 6 * MIN : null });
    }
  });

  // bitácora con historia: un corte de ayer con faltante, una cancelación
  const bitacora = [
    { id: nuevoId(), t: hoy - DIA + 21.1 * 3600000, suc: 'medicina', tipo: 'corte', texto: 'Corte de Iván Luna: faltaron $85 en efectivo', monto: -85, quien: 'e7' },
    { id: nuevoId(), t: hoy - DIA + 14.8 * 3600000, suc: 'upaep', tipo: 'corte', texto: 'Corte de Luis Mora: cuadró exacto', monto: 0, quien: 'e2' },
    { id: nuevoId(), t: hoy - DIA + 11.3 * 3600000, suc: 'bravo', tipo: 'cancelacion', texto: 'Cancelación de $124 (bebida equivocada) autorizada por Mariana Téllez', monto: 124, quien: 'e8' },
    { id: nuevoId(), t: hoy - 2 * DIA + 19 * 3600000, suc: 'huexo', tipo: 'merma', texto: 'Merma: 2 L de leche (se cortó)', quien: 'e11' },
    // UPAEP (la sucursal de la demo) con una semana de historia, para que la bitácora no se vea vacía
    { id: nuevoId(), t: hoy - DIA + 10.4 * 3600000, suc: 'upaep', tipo: 'merma', texto: 'Merma: 1 L de leche (se cortó en el refri)', quien: 'e1' },
    { id: nuevoId(), t: hoy - DIA + 7.1 * 3600000, suc: 'upaep', tipo: 'fondo', texto: 'Fondo de Ana Paula Cruz no cuadró: faltaron $20.00. Motivo: un billete de $20 se quedó en el cajón de ayer', monto: -20, quien: 'e4' },
    { id: nuevoId(), t: hoy - 2 * DIA + 21.2 * 3600000, suc: 'upaep', tipo: 'corte', texto: 'Corte de Karla Méndez: sobraron $10.00 en efectivo · 96 tickets, $5,870', monto: 10, quien: 'e3' },
    { id: nuevoId(), t: hoy - 2 * DIA + 12.6 * 3600000, suc: 'upaep', tipo: 'cancelacion', texto: 'Cancelación del folio U-0412 ($58): el socio ya tenía su americano del día. Autorizó Fernanda Ríos', monto: 58, quien: 'e1' },
    { id: nuevoId(), t: hoy - 3 * DIA + 7.05 * 3600000, suc: 'upaep', tipo: 'retardo', texto: 'Ana Paula Cruz checó con 19 min de retardo', quien: 'e4' },
    { id: nuevoId(), t: hoy - 4 * DIA + 16.3 * 3600000, suc: 'upaep', tipo: 'merma', texto: 'Merma: 1 L de leche de avena (caducó)', quien: 'e1' },
    { id: nuevoId(), t: hoy - 5 * DIA + 9 * 3600000, suc: null, tipo: 'precio', texto: 'Precio de Matcha latte: ahora $68' },
  ].sort((a, b) => b.t - a.t);

  // cajas: todas abiertas menos la caja 1 de UPAEP (la de la demo)
  const cajas = {};
  SUCURSALES.forEach((s) => {
    const abierta = horaAhora >= s.abre && horaAhora < s.cierra;
    cajas[s.id] = { abierta: s.id === 'upaep' ? false : abierta, emp: null, fondo: NEGOCIO.fondo, t: hoy + s.abre * 3600000, movs: [], ventas: [] };
  });

  return {
    v: 1, dia: hoy, desfase: ahora - real, sesion: null,
    club: { precio: 125, dias: 30, desde: 7, hasta: 12, descuento: 0.15 },
    precios: {}, agotados: {},
    socios, historial, hoyHoras, hist, insumos, asistencia, pedidos, bitacora, cajas,
    tickets: [], mermas: [], avisos: [], invitaciones: [], carrito: [], folio: 1200,
    turno: null, // el turno de quien usa la Caja de la demo
  };
}

// ── almacén ─────────────────────────────────────────────────────────────────
const LLAVE = 'demo_barista_v4'; // v4 (15-dic-2026): membresía con cobro automático (auto), Wallet y sin panes
let estadoActual = null;
const oyentes = new Set();
function leerFresco() {
  try { const t = localStorage.getItem(LLAVE); if (t) { const e = JSON.parse(t); if (e.v === 1) return e; } } catch { /* sin almacenamiento */ }
  return null;
}
function guardar() { try { localStorage.setItem(LLAVE, JSON.stringify(estadoActual)); } catch { /* lleno o bloqueado */ } }
function avisar() { oyentes.forEach((f) => f()); }
function obtener() {
  if (!estadoActual) {
    estadoActual = leerFresco();
    if (!estadoActual || estadoActual.dia !== inicioDia(0)) estadoActual = sembrar();
    guardar();
  }
  return estadoActual;
}
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (ev) => { if (ev.key === LLAVE && ev.newValue) { try { estadoActual = JSON.parse(ev.newValue); avisar(); } catch { /* */ } } });
}
function cambiar(fn) { const e = leerFresco() || obtener(); const copia = structuredClone(e); const r = fn(copia); estadoActual = copia; guardar(); avisar(); return r; }

export const useBarista = () => useSyncExternalStore((f) => { oyentes.add(f); return () => oyentes.delete(f); }, obtener);
export const leerEstado = () => obtener();
export function reiniciarDemo() { estadoActual = sembrar(); guardar(); avisar(); }

const YO = Math.random().toString(36).slice(2);
export function soyLider() {
  try {
    const l = JSON.parse(localStorage.getItem('demo_barista_lider') || 'null');
    if (l && l.id !== YO && Date.now() - l.t < 15000) return false;
    localStorage.setItem('demo_barista_lider', JSON.stringify({ id: YO, t: Date.now() }));
  } catch { /* esta pestaña simula sola */ }
  return true;
}

// ── reloj de la demo ("simular que son las 8:30") ───────────────────────────
export const ahoraDe = (e) => Date.now() + (e?.desfase || 0);
export const horaDecimal = (e) => { const d = new Date(ahoraDe(e)); return d.getHours() + d.getMinutes() / 60; };
export function simularManana() { cambiar((e) => { e.desfase = inicioDia(0) + 8.5 * 3600000 - Date.now(); }); }
export function volverHoraReal() { cambiar((e) => { e.desfase = 0; }); }

// ── consultas ───────────────────────────────────────────────────────────────
export const socioDe = (e, id) => e.socios.find((s) => s.id === id);
export const socioPorCodigo = (e, c) => e.socios.find((s) => s.codigo.toUpperCase() === String(c || '').trim().toUpperCase());
export const yo = (e) => (e.sesion ? socioDe(e, e.sesion) : null);
export const diasRestantes = (e, s) => Math.ceil((s.vence - inicioDia(0)) / DIA);
export const activo = (e, s) => !!s && s.vence >= inicioDia(0);

// ¿Le toca su café gratis ahora? → { ok, motivo, corto }
export function estadoCafe(e, s) {
  if (!s) return { ok: false, corto: 'Sin membresía', motivo: 'No es socio del club.' };
  if (!activo(e, s)) return { ok: false, corto: 'Membresía vencida', motivo: `Venció el ${fechaCorta(s.vence)}. Renueva y vuelve tu café de las mañanas.` };
  if (s.hoy) return { ok: false, usado: true, corto: `Ya lo tomó a las ${horaDe(s.hoy)}`, motivo: `Tu café de hoy ya lo tomaste a las ${horaDe(s.hoy)}; mañana desde las ${e.club.desde}:00 te espera otro.` };
  const h = horaDecimal(e);
  if (h < e.club.desde) return { ok: false, corto: `Desde las ${e.club.desde}:00`, motivo: `Tu café gratis está disponible de ${e.club.desde}:00 a ${e.club.hasta}:00.` };
  if (h >= e.club.hasta) return { ok: false, tarde: true, corto: 'Mañana te espera otro', motivo: 'El café gratis es por la mañana. Mañana te espera otro.' };
  return { ok: true, corto: 'Uno por mañana, en tu termo', motivo: 'Acerca tu termo a la barra y listo.' };
}

export function totalesHoy(e, suc = null) {
  const lista = suc ? [suc] : SUCURSALES.map((s) => s.id);
  let ventas = 0; let tickets = 0; let gratis = 0; let socio = 0;
  lista.forEach((id) => Object.values(e.hoyHoras[id] || {}).forEach((h) => { ventas += h.ventas; tickets += h.tickets; gratis += h.gratis; socio += h.socio || 0; }));
  return { ventas, tickets, gratis, socio, promedio: tickets ? ventas / tickets : 0 };
}
// mismo día de la semana pasada a esta hora (para comparar)
export function semanaPasada(e, suc = null) {
  const lista = suc ? [suc] : SUCURSALES.map((s) => s.id);
  // qué parte del día ya pasó, con la misma curva de clientes que la gráfica
  const h = horaDecimal(e);
  const horas = Object.keys(CURVA).map(Number);
  const total = horas.reduce((n, x) => n + CURVA[x], 0);
  const hecho = horas.reduce((n, x) => n + CURVA[x] * Math.min(1, Math.max(0, h - x)), 0) / total;
  let ventas = 0;
  lista.forEach((id) => {
    const d = e.hist[id]?.[e.hist[id].length - 7];
    if (d) ventas += d.ventas * hecho;
  });
  return ventas;
}

// fila en barra de una sucursal (para el sitio y la app)
export function filaDe(e, suc) {
  const n = e.pedidos.filter((p) => p.suc === suc && (p.estado === 'nuevo' || p.estado === 'preparando')).length;
  return { n, minutos: Math.max(2, Math.round(n * 1.6)), texto: n <= 2 ? 'Sin fila' : n <= 5 ? 'Poca fila' : 'Hora pico' };
}

export function insumosAlerta(e, suc) {
  return Object.entries(INSUMOS).map(([k, ins]) => {
    const hay = e.insumos[suc]?.[k] ?? 0;
    const dias = hay / (ins.uso * sucursalDe(suc).peso);
    return { id: k, ...ins, hay, dias };
  }).sort((a, b) => a.dias - b.dias);
}

export function costoReceta(id) {
  const it = itemDe(id);
  return Object.entries(it?.receta || {}).reduce((s, [k, c]) => s + c * (INSUMOS[k]?.costo || 0), 0);
}
// el café gratis va EN SU TERMO: no gasta vaso
export const costoCafeGratis = () => 16 * INSUMOS.cafe.costo;

export function retosDe(e, s) {
  if (!s) return [];
  const probadas = Array.isArray(s.probadas) ? s.probadas : [];
  return RETOS.map((r) => {
    let v = 0;
    if (r.id === 'racha') v = s.racha || 0;
    if (r.id === 'probar') v = probadas.length;
    if (r.id === 'especiales') v = ESPECIALES_MES.filter((x) => probadas.includes(x)).length;
    if (r.id === 'temprano') v = s.temprano || 0;
    if (r.id === 'amigo') v = s.invito ? 1 : 0;
    return { ...r, v: Math.min(v, r.meta), hecho: v >= r.meta };
  });
}

export function economiaClub(e) {
  const hoy = inicioDia(0);
  const activos = e.socios.filter((s) => s.vence >= hoy);
  const cafes30 = e.socios.reduce((n, s) => n + (s.vence >= hoy - 30 * DIA ? s.usos30 : 0), 0);
  const ingreso = activos.length * e.club.precio; // ~ una mensualidad por socio activo
  const costoCafes = cafes30 * costoCafeGratis();
  const gastoExtra = activos.reduce((n, s) => n + s.gasto30, 0);
  const margenExtra = gastoExtra * MARGEN;
  const porSocio = activos.length ? (ingreso - costoCafes + margenExtra) / activos.length : 0;
  const usoPromedio = activos.length ? cafes30 / activos.length : 0;
  return { activos: activos.length, cafes30, ingreso, costoCafes, gastoExtra, margenExtra, neto: ingreso - costoCafes + margenExtra, porSocio, usoPromedio };
}

// renovaciones del club (membresía tipo pilates): quién se cobra solo y quién vence
export function renovacionesClub(e) {
  const hoy = inicioDia(0);
  const activos = e.socios.filter((s) => s.vence >= hoy);
  const auto = activos.filter((s) => s.auto);
  const en7 = (s) => s.vence <= hoy + 7 * DIA;
  const cobros = auto.filter(en7);
  return { activos: activos.length, auto: auto.length, pct: activos.length ? Math.round((auto.length / activos.length) * 100) : 0, cobros7: cobros.length * e.club.precio, n7: cobros.length, manual7: activos.filter((s) => !s.auto && en7(s)).length };
}

export function sociosEnRiesgo(e) {
  const hoy = inicioDia(0);
  const porVencer = e.socios.filter((s) => s.vence >= hoy && s.vence <= hoy + 3 * DIA).sort((a, b) => a.vence - b.vence);
  const sinVenir = e.socios.filter((s) => s.vence > hoy + 3 * DIA && s.ultima > 0 && hoy - s.ultima > 7 * DIA).sort((a, b) => a.ultima - b.ultima);
  const vencidos = e.socios.filter((s) => s.vence < hoy && s.vence >= hoy - 20 * DIA).sort((a, b) => b.vence - a.vence);
  return { porVencer, sinVenir, vencidos };
}

// ── asistencia / turnos ─────────────────────────────────────────────────────
export const asistenciaHoy = (e, emp) => e.asistencia.filter((a) => a.emp === emp && a.dia === inicioDia(0)).sort((a, b) => b.entrada - a.entrada)[0];
export function retardoMin(a) {
  const p = empleadoDe(a.emp);
  const prog = a.prog ?? a.dia + TURNOS[p.turno].entra * 3600000;
  return Math.round((a.entrada - prog) / MIN);
}

// ── acciones: sesión y club ─────────────────────────────────────────────────
export function iniciarSesion(id) { cambiar((e) => { e.sesion = id; }); }
export function cerrarSesion() { cambiar((e) => { e.sesion = null; e.carrito = []; }); }

function avisarSocio(e, socio, texto, tipo = 'info') {
  if (socio === e.sesion || socio === 'andrea' || socio === 'diego') e.avisos.unshift({ id: nuevoId(), t: ahoraDe(e), texto, tipo, para: socio, leido: false });
  e.avisos = e.avisos.slice(0, 30);
}

export function hacerseSocio({ nombre, tel, correo, termo, suc, auto = true }) {
  return cambiar((e) => {
    e.folio += 1;
    const hoy = inicioDia(0);
    const s = {
      id: `n${nuevoId()}`, nombre: nombre.trim(), tel: tel || '', correo: correo || '', codigo: `BC-${String(900 + e.socios.length).padStart(4, '0')}`,
      termo, suc, alta: hoy, vence: hoy + e.club.dias * DIA, usos30: 0, ultima: 0, gasto30: 0, hoy: 0, probadas: [], temprano: 0, invito: false, racha: 0, cuenta: true, nuevo: true, auto: !!auto,
    };
    e.socios.unshift(s);
    e.sesion = s.id;
    const h = new Date(ahoraDe(e)).getHours();
    const hh = e.hoyHoras[suc]; if (hh) { hh[h] = hh[h] || { ventas: 0, tickets: 0, gratis: 0, socio: 0 }; hh[h].ventas += e.club.precio; hh[h].tickets += 1; }
    avisarSocio(e, s.id, `¡Bienvenido al club, ${nombreCorto(s.nombre)}! Tu termo ${termoDe(termo).nombre.toLowerCase()} te espera en ${sucursalDe(suc).nombre}.`, 'club');
    return s;
  });
}

export function renovar(id, origen = 'app') {
  return cambiar((e) => {
    const s = socioDe(e, id); if (!s) return null;
    const hoy = inicioDia(0);
    s.vence = Math.max(s.vence, hoy - DIA) + e.club.dias * DIA;
    if (s.vence < hoy + e.club.dias * DIA - DIA) s.vence = hoy + e.club.dias * DIA;
    const h = new Date(ahoraDe(e)).getHours();
    const hh = e.hoyHoras[s.suc]; if (hh) { hh[h] = hh[h] || { ventas: 0, tickets: 0, gratis: 0, socio: 0 }; hh[h].ventas += e.club.precio; hh[h].tickets += 1; }
    if (s.id === 'andrea' || s.id === 'diego' || s.id === e.sesion) e.historial.push({ id: nuevoId(), t: ahoraDe(e), tipo: 'club', suc: s.suc, texto: `Renovación del club (${origen === 'caja' ? 'en caja' : 'en la app'})`, total: e.club.precio });
    avisarSocio(e, s.id, `Tu club quedó renovado hasta el ${fechaCorta(s.vence)}.`, 'club');
    return s;
  });
}

// ── membresía tipo pilates: empieza un día, dura `club.dias` y vence o se cobra sola ──
// periodo actual: del inicio (vence − días) al vencimiento
export const periodoDe = (e, s) => ({ inicio: s.vence - e.club.dias * DIA, vence: s.vence });
export const cobroAuto = (s) => !!s?.auto;
// pagos del club: uno por periodo desde el alta (el último es el que corre)
export function pagosDe(e, s) {
  const lista = [];
  for (let v = s.vence; v - e.club.dias * DIA >= s.alta - DIA && lista.length < 12; v -= e.club.dias * DIA) {
    const t = v - e.club.dias * DIA;
    lista.push({ t, hasta: v, total: e.club.precio, forma: s.auto && lista.length < 3 ? 'Cobro automático' : 'Pago en la app' });
  }
  return lista;
}
export function ponerCobroAuto(id, si) {
  return cambiar((e) => {
    const s = socioDe(e, id); if (!s) return;
    s.auto = !!si;
    avisarSocio(e, s.id, si ? `Listo: tu club se renueva solo el ${fechaCorta(s.vence)}.` : `Cobro automático apagado. Tu club vence el ${fechaCorta(s.vence)}; te avisamos antes.`, 'club');
  });
}
export function marcarWallet(id) { cambiar((e) => { const s = socioDe(e, id); if (s) s.wallet = true; }); }

// café gratis (en la barra con el lector, o desde la caja)
export function canjearCafe(id, suc, quien = null) {
  return cambiar((e) => {
    const s = socioDe(e, id);
    const st = estadoCafe(e, s);
    if (!st.ok) return { ok: false, ...st, socio: s };
    const t = ahoraDe(e);
    s.hoy = t; s.ultima = t; s.usos30 += 1;
    if (new Date(t).getHours() < 8) s.temprano = (s.temprano || 0) + 1;
    if (s.racha != null) s.racha += 1;
    const h = new Date(t).getHours();
    const hh = e.hoyHoras[suc]; hh[h] = hh[h] || { ventas: 0, tickets: 0, gratis: 0, socio: 0 }; hh[h].gratis += 1;
    e.insumos[suc].cafe = Math.max(0, e.insumos[suc].cafe - 16);
    e.pedidos.push({ id: nuevoId(), suc, t, origen: 'termo', nombre: s.nombre, socio: s.id, items: [{ id: 'americano', nombre: 'Americano', mods: { termo: true }, gratis: true }], estado: 'preparando' });
    if (s.id === 'andrea' || s.id === 'diego' || s.id === e.sesion) {
      e.historial.push({ id: nuevoId(), t, tipo: 'gratis', suc, texto: 'Americano en tu termo', total: 0 });
      avisarSocio(e, s.id, `Tu café de hoy ya va en tu termo ☕ ${quien ? `· te lo sirve ${nombreCorto(empleadoDe(quien)?.nombre)}` : ''}`, 'cafe');
    }
    return { ok: true, socio: s };
  });
}

export function invitarAmigo(nombre) {
  return cambiar((e) => {
    const s = yo(e); if (!s) return null;
    const codigo = `AMIGO-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    e.invitaciones.unshift({ id: nuevoId(), codigo, de: s.id, para: nombre, t: ahoraDe(e), usada: false });
    s.invito = true;
    return codigo;
  });
}

// ── acciones: pedidos (app) ─────────────────────────────────────────────────
export function agregarCarrito(linea) { cambiar((e) => { e.carrito.push({ ...linea, key: nuevoId() }); }); }
export function quitarCarrito(key) { cambiar((e) => { e.carrito = e.carrito.filter((l) => l.key !== key); }); }
export function vaciarCarrito() { cambiar((e) => { e.carrito = []; }); }

function descontar(e, suc, lineas) {
  lineas.forEach((l) => {
    const it = itemDe(l.id); if (!it) return;
    const k = l.mods?.tamano === 'grande' ? 1.3 : 1;
    Object.entries(it.receta).forEach(([ins, c]) => {
      let clave = ins;
      if (ins === 'leche' && (l.mods?.leche === 'avena' || l.mods?.leche === 'almendra')) clave = 'vegetal';
      if (l.mods?.termo && (ins === 'vasoCal' || ins === 'vasoFrio')) return;
      const q = (ins === 'vasoCal' || ins === 'vasoFrio' || INSUMOS[ins].u === 'pz') ? c : c * k;
      e.insumos[suc][clave] = Math.max(0, (e.insumos[suc][clave] ?? 0) - q * (l.cant || 1));
    });
    if ((l.mods?.extras || []).some((x) => x !== 'shot')) e.insumos[suc].jarabe = Math.max(0, e.insumos[suc].jarabe - 20);
    if ((l.mods?.extras || []).includes('shot')) e.insumos[suc].cafe = Math.max(0, e.insumos[suc].cafe - 9);
  });
}

function sumarHora(e, suc, total, socio) {
  const h = new Date(ahoraDe(e)).getHours();
  const hh = e.hoyHoras[suc]; hh[h] = hh[h] || { ventas: 0, tickets: 0, gratis: 0, socio: 0 };
  hh[h].ventas += total; hh[h].tickets += 1; if (socio) hh[h].socio = (hh[h].socio || 0) + 1;
}

// desbloquea bebidas nuevas y devuelve cuáles fueron
function desbloquear(e, s, lineas) {
  if (!s || !Array.isArray(s.probadas)) return [];
  const nuevas = [];
  lineas.forEach((l) => { const it = itemDe(l.id); if (it && it.cat !== 'pan' && !s.probadas.includes(l.id)) { s.probadas.push(l.id); nuevas.push(it.nombre); } });
  return nuevas;
}

export function pedirDesdeApp({ suc, recoger, nota }) {
  return cambiar((e) => {
    const s = yo(e);
    const lineas = e.carrito;
    if (!lineas.length) return null;
    const total = lineas.reduce((n, l) => n + precioLinea(e, l, activo(e, s)), 0);
    const t = ahoraDe(e);
    e.folio += 1;
    const p = { id: nuevoId(), folio: e.folio, suc, t, origen: 'app', nombre: s?.nombre || 'Cliente', socio: s?.id, items: lineas.map((l) => ({ id: l.id, nombre: itemDe(l.id).nombre, mods: l.mods, cant: l.cant || 1, gratis: l.gratis })), estado: 'nuevo', recoger, nota, mio: true, total };
    e.pedidos.push(p);
    e.tickets.unshift({ id: nuevoId(), folio: e.folio, suc, caja: 'app', t, lineas, total, pago: 'tarjeta', socio: s?.id || null, origen: 'app' });
    if (lineas.some((l) => l.gratis) && s) { s.hoy = t; s.ultima = t; s.usos30 += 1; const h = new Date(t).getHours(); e.hoyHoras[suc][h] = e.hoyHoras[suc][h] || { ventas: 0, tickets: 0, gratis: 0, socio: 0 }; e.hoyHoras[suc][h].gratis += 1; }
    sumarHora(e, suc, total, !!s);
    descontar(e, suc, lineas);
    const nuevas = desbloquear(e, s, lineas);
    if (s) {
      s.gasto30 += total;
      e.historial.push({ id: nuevoId(), t, tipo: 'compra', suc, texto: lineas.map((l) => itemDe(l.id).nombre).join(', '), total });
      nuevas.forEach((n) => avisarSocio(e, s.id, `Bebida desbloqueada: ${n}`, 'reto'));
    }
    e.carrito = [];
    return { pedido: p, nuevas };
  });
}

// ── acciones: barra ─────────────────────────────────────────────────────────
const SIGUIENTE = { nuevo: 'preparando', preparando: 'listo', listo: 'entregado' };
export function avanzarPedido(id) {
  cambiar((e) => {
    const p = e.pedidos.find((x) => x.id === id); if (!p) return;
    p.estado = SIGUIENTE[p.estado] || p.estado;
    p.tEstado = ahoraDe(e);
    if (p.estado === 'listo') { p.tListo = ahoraDe(e); if (p.socio && p.origen === 'app') avisarSocio(e, p.socio, `¡Tu pedido está listo en ${sucursalDe(p.suc).nombre}!`, 'listo'); }
    if (p.estado === 'entregado') p.tEntregado = ahoraDe(e);
  });
}

// ── acciones: caja (el flujo de Tito) ───────────────────────────────────────
export function checarEntrada(emp, suc) {
  return cambiar((e) => {
    const p = empleadoDe(emp);
    if (!p) return { ok: false, motivo: 'Gafete no reconocido.' };
    if (p.suc !== suc) return { ok: false, motivo: `${p.nombre} es de ${sucursalDe(p.suc).nombre}: aquí no tiene turno.` };
    const t = ahoraDe(e);
    let a = asistenciaHoy(e, emp);
    if (!a || a.salida) {
      a = { id: nuevoId(), emp, dia: inicioDia(0), entrada: t, salida: null, segundo: !!a };
      // DEMO: el turno de la caja 1 empieza cuando alguien abre la demo (si no, a las 9 am salía "151 min tarde")
      if (!a.segundo && emp === (t - inicioDia(0) < 14 * 3600000 ? 'e2' : 'e3') && suc === 'upaep') a.prog = t - 3 * MIN;
      e.asistencia.push(a);
    }
    e.turno = { emp, suc, entrada: a.entrada, fase: e.cajas[suc].abierta && e.cajas[suc].emp === emp ? 'vender' : 'abrir' };
    const rm = retardoMin(a);
    if (rm > 10) e.bitacora.unshift({ id: nuevoId(), t, suc, tipo: 'retardo', texto: `${p.nombre} checó con ${rm} min de retardo`, quien: emp });
    return { ok: true, retardo: rm, segundo: a.segundo };
  });
}

export function abrirCaja(suc, emp, contado, motivo) {
  cambiar((e) => {
    const c = e.cajas[suc];
    const dif = Math.round((contado - NEGOCIO.fondo) * 100) / 100;
    Object.assign(c, { abierta: true, emp, fondo: contado, t: ahoraDe(e), movs: [], ventas: [] });
    if (dif !== 0) e.bitacora.unshift({ id: nuevoId(), t: ahoraDe(e), suc, tipo: 'fondo', texto: `Fondo de ${empleadoDe(emp).nombre} no cuadró: ${dif > 0 ? 'sobraron' : 'faltaron'} ${dinero2(Math.abs(dif))}. Motivo: ${motivo || '—'}`, monto: dif, quien: emp });
    if (e.turno) e.turno.fase = 'vender';
  });
}

export function cobrar({ suc, lineas, socio, pago, recibido, emp }) {
  return cambiar((e) => {
    const s = socio ? socioDe(e, socio) : null;
    const total = lineas.reduce((n, l) => n + precioLinea(e, l, activo(e, s)), 0);
    e.folio += 1;
    const t = ahoraDe(e);
    const tk = { id: nuevoId(), folio: e.folio, suc, caja: 'caja1', t, lineas, total, pago, recibido: pago === 'efectivo' ? recibido : total, socio: s?.id || null, emp, origen: 'caja' };
    e.tickets.unshift(tk);
    e.cajas[suc].ventas.push(tk.id);
    sumarHora(e, suc, total, !!s);
    descontar(e, suc, lineas);
    const bebidas = lineas.filter((l) => itemDe(l.id)?.cat !== 'pan');
    if (bebidas.length) e.pedidos.push({ id: nuevoId(), suc, t, origen: 'caja', folio: e.folio, nombre: s ? s.nombre : `Folio ${e.folio}`, socio: s?.id, items: bebidas.map((l) => ({ id: l.id, nombre: itemDe(l.id).nombre, mods: l.mods, cant: l.cant || 1, gratis: l.gratis })), estado: 'nuevo' });
    if (s) {
      s.gasto30 += total; s.ultima = t;
      if (lineas.some((l) => l.gratis)) { s.hoy = t; s.usos30 += 1; const h = new Date(t).getHours(); e.hoyHoras[suc][h].gratis += 1; }
      const nuevas = desbloquear(e, s, lineas);
      if (s.id === 'andrea' || s.id === 'diego' || s.id === e.sesion) {
        e.historial.push({ id: nuevoId(), t, tipo: lineas.some((l) => l.gratis) && total === 0 ? 'gratis' : 'compra', suc, texto: lineas.map((l) => itemDe(l.id).nombre).join(', '), total });
        nuevas.forEach((n) => avisarSocio(e, s.id, `Bebida desbloqueada: ${n}`, 'reto'));
      }
    }
    return tk;
  });
}

// membresía cobrada en caja (alta o renovación): entra al corte como cualquier venta.
// hacerseSocio/renovar ya la suman a las ventas por hora; aquí solo queda el ticket.
export function ticketClub({ suc, socio, tipo, pago, recibido, emp }) {
  return cambiar((e) => {
    e.folio += 1;
    const total = e.club.precio;
    const tk = { id: nuevoId(), folio: e.folio, suc, caja: 'caja1', t: ahoraDe(e), lineas: [], club: tipo, total, pago, recibido: pago === 'efectivo' ? recibido : total, socio, emp, origen: 'caja' };
    e.tickets.unshift(tk);
    e.cajas[suc].ventas.push(tk.id);
    return tk;
  });
}

export function cancelarTicket(id, motivo, autoriza) {
  cambiar((e) => {
    const tk = e.tickets.find((x) => x.id === id); if (!tk || tk.cancelado) return;
    tk.cancelado = { t: ahoraDe(e), motivo, autoriza };
    const h = new Date(tk.t).getHours();
    const hh = e.hoyHoras[tk.suc][h]; if (hh) { hh.ventas -= tk.total; hh.tickets -= 1; }
    e.pedidos = e.pedidos.filter((p) => !(p.folio === tk.folio && p.estado === 'nuevo'));
    e.bitacora.unshift({ id: nuevoId(), t: ahoraDe(e), suc: tk.suc, tipo: 'cancelacion', texto: `Cancelación del folio ${tk.folio} (${dinero(tk.total)}): ${motivo}. Autorizó ${empleadoDe(autoriza)?.nombre}`, monto: tk.total, quien: autoriza });
  });
}

export function movimientoCaja(suc, tipo, monto, motivo, emp) {
  cambiar((e) => { e.cajas[suc].movs.push({ id: nuevoId(), t: ahoraDe(e), tipo, monto, motivo, emp }); });
}

export function resumenCaja(e, suc) {
  const c = e.cajas[suc];
  const tks = e.tickets.filter((t) => c.ventas.includes(t.id) && !t.cancelado);
  const por = { efectivo: 0, tarjeta: 0, transferencia: 0 };
  tks.forEach((t) => { por[t.pago] = (por[t.pago] || 0) + t.total; });
  const entradas = c.movs.filter((m) => m.tipo === 'entrada').reduce((n, m) => n + m.monto, 0);
  const salidas = c.movs.filter((m) => m.tipo === 'salida').reduce((n, m) => n + m.monto, 0);
  const efectivoEsperado = c.fondo + por.efectivo + entradas - salidas;
  return { tickets: tks.length, total: tks.reduce((n, t) => n + t.total, 0), por, entradas, salidas, efectivoEsperado, gratis: tks.filter((t) => t.lineas.some((l) => l.gratis)).length };
}

// corte CIEGO: la cajera cuenta sin ver lo esperado; la diferencia la ven encargada y dueño
export function hacerCorte(suc, contado) {
  return cambiar((e) => {
    const r = resumenCaja(e, suc);
    const dif = Math.round((contado - r.efectivoEsperado) * 100) / 100;
    const emp = e.cajas[suc].emp;
    e.bitacora.unshift({ id: nuevoId(), t: ahoraDe(e), suc, tipo: 'corte', texto: `Corte de ${empleadoDe(emp)?.nombre}: ${dif === 0 ? 'cuadró exacto' : `${dif > 0 ? 'sobraron' : 'faltaron'} ${dinero2(Math.abs(dif))} en efectivo`} · ${r.tickets} tickets, ${dinero(r.total)}`, monto: dif, quien: emp });
    e.cajas[suc] = { abierta: false, emp: null, fondo: NEGOCIO.fondo, t: ahoraDe(e), movs: [], ventas: [] };
    const a = asistenciaHoy(e, emp); if (a && !a.salida) a.salida = ahoraDe(e);
    if (e.turno) e.turno = { ...e.turno, fase: 'cerrado', resumen: { tickets: r.tickets, total: r.total } };
    return { tickets: r.tickets, total: r.total };
  });
}
export function salirTurno() { cambiar((e) => { e.turno = null; }); }

// ── acciones: encargado y dueño ─────────────────────────────────────────────
export function registrarMerma(suc, ins, cant, motivo, emp) {
  cambiar((e) => {
    e.insumos[suc][ins] = Math.max(0, (e.insumos[suc][ins] || 0) - cant);
    e.mermas.unshift({ id: nuevoId(), t: ahoraDe(e), suc, ins, cant, motivo, emp });
    e.bitacora.unshift({ id: nuevoId(), t: ahoraDe(e), suc, tipo: 'merma', texto: `Merma: ${cant} ${INSUMOS[ins].u} de ${INSUMOS[ins].nombre.toLowerCase()} (${motivo})`, quien: emp });
  });
}
export function recibirInsumo(suc, ins, cant) { cambiar((e) => { e.insumos[suc][ins] = (e.insumos[suc][ins] || 0) + cant; }); }
export function cambiarPrecioClub(precio) { cambiar((e) => { e.club.precio = Math.max(0, Math.round(precio)); }); }
export function cambiarPrecio(id, precio) {
  cambiar((e) => {
    e.precios[id] = Math.max(0, Math.round(precio));
    e.bitacora.unshift({ id: nuevoId(), t: ahoraDe(e), suc: null, tipo: 'precio', texto: `Precio de ${itemDe(id).nombre}: ahora ${dinero(e.precios[id])}` });
  });
}
export function marcarAvisosLeidos() { cambiar((e) => { e.avisos.forEach((a) => { if (a.para === e.sesion) a.leido = true; }); }); }

// ── simulación (solo la pestaña líder) ──────────────────────────────────────
export function simular() {
  cambiar((e) => {
    const t = ahoraDe(e);
    const h = new Date(t).getHours();
    const r = Math.random;
    SUCURSALES.forEach((s) => {
      if (h < s.abre || h >= s.cierra) return;
      // 1) clientes que compran en las cajas de las otras sucursales (o la caja 2 de UPAEP)
      const ritmo = (CURVA[h] || 4) * s.peso / 60; // tickets por minuto
      if (r() < ritmo * 0.6) {
        const it = elegir(r, MENU);
        const lineas = [{ id: it.id, mods: {}, cant: 1 }];
        if (r() < 0.15) lineas.push({ id: elegir(r, MENU).id, mods: {}, cant: 1 });
        const socio = r() < 0.42;
        const total = lineas.reduce((n, l) => n + (socio ? precioSocioDe(e, l.id) : precioDe(e, l.id)), 0);
        sumarHora(e, s.id, total, socio);
        descontar(e, s.id, lineas);
        if (it.cat !== 'pan') e.pedidos.push({ id: nuevoId(), suc: s.id, t, origen: r() < 0.22 ? 'app' : 'caja', nombre: elegir(r, NOMBRES), items: [{ id: it.id, nombre: it.nombre, mods: {} }], estado: 'nuevo', recoger: null });
      }
      // 2) socios por su café gratis en la mañana
      if (h >= e.club.desde && h < e.club.hasta && r() < (h <= 9 ? 0.55 : 0.25) * s.peso) {
        const cand = e.socios.filter((x) => x.suc === s.id && !x.hoy && x.vence >= inicioDia(0) && !x.cuenta);
        if (cand.length) {
          const x = elegir(r, cand); x.hoy = t; x.ultima = t; x.usos30 += 1;
          e.hoyHoras[s.id][h] = e.hoyHoras[s.id][h] || { ventas: 0, tickets: 0, gratis: 0, socio: 0 };
          e.hoyHoras[s.id][h].gratis += 1;
          e.insumos[s.id].cafe = Math.max(0, e.insumos[s.id].cafe - 16);
          e.pedidos.push({ id: nuevoId(), suc: s.id, t, origen: 'termo', nombre: x.nombre, socio: x.id, items: [{ id: 'americano', nombre: 'Americano', mods: { termo: true }, gratis: true }], estado: 'preparando' });
        }
      }
    });
    // 3) la barra avanza sola (en UPAEP espera más, para que lo hagas tú)
    e.pedidos.forEach((p) => {
      const edad = (t - (p.tEstado || p.t)) / 1000;
      const lento = p.suc === 'upaep' && !p.mio ? 2.4 : 1;
      const umbral = { nuevo: 35, preparando: p.origen === 'termo' ? 25 : 70, listo: 40 }[p.estado];
      if (umbral && edad > umbral * lento * (0.8 + r() * 0.5)) {
        p.estado = SIGUIENTE[p.estado]; p.tEstado = t;
        if (p.estado === 'listo') { p.tListo = t; if (p.mio && p.socio) avisarSocio(e, p.socio, `¡Tu pedido está listo en ${sucursalDe(p.suc).nombre}!`, 'listo'); }
      }
    });
    // los entregados se van a los 10 min
    e.pedidos = e.pedidos.filter((p) => p.estado !== 'entregado' || t - (p.tEstado || p.t) < 10 * MIN).slice(-140);
  });
}
