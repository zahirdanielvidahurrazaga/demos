import { useRef } from 'react';
import { useCiclo } from '../portadas/comun';

// EL AGUA QUE SE MUEVE. Encima de una foto con agua se pinta el reflejo renglón por renglón y cada uno se corre un poco. `orilla` = desde qué parte de la foto empieza (en partes de 1; puede ir en diagonal).
// `ve` = qué tanto se ve (0 = no pinta). `arriba` = la foto va pegada arriba en vez de centrada. Es de la sección de sauna del sitio y del inicio de la app de Elite.
export default function Agua({ foto, orilla, ve, fuerza = 1, arriba = false }) {
  const ref = useRef(null); const t = useRef(0);
  useCiclo((dt) => {
    const c = ref.current; const im = foto.current; if (!c || !im?.complete || !im.naturalWidth || ve.current < 0.02) return; t.current += dt; const k = 1; const W = c.clientWidth; const H = c.clientHeight; if (!W) return; if (c.width !== Math.round(W * k) || c.height !== Math.round(H * k)) { c.width = Math.round(W * k); c.height = Math.round(H * k); }
    const g = c.getContext('2d'); const s = Math.max(W / im.naturalWidth, H / im.naturalHeight); const w = im.naturalWidth * s; const h = im.naturalHeight * s; const ox = (W - w) / 2; const oy = arriba ? 0 : (H - h) / 2; const y0 = Math.max(0, oy + Math.min(...orilla.map((q) => q[1])) * h); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); g.save();
    g.beginPath(); orilla.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](ox + x * w, oy + y * h)); g.lineTo(W + 4, H); g.lineTo(-4, H); g.closePath(); g.clip(); const T = t.current;
    for (let y = y0; y < H; y += 2) { const d = (y - y0) / Math.max(1, H - y0); const a = (1.2 + d * 7) * fuerza; const f = 0.34 - d * 0.24; const dx = Math.sin(y * f + T * 1.9) * a + Math.sin(y * f * 0.43 - T * 1.2) * a * 0.7; const dy = Math.sin(y * f * 0.7 + T * 1.5) * a * 0.35; g.drawImage(im, 0, (y + dy - oy) / s, im.naturalWidth, 2.4 / s, ox + dx, y, w, 2.4); }
    g.restore();
  });
  return <canvas ref={ref} className="sr-agua" />;
}
