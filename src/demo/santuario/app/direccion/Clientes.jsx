import { useRef, useState } from 'react';
import { AnimatePresence, motion as M } from 'framer-motion';
import { Check, FileText, PenLine, Plus, Receipt, Search, ShieldCheck, X } from 'lucide-react';
import { pesos } from '../../sucursales';
import { PRECIO } from '../datos';
import { clientesDe } from '../miApp';
import { horaDe, socios } from '../almacen';
import { cuando, ponCita } from '../agenda';
import { comoVa, conQue, debe, pausa, reactiva } from '../membresia';
import { dice, hoyK } from '../dia';
import { historialDe } from '../historial';
import { ESTADO_CARTA, edad, fichaDe, firmaCarta, firmaSocio, lugarDe, pendiente, pideCorregir, ponCoachDe, porValidar, valida } from '../registro';
import { coachesDe } from '../perfiles';
import { docCarta, docRecibo } from '../../papeles/docs';
import { VerPapel } from '../../papeles/Papel';
import Inscripcion from '../../inscripcion/Inscripcion';
import { Firma } from '../../inscripcion/Pasos';
import { mandaPapel } from '../enviados';
import { nom, planEn } from './comun';
import './ficha.css';

// CLIENTES: la lista con en qué va cada quien, su ficha completa, las inscripciones por validar y las visitas que se agendan en el sitio. Desde aquí también se inscribe a alguien, con los mismos pasos que en Recepción.
const FILTROS = [['todos', 'Todos'], ['deben', 'Con adeudo'], ['faltan', 'Sin asistir'], ['pausa', 'En pausa'], ['firma', 'Sin carta']];
const siglas = (n) => n.split(' ').slice(0, 2).map((x) => x[0]).join('');
const corto = (k) => `${dice(k, 'corto')} de ${k.slice(0, 4)}`;

