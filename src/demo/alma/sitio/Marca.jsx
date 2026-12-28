import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { cuandoTexto } from '../datos';
import { lugaresTexto, useClases, useSinMovimiento } from './usos';
import { creaMarca } from './motorMarca';
import { AlmaViva, Boleto, Estampa, Onda, Ventana } from './marcaPiezas';
import { RITMO, RITMOS, orilla, ritmoDe } from './marcaRitmos';
import SalaRitmo from './SalaRitmo';
import { campana, tope } from './sonido';
import { KaizenWordmark } from '../../kaizen/marca';
import './marca.css';

// K · A TU RITMO — la versión con diseño de marca. Un solo hero, fijo: video a pantalla completa y «alma» enorme.
// Las letras respiran (motorMarca.js) y son la puerta del sitio: la página nace adentro de la «l», se aleja y
// aparece el video; al bajar, la cámara vuelve a entrar por la letra y su color se vuelve la sección que sigue.
// Después una sola pregunta manda: «¿Cómo te quieres mover hoy?». El ritmo que escoges (soltar, fluir, activar) pinta
// el sitio entero, cambia su velocidad y te sigue hasta la reserva y el boleto. La sala en 3D: SalaRitmo.jsx.
// Datos y reservas: los mismos de la app (useAuth). Piezas de marca: marcaPiezas.jsx.

// EL VIDEO DEL HERO: «Woman Doing Exercise», Roman Odintsov (Pexels 6153806, licencia libre). Cómo se hace: scripts/alma/marca/sol.py
const HERO = { alt: 'Una mujer se estira sobre un tapete verde, con el sol de la ventana en el piso', compu: (px) => (px > 2100 ? 'sol-2560' : 'sol-1920'), celular: 'sol-c' };
const PRIMERA = 180;   // precio de ejemplo de la primera clase
const limita = (v) => Math.max(0, Math.min(1, v)); const suave = (v) => v * v * (3 - 2 * v);

