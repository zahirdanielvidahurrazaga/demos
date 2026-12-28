import { useEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue } from 'framer-motion';
import { Check, ChevronRight, MapPin, Star } from 'lucide-react';
import { SUCURSALES, PROXIMA, fechaCorta, filaDe, sucursalDe } from './datos';
import { canjearPasaporte, opinar, pasaporteCompleto, sellosPasaporte, visitarBarra } from './operacion';
import { Pantalla, asomar } from './AppPiezas';
import LarryP from './LarryP';
import Pin, { PIN, PinReverso } from './Pines';

// PASAPORTE DE BARRAS: un pin de Larry distinto por cada barra donde compras; con todos, el
// Larry viajero y un premio (el premio lo escribe el dueño en «El club»).
const GIROS = [-7, 5, 4, -6];
const faltan = (n) => (n === 1 ? 'Te falta 1 barra' : `Te faltan ${n} barras`);

export function TarjetaPasaporte({ socio, nav }) {
  const xs = sellosPasaporte(socio); const n = xs.filter((x) => x.t).length;
  return (
    <motion.button type="button" whileTap={{ scale: 0.98 }} className="bca-pas-tarjeta" onClick={() => nav.push('pasaporte')}>
      <span className="bca-pas-tarjeta-cab"><span><b>Pasaporte de barras</b><em>{n === xs.length ? 'Completo: eres Larry viajero' : faltan(xs.length - n)}</em></span><i>{n}/{xs.length}</i><ChevronRight size={20} /></span>
      <span className="bca-pas-tarjeta-pines">{xs.map((x, i) => <Pin key={x.id} suc={x.id} size={66} puesto={!!x.t} giro={x.t ? GIROS[i] : 0} />)}</span>
    </motion.button>
  );
}

export function PasaportePantalla({ e, socio, nav }) {
  const xs = sellosPasaporte(socio); const n = xs.filter((x) => x.t).length; const lleno = pasaporteCompleto(socio);
  return (
    <Pantalla nav={nav} titulo="Pasaporte" atras className="bca-pas">
      <p className="bca-bajada">{lleno ? 'Ya tienes las cuatro barras. Toca un pin para voltearlo.' : `Compra en una barra y te llevas su Larry. Con los ${xs.length} hay premio.`}</p>
      {lleno && (
        <button type="button" className="bca-pas-lleno" onClick={() => nav.setHoja({ id: 'pin', props: { suc: 'completo' } })}>
          <Pin suc="completo" size={118} giro={-5} /><span><b>Larry viajero</b><em>Solo lo tiene quien visitó todas</em></span>
        </button>
      )}
      <div className="bca-pas-hojas">
        {xs.map((x, i) => (
          <motion.button key={x.id} type="button" whileTap={{ scale: 0.95 }} className={x.t ? 'si' : ''} initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 22, delay: 0.08 + i * 0.06 }}
            onClick={() => nav.setHoja({ id: 'pin', props: { suc: x.id } })}>
            <Pin suc={x.id} size={112} puesto={!!x.t} giro={x.t ? GIROS[i] : 0} />
            <b>{x.nombre}</b><em>{x.t ? `Desde el ${fechaCorta(x.t)}` : 'Te falta'}</em>
          </motion.button>
        ))}
      </div>
      <div className="bca-pas-premio">
        <div className="bca-pas-larry"><LarryP id="pas-larry" pose={lleno ? 'brinca' : 'asoma'} /></div>
        <span><em>{lleno ? 'Tu premio' : `${faltan(xs.length - n)} para tu premio`}</em><b>{e.club.premioPasaporte}</b>
          {lleno && !socio.pasaportePremio && <button type="button" className="bca-boton chico" onClick={() => canjearPasaporte(socio.id)}>Lo quiero</button>}
          {socio.pasaportePremio && <u><Check size={16} /> Enseña en caja <strong>{socio.pasaportePremio.codigo}</strong></u>}</span>
      </div>
      <div className="bca-pas-pronto"><Pin suc="centro" size={52} puesto={false} /><span><b>{PROXIMA.nombre}</b><em>Su Larry llega cuando abramos</em></span></div>
    </Pantalla>
  );
}