const Dato = ({ t, children, mal }) => <div><dt>{t}</dt><dd className={mal ? 'mal' : ''}>{children}</dd></div>;
/** La ficha de un cliente. La usan Dirección y Recepción (`quien` = quién la está viendo). */
export function Ficha({ s, q, alCerrar, alCoach, alPagos, quien = 'Dirección', children }) {
  const [ve, setVe] = useState(null); const [firma, setFirma] = useState(null); const [todo, setTodo] = useState(false); const c = clientesDe(s).find((k) => k.id === q.id && k.coach); const e = s.entradas.find((x) => x.id === q.id); const m = s.membresias[q.id]; const v = comoVa(s, q.id); const f = fichaDe(s, q); const h = historialDe(s, q); const falta = pendiente(s, q.id); const adeudo = debe(s, q.id) ? m.debe || PRECIO[m.plan] : 0; const [tCarta, tono] = ESTADO_CARTA[f.carta.estado]; const suCoach = s.coachDe[q.id] || f.coach || ''; const cobros = s.cobros[q.de];
  const carta = () => docCarta({ nombre: q.nombre, de: q.de, plan: m.plan, nacimiento: f.nacimiento, tutor: f.carta.tutor, emergencia: f.emergencia, salud: f.salud, firma: f.carta.firma, k: f.carta.k || hoyK(), valido: f.carta.valido });
  const recibo = (p) => docRecibo({ folio: p.id.replace(/\D/g, '').slice(-6) || '1', nombre: q.nombre, de: q.de, k: p.k, hora: p.hora, concepto: p.que || `Mensualidad, ${m.plan}`, total: p.monto, forma: p.con, correo: f.correo });
  return (
    <M.aside className="sq-ficha sf" initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 50, opacity: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 36 }}>
      {ve && <VerPapel doc={ve.doc} alCerrar={() => setVe(null)} correo={f.correo} cel={f.cel} alMandar={(por) => mandaPapel(ve.id, por)}>{ve.carta && f.sol?.estado === 'revision' && <div><button type="button" onClick={() => { valida(f.sol.id, quien); setVe(null); }}><ShieldCheck size={18} />Validar la carta</button><button type="button" className="claro" onClick={() => { pideCorregir(f.sol.id, 'Revisa tus datos y vuelve a firmar.'); setVe(null); }}>Pedir que la corrija</button></div>}</VerPapel>}
      {alCerrar && <button type="button" className="sq-x" aria-label="Cerrar" onClick={alCerrar}><X size={20} /></button>}
      <header><i>{siglas(q.nombre)}</i><div><h2>{q.nombre}</h2><p>{planEn(m.plan, q.de)}</p></div></header>
      <div className={`sq-hoy ${falta ? 'mal' : v.tono}`}><b>{falta ? falta.t : adeudo ? `Debe ${pesos(adeudo)}` : m.estado === 'pausa' ? 'Plan en pausa' : m.estado === 'termina' ? 'Plan activo, ya no se renueva' : 'Plan activo, al corriente'}</b>{falta?.que === 'revision' ? <button type="button" onClick={() => setVe({ doc: carta(), carta: true, id: `carta-${q.id}` })}>Revisar</button> : adeudo ? alPagos && <button type="button" onClick={alPagos}>Cobrar</button> : m.estado === 'pausa' ? <button type="button" onClick={() => reactiva(q.id)}>Reactivar</button> : !falta && <button type="button" onClick={() => pausa(q.id)}>Pausar</button>}</div>
      {children}
      <h3>Plan y pagos</h3>
      <dl><Dato t="Plan">{m.plan}</Dato><Dato t="Estado" mal={!!falta || adeudo > 0}>{falta ? falta.t : adeudo ? v.t : v.tono === 'bien' ? 'Activo' : v.t}</Dato><Dato t="Inicio del plan">{corto(f.desde)}</Dato><Dato t="Día de pago">{m.estado === 'porpagar' ? 'Al hacer su primer pago' : `El ${f.dia} de cada mes`}</Dato><Dato t="Próximo pago">{m.estado === 'pausa' ? 'En pausa' : m.estado === 'termina' ? 'No se renueva' : corto(m.proximo)}</Dato><Dato t="Mensualidad">{pesos(PRECIO[m.plan])}</Dato><Dato t="Forma de pago">{m.auto && m.tarjeta ? `Cobro automático, ${conQue(m.tarjeta)}` : 'En recepción'}</Dato><Dato t="Adeudo" mal={adeudo > 0}>{adeudo ? pesos(adeudo) : 'Sin adeudo'}</Dato><Dato t="Inscripción">{f.inscripcion ? `${pesos(f.inscripcion.monto)}, pagada el ${corto(f.inscripcion.k)}` : m.estado === 'porpagar' && cobros.inscripcion ? 'Por pagar' : `${lugarDe(q.de)} no la cobra`}</Dato><Dato t="Anualidad">{f.anualidad ? `${pesos(f.anualidad.monto)}, vence el ${corto(f.anualidad.k)}` : 'No se cobra'}</Dato></dl>
      <h3>Carta responsiva</h3>
      <div className={`sf-carta ${tono}`}><FileText size={22} /><p><b>{tCarta}</b><span>{f.carta.estado === 'validada' ? `Firmada el ${corto(f.carta.k)}` : f.carta.estado === 'revision' ? 'Firmada. Falta que alguien la valide' : 'Sin ella no puede entrar'}</span></p>{f.carta.firma ? <button type="button" onClick={() => setVe({ doc: carta(), carta: true, id: `carta-${q.id}` })}>{f.carta.estado === 'revision' ? 'Revisar' : 'Ver PDF'}</button> : <button type="button" onClick={() => setFirma({ t: null })}><PenLine size={17} />Firmar</button>}</div>
      {firma && <div className="sf-firma claro pa-suelta"><Firma nombre={q.nombre} valor={null} alCambiar={(t) => setFirma({ t })} /><div className="sq-junto"><button type="button" className="sd-boton" disabled={!firma.t} onClick={() => { if (f.sol) { firmaCarta(f.sol.id, firma.t); valida(f.sol.id, quien); } else firmaSocio(q, firma.t, quien); setFirma(null); }}>Guardar y validar</button><button type="button" className="sq-liga" onClick={() => setFirma(null)}>Cancelar</button></div></div>}
      <h3>Datos y contacto</h3>
      <dl><Dato t="Edad">{edad(f.nacimiento)} años</Dato><Dato t="Correo">{f.correo}</Dato><Dato t="WhatsApp">{f.cel}</Dato><Dato t="Emergencia">{f.emergencia.nombre}, {f.emergencia.cel}</Dato><Dato t="Salud">{f.salud || 'Sin indicaciones'}</Dato>{c && <Dato t="Objetivo">{c.meta}</Dato>}</dl>
      <h3>Coach</h3><label className="sf-coach"><select value={suCoach} onChange={(x) => ponCoachDe(q.id, x.target.value)} aria-label="Coach asignado"><option value="">Sin coach asignado</option>{coachesDe(s, q.de).map((x) => <option key={x.id} value={x.id}>{x.nombre}</option>)}</select></label>{c && alCoach && <button type="button" className="sd-boton claro" onClick={() => alCoach(c.coach, c.id)}>Ver su programa</button>}
      <h3>Asistencia</h3><p className="sf-nota">{e ? (e.sale === null ? `Está adentro desde las ${horaDe(e.min)} ` : `Hoy salió a las ${horaDe(e.sale)} `) : ''}{h.tope ? `Esta semana usó ${h.semana} de ${h.tope} clases.` : `Esta semana vino ${h.semana} ${h.semana === 1 ? 'vez' : 'veces'}.`} {h.treinta} en los últimos 30 días.{q.falta >= 10 ? ` No viene desde hace ${q.falta} días.` : ''}</p>
      <ul className="sf-historial">{h.lista.slice(0, todo ? 30 : 4).map((x) => <li key={x.k}><b>{x.k === hoyK() ? 'Hoy' : dice(x.k).replace(/ de .*/, (y) => y.slice(0, 7))}</b><span>{x.que}</span><em>{x.entra}{x.sale ? ` a ${x.sale}` : ''}</em></li>)}{!h.lista.length && <li className="nada">Todavía no registra entradas.</li>}</ul>{h.lista.length > 4 && <button type="button" className="sq-liga" onClick={() => setTodo(!todo)}>{todo ? 'Ver menos' : `Ver las ${h.lista.length} entradas`}</button>}
      <h3>Historial de pagos</h3><ul className="sf-pagos">{m.historial.slice(0, todo ? 12 : 6).map((p) => <li key={p.id}><b>{corto(p.k)}</b><span>{p.que || 'Mensualidad'}. {p.con}</span><em className={p.estado === 'rechazado' ? 'mal' : ''}>{p.estado === 'rechazado' ? 'Rechazado' : pesos(p.monto)}</em>{p.estado === 'rechazado' ? <i /> : <button type="button" aria-label={`Comprobante del ${corto(p.k)}`} onClick={() => setVe({ doc: recibo(p), id: p.id })}><Receipt size={18} />{s.enviados[p.id] ? 'Enviado' : 'Enviar'}</button>}</li>)}{!m.historial.length && <li className="nada">Todavía no tiene pagos.</li>}</ul>
    </M.aside>
  );
}

