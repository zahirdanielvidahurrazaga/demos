import { useEffect, useRef, useState } from 'react';
import { Cabeza, avance, avisar, fijo, grabando, mezcla, recorrido, segundo, suave, tope, tramo, useCiclo } from './comun';

// PORTADA 1 · VIDEO. Una sola toma a pantalla completa: conforme bajas, él se cuelga de las anillas y sube.
//
// El tiempo del video lo lleva el scroll. Hacia adelante NO se salta de cuadro en cuadro: se reproduce más rápido o más lento hasta alcanzar el
// punto, y por eso se ve fluido aunque el archivo no esté preparado para eso. Hacia atrás sí se busca el cuadro.
// Los videos son de Pexels (licencia libre, cottonbro studio) y por ahora se leen de su servidor. Si gana esta portada hay que bajarlos, recortarlos y
// alojarlos aquí; para el gimnasio real va una toma suya.
const TOMAS = {
  h: { src: 'https://videos.pexels.com/video-files/7672120/7672120-uhd_2732_1440_25fps.mp4', poster: '/santuario/video-h.webp', puntos: [[0, 1.6], [0.3, 6.2], [0.82, 18.5], [1, 22]] },
  v: { src: 'https://videos.pexels.com/video-files/7672116/7672116-uhd_1440_2732_25fps.mp4', poster: '/santuario/video-v.webp', puntos: [[0, 2.4], [0.3, 7.5], [0.82, 19.4], [1, 20.6]] },
};
const FRASES = [
  { de: 0.2, a: 0.4, t: ['Empiezas', 'desde cero'] },
  { de: 0.44, a: 0.62, t: ['Un coach', 'te corrige'] },
  { de: 0.66, a: 0.82, t: ['Y un día,', 'subes'] },
];
const SUCURSALES = [['Santuario', 'Clases en grupo', 'Puebla'], ['Elite', 'Entrenamiento personal', 'Puebla'], ['Cancún', 'Clases en grupo', 'Plaza Momoto']];
const enTiempo = (puntos, p) => { for (let i = 1; i < puntos.length; i++) if (p <= puntos[i][0]) return mezcla(puntos[i - 1][1], puntos[i][1], tramo(p, puntos[i - 1][0], puntos[i][0])); return puntos.at(-1)[1]; };
const vertical = () => window.innerWidth / window.innerHeight < 0.9;

