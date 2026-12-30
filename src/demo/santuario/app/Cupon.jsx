import { dice } from './dia';
import { dinero } from './tienda';

const PARA = { todo: 'Todo', ropa: 'Ropa', equipo: 'Equipo', programa: 'Programas' };
/** Un cupón como boleto: lo que quita a la izquierda, la línea para cortar y su código a la derecha. */
export default function Cupon({ c, nota, usado, children }) {
  return <article className={`bo ${usado ? 'usado' : ''}`}><strong>{dinero(c)}<small>menos</small></strong><div><b>{c.titulo || `En ${PARA[c.para].toLowerCase()}`}</b><span>{nota || `Hasta el ${dice(c.hasta).toLowerCase()}`}</span><u>{c.id}</u></div>{children}</article>;
}
