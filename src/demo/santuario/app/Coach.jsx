import { useEffect, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowUp, Clapperboard, Minus, Plus, Trash2 } from 'lucide-react';
import { DIAS } from '../sucursales';
import { useAhora } from '../sitio/piezas';
import { CLIENTES, COACHES, EJERCICIOS } from './datos';
import { agregaEj, lei, mueveEj, pasaDia, ponEj, ponNota, quitaEj, subeTodo, useSeguimiento } from './almacen';
import { corto, cumple, ordenados, sesion } from './cuentas';
import Programa, { Revision } from './Programa';
import Avances from './Avances';
import Mensajes from './Mensajes';
import Nutricion from './Nutricion';
import Biblioteca, { Lista, Uno } from './Biblioteca';
import { Foto } from './Video';
import { HAY } from './videos';
import './coach.css';

// LA PANTALLA DEL COACH. A la izquierda sus clientes, primero los que lo necesitan; a la derecha uno solo: su semana, sus avances y su plática.
// La semana se edita ahí mismo y le cambia al cliente en su teléfono.
const letras = (n) => n.split(' ').slice(0, 2).map((x) => x[0]).join('');
function Pasos({ v, paso = 1, min = 0, alCambiar, nombre, unidad = '' }) {
  return <div className="sa-pasos"><button type="button" aria-label={`Bajar ${nombre}`} disabled={v <= min} onClick={() => alCambiar(Math.max(min, v - paso))}><Minus size={16} /></button><b>{v}{unidad && <small>{unidad}</small>}</b><button type="button" aria-label={`Subir ${nombre}`} onClick={() => alCambiar(v + paso)}><Plus size={16} /></button></div>;
}

function Dia({ id, dia, x, c }) {
  const [busca, setBusca] = useState(false); const [prueba, setPrueba] = useState(null); const [ve, setVe] = useState(null); const [aCual, setACual] = useState(false); const coach = COACHES.find((q) => q.id === c.coach).nombre;
  const agrega = (k) => { const q = EJERCICIOS[k]; agregaEj(id, dia, { ej: k, series: 3, meta: q.mide === 'seg' ? 20 : 8, kg: q.peso ? 10 : 0, descanso: 90 }, q.grupo === 'Core' || q.grupo === 'Habilidad' ? 'Técnica' : q.grupo); };
  return (
    <div className="sa-dia">
      <header><div><h3>{x ? x.titulo : 'Descansa'}</h3><p>{DIAS[dia]}{x ? `. ${x.van ? `Lleva ${x.van} de ${x.total} series` : `${x.total} series en total`}` : '. Agrega un ejercicio y ya tiene sesión.'}</p></div>
        {x && <div className="sa-junto"><button type="button" onClick={() => setACual((v) => !v)} aria-expanded={aCual}>Pasar a otro día</button></div>}</header>
      {aCual && x && <div className="sa-aqui">{DIAS.map((d, i) => i !== dia && <button key={d} type="button" onClick={() => { pasaDia(id, dia, i); setACual(false); }}>{d}</button>)}</div>}
      {x && <ol className="sa-ejs">{x.ejs.map((q, i) => { const E = EJERCICIOS[q.ej]; const f = x.h[i]; return (
        <li key={`${q.ej}${i}`} className={ve === i ? 'abre' : ''}>
          <button type="button" className="sa-cine" aria-label={`Ver el video de ${E.nombre}`} aria-expanded={ve === i} onClick={() => setVe(ve === i ? null : i)}><Foto id={q.ej} /></button><div className="sa-que"><b>{E.nombre}</b><span>{f?.n ? `${Math.min(f.n, q.series)} de ${q.series} hechas${f.sintio ? `. Se sintió ${f.sintio.toLowerCase()}` : ''}` : 'Pendiente'}</span></div>
          <i className="st-puntos" aria-hidden="true">{Array.from({ length: q.series }, (_, k) => <i key={k} className={k < (f?.n || 0) ? 'si' : ''} />)}</i>
          <label><span>Series</span><Pasos v={q.series} min={1} nombre={`series de ${E.nombre}`} alCambiar={(v) => ponEj(id, dia, i, { series: v })} /></label>
          <label><span>{E.mide === 'seg' ? 'Segundos' : 'Repeticiones'}</span><Pasos v={q.meta} min={1} nombre={`meta de ${E.nombre}`} alCambiar={(v) => ponEj(id, dia, i, { meta: v })} /></label>
          <label className={E.peso ? '' : 'sin'}><span>Peso</span>{E.peso ? <Pasos v={q.kg} paso={2.5} unidad=" kg" nombre={`peso de ${E.nombre}`} alCambiar={(v) => ponEj(id, dia, i, { kg: v })} /> : <em>Sin peso</em>}</label>
          <div className="sa-orden"><button type="button" aria-label={`Subir ${E.nombre} en la lista`} disabled={!i} onClick={() => mueveEj(id, dia, i, i - 1)}><ArrowUp size={17} /></button><button type="button" aria-label={`Bajar ${E.nombre} en la lista`} disabled={i === x.ejs.length - 1} onClick={() => mueveEj(id, dia, i, i + 1)}><ArrowDown size={17} /></button><button type="button" aria-label={`Quitar ${E.nombre}`} onClick={() => { setVe(null); quitaEj(id, dia, i); }}><Trash2 size={17} /></button></div>
          {ve === i && <Uno id={q.ej} coach={coach} cliente={c.nombre.split(' ')[0]} nota={q.nota} alNota={(v) => ponEj(id, dia, i, { nota: v })} alCerrar={() => setVe(null)} />}
        </li>
      ); })}</ol>}
      {busca ? (
        <div className="sa-busca"><header><b>Agregar al {DIAS[dia].toLowerCase()}</b><button type="button" className="sa-ya" onClick={() => { setBusca(false); setPrueba(null); }}>Cerrar</button></header>{prueba && <Uno key={prueba} id={prueba} coach={coach} alCerrar={() => setPrueba(null)}><button type="button" className="lleno" onClick={() => { agrega(prueba); setPrueba(null); }}><Plus size={18} />Agregar</button></Uno>}<Lista alVer={setPrueba} alAgregar={agrega} dia={DIAS[dia].toLowerCase()} /></div>
      ) : <button type="button" className="sa-mas" onClick={() => setBusca(true)}><Plus size={18} /> Agregar ejercicio</button>}
    </div>
  );
}

