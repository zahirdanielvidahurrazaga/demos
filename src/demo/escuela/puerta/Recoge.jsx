import { useState } from 'react';
import { alumno, adulto, dia, entregar, grado, hora, llamar, recogeA, registrarEntrada, titular } from '../datos';
import { Figura } from '../marca';
import { Cara } from './Pantallas';
import { cortoDe, nombresDe, quienFue, vaEn } from './lectura';
import { sonar } from './sonido';

const DICE = {
  espera: () => 'Todavía no llega', falta: () => 'Hoy no vino', salon: (a) => `En su salón, con ${titular(a.grado).corto}`,
  llamado: (a) => `Avisando a ${titular(a.grado).corto}`, viene: () => 'Ya viene',
};

// Alguien autorizado viene por uno o varios. Se avisa al salón, los mandan a la puerta y aquí se entregan.
export default function Recoge({ e, min, quien, alSalir, alEntrar, alCerrar }) {
  const ad = adulto(e, quien); const [hijos] = useState(() => recogeA(e, quien).map((a) => a.id));
  const [no, setNo] = useState([]);
  const l = hijos.map((id) => { const a = alumno(e, id); const d = dia(e, a, min); return { a, d, va: vaEn(d) }; });
  const van = l.filter((x) => !no.includes(x.a.id)); const con = (...s) => van.filter((x) => s.includes(x.va)).map((x) => x.a);
  const llegan = con('espera'); const porLlamar = con('salon'); const listos = con('llamado', 'viene'); const pase = e.pases.find((p) => p.id === quien);
  const puede = l.filter((x) => ['espera', 'salon', 'llamado', 'viene'].includes(x.va)).length > 1;
  const boton = llegan.length ? { t: `Registrar la entrada de ${nombresDe(llegan)}`, hace: () => { llegan.forEach((a) => registrarEntrada(a.id)); alEntrar(llegan); } }
    : porLlamar.length ? { t: porLlamar.length > 1 ? 'Llamar a los dos' : `Llamar a ${porLlamar[0].nombre}`, hace: () => { llamar(porLlamar.map((a) => a.id), quien); sonar('llama'); } }
      : listos.length ? { t: `Entregar a ${nombresDe(listos)}`, listo: con('viene').length === listos.length, hace: () => { entregar(listos.map((a) => a.id), quien); alSalir(listos); } } : null;
  const colores = l.map((x) => grado(x.a.grado).suave);
  return (
    <div className="cc-rcg">
      <div className="cc-rcg-cara" style={{ background: `linear-gradient(90deg, ${colores.map((c, i) => `${c} ${(i / colores.length) * 100}% ${((i + 1) / colores.length) * 100}%`).join(', ')})` }}><Cara ad={ad} g={grado(l[0].a.grado)} /></div>
      <div className="cc-rcg-dice">
        <h2>{cortoDe(ad)} viene por {nombresDe(l.map((x) => x.a))}</h2>
        <p>{ad.parentesco}{pase ? `, con permiso solo por hoy (${pase.clave})` : ''}. {ad.foto ? 'Compara su cara con la foto.' : 'Pídele su identificación: no tenemos su foto.'}</p>
        <ul>
          {l.map(({ a, d, va }) => { const g = grado(a.grado); const fuera = no.includes(a.id); return (
            <li key={a.id} className={`${va} ${fuera ? 'no' : ''}`} style={{ '--p': g.suave, '--s': g.tinta }}>
              <div><Figura a={a} /></div>
              <p><b>{a.nombre}</b><span key={va}>{fuera ? 'Se queda' : va === 'salio' ? quienFue(e, d) : DICE[va](a)}</span></p>
              {puede && <button type="button" onClick={() => setNo((x) => (fuera ? x.filter((i) => i !== a.id) : [...x, a.id]))}>{fuera ? 'Sí se va' : 'Hoy no se va'}</button>}
            </li>
          ); })}
        </ul>
        <div className="cc-avi-botones">
          {boton && <button type="button" className={`cc-boton ${boton.listo ? 'verde late' : ''}`} onClick={boton.hace} key={boton.t}>{boton.t}</button>}
          <button type="button" className="cc-boton claro" onClick={alCerrar}>{listos.length && !porLlamar.length ? 'Atender a alguien más' : 'Cerrar'}</button>
        </div>
        {listos.length > 0 && !porLlamar.length && <small>Se avisó a las {hora(l.find((x) => x.d.llamado)?.d.llamado.t ?? min)}. {boton.listo ? 'Ya salieron para acá.'.replace('salieron', listos.length > 1 ? 'salieron' : 'salió') : listos.length > 1 ? 'Cuando lleguen a la puerta, entrégalos.' : 'Cuando llegue a la puerta, entrega.'}</small>}
      </div>
    </div>
  );
}
