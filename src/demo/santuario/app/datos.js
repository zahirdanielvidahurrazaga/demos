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
  2: { titulo: 'Empuje', ejs: [e('manos', 5, 30, 0, 60), { ...e('fondo', 4, 6, 15, 150), nota: 'Baja hasta el ángulo recto y sube sin prisa. Si te molesta el hombro, avísame.' }, e('pike', 3, 8, 0, 90), e('hollow', 3, 40, 0, 45)] },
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

export const COACHES = [{ id: 'andrea', nombre: 'Andrea', dias: 'Lunes a viernes' }, { id: 'iker', nombre: 'Iker', dias: 'Lunes a sábado' }, { id: 'bernardo', nombre: 'Bernardo', dias: 'Tardes' }];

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
  daniel: [
    { de: 'coach', texto: 'Hoy sube hasta pasar la barbilla y baja en tres segundos. Mándame video de la última serie.', cuando: 'Ayer, 6:10 p.m.' },
    { de: 'cliente', texto: 'Va, aquí está.', video: true, cuando: 'Ayer, 7:22 p.m.' },
    { de: 'coach', texto: 'Muy bien la altura. Aquí se te abren los codos: llévalos hacia las costillas.', dibujo: { seg: 0.8, lineas: [[[22, 86], [24, 93], [28, 100], [33.5, 106]], [[27.5, 106.5], [33.5, 106], [33, 100]], [[83, 83], [82, 91], [78.5, 99], [73, 105]], [[79, 106], [73, 105], [74, 99]]] }, cuando: 'Ayer, 8:05 p.m.' },
    { de: 'coach', voz: { seg: 10, dice: 'Vas muy bien, Daniel. Hoy en los fondos baja hasta que el codo haga un ángulo recto. Si te molesta el hombro, quítale peso.' }, cuando: 'Hoy, 6:50 a.m.' },
  ],
  emilio: [{ de: 'cliente', voz: { seg: 5, dice: 'Coach, el jueves no llego. ¿La paso al viernes?' }, cuando: 'Hoy, 7:05 a.m.' }],
  regina: [{ de: 'coach', texto: '¿Todo bien? No te vi esta semana.', cuando: 'Ayer, 9:00 p.m.' }],
  tomas: [], valeria: [], bruno: [],
};
export const LISTOS = ['Muy bien esa última serie.', 'Baja más lento, cuenta hasta tres.', 'Descansa dos minutos completos.', '¿Cómo amaneciste hoy?'];

