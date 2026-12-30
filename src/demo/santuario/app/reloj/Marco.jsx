import { useAhora } from '../../sitio/piezas';
import './reloj.css';

// UN RELOJ, el dibujo. Es genérico a propósito: ni es el de Apple ni el de otra marca. Cuadrado para iPhone, redondo para Android. Adentro se dibuja a 198 x 242 puntos (o 220 x 220) y se agranda con --k.
export default function Marco({ redondo = false, suc, children }) {
  return <div className={`sw ${redondo ? 'redondo' : ''}`} data-suc={suc}><i className="sw-correa" /><i className="sw-correa b" /><div className="sw-caja"><i className="sw-corona" /><i className="sw-boton" /><div className="sw-vidrio"><div className="sw-pantalla">{children}</div></div></div></div>;
}
export function Hora() { const { min } = useAhora(); return <time>{Math.floor(min / 60) % 12 || 12}:{String(min % 60).padStart(2, '0')}</time>; }
