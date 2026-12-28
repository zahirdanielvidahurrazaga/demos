import { useSyncExternalStore } from 'react';
import { ponerAlDia } from './aldia';
import { avisarDueno, cantidadDe, descuentoPromo, promoDe, momentoEntrada, sellarPasaporte, sembrarOperacion, simularOperacion } from './operacion';

// ─────────────────────────────────────────────────────────────────────────────
// BARISTA COFFEE CLUB — datos de la demo (/cafeteria/barista, 1-dic-2026)
//
// Prospecto REAL: la cafetería del profe de Emprendimiento de Zahir
// (instagram.com/barista_coffee_club). Su modelo: el CLUB ($125, un termo y un
// café gratis cada mañana, precios de socio). Lo que no es público (precio
// exacto por mes, horarios, menú con precios) es INVENTADO y editable.
//
// Igual que Florería, POS y Clínica: SIN base de datos. Todo vive en
// localStorage (`demo_barista_v9`), las pestañas se sincronizan con el evento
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
  { id: 'upaep', nombre: 'UPAEP', zona: 'Zona UPAEP, Santiago', abre: 7, cierra: 21, lat: 19.04719, lng: -98.21552, peso: 1.25 },
  { id: 'medicina', nombre: 'Medicina BUAP', zona: 'Plaza Ache, frente a Medicina', abre: 7, cierra: 20, lat: 19.03843, lng: -98.21338, peso: 1.05 },
  { id: 'bravo', nombre: 'Paseo Bravo', zona: 'A media cuadra del Paseo Bravo', abre: 7, cierra: 21, lat: 19.04733, lng: -98.20851, peso: 0.95 },
  { id: 'huexo', nombre: 'Huexotitla', zona: 'Huexotitla, 25 Sur', abre: 7, cierra: 20, lat: 19.02779, lng: -98.20859, peso: 0.8 },
];
export const PROXIMA = { id: 'centro', nombre: 'Centro Histórico', zona: 'Muy pronto', lat: 19.0433, lng: -98.1982 };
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
// la tarde sale cuando cierra su barra (Medicina y Huexotitla cierran una hora antes)
export const turnoEn = (suc, tu) => { const T = TURNOS[tu]; return T && tu === 't' ? { ...T, sale: sucursalDe(suc).cierra } : T; };
export const TURNOS = { m: { nombre: 'Mañana', entra: 6.75, sale: 14.75 }, t: { nombre: 'Tarde', entra: 13.75, sale: 21 }, e: { nombre: 'Encargada', entra: 8, sale: 17 } };
// la caja 1 de UPAEP: Luis hasta las 2:45 y luego Karla. La checa quien usa la demo
export const RELEVO = 14.75;
export const cajeroDe = (h) => (h < RELEVO ? 'e2' : 'e3');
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
  { id: 'e14', nombre: 'Diana Robles', puesto: 'Barista', suc: 'upaep', turno: 't', gafete: 'BC-EMP-105' },
];
export const empleadoDe = (id) => EQUIPO.find((p) => p.id === id);
export const empleadoPorGafete = (g) => EQUIPO.find((p) => p.gafete.toUpperCase() === String(g || '').trim().toUpperCase());
export const encargadoDe = (suc) => EQUIPO.find((p) => p.suc === suc && p.turno === 'e');

// ── EL PASE SE SELLA (propuesta 15-dic-2026) ────────────────────────────────
// Cada mañana que el socio pasa por su americano, su pase lleva un sello (lo
// pone la barra al leer su pase). Los sellos se cuentan por MES DE MEMBRESÍA (de que
// se hace socio o renueva, a su vencimiento: `periodoDe`) y en el camino
// hay 3 premios; el último es el «Larry del mes»: un pin de Larry que cambia
// cada mes (diciembre = con bufanda) para coleccionar los 12. Pensado para que
// el socio venga más días (lo que el café gratis no garantiza) sin regalar dinero.
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][new Date().getMonth()];
const BUFANDA = { noviembre: '#E8672C', diciembre: '#C8342B', enero: '#1E6B67', febrero: '#C8342B' }[MES]; // en los meses de calor va sin bufanda
export const SELLOS = {
  meta: 20,
  premios: [
    { n: 5, corto: 'Shot extra', nombre: 'shot extra', premio: 'Shot extra o leche vegetal sin costo, una vez' },
    { n: 12, corto: 'Especial', nombre: 'bebida de especialidad', premio: 'Una bebida de especialidad en lugar del americano' },
    { n: 20, corto: 'Larry del mes', nombre: 'pin de Larry', premio: 'El pin de Larry de este mes (colecciona los 12)' },
  ],
  larryDelMes: { mes: MES, bufanda: BUFANDA },
};
export const sellosDe = (s) => Math.min(SELLOS.meta, s?.sellos || 0);
// un café más, o uno menos si se cancela: cuenta en sus últimos 30 días y en el pase de su mes
export const sumarCafe = (s, n = 1) => { s.usos30 = Math.max(0, s.usos30 + n); s.sellos = Math.max(0, (s.sellos || 0) + n); };
// cada premio del mes: cuánto falta, si ya se ganó y cuándo se usó (lo entrega la caja al leer el pase).
// El que ganó y no usó no se pierde al empezar otro mes: se queda en `guardados` hasta que lo pida
export const premiosDe = (s) => SELLOS.premios.map((x) => (s?.guardados?.includes(x.n) ? { ...x, faltan: 0, usado: 0 } : { ...x, faltan: Math.max(0, x.n - sellosDe(s)), usado: s?.premiosUsados?.[x.n] || 0 }));
// usarlos: primero el que tenía guardado. Regresa cuáles eran guardados, por si se cancela la cuenta
function gastarPremios(s, ns, t) {
  const viejos = ns.filter((n) => s.guardados?.includes(n)); if (viejos.length) s.guardados = s.guardados.filter((n) => !viejos.includes(n));
  s.premiosUsados = { ...s.premiosUsados, ...Object.fromEntries(ns.filter((n) => !viejos.includes(n)).map((n) => [n, t])) };
  return viejos;
}
export const enLista = (xs) => { const t = xs.length > 1 ? `${xs.slice(0, -1).join(', ')} y ${xs.at(-1)}` : xs[0] || ''; return t.charAt(0).toUpperCase() + t.slice(1); };
export const premiosListos = (s) => premiosDe(s).filter((x) => !x.faltan && !x.usado);

// Premios del club en la caja: UNA sola cuenta para la pantalla y el cobro. Regresa cuánto baja cada uno.
// 12 sellos = una bebida especial completa · 5 sellos = el shot o la leche vegetal de otra bebida.
// el de 12 sellos va EN LUGAR del americano del día: cuenta como su café de hoy
export const conCafe = (tk) => tk.lineas.some((l) => l.gratis) || !!tk.premios?.includes(12);
export function rebajaPremios(e, premios = [], lineas, esSocio) {
  const xs = lineas.flatMap((l) => (l.gratis ? [] : Array.from({ length: l.cant || 1 }, () => ({ ...l, cant: 1 }))));
  const precio = (l) => precioLinea(e, l, esSocio); const mayor = (ys, f) => ys.reduce((m, y) => (!m || f(y) > f(m) ? y : m), null);
  const especial = premios.includes(12) && !lineas.some((l) => l.gratis) ? mayor(xs.filter((l) => itemDe(l.id)?.cat === 'especial'), precio) : null;
  const extra = (l) => Math.max(MODS.leche.find((x) => x.id === l.mods?.leche)?.extra || 0, l.mods?.extras?.includes('shot') ? MODS.extra.find((x) => x.id === 'shot').extra : 0);
  const conExtra = premios.includes(5) ? mayor(xs.filter((l) => l !== especial), extra) : null;
  return { 5: conExtra ? extra(conExtra) : 0, 12: especial ? precio(especial) : 0 };
}

// ── retos ("bebidas desbloqueadas") ─────────────────────────────────────────
export const RETOS = [
  { id: 'racha', titulo: '10 mañanas seguidas', premio: 'Una semana en tamaño grande', meta: 10 },
  { id: 'probar', titulo: 'Desbloquea 12 bebidas', premio: 'Termo edición Larry', meta: 12 },
  { id: 'especiales', titulo: 'Prueba los 3 especiales del mes', premio: 'Grande sin costo una semana', meta: 3 },
  { id: 'temprano', titulo: '5 cafés antes de las 8:00', premio: 'Shot extra gratis', meta: 5 },
  { id: 'amigo', titulo: 'Invita a un amigo al club', premio: 'Una semana más de club', meta: 1 },
];

