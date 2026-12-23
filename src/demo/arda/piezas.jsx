import { useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { CUADROS, archivoDe } from './cuadros';
import './cuadro.css';

// `grande` = la de 1040 px (cuadro abierto); mientras baja se ve la chica de fondo. `chico` = la de 264 px
export function Obra({ obra, semilla, className = '', grande = false, chico = false }) {
  const archivo = archivoDe(obra?.nombre || '');
  if (grande && CUADROS.has(archivo)) return <img className={`ar-obra ${className}`} src={`/arda/cuadros/grande/${archivo}.webp`} alt={obra.nombre} style={{ background: `url(/arda/cuadros/${archivo}.webp) center / cover` }} />;
  if (CUADROS.has(archivo)) return <img className={`ar-obra ${className}`} src={`/arda/cuadros/${chico ? 'chico/' : ''}${archivo}.webp`} alt={obra.nombre} loading="lazy" decoding="async" />;
  return <ObraPintada obra={obra} semilla={semilla} className={className} />;
}

// Un cuadro que se pinta solo con la paleta de la obra de esa noche: así la
// colección se ve completa aunque la persona aún no suba la foto del suyo.
// El marco de madera (cuadro.css). Adentro va una <Obra> o la foto de la suya.
export function Cuadro({ tipo = 'arte', className = '', children }) {
  return (
    <span className={`cuadro t-${tipo} ${className}`}>
      <span className="tela">{children}</span>
      <i className="arr" /><i className="der" /><i className="aba" /><i className="izq" />
    </span>
  );
}

function ObraPintada({ obra, semilla = obra?.nombre || 'arda', className = '' }) {
  const id = `ob${semilla.replace(/[^a-z0-9]/gi, '')}`;
  const cuadro = useMemo(() => {
    const sem = { v: 0 };
    for (const ch of semilla) sem.v = (sem.v * 31 + ch.charCodeAt(0)) >>> 0;
    const r = () => { sem.v = (sem.v * 1103515245 + 12345) >>> 0; return sem.v / 4294967296; };
    const cs = obra.colores;
    const fondo = cs[0]; const medio = cs[1 % cs.length]; const luz = cs[cs.length - 1];
    // horizonte ondulado: como los lienzos guiados (cielo, tierra, un sol o luna)
    const h = 58 + r() * 22;
    let tierra = `M0 ${h}`;
    for (let x = 0; x <= 100; x += 12.5) tierra += ` Q ${x + 6} ${h - 8 + r() * 16} ${x + 12.5} ${h - 3 + r() * 6}`;
    tierra += ' L100 125 L0 125 Z';
    const astro = { x: 22 + r() * 56, y: 18 + r() * 22, r: 9 + r() * 8 };
    // pinceladas cortas y finas que siguen el horizonte
    const pinceladas = Array.from({ length: 46 }, (_, k) => {
      const abajo = k % 3 !== 0;
      const y = abajo ? h + 4 + r() * (120 - h) : 6 + r() * (h - 10);
      const x = r() * 100; const l = 6 + r() * 16; const curva = (r() - 0.5) * 5;
      return { d: `M${x} ${y} q ${l / 2} ${curva} ${l} ${(r() - 0.5) * 3}`, c: cs[(k + 1) % cs.length], w: 0.8 + r() * 2.6, o: 0.35 + r() * 0.5 };
    });
    return { fondo, medio, luz, tierra, astro, pinceladas };
  }, [obra, semilla]);
  const { fondo, medio, luz, tierra, astro, pinceladas } = cuadro;
  return (
    <svg className={`ar-obra ${className}`} viewBox="0 0 100 125" preserveAspectRatio="xMidYMid slice" aria-label={obra.nombre} role="img">
      <defs>
        <linearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={fondo} /><stop offset="1" stopColor={medio} stopOpacity=".55" /></linearGradient>
        <radialGradient id={`${id}a`}><stop offset="0" stopColor={luz} /><stop offset=".6" stopColor={luz} stopOpacity=".5" /><stop offset="1" stopColor={luz} stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="100" height="125" fill={fondo} />
      <rect width="100" height="125" fill={`url(#${id}c)`} />
      <circle cx={astro.x} cy={astro.y} r={astro.r * 2.2} fill={`url(#${id}a)`} opacity=".45" />
      <circle cx={astro.x} cy={astro.y} r={astro.r} fill={luz} opacity=".92" />
      <path d={tierra} fill={medio} />
      {pinceladas.map((t, k) => <path key={k} d={t.d} stroke={t.c} strokeWidth={t.w} strokeOpacity={t.o} strokeLinecap="round" fill="none" />)}
    </svg>
  );
}

// ventana por portal: hoja abajo en celular, al centro en compu
export function Hoja({ titulo, alCerrar, children, ancho = 560, clase = '' }) {
  useEffect(() => {
    const antes = document.body.style.overflow; document.body.style.overflow = 'hidden';
    const tecla = (ev) => { if (ev.key === 'Escape') alCerrar(); };
    window.addEventListener('keydown', tecla);
    return () => { document.body.style.overflow = antes; window.removeEventListener('keydown', tecla); };
  }, [alCerrar]);
  return createPortal(
    <div className="ar ar-velo" onMouseDown={(ev) => { if (ev.target === ev.currentTarget) alCerrar(); }}>
      <div className={`ar-hoja ${clase}`} style={{ '--ancho': `${ancho}px` }} role="dialog" aria-modal="true" aria-label={titulo}>
        <header className="ar-hoja-cab">
          <p>{titulo}</p>
          <button type="button" className="ar-x" onClick={alCerrar}>Cerrar</button>
        </header>
        <div className="ar-hoja-cuerpo">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
