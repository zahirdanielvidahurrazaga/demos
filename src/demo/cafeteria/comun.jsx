import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { KaizenWordmark } from '../kaizen/marca';

// ─────────────────────────────────────────────────────────────────────────────
// Piezas comunes de la demo de Barista (sitio, app y paneles del equipo).
// ─────────────────────────────────────────────────────────────────────────────

export function useAhora(cada = 1000) {
  const [t, setT] = useState(Date.now());
  useEffect(() => { const id = setInterval(() => setT(Date.now()), cada); return () => clearInterval(id); }, [cada]);
  return t;
}

export function useAncho(min) {
  const q = `(min-width: ${min}px)`;
  const [ok, setOk] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q); const f = () => setOk(m.matches);
    m.addEventListener('change', f); return () => m.removeEventListener('change', f);
  }, [q]);
  return ok;
}

// Lector USB (entra como teclado): junta lo que se teclea rápido y dispara con Enter.
// Si el foco está en un campo de texto, lo ignora (ese campo maneja su propio Enter).
export function useLector(alLeer, activo = true) {
  const buf = useRef({ txt: '', t: 0 });
  const cb = useRef(alLeer);
  useEffect(() => { cb.current = alLeer; }, [alLeer]);
  useEffect(() => {
    if (!activo) return undefined;
    const f = (ev) => {
      const tag = (ev.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || ev.target?.isContentEditable) return;
      const ahora = Date.now();
      if (ahora - buf.current.t > 120) buf.current.txt = '';
      buf.current.t = ahora;
      if (ev.key === 'Enter') { const v = buf.current.txt.trim(); buf.current.txt = ''; if (v.length >= 4) cb.current(v); return; }
      if (ev.key.length === 1) buf.current.txt += ev.key;
    };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, [activo]);
}

export function enRaiz(nodo) { return createPortal(nodo, document.body); }

export function Ventana({ titulo, alCerrar, children, ancho = 480, className = '', oscura = false }) {
  useEffect(() => {
    const f = (ev) => { if (ev.key === 'Escape') alCerrar?.(); };
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
  }, [alCerrar]);
  return enRaiz(
    <div className={`bc-velo ${oscura ? 'oscura' : ''}`} onMouseDown={(ev) => { if (ev.target === ev.currentTarget) alCerrar?.(); }}>
      <div className={`bc-ventana ${className}`} style={{ maxWidth: ancho }} role="dialog" aria-label={titulo}>
        <div className="bc-ventana-cab">
          <h3>{titulo}</h3>
          {alCerrar && <button type="button" className="bc-x" onClick={alCerrar} aria-label="Cerrar"><X size={18} /></button>}
        </div>
        <div className="bc-ventana-cuerpo">{children}</div>
      </div>
    </div>,
  );
}

// Aviso flotante ("listo", "guardado"…)
let mostrarAviso = () => {};
export function avisar(texto) { mostrarAviso(texto); }
export function Avisos() {
  const [lista, setLista] = useState([]);
  useEffect(() => {
    mostrarAviso = (texto) => {
      const id = Math.random();
      setLista((l) => [...l, { id, texto }]);
      setTimeout(() => setLista((l) => l.filter((x) => x.id !== id)), 3200);
    };
    return () => { mostrarAviso = () => {}; };
  }, []);
  return enRaiz(<div className="bc-avisos" aria-live="polite">{lista.map((a) => <div key={a.id} className="bc-aviso">{a.texto}</div>)}</div>);
}

// Pasarela de PRUEBA (no cobra nada): tarjeta 4242 aprueba, 4000 0000 0000 0002 rechaza.
export function PagoPrueba({ total, alPagar, alCancelar, boton = 'Pagar' }) {
  const [num, setNum] = useState('4242 4242 4242 4242');
  const [estado, setEstado] = useState('');
  const pagar = () => {
    setEstado('procesando');
    setTimeout(() => {
      if (num.replace(/\s/g, '') === '4000000000000002') { setEstado('rechazada'); return; }
      setEstado('ok'); setTimeout(() => alPagar?.(), 550);
    }, 1100);
  };
  return (
    <div className="bc-pago">
      <p className="bc-pago-aviso">Pago de prueba · no se cobra nada</p>
      <label>Tarjeta<input value={num} onChange={(ev) => setNum(ev.target.value)} inputMode="numeric" /></label>
      <div className="bc-pago-fila"><label>Vence<input defaultValue="12 / 29" /></label><label>CVC<input defaultValue="123" /></label></div>
      {estado === 'rechazada' && <p className="bc-pago-error">La tarjeta fue rechazada. Prueba con 4242 4242 4242 4242.</p>}
      <button type="button" className={`bc-boton lleno ${estado === 'ok' ? 'ok' : ''}`} disabled={estado === 'procesando' || estado === 'ok'} onClick={pagar}>
        {estado === 'procesando' ? 'Procesando…' : estado === 'ok' ? '¡Listo!' : `${boton} $${total}`}
      </button>
      {alCancelar && <button type="button" className="bc-boton suave" onClick={alCancelar}>Cancelar</button>}
    </div>
  );
}

export function FirmaKaizen({ className = '' }) {
  return (
    <a className={`bc-firma ${className}`} href="https://kaizenstudiomx.com" target="_blank" rel="noreferrer">
      <span>Developed by</span><KaizenWordmark height={9} />
    </a>
  );
}

export function usePantallaCompleta() {
  const [activa, setActiva] = useState(!!document.fullscreenElement);
  useEffect(() => {
    const f = () => setActiva(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', f); return () => document.removeEventListener('fullscreenchange', f);
  }, []);
  const alternar = () => { if (document.fullscreenElement) document.exitFullscreen?.(); else document.documentElement.requestFullscreen?.().catch(() => {}); };
  return { activa, alternar };
}

export const hace = (t, ahora = Date.now()) => {
  const m = Math.round((ahora - t) / 60000);
  if (m < 1) return 'ahora';
  if (m < 60) return `hace ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.floor(h / 24);
  return d === 1 ? 'ayer' : `hace ${d} días`;
};
