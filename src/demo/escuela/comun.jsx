import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { callar, useAviso, useDialogo } from './util';

// Ventana por portal. `lado` = hoja que entra por la derecha; en celular siempre sube desde abajo.
export function Ventana({ titulo, sub, alCerrar, children, ancho = 560, lado = false, className = '', pie, cabeza }) {
  const ref = useDialogo(alCerrar);
  return createPortal(
    <div className={`am-capa am-velo ${lado ? 'lado' : ''}`} onPointerDown={(ev) => { if (ev.target === ev.currentTarget) alCerrar(); }}>
      <section ref={ref} role="dialog" aria-modal="true" aria-label={titulo} tabIndex={-1} className={`am-ventana ${className}`} style={{ '--ancho': `${ancho}px` }}>
        {cabeza ? <>{cabeza}<button type="button" className="am-redondo am-ventana-x" onClick={alCerrar} aria-label="Cerrar"><X size={20} /></button></> : (
          <header className="am-ventana-cab">
            <div><h2>{titulo}</h2>{sub && <p>{sub}</p>}</div>
            <button type="button" className="am-redondo" onClick={alCerrar} aria-label="Cerrar"><X size={20} /></button>
          </header>
        )}
        <div className="am-ventana-cuerpo">{children}</div>
        {pie && <footer className="am-ventana-pie">{pie}</footer>}
      </section>
    </div>, document.body,
  );
}

export function AvisoListo() {
  const a = useAviso();
  return createPortal(
    <div className="am-capa am-listo-caja" role="status" aria-live="polite">
      {a && <div className="am-listo" key={a.id}><span>{a.texto}</span>{a.accion && <button type="button" onClick={() => { a.accion.hacer(); callar(); }}>{a.accion.texto}</button>}</div>}
    </div>, document.body,
  );
}

export function Interruptor({ prendido, alCambiar, children, nota }) {
  return (
    <button type="button" role="switch" aria-checked={prendido} className="am-interruptor" onClick={() => alCambiar(!prendido)}>
      <span>{children}{nota && <small>{nota}</small>}</span><i aria-hidden="true" />
    </button>
  );
}

// Varias opciones, una prendida
export function Opciones({ valor, alCambiar, opciones, nombre, className = '' }) {
  return (
    <div className={`am-opciones ${className}`} role="group" aria-label={nombre}>
      {opciones.map((o) => <button key={o.id} type="button" aria-pressed={valor === o.id} onClick={() => alCambiar(o.id)}>{o.nombre}{o.n !== undefined && <b>{o.n}</b>}</button>)}
    </div>
  );
}
