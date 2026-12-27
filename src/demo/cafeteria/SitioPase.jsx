import { flushSync } from 'react-dom';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { MODELOS, SELLOS, SUCURSALES, TERMOS, dinero, precioDe, sellosDe, termoDe, useBarista, yo } from './datos';
import { CodigoPase, Isotipo, TermoPlano, Wordmark } from './marca';
import { FirmaKaizen, usePantallaCompleta } from './comun';
import { Maximize2, Minimize2, Moon, Sun } from 'lucide-react';
import { larryPincel, vasoLarry } from './larryPincel';
import Unirse from './Unirse';
import Barras from './Barras';
import Preguntas from './Preguntas';
import './pase.css';


// ─────────────────────────────────────────────────────────────────────────────
// SITIO v5 «EL PASE» (15-dic-2026). Zahir rechazó el v3 («genérico») y sintió el
// v4 «Mundo» demasiado parecido a su referencia → estilo propio a partir de
// dontboardme.com (personaje = mancha plana + pincel, UN acento, condensada
// enorme, juego para entrar) y howtotalktowhitekidsaboutracism.com (libro de
// cartón que se abre: cada doble página es UNA ilustración que cruza el lomo,
// canto de colores, el libro se mece al pasar la hoja, flechas y puntitos).
// Solo inspiración. Letra: Tanker (la eligió Zahir). Larry: larryPincel.js,
// dibujado en código (nada de ilustración de IA). Orden: membresía → Larry → termos.
// ─────────────────────────────────────────────────────────────────────────────
const c01 = (x) => Math.min(1, Math.max(0, x));

const PARADA = '(max-width: 760px), (max-width: 1100px) and (max-aspect-ratio: 83/100)'; // celular o tableta parada (igual que en pase.css)
const QUIETO = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function Larry({ id, className = '', ...o }) {
  const hierve = !!o.hierve && !QUIETO; // el «hervor» de línea solo donde Larry es protagonista
  const svg = useMemo(() => larryPincel({ id, ...o, hierve }), [id, o.pose, o.ojos, o.vaso, o.bufanda, o.inclina, o.lana, o.acento, o.largo, hierve]); // eslint-disable-line react-hooks/exhaustive-deps
  // el SVG se mete UNA vez (y solo si cambia): si React lo reinserta, su animación de
  // entrada vuelve a empezar y Larry «se baja» solo al hacer scroll o cuando la simulación avanza
  const caja = useRef(null); const puesto = useRef('');
  useLayoutEffect(() => { if (caja.current && puesto.current !== svg) { caja.current.innerHTML = svg; puesto.current = svg; } }, [svg]);
  return <div ref={caja} className={`bp-larry ${className}`} />;
}

// avance de cada escena fija (--p 0..1) sin re-render de React
function useEscenas(rollo, alCambiar) {
  useEffect(() => {
    const r = rollo.current; if (!r) return undefined;
    let id = 0;
    const medir = () => {
      id = 0;
      r.querySelectorAll('[data-escena]').forEach((el) => {
        const largo = el.offsetHeight - r.clientHeight;
        const p = largo > 0 ? c01((r.scrollTop - el.offsetTop) / largo) : 0;
        el.style.setProperty('--p', p.toFixed(4));
        alCambiar(el.dataset.escena, p, el, r.scrollTop >= el.offsetTop - r.clientHeight / 2 && r.scrollTop <= el.offsetTop + largo + r.clientHeight / 2);
      });
    };
    const pedir = () => { if (!id) id = requestAnimationFrame(medir); };
    medir();
    r.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir);
    return () => { r.removeEventListener('scroll', pedir); window.removeEventListener('resize', pedir); cancelAnimationFrame(id); };
  }, [rollo, alCambiar]);
}

