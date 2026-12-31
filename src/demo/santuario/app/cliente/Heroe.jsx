import { useEffect, useRef } from 'react';
import Agua from '../../sitio/Agua';
import { QUIETO } from '../../portadas/comun';
import { Clip } from '../Video';

// LO PRIMERO QUE SE VE EN HOY. Una imagen de orilla a orilla, con la persona arriba y el texto abajo, sobre lo oscuro: nunca encima de la persona. La foto se va quedando atrás al bajar (`--y`, lo pone Paginas en Nativo.jsx).
// Elite: el agua se mueve de verdad (sitio/Agua.jsx); el día de descanso cambia al sauna. Santuario: el video del ejercicio de la clase, sobre negro. Cancún: la pared con sol.
const FOTOS = { elite: ['elite-v', [[0, 0.468], [1, 0.468]], 0.8], descanso: ['spa-v', [[0, 0.626], [1, 0.638]], 1], cancun: ['cancun-v'] };
export default function Heroe({ foto, clip, linea, titulo, texto, children }) {
  const caja = useRef(null); const im = useRef(null); const ve = useRef(1); const [cual, orilla, fuerza] = FOTOS[foto] || [];
  useEffect(() => { const o = new IntersectionObserver(([e]) => { ve.current = e.isIntersecting ? 1 : 0; }); o.observe(caja.current); return () => o.disconnect(); }, []);
  return (
    <section ref={caja} className={`ch-heroe ${foto || 'clip'} ${/^dominada/.test(clip) ? 'cerca' : ''}`}>
      <div className="ch-foto">{clip ? <Clip id={clip} /> : <div><img ref={im} src={`/santuario/lugares/${cual}.webp`} alt="" draggable="false" />{orilla && !QUIETO() && <Agua key={cual} foto={im} orilla={orilla} ve={ve} fuerza={fuerza} arriba />}</div>}</div>
      <div className="ch-dice"><p>{linea}</p><h1>{titulo}</h1>{texto && <strong>{texto}</strong>}{children}</div>
    </section>
  );
}