// Avisos de Dirección y mediciones de la báscula, DE MUESTRA. `para` = todas o una sucursal. `hace` = semanas.
export const AVISOS = [
  { id: 'sauna', para: 'elite', titulo: 'Mantenimiento del sauna', texto: 'El lunes por la mañana el sauna no se puede usar. Queda listo a las 2:00 p.m. La tina de agua fría sí está disponible.', cuando: 'Ayer, 6:15 p.m.' },
  { id: 'horario', para: 'santuario', titulo: 'Cambia la clase del sábado', texto: 'Este sábado la clase de Habilidades empieza a las 8:30 a.m. y no a las 8:00.', cuando: 'Ayer, 5:40 p.m.' },
];
export const MEDIDAS = [{ hace: 12, peso: 79.4, grasa: 18.9, musculo: 36.8 }, { hace: 8, peso: 78.6, grasa: 17.6, musculo: 37.2 }, { hace: 4, peso: 78.1, grasa: 16.4, musculo: 37.9 }];
// Cómo se hace cada ejercicio, en tres puntos. Sale en la app al tocar su nombre.
export const TECNICA = {
  dominada: ['Empieza con los brazos estirados y los hombros activos.', 'Sube hasta pasar la barbilla de la barra, sin columpiarte.', 'Baja en tres segundos.'], dominadaSola: ['Empieza con los brazos estirados y los hombros activos.', 'Sube hasta pasar la barbilla de la barra, sin columpiarte.', 'Baja en tres segundos.'], dominadaLenta: ['Sube con un salto o con liga.', 'Baja contando hasta cinco.', 'Termina con los brazos estirados.'],
  remo: ['Pon las anillas a la altura de la cintura.', 'El cuerpo va recto, de los pies a la cabeza.', 'Lleva las anillas a las costillas, con los codos pegados.'], escapular: ['Cuélgate con los brazos estirados.', 'Baja los hombros sin doblar los codos.', 'Aguanta un segundo arriba.'],
  fondo: ['Empieza con los brazos estirados.', 'Baja hasta que el codo haga un ángulo recto.', 'Sube sin encoger los hombros.'], fondoSolo: ['Empieza con los brazos estirados.', 'Baja hasta que el codo haga un ángulo recto.', 'Sube sin encoger los hombros.'], pike: ['Levanta la cadera hasta formar una V.', 'Baja la cabeza hacia adelante de las manos.', 'Empuja el piso hasta estirar los brazos.'], lagartija: ['Manos un poco más abiertas que los hombros.', 'El cuerpo va recto, sin hundir la cadera.', 'Baja hasta casi tocar el piso.'],
  pistol: ['Estira una pierna al frente.', 'Baja con el talón siempre en el piso.', 'Sube sin impulsarte con los brazos.'], sentadilla: ['Pies al ancho de los hombros.', 'Baja hasta que la cadera pase la rodilla.', 'Las rodillas van hacia la punta de los pies.'], zancada: ['Apoya el pie de atrás en el banco.', 'Baja derecho, sin irte al frente.', 'Empuja con el talón de adelante.'], femoral: ['Engancha los talones.', 'Baja el cuerpo recto, lo más lento que puedas.', 'Usa las manos para regresar.'],
  hollow: ['Pega la espalda baja al piso.', 'Levanta piernas y hombros.', 'Respira corto, sin soltar el abdomen.'], piernas: ['Cuélgate con los hombros activos.', 'Sube los pies hasta tocar la barra.', 'Baja sin columpiarte.'], frontAhora: ['Jala con los brazos estirados.', 'Mete la cadera y aprieta los glúteos.', 'Si se cae la cadera, encoge una pierna.'], plancha: ['Brazos estirados y manos hacia los lados.', 'Inclina los hombros al frente.', 'Encoge las piernas hasta despegar los pies.'], manos: ['Manos al ancho de los hombros.', 'Empuja el piso y aprieta el abdomen.', 'Corrige el equilibrio con los dedos.'], muscle: ['Jala explosivo hasta el pecho.', 'Pasa los codos por arriba de la barra.', 'Termina con los brazos estirados.'],
};

