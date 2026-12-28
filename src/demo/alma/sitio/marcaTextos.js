// TODO LO QUE SE LEE EN K, junto y en claro (Zahir, 28-dic: «no me gusta que sea tan conceptual los textos»).
// Regla: cada texto dice qué es, qué se hace o qué pasa al tocar. Nada de frases de campaña.
// OJO: precios, preguntas, perfiles de coaches y ubicación son DE MUESTRA; en un estudio real se cambian aquí.
export const PRIMERA = 180;
export const INTENSIDAD = {
  soltar: { nivel: 'Intensidad suave', corto: 'Suave', haces: 'Estiramientos largos y ejercicios lentos en el reformer, con resortes ligeros y pausas para acomodarte.', trabajas: ['Espalda', 'Cadera', 'Postura', 'Respiración'], para: 'Tu primera vez, volver después de un tiempo o descansar el cuerpo.' },
  fluir: { nivel: 'Intensidad media', corto: 'Media', haces: 'Series seguidas de piernas, abdomen y brazos, en el reformer o en la barra, con pocas pausas entre una y otra.', trabajas: ['Abdomen', 'Piernas', 'Brazos', 'Equilibrio'], para: 'Quien ya conoce la máquina o ya tomó unas tres clases.' },
  activar: { nivel: 'Intensidad alta', corto: 'Alta', haces: 'Sentadillas, planchas y empujes en el reformer con resortes pesados y descansos cortos.', trabajas: ['Glúteos', 'Piernas', 'Abdomen', 'Resistencia'], para: 'Quien ya entrena seguido y quiere salir sudando.' },
};
export const CLASES = {
  'Reformer Basics': { haces: 'Conoces el reformer parte por parte: cómo se cambian los resortes, dónde van los pies y cómo se mueve el carro. Luego haces ejercicios básicos de piernas, abdomen y espalda, despacio.', trabajas: ['Postura', 'Abdomen', 'Piernas', 'Respiración'], para: 'Para tu primera clase' },
  'Reformer Flow': { haces: 'Una secuencia seguida en el reformer: piernas en la barra de pies, abdomen con las correas, brazos sentada y estiramiento al final.', trabajas: ['Abdomen', 'Piernas', 'Brazos', 'Equilibrio'], para: 'Para quien ya conoce la máquina' },
  Barre: { haces: 'Clase de pie junto a la barra, sin reformer. Haces repeticiones cortas de piernas y glúteos, y brazos con pesas ligeras.', trabajas: ['Piernas', 'Glúteos', 'Brazos', 'Equilibrio'], para: 'Para cualquier nivel' },
  'Stretch & Restore': { haces: 'Estiras de los pies al cuello con ayuda de las correas y los resortes más ligeros. Cada postura se sostiene cerca de un minuto.', trabajas: ['Espalda', 'Cadera', 'Piernas', 'Flexibilidad'], para: 'Para cualquier nivel' },
  'Power Reformer': { haces: 'Sentadillas, desplantes, planchas y empujes en el reformer con resortes pesados. Son bloques de trabajo con descansos cortos.', trabajas: ['Glúteos', 'Piernas', 'Abdomen', 'Resistencia'], para: 'Para quien ya entrena seguido' },
};
export const COACHES = {
  Renata: { que: 'Reformer y fuerza', anios: 9, texto: 'Renata da las clases más pesadas del estudio. Explica cada ejercicio antes de empezar y ajusta los resortes de cada persona.', clases: 'Sus clases son exigentes y con buena música.' },
  Alejandra: { que: 'Barre y reformer', anios: 7, texto: 'Alejandra bailó danza contemporánea antes de dar clases. Cuida mucho la alineación de rodillas, cadera y espalda.', clases: 'Sus clases son ordenadas y con cuentas claras.' },
  Diego: { que: 'Reformer para empezar', anios: 5, texto: 'Diego recibe a la mayoría de las personas que llegan por primera vez. Enseña la máquina paso a paso y repite cuando hace falta.', clases: 'Sus clases van despacio y con muchas correcciones.' },
  Sofía: { que: 'Estiramiento y movilidad', anios: 6, texto: 'Sofía trabaja estiramiento, movilidad y respiración. Pregunta cómo llegas y adapta los ejercicios si traes alguna molestia.', clases: 'Sus clases son tranquilas y en voz baja.' },
};
export const coachDe = (n) => COACHES[n] || { que: 'Pilates reformer', anios: null, texto: `${n} da clases en el estudio.`, clases: '' };
export const PREGUNTAS = [
  ['¿Qué llevo a mi primera clase?', 'Ropa cómoda, calcetines antiderrapantes y agua. Las máquinas y los accesorios los pone el estudio. Llega 10 minutos antes para ajustar tu reformer.'],
  ['¿Con qué intensidad empiezo?', 'Con la suave, en Reformer Basics. Ahí aprendes a usar la máquina. Después de dos o tres clases puedes tomar Reformer Flow.'],
  ['¿Qué pasa si la clase está llena?', 'Te formas en la lista de espera. Si alguien cancela, el lugar es tuyo y te avisamos en la app.'],
  ['¿Puedo cancelar mi reserva?', 'Sí, desde la app. Tu lugar pasa a la primera persona de la lista de espera.'],
];
export const LUGAR = { calle: 'Av. de Ejemplo 123, planta baja', colonia: 'Col. La Paz, Puebla, Pue.', horario: [['Lunes a viernes', '7:00 am a 9:30 pm'], ['Sábado', '7:00 am a 10:20 am'], ['Domingo', '7:00 am a 9:10 am']], llegar: [['En coche', 'Estacionamiento para clientas atrás del edificio.'], ['Al llegar', 'Toca el timbre y enseña tu boleto en recepción.']] };
/** «Espalda, cadera, postura y respiración» */
export const lista = (x) => x.map((t, i) => (i ? t.toLowerCase() : t)).reduce((a, t, i) => a + (i === x.length - 1 ? ' y ' : ', ') + t);
