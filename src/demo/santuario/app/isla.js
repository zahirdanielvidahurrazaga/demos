import { useSyncExternalStore } from 'react';

// LA ISLA del teléfono: una sola cosa a la vez. Lo que sigue corriendo (el descanso, la sesión) se queda; un aviso la toma un momento y se la devuelve. En un celular de verdad no hay isla que pintar: ahí la app usa sus propias piezas.
let fija = null; let aviso = null; let reloj = 0; const oyen = new Set(); const di = () => oyen.forEach((f) => f());
/** `{ tipo: 'descanso', hasta, total, alTocar }` o `{ tipo: 'sesion', desde, van, total, alTocar }`. Con `null` se guarda. */
export function ponIsla(q) { if (fija === q) return; fija = q; di(); }
export function avisaIsla(t, { tipo = 'bien', ms = 2600 } = {}) { clearTimeout(reloj); aviso = { tipo, t, n: performance.now() }; di(); reloj = setTimeout(() => { aviso = null; di(); }, ms); }
export const useIsla = () => useSyncExternalStore((f) => { oyen.add(f); return () => oyen.delete(f); }, () => aviso || fija, () => null);
