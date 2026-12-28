import { ESCUELA, HOY, completo, deClave, edadHoy, grado } from '../datos';
import { Animal, Firma, Hojas, QR } from '../marca';
import './papeles.css';

const dias = (f) => f.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });

// Constancia de estudios en hoja carta, con membrete y folio
export default function Constancia({ a, promedio }) {
  const g = grado(a.grado); const folio = `C-${HOY.getFullYear()}-${a.matricula.slice(-4)}`;
  return (
    <div className="am-hojacarta am-const" style={{ '--p': g.papel, '--h': g.hondo }}>
      <header><span className="am-const-logo"><Hojas size={54} color="#2342D6" /><b>Colegio<br />Amate</b></span><p>{ESCUELA.direccion}<br />Tel. {ESCUELA.telefono}<br />{ESCUELA.correo}</p></header>
      <p className="am-const-fecha">San Andrés Cholula, Puebla, a {dias(HOY)}<br /><b>Folio {folio}</b></p>
      <h1>Constancia de estudios</h1>
      <p className="am-const-a">A quien corresponda:</p>
      <p>Hago constar que <b>{completo(a)}</b>, de {edadHoy(a.nacimiento)} años, nacido el {dias(deClave(a.nacimiento))}, con matrícula <b>{a.matricula}</b>, está inscrito en <b>{g.nombre}</b> en este plantel, con clave de centro de trabajo {ESCUELA.cct[g.nivel]}, durante el ciclo escolar {ESCUELA.ciclo}, que termina el 9 de julio de 2027.</p>
      {promedio > 0 && <p>A la fecha tiene un promedio de <b>{promedio.toFixed(1)}</b>.</p>}
      <p>Se extiende la presente a petición de la familia, para los fines que le convengan.</p>
      <div className="am-const-firma"><Firma /><span>Beatriz Téllez Haro<br />Directora</span></div>
      <footer><QR valor={`https://colegioamate.mx/constancia/${folio}`} /><p>Este código confirma que la constancia la hizo la escuela.</p><Animal de={g.animal} /></footer>
    </div>
  );
}
