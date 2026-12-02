import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowRight, ChevronLeft, ChevronRight, LogOut, MapPin, X } from 'lucide-react';
import * as THREE from 'three';
import {
  CATEGORIAS, CREDITOS_3D, MENU, MODELOS, NEGOCIO, PROXIMA, SUCURSALES,
  activo, cerrarSesion, diasRestantes, dinero, estadoCafe, fechaCorta, filaDe, hacerseSocio, iniciarSesion,
  itemDe, nombreCorto, precioDe, precioSocioDe, renovar, retosDe, socioPorCodigo, sucursalDe, termoDe, termosDe, useBarista, yo,
} from './datos';
import { CodigoPase, Isotipo, Larry, TermoPlano, Vaso, Wordmark } from './marca';
import { FirmaKaizen, PagoPrueba, Ventana, avisar, useAncho, useLector } from './comun';
import Historia3D from './Historia3D';
import './sitio.css';

const App = lazy(() => import('./App'));

// ─────────────────────────────────────────────────────────────────────────────
// SITIO v2 (2-dic-2026) — una historia, no una página: al bajar, la cámara
// recorre la barra y el café se prepara frente a ti hasta caer en TU termo
// (Historia3D). Encima van los textos y paneles de cada escena; el scroll se
// suaviza y la posición en la historia (q: 0…7) la comparten 3D y textos.
// ─────────────────────────────────────────────────────────────────────────────

// alto = cuántas pantallas de scroll dura cada escena
const ESCENAS = [
  { id: 'portada', nombre: 'Inicio', alto: 1.1 },
  { id: 'barra', nombre: 'La barra', alto: 1.3 },
  { id: 'espresso', nombre: 'El espresso', alto: 1.8 },
  { id: 'termo', nombre: 'Tu termo', alto: 1.5 },
  { id: 'club', nombre: 'El club', alto: 1.4 },
  { id: 'menu', nombre: 'Menú', alto: 1.1 },
  { id: 'sucursales', nombre: 'Sucursales', alto: 1.1 },
  { id: 'tu', nombre: 'Tu club', alto: 1 },
];
const INICIOS = ESCENAS.reduce((a, s, i) => { a.push(i ? a[i - 1] + ESCENAS[i - 1].alto : 0); return a; }, []);
const ULTIMA = ESCENAS.length - 1;
const LARGO = INICIOS[ULTIMA] + 1; // pantallas de scroll en total
// el pie cambia de escena a media pausa entre los textos de una y otra (ver las Capa)
const CORTES = [0.8, 1.85, 3.16, 4.1, 5.1, 6.1, 6.72];
const ENTRADA = { portada: 0, barra: 1.4, espresso: 2.2, termo: 3.5, club: 4.45, menu: 5.45, sucursales: 6.45, tu: 7 };

function qDe(u) { // u = scroll en pantallas → posición en la historia
  let i = 0;
  while (i < ULTIMA && u >= INICIOS[i + 1]) i++;
  if (i === ULTIMA) return ULTIMA;
  return i + (u - INICIOS[i]) / ESCENAS[i].alto;
}
function uDe(q) {
  const i = Math.min(ULTIMA, Math.floor(q));
  return INICIOS[i] + (q - i) * (ESCENAS[i]?.alto || 1);
}
const c01 = (x) => Math.min(1, Math.max(0, x));

// Un texto o panel visible entre `desde` y `hasta` (en q). Lo anima el bucle.
// Larry narra la historia en algunas escenas (globito junto a su dibujo)
function LarryDice({ children, className = '' }) {
  return (
    <p className={`bh-larry-dice ${className}`}>
      <Larry size={30} color="#EDB23B" grosor={10} />
      <span>{children}</span>
    </p>
  );
}

function Capa({ desde, hasta, className = '', children }) {
  return <div className={`bh-capa ${className}`} data-desde={desde} data-hasta={hasta}>{children}</div>;
}

