import Marco from '../../arda/app/Telefono';
import { useAhora } from '../sitio/piezas';
import './telefono.css';

// EL TELÉFONO DE SANTUARIO: el marco de Casa Arda en titanio oscuro, con la hora, la isla y la raya de abajo encima de la app. En un celular de verdad no se usa: la app llena la pantalla.
function Estado() {
  const { min } = useAhora();
  return (
    <><i className="tn-isla" aria-hidden="true" /><div className="tn-estado" aria-hidden="true"><div><b>{Math.floor(min / 60)}:{String(min % 60).padStart(2, '0')}</b>
        <svg width="78" height="14" viewBox="0 0 78 14" fill="currentColor"><rect x="0" y="9" width="3.2" height="4.5" rx="1" /><rect x="4.9" y="6.5" width="3.2" height="7" rx="1" /><rect x="9.8" y="3.7" width="3.2" height="9.8" rx="1" /><rect x="14.7" y="1" width="3.2" height="12.5" rx="1" />
          <path d="M33 3.4c2.7 0 5.1 1.1 6.9 2.8l1.3-1.4A11.8 11.8 0 0 0 33 1.5c-3.2 0-6.1 1.3-8.2 3.3l1.3 1.4A10 10 0 0 1 33 3.4Zm0 4.2c1.5 0 2.9.6 3.9 1.6l1.4-1.4A7.6 7.6 0 0 0 33 5.7c-2.1 0-4 .8-5.3 2.1l1.4 1.4c1-1 2.4-1.6 3.9-1.6Zm2.4 3.2L33 13.3l-2.4-2.5a3.4 3.4 0 0 1 4.8 0Z" />
          <rect x="47.6" y="1.1" width="24.8" height="11.8" rx="3.9" fill="none" stroke="currentColor" strokeOpacity=".45" /><rect x="49.2" y="2.7" width="19" height="8.6" rx="2.5" /><path d="M74 5v4c.8-.3 1.4-1.1 1.4-2S74.8 5.3 74 5Z" fillOpacity=".5" /></svg></div><i className="tn-raya" /></div></>
  );
}
export default function Telefono({ children }) { return <Marco>{children}<Estado /></Marco>; }
