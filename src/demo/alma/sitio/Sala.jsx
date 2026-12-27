import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '../../../context/AuthContext';
import { cuandoTexto, descargarIcs } from '../datos';
import { crearCuadros } from './cuadros';
import { apartaTexto, lugaresTexto, useClases, useSinMovimiento, useTipos } from './usos';
import { campana, tope } from './sonido';
import { Carga } from './comun';
import { LETRAS } from './logo';
import { KaizenWordmark } from '../../kaizen/marca';
import './sala.css';

// J · LA SALA DEL SOL — un cuarto verde con un sol enorme, todo hecho en 3D (Blender).
// Entrada: video 3D que se repite. Al bajar, la MISMA cámara sigue de corrido: el reformer se
// abre en el aire, se explica pieza por pieza, se vuelve a armar, se ven sus resortes de cerca
// y la cámara sube hasta ver la sala desde arriba. Ahí escoges tu clase y TU reformer.
// Lo de Be Fit: próxima clase con cuenta regresiva, horario con lista de espera, boleto con QR
// y calendario, insignias (en 3D) y el plan según las veces que vienes.
// Cuadros y video: scripts/alma/sala/ (cómo se hacen: CLAUDE.md, propuesta J).

const KADE = (n) => ({ src: `/modelos/kade/${n}-1200.webp`, srcSet: `/modelos/kade/${n}-1200.webp 1200w, /modelos/kade/${n}-2400.webp 2400w` });   // Unsplash, licencia libre
const PEXELS = (n) => ({ src: `/alma/revista/e-${n}-1200.webp`, srcSet: `/alma/revista/e-${n}-1200.webp 1200w, /alma/revista/e-${n}-2600.webp 2600w` });   // Pexels, licencia libre
const CLASES = [
  { tipo: 'Reformer Basics', foto: PEXELS('8769177'), fx: '66%', alt: 'Alumna de perfil con un aro entre las manos' },
  { tipo: 'Reformer Flow', foto: { src: '/alma/revista/f-8769173.webp' }, fx: '47%', alt: 'Alumna de pie sobre el reformer, estirada de lado' },
  { tipo: 'Barre', foto: { src: '/alma/sala/barra-h.webp' }, fx: '34%', alt: 'Barra de madera en la sala, frente al sol' },
  { tipo: 'Stretch & Restore', foto: { src: '/alma/revista/f-8769168.webp' }, fx: '58%', alt: 'Alumna acostada con las piernas en las correas' },
  { tipo: 'Power Reformer', foto: PEXELS('8769163'), fx: '78%', alt: 'Tres alumnas en el reformer con los brazos arriba' },
];
const NOMBRES = CLASES.map((c) => c.tipo); const FOTO_DE = Object.fromEntries(CLASES.map((c) => [c.tipo, c]));
const PIEZAS = [
  { id: 'carro', nombre: 'El carro', texto: 'Aquí te acuestas. Corre sobre rieles y tú lo mueves con piernas o brazos.' },
  { id: 'barra', nombre: 'La barra', texto: 'Donde apoyas los pies para empujar. Se sube o se baja según tu estatura.' },
  { id: 'correas', nombre: 'Las correas', texto: 'Para jalar con las manos o trabajar con los pies en el aire.' },
  { id: 'resortes', nombre: 'Los resortes', texto: 'Jalan el carro de regreso. Son el peso de tu clase.' },
];
const INSIGNIAS = [
  ['Primer paso', 'Tomaste tu primera clase.'], ['Fuego continuo', 'Tres clases en una sola semana.'],
  ['Constancia', 'Diez clases tomadas.'], ['Explora', 'Clase con tres coaches distintas.'],
];
// scroll (0..1) → película (0..1): despacio donde hay que leer
const RITMO = [[0, 0], [0.045, 0.05], [0.17, 0.27], [0.55, 0.5], [0.64, 0.64], [0.7, 0.735], [0.78, 0.8], [0.9, 1], [1, 1]];
const aPelicula = (p) => { for (let i = 1; i < RITMO.length; i += 1) if (p <= RITMO[i][0]) { const [a, x] = RITMO[i - 1]; const [b, y] = RITMO[i]; return x + ((p - a) / (b - a)) * (y - x); } return 1; };
const MOMENTO = (p) => (p < 0.035 ? 'entrada' : p < 0.165 ? 'abre' : p < 0.55 ? 'piezas' : p < 0.655 ? 'cierra' : p < 0.78 ? 'resortes' : p < 0.895 ? 'sube' : 'lugar');
const EN_LUGAR = 0.95;

