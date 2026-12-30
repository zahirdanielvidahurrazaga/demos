/* eslint-disable react-refresh/only-export-components */
import { SUCURSALES } from '../sucursales';
import { Marca, useAsoma } from './piezas';

// LAS ENTRADAS. Cada sucursal llena la pantalla con su propio lugar y su propia luz, una después de la otra. Aquí no hay precios ni horarios, y ninguna habla de las demás:
// lo suyo está en su página (Sucursal.jsx). Así lo pidió Zahir el 29-dic: que no salgan comparadas.
export const DICE = {
  santuario: ['Clases en grupo, seis horarios al día. Llegas y entrenas.', 'Entrar a Santuario'],
  elite: ['Tu coach y tu plan. Al terminar, sauna y agua fría.', 'Entrar a Elite'],
  cancun: ['Calistenia, Hyrox y kids. Tu primera clase es gratis.', 'Entrar a Cancún'],
};
export function Lugar({ id, alt = '' }) { return <picture className="st-lugar"><source media="(max-aspect-ratio: 9/10)" srcSet={`/santuario/lugares/${id}-v.webp`} /><img src={`/santuario/lugares/${id}-h.webp`} alt={alt} loading="lazy" draggable="false" /></picture>; }
export const Nombre = ({ id }) => (id === 'cancun' ? <span className="st-nombre">Cancún</span> : <Marca de={id} />);

function Entrada({ id, alEntrar }) {
  const [ref, asoma] = useAsoma(); const [dice, boton] = DICE[id];
  return (
    <section ref={ref} className={`st-entrada ${id} ${asoma}`} aria-label={SUCURSALES[id].nombre}>
      <Lugar id={id} />
      <div><h2><Nombre id={id} /></h2><p>{dice}</p><button type="button" className="st-boton" onClick={() => alEntrar(id)}>{boton}</button></div>
    </section>
  );
}
export default function Entradas({ alEntrar }) { return <div className="st-entradas">{['santuario', 'elite', 'cancun'].map((id) => <Entrada key={id} id={id} alEntrar={alEntrar} />)}</div>; }
