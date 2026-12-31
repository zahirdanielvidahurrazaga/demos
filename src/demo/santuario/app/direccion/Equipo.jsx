import { useState } from 'react';
import { AnimatePresence, motion as M } from 'framer-motion';
import { Check, Download, Plus, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { DIAS, hora, pesos } from '../../sucursales';
import { enMin } from '../../sitio/piezas';
import { CLIENTES, PRECIO } from '../datos';
import { PERMISOS, PUESTOS, andaEn, cambiaEmpleado, checa, clasesQueDa, contrata, daDeBaja, horario, nomina, pagaNomina, permisosDe, ponPapel, ponPermiso, ponTurno, primero, queToca } from '../equipo';
import { deK, hoyK } from '../dia';
import { TRES, bajaTabla, cuales, nom } from './comun';

// EL EQUIPO: quién trabaja aquí, quién da cada clase y cuánto se le paga. Lo que se cambia en Clases le sale al cliente en su app. Personas y sueldos de ejemplo.
const VE = [['personas', 'Personas'], ['clases', 'Clases'], ['nomina', 'Nómina']]; const PAPELES = [['contrato', 'Contrato firmado'], ['identificacion', 'Identificación'], ['auxilios', 'Curso de primeros auxilios']];
const siglas = (n) => n.split(' ').slice(0, 2).map((x) => x[0]).join(''); const falta = (e) => PAPELES.filter(([k]) => !e.papeles[k] && (k !== 'auxilios' || e.puesto === 'Coach'));
const dias = (l) => (l.length === 5 && l[4] === 4 ? 'Lunes a viernes' : l.length === 6 ? 'Lunes a sábado' : l.length === 4 && l[3] === 3 ? 'Lunes a jueves' : l.map((d) => DIAS[d].slice(0, 3)).join(', '));

function Ficha({ s, e, t, alCerrar, alCoach }) {
  const clases = clasesQueDa(s, e.id); const n = nomina(s, e, CLIENTES, PRECIO); const a = andaEn(s, e, t); const l = s.llegadas[e.id]; const [seguro, setSeguro] = useState(false); const suyos = CLIENTES.filter((c) => c.coach === e.id);
  return (
    <M.aside className="sq-ficha" key={e.id} initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 50, opacity: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 36 }}>
      <button type="button" className="sq-x" aria-label="Cerrar" onClick={alCerrar}><X size={20} /></button>
      <header><i>{siglas(e.nombre)}</i><div><h2>{e.nombre}</h2><p>{e.puesto} en {nom(e.de)}. Desde {e.desde}.</p></div></header>
      <div className={`sq-hoy ${a.tono}`}><b>{a.t}</b>{e.dias.includes(t.dia) && <button type="button" onClick={() => checa(e.id, t.min)}>{l && (l.sale ?? null) === null ? 'Registrar salida' : 'Registrar llegada'}</button>}</div>
      <dl><div><dt>Horario</dt><dd>{dias(e.dias)}, {hora(e.entra)} a {hora(e.sale)}</dd></div>{e.puesto === 'Coach' && <div><dt>Clases a la semana</dt><dd>{clases.length}</dd></div>}{suyos.length > 0 && <div><dt>Clientes personales</dt><dd>{suyos.length}</dd></div>}<div><dt>Esta quincena</dt><dd>{pesos(n.total)}</dd></div></dl>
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
      <section className="sq-personas"><header><div><h2>{aqui.length} personas en el equipo</h2><p>{tarde.length ? `${tarde.map((x) => primero(x.nombre)).join(' y ')} no ${tarde.length === 1 ? 'ha' : 'han'} llegado.` : ya ? `${ya} ${ya === 1 ? 'está trabajando' : 'están trabajando'} ahorita.` : 'Ahorita no hay nadie en turno.'}</p></div><button type="button" className="sd-boton" onClick={() => { setNuevo(true); setVe(null); }}><Plus size={18} />Agregar</button></header>
        <div className="sd-ops">{['Todos', ...PUESTOS].map((p) => <button key={p} type="button" aria-pressed={puesto === p} onClick={() => setPuesto(p)}>{p}</button>)}</div>
        <ul>{l.map((x, i) => { const a = andaEn(s, x, t); const f = falta(x); return <M.li layout key={x.id} transition={{ type: 'spring', stiffness: 420, damping: 40 }} style={{ '--i': i }}><button type="button" aria-pressed={ve === x.id} onClick={() => { setNuevo(false); setVe(ve === x.id ? null : x.id); }}><i>{siglas(x.nombre)}</i><b>{x.nombre}</b><span>{x.puesto}, {nom(x.de)}</span><em className={a.tono}>{a.t}</em>{f.length > 0 && <u>Falta {f.length === 1 ? f[0][1].toLowerCase() : `${f.length} papeles`}</u>}</button></M.li>; })}{!l.length && <li className="nada">Nadie con ese puesto en {nom(de)}.</li>}</ul></section>
      <AnimatePresence mode="popLayout">{nuevo ? <M.aside key="nuevo" className="sq-ficha" initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 50, opacity: 0 }}><Contratar de={de} alListo={(id) => { setNuevo(false); setVe(id); }} /></M.aside> : e && <Ficha key={e.id} s={s} e={e} t={t} alCerrar={() => setVe(null)} alCoach={alCoach} />}</AnimatePresence>
    </div>
  );
}
function Turnos({ s, t, de }) {
  const [suc, setSuc] = useState(de === 'todas' ? 'santuario' : de); const [en, setEn] = useState(null); const coaches = s.equipo.filter((e) => e.puesto === 'Coach'); const horas = [...new Set([0, 1, 2, 3, 4, 5].flatMap((d) => horario(suc, d).map(([h]) => h)))].sort((a, b) => enMin(a) - enMin(b)); const sin = [0, 1, 2, 3, 4, 5].flatMap((d) => horario(suc, d).map(([h]) => coaches.find((c) => c.id === s.turnos[suc][d][h]))).filter((x) => !x).length; const cuenta = coaches.map((c) => ({ c, n: clasesQueDa(s, c.id).filter((q) => q.suc === suc).length })).filter((x) => x.n).sort((a, b) => b.n - a.n);
  return (
    <section className="sq-turnos"><header><div><h2>Quién da cada clase</h2><p>{sin ? `${sin} ${sin === 1 ? 'clase no tiene' : 'clases no tienen'} coach.` : 'Todas las clases tienen coach.'} Toca una para cambiarla; el cliente lo ve en su app.</p></div>{de === 'todas' && <div className="sd-ops">{TRES.map((k) => <button key={k} type="button" aria-pressed={suc === k} onClick={() => { setSuc(k); setEn(null); }}>{nom(k)}</button>)}</div>}</header>
      <div className="sq-tabla" role="table"><u />{DIAS.slice(0, 6).map((d, i) => <b key={d} className={i === t.dia ? 'hoy' : ''}>{d}</b>)}
        {horas.map((h) => [<time key={h}>{hora(h)}</time>, ...[0, 1, 2, 3, 4, 5].map((d) => { const c = horario(suc, d).find(([x]) => x === h); if (!c) return <span key={d + h} className="no" />; const q = coaches.find((x) => x.id === s.turnos[suc][d][h]); const k = `${d}|${h}`; return (
          <div key={k} className={`${q ? '' : 'sin'} ${en === k ? 'en' : ''}`}><button type="button" aria-expanded={en === k} onClick={() => setEn(en === k ? null : k)}><b>{q ? primero(q.nombre) : 'Sin coach'}</b><span>{queToca(suc, d, c)}</span></button>
            {en === k && <ul>{coaches.map((x) => <li key={x.id}><button type="button" aria-pressed={x.id === q?.id} onClick={() => { ponTurno(suc, d, h, x.id); setEn(null); }}>{x.nombre}<small>{nom(x.de)}</small></button></li>)}</ul>}</div>
        ); })])}</div>
      <h3>Clases a la semana</h3><ul className="sq-cuenta">{cuenta.map(({ c, n }) => <li key={c.id}><b>{c.nombre}</b><i style={{ '--v': n / Math.max(...cuenta.map((x) => x.n)) }} /><span>{n}</span></li>)}</ul></section>
  );
}
function Nomina({ s, de }) {
  const l = s.equipo.filter((e) => cuales(de).includes(e.de)).map((e) => ({ e, ...nomina(s, e, CLIENTES, PRECIO) })); const total = l.reduce((n, x) => n + x.total, 0); const pagado = l.filter((x) => s.nomina[x.e.id]).reduce((n, x) => n + x.total, 0); const m = deK(hoyK()); const q = `${m.getDate() <= 15 ? 'Primera' : 'Segunda'} quincena de ${new Intl.DateTimeFormat('es-MX', { month: 'long' }).format(m)}`;
  const baja = () => bajaTabla(`nomina-${nom(de).toLowerCase()}`, [['Nombre', 'Puesto', 'Sucursal', 'Sueldo', 'Clases dadas', 'Por clases', 'Por clientes personales', 'Total', 'Pagado'], ...l.map((x) => [x.e.nombre, x.e.puesto, nom(x.e.de), x.fijo, x.clases, x.porClase, x.personal, x.total, s.nomina[x.e.id] ? 'Sí' : 'No'])]);
  return (
    <section className="sq-nomina"><header><div><h2>{q}</h2><p>Se calcula sola con su sueldo, las clases que da y sus clientes personales.</p></div><button type="button" className="sd-boton claro" onClick={baja}><Download size={18} />Bajar para Excel</button></header>
      <div className="sq-total"><strong>{pesos(total)}</strong><span>{pagado === total ? 'Ya está pagada completa.' : `Faltan ${pesos(total - pagado)} por pagar.`}</span><i style={{ '--v': pagado / (total || 1) }} /></div>
      <div className="sq-rollo"><table><thead><tr><th>Nombre</th><th>Sueldo</th><th>Clases</th><th>Clientes personales</th><th>Total</th><th /></tr></thead><tbody>{l.map((x) => { const p = s.nomina[x.e.id]; return <tr key={x.e.id} className={p ? 'ya' : ''}><td><b>{x.e.nombre}</b><span>{x.e.puesto}, {nom(x.e.de)}</span></td><td>{pesos(x.fijo)}</td><td>{x.clases ? <>{pesos(x.porClase)}<span>{x.clases} clases</span></> : 'No aplica'}</td><td>{x.personal ? <>{pesos(x.personal)}<span>{x.suyos} clientes</span></> : 'No aplica'}</td><td><b>{pesos(x.total)}</b></td><td><button type="button" aria-pressed={!!p} onClick={() => pagaNomina(x.e.id, x.total)}>{p ? <><Check size={17} strokeWidth={3} />Pagada</> : 'Marcar pagada'}</button></td></tr>; })}</tbody></table></div></section>
  );
}
export default function Equipo({ s, t, de, alCoach }) {
  const [ve, setVe] = useState('personas');
  return <div className="sq"><nav aria-label="Equipo" className="sd-ops">{VE.map(([k, n]) => <button key={k} type="button" aria-pressed={ve === k} onClick={() => setVe(k)}>{n}</button>)}</nav>{ve === 'personas' ? <Personas s={s} t={t} de={de} alCoach={alCoach} /> : ve === 'clases' ? <Turnos key={de} s={s} t={t} de={de} /> : <Nomina s={s} de={de} />}</div>;
}
