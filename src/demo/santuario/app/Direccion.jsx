import { useState } from 'react';
import { CalendarX, Check, Copy, Search, Send, Trash2, X } from 'lucide-react';
import { DIAS, SUCURSALES, hora, pesos } from '../sucursales';
import { useAhora } from '../sitio/piezas';
import { CLIENTES, COACHES, FORMAS, NUMEROS, PRECIO, SOCIOS } from './datos';
import { avisar, borraAviso, cobra, horaDe, ponFecha, ponVisita, quitaFecha, quitaPago, useSeguimiento, visitas } from './almacen';
import { pulso, sesion } from './cuentas';
import { HORAS, ahorita, dice, gente, hoyK, masDias } from './dia';

// DIRECCIÓN. Cuatro secciones, como en Cri Cri: resumen, clientes, pagos y avisos. Se ven las tres sucursales juntas o una sola. Los números son de ejemplo.
// De Cri Cri: «Qué hacer hoy», los avisos ya escritos, el calendario de días cerrados y el recordatorio de pago listo para mandar. De Atlas: gente adentro, el mapa de horas llenas y la ficha del cliente. De Alma: el camino de cada visita hasta que se inscribe.
const TRES = ['santuario', 'elite', 'cancun']; const nom = (k) => (k === 'cancun' ? 'Cancún' : k === 'todas' ? 'Todas' : SUCURSALES[k].nombre); const SECC = [['resumen', 'Resumen'], ['clientes', 'Clientes'], ['pagos', 'Pagos'], ['avisos', 'Avisos y calendario']];
const suma = (l, c) => l.reduce((n, k) => n + NUMEROS[k][c], 0); const por = (a, b) => Math.round((a / b - 1) * 100); const debeYa = (s, q) => q.debe && !s.pagos[q.id];
const recordatorio = (q) => `Hola, ${q.nombre.split(' ')[0]}. Tu plan de ${q.plan.toLowerCase()} venció hace ${q.debe || 0} días. Son ${pesos(PRECIO[q.plan])}. Puedes pagarlo en la app o en recepción. Gracias.`;

