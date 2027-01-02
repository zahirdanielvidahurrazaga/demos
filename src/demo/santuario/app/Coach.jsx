import { useEffect, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowUp, CalendarDays, Clapperboard, Minus, Plus, Sun, Trash2, UserRound, Users } from 'lucide-react';
import { DIAS, SUCURSALES } from '../sucursales';
import { useAhora } from '../sitio/piezas';
import { EJERCICIOS } from './datos';
import { agregaEj, lei, mueveEj, pasaDia, ponEj, ponNota, quitaEj, subeTodo, useSeguimiento } from './almacen';
import { corto, cumple, ordenados, sesion } from './cuentas';
import Programa, { Revision } from './Programa';
import Avances from './Avances';
import Mensajes from './Mensajes';
import Nutricion from './Nutricion';
import Biblioteca, { Lista, Uno } from './Biblioteca';
import { Foto } from './Video';
import { HistoriaHorario } from './historia/Historia';
import { clientesDe } from './miApp';
import { primero } from './equipo';
import { completo, perfilDe } from './perfiles';
import Hoy, { Cara, MisClases } from './coach/Hoy';
import Perfil from './coach/Perfil';
import Ficha from './coach/Ficha';
import './coach.css';
import './coach/panel.css';

// LA PANTALLA DEL COACH: su día, sus clientes (primero los que esperan algo), sus clases, la biblioteca y su perfil, que es el que sale en el sitio (carpeta coach/).
// La semana se edita ahí mismo y le cambia al cliente en su teléfono.
function Pasos({ v, paso = 1, min = 0, alCambiar, nombre, unidad = '' }) {
  return <div className="sa-pasos"><button type="button" aria-label={`Bajar ${nombre}`} disabled={v <= min} onClick={() => alCambiar(Math.max(min, v - paso))}><Minus size={16} /></button><b>{v}{unidad && <small>{unidad}</small>}</b><button type="button" aria-label={`Subir ${nombre}`} onClick={() => alCambiar(v + paso)}><Plus size={16} /></button></div>;
}

