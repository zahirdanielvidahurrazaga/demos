// DATOS DE MUESTRA del seguimiento entre coach y cliente. Personas, pesos y mensajes INVENTADOS (el repo es público: aquí no va nadie real).
// La semana empieza en lunes = 0, igual que en sucursales.js.

export const EJERCICIOS = {
  dominada: { nombre: 'Dominada con peso', grupo: 'Jalón', mide: 'reps', peso: true },
  dominadaSola: { nombre: 'Dominada', grupo: 'Jalón', mide: 'reps' },
  dominadaLenta: { nombre: 'Dominada bajando lento', grupo: 'Jalón', mide: 'reps' },
  remo: { nombre: 'Remo en anillas', grupo: 'Jalón', mide: 'reps' },
  escapular: { nombre: 'Jalón escapular', grupo: 'Jalón', mide: 'reps' },
  fondo: { nombre: 'Fondo con peso', grupo: 'Empuje', mide: 'reps', peso: true },
  fondoSolo: { nombre: 'Fondo en paralelas', grupo: 'Empuje', mide: 'reps' },
  pike: { nombre: 'Lagartija en pike', grupo: 'Empuje', mide: 'reps' },
  lagartija: { nombre: 'Lagartija', grupo: 'Empuje', mide: 'reps' },
  pistol: { nombre: 'Pistol', grupo: 'Pierna', mide: 'reps', peso: true },
  sentadilla: { nombre: 'Sentadilla', grupo: 'Pierna', mide: 'reps', peso: true },
  zancada: { nombre: 'Zancada búlgara', grupo: 'Pierna', mide: 'reps', peso: true },
  femoral: { nombre: 'Curl nórdico', grupo: 'Pierna', mide: 'reps' },
  hollow: { nombre: 'Hollow', grupo: 'Core', mide: 'seg' },
  piernas: { nombre: 'Piernas a la barra', grupo: 'Core', mide: 'reps' },
  frontAhora: { nombre: 'Front lever', grupo: 'Habilidad', mide: 'seg' },
  plancha: { nombre: 'Planche', grupo: 'Habilidad', mide: 'seg' },
  manos: { nombre: 'Parada de manos', grupo: 'Habilidad', mide: 'seg' },
  muscle: { nombre: 'Muscle up', grupo: 'Habilidad', mide: 'reps' },
};
export const GRUPOS = ['Jalón', 'Empuje', 'Pierna', 'Core', 'Habilidad'];

// El camino a cada habilidad, paso por paso.
export const HABILIDADES = {
  front: { nombre: 'Front lever', pasos: ['Encogido', 'Encogido avanzado', 'Una pierna', 'Abierto', 'Completo'], mide: 'seg' },
  muscle: { nombre: 'Muscle up', pasos: ['Dominada explosiva', 'Con liga', 'Uno', 'Cinco seguidos', 'Con peso'], mide: 'reps' },
  manos: { nombre: 'Parada de manos', pasos: ['En la pared', 'Se despega', 'Libre 5 segundos', 'Libre 30 segundos', 'Con flexión'], mide: 'seg' },
};

const e = (ej, series, meta, kg = 0, descanso = 90) => ({ ej, series, meta, kg, descanso });
const BASE = {
  0: { titulo: 'Jalón', ejs: [e('frontAhora', 4, 12, 0, 120), e('dominada', 4, 5, 20, 150), e('remo', 3, 10, 0, 90), e('piernas', 3, 8, 0, 60)] },
  1: { titulo: 'Pierna', ejs: [e('sentadilla', 4, 6, 60, 150), e('zancada', 3, 8, 16, 90), e('femoral', 3, 5, 0, 90)] },
  2: { titulo: 'Empuje', ejs: [e('manos', 5, 30, 0, 60), e('fondo', 4, 6, 15, 150), e('pike', 3, 8, 0, 90), e('hollow', 3, 40, 0, 45)] },
  4: { titulo: 'Jalón y empuje', ejs: [e('muscle', 5, 2, 0, 120), e('dominadaLenta', 3, 5, 0, 90), e('fondoSolo', 3, 12, 0, 90)] },
};
const copia = (kgs = 1) => Object.fromEntries(Object.entries(BASE).map(([k, d]) => [k, { titulo: d.titulo, ejs: d.ejs.map((x) => ({ ...x, kg: Math.round((x.kg * kgs) / 2.5) * 2.5 })) }]));

