import { useState } from 'react';
import { Check, Frown, Laugh, Moon, PencilLine, Smile } from 'lucide-react';
import { ANIMOS, COMIDAS, cambiar, delGrupo, dia, diarioDe, hicieron, ponerDiario, ponerHicieron } from '../datos';
import { Amigo, Retrato } from '../marca';
import { decir } from '../util';

// SU DÍA — lo que cada familia pregunta a la salida: cómo estuvo, si comió y qué hizo. Se pone a todos igual de un toque
// y luego se cambia solo a quien le fue distinto; así un grupo de doce toma menos de un minuto.
const CARA = { feliz: Laugh, calma: Smile, sueno: Moon, triste: Frown }; const COMIO = { todo: 'Todo', mitad: 'La mitad', poco: 'Casi nada' };

function Nino({ a, x, g }) {
  const [abre, setAbre] = useState(false); const pon = (d) => ponerDiario([a.id], d); const listo = x?.animo && x?.comio;
  return (
    <li className={listo ? 'listo' : ''}>
      <span className="cc-sd-cara" style={{ background: g.claro }}><Retrato a={a} chico alt="" />{listo && <i><Check size={13} strokeWidth={4} /></i>}</span>
      <b className="cc-sd-nom">{a.nombre}</b>
      <div className="cc-sd-animo" role="group" aria-label={`Cómo estuvo ${a.nombre}`}>{ANIMOS.map((o) => { const I = CARA[o.id]; const t = o[a.sexo || 'F']; return <button key={o.id} type="button" aria-pressed={x?.animo === o.id} aria-label={t} title={t} onClick={() => pon({ animo: o.id })}><I size={22} strokeWidth={2.4} /><span>{o.id === 'triste' ? 'Extrañó' : t}</span></button>; })}</div>
      <div className="cc-sd-comio" role="group" aria-label={`Cuánto comió ${a.nombre}`}>{COMIDAS.map((o) => <button key={o.id} type="button" aria-pressed={x?.comio === o.id} onClick={() => pon({ comio: o.id })}>{COMIO[o.id]}</button>)}</div>
      <button type="button" className={`cc-redondo cc-sd-lapiz ${x?.nota ? 'hay' : ''}`} aria-expanded={abre} aria-label={`Nota para la familia de ${a.nombre}`} title="Agregar una nota" onClick={() => setAbre(!abre)}><PencilLine size={18} /></button>
      {(abre || x?.nota) && <input className="cc-entrada cc-sd-nota" autoFocus={abre && !x?.nota} value={x?.nota || ''} maxLength={140} placeholder={`Algo de ${a.nombre} para su familia`} aria-label={`Nota de ${a.nombre}`} onChange={(ev) => pon({ nota: ev.target.value })} />}
    </li>
  );
}

export default function SuDia({ e, g, min }) {
  const l = delGrupo(e, g.id).map((a) => ({ a, d: dia(e, a, min), x: diarioDe(e, a, min) })); const van = l.filter((y) => y.d.entro !== null); const faltan = van.filter((y) => !(y.x?.animo && y.x?.comio)); const listos = van.length - faltan.length;
  const todos = () => { const antes = e.diario; faltan.forEach(({ a, x }) => ponerDiario([a.id], { animo: x?.animo || 'feliz', comio: x?.comio || 'todo' })); decir('Listo. Cambia solo a quien le fue distinto.', { texto: 'Deshacer', hacer: () => cambiar((y) => ({ ...y, diario: antes })) }); };
  if (!van.length) return <div className="cc-vacio"><Amigo de={g.animal} vivo /><b>Todavía no llega nadie</b><p>Cuando vayan entrando, aquí pones cómo le fue a cada quien.</p></div>;
  return (
    <div className="cc-sd">
      <section className="cc-caja cc-sd-hoy">
        <label className="cc-campo">Qué hicieron hoy<textarea rows={2} maxLength={180} value={hicieron(e, g.id)} onChange={(ev) => ponerHicieron(g.id, ev.target.value)} /></label>
        <div className="cc-sd-avance"><p><b>{listos}</b> de {van.length} listos</p><i style={{ '--v': listos / van.length }} />{faltan.length ? <button type="button" className="cc-boton sol" onClick={todos}>{listos ? 'A los que faltan: bien y comieron todo' : 'Todos bien y comieron todo'}</button> : <p className="cc-sd-ya"><Check size={18} strokeWidth={3.5} /> Las familias ya lo ven en su teléfono</p>}</div>
      </section>
      <ul className="cc-sd-lista"><li className="cc-sd-cab" aria-hidden="true"><span /><span /><span>Cómo estuvo</span><span>Su lunch</span><span /></li>{van.map(({ a, x }) => <Nino key={a.id} a={a} x={x} g={g} />)}</ul>
      {l.length > van.length && <p className="cc-sd-no">Hoy no {l.length - van.length === 1 ? 'está' : 'están'}: {l.filter((y) => y.d.entro === null).map((y) => y.a.nombre).join(', ')}.</p>}
    </div>
  );
}
