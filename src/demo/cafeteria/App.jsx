import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useMotionValue, useTransform } from 'framer-motion';
import { Coffee, Home, QrCode, Trophy, User } from 'lucide-react';
import { SUCURSALES, misPedidos, useBarista, yo } from './datos';
import { Isotipo } from './marca';
import { Empujada, Hoja, Isla, resorte, vibra } from './AppPiezas';
import Bienvenida, { Splash } from './AppEntrada';
import { Club, Inicio, Pedir, Yo } from './AppPestanas';
import { AvisosPantalla, Carrito, Historial, InvitarHoja, Pagos, Pase, ProductoHoja, RenovarHoja, Seguimiento, WalletHoja } from './AppPantallas';
import { BarrasHoja, PasaportePantalla, PinHoja, PinNuevo } from './Pasaporte';
import './app.css';

// ─────────────────────────────────────────────────────────────────────────────
// APP DEL SOCIO — se siente app: pantallas que entran desde la derecha (y se
// regresan arrastrando), hojas que se cierran hacia abajo, pestañas que recuerdan
// dónde te quedaste, jalar para actualizar, avisos que bajan como notificación,
// tu pedido en la isla del iPhone y vibración en Android.
// Misma cuenta que la web (la sesión vive en datos.js).
// AppEntrada (splash y registro) · AppPestanas · AppPantallas · Pasaporte · AppPiezas.
// Props: marco (dentro del iPhone), incrustada (cajón del sitio), inicio.
// ─────────────────────────────────────────────────────────────────────────────

const TABS = [
  { id: 'inicio', nombre: 'Inicio', Icon: Home, P: Inicio },
  { id: 'pedir', nombre: 'Pedir', Icon: Coffee, P: Pedir },
  { id: 'club', nombre: 'Club', Icon: Trophy, P: Club },
  { id: 'yo', nombre: 'Yo', Icon: User, P: Yo },
];
const ENCIMA = { pase: Pase, carrito: Carrito, seguimiento: Seguimiento, avisos: AvisosPantalla, historial: Historial, pagos: Pagos, pasaporte: PasaportePantalla };
const HOJAS = { producto: ProductoHoja, renovar: RenovarHoja, invitar: InvitarHoja, pin: PinHoja, barra: BarrasHoja, wallet: WalletHoja };
const nueva = (id, props) => ({ id, k: Math.random().toString(36).slice(2), props });

