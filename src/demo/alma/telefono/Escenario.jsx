import { useRef, useState } from 'react';
import Telefono from '../../arda/app/Telefono';
import { KAIZEN, KaizenWordmark } from '../../kaizen/marca';
import { useLetra } from '../letra';
import { orilla } from '../sitio/marcaRitmos';
import { NOMBRE, manda, useRecados } from './enlace';
import './escenario.css';

// LA PÁGINA DE LA CLIENTA EN COMPU, con el acomodo de la app de Casa Arda: el teléfono en medio (es su misma pieza, Telefono.jsx, con otro
// metal), el título a la izquierda y a la derecha lo que se puede abrir. Atrás, el sello de Alma toma el color de la clase que se ve adentro.
const PASOS = [
  { id: 'portal', nombre: 'Inicio', texto: 'Su próxima clase, cuánto falta y lo que hay en la semana.' },
  { id: 'agenda', nombre: 'Clases', texto: 'Escoge su reformer, cancela o se forma en la lista de espera.' },
  { id: 'pase', nombre: 'Mi pase', texto: 'El QR que se lee en el mostrador al llegar.' },
  { id: 'evolucion', nombre: 'Progreso', texto: 'Sus clases del mes, sus insignias y sus fotos.' },
  { id: 'cafeteria', nombre: 'Café y más', texto: 'Pide su café. En Inicio también están eventos, cumpleaños y recetas.', de: ['cafeteria', 'eventos', 'cumpleanos', 'nutricion'] },
  { id: 'yo', nombre: 'Su cuenta', texto: 'Renueva su paquete, cambia sus datos y prende el modo oscuro.' },
];
const SELLO = orilla(18, 4.6, 94);

export default function Escenario({ src, alVista, conGuia, alMarco }) {
  useLetra();
  const [adentro, setAdentro] = useState({ vista: 'portal', ritmo: 'soltar' }); const [inicio] = useState(src); // si `src` cambiara, el teléfono se recargaría
  const marco = useRef(null);
  useRecados((d, de) => { if (de !== marco.current?.contentWindow || !d.vista) return; setAdentro(d); if (d.vista !== 'pase') alVista(d.vista); });
  return (
    <main className={`et ${conGuia ? 'con-guia' : ''}`} data-ritmo={adentro.ritmo}>
      <svg className="et-sello" viewBox="0 0 200 200" aria-hidden="true"><path d={SELLO} /></svg>
      <h1>La app de tus clientas</h1>
      <Telefono><iframe ref={(n) => { marco.current = n; alMarco(n); }} onMouseEnter={(e) => { const c = e.currentTarget.getBoundingClientRect(); window.dispatchEvent(new PointerEvent('pointermove', { clientX: c.left + c.width / 2, clientY: c.top + c.height / 2 })); }} name={NOMBRE} src={inicio} title="La app de la clienta" allow="clipboard-write; web-share" /></Telefono>
      <ol aria-label="Pantallas de la app">
        {PASOS.map((p) => { const on = (p.de || [p.id]).includes(adentro.vista); return (
          <li key={p.id} className={on ? 'on' : ''}><button type="button" aria-expanded={on} onClick={() => manda(marco.current?.contentWindow, { ir: p.id })}>{p.nombre}</button><div><p>{p.texto}</p></div></li>
        ); })}
      </ol>
      <a href={KAIZEN.sitio} target="_blank" rel="noreferrer">Developed by <KaizenWordmark height={11} /></a>
    </main>
  );
}
