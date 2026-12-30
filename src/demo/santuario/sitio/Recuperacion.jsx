import { useEffect, useRef, useState } from 'react';
import { QUIETO, avance, fijo, suave, tramo, useCiclo } from '../portadas/comun';
import { Titulo } from './piezas';

// SAUNA Y AGUA FRÍA. Un cuarto de piedra negra con el sauna de madera atrás y la tina al frente (scripts/santuario/lugares/spa.py). Al bajar, la cámara entra al sauna, el vapor tapa todo y del otro lado está el agua.
// El reflejo se mueve de verdad: en un lienzo se pinta el agua renglón por renglón y cada uno se corre un poco. `agua` = desde qué parte de la foto empieza; en la de cerca la orilla va en diagonal.
const parado = () => window.innerWidth / window.innerHeight < 0.9;
const ORILLA = { ancha: [[0, 0.722], [1, 0.734]], alta: [[0, 0.626], [1, 0.638]], cerca: [[0, 0.372], [0.172, 0.336], [1, 0.578]] };

function Agua({ foto, orilla, ve, fuerza = 1 }) {
  const ref = useRef(null); const t = useRef(0);
  useCiclo((dt) => {
    const c = ref.current; const im = foto.current; if (!c || !im?.complete || !im.naturalWidth || ve.current < 0.02) return; t.current += dt; const k = 1; const W = c.clientWidth; const H = c.clientHeight; if (!W) return; if (c.width !== Math.round(W * k)) { c.width = Math.round(W * k); c.height = Math.round(H * k); }
    const g = c.getContext('2d'); const s = Math.max(W / im.naturalWidth, H / im.naturalHeight); const w = im.naturalWidth * s; const h = im.naturalHeight * s; const ox = (W - w) / 2; const oy = (H - h) / 2; const y0 = Math.max(0, oy + Math.min(...orilla.map((q) => q[1])) * h); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H); g.save();
    g.beginPath(); orilla.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](ox + x * w, oy + y * h)); g.lineTo(W + 4, H); g.lineTo(-4, H); g.closePath(); g.clip(); const T = t.current;
    for (let y = y0; y < H; y += 2) { const d = (y - y0) / Math.max(1, H - y0); const a = (1.2 + d * 7) * fuerza; const f = 0.34 - d * 0.24; const dx = Math.sin(y * f + T * 1.9) * a + Math.sin(y * f * 0.43 - T * 1.2) * a * 0.7; const dy = Math.sin(y * f * 0.7 + T * 1.5) * a * 0.35; g.drawImage(im, 0, (y + dy - oy) / s, im.naturalWidth, 2.4 / s, ox + dx, y, w, 2.4); }
    g.restore();
  });
  return <canvas ref={ref} className="sr-agua" />;
}

export default function Recuperacion() {
  const caja = useRef(null); const capas = useRef([]); const vapor = useRef(null); const titulo = useRef(null); const ancha = useRef(null); const cerca = useRef(null); const v = useRef(0); const veA = useRef(1); const veB = useRef(0); const [alto, setAlto] = useState(parado); const quieto = QUIETO();
  useEffect(() => { const f = () => setAlto(parado()); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  useCiclo((dt) => {
    const c = caja.current; if (!c) return; const r = c.getBoundingClientRect(); if (r.top > window.innerHeight * 1.1 || r.bottom < -40) { veA.current = 0; veB.current = 0; return; }
    const f = fijo(); const meta = f ?? avance(c); v.current = f !== null || quieto ? meta : v.current + (meta - v.current) * (1 - Math.exp(-dt * 7)); const p = v.current;
    const entra = suave(tramo(p, 0.16, 0.44)); const sale = suave(tramo(p, 0.62, 0.82)); const [a, b, d] = capas.current; const dentro = tramo(entra, 0.55, 0.95);
    a.style.transform = `scale(${(1.02 + tramo(p, 0, 0.16) * 0.04 + entra ** 1.6 * 1.5).toFixed(4)})`; a.style.opacity = 1 - dentro; a.style.visibility = dentro < 1 ? 'visible' : 'hidden';
    b.style.opacity = dentro * (1 - tramo(sale, 0.45, 0.6)); b.style.transform = `scale(${(1.16 - tramo(p, 0.34, 0.8) * 0.13).toFixed(4)})`; b.style.visibility = dentro > 0 && sale < 0.62 ? 'visible' : 'hidden';
    d.style.opacity = tramo(sale, 0.45, 0.6); d.style.transform = `scale(${(1.14 - tramo(p, 0.68, 1) * 0.12).toFixed(4)})`; d.style.visibility = sale > 0.44 ? 'visible' : 'hidden'; veA.current = 1 - dentro; veB.current = tramo(sale, 0.45, 0.6);
    vapor.current.style.opacity = Math.min(1, 0.16 + dentro * 0.34 * (1 - sale) + Math.sin(Math.PI * tramo(sale, 0, 1)) * 1.1); titulo.current.style.setProperty('--calor', (entra * (1 - sale)).toFixed(3)); titulo.current.style.setProperty('--frio', sale.toFixed(3));
  });
  return (
    <section id="recuperacion" ref={caja} className="sr-spa" aria-label="Sauna y agua fría">
      <div className="sr-fijo">
        <div ref={(x) => { capas.current[0] = x; }} className="sr-capa entrada"><img ref={ancha} src={`/santuario/lugares/spa-${alto ? 'v' : 'h'}.webp`} alt="Sauna de madera con vidrio completo, junto a una tina de agua fría" draggable="false" />{!quieto && <Agua foto={ancha} orilla={alto ? ORILLA.alta : ORILLA.ancha} ve={veA} />}</div>
        <div ref={(x) => { capas.current[1] = x; }} className="sr-capa"><img src="/santuario/lugares/sauna.webp" alt="" loading="lazy" draggable="false" /></div>
        <div ref={(x) => { capas.current[2] = x; }} className="sr-capa"><img ref={cerca} src="/santuario/lugares/agua.webp" alt="" loading="lazy" draggable="false" />{!quieto && <Agua foto={cerca} orilla={ORILLA.cerca} ve={veB} fuerza={0.8} />}</div>
        <div ref={vapor} className="sr-vapor" aria-hidden="true"><i /><i /><i /><i /><i /></div>
        <div ref={titulo} className="sr-dice"><Titulo texto="Al terminar de entrenar puedes entrar al sauna y a la tina de agua fría. Ayudan a que los músculos se recuperen y a llegar mejor a la siguiente sesión. Vienen incluidos en los planes de Clases y Full Access."><span className="calor">Sauna</span> y <span className="frio">agua fría</span></Titulo></div>
      </div>
    </section>
  );
}
