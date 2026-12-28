import { useState } from 'react';
import { Phone } from 'lucide-react';
import { EQUIPO, adulto, alumno, avisoDeCasa, grado, juntos } from '../datos';
import { Retrato } from '../marca';
import { Ventana } from '../comun';
import { decir } from '../util';
import { contactosDe, cortoDe } from './lectura';

// La llamada: a quién le marcas, qué contestó y quién de la escuela la tomó. Con eso queda anotada.
// `respuestas`: [{ id, texto, clase }] · `alContestar(id, { dio, recibio })`
export function Llamada({ e, a, menos, respuestas, alContestar }) {
  const l = contactosDe(e, a, menos); const [dio, setDio] = useState(l[0]); const [recibio, setRecibio] = useState(e.turno);
  return (
    <div className="cc-lla">
      <ul role="radiogroup" aria-label="A quién le marcas">{l.map((id) => { const x = adulto(e, id); return (
        <li key={id} className={dio === id ? 'on' : ''}><button type="button" role="radio" aria-checked={dio === id} onClick={() => setDio(id)}><b>{cortoDe(x)}</b><small>{x.parentesco}</small></button><a href={`tel:${x.tel.replace(/\s/g, '')}`} onClick={() => setDio(id)} aria-label={`Marcarle a ${cortoDe(x)}`}><Phone size={18} />{x.tel}</a></li>
      ); })}</ul>
      <p>¿Qué te dijo {cortoDe(adulto(e, dio))}?</p>
      <div className="cc-avi-botones">{respuestas.map((r) => <button key={r.id} type="button" className={`cc-boton ${r.clase || ''}`} onClick={() => alContestar(r.id, { dio, recibio })}>{r.texto}</button>)}</div>
      <label className="cc-lla-tomo">Toma la llamada<select value={recibio} onChange={(ev) => setRecibio(ev.target.value)}>{EQUIPO.map((x) => <option key={x.id} value={x.id}>{x.corto}</option>)}</select></label>
    </div>
  );
}

// Ya pasó la hora y nadie ha venido
export default function Casa({ e, ids, alCerrar }) {
  const l = ids.map((i) => alumno(e, i)); const n = juntos(l.map((a) => a.nombre));
  return (
    <Ventana titulo={`Nadie ha venido por ${n}`} sub={`${l.length > 1 ? 'Están' : 'Está'} contigo. Llama a su casa y anota qué te dijeron.`} alCerrar={alCerrar} ancho={560} className="cc-qn">
      <div className="cc-qn-caras">{l.map((a) => <span key={a.id} style={{ background: grado(a.grado).suave }}><Retrato a={a} alt="" /></span>)}</div>
      <Llamada e={e} a={l[0]} respuestas={[{ id: 'viene', texto: 'Ya viene', clase: 'verde' }, { id: 'nadie', texto: 'No contestó', clase: 'claro' }]}
        alContestar={(que, x) => { avisoDeCasa(ids, { que, ...x }); decir(que === 'viene' ? `Anotado: ${cortoDe(adulto(e, x.dio))} ya viene.` : 'Anotado. Prueba con otra persona de su lista.'); if (que === 'viene') alCerrar(); }} />
    </Ventana>
  );
}
