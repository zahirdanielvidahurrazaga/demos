import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, LogOut, MapPin, Maximize2, Minimize2 } from 'lucide-react';
import {
  CATEGORIAS, CREDITOS_3D, MENU, MODELOS, NEGOCIO, PROXIMA, SUCURSALES,
  activo, ahoraDe, cerrarSesion, diasRestantes, dinero, estadoCafe, fechaCorta, filaDe, iniciarSesion,
  itemDe, nombreCorto, precioDe, precioSocioDe, renovar, retosDe, socioPorCodigo, sucursalDe, termoDe, termosDe, useBarista, yo,
} from './datos';
import { CodigoPase, Isotipo, TermoPlano, Vaso, Wordmark } from './marca';
import { FirmaKaizen, PagoPrueba, Ventana, avisar, useLector, usePantallaCompleta } from './comun';
import LarryVivo from './LarryVivo';
import Unirse from './Unirse';
import './club.css';

const TermoVitrina = lazy(() => import('./TermoVitrina'));

// ─────────────────────────────────────────────────────────────────────────────
// SITIO v3 «CLUB» (15-dic-2026). Pedido de Zahir: que VENDA y sirva de portal,
// muy pegado a su marca y con Larry de protagonista. Lo de antes (la historia 3D
// con la F18) sigue en ?sitio=3d. Aquí: secciones normales, Larry dibujado que
// se dibuja solo (6 poses de Gemini, cuenta de Zahir), y el ÚNICO 3D es la
// vitrina del termo. Colores de su marca (crema, teal, naranja, mostaza, negro).
// ?letra=fraunces|dmserif|young|merri para comparar titulares.
// ─────────────────────────────────────────────────────────────────────────────

const SECCIONES = [
  { id: 'inicio', nombre: 'Inicio', larry: 'saluda', dice: '¡Hola! Soy Larry.' },
  { id: 'club', nombre: 'Club', larry: 'sello', dice: 'Así de fácil.' },
  { id: 'termo', nombre: 'Termo', larry: 'termo', dice: 'Ese color te queda.' },
  { id: 'menu', nombre: 'Menú', larry: 'enamorado', dice: 'Yo voy por un latte.' },
  { id: 'sucursales', nombre: 'Sucursales', larry: 'camina', dice: 'Te veo en la barra.' },
  { id: 'larry', nombre: 'Larry', larry: 'duerme', dice: 'Cero estrés…' },
  { id: 'tu', nombre: 'Mi club', larry: 'saluda', dice: '¿Entramos?' },
];
const MENU_NAV = ['club', 'termo', 'menu', 'sucursales', 'larry'];
const LETRAS = {
  fraunces: "'Fraunces', Georgia, serif",
  dmserif: "'DM Serif Display', Georgia, serif",
  young: "'Young Serif', Georgia, serif",
  merri: "'Merriweather', Georgia, serif",
};
const FUENTES = 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,900&family=DM+Serif+Display&family=Young+Serif&family=Merriweather:wght@900&family=Caveat+Brush&display=swap';

function abierta(e, s) {
  const h = new Date(ahoraDe(e)).getHours();
  return h >= s.abre && h < s.cierra;
}

