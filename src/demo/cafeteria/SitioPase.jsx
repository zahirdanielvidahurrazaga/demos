import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MODELOS, PROXIMA, SELLOS, SUCURSALES, dinero, filaDe, precioDe, sellosDe, termosDe, useBarista, yo } from './datos';
import { Isotipo, Wordmark } from './marca';
import { FirmaKaizen } from './comun';
import { larryPincel, vasoLarry } from './larryPincel';
import Unirse from './Unirse';
import './pase.css';

const TermoDibujado = lazy(() => import('./TermoDibujado'));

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

function Larry({ id, className = '', ...o }) {
  const svg = useMemo(() => larryPincel({ id, ...o }), [id, o.pose, o.ojos, o.vaso, o.bufanda, o.inclina, o.lana]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div className={`bp-larry ${className}`} dangerouslySetInnerHTML={{ __html: svg }} />;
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
  duerme: <>Toca a Larry<br />para despertarlo</>,
  remolonea: <>Mmm… cinco<br />minutitos más</>,
  suena: <>¡Ya son las 7!<br />Ya abrieron</>,
};
function Despierta({ alEntrar }) {
  const [fase, setFase] = useState('duerme'); // duerme → remolonea → suena → sale
  const reloj = useRef([]);
  useEffect(() => () => reloj.current.forEach(clearTimeout), []);
  const luego = (fn, ms) => { reloj.current.push(setTimeout(fn, ms)); };
  const salir = () => { setFase('sale'); luego(alEntrar, 1500); };
  const tocar = () => {
    if (fase === 'duerme') setFase('remolonea');
    else if (fase === 'remolonea') { setFase('suena'); luego(salir, 3200); }
  };
  const ojos = fase === 'duerme' ? 'dormido' : fase === 'remolonea' ? 'medio' : 'abiertos';
  return (
    <div className={`bp-entrada ${fase}`} onClick={tocar} role="button" tabIndex={0} onKeyDown={(ev) => { if (ev.key === 'Enter' || ev.key === ' ') tocar(); }} aria-label="Despierta a Larry para entrar">
      <p className="bp-entrada-hora"><span>{fase === 'suena' || fase === 'sale' ? '7' : '6'}</span><i>:</i><span>{fase === 'suena' || fase === 'sale' ? '00' : '59'}</span><small>am</small></p>
      <p className="bp-entrada-pide" key={fase}>{FRASES[fase] || FRASES.suena}</p>
      <div className="bp-entrada-larry">
        <span className="bp-z" aria-hidden="true"><i>Z</i><i>z</i><i>z</i></span>
        <Larry id="ent" ojos={ojos} vaso={fase === 'suena' || fase === 'sale'} />
      </div>
      {fase === 'remolonea' && <p className="bp-entrada-otra">Tócalo otra vez</p>}
      <button type="button" className="bp-entrada-saltar" onClick={(ev) => { ev.stopPropagation(); salir(); }}>Saltar</button>
      <p className="bp-entrada-pie">Barista Coffee Club · Puebla</p>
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
const DESTINO = [0.01, 0.2, 0.52, 0.86]; // a dónde lleva cada puntito

function Pliego({ n, lado, e, socio, alUnirme }) {
  const americano = precioDe(e, 'americano');
  const sellos = sellosDe(socio) || 13;
  const sig = SELLOS.premios.find((x) => x.n > sellos);
  const id = `pl${n}${lado}`;
  let dentro = null;
  if (n === 1) {
    dentro = (
      <>
        <p className="bp-num" style={{ left: '4cqw', top: '4cqw' }}>01</p>
        <p className="bp-p1-lema">1 termo<br />1 café<br /><span className="naranja">cada<br />mañana</span></p>
        <div className="bp-p1-pasos">
          <p className="bp-pag-titulo">Así funciona</p>
          <ol className="bp-pasos">
            <li><span><b>Te haces socio</b> en la app o en la barra. {dinero(e.club.precio)} al mes.</span></li>
            <li><span><b>Llegas con tu termo</b> cualquier mañana, a cualquiera de las barras.</span></li>
            <li><span><b>Lo escaneamos</b> y te servimos tu americano. Gratis. Diario.</span></li>
          </ol>
          <p className="bp-sticker">Y precio de socio en todo el menú</p>
        </div>
        <p className="bp-letras gratis" aria-hidden="true">Gratis</p>
        <Larry id={id} className="p1" pose="acostado" />
      </>
    );
  } else if (n === 2) {
    dentro = (
      <>
        <p className="bp-num claro" style={{ left: '4cqw', top: '4cqw' }}>02</p>
        <Larry id={id} className="p2" vaso={false} inclina={-4} />
        <p className="bp-letras larry" aria-hidden="true">Larry</p>
        <svg className="bp-p2-popote" viewBox="0 0 1000 685" aria-hidden="true">
          <path d="M258 404C330 462 470 474 590 432S820 292 868 330C880 342 884 362 884 400" fill="none" stroke="#E8672C" strokeWidth="13" strokeLinecap="round" />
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
                <span key={i} className={`${si ? 'si' : ''} ${premio ? 'premio' : ''}`} style={{ '--g': `${((i * 37) % 23) - 11}deg` }}>
                  {si ? <Isotipo size={20} color="#151413" /> : <em>{premio ? premio.corto : i + 1}</em>}
                </span>
              );
            })}
          </div>
          <ul className="bp-premios">
            {SELLOS.premios.map((x) => <li key={x.n} className={sellos >= x.n ? 'si' : ''}><b>{x.n}</b>{x.premio}</li>)}
          </ul>
        </div>
        <i className="bp-p3-sol" />
        <Larry id={id} className="p3" pose="asoma" bufanda={SELLOS.larryDelMes.bufanda} inclina={7} />
        <p className="bp-globo">{sig ? <>¡Te faltan {sig.n - sellos}<br />para {sig.n === SELLOS.meta ? 'mi pin' : sig.corto.toLowerCase()}!</> : <>¡Ya tienes mi<br />pin de {SELLOS.larryDelMes.mes}!</>}</p>
        <div className="bp-pin">
          <div className="bp-pin-disco"><Larry id={`${id}-pin`} pose="asoma" bufanda={SELLOS.larryDelMes.bufanda} /></div>
          <p><b>Larry de {SELLOS.larryDelMes.mes}</b>Pin coleccionable · uno distinto cada mes</p>
        </div>
        <div className="bp-p3-cuenta">
          <p className="bp-pag-titulo">Haz la cuenta</p>
          <p className="bp-cuenta"><span>{dinero(americano)} × {e.club.dias} mañanas</span><s>{dinero(americano * e.club.dias)}</s></p>
          <p className="bp-cuenta grande"><span>Tú pagas</span><b className="naranja">{dinero(e.club.precio)}</b></p>
          <button type="button" className="bp-boton naranja" onClick={alUnirme}>Hazme socio</button>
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
      <p className="bp-pag-chica">Nº 0431 · válido todas las mañanas</p>
      <Larry id="tapa" className="tapa" pose="asoma" inclina={-6} />
    </div>
  );
}

