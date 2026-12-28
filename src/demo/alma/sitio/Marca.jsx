import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLetra } from '../letra';
import { useAuth } from '../../../context/AuthContext';
import { useClases, useSinMovimiento } from './usos';
import { creaMarca } from './motorMarca';
import { AlmaViva, Boleto, Letra, Perfil, Ventana } from './marcaPiezas';
import { Estampas, Metas } from './marcaEstampas';
import { LUGAR, PREGUNTAS, PRIMERA, coachDe } from './marcaTextos';
import Horario from './Horario';
import { RITMO, RITMOS, orilla, ritmoDe } from './marcaRitmos';
import SalaRitmo from './SalaRitmo';
import { guardaLugar, sueltaLugar, useMiLugar } from '../cama/lugares';
import { campana, tope } from './sonido';
import { KaizenWordmark } from '../../kaizen/marca';
import './marca.css';

// K · A TU RITMO — la versión con diseño de marca. Un solo hero, fijo: video a pantalla completa y «alma» enorme.
// Las letras respiran (motorMarca.js) y son la puerta del sitio: la página nace adentro de la «l», se aleja y
// aparece el video; al bajar, la cámara vuelve a entrar por la letra y su color se vuelve la sección que sigue.
// Después escoges tu intensidad: soltar (suave), fluir (media) o activar (alta). La que escoges pinta
// el sitio entero, cambia su velocidad y te sigue hasta la reserva y el boleto. La sala en 3D: SalaRitmo.jsx.
// Datos y reservas: los mismos de la app (useAuth). Piezas de marca: marcaPiezas.jsx y marcaEstampas.jsx. Textos: marcaTextos.js. Horarios: Horario.jsx.

// EL VIDEO DEL HERO: «Woman Doing Exercise», Roman Odintsov (Pexels 6153806, licencia libre). Cómo se hace: scripts/alma/marca/sol.py
const HERO = { alt: 'Una mujer se estira sobre un tapete verde, con el sol de la ventana en el piso', compu: (px) => (px > 2100 ? 'sol-2560' : 'sol-1920'), celular: 'sol-c' };
const limita = (v) => Math.max(0, Math.min(1, v)); const suave = (v) => v * v * (3 - 2 * v);