// El pin gira como moneda: tócalo o arrástralo de lado, y se queda en la cara más cercana.
// Atrás trae grabado dónde y cuándo lo ganaste.
function Moneda({ suc, size, arriba, medio, abajo }) {
  const giro = useMotionValue(-420); const de = useRef(null);
  useEffect(() => { const a = animate(giro, 0, { type: 'spring', stiffness: 70, damping: 13 }); return () => a.stop(); }, [giro]);
  const baja = (ev) => { ev.currentTarget.setPointerCapture?.(ev.pointerId); giro.stop(); de.current = { x: ev.clientX, g: giro.get(), ux: ev.clientX, ut: ev.timeStamp, v: 0, movio: false }; };
  const mueve = (ev) => {
    const d = de.current; if (!d) return;
    if (Math.abs(ev.clientX - d.x) > 5) d.movio = true;
    if (d.movio) giro.set(d.g + (ev.clientX - d.x) * 1.1);
    d.v = (ev.clientX - d.ux) / Math.max(8, ev.timeStamp - d.ut); d.ux = ev.clientX; d.ut = ev.timeStamp;
  };
  const suelta = () => {
    const d = de.current; de.current = null; if (!d) return;
    const meta = d.movio ? Math.round((giro.get() + d.v * 220) / 180) * 180 : (Math.round(d.g / 180) + 1) * 180;
    animate(giro, meta, { type: 'spring', stiffness: 80, damping: 13 }); try { navigator.vibrate?.(8); } catch { /* */ }
  };
  return (
    <div className="bca-moneda" style={{ width: size, height: size * 1.1 }} role="button" tabIndex={0} aria-label="Voltear el pin" onPointerDown={baja} onPointerMove={mueve} onPointerUp={suelta} onPointerCancel={suelta}
      onKeyDown={(ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); de.current = { g: giro.get(), movio: false }; suelta(); } }}>
      <motion.div style={{ rotateY: giro }}>
        {[-3, -1.5, 0, 1.5, 3].map((z) => <i key={z} style={{ transform: `translateZ(${z}px)` }} />)}
        <span style={{ transform: 'translateZ(3.6px)' }}><Pin suc={suc} size={size} /></span>
        <span style={{ transform: 'rotateY(180deg) translateZ(3.6px)' }}><PinReverso suc={suc} size={size} arriba={arriba} medio={medio} abajo={abajo} /></span>
      </motion.div>
    </div>
  );
}

export function PinHoja({ e, socio, suc, nav }) {
  if (suc === 'completo') {
    const t = Math.max(...SUCURSALES.map((x) => socio.pasaporte?.[x.id] || 0));
    return (
      <div className="bca-pinhoja">
        <Moneda suc="completo" size={176} arriba="LARRY VIAJERO" medio={fechaCorta(t).toUpperCase()} abajo={socio.codigo} />
        <h2>Larry viajero</h2><p>Lo ganaste el {fechaCorta(t)}, cuando completaste las {SUCURSALES.length} barras.</p>
      </div>
    );
  }
  const s = sucursalDe(suc); const t = socio.pasaporte?.[suc]; const f = filaDe(e, suc);
  return (
    <div className="bca-pinhoja">
      {t ? <Moneda suc={suc} size={176} arriba={s.nombre.toUpperCase()} medio={fechaCorta(t).toUpperCase()} abajo={socio.codigo} /> : <Pin suc={suc} size={150} puesto={false} />}
      <h2>{t ? PIN[suc].texto : s.nombre}</h2>
      <p>{t ? `Es de ${s.nombre} y lo tienes desde el ${fechaCorta(t)}. Tócalo para voltearlo.` : `${s.zona}. ${f.texto}, unos ${f.minutos} minutos.`}</p>
      {!t && <>
        <button type="button" className="bca-boton" onClick={() => { nav.setHoja(null); nav.setSuc(suc); nav.irTab('pedir'); }}>Pedir en esta barra</button>
        <a className="bca-boton claro" href={`https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}`} target="_blank" rel="noreferrer"><MapPin size={17} /> Cómo llegar</a>
        <button type="button" className="bca-demo-link" onClick={() => { nav.setHoja(null); visitarBarra(socio.id, suc); }}>Demo: simular que ya compré aquí</button>
      </>}
    </div>
  );
}