export default function SitioClub({ alAbrirApp }) {
  const e = useBarista();
  const socio = yo(e);
  const completa = usePantallaCompleta();
  const rollo = useRef(null);
  const [actual, setActual] = useState('inicio');
  const [arriba, setArriba] = useState(true);
  const [termo, setTermo] = useState('vaso-blanco');
  const [nombre, setNombre] = useState('');
  const [uniendo, setUniendo] = useState(false);
  const [creditos, setCreditos] = useState(false);
  const letra = useMemo(() => {
    const l = new URLSearchParams(window.location.search).get('letra');
    return LETRAS[l] ? l : 'fraunces';
  }, []);

  useEffect(() => {
    if (document.getElementById('fuentes-barista-club')) return;
    const link = document.createElement('link');
    link.id = 'fuentes-barista-club'; link.rel = 'stylesheet'; link.href = FUENTES;
    document.head.appendChild(link);
  }, []);

  // qué sección se está viendo (para el menú y para lo que dice Larry)
  useEffect(() => {
    const r = rollo.current; if (!r) return undefined;
    const medir = () => {
      setArriba(r.scrollTop < 24);
      const mitad = r.scrollTop + r.clientHeight * 0.4;
      let cual = 'inicio';
      SECCIONES.forEach((s) => { const el = document.getElementById(`bk-${s.id}`); if (el && el.offsetTop <= mitad) cual = s.id; });
      setActual(cual);
    };
    medir();
    r.addEventListener('scroll', medir, { passive: true });
    return () => r.removeEventListener('scroll', medir);
  }, []);

  const ir = (id) => {
    const r = rollo.current; const el = document.getElementById(`bk-${id}`);
    if (!r || !el) return;
    const cab = r.querySelector('.bk-cab')?.offsetHeight || 0;
    r.scrollTo({ top: Math.max(0, el.offsetTop - (id === 'inicio' ? 0 : cab)), behavior: 'smooth' });
  };
  const unirme = () => (socio ? ir('tu') : setUniendo(true));
  const sec = SECCIONES.find((s) => s.id === actual) || SECCIONES[0];

  return (
    <div className="bk" style={{ '--bk-titulo': LETRAS[letra] }} data-letra={letra}>
      <div className="bk-rollo" ref={rollo}>
        <header className={`bk-cab ${arriba ? '' : 'solido'}`}>
          <button type="button" className="bk-marca" onClick={() => ir('inicio')} aria-label="Inicio">
            <Isotipo size={38} color="#FFF9EE" fondo="#1E6B67" />
            <Wordmark alto={22} color="#151413" colorClub="#E8672C" />
          </button>
          <nav className="bk-nav">
            {MENU_NAV.map((id) => (
              <button key={id} type="button" className={actual === id ? 'activo' : ''} onClick={() => ir(id)}>{SECCIONES.find((s) => s.id === id).nombre}</button>
            ))}
          </nav>
          <div className="bk-cab-der">
            <button type="button" className="bk-cab-entrar" onClick={() => ir('tu')}>{socio ? nombreCorto(socio.nombre) : 'Entrar'}</button>
            {!socio && <button type="button" className="bk-boton naranja chico" onClick={unirme}>Hazte socio</button>}
            <button type="button" className="bk-completa" onClick={completa.alternar} aria-label={completa.activa ? 'Salir de pantalla completa' : 'Pantalla completa'}>
              {completa.activa ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
          </div>
        </header>

        <Portada e={e} socio={socio} ir={ir} unirme={unirme} />
        <Cinta />
        <ComoFunciona e={e} unirme={unirme} />
        <ElTermo e={e} termo={termo} setTermo={setTermo} nombre={nombre} setNombre={setNombre} unirme={unirme} socio={socio} />
        <ElMenu e={e} socio={socio} ir={ir} abrirApp={alAbrirApp} />
        <Sucursales e={e} socio={socio} ir={ir} abrirApp={alAbrirApp} />
        <PorQueAlpaca />
        <section id="bk-tu" className="bk-sec bk-tu">
          {socio ? <Cuenta e={e} socio={socio} abrirApp={alAbrirApp} /> : <Entrar e={e} ir={ir} unirme={unirme} />}
        </section>

        <footer className="bk-pie">
          <div className="bk-pie-marca">
            <Wordmark alto={40} color="#FFF9EE" colorClub="#EDB23B" />
            <p>{NEGOCIO.lema}. Puebla.</p>
          </div>
          <div className="bk-pie-cols">
            <div><b>Sucursales</b>{SUCURSALES.map((s) => <span key={s.id}>{s.nombre}</span>)}<span className="pronto">{PROXIMA.nombre} · muy pronto</span></div>
            <div><b>El club</b><button type="button" onClick={() => ir('club')}>Cómo funciona</button><button type="button" onClick={() => ir('termo')}>Elige tu termo</button><button type="button" onClick={() => ir('tu')}>Mi club</button><button type="button" onClick={alAbrirApp}>La app</button></div>
            <div><b>Síguenos</b><a href={`https://instagram.com/${NEGOCIO.ig}`} target="_blank" rel="noreferrer">@{NEGOCIO.ig}</a><button type="button" onClick={() => setCreditos(true)}>Créditos 3D</button><a href="?rol=sitio&sitio=3d">Ver la versión 3D</a></div>
          </div>
          <div className="bk-pie-larry"><LarryVivo pose="saluda" alto={120} tinta="#FFF9EE" relleno="#151413" /></div>
          <FirmaKaizen />
        </footer>
      </div>

      <div className={`bk-guia ${arriba ? 'escondida' : ''}`} aria-hidden="true">
        <span className="bk-guia-globo" key={`g-${sec.id}`}>{sec.dice}</span>
        <LarryVivo key={sec.id} pose={sec.larry} alto={82} />
      </div>

      {uniendo && <Unirse e={e} termo={termo} setTermo={setTermo} nombre={nombre} setNombre={setNombre} alCerrar={() => setUniendo(false)} alListo={() => { setUniendo(false); setTimeout(() => ir('tu'), 400); }} />}
      {creditos && (
        <Ventana titulo="Créditos 3D" alCerrar={() => setCreditos(false)} ancho={460}>
          <ul className="bk-creditos">
            {CREDITOS_3D.map((c) => <li key={c.url}><b>{c.que}</b><a href={c.url} target="_blank" rel="noreferrer">{c.autor} · CC BY 4.0</a></li>)}
          </ul>
        </Ventana>
      )}
    </div>
  );
}

// ── portada ─────────────────────────────────────────────────────────────────
function Portada({ e, socio, ir, unirme }) {
  const mejor = useMemo(() => {
    const abiertas = SUCURSALES.filter((s) => abierta(e, s));
    if (!abiertas.length) return null;
    return abiertas.map((s) => ({ s, f: filaDe(e, s.id) })).sort((a, b) => a.f.n - b.f.n)[0];
  }, [e]);
  return (
    <section id="bk-inicio" className="bk-portada">
      <div className="bk-portada-texto">
        <p className="bk-sobre">Club de café · Puebla</p>
        <h1 className="bk-h1">Café <em>gratis</em><br />todas las<br />mañanas.</h1>
        <p className="bk-entrada">Trae tu termo, enséñalo en la barra y tu americano es gratis de {e.club.desde} a {e.club.hasta}, todos los días. {dinero(e.club.precio)} al mes.</p>
        <div className="bk-botones">
          <button type="button" className="bk-boton naranja" onClick={unirme}>{socio ? 'Ver mi club' : 'Hazte socio'} <ArrowRight size={17} /></button>
          <button type="button" className="bk-boton contorno" onClick={() => ir('club')}>Cómo funciona</button>
        </div>
        {mejor ? (
          <button type="button" className="bk-ahora" onClick={() => ir('sucursales')}>
            <i className={mejor.f.n > 5 ? 'pico' : ''} /> Abierto ahora · {mejor.s.nombre} · {mejor.f.texto.toLowerCase()}
          </button>
        ) : <p className="bk-ahora cerrado"><i /> Abrimos a las 7:00 · 4 sucursales</p>}
      </div>
      <div className="bk-portada-larry">
        <span className="bk-sol" />
        <span className="bk-globo">¡Hola! Soy Larry, la alpaca más esponjosita y cafetera.</span>
        <LarryVivo pose="saluda" alto={460} className="bk-larry-grande" />
      </div>
    </section>
  );
}

function Cinta() {
  const frases = ['Café gratis', 'Tu zona segura', 'Siempre sonriendo', 'Cero estrés', 'El café mexicano es mucho mejor'];
  const fila = [...frases, ...frases];
  return (
    <div className="bk-cinta" aria-hidden="true">
      <div className="bk-cinta-pista">
        {[0, 1].map((k) => <span key={k}>{fila.map((f, i) => <b key={`${k}-${i}`}>{f}<Isotipo size={22} color="#151413" /></b>)}</span>)}
      </div>
    </div>
  );
}

// ── cómo funciona ───────────────────────────────────────────────────────────
function useVisto(umbral = 0.3) {
  const ref = useRef(null);
  const [visto, setVisto] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el || visto) return undefined;
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { setVisto(true); io.disconnect(); } }, { threshold: umbral });
    io.observe(el); return () => io.disconnect();
  }, [visto, umbral]);
  return [ref, visto];
}

