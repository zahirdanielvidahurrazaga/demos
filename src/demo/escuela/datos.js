import { useEffect, useState, useSyncExternalStore } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// COLEGIO AMATE — datos y lógica (sin base de datos) · 23-dic-2026
//
// Escuela GENÉRICA (kínder + primaria, Puebla) para enseñarla a cualquier
// colegio y luego pintarla con su marca. Todo vive en localStorage y las
// pestañas se ven en vivo por el evento `storage`: lo que se lee en la Puerta
// aparece en Dirección, en el salón y en el teléfono de la familia.
//
// La idea que amarra todo: cada grado es un animal mexicano y un color. Ese par
// es lo que identifica al grupo en la credencial, en la puerta y en el salón.
//
// El día: la demo corre SIEMPRE en un día de clases (hoy si lo hay; si es fin de
// semana, puente o vacaciones, el siguiente) con su propio reloj, que avanza más
// rápido que el real. `momento` lo pone en Entrada, Clases o Salida.
//
// INVENTADO: escuela, personas, CCT, precios y retratos (hechos con Codex).
// REAL: calendario SEP 2026–2027, campos formativos, la regla de edad al 31 dic.
// ─────────────────────────────────────────────────────────────────────────────

export const ESCUELA = {
  nombre: 'Colegio Amate',
  corto: 'Amate',
  nivel: 'Kínder y primaria',
  ciudad: 'San Andrés Cholula, Puebla',
  direccion: 'Calle del Amate 14, San Andrés Cholula, Puebla',
  telefono: '222 555 0190',
  correo: 'hola@colegioamate.mx',
  cct: { kinder: '21PJN0000X', primaria: '21PPR0000X' },
  ciclo: '2026–2027',
  siguiente: '2027–2028',
  porGrupo: 12,
};

// ── los nueve grados ────────────────────────────────────────────────────────
// `papel` = el color de fondo del grupo (credencial, puerta, tablero); `sobre` = la tinta que se lee encima;
// `color` = el animal; `hondo` = el mismo tono para letra sobre blanco. `dato` es cierto en todos.
// Los grados van con «°» y no con «º»: la letra de los títulos no trae la «º» volada.
export const GRADOS = [
  { id: 'k1', nivel: 'kinder', n: 1, nombre: '1° de kínder', edad: 3, animal: 'ajolote', singular: 'Ajolote', plural: 'Ajolotes', papel: '#7FD0CC', sobre: '#15151A', color: '#FF8FA8', hondo: '#B83C61', lugar: 'El agua',
    frase: 'Aquí nadie los apura.',
    dato: 'El ajolote crece a su ritmo y vuelve a formar lo que perdió. A los tres pasa algo parecido: se aprende a decir adiós en la puerta y a volver a empezar.',
    aprende: ['Dos semanas de adaptación, con mamá o papá adentro', 'Jugar junto a otros, y luego con otros', 'Ponerle nombre a lo que sienten'] },
  { id: 'k2', nivel: 'kinder', n: 2, nombre: '2° de kínder', edad: 4, animal: 'teporingo', singular: 'Teporingo', plural: 'Teporingos', papel: '#6CB374', sobre: '#15151A', color: '#FCB72C', hondo: '#8A5A00', lugar: 'El zacate',
    frase: 'Todo se brinca, todo se pregunta.',
    dato: 'El teporingo solo vive en unos cuantos volcanes del centro de México, y dos se ven desde nuestro patio. En segundo salimos a buscar lo que hay cerca: hojas, bichos, nubes, porqués.',
    aprende: ['Huerto propio, de la semilla a la ensalada', 'Contar, ordenar y comparar con las manos', 'Inglés cantado, todos los días'] },
  { id: 'k3', nivel: 'kinder', n: 3, nombre: '3° de kínder', edad: 5, animal: 'armadillo', singular: 'Armadillo', plural: 'Armadillos', papel: '#F7DC7A', sobre: '#15151A', color: '#C98153', hondo: '#7F4A22', lugar: 'La tierra',
    frase: 'Escarban hasta entender.',
    dato: 'Los armadillos nacen de cuatro en cuatro. En tercero también trabajamos en mesas de cuatro: se discute, se reparte y se resuelve juntos.',
    aprende: ['Escribir su nombre y leer el de los demás', 'Proyectos de una semana que terminan en algo', 'Listos para primaria sin planas eternas'] },
  { id: 'p1', nivel: 'primaria', n: 1, nombre: '1° de primaria', edad: 6, animal: 'tlacuache', singular: 'Tlacuache', plural: 'Tlacuaches', papel: '#BF4F33', sobre: '#FFFFFF', color: '#B49DE8', hondo: '#5F44A8', lugar: 'La raíz',
    frase: 'Este año traen el fuego.',
    dato: 'En los cuentos de aquí, el tlacuache fue quien les trajo el fuego a los demás. En primero traen algo parecido a la casa: ya saben leer.',
    aprende: ['Lectura diaria de veinte minutos en voz alta', 'Sumas y restas con cosas de verdad', 'Primer cuaderno de ciencias'] },
  { id: 'p2', nivel: 'primaria', n: 2, nombre: '2° de primaria', edad: 7, animal: 'cacomixtle', singular: 'Cacomixtle', plural: 'Cacomixtles', papel: '#F4B6C2', sobre: '#15151A', color: '#B7C437', hondo: '#5F6C08', lugar: 'El tronco',
    frase: 'Ya trepan solos.',
    dato: 'Cacomixtle quiere decir «medio puma» en náhuatl. A los siete ya se sienten puma completo: hacen su mochila, su tarea y sus propias reglas.',
    aprende: ['Escribir para alguien: cartas, recetas, avisos', 'Tablas del 2 al 5, entendidas antes que memorizadas', 'Ajedrez una vez por semana'] },
  { id: 'p3', nivel: 'primaria', n: 3, nombre: '3° de primaria', edad: 8, animal: 'mono', singular: 'Mono araña', plural: 'Monos araña', papel: '#BFE3C0', sobre: '#15151A', color: '#E8452F', hondo: '#A82A17', lugar: 'La rama',
    frase: 'Se sueltan de una para agarrar otra.',
    dato: 'El mono araña usa la cola como quinta mano. En tercero todo sirve para resolver: un dibujo, una tabla, los dedos o la idea de la compañera.',
    aprende: ['Multiplicar y dividir problemas de la vida diaria', 'Un experimento por mes, con bitácora', 'Mitad de las clases de arte en inglés'] },
  { id: 'p4', nivel: 'primaria', n: 4, nombre: '4° de primaria', edad: 9, animal: 'jaguar', singular: 'Jaguar', plural: 'Jaguares', papel: '#1F6B4A', sobre: '#FFFFFF', color: '#F58B1E', hondo: '#9A4C00', lugar: 'La rama alta',
    frase: 'Piensan antes de saltar.',
    dato: 'No hay dos jaguares con las mismas manchas. En cuarto cada quien va encontrando lo suyo: el que dibuja, la que arma, el que pregunta de más.',
    aprende: ['Talleres a elegir: robótica, teatro o huerto', 'Fracciones, mapas y líneas del tiempo', 'Hablar enfrente de todos, sin leer'] },
  { id: 'p5', nivel: 'primaria', n: 5, nombre: '5° de primaria', edad: 10, animal: 'tecolote', singular: 'Tecolote', plural: 'Tecolotes', papel: '#2B2F5E', sobre: '#FFFFFF', color: '#62BFE0', hondo: '#17688A', lugar: 'La copa',
    frase: 'Primero escuchan, luego opinan.',
    dato: 'El tecolote gira la cabeza tres cuartos de vuelta. En quinto aprenden a ver un tema por todos lados antes de decir qué piensan.',
    aprende: ['Debate cada quince días', 'Porcentajes, volumen y un presupuesto real', 'Periódico escolar: lo escriben y lo imprimen'] },
  { id: 'p6', nivel: 'primaria', n: 6, nombre: '6° de primaria', edad: 11, animal: 'quetzal', singular: 'Quetzal', plural: 'Quetzales', papel: '#FFA76B', sobre: '#15151A', color: '#109B6C', hondo: '#08593E', lugar: 'El cielo',
    frase: 'Salen volando.',
    dato: 'Dicen que el quetzal no aguanta la jaula. En sexto los preparamos para eso: para irse bien, sabiendo quiénes son.',
    aprende: ['Proyecto de egreso que resuelve algo del barrio', 'Inglés certificado', 'Un año acompañando a un ajolote de kínder'] },
];
export const grado = (id) => GRADOS.find((g) => g.id === id) || GRADOS[0];
export const NIVELES = { kinder: 'Kínder', primaria: 'Primaria' };

