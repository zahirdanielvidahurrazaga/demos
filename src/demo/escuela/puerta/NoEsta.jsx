import { adulto, alumno, contestarPermiso, grado, hora, pedirPermiso, rechazo } from '../datos';
import { Animal } from '../marca';
import { Cara } from './Pantallas';
import { cortoDe, juntos } from './lectura';
import { sonar } from './sonido';

// Alguien que no está en la lista. La escuela no decide: le pregunta a la familia y espera la respuesta.
export default function NoEsta({ e, min, quien, nombre, parentesco, alumnos, alAutorizado, alCerrar }) {
  const l = alumnos.map((i) => alumno(e, i)); const ad = adulto(e, quien) || { nombre, parentesco, foto: '' }; const corto = cortoDe(ad);
  const tutor = adulto(e, l[0].tutor); const t = cortoDe(tutor); const ninos = juntos(l.map((a) => a.nombre));
  const p = e.permiso && (e.permiso.quien === quien || (!quien && e.permiso.nombre === nombre)) ? e.permiso : null; const g = grado(l[0].grado);
  const lista = juntos(l.map((a) => `de ${a.nombre}`)).replace(/ y de /, ' ni de ');
  return (
    <div className="am-avi am-noe">
      <div className="am-avi-dibujo" style={{ background: p?.estado === 'si' ? g.papel : '#E3E5EE' }}><span className={`am-noe-cara ${p?.estado === 'si' ? 'si' : ''}`}><Cara ad={ad} /></span></div>
      <div className="am-avi-dice">
        {!p && <>
          <h2>{corto} no está en la lista {lista}</h2>
          <p>Dice que es su {ad.parentesco.toLowerCase()}. No se entrega a nadie hasta que la familia diga que sí.</p>
          <div className="am-avi-botones">
            <button type="button" className="am-boton" onClick={() => { pedirPermiso({ quien, nombre: ad.nombre, parentesco: ad.parentesco, alumnos }); sonar('llama'); }}>Preguntarle a {t}</button>
            <button type="button" className="am-boton claro" onClick={() => { rechazo({ nombre: ad.nombre, alumnos }); alCerrar(); }}>No entregar</button>
          </div>
        </>}
        {p?.estado === 'espera' && <>
          <h2>Le preguntamos a {t}</h2>
          <p>{corto} espera afuera. Así le llega a su teléfono. Contesta tú para ver qué pasa.</p>
          <div className="am-tel" style={{ '--p': g.papel, '--s': g.sobre }}>
            <i /><time>{hora(min)}</time><Animal de={g.animal} />
            <div className="am-tel-aviso">
              <b>Colegio Amate</b><p>{corto} ({ad.parentesco.toLowerCase()}) quiere recoger a {ninos}. No está en tu lista. ¿Se lo permites?</p>
              <span><button type="button" onClick={() => { contestarPermiso(false); sonar('no'); }}>No</button><button type="button" onClick={() => { contestarPermiso(true); sonar('entra', [4]); }}>Sí, solo hoy</button></span>
            </div>
          </div>
        </>}
        {p?.estado === 'si' && <>
          <h2>{t} dijo que sí, solo por hoy</h2>
          <p>Quedó anotado quién pidió, quién autorizó y a qué hora.</p>
          <div className="am-avi-botones"><button type="button" className="am-boton" onClick={() => alAutorizado(p.quien)}>Seguir con la entrega</button></div>
        </>}
        {p?.estado === 'no' && <>
          <h2>{t} dijo que no</h2>
          <p>{ninos} {l.length > 1 ? 'se quedan' : 'se queda'} en la escuela. Dirección ya lo tiene en su tablero.</p>
          <div className="am-avi-botones"><button type="button" className="am-boton tinta" onClick={alCerrar}>Cerrar</button></div>
        </>}
      </div>
    </div>
  );
}
