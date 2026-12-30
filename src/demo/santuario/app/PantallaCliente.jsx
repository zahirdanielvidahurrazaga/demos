import { useState } from 'react';
import Telefono from '../../arda/app/Telefono';
import { SUCURSALES } from '../sucursales';
import { sal, useSesion } from './sesion';
import App from './cliente/App';
import './app.css';

// La app del cliente en su teléfono. Se escoge la sucursal y la app cambia de cara, de pestañas y de lo que mide. En un celular de verdad llena la pantalla, sin marco.
const HOY = ['hoy', 'Hoy', 'La clase que sigue, su versión de cada ejercicio y un modo para entrenar con reloj.']; const PAGO = ['membresia', 'Membresía y pagos', 'Se cobra sola cada mes. Cambia de tarjeta, de plan, la pausa o la cancela.']; const PASE = ['pase', 'Pase', 'Entra con su código en el lector de la entrada.'];
const DICE = {
  santuario: [HOY, ['clases', 'Clases', 'Todas las horas con su coach. Avisa a cuál va, sin apartar lugar.'], ['avances', 'Avances', 'Sus récords, los días que vino y lo que falta para cada ejercicio.'], ['reto', 'Reto del mes', 'Suma dominadas y ve en qué lugar va.'], PAGO, PASE],
  elite: [['hoy', 'Rutina del día', 'Lo que le puso su coach, con reloj, hábitos y el check-in de la semana.'], ['semana', 'Su semana', 'Qué le toca cada día y en qué semana del programa va.'], ['avances', 'Avances y medidas', 'Se pesa en la báscula de recepción y llega solo.'], ['coach', 'Mensajes con su coach', 'Manda video de una serie y se lo regresan corregido.'], PAGO, PASE],
  cancun: [HOY, ['clases', 'Clases', 'Calistenia y Hyrox de cada día, con su coach.'], ['avances', 'Marcas de Hyrox', 'Su mejor tiempo en cada estación.'], PAGO, PASE],
};
export default function PantallaCliente({ suc: empieza = 'elite', alSitio }) {
  const [suc, setSuc] = useState(empieza); const [ve, setVe] = useState({ k: 'hoy', n: 0 }); const sesion = useSesion(); const chico = window.matchMedia('(max-width: 600px)').matches;
  const pon = (k) => { setSuc(k); setVe({ k: 'hoy', n: ve.n + 1 }); }; const app = <App key={`${suc}${ve.k}${ve.n}`} suc={suc} empieza={ve.k} alSuc={chico ? pon : undefined} alSalir={sesion ? () => { sal(); alSitio(); } : undefined} />;
  return (
    <div className={`se ${suc}`}>
      <div><h1>La app del cliente</h1><p>Cada sucursal tiene su propia app: cambia el diseño, las pestañas y lo que se mide.</p><div className="se-suc" role="group" aria-label="Sucursal">{['santuario', 'elite', 'cancun'].map((k) => <button key={k} type="button" aria-pressed={suc === k} onClick={() => pon(k)}>{SUCURSALES[k].nombre}</button>)}</div></div>
      <div className="st-tel">{chico ? app : <Telefono>{app}</Telefono>}</div>
      <ul>{DICE[suc].map(([k, t, d]) => <li key={k}><button type="button" aria-current={ve.k === k} onClick={() => setVe({ k, n: ve.n + 1 })}><b>{t}</b><span>{d}</span></button></li>)}</ul>
    </div>
  );
}
