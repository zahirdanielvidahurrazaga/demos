/* eslint-disable react-refresh/only-export-components */
import { Fragment } from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import Telefono from '../../arda/app/Telefono';
import { ORDEN, SUCURSALES } from '../sucursales';
import { Rutina } from './Seguimiento';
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
// Lo que hay en Elite, con su foto. Cada una abre su página justo en esa parte.
const EN_ELITE = [
  ['personal', 'Entrenamiento personal', 'Tu coach revisa cómo estás, arma tu programa y entrena contigo.', '/santuario/secciones/personal.webp'],
  ['recuperacion', 'Sauna y agua fría', 'Primero calor y luego frío, para recuperarte el mismo día que entrenas.', '/santuario/lugares/agua.webp'],
  ['personal', 'Tu programa en la app', 'Ves la rutina del día, marcas tus series y tu coach te corrige en video.', null],
];
function EnElite({ alEntrar }) {
  const [ref, asoma] = useAsoma('0px 0px -12% 0px');
  return <section ref={ref} className={`st-enelite ${asoma}`} aria-label="Qué hay en Elite"><ul>{EN_ELITE.map(([a, n, t, f], i) => <li key={n} style={{ '--i': i }}><div className="st-enelite-foto" aria-hidden="true" inert>{f ? <img src={f} alt="" loading="lazy" draggable="false" /> : <Telefono><Rutina /></Telefono>}</div><button type="button" onClick={() => alEntrar('elite', a)}><b>{n}<ArrowRight size={22} /></b><span>{t}</span></button></li>)}</ul></section>;
}
export default function Lugares({ alEntrar }) {
  return (
    <section id="sucursales" className="st-suc" aria-label="Sucursales">
      <div className="st-sec"><Titulo texto="Entrenamos en tres lugares. Entra a cada uno para ver qué clases tiene, sus horarios, sus planes y cómo llegar.">Sucursales</Titulo></div>
      {ORDEN.map((id) => <Fragment key={id}><Entrada id={id} alEntrar={alEntrar} />{id === 'elite' && <EnElite alEntrar={alEntrar} />}</Fragment>)}
    </section>
  );
}