function ComoFunciona({ e, unirme }) {
  const americano = precioDe(e, 'americano');
  const mes = americano * e.club.dias;
  const [cal, visto] = useVisto(0.35);
  const pasos = [
    { pose: 'termo', t: 'Elige tu termo', d: `Vaso, termo de acero o el de 40 oz, con tu nombre grabado. Viene incluido al hacerte socio.` },
    { pose: 'camina', t: 'Pásalo por la barra', d: 'Tu termo es tu pase: lo acercas y ya sabemos quién eres. Sin tarjetas ni apps obligatorias.' },
    { pose: 'sello', t: 'Tu americano, gratis', d: `Uno al día, de ${e.club.desde} a ${e.club.hasta}, en cualquiera de las 4 barras. Lo demás, ${Math.round(e.club.descuento * 100)}% menos.` },
  ];
  return (
    <section id="bk-club" className="bk-sec bk-como">
      <p className="bk-num">01 — El club</p>
      <h2 className="bk-h2">Así de <em>fácil.</em></h2>
      <ol className="bk-pasos">
        {pasos.map((p, i) => (
          <li key={p.t}>
            <span className="bk-paso-n">{i + 1}</span>
            <LarryVivo pose={p.pose} alto={190} retraso={i * 0.25} />
            <h3>{p.t}</h3>
            <p>{p.d}</p>
          </li>
        ))}
      </ol>
      <div className={`bk-cuentas ${visto ? 'visto' : ''}`} ref={cal}>
        <div className="bk-cal" aria-hidden="true">
          {Array.from({ length: e.club.dias }, (_, i) => <span key={i} style={{ '--i': i }}><i /></span>)}
        </div>
        <div className="bk-cuentas-texto">
          <p className="bk-renglon"><span>Un americano</span><b>{dinero(americano)}</b></p>
          <p className="bk-renglon"><span>× {e.club.dias} mañanas</span><b className="tachado">{dinero(mes)}</b></p>
          <p className="bk-renglon grande"><span>Con el club</span><b>{dinero(e.club.precio)}</b></p>
          <p className="bk-ahorro">Te ahorras hasta <b>{dinero(mes - e.club.precio)}</b> al mes.</p>
          <button type="button" className="bk-boton negro" onClick={unirme}>Quiero mi café gratis <ArrowRight size={17} /></button>
        </div>
      </div>
    </section>
  );
}

