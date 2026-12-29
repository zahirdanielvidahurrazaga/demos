import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { CalendarDays, Check, Dumbbell, MessageCircle, QrCode, TrendingUp } from 'lucide-react';
import { DIAS } from '../sucursales';
import { useAhora } from '../sitio/piezas';
import { CLIENTES, COACHES, EJERCICIOS } from './datos';
import { diSintio, marcaSerie, useSeguimiento } from './almacen';
import { corto, kgTxt, mideTxt, sesion } from './cuentas';
import { Camino, Kilos } from './Avances';
import Mensajes from './Mensajes';

// LA APP DEL CLIENTE de Elite. Se dibuja a 393 puntos dentro del teléfono y, en un celular de verdad, a pantalla completa.
const YO = CLIENTES[0]; const MI = COACHES.find((x) => x.id === YO.coach); const SENTIR = ['Ligero', 'Bien', 'Pesado'];
const TABS = [['hoy', 'Hoy', Dumbbell], ['semana', 'Semana', CalendarDays], ['avances', 'Avances', TrendingUp], ['coach', MI.nombre, MessageCircle], ['pase', 'Pase', QrCode]];

function Descanso({ hasta, alAcabar }) {
  const [t, setT] = useState(() => Math.max(0, Math.ceil((hasta - Date.now()) / 1000)));
  useEffect(() => { const i = setInterval(() => { const v = Math.max(0, Math.ceil((hasta - Date.now()) / 1000)); setT(v); if (!v) alAcabar(); }, 250); return () => clearInterval(i); }, [hasta, alAcabar]);
  return <div className="sc-descanso" role="timer"><span>Descansa</span><b>{Math.floor(t / 60)}:{String(t % 60).padStart(2, '0')}</b><button type="button" onClick={alAcabar}>Ya</button></div>;
}
function Hoy({ s, dia, alSemana }) {
  const x = sesion(s, YO.id, dia); const [pausa, setPausa] = useState(null); const [vuelve] = useState(() => () => setPausa(null));
  const [visto, setVisto] = useState(s.cambio?.n || 0); const nuevo = s.cambio?.id === YO.id && s.cambio.n > visto ? s.cambio : null;
  if (!x) { const sig = [1, 2, 3, 4, 5, 6].map((d) => (dia + d) % 7).find((d) => s.semanas[YO.id][d]); return <div className="sc-hoja"><header className="sc-alto"><span>{DIAS[dia]}</span><h1>Hoy descansas</h1><p>{sig === undefined ? `${MI.nombre} todavía no arma tu semana.` : `Sigue ${s.semanas[YO.id][sig].titulo.toLowerCase()} el ${DIAS[sig].toLowerCase()}.`}</p></header><button type="button" className="sc-boton" onClick={alSemana}>Ver mi semana</button></div>; }
  return (
    <div className="sc-hoja">
      <header className="sc-alto"><span>{DIAS[dia]}</span><h1>{x.titulo}</h1><p>{x.acabo ? `Listo. ${MI.nombre} ya lo vio.` : `Con ${MI.nombre}. ${x.van} de ${x.total} series`}</p><i className="sa-llena"><i style={{ transform: `scaleX(${x.van / x.total})` }} /></i></header>
      {nuevo && <button type="button" className="sc-aviso" onClick={() => setVisto(nuevo.n)}><b>{MI.nombre} cambió tu sesión</b><span>{nuevo.todo ? 'Ajustó el peso de toda la semana.' : nuevo.dia === dia && x.ejs[nuevo.i] ? `${EJERCICIOS[x.ejs[nuevo.i].ej].nombre}: ${corto(x.ejs[nuevo.i])}` : `Revisa tu ${DIAS[nuevo.dia]?.toLowerCase() || 'semana'}.`}</span></button>}
      {x.ejs.map((q, i) => { const E = EJERCICIOS[q.ej]; const n = Math.min(x.h[i]?.n || 0, q.series); const ya = n >= q.series; return (
        <article key={`${q.ej}${i}`} className={`st-ej ${ya ? 'ya' : ''}`}><div><b>{E.nombre}</b><span>{mideTxt(q)}{E.peso ? ` · ${kgTxt(q)}` : ''}</span></div>
          <div className="st-series">{Array.from({ length: q.series }, (_, k) => <button key={k} type="button" aria-pressed={k < n} aria-label={`${E.nombre}, serie ${k + 1}`} onClick={() => { marcaSerie(YO.id, dia, i, k + 1); setPausa(k + 1 > n && x.van + 1 < x.total ? Date.now() + q.descanso * 1000 : null); }}>{k < n ? <Check size={20} strokeWidth={3} /> : k + 1}</button>)}</div>
          {ya && <div className="st-sentir"><span>¿Cómo se sintió?</span>{SENTIR.map((v) => <button key={v} type="button" aria-pressed={x.h[i]?.sintio === v} onClick={() => diSintio(YO.id, dia, i, v)}>{v}</button>)}</div>}
        </article>
      ); })}
      {pausa && <Descanso key={pausa} hasta={pausa} alAcabar={vuelve} />}
    </div>
  );
}
export default function Cliente({ empieza = 'hoy' }) {
  const s = useSeguimiento(); const { dia } = useAhora(); const [ve, setVe] = useState(empieza);
  return (
    <div className="sc">
      <div className="sc-pantalla" key={ve}>
        {ve === 'hoy' && <Hoy s={s} dia={dia} alSemana={() => setVe('semana')} />}
        {ve === 'semana' && <div className="sc-hoja"><header className="sc-alto"><h1>Tu semana</h1></header>{DIAS.map((d, i) => { const x = sesion(s, YO.id, i); return <article key={d} className={`sc-dia ${i === dia ? 'hoy' : ''}`}><span>{i === dia ? 'Hoy' : d}</span><b>{x ? x.titulo : 'Descansas'}</b>{x && <p>{x.ejs.map((q) => EJERCICIOS[q.ej].nombre).join(', ')}</p>}{x && <em>{x.acabo ? 'Hecha' : x.van ? `${x.van} de ${x.total}` : `${x.total} series`}</em>}</article>; })}</div>}
        {ve === 'avances' && <div className="sc-hoja"><header className="sc-alto"><h1>Tus avances</h1></header><Kilos sube={YO.sube} /><Camino id="front" va={YO.habil.front} /><Camino id="muscle" va={YO.habil.muscle} /><Camino id="manos" va={YO.habil.manos} /></div>}
        {ve === 'coach' && <div className="sc-hoja llena"><header className="sc-alto"><h1>{MI.nombre}</h1><p>Tu coach. {MI.dias}</p></header><Mensajes c={YO} s={s} soy="cliente" /></div>}
        {ve === 'pase' && <div className="sc-hoja"><header className="sc-alto"><h1>Tu pase</h1><p>Acércalo al lector de la entrada.</p></header><div className="sc-qr"><QRCodeSVG value={`SANTUARIO:${YO.id}`} size={248} bgColor="#f4f4f2" fgColor="#0b0b0c" /></div><p className="sc-pie"><b>{YO.nombre}</b>{YO.plan}. Te quedan {YO.vence} días.</p></div>}
      </div>
      <nav className="sc-tabs">{TABS.map((x) => { const Icono = x[2]; return <button key={x[0]} type="button" aria-current={ve === x[0]} onClick={() => setVe(x[0])}><Icono size={22} strokeWidth={1.9} /><span>{x[1]}</span></button>; })}</nav>
    </div>
  );
}
