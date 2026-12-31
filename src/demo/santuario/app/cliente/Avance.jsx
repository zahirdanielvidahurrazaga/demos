import Tiempos from '../reloj/Tiempos';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion as M } from 'framer-motion';
import { Hand, Minus, Plus, Trophy } from 'lucide-react';
import { toque } from '../../../arda/app/nativo';
import { Camino, Kilos } from '../Avances';
import { MiEvaluacion, MisFotos } from '../Evaluacion';
import { HYROX } from '../cuentasApp';
import { COACHES, SOCIOS } from '../datos';
import { choca, mide, sumaReto, useSeguimiento } from '../almacen';
import { dice, hoyK, masDias } from '../dia';

// AVANCES Y RETO. Récords, el camino a cada ejercicio, los días que vino, sus medidas (Elite) y sus marcas de Hyrox (Cancún). El reto es de Santuario.
const cambio = (a, b, u) => { const d = Math.round((a - b) * 10) / 10; return d === 0 ? 'Igual que la vez pasada' : `${Math.abs(d)} ${u} ${d < 0 ? 'menos' : 'más'}`; };
const mmss = (x) => `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`;

function Medidas({ yo, s, alPesar }) {
  const l = s.medidas[yo.id] || []; const m = l[l.length - 1]; const p = l[l.length - 2]; if (!m) return null;
  return (
    <section className="sc-tarjeta"><h2>Tus medidas</h2><p>{m.k ? 'Te mediste hoy en la báscula de recepción.' : `Tu última medición fue hace ${m.hace} semanas.`}</p>
      <dl className="sc-medidas"><div><dt>Peso</dt><dd>{m.peso}<small> kg</small></dd><span>{p && cambio(m.peso, p.peso, 'kg')}</span></div><div><dt>Grasa</dt><dd>{m.grasa}<small> %</small></dd><span>{p && cambio(m.grasa, p.grasa, '%')}</span></div><div><dt>Músculo</dt><dd>{m.musculo}<small> kg</small></dd><span>{p && cambio(m.musculo, p.musculo, 'kg')}</span></div></dl>
      <button type="button" className="sc-boton claro" onClick={alPesar}>Medirme ahora</button></section>
  );
}
/** La báscula de recepción manda la medición a la app. Aquí se simula: busca, pesa y guarda. */
export function Bascula({ id: quien, alListo }) {
  const [fase, setFase] = useState(0); const [kg, setKg] = useState(0); const id = useRef(0); const META = { peso: 77.6, grasa: 15.5, musculo: 38.3 };
  useEffect(() => () => clearInterval(id.current), []);
  const empieza = () => { setFase(1); let k = 0; id.current = setInterval(() => { k += 1; if (k < 8) return; const u = Math.min(1, (k - 8) / 26); setFase(2); setKg(Math.round((META.peso * (1 - (1 - u) ** 3) + (u < 1 ? Math.sin(k) * 0.4 : 0)) * 10) / 10); if (k > 46) { clearInterval(id.current); setFase(3); mide(quien, META); } }, 60); };
  return (
    <div className="sc-bascula"><p>{['Quítate los tenis y súbete a la báscula que está junto a recepción. La medición llega sola a tu app y tu coach también la ve.', 'Buscando la báscula…', 'No te muevas, midiendo…', 'Listo. Quedó guardada en tus avances.'][fase]}</p>{fase > 0 && <strong>{fase === 1 ? '–' : kg.toFixed(1)}<small> kg</small></strong>}{fase === 0 ? <button type="button" className="sc-boton" onClick={empieza}>Empezar</button> : fase === 3 && <button type="button" className="sc-boton" onClick={alListo}>Ver mis medidas</button>}</div>
  );
}
/** Las últimas cinco semanas, un cuadro por día. */
function Asistencia({ yo, s, dia }) {
  const h = hoyK(); const hoy = (s.esfuerzo[yo.id] || []).some((q) => q.k === h) || Object.values(s.hechas[yo.id]?.[dia] || []).some((f) => f?.n); const sem = [4, ...yo.vino].map((n, i) => [0, 1, 2, 3, 4, 5, 6].map((d) => { const atras = (4 - i) * 7 + (dia - d); return { k: masDias(h, -atras), va: atras === 0 ? hoy : atras > 0 && ((d * 2 + i) % 6) < n && d < 6, hoy: atras === 0, falta: atras < 0 }; })); const n = sem.flat().filter((x) => x.va).length;
  return <section className="sc-tarjeta"><h2>Días que viniste</h2><p><b>{n} días</b> en las últimas cinco semanas.</p><div className="cv-meses" role="img" aria-label={`${n} días en cinco semanas`}>{['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => <span key={i}>{d}</span>)}{sem.flat().map((x) => <i key={x.k} title={dice(x.k)} className={`${x.va ? 'si' : ''} ${x.hoy ? 'hoy' : ''} ${x.falta ? 'falta' : ''}`}>{Number(x.k.slice(8))}</i>)}</div></section>;
}
function Hyrox() {
  const total = HYROX.reduce((n, x) => n + x[3], 0); const antes = HYROX.reduce((n, x) => n + x[2], 0); const tope = Math.max(...HYROX.map((x) => x[2]));
  return <section className="cv-hyrox"><header><p>Tus estaciones de Hyrox</p><h2>{mmss(total)}</h2><span>{mmss(antes - total)} menos que la primera vez</span></header><ol>{HYROX.map(([n, q, a, b], i) => <li key={n} style={{ '--i': i }}><b>{n}</b><span>{q}</span><em>{mmss(b)}</em><i style={{ '--a': a / tope, '--b': b / tope }} /></li>)}</ol><small>Suma de tus mejores marcas por estación, sin contar los tramos de carrera.</small></section>;
}
export function Avance({ yo, s, dia, alPesar }) {
  const hechas = s.esfuerzo[yo.id] || []; const coach = COACHES.find((c) => c.id === yo.coach)?.nombre || 'tu coach';
  return (
    <>
      <header className="sc-alto"><h1>Tus avances</h1><p>Tu meta: {yo.meta[0].toLowerCase() + yo.meta.slice(1)}.</p></header>
      {yo.suc === 'cancun' && <Hyrox />}
      <Kilos sube={yo.sube} cuenta={yo.cuenta} />
      <section className="cv-records"><h2>Tus récords</h2><ul>{yo.records.map(([n, v, c]) => <li key={n}><Trophy size={19} strokeWidth={1.9} /><b>{n}</b><span>{c}</span><strong>{v}</strong></li>)}</ul></section>
      {hechas.length > 0 && <section className="cv-sesiones"><h2>Tus sesiones</h2><ul>{hechas.map((q) => <li key={q.k}><b>{q.titulo}</b><span>{dice(q.k)}</span><strong>{q.min} min</strong><i>{Array.from({ length: 5 }, (_, i) => <i key={i} className={i <= q.nivel ? 'si' : ''} />)}</i></li>)}</ul></section>}
      <Tiempos id={yo.id} />
      <MiEvaluacion yo={yo} coach={coach} />
      <Asistencia yo={yo} s={s} dia={dia} />
      {yo.suc === 'elite' && <Medidas yo={yo} s={s} alPesar={alPesar} />}
      <MisFotos yo={yo} coach={coach} />
      {yo.suc !== 'cancun' && <><Camino id="front" va={yo.habil.front} /><Camino id="muscle" va={yo.habil.muscle} /><Camino id="manos" va={yo.habil.manos} /></>}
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
      <ol className="ct-tabla">{lista.map(([id, v], i) => <M.li layout key={id} className={id === yo.id ? 'yo' : ''} transition={{ type: 'spring', stiffness: 420, damping: 38 }}><em>{i + 1}</em><b>{id === yo.id ? 'Tú' : nombre(id)}</b><strong>{v}</strong>{id !== yo.id && <button type="button" aria-pressed={r.choca.includes(id)} aria-label={`Chócalas con ${nombre(id)}`} onClick={() => { toque(); choca(id); }}><Hand size={19} /></button>}<i style={{ transform: `scaleX(${Math.min(1, v / r.meta)})` }} /></M.li>)}</ol>
    </>
  );
}
