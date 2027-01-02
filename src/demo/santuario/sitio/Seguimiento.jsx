import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { Check, Minus, Plus } from 'lucide-react';
import Telefono from '../app/Telefono';
import { Titulo, useAsoma } from './piezas';

// ENTRENAMIENTO PERSONAL. A la izquierda el teléfono del cliente, a la derecha la pantalla del coach, y las dos son la misma sesión: lo que se marca en una sale en la otra.
// Se puede jugar de los dos lados. Si nadie toca, se marcan solas dos series para que se entienda. Nombres y pesos DE MUESTRA.
const EJERCICIOS = [
  { id: 'dom', nombre: 'Dominada con peso', series: 4, meta: '5 repeticiones', kg: 20 },
  { id: 'rem', nombre: 'Remo en anillas', series: 3, meta: '10 repeticiones', kg: 0 },
  { id: 'fro', nombre: 'Front lever', series: 3, meta: '12 segundos', kg: 0 },
];
const SENTIR = ['Ligero', 'Bien', 'Pesado'];
const TODAS = EJERCICIOS.reduce((n, e) => n + e.series, 0);

export default function Seguimiento() {
  const [ref, asoma] = useAsoma('0px 0px -35% 0px'); const [hechas, setHechas] = useState({}); const [kg, setKg] = useState({ dom: 20 }); const [sintio, setSintio] = useState({}); const [cambio, setCambio] = useState(null); const tocado = useRef(false);
  const van = Object.values(hechas).reduce((n, x) => n + x, 0); const marca = (id, n) => setHechas((h) => ({ ...h, [id]: h[id] === n ? n - 1 : n }));
  useEffect(() => { if (!asoma) return undefined; const a = [900, 2100].map((ms, i) => setTimeout(() => { if (!tocado.current) setHechas({ dom: i + 1 }); }, ms)); return () => a.forEach(clearTimeout); }, [asoma]);
  const mueve = (id, d) => { tocado.current = true; setKg((k) => ({ ...k, [id]: Math.max(0, (k[id] || 0) + d) })); setCambio({ id, n: cambio ? cambio.n + 1 : 1 }); };
  const suyo = (fn) => () => { tocado.current = true; fn(); };
  const pesa = (e) => (kg[e.id] ? `+${kg[e.id]} kg` : 'Sin peso');
  return (
    <section ref={ref} id="personal" className={`st-sigue ${asoma}`} aria-label="Entrenamiento personal">
      <Titulo texto="Un coach evalúa tu nivel, diseña tu programa mensual y lo ajusta según tus avances. En la app consultas tu rutina del día y registras cada serie; tu coach la recibe al momento y adapta la carga. Marca una serie en el teléfono para ver cómo funciona.">Entrenamiento <b className="st-roja">personal</b></Titulo>
      <div className="st-tel">
        <Telefono>
          <div className="st-app">
            <div className="st-app-alto"><span>Hoy</span><b>Jalón</b><p>Con Andrea, tu coach</p><i className="st-app-barra"><Motion.i animate={{ scaleX: van / TODAS }} transition={{ type: 'spring', stiffness: 260, damping: 32 }} /></i></div>
            {EJERCICIOS.map((e) => { const n = hechas[e.id] || 0; const ya = n >= e.series; return (
              <div key={e.id} className={`st-ej ${ya ? 'ya' : ''}`}>
                <div><b>{e.nombre}</b><span>{e.meta} · <Motion.em key={cambio?.id === e.id ? cambio.n : 0} initial={cambio?.id === e.id ? { backgroundColor: '#d0141a', color: '#fff' } : false} animate={{ backgroundColor: 'rgba(208,20,26,0)', color: 'inherit' }} transition={{ duration: 1.6 }}>{pesa(e)}</Motion.em></span></div>
                <div className="st-series">{Array.from({ length: e.series }, (_, i) => <button key={i} type="button" aria-pressed={i < n} aria-label={`${e.nombre}, serie ${i + 1}`} onClick={suyo(() => marca(e.id, i + 1))}>{i < n ? <Check size={20} strokeWidth={3} /> : i + 1}</button>)}</div>
                <AnimatePresence initial={false}>{ya && <Motion.div className="st-sentir" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}><span>¿Cómo la sentiste?</span>{SENTIR.map((x) => <button key={x} type="button" aria-pressed={sintio[e.id] === x} onClick={suyo(() => setSintio((s) => ({ ...s, [e.id]: x })))}>{x}</button>)}</Motion.div>}</AnimatePresence>
              </div>
            ); })}
          </div>
        </Telefono>
      </div>
      <div className="st-coach">
        <div className="st-coach-alto"><span>Pantalla de tu coach</span><b>Daniel R.</b><p>{van === TODAS ? 'Sesión terminada' : van ? 'Entrenando ahora' : 'Sin iniciar'}</p><strong>{van}<small>/{TODAS} series</small></strong></div>
        {EJERCICIOS.map((e) => { const n = hechas[e.id] || 0; return (
          <div key={e.id} className="st-fila">
            <div><b>{e.nombre}</b><span>{n ? `${n} de ${e.series} series` : 'Pendiente'}{sintio[e.id] && n >= e.series ? `. Se sintió ${sintio[e.id].toLowerCase()}` : ''}</span></div>
            <i className="st-puntos">{Array.from({ length: e.series }, (_, i) => <Motion.i key={i} className={i < n ? 'si' : ''} animate={{ scaleY: i < n ? 1 : 0.28 }} transition={{ type: 'spring', stiffness: 500, damping: 26 }} />)}</i>
            <div className="st-peso"><button type="button" aria-label={`Bajar el peso de ${e.nombre}`} disabled={!kg[e.id]} onClick={() => mueve(e.id, -2.5)}><Minus size={18} /></button><b>{pesa(e)}</b><button type="button" aria-label={`Subir el peso de ${e.nombre}`} onClick={() => mueve(e.id, 2.5)}><Plus size={18} /></button></div>
          </div>
        ); })}
      </div>
    </section>
  );
}

/** La rutina sola, sin coach: la que se ve en el teléfono de «Programación en línea». */
export function Rutina() {
  const [hechas, setHechas] = useState({ dom: 4, rem: 1 }); const van = Object.values(hechas).reduce((n, x) => n + x, 0);
  return (
    <div className="st-app">
      <div className="st-app-alto"><span>Hoy</span><b>Jalón</b><p>Llevas {van} de {TODAS} series</p><i className="st-app-barra"><Motion.i animate={{ scaleX: van / TODAS }} transition={{ type: 'spring', stiffness: 260, damping: 32 }} /></i></div>
      {EJERCICIOS.map((e) => { const n = hechas[e.id] || 0; return <div key={e.id} className="st-ej"><div><b>{e.nombre}</b><span>{e.meta}{e.kg ? ` · +${e.kg} kg` : ''}</span></div><div className="st-series">{Array.from({ length: e.series }, (_, i) => <button key={i} type="button" aria-pressed={i < n} aria-label={`${e.nombre}, serie ${i + 1}`} onClick={() => setHechas((h) => ({ ...h, [e.id]: h[e.id] === i + 1 ? i : i + 1 }))}>{i < n ? <Check size={20} strokeWidth={3} /> : i + 1}</button>)}</div></div>; })}
    </div>
  );
}