// ── fechas (siempre en hora local) ──────────────────────────────────────────
const D = (a, m, d) => new Date(a, m - 1, d);
export const clave = (f) => `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
export const deClave = (k) => { const [a, m, d] = k.split('-').map(Number); return D(a, m, d); };
export const mas = (f, dias) => { const x = new Date(f); x.setDate(x.getDate() + dias); return x; };

// Calendario oficial SEP 2026–2027 (preescolar y primaria) + lo del colegio (inventado).
const SIN_CLASES = ['2026-09-16', '2026-09-25', '2026-10-30', '2026-11-02', '2026-11-16', '2026-11-27', '2027-01-29', '2027-02-01', '2027-02-26', '2027-03-15', '2027-04-30', '2027-05-05', '2027-05-28', '2027-06-25'];
const VACACIONES = [['2026-12-21', '2027-01-06'], ['2027-03-22', '2027-04-02'], ['2027-07-10', '2027-08-29']];
export const hayClases = (f) => {
  const d = f.getDay(); const k = clave(f);
  if (d === 0 || d === 6 || SIN_CLASES.includes(k)) return false;
  return !VACACIONES.some(([a, b]) => k >= a && k <= b);
};
const elDia = () => { let f = new Date(); f.setHours(0, 0, 0, 0); for (let i = 0; i < 80 && !hayClases(f); i += 1) f = mas(f, 1); return f; };
export const HOY = elDia();
export const HOY_K = clave(HOY);
export const diasDeClase = (n, desde = HOY) => { const l = []; let f = mas(desde, -1); while (l.length < n) { if (hayClases(f)) l.push(clave(f)); f = mas(f, -1); } return l.reverse(); };
export const siguienteClase = (desde = HOY, n = 1) => { let f = desde; for (let i = 0; i < n; i += 1) { do f = mas(f, 1); while (!hayClases(f)); } return f; };

export const EVENTOS = [
  { f: '2026-08-31', t: 'Inicio de clases', tipo: 'sep' },
  { f: '2026-09-16', t: 'Independencia, no hay clases', tipo: 'libre' },
  { f: '2026-09-25', t: 'Consejo Técnico, no hay clases', tipo: 'libre' },
  { f: '2026-10-29', t: 'Ofrenda de la escuela', tipo: 'colegio' },
  { f: '2026-10-30', t: 'Consejo Técnico, no hay clases', tipo: 'libre' },
  { f: '2026-11-02', t: 'Día de Muertos, no hay clases', tipo: 'libre' },
  { f: '2026-11-16', t: 'Revolución, no hay clases', tipo: 'libre' },
  { f: '2026-11-27', t: 'Consejo Técnico, no hay clases', tipo: 'libre' },
  { f: '2026-12-21', a: '2027-01-06', t: 'Vacaciones de invierno', tipo: 'libre' },
  { f: '2027-01-07', t: 'Regreso a clases y rosca', tipo: 'colegio' },
  { f: '2027-01-16', t: 'Sábado de puertas abiertas', tipo: 'visita' },
  { f: '2027-01-29', t: 'Consejo Técnico, no hay clases', tipo: 'libre' },
  { f: '2027-02-01', t: 'Constitución, no hay clases', tipo: 'libre' },
  { f: '2027-02-13', t: 'Sábado de puertas abiertas', tipo: 'visita' },
  { f: '2027-02-26', t: 'Consejo Técnico, no hay clases', tipo: 'libre' },
  { f: '2027-03-12', t: 'Feria de ciencias', tipo: 'colegio' },
  { f: '2027-03-15', t: 'Natalicio de Juárez, no hay clases', tipo: 'libre' },
  { f: '2027-03-22', a: '2027-04-02', t: 'Vacaciones de primavera', tipo: 'libre' },
  { f: '2027-04-29', t: 'Día del niño en el patio', tipo: 'colegio' },
  { f: '2027-04-30', t: 'Consejo Técnico, no hay clases', tipo: 'libre' },
  { f: '2027-05-05', t: 'Batalla de Puebla, no hay clases', tipo: 'libre' },
  { f: '2027-05-28', t: 'Consejo Técnico, no hay clases', tipo: 'libre' },
  { f: '2027-06-18', t: 'Festival de fin de año', tipo: 'colegio' },
  { f: '2027-06-25', t: 'Consejo Técnico, no hay clases', tipo: 'libre' },
  { f: '2027-07-08', t: 'Vuelo de quetzales: graduación de 6°', tipo: 'colegio' },
  { f: '2027-07-09', t: 'Último día de clases', tipo: 'sep' },
];
export const proximos = (n = 4) => EVENTOS.filter((x) => (x.a || x.f) >= HOY_K).slice(0, n);
export const proximosDe = (tipo, n) => EVENTOS.filter((x) => x.tipo === tipo && x.f >= HOY_K).slice(0, n);
// días para visitar: los de clases que siguen y los sábados de puertas abiertas
export const diaDeVisita = (n, desde = HOY) => { const l = []; let f = desde; for (let i = 0; i < 60 && l.length < n; i += 1) { f = mas(f, 1); if (hayClases(f) || EVENTOS.some((x) => x.tipo === 'visita' && x.f === clave(f))) l.push(clave(f)); } return l; };

export const fechaLarga = (f) => f.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
export const fechaCorta = (f) => f.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }).replace('.', '');
export const mayus = (t) => t.charAt(0).toUpperCase() + t.slice(1);
export const juntos = (l) => (l.length < 2 ? l[0] || '' : `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}`);
export const hora = (min) => { const h = Math.floor(min / 60); const m = Math.floor(min % 60); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')}`; };
export const horaAmPm = (min) => `${hora(min)} ${min < 720 ? 'am' : 'pm'}`;
export const peso = (n) => `$${Math.round(n).toLocaleString('es-MX')}`;
export const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

// ── azar con semilla (la misma escuela en todas las compus) ─────────────────
const azarDe = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 1540483477); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
const elige = (s, l) => l[Math.floor(azarDe(s) * l.length)];

