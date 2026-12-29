import { useEffect, useRef, useState } from 'react';
import { Cabeza, avance, avisar, fijo, grabando, mezcla, recorrido, suave, tope, tramo, useCiclo } from './comun';

// PORTADA 1 · VIDEO. Una sola toma: conforme bajas, él se cuelga de las anillas y sube, y la cámara sube con él.
//
// La toma va a la derecha y se pierde en lo oscuro; las palabras van siempre en lo oscuro, nunca encima de la persona. En celular la toma va arriba y las
// palabras abajo. El tiempo del video lo lleva el scroll: hacia adelante NO se salta de cuadro en cuadro, se reproduce más rápido o más lento hasta alcanzar
// el punto, y por eso se ve fluido aunque el archivo no esté preparado para eso. Hacia atrás sí se busca el cuadro.
// El video es de Pexels (7672116, cottonbro studio, licencia libre) y por ahora se lee de su servidor. Si gana esta portada hay que bajarlo, aligerarlo y
// alojarlo aquí; para el gimnasio real va una toma suya. Si el navegador no puede con el video, quedan dos fotos fijas de la misma toma.
const TOMA = 'https://videos.pexels.com/video-files/7672116/7672116-uhd_1440_2732_25fps.mp4';
const FOTOS = ['/santuario/video-v.webp', '/santuario/santuario.webp'];
const PUNTOS = [[0, 2.4], [0.3, 7.5], [0.82, 19.4], [1, 20.6]]; // [avance, segundo]
const ALTO = 2732 / 1440; const MANOS = 0.272; const CABEZA = 0.12; // de la toma: su forma, y a qué altura están las manos (abajo) y la cabeza (arriba)
const FRASES = [
  { de: 0.2, a: 0.4, t: ['Empiezas', 'desde cero'] },
  { de: 0.44, a: 0.62, t: ['Un coach', 'te corrige'] },
  { de: 0.66, a: 0.82, t: ['Y un día,', 'subes'] },
];
const SUCURSALES = [['Santuario', 'Clases en grupo', 'Puebla'], ['Elite', 'Entrenamiento personal', 'Puebla'], ['Cancún', 'Clases en grupo', 'Plaza Momoto']];
const enTiempo = (p) => { for (let i = 1; i < PUNTOS.length; i++) if (p <= PUNTOS[i][0]) return mezcla(PUNTOS[i - 1][1], PUNTOS[i][1], tramo(p, PUNTOS[i - 1][0], PUNTOS[i][0])); return PUNTOS.at(-1)[1]; };

function acomodar(W, H) {
  const movil = W / H < 0.9; const w = movil ? W : tope(H * 0.86, W * 0.42, W * 0.62); const h = w * ALTO;
  const y0 = movil ? Math.min(H * 0.05, H * 0.285 - h * MANOS) : Math.min(H * 0.04, H * 0.44 - h * MANOS); const y1 = movil ? -H * 0.035 : Math.min(0, H * 0.17 - h * CABEZA);
  return { W, H, movil, w, h, y0, y1 };
}