// el pin nuevo cae a pantalla completa (se cierra tocando o solo); el último trae al Larry viajero
export function PinNuevo({ suc, socio, alCerrar }) {
  const n = sellosPasaporte(socio).filter((x) => x.t).length; const todo = suc === 'completo';
  const cerrar = useRef(alCerrar); useEffect(() => { cerrar.current = alCerrar; });
  useEffect(() => { const t = setTimeout(() => cerrar.current(), 4200); return () => clearTimeout(t); }, []);
  return (
    <motion.button type="button" className="bca-pinnuevo" style={{ background: todo ? '#1E6B67' : '#EDB23B', color: todo ? '#F2EDE2' : '#151413' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={alCerrar}>
      <motion.span className="bca-pinnuevo-pin" initial={{ y: -420, rotate: -160, scale: 1.5 }} animate={{ y: 0, rotate: -6, scale: 1 }} transition={{ type: 'spring', stiffness: 150, damping: 13, delay: 0.1 }}><Pin suc={suc} size={220} /></motion.span>
      <motion.b initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}>{PIN[suc].texto}</motion.b>
      <motion.em initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.62 }}>{todo ? 'Pasaporte completo. Tu premio te espera.' : `Tu pin de ${sucursalDe(suc).nombre}. Llevas ${n} de ${SUCURSALES.length}.`}</motion.em>
    </motion.button>
  );
}

// barra donde recoger (hoja propia, no el selector del sistema)
export function BarrasHoja({ e, nav }) {
  return (
    <div className="bca-barras">
      <h2>¿En qué barra?</h2>
      {SUCURSALES.map((s) => {
        const f = filaDe(e, s.id); const si = nav.suc === s.id;
        return (
          <button key={s.id} type="button" className={si ? 'si' : ''} onClick={() => { nav.setSuc(s.id); nav.setHoja(null); }}>
            <Pin suc={s.id} size={48} /><span><b>{s.nombre}</b><em>{f.texto}, unos {f.minutos} min</em></span><i>{si && <Check size={16} strokeWidth={3} />}</i>
          </button>
        );
      })}
    </div>
  );
}

// ¿cómo estuvo? (sale al entregar el pedido; con 3 o menos le llega como queja al encargado)
export function Opinar({ socio, suc }) {
  const [n, setN] = useState(0); const [texto, setTexto] = useState(''); const [ya, setYa] = useState(false); const mas = useRef(null);
  if (ya) return <p className="bca-opina-gracias"><Check size={18} /> Gracias, ya lo vio la barra.</p>;
  return (
    <div className="bca-opina">
      <b>¿Cómo estuvo?</b>
      <div>{[1, 2, 3, 4, 5].map((x) => <motion.button key={x} type="button" whileTap={{ scale: 1.35 }} onClick={() => setN(x)} aria-label={`${x} de 5`}><Star size={32} fill={x <= n ? '#E8672C' : 'none'} color={x <= n ? '#E8672C' : 'currentColor'} strokeWidth={1.7} /></motion.button>)}</div>
      {n > 0 && <motion.div ref={mas} className="bca-opina-mas" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} onAnimationComplete={() => asomar(mas.current)}>
        <textarea rows={2} value={texto} onChange={(ev) => setTexto(ev.target.value)} placeholder={n <= 3 ? '¿Qué salió mal?' : 'Cuéntanos (si quieres)'} />
        <button type="button" className="bca-boton" onClick={() => { opinar({ socio: socio.id, suc, estrellas: n, texto }); setYa(true); }}>Enviar</button>
      </motion.div>}
    </div>
  );
}