// ── alumnos: 9 grupos de 12, siempre niña, niño, niña, niño… (así van los retratos) ──
const NOMBRES = {
  k1: ['Zoé', 'Ian', 'Abril', 'Tadeo', 'Lucía', 'Bruno', 'Julieta', 'Gael', 'Aitana', 'Elías', 'Inés', 'Noé'],
  k2: ['Emilia', 'Leonardo', 'Renata', 'Iker', 'Citlali', 'Emiliano', 'Paula', 'Matías', 'Romina', 'Lucas', 'Violeta', 'Nicolás'],
  k3: ['Camila', 'Santiago', 'Frida', 'Martín', 'Elena', 'Damián', 'Regina', 'Samuel', 'Paloma', 'Joaquín', 'Itzel', 'Hugo'],
  p1: ['Ximena', 'Diego', 'Natalia', 'Julián', 'Amanda', 'Axel', 'Constanza', 'Rafael', 'Danna', 'Patricio', 'Miranda', 'Ulises'],
  p2: ['Valentina', 'Rodrigo', 'Ana Paula', 'Sebastián', 'Luciana', 'Tonatiuh', 'Sofía', 'Alonso', 'Montserrat', 'Fabián', 'Rebeca', 'Pablo'],
  p3: ['Fernanda', 'Andrés', 'Xóchitl', 'Daniel', 'Victoria', 'Óscar', 'Mariana', 'Ángel', 'Tamara', 'Cristóbal', 'Jimena', 'Saúl'],
  p4: ['Carolina', 'Mateo', 'Isabella', 'Héctor', 'Galilea', 'Emilio', 'Andrea', 'Adrián', 'Leonor', 'Maximiliano', 'Nayeli', 'Esteban'],
  p5: ['Daniela', 'Gabriel', 'María José', 'Ricardo', 'Estefanía', 'David', 'Catalina', 'Marco', 'Samantha', 'Ismael', 'Noemí', 'Fernando'],
  p6: ['Alejandra', 'Gerardo', 'Bárbara', 'Luis', 'Marisol', 'Manuel', 'Ivanna', 'Jorge', 'Adriana', 'Alexander', 'Vanessa', 'Aarón'],
};
const PATERNOS = ['Cuautle', 'Toxqui', 'Rivera', 'Hernández', 'Flores', 'Romero', 'Sánchez', 'Tlapa', 'Zepeda', 'Coyotl', 'Morales', 'Juárez', 'Ramírez', 'Tecuatl', 'Cabrera', 'Domínguez', 'Rojas', 'Popoca', 'Vázquez', 'Méndez', 'Cortés', 'Téllez', 'Luna', 'Bautista', 'Carrillo', 'Xicale', 'Limón', 'Huerta', 'Serrano', 'Aguilar', 'Mendoza', 'Ortega', 'Castillo', 'Reyes', 'Guzmán', 'Salazar', 'Ponce', 'Varela', 'Montiel', 'Barranco'];
// hermanos: comparten apellidos, papás y quién recoge. [el chico, el grande]
const HERMANOS = [['k2-0', 'p4-1'], ['k3-0', 'p5-1'], ['k1-2', 'p2-0'], ['k1-7', 'k3-5'], ['p1-4', 'p6-3'], ['k2-7', 'p3-4'], ['p1-9', 'p4-6'], ['k3-8', 'p2-9'], ['p3-1', 'p6-8'], ['k1-10', 'p1-1'], ['p2-5', 'p5-4']];
const MAMAS = ['Laura', 'Gabriela', 'Patricia', 'Claudia', 'Verónica', 'Alejandra', 'Mónica', 'Sandra', 'Leticia', 'Rocío', 'Araceli', 'Norma', 'Elizabeth', 'Diana', 'Paola', 'Lorena', 'Irma', 'Karla'];
const PAPAS = ['José Luis', 'Arturo', 'Miguel', 'Roberto', 'Francisco', 'Eduardo', 'Javier', 'Raymundo', 'Víctor', 'Enrique', 'Alfonso', 'Iván', 'Carlos', 'Gustavo', 'Armando', 'Felipe'];
const SANGRE = ['O+', 'O+', 'O+', 'O+', 'O+', 'A+', 'A+', 'B+', 'O−', 'A−'];
const SALUD = { 'k2-0': 'Alergia a la nuez', 'k1-5': 'Alergia al huevo', 'k3-6': 'Intolerante a la lactosa', 'p1-3': 'Asma, inhalador en dirección', 'p2-6': 'Alergia a la penicilina', 'p3-8': 'Alergia a picadura de abeja', 'p4-10': 'Diabetes tipo 1', 'p5-5': 'Alergia al cacahuate', 'p6-0': 'Epilepsia, protocolo en su ficha' };
const SIN_FOTO = ['k1-3', 'k1-8', 'k3-11', 'p2-3', 'p3-5', 'p5-8', 'p6-11'];
const SALE_SOLO = ['p6-1', 'p6-4', 'p6-5', 'p6-9'];

const familiaDe = (id) => { const h = HERMANOS.find((p) => p.includes(id)); return h ? h[0] : id; };

// Adultos con retrato (los de la historia que se cuenta en la demo)
export const ADULTOS = {
  'a-mariana': { nombre: 'Mariana Rivera Solís', corto: 'Mariana', parentesco: 'Mamá', tel: '222 555 0142', foto: 'adultos-00' },
  'a-andres': { nombre: 'Andrés Cuautle Lima', corto: 'Andrés', parentesco: 'Papá', tel: '222 555 0143', foto: 'adultos-01' },
  'a-socorro': { nombre: 'Socorro Solís Mora', corto: 'Socorro', parentesco: 'Abuela', tel: '222 555 0118', foto: 'adultos-02' },
  'a-ernesto': { nombre: 'Ernesto Toxqui Vera', corto: 'Ernesto', parentesco: 'Abuelo', tel: '222 555 0126', foto: 'adultos-03' },
  'a-itzel': { nombre: 'Brenda Romero Sosa', corto: 'Brenda', parentesco: 'Mamá', tel: '222 555 0127', foto: 'adultos-04' },
  'a-omar': { nombre: 'Omar Toxqui Blanco', corto: 'Omar', parentesco: 'Papá', tel: '222 555 0128', foto: 'adultos-05' },
  'a-lucia': { nombre: 'Lucía Rivera Solís', corto: 'Lucía', parentesco: 'Tía', tel: '222 555 0151', foto: 'adultos-06', viene: ['k2-0', 'p4-1'] },
  'a-raul': { nombre: 'Raúl Cuautle Lima', corto: 'Raúl', parentesco: 'Tío', tel: '222 555 0164', foto: 'adultos-07', viene: ['k2-0', 'p4-1'] },
  'a-teresa': { nombre: 'Teresa Limón Arce', corto: 'Teresa', parentesco: 'Mamá', tel: '222 555 0170', foto: 'adultos-08' },
  'a-chelo': { nombre: 'Consuelo Pérez Rosas', corto: 'Chelo', parentesco: 'Nana', tel: '222 555 0171', foto: 'adultos-09' },
  'a-julio': { nombre: 'Julio Huerta Campos', corto: 'Julio', parentesco: 'Papá', tel: '222 555 0172', foto: 'adultos-10' },
  'a-sara': { nombre: 'Sara Huerta Limón', corto: 'Sara', parentesco: 'Hermana', tel: '222 555 0173', foto: 'adultos-11' },
};
// familias con retratos: apellidos y quién puede recoger
const FAMILIAS = {
  'k2-0': { ap: ['Cuautle', 'Rivera'], papas: ['a-mariana', 'a-andres'], recogen: ['a-mariana', 'a-andres', 'a-socorro'] },
  'k3-0': { ap: ['Huerta', 'Limón'], papas: ['a-teresa', 'a-julio'], recogen: ['a-teresa', 'a-julio', 'a-chelo', 'a-sara'] },
  'k1-2': { ap: ['Toxqui', 'Romero'], papas: ['a-itzel', 'a-omar'], recogen: ['a-itzel', 'a-omar', 'a-ernesto'] },
};