function useVertical() {
  const q = '(max-aspect-ratio: 4/5)'; const [v, setV] = useState(() => window.matchMedia(q).matches);
  useEffect(() => { const m = window.matchMedia(q); const f = () => setV(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []); return v;
}

function useAhora(ms = 20000) { const [t, setT] = useState(() => Date.now()); useEffect(() => { const i = setInterval(() => setT(Date.now()), ms); return () => clearInterval(i); }, [ms]); return t; }
function useLetra() {   // Mona Sans (OFL), de Google Fonts como las demás letras del sitio
  useEffect(() => { if (document.getElementById('mk-letra')) return; const l = document.createElement('link'); l.id = 'mk-letra'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Mona+Sans:wdth,wght@75..125,200..900&display=swap'; document.head.appendChild(l); }, []);
}

const ORILLA = orilla();
function Sello({ onClick }) {
  return (
    <button type="button" className="mk-sello" onClick={onClick} aria-label={`Tu primera clase, ${PRIMERA} pesos. Apartar`}>
      <svg viewBox="0 0 200 200" aria-hidden="true"><g className="mk-sello-gira"><path d={ORILLA} /><defs><path id="mk-aro" d="M100 100m-71 0a71 71 0 1 1 142 0a71 71 0 1 1-142 0" /></defs><text><textPath href="#mk-aro" textLength="438">Tu primera clase ∿ Tu primera clase ∿ </textPath></text></g></svg>
      <b>${PRIMERA}</b>
    </button>
  );
}

const PREGUNTAS = [
  ['¿Qué llevo a mi primera clase?', 'Ropa cómoda, calcetines antiderrapantes y agua. Lo demás lo ponemos nosotras. Llega 10 minutos antes para ajustar tu reformer.'],
  ['¿Con qué ritmo empiezo?', 'Con soltar. Reformer Basics va despacio y te enseña la máquina pieza por pieza. En dos o tres clases ya puedes fluir.'],
  ['¿Y si la clase está llena?', 'Te formas en la lista de espera. Si se libera un lugar, es tuyo y te avisamos en la app.'],
  ['¿Puedo cancelar mi reserva?', 'Sí, desde la app. Tu lugar pasa a la primera persona de la lista de espera.'],
];
const ESTAMPAS = [
  { t: 'Primer paso', x: '9%', y: '16%', giro: -12, color: '#ffa3bb', tinta: '#5a0f22', lobulos: 18 }, { t: 'Fuego continuo', x: '63%', y: '10%', giro: 9, color: '#f2452a', tinta: '#fff3d6', lobulos: 8 },
  { t: 'Constancia', x: '36%', y: '26%', giro: -5, color: '#17321f', tinta: '#ffd23f', lobulos: 24 }, { t: 'Explora', x: '82%', y: '30%', giro: 14, color: '#fffaf3', tinta: '#17321f', lobulos: 6 },
];
const mezcla = (a, b, k) => { const q = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const [x, y] = [q(a), q(b)]; return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(',')})`; };

export default function Marca({ alApp }) {
  const rollo = useRef(null); const escena = useRef(null); const lienzo = useRef(null); const caja = useRef(null); const video = useRef(null); const raiz = useRef(null);
  useLetra(); const quieto = useSinMovimiento(); const vertical = useVertical(); const [entro, setEntro] = useState(false); const [arriba, setArriba] = useState(true); const semana = useClases(7);
  const { coaches, plans, user, bookClass, classesRemaining, planExpiresAt } = useAuth();
  const nombre = useMemo(() => (vertical ? HERO.celular : HERO.compu(window.innerWidth * (window.devicePixelRatio || 1))), [vertical]);
  const [ritmo, setRitmo] = useState('fluir'); const [elegida, setElegida] = useState(null); const [lugar, setLugar] = useState(null); const [enviando, setEnviando] = useState(false); const [aviso, setAviso] = useState(null); const [boleto, setBoleto] = useState(null);
  const [filtro, setFiltro] = useState('todas'); const [dia, setDia] = useState(null); const [ventana, setVentana] = useState(null); const [veces, setVeces] = useState(2); const [abierta, setAbierta] = useState(0); const [cab, setCab] = useState({ ve: true, tono: 'video' }); const ahora = useAhora();

  // ── las clases ──
  const dias = useMemo(() => semana.map((d) => ({ ...d, clases: d.clases.filter((c) => c.estado !== 'paso') })).filter((d) => d.clases.length), [semana]);
  const todas = useMemo(() => dias.flatMap((d) => d.clases), [dias]); const proxima = useMemo(() => todas.find((c) => c.lugares > 0 && c.estado !== 'mia'), [todas]);
  const delRitmo = useMemo(() => { const x = todas.filter((c) => ritmoDe(c.titulo).id === ritmo); const cuatro = x.slice(0, 4); const e = x.find((c) => c.id === elegida); return e && !cuatro.includes(e) ? [e, ...cuatro.slice(0, 3)] : cuatro; }, [todas, ritmo, elegida]);
  const clase = delRitmo.find((c) => c.id === elegida) || delRitmo.find((c) => c.lugares > 2 && c.estado === 'libre') || delRitmo.find((c) => c.lugares > 0 && c.estado === 'libre') || delRitmo[0];
  const hoy = dias.find((d) => d.fecha === dia) || dias[0]; const lista = (hoy?.clases || []).filter((c) => filtro === 'todas' || ritmoDe(c.titulo).id === filtro);
  const cambia = useCallback((r) => { setRitmo((o) => { if (o !== r) tope(0.5); return r; }); setFiltro(r); setElegida(null); setLugar(null); setAviso(null); }, []);
  const irA = useCallback((q) => { const el = rollo.current; const b = el.querySelector(q); if (b) el.scrollTo({ top: b.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop, behavior: quieto ? 'auto' : 'smooth' }); }, [quieto]);
  const escoge = useCallback((c) => { if (!c) { irA('.mk-sala'); return; } const r = ritmoDe(c.titulo).id; setRitmo(r); setFiltro((f) => (f === 'todas' ? f : r)); setElegida(c.id); setLugar(null); setAviso(null); irA('.mk-sala'); }, [irA]);
  const aparta = async () => {
    if (!clase || enviando) return; const llena = clase.lugares === 0; if (clase.estado !== 'libre' && clase.estado !== 'llena') { alApp(clase); return; } if (!llena && lugar === null) return;
    if (classesRemaining <= 0 || (planExpiresAt && new Date(planExpiresAt) < new Date())) { setAviso('Te faltan clases en tu paquete.'); setVentana('precios'); return; }
    setEnviando(true); setAviso(null); const foto = { ...clase }; const r = await bookClass(clase.cruda, llena); setEnviando(false);
    if (!r) { setAviso('No se pudo apartar. Inténtalo otra vez o ábrela en la app.'); return; }
    campana(2); setElegida(clase.id); setBoleto({ clase: foto, n: lugar ?? 0, espera: r === 'waitlist' }); setLugar(null);
  };
  const cierraBoleto = useCallback(() => setBoleto(null), []); const cierraVentana = useCallback(() => setVentana(null), []);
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
        const q = caja.current.getBoundingClientRect(); const e = lienzo.current.getBoundingClientRect(); const baja = suave(limita(p / 0.93)); const zoom = Math.max(1 - (1 - (1 - intro) ** 3), baja); const css = getComputedStyle(raiz.current);
        m.pinta({ caja: { x: q.left - e.left, y: q.top - e.top, w: q.width }, t: t / 1000, dos: !vertical, zoom, color: mezcla(css.getPropertyValue('--marca').trim(), css.getPropertyValue('--fondo').trim(), baja), fuerza: quieto ? 0 : 1 }); escena.current.style.setProperty('--p', p.toFixed(4)); raiz.current.style.setProperty('--p', p.toFixed(4));
      }
      const a = y < 30; if (a !== alto) { alto = a; setArriba(a); }
      if (p > 0.96 && !v.paused) v.pause(); else if (p <= 0.96 && v.paused && !quieto) v.play().catch(() => {});
      n += 1; if (n % 8 === 0) { const s = el.scrollTop; if (Math.abs(s - y0) > 5 || s < 30) { ve = s < y0 || s < 30; y0 = s; } let tono = 'video'; if (p > 0.6) el.querySelectorAll('[data-tono]').forEach((b) => { const k = b.getBoundingClientRect(); if (k.top <= arr + 50 && k.bottom > arr + 50) tono = b.dataset.tono; }); const oculta = p > 0.12 && p < 1; setCab((o) => (o.ve === (ve && !oculta) && o.tono === tono ? o : { ve: ve && !oculta, tono })); }
      c = requestAnimationFrame(corre);
    };
    c = requestAnimationFrame(corre); return () => { cancelAnimationFrame(c); m.cierra(); };
  }, [vertical, quieto]);
  // la barra de KaiZen y el cambiador se van al bajar y vuelven arriba o al acercar el cursor a la orilla
  const [orillada, setOrillada] = useState(false); const solo = (!arriba && !orillada) || !!ventana || !!boleto;
  useEffect(() => { const f = (e) => { if (e.pointerType === 'mouse') setOrillada(e.clientY < 60); }; window.addEventListener('pointermove', f, { passive: true }); return () => window.removeEventListener('pointermove', f); }, []);
  useEffect(() => { document.documentElement.classList.toggle('sl-solo', solo); return () => document.documentElement.classList.remove('sl-solo'); }, [solo]);
  useEffect(() => { const io = new IntersectionObserver((xs) => xs.forEach((q) => { if (q.isIntersecting) { q.target.classList.add('visto'); io.unobserve(q.target); } }), { root: rollo.current, threshold: 0.15 }); rollo.current.querySelectorAll('.mk-ve:not(.visto)').forEach((q) => io.observe(q)); return () => io.disconnect(); }, [coaches, plans, dias.length]);

  return (
    <section className="mk" ref={raiz} data-entro={entro} data-ritmo={ritmo} style={{ '--vel': RITMO[ritmo].vel }}>
      <header className="mk-cab" data-ve={cab.ve} data-tono={cab.tono} data-solo={solo}>
        <nav aria-label="Secciones"><button type="button" className="mk-logo" onClick={() => rollo.current.scrollTo({ top: 0, behavior: quieto ? 'auto' : 'smooth' })} aria-label="Alma, ir al inicio">alma</button><button type="button" onClick={() => irA('.mk-horario')}>Horarios</button><button type="button" onClick={() => setVentana('precios')}>Precios</button><button type="button" onClick={() => irA('.mk-estudio')}>El estudio</button></nav>
        <div><button type="button" onClick={() => alApp()}>Mis clases</button><button type="button" className="mk-boton" onClick={() => escoge(proxima)}>Reservar</button></div>
      </header>

      <div className="mk-rollo" ref={rollo} tabIndex={-1}>
        <h1 className="as-oculto">Alma, pilates a tu ritmo en Puebla</h1>
        <div className="mk-escena" ref={escena} data-tono="video">
          <div className="mk-fija">
            <video ref={video} key={nombre} className="mk-video" src={`/alma/marca/${nombre}.mp4`} poster={`/alma/marca/${nombre}.webp`} aria-label={HERO.alt} muted loop playsInline autoPlay={!quieto} preload="auto" />
            <i className="mk-luz" />
            <div className="mk-caja" ref={caja} />
            <canvas ref={lienzo} className="mk-lienzo" aria-hidden="true" />
            <Sello onClick={() => escoge(todas.find((c) => c.titulo === 'Reformer Basics' && c.lugares > 0 && c.estado === 'libre'))} />
            <div className="mk-dicho">
              <p>Pilates<br />a tu ritmo.</p>
              {proxima && <button type="button" className="mk-prox" onClick={() => escoge(proxima)}><span><small>Próxima clase con lugar</small><b>{proxima.dia}, {proxima.hora} {proxima.sufijo}</b></span><i aria-hidden="true">+</i></button>}
            </div>
          </div>
        </div>

        {/* la pregunta, y la sala que la contesta */}
        <div className="mk-pregunta" data-tono="color"><h2>¿Cómo te quieres mover hoy?</h2></div>
        <div data-tono="color"><SalaRitmo ritmo={ritmo} alCambiar={cambia} vertical={vertical} quieto={quieto} clases={delRitmo} clase={clase} alEscoger={(c) => { setElegida(c.id); setLugar(null); setAviso(null); }} lugar={lugar} alLugar={(n) => { setLugar(n); tope(0.5); }} alApartar={aparta} enviando={enviando} aviso={aviso} /></div>

        {/* horarios */}
        <div className="mk-horario" data-tono="papel">
          <div className="mk-horario-cab"><h2>Horarios</h2>
            <div className="mk-filtro" role="group" aria-label="Filtrar por ritmo"><button type="button" aria-pressed={filtro === 'todas'} onClick={() => setFiltro('todas')}>Todas</button>{RITMOS.map((r) => <button key={r.id} type="button" data-ritmo={r.id} aria-pressed={filtro === r.id} onClick={() => { cambia(r.id); }}><Onda r={r} w={30} h={16} grueso={2.6} />{r.nombre}</button>)}</div></div>
          <div className="mk-dias" role="group" aria-label="Día">{dias.map((d) => <button key={d.fecha} type="button" aria-pressed={d === hoy} onClick={() => setDia(d.fecha)}><span>{d.i === 0 ? 'Hoy' : d.dia}</span><b>{d.num}</b></button>)}</div>
          <ul className="mk-lista" key={`${hoy?.fecha}${filtro}`}>
            {lista.map((c, i) => { const r = ritmoDe(c.titulo); return (
              <li key={c.id} style={{ '--i': i }} data-ritmo={r.id}><b>{c.hora} <small>{c.sufijo}</small></b><i><Onda r={r} w={34} h={18} grueso={3} /></i><span><strong>{r.nombre}</strong><small>{c.titulo} con {c.coach}</small></span><em>{lugaresTexto(c)}</em><button type="button" onClick={() => (['mia', 'espera', 'oferta'].includes(c.estado) ? alApp(c) : escoge(c))}>{['mia', 'espera', 'oferta'].includes(c.estado) ? 'Verla' : c.lugares === 0 ? 'Formarme' : 'Escoger lugar'}</button></li>); })}
            {lista.length === 0 && <li className="mk-nada"><span>{hoy ? `Ese día no hay clases de ${filtro}.` : 'Cargando las clases…'}</span>{hoy && <button type="button" onClick={() => setFiltro('todas')}>Ver todas</button>}</li>}
          </ul>
        </div>

        {/* el estudio */}
        <div className="mk-estudio" data-tono="color">
          <figure><img src="/alma/revista/e-8769163-2600.webp" srcSet="/alma/revista/e-8769163-1200.webp 1200w, /alma/revista/e-8769163-2600.webp 2600w" sizes="(max-width: 800px) 100vw, 50vw" alt="Tres alumnas en el reformer con los brazos arriba" loading="lazy" decoding="async" draggable={false} /></figure>
          <div className="mk-estudio-txt"><h2 className="mk-ve">El estudio</h2><p className="mk-ve">Somos diez por clase. Tu coach te ve, te corrige y te cambia el resorte antes de que se lo pidas.</p>
            <ul>{PREGUNTAS.map(([q, a], i) => <li key={q} data-abierta={abierta === i}><button type="button" aria-expanded={abierta === i} onClick={() => setAbierta(abierta === i ? -1 : i)}>{q}<i aria-hidden="true">+</i></button><div><p>{a}</p></div></li>)}</ul>
          </div>
        </div>

        {/* las coaches */}
        {gente.length > 0 && <div className="mk-gente" data-tono="papel"><h2 className="mk-ve">Quién te mueve</h2>
          <ul>{gente.map((c, i) => { const r = c.sig ? ritmoDe(c.sig.titulo) : RITMOS[i % 3]; return <li key={c.full_name} data-ritmo={r.id}><button type="button" disabled={!c.sig} onClick={() => escoge(c.sig)}><svg viewBox="0 0 200 200" aria-hidden="true"><path d={orilla(8 + i * 4, i === 0 ? 9 : 5, i === 0 ? 88 : 93)} /><text x="100" y="138" textAnchor="middle">{c.n[0].toLowerCase()}</text></svg><strong>{c.n}</strong><small>{c.sig ? <>{r.nombre}, {c.sig.dia.toLowerCase()} {c.sig.hora} {c.sig.sufijo}</> : 'Sin clases esta semana'}</small></button></li>; })}</ul>
        </div>}

        {/* cierre: la marca, y estampas que se despegan */}
        <footer className="mk-pie" data-tono="color">
          <div className="mk-pie-arriba"><h2 className="mk-ve">Cada clase te deja una estampa</h2><p className="mk-ve">La app cuenta tus clases y te las va dando. Despégalas y ponlas donde quieras.</p><div className="mk-ve"><button type="button" className="mk-boton" onClick={() => escoge(proxima)}>Apartar mi lugar</button><button type="button" className="mk-boton fino" onClick={() => setVentana('precios')}>Ver precios</button></div></div>
          <div className="mk-mesa">{ESTAMPAS.map(({ t, ...q }) => <Estampa key={t} {...q}>{t}</Estampa>)}<AlmaViva quieto={quieto} /></div>
          <div className="mk-pie-abajo"><span>Studio Alma, Puebla. Demostración con datos de ejemplo.</span><a href="https://kaizenstudiomx.com" target="_blank" rel="noreferrer">Developed by <KaizenWordmark height={11} /></a></div>
        </footer>
      </div>

      {proxima && <button type="button" className="mk-pronto" data-ve={!cab.ve && cab.tono === 'papel' && !boleto && !ventana} data-ritmo={ritmoDe(proxima.titulo).id} onClick={() => escoge(proxima)}><Onda r={ritmoDe(proxima.titulo)} w={34} h={18} grueso={3} /><span><small>Empieza {cuandoTexto(proxima.inicio, ahora)}</small><b>{proxima.titulo}</b></span></button>}

      {ventana === 'precios' && plan && (
        <Ventana titulo="Precios" alCerrar={cierraVentana}>
          <h2>Precios</h2><p>Todos los ritmos cuestan lo mismo. ¿Cuántas veces a la semana vienes?</p>
          <div className="mk-veces" role="radiogroup" aria-label="Veces a la semana">{[1, 2, 3, 4, 5].map((v) => <button key={v} type="button" role="radio" aria-checked={veces === v} onClick={() => { setVeces(v); campana(v); }}>{v}</button>)}</div>
          <ul className="mk-carta"><li><span>Tu primera clase</span><b>${PRIMERA}</b></li>{carta.map((p) => <li key={p.name} data-es={p === plan}><span>{p.title}<small>{p.unlimited ? 'Sin límite de clases' : `${p.classes} clases al mes`}{p === plan && p.amount ? `. Te sale en $${Math.round(p.amount / alMes)} cada una` : ''}</small></span><b>{p.price}</b></li>)}</ul>
          <button type="button" className="mk-boton" onClick={() => alApp()}>Comprar {plan.title} en la app</button>
        </Ventana>
      )}
      {boleto && <Boleto b={boleto} qr={user?.id} alCerrar={cierraBoleto} alApp={alApp} />}
    </section>
  );
}
