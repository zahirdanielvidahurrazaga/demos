import { cambia } from './almacen';
import { hoyK } from './dia';

// LO QUE LLEGA DEL RELOJ. En producción no se conecta marca por marca: la app lee Apple Health en iPhone y Health Connect en Android, y ahí escriben Apple Watch, Garmin, WHOOP, Oura, Fitbit, Polar y Samsung.
// Por ese camino llegan sueño, pulso en reposo, variabilidad, pasos y entrenamientos. Las calificaciones propias de cada marca (la recuperación de WHOOP, el Body Battery de Garmin) NO llegan: aquí no se prometen. DATOS DE EJEMPLO.
export const RELOJES = ['Apple Watch', 'Garmin', 'WHOOP', 'Oura', 'Fitbit', 'Samsung', 'Polar'];
/** Cómo es cada uno, para enseñar su dibujo: genérico, sin la forma ni el logo de la marca. */
export const FORMA = { 'Apple Watch': 'cuadrado', Garmin: 'redondo', WHOOP: 'pulsera', Oura: 'anillo', Fitbit: 'cuadrado', Samsung: 'redondo', Polar: 'redondo' };
export const viaDe = (r) => (r === 'Samsung' || r === 'Fitbit' ? 'Health Connect' : 'Apple Health');
export const COMPARTE = [['sueno', 'Sueño', 'Cuánto y cómo dormiste'], ['pulso', 'Pulso en reposo', 'Qué tan descansado está tu cuerpo'], ['hrv', 'Variabilidad del pulso', 'Cómo te recuperas entre sesiones'], ['pasos', 'Pasos', 'Cuánto te mueves en el día'], ['entrenos', 'Entrenamientos', 'Lo que haces fuera del gimnasio']];
// siete noches, de la más vieja a la de hoy
const D = {
  daniel: { sueno: [418, 446, 402, 431, 465, 438, 452], pulso: [54, 53, 55, 54, 52, 53, 51], hrv: [58, 61, 55, 57, 64, 62, 67], pasos: [8200, 9400, 7100, 10300, 8800, 9600, 3100], entrenos: [['Correr', '5.2 km', '27 min', 'Domingo'], ['Bicicleta', '18 km', '52 min', 'Sábado']] },
  emilio: { sueno: [392, 378, 401, 360, 345, 318, 292], pulso: [60, 61, 60, 62, 63, 65, 67], hrv: [48, 47, 49, 44, 41, 38, 34], pasos: [5400, 6100, 4900, 5200, 4300, 3900, 1200], entrenos: [] },
  regina: { sueno: [430, 441, 425, 448, 436, 452, 444], pulso: [58, 57, 58, 57, 58, 56, 57], hrv: [52, 54, 51, 55, 53, 56, 54], pasos: [9100, 8800, 10200, 9700, 8900, 11200, 2600], entrenos: [['Caminata', '6.1 km', '1 h 8 min', 'Domingo']] },
  tomas: { sueno: [470, 462, 481, 455, 476, 468, 483], pulso: [48, 48, 47, 49, 47, 47, 46], hrv: [78, 76, 81, 74, 80, 83, 86], pasos: [11200, 12100, 9800, 10900, 12600, 11700, 4100], entrenos: [['Nadar', '1,200 m', '31 min', 'Ayer']] },
  camila: { sueno: [421, 408, 433, 417, 440, 426, 437], pulso: [61, 60, 61, 59, 60, 59, 58], hrv: [49, 50, 47, 52, 51, 53, 55], pasos: [7600, 8100, 6900, 8800, 9200, 7400, 2900], entrenos: [['Bailar', '', '48 min', 'Sábado']] },
  paola: { sueno: [436, 424, 418, 441, 429, 447, 433], pulso: [56, 55, 57, 55, 56, 54, 55], hrv: [60, 62, 57, 61, 59, 64, 61], pasos: [10100, 9300, 11800, 10400, 9900, 12300, 3600], entrenos: [['Correr', '8 km', '41 min', 'Domingo'], ['Remo', '5,000 m', '23 min', 'Viernes']] },
};
// A quien no está arriba (se acaba de inscribir, por ejemplo) también le llega su semana: una de estas tres, siempre la misma para cada persona. Sin esto la app se quedaba en blanco al conectar el reloj.
const OTRAS = [
  { sueno: [411, 428, 405, 436, 419, 441, 434], pulso: [59, 60, 59, 58, 59, 58, 57], hrv: [51, 49, 53, 52, 54, 53, 56], pasos: [7300, 8600, 6800, 9100, 7900, 9800, 2700], entrenos: [['Caminata', '4.8 km', '56 min', 'Domingo']] },
  { sueno: [402, 431, 417, 409, 438, 422, 446], pulso: [57, 56, 58, 57, 56, 57, 55], hrv: [56, 58, 54, 57, 59, 58, 62], pasos: [8900, 7700, 9500, 8200, 10100, 8800, 3300], entrenos: [['Correr', '4.1 km', '24 min', 'Sábado']] },
  { sueno: [427, 414, 439, 421, 408, 433, 429], pulso: [62, 61, 62, 60, 61, 61, 60], hrv: [46, 48, 45, 47, 49, 48, 50], pasos: [6700, 8300, 7200, 7800, 8900, 7500, 2400], entrenos: [] },
];
const datosDe = (id) => D[id] || OTRAS[[...`${id}`].reduce((n, l) => n + l.charCodeAt(0), 0) % OTRAS.length];
export const saludDeArranque = () => ({ daniel: { reloj: 'Garmin', ve: ['sueno', 'pulso', 'hrv', 'pasos', 'entrenos'], k: hoyK() }, emilio: { reloj: 'Apple Watch', ve: ['sueno', 'pulso', 'hrv', 'pasos'], k: hoyK() }, regina: { reloj: 'Fitbit', ve: ['sueno', 'pulso', 'hrv', 'pasos', 'entrenos'], k: hoyK() }, tomas: { reloj: 'WHOOP', ve: ['sueno', 'pulso', 'hrv', 'pasos', 'entrenos'], k: hoyK() } });
/** El hábito de dormir se marca solo si el reloj ya lo sabe. */
export const conSueno = (h) => { for (const id of Object.keys(saludDeArranque())) if (D[id].sueno.at(-1) >= 420) ((h[id] ??= {})[hoyK()] ??= {}).sueno = true; return h; };
export const hm = (m) => `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`;
const prom = (l) => l.reduce((a, b) => a + b, 0) / l.length;
/** Cómo amaneció comparado con sus propios seis días anteriores, no con nadie más. */
export function amanecio(id) {
  const x = datosDe(id); const u = (l) => l[l.length - 1]; const antes = (l) => prom(l.slice(0, -1)); const sueno = u(x.sueno); const dp = u(x.pulso) - antes(x.pulso); const dh = u(x.hrv) / antes(x.hrv) - 1;
  const mal = (sueno < 360 ? 1 : 0) + (dp > 3 ? 1 : 0) + (dh < -0.15 ? 1 : 0); const bien = (sueno >= 420 ? 1 : 0) + (dp <= 0 ? 1 : 0) + (dh >= 0 ? 1 : 0); const nivel = mal >= 2 ? 0 : bien >= 2 ? 2 : 1;
  return { ...x, hoy: { sueno, pulso: u(x.pulso), hrv: u(x.hrv), pasos: u(x.pasos) }, usual: { sueno: Math.round(antes(x.sueno)), pulso: Math.round(antes(x.pulso)), hrv: Math.round(antes(x.hrv)) }, nivel, dice: ['Entrena con calma', 'Estás en tu promedio', 'Descansaste bien'][nivel], coach: ['Hoy conviene quitarle una serie a cada ejercicio.', 'Puede hacer su sesión como está.', 'Está listo para la sesión completa.'][nivel] };
}
/** Cómo se repartió la noche: profundo, REM y ligero, en minutos. */
export const etapas = (m) => { const p = Math.round(m * 0.19); const r = Math.round(m * 0.23); return [['Profundo', p], ['REM', r], ['Ligero', m - p - r]]; };
export const conecta = (id, reloj, ve) => cambia((s) => { s.salud[id] = { reloj, ve, k: hoyK() }; if (ve.includes('sueno') && datosDe(id).sueno.at(-1) >= 420) ((s.habitos[id] ??= {})[hoyK()] ??= {}).sueno = true; });
export const desconecta = (id) => cambia((s) => { delete s.salud[id]; });
