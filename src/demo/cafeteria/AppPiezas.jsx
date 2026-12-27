import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { animate, motion, useDragControls, useMotionValue, useTransform } from 'framer-motion';
import { Check, ChevronLeft } from 'lucide-react';
import { dinero, lasDe, itemDe, sucursalDe } from './datos';
import { TermoPlano, Vaso } from './marca';
import LarryP from './LarryP';

// Piezas que hacen que la app se sienta nativa: título grande que se compacta, pantalla
// que se regresa desde el borde (la de atrás sigue el dedo), hoja que se arrastra desde
// arriba, jalar para actualizar, deslizar un renglón para quitarlo y el pedido en la isla.
export const resorte = { type: 'spring', stiffness: 380, damping: 38, mass: 0.9 };
export const vibra = (ms = 8) => { try { navigator.vibrate?.(ms); } catch { /* */ } };
// baja la pantalla lo justo para que algo que acaba de crecer no quede tapado por la barra (mide con la escala del teléfono)
export const asomar = (el, aire = 112) => { const r = el?.closest('.bca-scroll'); if (!r) return; const m = r.getBoundingClientRect(); const k = m.height / r.clientHeight; const falta = (el.getBoundingClientRect().bottom - m.bottom) / k + aire; if (falta > 0) r.scrollBy({ top: falta, behavior: 'smooth' }); };

// Las 4 pestañas (sin `atras`) llevan el título en la misma línea que `derecha`; las
// empujadas, «Atrás» arriba. `chico`: solo el título de la barra. `pie`: lo que va fijo abajo
// (`conPie`: si ahora mismo ocupa lugar). `corto`: el título cuando la barra se compacta.
// `recuerda`: al volver a la pestaña sigue donde se quedó.
export function Pantalla({ nav, titulo, corto, antes, atras, chico, derecha, fondo, className = '', children, pie, conPie = !!pie, jalar, recuerda, alBajar }) {
  const [compacta, setCompacta] = useState(false);
  const rollo = useRef(null); const { lugarDe, guardaLugar } = nav;
  useLayoutEffect(() => { const y = recuerda && lugarDe(recuerda); if (y) rollo.current.scrollTop = y; }, [recuerda, lugarDe]);
  const baja = (ev) => {
    const el = ev.currentTarget; const y = el.scrollTop;
    setCompacta(y > (atras ? 40 : 46)); if (recuerda) guardaLugar(recuerda, y); alBajar?.(el);
  };
  return (
    <div className={`bca-pantalla ${atras ? 'empujada' : 'raiz'} ${conPie ? 'con-pie' : ''} ${className}`} style={fondo ? { background: fondo, '--fondo-app': fondo } : undefined}>
      <div className={`bca-barra ${compacta ? 'compacta' : ''} ${chico ? 'fija' : ''}`}>
        {atras ? <button type="button" className="bca-atras" onClick={nav.pop}><ChevronLeft size={24} /><span>Atrás</span></button> : <span />}
        <b className="bca-barra-titulo">{corto || titulo}</b>
        {atras && derecha ? derecha : <span />}
      </div>
      <div className="bca-scroll" ref={rollo} onScroll={baja}>
        {jalar && <Jalon rolloRef={rollo} />}
        {!atras && <header className="bca-cabeza"><div>{antes && <p>{antes}</p>}<h1>{titulo}</h1></div>{derecha}</header>}
        {atras && titulo && !chico && <h1 className="bca-titulo-grande">{titulo}</h1>}
        {children}
      </div>
      {pie && <div className="bca-pie">{pie}</div>}
    </div>
  );
}