function Semana({ c, s, hoy }) {
  const [dia, setDia] = useState(() => (s.semanas[c.id][hoy] ? hoy : Number(Object.keys(s.semanas[c.id])[0] ?? hoy)));
  return (
    <>
      <Programa key={c.id} c={c} s={s} />
      <div className="sa-semana">{DIAS.map((d, i) => { const x = sesion(s, c.id, i); return (
        <button key={d} type="button" aria-pressed={i === dia} className={`${i === hoy ? 'hoy' : ''} ${x?.acabo ? 'ya' : ''}`} onClick={() => setDia(i)}>
          <span>{i === hoy ? 'Hoy' : d.slice(0, 3)}</span><b>{x ? x.titulo : 'Descansa'}</b>{x && <ul>{x.ejs.map((q, k) => <li key={k}><u>{EJERCICIOS[q.ej].nombre}</u><em>{corto(q)}</em></li>)}</ul>}
          {x && <i className="sa-llena" aria-hidden="true"><i style={{ transform: `scaleX(${x.total ? x.van / x.total : 0})` }} /></i>}
        </button>
      ); })}</div>
      <Dia key={`${c.id}${dia}`} id={c.id} dia={dia} c={c} x={sesion(s, c.id, dia)} />
      <div className="sa-abajo"><div><p>Cambiar el peso de toda la semana</p><div className="sa-junto"><button type="button" onClick={() => subeTodo(c.id, -2.5)}>Bajar 2.5 kg</button><button type="button" onClick={() => subeTodo(c.id, 2.5)}>Subir 2.5 kg</button></div></div>
        <label>Tu nota de {c.nombre.split(' ')[0]}, solo la ves tú<textarea value={s.notas[c.id]} onChange={(e) => ponNota(c.id, e.target.value)} rows={2} /></label></div>
    </>
  );
}

