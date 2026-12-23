import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { alternarLike, descolgar, obrasDelMuro, srcDe, useMuro } from './muroDatos';
import { montarPasillo } from './pasillo3d';
import { PAUSA } from './cine';
import { cargarSerif } from './hojas';
import './hojas.css';

// ─────────────────────────────────────────────────────────────────────────────
// EL MURO DE LA FAMILIA = una galería en 3D (22-dic-2026, pedido de Zahir): un
// pasillo de arcos con la Estrella de Puebla al fondo; caminas y las obras de
// la familia cuelgan a los lados (las pintadas en el sitio: Noche de Arte y
// Noche Neón → Explorar → Firmar). Al tocar una, la cámara se planta frente a
// ella y sale su ficha. El motor vive en `pasillo3d.js`; aquí la interfaz.
// ─────────────────────────────────────────────────────────────────────────────

const hace = (t) => {
  const m = Math.max(1, Math.round((Date.now() - t) / 60000));
  if (m < 60) return `hace ${m} min`;
  const h = Math.round(m / 60); if (h < 24) return `hace ${h} h`;
  const d = Math.round(h / 24); return d === 1 ? 'ayer' : `hace ${d} días`;
};
const SALA = { arte: 'Noche de Arte', neon: 'Noche Neón' };
const FILTROS = [['todas', 'Todas'], ['arte', 'Arte'], ['neon', 'Neón']];
const dos = (n) => String(n).padStart(2, '0');