export default function Video() {
  const caja = useRef(null); const video = useRef(null); const velo = useRef(null); const nombre = useRef(null); const pie = useRef(null);
  const frases = useRef([]); const fin = useRef(null); const anilla = useRef(null); const m = useRef({ p: 0, k: 0.1, y: 0 });
  const [toma, setToma] = useState(() => (vertical() ? 'v' : 'h')); const [listo, setListo] = useState(false);

  useEffect(() => {
    const medir = () => {
      const n = nombre.current; if (!n) return;
      setToma(vertical() ? 'v' : 'h');
      const W = caja.current.clientWidth; const H = window.innerHeight; n.style.fontSize = '100px'; const ancho = n.offsetWidth; const libre = W - 2 * tope(W * 0.03, 18, 48);
      const grande = Math.min((libre / ancho) * 100, H * 0.4); const chica = window.innerWidth < 760 ? 24 : 27;
      n.style.fontSize = `${grande}px`; m.current.k = chica / grande; m.current.alto = grande;
    };
    medir(); document.fonts?.load?.("500 100px 'Geist'").then(medir).catch(() => {}); window.addEventListener('resize', medir);
    return () => window.removeEventListener('resize', medir);
  }, []);

  useCiclo((dt, t) => {
    const s = m.current; const f = fijo(); const lento = grabando(); const seg = segundo(); const meta = f ?? (lento ? recorrido(t) : avance(caja.current));
    s.p = f === null ? s.p + (meta - s.p) * (1 - Math.exp(-dt * 7)) : f; const { p } = s;
    // el video alcanza al scroll
    const v = video.current;
    if (v && v.readyState >= 1 && (lento || seg !== null)) { const x = seg ?? enTiempo(TOMAS[toma].puntos, p); if (!v.seeking && Math.abs(v.currentTime - x) > 0.02) v.currentTime = x; }
    else if (v && v.readyState >= 2) {
      const falta = enTiempo(TOMAS[toma].puntos, p) - v.currentTime;
      if (falta > 0.05) { v.playbackRate = tope(falta * 1.9, 0.3, 3); if (v.paused) v.play().catch(() => {}); }
      else { if (!v.paused) v.pause(); if (falta < -0.09 && !v.seeking) v.currentTime += Math.max(falta, -0.6); }
    }
    if (v && seg !== null) document.title = `r${v.readyState} n${v.networkState} e${v.error?.code || 0} t${v.currentTime.toFixed(2)} ${v.seeking ? 'busca' : ''} b${v.buffered.length ? v.buffered.end(v.buffered.length - 1).toFixed(1) : 0}`;
    // el nombre: de lado a lado, y se guarda en el encabezado
    const g = suave(tramo(p, 0.02, 0.17)); const k = mezcla(1, s.k, g);
    if (nombre.current) nombre.current.style.transform = `translate3d(0, ${mezcla(0, -parseFloat(getComputedStyle(nombre.current).getPropertyValue('--sube') || 0), g)}px, 0) scale(${k})`;
    if (pie.current) { const o = 1 - tramo(p, 0.02, 0.1); pie.current.style.opacity = o; pie.current.style.visibility = o < 0.02 ? 'hidden' : 'visible'; }
    FRASES.forEach((x, i) => {
      const el = frases.current[i]; if (!el) return; const e = tramo(p, x.de, x.de + 0.05); const s2 = tramo(p, x.a - 0.05, x.a);
      el.style.visibility = e > 0 && s2 < 1 ? 'visible' : 'hidden'; el.style.setProperty('--e', `${(1 - suave(e)) * 105 - suave(s2) * 105}%`);
    });
    const c = suave(tramo(p, 0.84, 0.97)); if (fin.current) { fin.current.style.setProperty('--c', c); fin.current.inert = c < 0.6; fin.current.style.visibility = c > 0.01 ? 'visible' : 'hidden'; }
    if (velo.current) velo.current.style.opacity = c * 0.72;
    if (anilla.current) anilla.current.style.transform = `translate3d(0, ${(1 - p) * 100}%, 0)`;
  });

  return (
    <section ref={caja} className="snv" aria-label="Santuario, calistenia en Puebla y Cancún">
      <div className="snv-escena">
        <video key={toma} ref={video} className={listo ? 'si' : ''} src={TOMAS[toma].src} poster={TOMAS[toma].poster} muted playsInline preload="auto" onLoadedData={() => setListo(true)} aria-hidden="true" />
        <div className="snv-luz" /><div ref={velo} className="snv-velo" />
        <Cabeza marca="" className="snv-cab" />
        <h1 ref={nombre} className="snv-nombre">Santuario</h1>
        <div ref={pie} className="snv-pie"><p>Calistenia en Puebla<br />y Cancún, desde cero.</p><p className="der">Baja y él sube</p></div>
        {FRASES.map((x, i) => <p key={x.t[0]} ref={(n) => { frases.current[i] = n; }} className="snv-frase">{x.t.map((l) => <span key={l}><b>{l}</b></span>)}</p>)}
        <div ref={fin} className="snv-fin">
          {SUCURSALES.map(([n, q, d], i) => <button key={n} type="button" style={{ '--i': i }} onClick={() => avisar()}><strong>{n}</strong><span>{q}</span><em>{d}</em></button>)}
        </div>
        <div className="snv-guia" aria-hidden="true"><i ref={anilla}><u /></i></div>
      </div>
    </section>
  );
}