export default function SitioPase({ alAbrirApp }) {
  const e = useBarista();
  const socio = yo(e);
  const rollo = useRef(null);
  const libro = useRef(null);
  const giro = useRef(null);
  const paseP = useRef(-1);
  const objetivo = useRef(null); // a dónde va (para que dos clics seguidos avancen dos)
  const [entrada, setEntrada] = useState(() => sessionStorage.getItem('bp_desperto') !== '1');
  const [arriba, setArriba] = useState(true);
  const [pagina, setPagina] = useState(0);
  const [moviendo, setMoviendo] = useState(-1);
  const anterior = useRef(0);
  const [modelo, setModelo] = useState('termo');
  const [termo, setTermo] = useState(() => termosDe('termo')[0]?.id);
  const [nombre, setNombre] = useState('');
  const [uniendo, setUniendo] = useState(false);

  const elegirModelo = (m) => { setModelo(m); setTermo(termosDe(m)[0]?.id); };

  // el scroll decide la página; la vuelta de hoja es una animación (no se arrastra)
  const alCambiar = useCallback((escena, p, el, visible) => {
    if (escena === 'portada') setArriba(p < 0.02);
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

  const entrar = () => { sessionStorage.setItem('bp_desperto', '1'); setEntrada(false); };
  const ir = (id) => { const r = rollo.current; const el = document.getElementById(`bp-${id}`); if (r && el) r.scrollTo({ top: el.offsetTop, behavior: 'smooth' }); };
  const unirme = () => setUniendo(true);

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
    <div className="bp">
      {entrada && <Despierta alEntrar={entrar} />}
      <div className="bp-rollo" ref={rollo}>
        <header className={`bp-cab ${arriba ? '' : 'solido'}`}>
          <button type="button" className="bp-marca" onClick={() => ir('portada')} aria-label="Inicio"><Isotipo size={42} color="#F2EDE2" fondo="#151413" /></button>
          <nav className="bp-nav">
            <button type="button" onClick={() => ir('pase')}>El pase</button>
            <button type="button" onClick={() => ir('termos')}>Termos</button>
            <button type="button" onClick={() => ir('barras')}>Barras</button>
            <button type="button" onClick={alAbrirApp}>La app</button>
          </nav>
          <button type="button" className="bp-boton" onClick={unirme}>{socio ? 'Mi pase' : 'Hazte socio'}</button>
        </header>

        {/* ── PORTADA ─────────────────────────────────────────────────────── */}
        <section id="bp-portada" className={`bp-portada ${entrada ? '' : 'listo'}`} data-escena="portada" onPointerMove={(ev) => { const r = ev.currentTarget.getBoundingClientRect(); ev.currentTarget.style.setProperty('--mx', ((ev.clientX - r.left) / r.width - 0.5).toFixed(3)); ev.currentTarget.style.setProperty('--my', ((ev.clientY - r.top) / r.height - 0.5).toFixed(3)); }}>
          <h1 className="bp-titulo"><span className="naranja"><i>Café gratis</i></span><span><i>todas las</i></span><span><i>mañanas</i></span></h1>
          <p className="bp-bajada">Un americano cada mañana, en tu termo. En cualquiera de nuestras 4 barras de Puebla. <b>{dinero(e.club.precio)} al mes.</b></p>
          <div className="bp-portada-acciones">
            <button type="button" className="bp-boton grande con-flecha" onClick={unirme}>Quiero mi pase <span aria-hidden="true">→</span></button>
            <button type="button" className="bp-link" onClick={() => ir('pase')}>Ábrelo primero <span className="bp-flechita" aria-hidden="true">↓</span></button>
          </div>
          <Larry id="portada" className="heroe" />
        </section>

        {/* ── EL PASE: libro de cartón que se abre y se hojea ─────────────── */}
        <section id="bp-pase" className="bp-pase" data-escena="pase" onPointerMove={inclinar}>
          <div className="bp-fijo">
            <p className="bp-pase-sobre">Esto es lo que te llevas</p>
            <div className="bp-pase-centro">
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
              <span>{pagina === 0 ? 'Baja o usa las flechas para abrirlo' : PAGINAS[pagina].nombre}</span>
            </div>
          </div>
        </section>

        {/* ── TERMOS ──────────────────────────────────────────────────────── */}
        <section id="bp-termos" className="bp-termos" data-escena="termos">
          <div className="bp-fijo">
            <div className="bp-termos-circulo" />
            <h2 className="bp-titulo chico"><span>Tu termo</span><span className="blanco">es tu pase</span></h2>
            <div className="bp-termos-3d">
              <Suspense fallback={null}><TermoDibujado key={modelo} termo={termo} arrastrar encuadre={0.62} /></Suspense>
            </div>
            <div className="bp-termos-panel">
              <div className="bp-chips">{MODELOS.map((m) => <button type="button" key={m.id} className={modelo === m.id ? 'si' : ''} onClick={() => elegirModelo(m.id)}>{m.corto}</button>)}</div>
              <div className="bp-colores">{termosDe(modelo).map((t) => <button type="button" key={t.id} title={t.color} aria-label={t.color} className={termo === t.id ? 'si' : ''} style={{ background: t.cuerpo }} onClick={() => setTermo(t.id)} />)}</div>
              <p className="bp-pag-chica">Arrástralo para girarlo. Lo escaneamos en la barra y listo.</p>
            </div>
            <Larry id="termos" className="asoma-termos" pose="asoma" inclina={-9} />
          </div>
        </section>

        {/* ── BARRAS ──────────────────────────────────────────────────────── */}
        <section id="bp-barras" className="bp-barras" data-revela>
          <h2 className="bp-titulo chico claro"><span>4 barras</span><span className="mostaza">en Puebla</span></h2>
          <div className="bp-barras-lista">
            {SUCURSALES.map((s, i) => {
              const f = filaDe(e, s.id);
              return (
                <article key={s.id} className="bp-barra" style={{ '--giro': `${[-2, 1.5, -1, 2][i]}deg` }}>
                  <p className="bp-barra-num">0{i + 1}</p>
                  <h3>{s.nombre}</h3>
                  <p>{s.zona}</p>
                  <p className="bp-barra-fila"><i />{f.texto}</p>
                  <p className="bp-barra-hora">{s.abre}:00 a {s.cierra}:00</p>
                </article>
              );
            })}
            <article className="bp-barra pronto" style={{ '--giro': '-1.5deg' }}>
              <p className="bp-barra-num">05</p>
              <h3>{PROXIMA.nombre}</h3>
              <p>{PROXIMA.zona}</p>
            </article>
          </div>
        </section>

        {/* ── CIERRE ──────────────────────────────────────────────────────── */}
        <section className="bp-cierre" data-revela>
          <h2 className="bp-titulo"><span><i>Mañana</i></span><span className="naranja"><i>otra vez.</i></span></h2>
          <button type="button" className="bp-boton grande" onClick={unirme}>Quiero mi pase · {dinero(e.club.precio)}</button>
          <div className="bp-cierre-larry"><span className="bp-z" aria-hidden="true"><i>Z</i><i>z</i><i>z</i></span><Larry id="cierre" className="duerme" pose="acostado" ojos="dormido" vaso={false} /></div>
        </section>

        <footer className="bp-pie">
          <Wordmark alto={40} color="#F2EDE2" colorClub="#EDB23B" />
          <p className="bp-pie-links"><a href="?rol=sitio&sitio=mundo">Versión «Mundo»</a> · <a href="?rol=sitio&sitio=club">Versión «Club»</a> · <a href="?rol=sitio&sitio=3d">Versión 3D</a></p>
          <FirmaKaizen />
        </footer>
      </div>

      {uniendo && <Unirse e={e} termo={termo} setTermo={setTermo} nombre={nombre} setNombre={setNombre} alCerrar={() => setUniendo(false)} alListo={() => setUniendo(false)} />}
    </div>
  );
}