// Jalar para actualizar: Larry sale de arriba y revisa la barra. Con el dedo, o con el
// trackpad si el gesto empieza hasta arriba (así también se ve en la laptop).
const JALON = { jala: 'Jala para actualizar', suelta: 'Suelta', va: 'Revisando la barra', listo: 'Todo al día' };
function Jalon({ rolloRef }) {
  const alto = useMotionValue(0); const [paso, setPaso] = useState('jala');
  useEffect(() => {
    const el = rolloRef.current; if (!el) return undefined;
    let y0 = null; let toma = false; let ocupado = false; let giro = false; let ultimo = 0; const relojes = [];
    const pon = (v) => { alto.set(Math.max(0, Math.min(130, v))); setPaso(alto.get() > 78 ? 'suelta' : 'jala'); };
    const suelta = () => {
      if (alto.get() <= 78) { animate(alto, 0, resorte); return; }
      ocupado = true; setPaso('va'); vibra(12); animate(alto, 92, resorte);
      relojes.push(setTimeout(() => { setPaso('listo'); vibra(8); }, 950), setTimeout(() => { animate(alto, 0, resorte); ocupado = false; }, 1750));
    };
    const empieza = (ev) => { y0 = !ocupado && el.scrollTop <= 0 ? ev.touches[0].clientY : null; toma = false; };
    const mueve = (ev) => {
      if (y0 === null) return;
      const d = ev.touches[0].clientY - y0;
      if (!toma && (d < 6 || el.scrollTop > 0)) { if (d < -4) y0 = null; return; }
      toma = true; if (ev.cancelable) ev.preventDefault(); pon((d - 6) * 0.48);
    };
    const acaba = () => { if (toma) suelta(); y0 = null; toma = false; };
    let espera = 0;
    const rueda = (ev) => {
      const t = performance.now(); if (t - ultimo > 170) giro = el.scrollTop <= 0 && ev.deltaY < 0; ultimo = t;
      if (!giro || ocupado || el.scrollTop > 0) return;
      pon(alto.get() - ev.deltaY * 0.3); clearTimeout(espera); espera = setTimeout(suelta, 120);
    };
    el.addEventListener('touchstart', empieza, { passive: true }); el.addEventListener('touchmove', mueve, { passive: false });
    el.addEventListener('touchend', acaba); el.addEventListener('touchcancel', acaba); el.addEventListener('wheel', rueda, { passive: true });
    return () => {
      el.removeEventListener('touchstart', empieza); el.removeEventListener('touchmove', mueve); el.removeEventListener('touchend', acaba); el.removeEventListener('touchcancel', acaba); el.removeEventListener('wheel', rueda);
      relojes.forEach(clearTimeout); clearTimeout(espera);
    };
  }, [rolloRef, alto]);
  return (
    <motion.div className={`bca-jalon ${paso}`} style={{ height: alto }} aria-live="polite">
      <div className="bca-jalon-larry"><LarryP id="jalon" pose="asoma" ojos={paso === 'jala' ? 'medio' : 'abiertos'} /></div><b>{JALON[paso]}</b>
    </motion.div>
  );
}

// Renglón que se desliza a la izquierda para quitarlo; de un jalón largo se va solo.
export function Deslizable({ children, alQuitar, texto = 'Quitar' }) {
  const x = useMotionValue(0); const seVe = useTransform(x, [-3, 0], [1, 0]); // el rojo no se asoma por la orilla cuando está quieto
  const fuera = () => animate(x, -420, { duration: 0.22, onComplete: alQuitar });
  return (
    <motion.div className="bca-desliza" layout initial={false} exit={{ height: 0, opacity: 0 }} transition={resorte}>
      <motion.button type="button" className="bca-desliza-quitar" style={{ opacity: seVe }} onClick={fuera} tabIndex={-1} aria-hidden="true">{texto}</motion.button>
      <motion.div className="bca-desliza-frente" style={{ x }} drag="x" dragDirectionLock dragConstraints={{ left: -92, right: 0 }} dragElastic={{ left: 0.6, right: 0.04 }} dragMomentum={false}
        onDragEnd={(_, i) => { if (i.offset.x < -190 || (i.offset.x < -130 && i.velocity.x < -900)) fuera(); else animate(x, x.get() < -44 ? -92 : 0, resorte); }}>{children}</motion.div>
    </motion.div>
  );
}

// `x`: valor compartido con la pantalla de abajo (solo la primera de la pila lo usa)
export function Empujada({ x, ancho, arriba, alRegresar, children }) {
  const propio = useMotionValue(ancho);
  const v = x || propio;
  const control = useDragControls();
  return (
    <motion.div className="bca-empujada" style={{ x: v }} initial={{ x: ancho }} animate={{ x: 0 }} exit={{ x: ancho }} transition={resorte}
      drag={arriba ? 'x' : false} dragListener={false} dragControls={control} dragConstraints={{ left: 0, right: ancho }} dragElastic={0} dragMomentum={false} dragSnapToOrigin={false}
      onDragEnd={(_, i) => { if (i.offset.x > ancho * 0.32 || i.velocity.x > 500) alRegresar(); else animate(v, 0, resorte); }}>
      {children}
      {arriba && <span className="bca-borde" onPointerDown={(ev) => control.start(ev)} />}
    </motion.div>
  );
}

export function Hoja({ children, alCerrar }) {
  const control = useDragControls(); const cuerpo = useRef(null);
  return (
    <>
      <motion.div className="bca-hoja-velo" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={alCerrar} />
      <motion.div className="bca-hoja" role="dialog" aria-modal="true" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={resorte}
        drag="y" dragListener={false} dragControls={control} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 1 }} onDragEnd={(_, i) => { if (i.offset.y > 110 || i.velocity.y > 600) alCerrar(); }}>
        <span className="bca-hoja-asa" onPointerDown={(ev) => control.start(ev)} />
        <div className="bca-hoja-cuerpo" ref={cuerpo}>{children}</div>
      </motion.div>
    </>
  );
}