// ── la entrada: son las 6:59 y Larry no se quiere levantar ─────────────────
// duerme → (toque) remolonea «cinco minutitos más» → (toque) suena la alarma,
// 7:00, abre los ojos, le llega su café y sorbe → telón de crema que se abre.
const FRASES = {
  duerme: <>Toca a Larry <br />para despertarlo</>,
  remolonea: <>Mmm… cinco <br />minutitos más</>,
  suena: <>¡Ya son las 7! <br />Ya abrieron</>,
};
// Al salir, el telón se desvanece y ESTE Larry vuela (escala y se mueve) justo al lugar
// del Larry de la portada; al llegar se cambian sin que se note.
function Despierta({ alSalir, alEntrar, pose }) {
  const [fase, setFase] = useState('duerme'); // duerme → remolonea → suena → sale
  const reloj = useRef([]);
  const caja = useRef(null);
  useEffect(() => () => reloj.current.forEach(clearTimeout), []);
  const luego = (fn, ms) => { reloj.current.push(setTimeout(fn, ms)); };
  const salir = () => {
    if (fase === 'sale') return;
    setFase('sale');
    const w = caja.current; const svg = w?.querySelector('.bp-larry svg');
    const meta = document.querySelector('.bp-portada .bp-larry.heroe svg');
    const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!w || !svg || !meta || quieto) { alSalir(); luego(alEntrar, 600); return; }
    const C = svg.getBoundingClientRect();
    w.style.transition = 'none'; w.style.animation = 'none'; w.style.transform = 'none';
    const W = w.getBoundingClientRect(); const N = svg.getBoundingClientRect(); const H = meta.getBoundingClientRect();
    w.style.transformOrigin = `${N.left - W.left}px ${N.top - W.top}px`;
    const a = (R) => `translate(${R.left - N.left}px, ${R.top - N.top}px) scale(${R.width / N.width})`;
    w.style.transform = a(C);
    w.animate([{ transform: a(C) }, { transform: a(H) }], { duration: 1200, easing: 'cubic-bezier(.6, 0, .2, 1)', fill: 'forwards' });
    luego(alSalir, 350); // las letras de la portada empiezan a subir mientras Larry vuela
    luego(alEntrar, 1250);
  };
  const tocar = () => {
    if (fase === 'duerme') setFase('remolonea');
    else if (fase === 'remolonea') { setFase('suena'); luego(salir, 3200); }
  };
  const ojos = fase === 'duerme' ? 'dormido' : fase === 'remolonea' ? 'medio' : 'abiertos';
  return (
    <div className={`bp-entrada ${fase}`} onClick={tocar} role="button" tabIndex={0} onKeyDown={(ev) => { if (ev.key === 'Enter' || ev.key === ' ') tocar(); }} aria-label="Despierta a Larry para entrar">
      <p className="bp-entrada-hora"><span>{fase === 'suena' || fase === 'sale' ? '7' : '6'}</span><i>:</i><span>{fase === 'suena' || fase === 'sale' ? '00' : '59'}</span><small>am</small></p>
      <p className="bp-entrada-pide" key={fase}>{FRASES[fase] || FRASES.suena}</p>
      <div className="bp-entrada-larry" ref={caja}>
        <span className="bp-z" aria-hidden="true"><i>Z</i><i>z</i><i>z</i></span>
        <Larry id="ent" pose={pose} hierve ojos={ojos} vaso={fase === 'suena' || fase === 'sale'} />
      </div>
      {fase === 'remolonea' && <p className="bp-entrada-otra">Tócalo otra vez</p>}
      <button type="button" className="bp-entrada-saltar" onClick={(ev) => { ev.stopPropagation(); salir(); }}>Saltar</button>
      <p className="bp-entrada-pie">Barista Coffee Club, Puebla</p>
    </div>
  );
}

// ── el pase: libro de cartón ────────────────────────────────────────────────
// Cada doble página es UNA escena (Pliego) que cruza el lomo: se pinta dos
// veces, una en cada página, corrida media página; así Larry sigue de una
// página a la otra sin corte. Medidas en cqw del libro (ancho 100, alto 68.5).
const PAGINAS = [
  { color: '#151413', nombre: 'Portada' },
  { color: '#EDB23B', nombre: 'Así funciona' },
  { color: '#1E6B67', nombre: 'Larry' },
  { color: '#FBF8F1', nombre: 'Tus sellos' },
];
const UMBRAL = [0, 0.06, 0.38, 0.7]; // dónde cambia de página con el scroll
const DESTINO = [0.03, 0.2, 0.52, 0.86]; // a dónde lleva cada puntito

