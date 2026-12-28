import { GRADOS } from '../datos';

// ─────────────────────────────────────────────────────────────────────────────
// EL MURO DE LA PUERTA — cada alumno tiene un ladrillo fijo del castillo. Una
// hilada por grado: abajo los más chicos, arriba los más grandes. Al entrar su
// ladrillo se pinta del color del grupo; al salir se despinta.
// Medidas en el lienzo de 1200 × 700.
// ─────────────────────────────────────────────────────────────────────────────
export const PISO = 664; const ALTO = 48; const IZQ = 112; const DER = 1088; const CX = 600; const HUECO = 132;
export const PORTON = { x: CX - 95, y: PISO - 206, w: 190, h: 206 };
export const ARRIBA = PISO - ALTO * GRADOS.length;

// `n` ladrillos entre a y b; las hiladas nones empiezan con medio, para que queden cuatrapeados
const tramo = (a, b, n, i, non) => { const u = (b - a) / (non ? n - 0.5 : n); const x = non ? (i ? a + u * (i - 0.5) : a) : a + u * i; return { x, w: non && !i ? u / 2 : u }; };
// `n` = cuántos son en su grado: entre todos llenan la hilada, así con el grupo completo el castillo queda pintado entero. En las
// hiladas de abajo el portón los parte en dos; quien sobra se va a un lado o al otro, uno y uno.
export function ladrilloDe(gi, i, n) {
  const non = gi % 2 === 1; const y = PISO - ALTO * (gi + 1); const izq = gi % 2 ? Math.floor(n / 2) : Math.ceil(n / 2);
  const t = gi < 5 ? (i < izq ? tramo(IZQ, CX - HUECO, izq, i, non && izq > 2) : tramo(CX + HUECO, DER, n - izq, i - izq, non && n - izq > 2)) : tramo(IZQ, DER, n, i, non);
  return { x: t.x + 1.5, y: y + 1.5, w: t.w - 3, h: ALTO - 3 };
}
