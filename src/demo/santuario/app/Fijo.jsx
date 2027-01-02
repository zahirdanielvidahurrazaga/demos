import './fijo.css';

/** Un tiempo que corre: cada cifra en su propio ancho, para que no baile y sin el cero cruzado de los números tabulares de Mona Sans. */
export default function Fijo({ t }) { return <span className="sw-fijo">{[...t].map((c, i) => <i key={i} className={/\d/.test(c) ? '' : 'p'}>{c}</i>)}</span>; }