export default function Video() {
  const caja = useRef(null); const toma = useRef(null); const video = useRef(null); const otra = useRef(null); const velo = useRef(null); const nombre = useRef(null); const pie = useRef(null);
  const frases = useRef([]); const fin = useRef(null); const guia = useRef(null); const anilla = useRef(null); const m = useRef({ p: 0, k: 0.1 });
  const [g, setG] = useState(() => acomodar(document.documentElement.clientWidth, window.innerHeight)); const [fotos, setFotos] = useState(false);

  useEffect(() => {
    const medir = () => {
      const W = document.documentElement.clientWidth; const H = window.innerHeight; const n = nombre.current; if (!n) return;
      setG((a) => (a.W === W && Math.abs(a.H - H) < 90 ? a : acomodar(W, H)));
      n.style.fontSize = '100px'; const libre = W - 2 * tope(W * 0.03, 18, 48); const grande = Math.min((libre / n.offsetWidth) * 100, H * 0.4);
      n.style.fontSize = `${grande}px`; m.current.k = (W < 760 ? 24 : 27) / grande;
    };
    // la letra puede llegar después: se vuelve a medir cuando termina de cargar
    medir(); document.fonts?.addEventListener?.('loadingdone', medir); window.addEventListener('resize', medir);
    return () => { document.fonts?.removeEventListener?.('loadingdone', medir); window.removeEventListener('resize', medir); };
  }, []);

  useCiclo((dt, t) => {
    const s = m.current; const f = fijo(); const lento = grabando(); const meta = f ?? (lento ? recorrido(t) : avance(caja.current));
    s.p = f === null ? s.p + (meta - s.p) * (1 - Math.exp(-dt * 7)) : f; const { p } = s;
    // el video alcanza al scroll
    const v = video.current; if (v?.error && !fotos) setFotos(true);
    if (v && v.readyState >= 1 && lento) { const x = enTiempo(p); if (!v.seeking && Math.abs(v.currentTime - x) > 0.02) v.currentTime = x; } else if (v && v.readyState >= 2) {
      const falta = enTiempo(p) - v.currentTime;
      if (falta > 0.05) { v.playbackRate = tope(falta * 1.9, 0.3, 3); if (v.paused) v.play().catch(() => {}); }
      else { if (!v.paused) v.pause(); if (falta < -0.09 && !v.seeking) v.currentTime += Math.max(falta, -0.6); }
    }
    if (otra.current) otra.current.style.opacity = suave(tramo(p, 0.36, 0.5));
    const sube = suave(tramo(p, 0.3, 0.92)); if (toma.current) toma.current.style.transform = `translate3d(0, ${mezcla(g.y0, g.y1, sube).toFixed(1)}px, 0)`;
    // el nombre: de lado a lado, y se guarda en el encabezado
    const a = suave(tramo(p, 0.02, 0.17)); const k = mezcla(1, s.k, a);
    if (nombre.current) nombre.current.style.transform = `translate3d(0, ${mezcla(0, -parseFloat(getComputedStyle(nombre.current).getPropertyValue('--sube') || 0), a)}px, 0) scale(${k})`;
    if (pie.current) { const o = 1 - tramo(p, 0.02, 0.1); pie.current.style.opacity = o; pie.current.style.visibility = o < 0.02 ? 'hidden' : 'visible'; }
    FRASES.forEach((x, i) => {
      const el = frases.current[i]; if (!el) return; const e = tramo(p, x.de, x.de + 0.05); const s2 = tramo(p, x.a - 0.05, x.a);
      el.style.visibility = e > 0 && s2 < 1 ? 'visible' : 'hidden'; el.style.setProperty('--e', `${(1 - suave(e)) * 105 - suave(s2) * 105}%`);
    });
    const c = suave(tramo(p, 0.84, 0.97)); if (fin.current) { fin.current.style.setProperty('--c', c); fin.current.inert = c < 0.6; fin.current.style.visibility = c > 0.01 ? 'visible' : 'hidden'; }
    if (velo.current) velo.current.style.opacity = c; if (guia.current) guia.current.style.opacity = 1 - c;
    if (anilla.current) anilla.current.style.transform = `translate3d(0, ${(1 - p) * 100}%, 0)`;
  });

  return (
    <section ref={caja} className={`snv ${g.movil ? 'movil' : ''}`} aria-label="Santuario, calistenia en Puebla y Cancún" style={{ '--col': `${g.w}px` }}>
      <div className="snv-escena">
        <div className="snv-aire" style={{ backgroundImage: `url(${FOTOS[0]})` }} />
        <div className="snv-toma"><div ref={toma} style={{ height: `${g.h}px` }}>
          {fotos ? <><img src={FOTOS[0]} alt="" /><img ref={otra} src={FOTOS[1]} alt="" style={{ opacity: 0 }} /></>
            : <video ref={video} src={TOMA} poster={FOTOS[0]} muted playsInline preload="auto" onError={() => setFotos(true)} aria-hidden="true" />}
        </div></div>
        <div className="snv-luz" /><div ref={velo} className="snv-velo" />
        <Cabeza marca="" className="snv-cab" />
        <h1 ref={nombre} className="snv-nombre">Santuario</h1>
        <div ref={pie} className="snv-pie"><p>Calistenia en Puebla<br />y Cancún, desde cero.</p></div>
        {FRASES.map((x, i) => <p key={x.t[0]} ref={(n) => { frases.current[i] = n; }} className="snv-frase">{x.t.map((l) => <span key={l}><b>{l}</b></span>)}</p>)}
        <div ref={fin} className="snv-fin">
          {SUCURSALES.map(([n, q, d], i) => <button key={n} type="button" style={{ '--i': i }} onClick={() => avisar()}><strong>{n}</strong><span>{q}<em>{d}</em></span></button>)}
        </div>
        <div ref={guia} className="snv-guia" aria-hidden="true"><i ref={anilla}><u /></i></div>
      </div>
    </section>
  );
}
