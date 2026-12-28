import { ChevronLeft } from 'lucide-react';
import { Pantalla } from './Capas';
import { Pestana } from './Paginas';

/** Una pantalla que se abre encima de la app con su propia página: rebota, se jala para actualizar y se regresa deslizando. Al bajar, su título queda arriba. */
export function PantallaSola({ titulo, className = '', abierta, alCerrar, alFin, children }) {
  return (
    <Pantalla libre abierta={abierta} alCerrar={alCerrar} alFin={alFin} titulo={titulo} className={`sola ${className}`}>
      <div className="ak-fondo"><Pestana on titulo={titulo} atras={alCerrar} actualiza alRodar={() => {}}>{children}</Pestana></div>
    </Pantalla>
  );
}

/** Lo de hasta arriba: la escena en 3D, la flecha de regresar y su título. */
export const Cabeza = ({ foto, titulo, alSalir, children, className = '', ...p }) => (
  <section className={`ak-hoy cf-hoy ${className}`} {...p}>
    {foto && <picture data-y=""><img src={foto} alt="" /></picture>}
    <header className="ak-cab"><button type="button" className="ak-ico" aria-label="Regresar" onClick={alSalir} style={{ marginLeft: -12 }}><ChevronLeft size={27} strokeWidth={2.4} /></button><b>{titulo}</b></header>
    {children}
  </section>
);