function Dia({ id, dia, x, c }) {
  const [busca, setBusca] = useState(false); const [prueba, setPrueba] = useState(null); const [ve, setVe] = useState(null); const [aCual, setACual] = useState(false); const coach = primero(useSeguimiento().equipo.find((q) => q.id === c.coach)?.nombre || 'Tu coach');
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
  const [dia, setDia] = useState(() => { const w = s.semanas[c.id] || {}; return w[hoy] ? hoy : Number(Object.keys(w)[0] ?? hoy); });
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

const VISTAS = [['hoy', 'Mi día', Sun], ['clientes', 'Mis clientes', Users], ['clases', 'Mis clases', CalendarDays], ['biblioteca', 'Biblioteca de ejercicios', Clapperboard], ['perfil', 'Mi perfil', UserRound]];
export default function Coach({ empieza = 'andrea', quien }) {
  const s = useSeguimiento(); const t = useAhora(); const { dia } = t; const coaches = s.equipo.filter((e) => e.puesto === 'Coach'); const [coach, setCoach] = useState(empieza); const e = coaches.find((x) => x.id === coach) || coaches[0]; const f = perfilDe(s, e.id);
  const [vista, setVista] = useState(() => { const v = new URLSearchParams(window.location.search).get('ve'); return quien ? 'clientes' : VISTAS.some(([k]) => k === v) ? v : 'hoy'; }); const [abierto, setAbierto] = useState(!!quien); const [ve, setVe] = useState('semana'); const [publica, setPublica] = useState(false); const lista = ordenados(s, e.id, dia); const [cual, setCual] = useState(quien || null);
  const c = clientesDe(s).find((x) => x.id === cual && x.coach === e.id) || lista[0]?.c; const sinLeer = c && s.leido[c.id] === false; const falta = lista.filter((x) => x.p.orden < 4).length; const va = completo(f).va; const enCliente = vista === 'clientes';
  useEffect(() => { if (c && enCliente && ve === 'mensajes' && (abierto || window.innerWidth > 900)) lei(c.id); }, [c, enCliente, ve, abierto, sinLeer]);
  const abre = (id, tab = 'semana') => { setCual(id); setVe(tab); setVista('clientes'); setAbierto(true); }; const ir = (k) => { setVista(k); setAbierto(k !== 'clientes'); window.scrollTo({ top: 0, behavior: 'instant' }); }; const cumpleVa = c && Object.keys(s.semanas[c.id] || {}).length ? cumple(s, c.id, dia) : null; const nombre = primero(e.nombre);
  const aviso = (k) => (k === 'mensajes' && sinLeer) || (k === 'revision' && ((s.checkin[c.id] && !s.checkin[c.id].leido) || s.consultas.some((q) => q.id === c.id && q.estado === 'pide'))) || (k === 'ficha' && c.nuevo && !Object.keys(s.semanas[c.id] || {}).length);
  return (
    <div className={`sa coach ${abierto ? 'con' : ''} v-${vista}`}>{publica && <HistoriaHorario empieza={e.de} alCerrar={() => setPublica(false)} />}
      <aside>
        <div className="co-yo"><Cara n={e.nombre} f={f.foto} /><div><b>{e.nombre}</b><span>Coach en {e.de === 'cancun' ? 'Cancún' : SUCURSALES[e.de].nombre}</span></div></div>
        <nav aria-label="Secciones del coach" className="co-nav">{VISTAS.map((v) => { const [k, n, I] = v; return <button key={k} type="button" aria-current={vista === k} onClick={() => ir(k)}><I size={20} strokeWidth={1.8} /><span>{n}</span>{k === 'clientes' && falta > 0 && <em>{falta}</em>}{k === 'perfil' && va < 100 && <small>{va}%</small>}</button>; })}</nav>
        {enCliente && <><h2 className="co-cuantos">{!lista.length ? 'Sin clientes personales' : falta ? `${falta} ${falta === 1 ? 'necesita' : 'necesitan'} tu atención` : 'Todos van al día'}</h2><ul>{lista.map(({ c: q, p }) => { const x = sesion(s, q.id, dia); return <li key={q.id}><button type="button" aria-current={q.id === c?.id} className={p.vivo ? 'vivo' : ''} onClick={() => abre(q.id, p.ve && p.orden < 4 ? p.ve : 'semana')}><Cara n={q.nombre} /><b>{q.nombre}</b><span>{p.texto}</span>{x?.van > 0 && <i className="sa-llena" aria-hidden="true"><i style={{ transform: `scaleX(${x.total ? x.van / x.total : 0})` }} /></i>}</button></li>; })}</ul></>}
        <label className="co-cambia">Para la demo, ver como<select value={e.id} onChange={(ev) => { setCoach(ev.target.value); setCual(null); setVista('hoy'); setAbierto(false); }}>{coaches.map((x) => <option key={x.id} value={x.id}>{x.nombre}, {x.de === 'cancun' ? 'Cancún' : SUCURSALES[x.de].nombre}</option>)}</select></label>
      </aside>
      {vista === 'biblioteca' ? <section aria-label="Biblioteca de ejercicios"><Biblioteca coach={nombre} alSalir={() => ir('hoy')} /></section>
        : !enCliente ? <section key={`${e.id}${vista}`} className="co-hoja" aria-label={VISTAS.find(([k]) => k === vista)[1]}>{vista === 'hoy' ? <Hoy s={s} t={t} e={e} lista={lista} alCliente={abre} alVer={ir} /> : vista === 'clases' ? <MisClases s={s} t={t} e={e} alPublicar={() => setPublica(true)} /> : <Perfil key={e.id} s={s} e={e} suyos={lista.length} />}</section>
          : !c ? <section className="co-hoja"><div className="co-sin"><Users size={34} strokeWidth={1.4} /><h2>{nombre} no lleva entrenamiento personal</h2><p>Cuando Dirección le asigne clientes, aquí aparecen con su programa, sus avances y sus mensajes.</p></div></section>
            : <section aria-label={c.nombre}>
              <header className="sa-quien"><button type="button" className="sa-atras" onClick={() => setAbierto(false)}><ArrowLeft size={20} /> Mis clientes</button><div><Cara n={c.nombre} /><h2>{c.nombre}</h2><p>{c.plan}. {c.nuevo ? 'Se acaba de inscribir.' : `Entrena contigo desde ${c.desde}.`}</p></div><dl><div><dt>Objetivo</dt><dd>{c.meta}</dd></div>{cumpleVa !== null && <div><dt>Cumple</dt><dd>{cumpleVa}%</dd></div>}</dl></header>
              <nav role="tablist" className="sa-pest">{[['semana', 'Programa'], ['revision', 'Check-in'], ['avances', 'Avances'], ['ficha', 'Ficha'], ['nutricion', 'Nutrición'], ['mensajes', 'Mensajes']].map(([k, n]) => <button key={k} type="button" role="tab" aria-selected={ve === k} onClick={() => setVe(k)}>{n}{aviso(k) && <i aria-label="pendiente" />}</button>)}</nav>
              <div className="sa-cuerpo" key={`${c.id}${ve}`}>{ve === 'semana' ? <Semana c={c} s={s} hoy={dia} /> : ve === 'revision' ? <Revision c={c} /> : ve === 'avances' ? <Avances c={c} s={s} /> : ve === 'ficha' ? <Ficha s={s} c={c} alVer={setVe} /> : ve === 'nutricion' ? <Nutricion c={c} /> : <Mensajes c={c} s={s} soy="coach" />}</div>
            </section>}
    </div>
  );
}
