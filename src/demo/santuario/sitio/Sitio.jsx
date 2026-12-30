import Camino from './Camino';
import Entradas from './Entradas';
import { pideVisita } from './Visita';
import { Marca, useAsoma } from './piezas';
import './sitio.css';

// EL INICIO, debajo de la portada: lo que se aprende en Santuario, y las entradas a sus tres lugares. Horarios y planes viven en la página de cada sucursal (Sucursal.jsx).
function Cierre() {
  const [ref, asoma] = useAsoma('0px 0px -10% 0px');
  return (
    <footer ref={ref} className={`st-cierre ${asoma}`}>
      <div className="st-ven"><p>Ven un día y entrena con nosotros.</p><button type="button" className="st-boton" onClick={() => pideVisita()}>Agenda tu visita</button></div>
      <div className="st-palabra"><i className="st-barra" aria-hidden="true" /><Marca de="santuario" /></div>
    </footer>
  );
}
export default function Sitio({ alEntrar }) { return <main className="st"><Camino /><Entradas alEntrar={alEntrar} /><Cierre /></main>; }
