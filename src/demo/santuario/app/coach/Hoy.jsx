import { useState } from 'react';
import { ArrowRight, Check, Eye, EyeOff, Receipt } from 'lucide-react';
import { DIAS, hora, pesos } from '../../sucursales';
import { enMin } from '../../sitio/piezas';
import { docNomina } from '../../papeles/docs';
import { VerPapel } from '../../papeles/Papel';
import { socios } from '../almacen';
import { PRECIO } from '../datos';
import { deK, diaCerrado, dice, hoyK, masDias } from '../dia';
import { clasesQueDa, contactoDe, nomina, primero, quienVa, tocaEn } from '../equipo';
import { clientesDe } from '../miApp';
import { completo, perfilDe } from '../perfiles';

// EL DÍA DEL COACH: quién lo espera, qué clases da y quién avisó que viene, su quincena con su recibo y qué tan completo está su perfil.
const letras = (n) => n.split(' ').slice(0, 2).map((x) => x[0]).join('');
export const Cara = ({ n, f }) => <i className="co-cara" aria-hidden="true">{f ? <img src={f} alt="" /> : letras(n)}</i>;
/** El avance de su perfil, en un aro. */
export const Aro = ({ v }) => <span className="co-aro" role="img" aria-label={`${v}% completo`}><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" /><circle cx="32" cy="32" r="28" pathLength="1" style={{ strokeDashoffset: 1 - v / 100 }} /></svg><b>{v}%</b></span>;
/** Los que avisaron que van a una clase. */
export function Van({ s, x, k, pasada }) { const l = quienVa(s, socios(s), x.suc, k, x.h); return <div className="co-van">{l.slice(0, 4).map((q) => <Cara key={q.id} n={q.nombre} />)}<span>{!l.length ? (pasada ? 'Nadie avisó' : 'Nadie ha avisado todavía') : l.length === 1 ? `${pasada ? 'Vino' : 'Viene'} ${primero(l[0].nombre)}` : `${pasada ? 'Vinieron' : 'Vienen'} ${primero(l[0].nombre)} y ${l.length - 1} más`}</span></div>; }

