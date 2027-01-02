// LAS SUCURSALES DE SANTUARIO
//
// Todo lo de aquí salió de lo que el gimnasio publica (historias destacadas de sus tres cuentas de Instagram, vistas el 28-dic-2026) o de lo
// que dijo Zahir. `visto` dice de cuándo es la publicación, porque varias son viejas: ANTES DE MANDARLE LA DEMO AL DUEÑO hay que confirmar
// precios y horarios con él. También hay que confirmar lo de los perros (sábado y domingo) y la carta responsiva, que salieron de historias destacadas. Lo inventado va marcado con `ejemplo: true`. No poner aquí nombres ni fotos de socios (el repo es público).
//
// Sauna, tinas y regaderas: las historias de precios de Elite (guardadas el 25-abr-2026) dicen «acceso a todas las amenidades» en los cuatro planes, y las de visitas nombran las tres. Una publicación del 22-abr-2026
// solo menciona los personalizados: CONFIRMARLO con el dueño.
// Las clases son SIN CUPO, para quien llegue (Zahir, 28-dic), aunque la biografía de Elite diga «cupo».

export const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

const DE_TODOS = ['La app con la rutina de cada clase y tus avances', 'Pase digital con código QR para entrar'];

export const SUCURSALES = {
  santuario: {
    id: 'santuario', nombre: 'Santuario', corto: 'Santuario', ciudad: 'Puebla', zona: 'Cúmulo de Virgo',
    direccion: 'Cúmulo de Virgo 28-1, Concepción Las Lajas, Puebla',
    instagram: 'santuariopuebla',
    desde: 1250, desdeNota: '2 clases a la semana',
    linea: 'Calistenia, fuerza y street workout, en grupo.',
    // programa de la semana (historia de hace 27 semanas) y horarios (hace 11 semanas; el sábado, hace 1)
    programa: ['Pierna 1', 'Jalón', 'Empuje', 'Pierna 2', 'Acondicionamiento', 'Cuerpo completo', null],
    clases: {
      semana: [['6:00', '7:30'], ['7:30', '9:00'], ['9:00', '10:30'], ['17:00', '18:30'], ['18:30', '20:00'], ['20:00', '21:30']],
      sabado: [['8:00', '9:00', 'Habilidades'], ['9:00', '10:30', 'Cuerpo completo'], ['10:00', '11:15', 'Halterofilia']],
      domingo: [],
    },
    abierto: { semana: ['6:00', '21:00'], sabado: null, domingo: ['8:00', '12:00'] },
    planes: [ // hace 68 semanas; los personalizados, hace 49. `incluye` se arma con lo que publican y con lo que trae la app de esta demo
      { nombre: '2 clases a la semana', precio: 1250, dice: 'Dos días a la semana, los que tú elijas.', para: 'Para comenzar, o para combinar con otro deporte.', incluye: ['Dos clases por semana, de hora y media, con un coach', 'Cualquier horario, sin apartar lugar', ...DE_TODOS], no: ['Gimnasio abierto'] },
      { nombre: '3 clases a la semana', precio: 1450, dice: 'Tres días a la semana, los que tú elijas.', para: 'Para avanzar de forma constante.', incluye: ['Tres clases por semana, de hora y media, con un coach', 'Cualquier horario, sin apartar lugar', ...DE_TODOS], no: ['Gimnasio abierto'] },
      { nombre: 'Clases ilimitadas', precio: 1650, fuerte: true, dice: 'Acceso a todas las clases, de lunes a sábado.', para: 'Para entrenar cuatro días o más a la semana.', incluye: ['Todas las clases de lunes a sábado, con un coach', 'Cualquier horario, sin apartar lugar', ...DE_TODOS], no: ['Gimnasio abierto'] },
      { nombre: 'Gimnasio abierto', precio: 1900, nota: 'Para alumnos avanzados', dice: 'Uso del equipo de 6:00 a.m. a 9:00 p.m., con tu propia rutina.', para: 'Para alumnos avanzados que ya entrenan por su cuenta.', incluye: ['Barras, anillas, paralelas y área de fuerza', 'De lunes a viernes de 6:00 a.m. a 9:00 p.m. y domingo de 8:00 a.m. a 12:00 p.m.', ...DE_TODOS], no: ['Clases con coach'] },
    ],
    sueltos: [
      { id: 'inscripcion', nombre: 'Inscripción', precio: 1650, tipo: 'cargo', nota: 'Un solo pago', dice: 'Se paga al ingresar por primera vez, junto con tu primer mes. No se vuelve a cobrar.', incluye: ['Tu alta en el gimnasio y en la app', 'Tu pase digital con código QR', 'Valoración de tu nivel en la primera clase', 'Registro de tu carta responsiva'] },
      { id: 'visita', nombre: 'Visita a una clase', precio: 200, tipo: 'visita', nota: 'Un día', dice: 'Una clase completa para conocer el lugar antes de inscribirte.', incluye: ['Una clase de hora y media con un coach', 'Recorrido por las instalaciones', 'Valoración de tu nivel'] },
      { id: 'visita-abierto', nombre: 'Visita con gimnasio abierto', precio: 250, tipo: 'visita', nota: 'Un día', abierto: true, dice: 'Un día de gimnasio abierto, para quien ya entrena por su cuenta.', incluye: ['Uso de barras, anillas, paralelas y área de fuerza', 'Recorrido por las instalaciones'] },
    ],
    abiertoDice: 'De lunes a viernes de 6:00 a.m. a 9:00 p.m. y domingo de 8:00 a.m. a 12:00 p.m. Está dirigido a alumnos avanzados que ya entrenan por su cuenta; antes de comenzar se firma una carta responsiva.',
    llegar: 'Estamos en Cúmulo de Virgo, en Concepción Las Lajas. Los sábados y domingos se permite la entrada con perro.',
    abre: ['Lunes a viernes, 6:00 a.m. a 9:30 p.m.', 'Sábado, 8:00 a.m. a 11:15 a.m.', 'Domingo, 8:00 a.m. a 12:00 p.m.'],
    promo: { texto: 'En diciembre: inscripción gratis y semestre en $6,800', hasta: '2026-12-31' },
    personal: 10000,
  },
  elite: {
    id: 'elite', nombre: 'Elite', corto: 'Elite', ciudad: 'Puebla', zona: 'Avenida Casiopea',
    direccion: 'Avenida Casiopea 3804, San Bernardino Tlaxcalancingo',
    instagram: 'elite_by_santuario',
    desde: 3800, desdeNota: 'clases y amenidades',
    linea: 'Tu coach, tu plan, sauna y agua fría.',
    // de las capturas que Zahir guardó en abril de 2026
    programa: ['Jalón', 'Pierna', 'Empuje', 'Pierna', 'Jalón y empuje', 'Cuerpo completo', null],
    clases: {
      semana: [['6:00', '7:30'], ['7:30', '9:00'], ['9:00', '10:30'], ['16:30', '18:00', '', 'sin viernes'], ['18:00', '19:30', '', 'sin viernes']],
      sabado: [['8:00', '9:30', 'Grupal'], ['8:30', '9:30', 'Elder']],
      domingo: [],
    },
    abierto: { semana: ['6:00', '21:00'], sabado: ['8:00', '12:00'], domingo: null },
    planes: [
      { nombre: 'Clases', precio: 3800, nota: '6 a la semana y amenidades', dice: 'Hasta seis clases a la semana, con sauna y agua fría.', para: 'Para quien prefiere entrenar en grupo.', incluye: ['Hasta seis clases por semana, de hora y media, con un coach', 'Sauna y tina de agua fría', ...DE_TODOS], no: ['Gimnasio abierto', 'Coach personal'] },
      { nombre: 'Full Access', precio: 4000, nota: 'Clases, gimnasio abierto y amenidades', dice: 'Clases, gimnasio abierto, sauna y agua fría.', para: 'Para combinar clases con tu propia rutina.', incluye: ['Hasta seis clases por semana, con un coach', 'Gimnasio abierto de lunes a sábado', 'Sauna y tina de agua fría', ...DE_TODOS], no: ['Coach personal'] },
      { nombre: 'Personalizado Lite', precio: 10000, nota: '12 sesiones de hora y media', dice: '12 sesiones al mes con tu coach, de hora y media.', para: 'Para quien busca un objetivo claro y entrena tres días a la semana.', personal: true, incluye: ['12 sesiones al mes con tu coach, de hora y media', 'Evaluación inicial y programa hecho para ti', 'Ajustes cada semana según tus avances', 'Mensajes y corrección en video en la app', 'Sauna y tina de agua fría'], no: [] },
      { nombre: 'Personalizado Elite', precio: 16000, nota: 'Con tu coach todo el mes', fuerte: true, dice: 'Entrenamiento con tu coach durante todo el mes.', para: 'Para quien quiere acompañamiento completo.', personal: true, incluye: ['Sesiones con tu coach durante todo el mes', 'Evaluación inicial y programa hecho para ti', 'Ajustes cada semana según tus avances', 'Mensajes y corrección en video en la app', 'Clases, gimnasio abierto, sauna y tina de agua fría'], no: [] },
    ],
    sueltos: [
      { id: 'kids', nombre: 'Kids', precio: 2500, tipo: 'plan', kids: true, nota: 'Al mes, de 6 a 12 años', dice: 'Clases para niñas y niños, con un coach.', incluye: ['Cuatro clases a la semana, de lunes a jueves de 5:00 a 6:00 p.m.', 'Fuerza, equilibrio y coordinación por medio del juego', 'La carta responsiva la firma su mamá, papá o tutor'] },
      { id: 'linea', nombre: 'Programación en línea', precio: 2000, tipo: 'plan', linea: true, nota: 'Al mes', dice: 'Tu programa en la app, sin asistir al gimnasio.', incluye: ['Programa mensual hecho por un coach', 'Videos de cada ejercicio', 'Mensajes y corrección en video en la app'] },
      { id: 'semana', nombre: 'Semana de visitas', precio: 1500, tipo: 'visita', nota: 'Cinco visitas', dice: 'Cinco visitas para conocer Elite a fondo antes de inscribirte.', incluye: ['Cinco visitas, a clase o a gimnasio abierto', 'Sauna, tinas de agua fría y regaderas', 'Recorrido y valoración con un coach'] },
      { id: 'visita-spa', nombre: 'Visita con sauna y agua fría', precio: 800, tipo: 'visita', nota: 'Un día', dice: 'Una clase y, al terminar, sauna y tina de agua fría.', incluye: ['Una clase de hora y media con un coach', 'Gimnasio abierto ese mismo día', 'Sauna, tinas de agua fría y regaderas', 'Recorrido por las instalaciones'] },
      { id: 'visita', nombre: 'Visita a una clase', precio: 400, tipo: 'visita', nota: 'Un día', dice: 'Una clase completa para conocer el lugar antes de inscribirte.', incluye: ['Una clase de hora y media con un coach', 'Gimnasio abierto ese mismo día', 'Recorrido por las instalaciones', 'Valoración de tu nivel'], no: ['Sauna y agua fría'] },
    ],
    abiertoDice: 'De lunes a viernes de 6:00 a.m. a 9:00 p.m. y sábado de 8:00 a.m. a 12:00 p.m. Viene incluido en el plan Full Access.',
    llegar: 'Estamos sobre la avenida Casiopea, en San Bernardino Tlaxcalancingo.',
    abre: ['Lunes a viernes, 6:00 a.m. a 9:00 p.m.', 'Sábado, 8:00 a.m. a 12:00 p.m.', 'Domingo, cerrado'],
    personal: 10000,
  },
  cancun: {
    id: 'cancun', nombre: 'Cancún', corto: 'Cancún', ciudad: 'Cancún', zona: 'Plaza Momoto',
    direccion: 'Plaza Momoto, avenida Huayacán, Cancún',
    instagram: 'santuario.cancun',
    llegar: 'Estamos dentro de Plaza Momoto, sobre la avenida Huayacán.',
    linea: 'Calistenia, Hyrox y kids. Tu primera clase es gratis.',
    sueltos: [{ id: 'visita', nombre: 'Primera clase', precio: 0, tipo: 'visita', nota: 'Gratis', dice: 'Una clase completa sin costo para conocer el lugar.', incluye: ['Una clase completa con un coach', 'Recorrido por las instalaciones', 'Valoración de tu nivel'] }],
  },
};

