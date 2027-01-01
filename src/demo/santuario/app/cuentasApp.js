import { CLIENTES } from './datos';
import { hoyK, masDias } from './dia';

// QUIÉN USA LA APP en cada sucursal, y lo que cambia de una a otra. PERSONAS INVENTADAS.
// En Elite se entrena con coach propio; en Santuario y en Cancún, en clase. Por eso cambian las pestañas, los colores y lo que se mide.
const daniel = CLIENTES[0];
export const APP = {
  santuario: { suc: 'santuario', id: 'camila', nombre: 'Camila Duarte', plan: 'Clases ilimitadas', desde: 'mayo de 2026', meta: 'Hacer cinco dominadas seguidas', cuenta: true, sube: [0, 0, 1, 1, 1, 2, 2, 3, 3, 4], vino: [3, 4, 3, 5], racha: 6, habil: { front: [0, 12], muscle: [0, 2], manos: [1, 15] }, records: [['Dominadas seguidas', '4', 'Hace 3 días'], ['Suspensión en barra', '1:12', 'Hace 2 semanas'], ['Lagartijas seguidas', '18', 'Hace un mes']] },
  elite: { ...daniel, suc: 'elite', desde: 'marzo de 2026', racha: 9, records: [['Dominada con peso', '+20 kg', 'Hace una semana'], ['Front lever', '9 s', 'Hace una semana'], ['Fondo con peso', '+15 kg', 'Hace 3 semanas']] },
  cancun: { suc: 'cancun', id: 'paola', nombre: 'Paola Quiroz', plan: 'Clases ilimitadas', desde: 'junio de 2026', meta: 'Terminar un Hyrox completo', cuenta: true, sube: [1, 1, 2, 2, 3, 3, 4, 4, 5, 6], vino: [4, 3, 4, 4], racha: 4, habil: { front: [0, 6], muscle: [0, 1], manos: [0, 30] }, records: [['Correr 1 km', '4:48', 'Hace 5 días'], ['Remo, 1,000 m', '4:21', 'Hace 2 semanas'], ['Dominadas seguidas', '6', 'Hace una semana']] },
};
// Las ocho estaciones de un Hyrox, en su orden, con las marcas de Paola en segundos (la primera vez y la mejor).
export const HYROX = [['Esquí ergómetro', '1,000 m', 331, 302], ['Empuje de trineo', '50 m', 214, 171], ['Jalón de trineo', '50 m', 298, 262], ['Burpee con salto', '80 m', 372, 318], ['Remo', '1,000 m', 296, 261], ['Caminata con pesas', '200 m', 142, 118], ['Zancadas con costal', '100 m', 341, 305], ['Lanzamientos a la pared', '100', 402, 356]];

// LO QUE SE HACE EN CLASE, según lo que toca. Cada ejercicio trae tres versiones: el que empieza y el que ya compite entrenan juntos.
const x = (nombre, series, meta, versiones, como) => ({ nombre, series, meta, versiones, como });
const JALON = [x('Dominadas', 4, '6 repeticiones', ['Con liga', 'Completas', 'Con peso'], 'dominadaSola'), x('Remo en anillas', 4, '10 repeticiones', ['Inclinado', 'Horizontal', 'Pies elevados'], 'remo'), x('Jalón escapular', 3, '10 repeticiones', ['Pies en el piso', 'Colgado', 'A una mano'], 'escapular'), x('Piernas a la barra', 3, '8 repeticiones', ['Rodillas al pecho', 'Piernas a 90 grados', 'Pies a la barra'], 'piernas')];
const EMPUJE = [x('Fondos en paralelas', 4, '8 repeticiones', ['En banco', 'Completos', 'Con peso'], 'fondoSolo'), x('Lagartijas', 4, '12 repeticiones', ['Con rodillas', 'Completas', 'En pike'], 'lagartija'), x('Parada de manos', 5, '30 segundos', ['Subiendo por la pared', 'Pecho a la pared', 'Libre'], 'manos'), x('Hollow', 3, '30 segundos', ['Rodillas dobladas', 'Completo', 'Con balanceo'], 'hollow')];
const PIERNA = [x('Sentadilla', 4, '10 repeticiones', ['A la caja', 'Completa', 'Con peso'], 'sentadilla'), x('Zancada búlgara', 3, '8 por pierna', ['Sin peso', 'Con mancuerna', 'Con salto'], 'zancada'), x('Curl nórdico', 3, '5 repeticiones', ['Con liga', 'Solo la bajada', 'Completo'], 'femoral'), x('Pistol', 3, '5 por pierna', ['A la caja', 'Agarrado de la barra', 'Libre'], 'pistol')];
const TODO = [JALON[0], EMPUJE[1], PIERNA[0], JALON[3]];
const HYR = [x('Correr', 4, '800 metros', ['Caminar y trotar', 'Trote parejo', 'Ritmo de carrera'], null), x('Empuje de trineo', 4, '25 metros', ['Sin peso', 'Con 50 kg', 'Peso de competencia'], null), x('Lanzamientos a la pared', 4, '20 repeticiones', ['Pelota de 4 kg', 'Pelota de 6 kg', 'Pelota de 9 kg'], null), x('Remo', 3, '500 metros', ['Suave', 'Parejo', 'Fuerte'], null)];
export const EN_CLASE = { 'Pierna 1': PIERNA, 'Pierna 2': PIERNA, Pierna: PIERNA, Jalón: JALON, Empuje: EMPUJE, 'Jalón y empuje': [JALON[0], JALON[1], EMPUJE[0], EMPUJE[1]], Acondicionamiento: [HYR[0], EMPUJE[1], PIERNA[1], JALON[1]], 'Cuerpo completo': TODO, Calistenia: TODO, Hyrox: HYR };
export const VERSION = ['Fácil', 'Normal', 'Difícil'];
export const TOCA_CANCUN = ['Calistenia', 'Hyrox', 'Calistenia', 'Hyrox', 'Calistenia', 'Hyrox', null];