const limita = (v) => Math.max(0, Math.min(1, v));
const esReformer = (c) => /reformer/i.test(c?.titulo || '');
const Boton = ({ className = '', ...p }) => <button type="button" className={`sl-boton ${className}`} {...p} />;
const Foto = ({ f, sizes = '100vw', ...p }) => <img {...f} sizes={f.srcSet ? sizes : undefined} draggable={false} loading="lazy" decoding="async" {...p} />;

/** Las letras del logotipo, como título. */
const Alma = (p) => <svg viewBox="190 1195 1700 415" fill="currentColor" aria-hidden="true" {...p}><g transform="translate(0,1755) scale(.1,-.1)">{LETRAS.slice(0, 3).map((d, i) => <path key={i} d={d} style={{ '--i': i }} />)}</g></svg>;

function useLetra() {
  const [lista, setLista] = useState(false);
  useEffect(() => {
    if (!document.getElementById('sl-letra')) { const l = document.createElement('link'); l.id = 'sl-letra'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Forum&family=Manrope:wght@400..700&display=swap'; document.head.appendChild(l); }
    let vivo = true; const fin = () => vivo && setLista(true); const corte = setTimeout(fin, 3500); document.fonts.load('400 60px "Forum"').then(fin).catch(fin); return () => { vivo = false; clearTimeout(corte); };
  }, []);
  return lista;
}
function useVertical() {
  const q = '(max-aspect-ratio: 4/5)'; const [v, setV] = useState(() => window.matchMedia(q).matches);
  useEffect(() => { const m = window.matchMedia(q); const f = () => setV(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []); return v;
}
function useAhora(ms = 20000) { const [t, setT] = useState(() => Date.now()); useEffect(() => { const i = setInterval(() => setT(Date.now()), ms); return () => clearInterval(i); }, [ms]); return t; }

/** Qué lugares están ocupados: tantos como diga la base; cuáles, siempre los mismos para esa clase. */
function ocupados(c) {
  if (!c) return new Set(); const cupo = Math.min(10, c.cupo); let s = [...String(c.id)].reduce((a, x) => (a * 31 + x.charCodeAt(0)) >>> 0, 7); const todos = Array.from({ length: 10 }, (_, i) => i);
  for (let i = 9; i > 0; i -= 1) { s = (s * 1103515245 + 12345) >>> 0; const j = (s >>> 8) % (i + 1); [todos[i], todos[j]] = [todos[j], todos[i]]; }
  return new Set(todos.slice(0, 10 - Math.min(cupo, c.lugares)));
}

/** Una insignia que gira: media vuelta renderizada (las dos caras son iguales). */
function Medalla({ n, quieto }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current; const ctx = el.getContext('2d'); let c = 0; let ve = false; let ang = n * 3; let vel = 0.09; let puesto = -1; let antes = 0; let imgs = null;
    const carga = () => { imgs = Array.from({ length: 24 }, (_, i) => { const m = new Image(); m.src = `/alma/sala/m/${n}-${String(i).padStart(2, '0')}.webp`; return m; }); };
    const corre = (t) => {
      const dt = Math.min(50, t - antes) / 16.7; antes = t; vel += (((quieto ? 0 : 0.09)) - vel) * 0.03 * dt; ang = (ang + vel * dt + 240) % 24; const i = quieto ? 2 : Math.floor(ang); const m = imgs[i];
      if (i !== puesto && m.complete && m.naturalWidth) { ctx.clearRect(0, 0, el.width, el.height); ctx.drawImage(m, 0, 0, el.width, el.height); puesto = i; } if (ve) c = requestAnimationFrame(corre);
    };
    const io = new IntersectionObserver(([q]) => { ve = q.isIntersecting; cancelAnimationFrame(c); if (ve) { if (!imgs) carga(); antes = performance.now(); c = requestAnimationFrame(corre); } }, { rootMargin: '200px' }); io.observe(el);
    let x = null; const baja = (e) => { x = e.clientX; el.setPointerCapture(e.pointerId); }; const mueve = (e) => { if (x === null) { if (e.pointerType === 'mouse') vel = Math.max(-0.9, Math.min(0.9, vel + e.movementX * 0.012)); return; } vel = Math.max(-1.6, Math.min(1.6, (e.clientX - x) * 0.09)); x = e.clientX; }; const suelta = () => { x = null; };
    el.addEventListener('pointerdown', baja); el.addEventListener('pointermove', mueve); el.addEventListener('pointerup', suelta); el.addEventListener('pointercancel', suelta);
    return () => { cancelAnimationFrame(c); io.disconnect(); el.removeEventListener('pointerdown', baja); el.removeEventListener('pointermove', mueve); el.removeEventListener('pointerup', suelta); el.removeEventListener('pointercancel', suelta); };
  }, [n, quieto]);
  return <canvas ref={ref} width="480" height="480" aria-hidden="true" />;
}

/** El boleto: se ladea con el cursor y se voltea para enseñar el QR (el mismo que lee el mostrador). */
function Boleto({ b, qr, alCerrar, alApp }) {
  const [reverso, setReverso] = useState(false); const ref = useRef(null); const c = b.clase; const f = FOTO_DE[c.titulo] || CLASES[0];
  useEffect(() => { const t = (e) => e.key === 'Escape' && alCerrar(); window.addEventListener('keydown', t); ref.current?.focus(); return () => window.removeEventListener('keydown', t); }, [alCerrar]);
  const mueve = (e) => { if (e.pointerType !== 'mouse') return; const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -10}deg`); e.currentTarget.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 14}deg`); };
  const lugar = b.espera ? 'En lista de espera' : `${esReformer(c) ? 'Reformer' : 'Lugar'} ${b.n + 1}`;
  return (
    <div className="sl-velo" role="dialog" aria-modal="true" aria-label="Tu boleto" onClick={(e) => e.target === e.currentTarget && alCerrar()}>
      <div className="sl-entrega" ref={ref} tabIndex={-1}>
        <h2>{b.espera ? 'Ya estás formada' : 'Tu lugar es tuyo'}</h2>
        <button type="button" className="sl-boleto" data-reverso={reverso} onClick={() => setReverso((v) => !v)} onPointerMove={mueve} onPointerLeave={(e) => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg'); }} aria-label={reverso ? 'Ver el frente del boleto' : 'Ver el QR del boleto'}>
          <span className="sl-cara">
            <span className="sl-boleto-foto"><Foto f={f.foto} alt="" sizes="400px" loading="eager" style={{ objectPosition: `${f.fx} 40%` }} /><Alma /></span>
            <span className="sl-boleto-txt"><strong>{c.titulo}</strong><span><small>Cuándo</small><b>{c.dia}, {c.hora} {c.sufijo}</b></span><span><small>Coach</small><b>{c.coach}</b></span><span><small>{b.espera ? 'Estado' : 'Tu lugar'}</small><b>{lugar}</b></span></span>
          </span>
          <span className="sl-cara sl-atras"><span className="sl-qr"><QRCodeSVG value={qr || 'alma'} size={190} fgColor="#222a16" bgColor="transparent" level="M" /></span><strong>{b.espera ? 'Te avisamos en la app' : 'Enséñalo en recepción'}</strong><span>{b.espera ? 'Si se libera un lugar, es tuyo automáticamente.' : 'Llega 10 minutos antes, con calcetines antiderrapantes.'}</span></span>
        </button>
        <div className="sl-entrega-botones">
          <Boton onClick={() => setReverso((v) => !v)}>{reverso ? 'Ver el frente' : 'Ver mi QR'}</Boton>
          {!b.espera && <Boton className="fino" onClick={() => descargarIcs({ titulo: `${c.titulo} en Studio Alma`, inicio: c.inicio, lugar: 'Studio Alma', notas: `Con ${c.coach}. ${lugar}.` })}>Guardar en mi calendario</Boton>}
          <Boton className="fino" onClick={() => alApp(c)}>Verla en la app</Boton>
        </div>
        <button type="button" className="sl-cerrar" onClick={alCerrar}>Seguir viendo el sitio</button>
      </div>
    </div>
  );
}

