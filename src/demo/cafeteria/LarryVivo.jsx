import { useEffect, useRef, useState } from 'react';
import { LARRYS } from './larrys';

// ─────────────────────────────────────────────────────────────────────────────
// LARRY VIVO (sitio v3, 15-dic-2026): las 6 poses de la hoja de personaje
// (larrys.js). Al entrar en pantalla se DIBUJA (el contorno corre como pluma y
// luego se llena la tinta), después respira y, si lo tocas, brinca.
//   pose: saluda · termo · camina · duerme · sello · enamorado
//   alto: px (el ancho sale solo) · relleno: color de adentro (crema)
// ─────────────────────────────────────────────────────────────────────────────
export default function LarryVivo({ pose = 'saluda', alto = 260, tinta = '#151413', relleno = '#FFF9EE', vivo = true, dibuja = true, retraso = 0, className = '', style }) {
  const p = LARRYS[pose] || LARRYS.saluda;
  const caja = useRef(null);
  const [visto, setVisto] = useState(!dibuja);
  const [brinca, setBrinca] = useState(false);

  useEffect(() => {
    if (!dibuja || visto) return undefined;
    const el = caja.current;
    if (!el || !('IntersectionObserver' in window)) { setVisto(true); return undefined; }
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { setVisto(true); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, [dibuja, visto]);

  return (
    <span
      ref={caja}
      className={`bk-larry ${visto ? 'visto' : ''} ${vivo ? 'vivo' : ''} ${pose} ${className}`}
      style={{ height: alto, aspectRatio: `${p.w} / ${p.h}`, '--retraso': `${retraso}s`, ...style }}
      onClick={() => setBrinca(true)}
      onAnimationEnd={(ev) => { if (ev.animationName === 'bk-brinco') setBrinca(false); }}
      aria-hidden="true"
    >
      <span className={`bk-larry-cuerpo ${brinca ? 'brinca' : ''}`}>
        <svg viewBox={`0 0 ${p.w} ${p.h}`} width="100%" height="100%">
          <g transform={`translate(0 ${p.h}) scale(.1 -.1)`}>
            <path className="bk-larry-relleno" d={p.silueta} fill={relleno} />
            <path className="bk-larry-pluma" d={p.linea} fill="none" stroke={tinta} strokeWidth="1.4" vectorEffect="non-scaling-stroke" pathLength="1" />
            <path className="bk-larry-tinta" d={p.linea} fill={tinta} />
          </g>
        </svg>
      </span>
    </span>
  );
}
