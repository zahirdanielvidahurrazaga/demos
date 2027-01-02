import { useState } from 'react';
import Telefono from './Telefono';
import { ORDEN, SUCURSALES } from '../sucursales';
import App from './cliente/App';
import AppReloj, { CARAS } from './reloj/AppReloj';
import { useInclina } from './reloj/mano';
import './app.css';
import './escenario.css';

// EL RELOJ, como un perfil más de la demo: el reloj en grande y, junto, el teléfono de la misma persona. Lo que marcas en uno avanza en el otro y le llega a su coach. Es una vista de ejemplo: la app del reloj se hace aparte.
const DICE = { cara: 'La hora, su pulso y lo que toca hoy. Un toque y empieza.', series: 'Marca la serie y empieza el descanso. Toca el nombre y ve cómo se hace.', tiempo: 'Mide tiempos y vueltas. Se guardan en sus avances.', coach: 'Lee a su coach y le contesta con un toque.', pase: 'Entra al gimnasio con su código, sin sacar el teléfono.' };
export default function PantallaReloj({ suc, alCara }) {
  const [cara, setCara] = useState(0); const cerca = useInclina(); const [redondo, setRedondo] = useState(false); const chico = window.matchMedia('(max-width: 600px)').matches;
  return (
    <div className={`se rr ${suc}`}><i className="se-fondo" key={suc} aria-hidden="true" />
      <div><h1>La app en el reloj</h1><p>Entrena sin sacar el teléfono. Lo que marca aquí le llega a su app{suc === 'elite' ? ' y a su coach' : ''}.</p>
        <div className="se-suc" role="group" aria-label="Sucursal">{ORDEN.map((k) => <button key={k} type="button" aria-pressed={suc === k} onClick={() => { setCara(0); alCara(k); }}>{SUCURSALES[k].nombre}</button>)}</div>
        <ul className="se-lista">{CARAS[suc].map(([k, t], i) => <li key={k}><button type="button" aria-current={cara === i} onClick={() => setCara(i)}><b>{t}</b><span><u>{DICE[k]}</u></span></button></li>)}</ul>
        <div className="se-suc rr-forma" role="group" aria-label="Forma del reloj"><button type="button" aria-pressed={!redondo} onClick={() => setRedondo(false)}>Cuadrado</button><button type="button" aria-pressed={redondo} onClick={() => setRedondo(true)}>Redondo</button></div><small>Vista de ejemplo. Todavía no está en ninguna tienda.</small></div>
      <div className="rr-reloj" ref={cerca}><AppReloj key={`${suc}${redondo}`} suc={suc} cara={cara} alCara={setCara} redondo={redondo} /></div>
      {!chico && <div className="st-tel"><Telefono><App key={suc} suc={suc} empieza="reloj" conReloj /></Telefono></div>}
    </div>
  );
}
