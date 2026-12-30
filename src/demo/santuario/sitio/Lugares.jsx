/* eslint-disable react-refresh/only-export-components */
import { MapPin } from 'lucide-react';
import { SUCURSALES } from '../sucursales';
import { Marca, Titulo, useAsoma } from './piezas';

// LAS SUCURSALES EN EL INICIO. Cada una llena la pantalla con su propio lugar, una después de la otra: nombre, dónde está, qué se hace ahí y la entrada a su página.
// Aquí no hay precios ni horarios y ninguna habla de las demás (Zahir, 29-dic: que no salgan comparadas).
export const DICE = {
  santuario: 'Clases de calistenia en grupo de lunes a sábado, desde las 6 de la mañana. También hay gimnasio abierto para quien ya entrena por su cuenta.',
  elite: 'Entrenamiento personal con un coach que arma tu programa, clases en grupo, sauna y tina de agua fría.',
  cancun: 'Clases de calistenia, Hyrox y kids en Plaza Momoto. Tu primera clase es gratis.',
};
const DONDE = { santuario: 'Cúmulo de Virgo, Puebla', elite: 'San Bernardino Tlaxcalancingo, Puebla', cancun: 'Avenida Huayacán, Cancún' };
export function Lugar({ id, alt = '' }) { return <picture className="st-lugar"><source media="(max-aspect-ratio: 9/10)" srcSet={`/santuario/lugares/${id}-v.webp`} /><img src={`/santuario/lugares/${id}-h.webp`} alt={alt} loading="lazy" draggable="false" /></picture>; }
export const Nombre = ({ id }) => (id === 'cancun' ? <span className="st-nombre">Cancún</span> : <Marca de={id} />);
export const Donde = ({ id }) => <p className="st-donde"><MapPin size={18} strokeWidth={2.2} />{DONDE[id]}</p>;

function Entrada({ id, alEntrar }) {
  const [ref, asoma] = useAsoma();
  return (
    <section ref={ref} className={`st-entrada ${id} ${asoma}`} aria-label={SUCURSALES[id].nombre}>
      <Lugar id={id} />
      <div><h3><Nombre id={id} /></h3><Donde id={id} /><p>{DICE[id]}</p><button type="button" className="st-boton" onClick={() => alEntrar(id)}>{id === 'cancun' ? 'Ver clases y ubicación' : 'Ver horarios y planes'}</button></div>
    </section>
  );
}
export default function Lugares({ alEntrar }) {
  return (
    <section id="sucursales" className="st-suc" aria-label="Sucursales">
      <div className="st-sec"><Titulo texto="Entrenamos en tres lugares. Entra a cada uno para ver qué clases tiene, sus horarios, sus planes y cómo llegar.">Sucursales</Titulo></div>
      {['santuario', 'elite', 'cancun'].map((id) => <Entrada key={id} id={id} alEntrar={alEntrar} />)}
    </section>
  );
}
