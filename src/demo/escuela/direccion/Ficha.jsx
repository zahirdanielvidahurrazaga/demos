import { useState } from 'react';
import { Ban, FileText, IdCard, MessageCircle, Phone, Plus, X } from 'lucide-react';
import { CAMPOS, CANALES, ESTADOS_CRED, MESES, NIVELES, PERIODOS, adulto, alumno, canalDe, completo, credencial, cuotaDe, deClave, dia, diasDeClase, edadHoy, editarAlumno, evaluacion, fechaCorta, grado, hermanosDe, historial, hora, iniciales, nombreMes, nuevoId, pagoDe, peso, ponerCanal, ponerEval, promedio, cambiar, titular } from '../datos';
import { decir, whats } from '../util';
import { Interruptor, Opciones, Ventana } from '../comun';
import { Amigo, Retrato } from '../marca';
import Imprenta from '../imprenta';
import Constancia from './Constancia';

const DIAS = diasDeClase(40);
const PESTANAS = [{ id: 'datos', nombre: 'Datos' }, { id: 'recoge', nombre: 'Quién recoge' }, { id: 'asistencia', nombre: 'Asistencia' }, { id: 'evaluacion', nombre: 'Evaluación' }, { id: 'pagos', nombre: 'Pagos' }];

// A quién no se le entrega. Que mamá o papá no puedan recoger no lo decide la escuela: se anota con el papel del juzgado a la vista.
function NoEntregar({ e, a }) {
  const [abre, setAbre] = useState(false); const [f, setF] = useState({ nombre: '', parentesco: 'Papá', papel: false }); const no = a.no || [];
  const pon = (ev) => { ev.preventDefault(); const n = f.nombre.trim(); if (!n || !f.papel) return; const id = nuevoId('n'); cambiar((x) => ({ ...x, adultos: { ...x.adultos, [id]: { nombre: n, corto: n.split(' ')[0], parentesco: f.parentesco, tel: '', foto: '' } } })); editarAlumno(a.id, { no: [...no, { id, nota: 'Hay una orden del juzgado en su expediente.' }], recogen: a.recogen.filter((i) => adulto(e, i)?.nombre !== n) }); setAbre(false); setF({ nombre: '', parentesco: 'Papá', papel: false }); decir(`En la puerta ya sale que no se le entrega a ${n.split(' ')[0]}.`); };
  return (
    <div className="cc-rec-no">
      {no.map((n) => { const x = adulto(e, n.id); return <p key={n.id}><Ban size={19} /><span><b>No entregar a {x.nombre}</b>{x.parentesco}. {n.nota}</span><button type="button" className="cc-redondo" aria-label={`Quitar a ${x.nombre} de la lista de no entregar`} onClick={() => { editarAlumno(a.id, { no: no.filter((y) => y.id !== n.id) }); decir(`Se quitó el aviso de ${x.corto || x.nombre}.`, { texto: 'Deshacer', hacer: () => editarAlumno(a.id, { no }) }); }}><X size={18} /></button></p>; })}
      {abre ? (
        <form className="cc-pila cc-rec-nuevo" onSubmit={pon}>
          <label className="cc-campo">¿A quién no se le entrega?<input data-foco autoFocus value={f.nombre} onChange={(ev) => setF({ ...f, nombre: ev.target.value })} placeholder="Nombre completo" /></label>
          <label className="cc-campo">Parentesco<select value={f.parentesco} onChange={(ev) => setF({ ...f, parentesco: ev.target.value })}>{['Papá', 'Mamá', 'Tío', 'Tía', 'Abuelo', 'Abuela', 'Otro'].map((x) => <option key={x}>{x}</option>)}</select></label>
          <Interruptor prendido={f.papel} alCambiar={(x) => setF({ ...f, papel: x })} nota="Sin ese papel no se puede negar la entrega a mamá o papá.">Ya vi el papel del juzgado</Interruptor>
          <div className="cc-fila"><button type="submit" className="cc-boton chico" disabled={!f.nombre.trim() || !f.papel}>Guardar</button><button type="button" className="cc-enlace" onClick={() => setAbre(false)}>Cancelar</button></div>
        </form>
      ) : <button type="button" className="cc-enlace" onClick={() => setAbre(true)}>Agregar a quien no se le debe entregar</button>}
    </div>
  );
}

