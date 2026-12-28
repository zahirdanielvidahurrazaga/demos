import { useState } from 'react';
import { adulto, alumno, alumnosDe, completo, dia, grado, momentoDe } from '../datos';
import { Retrato } from '../marca';
import { Ventana } from '../comun';
import { Cara } from './Pantallas';
import { cortoDe } from './lectura';

const llano = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const PARIENTES = ['Tía', 'Tío', 'Abuela', 'Abuelo', 'Vecina', 'Chofer'];

// Se les olvidó: se busca al alumno; si va de salida, se escoge a quien viene por la foto.
export default function SinCredencial({ e, min, empieza = null, alAlumno, alAdulto, alOtro, alCerrar }) {
  const [t, setT] = useState(''); const [id, setId] = useState(empieza); const [otro, setOtro] = useState(null);
  const a = id && alumno(e, id); const q = llano(t.trim());
  const hallados = q.length < 2 ? [] : alumnosDe(e).filter((x) => llano(completo(x)).split(' ').some((p) => p.startsWith(q)) || llano(completo(x)).startsWith(q)).slice(0, 6);
  const escoge = (x) => { const d = dia(e, x, min); if (d.entro === null || (d.salio === null && momentoDe(min) === 'entrada')) alAlumno(x); else setId(x.id); };
  if (!a) {
    return (
      <Ventana titulo="Sin credencial" sub="Busca por el nombre o el apellido." alCerrar={alCerrar} ancho={620}>
        <input className="am-entrada" data-foco autoFocus value={t} onChange={(ev) => setT(ev.target.value)} placeholder="Emilia, Cuautle…" aria-label="Nombre del alumno" autoComplete="off" />
        <ul className="am-sinc">
          {hallados.map((x) => { const g = grado(x.grado); return <li key={x.id}><button type="button" onClick={() => escoge(x)}><span style={{ background: g.papel }}><Retrato a={x} chico alt="" /></span><b>{completo(x)}</b><small>{g.nombre}</small></button></li>; })}
          {q.length >= 2 && !hallados.length && <li className="am-vacio">No hay nadie con ese nombre.</li>}
        </ul>
      </Ventana>
    );
  }
  const g = grado(a.grado);
  return (
    <Ventana titulo={`¿Quién viene por ${a.nombre}?`} sub="Toca a quien tienes enfrente. Que la cara sea la de la foto." alCerrar={alCerrar} ancho={760}>
      {!otro ? (
        <ul className="am-caras">
          {a.recogen.map((i) => { const ad = adulto(e, i); return <li key={i}><button type="button" onClick={() => alAdulto(i)}><span style={{ background: g.papel, color: g.sobre }}><Cara ad={ad} g={g} /></span><b>{cortoDe(ad)}</b><small>{ad.parentesco}</small></button></li>; })}
          <li className="otro"><button type="button" onClick={() => setOtro({ nombre: '', parentesco: '' })}><span>Otra<br />persona</span><b>No está aquí</b><small>Preguntar a la familia</small></button></li>
        </ul>
      ) : (
        <form className="am-pila" onSubmit={(ev) => { ev.preventDefault(); if (otro.nombre.trim() && otro.parentesco) alOtro({ nombre: otro.nombre.trim(), parentesco: otro.parentesco, alumnos: [a.id] }); }}>
          <label className="am-campo">Nombre, como en su identificación<input data-foco autoFocus required value={otro.nombre} onChange={(ev) => setOtro({ ...otro, nombre: ev.target.value })} autoComplete="off" /></label>
          <div className="am-opciones" role="group" aria-label="Quién es">{PARIENTES.map((x) => <button key={x} type="button" aria-pressed={otro.parentesco === x} onClick={() => setOtro({ ...otro, parentesco: x })}>{x}</button>)}</div>
          <button className="am-boton" type="submit" disabled={!otro.nombre.trim() || !otro.parentesco}>Seguir</button>
        </form>
      )}
    </Ventana>
  );
}
