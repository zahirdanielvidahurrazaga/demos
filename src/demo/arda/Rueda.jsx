import { useEffect, useRef } from 'react';
import { EXPERIENCIAS, fechaDe, libres } from './datos';

// ─────────────────────────────────────────────────────────────────────────────
// LA RUEDA — la Estrella de Puebla (la que se ve desde su terraza) hecha
// calendario: cada cabina es una noche. La que llega al andén (arriba) es la
// elegida. `giro` es un número continuo (0 = primera noche); quien la usa lo
// mueve con el scroll, y aquí también se arrastra y se toca.
// ─────────────────────────────────────────────────────────────────────────────

const COLOR = { arte: 'var(--ar-vela)', neon: 'var(--ar-neon)', taller: 'var(--ar-brasa)' };

export default function Rueda({ noches, e, giro, alGirar, alTocar }) {
  const n = Math.max(noches.length, 12);
  const paso = 360 / n;
  const ref = useRef(null);
  const arrastre = useRef(null);
  const elegida = Math.round(giro);

  // arrastrar la rueda (ratón o dedo): mover de lado = girar
  useEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const abajo = (ev) => { arrastre.current = { x: ev.clientX, g: giro, movio: false }; };
    const mueve = (ev) => {
      const a = arrastre.current; if (!a) return;
      const dx = ev.clientX - a.x;
      if (Math.abs(dx) > 4) a.movio = true;
      if (a.movio) alGirar(Math.min(noches.length - 1, Math.max(0, a.g - dx / 90)), true);
    };
    const arriba = () => { const a = arrastre.current; arrastre.current = null; if (a?.movio) alGirar(Math.round(giro), true); };
    el.addEventListener('pointerdown', abajo);
    window.addEventListener('pointermove', mueve);
    window.addEventListener('pointerup', arriba);
    return () => { el.removeEventListener('pointerdown', abajo); window.removeEventListener('pointermove', mueve); window.removeEventListener('pointerup', arriba); };
  }, [giro, alGirar, noches.length]);

  const R = 300;
  const rot = -giro * paso; // la noche `giro` queda arriba

  return (
    <div className="ar-rueda" ref={ref}>
      <svg viewBox="-380 -380 760 760" className="ar-rueda-svg">
        <defs>
          <radialGradient id="ar-rueda-halo"><stop offset="0" stopColor="rgba(242,182,90,.20)" /><stop offset="1" stopColor="rgba(242,182,90,0)" /></radialGradient>
        </defs>
        <circle r="370" fill="url(#ar-rueda-halo)" />
        {/* patas */}
        <path d="M0 0 L-150 372 M0 0 L150 372" stroke="var(--ar-hueso-15)" strokeWidth="3" />
        <g style={{ transform: `rotate(${rot}deg)` }} className="ar-rueda-giro">
          <circle r={R} fill="none" stroke="var(--ar-hueso-25)" strokeWidth="2" />
          <circle r={R - 26} fill="none" stroke="var(--ar-hueso-12)" strokeWidth="1" />
          <circle r="34" fill="none" stroke="var(--ar-hueso-25)" strokeWidth="2" />
          {Array.from({ length: n }, (_, i) => {
            const a = (i * paso - 90) * (Math.PI / 180);
            const x = Math.cos(a) * R; const y = Math.sin(a) * R;
            const noche = noches[i];
            const viva = noche && i === elegida;
            return (
              <g key={i}>
                <line x1={Math.cos(a) * 34} y1={Math.sin(a) * 34} x2={x} y2={y} stroke={viva ? 'var(--ar-vela)' : 'var(--ar-hueso-12)'} strokeWidth={viva ? 1.6 : 1} />
                {/* focos sobre el rayo */}
                {[0.35, 0.55, 0.75].map((f) => (
                  <circle key={f} cx={Math.cos(a) * R * f} cy={Math.sin(a) * R * f} r="2.2" className="ar-foco"
                    fill={noche ? COLOR[noche.tipo] : 'var(--ar-hueso-12)'} style={{ animationDelay: `${(i * 0.13 + f) % 2}s`, opacity: viva ? 1 : 0.55 }} />
                ))}
                {noche && (
                  // la cabina cuelga derecha: contrarresta el giro de la rueda
                  <g transform={`translate(${x} ${y})`}>
                    <g style={{ transform: `rotate(${-rot}deg)` }} className={`ar-cabina ${viva ? 'viva' : ''} t-${noche.tipo}`}
                      onClick={() => alTocar(i)} role="button" tabIndex={-1}>
                      <line x1="0" y1="0" x2="0" y2="14" stroke="var(--ar-hueso-40)" strokeWidth="1.5" />
                      <rect x="-27" y="14" width="54" height="46" rx="9" />
                      <text y="35" textAnchor="middle" className="ar-cabina-dia">{fechaDe(noche.fecha).getDate()}</text>
                      <text y="51" textAnchor="middle" className="ar-cabina-tipo">{EXPERIENCIAS[noche.tipo].corto}</text>
                      {libres(e, noche) === 0 && <line x1="-24" y1="57" x2="24" y2="17" className="ar-cabina-lleno" />}
                    </g>
                  </g>
                )}
              </g>
            );
          })}
        </g>
        {/* andén: marca arriba */}
        <path d="M-9 -356 L9 -356 L0 -340 Z" fill="var(--ar-vela)" />
      </svg>
    </div>
  );
}