function Recoge({ e, a }) {
  const [abre, setAbre] = useState(false); const [f, setF] = useState({ nombre: '', parentesco: 'Tía', tel: '' });
  const quita = (id) => { const q = adulto(e, id); editarAlumno(a.id, { recogen: a.recogen.filter((x) => x !== id) }); decir(`${q.corto || q.nombre.split(' ')[0]} ya no puede recoger a ${a.nombre}.`, { texto: 'Deshacer', hacer: () => editarAlumno(a.id, { recogen: a.recogen }) }); };
  const pon = (ev) => { ev.preventDefault(); if (!f.nombre.trim()) return; const id = nuevoId('q'); cambiar((x) => ({ ...x, adultos: { ...x.adultos, [id]: { nombre: f.nombre.trim(), corto: f.nombre.trim().split(' ')[0], parentesco: f.parentesco, tel: f.tel, foto: '' } } })); editarAlumno(a.id, { recogen: [...a.recogen, id] }); setAbre(false); setF({ nombre: '', parentesco: 'Tía', tel: '' }); decir(`${f.nombre.trim().split(' ')[0]} ya puede recoger a ${a.nombre}.`); };
  return (
    <>
      <ul className="cc-rec">
        {a.recogen.map((id) => { const x = adulto(e, id); if (!x) return null; return (
          <li key={id}><span className="cc-rec-foto">{x.foto ? <Retrato a={x} chico alt="" /> : <b>{iniciales(x.nombre)}</b>}</span><p><b>{x.nombre}</b>{x.parentesco}{id === a.tutor ? ', responsable' : ''}<br />{x.tel}</p>
            <a className="cc-redondo" href={whats(x.tel, `Hola ${x.nombre.split(' ')[0]}, te escribimos de la escuela Cri Cri sobre ${a.nombre}.`)} target="_blank" rel="noreferrer" aria-label={`WhatsApp a ${x.nombre}`}><MessageCircle size={18} /></a>{id !== a.tutor && <button type="button" className="cc-redondo" onClick={() => quita(id)} aria-label={`Quitar a ${x.nombre}`}><X size={18} /></button>}</li>
        ); })}
      </ul>
      {e.pases.filter((p) => p.alumnos.includes(a.id)).map((p) => <p key={p.id} className="cc-rec-pase"><b>{p.nombre}</b> trae un pase para hoy{p.usado ? ', ya usado' : ''}.</p>)}
      <Interruptor prendido={!!a.solo} alCambiar={(x) => { editarAlumno(a.id, { solo: x }); decir(x ? `${a.nombre} puede salir por su cuenta.` : `${a.nombre} ya no sale por su cuenta.`); }} nota="Solo 6° y con permiso firmado.">Puede irse por su cuenta</Interruptor>
      {abre ? (
        <form className="cc-pila cc-rec-nuevo" onSubmit={pon}>
          <label className="cc-campo">Nombre completo<input data-foco value={f.nombre} onChange={(ev) => setF({ ...f, nombre: ev.target.value })} autoFocus /></label>
          <div className="cc-dos"><label className="cc-campo">Parentesco<select value={f.parentesco} onChange={(ev) => setF({ ...f, parentesco: ev.target.value })}>{['Tía', 'Tío', 'Abuela', 'Abuelo', 'Hermana', 'Hermano', 'Nana', 'Amistad de la familia'].map((x) => <option key={x}>{x}</option>)}</select></label><label className="cc-campo">Teléfono<input inputMode="tel" value={f.tel} onChange={(ev) => setF({ ...f, tel: ev.target.value })} /></label></div>
          <div className="cc-fila"><button type="submit" className="cc-boton chico" disabled={!f.nombre.trim()}>Autorizar</button><button type="button" className="cc-enlace" onClick={() => setAbre(false)}>Cancelar</button></div>
        </form>
      ) : <button type="button" className="cc-boton claro ancho" onClick={() => setAbre(true)}><Plus size={18} /> Autorizar a alguien más</button>}
      <NoEntregar e={e} a={a} />
    </>
  );
}