/** En qué orden salen siempre las sucursales. */
export const ORDEN = ['elite', 'santuario', 'cancun'];
export const pesos = (n) => `$${Number(n).toLocaleString('en-US')}`;
// '18:30' → '6:30 p.m.'
export const hora = (h, corta) => { const [a, b] = h.split(':').map(Number); const t = `${a % 12 || 12}${b || !corta ? `:${String(b).padStart(2, '0')}` : ''}`; return `${t}\u00a0${a < 12 ? 'a.m.' : 'p.m.'}`; };
/** La dirección en Google Maps, para abrirla en el teléfono o en la computadora. */
export const enMaps = (id) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${SUCURSALES[id].direccion}`)}`;
/** Qué visitas ofrece cada sucursal y qué otros planes se pagan por mes. */
export const visitasDe = (id) => SUCURSALES[id].sueltos.filter((x) => x.tipo === 'visita').sort((a, b) => a.precio - b.precio);
// Cancún no publica sus precios: estos son DE MUESTRA y solo salen en la app, en Recepción y en Dirección, nunca en el sitio.
const MUESTRA = ['2 clases a la semana', '3 clases a la semana', 'Clases ilimitadas'];
export const planesDe = (id) => [...(SUCURSALES[id].planes || SUCURSALES.santuario.planes.filter((p) => MUESTRA.includes(p.nombre))), ...SUCURSALES[id].sueltos.filter((x) => x.tipo === 'plan')];
export const planDe = (id, nombre) => planesDe(id).find((p) => p.nombre === nombre);