function Resumen({ s, t, de, setDe, alCoach, ir }) {
  const { dia } = t; const ks = de === 'todas' ? TRES : [de]; const entra = suma(ks, 'entra'); const activos = suma(ks, 'activos'); const mas = Math.max(...TRES.map((k) => NUMEROS[k].entra)); const cual = de === 'todas' ? 'santuario' : de;
  const ahora = ks.map((k) => [k, ahorita(k, t)]); const hay = ahora.reduce((n, [, a]) => n + a.n, 0); const abierto = ahora.some(([, a]) => a.abierto); const mapa = DIAS.slice(0, 6).map((_, d) => gente(cual, d)); const tope = Math.max(...mapa.flat()); const llena = mapa.flatMap((f, d) => f.map((n, h) => [n, d, h])).reduce((a, b) => (b[0] > a[0] ? b : a));
  const coaches = COACHES.map((c) => { const suyos = CLIENTES.filter((q) => q.coach === c.id); let van = 0; let total = 0; suyos.forEach((q) => Object.keys(s.semanas[q.id]).filter((k) => Number(k) < dia).forEach((k) => { const x = sesion(s, q.id, k); van += x.van; total += x.total; })); return { ...c, n: suyos.length, hecho: total ? Math.round((van / total) * 100) : null, falta: suyos.filter((q) => pulso(s, q, dia).orden < 4 && pulso(s, q, dia).orden > 0).length }; }).filter((c) => c.n);
  const vis = visitas(); const nuevas = vis.filter((v) => !s.visitas[v.cuando] && (de === 'todas' || v.de === de)); const deben = SOCIOS.filter((q) => debeYa(s, q) && (de === 'todas' || q.de === de)); const vencen = SOCIOS.filter((q) => q.vence > 0 && q.vence <= 6 && (de === 'todas' || q.de === de)); const faltan = CLIENTES.filter((c) => pulso(s, c, dia).orden === 2); const fecha = s.fechas.find((f) => f.tipo === 'cerrado' && f.k >= hoyK() && f.k <= masDias(hoyK(), 10)); const avisada = fecha && s.avisos.some((a) => a.fecha === fecha.id);
  const toca = [...(fecha && !avisada ? [{ t: `Avisar que el ${dice(fecha.k).toLowerCase()} está cerrado`, d: `${fecha.titulo}. El aviso ya está escrito.`, ir: () => ir('avisos', fecha) }] : []), ...(deben.length ? [{ t: `Cobrar ${deben.length === 1 ? 'un mes vencido' : `${deben.length} meses vencidos`}`, d: deben.map((q) => q.nombre).join(' y '), ir: () => ir('pagos') }] : []), ...nuevas.slice(0, 2).map((v) => ({ t: `Recibir a ${v.nombre}`, d: `Visita en ${nom(v.de)}. ${v.dia}${v.hora ? `, ${hora(v.hora)}` : ''}`, ir: () => ir('clientes') })), ...(vencen.length ? [{ t: `Renovar ${vencen.length === 1 ? 'un plan' : `${vencen.length} planes`} esta semana`, d: vencen.map((q) => q.nombre).join(', '), ir: () => ir('pagos') }] : []), ...(de !== 'santuario' && de !== 'cancun' ? faltan.slice(0, 1).map((c) => ({ t: `Buscar a ${c.nombre}`, d: 'No ha venido esta semana', ir: () => alCoach(c.coach) })) : [])].slice(0, 5);
  return (
    <>
      <section className="sd-alto"><div><p>Ingresos del mes</p><strong>{pesos(entra)}</strong><span>{por(entra, suma(ks, 'entraAntes'))}% más que el mes pasado</span></div><div><p>Clientes activos</p><strong>{activos}</strong><span>{suma(ks, 'nuevos')} nuevos y {suma(ks, 'bajas')} bajas este mes</span></div><div><p>Adentro ahora</p><strong>{hay}</strong><span>{!abierto ? 'Cerrado a esta hora' : de === 'todas' ? ahora.map(([k, a]) => `${nom(k)} ${a.n}`).join(', ') : { tranquilo: 'Está tranquilo', normal: 'Ocupación normal', lleno: 'Está lleno' }[ahora[0][1].nivel]}</span></div></section>
      <section className="sd-toca"><h2>Pendientes de hoy</h2><ol>{toca.map((x) => <li key={x.t}><button type="button" onClick={x.ir}><b>{x.t}</b><span>{x.d}</span></button></li>)}{!toca.length && <li className="nada">No hay nada pendiente.</li>}</ol></section>
      <section className="sd-suc"><h2>Ingresos por sucursal</h2>{TRES.map((k) => { const n = NUMEROS[k]; return <button key={k} type="button" className={de !== 'todas' && de !== k ? 'no' : ''} onClick={() => setDe(de === k ? 'todas' : k)}><b>{nom(k)}</b><i style={{ '--v': n.entra / mas }} /><span>{pesos(n.entra)}</span><em>{n.activos} clientes</em></button>; })}</section>
      <section className="sd-mapa"><h2>Horas con más gente en {nom(cual)}</h2><p>Lo más lleno es el {DIAS[llena[1]].toLowerCase()} a las {hora(`${HORAS[llena[2]]}:00`, true)}, con {llena[0]} personas. {llena[0] >= 40 ? 'Conviene tener dos coaches a esa hora.' : 'Un coach alcanza en todas las horas.'}</p><div role="img" aria-label={`Personas por día y hora en ${nom(cual)}`}><u />{HORAS.map((h) => <small key={h}>{h % 3 === 0 ? hora(`${h}:00`, true).replace('.m.', 'm') : ''}</small>)}{mapa.map((f, d) => [<b key={`d${d}`}>{DIAS[d].slice(0, 3)}</b>, ...f.map((n, h) => <i key={`${d}${h}`} title={`${DIAS[d]}, ${hora(`${HORAS[h]}:00`, true)}: ${n} personas`} className={d === t.dia && h === Math.floor(t.min / 60) - 6 ? 'ya' : ''} style={{ '--v': n / tope }} />)])}</div></section>
      <section className="sd-coach"><h2>Coaches de Elite</h2>{coaches.map((c) => <button key={c.id} type="button" onClick={() => alCoach(c.id)}><b>{c.nombre}</b><span>{c.n} clientes</span><span>{c.hecho === null ? 'Empieza la semana' : `${c.hecho}% de las series hechas`}</span><em>{c.falta ? `${c.falta} por atender` : 'Al día'}</em></button>)}</section>
    </>
  );
}

