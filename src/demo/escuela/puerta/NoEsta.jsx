import { useState } from 'react';
import { adulto, alumno, canalDe, contestarPermiso, grado, hora, pedirPermiso, permisoPorLlamada, rechazo } from '../datos';
import { Amigo, Figura } from '../marca';
import { Cara } from './Pantallas';
import { Llamada } from './Llamada';
import { contactosDe, cortoDe, juntos } from './lectura';
import { sonar } from './sonido';

// Alguien que no está en la lista, o que sí está pero no trae cómo probarlo (`motivo: 'id'`). La escuela no decide: pregunta en su
// casa, por la app o por teléfono, y queda anotado quién dio el permiso, a qué hora y quién tomó la llamada.
export default function NoEsta({ e, min, quien, nombre, parentesco, alumnos, motivo = '', alAutorizado, alCerrar }) {
  const l = alumnos.map((i) => alumno(e, i)); const ad = adulto(e, quien) || { nombre, parentesco, foto: '' }; const corto = cortoDe(ad); const conApp = canalDe(e, l[0]) === 'app' && !motivo;
  const [llama, setLlama] = useState(!conApp); const t = cortoDe(adulto(e, contactosDe(e, l[0], quien)[0]) || adulto(e, l[0].tutor)); const ninos = juntos(l.map((a) => a.nombre));
  const p = e.permiso && (e.permiso.quien === quien || (!quien && e.permiso.nombre === ad.nombre)) ? e.permiso : null; const g = grado(l[0].grado);
  const lista = juntos(l.map((a) => `de ${a.nombre}`)).replace(/ y de /, ' ni de '); const espera = p?.estado === 'espera';
  const anota = (r, x) => { permisoPorLlamada({ quien, nombre: ad.nombre, parentesco: ad.parentesco, alumnos, si: r === 'si', lista: !!motivo, ...x }); sonar(r === 'si' ? 'entra' : 'no', [4]); };
  return (
    <div className={`cc-avi cc-noe ${llama ? 'llama' : ''}`}>
      <div className="cc-avi-dibujo" style={{ background: p?.estado === 'si' || !ad.foto ? g.suave : '#ECE6D8' }}>{ad.foto ? <span className={`cc-noe-cara ${p?.estado === 'si' ? 'si' : ''}`}><Cara ad={ad} /></span> : <Figura a={l[0]} />}</div>
      <div className="cc-avi-dice">
        {(!p || espera) && llama && <>
          <h2>{motivo ? `${corto} no trae identificación` : `Pregunta en casa ${lista.replace(' ni ', ' y ')}`}</h2>
          <p>{motivo ? `Sí está en la lista ${lista.replace(' ni ', ' y ')}, pero no tenemos su foto. Confirma que es quien dice antes de entregar.` : `${corto} dice que es su ${ad.parentesco.toLowerCase()} y no está en la lista.${conApp ? '' : ' Su familia no usa la app, así que se pregunta por teléfono.'}`}</p>
          <Llamada e={e} a={l[0]} menos={quien} respuestas={[{ id: 'si', texto: motivo ? 'Sí es, que se lo lleve' : 'Sí, solo por hoy', clase: 'verde' }, { id: 'no', texto: 'Que no', clase: 'claro' }]} alContestar={anota} />
          <button type="button" className="cc-enlace" onClick={alCerrar}>Nadie contesta: {ninos} {l.length > 1 ? 'esperan' : 'espera'} adentro</button>
        </>}
        {!p && !llama && <>
          <h2>{corto} no está en la lista {lista}</h2>
          <p>Dice que es su {ad.parentesco.toLowerCase()}. No se entrega a nadie hasta que la familia diga que sí.</p>
          <div className="cc-avi-botones">
            <button type="button" className="cc-boton" onClick={() => { pedirPermiso({ quien, nombre: ad.nombre, parentesco: ad.parentesco, alumnos }); sonar('llama'); }}>Preguntarle a {t} por la app</button>
            <button type="button" className="cc-boton claro" onClick={() => setLlama(true)}>Llamarle por teléfono</button>
            <button type="button" className="cc-enlace" onClick={() => { rechazo({ nombre: ad.nombre, alumnos }); alCerrar(); }}>No entregar</button>
          </div>
        </>}
        {espera && !llama && <>
          <h2>Le preguntamos a {t}</h2>
          <p>{corto} espera afuera. Así le llega a su teléfono. Contesta tú para ver qué pasa.</p>
          <div className="cc-tel" style={{ '--p': g.suave, '--s': g.tinta }}>
            <i /><time>{hora(min)}</time><Amigo de={g.animal} />
            <div className="cc-tel-aviso">
              <b>Cri Cri</b><p>{corto} ({ad.parentesco.toLowerCase()}) quiere recoger a {ninos}. No está en tu lista. ¿Se lo permites?</p>
              <span><button type="button" onClick={() => { contestarPermiso(false); sonar('no'); }}>No</button><button type="button" onClick={() => { contestarPermiso(true); sonar('entra', [4]); }}>Sí, solo hoy</button></span>
            </div>
          </div>
          <button type="button" className="cc-enlace cc-noe-llama" onClick={() => setLlama(true)}>¿No contesta? Llámale por teléfono</button>
        </>}
        {p?.estado === 'si' && <>
          <h2>{p.via ? p.dio : t} dijo que sí{p.lista ? '' : ', solo por hoy'}</h2>
          <p>{p.via ? `Quedó anotado: ${p.dio} ${p.lista ? `confirmó por teléfono que es ${corto}` : 'dio el permiso por teléfono'} a las ${hora(p.contesto)}, y ${p.recibio} tomó la llamada.` : 'Quedó anotado quién pidió, quién autorizó y a qué hora.'}</p>
          <div className="cc-avi-botones"><button type="button" className="cc-boton" onClick={() => alAutorizado(p.quien, alumnos)}>Seguir con la entrega</button></div>
        </>}
        {p?.estado === 'no' && <>
          <h2>{p.via ? p.dio : t} dijo que no</h2>
          <p>{ninos} {l.length > 1 ? 'se quedan' : 'se queda'} en la escuela. Dirección ya lo tiene en su tablero{p.via ? `, con la hora y quién tomó la llamada` : ''}.</p>
          <div className="cc-avi-botones"><button type="button" className="cc-boton" onClick={alCerrar}>Cerrar</button></div>
        </>}
      </div>
    </div>
  );
}