// ── el termo (el único 3D) ──────────────────────────────────────────────────
function ElTermo({ e, termo, setTermo, nombre, setNombre, unirme, socio }) {
  const t = termoDe(termo);
  const [ref, cerca] = useVisto(0.01);
  return (
    <section id="bk-termo" className="bk-sec bk-termo" ref={ref}>
      <div className="bk-termo-escena">
        <span className="bk-termo-disco" style={{ background: t.claro ? '#1E6B67' : '#EDB23B' }} />
        {cerca && <Suspense fallback={<TermoPlano color={termo} nombre={nombre} size={260} className="bk-termo-plano" />}><TermoVitrina termo={termo} nombre={nombre.trim() || 'Tu nombre'} /></Suspense>}
        <p className="bk-termo-ayuda">Arrástralo para girarlo</p>
      </div>
      <div className="bk-termo-panel">
        <p className="bk-num">02 — Tu termo</p>
        <h2 className="bk-h2">Tu termo<br /><em>es tu pase.</em></h2>
        <div className="bk-modelos">
          {MODELOS.map((m) => (
            <button key={m.id} type="button" className={t.modelo === m.id ? 'activo' : ''} onClick={() => setTermo(termosDe(m.id)[0].id)}>{m.corto}</button>
          ))}
        </div>
        <div className="bk-colores">
          {termosDe(t.modelo).map((x) => (
            <button key={x.id} type="button" className={termo === x.id ? 'activo' : ''} onClick={() => setTermo(x.id)} title={x.nombre}>
              <span style={{ background: x.cuerpo }} />{x.color}
            </button>
          ))}
        </div>
        <label className="bk-grabado">
          <span>Grabado</span>
          <input value={nombre} onChange={(ev) => setNombre(ev.target.value.slice(0, 14))} placeholder="Escribe tu nombre" />
        </label>
        <div className="bk-termo-precio">
          <div><b>{t.nombre}</b><span>Incluido con tu primer mes · {dinero(e.club.precio)}</span></div>
          <button type="button" className="bk-boton naranja" onClick={unirme}>{socio ? 'Ver mi club' : 'Lo quiero'} <ArrowRight size={17} /></button>
        </div>
      </div>
    </section>
  );
}

