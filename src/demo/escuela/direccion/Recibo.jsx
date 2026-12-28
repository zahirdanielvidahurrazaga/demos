import { ESCUELA, HOY, completo, folioRecibo, grado, juntos, mayus, nombreMes, peso } from '../datos';
import { Hojas } from '../marca';
import './papeles.css';

// Recibo de colegiatura: media carta, con talón para la escuela
export default function Recibo({ a, meses, monto, forma }) {
  const g = grado(a.grado); const total = monto * meses.length;
  const cuerpo = (copia) => (
    <section>
      <header><span className="am-const-logo"><Hojas size={40} color="#2342D6" /><b>Colegio<br />Amate</b></span><p>Recibo {folioRecibo(a, meses[0])}<br />{HOY.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })}<br />{copia}</p></header>
      <h1>{peso(total)}</h1>
      <dl><div><dt>Alumno</dt><dd>{completo(a)}</dd></div><div><dt>Grado</dt><dd>{g.nombre}</dd></div><div><dt>Colegiatura</dt><dd>{mayus(juntos(meses.map((m) => nombreMes(m, true).toLowerCase())))}</dd></div><div><dt>Forma de pago</dt><dd>{forma}</dd></div></dl>
      <footer>{ESCUELA.direccion}. Tel. {ESCUELA.telefono}</footer>
    </section>
  );
  return <div className="am-hojacarta am-recibo">{cuerpo('Para la familia')}<i />{cuerpo('Para la escuela')}</div>;
}
