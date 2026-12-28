import { useEffect, useRef, useState } from 'react';
import { Check, Phone, Printer } from 'lucide-react';
import { GRADOS, NIVELES, cuentaAviso, familiasDe, grado, juntos, marcarEntrega, plural, publicar } from '../datos';
import { QUIETO, decir } from '../util';
import { Interruptor } from '../comun';
import { Amigo, Retrato } from '../marca';
import Imprenta from '../imprenta';
import HojasAviso from './HojasAviso';

const paraQuien = (p) => (p === 'todos' ? 'Toda la escuela' : NIVELES[p] || grado(p).nombre);
const Marca = ({ para }) => (NIVELES[para] || para === 'todos' ? <span className="cc-av-marca" style={{ background: '#CDEBD0' }}><Amigo de="grillo" cara /></span> : <span className="cc-av-marca" style={{ background: grado(para).claro }}><Amigo de={grado(para).animal} cara /></span>);
// los que se mandan con prisa, ya escritos
const LISTOS = [
  { id: 'lluvia', nombre: 'Está lloviendo', titulo: 'Está lloviendo: esperen en su coche', texto: 'No hace falta bajarse. En cuanto los veamos llegar les llevamos a sus hijos.', hoy: true },
  { id: 'antes', nombre: 'Hoy salen antes', titulo: 'Hoy salimos a las 12:30', texto: 'Avísennos si alguien más va a venir por ellos.', hoy: true },
  { id: 'libre', nombre: 'Mañana no hay clases', titulo: 'Mañana no hay clases', texto: 'Nos vemos el siguiente día a la hora de siempre.' },
];
const reparto = (n) => juntos([n.app && `${n.app} por la app`, n.papel && `${n.papel} en papel`, n.llamada && `${n.llamada} por llamada`].filter(Boolean));

// Quién no usa la app: su hoja va en la mochila o se le llama. Aquí se ve a quién le falta y se palomea.
function SinApp({ e, av, sin }) {
  const [papel, setPapel] = useState(null); const faltan = sin.filter((f) => f.estado !== 'enterada'); const porImprimir = sin.filter((f) => f.canal === 'papel' && !f.estado); const van = sin.length - faltan.length;
  const ya = (f) => { marcarEntrega(av.id, [f.familia], 'enterada'); decir(`Anotado: la familia de ${juntos(f.ninos.map((a) => a.nombre))} ya se enteró.`, { texto: 'Deshacer', hacer: () => marcarEntrega(av.id, [f.familia], f.estado) }); };
  return (
    <div className="cc-av-sin">
      <p><span><b>{plural(sin.length, 'familia', 'familias')} sin app</b>{faltan.length ? (van ? `. ${van} ya ${van === 1 ? 'se enteró' : 'se enteraron'}.` : '') : sin.length > 1 ? '. Ya se enteraron todas.' : '. Ya se enteró.'}</span>{porImprimir.length > 0 && <button type="button" className="cc-boton claro chico" disabled={!!papel} onClick={() => setPapel(porImprimir)}><Printer size={16} /> Imprimir {plural(porImprimir.length, 'hoja', 'hojas')}</button>}</p>
      {faltan.length > 0 && <ul>{faltan.map((f) => (
        <li key={f.familia}><span className="cc-al-cara" style={{ background: grado(f.ninos[0].grado).claro }}><Retrato a={f.ninos[0]} chico alt="" /></span>
          <span><b>{juntos(f.ninos.map((a) => a.nombre))}</b><small>{f.canal === 'llamada' ? `Llamar a ${f.tutor.corto || f.tutor.nombre.split(' ')[0]}` : f.estado === 'impresa' ? 'Hoja en su mochila' : 'Hoja por imprimir'}</small></span>
          {f.canal === 'llamada' && <a className="cc-boton claro chico" href={`tel:${f.tutor.tel.replace(/\s/g, '')}`} aria-label={`Llamar a ${f.tutor.nombre}`}><Phone size={16} /> {f.tutor.tel}</a>}
          {f.canal === 'papel' && f.estado === 'impresa' && <button type="button" className="cc-enlace" onClick={() => setPapel([f])} disabled={!!papel}>Otra hoja</button>}
          {(f.canal === 'llamada' || f.estado === 'impresa') && <button type="button" className="cc-boton claro chico" onClick={() => ya(f)}><Check size={16} strokeWidth={3} /> {f.canal === 'llamada' ? 'Ya le avisé' : 'Regresó firmada'}</button>}</li>
      ))}</ul>}
      {papel && <Imprenta alTerminar={() => { marcarEntrega(av.id, papel.filter((f) => !f.estado).map((f) => f.familia), 'impresa'); decir(`${plural(papel.length, 'hoja lista', 'hojas listas')} para la mochila.`); setPapel(null); }}><HojasAviso e={e} av={av} familias={papel} /></Imprenta>}
    </div>
  );
}