// ── menú ────────────────────────────────────────────────────────────────────
function ElMenu({ e, socio, ir, abrirApp }) {
  const [cat, setCat] = useState('caliente');
  const [abierto, setAbierto] = useState(null);
  const items = MENU.filter((m) => m.cat === cat);
  const it = abierto ? itemDe(abierto) : null;
  return (
    <section id="bk-menu" className="bk-sec bk-menu">
      <div className="bk-menu-cab">
        <div>
          <p className="bk-num">03 — El menú</p>
          <h2 className="bk-h2 gigante">El menú</h2>
        </div>
        <p className="bk-menu-nota">Precio de socio en cada bebida. El americano de la mañana, gratis.</p>
      </div>
      <div className="bk-tabs">
        {CATEGORIAS.map((x) => <button key={x.id} type="button" className={cat === x.id ? 'activo' : ''} onClick={() => setCat(x.id)}>{x.nombre}</button>)}
      </div>
      <div className="bk-productos" key={cat}>
        {items.map((m, i) => (
          <button key={m.id} type="button" className="bk-producto" style={{ '--i': i }} onClick={() => setAbierto(m.id)}>
            <span className="bk-producto-vaso"><Vaso v={m.v} size={112} /></span>
            <b>{m.nombre}</b>
            <span className="bk-precios"><s>{dinero(precioDe(e, m.id))}</s><em>socio {dinero(precioSocioDe(e, m.id))}</em></span>
            {m.gratis && <i className="bk-sello">Gratis de {e.club.desde} a {e.club.hasta}</i>}
          </button>
        ))}
      </div>
      {it && (
        <Ventana titulo={it.nombre} alCerrar={() => setAbierto(null)} ancho={500}>
          <div className="bk-ficha">
            <span className="bk-ficha-vaso"><Vaso v={it.v} size={150} /></span>
            <div>
              <p className="bk-ficha-cat">{CATEGORIAS.find((x) => x.id === it.cat).nombre}</p>
              <p className="bk-ficha-texto">{it.texto}</p>
              <p className="bk-precios grande"><s>{dinero(precioDe(e, it.id))}</s><em>socio {dinero(precioSocioDe(e, it.id))}</em></p>
              <button type="button" className="bc-boton lleno" onClick={() => { setAbierto(null); if (socio) abrirApp(); else ir('tu'); }}>
                {socio ? 'Pedir para recoger' : 'Entra para pedirlo'} <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </Ventana>
      )}
    </section>
  );
}