export const EQUIPO = [
  { id: 'e-dir', nombre: 'Beatriz Téllez Haro', corto: 'Directora Téllez', puesto: 'Dirección', foto: 'equipo-00' },
  { id: 'e-k1', nombre: 'Paola Rendón Vega', corto: 'Miss Paola', puesto: 'Titular de 1° de kínder', grado: 'k1', foto: 'equipo-01' },
  { id: 'e-k2', nombre: 'Maribel Osorio Luna', corto: 'Miss Maribel', puesto: 'Titular de 2° de kínder', grado: 'k2', foto: 'equipo-02' },
  { id: 'e-k3', nombre: 'Iván Cuéllar Prado', corto: 'Profe Iván', puesto: 'Titular de 3° de kínder', grado: 'k3', foto: 'equipo-03' },
  { id: 'e-p1', nombre: 'Rosalba Nieto Cruz', corto: 'Miss Rosalba', puesto: 'Titular de 1° de primaria', grado: 'p1', foto: 'equipo-04' },
  { id: 'e-p2', nombre: 'Gustavo Lara Peña', corto: 'Profe Gustavo', puesto: 'Titular de 2° de primaria', grado: 'p2', foto: 'equipo-05' },
  { id: 'e-p3', nombre: 'Ximena Badillo Ríos', corto: 'Miss Ximena', puesto: 'Titular de 3° de primaria', grado: 'p3', foto: 'equipo-06' },
  { id: 'e-p4', nombre: 'Daniel Arroyo Meza', corto: 'Profe Daniel', puesto: 'Titular de 4° de primaria', grado: 'p4', foto: 'equipo-07' },
  { id: 'e-p5', nombre: 'Silvia Camacho Ruiz', corto: 'Miss Silvia', puesto: 'Titular de 5° de primaria', grado: 'p5', foto: 'equipo-08' },
  { id: 'e-p6', nombre: 'Fátima Corona Jiménez', corto: 'Miss Fátima', puesto: 'Titular de 6° de primaria', grado: 'p6', foto: 'equipo-09' },
  { id: 'e-rec', nombre: 'Guadalupe Carreón Díaz', corto: 'Lupita', puesto: 'Recepción', foto: 'equipo-10' },
  { id: 'e-pta', nombre: 'Jesús Olmos Bravo', corto: 'Don Jesús', puesto: 'Puerta', foto: 'equipo-11' },
];
export const titular = (g) => EQUIPO.find((x) => x.grado === g);
export const conQuien = (m) => (m.corto.startsWith('Profe') ? `el ${m.corto}` : m.corto);

const ALUMNOS = (() => {
  const l = []; let folio = 118;
  GRADOS.forEach((g, gi) => NOMBRES[g.id].forEach((nombre, i) => {
    const id = `${g.id}-${i}`; const fam = familiaDe(id); const f = FAMILIAS[fam];
    const [fg, fi] = fam.split('-'); const base = GRADOS.findIndex((x) => x.id === fg) * 12 + Number(fi);
    const ap = f ? f.ap : [PATERNOS[(base * 7 + 3) % PATERNOS.length], PATERNOS[(base * 11 + 17) % PATERNOS.length]];
    if (ap[0] === ap[1]) ap[1] = 'Sosa';
    // edad cumplida al 31 de diciembre de 2026 (la regla de la SEP)
    const mes = 1 + Math.floor(azarDe(`${id}m`) * 12); const dia = 1 + Math.floor(azarDe(`${id}d`) * 28);
    folio += 1 + Math.floor(azarDe(`${id}f`) * 3);
    l.push({
      id, grado: g.id, n: i, nombre, apellidos: ap.join(' '), sexo: i % 2 ? 'M' : 'F',
      nacimiento: `${2026 - g.edad}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`,
      matricula: `AM${String(26 - gi).padStart(2, '0')}${String(folio).padStart(4, '0')}`, sangre: elige(`${id}s`, SANGRE), salud: SALUD[id] || '', familia: fam,
      foto: SIN_FOTO.includes(id) ? '' : `${g.id}-${String(i).padStart(2, '0')}`, solo: SALE_SOLO.includes(id),
      recogen: f ? f.recogen : [`${fam}-ma`, `${fam}-pa`], tutor: f ? f.papas[0] : `${fam}-ma`,
    });
    if (!f && !ADULTOS[`${fam}-ma`]) {
      ADULTOS[`${fam}-ma`] = { nombre: `${elige(`${fam}ma`, MAMAS)} ${ap[1]} ${elige(`${fam}mb`, PATERNOS)}`, parentesco: 'Mamá', tel: `222 555 ${1000 + Math.floor(azarDe(`${fam}t`) * 8999)}`, foto: '' };
      ADULTOS[`${fam}-pa`] = { nombre: `${elige(`${fam}pa`, PAPAS)} ${ap[0]} ${elige(`${fam}pb`, PATERNOS)}`, parentesco: 'Papá', tel: `222 555 ${1000 + Math.floor(azarDe(`${fam}u`) * 8999)}`, foto: '' };
    }
  }));
  return l;
})();

export const FOTO = (f) => (!f ? '' : f.startsWith('data:') || f.startsWith('blob:') ? f : `/escuela/retratos/${f}.webp`);
export const alumnosDe = (e) => [...ALUMNOS, ...e.altas].map((a) => (e.cambios[a.id] ? { ...a, ...e.cambios[a.id] } : a)).filter((a) => !a.baja);
export const alumno = (e, id) => { const a = ALUMNOS.find((x) => x.id === id) || e.altas.find((x) => x.id === id); return a && (e.cambios[id] ? { ...a, ...e.cambios[id] } : a); };
export const adulto = (e, id) => e.adultos[id] || ADULTOS[id];
export const completo = (a) => `${a.nombre} ${a.apellidos}`;
export const iniciales = (n) => n.split(' ').slice(0, 2).map((x) => x[0]).join('');
export const delGrupo = (e, g) => alumnosDe(e).filter((a) => a.grado === g);
export const hermanosDe = (e, a) => alumnosDe(e).filter((x) => x.familia === a.familia);
export const edadHoy = (n) => { const f = deClave(n); let x = HOY.getFullYear() - f.getFullYear(); if (HOY < D(HOY.getFullYear(), f.getMonth() + 1, f.getDate())) x -= 1; return x; };
// a quiénes puede recoger un adulto
export const recogeA = (e, ad) => alumnosDe(e).filter((a) => a.recogen.includes(ad) || (e.pases || []).some((p) => p.id === ad && p.alumnos.includes(a.id) && !p.usado));

// La familia que trae sesión en la app
export const FAMILIA = { tutor: 'a-mariana', hijos: ['k2-0', 'p4-1'] };

// Regla SEP: el grado va por la edad cumplida al 31 de diciembre del año en que empieza el ciclo.
export function gradoPara(nac, anio = 2027) {
  if (!nac) return null;
  const f = deClave(nac); const edad = anio - f.getFullYear();
  if (Number.isNaN(edad) || edad < 3) return { fuera: 'chico', edad };
  if (edad > 11) return { fuera: 'grande', edad };
  return { grado: GRADOS.find((g) => g.edad === edad), edad };
}

// Lugares para el ciclo que viene (ejemplo). En primero de kínder entra el grupo completo; en los demás, los que se liberan.
const LUGARES = { k1: 12, k2: 2, k3: 3, p1: 4, p2: 1, p3: 3, p4: 2, p5: 2, p6: 1 };
export const lugaresEn = (e, g) => Math.max(0, LUGARES[g] - e.solicitudes.filter((s) => s.grado === g && s.etapa === 'inscrita').length);

// ── credenciales ────────────────────────────────────────────────────────────
// El QR lleva quién es, qué versión de su credencial y una firma corta. Si se
// pierde, la reposición sube la versión y la anterior deja de abrir.
const firma = (t) => Math.floor(azarDe(`amate/${t}`) * 46655).toString(36).toUpperCase().padStart(3, '0');
export const codigoQR = (id, v = 1) => `AM1.${id}.${v}.${firma(`${id}.${v}`)}`;
export function leerQR(t) {
  const m = /^AM1\.([a-z0-9-]+)\.(\d+)\.([A-Z0-9]{3})$/i.exec(String(t || '').trim());
  if (!m) return null;
  const [, id, v, f] = m; const pid = id.toLowerCase();
  return f.toUpperCase() === firma(`${pid}.${v}`) ? { id: pid, v: Number(v) } : { falsa: true };
}
export const ESTADOS_CRED = {
  foto: { nombre: 'Falta foto', color: '#D6402B' },
  lista: { nombre: 'Lista para imprimir', color: '#2342D6' },
  impresa: { nombre: 'Impresa', color: '#A86F00' },
  entregada: { nombre: 'Entregada', color: '#0A6446' },
};
const CRED_INICIAL = { k1: 'entregada', k2: 'entregada', k3: 'entregada', p1: 'impresa', p2: 'impresa', p3: 'lista', p4: 'lista', p5: 'lista', p6: 'lista' };
export const versionDe = (e, id) => e.cred[id]?.v || (id === 'p2-6' ? 2 : 1);   // Sofía repuso la suya: su credencial vieja sirve de ejemplo
export function credencial(e, a) {
  const v = versionDe(e, a.id);
  const estado = !a.foto ? 'foto' : e.cred[a.id]?.estado || CRED_INICIAL[a.grado] || 'lista';
  return { v, estado, folio: `${a.matricula}-${v}` };
}
export const VIGENCIA = '9 jul 2027';

