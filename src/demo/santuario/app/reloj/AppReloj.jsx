import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { toque } from '../../../arda/app/nativo';
import { escribe, guardaTiempo, llegaDelReloj, useSeguimiento } from '../almacen';
import { APP } from '../cuentasApp';
import { COACHES } from '../datos';
import { Pose, fotoDe } from '../cliente/Pose';
import { conDecimas, mmss, mueveDescanso, trasSerie, useDescanso, useRutina } from '../cliente/rutina';
import Marco, { Hora } from './Marco';

// LA APP PARA EL RELOJ, UNA VISTA DE EJEMPLO. No existe como app: se haría aparte (Apple Watch en Swift, Wear OS en Kotlin) y se conecta con la del teléfono. Aquí sí funciona contra los mismos datos: la serie que marcas y el tiempo que guardas le salen al cliente y a su coach.
// eslint-disable-next-line react-refresh/only-export-components
export const CARAS = { santuario: [['series', 'Series'], ['tiempo', 'Cronómetro'], ['pase', 'Pase']], elite: [['series', 'Series'], ['tiempo', 'Cronómetro'], ['coach', 'Coach'], ['pase', 'Pase']], cancun: [['series', 'Series'], ['tiempo', 'Cronómetro'], ['pase', 'Pase']] };
const QUE = { santuario: ['Suspensión en barra', 'Front lever', 'Parada de manos'], elite: ['Front lever', 'Parada de manos', 'Suspensión en barra'], cancun: ['Remo, 1,000 m', 'Correr 1 km', 'Empuje de trineo'] };