function Pliego({ n, lado, e, socio, alUnirme }) {
  const americano = precioDe(e, 'americano');
  const sellos = socio ? sellosDe(socio) : 13; // sin cuenta, uno de muestra
  const sig = SELLOS.premios.find((x) => x.n > sellos);
  const id = `pl${n}${lado}`;
  let dentro = null;
  if (n === 1) {
    dentro = (
      <>
        <p className="bp-num" style={{ left: '4cqw', top: '4cqw' }}>01</p>
        <p className="bp-p1-lema">1 termo<br />1 café<br />cada<br />mañana</p>
        <div className="bp-p1-pasos">
          <p className="bp-pag-titulo">Así funciona</p>
          <ol className="bp-pasos">
            <li><span><b>Te haces socio</b>En la app o en la barra. {dinero(e.club.precio)} al mes.</span></li>
            <li><span><b>Llegas con tu termo</b>Cualquier mañana, en las {SUCURSALES.length} barras.</span></li>
          </ol>
          {/* el paso 3 es LA idea: el QR es el pase */}
          <div className="bp-qr">
            <span className="bp-qr-codigo"><CodigoPase codigo={socio?.codigo || 'BC-0431'} size={120} /></span>
            <p><b>Tu QR es el pase</b>Enséñalo desde tu app o tu Wallet y te servimos tu café.</p>
          </div>
        </div>
        <p className="bp-letras gratis" aria-hidden="true">Gratis</p>
        <Larry id={id} className="p1" pose="camina" />
      </>
    );
  } else if (n === 2) {
    dentro = (
      <>
        <p className="bp-num claro" style={{ left: '4cqw', top: '4cqw' }}>02</p>
        <Larry id={id} className="p2" pose="saluda" />
        <p className="bp-letras larry" aria-hidden="true">Larry</p>
        <svg className="bp-p2-popote" viewBox="0 0 1000 685" aria-hidden="true">
          <path d="M215 318C290 440 470 474 590 432S820 292 868 330C880 342 884 362 884 400" fill="none" stroke="#E8672C" strokeWidth="13" strokeLinecap="round" />
          <g transform="translate(884 470)" dangerouslySetInnerHTML={{ __html: vasoLarry({ escala: 0.42 }) }} />
        </svg>
        <div className="bp-p2-texto">
          <p className="bp-pag-titulo claro">Él es Larry</p>
          <p>La alpaca más esponjosita y cafetera de Puebla. Vive en nuestras barras, se toma su café con popote (uno muy largo) y te espera cada mañana.</p>
          <ul className="bp-datos">
            <li><span>Bebida</span>Americano, siempre</li>
            <li><span>Despierta</span>A las 7 en punto</li>
            <li><span>Lana</span>100% esponjosa</li>
          </ul>
        </div>
      </>
    );
  } else if (n === 3) {
    dentro = (
      <>
        <p className="bp-num" style={{ left: '4cqw', top: '4cqw' }}>03</p>
        <div className="bp-p3-sellos">
          <p className="bp-pag-titulo">Tu pase se sella</p>
          <p className="bp-p3-bajada">Cada mañana que vienes, un sello. Cada mes empieza de cero.</p>
          <div className="bp-sellos" aria-label={`${sellos} de ${SELLOS.meta} sellos este mes`}>
            {Array.from({ length: SELLOS.meta }, (_, i) => {
              const premio = SELLOS.premios.find((x) => x.n === i + 1);
              const si = i < sellos;
              return (
                <span key={i} className={`${si ? 'si' : ''} ${premio ? 'premio' : ''} ${i + 1 === SELLOS.meta ? 'pin' : ''}`} style={{ '--g': `${((i * 37) % 23) - 11}deg` }}>
                  {si ? <Isotipo size={20} color="#151413" /> : <em>{i + 1 === SELLOS.meta ? 'Pin' : premio ? premio.corto : i + 1}</em>}
                </span>
              );
            })}
          </div>
          <ul className="bp-premios">
            {SELLOS.premios.map((x) => <li key={x.n} className={sellos >= x.n ? 'si' : ''}><b>{x.n}</b>{x.premio}</li>)}
          </ul>
        </div>
        <i className="bp-p3-sol" />
        <Larry id={id} className="p3" pose="sella" />
        <p className="bp-globo">{sig ? <>¡Te {sig.n - sellos === 1 ? 'falta' : 'faltan'} {sig.n - sellos}<br />para {sig.n === SELLOS.meta ? 'mi pin' : sig.corto.toLowerCase()}!</> : <>¡Ya tienes mi<br />pin de {SELLOS.larryDelMes.mes}!</>}</p>
        <div className="bp-pin">
          <div className="bp-pin-disco"><Larry id={`${id}-pin`} pose="asoma" bufanda={SELLOS.larryDelMes.bufanda} /></div>
          <p><b>Larry de {SELLOS.larryDelMes.mes}</b>Pin coleccionable. Uno distinto cada mes.</p>
        </div>
        <div className="bp-p3-cuenta">
          <p className="bp-pag-titulo">Haz la cuenta</p>
          <p className="bp-cuenta"><span>{dinero(americano)} × {e.club.dias} mañanas</span><s>{dinero(americano * e.club.dias)}</s></p>
          <p className="bp-cuenta grande"><span>Tú pagas</span><b className="naranja">{dinero(e.club.precio)}</b></p>
          <button type="button" className="bp-boton naranja" onClick={alUnirme}>{socio ? 'Ver mi pase' : 'Hazme socio'}</button>
        </div>
      </>
    );
  }
  return <div className={`bp-pliego p${n} ${lado}`} inert={lado === 'izq' ? true : undefined}>{dentro}</div>;
}

function Portadilla() {
  return (
    <div className="bp-pliego tapa">
      <Wordmark alto={44} color="#F2EDE2" colorClub="#EDB23B" />
      <p className="bp-pag-gigante">Pase<br />del socio</p>
      <p className="bp-pag-chica">Nº 0431 · Tu QR es el pase</p>
      <Larry id="tapa" className="tapa" pose="calco" />
    </div>
  );
}

