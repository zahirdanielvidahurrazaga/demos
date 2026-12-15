import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell, Check, ChevronLeft, ChevronRight, Clock, Coffee, Gift, Home, Lock, LogOut, MapPin, Minus, Plus, Receipt, ShoppingBag, Sparkles, Trophy, User, X,
} from 'lucide-react';
import {
  CATEGORIAS, ESPECIALES_MES, MENU, MODS, SUCURSALES, TERMOS,
  activo, agregarCarrito, cerrarSesion, diasRestantes, dinero, estadoCafe, fechaCorta, filaDe, hacerseSocio, horaDe,
  iniciarSesion, invitarAmigo, marcarWallet, pagosDe, periodoDe, ponerCobroAuto, itemDe, marcarAvisosLeidos, nombreCorto, pedirDesdeApp, precioDe, precioLinea, precioSocioDe,
  quitarCarrito, renovar, retosDe, socioPorCodigo, sucursalDe, termoDe, textoMods, useBarista, yo, ahoraDe, horaDecimal, SELLOS, sellosDe,
} from './datos';
import { CodigoPase, Isotipo, TermoPlano, Vaso, Wordmark } from './marca';
import { useLector } from './comun';
import LarryP from './LarryP';
import './app.css';

// ─────────────────────────────────────────────────────────────────────────────
// APP DEL SOCIO — se siente app: pantallas que entran desde la derecha (y se
// regresan arrastrando), hojas que se cierran hacia abajo, pestañas con
// indicador que viaja, avisos que bajan como notificación y vibración en
// Android. Misma cuenta que la web (la sesión vive en datos.js).
// Props: marco (dentro del iPhone), incrustada (cajón del sitio), inicio.
// ─────────────────────────────────────────────────────────────────────────────