function Asistencia({ a, d }) {
  const h = a.alta ? [] : historial(a, DIAS); const c = h.reduce((x, y) => ({ ...x, [y.v]: (x[y.v] || 0) + 1 }), {}); const meses = h.reduce((l, x) => { const m = x.k.slice(0, 7); const u = l[l.length - 1]; if (u?.m === m) u.d.push(x); else l.push({ m, d: [x] }); return l; }, []);
  return (
    <>
      <p className="cc-fi-hoy">{d.falta || d.aviso ? `Hoy no viene${d.motivo ? `: ${d.motivo.toLowerCase()}` : ', sin aviso'}.` : d.salio !== null ? `Hoy entró ${hora(d.entro)} y salió ${hora(d.salio)}.` : d.entro !== null ? `Hoy entró ${hora(d.entro)}${d.tarde ? ', con retardo' : ''}.` : 'Hoy todavía no llega.'}</p>
      {a.alta ? <p className="cc-vacio">Es de nuevo ingreso: su historial empieza hoy.</p> : (
        <><div className="cc-fi-cifras"><p><b>{Math.round((((c.A || 0) + (c.R || 0)) / h.length) * 100)} %</b>asistencia</p><p><b>{c.R || 0}</b>{c.R === 1 ? 'retardo' : 'retardos'}</p><p><b>{c.F || 0}</b>sin avisar</p><p><b>{c.J || 0}</b>justificadas</p></div>
          {meses.map((m) => <div key={m.m} className="cc-fi-mes"><span>{deClave(`${m.m}-01`).toLocaleDateString('es-MX', { month: 'long' })}</span><p>{m.d.map((x) => <i key={x.k} className={x.v} title={`${fechaCorta(deClave(x.k))}: ${{ A: 'vino', R: 'retardo', F: 'falta', J: 'falta justificada' }[x.v]}`}>{Number(x.k.slice(8))}</i>)}</p></div>)}</>
      )}
    </>
  );
}

function Evaluacion({ e, a }) {
  const kinder = grado(a.grado).nivel === 'kinder';
  if (a.alta) return <p className="cc-vacio">Sus primeras notas llegan en marzo.</p>;
  if (kinder) return <ul className="cc-fi-notas">{CAMPOS.map((c) => <li key={c.id}><b>{c.nombre}</b><p>{evaluacion(e, a, c.id)}</p></li>)}</ul>;
  return (
    <table className="cc-fi-tabla"><thead><tr><th>Campo formativo</th>{PERIODOS.map((p) => <th key={p}>{p}</th>)}</tr></thead>
      <tbody>{CAMPOS.map((c) => <tr key={c.id}><th scope="row">{c.nombre}</th>{PERIODOS.map((p, i) => <td key={p}>{i < 2 ? <input inputMode="numeric" maxLength={2} value={evaluacion(e, a, c.id, i)} aria-label={`${c.nombre}, ${p}`} onChange={(ev) => { const v = ev.target.value.replace(/\D/g, ''); ponerEval(a.id, c.id, i, v === '' ? '' : Math.min(10, Number(v))); }} /> : '·'}</td>)}</tr>)}</tbody>
      <tfoot><tr><th scope="row">Promedio</th>{PERIODOS.map((p, i) => <td key={p}>{promedio(e, a, i) ? promedio(e, a, i).toFixed(1) : '·'}</td>)}</tr></tfoot></table>
  );
}

const Pagos = ({ e, a }) => <ul className="cc-fi-pagos">{[...MESES].reverse().map((m) => { const p = pagoDe(e, a, m); return <li key={m.join('-')} className={p ? '' : 'debe'}><b>{nombreMes(m, true)}</b><span>{p ? `${p.forma}, día ${p.dia}` : a.alta ? 'Por cobrar' : 'Pendiente'}</span><em>{peso(cuotaDe(e, a))}</em></li>; })}</ul>;

