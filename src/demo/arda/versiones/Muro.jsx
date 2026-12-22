import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { alternarLike, descolgar, obrasDelMuro, srcDe, useMuro } from './muroDatos';
import { montarPasillo } from './pasillo3d';
import { cargarSerif } from './hojas';
import './hojas.css';

// ─────────────────────────────────────────────────────────────────────────────
// EL MURO DE LA FAMILIA = un pasillo de galería en 3D (22-dic-2026, pedido de
// Zahir): caminas hacia adelante y las obras de la familia cuelgan a los dos
// lados (las pintadas en el sitio: Noche de Arte y Noche Neón → Explorar →
// Firmar). Al tocar una, la cámara se planta frente a ella y sale su ficha.
// El motor vive en `pasillo3d.js`; aquí solo la interfaz encima.
// ─────────────────────────────────────────────────────────────────────────────

const hace = (t) => {
  const m = Math.max(1, Math.round((Date.now() - t) / 60000));
  if (m < 60) return `hace ${m} min`;
  const h = Math.round(m / 60); if (h < 24) return `hace ${h} h`;
  const d = Math.round(h / 24); return d === 1 ? 'ayer' : `hace ${d} días`;
};
const SALA = { arte: 'Noche de Arte', neon: 'Noche Neón' };
const FILTROS = [['todas', 'Todas'], ['arte', 'Noche de Arte'], ['neon', 'Noche Neón']];

export default function Muro({ resalta, alCerrar, alPintar }) {
  const m = useMuro();
  const [filtro, setFiltro] = useState('todas');
  const todas = useMemo(() => obrasDelMuro(m), [m]);
  const lista = useMemo(() => todas.filter((o) => filtro === 'todas' || o.tipo === filtro), [todas, filtro]);
  const ids = lista.map((o) => o.id).join(',');
  const [cerca, setCerca] = useState(0);
  const [foco, setFoco] = useState(null);
  const [entro, setEntro] = useState(false);
  const caja = useRef(null); const motor = useRef(null);
  const movil = typeof window !== 'undefined' && matchMedia('(max-width: 760px)').matches;

  useEffect(() => {
    cargarSerif();
    const antes = document.body.style.overflow; document.body.style.overflow = 'hidden';
    const t = setTimeout(() => setEntro(true), 60);
    return () => { document.body.style.overflow = antes; clearTimeout(t); };
  }, []);
  // el pasillo se arma de nuevo solo si cambian las obras colgadas (no por un ♥)
  useEffect(() => {
    if (!caja.current) return undefined;
    const obras = todas.filter((o) => filtro === 'todas' || o.tipo === filtro);
    const i = resalta ? obras.findIndex((o) => o.id === resalta) : -1;
    const mt = montarPasillo(caja.current, {
      obras, srcDe, inicio: i >= 0 ? i : null,
      alPaso: (k) => setCerca(k),
      alEnfoque: (k) => setFoco(k),
    });
    motor.current = mt;
    const t = i >= 0 ? setTimeout(() => mt.enfocar(i), 900) : 0;
    return () => { clearTimeout(t); mt.destruir(); motor.current = null; };
  }, [ids, resalta]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const k = (e) => {
      if (e.key === 'Escape') { if (foco !== null) motor.current?.enfocar(null); else alCerrar(); }
      if (foco !== null && e.key === 'ArrowRight') motor.current?.siguiente(1);
      if (foco !== null && e.key === 'ArrowLeft') motor.current?.siguiente(-1);
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [foco, alCerrar]);

  const o = foco !== null ? lista[foco] : null;
  const n = lista.length;
  const mias = todas.filter((x) => x.de === 'mia').length;
  return createPortal(
    <div className={`hj mu3 ${entro ? 'entro' : ''} ${o ? 'con-ficha' : ''}`} role="dialog" aria-modal="true" aria-label="El muro de la familia">
      <div className="mu3-lienzo" ref={caja} />
      <div className="mu3-telon" aria-hidden />
      <header className="mu3-cab">
        <div>
          <p className="mu3-et">Familia Arda · {todas.length} obras{mias ? ` · ${mias} tuya${mias > 1 ? 's' : ''}` : ''}</p>
          <h2>El muro <em>de la familia</em></h2>
        </div>
        <button type="button" className="mu3-cerrar" onClick={alCerrar}>Cerrar ✕</button>
      </header>
      <nav className="mu3-filtros" aria-label="Filtrar">
        {FILTROS.map(([k, t]) => (
          <button key={k} type="button" className={filtro === k ? 'on' : ''} onClick={() => { setFoco(null); setCerca(0); setFiltro(k); }}>{t}</button>
        ))}
      </nav>
      <div className="mu3-pie">
        <p className="mu3-guia">{movil ? 'Desliza para caminar · toca un cuadro' : 'Rueda o ↑ ↓ para caminar · clic en un cuadro'}</p>
        <div className="mu3-avance" aria-label={`Obra ${cerca + 1} de ${n}`}>
          <span>{String(Math.min(n, cerca + 1)).padStart(2, '0')}</span>
          <i style={{ '--p': n ? (cerca + 1) / n : 0 }} />
          <span>{String(n).padStart(2, '0')}</span>
        </div>
        {alPintar && <button type="button" className="mu3-pintar" onClick={alPintar}>Pintar la mía →</button>}
      </div>
      {o && (
        <aside className={`mu3-ficha ${o.tipo}`} key={o.id}>
          <p className="mu3-et">{SALA[o.tipo]} · {hace(o.t)}{o.de === 'mia' && <span className="mu3-tuya">Tuya</span>}</p>
          <h3>{o.titulo || 'Sin título'}</h3>
          <p className="mu3-autor">— {o.nombre}</p>
          <div className="mu3-acc">
            <button type="button" className={`mu3-like ${o.meGusta ? 'on' : ''}`} onClick={() => alternarLike(o.id)} aria-pressed={o.meGusta}>
              <span aria-hidden>{o.meGusta ? '♥' : '♡'}</span> {o.likes}
            </button>
            {o.de === 'mia' && <button type="button" className="mu3-quitar" onClick={() => { motor.current?.enfocar(null); descolgar(o.id); }}>Descolgar</button>}
          </div>
          <div className="mu3-nav">
            <button type="button" onClick={() => motor.current?.siguiente(-1)} disabled={foco === 0} aria-label="Anterior">←</button>
            <span>{foco + 1} / {n}</span>
            <button type="button" onClick={() => motor.current?.siguiente(1)} disabled={foco >= n - 1} aria-label="Siguiente">→</button>
          </div>
          <button type="button" className="mu3-volver" onClick={() => motor.current?.enfocar(null)}>Volver al pasillo</button>
        </aside>
      )}
    </div>,
    document.body,
  );
}
