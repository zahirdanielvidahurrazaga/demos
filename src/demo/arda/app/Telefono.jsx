import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './telefono.css';

// ── EL TELÉFONO DE CASA ARDA ────────────────────────────────────────────────
// La app se dibuja SIEMPRE a 393 puntos (un iPhone de verdad) y se encoge completa
// para caber: nada se corta en una laptop bajita. Se inclina hacia donde está el
// cursor, y se queda quieto y de frente en cuanto lo tocas. La isla y la hora son
// de la app (App.jsx), porque cambian con lo que pasa adentro.
const PUNTOS = 393;
export default function Telefono({ children }) {
  const caja = useRef(null); const pantalla = useRef(null); const [m, setM] = useState(null);
  useLayoutEffect(() => {
    const el = pantalla.current;
    const medir = () => { const k = el.clientWidth / PUNTOS; if (k > 0) setM({ k, alto: el.clientHeight / k }); };
    medir(); const ojo = new ResizeObserver(medir); ojo.observe(el);
    return () => ojo.disconnect();
  }, []);
  useEffect(() => {
    const el = caja.current;
    if (window.matchMedia('(pointer: coarse), (prefers-reduced-motion: reduce)').matches) return undefined;
    let id = 0; let tx = 0; let ty = 0; let x = 0; let y = 0;
    const paso = () => {
      x += (tx - x) * 0.09; y += (ty - y) * 0.09;
      const fin = Math.abs(tx - x) + Math.abs(ty - y) < 0.003; if (fin) { x = tx; y = ty; }
      el.style.setProperty('--rx', `${(-y * 4.5).toFixed(2)}deg`); el.style.setProperty('--ry', `${(x * 8).toFixed(2)}deg`); el.style.setProperty('--luz', x.toFixed(3));
      id = fin ? 0 : requestAnimationFrame(paso);
    };
    const mueve = (ev) => {
      const r = el.getBoundingClientRect(); const cx = r.left + r.width / 2; const cy = r.top + r.height / 2;
      const encima = Math.abs(ev.clientX - cx) < r.width * 0.62 && Math.abs(ev.clientY - cy) < r.height * 0.54;
      tx = encima ? 0 : Math.max(-1, Math.min(1, (ev.clientX - cx) / (window.innerWidth / 2)));
      ty = encima ? 0 : Math.max(-1, Math.min(1, (ev.clientY - cy) / (window.innerHeight / 2)));
      if (!id) id = requestAnimationFrame(paso);
    };
    window.addEventListener('pointermove', mueve, { passive: true });
    return () => { window.removeEventListener('pointermove', mueve); cancelAnimationFrame(id); };
  }, []);
  return (
    <div ref={caja} className="tf">
      <div className="tf-cuerpo">
        <i className="tf-boton accion" /><i className="tf-boton mas" /><i className="tf-boton menos" /><i className="tf-boton prende" />
        <div className="tf-marco"><div className="tf-vidrio">
          <div ref={pantalla} className="tf-pantalla">{m && <div className="tf-escala" style={{ width: PUNTOS, height: m.alto, transform: `scale(${m.k})` }}>{children}</div>}</div>
          <i className="tf-brillo" />
        </div></div>
      </div>
      <i className="tf-sombra" />
    </div>
  );
}