export default function Sitio({ alAbrirApp }) {
  const e = useBarista();
  const socio = yo(e);
  const ancho = useAncho(760);
  const [termo, setTermo] = useState('vaso-blanco');
  const [nombre, setNombre] = useState('');
  const [escena, setEscena] = useState(0);
  const [appAbierta, setAppAbierta] = useState(false);
  const [carga, setCarga] = useState(0);
  const [listo, setListo] = useState(false);
  const [uniendo, setUniendo] = useState(false);
  const [creditos, setCreditos] = useState(false);
  const rollo = useRef(null);
  const capas = useRef(null);
  const barraProg = useRef(null);
  const prog = useRef({ q: 0, meta: 0 });

  // el termo y el nombre de la cuenta mandan cuando cambia la sesión (ajuste durante el render, sin efecto)
  const [sesionVista, setSesionVista] = useState(null);
  if ((socio?.id || null) !== sesionVista) {
    setSesionVista(socio?.id || null);
    if (socio) { setTermo(termoDe(socio.termo).id); setNombre(nombreCorto(socio.nombre)); } else { setTermo('vaso-blanco'); setNombre(''); }
  }

  // carga de los modelos (la cafetera pesa ~12 MB)
  useEffect(() => {
    const m = THREE.DefaultLoadingManager;
    const antes = m.onProgress;
    m.onProgress = (url, hechos, total) => setCarga(total ? hechos / total : 0);
    return () => { m.onProgress = antes; };
  }, []);
  const alCargar = useCallback((que) => { if (que === 'modelos') setTimeout(() => setListo(true), 350); }, []);

  // scroll → q meta; el bucle la suaviza y mueve textos, 3D y barra de avance
  useEffect(() => {
    const el = rollo.current; if (!el) return undefined;
    const medir = () => { prog.current.meta = qDe(el.scrollTop / el.clientHeight); };
    medir();
    el.addEventListener('scroll', medir, { passive: true });
    window.addEventListener('resize', medir);
    let id; let antes = performance.now(); let escenaAntes = -1; let diasAntes = -1;
    const bucle = (ahora) => {
      const dt = Math.min(0.1, (ahora - antes) / 1000); antes = ahora;
      const p = prog.current;
      p.q += (p.meta - p.q) * (1 - Math.exp(-dt * 5.5));
      if (Math.abs(p.meta - p.q) < 0.0004) p.q = p.meta;
      const q = p.q;
      const raiz = capas.current;
      if (raiz) {
        raiz.querySelectorAll('.bh-capa').forEach((c) => {
          const d = Number(c.dataset.desde); const h = Number(c.dataset.hasta);
          const f = 0.12; // entre una capa y la siguiente siempre hay ≥ 2f de hueco: nunca se enciman
          const ent = d <= 0 ? 1 : c01((q - (d - f)) / f);
          const sal = h >= ULTIMA + 1 ? 1 : 1 - c01((q - h) / f);
          const o = Math.min(ent, sal);
          c.style.opacity = o.toFixed(3);
          c.style.transform = `translate3d(0, ${((ent < 1 ? 1 - ent : -(1 - sal)) * 42).toFixed(1)}px, 0)`;
          c.style.visibility = o < 0.01 ? 'hidden' : 'visible';
          c.style.pointerEvents = o > 0.6 ? 'auto' : 'none';
        });
        const dias = Math.round(c01((q - 4.05) / 0.37) * 30);
        if (dias !== diasAntes) {
          diasAntes = dias;
          raiz.querySelectorAll('.bh-dia').forEach((d, i) => d.classList.toggle('lleno', i < dias));
          const cuenta = raiz.querySelector('.bh-dias-cuenta'); if (cuenta) cuenta.textContent = String(dias);
        }
      }
      if (barraProg.current) barraProg.current.style.transform = `scaleX(${(q / ULTIMA).toFixed(4)})`;
      const actual = CORTES.filter((c) => q >= c).length;
      if (actual !== escenaAntes) { escenaAntes = actual; setEscena(actual); }
      id = requestAnimationFrame(bucle);
    };
    id = requestAnimationFrame(bucle);
    return () => { cancelAnimationFrame(id); el.removeEventListener('scroll', medir); window.removeEventListener('resize', medir); };
  }, []);

  const ir = useCallback((id) => {
    const el = rollo.current; if (!el) return;
    const q = typeof id === 'number' ? id : ENTRADA[id];
    el.scrollTo({ top: uDe(q) * el.clientHeight + 2, behavior: 'smooth' });
  }, []);

  // flechas y AvPág: de escena en escena
  useEffect(() => {
    const tecla = (ev) => {
      const tag = (ev.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || appAbierta || document.querySelector('.bc-velo')) return;
      const q = prog.current.meta;
      if (['ArrowDown', 'PageDown', 'ArrowRight'].includes(ev.key)) {
        ev.preventDefault();
        const sig = ESCENAS.find((s, i) => ENTRADA[s.id] > q + 0.05 && i > 0);
        ir(sig ? sig.id : 'tu');
      }
      if (['ArrowUp', 'PageUp', 'ArrowLeft'].includes(ev.key)) {
        ev.preventDefault();
        const ant = [...ESCENAS].reverse().find((s) => ENTRADA[s.id] < q - 0.05);
        ir(ant ? ant.id : 'portada');
      }
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [ir, appAbierta]);

  const abrirApp = () => { if (alAbrirApp && !ancho) { alAbrirApp(); return; } setAppAbierta(true); };
  const t = termoDe(termo);
  const americano = precioDe(e, 'americano');
  const vigente = socio && activo(e, socio);

  return (
    <div className="bh-sitio" data-escena={ESCENAS[escena].id}>
      <div className="bh-rollo" ref={rollo}>
        <div className="bh-pista" style={{ height: `${LARGO * 100}%` }}>
          <div className="bh-fijo">
            <Historia3D prog={prog} termo={termo} nombre={nombre} alCargar={alCargar} />
            <div className="bh-velo-escena" />
            <div className="bh-capas" ref={capas}>
              {/* 00 · portada */}
              <Capa desde={-1} hasta={0.55} className="bh-portada">
                <p className="bh-sobre">El primer Coffee Club de México · Puebla</p>
                <h1 className="bh-titular">Café gratis<br />todas las<br /><em>mañanas</em></h1>
                <p className="bh-bajada">Hazte socio por {dinero(e.club.precio)} al mes: te llevas tu termo y pasas por tu café cada mañana, de {e.club.desde} a {e.club.hasta}.</p>
                <div className="bh-acciones">
                  <button type="button" className="bh-boton lleno" onClick={() => ir('termo')}>Hazte socio <ArrowRight size={17} /></button>
                  <button type="button" className="bh-boton linea" onClick={() => ir('menu')}>Ver el menú</button>
                </div>
              </Capa>
              <Capa desde={-1} hasta={0.3} className="bh-baja">
                <span>Baja y te preparamos uno</span><ArrowDown size={16} />
              </Capa>

              {/* 01 · la barra */}
              <Capa desde={1.0} hasta={1.72} className="bh-texto-escena derecha">
                <p className="bh-num">01 — La barra</p>
                <h2 className="bh-titulo">Espresso<br />de verdad</h2>
                <p className="bh-texto">Cuatro barras en Puebla, café de especialidad molido al momento y baristas que ya se saben tu nombre.</p>
                <dl className="bh-datos">
                  <div><dt>18 g</dt><dd>de café por shot</dd></div>
                  <div><dt>9 bar</dt><dd>de presión</dd></div>
                  <div><dt>25 s</dt><dd>de extracción</dd></div>
                </dl>
                <LarryDice>Soy Larry, el de la casa. Baja tantito y te enseño cómo funciona.</LarryDice>
              </Capa>

              {/* 02 · el espresso */}
              <Capa desde={1.98} hasta={2.34} className="bh-texto-escena">
                <p className="bh-num">02 — El espresso</p>
                <h2 className="bh-titulo grande">Y no cae<br />en una taza…</h2>
              </Capa>
              <Capa desde={2.58} hasta={2.98} className="bh-texto-escena">
                <h2 className="bh-titulo grande"><em>…cae en<br />tu termo.</em></h2>
                <p className="bh-texto">Tu termo es tu credencial: en la barra lo leen y te sirven tu café del día. Sin pagar, sin fila.</p>
                <LarryDice>¿El de la crema? Ese soy yo.</LarryDice>
              </Capa>

              {/* 03 · tu termo */}
              <Capa desde={3.34} hasta={3.98} className="bh-panel-termo">
                <p className="bh-num">03 — Tu termo</p>
                <h2 className="bh-titulo">Elige<br />el tuyo</h2>
                <div className="bh-modelos">
                  {MODELOS.map((m) => {
                    const muestra = t.modelo === m.id ? t : termosDe(m.id)[0];
                    return (
                      <button key={m.id} type="button" className={t.modelo === m.id ? 'activo' : ''} onClick={() => setTermo(muestra.id)}>
                        <TermoPlano color={muestra.id} size={30} /><b>{m.corto}</b>
                      </button>
                    );
                  })}
                </div>
                <div className="bh-colores">
                  {termosDe(t.modelo).map((x) => (
                    <button key={x.id} type="button" className={termo === x.id ? 'activo' : ''} onClick={() => setTermo(x.id)}>
                      <i style={{ background: x.cuerpo }} />{x.color}
                    </button>
                  ))}
                </div>
                <label className="bh-grabado">
                  <span>Grábale tu nombre</span>
                  <input value={nombre} onChange={(ev) => setNombre(ev.target.value.slice(0, 14))} placeholder="Tu nombre" maxLength={14} />
                </label>
                <button type="button" className="bh-boton lleno" onClick={() => ir('club')}>Lo quiero <ArrowRight size={16} /></button>
                <LarryDice className="solo-ancho">Yo salgo en el vaso blanco. Nomás digo.</LarryDice>
              </Capa>

              {/* 04 · el club */}
              <Capa desde={4.22} hasta={4.98} className="bh-club">
                <div className="bh-club-texto">
                  <p className="bh-num">04 — El club</p>
                  <h2 className="bh-titulo">Uno al día.<br />Todo el mes.</h2>
                  <p className="bh-texto">Por {dinero(e.club.precio)} te llevas tu termo y {e.club.dias} días de café: un americano gratis cada mañana y todo lo demás {Math.round(e.club.descuento * 100)}% más barato.</p>
                  <p className="bh-cuenta">
                    <span>{dinero(americano)} × {e.club.dias} mañanas = <s>{dinero(americano * e.club.dias)}</s></span>
                    <b>En el club: {dinero(e.club.precio)}</b>
                  </p>
                  {vigente ? (
                    <button type="button" className="bh-boton lleno" onClick={() => ir('tu')}>Ya eres socio · ver tu club <ArrowRight size={16} /></button>
                  ) : (
                    <button type="button" className="bh-boton lleno" onClick={() => setUniendo(true)}>Hazte socio · {dinero(e.club.precio)} <ArrowRight size={16} /></button>
                  )}
                </div>
                <div className="bh-calendario">
                  <p className="bh-calendario-cab"><b className="bh-dias-cuenta">0</b> cafés de {e.club.dias}</p>
                  <div className="bh-dias">
                    {Array.from({ length: e.club.dias }, (_, i) => <span key={i} className="bh-dia"><em>{i + 1}</em><Isotipo size={18} color="#151413" grosor={11} /></span>)}
                  </div>
                  <div className="bh-calendario-larry">
                    <span>Ya hice cuentas:<br />sale regalado.</span>
                    <Larry size={74} color="#F7F2E8" />
                  </div>
                </div>
              </Capa>

              {/* 05 · menú */}
              <Capa desde={5.22} hasta={5.98} className="bh-menu-capa">
                <Menu e={e} socio={socio} ir={ir} abrirApp={abrirApp} />
              </Capa>

              {/* 06 · sucursales */}
              <Capa desde={6.22} hasta={6.6} className="bh-sucs-capa">
                <Sucursales e={e} socio={socio} ir={ir} abrirApp={abrirApp} />
              </Capa>

              {/* 07 · tu club */}
              <Capa desde={6.84} hasta={99} className="bh-tu-capa">
                {socio ? <Cuenta e={e} socio={socio} abrirApp={abrirApp} /> : <Entrar e={e} ir={ir} />}
              </Capa>
            </div>
          </div>
        </div>
      </div>

      <header className="bh-cab">
        <button type="button" className="bh-cab-marca" onClick={() => ir('portada')} aria-label="Inicio"><Wordmark alto={ancho ? 28 : 22} /></button>
        {ancho && (
          <nav className="bh-cab-nav">
            {['termo', 'club', 'menu', 'sucursales'].map((id) => (
              <button key={id} type="button" className={ESCENAS[escena].id === id ? 'activo' : ''} onClick={() => ir(id)}>{ESCENAS.find((s) => s.id === id).nombre}</button>
            ))}
          </nav>
        )}
        <button type="button" className={`bh-cab-entrar ${socio ? 'con' : ''}`} onClick={() => ir('tu')}>
          {socio ? <><TermoPlano color={socio.termo} size={16} />{nombreCorto(socio.nombre)}</> : 'Entrar'}
        </button>
        <i className="bh-avance"><b ref={barraProg} /></i>
      </header>

      <footer className="bh-pie">
        <div className="bh-pie-escena">
          <button type="button" onClick={() => ir(ESCENAS[Math.max(0, escena - 1)].id)} disabled={escena === 0} aria-label="Escena anterior"><ChevronLeft size={16} /></button>
          <span><b>{String(escena + 1).padStart(2, '0')}</b> / {String(ESCENAS.length).padStart(2, '0')} · {ESCENAS[escena].nombre}</span>
          <button type="button" onClick={() => ir(ESCENAS[Math.min(ULTIMA, escena + 1)].id)} disabled={escena === ULTIMA} aria-label="Escena siguiente"><ChevronRight size={16} /></button>
        </div>
        <div className="bh-pie-der">
          <button type="button" className="bh-creditos" onClick={() => setCreditos(true)}>Créditos 3D</button>
          <FirmaKaizen />
        </div>
      </footer>

      {creditos && (
        <Ventana titulo="Créditos 3D" alCerrar={() => setCreditos(false)} ancho={460}>
          <ul className="bh-creditos-lista">
            {CREDITOS_3D.map((c) => (
              <li key={c.url}><b>{c.que}</b><span>por <a href={c.url} target="_blank" rel="noreferrer">{c.autor}</a> · Sketchfab · CC BY 4.0</span></li>
            ))}
          </ul>
          <p className="bh-creditos-nota">Modelos usados con su licencia; colores, estampas y nombres grabados son de esta demo.</p>
        </Ventana>
      )}

      <AnimatePresence>
        {!listo && (
          <motion.div className="bh-carga" exit={{ opacity: 0, transition: { duration: 0.6 } }}>
            <Larry size={70} color="#EDB23B" trazo />
            <p>Preparando la barra…</p>
            <i><b style={{ width: `${Math.round(carga * 100)}%` }} /></i>
          </motion.div>
        )}
      </AnimatePresence>

      {uniendo && <Unirse e={e} termo={termo} setTermo={setTermo} nombre={nombre} setNombre={setNombre} alCerrar={() => setUniendo(false)} alListo={() => { setUniendo(false); setTimeout(() => ir('tu'), 400); }} />}

      <AnimatePresence>
        {appAbierta && (
          <motion.div className="bc-cajon-velo" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(ev) => { if (ev.target === ev.currentTarget) setAppAbierta(false); }}>
            <motion.aside className="bc-cajon" initial={{ x: 460 }} animate={{ x: 0 }} exit={{ x: 460 }} transition={{ type: 'spring', stiffness: 260, damping: 30 }}>
              <button type="button" className="bc-cajon-x" onClick={() => setAppAbierta(false)} aria-label="Cerrar"><X size={18} /></button>
              <p className="bc-cajon-nota">La misma cuenta en la web y en la app</p>
              <div className="bc-cajon-app">
                <Suspense fallback={<div className="bc-cargando" />}><App incrustada inicio="pedir" /></Suspense>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── hazte socio (ventana) ───────────────────────────────────────────────────
function Unirse({ e, termo, setTermo, nombre, setNombre, alCerrar, alListo }) {
  const [suc, setSuc] = useState('upaep');
  const [paso, setPaso] = useState('datos');
  const t = termoDe(termo);
  const listo = nombre.trim().length >= 2;
  const unirse = () => {
    hacerseSocio({ nombre: nombre.trim(), termo, suc });
    avisar('¡Bienvenido al club! 🦙');
    alListo();
  };
  return (
    <Ventana titulo={paso === 'datos' ? 'Únete al club' : `Pagar · ${dinero(e.club.precio)}`} alCerrar={alCerrar} ancho={440}>
      {paso === 'datos' ? (
        <div className="bh-unirse">
          <div className="bh-unirse-termo">
            <TermoPlano color={termo} nombre={nombre} size={64} />
            <div>
              <b>{t.nombre}</b>
              <span>{e.club.dias} días de club · café diario de {e.club.desde} a {e.club.hasta}</span>
              <div className="bh-unirse-colores">{MODELOS.flatMap((m) => termosDe(m.id)).map((x) => (
                <button key={x.id} type="button" className={termo === x.id ? 'activo' : ''} onClick={() => setTermo(x.id)} title={x.nombre}><TermoPlano color={x.id} size={14} /></button>
              ))}</div>
            </div>
          </div>
          <label className="bh-campo"><span>Nombre (va grabado en tu termo)</span><input value={nombre} onChange={(ev) => setNombre(ev.target.value.slice(0, 14))} placeholder="Tu nombre" /></label>
          <div className="bh-campo"><span>Lo recoges en</span>
            <div className="bh-chips">{SUCURSALES.map((s) => <button key={s.id} type="button" className={suc === s.id ? 'activo' : ''} onClick={() => setSuc(s.id)}>{s.nombre}</button>)}</div>
          </div>
          <button type="button" className="bc-boton lleno grande" disabled={!listo} onClick={() => setPaso('pago')}>{listo ? `Seguir · ${dinero(e.club.precio)}` : 'Escribe tu nombre para seguir'}</button>
        </div>
      ) : (
        <>
          <p className="bc-resumen-pago">{t.nombre} con “{nombre.trim()}” · {e.club.dias} días · recoges en {sucursalDe(suc).nombre}</p>
          <PagoPrueba total={e.club.precio} alPagar={unirse} boton="Pagar" />
        </>
      )}
    </Ventana>
  );
}

// ── 05 · menú ───────────────────────────────────────────────────────────────
function Menu({ e, socio, ir, abrirApp }) {
  const [cat, setCat] = useState('especial');
  const [abierto, setAbierto] = useState(null);
  const pista = useRef(null);
  const items = MENU.filter((m) => m.cat === cat);
  const mover = (d) => pista.current?.scrollBy({ left: d * 300, behavior: 'smooth' });
  const it = abierto ? itemDe(abierto) : null;
  return (
    <div className="bh-menu">
      <div className="bh-menu-cab">
        <div>
          <p className="bh-num">05 — El menú</p>
          <h2 className="bh-titulo">Lo de diario<br /><em>y lo del mes</em></h2>
        </div>
        <p className="bh-menu-nota"><Isotipo size={24} color="#EDB23B" /> Socios: americano gratis en su termo de {e.club.desde} a {e.club.hasta} y todo lo demás {Math.round(e.club.descuento * 100)}% menos.</p>
      </div>
      <div className="bh-tabs">
        {CATEGORIAS.map((x) => <button key={x.id} type="button" className={cat === x.id ? 'activo' : ''} onClick={() => setCat(x.id)}>{x.nombre}</button>)}
        <span className="bh-tabs-flechas">
          <button type="button" onClick={() => mover(-1)} aria-label="Anterior"><ChevronLeft size={17} /></button>
          <button type="button" onClick={() => mover(1)} aria-label="Siguiente"><ChevronRight size={17} /></button>
        </span>
      </div>
      <div className="bh-productos" ref={pista}>
        <AnimatePresence mode="popLayout">
          {items.map((m, i) => (
            <motion.button key={m.id} type="button" className="bh-producto" onClick={() => setAbierto(m.id)}
              initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0, transition: { delay: i * 0.05 } }} exit={{ opacity: 0, y: -16 }}>
              <span className="bh-producto-vaso"><Vaso v={m.v} size={100} /></span>
              <b>{m.nombre}</b>
              <span className="bh-precios"><s>{dinero(precioDe(e, m.id))}</s><em>socio {dinero(precioSocioDe(e, m.id))}</em></span>
              {m.gratis && <i className="bh-sello">Gratis en la mañana</i>}
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
      {it && (
        <Ventana titulo={it.nombre} alCerrar={() => setAbierto(null)} ancho={520}>
          <div className="bh-ficha">
            <span className="bh-ficha-vaso"><Vaso v={it.v} size={150} /></span>
            <div>
              <p className="bh-ficha-cat">{CATEGORIAS.find((x) => x.id === it.cat).nombre}</p>
              <p className="bh-ficha-texto">{it.texto}</p>
              <p className="bh-precios grande"><s>{dinero(precioDe(e, it.id))}</s><em>socio {dinero(precioSocioDe(e, it.id))}</em></p>
              <button type="button" className="bc-boton lleno" onClick={() => { setAbierto(null); if (socio) abrirApp(); else ir('tu'); }}>
                {socio ? 'Pedir para recoger' : 'Entra para pedirlo'} <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </Ventana>
      )}
    </div>
  );
}

// ── 06 · sucursales ─────────────────────────────────────────────────────────
function proyectar(lat, lng) {
  const x = ((lng - -98.2215) / (-98.1920 - -98.2215)) * 100;
  const y = ((19.0535 - lat) / (19.0535 - 19.0225)) * 100;
  return { x, y };
}
function Sucursales({ e, socio, ir, abrirApp }) {
  const [sel, setSel] = useState('upaep');
  const s = sucursalDe(sel);
  const f = filaDe(e, sel);
  const calles = useMemo(() => {
    const l = [];
    for (let i = -2; i < 14; i++) l.push(`M${i * 9 - 10} -10 L${i * 9 + 22} 110`);
    for (let i = -2; i < 14; i++) l.push(`M-10 ${i * 9} L110 ${i * 9 - 18}`);
    return l;
  }, []);
  return (
    <div className="bh-sucs">
      <div className="bh-sucs-cab">
        <p className="bh-num">06 — Sucursales</p>
        <h2 className="bh-titulo">Cuatro barras,<br /><em>una fila en vivo</em></h2>
      </div>
      <div className="bh-sucs-cuerpo">
        <div className="bh-mapa">
          <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            {calles.map((d) => <path key={d} d={d} className="calle" />)}
            <path d="M-5 30 C20 34 40 28 62 36 S96 52 108 50" className="avenida" />
            <path d="M30 -5 C34 20 40 46 38 70 S40 96 44 108" className="avenida" />
            <path d="M-5 78 C24 74 52 82 80 76 S100 70 108 72" className="avenida" />
          </svg>
          {SUCURSALES.map((x) => {
            const p = proyectar(x.lat, x.lng);
            const fx = filaDe(e, x.id);
            return (
              <button key={x.id} type="button" className={`bh-pin ${sel === x.id ? 'activo' : ''}`} style={{ left: `${p.x}%`, top: `${p.y}%` }} onClick={() => setSel(x.id)}>
                <i className={fx.n > 5 ? 'pico' : ''} /><span>{x.nombre}</span>
              </button>
            );
          })}
          {(() => { const p = proyectar(PROXIMA.lat, PROXIMA.lng); return <div className="bh-pin pronto" style={{ left: `${p.x}%`, top: `${p.y}%` }}><i /><span>{PROXIMA.nombre} · 2026</span></div>; })()}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={sel} className="bh-suc-ficha" initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.28 }}>
            <h3>{s.nombre}</h3>
            <p className="bh-suc-zona"><MapPin size={14} /> {s.zona}</p>
            <dl className="bh-suc-datos">
              <div><dt>Horario</dt><dd>{s.abre}:00 – {s.cierra}:00</dd></div>
              <div><dt>Café gratis</dt><dd>{e.club.desde}:00 – {e.club.hasta}:00</dd></div>
              <div><dt>Ahora</dt><dd><span className={`bh-pulso ${f.n > 5 ? 'pico' : ''}`} />{f.texto} · ~{f.minutos} min</dd></div>
            </dl>
            <button type="button" className="bh-boton lleno" onClick={() => (socio ? abrirApp() : ir('tu'))}>
              {socio ? `Pedir en ${s.nombre}` : 'Entra para pedir aquí'} <ArrowRight size={16} />
            </button>
            <p className="bh-pronto"><b>Muy pronto:</b> el club llega al Centro Histórico.</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

// ── 07 · tu club ────────────────────────────────────────────────────────────
function Entrar({ e, ir }) {
  const [codigo, setCodigo] = useState('');
  const [error, setError] = useState('');
  const entrar = (valor) => {
    const v = String(valor || '').trim();
    const s = socioPorCodigo(e, v) || e.socios.find((x) => x.correo && x.correo.toLowerCase() === v.toLowerCase());
    if (!s) { setError('No encontramos ese termo o correo. Prueba con una cuenta de prueba.'); return; }
    setError(''); iniciarSesion(s.id); avisar(`Hola, ${nombreCorto(s.nombre)} ☕`);
  };
  useLector(entrar);
  return (
    <div className="bh-entrar">
      <p className="bh-num">07 — Tu club</p>
      <h2 className="bh-titulo">Acerca tu termo<br /><em>y entra</em></h2>
      <p className="bh-texto">Con el código de tu termo o tu correo ves tu café de hoy, tus días de club, tus bebidas desbloqueadas y pides para recoger sin fila.</p>
      <form className="bh-entrar-forma" onSubmit={(ev) => { ev.preventDefault(); entrar(codigo); }}>
        <label className="bh-campo"><span>Código del termo o correo</span><input value={codigo} onChange={(ev) => setCodigo(ev.target.value)} placeholder="BC-0142 o tu@correo.mx" autoComplete="off" /></label>
        {error && <p className="bh-error">{error}</p>}
        <button type="submit" className="bh-boton lleno">Entrar <ArrowRight size={16} /></button>
        <div className="bh-pruebas">
          <span>Cuentas de prueba</span>
          <button type="button" onClick={() => entrar('BC-0142')}><b>Andrea</b> socia activa · BC-0142</button>
          <button type="button" onClick={() => entrar('BC-0388')}><b>Diego</b> club vencido · BC-0388</button>
        </div>
        <button type="button" className="bh-link" onClick={() => ir('termo')}>¿Aún no eres socio? Elige tu termo</button>
      </form>
    </div>
  );
}

function Cuenta({ e, socio, abrirApp }) {
  const st = estadoCafe(e, socio);
  const dias = diasRestantes(e, socio);
  const vigente = activo(e, socio);
  const retos = retosDe(e, socio);
  const probadas = Array.isArray(socio.probadas) ? socio.probadas : [];
  const [renovando, setRenovando] = useState(false);
  return (
    <div className="bh-cuenta">
      <div className="bh-cuenta-cab">
        <div>
          <p className="bh-num">07 — Tu club</p>
          <h2 className="bh-titulo">Hola, {nombreCorto(socio.nombre)}</h2>
        </div>
        <button type="button" className="bh-boton suave" onClick={() => { cerrarSesion(); avisar('Sesión cerrada'); }}><LogOut size={15} /> Salir</button>
      </div>
      <div className="bh-cuenta-rejilla">
        <div className={`bh-tarjeta cafe ${st.ok ? 'ok' : st.usado ? 'usado' : 'no'}`}>
          <p className="bh-tarjeta-sobre">Tu café de hoy</p>
          <h3>{st.ok ? 'Te está esperando' : st.usado ? 'Ya lo tomaste' : vigente ? 'Fuera de horario' : 'Club vencido'}</h3>
          <p>{st.motivo}</p>
          <div className="bh-pase"><CodigoPase codigo={socio.codigo} size={78} /><div><b>{socio.codigo}</b><span>La barra lee tu termo o este código.</span></div></div>
        </div>
        <div className="bh-tarjeta club">
          <p className="bh-tarjeta-sobre">Tu membresía</p>
          <div className="bh-anillo" style={{ '--p': vigente ? Math.max(0.04, dias / e.club.dias) : 0 }}><b>{vigente ? dias : 0}</b><span>días</span></div>
          <p>{vigente ? `Vence el ${fechaCorta(socio.vence)}` : `Venció el ${fechaCorta(socio.vence)}`}</p>
          <button type="button" className="bh-boton lleno" onClick={() => setRenovando(true)}>{vigente ? 'Renovar' : 'Renovar ahora'} · {dinero(e.club.precio)}</button>
        </div>
        <div className="bh-tarjeta pedir">
          <p className="bh-tarjeta-sobre">Pide antes de llegar</p>
          <h3>Sin fila, a tu hora.</h3>
          <p>{sucursalDe(socio.suc).nombre}: {filaDe(e, socio.suc).texto.toLowerCase()} ahora. Te avisamos cuando esté listo.</p>
          <button type="button" className="bh-boton lleno" onClick={abrirApp}>Pedir ahora <ArrowRight size={16} /></button>
        </div>
        <div className="bh-tarjeta retos">
          <p className="bh-tarjeta-sobre">Bebidas desbloqueadas · {probadas.length}/12</p>
          <div className="bh-mini-vasos">
            {MENU.filter((m) => m.cat !== 'pan').slice(0, 12).map((m) => (
              <span key={m.id} className={probadas.includes(m.id) ? 'si' : ''} title={m.nombre}><Vaso v={m.v} size={24} logo={false} /></span>
            ))}
          </div>
          <ul className="bh-retos">
            {retos.filter((r) => !r.hecho).slice(0, 2).map((r) => (
              <li key={r.id}><span>{r.titulo}</span><i><b style={{ width: `${(r.v / r.meta) * 100}%` }} /></i><em>{r.v}/{r.meta} · {r.premio}</em></li>
            ))}
          </ul>
        </div>
      </div>
      {renovando && (
        <Ventana titulo="Renovar tu club" alCerrar={() => setRenovando(false)} ancho={420}>
          <p className="bc-resumen-pago">{e.club.dias} días más de café gratis cada mañana y precio de socio. {NEGOCIO.nombre}.</p>
          <PagoPrueba total={e.club.precio} alPagar={() => { renovar(socio.id); setRenovando(false); avisar('Club renovado ☕'); }} boton="Pagar" />
        </Ventana>
      )}
    </div>
  );
}