function useVertical() {
  const q = '(max-aspect-ratio: 4/5)'; const [v, setV] = useState(() => window.matchMedia(q).matches);
  useEffect(() => { const m = window.matchMedia(q); const f = () => setV(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []); return v;
}

function useAhora(ms = 20000) { const [t, setT] = useState(() => Date.now()); useEffect(() => { const i = setInterval(() => setT(Date.now()), ms); return () => clearInterval(i); }, [ms]); return t; }
const ORILLA = orilla();
function Sello({ onClick }) {
  return (
    <button type="button" className="mk-sello" onClick={onClick} aria-label={`Tu primera clase, ${PRIMERA} pesos. Apartar`}>
      <svg viewBox="0 0 200 200" aria-hidden="true"><g className="mk-sello-gira"><path d={ORILLA} /><defs><path id="mk-aro" d="M100 100m-71 0a71 71 0 1 1 142 0a71 71 0 1 1-142 0" /></defs><text><textPath href="#mk-aro" textLength="438">Tu primera clase ∿ Tu primera clase ∿ </textPath></text></g></svg>
      <b>${PRIMERA}</b>
    </button>
  );
}

const mezcla = (a, b, k) => { const q = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const [x, y] = [q(a), q(b)]; return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(',')})`; };

export default function Marca({ alApp }) {
  const rollo = useRef(null); const escena = useRef(null); const lienzo = useRef(null); const caja = useRef(null); const video = useRef(null); const raiz = useRef(null);
  useLetra(); const quieto = useSinMovimiento(); const vertical = useVertical(); const [entro, setEntro] = useState(false); const [arriba, setArriba] = useState(true); const dias = useClases(45);
  const { coaches, plans, user, bookClass, classesRemaining, planExpiresAt } = useAuth();
  const nombre = useMemo(() => (vertical ? HERO.celular : HERO.compu(window.innerWidth * (window.devicePixelRatio || 1))), [vertical]);
  const [ritmo, setRitmo] = useState('soltar'); const [elegida, setElegida] = useState(null); const [lugar, setLugar] = useState(null); const [enviando, setEnviando] = useState(false); const [aviso, setAviso] = useState(null); const [boleto, setBoleto] = useState(null);
  const [filtro, setFiltro] = useState('todas'); const [ventana, setVentana] = useState(null); const [perfil, setPerfil] = useState(null); const [veces, setVeces] = useState(2); const [abierta, setAbierta] = useState(0); const [cab, setCab] = useState({ ve: true, tono: 'video' }); const ahora = useAhora();

  // ── las clases ──
  const todas = useMemo(() => dias.flatMap((d) => d.clases).filter((c) => c.estado !== 'paso'), [dias]); const proxima = useMemo(() => todas.find((c) => c.lugares > 0 && c.estado !== 'mia'), [todas]);
  const delRitmo = useMemo(() => todas.filter((c) => ritmoDe(c.titulo).id === ritmo), [todas, ritmo]);
  const clase = delRitmo.find((c) => c.id === elegida) || delRitmo.find((c) => c.lugares > 2 && c.estado === 'libre') || delRitmo.find((c) => c.lugares > 0 && c.estado === 'libre') || delRitmo[0];
  const filtra = useCallback((f) => { setFiltro(f); if (f !== 'todas') { setRitmo((o) => { if (o !== f) { tope(0.5); setElegida(null); setLugar(null); } return f; }); } }, []);
  const cambia = useCallback((r) => { setRitmo((o) => { if (o !== r) tope(0.5); return r; }); setElegida(null); setLugar(null); setAviso(null); }, []);
  const irA = useCallback((q) => { const el = rollo.current; const b = el.querySelector(q); if (b) el.scrollTo({ top: b.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop, behavior: quieto ? 'auto' : 'smooth' }); }, [quieto]);
  const escoge = useCallback((c) => { if (!c) { irA('.mk-sala'); return; } const r = ritmoDe(c.titulo).id; setRitmo(r); setElegida(c.id); setVentana(null); setLugar(null); setAviso(null); irA('.mk-sala'); }, [irA]);
  const aparta = async () => {
    if (!clase || enviando) return; const llena = clase.lugares === 0; if (clase.estado !== 'libre' && clase.estado !== 'llena') { alApp(clase); return; } if (!llena && lugar === null) return;
    if (classesRemaining <= 0 || (planExpiresAt && new Date(planExpiresAt) < new Date())) { setAviso('Te faltan clases en tu paquete.'); setVentana('precios'); return; }
    setEnviando(true); setAviso(null); const foto = { ...clase }; if (!llena) guardaLugar(user?.id, clase.cruda.id, lugar, clase.inicio); const r = await bookClass(clase.cruda, llena); setEnviando(false); if (!llena && r !== 'confirmed') sueltaLugar(user?.id, clase.cruda.id);
    if (!r) { setAviso('No se pudo apartar. Inténtalo otra vez o ábrela en la app.'); return; }
    campana(2); setElegida(clase.id); setBoleto({ clase: foto, n: lugar ?? 0, espera: r === 'waitlist' }); setLugar(null);
  };
  const miLugar = useMiLugar(); const mio = clase?.estado === 'mia' ? miLugar(clase.cruda.id) : null;   // el mismo número que enseña la app
  const cierraBoleto = useCallback(() => setBoleto(null), []); const cierraVentana = useCallback(() => setVentana(null), []); const cierraPerfil = useCallback(() => setPerfil(null), []);
  const gente = useMemo(() => (coaches || []).filter((c) => c.full_name).slice(0, 4).map((c) => { const n = c.full_name.split(' ')[0]; return { ...c, n, sig: todas.find((q) => q.coach === n) }; }), [coaches, todas]);
  const carta = useMemo(() => [...(plans || [])].sort((a, b) => a.amount - b.amount), [plans]); const alMes = veces * 4; const plan = carta.find((p) => p.unlimited || p.classes >= alMes) || carta[carta.length - 1];

  // ── un solo ciclo: la marca del hero, el encabezado y de qué color va lo de abajo ──
  useEffect(() => {
    const m = creaMarca(lienzo.current); const el = rollo.current; let c = 0; let nace = 0; let p = 0; let dentro = false; let alto = true; const v = video.current; let y0 = 0; let ve = true; let n = 0;
    const corre = (t) => {
      const listo = v.readyState >= 2 || t > 6000; if (!nace && listo) nace = t; const intro = quieto ? 1 : nace ? limita((t - nace - 150) / 1900) : 0;
      if (intro > 0.62 && !dentro) { dentro = true; setEntro(true); }
      const r = escena.current.getBoundingClientRect(); const arr = el.getBoundingClientRect().top; const y = arr - r.top; const meta = limita(y / Math.max(1, r.height - el.clientHeight)); p = quieto ? meta : p + (meta - p) * 0.16; if (Math.abs(meta - p) < 0.0005) p = meta;
      if (r.bottom > arr - 40) {
        const q = caja.current.getBoundingClientRect(); const e = lienzo.current.getBoundingClientRect(); const baja = suave(limita(p / (vertical ? 0.76 : 0.93))); const pinta = suave(limita(p / (vertical ? 0.5 : 0.57)));   // el color ya es el de la sección cuando ella asoma por abajo
        const zoom = Math.max(1 - (1 - (1 - intro) ** 3), baja); const css = getComputedStyle(raiz.current);
        m.pinta({ caja: { x: q.left - e.left, y: q.top - e.top, w: q.width }, t: t / 1000, dos: !vertical, zoom, color: mezcla(css.getPropertyValue('--marca').trim(), css.getPropertyValue('--fondo').trim(), pinta), fuerza: quieto ? 0 : 1 }); escena.current.style.setProperty('--p', p.toFixed(4)); raiz.current.style.setProperty('--p', p.toFixed(4));
      }
      const a = y < 30; if (a !== alto) { alto = a; setArriba(a); }
      if (p > 0.96 && !v.paused) v.pause(); else if (p <= 0.96 && v.paused && !quieto) v.play().catch(() => {});
      n += 1; if (n % 8 === 0) { const s = el.scrollTop; if (Math.abs(s - y0) > 5 || s < 30) { ve = s < y0 || s < 30; y0 = s; } let tono = 'video'; if (p > 0.6) el.querySelectorAll('[data-tono]').forEach((b) => { const k = b.getBoundingClientRect(); if (k.top <= arr + 50 && k.bottom > arr + 50) tono = b.dataset.tono; }); const oculta = p > 0.12 && p < 1; setCab((o) => (o.ve === (ve && !oculta) && o.tono === tono ? o : { ve: ve && !oculta, tono })); }
      c = requestAnimationFrame(corre);
    };
    c = requestAnimationFrame(corre); return () => { cancelAnimationFrame(c); m.cierra(); };
  }, [vertical, quieto]);
  // la barra de KaiZen y el cambiador se van al bajar y vuelven arriba o al acercar el cursor a la orilla
  const [orillada, setOrillada] = useState(false); const solo = (!arriba && !orillada) || !!ventana || !!boleto || !!perfil;
  useEffect(() => { const f = (e) => { if (e.pointerType === 'mouse') setOrillada(e.clientY < 60); }; window.addEventListener('pointermove', f, { passive: true }); return () => window.removeEventListener('pointermove', f); }, []);
  useEffect(() => { document.documentElement.classList.toggle('sl-solo', solo); return () => document.documentElement.classList.remove('sl-solo'); }, [solo]);
  useEffect(() => { const io = new IntersectionObserver((xs) => xs.forEach((q) => { if (q.isIntersecting) { q.target.classList.add('visto'); io.unobserve(q.target); } }), { root: rollo.current, threshold: 0.15 }); rollo.current.querySelectorAll('.mk-ve:not(.visto)').forEach((q) => io.observe(q)); return () => io.disconnect(); }, [coaches, plans]);

  return (
    <section className="mk" ref={raiz} data-entro={entro} data-ritmo={ritmo} style={{ '--vel': RITMO[ritmo].vel }}>
      <header className="mk-cab" data-ve={cab.ve} data-tono={cab.tono} data-solo={solo}>
        <nav aria-label="Secciones"><button type="button" className="mk-logo" onClick={() => rollo.current.scrollTo({ top: 0, behavior: quieto ? 'auto' : 'smooth' })} aria-label="Alma, ir al inicio">alma</button><button type="button" onClick={() => irA('.mk-horario')}>Horarios</button><button type="button" onClick={() => setVentana('precios')}>Precios</button><button type="button" onClick={() => irA('.mk-estudio')}>El estudio</button></nav>
        <div><button type="button" onClick={() => alApp()}>Mis clases</button><button type="button" className="mk-boton" onClick={() => escoge(proxima)}>Reservar</button></div>
      </header>

      <div className="mk-rollo" ref={rollo} tabIndex={-1}>
        <h1 className="as-oculto">Alma, estudio de pilates reformer en Puebla</h1>
        <div className="mk-escena" ref={escena} data-tono="video">
          <div className="mk-fija">
            <video ref={video} key={nombre} className="mk-video" src={`/alma/marca/${nombre}.mp4`} poster={`/alma/marca/${nombre}.webp`} aria-label={HERO.alt} muted loop playsInline autoPlay={!quieto} preload="auto" />
            <i className="mk-luz" />
            <div className="mk-caja" ref={caja} />
            <canvas ref={lienzo} className="mk-lienzo" aria-hidden="true" />
            <Sello onClick={() => escoge(todas.find((c) => c.titulo === 'Reformer Basics' && c.lugares > 0 && c.estado === 'libre'))} />
            <div className="mk-dicho">
              <p>Pilates reformer<br />en Puebla</p>
              {proxima && <button type="button" className="mk-prox" onClick={() => escoge(proxima)}><span><small>Próxima clase<span> con lugar</span></small><b>{proxima.dia}, {proxima.hora} {proxima.sufijo}</b></span><i aria-hidden="true">+</i></button>}
            </div>
          </div>
        </div>

        {/* las tres intensidades, y la sala donde apartas */}
        <div className="mk-pregunta" data-tono="color"><h2>Encuentra tu intensidad ideal</h2><p>Hay tres: suave, media y alta. Escoge una para ver qué se hace y apartar tu lugar.</p></div>
        <div data-tono="color"><SalaRitmo ritmo={ritmo} alCambiar={cambia} vertical={vertical} quieto={quieto} clase={clase} alHorario={() => { setFiltro(ritmo); irA('.mk-horario'); }} lugar={mio ?? lugar} mio={mio} alLugar={(n) => { setLugar(n); tope(0.5); }} alApartar={aparta} enviando={enviando} aviso={aviso} /></div>

        <Horario dias={dias} proxima={proxima} ahora={ahora} filtro={filtro} setFiltro={filtra} alEscoger={escoge} alCoach={setPerfil} alApp={alApp} />

        {/* el estudio */}
        <div className="mk-estudio" data-tono="color">
          <figure><img src="/alma/revista/e-8769163-2600.webp" srcSet="/alma/revista/e-8769163-1200.webp 1200w, /alma/revista/e-8769163-2600.webp 2600w" sizes="(max-width: 800px) 100vw, 50vw" alt="Tres alumnas en el reformer con los brazos arriba" loading="lazy" decoding="async" draggable={false} /></figure>
          <div className="mk-estudio-txt"><h2 className="mk-ve">El estudio</h2><p className="mk-ve">Un salón con diez reformers y clases de 50 minutos. Entran máximo diez personas, para que tu coach pueda corregirte.</p>
            <ul>{PREGUNTAS.map(([q, a], i) => <li key={q} data-abierta={abierta === i}><button type="button" aria-expanded={abierta === i} onClick={() => setAbierta(abierta === i ? -1 : i)}>{q}<i aria-hidden="true">+</i></button><div><p>{a}</p></div></li>)}</ul>
          </div>
        </div>

        {/* quién da las clases */}
        {gente.length > 0 && <div className="mk-gente" data-tono="papel"><h2 className="mk-ve">Conoce a tus coaches</h2>
          <ul>{gente.map((c) => <li key={c.full_name} data-ritmo={ritmoDe(c.sig?.titulo).id}><button type="button" onClick={() => setPerfil(c.n)}><Letra n={c.n} /><strong>{c.n}</strong><small>{coachDe(c.n).que}</small><em>Ver su perfil</em></button></li>)}</ul>
        </div>}

        {/* estampas */}
        <div className="mk-pie" data-tono="color">
          <div className="mk-pie-arriba"><h2 className="mk-ve">Junta estampas con tus clases</h2><p className="mk-ve">La app cuenta tus clases y te da una estampa en cada meta. Arrástralas para despegarlas.</p></div>
          <Metas />
          <div className="mk-mesa"><Estampas quieto={quieto} /><AlmaViva quieto={quieto} /></div>
        </div>

        {/* dónde está */}
        <footer className="mk-donde" data-tono="papel">
          <figure><img src="/alma/marca/mapa.webp" alt="Mapa en 3D de la calle, con el estudio en rosa" loading="lazy" decoding="async" draggable={false} /></figure>
          <div className="mk-donde-txt"><h2 className="mk-ve">Dónde estamos</h2><p className="mk-ve"><b>{LUGAR.calle}</b><br />{LUGAR.colonia}</p>
            <dl>{[...LUGAR.horario, ...LUGAR.llegar].map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
            <div className="mk-donde-bot"><button type="button" className="mk-boton" onClick={() => escoge(proxima)}>Apartar una clase</button><button type="button" className="mk-boton fino" onClick={() => setVentana('precios')}>Ver precios</button></div>
            <small className="mk-muestra">Ubicación de muestra. Aquí van la dirección real y el botón para abrirla en Maps.</small></div>
          <div className="mk-pie-abajo"><span>Studio Alma, Puebla. Demostración con datos de ejemplo.</span><a href="https://kaizenstudiomx.com" target="_blank" rel="noreferrer">Developed by <KaizenWordmark height={11} /></a></div>
        </footer>
      </div>

      {perfil && <Perfil n={perfil} clases={todas} alCerrar={cierraPerfil} alEscoger={(c) => { setPerfil(null); escoge(c); }} />}
      {ventana === 'precios' && plan && (
        <Ventana titulo="Precios" alCerrar={cierraVentana}>
          <h2>Precios</h2><p>Todas las clases cuestan lo mismo. ¿Cuántas veces a la semana quieres venir?</p>
          <div className="mk-veces" role="radiogroup" aria-label="Veces a la semana">{[1, 2, 3, 4, 5].map((v) => <button key={v} type="button" role="radio" aria-checked={veces === v} onClick={() => { setVeces(v); campana(v); }}>{v}</button>)}</div>
          <ul className="mk-carta"><li><span>Tu primera clase</span><b>${PRIMERA}</b></li>{carta.map((p) => <li key={p.name} data-es={p === plan}><span>{p.title}<small>{p.unlimited ? 'Sin límite de clases' : `${p.classes} clases al mes`}{p === plan && p.amount ? `. Te sale en $${Math.round(p.amount / alMes)} cada una` : ''}</small></span><b>{p.price}</b></li>)}</ul>
          <button type="button" className="mk-boton" onClick={() => alApp()}>Comprar {plan.title} en la app</button>
        </Ventana>
      )}
      {boleto && <Boleto b={boleto} qr={user?.id} alCerrar={cierraBoleto} alApp={alApp} />}
    </section>
  );
}
