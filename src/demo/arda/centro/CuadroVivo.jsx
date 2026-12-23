import { useEffect, useRef } from 'react';
import { Cuadro, Obra } from '../piezas';
import { archivosDe, crearPintor } from './pintor';

// ─────────────────────────────────────────────────────────────────────────────
// EL CUADRO QUE SE PINTA (23-dic-2026) — la idea de los dos centros de control:
// la obra de cada noche está a lápiz y se va pintando. En Anfitrión, conforme
// llega la gente; en Dueño, conforme se vende la noche. `p` = parte pintada (0–1).
// Empieza a pintarse cuando se ve; al subir `p` solo se pinta lo que falta.
// ─────────────────────────────────────────────────────────────────────────────

const quieto = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function CuadroVivo({ obra, tipo = 'arte', p = 0, talla = 'chico', className = '', espera = 0, etiqueta }) {
  const lienzo = useRef(null);
  const pintor = useRef(null);
  const meta = useRef(p);
  const archivos = archivosDe(obra, talla);
  const { nombre, pintura, boceto } = archivos || {};

  useEffect(() => {
    if (!nombre) return undefined;
    const x = crearPintor(lienzo.current, { nombre, pintura }, talla !== 'chico');
    let reloj = 0;
    const ojo = new IntersectionObserver((es) => {
      if (!es.some((v) => v.isIntersecting)) return;
      ojo.disconnect();
      reloj = setTimeout(() => { pintor.current = x; x.ir(meta.current, !quieto()); }, espera);
    }, { threshold: 0.15 });
    ojo.observe(lienzo.current);
    return () => { clearTimeout(reloj); ojo.disconnect(); x.fin(); pintor.current = null; };
  }, [nombre, pintura, talla, espera]);

  useEffect(() => { meta.current = p; pintor.current?.ir(p, !quieto()); }, [p]);

  const dice = etiqueta || `${obra?.nombre}, pintado al ${Math.round(Math.min(1, p) * 100)}%`;
  return (
    <Cuadro tipo={tipo} className={`vivo ${className}`}>
      {nombre ? (
        <>
          <img className="boceto" src={boceto} alt="" decoding="async" />
          <canvas ref={lienzo} role="img" aria-label={dice} />
        </>
      ) : <span className="sin-foto" style={{ clipPath: `inset(${(1 - Math.min(1, p)) * 100}% 0 0 0)` }}><Obra obra={obra} /></span>}
    </Cuadro>
  );
}