// Cada quien entrena según lo que quiere lograr: quien va por sus primeras dominadas no hace muscle ups.
const PIERNA = (a, b, reps = 6) => ({ titulo: 'Pierna', ejs: [e('sentadilla', 4, reps, a, 120), e('zancada', 3, 8, b, 90), e('femoral', 3, 4, 0, 90)] });
const EMPIEZA = {
  0: { titulo: 'Jalón', ejs: [e('dominadaSola', 5, 4, 0, 120), e('dominadaLenta', 3, 5, 0, 120), e('remo', 3, 10, 0, 90), e('hollow', 3, 30, 0, 45)] },
  1: PIERNA(30, 7.5, 8),
  3: { titulo: 'Empuje', ejs: [e('fondoSolo', 4, 6, 0, 120), e('lagartija', 3, 12, 0, 90), e('piernas', 3, 6, 0, 60)] },
};
const VUELVE = {
  0: { titulo: 'Jalón', ejs: [e('escapular', 3, 10, 0, 60), e('dominadaLenta', 4, 3, 0, 120), e('remo', 3, 8, 0, 90)] },
  1: PIERNA(20, 5, 10),
  4: { titulo: 'Empuje', ejs: [e('lagartija', 4, 8, 0, 90), e('hollow', 3, 20, 0, 45), e('remo', 3, 8, 0, 90)] },
};
const MUSCLE = {
  0: { titulo: 'Jalón', ejs: [e('dominada', 4, 4, 10, 150), e('dominadaSola', 3, 6, 0, 120), e('remo', 3, 10, 0, 90), e('piernas', 3, 8, 0, 60)] },
  1: PIERNA(40, 10),
  4: { titulo: 'Jalón y empuje', ejs: [e('muscle', 5, 2, 0, 150), e('fondo', 4, 5, 7.5, 120), e('lagartija', 3, 12, 0, 90)] },
};
const PLANCHE = {
  0: { titulo: 'Empuje', ejs: [e('plancha', 5, 8, 0, 120), e('fondo', 4, 6, 15, 150), e('pike', 3, 8, 0, 90), e('hollow', 3, 45, 0, 45)] },
  1: PIERNA(60, 15),
  2: { titulo: 'Jalón', ejs: [e('dominada', 4, 5, 20, 150), e('remo', 3, 12, 0, 90), e('piernas', 3, 10, 0, 60)] },
};

export const COACHES = [{ id: 'andrea', nombre: 'Andrea', dias: 'Lunes a viernes' }, { id: 'iker', nombre: 'Iker', dias: 'Lunes a sábado' }, { id: 'marco', nombre: 'Marco', dias: 'Tardes' }];

// `sube` = kilos en su dominada con peso, semana por semana (o cuántas dominadas seguidas, si `cuenta`). `vino` = días que ha venido estas últimas cuatro semanas.
export const CLIENTES = [
  { id: 'daniel', nombre: 'Daniel Robles', coach: 'andrea', plan: 'Personalizado Elite', meta: 'Front lever completo', desde: 'marzo', sube: [7.5, 7.5, 10, 10, 12.5, 15, 15, 17.5, 17.5, 20], vino: [4, 3, 4, 4], habil: { front: [2, 9], muscle: [3, 5], manos: [2, 12] }, semana: copia(1), vence: 12, nota: 'Entrena a las 7:30. Le cuesta soltar los hombros.' },
  { id: 'emilio', nombre: 'Emilio Cárdenas', coach: 'andrea', plan: 'Personalizado Elite', meta: 'Diez dominadas seguidas', desde: 'septiembre', cuenta: true, sube: [2, 2, 3, 3, 4, 4, 5, 6, 6, 7], vino: [3, 3, 2, 3], habil: { front: [0, 8], muscle: [0, 3], manos: [0, 25] }, semana: EMPIEZA, vence: 3, nota: 'Viaja los jueves.' },
  { id: 'regina', nombre: 'Regina Solís', coach: 'andrea', plan: 'Personalizado Lite', meta: 'Primer muscle up', desde: 'julio', sube: [2.5, 5, 5, 5, 7.5, 7.5, 7.5, 10, 10, 10], vino: [3, 2, 3, 1], habil: { front: [1, 8], muscle: [1, 4], manos: [1, 20] }, semana: MUSCLE, vence: 20, nota: 'Prefiere que le escriba en la noche.' },
  { id: 'tomas', nombre: 'Tomás Arriaga', coach: 'andrea', plan: 'Personalizado Elite', meta: 'Parada de manos libre', desde: 'enero', sube: [15, 15, 17.5, 20, 20, 22.5, 22.5, 25, 25, 27.5], vino: [4, 4, 4, 4], habil: { front: [3, 6], muscle: [4, 3], manos: [2, 8] }, semana: copia(1.4), vence: 26, nota: 'Compite en febrero.' },
  { id: 'valeria', nombre: 'Valeria Montes', coach: 'iker', plan: 'Personalizado Elite', meta: 'Volver a su fuerza de antes', desde: 'octubre', cuenta: true, sube: [0, 0, 0, 1, 1, 1, 2, 2, 3, 3], vino: [2, 3, 3, 3], habil: { front: [0, 6], muscle: [0, 1], manos: [0, 20] }, semana: VUELVE, vence: 9, nota: '' },
  { id: 'bruno', nombre: 'Bruno Téllez', coach: 'iker', plan: 'Personalizado Lite', meta: 'Planche', desde: 'mayo', sube: [10, 10, 12.5, 12.5, 15, 15, 17.5, 17.5, 17.5, 20], vino: [3, 3, 3, 3], habil: { front: [2, 10], muscle: [3, 6], manos: [3, 34] }, semana: PLANCHE, vence: 15, nota: '' },
];