export default function Coach({ empieza = 'andrea', quien }) {
  const s = useSeguimiento(); const { dia } = useAhora(); const [coach, setCoach] = useState(empieza); const [abierto, setAbierto] = useState(!!quien); const [ve, setVe] = useState('semana'); const [bib, setBib] = useState(false); const lista = ordenados(s, coach, dia); const [cual, setCual] = useState(() => (lista.some((x) => x.c.id === quien) ? quien : lista[0].c.id));
  const c = CLIENTES.find((x) => x.id === cual); const sinLeer = s.leido[c.id] === false;
  useEffect(() => { if (ve === 'mensajes' && (abierto || window.innerWidth > 900)) lei(c.id); }, [ve, c.id, abierto, sinLeer]);
  const va = cumple(s, c.id, dia); const falta = lista.filter((x) => x.p.orden < 4).length;
  return (
    <div className={`sa coach ${abierto ? 'con' : ''}`}>
      <aside>
        <header><p><select aria-label="Coach" value={coach} onChange={(e) => { setCoach(e.target.value); setCual(ordenados(s, e.target.value, dia)[0].c.id); setAbierto(false); }}>{COACHES.filter((x) => CLIENTES.some((q) => q.coach === x.id)).map((x) => <option key={x.id} value={x.id}>Coach {x.nombre}</option>)}</select></p><h2>{falta ? `${falta} te necesitan hoy` : 'Todos van al día'}</h2></header>
        <ul>{lista.map(({ c: q, p }) => { const x = sesion(s, q.id, dia); return <li key={q.id}><button type="button" aria-current={!bib && q.id === c.id} className={p.vivo ? 'vivo' : ''} onClick={() => { setBib(false); setCual(q.id); setAbierto(true); if (p.orden === 1) setVe('mensajes'); }}><i className="sa-cara" aria-hidden="true">{letras(q.nombre)}</i><b>{q.nombre}</b><span>{p.texto}</span>{x?.van > 0 && <i className="sa-llena" aria-hidden="true"><i style={{ transform: `scaleX(${x.total ? x.van / x.total : 0})` }} /></i>}</button></li>; })}</ul>
        <button type="button" className="sa-bib" aria-current={bib} onClick={() => { setBib(true); setAbierto(true); }}><Clapperboard size={20} /><span><b>Biblioteca de ejercicios</b>{HAY.size} videos</span></button>
      </aside>
      {bib ? <section aria-label="Biblioteca de ejercicios"><Biblioteca coach={COACHES.find((x) => x.id === coach).nombre} alSalir={() => { setBib(false); setAbierto(false); }} /></section> : <section aria-label={c.nombre}>
        <header className="sa-quien"><button type="button" className="sa-atras" onClick={() => setAbierto(false)}><ArrowLeft size={20} /> Clientes</button><div><i className="sa-cara" aria-hidden="true">{letras(c.nombre)}</i><h2>{c.nombre}</h2><p>{c.plan}. Entrena contigo desde {c.desde}.</p></div><dl><div><dt>Quiere</dt><dd>{c.meta}</dd></div>{va !== null && <div><dt>Cumple</dt><dd>{va}%</dd></div>}</dl></header>
        <nav role="tablist" className="sa-pest">{[['semana', 'Programa'], ['revision', 'Check-in'], ['avances', 'Avances'], ['nutricion', 'Nutrición'], ['mensajes', 'Mensajes']].map(([k, t]) => <button key={k} type="button" role="tab" aria-selected={ve === k} onClick={() => setVe(k)}>{t}{((k === 'mensajes' && sinLeer) || (k === 'revision' && ((s.checkin[c.id] && !s.checkin[c.id].leido) || s.consultas.some((q) => q.id === c.id && q.estado === 'pide')))) && <i aria-label="sin leer" />}</button>)}</nav>
        <div className="sa-cuerpo" key={`${c.id}${ve}`}>{ve === 'semana' ? <Semana c={c} s={s} hoy={dia} /> : ve === 'revision' ? <Revision c={c} /> : ve === 'avances' ? <Avances c={c} s={s} /> : ve === 'nutricion' ? <Nutricion c={c} /> : <Mensajes c={c} s={s} soy="coach" />}</div>
      </section>}
    </div>
  );
}