// Los que pasan por la entrada. Los de Elite son los mismos clientes de arriba; `debe` = días que lleva vencido su pago; `caja` = paga en recepción, sin cobro automático; `falta` = días que lleva sin venir.
export const SOCIOS = [
  ...CLIENTES.map((c) => ({ id: c.id, nombre: c.nombre, de: 'elite', plan: c.plan, vence: c.vence, coach: c.coach })),
  { id: 'camila', nombre: 'Camila Duarte', de: 'santuario', plan: 'Clases ilimitadas', vence: 18 },
  { id: 'jorge', nombre: 'Jorge Ibarra', de: 'santuario', plan: '3 clases a la semana', vence: 6, usa: [2, 3], caja: true },
  { id: 'lucia', nombre: 'Lucía Ferrer', de: 'santuario', plan: '2 clases a la semana', vence: 22, usa: [2, 2] },
  { id: 'mateo', nombre: 'Mateo Galván', de: 'santuario', plan: 'Gimnasio abierto', vence: 11 },
  { id: 'andres', nombre: 'Andrés Villa', de: 'santuario', plan: '3 clases a la semana', vence: 0, debe: 2, usa: [1, 3], caja: true },
  { id: 'renata', nombre: 'Renata Paz', de: 'santuario', plan: 'Clases ilimitadas', vence: 0, debe: 4 },
  { id: 'hugo', nombre: 'Hugo Medina', de: 'santuario', plan: 'Clases ilimitadas', vence: 30, hoy: true },
  { id: 'pablo', nombre: 'Pablo Neri', de: 'santuario', plan: 'Clases ilimitadas', vence: 2, falta: 16 },
  { id: 'noemi', nombre: 'Noemí Castro', de: 'santuario', plan: '3 clases a la semana', vence: 4, usa: [1, 3] },
  { id: 'sofia', nombre: 'Sofía Barrera', de: 'elite', plan: 'Full Access', vence: 0, debe: 1 },
  { id: 'arturo', nombre: 'Arturo Leal', de: 'elite', plan: 'Clases', vence: 21, falta: 11 },
  { id: 'lorena', nombre: 'Lorena Prado', de: 'elite', plan: 'Clases', vence: 2, caja: true },
  { id: 'rodrigo', nombre: 'Rodrigo Peña', de: 'elite', plan: 'Full Access', vence: 30, hoy: true },
  { id: 'paola', nombre: 'Paola Quiroz', de: 'cancun', plan: 'Clases ilimitadas', vence: 14 },
  { id: 'gael', nombre: 'Gael Pech', de: 'cancun', plan: 'Clases ilimitadas', vence: 3 },
  { id: 'ximena', nombre: 'Ximena Robledo', de: 'cancun', plan: '3 clases a la semana', vence: 30, hoy: true, usa: [2, 3] },
];

// Lo que cuesta cada plan, para cobrar en Recepción y en Dirección.
export const PRECIO = { 'Clases ilimitadas': 1650, '3 clases a la semana': 1450, '2 clases a la semana': 1250, 'Gimnasio abierto': 1900, 'Personalizado Elite': 16000, 'Personalizado Lite': 10000, Clases: 3800, 'Full Access': 4000, Kids: 2500, 'Programación en línea': 2000 };
export const FORMAS = ['Efectivo', 'Tarjeta', 'Transferencia'];

// Los últimos seis meses, para los reportes de Dirección. INVENTADOS. `de` = de dónde sale el dinero, en porcentaje.
export const MESES = {
  santuario: { entra: [198600, 212300, 221900, 236500, 249900, 268400], activos: [149, 153, 158, 165, 171, 186], meta: 280000, de: [['Clases', 71], ['Gimnasio abierto', 16], ['Entrenamiento personal', 8], ['Visitas e inscripciones', 5]] },
  elite: { entra: [318000, 339500, 356000, 381200, 402000, 431600], activos: [44, 47, 50, 54, 58, 64], meta: 450000, de: [['Entrenamiento personal', 74], ['Clases', 14], ['Gimnasio abierto', 8], ['Visitas e inscripciones', 4]] },
  cancun: { entra: [31200, 44900, 52300, 61700, 74800, 98300], activos: [24, 33, 39, 47, 55, 72], meta: 110000, de: [['Clases', 88], ['Visitas e inscripciones', 12]] },
};
// Números de cada sucursal para Dirección. INVENTADOS. `horas` = cuánta gente llega en promedio a cada clase de lunes a viernes.
export const NUMEROS = {
  santuario: { activos: 186, antes: 171, entra: 268400, entraAntes: 249900, nuevos: 24, bajas: 9, regresa: 91, horas: [['6:00', 21], ['7:30', 18], ['9:00', 11], ['17:00', 16], ['18:30', 38], ['20:00', 27]] },
  elite: { activos: 64, antes: 58, entra: 431600, entraAntes: 402000, nuevos: 9, bajas: 3, regresa: 95, horas: [['6:00', 8], ['7:30', 12], ['9:00', 9], ['16:30', 5], ['18:00', 11]] },
  cancun: { activos: 72, antes: 55, entra: 98300, entraAntes: 74800, nuevos: 21, bajas: 4, regresa: 88, horas: [['7:00', 12], ['8:30', 9], ['18:00', 17], ['19:30', 14]] },
};
