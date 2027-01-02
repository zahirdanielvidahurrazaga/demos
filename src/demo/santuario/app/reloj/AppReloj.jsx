import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Check, ChevronDown, Heart, Pause, Play, Plus, TimerReset } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { toque } from '../../../arda/app/nativo';
import { useAhora } from '../../sitio/piezas';
import { escribe, guardaTiempo, llegaDelReloj, useSeguimiento } from '../almacen';
import { APP } from '../cuentasApp';
import { COACHES } from '../datos';
import { hoyK } from '../dia';
import { amanecio } from '../salud';
import { Clip } from '../Video';
import { HAY } from '../videos';
import { conDecimas, mmss, mueveDescanso, trasSerie, useDescanso, useRutina } from '../cliente/rutina';
import Fijo from '../Fijo';
import Marco, { Hora, Marcas, Orilla } from './Marco';
import { reloj12 } from './mano';

// LA APP PARA EL RELOJ, UNA VISTA DE EJEMPLO. No existe como app: se haría aparte (Apple Watch en Swift, Wear OS en Kotlin) y se conecta con la del teléfono. Aquí sí funciona contra los mismos datos: la serie que marcas y el tiempo que guardas le salen al cliente y a su coach.
// Cada forma sigue el modo de su sistema: en el cuadrado, título a la izquierda y hora a la derecha; en el redondo, la hora arriba al centro y los botones pegados a la orilla de abajo.
const COMUN = [['cara', 'Carátula'], ['series', 'Series'], ['tiempo', 'Cronómetro']]; const PASE = ['pase', 'Pase'];
// eslint-disable-next-line react-refresh/only-export-components
export const CARAS = { santuario: [...COMUN, PASE], elite: [...COMUN, ['coach', 'Coach'], PASE], cancun: [...COMUN, PASE] };
const QUE = { santuario: ['Suspensión en barra', 'Front lever', 'Parada de manos'], elite: ['Front lever', 'Parada de manos', 'Suspensión en barra'], cancun: ['Remo, 1,000 m', 'Correr 1 km', 'Empuje de trineo'] };
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']; const DIA = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'];

const Cab = ({ children }) => <header><span>{children}</span><Hora /></header>;
/** Un aro partido en tantos pedazos como series. */
function Aro({ n, van, children }) {
  const hueco = n > 1 ? Math.min(0.052, 0.3 / n) : 0;
  return <div className="sw-aro"><svg viewBox="0 0 100 100" aria-hidden="true">{Array.from({ length: n }, (_, i) => <g key={i} className={i < van ? 'ya' : i === van ? 'va' : ''} style={{ transform: `rotate(${(i / n) * 360 - 90 + hueco * 180}deg)` }}>{[0, 1].map((k) => <circle key={k} cx="50" cy="50" r="44" pathLength="1" style={{ strokeDasharray: `${1 / n - hueco} 1` }} />)}</g>)}</svg>{children}</div>;
}
/** El pulso mientras entrena: sube al cargar y baja al descansar. Es un ejemplo. */
function Pulso({ base, baja }) {
  const [v, setV] = useState(baja ? 138 : 116); useEffect(() => { const i = setInterval(() => setV((x) => (baja ? Math.max(base + 42, x - 1 - Math.round(Math.random() * 2)) : Math.min(142, Math.max(108, x + Math.round(Math.random() * 5 - 2))))), 1400); return () => clearInterval(i); }, [base, baja]);
  return <span className="sw-pulso"><Heart size={13} fill="currentColor" strokeWidth={0} style={{ animationDuration: `${(60 / v).toFixed(2)}s` }} /><b>{v}</b></span>;
}

