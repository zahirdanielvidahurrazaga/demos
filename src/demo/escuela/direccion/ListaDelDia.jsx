import { useState } from 'react';
import { HOY, adulto, alumnosDe, canalDe, completo, dia, fechaLarga, grado, hora, horaAmPm, mayus, marcarLista } from '../datos';
import { Logo, Retrato } from '../marca';
import { cortoDe } from '../puerta/lectura';
import Imprenta from '../imprenta';
import { decir } from '../util';
import './papeles.css';

// LA LISTA DEL DÍA — por si se va el internet o la luz: cada niño con su foto, quién se lo puede llevar y dónde anotar a qué hora
// salió y con quién. Se imprime al terminar la entrada y la guarda quien está en la puerta. No trae datos de salud: para eso está la de
// «Si hay que salir».
const POR_HOJA = 16;

function Renglon({ e, a, min }) {
  const g = grado(a.grado); const d = dia(e, a, min); const pases = e.pases.filter((p) => !p.usado && p.alumnos.includes(a.id));
  const no = d.entro === null && (d.falta || d.aviso);
  return (
    <li style={{ '--p': g.claro }} className={no ? 'no' : ''}>
      <span className="cara"><Retrato a={a} chico alt="" /></span>
      <p><b>{completo(a)}</b>{g.nombre}</p>
      <div className="quien">{a.recogen.slice(0, 4).map((i) => { const x = adulto(e, i); return <span key={i}>{x.foto ? <Retrato a={x} chico alt="" /> : <i>ID</i>}<b>{cortoDe(x)}</b>{x.parentesco}</span>; })}</div>
      <p className="notas">{(a.no || []).map((n) => <strong key={n.id}>NO a {cortoDe(adulto(e, n.id))}, su {adulto(e, n.id).parentesco.toLowerCase()}</strong>)}{pases.map((p) => <span key={p.id}>Hoy también {p.nombre}</span>)}{a.solo && <span>Puede irse solo</span>}<span>{cortoDe(adulto(e, a.tutor))}: {adulto(e, a.tutor).tel}{canalDe(e, a) === 'app' ? '' : ' (sin app)'}</span></p>
      {no ? <u className="falto">No vino</u> : d.salio !== null ? <u className="falto">Salió {hora(d.salio)}</u> : <u><i /><i /></u>}
    </li>
  );
}

function Hojas({ e, min }) {
  const l = alumnosDe(e).sort((x, y) => grado(x.grado).edad - grado(y.grado).edad); const hojas = Array.from({ length: Math.ceil(l.length / POR_HOJA) }, (_, i) => l.slice(i * POR_HOJA, (i + 1) * POR_HOJA));
  return hojas.map((h, i) => (
    <div key={h[0].id} className="cc-hojacarta cc-lista-papel">
      <header><Logo size={24} /><p><b>Lista del día</b><br />{mayus(fechaLarga(HOY))}, impresa a las {horaAmPm(min)}</p><em>Hoja {i + 1} de {hojas.length}</em></header>
      <div className="cab"><span /><span>Alumno</span><span>Se lo puede llevar</span><span>Ojo</span><span>Hora y con quién</span></div>
      <ul>{h.map((a) => <Renglon key={a.id} e={e} a={a} min={min} />)}</ul>
      <footer>ID = no tenemos su foto, pide identificación. Trae teléfonos: que no se quede a la vista. Cuando vuelva el internet, pasa lo que anotaste tocando sus fotos en Puerta.</footer>
    </div>
  ));
}

export default function ListaDelDia({ e, min, alTerminar }) {
  const [fijo] = useState(min);
  return <Imprenta alTerminar={() => { marcarLista(); decir('Dale la lista a quien está en la puerta, por si se va la luz.'); alTerminar(); }}><Hojas e={e} min={fijo} /></Imprenta>;
}