export default function Ficha({ e, id, min, alCerrar, alCredencial, alAbrir }) {
  const a = alumno(e, id); const [ve, setVe] = useState('datos'); const [papel, setPapel] = useState(false); const g = grado(a.grado); const d = dia(e, a, min); const cred = credencial(e, a); const h = hermanosDe(e, a).filter((x) => x.id !== a.id); const t = adulto(e, a.tutor);
  const edita = (k) => (ev) => editarAlumno(a.id, { [k]: ev.target.value });
  return (
    <Ventana titulo={completo(a)} alCerrar={alCerrar} ancho={600} lado className="cc-ficha" cabeza={
      <header className="cc-fi-cab" style={{ '--p': g.suave, '--s': g.tinta }}>
        <Amigo de={g.animal} className={`cc-fi-animal ${g.animal}`} />
        <Retrato a={a} className="cc-fi-foto" alt="" />
        <div><h2 className={a.nombre.split(' ').some((x) => x.length > 9) ? 'largo' : undefined}>{a.nombre}</h2><p>{a.apellidos}</p><p><b>{g.nombre}</b>, {titular(g.id)?.corto}</p></div>
      </header>
    }>
      <div className="cc-fi-acc">
        <button type="button" className="cc-boton chico" onClick={() => alCredencial(a.id)}><IdCard size={18} /> Credencial</button>
        <button type="button" className="cc-boton claro chico" onClick={() => setPapel(true)} disabled={papel}><FileText size={17} /> Constancia</button>
        <a className="cc-boton claro chico" href={`tel:${t?.tel?.replace(/\s/g, '')}`}><Phone size={17} /> {t?.corto || t?.nombre.split(' ')[0]}</a>
      </div>
      <Opciones nombre="Secciones de la ficha" valor={ve} alCambiar={setVe} opciones={PESTANAS} className="cc-fi-pest" />
      <div className="cc-fi-cuerpo" key={ve}>
        {ve === 'datos' && (
          <>
            <dl className="cc-fi-datos"><div><dt>Matrícula</dt><dd className="cc-mono">{a.matricula}</dd></div><div><dt>Nació</dt><dd>{fechaCorta(deClave(a.nacimiento))} de {a.nacimiento.slice(0, 4)}, {`${edadHoy(a.nacimiento)}\u00a0años`}</dd></div><div><dt>Nivel</dt><dd>{NIVELES[g.nivel]}</dd></div><div><dt>Credencial</dt><dd><i style={{ background: ESTADOS_CRED[cred.estado].color }} />{ESTADOS_CRED[cred.estado].nombre}</dd></div></dl>
            <div className="cc-dos"><label className="cc-campo">Tipo de sangre<select value={a.sangre} onChange={edita('sangre')}><option value="">Por capturar</option>{['O+', 'O−', 'A+', 'A−', 'B+', 'B−', 'AB+', 'AB−'].map((x) => <option key={x}>{x}</option>)}</select></label><label className="cc-campo">Salud y cuidados<input value={a.salud} onChange={edita('salud')} placeholder="Alergias, medicinas" /></label></div>
            <div className="cc-fi-canal"><p>¿Cómo le avisamos a su familia?</p><Opciones nombre="Cómo le avisamos a su familia" valor={canalDe(e, a)} alCambiar={(c) => { ponerCanal(a.familia, c); decir({ app: 'Sus avisos le llegan al teléfono.', papel: 'Sus avisos salen impresos para la mochila.', llamada: 'Sus avisos se dan por llamada.' }[c]); }} opciones={CANALES} /></div>
            <Interruptor prendido={a.fotos !== false} alCambiar={(x) => { editarAlumno(a.id, { fotos: x }); decir(x ? `${a.nombre} ya puede salir en fotos.` : `Su maestra ya ve que ${a.nombre} no sale en fotos.`); }} nota="Lo decide su familia. Su maestra lo ve en el Salón.">Puede salir en fotos de la escuela</Interruptor>
            {h.length > 0 && <div className="cc-fi-herm"><p>En la escuela también {h.length > 1 ? 'están' : 'está'}</p>{h.map((x) => <button key={x.id} type="button" onClick={() => alAbrir(x.id)}><span style={{ background: grado(x.grado).claro }}><Retrato a={x} chico alt="" /></span><b>{x.nombre}</b>{grado(x.grado).nombre}</button>)}</div>}
          </>
        )}
        {ve === 'recoge' && <Recoge e={e} a={a} />}
        {ve === 'asistencia' && <Asistencia a={a} d={d} />}
        {ve === 'evaluacion' && <Evaluacion e={e} a={a} />}
        {ve === 'pagos' && <Pagos e={e} a={a} />}
      </div>
      {papel && <Imprenta alTerminar={() => setPapel(false)}><Constancia a={a} promedio={g.nivel === 'primaria' && !a.alta ? promedio(e, a) : 0} /></Imprenta>}
    </Ventana>
  );
}
