import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, X } from 'lucide-react';
import { Flama } from '../marca';
import { Cabeza, Cierre, useApp } from './contexto';
import { crearHoja, crearPantalla } from './pantalla';
import { toque, useArrastre, useDeslizable, useIsla } from './nativo';

// ── una pantalla encima de otra ─────────────────────────────────────────────
export function Pantalla({ modo = 'lado', origen = null, vuelta, alSalir, titulo, tono = 'claro', clase = '', pie, children }) {
  const caja = useRef(null); const rollo = useRef(null); const motor = useRef(null); const cab = useRef(null);
  const { registrar } = useApp();
  const sale = useEffectEvent(() => alSalir());
  const regresa = useEffectEvent(() => (vuelta ? vuelta() : origen));
  useLayoutEffect(() => {
    const m = crearPantalla(caja.current, { modo, origen, vuelta: regresa, alSalir: sale }); motor.current = m;
    const quita = registrar(() => m.salir());
    return () => { quita(); m.fin(); motor.current = null; };
  }, [modo, origen, registrar]);
  useDeslizable(rollo);
  const cerrar = () => { toque(); motor.current?.salir(); };
  return (
    <section ref={caja} className={`ap-pantalla ${clase}`} data-tono={tono} aria-label={titulo}>
      <div className="ap-capa">
        <div ref={rollo} className="ap-rollo" data-rollo onScroll={(ev) => cab.current?.style.setProperty('--y', ev.currentTarget.scrollTop)}>
          <Cierre value={cerrar}>{children}</Cierre>
        </div>
        <header ref={cab} className="ap-nav">
          <button type="button" className="ap-redondo" onClick={cerrar} aria-label="Regresar">{modo === 'zoom' ? <X size={20} /> : <ChevronLeft size={22} />}</button>
          <b>{titulo}</b>
        </header>
        {pie && <footer className="ap-pie" data-pie><Cierre value={cerrar}>{pie}</Cierre></footer>}
      </div>
    </section>
  );
}

// ── hoja ────────────────────────────────────────────────────────────────────
export function Hoja({ alSalir, titulo, grande = false, clase = '', children }) {
  const caja = useRef(null); const velo = useRef(null); const rollo = useRef(null); const motor = useRef(null);
  const { registrar } = useApp(); const [cab, setCab] = useState(null);
  const sale = useEffectEvent(() => alSalir());
  useLayoutEffect(() => {
    const fondo = caja.current.closest('.ap').querySelector('.ap-capas');
    fondo.dataset.hoja = grande ? 'grande' : 'media';
    const m = crearHoja(caja.current, { velo: velo.current, fondo, alSalir: sale }); motor.current = m;
    caja.current.focus({ preventScroll: true });
    const quita = registrar(() => m.salir());
    return () => { quita(); m.fin(); motor.current = null; delete fondo.dataset.hoja; };
  }, [grande, registrar]);
  useDeslizable(rollo);
  const cerrar = () => { toque(); motor.current?.salir(); };
  return (
    <>
      <div ref={velo} className="ap-velo" onClick={cerrar} />
      <section ref={caja} tabIndex={-1} role="dialog" aria-modal="true" aria-label={titulo} className={`ap-hoja ${grande ? 'grande' : ''} ${clase}`} onKeyDown={(ev) => { if (ev.key === 'Escape') { ev.stopPropagation(); cerrar(); } }}>
        <div className={`ap-asa ${cab?.atras ? 'con-atras' : ''}`} data-asa><i />
          {cab?.atras && <button type="button" className="ap-redondo chico atras" onClick={cab.atras} aria-label="Regresar"><ChevronLeft size={19} /></button>}
          <h2>{cab?.titulo || titulo}</h2>
          <button type="button" className="ap-redondo chico" onClick={cerrar} aria-label="Cerrar"><X size={17} /></button>
        </div>
        <div ref={rollo} className="ap-hoja-in" data-rollo><Cabeza value={setCab}><Cierre value={cerrar}>{children}</Cierre></Cabeza></div>
      </section>
    </>
  );
}

// ── aviso que baja desde arriba: se toca, o se avienta para arriba ──────────
export function Aviso({ a, alQuitar }) {
  const caja = useRef(null);
  const quita = useEffectEvent(() => alQuitar());
  useEffect(() => { const t = setTimeout(quita, 6500); return () => clearTimeout(t); }, []);
  useArrastre(caja, {
    eje: 'y', puede: () => true,
    mueve: (d) => { caja.current.style.translate = `0 ${Math.min(d * (d > 0 ? 0.25 : 1), 14)}px`; },
    suelta: (d, v) => { if (d < -26 || v < -300) { caja.current.style.translate = ''; caja.current.classList.add('sube'); setTimeout(alQuitar, 220); } else caja.current.style.translate = ''; },
  });
  return (
    <button ref={caja} type="button" className="ap-aviso" onClick={() => { a.toca?.(); alQuitar(); }}>
      <span className="ic"><Flama alto={20} /></span>
      <span className="tx"><b>{a.titulo}</b><span>{a.texto}</span></span>
      <small>ahora</small>
    </button>
  );
}

// ── la isla ─────────────────────────────────────────────────────────────────
// { k: 'cara' } Face ID · { k: 'listo', t, s } · { k: 'mal', t, s }. Sin nada: tu noche en vivo, si la hay
export function Isla({ cel, vivo }) {
  const x = useIsla();
  const k = x?.k || (vivo && !cel ? 'vivo' : 'nada');
  return (
    <div className={`ap-isla k-${k} ${cel ? 'cel' : ''}`} role="status" aria-live="polite">
      {k === 'cara' && (
        <svg className="cara" viewBox="0 0 64 64" aria-label="Face ID">
          <path className="esq" d="M6 20V13a7 7 0 0 1 7-7h7M44 6h7a7 7 0 0 1 7 7v7M58 44v7a7 7 0 0 1-7 7h-7M20 58h-7a7 7 0 0 1-7-7v-7" />
          <path d="M22 24v5M42 24v5M33 24v9.5a2.5 2.5 0 0 1-2.5 2.5H30M23 43c5 4.6 13 4.6 18 0" />
        </svg>
      )}
      {(k === 'listo' || k === 'mal') && (
        <><svg className="palo" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" /><path pathLength="1" d={k === 'listo' ? 'M12 20.5l5.6 5.6L28.5 15' : 'M13.5 13.5l13 13M26.5 13.5l-13 13'} /></svg><span><b>{x.t}</b>{x.s && <small>{x.s}</small>}</span></>
      )}
      {k === 'vivo' && <><Flama alto={17} /><small>{vivo}</small></>}
    </div>
  );
}