// ── sucursales (sobre su azulejo negro) ─────────────────────────────────────
function Sucursales({ e, socio, ir, abrirApp }) {
  return (
    <section id="bk-sucursales" className="bk-sec bk-sucs">
      <div className="bk-sucs-cab">
        <p className="bk-num">04 — Sucursales</p>
        <h2 className="bk-h2">Cuatro barras,<br /><em>la fila en vivo.</em></h2>
      </div>
      <div className="bk-sucs-lista">
        {SUCURSALES.map((s) => {
          const f = filaDe(e, s.id);
          const ab = abierta(e, s);
          return (
            <article key={s.id} className="bk-suc">
              <h3>{s.nombre}</h3>
              <p className="bk-suc-zona"><MapPin size={14} /> {s.zona}</p>
              <p className="bk-suc-hora">{s.abre}:00 – {s.cierra}:00 · café gratis {e.club.desde}–{e.club.hasta}</p>
              <p className={`bk-suc-fila ${!ab ? 'cerrada' : f.n > 5 ? 'pico' : ''}`}><i />{ab ? `${f.texto} · ~${f.minutos} min` : 'Cerrada ahora'}</p>
              <button type="button" className="bk-suc-pedir" onClick={() => (socio ? abrirApp() : ir('tu'))}>{socio ? 'Pedir aquí' : 'Entra para pedir'} <ArrowRight size={15} /></button>
            </article>
          );
        })}
        <article className="bk-suc pronto">
          <h3>{PROXIMA.nombre}</h3>
          <p className="bk-suc-zona">Muy pronto · 2026</p>
          <LarryVivo pose="camina" alto={110} tinta="#FFF9EE" relleno="#151413" />
        </article>
      </div>
    </section>
  );
}

// ── ¿por qué una alpaca? ────────────────────────────────────────────────────
function PorQueAlpaca() {
  const razones = [
    { pose: 'enamorado', t: 'Siempre está sonriendo', d: 'Así queremos que salgas de la barra, todos los días.' },
    { pose: 'duerme', t: 'Cero estrés', d: 'Las alpacas no tienen prisa. Aquí vienes a bajarle dos rayitas.' },
    { pose: 'camina', t: 'Tu zona segura', d: 'Compañía para estudiar, trabajar o platicar. Un lugar que se siente tuyo.' },
  ];
  return (
    <section id="bk-larry" className="bk-sec bk-alpaca">
      <p className="bk-num">05 — Larry</p>
      <h2 className="bk-h2">¿Por qué<br /><em>una alpaca?</em></h2>
      <div className="bk-razones">
        {razones.map((r, i) => (
          <article key={r.t} className="bk-razon">
            <LarryVivo pose={r.pose} alto={170} retraso={i * 0.2} />
            <h3>{r.t}</h3>
            <p>{r.d}</p>
          </article>
        ))}
      </div>
      <div className="bk-merch">
        <div>
          <p className="bk-sobre">Nos lo pidieron en los comentarios</p>
          <h3>El vaso y el popote de Larry <em>vienen en camino.</em></h3>
          <p>Edición limitada para socios. Déjanos avisarte cuando salgan.</p>
          <button type="button" className="bk-boton negro" onClick={() => avisar('Te avisamos cuando salga 🦙')}>Avísame <ArrowRight size={17} /></button>
        </div>
        <div className="bk-merch-arte">
          <TermoPlano color="vaso-blanco" nombre="Larry" size={210} />
          <LarryVivo pose="termo" alto={190} />
        </div>
      </div>
    </section>
  );
}

