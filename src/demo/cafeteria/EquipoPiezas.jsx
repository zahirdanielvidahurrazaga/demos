import { EQUIPO, TURNOS, ahoraDe, cierra, dinero, inicioDia, nombreCorto, turnoEn } from './datos';
import { barrasDe, horario, indicadores, PERMISOS, ponerPermiso, ponerTurno, reloj } from './operacion';
import { Panel } from './MarcoStaff';
import './piezas.css';

// Turnos (Encargado y Dueño), cómo va cada quien y permisos (Dueño). Siempre agrupado por barra.
const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const DICE = { m: 'Mañana', t: 'Tarde', e: 'Turno', '': 'Libre' }; const LETRA = { m: 'M', t: 'T', e: 'E', '': '' }; // en celular va la letra: así cabe la semana completa
const gente = (id) => EQUIPO.filter((p) => p.suc === id);
const Grupo = ({ n, cols }) => <tr className="bz-grupo"><th colSpan={cols}>{n}</th></tr>;

export function Turnos({ e, suc }) {
  const hoy = (new Date(ahoraDe(e)).getDay() + 6) % 7; const hay = (id, d, t) => gente(id).some((p) => e.op.horarios[p.id][d] === t);
  const cerrado = (d) => cierra(inicioDia(d - hoy)); // domingo, o un día de fiesta de esta semana
  const falta = (id, d) => (cerrado(d) ? 'Cerrado' : !hay(id, d, 'm') && !hay(id, d, 't') ? 'Falta gente' : !hay(id, d, 'm') ? 'Falta mañana' : !hay(id, d, 't') ? 'Falta tarde' : '');
  return (
    <Panel titulo="Turnos de la semana" nota="Toca un día para cambiarlo." accion={<div className="bz-dia-clave">{[['m', 'Mañana'], ['t', 'Tarde'], ['e', 'Encargado']].map(([k, n]) => <span key={k}><i className={k} />{n}, {suc || k !== 't' ? horario(turnoEn(suc, k)) : `${reloj(TURNOS.t.entra)} al cierre`}</span>)}</div>}>
      <div className="be-tabla-env"><table className="be-turnos">
        <thead><tr><th>Quién</th>{DIAS.map((d, i) => <th key={d} data-c={'LMMJVSD'[i]} className={i === hoy ? 'hoy' : ''}>{d}</th>)}</tr></thead>
        {barrasDe(suc).map((s) => (
          <tbody key={s.id}>
            {!suc && <Grupo n={s.nombre} cols={8} />}
            {gente(s.id).map((p) => <tr key={p.id}><th>{nombreCorto(p.nombre)}</th>{e.op.horarios[p.id].map((h, d) => <td key={DIAS[d]} className={cerrado(d) ? 'cerrado' : ''}><button type="button" className={h} data-c={LETRA[h]} aria-label={`${p.nombre}, ${DIAS[d]}: ${DICE[h]}`} onClick={() => ponerTurno(p.id, d)}>{DICE[h]}</button></td>)}</tr>)}
            <tr className="bz-cubre"><th>¿Está cubierto?</th>{DIAS.map((d, i) => { const f = falta(s.id, i); const c = cerrado(i); return <td key={d} className={f && !c ? 'no' : ''} data-c={c ? '' : f ? 'No' : 'Sí'}>{f || 'Sí'}</td>; })}</tr>
          </tbody>
        ))}
      </table></div>
    </Panel>
  );
}

export function ComoVan({ e, suc }) {
  const xs = barrasDe(suc).map((s) => ({ ...s, gente: gente(s.id).map((p) => ({ p, i: indicadores(e, p.id) })) })); const tope = Math.max(1, ...xs.flatMap((s) => s.gente.map((g) => g.i.ventas30)));
  return (
    <Panel nota="La comisión es 1% de lo que vendió en 30 días. Es un ejemplo: se pone la regla real.">
      <div className="be-tabla-env"><table className="be-tabla tarjetas bz-van">
        <thead><tr><th>Quién</th><th>Llega a tiempo</th><th>Vendió en 30 días</th><th className="n">Comisión</th><th className="n">Propinas de la semana</th><th className="n">Tareas</th><th className="n">Listas firmadas</th></tr></thead>
        {xs.map((s) => (
          <tbody key={s.id}>
            {!suc && <Grupo n={s.nombre} cols={7} />}
            {s.gente.map(({ p, i }) => (
              <tr key={p.id}><td className="todo"><b>{p.nombre}</b><em>{p.puesto}</em></td>
                <td data-t="Llega a tiempo"><div className="bz-medida"><b>{i.puntual}%</b><span><i style={{ width: `${i.puntual}%` }} /></span></div></td>
                <td data-t="Vendió al mes"><div className="bz-medida"><b>{dinero(i.ventas30)}</b><span><i style={{ width: `${(i.ventas30 / tope) * 100}%` }} /></span></div></td>
                <td data-t="Comisión" className="n">{dinero(i.comision)}</td><td data-t="Propinas" className="n">{dinero(i.semana)}</td><td data-t="Tareas" className="n">{i.tareas ? `${i.hechas} de ${i.tareas}` : 'Ninguna'}</td><td data-t="Listas firmadas" className="n">{i.listas}</td></tr>
            ))}
          </tbody>
        ))}
      </table></div>
    </Panel>
  );
}

export function Permisos({ e, suc }) {
  return (
    <Panel nota="Qué puede hacer cada quien. Si contratas a alguien para administración, aquí le das solo lo suyo. Cobrar y Cancelar tickets ya se respetan en la Caja; los demás se conectan en el sistema real.">
      <div className="be-tabla-env"><table className="be-tabla tarjetas bz-permisos">
        <thead><tr><th>Quién</th>{PERMISOS.map((p) => <th key={p.id}>{p.nombre}</th>)}</tr></thead>
        {barrasDe(suc).map((s) => (
          <tbody key={s.id}>
            {!suc && <Grupo n={s.nombre} cols={PERMISOS.length + 1} />}
            {gente(s.id).map((p) => <tr key={p.id}><td className="todo"><b>{p.nombre}</b><em>{p.puesto}</em></td>{PERMISOS.map((x) => <td key={x.id} data-t={x.nombre}><button type="button" role="switch" className="be-sw" aria-checked={!!e.op.permisos[p.id][x.id]} aria-label={`${p.nombre}: ${x.nombre}`} onClick={() => ponerPermiso(p.id, x.id)} /></td>)}</tr>)}
          </tbody>
        ))}
      </table></div>
    </Panel>
  );
}
