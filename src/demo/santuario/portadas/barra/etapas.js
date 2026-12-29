// En qué parte del recorrido va la portada, según cuánto se ha bajado (p de 0 a 1).
const tope = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const tramo = (p, a, b) => tope((p - a) / (b - a));
export const suave = (t) => t * t * t * (t * (t * 6 - 15) + 10);
/** lejos: la cámara se aleja hasta la palabra completa · q: cambio de SANTUARIO a ELITE · k: qué tanto ya es de día */
export function etapas(p) { const q = tramo(p, 0.64, 0.95); return { lejos: suave(tramo(p, 0.03, 0.56)), q, k: suave(tramo(q, 0.12, 0.88)) }; }
