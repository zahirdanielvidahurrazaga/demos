import { useEffect, useState } from 'react';
import { GRADOS, NIVELES, grado, leidos, plural, publicar } from '../datos';
import { decir } from '../util';
import { Interruptor } from '../comun';
import { Amigo } from '../marca';

const paraQuien = (p) => (p === 'todos' ? 'Toda la escuela' : NIVELES[p] || grado(p).nombre);
const Marca = ({ para }) => (NIVELES[para] || para === 'todos' ? <span className="cc-av-marca" style={{ background: '#CDEBD0' }}><Amigo de="grillo" cara /></span> : <span className="cc-av-marca" style={{ background: grado(para).claro }}><Amigo de={grado(para).animal} cara /></span>);

// `de` fijo y `grupo` fijo cuando lo usa la maestra
export default function Avisos({ e, grupo, de = 'Dirección' }) {
  const [f, setF] = useState({ para: grupo || 'todos', titulo: '', texto: '', pide: true }); const [, pinta] = useState(0);
  useEffect(() => { const t = setInterval(() => pinta((x) => x + 1), 1500); return () => clearInterval(t); }, []);
  const manda = (ev) => { ev.preventDefault(); if (!f.titulo.trim()) return; publicar({ para: f.para, de, titulo: f.titulo.trim(), texto: f.texto.trim(), pide: f.pide }); decir(`Aviso enviado a ${paraQuien(f.para).toLowerCase()}.`); setF({ ...f, titulo: '', texto: '' }); };
  const lista = grupo ? e.avisos.filter((a) => a.para === grupo || a.para === 'todos' || a.para === grado(grupo).nivel) : e.avisos;
  return (
    <div className="cc-av">
      {!grupo && <header className="cc-p-cab"><h1>Avisos</h1></header>}
      <div className="cc-av-dos">
        <form className="cc-caja cc-pila" onSubmit={manda}>
          {!grupo && <fieldset className="cc-av-para"><legend>Para</legend><button type="button" className="todos" aria-pressed={f.para === 'todos'} onClick={() => setF({ ...f, para: 'todos' })}>Todos</button>{Object.entries(NIVELES).map(([id, n]) => <button key={id} type="button" className="todos" aria-pressed={f.para === id} onClick={() => setF({ ...f, para: id })}>{n}</button>)}{GRADOS.map((g) => <button key={g.id} type="button" aria-pressed={f.para === g.id} onClick={() => setF({ ...f, para: g.id })} style={{ '--p': g.claro }} title={g.nombre} aria-label={g.nombre}><Amigo de={g.animal} /></button>)}</fieldset>}
          <label className="cc-campo">Título<input value={f.titulo} maxLength={70} onChange={(ev) => setF({ ...f, titulo: ev.target.value })} placeholder="Mañana salimos a las 12:30" /></label>
          <label className="cc-campo">Mensaje<textarea value={f.texto} maxLength={400} onChange={(ev) => setF({ ...f, texto: ev.target.value })} placeholder="Lo que tienen que saber y qué tienen que hacer." /></label>
          <Interruptor prendido={f.pide} alCambiar={(x) => setF({ ...f, pide: x })} nota="Sabes quién ya lo leyó y quién no.">Pedir que toquen «Enterado»</Interruptor>
          <div className="cc-av-vista"><Marca para={f.para} /><p><b>{f.titulo || 'Así les llega al teléfono'}</b><span>{f.texto || `${de}, para ${paraQuien(f.para).toLowerCase()}`}</span></p></div>
          <button type="submit" className="cc-boton" disabled={!f.titulo.trim()}>Enviar a {paraQuien(f.para).toLowerCase()}</button>
        </form>
        <ul className="cc-av-lista">
          {lista.map((a) => { const n = leidos(a, e); return (
            <li key={a.id}><Marca para={a.para} /><div><h3>{a.titulo}</h3><p>{a.texto}</p><p className="cc-av-de">{a.de} para {paraQuien(a.para).toLowerCase()}. {a.hace}</p>
              <p className="cc-av-leido"><i style={{ '--v': n / a.total }} /><span><b>{n}</b> de {plural(a.total, 'familia', 'familias')}{n < a.total && a.pide ? <button type="button" className="cc-enlace" onClick={() => decir(`Recordatorio enviado a ${plural(a.total - n, 'familia', 'familias')}.`)}>Recordar a {a.total - n}</button> : ''}</span></p></div></li>
          ); })}
        </ul>
      </div>
    </div>
  );
}
