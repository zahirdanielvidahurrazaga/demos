import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { NEGOCIO, dinero, nombreCorto, precioDe, useBarista, yo } from './datos';
import { Isotipo, Wordmark } from './marca';
import { FirmaKaizen } from './comun';
import Unirse from './Unirse';
import './mundo.css';

const TermoDibujado = lazy(() => import('./TermoDibujado'));

// ─────────────────────────────────────────────────────────────────────────────
// SITIO v4 «MUNDO» (15-dic-2026). Zahir rechazó el v3 («genérico») y pidió algo
// DIBUJADO y animado; referencias: cielia.com/m/special/compass (ilustración
// pintada, personajes sobre un objeto gigante, letras enormes atrás, cerros en
// capas, muro que barre la pantalla) e intraprenoer.de (el sol que sale, el
// cielo que cambia con el scroll, el sobre que se abre). Solo inspiración.
// Orden que pidió: 1) la membresía, 2) Larry, 3) los termos (en 3D, pero
// «dibujados»: TermoDibujado con tinta y color plano).
// Ilustraciones: Gemini en la cuenta de Zahir, recortadas del fondo magenta →
// public/barista/mundo/*.webp.
// La portada es «6:59 am sobre Puebla»: al bajar sale el sol (su «U») y dan las 7.
// ─────────────────────────────────────────────────────────────────────────────
const M = '/barista/mundo';
const c01 = (x) => Math.min(1, Math.max(0, x));

// el avance de cada escena fija (--p de 0 a 1) sin re-renderizar React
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
        alCambiar?.(el.dataset.escena, p);
      });
    };
    const pedir = () => { if (!id) id = requestAnimationFrame(medir); };
    medir();
    r.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir);
    return () => { r.removeEventListener('scroll', pedir); window.removeEventListener('resize', pedir); cancelAnimationFrame(id); };
  }, [rollo, alCambiar]);
}

