import { useState } from 'react';
import { CalendarX, Send, Trash2 } from 'lucide-react';
import { NUMEROS } from '../datos';
import { avisar, borraAviso, ponFecha, quitaFecha } from '../almacen';
import { dice, hoyK, masDias } from '../dia';
import { TRES, nom, suma } from './comun';

// AVISOS Y CALENDARIO: lo que se manda aquí le llega a los clientes en su app; los días cerrados también salen en el sitio.
const LISTOS = [['Cambio de horario', 'Cambia el horario de una clase', 'La clase de las 7:30 a.m. empieza a las 8:00 a.m. toda esta semana.'], ['Mantenimiento', 'Mantenimiento de equipo', 'Mañana cambiamos las anillas. Mientras tanto puedes usar las barras y las paralelas.'], ['Evento', 'Reto de dominadas', 'El sábado hay reto de dominadas después de la última clase. Puedes traer a un amigo.']];
export default function Avisos({ s, de, fecha }) {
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
      <section className="sd-fechas"><h2>Calendario</h2><p>Las fechas salen en la app de los clientes. Los días cerrados también salen en el sitio.</p>
        <ul>{fechas.map((x) => <li key={x.id}><time>{dice(x.k, 'corto')}</time><b>{x.titulo}</b><span>{x.tipo === 'cerrado' ? 'Cerrado' : 'Evento'}, {nom(x.para).toLowerCase() === 'todas' ? 'todas las sucursales' : nom(x.para)}</span>{x.tipo === 'cerrado' && !s.avisos.some((q) => q.fecha === x.id) ? <button type="button" className="texto" onClick={() => setA(deCierre(x))}>Avisar</button> : <i />}<button type="button" aria-label={`Quitar ${x.titulo}`} onClick={() => quitaFecha(x.id)}><Trash2 size={16} /></button></li>)}</ul>
        <form onSubmit={(e) => { e.preventDefault(); if (!f.titulo.trim() || !f.k) return; ponFecha({ ...f, titulo: f.titulo.trim(), para: de }); setF({ ...f, titulo: '' }); }}><h3><CalendarX size={19} />Agregar una fecha</h3><div className="sd-ops">{[['cerrado', 'Día cerrado'], ['evento', 'Evento']].map(([k, t]) => <button key={k} type="button" aria-pressed={f.tipo === k} onClick={() => setF({ ...f, tipo: k })}>{t}</button>)}</div><label>Fecha<input type="date" value={f.k} min={hoyK()} onChange={(e) => setF({ ...f, k: e.target.value })} /></label><label>Nombre<input value={f.titulo} maxLength={50} onChange={(e) => setF({ ...f, titulo: e.target.value })} /></label><button type="submit" className="sd-boton" disabled={!f.titulo.trim()}>Agregar al calendario</button></form></section>
    </>
  );
}
