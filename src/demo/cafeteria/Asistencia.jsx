import { EQUIPO, cierra, horaDe, iniciales, inicioDia, nombreCorto, retardoMin, turnoEn } from './datos';
import { barrasDe, comoVa, horario } from './operacion';
import { Cifras, Panel } from './MarcoStaff';
import './piezas.css';

// ASISTENCIA: quién está hoy y las últimas dos semanas. Con suc = null (el dueño) van las 4 barras.
const varios = (n, uno, mas) => (n ? `${n} ${n === 1 ? uno : mas}` : '');

export default function Asistencia({ e, suc }) {
  const barras = barrasDe(suc).map((s) => ({ ...s, gente: EQUIPO.filter((p) => p.suc === s.id).map((p) => ({ p, st: comoVa(e, p) })) }));
  const todos = barras.flatMap((b) => b.gente); const cuantos = (...t) => todos.filter((x) => t.includes(x.st.tipo)).length;
  const dias = Array.from({ length: 14 }, (_, i) => inicioDia(i - 14)).filter((d) => !cierra(d)); // los días que sí se abrió
  const de = (p) => dias.map((d) => {
    const a = e.asistencia.find((x) => x.emp === p.id && x.dia === d); if (!a) return { d, t: 'falta', v: 'Falta', dice: 'No vino' };
    const tarde = retardoMin(a); const dice = `Entró ${horaDe(a.entrada)}${a.salida ? `, salió ${horaDe(a.salida)}` : ' y no checó su salida'}`;
    return tarde > 10 ? { d, t: 'tarde', v: `+${tarde}`, dice } : a.salida ? { d, t: 'bien', v: '', dice } : { d, t: 'olvido', v: 'Sin salida', dice };
  });
  const filas = barras.map((b) => ({ ...b, gente: b.gente.map(({ p }) => ({ p, xs: de(p) })) })); const celdas = filas.flatMap((b) => b.gente.flatMap((g) => g.xs)); const bien = celdas.filter((c) => c.t === 'bien' || c.t === 'olvido').length;
  return (
    <>
      <Cifras xs={[
        { t: 'En turno ahora', v: cuantos('bien', 'tarde') }, { t: 'Llegaron tarde hoy', v: cuantos('tarde') }, { t: 'No han llegado', v: cuantos('falta'), tono: cuantos('falta') ? 'mal' : '' },
        { t: 'A tiempo en 14 días', v: `${Math.round((bien / Math.max(1, celdas.length)) * 100)}%` },
      ]} />
      <Panel titulo="Hoy">
        <div className={`bz-gente ${suc ? 'una' : ''}`}>{barras.map((b) => (
          <section key={b.id}>{!suc && <h3>{b.nombre}</h3>}{b.gente.map(({ p, st }) => { const T = turnoEn(p.suc, st.tu); return (
            <div key={p.id} className={`bz-quien persona ${st.tipo}`}><i className={st.tu}>{iniciales(p.nombre)}</i><div><b>{suc ? p.nombre : nombreCorto(p.nombre)}</b><em className={st.tipo}>{st.texto}</em>{suc && T && <em>{p.puesto}, {horario(T)}</em>}</div></div>
          ); })}</section>
        ))}</div>
      </Panel>
      <Panel titulo="Últimas dos semanas" nota="El número son los minutos que llegó tarde.">
        <div className="be-tabla-env"><table className="bz-asist">
          <thead><tr><th>Quién</th>{dias.map((d) => <th key={d}>{'DLMMJVS'[new Date(d).getDay()]}<b>{new Date(d).getDate()}</b></th>)}</tr></thead>
          {filas.map((b) => <tbody key={b.id}>
            {!suc && <tr className="bz-grupo"><th colSpan={dias.length + 1}>{b.nombre}</th></tr>}
            {b.gente.map(({ p, xs }) => { const t = xs.filter((c) => c.t === 'tarde').length; const f = xs.filter((c) => c.t === 'falta').length; return (
              <tr key={p.id}><th><b>{nombreCorto(p.nombre)}</b><em>{[varios(t, 'retardo', 'retardos'), varios(f, 'falta', 'faltas')].filter(Boolean).join(', ') || 'Todo a tiempo'}</em></th>{xs.map((c) => <td key={c.d}><span className={c.t} title={c.dice}>{c.v}</span></td>)}</tr>
            ); })}
          </tbody>)}
        </table></div>
      </Panel>
    </>
  );
}
