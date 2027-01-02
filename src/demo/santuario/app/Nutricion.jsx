import { useState } from 'react';
import { Check, Minus, Plus, SendHorizontal } from 'lucide-react';
import { useSeguimiento } from './almacen';
import { dice, hoyK, masDias } from './dia';
import { COACHES } from './datos';
import { GRUPO, VASO, comenta, elDia, ponComida, ponMetaComida, ponNotaPlan, porciones, sigue, planDe } from './nutricion';
import FotoGuardada from './FotoGuardada';
import Plato from './Plato';
import './nutricion.css';

// LA COMIDA DE SU CLIENTE. A la izquierda cómo va hoy y en la semana; a la derecha lo que comió, para contestarle. Abajo, el plan: lo que se cambia aquí le cambia en su app.
const RAPIDO = ['Muy bien, sigue así.', 'Agrega más verdura.', 'Falta proteína.'];
function Contesta({ alMandar }) { const [t, setT] = useState(''); const va = (x) => { if (x.trim()) alMandar(x.trim()); }; return <div className="nc-dice"><div>{RAPIDO.map((x) => <button key={x} type="button" onClick={() => va(x)}>{x}</button>)}</div><form onSubmit={(e) => { e.preventDefault(); va(t); }}><input value={t} onChange={(e) => setT(e.target.value)} placeholder="Escríbele sobre esta comida" aria-label="Comentario" /><button type="submit" aria-label="Mandar"><SendHorizontal size={18} /></button></form></div>; }
export default function Nutricion({ c }) {
  const s = useSeguimiento(); const plan = planDe(s, c.id); const hoy = hoyK(); const x = elDia(s, c.id, hoy); const van = porciones(x); const [abre, setAbre] = useState(null); const coach = (COACHES.find((q) => q.id === c.coach)?.nombre || 'Su coach'); const uno = c.nombre.split(' ')[0];
  const semana = [6, 5, 4, 3, 2, 1, 0].map((n) => { const k = masDias(hoy, -n); return { k, n, v: sigue(elDia(s, c.id, k), plan.metas) }; }); const prom = Math.round(semana.slice(0, 6).reduce((a, q) => a + q.v, 0) / 6);
  const lista = [0, 1, 2].flatMap((n) => { const k = masDias(hoy, -n); const q = elDia(s, c.id, k); return plan.comidas.filter((m) => q.hechas[m.id]).reverse().map((m) => ({ k, n, m, h: q.hechas[m.id], dijo: q.dice?.[m.id] })); }).slice(0, 6);
  return (
    <div className="nc"><section className="nc-hoy"><h3>Hoy</h3><div><Plato van={van} metas={plan.metas} /><ul className="np-leyenda">{GRUPO.map(([g, n]) => <li key={g} className={`np-${g}`}><i /><span><b>{n}</b></span><em>{van[g]}<small> de {plan.metas[g]}</small></em></li>)}<li className="np-a"><i /><span><b>Agua</b></span><em>{(x.agua * VASO) / 1000}<small> de {(plan.metas.agua * VASO) / 1000} litros</small></em></li></ul></div>
      <h3>Sigue su plan {prom}% <small>promedio de seis días</small></h3><div className="nc-semana" role="img" aria-label={semana.map((q) => `${dice(q.k, 'corto')}: ${q.v}%`).join('. ')}>{semana.map((q) => <i key={q.k} className={q.n ? '' : 'hoy'} style={{ '--v': q.v / 100 }}><b>{q.v}</b><span>{q.n ? dice(q.k, 'corto').split(' ')[0] : 'Hoy'}</span></i>)}</div></section>
      <section className="nc-comio"><h3>Lo que comió</h3><ul>{lista.map((q) => { const id = `${q.k}${q.m.id}`; return <li key={id}>{q.h.foto && <FotoGuardada llave={q.h.foto} alt={q.h.t} />}<div><span>{q.n ? (q.n === 1 ? 'Ayer' : dice(q.k, 'corto')) : 'Hoy'}, {q.m.nombre.toLowerCase()}, {q.h.hora}{q.h.otra ? '. Fuera del plan' : ''}</span><b>{q.h.t}</b><span className="np-puntos" aria-hidden="true">{GRUPO.flatMap(([g]) => Array.from({ length: q.h.p[g] }, (_, i) => <i key={`${g}${i}`} className={`np-${g}`} />))}</span>{q.dijo ? <p><Check size={15} strokeWidth={3} />{q.dijo.de}: {q.dijo.t}</p> : <button type="button" aria-expanded={abre === id} onClick={() => setAbre(abre === id ? null : id)}>Contestar</button>}</div>{abre === id && !q.dijo && <Contesta alMandar={(t) => { comenta(c.id, q.k, q.m.id, coach, t); setAbre(null); }} />}</li>; })}{!lista.length && <li><div><b>Todavía no registra nada.</b></div></li>}</ul></section>
      <section className="nc-plan"><header><div><h3>Su plan</h3><p>De {plan.de}, nutrióloga. Lo que cambies le sale a {uno} al momento.</p></div></header>
        <ul className="nc-metas">{[...GRUPO, ['agua', 'Agua', 'vaso de 250 ml']].map(([g, n, m]) => <li key={g} className={`np-${g === 'agua' ? 'a' : g}`}><i /><b>{n}</b><span>{m}</span><div className="sa-pasos"><button type="button" aria-label={`Bajar ${n}`} disabled={plan.metas[g] <= (g === 'agua' ? 6 : g === 'g' ? 1 : 3)} onClick={() => ponMetaComida(c.id, g, plan.metas[g] - 1)}><Minus size={16} /></button><b>{plan.metas[g]}</b><button type="button" aria-label={`Subir ${n}`} disabled={plan.metas[g] >= (g === 'agua' ? 16 : 12)} onClick={() => ponMetaComida(c.id, g, plan.metas[g] + 1)}><Plus size={16} /></button></div></li>)}</ul>
        <div className="nc-menu">{plan.comidas.map((m) => <label key={m.id}>{m.nombre}<textarea rows={2} value={m.ops[m.elige].t} onChange={(e) => ponComida(c.id, m.id, e.target.value)} /></label>)}<label className="ancho">Nota para {uno}<textarea rows={2} value={plan.nota} onChange={(e) => ponNotaPlan(c.id, e.target.value)} /></label></div></section></div>
  );
}