function Aro({ v, children, late }) { return <div className={`sw-aro ${late ? 'late' : ''}`}><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45" /><circle cx="50" cy="50" r="45" pathLength="1" style={{ strokeDashoffset: 1 - v }} /></svg>{children}</div>; }

function Series({ rut, suc }) {
  const [libre, setLibre] = useState(0); const lista = rut?.lista || [{ nombre: 'Entreno libre', meta: 'A tu ritmo', series: 5, hechas: libre, descanso: 60 }]; const van = lista.reduce((n, x) => n + x.hechas, 0); const i = lista.findIndex((x) => x.hechas < x.series); const x = lista[i];
  const [antes, setAntes] = useState(van); const [pausa, setPausa] = useState(null); if (van !== antes) { setAntes(van); setPausa(van > antes ? trasSerie(lista) : null); }
  if (i < 0) return <><header><span>Sesión completa</span><Hora /></header><Aro v={1}><Check size={46} strokeWidth={3} /></Aro><p>{van} series. Ya está en tu app.</p>{!rut && <button type="button" className="lleno" onClick={() => setLibre(0)}>Otra vez</button>}</>;
  if (pausa) return <Descanso key={van} {...pausa} alAcabar={() => setPausa(null)} />;
  const foto = suc !== 'cancun' && rut ? fotoDe(x.nombre) : null; const boton = <button type="button" className="lleno" onClick={() => { toque(); if (rut) { rut.marca(i, x.hechas + 1); llegaDelReloj(`${x.nombre}, serie ${x.hechas + 1}`); } else setLibre((n) => n + 1); }}><Check size={18} strokeWidth={3.2} />Serie hecha</button>;
  return <><header><span>{rut ? `${i + 1} de ${lista.length}` : 'Hoy descansas'}</span><Hora /></header><h3>{x.nombre}</h3>{foto ? <><Pose id={foto} corta /><ol className="sw-series" aria-label={`Serie ${x.hechas + 1} de ${x.series}`}>{Array.from({ length: x.series }, (_, k) => <li key={k} className={k < x.hechas ? 'ya' : k === x.hechas ? 'va' : ''} />)}</ol><p><b>Serie {x.hechas + 1}</b>, {x.meta}</p></> : <><Aro v={x.hechas / x.series}><b key={x.hechas}>{x.hechas + 1}</b><small>de {x.series}</small></Aro><p>{x.meta}</p></>}{boton}</>;
}
function Descanso({ seg, sigue, alAcabar }) {
  const [queda, setQueda] = useState(seg); const [total, setTotal] = useState(seg); const fin = useRef(0); const acaba = useEffectEvent(alAcabar);
  useEffect(() => { fin.current = Date.now() + seg * 1000; const i = setInterval(() => { const q = Math.max(0, Math.ceil((fin.current - Date.now()) / 1000)); setQueda(q); if (!q) { clearInterval(i); toque(); acaba(); } }, 200); return () => clearInterval(i); }, [seg]);
  useDescanso((q) => { if (q === 'sigue') alAcabar(); else { fin.current += q * 1000; setTotal((x) => x + q); } });
  return <><header><span>Descansa</span><Hora /></header><Aro v={queda / total}><b className="reloj">{mmss(queda)}</b></Aro><p>Sigue {sigue}</p><button type="button" onClick={() => { toque(); mueveDescanso('sigue'); }}>Ya, seguir</button></>;
}
function Tiempo({ suc, id }) {
  const [q, setQ] = useState(0); const [ms, setMs] = useState(0); const [corre, setCorre] = useState(false); const [vueltas, setVueltas] = useState([]); const [ya, setYa] = useState(false); const base = useRef(0);
  useEffect(() => { if (!corre) return undefined; const i = setInterval(() => setMs(Date.now() - base.current), 80); return () => clearInterval(i); }, [corre]);
  useEffect(() => { if (!ya) return undefined; const i = setTimeout(() => { setYa(false); setMs(0); setVueltas([]); }, 1700); return () => clearTimeout(i); }, [ya]);
  const anda = () => { toque(); base.current = Date.now() - ms; setCorre(true); }; const ultima = ms - (vueltas.at(-1) || 0);
  if (ya) return <><header><span>Guardado</span><Hora /></header><Aro v={1}><Check size={46} strokeWidth={3} /></Aro><p>{QUE[suc][q]}, {conDecimas(ms)}. Ya le llegó a tu app.</p></>;
  return <><header><span>Cronómetro</span><Hora /></header><button type="button" className="sw-que" disabled={corre} aria-label={`Estás midiendo ${QUE[suc][q]}. Toca para cambiar`} onClick={() => { toque(); setQ((n) => (n + 1) % QUE[suc].length); }}>{QUE[suc][q]}</button><strong role="timer">{conDecimas(ms)}</strong><p>{vueltas.length ? `Vuelta ${vueltas.length + 1}: ${conDecimas(ultima)}` : corre ? 'Midiendo' : ms ? 'En pausa' : 'Toca el nombre para cambiar'}</p>
    <div className="sw-dos">{!corre && !ms ? <button type="button" className="lleno" onClick={anda}>Empezar</button> : corre ? <><button type="button" onClick={() => { toque(); setVueltas((l) => [...l, ms]); }}>Vuelta</button><button type="button" className="lleno" onClick={() => { toque(); setCorre(false); }}>Detener</button></> : <><button type="button" onClick={anda}>Seguir</button><button type="button" className="lleno" onClick={() => { toque(); guardaTiempo(id, { que: QUE[suc][q], ms, vueltas: vueltas.length ? vueltas.length + 1 : 0 }); llegaDelReloj(`${QUE[suc][q]}, ${conDecimas(ms)}`); setYa(true); }}>Guardar</button></>}</div></>;
}
/** Lo último que escribió su coach, con respuestas de un toque. */
function DelCoach({ yo }) {
  const s = useSeguimiento(); const l = s.mensajes[yo.id] || []; const m = l.filter((x) => x.de === 'coach').at(-1); const mio = l.at(-1)?.de === 'cliente' ? l.at(-1) : null; const c = COACHES.find((x) => x.id === yo.coach); if (!m) return <><header><span>Coach</span><Hora /></header><p className="sw-centro">Todavía no hay mensajes de {c?.nombre}.</p></>;
  return <><header><span>{c.nombre}</span><Hora /></header><p className="sw-dijo">{m.texto}</p>{mio ? <p className="sw-ya"><Check size={16} strokeWidth={3} />{mio.texto}</p> : <div className="sw-dos">{['Va', 'Ya quedó'].map((t, i) => <button key={t} type="button" className={i ? 'lleno' : ''} onClick={() => { toque(); escribe(yo.id, 'cliente', `${t}.`); llegaDelReloj(`Le contestaste a ${c.nombre}`); }}>{t}</button>)}</div>}</>;
}
export function CodigoReloj({ yo }) { return <><header><span>Tu pase</span><Hora /></header><div className="sw-qr"><QRCodeSVG value={`SANTUARIO:${yo.id}`} size={138} bgColor="#ffffff" fgColor="#0b0b0c" /></div><p>{yo.nombre}</p></>; }

const PIEZA = { series: (p) => <Series rut={p.rut} suc={p.suc} />, tiempo: (p) => <Tiempo suc={p.suc} id={p.yo.id} />, coach: (p) => <DelCoach yo={p.yo} />, pase: (p) => <CodigoReloj yo={p.yo} /> };
/** `cara` dice cuál se ve; se cambia desde afuera o como en un reloj: girando la corona (la rueda del mouse) o con el dedo, de arriba a abajo. */
export default function AppReloj({ suc, cara, alCara, redondo = false }) {
  const yo = APP[suc]; const rut = useRutina(suc); const caras = CARAS[suc]; const rollo = useRef(null); const sola = useRef(0);
  useEffect(() => { const r = rollo.current; const y = cara * r.clientHeight; if (Math.abs(r.scrollTop - y) > 4) { sola.current = Date.now() + 700; r.scrollTo({ top: y, behavior: 'smooth' }); } }, [cara]);
  return (
    <Marco suc={suc} redondo={redondo}><div ref={rollo} className="sw-rollo" onScroll={(e) => { if (Date.now() < sola.current) return; const n = Math.round(e.currentTarget.scrollTop / e.currentTarget.clientHeight); if (n !== cara) alCara(n); }}>{caras.map(([k]) => <section key={k}>{PIEZA[k]({ suc, yo, rut })}</section>)}</div><ol className="sw-puntos" aria-hidden="true">{caras.map(([k], i) => <li key={k} className={i === cara ? 'va' : ''} />)}</ol></Marco>
  );
}
/** El reloj con sus botones de afuera, para la demo. */
export function RelojDemo({ suc }) {
  const [cara, setCara] = useState(0);
  return <div className="sw-demo"><div role="group" aria-label="Pantallas del reloj">{CARAS[suc].map(([k, t], i) => <button key={k} type="button" aria-pressed={cara === i} onClick={() => setCara(i)}>{t}</button>)}</div><AppReloj suc={suc} cara={cara} alCara={setCara} /></div>;
}
