import { useEffect, useMemo, useRef, useState } from 'react';
import { useClases, useSinMovimiento } from './usos';
import { creaMarca } from './motorMarca';
import './marca.css';

// K · A TU RITMO — la versión con diseño de marca. Un solo hero, fijo: video a pantalla completa y «alma» enorme.
// Las letras respiran (motorMarca.js) y son la puerta del sitio: la página nace adentro de la «l», se aleja y
// aparece el video; al bajar, la cámara vuelve a entrar por la letra y su color se vuelve la sección que sigue.

// EL VIDEO DEL HERO: «Woman Doing Exercise», Roman Odintsov (Pexels 6153806, licencia libre). Cómo se hace: scripts/alma/marca/sol.py
const HERO = { alt: 'Una mujer se estira sobre un tapete verde, con el sol de la ventana en el piso', compu: (px) => (px > 2100 ? 'sol-2560' : 'sol-1920'), celular: 'sol-c' };
const PRIMERA = 180;   // precio de ejemplo de la primera clase
const limita = (v) => Math.max(0, Math.min(1, v)); const suave = (v) => v * v * (3 - 2 * v);

function useVertical() {
  const q = '(max-aspect-ratio: 4/5)'; const [v, setV] = useState(() => window.matchMedia(q).matches);
  useEffect(() => { const m = window.matchMedia(q); const f = () => setV(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []); return v;
}

function useLetra() {   // Mona Sans (OFL), de Google Fonts como las demás letras del sitio
  useEffect(() => { if (document.getElementById('mk-letra')) return; const l = document.createElement('link'); l.id = 'mk-letra'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Mona+Sans:wdth,wght@75..125,200..900&display=swap'; document.head.appendChild(l); }, []);
}

/** El sello: su orilla es la onda de la marca dando la vuelta. */
const ORILLA = (() => { let d = ''; for (let i = 0; i <= 288; i += 1) { const a = (i / 288) * Math.PI * 2; const r = 94 + 4.6 * Math.sin(a * 18); d += `${i ? 'L' : 'M'}${(100 + r * Math.cos(a)).toFixed(1)} ${(100 + r * Math.sin(a)).toFixed(1)}`; } return `${d}Z`; })();
function Sello({ onClick }) {
  return (
    <button type="button" className="mk-sello" onClick={onClick} aria-label={`Tu primera clase, ${PRIMERA} pesos. Apartar`}>
      <svg viewBox="0 0 200 200" aria-hidden="true"><g className="mk-sello-gira"><path d={ORILLA} /><defs><path id="mk-aro" d="M100 100m-71 0a71 71 0 1 1 142 0a71 71 0 1 1-142 0" /></defs><text><textPath href="#mk-aro" textLength="438">Tu primera clase ∿ Tu primera clase ∿ </textPath></text></g></svg>
      <b>${PRIMERA}</b>
    </button>
  );
}

export default function Marca({ alApp }) {
  const rollo = useRef(null); const escena = useRef(null); const lienzo = useRef(null); const caja = useRef(null); const video = useRef(null);
  useLetra(); const quieto = useSinMovimiento(); const vertical = useVertical(); const [entro, setEntro] = useState(false); const [arriba, setArriba] = useState(true); const semana = useClases(7);
  const nombre = useMemo(() => (vertical ? HERO.celular : HERO.compu(window.innerWidth * (window.devicePixelRatio || 1))), [vertical]);
  const proxima = useMemo(() => semana.flatMap((d) => d.clases).find((c) => c.lugares > 0 && c.estado !== 'paso' && c.estado !== 'mia'), [semana]);

  useEffect(() => {
    const m = creaMarca(lienzo.current); const el = rollo.current; let c = 0; let nace = 0; let p = 0; let dentro = false; let alto = true; const v = video.current;
    const corre = (t) => {
      const listo = v.readyState >= 2 || t > 6000; if (!nace && listo) nace = t; const intro = quieto ? 1 : nace ? limita((t - nace - 150) / 1900) : 0;
      if (intro > 0.62 && !dentro) { dentro = true; setEntro(true); }
      const r = escena.current.getBoundingClientRect(); const y = el.getBoundingClientRect().top - r.top; const meta = limita(y / Math.max(1, r.height - el.clientHeight)); p = quieto ? meta : p + (meta - p) * 0.16;
      const q = caja.current.getBoundingClientRect(); const e = lienzo.current.getBoundingClientRect(); const zoom = Math.max(1 - (1 - (1 - intro) ** 3), suave(limita(p / 0.93)));
      m.pinta({ caja: { x: q.left - e.left, y: q.top - e.top, w: q.width }, t: t / 1000, dos: !vertical, zoom, color: getComputedStyle(el).getPropertyValue('--marca'), fuerza: quieto ? 0 : 1 });
      escena.current.style.setProperty('--p', p.toFixed(4)); const a = y < 30; if (a !== alto) { alto = a; setArriba(a); }
      if (p > 0.96 && !v.paused) v.pause(); else if (p <= 0.96 && v.paused && !quieto) v.play().catch(() => {});
      c = requestAnimationFrame(corre);
    };
    c = requestAnimationFrame(corre); return () => { cancelAnimationFrame(c); m.cierra(); };
  }, [vertical, quieto]);
  // la barra de KaiZen y el cambiador se van al bajar y vuelven arriba o al acercar el cursor a la orilla
  const [orilla, setOrilla] = useState(false); const solo = !arriba && !orilla;
  useEffect(() => { const f = (e) => { if (e.pointerType === 'mouse') setOrilla(e.clientY < 60); }; window.addEventListener('pointermove', f, { passive: true }); return () => window.removeEventListener('pointermove', f); }, []);
  useEffect(() => { document.documentElement.classList.toggle('sl-solo', solo); return () => document.documentElement.classList.remove('sl-solo'); }, [solo]);

  return (
    <section className="mk" data-entro={entro}>
      <div className="mk-rollo" ref={rollo} tabIndex={-1}>
        <h1 className="as-oculto">Alma, pilates a tu ritmo en Puebla</h1>
        <div className="mk-escena" ref={escena}>
          <div className="mk-fija">
            <video ref={video} key={nombre} className="mk-video" src={`/alma/marca/${nombre}.mp4`} poster={`/alma/marca/${nombre}.webp`} aria-label={HERO.alt} muted loop playsInline autoPlay={!quieto} preload="auto" />
            <i className="mk-luz" />
            <div className="mk-caja" ref={caja} />
            <canvas ref={lienzo} className="mk-lienzo" aria-hidden="true" />
            <header className="mk-cab">
              <nav aria-label="Secciones">{['Horarios', 'Precios', 'El estudio'].map((t) => <button key={t} type="button" onClick={() => alApp()}>{t}</button>)}</nav>
              <div><button type="button" onClick={() => alApp()}>Mis clases</button><button type="button" className="mk-boton" onClick={() => alApp(proxima)}>Reservar</button></div>
            </header>
            <Sello onClick={() => alApp(proxima)} />
            <div className="mk-dicho">
              <p>Pilates<br />a tu ritmo.</p>
              {proxima && <button type="button" className="mk-prox" onClick={() => alApp(proxima)}><span><small>Próxima clase con lugar</small><b>{proxima.dia}, {proxima.hora} {proxima.sufijo}</b></span><i aria-hidden="true">+</i></button>}
            </div>
          </div>
        </div>
        <div className="mk-sigue"><h2>¿Cómo te quieres mover hoy?</h2></div>
      </div>
    </section>
  );
}
