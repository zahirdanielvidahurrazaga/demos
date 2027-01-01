import { cambia, hora } from './almacen';
import { hoyK, masDias } from './dia';

// TRABAJA CON NOSOTROS. Las vacantes se abren y se cierran en Dirección, en Equipo; lo que alguien manda desde el sitio llega ahí mismo. PERSONAS Y VACANTES DE EJEMPLO.
export const vacantesDeArranque = () => [
  { id: 'vc1', puesto: 'Coach', de: 'elite', jornada: 'Medio tiempo, tardes', dice: 'Entrenamiento personal y clases en grupo de lunes a jueves.', pide: ['Experiencia de un año dando clases', 'Certificación de entrenador', 'Primeros auxilios vigente'], activa: true },
  { id: 'vc2', puesto: 'Coach', de: 'cancun', jornada: 'Tiempo completo', dice: 'Clases de calistenia, Hyrox y kids.', pide: ['Experiencia con grupos', 'Gusto por trabajar con niños', 'Certificación de entrenador'], activa: true },
  { id: 'vc3', puesto: 'Recepción', de: 'santuario', jornada: 'Tiempo completo, tardes', dice: 'Recibir a los clientes, cobrar y atender visitas.', pide: ['Experiencia en atención a clientes', 'Manejo básico de computadora'], activa: true },
];
export const postulacionesDeArranque = () => [
  { id: 'po1', vacante: 'vc1', puesto: 'Coach', de: 'elite', nombre: 'Ximena Aranda', correo: 'ximena@ejemplo.mx', cel: '2220000101', anios: '3 a 5 años', certificaciones: 'Entrenadora de calistenia, primeros auxilios', mensaje: 'Me interesa el entrenamiento personal. Puedo por las tardes.', archivo: 'ximena-aranda-cv.pdf', k: masDias(hoyK(), -1), hora: '5:12 p.m.', estado: 'nueva' },
  { id: 'po2', vacante: 'vc3', puesto: 'Recepción', de: 'santuario', nombre: 'Luis Ángel Toral', correo: 'luis@ejemplo.mx', cel: '2220000102', anios: '1 a 2 años', certificaciones: '', mensaje: '', archivo: 'cv-luis-toral.pdf', k: masDias(hoyK(), -3), hora: '11:40 a.m.', estado: 'entrevista' },
];
export const ESTADOS = [['nueva', 'Nueva'], ['entrevista', 'Entrevista'], ['contratada', 'Contratada'], ['no', 'No continúa']];
export const postula = (x) => cambia((s) => { s.postulaciones.unshift({ id: `po${Date.now()}`, k: hoyK(), hora: hora(), estado: 'nueva', ...x }); });
export const ponPostulacion = (id, estado) => cambia((s) => { s.postulaciones.find((x) => x.id === id).estado = estado; });
export const guardaVacante = (v) => cambia((s) => { const i = s.vacantes.findIndex((x) => x.id === v.id); if (i < 0) s.vacantes.push({ activa: true, ...v, id: `vc${Date.now()}` }); else s.vacantes[i] = v; });
export const prendeVacante = (id) => cambia((s) => { const v = s.vacantes.find((x) => x.id === id); v.activa = !v.activa; });
export const quitaVacante = (id) => cambia((s) => { s.vacantes = s.vacantes.filter((x) => x.id !== id); });