// ── mi club: entrar / cuenta ────────────────────────────────────────────────
function Entrar({ e, ir, unirme }) {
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
    <div className="bk-entrar">
      <div className="bk-entrar-texto">
        <p className="bk-num">06 — Mi club</p>
        <h2 className="bk-h2">Acerca tu termo<br /><em>y entra.</em></h2>
        <p className="bk-entrada">Ves tu café de hoy, tus días de club y tus bebidas desbloqueadas, y pides para recoger sin fila. Es la misma cuenta que la app.</p>
      </div>
      <form className="bk-entrar-forma" onSubmit={(ev) => { ev.preventDefault(); entrar(codigo); }}>
        <label className="bk-campo"><span>Código del termo o correo</span><input value={codigo} onChange={(ev) => setCodigo(ev.target.value)} placeholder="BC-0142 o tu@correo.mx" autoComplete="off" /></label>
        {error && <p className="bk-error">{error}</p>}
        <button type="submit" className="bk-boton negro ancho">Entrar <ArrowRight size={16} /></button>
        <div className="bk-pruebas">
          <span>Cuentas de prueba</span>
          <button type="button" onClick={() => entrar('BC-0142')}><b>Andrea</b> socia activa · BC-0142</button>
          <button type="button" onClick={() => entrar('BC-0388')}><b>Diego</b> club vencido · BC-0388</button>
        </div>
        <button type="button" className="bk-link" onClick={() => { ir('termo'); setTimeout(unirme, 600); }}>¿Aún no eres socio? Únete aquí</button>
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
    <div className="bk-cuenta">
      <div className="bk-cuenta-cab">
        <div>
          <p className="bk-num">06 — Mi club</p>
          <h2 className="bk-h2">Hola, <em>{nombreCorto(socio.nombre)}.</em></h2>
        </div>
        <button type="button" className="bk-boton contorno chico" onClick={() => { cerrarSesion(); avisar('Sesión cerrada'); }}><LogOut size={15} /> Salir</button>
      </div>
      <div className="bk-cuenta-rejilla">
        <div className={`bk-tarjeta cafe ${st.ok ? 'ok' : st.usado ? 'usado' : 'no'}`}>
          <p className="bk-tarjeta-sobre">Tu café de hoy</p>
          <h3>{st.ok ? 'Te está esperando' : st.usado ? 'Ya lo tomaste' : vigente ? 'Fuera de horario' : 'Club vencido'}</h3>
          <p>{st.motivo}</p>
          <div className="bk-pase"><CodigoPase codigo={socio.codigo} size={78} /><div><b>{socio.codigo}</b><span>La barra lee tu termo o este código.</span></div></div>
          <LarryVivo pose={st.ok ? 'sello' : st.usado ? 'enamorado' : 'duerme'} alto={120} className="bk-tarjeta-larry" />
        </div>
        <div className="bk-tarjeta club">
          <p className="bk-tarjeta-sobre">Tu membresía</p>
          <div className="bk-anillo" style={{ '--p': vigente ? Math.max(0.04, dias / e.club.dias) : 0 }}><b>{vigente ? dias : 0}</b><span>días</span></div>
          <p>{vigente ? `Vence el ${fechaCorta(socio.vence)}` : `Venció el ${fechaCorta(socio.vence)}`}</p>
          <button type="button" className="bk-boton naranja ancho" onClick={() => setRenovando(true)}>{vigente ? 'Renovar' : 'Renovar ahora'} · {dinero(e.club.precio)}</button>
        </div>
        <div className="bk-tarjeta pedir">
          <p className="bk-tarjeta-sobre">Pide antes de llegar</p>
          <h3>Sin fila, a tu hora.</h3>
          <p>{sucursalDe(socio.suc).nombre}: {filaDe(e, socio.suc).texto.toLowerCase()} ahora. Te avisamos cuando esté listo.</p>
          <button type="button" className="bk-boton negro ancho" onClick={abrirApp}>Pedir en la app <ArrowRight size={16} /></button>
        </div>
        <div className="bk-tarjeta retos">
          <p className="bk-tarjeta-sobre">Bebidas desbloqueadas · {probadas.length}/12</p>
          <div className="bk-mini-vasos">
            {MENU.filter((m) => m.cat !== 'pan').slice(0, 12).map((m) => (
              <span key={m.id} className={probadas.includes(m.id) ? 'si' : ''} title={m.nombre}><Vaso v={m.v} size={26} logo={false} /></span>
            ))}
          </div>
          <ul className="bk-retos">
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
