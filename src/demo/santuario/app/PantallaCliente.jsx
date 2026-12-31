import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import Telefono from './Telefono';
import { ORDEN, SUCURSALES } from '../sucursales';
import { sal, useSesion } from './sesion';
import App from './cliente/App';
import { RelojDemo } from './reloj/AppReloj';
import './app.css';
import './escenario.css';

// La app del cliente en su teléfono. Se escoge la sucursal y la app cambia de cara, de pestañas y de lo que mide. En un celular de verdad llena la pantalla, sin marco.
const HOY = ['hoy', 'Hoy', 'La clase que sigue, su versión de cada ejercicio y un modo para entrenar con reloj.']; const PAGO = ['membresia', 'Membresía y pagos', 'Se cobra sola cada mes. Cambia de tarjeta, de plan, la pausa o la cancela.']; const PASE = ['billetera', 'Pase en la billetera', 'Su código en Apple Wallet o Google Wallet, y también en el reloj.']; const COMIDA = ['nutricion', 'Nutrición', 'El plan en porciones, sin contar calorías. Registra con un toque o con foto.']; const TIENDA = ['tienda', 'Tienda y cupones', 'Equipo, ropa y programas. Paga en la app y recoge con su código.']; const SALUD = ['salud', 'Datos de su reloj', 'Sueño, pulso y pasos de Garmin, WHOOP, Apple Watch y otros.']; const VIDEOS = ['videos', 'Videos de ejercicios', 'La biblioteca del gimnasio, con cámara lenta y lo que hay que cuidar.']; const RELOJ = ['reloj', 'App para el reloj', 'Marca series, descanso y tiempos sin sacar el teléfono.'];
const DICE = {
  santuario: [HOY, VIDEOS, ['clases', 'Clases', 'Todas las horas con su coach. Avisa a cuál va, sin apartar lugar.'], ['avances', 'Avances', 'Sus récords, los días que vino y lo que falta para cada ejercicio.'], ['comunidad', 'Comunidad', 'El reto del mes, quién está ahorita y las fechas del gimnasio.'], SALUD, TIENDA, PAGO, PASE, RELOJ],
  elite: [['hoy', 'Rutina del día', 'Lo que le puso su coach, con reloj, hábitos y el check-in de la semana.'], VIDEOS, COMIDA, SALUD, TIENDA, ['semana', 'Su semana', 'Qué le toca cada día y en qué semana del programa va.'], ['avances', 'Avances y medidas', 'Se pesa en la báscula de recepción y llega solo.'], ['coach', 'Mensajes con su coach', 'Manda video de una serie y se lo regresan corregido.'], PAGO, PASE, RELOJ],
  cancun: [HOY, VIDEOS, ['clases', 'Clases', 'Calistenia y Hyrox de cada día, con su coach.'], ['avances', 'Marcas de Hyrox', 'Su mejor tiempo en cada estación.'], SALUD, TIENDA, PAGO, PASE, RELOJ],
};
export default function PantallaCliente({ suc, alCara, alSitio }) {
  const [ve, setVe] = useState(() => { const k = new URLSearchParams(window.location.search).get('ve'); return { k: k === 'cupones' || DICE[suc].some(([x]) => x === k) ? k : 'hoy', n: 0 }; }); const sesion = useSesion(); const chico = window.matchMedia('(max-width: 600px)').matches;
  const reloj = ve.k === 'reloj' && !chico; const pon = (k) => { alCara(k); setVe({ k: ve.k === 'reloj' || ve.k === 'billetera' ? ve.k : 'hoy', n: ve.n + 1 }); }; const app = <App key={`${suc}${ve.k}${ve.n}`} suc={suc} empieza={ve.k} conReloj={reloj} alSuc={chico ? pon : undefined} alSalir={sesion ? () => { sal(); alSitio(); } : undefined} />;
  return (
    <div className={`se ${suc} ${reloj ? 'con-reloj' : ''}`}><i className="se-fondo" key={suc} aria-hidden="true" />
      <div>{reloj ? <><h1>La app para el reloj</h1><p>Marca una serie en el reloj y mira el teléfono. Es una vista de ejemplo: todavía no está en ninguna tienda.</p></> : <><h1>La app del cliente</h1><p>Cada sucursal tiene la suya: cambia el diseño, las pestañas y lo que se mide.</p></>}<div className="se-suc" role="group" aria-label="Sucursal">{ORDEN.map((k) => <button key={k} type="button" aria-pressed={suc === k} onClick={() => pon(k)}>{SUCURSALES[k].nombre}</button>)}</div>{reloj && <button type="button" className="se-vuelve" onClick={() => setVe({ k: 'hoy', n: ve.n + 1 })}><ArrowLeft size={19} />Ver toda la app</button>}</div>
      {reloj && <RelojDemo key={suc} suc={suc} />}
      <div className="st-tel">{chico ? app : <Telefono>{app}</Telefono>}</div>
      {!reloj && <ul>{DICE[suc].map(([k, t, d]) => <li key={k}><button type="button" aria-current={ve.k === k} onClick={() => setVe({ k, n: ve.n + 1 })}><b>{t}</b><span><u>{d}</u></span></button></li>)}</ul>}
    </div>
  );
}
