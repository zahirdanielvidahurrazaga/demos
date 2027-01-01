import { hoyK, masDias } from './dia';

// LO QUE DICE LA BÁSCULA del gimnasio: además del peso, mide la composición del cuerpo, igual que en Be Fit. La medición llega sola a la app y la ve el coach. MEDICIONES Y PERSONAS INVENTADAS.
// De cada medición se guarda peso, grasa y músculo; lo demás se calcula de ahí con la estatura.
const CUERPO = { daniel: { alto: 178, m: true }, camila: { alto: 164 }, paola: { alto: 167 } };
const SIGUE = { daniel: { peso: 77.6, grasa: 15.5, musculo: 38.3 }, camila: { peso: 58.9, grasa: 23.4, musculo: 24.9 }, paola: { peso: 61.7, grasa: 21.6, musculo: 27.1 } };
export const medidasDeArranque = (daniel) => ({ daniel, camila: [{ hace: 16, peso: 59.8, grasa: 26.1, musculo: 23.6 }, { hace: 9, peso: 59.4, grasa: 24.9, musculo: 24.1 }, { hace: 4, peso: 59.1, grasa: 24, musculo: 24.6 }], paola: [{ hace: 14, peso: 62.9, grasa: 23.8, musculo: 26.2 }, { hace: 8, peso: 62.3, grasa: 22.9, musculo: 26.6 }, { hace: 3, peso: 61.9, grasa: 22.1, musculo: 26.9 }] });
export const diaDe = (m) => m.k || masDias(hoyK(), -7 * m.hace);
export const altoDe = (s, id) => s.perfiles[id]?.alto || CUERPO[id]?.alto || null;
/** Lo que va a marcar hoy la báscula de ejemplo. A quien ya tiene mediciones le sale algo cercano a la última. */
export const loQueMarca = (s, id) => { if (SIGUE[id] && !(s.medidas[id] || []).some((m) => m.k)) return SIGUE[id]; const u = s.medidas[id]?.at(-1); const r = (v) => Math.round(v * 10) / 10; if (u) return { peso: r(u.peso + 0.1), grasa: r(u.grasa), musculo: r(u.musculo) }; const alto = altoDe(s, id) || 168; const peso = r(22.8 * (alto / 100) ** 2); return { peso, grasa: 22.4, musculo: r(peso * 0.43) }; };
/** Todo lo de una medición. */
export function completa(m, alto) { const r = (v) => Math.round(v * 10) / 10; const magra = m.peso * (1 - m.grasa / 100); const hueso = r(magra * 0.052); const agua = r((magra * 0.73 * 100) / m.peso); const imc = r(m.peso / (alto / 100) ** 2); return { ...m, imc, agua, hueso, visceral: Math.max(1, Math.round((imc - 13) * 0.32 + m.grasa * 0.08)), proteina: r(100 - m.grasa - agua - (hueso * 100) / m.peso), basal: Math.round(370 + 21.6 * magra) }; }
/** Qué se mide, en qué unidad, el rango de referencia (hombres y mujeres) y qué quiere decir, en palabras. */
export const METRICAS = [
  ['grasa', 'Grasa corporal', '%', [10, 20], [18, 28], 'Qué parte de tu peso es grasa. Al ganar fuerza puede bajar aunque tu peso siga igual.'],
  ['musculo', 'Músculo', 'kg', [32, 42], [20, 30], 'El músculo que mueves al entrenar. Es lo que más nos interesa que suba.'],
  ['agua', 'Agua', '%', [50, 65], [45, 60], 'El agua que hay en tu cuerpo. Cambia según lo que tomaste y la hora del día.'],
  ['visceral', 'Grasa visceral', '', [1, 9], [1, 9], 'La que rodea a los órganos. Se mide en niveles y lo habitual es del 1 al 9.'],
  ['hueso', 'Masa ósea', 'kg', [2.5, 4], [1.8, 3], 'El peso de tus huesos. Entrenar fuerza ayuda a cuidarlos.'],
  ['proteina', 'Proteína', '%', [15, 22], [14, 21], 'Está en los músculos. Ayuda a recuperarte entre sesiones.'],
  ['imc', 'Índice de masa corporal', '', [18.5, 25], [18.5, 25], 'Relaciona tu peso con tu estatura. No distingue músculo de grasa, así que solo es una referencia.'],
  ['basal', 'Metabolismo en reposo', 'kcal', [1400, 2000], [1150, 1600], 'La energía que tu cuerpo usa en un día solo para funcionar, sin contar el ejercicio.'],
];
export const rango = (id, q) => (CUERPO[id]?.m ? q[3] : q[4]);