// `de` fijo y `grupo` fijo cuando lo usa la maestra
export default function Avisos({ e, grupo, de = 'Dirección' }) {
  const [f, setF] = useState({ para: grupo || 'todos', titulo: '', texto: '', pide: true, hoy: false }); const [, pinta] = useState(0); const mandados = useRef(null);
  useEffect(() => { const t = setInterval(() => pinta((x) => x + 1), 1500); return () => clearInterval(t); }, []);
  const toca = familiasDe(e, f.para).reduce((n, x) => { const c = x.canal === 'papel' && f.hoy ? 'llamada' : x.canal; return { ...n, [c]: (n[c] || 0) + 1 }; }, {}); const sinApp = (toca.papel || 0) + (toca.llamada || 0);
  const manda = (ev) => { ev.preventDefault(); if (!f.titulo.trim()) return; publicar({ para: f.para, de, titulo: f.titulo.trim(), texto: f.texto.trim(), pide: f.pide, hoy: f.hoy }); decir(sinApp ? 'Enviado. Aquí ves a quién le toca papel o llamada.' : `Aviso enviado a ${paraQuien(f.para).toLowerCase()}.`); requestAnimationFrame(() => mandados.current?.scrollIntoView({ block: 'start', behavior: QUIETO ? 'auto' : 'smooth' })); setF({ ...f, titulo: '', texto: '', hoy: false }); };
  const lista = grupo ? e.avisos.filter((a) => a.para === grupo || a.para === 'todos' || a.para === grado(grupo).nivel) : e.avisos;
  return (
    <div className="cc-av">
      {!grupo && <h1 className="cc-oculto">Avisos</h1>}
      <div className="cc-av-dos">
        <form className="cc-caja cc-pila" onSubmit={manda}>
          {!grupo && <fieldset className="cc-av-para"><legend>Para</legend><button type="button" className="todos" aria-pressed={f.para === 'todos'} onClick={() => setF({ ...f, para: 'todos' })}>Todos</button>{Object.entries(NIVELES).map(([id, n]) => <button key={id} type="button" className="todos" aria-pressed={f.para === id} onClick={() => setF({ ...f, para: id })}>{n}</button>)}{GRADOS.map((g) => <button key={g.id} type="button" aria-pressed={f.para === g.id} onClick={() => setF({ ...f, para: g.id })} style={{ '--p': g.claro }} title={g.nombre} aria-label={g.nombre}><Amigo de={g.animal} /></button>)}</fieldset>}
          {!grupo && <div className="cc-av-listos" role="group" aria-label="Avisos ya escritos">{LISTOS.map((x) => <button key={x.id} type="button" onClick={() => setF({ ...f, titulo: x.titulo, texto: x.texto, hoy: !!x.hoy })}>{x.nombre}</button>)}</div>}
          <label className="cc-campo">Título<input value={f.titulo} maxLength={70} onChange={(ev) => setF({ ...f, titulo: ev.target.value })} placeholder="Mañana salimos a las 12:30" /></label>
          <label className="cc-campo">Mensaje<textarea value={f.texto} maxLength={400} onChange={(ev) => setF({ ...f, texto: ev.target.value })} placeholder="Lo que tienen que saber y qué tienen que hacer." /></label>
          <div><Interruptor prendido={f.pide} alCambiar={(x) => setF({ ...f, pide: x })} nota="Sabes quién ya lo leyó y quién no.">Pedir que toquen «Enterado»</Interruptor>
            <Interruptor prendido={f.hoy} alCambiar={(x) => setF({ ...f, hoy: x })} nota="A quien no usa la app se le llama: la hoja le llegaría hasta la salida.">Es para hoy mismo</Interruptor></div>
          <div className="cc-av-vista"><Marca para={f.para} /><p><b>{f.titulo || 'Así les llega al teléfono'}</b><span>{f.texto || `${de}, para ${paraQuien(f.para).toLowerCase()}`}</span></p></div>
          <div><button type="submit" className="cc-boton ancho" disabled={!f.titulo.trim()}>Enviar a {paraQuien(f.para).toLowerCase()}</button><p className="cc-av-toca">Les llega: {reparto(toca)}.</p></div>
        </form>
        <ul className="cc-av-lista" ref={mandados}>
          {lista.map((a) => { const c = cuentaAviso(e, a); const faltan = c.porApp - c.app; return (
            <li key={a.id}><Marca para={a.para} /><div><h3>{a.titulo}</h3><p>{a.texto}</p><p className="cc-av-de">{a.de} para {paraQuien(a.para).toLowerCase()}. {a.hace}</p>
              <p className="cc-av-leido"><i style={{ '--v': c.n / c.total }} /><span><b>{c.n}</b> de {plural(c.total, 'familia', 'familias')}{faltan > 0 && a.pide ? <button type="button" className="cc-enlace" onClick={() => decir(`Recordatorio enviado por la app a ${plural(faltan, 'familia', 'familias')}.`)}>Recordar a {faltan} por la app</button> : ''}</span></p>
              {c.sin.length > 0 && <SinApp e={e} av={a} sin={c.sin} />}</div></li>
          ); })}
        </ul>
      </div>
    </div>
  );
}