export const MENSAJES = {
  daniel: [{ de: 'coach', texto: 'El front lever de hoy va con la cadera más arriba. Mejor 9 segundos bien que 12 doblado.', cuando: 'Ayer, 8:10 p.m.' }, { de: 'cliente', texto: 'Va. Te mando video de la última serie.', cuando: 'Ayer, 8:22 p.m.' }],
  emilio: [{ de: 'cliente', texto: 'El jueves no llego, ¿la paso al viernes?', cuando: 'Hoy, 7:05 a.m.' }],
  regina: [{ de: 'coach', texto: '¿Todo bien? No te vi esta semana.', cuando: 'Ayer, 9:00 p.m.' }],
  tomas: [], valeria: [], bruno: [],
};
export const LISTOS = ['Muy bien esa última serie.', 'Baja más lento, cuenta hasta tres.', 'Descansa dos minutos completos.', '¿Cómo amaneciste hoy?'];

// Los que pasan por la entrada. Los de Elite son los mismos clientes de arriba; `debe` = días que lleva vencido su pago.
export const SOCIOS = [
  ...CLIENTES.map((c) => ({ id: c.id, nombre: c.nombre, de: 'elite', plan: c.plan, vence: c.vence, coach: c.coach })),
  { id: 'camila', nombre: 'Camila Duarte', de: 'santuario', plan: 'Clases ilimitadas', vence: 18 },
  { id: 'jorge', nombre: 'Jorge Ibarra', de: 'santuario', plan: '3 clases a la semana', vence: 6, usa: [2, 3] },
  { id: 'lucia', nombre: 'Lucía Ferrer', de: 'santuario', plan: '2 clases a la semana', vence: 22, usa: [2, 2] },
  { id: 'mateo', nombre: 'Mateo Galván', de: 'santuario', plan: 'Gym abierto', vence: 11 },
  { id: 'renata', nombre: 'Renata Paz', de: 'santuario', plan: 'Clases ilimitadas', vence: 0, debe: 4 },
  { id: 'hugo', nombre: 'Hugo Medina', de: 'santuario', plan: 'Clases ilimitadas', vence: 27 },
  { id: 'paola', nombre: 'Paola Quiroz', de: 'cancun', plan: 'Clases ilimitadas', vence: 14 },
];

// Números de cada sucursal para Dirección. INVENTADOS. `horas` = cuánta gente llega en promedio a cada clase de lunes a viernes.
export const NUMEROS = {
  santuario: { activos: 186, antes: 171, entra: 268400, entraAntes: 249900, nuevos: 24, bajas: 9, regresa: 91, horas: [['6:00', 21], ['7:30', 18], ['9:00', 11], ['17:00', 16], ['18:30', 38], ['20:00', 27]] },
  elite: { activos: 64, antes: 58, entra: 431600, entraAntes: 402000, nuevos: 9, bajas: 3, regresa: 95, horas: [['6:00', 8], ['7:30', 12], ['9:00', 9], ['16:30', 5], ['18:00', 11]] },
  cancun: { activos: 72, antes: 55, entra: 98300, entraAntes: 74800, nuevos: 21, bajas: 4, regresa: 88, horas: [['7:00', 12], ['8:30', 9], ['18:00', 17], ['19:30', 14]] },
};
