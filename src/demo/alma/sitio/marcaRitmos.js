// LOS TRES RITMOS: la marca entera se cambia de ropa. Cada uno trae su color, su onda, su velocidad y sus clases.
export const RITMOS = [
  { id: 'soltar', nombre: 'Soltar', tipos: ['Stretch & Restore', 'Reformer Basics'], frase: 'Vas despacio. Alargas la espalda y sueltas lo que cargaste en la semana.', para: 'Empieza aquí si es tu primera vez.', vueltas: 1.5, alto: 0.6, vel: 0.55 },
  { id: 'fluir', nombre: 'Fluir', tipos: ['Reformer Flow', 'Barre'], frase: 'Un movimiento lleva al otro. No paras y casi no te das cuenta.', para: 'Para cuando ya conoces la máquina.', vueltas: 2.5, alto: 0.85, vel: 1 },
  { id: 'activar', nombre: 'Activar', tipos: ['Power Reformer'], frase: 'Resortes pesados y el abdomen siempre prendido. Tiemblas y sigues.', para: 'Para salir sudando.', vueltas: 5, alto: 1, vel: 1.9 },
];
export const RITMO = Object.fromEntries(RITMOS.map((r) => [r.id, r]));
export const ritmoDe = (titulo) => RITMOS.find((r) => r.tipos.includes(titulo)) || RITMOS[1];
/** La onda de un ritmo como trazo de SVG, en una caja de ancho × alto. */
export const onda = (r, w, h, fase = 0) => { let d = ''; const n = Math.max(40, Math.round(r.vueltas * 26)); const a = (h / 2 - 2) * r.alto; for (let i = 0; i <= n; i += 1) { const u = i / n; d += `${i ? 'L' : 'M'}${(u * w).toFixed(1)} ${(h / 2 - a * Math.sin(u * Math.PI * 2 * r.vueltas + fase)).toFixed(1)}`; } return d; };
/** Sello: su orilla es la onda dando la vuelta. */
export const orilla = (lobulos = 18, a = 4.6, r0 = 94) => { let d = ''; for (let i = 0; i <= 360; i += 1) { const q = (i / 360) * Math.PI * 2; const r = r0 + a * Math.sin(q * lobulos); d += `${i ? 'L' : 'M'}${(100 + r * Math.cos(q)).toFixed(1)} ${(100 + r * Math.sin(q)).toFixed(1)}`; } return `${d}Z`; };
/** Qué lugares están ocupados: tantos como diga la base; cuáles, siempre los mismos para esa clase. */
export function ocupados(c) {
  if (!c) return new Set(); const cupo = Math.min(10, c.cupo); let s = [...String(c.id)].reduce((a, x) => (a * 31 + x.charCodeAt(0)) >>> 0, 7); const todos = Array.from({ length: 10 }, (_, i) => i);
  for (let i = 9; i > 0; i -= 1) { s = (s * 1103515245 + 12345) >>> 0; const j = (s >>> 8) % (i + 1); [todos[i], todos[j]] = [todos[j], todos[i]]; }
  return new Set(todos.slice(0, 10 - Math.min(cupo, c.lugares)));
}
