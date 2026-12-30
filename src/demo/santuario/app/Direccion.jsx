import { useState } from 'react';
import { DIAS, hora, pesos } from '../sucursales';
import { useAhora } from '../sitio/piezas';
import { CLIENTES, COACHES, NUMEROS } from './datos';
import { adentro, socios, useSeguimiento, visitas } from './almacen';
import { pulso, sesion } from './cuentas';
import { debe } from './membresia';
import { andaEn, primero } from './equipo';
import { HORAS, dice, gente, hoyK, masDias } from './dia';
import { TRES, nom, por, suma } from './direccion/comun';
import Clientes from './direccion/Clientes';
import Pagos from './direccion/Pagos';
import Equipo from './direccion/Equipo';
import Reportes from './direccion/Reportes';
import Avisos from './direccion/Avisos';
import './direccion/direccion.css';

// DIRECCIÓN. Seis secciones: resumen, clientes, pagos, equipo, reportes y avisos. Se ven las tres sucursales juntas o una sola. Los números son de ejemplo.
// De Cri Cri: los pendientes de hoy, los avisos ya escritos, el calendario de días cerrados y el mensaje de pago listo para mandar. De Atlas: gente adentro, el mapa de horas llenas y la ficha del cliente. De Alma: el camino de cada visita hasta que se inscribe. De Be Fit: los cobros que se hacen solos.
const SECC = [['resumen', 'Resumen'], ['clientes', 'Clientes'], ['pagos', 'Pagos'], ['equipo', 'Equipo'], ['reportes', 'Reportes'], ['avisos', 'Avisos y calendario']];

