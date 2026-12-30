import { useState } from 'react';
import { AnimatePresence, motion as M } from 'framer-motion';
import { Check, Plus, Search, X } from 'lucide-react';
import { SUCURSALES, hora, pesos } from '../../sucursales';
import { CLIENTES, COACHES, FORMAS, PRECIO } from '../datos';
import { horaDe, inscribe, ponResponsiva, ponVisita, socios, visitas } from '../almacen';
import { comoVa, conQue, debe, pausa, reactiva } from '../membresia';
import { dice } from '../dia';
import { TRES, nom, planEn } from './comun';

// CLIENTES: la lista con en qué va cada quien, su ficha, los que ya no están viniendo y las visitas que se agendan en el sitio. Desde aquí también se inscribe a alguien.
const FILTROS = [['todos', 'Todos'], ['deben', 'Deben'], ['faltan', 'No han venido'], ['pausa', 'En pausa'], ['firma', 'Sin responsiva']];
const planesDe = (k) => (SUCURSALES[k].planes || [{ nombre: '2 clases a la semana' }, { nombre: '3 clases a la semana' }, { nombre: 'Clases ilimitadas' }]).map((p) => p.nombre);
const siglas = (n) => n.split(' ').slice(0, 2).map((x) => x[0]).join('');

function Ficha({ s, q, alCerrar, alCoach, alPagos }) {
  const c = CLIENTES.find((k) => k.id === q.id); const e = s.entradas.find((x) => x.id === q.id); const med = s.medidas[q.id]?.at(-1); const m = s.membresias[q.id]; const v = comoVa(s, q.id);
  return (
    <M.aside className="sq-ficha" initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 50, opacity: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 36 }}>
      <button type="button" className="sq-x" aria-label="Cerrar" onClick={alCerrar}><X size={20} /></button>
      <header><i>{siglas(q.nombre)}</i><div><h2>{q.nombre}</h2><p>{planEn(m.plan, q.de)}</p></div></header>
      <div className={`sq-hoy ${v.tono}`}><b>{v.t}</b>{v.tono === 'mal' ? <button type="button" onClick={alPagos}>Cobrar</button> : m.estado === 'pausa' ? <button type="button" onClick={() => reactiva(q.id)}>Reactivar</button> : <button type="button" onClick={() => pausa(q.id)}>Pausar</button>}</div>
      <dl><div><dt>Paga cada mes</dt><dd>{pesos(PRECIO[m.plan])}</dd></div><div><dt>Cómo paga</dt><dd>{m.auto && m.tarjeta ? `Cobro automático, ${conQue(m.tarjeta)}` : 'En recepción'}</dd></div><div><dt>Hoy</dt><dd>{e ? (e.sale === null ? `Adentro desde las ${horaDe(e.min)}` : `Salió a las ${horaDe(e.sale)}`) : 'No ha venido'}</dd></div>{q.falta && <div><dt>Última vez</dt><dd>Hace {q.falta} días</dd></div>}{q.usa && <div><dt>Clases de la semana</dt><dd>{q.usa[0]} de {q.usa[1]}</dd></div>}{c && <><div><dt>Coach</dt><dd>{COACHES.find((k) => k.id === c.coach).nombre}</dd></div><div><dt>Meta</dt><dd>{c.meta}</dd></div><div><dt>Vino en cuatro semanas</dt><dd>{c.vino.reduce((a, b) => a + b, 0)} días</dd></div></>}{med && <div><dt>Última medición</dt><dd>{med.peso} kg, {med.grasa}% de grasa</dd></div>}</dl>
      {c && <button type="button" className="sd-boton" onClick={() => alCoach(c.coach)}>Ver su programa</button>}
      <h3>Papeles</h3><ul className="sq-si"><li><button type="button" role="checkbox" aria-checked={!!s.responsivas[q.id]} className="papel" onClick={() => ponResponsiva(q.id)}>Carta responsiva<u>{s.responsivas[q.id] ? <Check size={16} strokeWidth={3} /> : 'Falta firmar'}</u></button></li></ul>
      <h3>Sus pagos</h3><ul className="sq-pagos">{m.historial.slice(0, 5).map((h) => <li key={h.id}><b>{dice(h.k, 'corto')}</b><span>{h.con}</span><em className={h.estado === 'rechazado' ? 'mal' : ''}>{h.estado === 'rechazado' ? 'Rechazado' : pesos(h.monto)}</em></li>)}</ul>
    </M.aside>
  );
}
function Inscribir({ de, alListo, visita }) {
  const suya = visita?.de || (de === 'todas' ? 'santuario' : de); const [v, setV] = useState({ nombre: visita?.nombre || '', de: suya, plan: planesDe(suya).includes(visita?.plan) ? visita.plan : planesDe(suya)[0], forma: 'Efectivo' }); const extra = SUCURSALES[v.de].sueltos?.find(([n]) => /^Inscripción/.test(n))?.[1] || 0; const monto = PRECIO[v.plan] + extra;
  return (
    <form className="sq-contrata" onSubmit={(e) => { e.preventDefault(); if (!v.nombre.trim()) return; if (visita) ponVisita(visita.cuando, 'quedó'); alListo(inscribe({ ...v, nombre: v.nombre.trim(), monto })); }}><h2>Inscribir a alguien</h2><label>Nombre<input autoFocus value={v.nombre} onChange={(e) => setV({ ...v, nombre: e.target.value })} autoComplete="off" /></label>
      <span>Sucursal</span><div className="sd-ops">{TRES.map((k) => <button key={k} type="button" aria-pressed={v.de === k} onClick={() => setV({ ...v, de: k, plan: planesDe(k)[0] })}>{nom(k)}</button>)}</div><span>Plan</span><div className="sd-ops">{planesDe(v.de).map((p) => <button key={p} type="button" aria-pressed={v.plan === p} onClick={() => setV({ ...v, plan: p })}>{p}</button>)}</div><span>Cómo paga</span><div className="sd-ops">{FORMAS.map((f) => <button key={f} type="button" aria-pressed={v.forma === f} onClick={() => setV({ ...v, forma: f })}>{f}</button>)}</div>
      <p>Su primer mes{extra ? ` más ${pesos(extra)} de inscripción` : ''}. En su app guarda una tarjeta y los meses que siguen se cobran solos.</p><div className="sq-junto"><button type="submit" className="sd-boton" disabled={!v.nombre.trim()}>Cobrar {pesos(monto)} e inscribir</button><button type="button" className="sq-liga" onClick={() => alListo(null)}>Cancelar</button></div></form>
  );
}
export default function Clientes({ s, de, filtro = 'todos', alCoach, ir }) {
  const [busca, setBusca] = useState(''); const [ve, setVe] = useState(null); const [solo, setSolo] = useState(filtro); const [nuevo, setNuevo] = useState(null); const [vis] = useState(visitas); const n = busca.trim().toLowerCase(); const todos = socios(s).filter((q) => de === 'todas' || q.de === de);
  const pasa = { todos: () => true, deben: (q) => debe(s, q.id), faltan: (q) => q.falta >= 10, pausa: (q) => ['pausa', 'termina'].includes(s.membresias[q.id].estado), firma: (q) => !s.responsivas[q.id] }; const lista = todos.filter((q) => pasa[solo](q) && q.nombre.toLowerCase().includes(n)); const abierto = todos.find((q) => q.id === ve); const suyas = vis.filter((v) => de === 'todas' || v.de === de); const PASOS = [['', 'Agendó'], ['vino', 'Ya vino'], ['quedó', 'Se inscribió']];
  return (
    <div className={`sq-dos ${abierto || nuevo ? 'con' : 'fijo'}`}>
      <section className="sd-lista"><header className="sq-alto"><h2>Clientes</h2><button type="button" className="sd-boton" onClick={() => { setNuevo({}); setVe(null); }}><Plus size={18} />Inscribir</button></header><label><Search size={19} /><input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por nombre" aria-label="Buscar por nombre" /></label>
        <div className="sd-ops">{FILTROS.map(([k, t]) => { const c = todos.filter(pasa[k]).length; return <button key={k} type="button" aria-pressed={solo === k} onClick={() => setSolo(k)}>{t}{k !== 'todos' && ` ${c}`}</button>; })}</div>
        <ul>{lista.map((q) => { const v = comoVa(s, q.id); return <li key={q.id}><button type="button" aria-pressed={ve === q.id} onClick={() => { setNuevo(null); setVe(ve === q.id ? null : q.id); }}><b>{q.nombre}</b><span>{planEn(s.membresias[q.id].plan, q.de)}{q.falta >= 10 ? `. No viene desde hace ${q.falta} días` : ''}</span><em className={v.tono}>{v.t}</em></button></li>; })}{!lista.length && <li className="nada">{n ? 'Nadie con ese nombre.' : 'Nadie en esta lista.'}</li>}</ul></section>
      <AnimatePresence mode="popLayout" initial={false}>{nuevo ? <M.aside key="nuevo" className="sq-ficha" initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 50, opacity: 0 }}><Inscribir de={de} visita={nuevo.cuando ? nuevo : null} alListo={(id) => { setNuevo(null); setVe(id); }} /></M.aside>
        : abierto ? <Ficha key={ve} s={s} q={abierto} alCerrar={() => setVe(null)} alCoach={alCoach} alPagos={() => ir('pagos')} /> : (
          <M.section key="visitas" className="sd-visitas" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><h2>Visitas del sitio</h2><p>Cada persona que agenda una visita queda aquí hasta que se inscribe.</p>
            <ul>{suyas.map((v) => { const va = s.visitas[v.cuando] || ''; return <li key={v.cuando}><b>{v.nombre}</b><span>{nom(v.de)}. {v.dia}{v.hora ? `, ${hora(v.hora)}` : ''}{v.plan ? `. Le interesa ${v.plan.toLowerCase()}` : ''}</span><div>{PASOS.map(([k, t]) => <button key={t} type="button" aria-pressed={va === k} onClick={() => (k === 'quedó' && va !== k ? setNuevo(v) : ponVisita(v.cuando, k))}>{t}</button>)}</div></li>; })}{!suyas.length && <li className="nada">Todavía nadie agenda. Aparta una visita en el sitio y sale aquí.</li>}</ul></M.section>
        )}</AnimatePresence>
    </div>
  );
}