function Caratula({ suc, yo, rut, redondo, alSeries }) {
  const { dia, min } = useAhora(); const [seg, setSeg] = useState(() => new Date().getSeconds()); useEffect(() => { const i = setInterval(() => setSeg(new Date().getSeconds()), 1000); return () => clearInterval(i); }, []); const s = useSeguimiento(); const [, mes, d] = hoyK().split('-').map(Number); const coach = COACHES.find((c) => c.id === yo.coach);
  const van = rut?.lista.reduce((n, x) => n + x.hechas, 0) || 0; const total = rut?.lista.reduce((n, x) => n + x.series, 0) || 0; const salud = s.salud[yo.id] ? amanecio(yo.id) : null;
  return <div className="sw-cara"><Marcas v={seg} redondo={redondo} /><p>{DIA[dia]} {d} {MES[mes - 1]}</p><strong>{reloj12(min)}</strong>{salud && !redondo && <small><Heart size={12} fill="currentColor" strokeWidth={0} />{salud.hoy.pulso} en reposo</small>}
    <button type="button" className="sw-comp" onClick={alSeries}><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" /><circle cx="18" cy="18" r="15" pathLength="1" style={{ strokeDashoffset: 1 - (total ? van / total : 0) }} /></svg><span><b>{rut ? rut.titulo : 'Hoy descansas'}</b><i>{rut ? (van ? `${van} de ${total} series` : suc === 'elite' && coach ? `Con ${coach.nombre}` : `${total} series`) : 'Mañana sigues'}</i></span></button></div>;
}
function Series({ rut, yo, redondo }) {
  const [libre, setLibre] = useState(0); const lista = rut?.lista || [{ nombre: 'Entreno libre', meta: 'A tu ritmo', series: 5, hechas: libre, descanso: 60 }]; const van = lista.reduce((n, x) => n + x.hechas, 0); const i = lista.findIndex((x) => x.hechas < x.series); const x = lista[i];
  const [ve, setVe] = useState(false); const [antes, setAntes] = useState(van); const [pausa, setPausa] = useState(null); if (van !== antes) { setAntes(van); setPausa(van > antes ? trasSerie(lista) : null); }
  if (i < 0) return <div className="sw-paso" key="fin"><Cab>Listo</Cab><Aro n={1} van={1}><Check size={46} strokeWidth={2.6} className="sw-palomita" /></Aro><h3>Sesión completa</h3><p>{van} series. Ya está en tu app.</p>{!rut && <button type="button" className="lleno" onClick={() => setLibre(0)}>Otra vez</button>}</div>;
  if (pausa) return <Descanso key={van} {...pausa} base={amanecio(yo.id).hoy.pulso} redondo={redondo} alAcabar={() => setPausa(null)} />;
  const clip = HAY.has(x.id); if (ve && clip) return <button type="button" className="sw-video" aria-label="Cerrar el video" onClick={() => { toque(); setVe(false); }}><Clip id={x.id} /><b>{x.nombre}</b></button>;
  return <div className="sw-paso" key={`s${i}`}><Cab>{rut ? `${i + 1} de ${lista.length}` : 'Hoy descansas'}</Cab><h3>{clip ? <button type="button" className="sw-como" aria-label={`Ver cómo se hace ${x.nombre}`} onClick={() => { toque(); setVe(true); }}><Play size={11} fill="currentColor" strokeWidth={0} />{x.nombre}</button> : x.nombre}</h3><Aro n={x.series} van={x.hechas}><b key={x.hechas}>{x.hechas + 1}</b><small>de {x.series}</small></Aro><p>{x.meta}{x.peso && <>, <b>{x.peso}</b></>}</p>
    <button type="button" className="lleno" onClick={() => { toque(); if (rut) { rut.marca(i, x.hechas + 1); llegaDelReloj(`${x.nombre}, serie ${x.hechas + 1}`); } else setLibre((n) => n + 1); }}><Check size={18} strokeWidth={3} />Serie hecha</button></div>;
}
function Descanso({ seg, sigue, base, redondo, alAcabar }) {
  const [queda, setQueda] = useState(seg); const [total, setTotal] = useState(seg); const fin = useRef(0); const acaba = useEffectEvent(alAcabar);
  useEffect(() => { fin.current = Date.now() + seg * 1000; const i = setInterval(() => { const q = Math.max(0, Math.ceil((fin.current - Date.now()) / 1000)); setQueda(q); if (!q) { clearInterval(i); toque(); acaba(); } }, 200); return () => clearInterval(i); }, [seg]);
  useDescanso((q) => { if (q === 'sigue') alAcabar(); else { fin.current += q * 1000; setTotal((x) => x + q); } });
  return <div className="sw-paso sw-descansa"><Orilla v={queda / total} redondo={redondo} /><Cab>Descansa</Cab><Pulso base={base} baja /><strong role="timer"><Fijo t={mmss(queda)} /></strong><p>Sigue <b>{sigue.replace(/, serie \d+$/, '')}</b></p><div className="sw-dos"><button type="button" aria-label="15 segundos más" onClick={() => { toque(); mueveDescanso(15); }}><Plus size={15} strokeWidth={3} />15 s</button><button type="button" className="lleno" onClick={() => { toque(); mueveDescanso('sigue'); }}>Seguir</button></div></div>;
}
function Tiempo({ suc, id, redondo }) {
  const [q, setQ] = useState(0); const [ms, setMs] = useState(0); const [corre, setCorre] = useState(false); const [vueltas, setVueltas] = useState([]); const [ya, setYa] = useState(false); const base = useRef(0);
  useEffect(() => { if (!corre) return undefined; const i = setInterval(() => setMs(Date.now() - base.current), 80); return () => clearInterval(i); }, [corre]);
  useEffect(() => { if (!ya) return undefined; const i = setTimeout(() => { setYa(false); setMs(0); setVueltas([]); }, 1900); return () => clearTimeout(i); }, [ya]);
  const anda = () => { toque(); base.current = Date.now() - ms; setCorre(true); }; const ultima = ms - (vueltas.at(-1) || 0); const [grande, chico] = conDecimas(ms).split('.');
  if (ya) return <div className="sw-paso" key="ya"><Cab>Guardado</Cab><Aro n={1} van={1}><Check size={46} strokeWidth={2.6} className="sw-palomita" /></Aro><h3>{conDecimas(ms)}</h3><p>{QUE[suc][q]}. Ya está en tu app.</p></div>;
  return <div className="sw-paso sw-tiempo"><Marcas v={Math.floor(ms / 1000) % 60} redondo={redondo} /><Cab>Tiempo</Cab><button type="button" className="sw-que" disabled={corre} aria-label={`Estás midiendo ${QUE[suc][q]}. Toca para cambiar`} onClick={() => { toque(); setQ((n) => (n + 1) % QUE[suc].length); }}><span key={q}>{QUE[suc][q]}</span>{!corre && <ChevronDown size={14} strokeWidth={2.6} />}</button><strong role="timer"><Fijo t={grande} /><small><Fijo t={`.${chico}`} /></small></strong><p>{vueltas.length ? `Vuelta ${vueltas.length + 1}, ${conDecimas(ultima)}` : corre ? 'Midiendo' : ms ? 'En pausa' : 'Listo para medir'}</p>
    <div className="sw-dos">{!corre && !ms ? <button type="button" className="lleno" onClick={anda}><Play size={16} fill="currentColor" strokeWidth={0} />Empezar</button> : corre ? <><button type="button" aria-label="Vuelta" onClick={() => { toque(); setVueltas((l) => [...l, ms]); }}><TimerReset size={19} strokeWidth={2.2} /></button><button type="button" className="lleno" aria-label="Detener" onClick={() => { toque(); setCorre(false); }}><Pause size={19} fill="currentColor" strokeWidth={0} /></button></> : <><button type="button" aria-label="Seguir midiendo" onClick={anda}><Play size={18} fill="currentColor" strokeWidth={0} /></button><button type="button" className="lleno" onClick={() => { toque(); guardaTiempo(id, { que: QUE[suc][q], ms, vueltas: vueltas.length ? vueltas.length + 1 : 0 }); llegaDelReloj(`${QUE[suc][q]}, ${conDecimas(ms)}`); setYa(true); }}>Guardar</button></>}</div></div>;
}
/** Lo último que escribió su coach, con respuestas de un toque. */
function DelCoach({ yo }) {
  const s = useSeguimiento(); const l = s.mensajes[yo.id] || []; const m = l.filter((x) => x.de === 'coach').at(-1); const mio = l.at(-1)?.de === 'cliente' ? l.at(-1) : null; const c = COACHES.find((x) => x.id === yo.coach); if (!m) return <div className="sw-paso"><Cab>Coach</Cab><p className="sw-centro">Todavía no hay mensajes de {c?.nombre || 'tu coach'}.</p></div>;
  return <div className="sw-paso sw-coach"><Cab>Coach</Cab><div className="sw-charla"><h3>{c.nombre}</h3><p className="sw-dijo">{m.texto || 'Te mandó un video con su corrección.'}</p>{mio && <p className="sw-ya" key={mio.texto}>{mio.texto || 'Enviado'}</p>}</div>{!mio && <div className="sw-dos">{['Va', 'Ya quedó'].map((t, i) => <button key={t} type="button" className={i ? 'lleno' : ''} onClick={() => { toque(); escribe(yo.id, 'cliente', `${t}.`); llegaDelReloj(`Le contestaste a ${c.nombre}`); }}>{t}</button>)}</div>}</div>;
}
export function CodigoReloj({ yo, redondo }) { return <div className="sw-paso sw-pase"><Cab>Tu pase</Cab><div className="sw-qr"><QRCodeSVG value={`SANTUARIO:${yo.id}`} size={redondo ? 116 : 138} bgColor="#ffffff" fgColor="#0b0b0c" /></div><p><b>{yo.nombre}</b></p></div>; }