// EL CHECK-IN DE LA SEMANA y los hábitos que pide el coach, solo en entrenamiento personal.
export const PREGUNTAS = [['sueno', '¿Cómo dormiste?', ['Mal', 'Regular', 'Bien']], ['energia', '¿Con cuánta energía entrenaste?', ['Poca', 'Normal', 'Mucha']], ['molestia', '¿Tienes alguna molestia?', ['Ninguna', 'Leve', 'Me duele']]];
export const HABITOS = [['sueno', 'Dormir 7 horas'], ['agua', 'Tomar 2 litros y medio de agua'], ['movil', '10 minutos de movilidad']];
export const CHECKIN = () => ({ emilio: { k: masDias(hoyK(), -1), sueno: 0, energia: 0, molestia: 0, nota: 'Mucho trabajo, dormí poco.' }, tomas: { k: masDias(hoyK(), -2), sueno: 2, energia: 2, molestia: 1, nota: 'El codo derecho, solo al calentar.' }, bruno: { k: masDias(hoyK(), -1), sueno: 1, energia: 1, molestia: 0, nota: '' } });
export const HABITOS_HECHOS = () => Object.fromEntries(CLIENTES.map((c, i) => [c.id, Object.fromEntries(Array.from({ length: 13 }, (_, d) => [masDias(hoyK(), -d - 1), Object.fromEntries(HABITOS.map(([h], j) => [h, (d * 3 + i * 5 + j * 7) % (c.id === 'regina' ? 2 : 5) !== 0]))]))]));
// El reto de Santuario, con quién va adelante. Termina en la fecha «reto» del calendario.
export const RETO = { nombre: 'Reto de 500 dominadas', meta: 500, va: { hugo: 462, mateo: 431, jorge: 388, camila: 346, lucia: 301, noemi: 254, andres: 190 }, choca: [] };
// Programas ya hechos que el coach pone con un toque y luego ajusta
export const PLANTILLAS = [{ id: 'fuerza', nombre: 'Fuerza en jalón y empuje', semanas: 6, de: 'daniel', dice: 'Cuatro días. Para quien ya hace dominadas con peso.' }, { id: 'primera', nombre: 'Primeras dominadas', semanas: 8, de: 'emilio', dice: 'Tres días. Para quien va empezando.' }, { id: 'muscle', nombre: 'Primer muscle up', semanas: 8, de: 'regina', dice: 'Tres días. Requiere seis dominadas seguidas.' }, { id: 'planche', nombre: 'Base de planche', semanas: 10, de: 'bruno', dice: 'Tres días. Para quien ya hace fondos con peso.' }];
export const FASES = { daniel: ['Fuerza', 3, 6], emilio: ['Primeras dominadas', 5, 8], regina: ['Primer muscle up', 2, 8], tomas: ['Preparación para competir', 7, 10], valeria: ['Regreso', 4, 6], bruno: ['Base de planche', 6, 10] };