export default function SitioMundo({ alAbrirApp }) {
  const e = useBarista();
  const socio = yo(e);
  const rollo = useRef(null);
  const giro = useRef(0);
  const [hora, setHora] = useState('6:59');
  const [arriba, setArriba] = useState(true);
  const [termo, setTermo] = useState('vaso-blanco');
  const [nombre, setNombre] = useState('');
  const [uniendo, setUniendo] = useState(false);

  const alCambiar = useCallback((escena, p) => {
    if (escena === 'portada') {
      giro.current = c01((p - 0.1) / 0.5) * 0.5;
      const min = p < 0.32 ? 59 : Math.min(45, Math.round(((p - 0.32) / 0.68) * 45));
      setHora(p < 0.32 ? '6:59' : `7:${String(min).padStart(2, '0')}`);
      setArriba(rollo.current ? rollo.current.scrollTop < 20 : true);
    }
  }, []);
  useEscenas(rollo, alCambiar);

  useEffect(() => {
    if (document.getElementById('fuentes-barista-mundo')) return;
    const l = document.createElement('link');
    l.id = 'fuentes-barista-mundo'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Caveat+Brush&display=swap';
    document.head.appendChild(l);
  }, []);

  const ir = (id) => { const r = rollo.current; const el = document.getElementById(`bm-${id}`); if (r && el) r.scrollTo({ top: el.offsetTop, behavior: 'smooth' }); };
  const unirme = () => setUniendo(true);
  const abierto = hora !== '6:59';

  return (
    <div className="bm">
      <svg className="bm-filtros" aria-hidden="true">
        <filter id="bm-papel"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="4" /><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .25  0 0 0 0 .2  0 0 0 .5 0" /></filter>
        <filter id="bm-orilla"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="9" /><feDisplacementMap in="SourceGraphic" scale="9" /></filter>
      </svg>
      <div className="bm-rollo" ref={rollo}>
        <header className={`bm-cab ${arriba ? '' : 'solido'}`}>
          <button type="button" className="bm-marca" onClick={() => ir('portada')} aria-label="Inicio">
            <Isotipo size={40} color="#FFF9EE" fondo="#1E6B67" />
          </button>
          <nav className="bm-nav">
            <button type="button" onClick={() => ir('club')}>El club</button>
            <button type="button" onClick={() => ir('portada')} className="bm-reloj" aria-label="Hora de la mañana"><i className={abierto ? 'si' : ''} />{hora} am</button>
            <button type="button" onClick={alAbrirApp}>La app</button>
          </nav>
          <button type="button" className="bm-boton chico" onClick={unirme}>{socio ? nombreCorto(socio.nombre) : 'Hazte socio'}</button>
        </header>

        {/* ── PORTADA: 6:59 am sobre Puebla ─────────────────────────────────── */}
        <section id="bm-portada" className="bm-portada" data-escena="portada">
          <div className="bm-fijo">
            <div className="bm-cielo"><i className="amanecer" /><i className="dia" /></div>
            <div className="bm-sol"><span className="bm-sol-aro" /><Isotipo size={150} color="#FFF9EE" fondo="#E8672C" /></div>
            <p className="bm-letras" aria-hidden="true"><span>Café</span><span>gratis</span></p>
            <img className="bm-capa volcanes" src={`${M}/volcanes.webp`} alt="" draggable="false" />
            <img className="bm-capa ciudad" src={`${M}/ciudad.webp`} alt="" draggable="false" />
            <img className="bm-capa colina" src={`${M}/colina.webp`} alt="" draggable="false" />
            <div className="bm-heroe">
              <Suspense fallback={null}><TermoDibujado termo="vaso-blanco" nombre="Larry" giro={giro} /></Suspense>
              <img className="bm-larry" src={`${M}/larry-sentado.webp`} alt="Larry, la alpaca de Barista, sentado en su vaso con un café" draggable="false" />
              <span className={`bm-globo ${abierto ? 'si' : ''}`}>{abierto ? '¡Ya son las 7! Mi café es gratis.' : 'Ya casi…'}</span>
            </div>
            <div className="bm-portada-texto">
              <p className="bm-sobre">El club de café de Puebla</p>
              <h1>Todas las mañanas, <em>tu café es gratis.</em></h1>
              <p className="bm-bajada">De 7 a 12, en tu termo, en cualquiera de nuestras 4 barras. {dinero(e.club.precio)} al mes.</p>
              <button type="button" className="bm-boton" onClick={() => ir('club')}>Ver cómo</button>
            </div>
            <p className="bm-baja" aria-hidden="true">Baja y amanece ↓</p>
            <img className="bm-barrido" src={`${M}/barrido.webp`} alt="" draggable="false" />
          </div>
        </section>

        {/* ── LA MEMBRESÍA: un sobre del club ───────────────────────────────── */}
        <section id="bm-club" className="bm-club" data-escena="club">
          <div className="bm-fijo papel">
            <p className="bm-club-titulo"><span>Te llegó</span><span>una carta</span></p>
            <div className="bm-sobre-carta">
              <div className="bm-sobre-atras" />
              <article className="bm-carta">
                <p className="bm-carta-hola">Querido futuro socio:</p>
                <p>Por <b>{dinero(e.club.precio)} al mes</b> te invitamos un americano <b>todas las mañanas</b>, de {e.club.desde} a {e.club.hasta}, en tu propio termo.</p>
                <ul>
                  <li><b>{e.club.dias}</b> mañanas de café gratis</li>
                  <li><b>{Math.round(e.club.descuento * 100)}%</b> menos en todo lo demás</li>
                  <li>Tu <b>termo</b> con tu nombre: es tu pase</li>
                  <li>Pides en la app y te saltas la fila</li>
                </ul>
                <p className="bm-carta-cuenta">Un americano cuesta {dinero(precioDe(e, 'americano'))}. Haz la cuenta.</p>
                <p className="bm-carta-firma">Con cariño,<br /><span>Larry</span> y la banda de Barista</p>
                <button type="button" className="bm-boton naranja" onClick={unirme}>Hazme socio · {dinero(e.club.precio)}</button>
              </article>
              <div className="bm-sobre-frente"><span>Para: ti · De: {NEGOCIO.nombre}</span></div>
              <div className="bm-sobre-solapa" />
              <span className="bm-sello"><Isotipo size={58} color="#FFF9EE" fondo="#E8672C" /></span>
            </div>
          </div>
        </section>

        <section className="bm-sigue">
          <p>Aquí siguen Larry y los termos <em>(siguiente paso)</em>.</p>
          <a href="?rol=sitio&sitio=club">Ver la versión anterior</a> · <a href="?rol=sitio&sitio=3d">Ver la versión 3D</a>
        </section>

        <footer className="bm-pie">
          <Wordmark alto={34} color="#FFF9EE" colorClub="#EDB23B" />
          <FirmaKaizen />
        </footer>
      </div>

      {uniendo && <Unirse e={e} termo={termo} setTermo={setTermo} nombre={nombre} setNombre={setNombre} alCerrar={() => setUniendo(false)} alListo={() => setUniendo(false)} />}
    </div>
  );
}