// ── el reloj de la demo ─────────────────────────────────────────────────────
export const MOMENTOS = [
  { id: 'entrada', nombre: 'Entrada', min: 7 * 60 + 41 },
  { id: 'clases', nombre: 'En clases', min: 10 * 60 + 35 },
  { id: 'salida', nombre: 'Salida', min: 14 * 60 + 6 },
];
export const CAMPANA = 8 * 60;             // después de esto es retardo
export const TOLERANCIA = 10;              // minutos antes de marcarlo
const VELOCIDAD = 4;                       // 1 min real = 4 de la escuela
const TOPE = 15 * 60 + 5;
export const ahoraMin = (e) => Math.min(TOPE, e.reloj.min + ((Date.now() - e.reloj.desde) / 60000) * VELOCIDAD);
export const momentoDe = (min) => (min < 9 * 60 ? 'entrada' : min < 13 * 60 + 50 ? 'clases' : 'salida');

export function useReloj(cada = 5000) {
  const e = useEscuela();
  const [, pinta] = useState(0);
  useEffect(() => { const t = setInterval(() => pinta((x) => x + 1), cada); return () => clearInterval(t); }, [cada]);
  return ahoraMin(e);
}

// Lo que haría cada quien hoy si nadie toca nada (los demás niños se mueven solos)
const FALTAN = { 'k1-9': 'Gripa', 'k3-3': '', 'p2-10': 'Cita médica', 'p5-3': '' };
const TARDE = { 'k1-4': 8 * 60 + 14, 'p3-9': 8 * 60 + 17, 'p6-7': 8 * 60 + 21 };
const EN_MANO = ['k2-0', 'p4-1'];          // Emilia y Mateo esperan a que TÚ leas su credencial
function plan(a) {
  if (a.id in FALTAN) return { llega: null, motivo: FALTAN[a.id] };
  const llega = TARDE[a.id] || 7 * 60 + 18 + Math.floor((azarDe(`${a.id}e`) + azarDe(`${a.id}g`)) * 24);
  return { llega: EN_MANO.includes(a.id) ? 7 * 60 + 52 : llega, sale: 14 * 60 + Math.floor((azarDe(`${a.id}x`) + azarDe(`${a.id}y`)) * 26) };
}

// Estado de un alumno hoy: { entro, salio, tarde, falta, motivo, con, llamado }
export function dia(e, a, min) {
  const m = e.hoy[a.id] || {}; const p = plan(a);
  const enMano = EN_MANO.includes(a.id);
  let entro = m.entro ?? null;
  if (entro === null && !m.falta && p.llega !== null && p.llega <= min && (!enMano || min > 9 * 60)) entro = p.llega;
  if (m.falta) entro = null;
  let salio = m.salio ?? null; let con = m.con ?? null;
  if (entro !== null && salio === null && !enMano && p.sale && p.sale <= min && !m.llamado) { salio = p.sale; con = a.solo ? 'solo' : a.recogen[Math.floor(azarDe(`${a.id}q`) * Math.min(2, a.recogen.length))]; }
  const aviso = m.falta || (p.llega === null ? { motivo: p.motivo } : null);
  return {
    entro, salio, con, llamado: m.llamado || null, va: m.va || null,
    tarde: entro !== null && entro > CAMPANA + TOLERANCIA,
    falta: entro === null && (!!aviso?.motivo || min > 9 * 60) && !!aviso, motivo: aviso?.motivo || '', aviso: !!aviso?.motivo,
    espera: entro === null && !(aviso && (aviso.motivo || min > 9 * 60)),
  };
}
export const conteo = (e, lista, min) => lista.reduce((c, a) => {
  const d = dia(e, a, min);
  if (d.entro !== null) c.vino += 1;
  if (d.entro !== null && d.salio === null) c.adentro += 1;
  if (d.tarde) c.tarde += 1;
  if (d.falta) c.falta += 1;
  if (d.espera) c.espera += 1;
  if (d.salio !== null) c.salio += 1;
  return c;
}, { total: lista.length, vino: 0, adentro: 0, tarde: 0, falta: 0, espera: 0, salio: 0 });

// Lo que ha pasado en la puerta, lo más nuevo primero
export function bitacora(e, min, n = 30) {
  const l = [];
  alumnosDe(e).forEach((a) => {
    const d = dia(e, a, min);
    if (d.entro !== null) l.push({ id: `${a.id}e`, t: d.entro, a, tipo: d.tarde ? 'tarde' : 'entro' });
    if (d.salio !== null) l.push({ id: `${a.id}s`, t: d.salio, a, tipo: 'salio', con: d.con });
  });
  e.puerta.forEach((x) => l.push(x));
  return l.filter((x) => x.t <= min + 0.5).sort((x, y) => y.t - x.t).slice(0, n);
}

// Asistencia de días pasados: siempre igual, sale de la semilla. '·' vino, 'R' retardo, 'F' falta, 'J' justificada
export function historial(a, dias) {
  const floja = azarDe(`${a.id}z`) < 0.09;
  return dias.map((k) => { const r = azarDe(`${a.id}${k}`); const f = floja ? 0.2 : 0.035; return { k, v: r < f ? (azarDe(`${k}${a.id}`) < 0.5 ? 'J' : 'F') : r < f + (floja ? 0.12 : 0.04) ? 'R' : 'A' }; });
}

// ── evaluación (campos formativos de la SEP) ────────────────────────────────
export const CAMPOS = [
  { id: 'len', nombre: 'Lenguajes' },
  { id: 'sab', nombre: 'Saberes y pensamiento científico' },
  { id: 'eti', nombre: 'Ética, naturaleza y sociedades' },
  { id: 'hum', nombre: 'De lo humano y lo comunitario' },
];
export const PERIODOS = ['Nov', 'Mar', 'Jul'];
const NOTAS_KINDER = {
  len: ['Cuenta lo que hizo el fin de semana con principio y final.', 'Reconoce su nombre y el de tres compañeros.'],
  sab: ['Junta y separa hasta diez objetos y explica cómo lo hizo.', 'Se fija en los cambios de las plantas del huerto.'],
  eti: ['Espera su turno y propone juegos nuevos.', 'Cuida los materiales y los regresa a su lugar.'],
  hum: ['Dice cómo se siente antes de enojarse.', 'Ya se pone el suéter y la mochila sin ayuda.'],
};
const NOTAS_MARZO = {
  len: ['Cuenta un cuento conocido y le cambia el final.', 'Escribe su nombre completo sin copiarlo.'],
  sab: ['Cuenta hasta veinte y sabe qué montón tiene más.', 'Lleva la cuenta de cuánto crecen las lechugas.'],
  eti: ['Propone acuerdos cuando dos quieren lo mismo.', 'Ayuda a quien se queda atrás en la fila.'],
  hum: ['Se calma respirando y luego explica qué pasó.', 'Hace por su cuenta lo que antes pedía que le hicieran.'],
};
// Marzo va a medias: falta la última columna en primaria y unas notas en kínder, para terminarla desde el Salón
export function evaluacion(e, a, campo, periodo = 0) {
  const g = e.eval[`${a.id}.${campo}.${periodo}`]; const kinder = grado(a.grado).nivel === 'kinder';
  if (g !== undefined) return g;
  if (periodo > 1 || a.alta) return '';
  if (periodo === 1 && (kinder ? (a.n === 0 && (campo === 'eti' || campo === 'hum')) || (a.n === 6 && campo === 'hum') : campo === 'hum')) return '';
  if (kinder) return elige(`${a.id}${campo}`, (periodo ? NOTAS_MARZO : NOTAS_KINDER)[campo]);
  const nov = Math.min(10, 7 + Math.floor((azarDe(`${a.id}${campo}n`) * 0.6 + azarDe(`${a.id}n`) * 0.5) * 4));
  return periodo ? Math.max(6, Math.min(10, nov + [0, 1, 0, -1, 1][Math.floor(azarDe(`${a.id}${campo}m`) * 5)])) : nov;
}
export const promedio = (e, a, p = 0) => { const v = CAMPOS.map((c) => Number(evaluacion(e, a, c.id, p))).filter((x) => x > 0); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : 0; };