function Ficha({ s, q, alCerrar, alCoach }) {
  const c = CLIENTES.find((k) => k.id === q.id); const p = s.pagos[q.id]; const e = s.entradas.find((x) => x.id === q.id); const m = s.medidas[q.id]?.at(-1);
  return (
    <article className="sd-ficha"><button type="button" aria-label="Cerrar" onClick={alCerrar}><X size={20} /></button><h2>{q.nombre}</h2><p>{q.plan}, {nom(q.de)}</p>
      <dl><div><dt>Pago</dt><dd>{p ? `Pagó hoy, ${p.forma.toLowerCase()}` : q.debe ? `Vencido hace ${q.debe} días` : `Vence en ${q.vence} días`}</dd></div><div><dt>Hoy</dt><dd>{e ? (e.sale === null ? `Adentro desde las ${horaDe(e.min)}` : `Salió a las ${horaDe(e.sale)}`) : 'No ha venido'}</dd></div>{q.usa && <div><dt>Clases de la semana</dt><dd>{q.usa[0]} de {q.usa[1]}</dd></div>}{c && <><div><dt>Coach</dt><dd>{COACHES.find((k) => k.id === c.coach).nombre}</dd></div><div><dt>Meta</dt><dd>{c.meta}</dd></div><div><dt>Vino en cuatro semanas</dt><dd>{c.vino.reduce((a, b) => a + b, 0)} días</dd></div></>}{m && <div><dt>Última medición</dt><dd>{m.peso} kg, {m.grasa}% de grasa</dd></div>}</dl>
      {c && <button type="button" className="sd-boton" onClick={() => alCoach(c.coach)}>Ver su programa</button>}</article>
  );
}
function Clientes({ s, de, alCoach }) {
  const [busca, setBusca] = useState(''); const [ve, setVe] = useState(null); const [vis] = useState(visitas); const n = busca.trim().toLowerCase(); const lista = SOCIOS.filter((q) => (de === 'todas' || q.de === de) && q.nombre.toLowerCase().includes(n)); const abierto = SOCIOS.find((q) => q.id === ve); const suyas = vis.filter((v) => de === 'todas' || v.de === de); const PASOS = [['', 'Agendó'], ['vino', 'Ya vino'], ['quedó', 'Se inscribió']];
  return (
    <>
      <section className="sd-lista"><h2>Clientes</h2><label><Search size={19} /><input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por nombre" aria-label="Buscar por nombre" /></label>
        <ul>{lista.map((q) => <li key={q.id}><button type="button" aria-pressed={ve === q.id} onClick={() => setVe(ve === q.id ? null : q.id)}><b>{q.nombre}</b><span>{q.plan}, {nom(q.de)}</span><em className={debeYa(s, q) ? 'mal' : ''}>{debeYa(s, q) ? 'Debe su mes' : s.pagos[q.id] ? 'Pagó hoy' : `Vence en ${q.vence} días`}</em></button></li>)}{!lista.length && <li className="nada">Nadie con ese nombre.</li>}</ul></section>
      {abierto ? <Ficha key={ve} s={s} q={abierto} alCerrar={() => setVe(null)} alCoach={alCoach} /> : (
        <section className="sd-visitas"><h2>Visitas del sitio</h2><p>Cada persona que agenda una visita queda aquí hasta que se inscribe.</p>
          <ul>{suyas.map((v) => { const va = s.visitas[v.cuando] || ''; return <li key={v.cuando}><b>{v.nombre}</b><span>{nom(v.de)}. {v.dia}{v.hora ? `, ${hora(v.hora)}` : ''}{v.plan ? `. Le interesa ${v.plan.toLowerCase()}` : ''}</span><div>{PASOS.map(([k, t]) => <button key={t} type="button" aria-pressed={va === k} onClick={() => ponVisita(v.cuando, k)}>{t}</button>)}</div></li>; })}{!suyas.length && <li className="nada">Todavía nadie agenda. Aparta una visita en el sitio y sale aquí.</li>}</ul></section>
      )}
    </>
  );
}
function Pagos({ s, de }) {
  const [abre, setAbre] = useState(null); const [copio, setCopio] = useState(null); const l = SOCIOS.filter((q) => de === 'todas' || q.de === de); const deben = l.filter((q) => debeYa(s, q)); const vencen = l.filter((q) => !q.debe && q.vence <= 14 && !s.pagos[q.id]).sort((a, b) => a.vence - b.vence); const hechos = Object.entries(s.pagos).map(([id, p]) => ({ id, ...p, q: SOCIOS.find((x) => x.id === id) || { nombre: s.entradas.find((e) => e.id === id)?.visita?.nombre || 'Visita', plan: 'Visita', de: s.entradas.find((e) => e.id === id)?.visita?.de || 'santuario' } })).filter((p) => p.k === hoyK() && (de === 'todas' || p.q.de === de)); const total = hechos.reduce((n, p) => n + p.monto, 0);
  const copia = (q) => { navigator.clipboard?.writeText(recordatorio(q)).catch(() => {}); setCopio(q.id); };
  const fila = (q, mal) => <li key={q.id}><b>{q.nombre}</b><span>{q.plan}, {nom(q.de)}. {mal ? `Venció hace ${q.debe} días` : `Vence en ${q.vence} días`}</span><em>{pesos(PRECIO[q.plan])}</em><div>{abre === q.id ? FORMAS.map((f) => <button key={f} type="button" onClick={() => { cobra(q.id, PRECIO[q.plan], f, 'dirección'); setAbre(null); }}>{f}</button>) : <button type="button" onClick={() => setAbre(q.id)}>Registrar pago</button>}{mal && abre !== q.id && <button type="button" className="claro" onClick={() => copia(q)}>{copio === q.id ? <Check size={16} /> : <Copy size={16} />}{copio === q.id ? 'Mensaje copiado' : 'Copiar recordatorio'}</button>}</div>{copio === q.id && <p>{recordatorio(q)}</p>}</li>;
  return (
    <>
      <section className="sd-cobros"><h2>Pagos vencidos</h2><ul>{deben.map((q) => fila(q, true))}{!deben.length && <li className="nada">Todos van al corriente.</li>}</ul><h2>Vencen en los próximos 14 días</h2><ul>{vencen.map((q) => fila(q, false))}{!vencen.length && <li className="nada">Ninguno por ahora.</li>}</ul></section>
      <section className="sd-corte"><h2>Corte de hoy</h2><strong>{pesos(total)}</strong><dl>{FORMAS.map((f) => <div key={f}><dt>{f}</dt><dd>{pesos(hechos.filter((p) => p.forma === f).reduce((n, p) => n + p.monto, 0))}</dd></div>)}</dl><ul>{hechos.map((p) => <li key={p.id}><b>{p.q.nombre}</b><span>{pesos(p.monto)}, {p.forma.toLowerCase()}, {p.hora}. Registró {p.de}</span><button type="button" aria-label={`Quitar el pago de ${p.q.nombre}`} onClick={() => quitaPago(p.id)}><Trash2 size={16} /></button></li>)}{!hechos.length && <li className="nada">Los pagos que registres aquí, en recepción o en la app salen en este corte.</li>}</ul></section>
    </>
  );
}
const LISTOS = [['Cambio de horario', 'Cambia el horario de una clase', 'La clase de las 7:30 a.m. empieza a las 8:00 a.m. toda esta semana.'], ['Mantenimiento', 'Mantenimiento de equipo', 'Mañana cambiamos las anillas. Mientras tanto puedes usar las barras y las paralelas.'], ['Evento', 'Reto de dominadas', 'El sábado hay reto de dominadas después de la última clase. Puedes traer a un amigo.']];
function Avisos({ s, de, fecha }) {
  const deCierre = (f) => ({ para: f.para, titulo: `Cerrado el ${dice(f.k).toLowerCase()}`, texto: `Por ${f.titulo}, el ${dice(f.k).toLowerCase()} no hay clases ni gimnasio abierto. Al día siguiente abrimos en horario normal.`, fecha: f.id });
  const [a, setA] = useState(() => (fecha ? deCierre(fecha) : { para: de, titulo: '', texto: '' })); const [f, setF] = useState({ k: masDias(hoyK(), 7), titulo: '', tipo: 'cerrado' }); const [ya, setYa] = useState(false); const total = (k) => (k === 'todas' ? suma(TRES, 'activos') : NUMEROS[k].activos); const lista = s.avisos.filter((x) => de === 'todas' || x.para === 'todas' || x.para === de); const fechas = s.fechas.filter((x) => x.k >= hoyK() && (de === 'todas' || x.para === 'todas' || x.para === de));
  const manda = (e) => { e.preventDefault(); if (!a.titulo.trim()) return; avisar({ ...a, titulo: a.titulo.trim(), texto: a.texto.trim() }); setA({ para: a.para, titulo: '', texto: '' }); setYa(true); setTimeout(() => setYa(false), 4000); };
  return (
    <>
      <section className="sd-aviso"><h2>Mandar un aviso</h2><p>Le llega a los clientes en su app.</p>
        <form onSubmit={manda}><div className="sd-ops">{['todas', ...TRES].map((k) => <button key={k} type="button" aria-pressed={a.para === k} onClick={() => setA({ ...a, para: k })}>{nom(k)}</button>)}</div><div className="sd-ops claro">{LISTOS.map(([n, t, x]) => <button key={n} type="button" onClick={() => setA({ ...a, titulo: t, texto: x, fecha: undefined })}>{n}</button>)}</div>
          <label>Título<input value={a.titulo} maxLength={70} onChange={(e) => setA({ ...a, titulo: e.target.value })} /></label><label>Mensaje<textarea rows={3} value={a.texto} maxLength={300} onChange={(e) => setA({ ...a, texto: e.target.value })} /></label>
          <button type="submit" className="sd-boton" disabled={!a.titulo.trim()}><Send size={17} />Enviar a {total(a.para)} clientes</button>{ya && <span role="status">Aviso enviado. Ya sale en la app.</span>}</form>
        <h2>Enviados</h2><ul>{lista.map((x) => <li key={x.id}><b>{x.titulo}</b><span>{x.texto}</span><em>{nom(x.para)}. {x.cuando}</em><button type="button" aria-label={`Borrar el aviso ${x.titulo}`} onClick={() => borraAviso(x.id)}><Trash2 size={16} /></button></li>)}{!lista.length && <li className="nada">No has mandado avisos.</li>}</ul></section>
      <section className="sd-fechas"><h2>Calendario</h2><p>Los días cerrados y los eventos salen en la app de los clientes.</p>
        <ul>{fechas.map((x) => <li key={x.id}><time>{dice(x.k, 'corto')}</time><b>{x.titulo}</b><span>{x.tipo === 'cerrado' ? 'Cerrado' : 'Evento'}, {nom(x.para).toLowerCase() === 'todas' ? 'todas las sucursales' : nom(x.para)}</span>{x.tipo === 'cerrado' && !s.avisos.some((q) => q.fecha === x.id) ? <button type="button" className="texto" onClick={() => setA(deCierre(x))}>Avisar</button> : <i />}<button type="button" aria-label={`Quitar ${x.titulo}`} onClick={() => quitaFecha(x.id)}><Trash2 size={16} /></button></li>)}</ul>
        <form onSubmit={(e) => { e.preventDefault(); if (!f.titulo.trim() || !f.k) return; ponFecha({ ...f, titulo: f.titulo.trim(), para: de }); setF({ ...f, titulo: '' }); }}><h3><CalendarX size={19} />Agregar una fecha</h3><div className="sd-ops">{[['cerrado', 'Día cerrado'], ['evento', 'Evento']].map(([k, t]) => <button key={k} type="button" aria-pressed={f.tipo === k} onClick={() => setF({ ...f, tipo: k })}>{t}</button>)}</div><label>Fecha<input type="date" value={f.k} min={hoyK()} onChange={(e) => setF({ ...f, k: e.target.value })} /></label><label>Nombre<input value={f.titulo} maxLength={50} onChange={(e) => setF({ ...f, titulo: e.target.value })} /></label><button type="submit" className="sd-boton" disabled={!f.titulo.trim()}>Agregar al calendario</button></form></section>
    </>
  );
}