const PIEZA = { cara: (p) => <Caratula {...p} />, series: (p) => <Series {...p} />, tiempo: (p) => <Tiempo suc={p.suc} id={p.yo.id} redondo={p.redondo} />, coach: (p) => <DelCoach yo={p.yo} />, pase: (p) => <CodigoReloj yo={p.yo} redondo={p.redondo} /> };
/** `cara` dice cuál se ve; se cambia desde afuera o como en un reloj: girando la corona (la rueda del mouse) o con el dedo, de arriba a abajo. */
export default function AppReloj({ suc, cara, alCara, redondo = false }) {
  const yo = APP[suc]; const rut = useRutina(suc); const caras = CARAS[suc]; const rollo = useRef(null); const sola = useRef(0);
  useEffect(() => { const r = rollo.current; const y = cara * r.clientHeight; if (Math.abs(r.scrollTop - y) > 4) { sola.current = Date.now() + 700; r.scrollTo({ top: y, behavior: 'smooth' }); } }, [cara]);
  return (
    <Marco suc={suc} redondo={redondo}><div ref={rollo} className="sw-rollo" onScroll={(e) => { if (Date.now() < sola.current) return; const n = Math.round(e.currentTarget.scrollTop / e.currentTarget.clientHeight); if (n !== cara) alCara(n); }}>{caras.map(([k]) => <section key={k} data-cara={k}>{PIEZA[k]({ suc, yo, rut, redondo, alSeries: () => { toque(); alCara(1); } })}</section>)}</div><ol className="sw-puntos" key={`p${cara}`} aria-hidden="true">{caras.map(([k], i) => <li key={k} className={i === cara ? 'va' : ''} style={{ '--i': i - (caras.length - 1) / 2 }} />)}</ol></Marco>
  );
}
/** El reloj con sus botones de afuera, para la demo. */
export function RelojDemo({ suc }) {
  const [cara, setCara] = useState(1);
  return <div className="sw-demo"><div role="group" aria-label="Pantallas del reloj">{CARAS[suc].map(([k, t], i) => <button key={k} type="button" aria-pressed={cara === i} onClick={() => setCara(i)}>{t}</button>)}</div><AppReloj suc={suc} cara={cara} alCara={setCara} /></div>;
}