// ── colegiaturas ────────────────────────────────────────────────────────────
export const COLEGIATURA = { kinder: 3900, primaria: 4600 };
export const INSCRIPCION = 4800;   // una vez por ciclo
export const MESES_CICLO = [[2026, 9], [2026, 10], [2026, 11], [2026, 12], [2027, 1], [2027, 2], [2027, 3], [2027, 4], [2027, 5], [2027, 6], [2027, 7]];
export const nombreMes = ([a, m], largo = false) => mayus(D(a, m, 1).toLocaleDateString('es-MX', { month: largo ? 'long' : 'short' }).replace('.', ''));
export const claveMes = ([a, m]) => `${a}-${String(m).padStart(2, '0')}`;
export const MES_ACTUAL = MESES_CICLO.find((m) => claveMes(m) === HOY_K.slice(0, 7)) || MESES_CICLO[4];
export const MESES = MESES_CICLO.slice(0, MESES_CICLO.indexOf(MES_ACTUAL) + 1);
const DEBEN_ANTES = ['k3-9', 'p2-4', 'p3-10', 'p5-6', 'p6-2'];
export const cuotaDe = (e, a) => { const base = COLEGIATURA[grado(a.grado).nivel]; const h = hermanosDe(e, a); return h.length > 1 && h[0].id === a.id ? Math.round(base * 0.9) : base; };
export function pagoDe(e, a, mes) {
  const k = `${a.id}.${claveMes(mes)}`;
  if (e.pagos[k]) return e.pagos[k];
  const i = MESES.indexOf(mes); const ultimo = MESES.length - 1;
  if (a.alta) return null;
  if (i === ultimo) return EN_MANO.includes(a.id) || azarDe(`${a.familia}p`) > 0.62 ? null : { forma: elige(`${a.id}fp`, ['Transferencia', 'Efectivo', 'Tarjeta']), dia: 1 + Math.floor(azarDe(`${a.id}dp`) * 6) };
  if (i === ultimo - 1 && DEBEN_ANTES.includes(a.id)) return null;
  return { forma: elige(`${a.id}${i}fp`, ['Transferencia', 'Transferencia', 'Efectivo', 'Tarjeta']), dia: 1 + Math.floor(azarDe(`${a.id}${i}dp`) * 10) };
}
export const adeudo = (e, a) => MESES.filter((m) => !pagoDe(e, a, m)).map((m) => ({ mes: m, monto: cuotaDe(e, a), vencido: m !== MES_ACTUAL }));
export const folioRecibo = (a, mes) => `R-${claveMes(mes).replace('-', '')}-${a.matricula.slice(-4)}`;

// ── avisos ──────────────────────────────────────────────────────────────────
const avisosIniciales = () => {
  const sig = siguienteClase(HOY); const libre = EVENTOS.find((x) => x.tipo === 'libre' && x.f > HOY_K);
  return [
    { id: 'av3', para: 'k2', de: 'Miss Maribel', titulo: 'Mañana toca huerto', texto: `El ${fechaLarga(sig)} trasplantamos las lechugas. Que venga con ropa que se pueda ensuciar y una botella de agua.`, hace: 'Hoy, 7:10 am', foto: 'huerto', leido: 9, total: 12, pide: true },
    { id: 'av2', para: 'todos', de: 'Dirección', titulo: !libre ? 'Fechas del mes' : libre.a ? libre.t : `${mayus(fechaLarga(deClave(libre.f)))}: no hay clases`, texto: `${libre ? `${libre.a ? `Del ${fechaLarga(deClave(libre.f))} al ${fechaLarga(deClave(libre.a))}` : libre.t.split(',')[0]}. ` : ''}Queda marcado en el calendario. Si necesitas que alguien se quede con los chicos ese día, escríbenos y vemos opciones.`, hace: 'Ayer', leido: 81, total: 97, pide: true },
    { id: 'av1', para: 'p4', de: 'Profe Daniel', titulo: 'Exponen el mapa de los volcanes', texto: 'Cada equipo pasa cinco minutos. No necesitan imprimir nada: el material se queda en el salón.', hace: 'Lunes', leido: 12, total: 12, pide: false },
  ];
};

// ── inscripciones ───────────────────────────────────────────────────────────
export const ETAPAS = [
  { id: 'nueva', nombre: 'Nueva', pide: 'Llamar hoy' },
  { id: 'visita', nombre: 'Visita', pide: 'Recibirlos' },
  { id: 'papeles', nombre: 'Papeles', pide: 'Revisar documentos' },
  { id: 'inscrita', nombre: 'Inscrita', pide: 'Credencial y lista' },
];
export const PAPELES = ['Acta de nacimiento', 'CURP', 'Cartilla de vacunación', 'Comprobante de domicilio', 'Boleta anterior', 'Fotos (o se la tomamos)'];
export const horasVisita = [9, 11, 13, 16];
const solicitudesIniciales = () => [
  { id: 's1', nino: 'Olivia', apellidos: 'Mena Duarte', nacimiento: '2024-05-14', grado: 'k1', adulto: 'Fernanda Duarte', tel: '222 555 0181', etapa: 'nueva', hace: 'Hace 40 min', nota: 'Preguntó por horario extendido.' },
  { id: 's2', nino: 'Santino', apellidos: 'Pineda Rosas', nacimiento: '2022-02-02', grado: 'k3', adulto: 'Álvaro Pineda', tel: '222 555 0182', etapa: 'visita', cita: `${clave(siguienteClase(HOY))} 11`, hace: 'Ayer', nota: 'Vienen los dos papás.' },
  { id: 's3', nino: 'Renata', apellidos: 'Galindo Ochoa', nacimiento: '2020-09-20', grado: 'p2', adulto: 'Mónica Ochoa', tel: '222 555 0183', etapa: 'papeles', papeles: [0, 1, 2], hace: 'Hace 4 días', nota: 'Viene de otra escuela, falta la boleta.' },
  { id: 's4', nino: 'Leo', apellidos: 'Aranda Vela', nacimiento: '2021-11-08', grado: 'p1', adulto: 'Sofía Vela', tel: '222 555 0184', etapa: 'papeles', papeles: [0, 1, 2, 3, 4, 5], hace: 'Hace 6 días', nota: 'Completo. Listo para inscribir.' },
];

