import Tiempos from '../reloj/Tiempos';
import { useState } from 'react';
import { AnimatePresence, motion as M } from 'framer-motion';
import { Hand, Minus, Plus, Share2, Trophy } from 'lucide-react';
import { toque } from '../../../arda/app/nativo';
import { Camino, Kilos } from '../Avances';
import { MiEvaluacion, MisFotos } from '../Evaluacion';
import { HYROX } from '../cuentasApp';
import { COACHES, SOCIOS } from '../datos';
import { choca, sumaReto, useSeguimiento } from '../almacen';
import { dice } from '../dia';
import { asistencia } from './asistencia';
import { Medidas } from './Bascula';

// AVANCES Y RETO. Récords, el camino a cada ejercicio, los días que vino, sus medidas de la báscula y sus marcas de Hyrox (Cancún). El reto es de Santuario.
const mmss = (x) => `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`;

/** Las últimas cinco semanas, un cuadro por día. */
function Asistencia({ yo, s, dia }) {
  const { sem, cinco: n } = asistencia(yo, s, dia); const [ve, setVe] = useState(null); const x = sem.flat().find((q) => q.k === ve);
  return <section className="sc-tarjeta"><h2>Días que has venido</h2><p>{x ? <><b>{dice(x.k)}.</b> {x.falta ? 'Esta fecha aún no llega.' : x.va ? 'Entrenaste.' : 'No hay registro de entrada.'}</> : <><b>{n} {n === 1 ? 'día' : 'días'}</b> en las últimas cinco semanas. Toca una fecha para ver el detalle.</>}</p><div className="cv-meses" role="group" aria-label={`${n} días en cinco semanas`}>{['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => <span key={i}>{d}</span>)}{sem.flat().map((q) => <button key={q.k} type="button" aria-label={`${dice(q.k)}${q.va ? ', entrenaste' : ''}`} aria-pressed={ve === q.k} onClick={() => setVe(ve === q.k ? null : q.k)} className={`${q.va ? 'si' : ''} ${q.hoy ? 'hoy' : ''} ${q.falta ? 'falta' : ''}`}>{Number(q.k.slice(8))}</button>)}</div></section>;
}
function Hyrox() {
  const total = HYROX.reduce((n, x) => n + x[3], 0); const antes = HYROX.reduce((n, x) => n + x[2], 0); const tope = Math.max(...HYROX.map((x) => x[2]));
  return <section className="cv-hyrox"><header><p>Tus estaciones de Hyrox</p><h2>{mmss(total)}</h2><span>{mmss(antes - total)} menos que la primera vez</span></header><ol>{HYROX.map(([n, q, a, b], i) => <li key={n} style={{ '--i': i }}><b>{n}</b><span>{q}</span><em>{mmss(b)}</em><i style={{ '--a': a / tope, '--b': b / tope }} /></li>)}</ol><small>Suma de tus mejores marcas por estación, sin contar los tramos de carrera.</small></section>;
}
export function Avance({ yo, s, dia, alPesar, alHistoria }) {
  const hechas = s.esfuerzo[yo.id] || []; const coach = COACHES.find((c) => c.id === yo.coach)?.nombre || 'tu coach';
  return (
    <>
      <header className="sc-alto"><h1>Tus avances</h1><p>{yo.nuevo ? 'Empiezas desde hoy. Aquí se van guardando tus sesiones, tus medidas y tus récords.' : `Tu meta: ${yo.meta[0].toLowerCase() + yo.meta.slice(1)}.`}</p></header>
      <Medidas yo={yo} s={s} alPesar={alPesar} />
      {yo.suc === 'cancun' && !yo.nuevo && <Hyrox />}
      {yo.sube.length > 0 && <Kilos sube={yo.sube} cuenta={yo.cuenta} />}
      {yo.records.length > 0 && <section className="cv-records"><h2>Tus récords</h2><ul>{yo.records.map(([n, v, c]) => <li key={n}><Trophy size={19} strokeWidth={1.9} /><b>{n}</b><span>{c}</span><strong>{v}</strong></li>)}</ul></section>}
      {hechas.length > 0 && <section className="cv-sesiones"><h2>Tus sesiones</h2><ul>{hechas.map((q) => <li key={q.k}><b>{dice(q.k)}</b><span>{q.titulo}</span><strong>{q.min} min</strong><button type="button" aria-label={`Compartir ${q.titulo}`} onClick={() => { toque(); alHistoria(q); }}><Share2 size={18} /></button><i>{Array.from({ length: 5 }, (_, i) => <i key={i} className={i <= q.nivel ? 'si' : ''} />)}</i></li>)}</ul></section>}
      <Tiempos id={yo.id} />
      <MiEvaluacion yo={yo} coach={coach} />
      <Asistencia yo={yo} s={s} dia={dia} />
      <MisFotos yo={yo} coach={coach} />
      {yo.suc !== 'cancun' && !yo.nuevo && <><Camino id="front" va={yo.habil.front} /><Camino id="muscle" va={yo.habil.muscle} /><Camino id="manos" va={yo.habil.manos} /></>}
    </>
  );
}

const nombre = (id) => SOCIOS.find((q) => q.id === id)?.nombre || id;
export function Reto({ yo }) {
  const s = useSeguimiento(); const r = s.reto; const fin = s.fechas.find((f) => f.id === 'reto'); const mio = r.va[yo.id] || 0; const [n, setN] = useState(10); const lista = Object.entries(r.va).sort((a, b) => b[1] - a[1]); const lugar = lista.findIndex(([id]) => id === yo.id) + 1; const arriba = lista[lugar - 2];
  return (
    <>
      <section className="ct-mio"><h2>{r.nombre}</h2><p>{fin ? `Termina el ${dice(fin.k).toLowerCase()}. ` : ''}Cuentan las que haces en clase y en gimnasio abierto.</p><AnimatePresence mode="popLayout" initial={false}><M.strong key={mio} initial={{ y: 36, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -36, opacity: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 32 }}>{mio}</M.strong></AnimatePresence><i className="sa-llena"><i style={{ transform: `scaleX(${Math.min(1, mio / r.meta)})` }} /></i><span>{mio >= r.meta ? 'Ya completaste el reto.' : `Te faltan ${r.meta - mio}.`} {arriba ? `Estás a ${arriba[1] - mio + 1} de pasar a ${nombre(arriba[0]).split(' ')[0]}.` : 'Vas en primer lugar.'}</span>
        <div className="ct-suma"><button type="button" aria-label="Una menos" onClick={() => setN(Math.max(1, n - 1))}><Minus size={20} /></button><b>{n}</b><button type="button" aria-label="Una más" onClick={() => setN(n + 1)}><Plus size={20} /></button><button type="button" className="sc-boton" onClick={() => { toque(); sumaReto(yo.id, n); }}>Sumar dominadas</button></div></section>
      <ol className="ct-tabla">{lista.map(([id, v], i) => <M.li layout key={id} className={id === yo.id ? 'yo' : ''} transition={{ type: 'spring', stiffness: 420, damping: 38 }}><em>{i + 1}</em><b>{id === yo.id ? 'Tú' : nombre(id)}</b><strong>{v}</strong>{id !== yo.id && <button type="button" aria-pressed={r.choca.includes(id)} aria-label={`Felicitar a ${nombre(id)}`} onClick={() => { toque(); choca(id); }}><Hand size={19} /></button>}<i style={{ transform: `scaleX(${Math.min(1, v / r.meta)})` }} /></M.li>)}</ol>
    </>
  );
}