// ── utilidades ──────────────────────────────────────────────────────────────
const signo = (n) => (n < 0 ? '−' : '');
export const dinero = (n) => { const x = Math.round(n); return `${signo(x)}$${Math.abs(x).toLocaleString('es-MX')}`; };
export const dinero2 = (n) => `${signo(Math.round(n * 100))}$${(Math.abs(Math.round(n * 100)) / 100).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const noAlcanza = (nombre) => `${nombre.split(' (')[0]} no ${/^\S+s(\s|$)/i.test(nombre) ? 'alcanzan' : 'alcanza'}`; // «Vasos fríos no alcanzan», «Leche entera no alcanza»
const junto = (x) => x.replace(/\s/g, '\u00a0'); // que «8:30 a.m.» y «21 ene» no se partan en dos renglones
export const horaDe = (t) => junto(new Date(t).toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' }));
export const lasDe = (t) => `${new Date(t).getHours() % 12 === 1 ? 'la' : 'las'} ${horaDe(t)}`; // «las 8:30 a.m.», pero «la 1:20 p.m.»
export const fechaCorta = (t) => junto(new Date(t).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }));
export const nombreCorto = (n) => { const w = String(n || '').split(' '); return w.length > 2 && /^(Ana|María|José|Juan)$/.test(w[0]) && /^(Paula|José|María|Sofía|Luisa|Luis|Carlos|Pablo|Fernanda|Laura|Elena|Isabel)$/.test(w[1]) ? `${w[0]} ${w[1]}` : w[0]; }; // «Ana Paula Cruz» es Ana Paula
export const iniciales = (n) => String(n || '').split(' ').filter(Boolean).slice(0, 2).map((x) => x[0]).join('').toUpperCase();

export function azar(semilla) {
  let a = semilla >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const elegir = (r, arr) => arr[Math.floor(r() * arr.length)];
// a nombre de quién va: que no salgan dos «Tomás» juntos en la misma barra
export function aNombreDe(r, pedidos, suc) {
  const ya = new Set(pedidos.filter((p) => p.suc === suc).map((p) => String(p.nombre).split(' ')[0])); const libres = NOMBRES.filter((n) => !ya.has(n.split(' ')[0]));
  return elegir(r, libres.length ? libres : NOMBRES);
}
// las cajas que no llevas tú (la 2 de UPAEP y las de las otras barras): con qué pagan y quién cobra
export const PAGAN = ['efectivo', 'efectivo', 'efectivo', 'tarjeta', 'tarjeta', 'tarjeta', 'tarjeta', 'transferencia'];
export function quienCobra(e, suc, t) { // a esa hora, en la caja que no llevas tú
  const hay = e.asistencia.filter((a) => a.dia === inicioDia(0) && a.emp !== e.turno?.emp && empleadoDe(a.emp).suc === suc && a.entrada <= t && (!a.salida || a.salida > t)).map((a) => a.emp);
  return hay.find((x) => empleadoDe(x).turno !== 'e') || hay[0] || encargadoDe(suc).id;
}
export const nuevoId = () => Math.random().toString(36).slice(2, 9);

// curva de clientes por hora (UNA sucursal, día entre semana, tickets por hora)
// los días que no se abre: domingos, Navidad y Año Nuevo (por confirmar con el negocio)
export const cierra = (t) => { const d = new Date(t); const f = d.getMonth() * 100 + d.getDate(); return d.getDay() === 0 || f === 1 || f === 1125; };
// el n-ésimo día que sí se abre, hacia atrás (−) o hacia adelante (+)
export function habil(n) {
  const d = new Date(inicioDia(0));
  for (let k = Math.abs(n); k > 0;) { d.setDate(d.getDate() + Math.sign(n)); if (!cierra(d)) k -= 1; }
  return d.getTime();
}
export const CAFES = { 7: 18, 8: 22, 9: 13, 10: 7, 11: 4 }; // cafés del club por hora en una barra de peso 1
export const CURVA = { 7: 15, 8: 19, 9: 15, 10: 11, 11: 9, 12: 9, 13: 11, 14: 10, 15: 7, 16: 8, 17: 9, 18: 8, 19: 5, 20: 3 };
export const FACTOR_DIA = [0, 1, 1.05, 1, 1.05, 0.95, 0.7]; // dom..sáb (zona universitaria; en domingo no se abre)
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
].filter(Boolean).join(', ');

// ── siembra ─────────────────────────────────────────────────────────────────
export const NOMBRES = ['Andrea', 'Sofía', 'Valeria', 'Diego', 'Emilio', 'Mariana', 'Ximena', 'Santiago', 'Regina', 'Fernanda', 'Paula', 'Daniela', 'Camila', 'Renata', 'Luis', 'Jorge', 'Iván', 'Pablo', 'Sebastián', 'Natalia', 'Ana', 'María José', 'Carlos', 'Héctor', 'Montserrat', 'Alejandro', 'Rodrigo', 'Lucía', 'Isabel', 'Andrés', 'Tomás', 'Gabriela', 'Karla', 'Brenda', 'Óscar', 'Miguel', 'Valentina', 'Julia', 'Leonardo', 'Emiliano', 'Frida', 'Bruno', 'Aranza', 'Mauricio', 'Itzel'];
const APELLIDOS = ['Ruiz', 'García', 'Hernández', 'López', 'Martínez', 'Pérez', 'Sánchez', 'Ramírez', 'Flores', 'Torres', 'Morales', 'Vargas', 'Castillo', 'Romero', 'Herrera', 'Medina', 'Aguilar', 'Juárez', 'Domínguez', 'Rosas', 'Cortés', 'Bravo', 'Espinosa', 'Montiel', 'Toxqui', 'Zepeda', 'Cuautle', 'Tlapa'];

// La historia sale de aquí y lo de hoy lo arma ponerAlDia, el mismo que mueve el día con el reloj.
// Fuera de horario la demo amanece a las 8:30 am simuladas: si no, quien la abra de noche
// vería todo cerrado. El reloj de las pantallas lo marca.
const fueraDeHora = (t) => t < inicioDia(0) + 7 * 3600000 || t >= inicioDia(0) + 21 * 3600000;
function sembrar(cuando = null) {
  const real = Date.now(); const ahora = cuando ?? (fueraDeHora(real) ? inicioDia(0) + 8.5 * 3600000 : real);
  const e = sembrarHistoria(ahora); e.fuera = cuando == null && fueraDeHora(real); // se puso a las 8:30 porque estaba cerrado, nadie lo pidió
  e.desfase = cuando != null || e.fuera ? ahora - real : 0; e.momento = e.desfase ? 'manana' : 'real';
  return ponerAlDia(e);
}
function sembrarHistoria(ahora) {
  const r = azar(Math.floor(inicioDia(0) / DIA) * 7919);
  const hoy = inicioDia(0);

  // socios: ~110 por sucursal. vence = alta + múltiplos de 30 días
  const socios = [];
  let folio = 100;
  SUCURSALES.forEach((s) => {
    const n = Math.round(108 * s.peso);
    for (let i = 0; i < n; i++) {
      folio += 1; if (folio === 142 || folio === 388) folio += 1; // esos dos pases son de Andrea y Diego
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
      const usos30 = vence < hoy ? Math.floor(fiel * 10) : fiel > 0.95 ? 23 + Math.floor((fiel - 0.95) * 80) : Math.floor(6 + fiel * 18); // hasta 26, los días que se abre al mes
      // "en riesgo": activo pero sin venir hace 7+ días
      const ultima = vence >= hoy && r() < 0.14 ? hoy - (7 + Math.floor(r() * 12)) * DIA - 9 * 3600000 : hoy - Math.floor(r() * 4) * DIA - (7 + r() * 4) * 3600000;
      socios.push({
        id: `s${folio}`, nombre, tel: `222 ${100 + Math.floor(r() * 899)} ${1000 + Math.floor(r() * 8999)}`,
        codigo: `BC-${String(folio).padStart(4, '0')}`, termo: elegir(r, TERMOS).id, suc: s.id,
        alta, vence, usos30, sellos: vence < hoy ? usos30 : Math.round((usos30 * (30 - Math.round((vence - hoy) / DIA))) / 30), ultima, gasto30: Math.round(usos30 * (20 + r() * 60) + r() * 180), hoy: 0, auto: vence >= hoy && r() < 0.55,
        probadas: 2 + Math.floor(r() * 9), temprano: Math.floor(r() * 6), invito: r() < 0.18,
      });
    }
  });

  // las cuentas de prueba. Andrea está por llenar su pase (19 de 20): su mes de club empezó hace los días que hagan falta para que quepan
  const abiertos = (d) => Array.from({ length: d }, (_, i) => i + 1).filter((n) => !cierra(inicioDia(-n))).length;
  let queda = 6; while (abiertos(30 - queda) < 21) queda -= 1;
  const haceDias = (d) => { let n = d; while (cierra(inicioDia(-n))) n -= 1; return hoy - n * DIA; }; // ese día, o el siguiente que abrieron
  const bravo = haceDias(31); // la primera vez que fue a Paseo Bravo
  const andrea = {
    id: 'andrea', nombre: 'Andrea Ruiz', tel: '222 318 4420', correo: 'andrea@demo.mx', codigo: 'BC-0142', termo: 'mostaza', suc: 'upaep',
    alta: hoy - (120 - queda) * DIA, vence: hoy + queda * DIA, usos30: 0, sellos: 19, ultima: 0, gasto30: 0, hoy: 0,
    probadas: ['americano', 'latte', 'icedlatte', 'taro', 'coldbrew', 'mango', 'capuchino'], temprano: 3, invito: false, racha: 6, premiosUsados: { 5: haceDias(9) + 9 * 3600000 }, cuenta: true, auto: true, pasaporte: { upaep: haceDias(120 - queda) + 9 * 3600000, bravo: bravo + 9 * 3600000 },
  };
  const diego = {
    id: 'diego', nombre: 'Diego Hernández', tel: '222 455 0912', correo: 'diego@demo.mx', codigo: 'BC-0388', termo: 'negro', suc: 'medicina',
    alta: hoy - 63 * DIA, vence: hoy - 3 * DIA, usos30: 0, sellos: 11, ultima: 0, gasto30: 0, hoy: 0,
    probadas: ['americano', 'espresso', 'coldbrew'], temprano: 1, invito: false, racha: 0, cuenta: true, auto: false, pasaporte: { medicina: haceDias(60) + 9 * 3600000 },
  };
  socios.unshift(andrea, diego);

  // historial de su app: 40 días. Los cafés gratis de su mes de club son sus sellos; los de los últimos 30 días, `usos30`
  const historial = [];
  const contar = (s, corre, sucDe, gustos, hasta) => { // `corre` = hace cuántos días empezó su mes
    const dias = []; for (let d = 40; d >= hasta; d--) if (!cierra(inicioDia(-d))) dias.push(d);
    const mes = dias.filter((d) => d <= corre); const fijos = mes.slice(-s.racha - 1); // su racha seguida, y antes de ella un día que no fue
    const sueltos = mes.slice(0, mes.length - fijos.length).map((d) => [r(), d]).sort((a, b) => a[0] - b[0]).slice(0, Math.max(0, s.sellos - s.racha)).map((x) => x[1]);
    const si = new Set([...fijos.slice(s.racha ? 1 : fijos.length), ...sueltos, ...dias.filter((d) => d > corre && (hoy - d * DIA === bravo || r() < 0.7))]);
    dias.filter((d) => si.has(d)).forEach((d) => {
      const t = hoy - d * DIA + (7.4 + r() * 2.4) * 3600000;
      historial.push({ id: nuevoId(), socio: s.id, t, tipo: 'gratis', suc: sucDe(hoy - d * DIA), texto: 'Americano en tu termo', total: 0 });
      if (r() >= 0.32) return;
      const it = itemDe(elegir(r, gustos)); historial.push({ id: nuevoId(), socio: s.id, t: t + 60000, tipo: 'compra', suc: s.suc, texto: it.nombre, total: Math.round(it.precio * 0.85) });
    });
    const ultimos = historial.filter((x) => x.socio === s.id && x.t >= hoy - 29 * DIA); s.usos30 = ultimos.filter((x) => x.tipo === 'gratis').length;
    s.gasto30 = ultimos.reduce((n, x) => n + x.total, 0); s.ultima = Math.max(...historial.filter((x) => x.socio === s.id).map((x) => x.t));
  };
  contar(andrea, 30 - queda, (t) => (t === bravo || (t > bravo && r() < 0.2) ? 'bravo' : 'upaep'), ['latte', 'capuchino', 'taro', 'icedlatte', 'mango', 'coldbrew'], 1);
  contar(diego, 33, () => 'medicina', ['espresso', 'coldbrew'], 4);

  // ventas de 30 días hacia atrás (agregadas por sucursal)
  const hoyHoras = {};
  const hist = {};
  SUCURSALES.forEach((s) => {
    hoyHoras[s.id] = {};
    hist[s.id] = [];
    for (let d = 30; d >= 1; d--) {
      const f = cierra(inicioDia(-d)) ? 0 : FACTOR_DIA[new Date(inicioDia(-d)).getDay()];
      const t = Math.round(150 * s.peso * f * (0.86 + r() * 0.28));
      hist[s.id].push({ dia: hoy - d * DIA, ventas: Math.round(t * TICKET_PROMEDIO * (0.9 + r() * 0.2)), tickets: t, gratis: Math.round(62 * s.peso * f * (0.8 + r() * 0.35)), nuevos: Math.floor(r() * 4 * s.peso * (f ? 1 : 0.4)), renov: Math.floor(r() * 6 * s.peso * (f ? 1 : 0.6)) }); // en domingo, solo por la app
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
    if (cierra(dia)) continue;
    EQUIPO.forEach((p) => {
      const tu = turnoEn(p.suc, p.turno);
      if ((p.id === 'e9' && d === 5) || (p.id === 'e3' && d === 8)) return; // faltas
      let tarde = -8 + r() * 11;
      if ((p.id === 'e7' && (d === 2 || d === 9)) || (p.id === 'e12' && d === 4) || (p.id === 'e4' && (d === 3 || d === 10))) tarde = 12 + r() * 14;
      const entrada = dia + tu.entra * 3600000 + tarde * MIN;
      const salida = p.id === 'e10' && d === 3 ? null : dia + tu.sale * 3600000 + (r() * 12 - 2) * MIN;
      asistencia.push({ id: nuevoId(), emp: p.id, dia, entrada, salida });
    });
  }
  // bitácora con historia: un corte de ayer con faltante, una cancelación
  const bitacora = [
    { id: nuevoId(), t: habil(-1) + 20.1 * 3600000, suc: 'medicina', tipo: 'corte', texto: 'Corte de Iván Luna: faltaron $85 en efectivo', monto: -85, quien: 'e7' },
    { id: nuevoId(), t: habil(-1) + 14.8 * 3600000, suc: 'upaep', tipo: 'corte', texto: 'Corte de Luis Mora: cuadró exacto', monto: 0, quien: 'e2' },
    { id: nuevoId(), t: habil(-1) + 11.3 * 3600000, suc: 'bravo', tipo: 'cancelacion', texto: 'Cancelación de $124 (bebida equivocada) autorizada por Mariana Téllez', monto: 124, quien: 'e8' },
    { id: nuevoId(), t: habil(-2) + 19 * 3600000, suc: 'huexo', tipo: 'merma', texto: 'Merma: 2 L de leche (se cortó)', quien: 'e11' },
    // UPAEP (la sucursal de la demo) con una semana de historia, para que la bitácora no se vea vacía
    { id: nuevoId(), t: habil(-1) + 10.4 * 3600000, suc: 'upaep', tipo: 'merma', texto: 'Merma: 1 L de leche (se cortó en el refri)', quien: 'e1' },
    { id: nuevoId(), t: habil(-1) + 7.1 * 3600000, suc: 'upaep', tipo: 'fondo', texto: 'Fondo de Ana Paula Cruz no cuadró: faltaron $20.00. Motivo: un billete de $20 se quedó en el cajón de ayer', monto: -20, quien: 'e4' },
    { id: nuevoId(), t: habil(-2) + 21.2 * 3600000, suc: 'upaep', tipo: 'corte', texto: 'Corte de Karla Méndez: sobraron $10.00 en efectivo. Fueron 96 tickets, $5,870', monto: 10, quien: 'e3' },
    { id: nuevoId(), t: habil(-2) + 12.6 * 3600000, suc: 'upaep', tipo: 'cancelacion', texto: 'Cancelación del folio 987 ($58): el socio ya tenía su americano del día. Autorizó Fernanda Ríos', monto: 58, quien: 'e1' },
    { id: nuevoId(), t: habil(-4) + 16.3 * 3600000, suc: 'upaep', tipo: 'merma', texto: 'Merma: 1 L de leche de avena (caducó)', quien: 'e1' },
    { id: nuevoId(), t: habil(-5) + 9 * 3600000, suc: null, tipo: 'precio', texto: 'Precio de Matcha latte: ahora $68' },
    // los retardos salen de Asistencia, para que digan lo mismo en los dos lados
    ...asistencia.filter((a) => a.dia < hoy && retardoMin(a) > 10).map((a) => ({ id: nuevoId(), t: a.entrada, suc: empleadoDe(a.emp).suc, tipo: 'retardo', texto: `${empleadoDe(a.emp).nombre} checó con ${retardoMin(a)} min de retardo`, quien: a.emp })),
  ].sort((a, b) => b.t - a.t);

  // cajas: las otras barras las mueve el reloj (`sola`); la caja 1 de UPAEP, quien usa la demo
  const cajas = Object.fromEntries(SUCURSALES.map((s) => [s.id, { abierta: false, emp: null, fondo: NEGOCIO.fondo, t: hoy + s.abre * 3600000, movs: [], ventas: [], sola: s.id !== 'upaep' }]));

  return {
    v: 1, dia: hoy, desfase: 0, sesion: null,
    club: { precio: 125, dias: 30, desde: 7, hasta: 12, descuento: 0.15, premioPasaporte: 'Una bebida de especialidad' },
    precios: {}, agotados: {},
    socios, historial, hoyHoras, hist, insumos, asistencia, pedidos: [], bitacora, cajas,
    tickets: [], mermas: [
      { id: nuevoId(), t: habil(-1) + 10.4 * 3600000, suc: 'upaep', ins: 'leche', cant: 1000, motivo: 'Se cortó', emp: 'e1' }, { id: nuevoId(), t: habil(-2) + 19 * 3600000, suc: 'huexo', ins: 'leche', cant: 2000, motivo: 'Se cortó', emp: 'e11' },
      { id: nuevoId(), t: habil(-4) + 16.3 * 3600000, suc: 'upaep', ins: 'vegetal', cant: 1000, motivo: 'Caducó', emp: 'e1' }, { id: nuevoId(), t: habil(-6) + 12 * 3600000, suc: 'bravo', ins: 'fruta', cant: 1500, motivo: 'Caducó', emp: 'e8' },
    ], avisos: [], invitaciones: [], carrito: [], folio: 1840,
    op: sembrarOperacion({ ahora, hoy, hist }),
    turno: null, // el turno de quien usa la Caja de la demo
  };
}

// ── almacén ─────────────────────────────────────────────────────────────────
const LLAVE = 'demo_barista_v9'; // v9: los sellos van por mes de membresía · v8 (26-dic-2026): el día avanza con el reloj (aldia.js) · v7: un mes de limpieza con la norma · v6: premios usados y pines · v5: operación (e.op) y pasaporte
let estadoActual = null;
const oyentes = new Set();
function leerFresco() {
  try { const t = localStorage.getItem(LLAVE); if (t) { const e = JSON.parse(t); if (e.v === 1 && e.op) return e; } } catch { /* sin almacenamiento */ }
  return null;
}
function guardar() { try { localStorage.setItem(LLAVE, JSON.stringify(estadoActual)); } catch { /* lleno o bloqueado */ } }
function avisar() { oyentes.forEach((f) => f()); }
function obtener() {
  if (!estadoActual) {
    estadoActual = leerFresco();
    if (!estadoActual || estadoActual.dia !== inicioDia(0)) estadoActual = sembrar();
    // amaneció a las 8:30 porque estaba cerrado; si vuelve horas después y ya abrieron, va con la hora real
    else if (estadoActual.fuera && !fueraDeHora(Date.now()) && Date.now() - (estadoActual.alDia - estadoActual.desfase) > 2 * 3600000) estadoActual = regresar(estadoActual, Date.now(), 'real');
    else ponerAlDia(estadoActual);
    try { [1, 2, 3, 4, 5, 6, 7, 8].forEach((n) => localStorage.removeItem(`demo_barista_v${n}`)); } catch { /* */ } // las siembras viejas ya no se leen
    guardar();
  }
  return estadoActual;
}
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (ev) => { if (ev.key === LLAVE && ev.newValue) { try { estadoActual = JSON.parse(ev.newValue); avisar(); } catch { /* */ } } });
}
export function cambiar(fn) { const e = leerFresco() || obtener(); const copia = structuredClone(e); const r = fn(copia); estadoActual = copia; guardar(); avisar(); return r; }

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

// ── reloj de la demo (en la guía) ───────────────────────────────────────────
export const ahoraDe = (e) => Date.now() + (e?.desfase || 0);
export const horaDecimal = (e) => { const d = new Date(ahoraDe(e)); return d.getHours() + d.getMinutes() / 60; };
export const MOMENTOS = [
  { id: 'real', h: null, t: 'Hora real', d: 'Como vaya el día' }, { id: 'manana', h: 8.5, t: '8:30 a.m.', d: 'Café gratis' },
  { id: 'cambio', h: 14.9, t: '2:54 p.m.', d: 'Cambio de turno' }, { id: 'noche', h: 20.5, t: '8:30 p.m.', d: 'Casi cerrando' },
];
export const momentosDe = () => MOMENTOS.filter((m) => m.h != null || !fueraDeHora(Date.now())); // de noche no hay «hora real»: está cerrado
// Regresar el reloj empieza el día otra vez; lo que ya configuraste y tus cuentas se quedan.
function regresar(e, ahora, momento) {
  const n = sembrar(ahora); n.momento = momento; if (momento === 'real') n.desfase = 0;
  ['club', 'precios', 'agotados', 'sesion', 'carrito', 'invitaciones'].forEach((k) => { n[k] = e[k]; });
  ['promos', 'permisos', 'horarios'].forEach((k) => { n.op[k] = e.op[k]; });
  const mias = e.socios.filter((s) => s.cuenta).map((s) => (s.hoy > ahora ? { ...s, hoy: 0, usos30: Math.max(0, s.usos30 - 1), sellos: Math.max(0, s.sellos - 1), ...(s.racha ? { racha: s.racha - 1 } : {}) } : s)); // su café de más tarde todavía no pasa
  n.socios = [...mias, ...n.socios.filter((s) => !s.cuenta)];
  n.historial = e.historial.filter((x) => x.t <= ahora); n.avisos = e.avisos.filter((x) => x.t <= ahora);
  return n;
}
export function irAMomento(id) {
  const { h } = MOMENTOS.find((m) => m.id === id); const meta = h == null ? Date.now() : inicioDia(0) + h * 3600000; const e = leerFresco() || obtener();
  if (meta >= ahoraDe(e)) cambiar((x) => { x.desfase = h == null ? 0 : meta - Date.now(); x.momento = id; x.fuera = false; ponerAlDia(x); });
  else { estadoActual = regresar(e, meta, id); guardar(); avisar(); }
}

// ── consultas ───────────────────────────────────────────────────────────────
export const socioDe = (e, id) => e.socios.find((s) => s.id === id);
export const socioPorCodigo = (e, c) => e.socios.find((s) => s.codigo.toUpperCase() === String(c || '').trim().toUpperCase());
export const yo = (e) => (e.sesion ? socioDe(e, e.sesion) : null);
export const diasRestantes = (e, s) => Math.ceil((s.vence - inicioDia(0)) / DIA);
export const activo = (e, s) => !!s && s.vence >= inicioDia(0);

// el siguiente día que abren: «mañana», o «el lunes» si hoy es sábado
export const proximoDia = () => (habil(1) === inicioDia(1) ? 'mañana' : `el ${new Date(habil(1)).toLocaleDateString('es-MX', { weekday: 'long' })}`);
const mayus = (t) => t[0].toUpperCase() + t.slice(1);

// ¿Le toca su café gratis ahora? → { ok, motivo, corto }
export function estadoCafe(e, s) {
  // `corto`, `tuyo` y `motivo` le hablan al socio; `equipo` y `detalle`, a quien atiende
  if (!s) return { ok: false, corto: 'Sin membresía', equipo: 'Sin club', motivo: 'No es socio del club.' };
  const cuando = proximoDia(e);
  if (!activo(e, s)) return { ok: false, corto: 'Membresía vencida', equipo: `Venció el ${fechaCorta(s.vence)}`, detalle: `Venció el ${fechaCorta(s.vence)}. Que renueve en caja o en la app.`, motivo: `Venció el ${fechaCorta(s.vence)}. Renueva y vuelve tu café de las mañanas.` };
  // ya lo pidió, pero todavía no lo tiene en la mano
  const va = s.hoy && e.pedidos.find((p) => p.socio === s.id && p.estado !== 'entregado' && p.items.some((l) => l.gratis));
  if (va) {
    const como = va.estado === 'listo' ? 'Está en la barra' : va.estado === 'preparando' || !va.folio ? 'Lo están preparando' : `Va en el pedido ${va.folio}`;
    return { ok: false, usado: true, va: va.estado, corto: 'Ya lo pediste', equipo: 'Ya pidió su café', detalle: `${como}. ${mayus(cuando)} le toca otro.`, tuyo: `${como}. ${mayus(cuando)} te espera otro.`, motivo: `Ya pediste tu café de hoy. ${como}.` };
  }
  if (s.hoy) return { ok: false, usado: true, corto: `Ya lo tomaste a ${lasDe(s.hoy)}`, equipo: `Ya tomó su café, a ${lasDe(s.hoy)}`, detalle: `Se lo sirvieron a ${lasDe(s.hoy)} ${mayus(cuando)} le toca otro.`, tuyo: `A ${lasDe(s.hoy)} ${mayus(cuando)} te espera otro.`, motivo: `Tu café de hoy ya lo tomaste a ${lasDe(s.hoy)}; ${cuando} desde las ${e.club.desde}:00 te espera otro.` };
  const h = horaDecimal(e);
  if (h < e.club.desde) return { ok: false, corto: `Desde las ${e.club.desde}:00`, equipo: `Su café empieza a las ${e.club.desde}:00`, detalle: `Su café gratis va de ${e.club.desde}:00 a ${e.club.hasta}:00.`, motivo: `Tu café gratis está disponible de ${e.club.desde}:00 a ${e.club.hasta}:00.` };
  if (h >= e.club.hasta) return { ok: false, tarde: true, cuando, corto: `${mayus(cuando)} te espera otro`, equipo: 'Ya pasó la hora de su café', detalle: `Su café gratis va de ${e.club.desde}:00 a ${e.club.hasta}:00. ${mayus(cuando)} le toca otro.`, tuyo: 'El café gratis es por la mañana.', motivo: `El café gratis es por la mañana. ${mayus(cuando)} te espera otro.` };
  return { ok: true, corto: 'Uno por mañana, en tu termo', equipo: 'Le toca su café de hoy', motivo: 'Acerca tu termo a la barra y listo.' };
}

export function totalesHoy(e, suc = null) {
  const lista = suc ? [suc] : SUCURSALES.map((s) => s.id);
  let ventas = 0; let tickets = 0; let gratis = 0; let socio = 0;
  lista.forEach((id) => Object.values(e.hoyHoras[id] || {}).forEach((h) => { ventas += h.ventas; tickets += h.tickets; gratis += h.gratis; socio += h.socio || 0; }));
  return { ventas, tickets, gratis, socio, promedio: tickets ? ventas / tickets : 0 };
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

// los días de esta semana que cubre la racha (termina hoy si ya lo tomó; si no, ayer)
export function semanaDe(e, s) {
  const hoy = (new Date(ahoraDe(e)).getDay() + 6) % 7; const con = new Set();
  for (let d = s.hoy ? 0 : -1, n = s.racha || 0; n > 0 && d > -60; d -= 1) if (d === 0 || !cierra(inicioDia(d))) { con.add(d); n -= 1; } // un día cerrado no corta la racha
  return ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, k) => ({ d, si: con.has(k - hoy), hoy: k === hoy, cerrado: k !== hoy && cierra(inicioDia(k - hoy)) }));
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
// los que pidió desde la app la cuenta que está abierta
export const misPedidos = (e, s) => e.pedidos.filter((p) => p.mio && p.socio === s.id);
export function iniciarSesion(id) { cambiar((e) => { e.sesion = id; }); }
export function cerrarSesion() { cambiar((e) => { e.sesion = null; e.carrito = []; }); }

export function avisarSocio(e, socio, texto, tipo = 'info') {
  if (socio === e.sesion || socio === 'andrea' || socio === 'diego') e.avisos.unshift({ id: nuevoId(), t: ahoraDe(e), texto, tipo, para: socio, leido: false });
  e.avisos = e.avisos.slice(0, 30);
}

export function hacerseSocio({ nombre, tel, correo, termo, suc, auto = true }) {
  return cambiar((e) => {
    e.folio += 1;
    const hoy = inicioDia(0);
    const s = {
      id: `n${nuevoId()}`, nombre: nombre.trim(), tel: tel || '', correo: correo || '', codigo: `BC-${String(900 + e.socios.length).padStart(4, '0')}`,
      termo, suc, alta: hoy, vence: hoy + e.club.dias * DIA, usos30: 0, sellos: 0, ultima: 0, gasto30: 0, hoy: 0, probadas: [], temprano: 0, invito: false, racha: 0, cuenta: true, nuevo: true, auto: !!auto,
    };
    e.socios.unshift(s);
    e.sesion = s.id;
    const h = new Date(ahoraDe(e)).getHours();
    const hh = e.hoyHoras[suc]; if (hh) { hh[h] = hh[h] || { ventas: 0, tickets: 0, gratis: 0, socio: 0 }; hh[h].ventas += e.club.precio; hh[h].tickets += 1; }
    avisarSocio(e, s.id, `¡Bienvenido al club, ${nombreCorto(s.nombre)}! Tu ${termoDe(termo).nombre.replace(/^./, (x) => x.toLowerCase())} te espera en ${sucursalDe(suc).nombre}.`, 'club');
    return s;
  });
}

export function renovar(id, origen = 'app', suc = null) { // la venta es de la barra donde paga
  return cambiar((e) => {
    const s = socioDe(e, id); if (!s) return null;
    const hoy = inicioDia(0);
    if (s.vence <= hoy) { // mes nuevo, pase nuevo; sus premios sin usar se le quedan
      s.mesAntes = { sellos: s.sellos || 0, premiosUsados: s.premiosUsados || {}, guardados: s.guardados || [] };
      s.guardados = premiosListos(s).map((x) => x.n); s.sellos = 0; s.premiosUsados = {};
    } else s.mesAntes = null;
    s.vence = Math.max(s.vence, hoy) + e.club.dias * DIA; // con club se suman a lo que le queda; vencido, desde hoy
    s.formas = { ...s.formas, [s.vence]: origen === 'caja' ? 'Pago en caja' : 'Pago en la app' };
    const h = new Date(ahoraDe(e)).getHours();
    const hh = e.hoyHoras[suc || s.suc]; if (hh) { hh[h] = hh[h] || { ventas: 0, tickets: 0, gratis: 0, socio: 0 }; hh[h].ventas += e.club.precio; hh[h].tickets += 1; }
    if (conHistorial(e, s)) e.historial.push({ id: nuevoId(), socio: s.id, t: ahoraDe(e), tipo: 'club', suc: suc || s.suc, texto: `Renovación del club (${origen === 'caja' ? 'en caja' : 'en la app'})`, total: e.club.precio });
    avisarSocio(e, s.id, `Tu club quedó renovado hasta el ${fechaCorta(s.vence)}.`, 'club');
    return s;
  });
}

// ── membresía tipo pilates: empieza un día, dura `club.dias` y vence o se cobra sola ──
// el mes que corre: de `inicio` a `fin`. Si renovó antes de tiempo, `vence` ya es más adelante, pero su mes sigue siendo este
export function periodoDe(e, s) {
  const mes = e.club.dias * DIA; const hoy = inicioDia(0); let inicio = s.vence - mes; while (inicio > hoy) inicio -= mes;
  return { inicio, fin: inicio + mes, vence: s.vence };
}
export const cobroAuto = (s) => !!s?.auto;
// pagos del club: uno por periodo desde el alta (el último es el que corre)
export function pagosDe(e, s) {
  const lista = [];
  for (let v = s.vence; v - e.club.dias * DIA >= s.alta - DIA && lista.length < 12; v -= e.club.dias * DIA) {
    const t = v - e.club.dias * DIA;
    lista.push({ t, hasta: v, total: e.club.precio, forma: s.formas?.[v] || (t - e.club.dias * DIA < s.alta - DIA ? 'Al hacerte socio' : s.auto && lista.length < 3 ? 'Cobro automático' : 'Pago en la app') });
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
export function entregarPremio(id, n) { cambiar((e) => { const s = socioDe(e, id); if (s && premiosListos(s).some((x) => x.n === n)) gastarPremios(s, [n], ahoraDe(e)); }); }
export function marcarWallet(id) { cambiar((e) => { const s = socioDe(e, id); if (s) s.wallet = true; }); }

// el café del día cuenta igual si lo sirve la barra, lo cobra la caja o se pide en la app
function tomarCafe(e, s, suc, t) {
  const h = new Date(t).getHours(); const hh = e.hoyHoras[suc]; hh[h] = hh[h] || { ventas: 0, tickets: 0, gratis: 0, socio: 0 }; hh[h].gratis += 1;
  s.hoy = t; s.ultima = t; sumarCafe(s); if (s.racha != null) s.racha += 1; if (h < 8) s.temprano = (s.temprano || 0) + 1;
}
// solo guardan historial las cuentas que se pueden abrir en la app
const conHistorial = (e, s) => s.id === 'andrea' || s.id === 'diego' || s.id === e.sesion;
// el café gratis y lo que pagó van en renglones aparte, para que la cuenta de cafés gratis salga bien
function apuntar(e, s, suc, t, folio, lineas, total) {
  if (!conHistorial(e, s)) return;
  const pagado = new Map(); lineas.filter((l) => !l.gratis).forEach((l) => { const n = itemDe(l.id).nombre; pagado.set(n, (pagado.get(n) || 0) + (l.cant || 1)); });
  if (lineas.some((l) => l.gratis)) e.historial.push({ id: nuevoId(), socio: s.id, folio, t, tipo: 'gratis', suc, texto: 'Americano en tu termo', total: 0 });
  if (pagado.size) e.historial.push({ id: nuevoId(), socio: s.id, folio, t: t + 1, tipo: total ? 'compra' : 'gratis', suc, texto: [...pagado].map(([n, c]) => (c > 1 ? `${c} × ${n}` : n)).join(', '), total });
}

// café gratis en la barra, con el lector
export function canjearCafe(id, suc, quien = null) {
  return cambiar((e) => {
    const s = socioDe(e, id);
    const st = estadoCafe(e, s);
    if (!st.ok) return { ok: false, ...st, socio: s };
    const t = ahoraDe(e);
    tomarCafe(e, s, suc, t); sellarPasaporte(e, s, suc); apuntar(e, s, suc, t, null, [{ id: 'americano', gratis: true }], 0);
    e.insumos[suc].cafe = Math.max(0, e.insumos[suc].cafe - 16);
    e.pedidos.push({ id: nuevoId(), suc, t, origen: 'termo', nombre: s.nombre, socio: s.id, items: [{ id: 'americano', nombre: 'Americano', mods: { termo: true }, gratis: true }], estado: 'preparando' });
    if (conHistorial(e, s)) avisarSocio(e, s.id, `Tu café de hoy ya va en tu termo.${quien ? ` Te lo sirve ${nombreCorto(empleadoDe(quien)?.nombre)}.` : ''}`, 'cafe');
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
export function agregarCarrito(linea) {
  cambiar((e) => {
    const igual = e.carrito.find((l) => l.id === linea.id && !l.gratis && !linea.gratis && JSON.stringify(l.mods) === JSON.stringify(linea.mods));
    if (igual) igual.cant += linea.cant || 1; else e.carrito.push({ ...linea, key: nuevoId() });
  });
}
export function cantidadCarrito(key, cant) { cambiar((e) => { e.carrito = cant > 0 ? e.carrito.map((l) => (l.key === key ? { ...l, cant } : l)) : e.carrito.filter((l) => l.key !== key); }); }
// va a pagar un americano teniendo el del día: se lo cambiamos por el suyo, en su termo
export function usarGratis(key) {
  cambiar((e) => {
    const l = e.carrito.find((x) => x.key === key); if (!l || e.carrito.some((x) => x.gratis)) return;
    if (l.cant > 1) l.cant -= 1; else e.carrito = e.carrito.filter((x) => x.key !== key);
    e.carrito.unshift({ id: 'americano', mods: { termo: true }, cant: 1, gratis: true, key: nuevoId() });
  });
}
export function quitarCarrito(key) { cambiar((e) => { e.carrito = e.carrito.filter((l) => l.key !== key); }); }
export function vaciarCarrito() { cambiar((e) => { e.carrito = []; }); }

function descontar(e, suc, lineas, signo = 1) { // con −1 los regresa
  const quita = (ins, q) => { e.insumos[suc][ins] = Math.max(0, (e.insumos[suc][ins] ?? 0) - q * signo); };
  lineas.forEach((l) => {
    const it = itemDe(l.id); if (!it) return;
    const k = l.mods?.tamano === 'grande' ? 1.3 : 1;
    Object.entries(it.receta).forEach(([ins, c]) => {
      let clave = ins;
      if (ins === 'leche' && (l.mods?.leche === 'avena' || l.mods?.leche === 'almendra')) clave = 'vegetal';
      if (l.mods?.termo && (ins === 'vasoCal' || ins === 'vasoFrio')) return;
      const q = (ins === 'vasoCal' || ins === 'vasoFrio' || INSUMOS[ins].u === 'pz') ? c : c * k;
      quita(clave, q * (l.cant || 1));
    });
    if ((l.mods?.extras || []).some((x) => x !== 'shot')) quita('jarabe', 20);
    if ((l.mods?.extras || []).includes('shot')) quita('cafe', 9);
  });
}

function sumarHora(e, suc, total, socio) {
  const h = new Date(ahoraDe(e)).getHours();
  const hh = e.hoyHoras[suc]; hh[h] = hh[h] || { ventas: 0, tickets: 0, gratis: 0, socio: 0 };
  hh[h].ventas += total; hh[h].tickets += 1; if (socio) hh[h].socio = (hh[h].socio || 0) + 1;
}

// desbloquea bebidas nuevas y devuelve cuáles fueron
function desbloquear(s, lineas, tk) { // las apunta en el ticket, por si se cancela
  if (!s || !Array.isArray(s.probadas)) return [];
  const nuevas = [...new Set(lineas.map((l) => l.id))].filter((id) => itemDe(id) && itemDe(id).cat !== 'pan' && !s.probadas.includes(id));
  s.probadas.push(...nuevas); if (nuevas.length) tk.nuevas = nuevas;
  return nuevas.map((id) => itemDe(id).nombre);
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
    const tk = { id: nuevoId(), folio: e.folio, suc, caja: 'app', t, lineas, total, pago: 'tarjeta', socio: s?.id || null, vino: s?.ultima, origen: 'app' }; e.tickets.unshift(tk);
    if (s && conCafe(tk)) tomarCafe(e, s, suc, t);
    sumarHora(e, suc, total, !!s);
    descontar(e, suc, lineas);
    const nuevas = desbloquear(s, lineas, tk);
    if (s) {
      s.gasto30 += total; s.ultima = t; if (sellarPasaporte(e, s, suc)) tk.pin = true; apuntar(e, s, suc, t, tk.folio, lineas, total);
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
    if (!e.op.permisos[emp]?.cobrar) return { ok: false, motivo: `${p.nombre} no tiene permiso de cobrar. Lo cambia el dueño en Equipo.` };
    const t = ahoraDe(e);
    let a = asistenciaHoy(e, emp);
    if (!a || a.salida) {
      a = { id: nuevoId(), emp, dia: inicioDia(0), entrada: t, salida: null, segundo: !!a };
      // DEMO: el turno de la caja 1 empieza cuando alguien abre la demo (si no, a las 9 am salía "151 min tarde")
      if (!a.segundo && emp === cajeroDe((t - inicioDia(0)) / 3600000)) a.prog = t - 3 * MIN;
      if (a.segundo) a.prog = t; // el segundo turno del día no cuenta como retardo
      e.asistencia.push(a);
    }
    e.turno = { emp, suc, entrada: a.entrada, fase: 'limpieza', momento: momentoEntrada(e, suc) }; // primero limpia (quien cobra también limpia), luego abre caja
    const rm = retardoMin(a);
    if (rm > 10) e.bitacora.unshift({ id: nuevoId(), t, suc, tipo: 'retardo', texto: `${p.nombre} checó con ${rm} min de retardo`, quien: emp });
    return { ok: true, retardo: rm, segundo: a.segundo };
  });
}

export function abrirCaja(suc, emp, contado, motivo) {
  cambiar((e) => {
    const c = e.cajas[suc];
    const dif = Math.round((contado - NEGOCIO.fondo) * 100) / 100;
    Object.assign(c, { abierta: true, emp, fondo: contado, t: ahoraDe(e), movs: [], ventas: [], cerro: null });
    if (dif !== 0) e.bitacora.unshift({ id: nuevoId(), t: ahoraDe(e), suc, tipo: 'fondo', texto: `Fondo de ${empleadoDe(emp).nombre} no cuadró: ${dif > 0 ? 'sobraron' : 'faltaron'} ${dinero2(Math.abs(dif))}. Motivo: ${motivo || '—'}`, monto: dif, quien: emp });
    if (e.turno?.suc === suc && e.turno.emp === emp) e.turno.fase = 'vender'; // el encargado también puede abrir la de otra barra
  });
}

export function cobrar({ suc, lineas, socio, pago, recibido, emp, cupon, premios = [] }) {
  return cambiar((e) => {
    const s = socio ? socioDe(e, socio) : null;
    const listos = s ? premiosListos(s).map((x) => x.n).filter((n) => n !== 12 || estadoCafe(e, s).ok) : []; const baja = rebajaPremios(e, premios.filter((n) => listos.includes(n)), lineas, activo(e, s));
    const usados = Object.keys(baja).map(Number).filter((n) => baja[n] > 0); const premio = usados.reduce((n, x) => n + baja[x], 0);
    const suma = lineas.reduce((n, l) => n + precioLinea(e, l, activo(e, s)), 0) - premio;
    const rebaja = Math.min(suma, descuentoPromo(e, cupon, lineas, activo(e, s)));
    const total = suma - rebaja;
    if (rebaja) { const p = promoDe(e, cupon); p.usos += 1; p.venta += total; p.barras = { ...p.barras, [suc]: (p.barras?.[suc] || 0) + 1 }; }
    e.folio += 1;
    const t = ahoraDe(e);
    const tk = { id: nuevoId(), folio: e.folio, suc, caja: 'caja1', t, lineas, total, pago, recibido: pago === 'efectivo' ? recibido : total, socio: s?.id || null, emp, origen: 'caja', vino: s?.ultima, ...(rebaja ? { cupon: cupon.toUpperCase(), rebaja } : {}), ...(premio ? { premio, premios: usados } : {}) };
    e.tickets.unshift(tk);
    e.cajas[suc].ventas.push(tk.id);
    sumarHora(e, suc, total, !!s);
    descontar(e, suc, lineas);
    const bebidas = lineas.filter((l) => itemDe(l.id)?.cat !== 'pan');
    if (bebidas.length) e.pedidos.push({ id: nuevoId(), suc, t, origen: 'caja', folio: e.folio, nombre: s ? s.nombre : `Folio ${e.folio}`, socio: s?.id, items: bebidas.map((l) => ({ id: l.id, nombre: itemDe(l.id).nombre, mods: l.mods, cant: l.cant || 1, gratis: l.gratis })), estado: 'nuevo' });
    if (s) {
      s.gasto30 += total; s.ultima = t; if (sellarPasaporte(e, s, suc)) tk.pin = true;
      if (usados.length) { const viejos = gastarPremios(s, usados, t); if (viejos.length) tk.guardados = viejos; }
      if (conCafe(tk)) tomarCafe(e, s, suc, t);
      const nuevas = desbloquear(s, lineas, tk);
      apuntar(e, s, suc, t, tk.folio, lineas, total);
      if (conHistorial(e, s)) nuevas.forEach((n) => avisarSocio(e, s.id, `Bebida desbloqueada: ${n}`, 'reto'));
    }
    return tk;
  });
}

// membresía cobrada en caja (alta o renovación): entra al corte como cualquier venta.
// hacerseSocio/renovar ya la suman a las ventas por hora; aquí solo queda el ticket.
export function ticketClub({ suc, socio, tipo, pago, recibido, emp, antes }) {
  return cambiar((e) => {
    e.folio += 1;
    const total = e.club.precio;
    const tk = { id: nuevoId(), folio: e.folio, suc, caja: 'caja1', t: ahoraDe(e), lineas: [], club: tipo, total, pago, recibido: pago === 'efectivo' ? recibido : total, socio, emp, origen: 'caja', ...(antes ? { antes } : {}) }; // `antes` = hasta cuándo tenía club, por si se cancela
    const s = socioDe(e, socio); if (s?.mesAntes) { tk.mes = s.mesAntes; s.mesAntes = null; } // y cómo iba su pase, si empezó otro
    e.tickets.unshift(tk);
    e.cajas[suc].ventas.push(tk.id);
    const suyo = e.historial.findLast((x) => x.socio === socio && x.tipo === 'club' && !x.folio); if (suyo) suyo.folio = e.folio;
    return tk;
  });
}

// cancelar deja todo como estaba: la venta, el cupón, los insumos si la barra no lo ha empezado, y del socio su
// club, su café del día, sus premios, su pin de la barra y su historial
export function anularTicket(e, tk, motivo, autoriza) {
  if (!tk || tk.cancelado) return false;
  tk.cancelado = { t: ahoraDe(e), motivo, autoriza };
  const gratis = conCafe(tk);
  const hh = e.hoyHoras[tk.suc][new Date(tk.t).getHours()];
  if (hh) { hh.ventas = Math.max(0, hh.ventas - tk.total); hh.tickets = Math.max(0, hh.tickets - 1); if (tk.socio && !tk.club && hh.socio) hh.socio -= 1; if (gratis && hh.gratis) hh.gratis -= 1; }
  if (e.pedidos.some((p) => p.folio === tk.folio && p.estado === 'nuevo')) { descontar(e, tk.suc, tk.lineas, -1); e.pedidos = e.pedidos.filter((p) => p.folio !== tk.folio); }
  const promo = tk.cupon && e.op.promos.find((p) => p.codigo === tk.cupon); if (promo) { promo.usos -= 1; promo.venta -= tk.total; if (promo.barras?.[tk.suc]) promo.barras[tk.suc] -= 1; }
  const s = tk.socio ? socioDe(e, tk.socio) : null; if (!s) return true;
  e.historial = e.historial.filter((h) => !(h.folio === tk.folio && h.socio === s.id));
  if (tk.club) { s.vence = tk.antes ?? inicioDia(-1); Object.assign(s, tk.mes); return true; }
  s.gasto30 = Math.max(0, s.gasto30 - tk.total);
  if (tk.premios) { const viejos = tk.guardados || []; if (viejos.length) s.guardados = [...(s.guardados || []), ...viejos]; s.premiosUsados = Object.fromEntries(Object.entries(s.premiosUsados || {}).filter(([n]) => !tk.premios.includes(Number(n)) || viejos.includes(Number(n)))); }
  if (tk.pin && s.pasaporte) delete s.pasaporte[tk.suc];
  if (s.ultima === tk.t) s.ultima = tk.vino;
  if (tk.nuevas) s.probadas = s.probadas.filter((id) => !tk.nuevas.includes(id) || e.tickets.some((x) => !x.cancelado && x.socio === s.id && x.lineas.some((l) => l.id === id)));
  if (gratis) { s.hoy = 0; sumarCafe(s, -1); if (s.racha) s.racha -= 1; if (new Date(tk.t).getHours() < 8 && s.temprano) s.temprano -= 1; }
  return true;
}
export function cancelarTicket(id, motivo, autoriza, que = 'Cancelación') {
  cambiar((e) => {
    const tk = e.tickets.find((x) => x.id === id); if (!anularTicket(e, tk, motivo, autoriza)) return;
    e.bitacora.unshift({ id: nuevoId(), t: ahoraDe(e), suc: tk.suc, tipo: 'cancelacion', texto: `${que} del folio ${tk.folio} (${dinero(tk.total)}): ${motivo}. Autorizó ${empleadoDe(autoriza)?.nombre}`, monto: tk.total, quien: autoriza });
  });
}

export function movimientoCaja(suc, tipo, monto, motivo, emp) {
  cambiar((e) => { e.cajas[suc].movs.push({ id: nuevoId(), t: ahoraDe(e), tipo, monto, motivo, emp }); });
}

export function resumenCaja(e, suc) {
  const c = e.cajas[suc];
  const tks = e.tickets.filter((t) => c.ventas.includes(t.id) && !t.cancelado);
  const por = { efectivo: 0, tarjeta: 0, transferencia: 0 };
  if (c.sola) { // las otras barras no guardan cada ticket: su turno sale de lo vendido por hora
    const xs = Object.entries(e.hoyHoras[suc]).filter(([h]) => c.turno !== 't' || +h >= 15).map((x) => x[1]); const suma = (k) => (c.abierta ? xs.reduce((n, x) => n + x[k], 0) : 0);
    const total = suma('ventas'); por.efectivo = Math.round(total * 0.34); por.transferencia = Math.round(total * 0.1); por.tarjeta = total - por.efectivo - por.transferencia;
    const mov = (tipo) => c.movs.filter((m) => m.tipo === tipo).reduce((n, m) => n + m.monto, 0);
    return { tickets: suma('tickets'), total, por, entradas: mov('entrada'), salidas: mov('salida'), efectivoEsperado: c.fondo + por.efectivo + mov('entrada') - mov('salida'), gratis: suma('gratis') };
  }
  tks.forEach((t) => { por[t.pago] = (por[t.pago] || 0) + t.total; });
  const entradas = c.movs.filter((m) => m.tipo === 'entrada').reduce((n, m) => n + m.monto, 0);
  const salidas = c.movs.filter((m) => m.tipo === 'salida').reduce((n, m) => n + m.monto, 0);
  const efectivoEsperado = c.fondo + por.efectivo + entradas - salidas;
  return { tickets: tks.length, total: tks.reduce((n, t) => n + t.total, 0), por, entradas, salidas, efectivoEsperado, gratis: tks.filter(conCafe).length };
}

// corte CIEGO: la cajera cuenta sin ver lo esperado; la diferencia la ven encargada y dueño
export function hacerCorte(suc, contado) {
  return cambiar((e) => {
    const r = resumenCaja(e, suc);
    const dif = Math.round((contado - r.efectivoEsperado) * 100) / 100;
    const emp = e.cajas[suc].emp;
    e.bitacora.unshift({ id: nuevoId(), t: ahoraDe(e), suc, tipo: 'corte', texto: `Corte de ${empleadoDe(emp)?.nombre}: ${dif === 0 ? 'cuadró exacto' : `${dif > 0 ? 'sobraron' : 'faltaron'} ${dinero2(Math.abs(dif))} en efectivo`}. ${r.tickets === 1 ? 'Fue 1 ticket' : `Fueron ${r.tickets} tickets`}, ${dinero(r.total)}`, monto: dif, quien: emp });
    if (Math.abs(dif) > e.op.tolerancia) avisarDueno(e, 'caja', suc, `${dif > 0 ? 'Sobraron' : 'Faltaron'} ${dinero2(Math.abs(dif))} en el corte de ${empleadoDe(emp)?.nombre}`);
    e.op.movs.unshift(...e.cajas[suc].movs.map((m) => ({ ...m, suc })));
    e.cajas[suc] = { abierta: false, emp: null, fondo: NEGOCIO.fondo, t: ahoraDe(e), movs: [], ventas: [], cerro: { emp, t: ahoraDe(e) } };
    const a = asistenciaHoy(e, emp); if (a && !a.salida) a.salida = ahoraDe(e);
    if (e.turno?.suc === suc && e.turno.emp === emp) e.turno = { ...e.turno, fase: 'cerrado', resumen: { tickets: r.tickets, total: r.total } };
    return { tickets: r.tickets, total: r.total };
  });
}
export function salirTurno() { cambiar((e) => { e.turno = null; }); }

// ── acciones: encargado y dueño ─────────────────────────────────────────────
export function registrarMerma(suc, ins, cant, motivo, emp, foto = null) {
  cambiar((e) => {
    cant = Math.min(cant, e.insumos[suc][ins] || 0); // no se puede tirar más de lo que hay
    e.insumos[suc][ins] -= cant;
    e.mermas.unshift({ id: nuevoId(), t: ahoraDe(e), suc, ins, cant, motivo, emp, foto });
    e.bitacora.unshift({ id: nuevoId(), t: ahoraDe(e), suc, tipo: 'merma', texto: `Merma: ${cantidadDe(ins, cant)} de ${INSUMOS[ins].nombre.toLowerCase()} (${motivo})`, quien: emp });
  });
}
export function recibirInsumo(suc, ins, cant) { cambiar((e) => { e.insumos[suc][ins] = (e.insumos[suc][ins] || 0) + cant; }); }
export function cambiarDescuento(pct) { cambiar((e) => { e.club.descuento = Math.min(50, Math.max(0, Math.round(pct))) / 100; }); }
export function cambiarPremioPasaporte(t) { cambiar((e) => { e.club.premioPasaporte = t.trim() || 'Premio por confirmar'; }); }
export function cambiarPrecioClub(precio) { cambiar((e) => { e.club.precio = Math.max(0, Math.round(precio)); }); }
export function cambiarPrecio(id, precio) {
  cambiar((e) => {
    e.precios[id] = Math.max(0, Math.round(precio));
    e.bitacora.unshift({ id: nuevoId(), t: ahoraDe(e), suc: null, tipo: 'precio', texto: `Precio de ${itemDe(id).nombre}: ahora ${dinero(e.precios[id])}` });
  });
}
export function marcarAvisosLeidos() { cambiar((e) => { e.avisos.forEach((a) => { if (a.para === e.sesion) a.leido = true; }); }); }

// ── simulación (solo la pestaña líder) ──────────────────────────────────────
const CLAVE_BARRA = 'demo_barista_barra';
const barraAbierta = () => { try { return Date.now() - Number(localStorage.getItem(CLAVE_BARRA) || 0) < 70000; } catch { return false; } };
export function atiendoBarra() { // la vista Barra avisa que está abierta; regresa cómo soltarla
  const marca = () => { try { localStorage.setItem(CLAVE_BARRA, String(Date.now())); } catch { /* */ } };
  const suelta = () => { try { localStorage.removeItem(CLAVE_BARRA); } catch { /* */ } };
  marca(); const id = setInterval(marca, 5000); window.addEventListener('pagehide', suelta);
  return () => { clearInterval(id); window.removeEventListener('pagehide', suelta); suelta(); };
}
export function simular() {
  if (obtener().dia !== inicioDia(0)) { reiniciarDemo(); return; } // amaneció con la pestaña abierta
  cambiar((e) => {
    ponerAlDia(e);
    const t = ahoraDe(e);
    const h = new Date(t).getHours();
    const r = Math.random;
    const enCurso = (suc) => e.pedidos.reduce((n, p) => n + (p.suc === suc && p.estado !== 'entregado' ? 1 : 0), 0);
    SUCURSALES.forEach((s) => {
      if (h < s.abre || h >= s.cierra) return;
      // 1) clientes que compran en las cajas de las otras sucursales (o la caja 2 de UPAEP)
      const ritmo = (CURVA[h] || 4) * s.peso / 60; // tickets por minuto
      // el día sigue la curva de siempre: con la pestaña abierta, lo que va no pasa de lo que tocaría a esta hora
      const falta = (que, curva) => { let debe = 0; for (let x = s.abre; x <= h; x += 1) debe += (curva[x] || 0) * (x < h ? 1 : (new Date(t).getMinutes() + 1) / 60);
        return Object.values(e.hoyHoras[s.id]).reduce((n, x) => n + x[que], 0) < debe * s.peso * (FACTOR_DIA[new Date(t).getDay()] || 0.45) * 1.04 + 4; };
      if (r() < ritmo * 0.6 && enCurso(s.id) < 8 && falta('tickets', CURVA)) {
        const it = elegir(r, MENU);
        const lineas = [{ id: it.id, mods: {}, cant: 1 }];
        if (r() < 0.34) lineas.push({ id: elegir(r, MENU).id, mods: {}, cant: 1 });
        const socio = r() < 0.42;
        const total = lineas.reduce((n, l) => n + (socio ? precioSocioDe(e, l.id) : precioDe(e, l.id)), 0);
        const origen = r() < 0.22 ? 'app' : 'caja';
        sumarHora(e, s.id, total, socio);
        descontar(e, s.id, lineas);
        e.folio += 1;
        e.tickets.unshift({ id: nuevoId(), folio: e.folio, suc: s.id, caja: origen === 'app' ? 'app' : 'caja2', ajeno: true, t, lineas, total, pago: origen === 'app' ? 'tarjeta' : elegir(r, PAGAN), socio: null, emp: origen === 'app' ? null : quienCobra(e, s.id, t), origen });
        e.pedidos.push({ id: nuevoId(), suc: s.id, folio: e.folio, t, origen, nombre: aNombreDe(r, e.pedidos, s.id), items: lineas.map((l) => ({ id: l.id, nombre: itemDe(l.id).nombre, mods: {} })), estado: 'nuevo', recoger: null });
      }
      // 2) socios por su café gratis en la mañana
      if (h >= e.club.desde && h < e.club.hasta && enCurso(s.id) < 8 && falta('gratis', CAFES) && r() < (h <= 9 ? 0.55 : 0.25) * s.peso) {
        const cand = e.socios.filter((x) => x.suc === s.id && !x.hoy && x.vence >= inicioDia(0) && !x.cuenta);
        if (cand.length) {
          const x = elegir(r, cand); x.hoy = t; x.ultima = t; sumarCafe(x);
          e.hoyHoras[s.id][h] = e.hoyHoras[s.id][h] || { ventas: 0, tickets: 0, gratis: 0, socio: 0 };
          e.hoyHoras[s.id][h].gratis += 1;
          e.insumos[s.id].cafe = Math.max(0, e.insumos[s.id].cafe - 16);
          e.pedidos.push({ id: nuevoId(), suc: s.id, t, origen: 'termo', nombre: x.nombre, socio: x.id, items: [{ id: 'americano', nombre: 'Americano', mods: { termo: true }, gratis: true }], estado: 'preparando' });
        }
      }
    });
    const van = {}; e.tickets = e.tickets.filter((x) => !x.ajeno || (van[x.suc] = (van[x.suc] || 0) + 1) <= 40); // de las otras cajas, los 40 más nuevos por barra
    simularOperacion(e);
    // 3) la barra avanza sola (en UPAEP espera más, para que lo hagas tú). Lo que pediste tú en la app
    //    va más rápido, y se detiene mientras alguien tenga abierta la vista Barra: ahí lo mueves tú.
    const aMano = barraAbierta();
    e.pedidos.forEach((p) => {
      if (p.mio && aMano) return;
      const edad = (t - (p.tEstado || p.t)) / 1000;
      const lento = p.suc === 'upaep' && !p.mio && enCurso('upaep') < 7 ? 2.4 : 1;
      const umbral = (p.mio ? { nuevo: 10, preparando: 22, listo: 34 } : { nuevo: 35, preparando: p.origen === 'termo' ? 25 : 70, listo: 40 })[p.estado];
      if (umbral && edad > umbral * lento * (0.8 + r() * 0.5)) {
        p.estado = SIGUIENTE[p.estado]; p.tEstado = t;
        if (p.estado === 'listo') { p.tListo = t; if (p.mio && p.socio) avisarSocio(e, p.socio, `¡Tu pedido está listo en ${sucursalDe(p.suc).nombre}!`, 'listo'); }
      }
    });
    // los entregados se van a los 10 min
    e.pedidos = e.pedidos.filter((p) => p.estado !== 'entregado' || t - (p.tEstado || p.t) < 10 * MIN).slice(-140);
  });
}