// ── almacén ─────────────────────────────────────────────────────────────────
const LLAVE = 'demo_escuela_v1'; const USO = 'demo_escuela_uso';
const FECHA = clave(new Date());           // el día real en que se abrió: cada día amanece limpia, también en vacaciones
const RATO = 40 * 60000;                   // sin tocarla este tiempo, el día de la escuela vuelve a empezar
const inicial = () => ({
  v: 1, dia: HOY_K, abierta: FECHA, reloj: { momento: 'entrada', min: MOMENTOS[0].min, desde: Date.now() },
  hoy: {}, puerta: [], cred: {}, cambios: {}, altas: [], adultos: {}, pases: [], eval: {}, pagos: {}, avisos: avisosIniciales(), enterado: {}, solicitudes: solicitudesIniciales(),
  diseno: { plantilla: 'asomado', sangre: true, tel: true, salud: false },
  notif: [], visitas: [], permiso: null,
});
let actual = null; const oyentes = new Set();
const avisar = () => oyentes.forEach((f) => f());
const leer = () => { try { const e = JSON.parse(localStorage.getItem(LLAVE) || 'null'); if (e && e.v === 1 && e.dia === HOY_K && e.abierta === FECHA) return e; } catch { /* sin almacenamiento */ } return null; };
// Empezar el día en un momento borra lo de la puerta (nadie puede haber entrado «más tarde»), no lo que se haya capturado.
const empezarEn = (e, id) => { const m = MOMENTOS.find((x) => x.id === id) || MOMENTOS[0]; return { ...e, hoy: Object.fromEntries(Object.entries(e.hoy).filter(([, v]) => v.falta).map(([k, v]) => [k, { falta: v.falta }])), puerta: [], notif: [], permiso: null, pases: e.pases.filter((p) => !p.deUltima).map((p) => ({ ...p, usado: false })), reloj: { momento: m.id, min: m.min, desde: Date.now() } }; };
const ultimoUso = () => { try { return Number(localStorage.getItem(USO)) || 0; } catch { return 0; } };
const olvidada = (e) => Date.now() - Math.max(e.reloj.desde, ultimoUso()) > RATO;
const escribir = (e) => { try { localStorage.setItem(LLAVE, JSON.stringify(e)); } catch { /* lleno: sigue en memoria */ } };
export const obtener = () => {
  if (actual) return actual;
  actual = leer() || inicial();
  if (olvidada(actual)) { actual = empezarEn(actual, actual.reloj.momento); escribir(actual); }
  return actual;
};
function guardar(e) { actual = e; escribir(e); avisar(); }
export const cambiar = (f) => { const base = leer() || obtener(); const n = f(base); if (n && n !== base) guardar(n); };
if (typeof window !== 'undefined') window.addEventListener('storage', (ev) => { if (ev.key === LLAVE) { actual = leer() || inicial(); avisar(); } });
const oir = (f) => { oyentes.add(f); return () => oyentes.delete(f); };
export const useEscuela = () => useSyncExternalStore(oir, obtener);
export const useVuelta = () => useSyncExternalStore(oir, () => obtener().vuelta || 0);   // cambia cuando el día se reinicia solo
export function reiniciarDemo() { try { localStorage.removeItem(LLAVE); } catch { /* nada */ } actual = null; }
export const nuevoId = (p) => `${p}${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;

// ── acciones ────────────────────────────────────────────────────────────────
export const irA = (id) => cambiar((e) => empezarEn(e, id));
// Al abrir un panel: si en la puerta no ha pasado nada y ya se hizo tarde, el día empieza ahí y no a media mañana
export const abrirPanel = () => cambiar((e) => {
  const min = ahoraMin(e); const tarde = e.reloj.momento === 'entrada' ? min > CAMPANA : momentoDe(min) !== e.reloj.momento;
  return tarde && !e.puerta.length && !Object.keys(e.hoy).length ? empezarEn(e, e.reloj.momento) : e;
});
// Una pestaña olvidada no debe quedarse en la hora de salida. Si ya es otro día, se recarga: el calendario también cambió.
export function velar() {
  let marca = 0;
  const ve = () => {
    if (document.hidden || !olvidada(leer() || obtener())) return;
    if (clave(new Date()) !== FECHA) window.location.reload(); else cambiar((e) => ({ ...empezarEn(e, e.reloj.momento), vuelta: (e.vuelta || 0) + 1 }));
  };
  const usa = () => { if (Date.now() - marca < 10000) return; marca = Date.now(); ve(); try { localStorage.setItem(USO, String(marca)); } catch { /* sin almacenamiento */ } };
  const t = setInterval(ve, 20000); const oye = ['pointerdown', 'keydown', 'wheel'];
  oye.forEach((x) => window.addEventListener(x, usa, { capture: true, passive: true })); document.addEventListener('visibilitychange', ve);
  return () => { clearInterval(t); oye.forEach((x) => window.removeEventListener(x, usa, { capture: true })); document.removeEventListener('visibilitychange', ve); };
}

const conHoy = (e, id, d) => ({ ...e, hoy: { ...e.hoy, [id]: { ...(e.hoy[id] || {}), ...d } } });
const notifica = (e, n) => ({ ...e, notif: [{ id: nuevoId('n'), t: ahoraMin(e), ...n }, ...e.notif].slice(0, 20) });
const anota = (e, x) => ({ ...e, puerta: [{ id: nuevoId('b'), t: ahoraMin(e), ...x }, ...e.puerta].slice(0, 40) });

export const registrarEntrada = (id) => cambiar((e) => {
  const a = alumno(e, id); const min = ahoraMin(e); const n = conHoy(e, id, { entro: Math.floor(min), salio: null, falta: null });
  return FAMILIA.hijos.includes(id) ? notifica(n, { a: id, titulo: `${a.nombre} ya entró`, texto: `${horaAmPm(min)} · ${grado(a.grado).nombre}` }) : n;
});
// Salida: se llama al salón, la maestra manda al niño y en la puerta se entrega
export const llamar = (ids, con) => cambiar((e) => ids.reduce((s, id) => conHoy(s, id, { entro: dia(e, alumno(e, id), ahoraMin(e)).entro ?? Math.floor(ahoraMin(e)), llamado: { con, t: ahoraMin(e) }, va: null }), e));
export const yaVa = (id) => cambiar((e) => conHoy(e, id, { va: ahoraMin(e) }));
export const entregar = (ids, con) => cambiar((e) => {
  const min = Math.floor(ahoraMin(e)); const quien = con === 'solo' ? null : adulto(e, con);
  let n = ids.reduce((s, id) => conHoy(s, id, { entro: dia(e, alumno(e, id), min).entro ?? min, salio: min, con, llamado: null, va: null }), e);
  n = { ...n, pases: n.pases.map((p) => (p.id === con ? { ...p, usado: true } : p)) };
  const mios = ids.filter((id) => FAMILIA.hijos.includes(id));
  if (mios.length) n = notifica(n, { a: mios[0], titulo: `${mios.map((i) => alumno(e, i).nombre).join(' y ')} ya ${mios.length > 1 ? 'salieron' : 'salió'}`, texto: `${horaAmPm(min)} · ${quien ? `con ${quien.nombre}` : 'por su cuenta, autorizado'}` });
  return n;
});
// Para que el Salón se mueva aunque nadie esté usando la Puerta: de vez en cuando llega un papá, y solo se entrega a los suyos
export const vieneAlguien = (g) => cambiar((e) => {
  const min = ahoraMin(e); const l = delGrupo(e, g).filter((a) => { const d = dia(e, a, min); return !EN_MANO.includes(a.id) && !a.solo && d.entro !== null && d.salio === null && !d.llamado; });
  if (l.length < 4) return e;
  const a = l[Math.floor(Math.random() * l.length)];
  return conHoy(e, a.id, { entro: dia(e, a, min).entro, llamado: { con: a.recogen[Math.floor(Math.random() * Math.min(2, a.recogen.length))], t: min, auto: true }, va: null });
});
export const cerrarAutos = () => { const e = obtener(); const min = ahoraMin(e); Object.entries(e.hoy).forEach(([id, v]) => { if (v.llamado?.auto && v.va && min - v.va > 0.5) entregar([id], v.llamado.con); }); };
// Alguien que no está en la lista pide recoger: a la familia le llega la pregunta y contesta desde su teléfono.
// { id, quien, nombre, parentesco, alumnos, t, estado: 'espera' | 'si' | 'no' }
export const pedirPermiso = (x) => {
  const id = nuevoId('pm'); const quien = x.quien || `t-${Math.floor(1000 + Math.random() * 8999)}`; const corto = x.nombre.split(' ')[0];
  cambiar((e) => {
    const con = adulto(e, quien) ? e : { ...e, adultos: { ...e.adultos, [quien]: { nombre: x.nombre, corto, parentesco: x.parentesco || 'Conocido', tel: '', foto: '' } } };
    return notifica({ ...con, permiso: { id, t: ahoraMin(e), estado: 'espera', ...x, quien } }, { a: x.alumnos[0], alerta: true, permiso: id, titulo: `${corto} quiere recoger a ${x.alumnos.map((i) => alumno(e, i).nombre).join(' y ')}`, texto: 'No está en tu lista. ¿Se lo permites?' });
  });
  return quien;
};
export const contestarPermiso = (si) => cambiar((e) => {
  const p = e.permiso; if (!p || p.estado !== 'espera') return e;
  const n = { ...e, permiso: { ...p, estado: si ? 'si' : 'no', contesto: ahoraMin(e) }, notif: e.notif.map((x) => (x.permiso === p.id ? { ...x, alerta: false, texto: si ? 'Lo autorizaste solo por hoy.' : 'Dijiste que no. No se entregó.' } : x)) };
  if (!si) return anota(n, { tipo: 'rechazo', nombre: p.nombre, alumnos: p.alumnos });
  return { ...n, pases: [{ id: p.quien, alumnos: p.alumnos, nombre: p.nombre, parentesco: p.parentesco, clave: p.id.slice(-4).toUpperCase(), usado: false, deUltima: true }, ...e.pases.filter((q) => q.id !== p.quien)] };
});
// No se entregó y ni siquiera se preguntó: queda anotado, y la familia se entera.
export const rechazo = (x) => cambiar((e) => notifica(anota(e, { tipo: 'rechazo', nombre: x.nombre, alumnos: x.alumnos }), { a: x.alumnos[0], alerta: true, titulo: `${x.nombre.split(' ')[0]} quiso recoger a ${x.alumnos.map((i) => alumno(e, i).nombre).join(' y ')}`, texto: 'No está en tu lista. No se entregó.' }));
export const olvidarPermiso = () => cambiar((e) => (e.permiso ? { ...e, permiso: null } : e));
export const registrarEquipo = (id) => cambiar((e) => { const p = EQUIPO.find((x) => x.id === id); return anota(e, { tipo: 'equipo', nombre: p.corto }); });
export const registrarVisita = (v) => { const id = nuevoId('v'); cambiar((e) => anota({ ...e, visitas: [{ id, t: Math.floor(ahoraMin(e)), ...v }, ...e.visitas] }, { tipo: 'visita', nombre: v.nombre, motivo: v.motivo })); return id; };

export const avisarFalta = (id, motivo) => cambiar((e) => conHoy(e, id, { falta: motivo ? { motivo } : null }));
export const ponerAsistencia = (id, v) => cambiar((e) => {
  const min = Math.floor(ahoraMin(e));
  if (v === 'falta') return conHoy(e, id, { falta: { motivo: '' }, entro: null, salio: null });
  if (v === 'tarde') return conHoy(e, id, { falta: null, entro: Math.max(min, CAMPANA + TOLERANCIA + 1), salio: null });
  return conHoy(e, id, { falta: null, entro: Math.min(min, CAMPANA - 5), salio: null });
});
export const crearPase = (p) => { const id = `x-${Math.floor(1000 + Math.random() * 8999)}`; cambiar((e) => ({ ...e, adultos: { ...e.adultos, [id]: { nombre: p.nombre, corto: p.nombre.split(' ')[0], parentesco: p.parentesco, tel: p.tel || '', foto: p.foto || '' } }, pases: [{ id, alumnos: p.alumnos, nombre: p.nombre, parentesco: p.parentesco, clave: id.slice(2), usado: false }, ...e.pases] })); return id; };
export const cancelarPase = (id) => cambiar((e) => ({ ...e, pases: e.pases.filter((p) => p.id !== id) }));

export const editarAlumno = (id, d) => cambiar((e) => (e.altas.some((a) => a.id === id) ? { ...e, altas: e.altas.map((a) => (a.id === id ? { ...a, ...d } : a)) } : { ...e, cambios: { ...e.cambios, [id]: { ...(e.cambios[id] || {}), ...d } } }));
export const ponerFoto = (id, foto) => { editarAlumno(id, { foto }); cambiar((e) => ({ ...e, cred: { ...e.cred, [id]: { ...(e.cred[id] || {}), estado: 'lista' } } })); };
export const marcarCred = (ids, estado) => cambiar((e) => ({ ...e, cred: ids.reduce((c, id) => ({ ...c, [id]: { v: versionDe(e, id), ...(c[id] || {}), estado } }), e.cred) }));
export const reponer = (id) => cambiar((e) => ({ ...e, cred: { ...e.cred, [id]: { v: versionDe(e, id) + 1, estado: 'lista' } } }));
export const ponerDiseno = (d) => cambiar((e) => ({ ...e, diseno: { ...e.diseno, ...d } }));

export const ponerEval = (id, campo, periodo, v) => cambiar((e) => ({ ...e, eval: { ...e.eval, [`${id}.${campo}.${periodo}`]: v } }));
export const pagar = (id, mes, forma) => cambiar((e) => ({ ...e, pagos: { ...e.pagos, [`${id}.${claveMes(mes)}`]: { forma, dia: HOY.getDate(), hoy: true } } }));
// Cada boleta se avisa una sola vez, aunque le den dos clics o haya otra pestaña abierta
export const publicar = (av) => cambiar((e) => (av.boleta && e.avisos.some((x) => x.boleta === av.boleta) ? e : { ...e, avisos: [{ id: nuevoId('av'), hace: 'Ahora', leido: 0, nuevo: Date.now(), total: av.para === 'todos' ? 97 : NIVELES[av.para] ? (av.para === 'kinder' ? 36 : 72) : 12, ...av }, ...e.avisos] }));
export const enterarse = (id) => cambiar((e) => (e.enterado[id] ? e : { ...e, enterado: { ...e.enterado, [id]: true } }));
// los demás papás van leyendo solos
export const leidos = (a, e) => Math.min(a.total, a.leido + (a.nuevo ? Math.floor(((Date.now() - a.nuevo) / 1000) * (a.total / 60)) : 0) + (e.enterado[a.id] && !a.nuevo && a.leido < a.total ? 1 : 0));
export const meToca = (av, hijos) => av.para === 'todos' || hijos.some((h) => h.grado === av.para || grado(h.grado).nivel === av.para);

export const solicitar = (s) => { const id = nuevoId('s'); cambiar((e) => ({ ...e, solicitudes: [{ id, etapa: s.cita ? 'visita' : 'nueva', hace: 'Ahora', nueva: true, papeles: [], nota: '', ...s }, ...e.solicitudes] })); return id; };
export const moverSolicitud = (id, d) => cambiar((e) => ({ ...e, solicitudes: e.solicitudes.map((s) => (s.id === id ? { ...s, nueva: false, ...d } : s)) }));
// De solicitud a alumno: grupo, familia, quién recoge y credencial pendiente de foto, sin volver a capturar
export function inscribir(id) {
  let nuevo = '';
  cambiar((e) => {
    const s = e.solicitudes.find((x) => x.id === id); if (!s || s.alumno) return e;
    const g = grado(s.grado); nuevo = `${g.id}-${20 + e.altas.length}`; const ad = `${nuevo}-tu`;
    const a = { id: nuevo, grado: g.id, n: 12 + e.altas.length, nombre: s.nino, apellidos: s.apellidos || '', sexo: '', nacimiento: s.nacimiento, matricula: `AM26${String(400 + e.altas.length)}`.padEnd(8, '0'), sangre: '', salud: '', familia: nuevo, foto: '', solo: false, recogen: [ad], tutor: ad, alta: true };
    return { ...e, altas: [...e.altas, a], adultos: { ...e.adultos, [ad]: { nombre: s.adulto, corto: s.adulto.split(' ')[0], parentesco: 'Tutor', tel: s.tel, foto: '' } }, solicitudes: e.solicitudes.map((x) => (x.id === id ? { ...x, etapa: 'inscrita', alumno: nuevo, nueva: false } : x)) };
  });
  return nuevo;
}
