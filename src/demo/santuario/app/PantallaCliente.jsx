import { useState } from 'react';
import Telefono from '../../arda/app/Telefono';
import Cliente from './Cliente';
import './app.css';

// La app del cliente en su teléfono. En un celular de verdad llena la pantalla, sin marco.
const DICE = [['hoy', 'Rutina del día', 'Marca sus series, descansa con reloj y ve cuánta gente hay.'], ['semana', 'Su semana', 'Qué le toca cada día y las fechas que cierra el gimnasio.'], ['avances', 'Avances y medidas', 'Se pesa en la báscula de recepción y llega solo.'], ['coach', 'Mensajes con su coach', 'Manda video de una serie y se lo regresan corregido.'], ['pase', 'Pase y pago', 'Entra con su código y paga su mes.']];
export default function PantallaCliente() {
  const [ve, setVe] = useState('hoy'); const chico = window.matchMedia('(max-width: 600px)').matches; const app = <Cliente key={ve} empieza={ve} />;
  return (
    <div className="se">
      <div><h1>La app del cliente</h1><p>Aquí ve su rutina, marca lo que hizo, revisa sus avances, habla con su coach y paga su mes. Lo que marca le llega a su coach al momento.</p></div>
      <div className="st-tel">{chico ? app : <Telefono>{app}</Telefono>}</div>
      <ul>{DICE.map(([k, t, d]) => <li key={k}><button type="button" aria-current={ve === k} onClick={() => setVe(k)}><b>{t}</b><span>{d}</span></button></li>)}</ul>
    </div>
  );
}
