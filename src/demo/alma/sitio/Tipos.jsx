import { apartaTexto, lugaresTexto } from './usos';

/** Lo que se sabe de una clase: qué es, cuándo toca y el botón para apartarla. */
export default function FichaTipo({ titulo, texto, clases, elegida, alElegir, alApp, on }) {
  const c = clases.find((q) => q.id === elegida) || clases[0];
  return (
    <div className="as-tipo" data-on={on} inert={!on}>
      <h2>{titulo}</h2><p>{texto}</p>
      {clases.length > 0 ? (<>
        <div className="as-cuando">{clases.map((q) => <button key={q.id} type="button" aria-pressed={q === c} onClick={() => alElegir(q.id)}><b>{q.hora}<em>{q.sufijo}</em></b><span>{q.dia}</span></button>)}</div>
        <div className="as-va"><button type="button" className="as-boton" onClick={() => alApp(c)}>{apartaTexto(c)}</button><span>Con {c.coach}. {lugaresTexto(c)}.</span></div>
      </>) : <p>Esta semana no hay fecha para esta clase.</p>}
    </div>
  );
}
