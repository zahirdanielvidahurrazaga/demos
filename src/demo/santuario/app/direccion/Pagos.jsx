import { useState } from 'react';
import { Check, Copy, RefreshCw, Trash2 } from 'lucide-react';
import { pesos } from '../../sucursales';
import { FORMAS, PRECIO } from '../datos';
import { cobra, quitaPago, socios } from '../almacen';
import { INTENTOS, atraso, cobroSolo, conQue, debe, faltan, porCobrar, rechazados } from '../membresia';
import { dice, hoyK, masDias } from '../dia';
import { nom, planEn } from './comun';

// PAGOS. Los meses se cobran solos a la tarjeta de cada quien; aquí se ve lo que viene, lo que rechazó el banco y quién paga en recepción. Es de prueba: no se le cobra a nadie.
const liga = (q, m) => `Hola, ${q.nombre.split(' ')[0]}. Tu banco no aceptó el pago de tu mes en ${nom(q.de)} (${pesos(PRECIO[m.plan])}). Entra a la app, a Perfil y luego a Forma de pago, para poner otra tarjeta. Gracias.`;
const vencido = (q, m, n) => `Hola, ${q.nombre.split(' ')[0]}. Tu plan de ${m.plan.toLowerCase()} venció hace ${n} días. Son ${pesos(PRECIO[m.plan])}. Puedes pagarlo en la app o en recepción. Gracias.`;
function Copia({ texto, id, cual, setCual }) { const ya = cual === id; return <button type="button" className="claro" onClick={() => { navigator.clipboard?.writeText(texto).catch(() => {}); setCual(id); }}>{ya ? <Check size={16} /> : <Copy size={16} />}{ya ? 'Mensaje copiado' : 'Copiar mensaje'}</button>; }

export default function Pagos({ s, de }) {
  const [abre, setAbre] = useState(null); const [copio, setCopio] = useState(null); const mio = ({ q }) => de === 'todas' || q.de === de; const vienen = porCobrar(s, 14).filter(mio); const mal = rechazados(s).filter(mio); const todos = socios(s).map((q) => ({ q, m: s.membresias[q.id] })).filter(mio); const caja = todos.filter(({ m }) => m.estado === 'activa' && !(m.auto && m.tarjeta) && faltan(m.proximo) <= 7).sort((a, b) => (a.m.proximo < b.m.proximo ? -1 : 1)); const solos = todos.filter(({ m }) => m.auto && m.tarjeta).length;
  const semana = vienen.filter(({ m }) => faltan(m.proximo) <= 7).reduce((n, { m }) => n + PRECIO[m.cambio || m.plan], 0); const mes = hoyK().slice(0, 7); const cobrados = todos.flatMap((x) => x.m.historial).filter((h) => h.k.startsWith(mes) && h.estado === 'pagado' && h.solo); const quien = Object.fromEntries(socios(s).map((q) => [q.id, q]));
  const hechos = Object.entries(s.pagos).map(([id, p]) => ({ id, ...p, q: p.q || quien[id] || { nombre: s.entradas.find((e) => e.id === id)?.visita?.nombre || 'Visita', de: s.entradas.find((e) => e.id === id)?.visita?.de || 'santuario' } })).filter((p) => p.k === hoyK() && mio(p)); const total = hechos.reduce((n, p) => n + p.monto, 0);
  const formas = (id, monto) => FORMAS.map((f) => <button key={f} type="button" onClick={() => { cobra(id, monto, f, 'dirección'); setAbre(null); }}>{f}</button>);
  return (
    <>
      <section className="sd-alto sg-alto"><div><p>Se cobran solos</p><strong>{Math.round((solos / todos.length) * 100)}%</strong><span>{solos} de {todos.length} clientes de ejemplo tienen su tarjeta guardada</span></div><div><p>Próximos 7 días</p><strong>{pesos(semana)}</strong><span>Entran sin que nadie haga nada</span></div><div><p>Rechazados</p><strong>{mal.length}</strong><span>{mal.length ? `${pesos(mal.reduce((n, { m }) => n + PRECIO[m.plan], 0))} por recuperar` : `${cobrados.length} cobros pasaron este mes`}</span></div></section>
      <div className="sg-izq">
        {mal.length > 0 && <section className="sd-cobros"><h2>Los rechazó el banco</h2><ul>{mal.map(({ q, m }) => <li key={q.id}><b>{q.nombre}</b><span>{planEn(m.plan, q.de)}. {conQue(m.tarjeta)}. Intento {m.intento} de {INTENTOS}; el siguiente es el {dice(m.otraVez < hoyK() ? masDias(hoyK(), 1) : m.otraVez, 'corto')}</span><em>{pesos(PRECIO[m.plan])}</em><div>{abre === q.id ? formas(q.id, PRECIO[m.plan]) : <><button type="button" onClick={() => cobroSolo(q.id, true)}><RefreshCw size={16} />Intentar ahorita</button><Copia id={q.id} texto={liga(q, m)} cual={copio} setCual={setCopio} /><button type="button" className="claro" onClick={() => setAbre(q.id)}>Pagó en recepción</button></>}</div>{copio === q.id && <p>{liga(q, m)}</p>}</li>)}</ul></section>}
        <section className="sd-cobros"><h2>Pagan en recepción</h2><ul>{caja.map(({ q, m }) => { const n = atraso(s, q.id); return <li key={q.id}><b>{q.nombre}</b><span>{planEn(m.plan, q.de)}. {debe(s, q.id) ? `Venció hace ${n} ${n === 1 ? 'día' : 'días'}` : `Vence el ${dice(m.proximo).toLowerCase()}`}</span><em>{pesos(PRECIO[m.plan])}</em><div>{abre === q.id ? formas(q.id, PRECIO[m.plan]) : <button type="button" onClick={() => setAbre(q.id)}>Registrar pago</button>}{debe(s, q.id) && abre !== q.id && <Copia id={q.id} texto={vencido(q, m, n)} cual={copio} setCual={setCopio} />}</div>{copio === q.id && <p>{vencido(q, m, n)}</p>}</li>; })}{!caja.length && <li className="nada">Nadie tiene que pagar en recepción esta semana.</li>}</ul></section>
        <section className="sg-vienen"><h2>Cobros automáticos que vienen</h2><ul>{vienen.map(({ q, m }) => <li key={q.id}><time>{faltan(m.proximo) === 0 ? 'Hoy' : dice(m.proximo, 'corto')}</time><b>{q.nombre}</b><span>{planEn(m.cambio || m.plan, q.de)}</span><em>{pesos(PRECIO[m.cambio || m.plan])}</em></li>)}{!vienen.length && <li className="nada">Ninguno en los próximos 14 días.</li>}</ul></section>
      </div>
      <section className="sd-corte"><h2>Corte de hoy</h2><strong>{pesos(total)}</strong><dl>{FORMAS.map((f) => <div key={f}><dt>{f}</dt><dd>{pesos(hechos.filter((p) => p.forma === f).reduce((n, p) => n + p.monto, 0))}</dd></div>)}</dl><ul>{hechos.map((p) => <li key={p.id}><b>{p.q.nombre}</b><span>{pesos(p.monto)}, {p.forma.toLowerCase()}. Registró {p.de}, {p.hora}</span><button type="button" aria-label={`Quitar el pago de ${p.q.nombre}`} onClick={() => quitaPago(p.id)}><Trash2 size={16} /></button></li>)}{!hechos.length && <li className="nada">Los pagos de recepción, de la app y los automáticos salen en este corte.</li>}</ul></section>
    </>
  );
}