export default function Sala({ alApp }) {
  const rollo = useRef(null); const escena = useRef(null); const lienzo = useRef(null); const video = useRef(null); const guia = useRef(null); const peli = useRef(null);
  const quieto = useSinMovimiento(); const letra = useLetra(); const vertical = useVertical(); const ahora = useAhora();
  const { coaches, plans, user, bookClass, classesRemaining, planExpiresAt } = useAuth(); const tipos = useTipos(NOMBRES); const semana = useClases(7);
  const [carga, setCarga] = useState(0); const [listo, setListo] = useState(false); const real = useRef({ cuadros: 0, video: 0 });
  const [momento, setMomento] = useState('entrada'); const [pieza, setPieza] = useState(0); const [cab, setCab] = useState({ ve: true, claro: false, tapa: false }); const [enEscena, setEnEscena] = useState(true);
  const [dia, setDia] = useState(null); const [elegida, setElegida] = useState(null); const [lugar, setLugar] = useState(null); const [sitios, setSitios] = useState(null);
  const [enviando, setEnviando] = useState(false); const [aviso, setAviso] = useState(null); const [boleto, setBoleto] = useState(null);
  const [abierta, setAbierta] = useState(0); const [veces, setVeces] = useState(2);

  // ── la película ──
  useEffect(() => {
    real.current.cuadros = 0; const p = crearCuadros(lienzo.current, `/alma/sala/${vertical ? 'v' : 'h'}`, { alCargar: (v) => { real.current.cuadros = v; } }); peli.current = p; return () => { p.cierra(); peli.current = null; };
  }, [vertical]);
  useEffect(() => { let c = 0; const t0 = performance.now(); const corre = (t) => { const v = t - t0 > 9000 ? 1 : Math.min((t - t0) / (quieto ? 150 : 1100), 0.08 + real.current.cuadros * 0.72 + (letra ? 0.2 : 0)); setCarga((q) => Math.max(q, Math.min(1, v))); if (v < 1) c = requestAnimationFrame(corre); else { setListo(true); rollo.current?.focus({ preventScroll: true }); } }; c = requestAnimationFrame(corre); return () => cancelAnimationFrame(c); }, [letra, quieto]);

  // UN ciclo: lee el scroll, pinta el cuadro y mueve la guía de la pieza
  useEffect(() => {
    const el = rollo.current; let c = 0; let antes = performance.now(); let p = null; let y = el.scrollTop; let ve = true; let m0 = ''; let z0 = -1; let dentro0 = true; let n = 0;
    const corre = (t) => {
      const dt = Math.min(60, t - antes); antes = t; const alto = el.clientHeight; const r = escena.current.getBoundingClientRect(); const arriba = el.getBoundingClientRect().top; const meta = limita((arriba - r.top) / Math.max(1, r.height - alto));
      p = p === null || quieto ? meta : p + (meta - p) * (1 - Math.exp(-dt / 110)); if (Math.abs(meta - p) < 0.00002) p = meta;
      const dentro = r.bottom > arriba + 2; if (dentro) peli.current?.pinta(aPelicula(p));
      if (dentro !== dentro0) { dentro0 = dentro; setEnEscena(dentro); }
      const m = MOMENTO(p); if (m !== m0) { if (m === 'lugar' && m0) tope(0.6); m0 = m; setMomento(m); escena.current.dataset.momento = m; }
      const v = video.current; if (v) { const fuera = p > 0.03 || !dentro; if (fuera && !v.paused) v.pause(); else if (!fuera && v.paused && !quieto) v.play().catch(() => {}); }
      if (m === 'piezas') { const z = Math.min(3, Math.floor((p - 0.165) / (0.385 / 4))); if (z !== z0) { z0 = z; setPieza(z); campana(z); } const q = peli.current?.punto(PIEZAS[z].id); if (q && guia.current) { guia.current.style.setProperty('--x', `${q[0].toFixed(1)}px`); guia.current.style.setProperty('--y', `${q[1].toFixed(1)}px`); } }
      n += 1; if (n % 8 === 0) {
        const s = el.scrollTop; if (Math.abs(s - y) > 5 || s < 40) { ve = s < y || s < 40; y = s; } let claro = false; el.querySelectorAll('[data-tono]').forEach((b) => { const q = b.getBoundingClientRect(); if (q.top <= arriba + 40 && q.bottom > arriba + 40) claro = b.dataset.tono === 'claro'; }); const tapa = [...el.querySelectorAll('[data-tapa]')].some((b) => { const q = b.getBoundingClientRect(); return q.top < arriba + alto * 0.85 && q.bottom > arriba + alto * 0.8; });
        setCab((o) => (o.ve === ve && o.claro === claro && o.tapa === tapa ? o : { ve, claro, tapa }));
      }
      c = requestAnimationFrame(corre);
    };
    c = requestAnimationFrame(corre); return () => cancelAnimationFrame(c);
  }, [quieto, vertical]);
  // los diez lugares siguen al tamaño de la pantalla
  useEffect(() => { const f = () => { const n = peli.current?.lugares() || null; setSitios((o) => (String(o) === String(n) ? o : n)); }; f(); const t = setInterval(f, 400); window.addEventListener('resize', f); return () => { clearInterval(t); window.removeEventListener('resize', f); }; }, [vertical]);
  useEffect(() => { const io = new IntersectionObserver((xs) => xs.forEach((q) => { if (q.isIntersecting) { q.target.classList.add('visto'); io.unobserve(q.target); } }), { root: rollo.current, threshold: 0.18 }); rollo.current.querySelectorAll('.sl-ve:not(.visto)').forEach((q) => io.observe(q)); return () => io.disconnect(); }, [coaches, plans]);
  // adentro no estorba nada: la barra de KaiZen y el cambiador se van al bajar y vuelven al subir o al acercar el cursor a la orilla
  const [orilla, setOrilla] = useState(false); const solo = listo && (!cab.ve || momento === 'lugar') && !orilla;
  useEffect(() => { const f = (e) => { if (e.pointerType === 'mouse') setOrilla(e.clientY < 60); }; window.addEventListener('pointermove', f, { passive: true }); return () => window.removeEventListener('pointermove', f); }, []);
  useEffect(() => { document.documentElement.classList.toggle('sl-solo', solo); return () => document.documentElement.classList.remove('sl-solo'); }, [solo]);

  const irA = useCallback((q) => { const el = rollo.current; const b = el.querySelector(q); if (b) el.scrollTo({ top: b.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop, behavior: quieto ? 'auto' : 'smooth' }); }, [quieto]);
  const irAEscena = useCallback((p, salto) => { const el = rollo.current; const e = escena.current; const top = e.offsetTop + (e.offsetHeight - el.clientHeight) * p; el.scrollTo({ top, behavior: quieto || salto ? 'auto' : 'smooth' }); }, [quieto]);

  // ── las clases ──
  const dias = useMemo(() => semana.map((d) => ({ ...d, clases: d.clases.filter((c) => c.estado !== 'paso') })).filter((d) => d.clases.length), [semana]);
  const proxima = useMemo(() => dias.flatMap((d) => d.clases).find((c) => c.lugares > 0 && c.estado !== 'mia'), [dias]);
  const clase = useMemo(() => dias.flatMap((d) => d.clases).find((c) => c.id === elegida) || proxima, [dias, elegida, proxima]); const hoy = dias.find((d) => d.fecha === (dia || clase?.fecha)) || dias[0];
  const llenos = useMemo(() => ocupados(clase), [clase]); const llena = clase?.lugares === 0; const palabra = esReformer(clase) ? 'reformer' : 'lugar'; const libre = lugar !== null && !llenos.has(lugar);
  const escoge = (c, ir) => { setElegida(c.id); setDia(c.fecha); setLugar(null); setAviso(null); if (ir) irAEscena(EN_LUGAR, true); };
  // los números van como se leen: de izquierda a derecha y de arriba abajo
  const orden = useMemo(() => { if (!sitios) return []; const q = sitios.map(([x, y], i) => ({ x, y, i })); q.sort((a, b) => (Math.abs(a.y - b.y) > 14 ? a.y - b.y : a.x - b.x)); return q.map((s, n) => ({ ...s, n })); }, [sitios]);
  const metro = sitios ? Math.hypot(sitios[0][0] - sitios[7]?.[0], sitios[0][1] - sitios[7]?.[1]) / 2.85 : 0;

  const aparta = async () => {
    if (!clase || enviando || (!llena && !libre)) return; if (clase.estado !== 'libre' && clase.estado !== 'llena') { alApp(clase); return; }
    if (classesRemaining <= 0 || (planExpiresAt && new Date(planExpiresAt) < new Date())) { setAviso('Te faltan clases en tu paquete. Escoge un plan aquí abajo y vuelve.'); return; }
    setEnviando(true); setAviso(null); const foto = { ...clase }; const r = await bookClass(clase.cruda, llena); setEnviando(false);
    if (!r) { setAviso('No se pudo apartar. Inténtalo otra vez o ábrela en la app.'); return; }
    campana(2); setElegida(clase.id); setDia(clase.fecha); setBoleto({ clase: foto, n: lugar ?? 0, espera: r === 'waitlist' }); setLugar(null);
  };
  const cerrarBoleto = useCallback(() => setBoleto(null), []);

  const gente = useMemo(() => (coaches || []).filter((c) => c.full_name).slice(0, 4).map((c) => { const n = c.full_name.split(' ')[0]; return { ...c, n, sig: dias.flatMap((d) => d.clases).find((q) => q.coach === n) }; }), [coaches, dias]);
  const carta = useMemo(() => [...(plans || [])].sort((a, b) => a.amount - b.amount), [plans]); const alMes = veces * 4; const plan = carta.find((p) => p.unlimited || p.classes >= alMes) || carta[carta.length - 1];
  const pz = PIEZAS[pieza];

  return (
    <section className="sl" data-listo={listo}>
      <header className="sl-cab" data-portada={enEscena && momento === 'entrada'} data-ve={cab.ve && listo} data-claro={cab.claro && !enEscena}>
        <button type="button" onClick={() => rollo.current.scrollTo({ top: 0, behavior: quieto ? 'auto' : 'smooth' })} aria-label="Alma, ir al inicio"><Alma /></button>
        <nav aria-label="Secciones">{[['Horario', ''], ['Clases', '.sl-clases'], ['Estudio', '.sl-estudio'], ['Planes', '.sl-planes']].map(([t, q]) => <button key={t} type="button" onClick={() => (q ? irA(q) : irAEscena(EN_LUGAR, true))}>{t}</button>)}</nav>
        <Boton className="fino" onClick={() => alApp()}>Entrar a la app</Boton>
      </header>

      <div className="sl-rollo" ref={rollo} tabIndex={-1}>
        <h1 className="as-oculto">Studio Alma, pilates reformer en Puebla</h1>

        {/* 1 · LA ESCENA: una sola toma, de la entrada a escoger tu lugar */}
        <div className="sl-escena" ref={escena} data-tono="oscuro" data-momento="entrada">
          <div className="sl-fija">
            <img className="sl-lienzo" src={`/alma/sala/entrada-${vertical ? 'v' : 'h'}.webp`} alt="" />{/* respaldo: si la película no carga, nunca queda en negro */}
            <canvas ref={lienzo} className="sl-lienzo" />
            <video ref={video} key={vertical ? 'v' : 'h'} className="sl-lienzo sl-video" src={`/alma/sala/entrada-${vertical ? 'v' : 'h'}.mp4`} poster={`/alma/sala/entrada-${vertical ? 'v' : 'h'}.webp`} muted loop playsInline autoPlay={!quieto} preload="auto" />
            <i className="sl-grano" />

            <div className="sl-m sl-m-entrada">
              <Alma className="sl-gigante" />
              <div className="sl-abajo"><p>Pilates reformer en Puebla.<br />Diez lugares por clase.</p><div><Boton onClick={() => irAEscena(EN_LUGAR, true)}>Apartar mi lugar</Boton><Boton className="fino" onClick={() => irAEscena(0.2)}>Ver cómo funciona</Boton></div></div>
            </div>

            <div className="sl-m sl-m-piezas" ref={guia}>
              <i className="sl-punto" />
              <div className="sl-pieza" key={pieza}><h2>{pz.nombre}</h2><p>{pz.texto}</p></div>
              <div className="sl-pasos" role="group" aria-label="Piezas del reformer">{PIEZAS.map((q, i) => <button key={q.id} type="button" aria-current={i === pieza} onClick={() => irAEscena(0.165 + 0.0963 * (i + 0.5))}>{q.nombre}</button>)}</div>
            </div>

            <div className="sl-m sl-m-resortes"><div className="sl-pieza"><h2>Tú decides cuánto pesa</h2><p>Con más resortes, empujas. Con menos, te sostienes tú. Tu coach los cambia contigo en cada ejercicio.</p></div></div>

            <div className="sl-m sl-m-lugar" aria-hidden={momento !== 'lugar'}>
              {orden.map((s) => {
                const lleno = llenos.has(s.n); const largo = 2.55 * metro; const ancho = 0.98 * metro; const [w, h] = vertical ? [largo, ancho] : [ancho, largo];
                return <button key={s.n} type="button" className="sl-sitio" tabIndex={momento === 'lugar' ? 0 : -1} disabled={lleno} aria-pressed={lugar === s.n} aria-label={`${palabra} ${s.n + 1}${lleno ? ', ocupado' : ''}`} onClick={() => { setLugar(s.n); tope(0.5); }} style={{ left: s.x, top: s.y, width: w, height: h }}><b>{s.n + 1}</b></button>;
              })}
              <div className="sl-panel">
                <h2>Escoge tu {palabra}</h2>
                {!clase && <p>Cargando las clases de la semana…</p>}
                {clase && <>
                  <div className="sl-dias" role="group" aria-label="Día">{dias.map((d) => <button key={d.fecha} type="button" aria-pressed={d === hoy} onClick={() => { setDia(d.fecha); escoge(d.clases.find((c) => c.lugares > 0) || d.clases[0]); }}><small>{d.i === 0 ? 'Hoy' : d.dia}</small><b>{d.num}</b></button>)}</div>
                  <ul className="sl-lista">{hoy?.clases.map((c) => <li key={c.id}><button type="button" aria-pressed={c.id === clase.id} onClick={() => escoge(c)}><b>{c.hora} <em>{c.sufijo}</em></b><span><strong>{c.titulo}</strong><small>{c.coach}. {lugaresTexto(c)}</small></span></button></li>)}</ul>
                  <div className="sl-accion">
                    <Boton disabled={enviando || (clase.estado === 'libre' && !libre)} onClick={aparta}>{enviando ? 'Apartando…' : clase.estado === 'mia' ? 'Ya la tienes, verla en la app' : clase.estado === 'espera' ? 'Ya estás formada, verla en la app' : clase.estado === 'oferta' ? 'Se liberó tu lugar, verlo en la app' : llena ? 'Formarme en la lista de espera' : libre ? `Apartar el ${palabra} ${lugar + 1}` : `Toca un ${palabra} libre`}</Boton>
                    {aviso && <p role="alert">{aviso}</p>}
                  </div>
                </>}
              </div>
            </div>
          </div>
        </div>

        {/* 2 · LAS CLASES, en fotos que se abren */}
        <div className="sl-clases" data-tono="oscuro">
          <h2 className="sl-ve">Cinco maneras de moverte</h2>
          <div className="sl-paneles">
            {CLASES.map((q, i) => {
              const t = tipos[i];
              return (
                <article key={q.tipo} data-abierta={abierta === i} style={{ '--fx': q.fx }} onPointerEnter={(e) => e.pointerType === 'mouse' && setAbierta(i)}>
                  <Foto f={q.foto} alt={q.alt} sizes="(max-width: 800px) 100vw, 62vw" />
                  <button type="button" className="sl-abre" aria-expanded={abierta === i} onClick={() => setAbierta(i)}><span>{q.tipo}</span></button>
                  <div className="sl-detalle"><h3>{q.tipo}</h3><p>{t.texto}</p>
                    <div className="sl-fechas">{t.clases.map((c) => <button key={c.id} type="button" tabIndex={abierta === i || vertical ? 0 : -1} onClick={() => escoge(c, true)} aria-label={`${apartaTexto(c)}: ${c.dia} ${c.hora}`}><small>{c.dia}</small><b>{c.hora} <em>{c.sufijo}</em></b><small>{c.lugares === 0 ? 'Lista de espera' : lugaresTexto(c)}</small></button>)}{t.clases.length === 0 && <p>Esta semana no hay fecha.</p>}</div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* 3 · EL ESTUDIO, en retratos */}
        <div className="sl-estudio" data-tono="claro">
          <figure className="sl-retrato uno sl-ve"><Foto f={KADE('zuri-1')} alt="Retrato de una mujer con los ojos cerrados" sizes="(max-width: 800px) 100vw, 46vw" /></figure>
          <div className="sl-dicho"><h2 className="sl-ve">Cincuenta minutos sin pensar en nada más</h2><p className="sl-ve">Somos diez por clase, así que tu coach te ve, te corrige y te cambia el resorte antes de que se lo pidas.</p></div>
          <figure className="sl-retrato dos sl-ve"><Foto f={{ src: '/alma/revista/f-8769171.webp' }} alt="Una coach corrige la postura de su alumna" /></figure>
          <figure className="sl-retrato tres sl-ve"><Foto f={KADE('camila-1')} alt="Retrato de una mujer con el pelo mojado" sizes="(max-width: 800px) 60vw, 28vw" /></figure>
          {gente.length > 0 && <ul className="sl-coaches">{gente.map((c) => <li key={c.full_name} className="sl-ve"><button type="button" disabled={!c.sig} onClick={() => c.sig && escoge(c.sig, true)}>{c.avatar_url || c.n === 'Renata' ? <img src={c.avatar_url || '/alma/estudio/coach.webp'} alt="" loading="lazy" /> : <i>{c.n[0]}</i>}<span><strong>{c.n}</strong><small>{c.sig ? <>Da {c.sig.titulo}, {c.sig.dia.toLowerCase()} a las {c.sig.hora} {c.sig.sufijo}</> : 'Sin clases esta semana'}</small></span></button></li>)}</ul>}
        </div>

        {/* 4 · INSIGNIAS */}
        <div className="sl-insignias" data-tono="oscuro" data-tapa>
          <h2 className="sl-ve">Cada clase se queda contigo</h2><p className="sl-ve">La app cuenta tus clases, lleva tu meta del mes y te da una insignia cuando la ganas.</p>
          <ul>{INSIGNIAS.map(([t, d], i) => <li key={t} className="sl-ve" style={{ '--i': i }}><Medalla n={i} quieto={quieto} /><h3>{t}</h3><p>{d}</p></li>)}</ul>
        </div>

        {/* 5 · PLANES: dices cuántas veces vienes y sale el tuyo */}
        {plan && (
          <div className="sl-planes" data-tono="claro" data-tapa>
            <div className="sl-planes-pregunta"><h2 className="sl-ve">¿Cuántas veces a la semana vienes?</h2>
              <div className="sl-veces" role="radiogroup" aria-label="Veces a la semana">{[1, 2, 3, 4, 5].map((v) => <button key={v} type="button" role="radio" aria-checked={veces === v} onClick={() => { setVeces(v); campana(v); }}>{v}</button>)}</div>
            </div>
            <div className="sl-plan" key={plan.name}><p>Te conviene</p><h3>{plan.title}</h3><b>{plan.price}<small> al mes</small></b><p>{plan.amount ? `Te sale en $${Math.round(plan.amount / alMes)} cada clase.` : plan.subtitle}</p><ul>{plan.features?.map((f) => <li key={f}>{f}</li>)}</ul><Boton onClick={() => alApp()}>Comprarlo en la app</Boton></div>
            <ul className="sl-otros">{carta.map((p) => <li key={p.name} data-es={p === plan}><span>{p.title}</span><small>{p.unlimited ? 'Sin límite' : `${p.classes} clases`}</small><b>{p.price}</b></li>)}</ul>
          </div>
        )}

        {/* 6 · CIERRE */}
        <footer className="sl-pie" data-tono="oscuro" data-tapa>
          <img className="sl-lienzo" src={`/alma/sala/entrada-${vertical ? 'v' : 'h'}.webp`} alt="" loading="lazy" /><i className="sl-grano" />
          <div className="sl-pie-sol"><h2 className="sl-ve">Nos vemos en la sala</h2><Boton onClick={() => irAEscena(EN_LUGAR, true)}>Apartar mi lugar</Boton></div>
          <div className="sl-pie-abajo"><span>Studio Alma. Demostración con datos de ejemplo.</span><a href="https://kaizenstudiomx.com" target="_blank" rel="noreferrer">Developed by <KaizenWordmark height={11} /></a></div>
        </footer>
      </div>

      {/* la próxima clase, siempre a la mano (como el boleto de Be Fit) */}
      {proxima && <button type="button" className="sl-proxima" data-ve={listo && (!enEscena || (momento !== 'lugar' && momento !== 'entrada')) && !cab.tapa && !boleto} onClick={() => escoge(proxima, true)}><i /><span><small>Empieza {cuandoTexto(proxima.inicio, ahora)}</small><strong>{proxima.titulo}, {proxima.hora} {proxima.sufijo}</strong></span><b>{proxima.lugares === 1 ? 'Queda 1' : `Quedan ${proxima.lugares}`}</b></button>}
      {boleto && <Boleto b={boleto} qr={user?.id} alCerrar={cerrarBoleto} alApp={alApp} />}
      <Carga v={carga} />
    </section>
  );
}
