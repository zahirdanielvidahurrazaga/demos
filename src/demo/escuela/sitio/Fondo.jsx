import { useEffect, useRef } from 'react';
import { pintar } from './brocha';
import { QUIETO } from '../util';

// Color de fondo que, al cambiar, entra a brochazos por el lado `hacia`. Va dentro de algo con position: relative.
export default function Fondo({ color, hacia = [0, -1], ms = 760 }) {
  const caja = useRef(null); const lienzo = useRef(null); const primero = useRef(true); const [dx, dy] = hacia;
  useEffect(() => {
    const c = caja.current; const l = lienzo.current;
    if (primero.current || QUIETO) { primero.current = false; c.style.background = color; return undefined; }
    const deja = () => { c.style.background = color; l.width = 1; };
    const corta = pintar(l, color, [dx, dy], ms, deja);
    return () => { corta(); deja(); };
  }, [color, dx, dy, ms]);
  return <div className="am-fondo" ref={caja} aria-hidden="true"><canvas ref={lienzo} /></div>;
}
