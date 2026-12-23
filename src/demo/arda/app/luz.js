import { useEffect } from 'react';
import { coloresDe } from './contexto';

// ── LA LUZ DE LA ESTRELLA ───────────────────────────────────────────────────
// En compu, el aro de luces que está detrás del teléfono (Escenario.jsx) se prende con los
// colores de la obra que se ve en la app. La app dice cuál es; aquí se guarda y se avisa.
const BRASA = ['#FFB866', '#FF8F45', '#FFD9A3', '#F4732F'];
let luces = BRASA; const oyen = new Set();
const poner = (x) => { if (x.join() === luces.join()) return; luces = x; oyen.forEach((f) => f()); };
export const luzDe = () => luces;
export const oirLuz = (f) => { oyen.add(f); return () => { oyen.delete(f); }; };

// el tono de la pintura, pero prendido: un foco no puede ser café ni negro
function prender(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b); const d = max - Math.min(r, g, b); if (d < 0.07) return '#FFE9CF';
  const h = 60 * (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4);
  return `hsl(${Math.round(h)} ${Math.round(62 + 34 * Math.min(1, d * 1.4))}% ${Math.round(60 + 12 * max)}%)`;
}
export function useLuz(obra) {
  useEffect(() => { poner(obra ? coloresDe(obra).slice(0, 4).map(prender) : BRASA); return () => poner(BRASA); }, [obra]);
}