function Resumen({ s, t, de, setDe, alCoach, ir }) {
  const { dia } = t; const ks = de === 'todas' ? TRES : [de]; const entra = suma(ks, 'entra'); const activos = suma(ks, 'activos'); const mas = Math.max(...TRES.map((k) => NUMEROS[k].entra)); const cual = de === 'todas' ? 'santuario' : de;
  const ahora = ks.map((k) => [k, adentro(s, k)]); const hay = ahora.reduce((n, [, a]) => n + a, 0); const mapa = DIAS.slice(0, 6).map((_, d) => gente(cual, d)); const tope = Math.max(...mapa.flat()); const llena = mapa.flatMap((f, d) => f.map((n, h) => [n, d, h])).reduce((a, b) => (b[0] > a[0] ? b : a));
  const coaches = COACHES.map((c) => { const suyos = CLIENTES.filter((q) => q.coach === c.id); let van = 0; let total = 0; suyos.forEach((q) => Object.keys(s.semanas[q.id]).filter((k) => Number(k) < dia).forEach((k) => { const x = sesion(s, q.id, k); van += x.van; total += x.total; })); return { ...c, n: suyos.length, hecho: total ? Math.round((van / total) * 100) : null, falta: suyos.filter((q) => pulso(s, q, dia).orden < 4 && pulso(s, q, dia).orden > 0).length }; }).filter((c) => c.n);
  const vis = visitas(); const nuevas = vis.filter((v) => !s.visitas[v.cuando] && (de === 'todas' || v.de === de)); const mios = socios(s).filter((q) => de === 'todas' || q.de === de); const mal = mios.filter((q) => s.membresias[q.id].estado === 'rechazada'); const deben = mios.filter((q) => debe(s, q.id) && !mal.includes(q)); const lejos = mios.filter((q) => q.falta >= 10); const sin = ks.flatMap((k) => Object.entries(s.turnos[k]).flatMap(([d, hs]) => Object.entries(hs).filter(([, id]) => !s.equipo.some((e) => e.id === id)).map(([h]) => [k, Number(d), h]))); const tarde = s.equipo.filter((e) => ks.includes(e.de) && andaEn(s, e, t).tono === 'mal'); const enTurno = s.equipo.filter((e) => ks.includes(e.de) && andaEn(s, e, t).tono === 'bien'); const papeles = s.equipo.filter((e) => ks.includes(e.de) && !e.papeles.contrato); const faltan = CLIENTES.filter((c) => pulso(s, c, dia).orden === 2); const fecha = s.fechas.find((f) => f.tipo === 'cerrado' && f.k >= hoyK() && f.k <= masDias(hoyK(), 10)); const avisada = fecha && s.avisos.some((a) => a.fecha === fecha.id);
  const toca = [...(fecha && !avisada ? [{ t: `Avisar que el ${dice(fecha.k).toLowerCase()} está cerrado`, d: `${fecha.titulo}. El aviso ya está escrito.`, ir: () => ir('avisos', fecha) }] : []), ...(tarde.length ? [{ t: `${tarde.map((e) => primero(e.nombre)).join(' y ')} no ${tarde.length === 1 ? 'ha' : 'han'} llegado`, d: `${tarde[0].puesto} en ${nom(tarde[0].de)}`, ir: () => ir('equipo') }] : []), ...(sin.length ? [{ t: `Poner coach a ${sin.length === 1 ? 'una clase' : `${sin.length} clases`}`, d: `${nom(sin[0][0])}, ${DIAS[sin[0][1]].toLowerCase()} a las ${hora(sin[0][2])}`, ir: () => ir('equipo') }] : []), ...(mal.length ? [{ t: `Recuperar ${mal.length === 1 ? 'un cobro rechazado' : `${mal.length} cobros rechazados`}`, d: mal.map((q) => q.nombre).join(' y '), ir: () => ir('pagos') }] : []), ...(deben.length ? [{ t: `Cobrar ${deben.length === 1 ? 'un mes vencido' : `${deben.length} meses vencidos`}`, d: deben.map((q) => q.nombre).join(' y '), ir: () => ir('pagos') }] : []), ...nuevas.slice(0, 2).map((v) => ({ t: v.dia === 'Hoy' ? `Recibir a ${v.nombre}` : `Confirmar la visita de ${v.nombre}`, d: `${nom(v.de)}. ${v.dia}${v.hora ? `, ${hora(v.hora)}` : ''}`, ir: () => ir('clientes') })), ...(lejos.length ? [{ t: `Escribirle a ${lejos.length === 1 ? 'un cliente' : `${lejos.length} clientes`} que no ${lejos.length === 1 ? 'ha' : 'han'} venido`, d: lejos.map((q) => q.nombre).join(', '), ir: () => ir('clientes', 'faltan') }] : []), ...(papeles.length ? [{ t: `Falta el contrato de ${papeles.map((e) => primero(e.nombre)).join(' y ')}`, d: 'Está en Equipo, en su ficha', ir: () => ir('equipo') }] : []), ...(de !== 'santuario' && de !== 'cancun' ? faltan.slice(0, 1).map((c) => ({ t: `Buscar a ${c.nombre}`, d: 'No ha venido esta semana', ir: () => alCoach(c.coach) })) : [])].slice(0, 6);
  return (
    <>
      <section className="sd-alto"><div><p>Ingresos del mes</p><strong>{pesos(entra)}</strong><span>{por(entra, suma(ks, 'entraAntes'))}% más que el mes pasado</span></div><div><p>Clientes activos</p><strong>{activos}</strong><span>{suma(ks, 'nuevos')} nuevos y {suma(ks, 'bajas')} bajas este mes</span></div><div><p>Adentro ahora</p><strong>{hay}</strong><span>{de === 'todas' ? ahora.map(([k, a]) => `${nom(k)} ${a}`).join(', ') : 'Según el lector de la entrada'}</span></div></section>
      <section className="sd-toca"><h2>Pendientes de hoy</h2><ol>{toca.map((x) => <li key={x.t}><button type="button" onClick={x.ir}><b>{x.t}</b><span>{x.d}</span></button></li>)}{!toca.length && <li className="nada">No hay nada pendiente.</li>}</ol></section>
      <section className="sd-suc"><h2>Ingresos por sucursal</h2>{TRES.map((k) => { const n = NUMEROS[k]; return <button key={k} type="button" className={de !== 'todas' && de !== k ? 'no' : ''} onClick={() => setDe(de === k ? 'todas' : k)}><b>{nom(k)}</b><i style={{ '--v': n.entra / mas }} /><span>{pesos(n.entra)}</span><em>{n.activos} clientes</em></button>; })}</section>
      <section className="sd-mapa"><h2>Horas con más gente en {nom(cual)}</h2><p>Lo más lleno es el {DIAS[llena[1]].toLowerCase()} a las {hora(`${HORAS[llena[2]]}:00`, true)}, con {llena[0]} personas. {llena[0] >= 40 ? 'Conviene tener dos coaches a esa hora.' : 'Un coach alcanza en todas las horas.'}</p><div role="img" aria-label={`Personas por día y hora en ${nom(cual)}`}><u />{HORAS.map((h) => <small key={h}>{h % 3 === 0 ? hora(`${h}:00`, true).replace('.m.', 'm') : ''}</small>)}{mapa.map((f, d) => [<b key={`d${d}`}>{DIAS[d].slice(0, 3)}</b>, ...f.map((n, h) => <i key={`${d}${h}`} title={`${DIAS[d]}, ${hora(`${HORAS[h]}:00`, true)}: ${n} personas`} className={d === t.dia && h === Math.floor(t.min / 60) - 6 ? 'ya' : ''} style={{ '--v': n / tope }} />)])}</div></section>
      <section className="sd-turno"><h2>Trabajando ahorita</h2><ul>{enTurno.map((e) => <li key={e.id}><b>{e.nombre}</b><span>{e.puesto}, {nom(e.de)}</span><em>{andaEn(s, e, t).t}</em></li>)}{!enTurno.length && <li className="nada">No hay nadie en turno. {t.min < 360 || t.min > 1290 ? 'El gimnasio está cerrado.' : ''}</li>}</ul><button type="button" className="sd-boton claro" onClick={() => ir('equipo')}>Ver todo el equipo</button></section>
      {(de === 'todas' || de === 'elite') && <section className="sd-coach"><h2>Seguimiento de clientes personales</h2>{coaches.map((c) => <button key={c.id} type="button" onClick={() => alCoach(c.id)}><b>{c.nombre}</b><span>{c.n} clientes</span><span>{c.hecho === null ? 'Empieza la semana' : `${c.hecho}% de las series hechas`}</span><em>{c.falta ? `${c.falta} por atender` : 'Al día'}</em></button>)}</section>}
    </>
  );
}

