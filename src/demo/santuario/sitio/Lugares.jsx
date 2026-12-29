import { ArrowUpRight } from 'lucide-react';
import { SUCURSALES } from '../sucursales';
import { pideVisita } from './Visita';
import { Marca, useAsoma } from './piezas';

// DÓNDE ESTÁN las tres sucursales abiertas, y el cierre de la página.
export function Lugares() {
  const [ref, asoma] = useAsoma();
  return (
    <section ref={ref} className={`st-lugares ${asoma}`} aria-label="Sucursales">
      <h2>Tres lugares para entrenar</h2>
      <ul>{Object.values(SUCURSALES).map((s, i) => (
        <li key={s.id} style={{ '--i': i }}><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.direccion)}`} target="_blank" rel="noreferrer">
          <b>{s.id === 'cancun' ? 'Cancún' : s.nombre}</b><span>{s.direccion}{s.id === 'cancun' && <em>Tu primera clase es gratis</em>}</span><u>Cómo llegar <ArrowUpRight size={18} strokeWidth={2} /></u>
        </a></li>
      ))}</ul>
    </section>
  );
}
export function Cierre({ de }) {
  const [ref, asoma] = useAsoma('0px 0px -10% 0px');
  return (
    <footer ref={ref} className={`st-cierre ${de === 'elite' ? 'e' : 's'} ${asoma}`}>
      <div className="st-ven"><p>Ven un día y entrena con nosotros.</p><button type="button" className="st-boton" onClick={() => pideVisita({ de })}>Agenda tu visita</button></div>
      <div className="st-palabra"><i className="st-barra" aria-hidden="true" /><Marca key={de} de={de} /></div>
    </footer>
  );
}