export default function Muro({ resalta, alCerrar, alPintar, alFechas }) {
  const m = useMuro();
  const [filtro, setFiltro] = useState('todas');
  const todas = useMemo(() => obrasDelMuro(m), [m]);
  const lista = useMemo(() => todas.filter((o) => filtro === 'todas' || o.tipo === filtro), [todas, filtro]);
  const ids = lista.map((o) => o.id).join(',');
  const [estado, setEstado] = useState('carga'); // carga · listo · falla
  const [zona, setZona] = useState('entrada'); // entrada · pasillo · lugar · balcon · foco
  const [cerca, setCerca] = useState(0);
  const [foco, setFoco] = useState(null);
  const caja = useRef(null); const motor = useRef(null);
  const movil = typeof window !== 'undefined' && matchMedia('(pointer: coarse)').matches;

  useEffect(() => {
    cargarSerif(); PAUSA.n += 1; // el pabellón que queda atrás descansa
    const antes = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { PAUSA.n -= 1; document.body.style.overflow = antes; };
  }, []);
  // el pasillo se arma de nuevo solo si cambian las obras colgadas (no por un ♥)
  useEffect(() => {
    if (!caja.current) return undefined;
    const obras = todas.filter((o) => filtro === 'todas' || o.tipo === filtro);
    const i = resalta ? obras.findIndex((o) => o.id === resalta) : -1;
    let mt = null;
    try {
      mt = montarPasillo(caja.current, {
        obras, srcDe, inicio: i >= 0 ? i : null,
        alListo: (mal) => setEstado(mal ? 'falla' : 'listo'),
        alPaso: setCerca, alEnfoque: setFoco, alAvance: setZona, alLugar: () => alPintar?.(),
      });
    } catch (mal) { console.error(mal); queueMicrotask(() => setEstado('falla')); return undefined; } // sin WebGL
    motor.current = mt; if (import.meta.env.DEV) window.__muro = mt;
    return () => { mt.destruir(); motor.current = null; };
  }, [ids, resalta]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    // va en captura y corta el aviso: si no, Esc también cerraba «Explorar», que sigue abierto atrás
    const k = (e) => { if (e.key !== 'Escape') return; e.stopImmediatePropagation(); if (foco !== null) motor.current?.enfocar(null); else alCerrar(); };
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
  }, [foco, alCerrar]);

  const filtrar = (k) => { if (k === filtro) return; setEstado('carga'); setZona('entrada'); setFoco(null); setCerca(0); setFiltro(k); };
  const quitar = (id) => { setEstado('carga'); setZona('entrada'); setFoco(null); setCerca(0); descolgar(id); };
  const o = foco !== null ? lista[foco] : null; const n = lista.length; const enfrente = lista[Math.min(n - 1, cerca)];
  const letrero = zona === 'lugar' ? ['Tu lugar', 'Pinta tu cuadro y cuélgalo aquí'] : zona === 'balcon' ? ['La Estrella te espera', 'Noches de Arte, de martes a sábado'] : enfrente ? [enfrente.titulo || 'Sin título', enfrente.nombre] : null;
  const boton = zona === 'balcon' && alFechas ? ['Ver fechas', alFechas] : alPintar ? ['Pintar la mía', alPintar] : null;
  return createPortal(
    <div className={`hj mu3 ${estado} en-${zona} ${o ? 'con-ficha' : ''}`} role="dialog" aria-modal="true" aria-label="El muro de la familia">
      <div className="mu3-lienzo" ref={caja} />
      <div className="mu3-velo" aria-hidden />
      <div className="mu3-telon" aria-hidden={estado !== 'falla'}>
        {estado === 'falla' ? <p>La galería no pudo abrir en este dispositivo.</p> : <p className="prende">Encendiendo la galería</p>}
      </div>

      <div className="mu3-titulo" aria-hidden={zona !== 'entrada'}>
        <p>Familia Arda</p>
        <h2>El muro de la familia</h2>
        <p className="mu3-guia">{movil ? 'Desliza para caminar' : 'Baja con la rueda para caminar'}</p>
      </div>

      <header className="mu3-cab">
        <nav className="mu3-filtros" aria-label="Filtrar">
          {FILTROS.map(([k, t]) => <button key={k} type="button" className={filtro === k ? 'on' : ''} aria-pressed={filtro === k} onClick={() => filtrar(k)}>{t}</button>)}
        </nav>
        <button type="button" className="mu3-cerrar" onClick={alCerrar} aria-label="Cerrar el muro">Cerrar</button>
      </header>

      <footer className="mu3-pie" aria-hidden={zona === 'entrada' || !!o}>
        {letrero && <p className="mu3-letrero" key={letrero[0] + letrero[1]}><strong>{letrero[0]}</strong><span>{letrero[1]}</span></p>}
        <div className="mu3-avance" aria-label={`Obra ${cerca + 1} de ${n}`}><span>{dos(Math.min(n, cerca + 1))}</span><i style={{ '--p': n ? (cerca + 1) / n : 0 }} /><span>{dos(n)}</span></div>
        {boton && <button type="button" className="mu3-pintar" onClick={boton[1]}>{boton[0]}</button>}
      </footer>

      {o && (
        <aside className={`mu3-ficha ${o.tipo}`} key={o.id}>
          <p className="mu3-et">{SALA[o.tipo]}, {hace(o.t)}{o.de === 'mia' && <span className="mu3-tuya">Tuya</span>}</p>
          <h3>{o.titulo || 'Sin título'}</h3>
          <p className="mu3-autor">{o.nombre}</p>
          <div className="mu3-acc">
            <button type="button" className={`mu3-like ${o.meGusta ? 'on' : ''}`} onClick={() => alternarLike(o.id)} aria-pressed={o.meGusta} aria-label="Me gusta"><span aria-hidden>{o.meGusta ? '♥' : '♡'}</span> {o.likes}</button>
            {o.de === 'mia' && <button type="button" className="mu3-quitar" onClick={() => quitar(o.id)}>Descolgar</button>}
          </div>
          <div className="mu3-nav">
            <button type="button" onClick={() => motor.current?.siguiente(-1)} disabled={foco === 0} aria-label="Anterior">←</button>
            <button type="button" className="mu3-volver" onClick={() => motor.current?.enfocar(null)}>Volver al pasillo</button>
            <button type="button" onClick={() => motor.current?.siguiente(1)} disabled={foco >= n - 1} aria-label="Siguiente">→</button>
          </div>
        </aside>
      )}
    </div>,
    document.body,
  );
}
