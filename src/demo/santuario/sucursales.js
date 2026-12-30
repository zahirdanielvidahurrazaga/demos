// LAS SUCURSALES DE SANTUARIO
//
// Todo lo de aquí salió de lo que el gimnasio publica (historias destacadas de sus tres cuentas de Instagram, vistas el 28-dic-2026) o de lo
// que dijo Zahir. `visto` dice de cuándo es la publicación, porque varias son viejas: ANTES DE MANDARLE LA DEMO AL DUEÑO hay que confirmar
// precios y horarios con él. También hay que confirmar lo de los perros (sábado y domingo) y la carta responsiva, que salieron de historias destacadas. Lo inventado va marcado con `ejemplo: true`. No poner aquí nombres ni fotos de socios (el repo es público).
//
// Las clases son SIN CUPO, para quien llegue (Zahir, 28-dic), aunque la biografía de Elite diga «cupo».

export const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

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
    planes: [ // hace 68 semanas; los personalizados, hace 49
      { nombre: '2 clases a la semana', precio: 1250, dice: 'Vienes los dos días que tú escojas.' },
      { nombre: '3 clases a la semana', precio: 1450, dice: 'Vienes los tres días que tú escojas.' },
      { nombre: 'Clases ilimitadas', precio: 1650, fuerte: true, dice: 'Entras a todas las clases, de lunes a sábado.' },
      { nombre: 'Gimnasio abierto', precio: 1900, nota: 'Para alumnos avanzados', dice: 'Usas el equipo de 6:00 a.m. a 9:00 p.m. Es para alumnos avanzados.' },
    ],
    sueltos: [['Inscripción, una sola vez', 1650], ['Visita', 200], ['Visita con gimnasio abierto', 250]],
    abiertoDice: 'De lunes a viernes de 6:00 a.m. a 9:00 p.m. y domingo de 8:00 a.m. a 12:00 p.m. Es para alumnos avanzados que ya entrenan por su cuenta; antes de empezar se firma una carta responsiva.',
    llegar: 'Está en Cúmulo de Virgo, en Concepción Las Lajas. Sábados y domingos puedes venir con tu perro.',
    abre: ['Lunes a viernes, 6:00 a.m. a 9:30 p.m.', 'Sábado, 8:00 a.m. a 11:15 a.m.', 'Domingo, 8:00 a.m. a 12:00 p.m.'],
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
      { nombre: 'Clases', precio: 3800, nota: '6 a la semana y amenidades', dice: 'Hasta seis clases a la semana, con sauna y agua fría.' },
      { nombre: 'Full Access', precio: 4000, nota: 'Clases, gimnasio abierto y amenidades', dice: 'Clases, gimnasio abierto, sauna y agua fría.' },
      { nombre: 'Personalizado Lite', precio: 10000, nota: '12 sesiones de hora y media', dice: '12 sesiones al mes con tu coach, de hora y media.' },
      { nombre: 'Personalizado Elite', precio: 16000, nota: 'Con tu coach todo el mes', fuerte: true, dice: 'Entrenas con tu coach todo el mes.' },
    ],
    sueltos: [['Kids, de 6 a 12 años', 2500], ['Programación en línea', 2000], ['Semana de visitas', 1500], ['Visita con sauna y agua fría', 800], ['Visita', 400]],
    abiertoDice: 'De lunes a viernes de 6:00 a.m. a 9:00 p.m. y sábado de 8:00 a.m. a 12:00 p.m. Viene incluido en el plan Full Access.',
    llegar: 'Está sobre la avenida Casiopea, en San Bernardino Tlaxcalancingo.',
    abre: ['Lunes a viernes, 6:00 a.m. a 9:00 p.m.', 'Sábado, 8:00 a.m. a 12:00 p.m.', 'Domingo, cerrado'],
    personal: 10000,
  },
  cancun: {
    id: 'cancun', nombre: 'Cancún', corto: 'Cancún', ciudad: 'Cancún', zona: 'Plaza Momoto',
    direccion: 'Plaza Momoto, avenida Huayacán, Cancún',
    instagram: 'santuario.cancun',
    llegar: 'Está dentro de Plaza Momoto, sobre la avenida Huayacán.',
    linea: 'Calistenia, Hyrox y kids. Tu primera clase es gratis.',
  },
};

/** En qué orden salen siempre las sucursales. */
export const ORDEN = ['elite', 'santuario', 'cancun'];
export const pesos = (n) => `$${Number(n).toLocaleString('en-US')}`;
// '18:30' → '6:30 p.m.'
export const hora = (h, corta) => { const [a, b] = h.split(':').map(Number); const t = `${a % 12 || 12}${b || !corta ? `:${String(b).padStart(2, '0')}` : ''}`; return `${t} ${a < 12 ? 'a.m.' : 'p.m.'}`; };
