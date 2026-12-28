import { CAMPOS, HOY, evaluacion, fechaLarga, grado, mayus, promedio } from '../datos';
import { Amigo, Logo } from '../marca';
import { juntos } from '../puerta/lectura';
import './papeles.css';

// El aviso en papel, para la mochila de quien no usa la app: media carta por familia, con su talón para firmar y regresar.
// Si el aviso es de la evaluación, la hoja ya trae las notas: en su casa no la pueden abrir en el teléfono.
function Media({ e, av, f }) {
  const a = f.ninos[0]; const g = grado(a.grado); const nombres = juntos(f.ninos.map((x) => x.nombre)); const kinder = g.nivel === 'kinder'; const per = av.boleta && Number(av.boleta.split('.')[1]);
  return (
    <section>
      <header><Logo size={24} /><p>Para la mochila de <b>{nombres}</b><br />{juntos(f.ninos.map((x) => grado(x.grado).nombre))}</p><Amigo de={g.animal} /></header>
      <h1>{av.titulo}</h1>
      {av.boleta ? (kinder ? <ul className="notas">{CAMPOS.map((c) => <li key={c.id}><b>{c.nombre}</b> {evaluacion(e, a, c.id, per)}</li>)}</ul>
        : <table><tbody>{CAMPOS.map((c) => <tr key={c.id}><th>{c.nombre}</th><td>{evaluacion(e, a, c.id, per)}</td></tr>)}<tr><th>Promedio</th><td>{promedio(e, a, per).toFixed(1)}</td></tr></tbody></table>) : <p className="dice">{av.texto}</p>}
      <p className="de">{av.de}, {mayus(fechaLarga(HOY)).toLowerCase()}</p>
      {av.pide && <footer><span>Enterado, familia de {nombres}</span><i>Firma</i><small>Regrésala mañana en la mochila.</small></footer>}
    </section>
  );
}

export default function HojasAviso({ e, av, familias }) {
  const hojas = Array.from({ length: Math.ceil(familias.length / 2) }, (_, i) => familias.slice(i * 2, i * 2 + 2));
  return hojas.map((h) => <div key={h[0].familia} className="cc-hojacarta cc-recibo cc-aviso-papel"><Media e={e} av={av} f={h[0]} /><i />{h[1] ? <Media e={e} av={av} f={h[1]} /> : <span />}</div>);
}