const vibrar = (ms = 8) => { try { navigator.vibrate?.(ms); } catch { /* */ } };
const saludo = (h) => (h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches');
const TABS = [
  { id: 'inicio', nombre: 'Inicio', Icon: Home },
  { id: 'pedir', nombre: 'Pedir', Icon: Coffee },
  { id: 'club', nombre: 'Club', Icon: Trophy },
  { id: 'yo', nombre: 'Yo', Icon: User },
];
const resorte = { type: 'spring', stiffness: 380, damping: 38, mass: 0.9 };

export default function App({ marco = false, incrustada = false, inicio = 'inicio' }) {
  const e = useBarista();
  const socio = yo(e);
  const [splash, setSplash] = useState(!incrustada);
  const [tab, setTab] = useState(inicio === 'pedir' ? 'pedir' : 'inicio');
  const [pila, setPila] = useState([]);
  const [hoja, setHoja] = useState(null);
  const [suc, setSuc] = useState(socio?.suc || 'upaep');
  const [banner, setBanner] = useState(null);
  const vistos = useRef(new Set(e.avisos.map((a) => a.id)));

  useEffect(() => { const t = setTimeout(() => setSplash(false), 2300); return () => clearTimeout(t); }, []);
  useEffect(() => { if (socio) setSuc((s) => s || socio.suc); }, [socio?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // avisos nuevos → bajan como notificación
  useEffect(() => {
    const nuevos = e.avisos.filter((a) => a.para === socio?.id && !vistos.current.has(a.id));
    e.avisos.forEach((a) => vistos.current.add(a.id));
    if (nuevos.length && socio) { setBanner(nuevos[0]); vibrar(14); const t = setTimeout(() => setBanner(null), 4200); return () => clearTimeout(t); }
    return undefined;
  }, [e.avisos, socio]);

  const push = (id, props = {}) => { vibrar(); setPila((p) => [...p, { id, k: Math.random().toString(36).slice(2), props }]); };
  const pop = () => setPila((p) => p.slice(0, -1));
  const irTab = (t) => { vibrar(5); setPila([]); setTab(t); };
  const nav = { push, pop, irTab, setHoja, suc, setSuc };

  const clase = `bca ${marco ? 'bca-marco' : ''} ${incrustada ? 'bca-incrustada' : ''}`;

  if (splash) return <div className={clase}><Splash /></div>;
  if (!socio) return <div className={clase}><Bienvenida e={e} /></div>;

  return (
    <div className={clase}>
      <div className="bca-pantallas">
        <motion.div className="bca-base" animate={{ x: pila.length ? '-26%' : 0, filter: pila.length ? 'brightness(.88)' : 'brightness(1)' }} transition={resorte}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div key={tab} className="bca-tab" initial={{ opacity: 0, scale: 0.985 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.99 }} transition={{ duration: 0.22 }}>
              {tab === 'inicio' && <Inicio e={e} socio={socio} nav={nav} />}
              {tab === 'pedir' && <Pedir e={e} socio={socio} nav={nav} />}
              {tab === 'club' && <Club e={e} socio={socio} nav={nav} />}
              {tab === 'yo' && <Yo e={e} socio={socio} nav={nav} />}
            </motion.div>
          </AnimatePresence>
        </motion.div>
        <AnimatePresence>
          {pila.map((p, i) => (
            <motion.div key={p.k} className="bca-empujada" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={resorte}
              drag={i === pila.length - 1 ? 'x' : false} dragConstraints={{ left: 0, right: 0 }} dragElastic={{ left: 0, right: 0.85 }} dragDirectionLock
              onDragEnd={(_, info) => { if (info.offset.x > 110 || info.velocity.x > 600) pop(); }}>
              {p.id === 'pase' && <Pase e={e} socio={socio} nav={nav} />}
              {p.id === 'carrito' && <Carrito e={e} socio={socio} nav={nav} />}
              {p.id === 'seguimiento' && <Seguimiento e={e} nav={nav} {...p.props} />}
              {p.id === 'avisos' && <AvisosPantalla e={e} socio={socio} nav={nav} />}
              {p.id === 'historial' && <Historial e={e} nav={nav} />}
              {p.id === 'pagos' && <Pagos e={e} socio={socio} nav={nav} />}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <nav className="bca-tabs">
        {TABS.map(({ id, nombre, Icon }) => (
          <button key={id} type="button" className={tab === id && !pila.length ? 'activo' : ''} onClick={() => irTab(id)}>
            {tab === id && <motion.span layoutId={`bca-tab-${incrustada ? 'i' : 'a'}`} className="bca-tab-pill" transition={resorte} />}
            <Icon size={21} strokeWidth={tab === id ? 2.4 : 1.9} /><em>{nombre}</em>
            {id === 'pedir' && e.carrito.length > 0 && <i className="bca-insignia">{e.carrito.length}</i>}
          </button>
        ))}
      </nav>

      <AnimatePresence>
        {hoja && (
          <Hoja key="hoja" alCerrar={() => setHoja(null)}>
            {hoja.id === 'producto' && <ProductoHoja e={e} socio={socio} id={hoja.props.id} gratis={hoja.props.gratis} nav={nav} />}
            {hoja.id === 'renovar' && <PagoHoja titulo="Renovar tu club" detalle={`${e.club.dias} días más · café gratis cada mañana`} total={e.club.precio} alPagar={() => { renovar(socio.id); setHoja(null); }} />}
            {hoja.id === 'invitar' && <InvitarHoja socio={socio} alCerrar={() => setHoja(null)} />}
            {hoja.id === 'wallet' && <WalletHoja socio={socio} />}
          </Hoja>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {banner && (
          <motion.button type="button" className="bca-banner" initial={{ y: -120, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -120, opacity: 0 }} transition={resorte}
            onClick={() => { setBanner(null); if (banner.tipo === 'listo') { const p = e.pedidos.filter((x) => x.mio).slice(-1)[0]; if (p) push('seguimiento', { id: p.id }); } else push('avisos'); }}>
            <span className="bca-banner-ico"><Isotipo size={26} color="#151413" fondo="#EDB23B" grosor={11} /></span>
            <span><b>Barista Coffee Club</b><em>{banner.texto}</em></span><i>ahora</i>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── estructura ──────────────────────────────────────────────────────────────
function Pantalla({ titulo, children, atras, nav, derecha, fondo }) {
  const [compacta, setCompacta] = useState(false);
  return (
    <div className="bca-pantalla" style={fondo ? { background: fondo } : undefined}>
      <div className={`bca-barra ${compacta ? 'compacta' : ''}`}>
        {atras ? <button type="button" className="bca-atras" onClick={nav.pop}><ChevronLeft size={24} /><span>Atrás</span></button> : <span />}
        <b className="bca-barra-titulo">{titulo}</b>
        {derecha || <span />}
      </div>
      <div className="bca-scroll" onScroll={(ev) => setCompacta(ev.currentTarget.scrollTop > 34)}>
        {titulo && <h1 className="bca-titulo-grande">{titulo}</h1>}
        {children}
        <div className="bca-pie" />
      </div>
    </div>
  );
}

function Hoja({ children, alCerrar }) {
  return (
    <>
      <motion.div className="bca-hoja-velo" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={alCerrar} />
      <motion.div className="bca-hoja" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={resorte}
        drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.8 }} onDragEnd={(_, info) => { if (info.offset.y > 120 || info.velocity.y > 700) alCerrar(); }}>
        <span className="bca-hoja-asa" />
        {children}
      </motion.div>
    </>
  );
}

// abre como el sitio: Larry dormido, abre un ojo, despierta con su vaso
function Splash() {
  const [ojos, setOjos] = useState('dormido');
  useEffect(() => {
    const a = setTimeout(() => setOjos('medio'), 650);
    const b = setTimeout(() => { setOjos('abiertos'); vibrar(12); }, 1250);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);
  const despierto = ojos === 'abiertos';
  return (
    <div className="bca-splash">
      <motion.span className="bca-splash-hora" key={despierto ? 'si' : 'no'} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{despierto ? '7:00' : '6:59'}</motion.span>
      <motion.div className={`bca-splash-larry ${despierto ? 'alarma' : ''}`} initial={{ y: 90 }} animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 140, damping: 15 }}>
        <LarryP id="splash" ojos={ojos} vaso={despierto} />
      </motion.div>
      <motion.div className="bca-splash-marca" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}><Wordmark alto={24} color="#151413" /></motion.div>
    </div>
  );
}

// ── bienvenida / entrar / hazte socio ───────────────────────────────────────
function Bienvenida({ e }) {
  const [paso, setPaso] = useState('inicio');
  const [codigo, setCodigo] = useState('');
  const [error, setError] = useState('');
  const [nombre, setNombre] = useState('');
  const [termo, setTermo] = useState('jarra-negro');
  const [suc, setSuc] = useState('upaep');
  const [auto, setAuto] = useState(true);
  const entrar = (v) => {
    const s = socioPorCodigo(e, v) || e.socios.find((x) => x.correo && x.correo.toLowerCase() === String(v).trim().toLowerCase());
    if (!s) { setError('No encontramos ese termo.'); vibrar(30); return; }
    vibrar(10); iniciarSesion(s.id);
  };
  useLector(entrar, paso === 'entrar');
  return (
    <div className="bca-bienvenida">
      <AnimatePresence mode="wait">
        {paso === 'inicio' && (
          <motion.div key="i" className="bca-bv" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -30 }}>
            <div className="bca-bv-arte"><LarryP id="bv" /></div>
            <Wordmark alto={26} color="#151413" />
            <h1>Café gratis<br />todas las mañanas</h1>
            <p>Tu termo, tu americano de cada mañana y precio de socio en todo el menú.</p>
            <button type="button" className="bca-boton" onClick={() => setPaso('entrar')}>Ya soy socio</button>
            <button type="button" className="bca-boton claro" onClick={() => setPaso('unirse')}>Hazte socio · {dinero(e.club.precio)}</button>
          </motion.div>
        )}
        {paso === 'entrar' && (
          <motion.div key="e" className="bca-bv" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
            <button type="button" className="bca-atras flotante" onClick={() => setPaso('inicio')}><ChevronLeft size={24} /></button>
            <div className="bca-bv-asoma"><LarryP id="bv-entrar" pose="asoma" inclina={-6} /></div>
            <h2>Acerca tu termo</h2>
            <p>O escribe el código que trae abajo.</p>
            <form onSubmit={(ev) => { ev.preventDefault(); entrar(codigo); }} className="bca-forma">
              <input value={codigo} onChange={(ev) => { setCodigo(ev.target.value); setError(''); }} placeholder="BC-0142" autoCapitalize="characters" />
              {error && <p className="bca-error">{error}</p>}
              <button type="submit" className="bca-boton">Entrar</button>
            </form>
            <div className="bca-pruebas">
              <button type="button" onClick={() => entrar('BC-0142')}><b>Andrea</b><span>socia activa</span></button>
              <button type="button" onClick={() => entrar('BC-0388')}><b>Diego</b><span>club vencido</span></button>
            </div>
          </motion.div>
        )}
        {paso === 'unirse' && (
          <motion.div key="u" className="bca-bv" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
            <button type="button" className="bca-atras flotante" onClick={() => setPaso('inicio')}><ChevronLeft size={24} /></button>
            <motion.div key={termo} initial={{ rotate: -10, scale: 0.9 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 12 }}>
              <TermoPlano color={termo} size={92} />
            </motion.div>
            <div className="bca-colores">{TERMOS.map((t) => <button key={t.id} type="button" className={termo === t.id ? 'activo' : ''} onClick={() => { vibrar(); setTermo(t.id); }} aria-label={t.nombre} title={t.nombre}><TermoPlano color={t.id} size={22} /></button>)}</div>
            <div className="bca-forma">
              <input value={nombre} onChange={(ev) => setNombre(ev.target.value.slice(0, 14))} placeholder="Tu nombre" />
              <div className="bca-chips">{SUCURSALES.map((s) => <button key={s.id} type="button" className={suc === s.id ? 'activo' : ''} onClick={() => setSuc(s.id)}>{s.nombre}</button>)}</div>
              <Interruptor si={auto} alCambiar={setAuto} titulo="Que se renueve solo cada mes" detalle={auto ? 'Se cobra cada 30 días; lo apagas cuando quieras.' : 'Vence a los 30 días y te avisamos para renovar.'} />
              <button type="button" className="bca-boton" disabled={nombre.trim().length < 2} onClick={() => setPaso('pagar')}>Seguir · {dinero(e.club.precio)}</button>
            </div>
          </motion.div>
        )}
        {paso === 'pagar' && (
          <motion.div key="p" className="bca-bv" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
            <button type="button" className="bca-atras flotante" onClick={() => setPaso('unirse')}><ChevronLeft size={24} /></button>
            <PagoHoja titulo="Únete al club" detalle={`Termo ${TERMOS.find((t) => t.id === termo).nombre.toLowerCase()} · ${sucursalDe(suc).nombre} · ${auto ? 'se renueva solo cada mes' : 'empieza hoy y dura 30 días'}`} total={e.club.precio}
              alPagar={() => hacerseSocio({ nombre, termo, suc, auto })} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── inicio ──────────────────────────────────────────────────────────────────
function Inicio({ e, socio, nav }) {
  const st = estadoCafe(e, socio);
  const vigente = activo(e, socio);
  const dias = diasRestantes(e, socio);
  const pedido = e.pedidos.filter((p) => p.mio && p.estado !== 'entregado').slice(-1)[0];
  const sinLeer = e.avisos.filter((a) => a.para === socio.id && !a.leido).length;
  const reto = retosDe(e, socio).find((r) => !r.hecho);
  const h = horaDecimal(e);
  return (
    <Pantalla nav={nav} titulo="" derecha={
      <button type="button" className="bca-campana" onClick={() => nav.push('avisos')} aria-label="Avisos"><Bell size={21} />{sinLeer > 0 && <i>{sinLeer}</i>}</button>
    }>
      <div className="bca-hola">
        <p>{saludo(h)},</p>
        <h1>{nombreCorto(socio.nombre)}</h1>
      </div>

      <motion.button type="button" whileTap={{ scale: 0.98 }} className={`bca-cafe ${st.ok ? 'ok' : st.usado ? 'usado' : 'no'}`} onClick={() => nav.push('pase')}>
        <div className="bca-cafe-texto">
          <span className="bca-etiqueta">{st.ok ? 'Tu café de hoy' : st.usado ? 'Café de hoy' : vigente ? 'Café gratis' : 'Tu club'}</span>
          <h2>{st.ok ? 'Te está esperando' : st.usado ? '¡Ya lo tomaste!' : vigente ? 'Vuelve mañana' : 'Venció tu club'}</h2>
          <p>{st.corto}</p>
          <span className="bca-cafe-cta">{st.ok ? 'Mostrar mi pase' : vigente ? 'Ver mi pase' : 'Renovar'} <ChevronRight size={16} /></span>
        </div>
        <motion.div className="bca-cafe-larry" initial={{ y: 40 }} animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 160, damping: 14, delay: 0.15 }}>
          <LarryP id="inicio-cafe" pose="asoma" ojos={st.ok ? 'abiertos' : st.usado ? 'medio' : 'dormido'} inclina={st.ok ? -8 : 4} />
        </motion.div>
      </motion.button>

      {!vigente && (
        <button type="button" className="bca-boton" onClick={() => nav.setHoja({ id: 'renovar' })}>Renovar club · {dinero(e.club.precio)}</button>
      )}

      {pedido && <TarjetaPedido p={pedido} onClick={() => nav.push('seguimiento', { id: pedido.id })} />}

      <div className="bca-fila-2">
        <button type="button" className="bca-mini club" onClick={() => nav.irTab('yo')}>
          <div className="bca-anillo" style={{ '--p': vigente ? Math.max(0.05, dias / e.club.dias) : 0 }}><b>{vigente ? dias : 0}</b></div>
          <span><b>{vigente ? 'días de club' : 'Club vencido'}</b><em>{vigente ? `${socio.auto ? 'se renueva' : 'vence'} ${fechaCorta(socio.vence)}` : 'renueva en un toque'}</em></span>
        </button>
        {reto && (
          <button type="button" className="bca-mini reto" onClick={() => nav.irTab('club')}>
            <Trophy size={20} />
            <span><b>{reto.v}/{reto.meta}</b><em>{reto.titulo}</em></span>
          </button>
        )}
      </div>

      <div className="bca-seccion">
        <h3>Los favoritos del mes</h3>
        <div className="bca-carrusel">
          {ESPECIALES_MES.map((id) => {
            const m = itemDe(id);
            return (
              <motion.button key={id} type="button" whileTap={{ scale: 0.96 }} className="bca-favorito" onClick={() => nav.setHoja({ id: 'producto', props: { id } })}>
                <Vaso v={m.v} size={74} />
                <b>{m.nombre}</b><span>{dinero(precioSocioDe(e, id))} <s>{dinero(precioDe(e, id))}</s></span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="bca-seccion">
        <h3>Cómo está la barra ahora</h3>
        <div className="bca-lista">
          {SUCURSALES.map((s) => {
            const f = filaDe(e, s.id);
            return (
              <button key={s.id} type="button" className="bca-renglon" onClick={() => { nav.setSuc(s.id); nav.irTab('pedir'); }}>
                <span className={`bca-punto ${f.n > 5 ? 'pico' : f.n > 2 ? 'medio' : ''}`} />
                <span><b>{s.nombre}</b><em>{f.texto} · ~{f.minutos} min</em></span>
                <ChevronRight size={18} />
              </button>
            );
          })}
        </div>
      </div>
    </Pantalla>
  );
}

function TarjetaPedido({ p, onClick }) {
  const pasos = ['nuevo', 'preparando', 'listo'];
  const i = pasos.indexOf(p.estado);
  return (
    <motion.button type="button" layout whileTap={{ scale: 0.98 }} className={`bca-pedido ${p.estado}`} onClick={onClick}>
      <div><span className="bca-etiqueta">Tu pedido · {sucursalDe(p.suc).nombre}</span><b>{p.estado === 'listo' ? '¡Está listo! Pasa a la barra' : p.estado === 'preparando' ? 'Lo están preparando' : 'Recibido'}</b></div>
      <div className="bca-pasitos">{pasos.map((x, k) => <i key={x} className={k <= i ? 'si' : ''} />)}</div>
    </motion.button>
  );
}

// ── pedir ───────────────────────────────────────────────────────────────────
function Pedir({ e, socio, nav }) {
  const [cat, setCat] = useState('caliente');
  const st = estadoCafe(e, socio);
  const yaGratis = e.carrito.some((l) => l.gratis);
  const total = e.carrito.reduce((n, l) => n + precioLinea(e, l, activo(e, socio)), 0);
  const f = filaDe(e, nav.suc);
  return (
    <Pantalla nav={nav} titulo="Pedir">
      <div className="bca-sucursal">
        <MapPin size={16} />
        <select value={nav.suc} onChange={(ev) => nav.setSuc(ev.target.value)}>
          {SUCURSALES.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
        </select>
        <span className={`bca-punto ${f.n > 5 ? 'pico' : f.n > 2 ? 'medio' : ''}`} /><em>{f.texto}</em>
      </div>
      {st.ok && !yaGratis && (
        <motion.button type="button" whileTap={{ scale: 0.98 }} className="bca-gratis" onClick={() => { vibrar(10); agregarCarrito({ id: 'americano', mods: { termo: true }, cant: 1, gratis: true }); }}>
          <Gift size={20} /><span><b>Tu americano gratis</b><em>Agrégalo y lo recoges en tu termo</em></span><Plus size={20} />
        </motion.button>
      )}
      <div className="bca-cats">
        {CATEGORIAS.map((c) => <button key={c.id} type="button" className={cat === c.id ? 'activo' : ''} onClick={() => { vibrar(4); setCat(c.id); }}>{c.nombre}</button>)}
      </div>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div key={cat} className="bca-productos" initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -18 }} transition={{ duration: 0.2 }}>
          {MENU.filter((m) => m.cat === cat).map((m) => {
            const probada = Array.isArray(socio.probadas) && socio.probadas.includes(m.id);
            return (
              <motion.button key={m.id} type="button" whileTap={{ scale: 0.98 }} className="bca-producto" onClick={() => nav.setHoja({ id: 'producto', props: { id: m.id } })}>
                <span className="bca-producto-vaso"><Vaso v={m.v} size={50} /></span>
                <span className="bca-producto-texto"><b>{m.nombre}</b><em>{m.texto}</em>
                  <span>{activo(e, socio) ? <>{dinero(precioSocioDe(e, m.id))} <s>{dinero(precioDe(e, m.id))}</s></> : dinero(precioDe(e, m.id))}{m.cat !== 'pan' && !probada && <i className="bca-nueva">por desbloquear</i>}</span>
                </span>
                <Plus size={20} className="bca-mas" />
              </motion.button>
            );
          })}
        </motion.div>
      </AnimatePresence>
      <AnimatePresence>
        {e.carrito.length > 0 && (
          <motion.button type="button" className="bca-carrito-barra" initial={{ y: 90 }} animate={{ y: 0 }} exit={{ y: 90 }} transition={resorte} onClick={() => nav.push('carrito')}>
            <ShoppingBag size={19} /><span>Ver pedido · {e.carrito.length}</span><b>{dinero(total)}</b>
          </motion.button>
        )}
      </AnimatePresence>
    </Pantalla>
  );
}

function ProductoHoja({ e, socio, id, nav }) {
  const m = itemDe(id);
  const [mods, setMods] = useState({ tamano: 'chico', leche: 'entera', extras: [] });
  const [cant, setCant] = useState(1);
  const bebida = m.cat !== 'pan';
  const linea = { id, mods: bebida ? mods : {}, cant };
  const precio = precioLinea(e, linea, activo(e, socio));
  const alternar = (x) => setMods((o) => ({ ...o, extras: o.extras.includes(x) ? o.extras.filter((y) => y !== x) : [...o.extras, x] }));
  return (
    <div className="bca-ficha">
      <motion.div className="bca-ficha-vaso" initial={{ y: 40, rotate: -6 }} animate={{ y: 0, rotate: 0 }} transition={{ type: 'spring', stiffness: 180, damping: 14 }}><Vaso v={m.v} size={104} /></motion.div>
      <h2>{m.nombre}</h2>
      <p>{m.texto}</p>
      {bebida && (
        <>
          <Opciones titulo="Tamaño" lista={MODS.tamano} valor={mods.tamano} alElegir={(v) => setMods((o) => ({ ...o, tamano: v }))} />
          {m.leche && <Opciones titulo="Leche" lista={MODS.leche} valor={mods.leche} alElegir={(v) => setMods((o) => ({ ...o, leche: v }))} />}
          <div className="bca-opciones"><span>Extras</span><div>{MODS.extra.map((x) => <button key={x.id} type="button" className={mods.extras.includes(x.id) ? 'activo' : ''} onClick={() => { vibrar(4); alternar(x.id); }}>{x.nombre}<em>+{dinero(x.extra)}</em></button>)}</div></div>
        </>
      )}
      <div className="bca-ficha-pie">
        <div className="bca-cantidad"><button type="button" onClick={() => setCant((c) => Math.max(1, c - 1))} aria-label="Menos"><Minus size={16} /></button><b>{cant}</b><button type="button" onClick={() => setCant((c) => c + 1)} aria-label="Más"><Plus size={16} /></button></div>
        <button type="button" className="bca-boton" onClick={() => { vibrar(12); agregarCarrito(linea); nav.setHoja(null); }}>Agregar · {dinero(precio)}</button>
      </div>
    </div>
  );
}

function Opciones({ titulo, lista, valor, alElegir }) {
  return (
    <div className="bca-opciones">
      <span>{titulo}</span>
      <div>{lista.map((x) => <button key={x.id} type="button" className={valor === x.id ? 'activo' : ''} onClick={() => { vibrar(4); alElegir(x.id); }}>{x.nombre}{x.extra ? <em>+{dinero(x.extra)}</em> : null}</button>)}</div>
    </div>
  );
}

function Carrito({ e, socio, nav }) {
  const [cuando, setCuando] = useState('ya');
  const [pagando, setPagando] = useState(false);
  const f = filaDe(e, nav.suc);
  const total = e.carrito.reduce((n, l) => n + precioLinea(e, l, activo(e, socio)), 0);
  const ahora = ahoraDe(e);
  const opciones = [{ id: 'ya', min: f.minutos + 3, texto: `Lo antes posible · ~${f.minutos + 3} min` }, { id: '15', min: 15, texto: 'En 15 min' }, { id: '30', min: 30, texto: 'En 30 min' }];
  const pagar = () => {
    setPagando(true); vibrar(10);
    setTimeout(() => {
      const o = opciones.find((x) => x.id === cuando);
      const r = pedirDesdeApp({ suc: nav.suc, recoger: ahora + o.min * 60000 });
      setPagando(false);
      if (r) { nav.pop(); setTimeout(() => nav.push('seguimiento', { id: r.pedido.id, nuevas: r.nuevas }), 60); }
    }, 1200);
  };
  return (
    <Pantalla nav={nav} titulo="Tu pedido" atras>
      <div className="bca-lista">
        {e.carrito.map((l) => {
          const m = itemDe(l.id);
          return (
            <motion.div key={l.key} layout exit={{ opacity: 0, x: -60 }} className="bca-renglon linea">
              <Vaso v={m.v} size={34} />
              <span><b>{l.cant > 1 ? `${l.cant} × ` : ''}{m.nombre}{l.gratis ? ' · gratis' : ''}</b><em>{textoMods(l.mods) || 'Como viene'}</em></span>
              <b>{l.gratis ? 'Gratis' : dinero(precioLinea(e, l, activo(e, socio)))}</b>
              <button type="button" className="bca-quitar" onClick={() => quitarCarrito(l.key)} aria-label="Quitar"><X size={16} /></button>
            </motion.div>
          );
        })}
      </div>
      <div className="bca-seccion">
        <h3>Recoger en {sucursalDe(nav.suc).nombre}</h3>
        <div className="bca-chips columna">{opciones.map((o) => <button key={o.id} type="button" className={cuando === o.id ? 'activo' : ''} onClick={() => setCuando(o.id)}><Clock size={15} /> {o.texto}<em>{horaDe(ahora + o.min * 60000)}</em></button>)}</div>
      </div>
      <div className="bca-seccion">
        <h3>Pago</h3>
        <div className="bca-renglon"><span className="bca-tarjeta-mini">VISA</span><span><b>•••• 4242</b><em>Tarjeta de prueba · no se cobra</em></span><Check size={18} /></div>
      </div>
      <div className="bca-total"><span>Total{activo(e, socio) ? ' con precio de socio' : ''}</span><b>{dinero(total)}</b></div>
      <button type="button" className={`bca-boton grande ${pagando ? 'cargando' : ''}`} disabled={!e.carrito.length || pagando} onClick={pagar}>
        {pagando ? <span className="bca-girando" /> : `Pagar y pedir · ${dinero(total)}`}
      </button>
    </Pantalla>
  );
}

function Seguimiento({ e, nav, id, nuevas = [] }) {
  const p = e.pedidos.find((x) => x.id === id);
  const estado = p?.estado || 'entregado';
  const pasos = [{ id: 'nuevo', t: 'Recibido' }, { id: 'preparando', t: 'Preparando' }, { id: 'listo', t: '¡Listo!' }];
  const i = Math.min(2, pasos.findIndex((x) => x.id === estado) < 0 ? 2 : pasos.findIndex((x) => x.id === estado));
  return (
    <Pantalla nav={nav} titulo="" atras fondo={estado === 'listo' || estado === 'entregado' ? '#EDB23B' : undefined}>
      <div className="bca-seg">
        <motion.div key={estado} className="bca-seg-arte" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 220, damping: 14 }}>
          {estado === 'listo' || estado === 'entregado' ? <LarryP id="seg" className="bca-seg-larry" /> : <div className="bca-seg-vaso"><Vaso v={itemDe(p?.items?.[0]?.id || 'latte').v} size={90} /><i className="bca-vapor" /></div>}
        </motion.div>
        <h1>{estado === 'nuevo' ? 'Recibimos tu pedido' : estado === 'preparando' ? 'Lo están preparando' : estado === 'listo' ? '¡Está listo!' : 'Entregado'}</h1>
        <p>{p ? `${sucursalDe(p.suc).nombre} · ${estado === 'listo' ? 'pasa a la barra y di tu nombre' : `para las ${horaDe(p.recoger || p.t)}`}` : 'Gracias por tu pedido.'}</p>
        <div className="bca-seg-pasos">
          {pasos.map((x, k) => (
            <div key={x.id} className={k <= i ? 'si' : ''}><i>{k < i ? <Check size={14} /> : k + 1}</i><span>{x.t}</span></div>
          ))}
          <motion.b className="bca-seg-linea" animate={{ scaleX: i / 2 }} transition={{ duration: 0.6 }} />
        </div>
        {p && <div className="bca-lista">{p.items.map((it, k) => <div key={k} className="bca-renglon linea"><Vaso v={itemDe(it.id).v} size={30} /><span><b>{it.cant > 1 ? `${it.cant} × ` : ''}{it.nombre}</b><em>{textoMods(it.mods) || 'Como viene'}</em></span></div>)}</div>}
        {nuevas.length > 0 && (
          <motion.div className="bca-desbloqueo" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6 }}>
            <Sparkles size={20} /><span><b>Bebida desbloqueada</b><em>{nuevas.join(', ')}</em></span>
          </motion.div>
        )}
        <p className="bca-nota-demo">Ábrelo en otra pestaña como Barra y muévelo tú, o espera: la barra avanza sola.</p>
      </div>
    </Pantalla>
  );
}

// ── pase (lo lee el lector de la barra) ─────────────────────────────────────
function Pase({ e, socio, nav }) {
  const st = estadoCafe(e, socio);
  return (
    <Pantalla nav={nav} titulo="Tu pase" atras>
      <div className="bca-pase">
        <div className="bca-pase-asoma"><LarryP id="pase" pose="asoma" ojos={st.ok ? 'abiertos' : 'medio'} /></div>
        <div className="bca-pase-tarjeta" style={{ background: termoDe(socio.termo).cuerpo }}>
          <Wordmark alto={20} color={termoDe(socio.termo).claro ? '#151413' : '#F7F2E8'} />
          <div className="bca-pase-codigo"><CodigoPase codigo={socio.codigo} size={168} /></div>
          <b>{socio.codigo}</b>
          <span>{socio.nombre}</span>
        </div>
        <p className={`bca-pase-estado ${st.ok ? 'ok' : ''}`}>{st.ok ? <Check size={16} /> : <Clock size={16} />} {st.motivo}</p>
        <p className="bca-pase-ayuda">En la barra leen tu termo (o este código) con el lector y te sirven. No necesitas pasar a caja.</p>
        <button type="button" className="bca-wallet" onClick={() => nav.setHoja({ id: 'wallet' })}><span className="bca-wallet-ico" />{socio.wallet ? 'Ya está en tu Wallet' : 'Agregar a Apple Wallet'}</button>
      </div>
    </Pantalla>
  );
}

// ── club: bebidas desbloqueadas y retos ─────────────────────────────────────
function Club({ e, socio, nav }) {
  const probadas = Array.isArray(socio.probadas) ? socio.probadas : [];
  const bebidas = MENU.filter((m) => m.cat !== 'pan').slice(0, 12);
  const retos = retosDe(e, socio);
  const semana = useMemo(() => Array.from({ length: 7 }).map((_, k) => k < (socio.racha || 0) % 8), [socio.racha]);
  return (
    <Pantalla nav={nav} titulo="Club">
      <div className="bca-racha">
        <div><b>{socio.racha || 0}</b><span>mañanas seguidas</span></div>
        <div className="bca-racha-dias">{['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, k) => <i key={k} className={semana[k] ? 'si' : ''}>{d}</i>)}</div>
      </div>
      <div className="bca-sellos">
        <div className="bca-sellos-larry"><LarryP id="club-sellos" pose="asoma" bufanda={SELLOS.larryDelMes.bufanda} inclina={7} /></div>
        <div className="bca-sellos-cab"><b>Tu pase de {SELLOS.larryDelMes.mes}</b><span>{sellosDe(socio)}/{SELLOS.meta} sellos</span></div>
        <div className="bca-sellos-fila">
          {Array.from({ length: SELLOS.meta }, (_, i) => {
            const premio = SELLOS.premios.find((x) => x.n === i + 1);
            return <i key={i} className={`${i < sellosDe(socio) ? 'si' : ''} ${premio ? 'premio' : ''}`}>{premio ? premio.n : ''}</i>;
          })}
        </div>
        <p className="bca-sellos-globo">{sellosDe(socio) >= SELLOS.meta ? '¡Ya tienes mi pin de este mes!' : `Te ${SELLOS.meta - sellosDe(socio) === 1 ? 'falta 1' : `faltan ${SELLOS.meta - sellosDe(socio)}`} para mi pin`}</p>
        <ul>{SELLOS.premios.map((x) => <li key={x.n} className={sellosDe(socio) >= x.n ? 'si' : ''}><b>{x.n}</b>{x.premio}</li>)}</ul>
      </div>
      <div className="bca-seccion">
        <h3>Bebidas desbloqueadas · {probadas.length}/12</h3>
        <div className="bca-coleccion">
          {bebidas.map((m) => {
            const si = probadas.includes(m.id);
            return (
              <motion.button key={m.id} type="button" whileTap={{ scale: 0.94 }} className={si ? 'si' : ''} onClick={() => nav.setHoja({ id: 'producto', props: { id: m.id } })}>
                <Vaso v={m.v} size={44} logo={si} />
                {!si && <Lock size={13} className="bca-candado" />}
                <span>{si ? m.nombre : '???'}</span>
              </motion.button>
            );
          })}
        </div>
      </div>
      <div className="bca-seccion">
        <h3>Retos</h3>
        <div className="bca-lista">
          {retos.map((r) => (
            <div key={r.id} className={`bca-reto ${r.hecho ? 'hecho' : ''}`}>
              <span><b>{r.titulo}</b><em>{r.hecho ? '¡Completado!' : `Premio: ${r.premio}`}</em></span>
              <div className="bca-barra-prog"><motion.i initial={{ width: 0 }} animate={{ width: `${(r.v / r.meta) * 100}%` }} transition={{ duration: 0.8, ease: 'easeOut' }} /></div>
              <em className="bca-reto-num">{r.v}/{r.meta}</em>
            </div>
          ))}
        </div>
      </div>
      <motion.button type="button" whileTap={{ scale: 0.98 }} className="bca-invitar" onClick={() => nav.setHoja({ id: 'invitar' })}>
        <LarryP id="invitar" className="bca-invitar-larry" pose="asoma" /><span><b>Invítale un café a alguien</b><em>Si se une al club, tú ganas una semana más.</em></span><ChevronRight size={18} />
      </motion.button>
    </Pantalla>
  );
}

function InvitarHoja({ socio, alCerrar }) {
  const [nombre, setNombre] = useState('');
  const [codigo, setCodigo] = useState('');
  const texto = `¡${nombre || 'Hola'}! Te invito un café en Barista Coffee Club ☕🦙 Enseña este código en cualquier sucursal: ${codigo}. Si te unes al club, el café es diario.`;
  return (
    <div className="bca-ficha">
      <LarryP id="invitar-hoja" className="bca-hoja-larry" />
      <h2>Invita un café</h2>
      {!codigo ? (
        <>
          <p>Le mandamos un código para un café gratis. {nombreCorto(socio.nombre)}, si se une, tu club dura una semana más.</p>
          <div className="bca-forma"><input value={nombre} onChange={(ev) => setNombre(ev.target.value)} placeholder="¿A quién?" /></div>
          <button type="button" className="bca-boton" disabled={!nombre.trim()} onClick={() => setCodigo(invitarAmigo(nombre.trim()))}>Crear invitación</button>
        </>
      ) : (
        <>
          <div className="bca-codigo-regalo">{codigo}</div>
          <a className="bca-boton" href={`https://wa.me/?text=${encodeURIComponent(texto)}`} target="_blank" rel="noreferrer">Mandar por WhatsApp</a>
          <button type="button" className="bca-boton claro" onClick={alCerrar}>Listo</button>
        </>
      )}
    </div>
  );
}

// ── yo ──────────────────────────────────────────────────────────────────────
function Yo({ e, socio, nav }) {
  const vigente = activo(e, socio);
  const dias = diasRestantes(e, socio);
  const gratis30 = socio.usos30 || 0;
  const ahorro = Math.round(gratis30 * precioDe(e, 'americano') + (socio.gasto30 || 0) * e.club.descuento / (1 - e.club.descuento) - e.club.precio);
  return (
    <Pantalla nav={nav} titulo="Yo">
      <div className="bca-perfil">
        <TermoPlano color={socio.termo} size={58} />
        <div><b>{socio.nombre}</b><em>{socio.codigo} · {sucursalDe(socio.suc).nombre}</em></div>
      </div>
      <Membresia e={e} socio={socio} nav={nav} vigente={vigente} dias={dias} />
      {ahorro > 0 && (
        <div className="bca-ahorro"><Sparkles size={18} /><span>En los últimos 30 días te ahorraste <b>{dinero(ahorro)}</b> con el club ({gratis30} cafés gratis).</span></div>
      )}
      <div className="bca-lista">
        <button type="button" className="bca-renglon" onClick={() => nav.push('pagos')}><Receipt size={19} /><span><b>Pagos del club</b><em>Cada mes que pagaste y cómo</em></span><ChevronRight size={18} /></button>
        <button type="button" className="bca-renglon" onClick={() => nav.push('historial')}><Clock size={19} /><span><b>Historial</b><em>Cafés, compras y renovaciones</em></span><ChevronRight size={18} /></button>
        <button type="button" className="bca-renglon" onClick={() => nav.push('pase')}><Coffee size={19} /><span><b>Mi pase</b><em>El código de tu termo</em></span><ChevronRight size={18} /></button>
        <button type="button" className="bca-renglon" onClick={() => nav.setHoja({ id: 'invitar' })}><Gift size={19} /><span><b>Invitar a un amigo</b><em>Gana una semana de club</em></span><ChevronRight size={18} /></button>
        <button type="button" className="bca-renglon peligro" onClick={() => cerrarSesion()}><LogOut size={19} /><span><b>Cerrar sesión</b></span></button>
      </div>
    </Pantalla>
  );
}

function Historial({ e, nav }) {
  const lista = [...e.historial].sort((a, b) => b.t - a.t).slice(0, 60);
  const grupos = [];
  lista.forEach((h) => {
    const d = new Date(h.t).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'short' });
    const g = grupos.find((x) => x.d === d); if (g) g.items.push(h); else grupos.push({ d, items: [h] });
  });
  return (
    <Pantalla nav={nav} titulo="Historial" atras>
      {grupos.map((g) => (
        <div key={g.d} className="bca-seccion">
          <h3>{g.d}</h3>
          <div className="bca-lista">
            {g.items.map((h) => (
              <div key={h.id} className="bca-renglon linea">
                <span className={`bca-hist ${h.tipo}`}>{h.tipo === 'gratis' ? <Coffee size={16} /> : h.tipo === 'club' ? <Sparkles size={16} /> : <ShoppingBag size={16} />}</span>
                <span><b>{h.texto}</b><em>{horaDe(h.t)} · {sucursalDe(h.suc).nombre}</em></span>
                <b>{h.total ? dinero(h.total) : 'Gratis'}</b>
              </div>
            ))}
          </div>
        </div>
      ))}
    </Pantalla>
  );
}

function AvisosPantalla({ e, socio, nav }) {
  useEffect(() => { marcarAvisosLeidos(); }, []);
  const lista = e.avisos.filter((a) => a.para === socio.id);
  return (
    <Pantalla nav={nav} titulo="Avisos" atras>
      {!lista.length && <div className="bca-vacio-larry"><LarryP id="avisos-vacio" pose="acostado" ojos="dormido" vaso={false} /></div>}
      {!lista.length && <p className="bca-vacio">Aquí te avisamos cuando tu pedido esté listo, cuando desbloquees una bebida o cuando tu club esté por vencer.</p>}
      <div className="bca-lista">
        {lista.map((a) => (
          <div key={a.id} className="bca-renglon linea">
            <span className={`bca-hist ${a.tipo}`}>{a.tipo === 'listo' ? <Check size={16} /> : a.tipo === 'reto' ? <Sparkles size={16} /> : <Coffee size={16} />}</span>
            <span><b>{a.texto}</b><em>{horaDe(a.t)}</em></span>
          </div>
        ))}
      </div>
    </Pantalla>
  );
}

// ── pago tipo "hoja nativa" ─────────────────────────────────────────────────
function PagoHoja({ titulo, detalle, total, alPagar }) {
  const [estado, setEstado] = useState('');
  const pagar = () => { setEstado('cargando'); vibrar(10); setTimeout(() => { setEstado('ok'); vibrar([10, 40, 10]); setTimeout(alPagar, 700); }, 1200); };
  return (
    <div className="bca-ficha bca-pago">
      <Isotipo size={54} color="#151413" fondo="#EDB23B" grosor={11} />
      <h2>{titulo}</h2>
      <p>{detalle}</p>
      <div className="bca-renglon"><span className="bca-tarjeta-mini">VISA</span><span><b>•••• 4242</b><em>Tarjeta de prueba · no se cobra</em></span><Check size={18} /></div>
      <div className="bca-total"><span>Total</span><b>{dinero(total)}</b></div>
      <button type="button" className={`bca-boton grande ${estado}`} disabled={!!estado} onClick={pagar}>
        {estado === 'cargando' ? <span className="bca-girando" /> : estado === 'ok' ? <><Check size={20} /> Pagado</> : `Pagar ${dinero(total)}`}
      </button>
    </div>
  );
}

// ── membresía tipo pilates: empieza un día, dura 30 y vence o se cobra sola ──
function Interruptor({ si, alCambiar, titulo, detalle }) {
  return (
    <button type="button" className={`bca-interruptor ${si ? 'si' : ''}`} role="switch" aria-checked={si} onClick={() => { vibrar(6); alCambiar(!si); }}>
      <span><b>{titulo}</b>{detalle && <em>{detalle}</em>}</span>
      <i><motion.span layout transition={{ type: 'spring', stiffness: 500, damping: 32 }} /></i>
    </button>
  );
}

function Membresia({ e, socio, nav, vigente, dias }) {
  const { inicio, vence } = periodoDe(e, socio);
  const usado = Math.min(1, Math.max(0, 1 - dias / e.club.dias));
  return (
    <div className={`bca-mem ${vigente ? '' : 'vencida'}`}>
      <div className="bca-mem-cab">
        <span className="bca-etiqueta">Tu membresía</span>
        <i className={vigente ? 'si' : ''}>{vigente ? 'Activa' : 'Vencida'}</i>
      </div>
      <div className="bca-mem-dias"><b>{vigente ? dias : 0}</b><span>{vigente ? (dias === 1 ? 'día\nque queda' : 'días\nque quedan') : 'días'}</span></div>
      <div className="bca-mem-linea">
        <div className="bca-mem-barra"><motion.i initial={{ width: 0 }} animate={{ width: `${(vigente ? usado : 1) * 100}%` }} transition={{ duration: 0.9, ease: 'easeOut' }} /></div>
        <div className="bca-mem-fechas"><span>Empezó<b>{fechaCorta(inicio)}</b></span><span>{vigente ? (socio.auto ? 'Se renueva' : 'Vence') : 'Venció'}<b>{fechaCorta(vence)}</b></span></div>
      </div>
      {vigente ? (
        <Interruptor si={!!socio.auto} alCambiar={(v) => ponerCobroAuto(socio.id, v)} titulo="Renovación automática"
          detalle={socio.auto ? `Se cobran ${dinero(e.club.precio)} el ${fechaCorta(vence)} a •••• 4242.` : `Vence el ${fechaCorta(vence)}. Te avisamos 3 días antes.`} />
      ) : null}
      {(!vigente || !socio.auto) && <button type="button" className="bca-boton" onClick={() => nav.setHoja({ id: 'renovar' })}>{vigente ? 'Renovar desde ya' : 'Renovar mi club'} · {dinero(e.club.precio)}</button>}
      <button type="button" className="bca-wallet" onClick={() => nav.setHoja({ id: 'wallet' })}><span className="bca-wallet-ico" />{socio.wallet ? 'Ya está en tu Wallet' : 'Agregar a Apple Wallet'}</button>
    </div>
  );
}

function Pagos({ e, socio, nav }) {
  const lista = pagosDe(e, socio);
  return (
    <Pantalla nav={nav} titulo="Pagos del club" atras>
      <p className="bca-texto-suave">Socio desde el {fechaCorta(socio.alta)}. Cada pago cubre 30 días a partir de ese día.</p>
      <div className="bca-lista">
        {lista.map((p, k) => (
          <div key={p.t} className="bca-renglon linea">
            <span className={`bca-hist ${k === 0 ? 'club' : ''}`}><Receipt size={16} /></span>
            <span><b>{fechaCorta(p.t)} → {fechaCorta(p.hasta)}</b><em>{k === 0 ? 'Periodo actual · ' : ''}{p.forma}</em></span>
            <b>{dinero(p.total)}</b>
          </div>
        ))}
      </div>
      {socio.auto && <p className="bca-texto-suave">Próximo cobro automático: {fechaCorta(socio.vence)} · {dinero(e.club.precio)}</p>}
    </Pantalla>
  );
}

// pase para Wallet: en la app nativa se agrega a Apple/Google Wallet de verdad
function WalletHoja({ socio }) {
  const [estado, setEstado] = useState(socio.wallet ? 'listo' : '');
  const t = termoDe(socio.termo);
  const agregar = () => { setEstado('cargando'); vibrar(10); setTimeout(() => { marcarWallet(socio.id); setEstado('listo'); vibrar([10, 40, 10]); }, 1100); };
  return (
    <div className="bca-ficha">
      <motion.div className="bca-wpase" initial={{ y: 40, rotate: -3 }} animate={{ y: 0, rotate: 0 }} transition={{ type: 'spring', stiffness: 170, damping: 15 }}>
        <div className="bca-wpase-cab"><Isotipo size={30} color="#151413" fondo="#EDB23B" grosor={11} /><b>Barista Coffee Club</b><span>SOCIO</span></div>
        <div className="bca-wpase-medio">
          <div><span>Nombre</span><b>{socio.nombre}</b></div>
          <div className="bca-wpase-larry"><LarryP id="wallet" pose="asoma" /></div>
        </div>
        <div className="bca-wpase-fila">
          <div><span>Termo</span><b>{socio.codigo}</b></div>
          <div><span>{socio.auto ? 'Se renueva' : 'Vence'}</span><b>{fechaCorta(socio.vence)}</b></div>
          <div><span>Sellos</span><b>{sellosDe(socio)}/{SELLOS.meta}</b></div>
        </div>
        <div className="bca-wpase-codigo" style={{ '--c': t.cuerpo }}><CodigoPase codigo={socio.codigo} size={112} /></div>
      </motion.div>
      <p>{estado === 'listo' ? 'Tu pase ya vive en tu Wallet: se actualiza solo cuando renuevas o juntas sellos, y la barra lo lee con el lector.' : 'Tu pase en la Wallet del teléfono, sin abrir la app. Se actualiza solo cuando renuevas.'}</p>
      <button type="button" className={`bca-boton grande negro-wallet ${estado}`} disabled={!!estado} onClick={agregar}>
        {estado === 'cargando' ? <span className="bca-girando" /> : estado === 'listo' ? <><Check size={20} /> En tu Wallet</> : <><span className="bca-wallet-ico" /> Agregar a Apple Wallet</>}
      </button>
      <p className="bca-nota-demo">En la demo web es una vista previa; en la app de iPhone y Android se agrega de verdad.</p>
    </div>
  );
}