export default function App({ marco = false, incrustada = false, inicio = 'inicio' }) {
  const e = useBarista(); const socio = yo(e);
  const [splash, setSplash] = useState(!incrustada);
  const [tab, setTab] = useState(inicio === 'pedir' ? 'pedir' : 'inicio');
  const [lado, setLado] = useState(1); // hacia dónde entra la pestaña nueva
  const [pila, setPila] = useState(() => (inicio === 'pase' ? [nueva('pase')] : [])); // «Mi pase» del sitio entra directo al pase
  const [hoja, setHoja] = useState(null);
  const [sucElegida, setSuc] = useState(null); const suc = sucElegida || socio?.suc || 'upaep';
  const [banner, setBanner] = useState(null);
  // otra cuenta empieza en Inicio, sin las pantallas ni la barra que dejó abiertas la anterior
  const [cuenta, setCuenta] = useState(socio?.id);
  if (cuenta !== socio?.id) { setCuenta(socio?.id); setTab('inicio'); setPila([]); setHoja(null); setSuc(null); }
  const lugares = useRef({}); // dónde se quedó el scroll de cada pestaña
  useEffect(() => { lugares.current = {}; }, [socio?.id]);
  const lugarDe = useCallback((id) => lugares.current[id], []); const guardaLugar = useCallback((id, y) => { lugares.current[id] = y; }, []);
  useEffect(() => { const t = setTimeout(() => setSplash(false), 2300); return () => clearTimeout(t); }, []);

  // avisos nuevos → bajan como notificación (dentro del iPhone, «está listo» lo dice la isla)
  const vistos = useRef(new Set(e.avisos.map((a) => a.id)));
  useEffect(() => {
    const nuevos = e.avisos.filter((a) => a.para === socio?.id && !vistos.current.has(a.id));
    e.avisos.forEach((a) => vistos.current.add(a.id));
    const va = nuevos.find((a) => !(marco && a.tipo === 'listo')); if (va) { setBanner(va); vibra(14); }
  }, [e.avisos, socio?.id, marco]);
  useEffect(() => { if (!banner) return undefined; const t = setTimeout(() => setBanner(null), 4200); return () => clearTimeout(t); }, [banner]);

  // pin nuevo del pasaporte → cae a pantalla completa (el cuarto trae detrás al Larry viajero)
  const [pines, setPines] = useState([]); const tenia = useRef(null);
  useEffect(() => {
    const hay = Object.keys(socio?.pasaporte || {}); const antes = tenia.current;
    tenia.current = { id: socio?.id, hay };
    if (!antes || antes.id !== socio?.id) return;
    const n = hay.filter((k) => !antes.hay.includes(k)); if (!n.length) return;
    setPines((xs) => [...xs, ...n, ...(SUCURSALES.every((x) => hay.includes(x.id)) ? ['completo'] : [])]); vibra(30);
  }, [socio]);

  const push = (id, props = {}) => { vibra(); setPila((p) => [...p, nueva(id, props)]); };
  const irTab = (t) => {
    vibra(5);
    if (t === tab && !pila.length) { zona.current.querySelector('.bca-tab .bca-scroll')?.scrollTo({ top: 0, behavior: 'smooth' }); return; } // tocar la pestaña activa sube al inicio, como en iOS
    const k = (x) => TABS.findIndex((y) => y.id === x); setLado(k(t) >= k(tab) ? 1 : -1); setPila([]); setTab(t);
  };
  const nav = { push, pop: () => setPila((p) => p.slice(0, -1)), cambiar: (id, props) => setPila((p) => [...p.slice(0, -1), nueva(id, props)]), irTab, setHoja, suc, setSuc, lugarDe, guardaLugar };

  // la pantalla de abajo sigue el dedo al regresar desde el borde (como iOS)
  const zona = useRef(null); const [m, setM] = useState({ ancho: 393, k: 1 });
  useLayoutEffect(() => {
    const el = zona.current; if (!el) return undefined;
    const ro = new ResizeObserver(() => setM({ ancho: el.offsetWidth || 393, k: el.getBoundingClientRect().width / (el.offsetWidth || 1) || 1 }));
    ro.observe(el); return () => ro.disconnect();
  }, [splash, socio?.id]);
  const x = useMotionValue(2000);
  const xBase = useTransform(x, (v) => -0.26 * m.ancho * Math.max(0, 1 - v / m.ancho));
  const luz = useTransform(x, (v) => `brightness(${1 - 0.12 * Math.max(0, 1 - v / m.ancho)})`);

  const clase = `bca ${marco ? 'bca-marco' : ''} ${incrustada ? 'bca-incrustada' : ''}`;
  if (splash) return <div className={clase}><Splash /></div>;
  if (!socio) return <div className={clase}><Bienvenida e={e} /></div>;

  const Tab = TABS.find((t) => t.id === tab).P; const arriba = pila.at(-1)?.id; const H = hoja && HOJAS[hoja.id];
  const mios = misPedidos(e, socio); const mio = mios.findLast((p) => p.estado !== 'entregado');
  const piezas = e.carrito.reduce((n, l) => n + (l.cant || 1), 0);
  const verPedido = () => { const p = mios.at(-1); if (p && arriba !== 'seguimiento') push('seguimiento', { id: p.id }); };

  return (
    <MotionConfig transformPagePoint={(p) => ({ x: p.x / m.k, y: p.y / m.k })}>
      <div className={clase}>
        <motion.div className="bca-pantallas" ref={zona} animate={{ scale: hoja ? 0.955 : 1, borderRadius: hoja ? 30 : 0, y: hoja ? 8 : 0 }} transition={resorte}>
          <motion.div className="bca-base" style={{ x: xBase, filter: luz }}>
            <AnimatePresence initial={false} custom={lado}>
              <motion.div key={tab} className="bca-tab" custom={lado} variants={{ entra: (d) => ({ x: `${d * 12}%`, opacity: 0 }), esta: { x: 0, opacity: 1 }, sale: (d) => ({ x: `${d * -8}%`, opacity: 0 }) }} initial="entra" animate="esta" exit="sale" transition={{ x: { type: 'spring', stiffness: 480, damping: 42 }, opacity: { duration: 0.14 } }}>
                <Tab e={e} socio={socio} nav={nav} />
              </motion.div>
            </AnimatePresence>
          </motion.div>
          <AnimatePresence>
            {pila.map((p, i) => { const P = ENCIMA[p.id]; return (
              <Empujada key={p.k} x={i === 0 ? x : null} ancho={m.ancho} arriba={i === pila.length - 1} alRegresar={nav.pop}><P e={e} socio={socio} nav={nav} {...p.props} /></Empujada>
            ); })}
          </AnimatePresence>
        </motion.div>

        {/* al pagar se esconden las pestañas: queda solo el botón */}
        <motion.nav className="bca-tabs" initial={false} animate={{ y: arriba === 'carrito' && piezas ? 130 : 0 }} transition={resorte}>
          {TABS.map(({ id, nombre, Icon }, k) => { const si = tab === id && !pila.length; return [k === 2 && (
            <button key="pase" type="button" className={`bca-tab-pase ${arriba === 'pase' ? 'activo' : ''}`} onClick={() => { if (arriba !== 'pase') push('pase'); }} aria-label="Mi pase"><span><QrCode size={24} strokeWidth={2.2} /></span><em>Pase</em></button>
          ), (
            <button key={id} type="button" className={si ? 'activo' : ''} aria-current={si ? 'page' : undefined} onClick={() => irTab(id)}>
              {si && <motion.span layoutId={`bca-tab-${incrustada ? 'i' : 'a'}`} className="bca-tab-pill" transition={resorte} />}
              <Icon size={21} strokeWidth={si ? 2.4 : 1.9} /><em>{nombre}</em>{id === 'pedir' && piezas > 0 && <i className="bca-insignia">{piezas}</i>}
            </button>
          )]; })}
        </motion.nav>

        <AnimatePresence>{H && <Hoja key="hoja" alCerrar={() => setHoja(null)}><H e={e} socio={socio} nav={nav} {...hoja.props} /></Hoja>}</AnimatePresence>
        <AnimatePresence mode="wait">{pines[0] && <PinNuevo key={pines[0]} suc={pines[0]} socio={socio} alCerrar={() => setPines((xs) => xs.slice(1))} />}</AnimatePresence>
        {marco && <AnimatePresence>{mio && !pines[0] && <Isla key={`${mio.id}${mio.estado}`} p={mio} socio={socio} alTocar={verPedido} />}</AnimatePresence>}
        <AnimatePresence>
          {banner && !pines[0] && (
            <motion.button type="button" className="bca-banner" initial={{ y: -120, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -120, opacity: 0 }} transition={resorte} drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0.9, bottom: 0.1 }} onDragEnd={(_, i) => { if (i.offset.y < -24) setBanner(null); }}
              onClick={() => { setBanner(null); if (banner.tipo === 'listo') verPedido(); else if (banner.tipo === 'pin') push('pasaporte'); else push('avisos'); }}>
              <Isotipo size={36} color="#151413" fondo="#EDB23B" grosor={11} /><span><b>Barista Coffee Club<i>Ahora</i></b><em>{banner.texto}</em></span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
