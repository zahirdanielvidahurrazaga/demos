import { habil, hoyK, masDias } from './dia';

// LA EVALUACIÓN DE FUERZA. Cinco pruebas que el coach repite cada seis semanas para ver si el programa sirve. Números DE MUESTRA. `tope` es con cuánto se llena la barra.
export const PRUEBAS = [['dominadas', 'Dominadas seguidas', '', 25], ['fondos', 'Fondos seguidos', '', 30], ['colgado', 'Suspensión en barra', 's', 120], ['pistol', 'Sentadilla a una pierna', '', 15], ['hollow', 'Hollow', 's', 90]];
const TRES = { daniel: [[10, 13, 42, 3, 35], [12, 17, 58, 5, 45], [14, 20, 75, 8, 60]], emilio: [[2, 5, 25, 0, 20], [4, 8, 38, 1, 28], [6, 11, 50, 3, 40]], regina: [[5, 6, 40, 2, 30], [6, 8, 50, 4, 40], [8, 10, 58, 5, 45]], tomas: [[15, 20, 70, 8, 60], [18, 24, 85, 10, 75], [20, 28, 100, 12, 90]], valeria: [[0, 2, 15, 0, 15], [1, 4, 28, 1, 25], [3, 7, 40, 2, 35]], bruno: [[12, 16, 60, 5, 50], [14, 20, 70, 7, 60], [16, 24, 85, 9, 75]] };
export const EVALUACIONES = () => { const h = hoyK(); return Object.fromEntries(Object.entries(TRES).map(([id, l]) => [id, l.map((v, i) => ({ k: habil(masDias(h, [-93, -51, -9][i])), v: Object.fromEntries(PRUEBAS.map(([p], j) => [p, v[j]])) }))])); };
export const CADA = 42;
// tiempos que se midieron con el cronómetro del reloj, DE MUESTRA
export const TIEMPOS = () => { const h = hoyK(); return { daniel: [{ n: 2, k: habil(masDias(h, -7)), hora: '7:48 a.m.', que: 'Front lever', ms: 9200, vueltas: 0 }, { n: 1, k: habil(masDias(h, -14)), hora: '8:05 a.m.', que: 'Suspensión en barra', ms: 75400, vueltas: 0 }] }; };
