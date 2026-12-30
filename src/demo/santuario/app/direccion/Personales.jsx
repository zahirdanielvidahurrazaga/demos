import { ArrowRight } from 'lucide-react';
import { FASES } from '../cuentasApp';
import { cumple, pulso } from '../cuentas';
import { CLIENTES, COACHES } from '../datos';

// ENTRENAMIENTO PERSONAL, para Dirección: cada cliente con su coach, en qué semana del programa va, qué tanto lo cumple y si alguien lo tiene que atender. Se toca y abre su seguimiento, como lo ve el coach.
const URGE = ['vivo', 'mal', 'mal', 'ojo', '', '', ''];
export default function Personales({ s, dia, alCoach }) {
  const lista = CLIENTES.map((c) => ({ c, p: pulso(s, c, dia), va: cumple(s, c.id, dia), f: FASES[c.id] })).sort((a, b) => a.p.orden - b.p.orden); const urgen = lista.filter((x) => x.p.orden > 0 && x.p.orden < 4).length; const con = lista.filter((x) => x.va !== null); const todos = con.length ? Math.round(con.reduce((n, x) => n + x.va, 0) / con.length) : null;
  return (
    <section className="sd-personal"><header><div><h2>Entrenamiento personal</h2><p>{urgen ? `${urgen} de ${lista.length} clientes esperan algo de su coach.` : 'Todos los clientes van al día.'}</p></div>{todos !== null && <dl><dt>Cumplen su programa</dt><dd>{todos}%</dd></dl>}</header>
      <ul>{lista.map(({ c, p, va, f }) => <li key={c.id}><button type="button" onClick={() => alCoach(c.coach, c.id)}><i className="sd-va" style={{ '--v': (va ?? 0) / 100 }}><b>{va === null ? '–' : `${va}%`}</b></i><span className="sd-quien"><b>{c.nombre}</b><small>Con {COACHES.find((x) => x.id === c.coach).nombre}</small></span><ArrowRight size={19} /><span className="sd-fase"><em>{f[0]}</em><small>Semana {f[1]} de {f[2]}</small><u><u style={{ transform: `scaleX(${f[1] / f[2]})` }} /></u></span><span className={`sd-pulso ${URGE[p.orden] || ''}`}>{p.texto}</span></button></li>)}</ul>
    </section>
  );
}