export default function SitioPase({ alAbrirApp }) {
  const e = useBarista();
  const socio = yo(e);
  const completa = usePantallaCompleta();
  const rollo = useRef(null);
  const libro = useRef(null);
  const giro = useRef(null);
  const paseP = useRef(-1);
  const objetivo = useRef(null); // a dónde va (para que dos clics seguidos avancen dos)
  const [entrada, setEntrada] = useState(() => (sessionStorage.getItem('bp_desperto') !== '1' ? 'si' : 'no')); // si → sale → no
  // Larry de la portada: en compu sentado de cuerpo completo; en cel va detrás de la barra (busto)
  const [cel, setCel] = useState(() => window.matchMedia(PARADA).matches);
  useEffect(() => {
    const m = window.matchMedia(PARADA); const f = () => setCel(m.matches);
    m.addEventListener('change', f); return () => m.removeEventListener('change', f);
  }, []);
  const poseHeroe = cel ? 'busto' : 'sentado';
  const hiloPath = useRef(null); // el trazo del popote (transición portada → pase)
  const [llego] = useState(entrada === 'si'); // Larry llegó volando desde la entrada (sin «asomarse» otra vez)
  const [modo, setModo] = useState(() => (localStorage.getItem('bp_modo') === 'claro' ? 'claro' : 'oscuro'));
  useEffect(() => { localStorage.setItem('bp_modo', modo); }, [modo]);
  // el modo nuevo se abre en círculo desde el botón (si el navegador no sabe, cambia de golpe)
  const cambiarModo = (ev) => {
    const otro = (m) => (m === 'claro' ? 'oscuro' : 'claro');
    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setModo(otro); return; }
    const b = ev.currentTarget.getBoundingClientRect(); const x = b.left + b.width / 2; const y = b.top + b.height / 2;
    const raiz = document.documentElement;
    raiz.style.setProperty('--modo-x', `${x}px`); raiz.style.setProperty('--modo-y', `${y}px`);
    raiz.style.setProperty('--modo-r', `${Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))}px`);
    raiz.classList.add('bp-cambia');
    const t = document.startViewTransition(() => flushSync(() => setModo(otro)));
    t.finished.finally(() => raiz.classList.remove('bp-cambia'));
  };
  const [arriba, setArriba] = useState(true);
  const [pagina, setPagina] = useState(0);
  const centro = useRef(null);
  // celular: el libro va a tamaño de lectura y se desliza de lado (imán en cada página).
  // Al cambiar de página regresa a la izquierda; cerrado, centra la tapa.
  useEffect(() => {
    const c = centro.current;
    if (!c || !window.matchMedia('(max-width: 760px)').matches) return;
    const P = c.querySelector('.bp-iman.a')?.offsetWidth || 0;
    c.scrollTo({ left: pagina === 0 ? P / 2 : 0, behavior: 'smooth' });
  }, [pagina]);
  const [moviendo, setMoviendo] = useState(-1);
  const anterior = useRef(0);
  const [termo, setTermo] = useState(() => TERMOS[0].id);
  const [nombre, setNombre] = useState('');
  const [uniendo, setUniendo] = useState(false);

  // disco de termos: el scroll de la sección (de .12 a .92) recorre los termos uno por uno
  const DISCO = [0.12, 0.92];
  const irTermo = (i) => {
    const r = rollo.current; const el = r?.querySelector('#bp-termos'); if (!el) return;
    const k = Math.max(0, Math.min(TERMOS.length - 1, i));
    const p = DISCO[0] + (DISCO[1] - DISCO[0]) * (k / (TERMOS.length - 1));
    r.scrollTo({ top: el.offsetTop + p * (el.offsetHeight - r.clientHeight), behavior: 'smooth' });
  };

  // el scroll decide la página; la vuelta de hoja es una animación (no se arrastra)
  const alCambiar = useCallback((escena, p, el, visible) => {
    if (escena === 'portada') {
      setArriba((rollo.current?.scrollTop ?? 0) < 40);
      const h = hiloPath.current;
      if (h) {
        const punta = c01(p / 0.93); const u = c01((p - 0.93) / 0.065); const cola = u * u;
        h.style.strokeDasharray = `${Math.max(0, punta - cola).toFixed(4)} 3`;
        h.style.strokeDashoffset = (-cola).toFixed(4);
        h.style.visibility = punta - cola > 0.002 ? 'visible' : 'hidden';
      }
    }
    if (escena === 'termos') {
      // en escalones: se detiene un rato en cada termo y gira al siguiente con ease
      const u = Math.max(0, Math.min(1, (p - 0.12) / 0.8)) * (TERMOS.length - 1);
      const base = Math.min(Math.floor(u), TERMOS.length - 2); const f = Math.max(0, Math.min(1, (u - base - 0.35) / 0.65));
      const k = base + f * f * (3 - 2 * f);
      el.style.setProperty('--k', k.toFixed(4));
      setTermo(TERMOS[Math.round(k)].id);
    }
    if (escena !== 'pase') return;
    paseP.current = visible ? p : -1;
    const n = UMBRAL.filter((u) => p >= u).length - 1;
    if (objetivo.current === n) objetivo.current = null;
    setPagina((v) => (v === n ? v : n));
  }, []);
  useEscenas(rollo, alCambiar);

  // al cambiar de página: la hoja que se mueve va encima y el libro se mece
  useEffect(() => {
    const antes = anterior.current; anterior.current = pagina;
    if (antes === pagina) return undefined;
    const adelante = pagina > antes;
    setMoviendo(adelante ? pagina - 1 : pagina);
    const g = giro.current;
    if (g && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const s = adelante ? 1 : -1;
      g.animate([
        { transform: 'none' },
        { transform: `translateY(-2.5%) rotateZ(${-1.6 * s}deg) rotateY(${7 * s}deg)`, offset: 0.35 },
        { transform: `translateY(.6%) rotateZ(${0.5 * s}deg)`, offset: 0.75 },
        { transform: 'none' },
      ], { duration: 1150, easing: 'cubic-bezier(.4,0,.2,1)' });
    }
    const t = setTimeout(() => setMoviendo(-1), 1150);
    return () => clearTimeout(t);
  }, [pagina]);

  const irPagina = useCallback((n) => {
    const r = rollo.current; const S = document.getElementById('bp-pase');
    if (!r || !S || n < 0 || n >= PAGINAS.length) return;
    objetivo.current = n;
    r.scrollTo({ top: S.offsetTop + (S.offsetHeight - r.clientHeight) * DESTINO[n], behavior: 'smooth' });
  }, []);
  useEffect(() => {
    const tecla = (ev) => {
      if (paseP.current < 0 || uniendo) return;
      if (ev.key === 'ArrowRight') { ev.preventDefault(); irPagina(Math.min(3, (objetivo.current ?? pagina) + 1)); }
      if (ev.key === 'ArrowLeft') { ev.preventDefault(); irPagina(Math.max(0, (objetivo.current ?? pagina) - 1)); }
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [pagina, irPagina, uniendo]);

  // el pase se inclina con el cursor
  const inclinar = (ev) => {
    const b = libro.current; if (!b) return;
    const r = ev.currentTarget.getBoundingClientRect();
    b.style.setProperty('--tx', (((ev.clientX - r.left) / r.width) - 0.5).toFixed(3));
    b.style.setProperty('--ty', (((ev.clientY - r.top) / r.height) - 0.5).toFixed(3));
  };

  // lo que entra en pantalla se revela una vez (.visto)
  useEffect(() => {
    const r = rollo.current; if (!r) return undefined;
    const io = new IntersectionObserver((xs) => xs.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('visto'); io.unobserve(x.target); } }), { root: r, threshold: 0.25 });
    r.querySelectorAll('[data-revela]').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const entrar = () => { sessionStorage.setItem('bp_desperto', '1'); setEntrada('no'); };
  // medidas para la transición: dónde está el vaso, el sello y el libro (en coordenadas de la portada)
  const pista = useRef(null);
  const [hilo, setHilo] = useState(null);
  useLayoutEffect(() => {
    const medir = () => {
      const P = pista.current; const portada = P?.firstElementChild?.tagName === 'SECTION' ? P.firstElementChild : P?.querySelector('section');
      const fijo = document.querySelector('#bp-pase .bp-fijo');
      if (!P || !portada || !fijo) return;
      const fr = fijo.getBoundingClientRect();
      {
        // el popote larguísimo de Larry: sale por el fondo de SU vaso, da una vuelta y entra
        // por la tapa del vaso del Larry de la portada del pase (luego se lo sorbe)
        const Pr = P.getBoundingClientRect();
        const hs = portada.querySelector('.bp-larry.heroe svg'); const pop = hs?.querySelector('.lp-popote');
        const tv = fijo.querySelector('.bp-cara.frente .bp-larry.tapa .lp-vaso');
        if (!pop || !tv) return;
        const enPista = (el, x, y) => { const q = new DOMPoint(x, y).matrixTransform(el.getScreenCTM()); return [q.x - Pr.left, q.y - Pr.top]; };
        const vaso = hs.querySelector('.lp-vaso > :not(.lp-popote)');
        const cel = !vaso || getComputedStyle(vaso).display === 'none'; // en cel el vaso no se ve: sigue desde la punta del popote
        const fondo = hs.querySelector('.lp-fondo'); // Larry sentado: marca en el fondo de su vaso
        const s0 = cel ? enPista(pop, 772, 892) : fondo ? enPista(fondo, 578, 1010) : enPista(pop, 782, 1104);
        const corre = fr.top - document.getElementById('bp-pase').getBoundingClientRect().top; // si el pase ya está fijo
        // la punta entra por la tapa del vaso chiquito (medida con su caja real: el libro va en 3D)
        // (el de la tapa es el Larry «calco»: su .lp-vaso es el cuerpo naranja del vaso; la tapa va justo arriba)
        const vr = tv.getBoundingClientRect();
        const e1 = [vr.left + vr.width / 2 - Pr.left, vr.top + vr.height * 0.2 - Pr.top]; // la punta cruza la tapa y se mete en lo naranja
        const e0 = [e1[0], e1[1] - corre];
        const W = P.offsetWidth; const H = P.offsetHeight; const dy = e0[1] - s0[1];
        const pts = [s0, [cel ? Math.min(s0[0] + 4, W - 14) : s0[0], s0[1] + dy * (cel ? 0.19 : 0.1)], [W * 0.3, s0[1] + dy * (cel ? 0.34 : 0.3)], // en cel baja por la orilla: no tacha el precio
          [W * 0.17, s0[1] + dy * 0.45], [W * 0.08, s0[1] + dy * 0.37],
          [W * 0.16, s0[1] + dy * 0.29], [W * 0.32, s0[1] + dy * 0.43], [W * 0.72, s0[1] + dy * 0.62],
          [e0[0] + W * 0.06, e0[1] - dy * 0.14], [e0[0], e0[1] - dy * 0.04], e0];
        // Catmull-Rom → Bézier
        let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
        for (let i = 0; i < pts.length - 1; i += 1) {
          const a = pts[i - 1] || pts[i]; const b = pts[i]; const c = pts[i + 1]; const e = pts[i + 2] || c;
          const c1 = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6]; const c2 = [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6];
          d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
        }
        setHilo({ w: W, h: H, d, g: 17 * (hs.getScreenCTM()?.a || 0.6) });
      }
    };
    medir();
    const t1 = setTimeout(medir, 1500); const t2 = setTimeout(medir, 3000);
    window.addEventListener('resize', medir);
    return () => { clearTimeout(t1); clearTimeout(t2); window.removeEventListener('resize', medir); };
  }, [entrada, poseHeroe]);

  const ir = (id) => {
    if (id === 'pase') { irPagina(0); return; } // al pase: ya con el libro encendido (sale del negro al entrar)
    const r = rollo.current; const el = document.getElementById(`bp-${id}`); if (r && el) r.scrollTo({ top: el.offsetTop, behavior: 'smooth' });
  };
  const unirme = () => { if (socio) alAbrirApp('pase'); else setUniendo(true); }; // si ya es del club, «Mi pase» abre SU pase

  // hoja i: frente = página derecha de la doble i (la 0 es la tapa), vuelta = izquierda de la i+1
  const zHoja = (i) => (i === moviendo ? 60 : i < pagina ? 10 + i : 40 - i);
  const canto = (desde, hasta) => {
    const cs = PAGINAS.slice(desde, hasta).map((p) => p.color);
    if (!cs.length) return null;
    return { width: `${cs.length * 0.55}cqw`, background: `linear-gradient(90deg, ${cs.map((c, k) => `${c} ${(k / cs.length) * 100}% ${((k + 1) / cs.length) * 100}%`).join(', ')})` };
  };
  const cantoDer = canto(pagina + 1, PAGINAS.length);
  const cantoIzq = pagina > 0 ? canto(0, pagina) : null;

  return (
    <div className={`bp ${modo === 'claro' ? 'claro' : ''}`}>
      {entrada !== 'no' && <Despierta pose={poseHeroe} alSalir={() => setEntrada('sale')} alEntrar={entrar} />}
      <div className="bp-rollo" ref={rollo}>
        <header className={`bp-cab ${arriba ? '' : 'solido'}`}>
          <button type="button" className="bp-marca" onClick={() => ir('portada')} aria-label="Inicio"><Isotipo size={42} color="#F2EDE2" fondo="#151413" /></button>
          <nav className="bp-nav">
            <button type="button" onClick={() => ir('pase')}>El pase</button>
            <button type="button" onClick={() => ir('termos')}>Termos</button>
            <button type="button" onClick={() => ir('barras')}>Barras</button>
            <button type="button" onClick={() => ir('preguntas')}>Preguntas</button>
            <button type="button" onClick={alAbrirApp}>La app</button>
          </nav>
          <div className="bp-cab-der">
            <button type="button" className="bp-completa bp-modo" onClick={cambiarModo} aria-label={modo === 'claro' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'} title={modo === 'claro' ? 'Modo oscuro' : 'Modo claro'}>
              {modo === 'claro' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            {document.fullscreenEnabled && (
              <button type="button" className="bp-completa" onClick={completa.alternar} aria-label={completa.activa ? 'Salir de pantalla completa' : 'Ver en pantalla completa'} title={completa.activa ? 'Salir de pantalla completa' : 'Ver en pantalla completa'}>
                {completa.activa ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
              </button>
            )}
            <button type="button" className="bp-boton" onClick={unirme}>{socio ? 'Mi pase' : 'Hazte socio'}</button>
          </div>
        </header>

        {/* ── PORTADA ─────────────────────────────────────────────────────── */}
        {/* pista: la portada se queda fija mientras bajas y hace la transición al pase
            (el popote larguísimo de Larry se dibuja con el scroll hasta el vaso del Larry del pase) */}
        <div id="bp-portada" className="bp-pista" data-escena="portada" ref={pista}>
        {hilo && (
          // el popote de Larry sigue: un trazo que se dibuja con el scroll hasta el libro
          <svg className="bp-hilo" width={hilo.w} height={hilo.h} viewBox={`0 0 ${hilo.w} ${hilo.h}`} aria-hidden="true"><path ref={hiloPath} d={hilo.d} pathLength="1" strokeWidth={hilo.g} /></svg>
        )}
        <section className={`bp-portada ${entrada === 'si' ? '' : 'listo'} ${entrada !== 'no' ? 'tapado' : ''} ${llego ? 'llega' : ''}`} onPointerMove={(ev) => { const r = ev.currentTarget.getBoundingClientRect(); ev.currentTarget.style.setProperty('--mx', ((ev.clientX - r.left) / r.width - 0.5).toFixed(3)); ev.currentTarget.style.setProperty('--my', ((ev.clientY - r.top) / r.height - 0.5).toFixed(3)); }}>
          {/* composición partida (como su referencia): frase arriba a la izquierda,
              Larry gigante al centro tapándola, remate abajo a la derecha encima de él */}
          <h1 className="bp-titulo bp-portada-arriba naranja" aria-label="Café gratis todas las mañanas"><span><i>Café</i></span><span><i>gratis</i></span></h1>
          <Larry id="portada" className="heroe" pose={poseHeroe} hierve />
          <div className="bp-portada-abajo">
            <p className="bp-bajada">Un americano cada mañana, en tu termo, en cualquiera de nuestras 4 barras de Puebla. <b>{dinero(e.club.precio)} al mes.</b></p>
            <p className="bp-titulo bp-portada-remate" aria-hidden="true"><span><i>Todas</i></span><span><i>las</i></span><span><i>mañanas</i></span></p>
          </div>
          <div className="bp-portada-acciones">
            {/* sello redondo: el texto gira alrededor; al centro la flecha */}
            <button type="button" className="bp-sello" onClick={unirme} aria-label={socio ? 'Ver mi pase' : 'Quiero mi pase'}>
              <svg viewBox="0 0 200 200" aria-hidden="true">
                <defs><path id="bp-sello-aro" d="M100 100m-74 0a74 74 0 1 1 148 0a74 74 0 1 1 -148 0" /></defs>
                <text><textPath href="#bp-sello-aro" startOffset="0">{socio ? 'VER MI PASE · YA ERES DEL CLUB · VER MI PASE · ' : `QUIERO MI PASE · ${dinero(e.club.precio)} AL MES · QUIERO MI PASE · `}</textPath></text>
              </svg>
              <span className="bp-sello-centro" aria-hidden="true">→</span>
            </button>
            <button type="button" className="bp-mini" onClick={() => ir('pase')}>Ábrelo<br />primero <span className="bp-flechita" aria-hidden="true">↓</span></button>
          </div>
        </section>
        </div>

        {/* ── EL PASE: libro de cartón que se abre y se hojea ─────────────── */}
        <section id="bp-pase" className="bp-pase" data-escena="pase" onPointerMove={inclinar}>
          <div className="bp-fijo">
            <p className="bp-pase-sobre">Esto es lo que te llevas</p>
            <div className="bp-pase-centro" ref={centro}>
              <i className="bp-iman a" aria-hidden="true" /><i className="bp-iman b" aria-hidden="true" />
              <button type="button" className="bp-flecha izq" onClick={() => irPagina((objetivo.current ?? pagina) - 1)} disabled={pagina === 0} aria-label="Página anterior">←</button>
              <div className={`bp-libro ${pagina > 0 ? 'abierto' : ''}`} ref={libro}>
                <div className="bp-libro-giro" ref={giro}>
                  <div className="bp-libro-cuerpo">
                    {cantoIzq && <i className="bp-canto izq" style={cantoIzq} />}
                    {cantoDer && <i className="bp-canto der" style={cantoDer} />}
                    {[0, 1, 2].map((i) => (
                      <div key={i} className={`bp-hoja ${i < pagina ? 'vuelta' : ''}`} style={{ zIndex: zHoja(i) }}>
                        <div className="bp-cara frente" style={{ background: PAGINAS[i].color }}>
                          {i === 0 ? <Portadilla /> : <Pliego n={i} lado="der" e={e} socio={socio} alUnirme={unirme} />}
                        </div>
                        <div className="bp-cara atras" style={{ background: PAGINAS[i + 1].color }}>
                          <Pliego n={i + 1} lado="izq" e={e} socio={socio} alUnirme={unirme} />
                        </div>
                      </div>
                    ))}
                    <div className="bp-hoja fija" style={{ zIndex: 5 }}>
                      <div className="bp-cara frente" style={{ background: PAGINAS[3].color }}>
                        <Pliego n={3} lado="der" e={e} socio={socio} alUnirme={unirme} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <button type="button" className="bp-flecha der" onClick={() => irPagina((objetivo.current ?? pagina) + 1)} disabled={pagina === PAGINAS.length - 1} aria-label="Página siguiente">→</button>
            </div>
            <div className="bp-puntos">
              {PAGINAS.map((p, i) => <button type="button" key={p.nombre} className={pagina === i ? 'si' : ''} style={{ '--c': p.color }} onClick={() => irPagina(i)} aria-label={p.nombre} title={p.nombre} />)}
              <span className="compu">{pagina === 0 ? 'Baja o usa las flechas para abrirlo' : PAGINAS[pagina].nombre}</span>
              <span className="cel">{pagina === 0 ? 'Baja para abrirlo' : <>{PAGINAS[pagina].nombre} · desliza ↔</>}</span>
            </div>
          </div>
        </section>

        {/* ── TERMOS ──────────────────────────────────────────────────────── */}
        <section id="bp-termos" className="bp-termos" data-escena="termos" style={{ '--n': TERMOS.length }}>
          <div className="bp-fijo">
            <div className="bp-termos-circulo" />
            <h2 className="bp-titulo chico"><span>Tu termo</span><span>va incluido</span></h2>
            {/* el disco: los termos giran alrededor de Larry con el scroll; el de arriba es el tuyo */}
            <div className="bp-disco" aria-hidden="true">
              <div className="bp-disco-plato">
                <div className="bp-disco-letras"><svg viewBox="-100 -100 200 200"><defs><path id="bp-disco-aro" d="M0 -86 A86 86 0 1 1 -.01 -86" /></defs>
                  <text><textPath href="#bp-disco-aro">ELIGE EL TUYO · VA INCLUIDO EN TU MEMBRESÍA · ELIGE EL TUYO · VA INCLUIDO EN TU MEMBRESÍA ·</textPath></text></svg></div>
              </div>
              <div className="bp-disco-rueda">
                {/* cada uno cuelga de un brazo sin tamaño anclado al CENTRO del disco: así gira
                    alrededor del disco y no de sí mismo (antes se iban corriendo hacia arriba) */}
                {TERMOS.map((t, i) => (
                  <div key={t.id} className="bp-disco-brazo" style={{ '--i': i }}>
                    <button type="button" className={`bp-disco-item ${t.modelo} ${termo === t.id ? 'si' : ''}`} tabIndex={-1} onClick={() => irTermo(i)} aria-label={t.nombre}>
                      <TermoPlano color={t.id} size={100} contorno />
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <Larry id="termos" className="disco" pose="termo" hierve />
            <div className="bp-termos-panel">
              <p className="bp-termo-nombre" key={termo}><b>{termoDe(termo).nombre}</b><span>{MODELOS.find((m) => m.id === termoDe(termo).modelo)?.nombre}</span></p>
              <div className="bp-colores">{TERMOS.map((t, i) => <button type="button" key={t.id} title={t.nombre} aria-label={t.nombre} className={termo === t.id ? 'si' : ''} style={{ background: t.cuerpo }} onClick={() => irTermo(i)} />)}</div>
              <p className="bp-pag-chica">Viene con tu membresía y ahí te servimos tu café de cada mañana. Baja para girar el disco.</p>
            </div>
            <div className="bp-disco-flechas">
              <button type="button" className="bp-flecha" onClick={() => irTermo(TERMOS.findIndex((t) => t.id === termo) - 1)} aria-label="Termo anterior">←</button>
              <button type="button" className="bp-flecha" onClick={() => irTermo(TERMOS.findIndex((t) => t.id === termo) + 1)} aria-label="Termo siguiente">→</button>
            </div>
          </div>
        </section>

        {/* ── BARRAS: carteles que se abren en su lugar ── */}
        <Barras e={e} rolloRef={rollo} />

        <Preguntas e={e} />

        {/* ── CIERRE ──────────────────────────────────────────────────────── */}
        <section className="bp-cierre" data-revela>
          <h2 className="bp-titulo"><span><i>Mañana</i></span><span><i>otra vez.</i></span></h2>
          <button type="button" className="bp-boton grande" onClick={unirme}>{socio ? 'Ver mi pase' : `Quiero mi pase por ${dinero(e.club.precio)}`}</button>
          <div className="bp-cierre-larry"><span className="bp-z" aria-hidden="true"><i>Z</i><i>z</i><i>z</i></span><Larry id="cierre" hierve className="duerme" pose="duerme" /></div>
        </section>

        <footer className="bp-pie">
          <Wordmark alto={40} color="#F2EDE2" colorClub="#EDB23B" />
          <FirmaKaizen />
        </footer>
      </div>

      {uniendo && <Unirse e={e} termo={termo} setTermo={setTermo} nombre={nombre} setNombre={setNombre} alCerrar={() => setUniendo(false)} alListo={() => setUniendo(false)} />}
    </div>
  );
}
