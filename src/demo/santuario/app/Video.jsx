import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { EJERCICIOS } from './datos';
import { CLIP, MARCO, useClip } from './videos';
import './video.css';

// EL VIDEO DE UN EJERCICIO. `Foto` es el cuadro quieto para las listas; `Clip`, el video que se repite solo; `Video`, el grande, que se detiene al tocarlo, se ve lento y se recorre con el dedo.
export function Foto({ id }) { return <img className="vj-foto" src={`${CLIP(id)}.webp`} alt="" loading="lazy" decoding="async" draggable="false" />; }

/** Se repite solo mientras se ve en pantalla. */
export function Clip({ id, corre = true, lento = false, refe }) {
  const mio = useRef(null); const v = refe || mio; const { propio } = useClip(id); const [ve, setVe] = useState(true);
  useEffect(() => { const o = new IntersectionObserver(([e]) => setVe(e.isIntersecting), { threshold: 0.2 }); o.observe(v.current); return () => o.disconnect(); }, [v]);
  useEffect(() => { const x = v.current; if (!x) return; x.defaultMuted = true; x.muted = true; x.playbackRate = lento ? 0.4 : 1; if (corre && ve) x.play().catch(() => {}); else x.pause(); }, [v, corre, ve, lento, propio]);
  return <video key={propio || id} ref={v} className={`vj-clip ${propio ? 'propio' : ''}`} poster={propio ? undefined : `${CLIP(id)}.webp`} src={propio || undefined} muted loop playsInline autoPlay preload="auto" aria-label={`Video de ${EJERCICIOS[id].nombre}`}>{!propio && <><source src={`${CLIP(id)}.mp4`} type="video/mp4" /><source src={`${CLIP(id)}.webm`} type="video/webm" /></>}</video>;
}

export function Video({ id, children }) {
  const v = useRef(null); const raya = useRef(null); const [corre, setCorre] = useState(true); const [lento, setLento] = useState(false);
  useEffect(() => { let r = 0; const pinta = () => { const x = v.current; const b = raya.current; if (x?.duration && b) { if (document.activeElement !== b) b.value = x.currentTime / x.duration; b.style.setProperty('--n', b.value); } r = requestAnimationFrame(pinta); }; r = requestAnimationFrame(pinta); return () => cancelAnimationFrame(r); }, []);
  return (
    <figure className="vj" data-marco={MARCO[id]}><button type="button" data-llega className="vj-toca" aria-label={corre ? 'Detener el video' : 'Seguir el video'} onClick={() => setCorre((x) => !x)}><Clip id={id} corre={corre} lento={lento} refe={v} />{!corre && <i><Play size={30} fill="currentColor" /></i>}</button>{children}
      <figcaption><button type="button" aria-label={corre ? 'Detener' : 'Seguir'} onClick={() => setCorre((x) => !x)}>{corre ? <Pause size={17} fill="currentColor" strokeWidth={0} /> : <Play size={17} fill="currentColor" strokeWidth={0} />}</button><input ref={raya} type="range" aria-label="Recorrer el video" min={0} max={1} step={0.001} defaultValue={0} onPointerDown={() => setCorre(false)} onChange={(e) => { const x = v.current; if (x.duration) x.currentTime = Number(e.target.value) * x.duration; }} onPointerUp={(e) => e.currentTarget.blur()} /><button type="button" className="vj-lento" aria-pressed={lento} onClick={() => { setLento((x) => !x); setCorre(true); }}>Lento</button></figcaption>
    </figure>
  );
}