export default function Direccion({ alCoach }) {
  const s = useSeguimiento(); const t = useAhora(); const [de, setDe] = useState('todas'); const [ve, setVe] = useState('resumen'); const [fecha, setFecha] = useState(null); const ir = (k, f = null) => { setFecha(f); setVe(k); window.scrollTo({ top: 0 }); };
  return (
    <div className="sd">
      <header><h1>Dirección</h1><nav aria-label="Secciones">{SECC.map(([k, n]) => <button key={k} type="button" aria-current={ve === k} onClick={() => ir(k)}>{n}</button>)}</nav><div aria-label="Sucursal" role="group">{['todas', ...TRES].map((k) => <button key={k} type="button" aria-pressed={de === k} onClick={() => setDe(k)}>{nom(k)}</button>)}</div></header>
      <div className={`sd-cuerpo ${ve}`} key={ve}>{ve === 'resumen' ? <Resumen s={s} t={t} de={de} setDe={setDe} alCoach={alCoach} ir={ir} /> : ve === 'clientes' ? <Clientes s={s} de={de} alCoach={alCoach} /> : ve === 'pagos' ? <Pagos s={s} de={de} /> : <Avisos key={fecha?.id || de} s={s} de={de} fecha={fecha} />}</div>
    </div>
  );
}
