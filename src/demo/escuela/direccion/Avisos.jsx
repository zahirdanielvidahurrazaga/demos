import { useEffect, useState } from 'react';
import { GRADOS, NIVELES, grado, leidos, plural, publicar } from '../datos';
import { decir } from '../util';
import { Interruptor } from '../comun';
import { Animal, Hojas } from '../marca';

const paraQuien = (p) => (p === 'todos' ? 'Toda la escuela' : NIVELES[p] || grado(p).nombre);
const Marca = ({ para }) => (NIVELES[para] || para === 'todos' ? <span className="am-av-marca" style={{ background: '#2342D6' }}><Hojas size={26} color="#fff" /></span> : <span className="am-av-marca" style={{ background: grado(para).papel }}><Animal de={grado(para).animal} /></span>);

// `de` fijo y `grupo` fijo cuando lo usa la maestra
export default function Avisos({ e, grupo, de = 'Dirección' }) {
  const [f, setF] = useState({ para: grupo || 'todos', titulo: '', texto: '', pide: true }); const [, pinta] = useState(0);
  useEffect(() => { const t = setInterval(() => pinta((x) => x + 1), 1500); return () => clearInterval(t); }, []);
  const manda = (ev) => { ev.preventDefault(); if (!f.titulo.trim()) return; publicar({ para: f.para, de, titulo: f.titulo.trim(), texto: f.texto.trim(), pide: f.pide }); decir(`Aviso enviado a ${paraQuien(f.para).toLowerCase()}.`); setF({ ...f, titulo: '', texto: '' }); };
  const lista = grupo ? e.avisos.filter((a) => a.para === grupo || a.para === 'todos' || a.para === grado(grupo).nivel) : e.avisos;
  return (
    <div className="am-av">
      {!grupo && <header className="am-p-cab"><h1>Avisos</h1></header>}
      <div className="am-av-dos">
        <form className="am-caja am-pila" onSubmit={manda}>
          {!grupo && <fieldset className="am-av-para"><legend>Para</legend><button type="button" className="todos" aria-pressed={f.para === 'todos'} onClick={() => setF({ ...f, para: 'todos' })}>Todos</button>{Object.entries(NIVELES).map(([id, n]) => <button key={id} type="button" className="todos" aria-pressed={f.para === id} onClick={() => setF({ ...f, para: id })}>{n}</button>)}{GRADOS.map((g) => <button key={g.id} type="button" aria-pressed={f.para === g.id} onClick={() => setF({ ...f, para: g.id })} style={{ '--p': g.papel }} title={g.nombre} aria-label={g.nombre}><Animal de={g.animal} /></button>)}</fieldset>}
          <label className="am-campo">Título<input value={f.titulo} maxLength={70} onChange={(ev) => setF({ ...f, titulo: ev.target.value })} placeholder="Mañana salimos a las 12:30" /></label>
          <label className="am-campo">Mensaje<textarea value={f.texto} maxLength={400} onChange={(ev) => setF({ ...f, texto: ev.target.value })} placeholder="Lo que tienen que saber y qué tienen que hacer." /></label>
          <Interruptor prendido={f.pide} alCambiar={(x) => setF({ ...f, pide: x })} nota="Sabes quién ya lo leyó y quién no.">Pedir que toquen «Enterado»</Interruptor>
          <div className="am-av-vista"><Marca para={f.para} /><p><b>{f.titulo || 'Así les llega al teléfono'}</b><span>{f.texto || `${de}, para ${paraQuien(f.para).toLowerCase()}`}</span></p></div>
          <button type="submit" className="am-boton" disabled={!f.titulo.trim()}>Enviar a {paraQuien(f.para).toLowerCase()}</button>
        </form>
        <ul className="am-av-lista">
          {lista.map((a) => { const n = leidos(a, e); return (
            <li key={a.id}><Marca para={a.para} /><div><h3>{a.titulo}</h3><p>{a.texto}</p><p className="am-av-de">{a.de} para {paraQuien(a.para).toLowerCase()}. {a.hace}</p>
              <p className="am-av-leido"><i style={{ '--v': n / a.total }} /><span><b>{n}</b> de {plural(a.total, 'familia', 'familias')}{n < a.total && a.pide ? <button type="button" className="am-enlace" onClick={() => decir(`Recordatorio enviado a ${plural(a.total - n, 'familia', 'familias')}.`)}>Recordar a {a.total - n}</button> : ''}</span></p></div></li>
          ); })}
        </ul>
      </div>
    </div>
  );
}
