import { ESCUELA, HOY, completo, deClave, edadHoy, grado } from '../datos';
import { Amigo, Firma, Logo, QR } from '../marca';
import './papeles.css';

const dias = (f) => f.toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });

// Constancia de estudios en hoja carta, con membrete y folio
export default function Constancia({ a, promedio }) {
  const g = grado(a.grado); const o = a.sexo === 'F' ? 'a' : a.sexo === 'M' ? 'o' : 'o(a)'; const folio = `C-${HOY.getFullYear()}-${a.matricula.slice(-4)}`;
  return (
    <div className="cc-hojacarta cc-const" style={{ '--p': g.claro }}>
      <header><Logo size={33} abajo /><p>{ESCUELA.direccion}<br />Tel. {ESCUELA.telefono}<br />{ESCUELA.correo}</p></header>
      <p className="cc-const-fecha">{ESCUELA.ciudad}, a {dias(HOY)}<br /><b>Folio {folio}</b></p>
      <h1>Constancia de estudios</h1>
      <p className="cc-const-a">A quien corresponda:</p>
      <p>Hago constar que <b>{completo(a)}</b>, de {edadHoy(a.nacimiento)} años, nacid{o} el {dias(deClave(a.nacimiento))}, con matrícula <b>{a.matricula}</b>, está inscrit{o} en <b>{g.nombre}</b> en este plantel, con clave de centro de trabajo {ESCUELA.cct[g.nivel]}, durante el ciclo escolar {ESCUELA.ciclo}, que termina el 9 de julio de 2027.</p>
      {promedio > 0 && <p>A la fecha tiene un promedio de <b>{promedio.toFixed(1)}</b>.</p>}
      <p>Se extiende la presente a petición de la familia, para los fines que le convengan.</p>
      <div className="cc-const-firma"><Firma /><span>{ESCUELA.directora}<br />Directora</span></div>
      <footer><QR valor={`${ESCUELA.nombre}, constancia ${folio}, matrícula ${a.matricula}`} /><p>Este código confirma que la constancia la hizo la escuela.</p><Amigo de={g.animal} /></footer>
    </div>
  );
}
