import { useEffect, useRef, useState } from 'react';
import { QUIETO, avance, fijo, suave, tramo, useCiclo } from '../portadas/comun';
import { Titulo } from './piezas';

// SAUNA Y AGUA FRÍA. El jardín de Elite al anochecer: el sauna de barril, las dos tinas blancas y el muro gris (scripts/santuario/spa/jardin.py). Al bajar, la cámara entra por la puerta del barril, el vapor tapa todo y del otro lado está el agua.
const parado = () => window.innerWidth / window.innerHeight < 0.9;

export default function Recuperacion() {
  const caja = useRef(null); const capas = useRef([]); const vapor = useRef(null); const titulo = useRef(null); const v = useRef(0); const [alto, setAlto] = useState(parado); const quieto = QUIETO();
  useEffect(() => { const f = () => setAlto(parado()); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  useCiclo((dt) => {
    const c = caja.current; if (!c) return; const r = c.getBoundingClientRect(); if (r.top > window.innerHeight * 1.1 || r.bottom < -40) return;
    const f = fijo(); const meta = f ?? avance(c); v.current = f !== null || quieto ? meta : v.current + (meta - v.current) * (1 - Math.exp(-dt * 7)); const p = v.current;
    const entra = suave(tramo(p, 0.16, 0.44)); const sale = suave(tramo(p, 0.62, 0.82)); const [a, b, d] = capas.current; const dentro = tramo(entra, 0.55, 0.95);
    a.style.transform = `scale(${(1.02 + tramo(p, 0, 0.16) * 0.04 + entra ** 1.6 * 1.5).toFixed(4)})`; a.style.opacity = 1 - dentro; a.style.visibility = dentro < 1 ? 'visible' : 'hidden';
    b.style.opacity = dentro * (1 - tramo(sale, 0.45, 0.6)); b.style.transform = `scale(${(1.16 - tramo(p, 0.34, 0.8) * 0.13).toFixed(4)})`; b.style.visibility = dentro > 0 && sale < 0.62 ? 'visible' : 'hidden';
    d.style.opacity = tramo(sale, 0.45, 0.6); d.style.transform = `scale(${(1.14 - tramo(p, 0.68, 1) * 0.12).toFixed(4)})`; d.style.visibility = sale > 0.44 ? 'visible' : 'hidden';
    vapor.current.style.opacity = Math.min(1, 0.16 + dentro * 0.34 * (1 - sale) + Math.sin(Math.PI * tramo(sale, 0, 1)) * 1.1); titulo.current.style.setProperty('--calor', (entra * (1 - sale)).toFixed(3)); titulo.current.style.setProperty('--frio', sale.toFixed(3));
  });
  return (
    <section id="recuperacion" ref={caja} className="sr-spa" aria-label="Sauna y agua fría">
      <div className="sr-fijo">
        <div ref={(x) => { capas.current[0] = x; }} className="sr-capa entrada"><img src={`/santuario/lugares/spa-${alto ? 'v' : 'h'}.webp`} alt="Sauna de barril de madera en el jardín, junto a dos tinas blancas de agua fría" draggable="false" /></div>
        <div ref={(x) => { capas.current[1] = x; }} className="sr-capa"><img src="/santuario/lugares/sauna.webp" alt="" loading="lazy" draggable="false" /></div>
        <div ref={(x) => { capas.current[2] = x; }} className="sr-capa"><img src="/santuario/lugares/agua.webp" alt="" loading="lazy" draggable="false" /></div>
        <div ref={vapor} className="sr-vapor" aria-hidden="true"><i /><i /><i /><i /><i /></div>
        <div ref={titulo} className="sr-dice"><Titulo texto="Al terminar tu entrenamiento tienes acceso al sauna y a la tina de agua fría. El contraste de temperatura favorece la recuperación muscular y te prepara para la siguiente sesión. Están incluidos en los cuatro planes."><span className="calor">Sauna</span> y <span className="frio">agua fría</span></Titulo></div>
      </div>
    </section>
  );
}
