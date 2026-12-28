import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { LADRILLOS } from './ladrillos';
import { Amigo } from './marca';
import { callar, useAviso, useDialogo } from './util';

// Ventana por portal. `lado` = hoja que entra por la derecha; en celular siempre sube desde abajo.
const Barda = () => <span className="cc-ventana-barda" aria-hidden="true">{[2, 3, 0, 4, 5].map((c, i) => <i key={c} style={{ left: `${i * 25}%`, background: LADRILLOS[c], translate: `${i * -25}% 0` }} />)}</span>;
export function Ventana({ titulo, sub, alCerrar, children, ancho = 560, lado = false, className = '', pie, cabeza }) {
  const ref = useDialogo(alCerrar);
  return createPortal(
    <div className={`cc-capa cc-velo ${lado ? 'lado' : ''}`} onPointerDown={(ev) => { if (ev.target === ev.currentTarget) alCerrar(); }}>
      <section ref={ref} role="dialog" aria-modal="true" aria-label={titulo} tabIndex={-1} className={`cc-ventana ${className}`} style={{ '--ancho': `${ancho}px` }}>
        <Barda />
        {cabeza ? <>{cabeza}<button type="button" className="cc-redondo cc-ventana-x" onClick={alCerrar} aria-label="Cerrar"><X size={20} /></button></> : (
          <header className="cc-ventana-cab">
            <div><h2>{titulo}</h2>{sub && <p>{sub}</p>}</div>
            <button type="button" className="cc-redondo" onClick={alCerrar} aria-label="Cerrar"><X size={20} /></button>
          </header>
        )}
        <div className="cc-ventana-cuerpo">{children}</div>
        {pie && <footer className="cc-ventana-pie">{pie}</footer>}
      </section>
    </div>, document.body,
  );
}

export function AvisoListo() {
  const a = useAviso();
  return createPortal(
    <div className="cc-capa cc-listo-caja" role="status" aria-live="polite">
      {a && <div className="cc-listo" key={a.id}><Amigo de="grillo" cara /><span>{a.texto}</span>{a.accion && <button type="button" onClick={() => { a.accion.hacer(); callar(); }}>{a.accion.texto}</button>}</div>}
    </div>, document.body,
  );
}

// Lista sin nada: quién lo dice, qué pasa y qué hacer
export const Vacio = ({ de = 'grillo', titulo, children }) => <div className="cc-vacio"><Amigo de={de} vivo /><b>{titulo}</b>{children && <p>{children}</p>}</div>;

export function Interruptor({ prendido, alCambiar, children, nota }) {
  return (
    <button type="button" role="switch" aria-checked={prendido} className="cc-interruptor" onClick={() => alCambiar(!prendido)}>
      <span>{children}{nota && <small>{nota}</small>}</span><i aria-hidden="true" />
    </button>
  );
}

// Varias opciones, una prendida
export function Opciones({ valor, alCambiar, opciones, nombre, className = '' }) {
  return (
    <div className={`cc-opciones ${className}`} role="group" aria-label={nombre}>
      {opciones.map((o) => <button key={o.id} type="button" aria-pressed={valor === o.id} onClick={() => alCambiar(o.id)}>{o.nombre}{o.n !== undefined && <b>{o.n}</b>}</button>)}
    </div>
  );
}
