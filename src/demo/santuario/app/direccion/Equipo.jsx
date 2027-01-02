import { useState } from 'react';
import { AnimatePresence, motion as M } from 'framer-motion';
import { Check, Download, FileText, Plus, Receipt, Send, Share2, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { DIAS, hora, pesos } from '../../sucursales';
import { enMin } from '../../sitio/piezas';
import { PRECIO } from '../datos';
import { clientesDe } from '../miApp';
import { FORMAS_NOMINA, PERMISOS, PUESTOS, andaEn, cambiaEmpleado, checa, clasesQueDa, contactoDe, contrata, daDeBaja, horario, nomina, pagaNomina, permisosDe, ponPapel, ponPermiso, ponTurno, primero, queToca, quitaNomina } from '../equipo';
import { completo, guardaPerfil, perfilDe } from '../perfiles';
import { ESTADOS, guardaVacante, ponPostulacion, prendeVacante, quitaVacante } from '../vacantes';
import { mandaPapel } from '../enviados';
import { deK, dice, hoyK } from '../dia';
import { docNomina } from '../../papeles/docs';
import { VerPapel } from '../../papeles/Papel';
import { HistoriaHorario } from '../historia/Historia';
import { TRES, bajaTabla, cuales, donde, nom } from './comun';
import { De, Parte } from './piezas';
import './equipo.css';

// EL EQUIPO: quién trabaja aquí, quién da cada clase y cuánto se le paga. Lo que se cambia en Clases le sale al cliente en su app. Personas y sueldos de ejemplo.
const VE = [['personas', 'Personas'], ['clases', 'Clases'], ['nomina', 'Nómina'], ['vacantes', 'Vacantes y solicitudes']]; const PAPELES = [['contrato', 'Contrato firmado'], ['identificacion', 'Identificación'], ['auxilios', 'Curso de primeros auxilios']];
const siglas = (n) => n.split(' ').slice(0, 2).map((x) => x[0]).join(''); const falta = (e) => PAPELES.filter(([k]) => !e.papeles[k] && (k !== 'auxilios' || e.puesto === 'Coach'));
const dias = (l) => (l.length === 5 && l[4] === 4 ? 'Lunes a viernes' : l.length === 6 ? 'Lunes a sábado' : l.length === 4 && l[3] === 3 ? 'Lunes a jueves' : l.map((d) => DIAS[d].slice(0, 3)).join(', '));

function Ficha({ s, e, t, alCerrar, alCoach }) {
  const clases = clasesQueDa(s, e.id); const n = nomina(s, e, clientesDe(s), PRECIO); const a = andaEn(s, e, t); const l = s.llegadas[e.id]; const [seguro, setSeguro] = useState(false); const suyos = clientesDe(s).filter((c) => c.coach === e.id); const f = e.puesto === 'Coach' ? perfilDe(s, e.id) : null; const va = f && completo(f); const con = contactoDe(s, e);
  return (
    <M.aside className="sq-ficha" key={e.id} initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 50, opacity: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 36 }}>
      <button type="button" className="sq-x" aria-label="Cerrar" onClick={alCerrar}><X size={20} /></button>
      <header>{f?.foto ? <img src={f.foto} alt="" /> : <i>{siglas(e.nombre)}</i>}<div><h2>{e.nombre}</h2><p>{e.puesto} en {nom(e.de)}. Desde {e.desde}.</p></div></header>
      <div className={`sq-hoy ${a.tono}`}><b>{a.t}</b>{e.dias.includes(t.dia) && <button type="button" onClick={() => checa(e.id, t.min)}>{l && (l.sale ?? null) === null ? 'Registrar salida' : 'Registrar llegada'}</button>}</div>
      <dl><div><dt>Horario</dt><dd>{dias(e.dias)}, {hora(e.entra)} a {hora(e.sale)}</dd></div>{e.puesto === 'Coach' && <div><dt>Clases a la semana</dt><dd>{clases.length}</dd></div>}{suyos.length > 0 && <div><dt>Clientes personales</dt><dd>{suyos.length}</dd></div>}<div><dt>Pago de esta quincena</dt><dd>{pesos(n.total)}</dd></div><div><dt>Correo</dt><dd>{con.correo}</dd></div><div><dt>WhatsApp</dt><dd>{con.cel}</dd></div></dl>
      {f && <div className="sq-perfil"><p><b>{va.va === 100 ? 'Perfil completo' : `Perfil completo al ${va.va}%`}</b><span>{va.falta.length ? `Falta: ${va.falta.join(', ').toLowerCase()}. Lo llena en su pantalla de coach.` : 'Es lo que ven los clientes en «Conoce a tus coaches».'}</span></p><button type="button" role="switch" aria-checked={f.publicado} onClick={() => guardaPerfil(e.id, { publicado: !f.publicado })}>Mostrar en el sitio<i /></button></div>}
      {suyos.length > 0 && <button type="button" className="sd-boton" onClick={() => alCoach(e.id)}>Ver a sus clientes</button>}
      <h3>Puede hacer</h3><ul className="sq-si">{PERMISOS.map(([k, x]) => <li key={k}><button type="button" role="switch" aria-checked={e.permisos.includes(k)} onClick={() => ponPermiso(e.id, k)}>{x}<i /></button></li>)}</ul>
      <h3>Papeles</h3><ul className="sq-si">{PAPELES.filter(([k]) => k !== 'auxilios' || e.puesto === 'Coach').map(([k, x]) => <li key={k}><button type="button" role="checkbox" aria-checked={e.papeles[k]} className="papel" onClick={() => ponPapel(e.id, k)}>{x}<u>{e.papeles[k] ? <Check size={16} strokeWidth={3} /> : 'Falta'}</u></button></li>)}</ul>
      <div className="sq-pase"><QRCodeSVG value={`EQUIPO:${e.id}`} size={76} bgColor="#fff" fgColor="#0d0d0e" /><p>Su código para registrar su llegada en el lector de recepción.</p></div>
      <label className="sq-nota">Nota<textarea rows={2} value={e.nota || ''} onChange={(x) => cambiaEmpleado(e.id, { nota: x.target.value })} /></label>
      {seguro ? <div className="sq-baja"><p>{e.nombre} deja de tener acceso y sus clases quedan sin coach.</p><button type="button" onClick={() => { daDeBaja(e.id); alCerrar(); }}>Sí, dar de baja</button><button type="button" onClick={() => setSeguro(false)}>No</button></div> : <button type="button" className="sq-liga" onClick={() => setSeguro(true)}>Dar de baja</button>}
    </M.aside>
  );
}
function Contratar({ de, alListo }) {
  const [v, setV] = useState({ nombre: '', puesto: 'Coach', de: de === 'todas' ? 'santuario' : de, quincena: 4500 }); const ops = (k, l, d = (x) => x) => <div className="sd-ops">{l.map((x) => <button key={x} type="button" aria-pressed={v[k] === x} onClick={() => setV({ ...v, [k]: x })}>{d(x)}</button>)}</div>;
  return (
    <form className="sq-contrata" onSubmit={(e) => { e.preventDefault(); if (v.nombre.trim()) alListo(contrata({ ...v, nombre: v.nombre.trim() })); }}><h2>Agregar a alguien</h2><label>Nombre<input autoFocus value={v.nombre} onChange={(e) => setV({ ...v, nombre: e.target.value })} autoComplete="off" /></label>
      <span>Puesto</span>{ops('puesto', PUESTOS)}<span>Sucursal</span>{ops('de', TRES, nom)}<label>Sueldo por quincena<input inputMode="numeric" value={v.quincena} onChange={(e) => setV({ ...v, quincena: e.target.value.replace(/\D/g, '') })} /></label><p>{permisosDe(v.puesto).length ? `Podrá ${PERMISOS.filter(([k]) => permisosDe(v.puesto).includes(k)).map(([, x]) => x.toLowerCase()).join(', ')}.` : 'Solo registra su llegada y su salida.'}</p>
      <div className="sq-junto"><button type="submit" className="sd-boton" disabled={!v.nombre.trim()}>Agregar al equipo</button><button type="button" className="sq-liga" onClick={() => alListo(null)}>Cancelar</button></div></form>
  );
}
function Personas({ s, t, de, alCoach }) {
  const [ve, setVe] = useState(null); const [nuevo, setNuevo] = useState(false); const [puesto, setPuesto] = useState('Todos'); const l = s.equipo.filter((e) => (de === 'todas' || e.de === de) && (puesto === 'Todos' || e.puesto === puesto)); const e = s.equipo.find((x) => x.id === ve); const aqui = s.equipo.filter((x) => (de === 'todas' || x.de === de)); const ya = aqui.filter((x) => andaEn(s, x, t).tono === 'bien').length; const tarde = aqui.filter((x) => andaEn(s, x, t).tono === 'mal');
  return (
    <div className={`sq-dos ${e || nuevo ? 'con' : ''}`}>
      <section className="sq-personas"><header><div><h2>{aqui.length} personas en el equipo, {donde(de)}</h2><p>{tarde.length ? `${tarde.map((x) => primero(x.nombre)).join(' y ')} no ${tarde.length === 1 ? 'ha' : 'han'} llegado.` : ya ? `${ya} ${ya === 1 ? 'está en turno' : 'están en turno'} ahora.` : 'Ahora no hay nadie en turno.'}</p></div><button type="button" className="sd-boton" onClick={() => { setNuevo(true); setVe(null); }}><Plus size={18} />Agregar</button></header>
        <div className="sd-ops">{['Todos', ...PUESTOS].map((p) => <button key={p} type="button" aria-pressed={puesto === p} onClick={() => setPuesto(p)}>{p}</button>)}</div>
        <ul>{l.map((x, i) => { const a = andaEn(s, x, t); const f = falta(x); return <M.li layout key={x.id} transition={{ type: 'spring', stiffness: 420, damping: 40 }} style={{ '--i': i }}><button type="button" aria-pressed={ve === x.id} onClick={() => { setNuevo(false); setVe(ve === x.id ? null : x.id); }}>{x.puesto === 'Coach' && perfilDe(s, x.id).foto ? <img src={perfilDe(s, x.id).foto} alt="" /> : <i>{siglas(x.nombre)}</i>}<b>{x.nombre}</b><span>{x.puesto}, {nom(x.de)}</span><em className={a.tono}>{a.t}</em>{f.length > 0 && <u>Falta {f.length === 1 ? f[0][1].toLowerCase() : `${f.length} papeles`}</u>}</button></M.li>; })}{!l.length && <li className="nada">Nadie con ese puesto en {nom(de)}.</li>}</ul></section>
      <AnimatePresence mode="popLayout">{nuevo ? <M.aside key="nuevo" className="sq-ficha" initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 50, opacity: 0 }}><Contratar de={de} alListo={(id) => { setNuevo(false); setVe(id); }} /></M.aside> : e && <Ficha key={e.id} s={s} e={e} t={t} alCerrar={() => setVe(null)} alCoach={alCoach} />}</AnimatePresence>
    </div>
  );
}
function Turnos({ s, t, de }) {
  const [suc, setSuc] = useState(de === 'todas' ? 'santuario' : de); const [en, setEn] = useState(null); const [publica, setPublica] = useState(false); const coaches = s.equipo.filter((e) => e.puesto === 'Coach'); const horas = [...new Set([0, 1, 2, 3, 4, 5].flatMap((d) => horario(suc, d).map(([h]) => h)))].sort((a, b) => enMin(a) - enMin(b)); const sin = [0, 1, 2, 3, 4, 5].flatMap((d) => horario(suc, d).map(([h]) => coaches.find((c) => c.id === s.turnos[suc][d][h]))).filter((x) => !x).length; const cuenta = coaches.map((c) => ({ c, n: clasesQueDa(s, c.id).filter((q) => q.suc === suc).length })).filter((x) => x.n).sort((a, b) => b.n - a.n);
  return (
    <section className="sq-turnos">{publica && <HistoriaHorario empieza={suc} alCerrar={() => setPublica(false)} />}<header><div><h2>Quién imparte cada clase en {nom(suc)}</h2><p>{sin ? `${sin} ${sin === 1 ? 'clase no tiene' : 'clases no tienen'} coach.` : 'Todas las clases tienen coach.'} Toca una clase para cambiar a su coach; el cliente lo ve en su app.</p></div><div className="sq-junto">{de === 'todas' && <div className="sd-ops">{TRES.map((k) => <button key={k} type="button" aria-pressed={suc === k} onClick={() => { setSuc(k); setEn(null); }}>{nom(k)}</button>)}</div>}<button type="button" className="sd-boton" onClick={() => setPublica(true)}><Share2 size={18} />Publicar horario en Instagram</button></div></header>
      <div className="sq-tabla" role="table"><u />{DIAS.slice(0, 6).map((d, i) => <b key={d} className={i === t.dia ? 'hoy' : ''}>{d}</b>)}
        {horas.map((h) => [<time key={h}>{hora(h)}</time>, ...[0, 1, 2, 3, 4, 5].map((d) => { const c = horario(suc, d).find(([x]) => x === h); if (!c) return <span key={d + h} className="no" />; const q = coaches.find((x) => x.id === s.turnos[suc][d][h]); const k = `${d}|${h}`; return (
          <div key={k} className={`${q ? '' : 'sin'} ${en === k ? 'en' : ''}`}><button type="button" aria-expanded={en === k} onClick={() => setEn(en === k ? null : k)}><b>{q ? primero(q.nombre) : 'Sin coach'}</b><span>{queToca(suc, d, c)}</span></button>
            {en === k && <ul>{coaches.map((x) => <li key={x.id}><button type="button" aria-pressed={x.id === q?.id} onClick={() => { ponTurno(suc, d, h, x.id); setEn(null); }}>{x.nombre}<small>{nom(x.de)}</small></button></li>)}</ul>}</div>
        ); })])}</div>
      <h3>Clases por semana de cada coach en {nom(suc)}</h3><ul className="sq-cuenta">{cuenta.map(({ c, n }) => <li key={c.id}><b>{c.nombre}</b><i style={{ '--v': n / Math.max(...cuenta.map((x) => x.n)) }} /><span>{n}</span></li>)}</ul></section>
  );
}
function Nomina({ s, de }) {
  const [paga, setPaga] = useState(null); const [papel, setPapel] = useState(null); const ks = cuales(de); const l = s.equipo.filter((e) => ks.includes(e.de)).map((e) => ({ e, ...nomina(s, e, clientesDe(s), PRECIO) })).sort((a, b) => ks.indexOf(a.e.de) - ks.indexOf(b.e.de)); const total = l.reduce((n, x) => n + x.total, 0); const pagado = l.filter((x) => s.nomina[x.e.id]).reduce((n, x) => n + x.total, 0); const m = deK(hoyK()); const q = `${m.getDate() <= 15 ? 'Primera' : 'Segunda'} quincena de ${new Intl.DateTimeFormat('es-MX', { month: 'long' }).format(m)}`; const sin = l.filter((x) => s.nomina[x.e.id] && !s.enviados[`nomina-${x.e.id}`]);
  const baja = () => bajaTabla(`nomina-${nom(de).toLowerCase()}`, [['Nombre', 'Puesto', 'Sucursal', 'Sueldo', 'Clases dadas', 'Por clases', 'Por clientes personales', 'Total', 'Pagado', 'Forma de pago', 'Fecha'], ...l.map((x) => { const p = s.nomina[x.e.id]; return [x.e.nombre, x.e.puesto, nom(x.e.de), x.fijo, x.clases, x.porClase, x.personal, x.total, p ? 'Sí' : 'No', p?.forma || '', p?.k || '']; })]);
  const recibo = (x) => { const c = contactoDe(s, x.e); setPapel({ id: `nomina-${x.e.id}`, ...c, doc: docNomina({ e: x.e, n: x, pago: s.nomina[x.e.id], quincena: q }) }); };
  return (
    <section className="sq-nomina">{papel && <VerPapel doc={papel.doc} correo={papel.correo} cel={papel.cel} alCerrar={() => setPapel(null)} alMandar={(por) => mandaPapel(papel.id, por)} />}
      <header><div><h2>Nómina, {q.toLowerCase()}</h2><p>{l.length} personas, {donde(de)}. El total se calcula con su sueldo, las clases que imparten y su parte de los clientes personales.</p></div><div className="sq-junto">{sin.length > 0 && <button type="button" className="sd-boton claro" onClick={() => sin.forEach((x) => mandaPapel(`nomina-${x.e.id}`, 'correo'))}><Send size={17} />Enviar {sin.length} {sin.length === 1 ? 'recibo' : 'recibos'}</button>}<button type="button" className="sd-boton claro" onClick={baja}><Download size={18} />Descargar para Excel</button></div></header>
      <div className="sq-total"><strong>{pesos(total)}</strong><span>{pagado === total ? 'Ya está pagada completa.' : `Faltan ${pesos(total - pagado)} por pagar.`}</span><i style={{ '--v': pagado / (total || 1) }} /></div>{ks.length > 1 && <Parte l={ks.map((k) => [k, l.filter((x) => x.e.de === k).reduce((n, x) => n + x.total, 0)])} dinero />}
      <ul className="sq-recibos">{l.map((x) => { const p = s.nomina[x.e.id]; const e = s.enviados[`nomina-${x.e.id}`]; return <li key={x.e.id} className={p ? 'ya' : ''}><div><b>{x.e.nombre}</b><span><De k={x.e.de} /> {x.e.puesto}</span></div>
        <dl><div><dt>Sueldo</dt><dd>{pesos(x.fijo)}</dd></div>{x.clases > 0 && <div><dt>{x.clases} clases</dt><dd>{pesos(x.porClase)}</dd></div>}{x.personal > 0 && <div><dt>{x.suyos} clientes personales</dt><dd>{pesos(x.personal)}</dd></div>}</dl><strong>{pesos(x.total)}</strong>
        <div className="sq-acciones">{p ? <><p><Check size={17} strokeWidth={3} />Pagada con {(p.forma || 'transferencia').toLowerCase()}, {p.k === hoyK() ? 'hoy' : dice(p.k, 'corto')} a las {p.hora}</p><button type="button" onClick={() => recibo(x)}><Receipt size={17} />{e ? `Recibo enviado por ${e.por}` : 'Ver y enviar recibo'}</button><button type="button" className="liga" onClick={() => quitaNomina(x.e.id)}>Deshacer</button></> : paga === x.e.id ? <><p>¿Cómo se pagó?</p>{FORMAS_NOMINA.map((f) => <button key={f} type="button" className="lleno" onClick={() => { pagaNomina(x.e.id, x.total, f); setPaga(null); }}>{f}</button>)}</> : <button type="button" className="lleno" onClick={() => setPaga(x.e.id)}>Registrar pago</button>}</div></li>; })}</ul></section>
  );
}
const PIDE = { puesto: 'Coach', jornada: '', dice: '', pide: '' };
function Vacantes({ s, de }) {
  const ks = cuales(de); const l = s.vacantes.filter((v) => ks.includes(v.de)); const p = s.postulaciones.filter((x) => ks.includes(x.de)); const [ve, setVe] = useState(null); const [abre, setAbre] = useState(p[0]?.id || null); const pon = (c) => setVe({ ...ve, ...c });
  const guarda = (e) => { e.preventDefault(); if (!ve.puesto.trim() || !ve.jornada.trim()) return; guardaVacante({ ...ve, puesto: ve.puesto.trim(), pide: (typeof ve.pide === 'string' ? ve.pide.split('\n') : ve.pide).map((x) => x.trim()).filter(Boolean) }); setVe(null); };
  return (
    <div className="sq-vacantes">
      <section><header><div><h2>Vacantes en el sitio</h2><p>Aparecen en «Trabaja con nosotros», {donde(de)}. Apágalas cuando se cubran.</p></div><button type="button" className="sd-boton" onClick={() => setVe(ve ? null : { ...PIDE, de: de === 'todas' ? 'elite' : de })}>{ve ? 'Cancelar' : <><Plus size={18} />Nueva vacante</>}</button></header>
        {ve && <form className="sq-contrata" onSubmit={guarda}><label>Puesto<input autoFocus value={ve.puesto} onChange={(e) => pon({ puesto: e.target.value })} /></label><span>Sucursal</span><div className="sd-ops">{TRES.map((k) => <button key={k} type="button" aria-pressed={ve.de === k} onClick={() => pon({ de: k })}>{nom(k)}</button>)}</div><label>Jornada<input value={ve.jornada} placeholder="Medio tiempo, tardes" onChange={(e) => pon({ jornada: e.target.value })} /></label><label>Qué hará<textarea rows={2} value={ve.dice} onChange={(e) => pon({ dice: e.target.value })} /></label><label>Qué se pide, un requisito por renglón<textarea rows={3} value={Array.isArray(ve.pide) ? ve.pide.join('\n') : ve.pide} onChange={(e) => pon({ pide: e.target.value })} /></label><div className="sq-junto"><button type="submit" className="sd-boton" disabled={!ve.puesto.trim() || !ve.jornada.trim()}>{ve.id ? 'Guardar cambios' : 'Publicar en el sitio'}</button>{ve.id && <button type="button" className="sq-liga" onClick={() => { quitaVacante(ve.id); setVe(null); }}>Eliminar</button>}</div></form>}
        <ul className="sq-abiertas">{l.map((v) => <li key={v.id}><div><b>{v.puesto}</b><span><De k={v.de} /> {v.jornada}</span></div><button type="button" onClick={() => setVe(v)}>Editar</button><button type="button" role="switch" aria-checked={v.activa} aria-label={`Mostrar en el sitio: ${v.puesto}`} onClick={() => prendeVacante(v.id)}>{v.activa ? 'En el sitio' : 'Apagada'}<i /></button></li>)}{!l.length && <li className="nada">No hay vacantes en esta sucursal.</li>}</ul></section>
      <section><header><div><h2>Solicitudes recibidas</h2><p>Lo que envían desde el sitio. Toca a una persona para ver sus datos.</p></div></header>
        <ul className="sq-piden">{p.map((x) => <li key={x.id} className={abre === x.id ? 'va' : ''}><button type="button" aria-expanded={abre === x.id} onClick={() => setAbre(abre === x.id ? null : x.id)}><b>{x.nombre}</b><span><De k={x.de} /> {x.puesto}. {x.k === hoyK() ? 'Hoy' : dice(x.k)}, {x.hora}</span><em className={x.estado === 'nueva' ? 'ojo' : ''}>{ESTADOS.find(([k]) => k === x.estado)?.[1]}</em></button>{abre === x.id && <div><dl><div><dt>Experiencia</dt><dd>{x.anios || 'No la indicó'}</dd></div><div><dt>Certificaciones</dt><dd>{x.certificaciones || 'No indicó'}</dd></div><div><dt>Correo</dt><dd>{x.correo}</dd></div><div><dt>WhatsApp</dt><dd>{x.cel}</dd></div>{x.archivo && <div><dt>Currículum</dt><dd className="cv"><FileText size={16} />{x.archivo}</dd></div>}</dl>{x.mensaje && <p>«{x.mensaje}»</p>}<div className="sd-ops">{ESTADOS.map(([k, t]) => <button key={k} type="button" aria-pressed={x.estado === k} onClick={() => ponPostulacion(x.id, k)}>{t}</button>)}</div>{x.estado === 'contratada' && !s.equipo.some((e) => e.nombre === x.nombre) && <button type="button" className="sd-boton" onClick={() => contrata({ nombre: x.nombre, puesto: PUESTOS.includes(x.puesto) ? x.puesto : 'Administración', de: x.de, quincena: 4500 })}><Plus size={17} />Agregar al equipo</button>}</div>}</li>)}{!p.length && <li className="nada">Todavía no hay solicitudes. Envía una desde el sitio y aparece aquí.</li>}</ul></section>
    </div>
  );
}
export default function Equipo({ s, t, de, alCoach, empieza }) {
  const [ve, setVe] = useState(VE.some(([k]) => k === empieza) ? empieza : 'personas');
  return <div className="sq"><nav aria-label="Equipo" className="sd-ops">{VE.map(([k, n]) => <button key={k} type="button" aria-pressed={ve === k} onClick={() => setVe(k)}>{n}</button>)}</nav>{ve === 'personas' ? <Personas s={s} t={t} de={de} alCoach={alCoach} /> : ve === 'clases' ? <Turnos key={de} s={s} t={t} de={de} /> : ve === 'nomina' ? <Nomina key={de} s={s} de={de} /> : <Vacantes key={de} s={s} de={de} />}</div>;
}
