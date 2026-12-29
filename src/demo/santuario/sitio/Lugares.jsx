import { ArrowUpRight } from 'lucide-react';
import { SUCURSALES } from '../sucursales';
import { avisar } from '../portadas/comun';
import { Marca, useAsoma } from './piezas';

// DÓNDE ESTÁN las tres sucursales abiertas, y el cierre de la página.
export function Lugares() {
  const [ref, asoma] = useAsoma();
  return (
    <section ref={ref} className={`st-lugares ${asoma}`} aria-label="Sucursales">
      <h2>Tres lugares para entrenar</h2>
      <ul>{Object.values(SUCURSALES).map((s, i) => (
        <li key={s.id} style={{ '--i': i }}><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.direccion)}`} target="_blank" rel="noreferrer">
          <b>{s.id === 'cancun' ? 'Cancún' : s.nombre}</b><span>{s.direccion}</span>{s.id === 'cancun' && <em>Tu primera clase es gratis</em>}<u>Cómo llegar <ArrowUpRight size={18} strokeWidth={2} /></u>
        </a></li>
      ))}</ul>
    </section>
  );
}
export function Cierre({ de }) {
  const [ref, asoma] = useAsoma('0px 0px -10% 0px');
  return (
    <footer ref={ref} className={`st-cierre ${asoma}`}>
      <div><p>Ven un día y entrena con nosotros.</p><button type="button" className="st-boton" onClick={() => avisar()}>Agenda tu visita</button></div>
      <i className="st-barra" aria-hidden="true" /><Marca de={de} />
    </footer>
  );
}