// el dibujo dice en qué te lo dan: en vaso o en tu propio termo
export const Recipiente = ({ l, socio, size }) => (l?.mods?.termo && socio ? <TermoPlano color={socio.termo} size={size * 0.79} /> : <Vaso v={itemDe(l?.id || 'latte').v} size={size} />);

// Tu pedido en la Dynamic Island (solo dentro del iPhone): crece cuando cambia de estado
// y luego se encoge a los lados de la isla. `key` = estado, para que cada cambio la abra.
export const PASOS_PEDIDO = ['nuevo', 'preparando', 'listo'];
export const DICE_PEDIDO = { nuevo: 'Pedido recibido', preparando: 'Lo están preparando', listo: '¡Está listo!' };
export function Isla({ p, socio, alTocar }) {
  const [grande, setGrande] = useState(true);
  useEffect(() => { const t = setTimeout(() => setGrande(false), p.estado === 'listo' ? 9000 : 3600); return () => clearTimeout(t); }, [p.estado]);
  const i = PASOS_PEDIDO.indexOf(p.estado);
  return (
    <motion.button type="button" className={`bca-isla ${grande ? 'grande' : ''}`} initial={{ width: 126, height: 37, borderRadius: 19 }} animate={grande ? { width: 368, height: 128, borderRadius: 42 } : { width: 206, height: 37, borderRadius: 19 }}
      exit={{ width: 126, height: 37, borderRadius: 19 }} transition={{ type: 'spring', stiffness: 320, damping: 27 }} onClick={alTocar} aria-label={`${DICE_PEDIDO[p.estado]}, ${sucursalDe(p.suc).nombre}`}>
      {grande ? (
        <motion.span className="bca-isla-todo" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.14 }}>
          <Recipiente l={p.items?.[0]} socio={socio} size={40} />
          <span><b>{DICE_PEDIDO[p.estado]}</b><em>{sucursalDe(p.suc).nombre}, {p.estado === 'listo' ? 'pasa a la barra' : `para ${lasDe(p.recoger || p.t)}`}</em></span>
          <i>{PASOS_PEDIDO.map((x, k) => <u key={x} className={k < i || p.estado === 'listo' ? 'si' : k === i ? 'va' : ''} />)}</i>
        </motion.span>
      ) : (
        <motion.span className="bca-isla-poco" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.12 }}>
          <Recipiente l={p.items?.[0]} socio={socio} size={17} />{p.estado === 'listo' ? <Check size={18} strokeWidth={3} /> : <b>{i + 1}/3</b>}
        </motion.span>
      )}
    </motion.button>
  );
}

// interruptor propio (nada de controles del sistema)
export function Interruptor({ si, alCambiar, titulo, detalle }) {
  return (
    <button type="button" className={`bca-interruptor ${si ? 'si' : ''}`} role="switch" aria-checked={si} onClick={() => { vibra(6); alCambiar(!si); }}>
      <span><b>{titulo}</b>{detalle && <em>{detalle}</em>}</span>
      <i><motion.span layout transition={{ type: 'spring', stiffness: 500, damping: 32 }} /></i>
    </button>
  );
}

// pago de prueba: el renglón de la tarjeta y el botón que carga → «Pagado» → sigue
export const TarjetaPrueba = () => <div className="bca-renglon suelto"><span className="bca-tarjeta-mini">VISA</span><span><b>•••• 4242</b><em>Tarjeta de prueba, no se cobra</em></span><Check size={18} /></div>;
export function BotonPagar({ total, texto = 'Pagar', alPagar, apagado }) {
  const [estado, setEstado] = useState(''); const relojes = useRef([]);
  useEffect(() => { const xs = relojes.current; return () => xs.forEach(clearTimeout); }, []);
  const pagar = () => { setEstado('cargando'); vibra(10); relojes.current.push(setTimeout(() => { setEstado('ok'); vibra([10, 40, 10]); relojes.current.push(setTimeout(alPagar, 650)); }, 1100)); };
  return (
    <button type="button" className={`bca-boton ${estado}`} disabled={apagado || !!estado} onClick={pagar}>
      {estado === 'cargando' ? <span className="bca-girando" /> : estado === 'ok' ? <><Check size={20} strokeWidth={3} /> {total ? 'Pagado' : 'Listo'}</> : total ? `${texto} ${dinero(total)}` : texto}
    </button>
  );
}