export default function Direccion({ alCoach }) {
  const s = useSeguimiento(); const t = useAhora(); const [de, setDe] = useState('todas'); const [ve, setVe] = useState('resumen'); const [dato, setDato] = useState(null); const ir = (k, x = null) => { setDato(x); setVe(k); window.scrollTo({ top: 0 }); }; const avisosPago = socios(s).filter((q) => debe(s, q.id)).length;
  return (
    <div className="sd">
      <header><h1>Dirección</h1><nav aria-label="Secciones">{SECC.map(([k, n]) => <button key={k} type="button" aria-current={ve === k} onClick={() => ir(k)}>{n}{k === 'pagos' && avisosPago > 0 && <em>{avisosPago}</em>}</button>)}</nav><div aria-label="Sucursal" role="group">{['todas', ...TRES].map((k) => <button key={k} type="button" aria-pressed={de === k} onClick={() => setDe(k)}>{nom(k)}</button>)}</div></header>
      <div className={`sd-cuerpo ${ve}`} key={ve}>{ve === 'resumen' ? <Resumen s={s} t={t} de={de} setDe={setDe} alCoach={alCoach} ir={ir} /> : ve === 'clientes' ? <Clientes s={s} de={de} filtro={dato || 'todos'} alCoach={alCoach} ir={ir} /> : ve === 'pagos' ? <Pagos s={s} de={de} /> : ve === 'equipo' ? <Equipo s={s} t={t} de={de} alCoach={alCoach} /> : ve === 'reportes' ? <Reportes s={s} de={de} /> : <Avisos key={dato?.id || de} s={s} de={de} fecha={dato} />}</div>
    </div>
  );
}
