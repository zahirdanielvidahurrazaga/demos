import { useState } from 'react';
import { Check, Minus, Plus } from 'lucide-react';
import { hora } from '../sucursales';
import { CLIENTES } from './datos';
import { HABITOS, PLANTILLAS, PREGUNTAS } from './cuentasApp';
import { leiCheckin, ponConsulta, ponFase, ponPrograma, quitaConsulta, useSeguimiento } from './almacen';
import { dice, hoyK, masDias } from './dia';
import Salud from './Salud';

// EL PROGRAMA COMPLETO del cliente: en qué semana va, las plantillas del coach y copiar la semana de alguien más. Y la revisión: su check-in, sus hábitos, sus sesiones y las consultas que pide.
export default function Programa({ c, s }) {
  const [abre, setAbre] = useState(null); const f = s.fases[c.id] || { nombre: 'Programa', va: 1, de: 6 }; const otros = CLIENTES.filter((x) => x.id !== c.id); const pon = (de, fase) => { ponPrograma(c.id, s.semanas[de] || CLIENTES.find((x) => x.id === de).semana, fase); setAbre('listo'); setTimeout(() => setAbre((x) => (x === 'listo' ? null : x)), 3500); };
  return (
    <section className="sa-fase">
      <header><div><p>Semana {f.va} de {f.de}</p><h3>{f.nombre}</h3></div><div className="sa-junto"><button type="button" aria-expanded={abre === 'plantillas'} onClick={() => setAbre(abre === 'plantillas' ? null : 'plantillas')}>Poner una plantilla</button><button type="button" aria-expanded={abre === 'copiar'} onClick={() => setAbre(abre === 'copiar' ? null : 'copiar')}>Copiar de otro cliente</button></div></header>
      <ol>{Array.from({ length: f.de }, (_, i) => <li key={i}><button type="button" aria-label={`Semana ${i + 1}`} aria-current={i + 1 === f.va} className={i + 1 < f.va ? 'ya' : ''} onClick={() => ponFase(c.id, { va: i + 1 })} /></li>)}<li className="mas"><button type="button" aria-label="Una semana menos" disabled={f.de <= f.va} onClick={() => ponFase(c.id, { de: f.de - 1 })}><Minus size={15} /></button><button type="button" aria-label="Una semana más" disabled={f.de >= 16} onClick={() => ponFase(c.id, { de: f.de + 1 })}><Plus size={15} /></button></li></ol>
      {abre === 'plantillas' && <ul>{PLANTILLAS.map((p) => <li key={p.id}><b>{p.nombre}</b><span>{p.semanas} semanas. {p.dice}</span><button type="button" onClick={() => pon(p.de, { nombre: p.nombre, va: 1, de: p.semanas })}>Usar esta</button></li>)}</ul>}
      {abre === 'copiar' && <ul>{otros.map((x) => <li key={x.id}><b>{x.nombre}</b><span>{Object.values(s.semanas[x.id]).map((d) => d.titulo).join(', ')}</span><button type="button" onClick={() => pon(x.id, null)}>Copiar su semana</button></li>)}</ul>}
      {abre === 'listo' && <p className="sa-listo"><Check size={18} strokeWidth={3} />Listo. {c.nombre.split(' ')[0]} ya lo ve en su app. Ajusta aquí abajo lo que haga falta.</p>}
    </section>
  );
}
const NIVEL = ['Muy ligera', 'Ligera', 'Bien', 'Pesada', 'Al límite'];
export function Revision({ c }) {
  const s = useSeguimiento(); const q = s.checkin[c.id]; const h = s.habitos[c.id] || {}; const dias = Array.from({ length: 14 }, (_, i) => masDias(hoyK(), i - 13)); const pide = s.consultas.find((x) => x.id === c.id); const hechas = s.esfuerzo[c.id] || []; const nombre = c.nombre.split(' ')[0];
  return (
    <div className="sa-revision">
      {pide && <section className={`sa-pide ${pide.estado}`}><div><b>{pide.estado === 'va' ? 'Consulta confirmada' : `${nombre} pide una consulta`}</b><span>{dice(pide.k)}, {hora(pide.h)} Quince minutos.</span></div><div className="sa-junto">{pide.estado !== 'va' && <button type="button" className="lleno" onClick={() => ponConsulta(pide.n, 'va')}>Confirmar</button>}<button type="button" onClick={() => quitaConsulta(pide.n)}>{pide.estado === 'va' ? 'Quitar' : 'No puedo'}</button></div></section>}
      <Salud c={c} />
      <section><h3>Check-in de la semana</h3>{q ? <><p>{q.k === hoyK() ? 'Lo envió hoy' : dice(q.k)}</p><dl>{PREGUNTAS.map(([k, t, ops]) => <div key={k} className={(k === 'molestia' ? q[k] === 2 : q[k] === 0) ? 'ojo' : ''}><dt>{t.replace('Tienes', 'Tiene').replace('dormiste', 'durmió').replace('entrenaste', 'entrenó')}</dt><dd>{ops[q[k]].replace('Me duele', 'Le duele')}</dd></div>)}</dl>{q.nota && <blockquote>{q.nota}</blockquote>}{q.leido ? <p className="sa-listo"><Check size={18} strokeWidth={3} />Ya lo leíste. A {nombre} le aparece en su app.</p> : <button type="button" className="sa-lleno" onClick={() => leiCheckin(c.id)}>Marcar como leído</button>}</> : <p>{nombre} todavía no contesta el de esta semana. La app se lo recuerda.</p>}</section>
      <section><h3>Hábitos, últimos 14 días</h3><ul className="sa-habitos">{HABITOS.map(([k, t]) => { const n = dias.filter((d) => h[d]?.[k]).length; return <li key={k}><b>{t}</b><span>{n} de 14</span><div>{dias.map((d) => <i key={d} title={dice(d)} className={h[d]?.[k] ? 'si' : ''} />)}</div></li>; })}</ul></section>
      <section className="ancho"><h3>Qué tan pesadas siente sus sesiones</h3>{hechas.length ? <ul className="sa-sesiones">{hechas.slice(0, 6).map((x) => <li key={x.k}><b>{x.titulo}</b><span>{dice(x.k)}, {x.min} minutos</span><em>{NIVEL[x.nivel]}</em></li>)}</ul> : <p>Al terminar de entrenar, la app le pregunta qué tan pesada estuvo la sesión y aparece aquí.</p>}</section>
    </div>
  );
}
