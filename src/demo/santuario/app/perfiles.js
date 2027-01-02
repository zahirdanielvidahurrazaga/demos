import { cambia } from './almacen';

// EL PERFIL DE CADA COACH: lo llena en su pantalla (app/coach/Perfil.jsx) y es lo que se ve en «Conoce a tus coaches» y al escoger coach para inscribirse.
// PERSONAS INVENTADAS y retratos de ejemplo hechos en 3D (scripts/santuario/retratos): en el gimnasio real, cada coach sube su foto.
export const ESPECIALIDADES = ['Fuerza', 'Dominadas', 'Front lever', 'Muscle up', 'Parada de manos', 'Planche', 'Movilidad', 'Hyrox', 'Kids', 'Principiantes', 'Competencia', 'Regreso tras una lesión'];
/** «Fuerza, front lever y dominadas»: la lista como se escribe en una frase. */
export const enFrase = (l) => l.map((x, i) => (i && x !== 'Hyrox' ? x[0].toLowerCase() + x.slice(1) : x)).join(', ').replace(/, ([^,]*)$/, ' y $1');
export const ATIENDE = ['Clases en grupo', 'Entrenamiento personal', 'Programación en línea'];
const p = (foto, frase, descripcion, especialidades, certificaciones, anios, atiende, mas = {}) => ({ foto: `/santuario/coaches/${foto}.webp`, frase, descripcion, especialidades, certificaciones, anios, atiende, idiomas: ['Español'], instagram: '', cupo: 8, recibe: true, publicado: true, ...mas });
export const PERFILES = {
  andrea: p('andrea', 'La técnica primero; el peso llega después.', 'Trabaja con personas que buscan su primera dominada y con quienes ya compiten. Diseña cada programa a partir de una evaluación inicial y lo ajusta cada semana.', ['Fuerza', 'Front lever', 'Dominadas'], ['Entrenadora de calistenia, nivel 2', 'Preparación física', 'Primeros auxilios'], 8, ['Entrenamiento personal', 'Clases en grupo', 'Programación en línea'], { idiomas: ['Español', 'Inglés'], cupo: 6 }),
  iker: p('iker', 'Constancia antes que intensidad.', 'Acompaña a quienes regresan después de una pausa o una lesión. Sus sesiones combinan fuerza, movilidad y trabajo de control.', ['Regreso tras una lesión', 'Movilidad', 'Planche'], ['Entrenador personal', 'Readaptación deportiva', 'Primeros auxilios'], 6, ['Entrenamiento personal', 'Clases en grupo']),
  bernardo: p('bernardo', 'Cada repetición se hace bien o se repite.', 'Dirige las clases de la tarde en Elite y prepara a los alumnos que van por su primer muscle up.', ['Muscle up', 'Fuerza', 'Competencia'], ['Entrenador de street workout', 'Primeros auxilios'], 4, ['Clases en grupo', 'Entrenamiento personal']),
  diego: p('diego', 'Empezar desde cero también es entrenar.', 'Coach principal de Santuario. Dirige las clases de la mañana y los sábados de habilidades.', ['Principiantes', 'Parada de manos', 'Dominadas'], ['Entrenador de calistenia, nivel 2', 'Primeros auxilios'], 7, ['Clases en grupo', 'Entrenamiento personal']),
  mariana: p('mariana', 'El cuerpo aprende con paciencia.', 'Dirige las clases de la noche. Le da especial atención a la movilidad y a la postura.', ['Movilidad', 'Principiantes', 'Fuerza'], ['Entrenadora de grupos', 'Movilidad articular', 'Primeros auxilios'], 5, ['Clases en grupo']),
  sergio: p('sergio', 'Fuerza útil, dentro y fuera del gimnasio.', 'Clases de pierna, cuerpo completo y halterofilia de los sábados.', ['Fuerza', 'Competencia'], ['Halterofilia, nivel 1'], 5, ['Clases en grupo']),
  renzo: p('renzo', 'Ritmo, respiración y una serie más.', 'Prepara a los alumnos de Cancún para Hyrox y dirige las clases de calistenia.', ['Hyrox', 'Fuerza', 'Competencia'], ['Entrenador de Hyrox', 'Primeros auxilios'], 6, ['Clases en grupo', 'Programación en línea'], { idiomas: ['Español', 'Inglés'] }),
  valentina: p('valentina', 'Jugar también es entrenar.', 'Clases para niñas y niños de 6 a 12 años y calistenia para quienes comienzan.', ['Kids', 'Principiantes', 'Movilidad'], ['Educación física', 'Primeros auxilios infantil'], 4, ['Clases en grupo']),
};
export const VACIO = { foto: '', frase: '', descripcion: '', especialidades: [], certificaciones: [], anios: 1, atiende: ['Clases en grupo'], idiomas: ['Español'], instagram: '', cupo: 8, recibe: true, publicado: false };
export const perfilDe = (s, id) => s.perfilesCoach[id] || VACIO;
/** Los coaches que ya publicaron su perfil, en una sucursal o en todas. */
export const coachesDe = (s, de) => s.equipo.filter((e) => e.puesto === 'Coach' && (!de || e.de === de) && perfilDe(s, e.id).publicado);
/** Qué tan completo está, en porcentaje, y lo que falta. */
export function completo(f) { const q = [['Foto', f.foto], ['Presentación', f.descripcion?.length > 40], ['Frase', f.frase], ['Especialidades', f.especialidades.length], ['Certificaciones', f.certificaciones.length], ['Qué atiende', f.atiende.length], ['Instagram', f.instagram]]; return { va: Math.round((q.filter(([, v]) => v).length / q.length) * 100), falta: q.filter(([, v]) => !v).map(([n]) => n) }; }
export const guardaPerfil = (id, campos) => cambia((s) => { s.perfilesCoach[id] = { ...VACIO, ...s.perfilesCoach[id], ...campos }; });
