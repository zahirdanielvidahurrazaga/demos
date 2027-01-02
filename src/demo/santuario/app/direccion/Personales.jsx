import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { cumple, pulso, sesion } from '../cuentas';
import { clientesDe } from '../miApp';
import { faltan } from '../membresia';
import { FichaAparte } from './piezas';

// ENTRENAMIENTO PERSONAL, para Dirección: cada cliente con su coach, en qué etapa del programa va, cuánto de su rutina completó y si espera algo. Se toca y abre su seguimiento, como lo ve el coach.
// Cada dato lleva su nombre completo (Zahir, 1-ene: «por sí solos no dicen mucho»).
const URGE = ['vivo', 'mal', 'mal', 'ojo', '', '', ''];
function explica(s, c, p, dia) {
  const x = sesion(s, c.id, dia); const q = s.checkin[c.id]; if (p.nuevo) return c.coach ? 'Se acaba de inscribir y espera su evaluación' : 'Se acaba de inscribir y falta asignarle coach';
  return p.orden === 0 ? `Está entrenando ahora: lleva ${x.van} de ${x.total} series` : p.orden === 1 ? 'Le escribió a su coach y espera respuesta' : p.orden === 2 ? 'No ha asistido esta semana' : p.orden === 3 ? (q && !q.leido ? (q.molestia === 2 ? 'Reportó una molestia y su coach no la ha revisado' : 'Envió su reporte semanal y falta revisarlo') : `Su plan vence en ${faltan(s.membresias[c.id].proximo)} días y paga en recepción`) : p.orden === 4 ? `Hoy le toca ${x.titulo.toLowerCase()}` : p.orden === 5 ? 'Completó la rutina de hoy' : 'Hoy es su día de descanso';
}
export default function Personales({ s, dia, alCoach }) {
  const [ficha, setFicha] = useState(null); const lista = clientesDe(s).map((c) => ({ c, p: pulso(s, c, dia), va: cumple(s, c.id, dia), f: [s.fases[c.id].nombre, s.fases[c.id].va, s.fases[c.id].de] })).sort((a, b) => a.p.orden - b.p.orden); const urgen = lista.filter((x) => x.p.orden > 0 && x.p.orden < 4).length; const con = lista.filter((x) => x.va !== null); const todos = con.length ? Math.round(con.reduce((n, x) => n + x.va, 0) / con.length) : null;
  return (
    <section className="sd-personal">{ficha && <FichaAparte key={ficha} s={s} id={ficha} alCerrar={() => setFicha(null)} />}<header><div><h2>Clientes de entrenamiento personal en Elite</h2><p>{lista.length} clientes. {urgen ? `${urgen} necesitan atención de su coach; aparecen primero.` : 'Todos van al día.'} Toca a alguien para ver su seguimiento completo.</p></div>{todos !== null && <dl><dt>Promedio de rutina completada esta semana</dt><dd>{todos}%</dd></dl>}</header>
      <ul>{lista.map(({ c, p, va, f }) => { const e = s.equipo.find((x) => x.id === c.coach); return <li key={c.id}><button type="button" onClick={() => (c.coach ? alCoach(c.coach, c.id) : setFicha(c.id))}><span className="sd-quien"><b>{c.nombre}</b><small>Coach: {e?.nombre || 'sin asignar'}</small></span><ArrowRight size={19} /><span className={`sd-pulso ${URGE[p.orden] || ''}`}>{explica(s, c, p, dia)}</span><span className="sd-dato"><small>Rutina completada esta semana</small><em>{va === null ? 'Aún sin sesiones' : `${va}%`}</em><u><u style={{ transform: `scaleX(${(va ?? 0) / 100})` }} /></u></span><span className="sd-dato"><small>Etapa del programa: {f[0].toLowerCase()}</small><em>Semana {f[1]} de {f[2]}</em><u><u style={{ transform: `scaleX(${f[1] / f[2]})` }} /></u></span></button></li>; })}</ul>
    </section>
  );
}