/** La inscripción en una ventana, para Dirección y Recepción. */
export function VentanaAlta({ arranca, origen, alCerrar, alListo }) { const caja = useRef(null); const abre = (x) => { caja.current = x; if (x && !x.open) x.showModal(); }; return <dialog ref={abre} className="pa-ventana claro" aria-label="Inscribir a un cliente" onClose={alCerrar}><Inscripcion arranca={arranca} origen={origen} alCerrar={() => caja.current.close()} alListo={alListo} /></dialog>; }

export default function Clientes({ s, de, filtro = 'todos', alCoach, ir }) {
  const [busca, setBusca] = useState(''); const [ve, setVe] = useState(() => (FILTROS.some(([k]) => k === filtro) ? null : filtro)); const [solo, setSolo] = useState(() => (FILTROS.some(([k]) => k === filtro) ? filtro : 'todos')); const [nuevo, setNuevo] = useState(null); const n = busca.trim().toLowerCase(); const mias = de === 'todas' ? ['elite', 'santuario', 'cancun'] : [de]; const todos = [...s.nuevos].reverse().concat(socios(s).filter((q) => !q.nuevo)).filter((q) => mias.includes(q.de));
  const pasa = { todos: () => true, deben: (q) => debe(s, q.id), faltan: (q) => q.falta >= 10, pausa: (q) => ['pausa', 'termina'].includes(s.membresias[q.id].estado), firma: (q) => !s.responsivas[q.id] }; const lista = todos.filter((q) => pasa[solo](q) && q.nombre.toLowerCase().includes(n)); const abierto = todos.find((q) => q.id === ve); const suyas = s.citas.filter((v) => mias.includes(v.de)); const PASOS = [['agendada', 'Agendó'], ['vino', 'Asistió'], ['quedó', 'Se inscribió']]; const revisar = porValidar(s, mias);
  return (
    <div className={`sq-dos ${abierto ? 'con' : 'fijo'}`}>
      {nuevo && <VentanaAlta arranca={nuevo} origen="direccion" alCerrar={() => setNuevo(null)} alListo={(id) => { setNuevo(null); setVe(id); }} />}
      <section className="sd-lista"><header className="sq-alto"><h2>Clientes{de === 'todas' ? '' : ` de ${nom(de)}`}</h2><button type="button" className="sd-boton" onClick={() => setNuevo({ de: de === 'todas' ? 'elite' : de })}><Plus size={18} />Inscribir</button></header><label><Search size={19} /><input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por nombre" aria-label="Buscar por nombre" /></label>
        <div className="sd-ops">{FILTROS.map(([k, t]) => { const c = todos.filter(pasa[k]).length; return <button key={k} type="button" aria-pressed={solo === k} onClick={() => setSolo(k)}>{t}{k !== 'todos' && ` ${c}`}</button>; })}</div>
        <ul>{lista.map((q) => { const v = comoVa(s, q.id); const f = pendiente(s, q.id); return <li key={q.id}><button type="button" aria-pressed={ve === q.id} onClick={() => setVe(ve === q.id ? null : q.id)}><b>{q.nombre}</b><span>{planEn(s.membresias[q.id].plan, q.de)}{q.falta >= 10 ? `. No viene desde hace ${q.falta} días` : ''}</span><em className={f ? 'mal' : v.tono}>{f ? (f.que === 'revision' ? 'Carta por validar' : f.que === 'pago' ? 'Falta su primer pago' : 'Falta su carta') : v.t}</em></button></li>; })}{!lista.length && <li className="nada">{n ? 'No hay clientes con ese nombre.' : 'No hay clientes en esta lista.'}</li>}</ul></section>
      <AnimatePresence mode="popLayout" initial={false}>{abierto ? <Ficha key={ve} s={s} q={abierto} alCerrar={() => setVe(null)} alCoach={alCoach} alPagos={() => ir('pagos')} /> : (
        <M.div key="visitas" className="sf-lado" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <section className="sd-visitas"><h2>Inscripciones por validar</h2><p>Quien se inscribe en el sitio, en la app o en recepción firma su carta responsiva. Al validarla, su pase empieza a abrir la entrada.</p><ul>{revisar.map((x) => <li key={x.id}><b>{x.nombre}</b><span>{planEn(x.plan, x.de)}. Se inscribió en {x.origen === 'sitio' ? 'el sitio' : x.origen === 'app' ? 'la app' : x.origen === 'recepcion' ? 'recepción' : 'Dirección'}, {x.k === hoyK() ? 'hoy' : `el ${dice(x.k).toLowerCase()}`} a las {x.hora}</span><div><button type="button" onClick={() => setVe(x.socio)}>Revisar su ficha</button><button type="button" aria-pressed onClick={() => valida(x.id)}><Check size={16} strokeWidth={3} /> Validar</button></div></li>)}{!revisar.length && <li className="nada">No hay inscripciones pendientes.</li>}</ul></section>
          <section className="sd-visitas"><h2>Visitas agendadas en el sitio</h2><p>Cada persona queda aquí desde que agenda hasta que se inscribe.</p>
            <ul>{suyas.map((v) => <li key={v.id}><b>{v.nombre}</b><span>{v.que} en {nom(v.de)}. {cuando(v)}{v.monto ? `${cuando(v).endsWith('.') ? '' : '.'} ${v.pago ? `Pagó ${pesos(v.monto)}` : `Paga ${pesos(v.monto)} al llegar`}` : ''}{v.plan ? `. Le interesa ${v.plan}` : ''}</span><div>{PASOS.map(([k, t]) => <button key={t} type="button" aria-pressed={v.estado === k} onClick={() => (k === 'quedó' && v.estado !== k ? setNuevo({ de: v.de, plan: v.plan, nombre: v.nombre, correo: v.correo, cel: v.cel, cita: v.id }) : ponCita(v.id, k))}>{t}</button>)}</div></li>)}{!suyas.length && <li className="nada">Todavía no hay visitas. Agenda una en el sitio y aparece aquí.</li>}</ul></section></M.div>
      )}</AnimatePresence>
    </div>
  );
}
