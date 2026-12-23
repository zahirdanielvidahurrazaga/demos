import { useSyncExternalStore } from 'react';
import App from './app/App';
import Escenario from './app/Escenario';
import './app/app.css';

// LA APP (rol `app`): en el celular es la app a pantalla completa; en compu vive en su
// teléfono, con Puebla fuera de foco atrás y los cuatro momentos de la noche a un lado.
const MQ = '(max-width: 600px)';
const oye = (f) => { const m = window.matchMedia(MQ); m.addEventListener('change', f); return () => m.removeEventListener('change', f); };
export default function AppArda() {
  const cel = useSyncExternalStore(oye, () => window.matchMedia(MQ).matches, () => false);
  return cel ? <div className="ap-cel"><App cel /></div> : <Escenario><App /></Escenario>;
}
