import { useState } from 'react';
import Telefono from '../../arda/app/Telefono';
import Cliente from './Cliente';
import './app.css';

// La app del cliente en su teléfono. En un celular de verdad llena la pantalla, sin marco.
const DICE = [['hoy', 'Marca sus series y descansa'], ['semana', 'Ve qué le toca cada día'], ['avances', 'Sabe cuánto ha mejorado'], ['coach', 'Le manda video a su coach'], ['pase', 'Entra con su pase']];
export default function PantallaCliente() {
  const [ve, setVe] = useState('hoy'); const chico = window.matchMedia('(max-width: 600px)').matches; const app = <Cliente key={ve} empieza={ve} />;
  return (
    <div className="se">
      <div><h1>Su plan, en su teléfono</h1><p>Lo que marca aquí le sale a su coach al momento. Cambia a Coach, súbele el peso y regresa: ya está cambiado.</p></div>
      <div className="st-tel">{chico ? app : <Telefono>{app}</Telefono>}</div>
      <ul>{DICE.map(([k, t]) => <li key={k}><button type="button" aria-current={ve === k} onClick={() => setVe(k)}>{t}</button></li>)}</ul>
    </div>
  );
}