const HACER = { mensajes: 'Responder', revision: 'Revisar', ficha: 'Ver', semana: 'Ver su sesión' };
function Quincena({ s, e }) {
  const [ve, setVe] = useState(false); const [papel, setPapel] = useState(null); const n = nomina(s, e, clientesDe(s), PRECIO); const p = s.nomina[e.id]; const m = deK(hoyK()); const q = `${m.getDate() <= 15 ? 'Primera' : 'Segunda'} quincena de ${new Intl.DateTimeFormat('es-MX', { month: 'long' }).format(m)}`;
  return (
    <section className="co-caja co-paga">{papel && <VerPapel doc={papel} correo={contactoDe(s, e).correo} alCerrar={() => setPapel(null)} />}<header><div><h3>Tu quincena</h3><p>{q}</p></div><button type="button" aria-pressed={ve} onClick={() => setVe(!ve)}>{ve ? <EyeOff size={18} /> : <Eye size={18} />}{ve ? 'Ocultar' : 'Mostrar'}</button></header>
      <strong>{ve ? pesos(n.total) : '$ • • • •'}</strong>{ve && <dl><div><dt>Sueldo</dt><dd>{pesos(n.fijo)}</dd></div>{n.porClase > 0 && <div><dt>{n.clases} clases</dt><dd>{pesos(n.porClase)}</dd></div>}{n.personal > 0 && <div><dt>Entrenamiento personal, {n.suyos} clientes</dt><dd>{pesos(n.personal)}</dd></div>}</dl>}
      <p className={p ? 'bien' : ''}>{p ? <><Check size={16} strokeWidth={3} />Pagada el {dice(p.k).toLowerCase()}, {(p.forma || 'transferencia').toLowerCase()}</> : 'Dirección todavía no la marca como pagada.'}</p><button type="button" className="co-boton claro" onClick={() => setPapel(docNomina({ e, n, pago: p, quincena: q }))}><Receipt size={18} />Ver recibo en PDF</button></section>
  );
}
export default function Hoy({ s, t, e, lista, alCliente, alVer }) {
  const f = perfilDe(s, e.id); const c = completo(f); const k = hoyK(); const da = clasesQueDa(s, e.id); const cerrado = diaCerrado(k); const hoy = cerrado ? [] : da.filter((x) => x.dia === t.dia); const esperan = lista.filter((x) => x.p.orden < 4); const pide = s.consultas.filter((q) => q.estado === 'pide' && lista.some((x) => x.c.id === q.id));
  const sig = !hoy.length && [1, 2, 3, 4, 5, 6, 7].map((d) => ({ k: masDias(k, d), l: da.filter((x) => x.dia === (t.dia + d) % 7) })).find((x) => x.l.length && !diaCerrado(x.k)); const uno = primero(e.nombre);
  return (
    <div className="co-hoy"><header className="co-hola">{f.foto && <img src={f.foto} alt="" draggable="false" />}<div><p>{dice(k)}</p><h1>Hola, {uno}</h1><span>{cerrado ? 'Hoy el gimnasio está cerrado.' : hoy.length ? `Hoy das ${hoy.length} ${hoy.length === 1 ? 'clase' : 'clases'}.` : 'Hoy no das clases.'} {esperan.length ? `${esperan.length} ${esperan.length === 1 ? 'cliente necesita' : 'clientes necesitan'} tu atención.` : lista.length ? 'Todos tus clientes van al día.' : ''}</span></div></header>
      {lista.length > 0 && <section className="co-caja co-espera"><header><div><h3>Lo que sigue con tus clientes</h3><p>Primero, lo más urgente.</p></div></header>
        <ul>{pide.map((q) => { const x = lista.find((z) => z.c.id === q.id).c; return <li key={q.n}><Cara n={x.nombre} /><b>{x.nombre}</b><span>Pide una consulta: {dice(q.k).toLowerCase()}, {hora(q.h)}</span><button type="button" onClick={() => alCliente(x.id, 'revision')}>Contestar</button></li>; })}{esperan.map(({ c: x, p }) => <li key={x.id} className={p.nuevo ? 'nuevo' : ''}><Cara n={x.nombre} /><b>{x.nombre}{p.nuevo && <em>Cliente nuevo</em>}</b><span>{p.texto}</span><button type="button" onClick={() => alCliente(x.id, p.ve || 'semana')}>{p.nuevo ? 'Empezar' : p.orden === 2 ? 'Escribirle' : HACER[p.ve || 'semana']}<ArrowRight size={16} /></button></li>)}{!esperan.length && !pide.length && <li className="nada"><Check size={18} strokeWidth={3} />No tienes pendientes por ahora.</li>}</ul></section>}
      <section className="co-caja co-clases"><header><div><h3>{hoy.length ? 'Tus clases de hoy' : 'Tu siguiente día de clases'}</h3><p>{hoy.length ? 'No llevan cupo. Aquí ves quién ya avisó que viene.' : sig ? dice(sig.k) : 'Todavía no tienes clases asignadas.'}</p></div>{da.length > 0 && <button type="button" onClick={() => alVer('clases')}>Ver la semana</button>}</header>
        <ul>{(hoy.length ? hoy : sig?.l || []).map((x) => <li key={`${x.suc}${x.h}`} className={hoy.length && enMin(x.h) + 90 < t.min ? 'paso' : ''}><time>{hora(x.h)}</time><div><b>{tocaEn(x)}</b><Van s={s} x={x} k={hoy.length ? k : sig.k} pasada={!!hoy.length && enMin(x.h) + 90 < t.min} /></div></li>)}</ul></section>
      <Quincena s={s} e={e} />
      <section className="co-caja co-mio"><header><div><h3>Tu perfil en el sitio</h3><p>{f.publicado ? 'Visible en «Conoce a tus coaches».' : 'Oculto. Publícalo para que te conozcan.'}</p></div><Aro v={c.va} /></header><p>{c.falta.length ? `Falta: ${c.falta.map((x) => (x === 'Instagram' ? x : x.toLowerCase())).join(', ')}.` : 'Está completo.'}</p><button type="button" className="co-boton" onClick={() => alVer('perfil')}>{c.falta.length ? 'Completar mi perfil' : 'Editar mi perfil'}</button></section></div>
  );
}
/** La semana de clases del coach, con quién viene a cada una. */
export function MisClases({ s, t, e, alPublicar }) {
  const da = clasesQueDa(s, e.id); const k0 = hoyK(); const dias = [0, 1, 2, 3, 4, 5, 6].map((d) => ({ k: masDias(k0, d), dia: (t.dia + d) % 7 })).map((x) => ({ ...x, l: da.filter((q) => q.dia === x.dia), cerrado: diaCerrado(x.k) })).filter((x) => x.l.length);
  return (
    <div className="co-semana"><header className="co-alto"><div><h2>Tus clases</h2><p>{da.length ? `${da.length} a la semana. Si Dirección cambia un horario, aquí cambia al momento.` : 'Dirección todavía no te asigna clases.'}</p></div>{da.length > 0 && <button type="button" className="co-boton" onClick={alPublicar}>Publicar horario en Instagram</button>}</header>
      {dias.map((x) => <section key={x.k} className="co-dia"><h3>{x.k === k0 ? 'Hoy' : DIAS[x.dia]}<small>{dice(x.k).replace(/^\S+ /, '')}</small></h3>{x.cerrado ? <p>Cerrado por día festivo.</p> : <ul>{x.l.map((q) => <li key={`${q.suc}${q.h}`}><time>{hora(q.h)}</time><div><b>{tocaEn(q)}</b><Van s={s} x={q} k={x.k} /></div></li>)}</ul>}</section>)}</div>
  );
}
