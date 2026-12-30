import { useEffect, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Bell, CalendarDays, Check, ChevronRight, Dumbbell, MessageCircle, QrCode, TrendingUp } from 'lucide-react';
import { DIAS, hora, pesos } from '../sucursales';
import { Logo, useAhora } from '../sitio/piezas';
import { CLIENTES, COACHES, EJERCICIOS, PRECIO, TECNICA } from './datos';
import { adentro, cobra, diSintio, leiAvisos, marcaSerie, mide, useSeguimiento } from './almacen';
import { corto, kgTxt, mideTxt, sesion } from './cuentas';
import { HORAS, ahorita, dice, hoyK, masDias } from './dia';
import { Camino, Kilos } from './Avances';
import { Hoja, Paginas, Pase } from './Nativo';
import Mensajes from './Mensajes';

// LA APP DEL CLIENTE de Elite. Se dibuja a 393 puntos dentro del teléfono y, en un celular de verdad, a pantalla completa.
// De Studio Alma: las pestañas que siguen al dedo, las hojas que suben y el pase que se voltea. De Atlas: cuánta gente hay y la báscula. De Cri Cri: los avisos y las fechas que pone Dirección.
const YO = CLIENTES[0]; const MI = COACHES.find((x) => x.id === YO.coach); const SENTIR = ['Ligero', 'Bien', 'Pesado']; const SUC = 'elite';
const TABS = [['hoy', 'Hoy', Dumbbell], ['semana', 'Semana', CalendarDays], ['avances', 'Avances', TrendingUp], ['coach', MI.nombre, MessageCircle]];
const NIVEL = { tranquilo: 'Está tranquilo', normal: 'Hay gente, pero se entrena bien', lleno: 'Está lleno' };
const horaCorta = (h) => hora(`${h}:00`, true); const mio = (x) => x.para === 'todas' || x.para === SUC;

function Descanso({ hasta, alAcabar }) {
  const [t, setT] = useState(() => Math.max(0, Math.ceil((hasta - Date.now()) / 1000)));
  useEffect(() => { const i = setInterval(() => { const v = Math.max(0, Math.ceil((hasta - Date.now()) / 1000)); setT(v); if (!v) alAcabar(); }, 250); return () => clearInterval(i); }, [hasta, alAcabar]);
  return <div className="sc-descanso" role="timer"><span>Descansa</span><b>{Math.floor(t / 60)}:{String(t % 60).padStart(2, '0')}</b><button type="button" onClick={alAcabar}>Terminar</button></div>;
}
export function BarrasGente({ a }) { return <div className="sc-barras" role="img" aria-label="Personas por hora">{HORAS.map((h, k) => <i key={h} className={k === a.i ? 'ya' : ''} style={{ '--v': a.g[k] / a.max }}>{(h % 3 === 0) && <span>{horaCorta(h).replace('.m.', 'm')}</span>}</i>)}</div>; }
function Gente({ s, t }) {
  const a = ahorita(SUC, t); const n = adentro(s, SUC); const manana = ahorita(SUC, { dia: (t.dia + 1) % 7, min: 0 });
  return (
    <section className="sc-tarjeta sc-gente"><h2>Gente en el gimnasio</h2>
      <p>{a.abierto ? <><b>{n === 1 ? 'Una persona ahorita' : `${n} personas ahorita`}.</b> {NIVEL[a.nivel]}.{a.calma !== null && ` Lo que queda de hoy, lo más tranquilo es a las ${horaCorta(a.calma)}`}</> : <><b>Ahorita está cerrado.</b>{manana.calma !== null && ` Mañana lo más tranquilo es a las ${horaCorta(manana.calma)}`}</>}</p><BarrasGente a={a.abierto ? a : manana} /></section>
  );
}
function Hoy({ s, t, alSemana, alEj, alPausa }) {
  const { dia } = t; const x = sesion(s, YO.id, dia); const [visto, setVisto] = useState(s.cambio?.n || 0); const nuevo = s.cambio?.id === YO.id && s.cambio.n > visto ? s.cambio : null;
  if (!x) { const sig = [1, 2, 3, 4, 5, 6].map((d) => (dia + d) % 7).find((d) => s.semanas[YO.id][d]); return <><header className="sc-alto"><h1>Hoy descansas</h1><p>{sig === undefined ? `${MI.nombre} todavía no arma tu semana.` : `Tu siguiente sesión es ${s.semanas[YO.id][sig].titulo.toLowerCase()}, el ${DIAS[sig].toLowerCase()}.`}</p></header><button type="button" className="sc-boton" onClick={alSemana}>Ver mi semana</button><Gente s={s} t={t} /></>; }
  return (
    <>
      <header className="sc-alto"><h1>{x.titulo}</h1><p>{x.acabo ? `Sesión completa. ${MI.nombre} ya la vio.` : `Con ${MI.nombre}. Llevas ${x.van} de ${x.total} series.`}</p><i className="sa-llena"><i style={{ transform: `scaleX(${x.van / x.total})` }} /></i></header>
      {nuevo && <button type="button" className="sc-aviso" onClick={() => setVisto(nuevo.n)}><b>{MI.nombre} cambió tu sesión</b><span>{nuevo.todo ? 'Ajustó el peso de toda la semana.' : nuevo.dia === dia && x.ejs[nuevo.i] ? `${EJERCICIOS[x.ejs[nuevo.i].ej].nombre}: ${corto(x.ejs[nuevo.i])}` : `Revisa tu ${DIAS[nuevo.dia]?.toLowerCase() || 'semana'}.`}</span></button>}
      {x.ejs.map((q, i) => { const E = EJERCICIOS[q.ej]; const n = Math.min(x.h[i]?.n || 0, q.series); const ya = n >= q.series; return (
        <article key={`${q.ej}${i}`} className={`st-ej ${ya ? 'ya' : ''}`}><button type="button" className="sc-ej" onClick={() => alEj(q)}><b>{E.nombre}</b><span>{mideTxt(q)}{E.peso ? ` · ${kgTxt(q)}` : ''}</span><ChevronRight size={20} /></button>
          <div className="st-series">{Array.from({ length: q.series }, (_, k) => <button key={k} type="button" aria-pressed={k < n} aria-label={`${E.nombre}, serie ${k + 1}`} onClick={() => { marcaSerie(YO.id, dia, i, k + 1); alPausa(k + 1 > n && x.van + 1 < x.total ? Date.now() + q.descanso * 1000 : null); }}>{k < n ? <Check size={20} strokeWidth={3} /> : k + 1}</button>)}</div>
          {ya && <div className="st-sentir"><span>¿Cómo se sintió?</span>{SENTIR.map((v) => <button key={v} type="button" aria-pressed={x.h[i]?.sintio === v} onClick={() => diSintio(YO.id, dia, i, v)}>{v}</button>)}</div>}
        </article>
      ); })}
      <Gente s={s} t={t} />
    </>
  );
}
function Semana({ s, dia }) {
  const fechas = s.fechas.filter((f) => mio(f) && f.k >= hoyK()).slice(0, 4);
  return (
    <>
      <header className="sc-alto"><h1>Tu semana</h1><p>{MI.nombre} la arma y la ajusta según cómo te vas sintiendo.</p></header>
      {DIAS.map((d, i) => { const x = sesion(s, YO.id, i); return <article key={d} className={`sc-dia ${i === dia ? 'hoy' : ''}`}><span>{i === dia ? 'Hoy' : d}</span><b>{x ? x.titulo : 'Descanso'}</b>{x && <p>{x.ejs.map((q) => EJERCICIOS[q.ej].nombre).join(', ')}</p>}{x && <em>{x.acabo ? 'Hecha' : x.van ? `${x.van} de ${x.total}` : `${x.total} series`}</em>}</article>; })}
      <section className="sc-tarjeta"><h2>Fechas del gimnasio</h2><ul className="sc-fechas">{fechas.map((f) => <li key={f.id}><b>{dice(f.k, 'corto')}</b><span>{f.titulo}{f.tipo === 'cerrado' ? '. Cerrado' : ''}</span></li>)}</ul></section>
    </>
  );
}
const cambio = (a, b, u) => { const d = Math.round((a - b) * 10) / 10; return d === 0 ? 'Igual que la vez pasada' : `${Math.abs(d)} ${u} ${d < 0 ? 'menos' : 'más'}`; };
function Medidas({ s, alPesar }) {
  const l = s.medidas[YO.id] || []; const m = l[l.length - 1]; const p = l[l.length - 2]; if (!m) return null;
  return (
    <section className="sc-tarjeta"><h2>Tus medidas</h2><p>{m.k ? 'Te mediste hoy en la báscula de recepción.' : `Tu última medición fue hace ${m.hace} semanas.`}</p>
      <dl className="sc-medidas"><div><dt>Peso</dt><dd>{m.peso}<small> kg</small></dd><span>{p && cambio(m.peso, p.peso, 'kg')}</span></div><div><dt>Grasa</dt><dd>{m.grasa}<small> %</small></dd><span>{p && cambio(m.grasa, p.grasa, '%')}</span></div><div><dt>Músculo</dt><dd>{m.musculo}<small> kg</small></dd><span>{p && cambio(m.musculo, p.musculo, 'kg')}</span></div></dl>
      <button type="button" className="sc-boton claro" onClick={alPesar}>Medirme ahora</button></section>
  );
}
/** La báscula de recepción manda la medición a la app. Aquí se simula: busca, pesa y guarda. */
function Bascula({ alListo }) {
  const [fase, setFase] = useState(0); const [kg, setKg] = useState(0); const id = useRef(0); const META = { peso: 77.6, grasa: 15.5, musculo: 38.3 };
  useEffect(() => () => clearInterval(id.current), []);
  const empieza = () => { setFase(1); let k = 0; id.current = setInterval(() => { k += 1; if (k < 8) return; const u = Math.min(1, (k - 8) / 26); setFase(2); setKg(Math.round((META.peso * (1 - (1 - u) ** 3) + (u < 1 ? Math.sin(k) * 0.4 : 0)) * 10) / 10); if (k > 46) { clearInterval(id.current); setFase(3); mide(YO.id, META); } }, 60); };
  return (
    <div className="sc-bascula"><p>{['Quítate los tenis y súbete a la báscula que está junto a recepción. La medición llega sola a tu app y tu coach también la ve.', 'Buscando la báscula…', 'No te muevas, midiendo…', 'Listo. Quedó guardada en tus avances.'][fase]}</p>{fase > 0 && <strong>{fase === 1 ? '–' : kg.toFixed(1)}<small> kg</small></strong>}{fase === 0 ? <button type="button" className="sc-boton" onClick={empieza}>Empezar</button> : fase === 3 && <button type="button" className="sc-boton" onClick={alListo}>Ver mis medidas</button>}</div>
  );
}
function Pagar({ pago, alListo }) {
  const [forma, setForma] = useState('Tarjeta'); const monto = PRECIO[YO.plan]; const hasta = dice(masDias(hoyK(), YO.vence + 30));
  if (pago) return <div className="sc-pagar"><p>Pagaste {pesos(pago.monto)} con {pago.forma.toLowerCase()} a las {pago.hora}. Tu plan sigue hasta el {hasta.toLowerCase()}.</p><button type="button" className="sc-boton" onClick={alListo}>Cerrar</button></div>;
  return (
    <div className="sc-pagar"><dl><div><dt>{YO.plan}</dt><dd>{pesos(monto)}</dd></div><div><dt>Queda pagado hasta</dt><dd>{hasta}</dd></div></dl>
      <div className="sc-formas">{['Tarjeta', 'Transferencia'].map((f) => <button key={f} type="button" aria-pressed={f === forma} onClick={() => setForma(f)}>{f}</button>)}</div>
      <button type="button" className="sc-boton" onClick={() => cobra(YO.id, monto, forma, 'la app')}>Pagar {pesos(monto)}</button><small>Es una demo: no se cobra nada.</small></div>
  );
}

export default function Cliente({ empieza = 'hoy' }) {
  const s = useSeguimiento(); const t = useAhora(); const [i, setI] = useState(() => Math.max(0, TABS.findIndex(([k]) => k === empieza))); const [pase, setPase] = useState(empieza === 'pase'); const [hoja, setHoja] = useState(null); const [ultima, setUltima] = useState(null); const [pausa, setPausa] = useState(null); const [vuelve] = useState(() => () => setPausa(null));
  const abre = (h) => { setUltima(h); setHoja(h.que); }; const cierra = () => setHoja(null); const avisos = s.avisos.filter(mio); const nuevos = avisos.filter((a) => !s.leidos.includes(a.id)).length; const pago = s.pagos[YO.id]; const q = ultima?.ej;
  return (
    <div className="sc">
      <div className="sc-mundo">
        <header className="sc-cab"><span><b>{YO.nombre.split(' ')[0]}</b>{dice(hoyK())}</span><button type="button" aria-label={nuevos ? `Avisos, ${nuevos} nuevos` : 'Avisos'} onClick={() => { abre({ que: 'avisos' }); setTimeout(leiAvisos, 900); }}><Bell size={22} />{nuevos > 0 && <em>{nuevos}</em>}</button><button type="button" aria-label="Tu pase" onClick={() => setPase(true)}><QrCode size={22} /></button></header>
        <Paginas i={i} alIr={setI} botones={TABS}>
          <div className="sc-hoja"><Hoy s={s} t={t} alSemana={() => setI(1)} alEj={(x) => abre({ que: 'ej', ej: x })} alPausa={setPausa} /></div>
          <div className="sc-hoja"><Semana s={s} dia={t.dia} /></div>
          <div className="sc-hoja"><header className="sc-alto"><h1>Tus avances</h1><p>Lo que has subido de peso, tus medidas y lo que falta para cada ejercicio.</p></header><Kilos sube={YO.sube} /><Medidas s={s} alPesar={() => abre({ que: 'bascula' })} /><Camino id="front" va={YO.habil.front} /><Camino id="muscle" va={YO.habil.muscle} /><Camino id="manos" va={YO.habil.manos} /></div>
          <div className="sc-hoja llena"><header className="sc-alto"><h1>{MI.nombre}</h1><p>Tu coach, {MI.dias.toLowerCase()}. Mándale video de tus series para que las corrija.</p></header><Mensajes c={YO} s={s} soy="cliente" /></div>
        </Paginas>
        {pausa && <Descanso key={pausa} hasta={pausa} alAcabar={vuelve} />}
      </div>
      <Hoja abierta={hoja === 'avisos'} titulo="Avisos" alCerrar={cierra}>{avisos.map((a) => <article key={a.id} className="sc-nota"><b>{a.titulo}</b><p>{a.texto}</p><time>{a.cuando}</time></article>)}{!avisos.length && <p>No hay avisos.</p>}</Hoja>
      <Hoja abierta={hoja === 'ej'} titulo={q ? EJERCICIOS[q.ej].nombre : ''} alCerrar={cierra}>{q && <><p>{q.series} series de {mideTxt(q)}{EJERCICIOS[q.ej].peso ? `, ${kgTxt(q).toLowerCase()}` : ''}. Descansa {q.descanso >= 120 ? `${q.descanso / 60} minutos` : `${q.descanso} segundos`} entre series.</p><h3>Cómo se hace</h3><ol>{TECNICA[q.ej].map((x) => <li key={x}>{x}</li>)}</ol><button type="button" className="sc-boton" onClick={() => { cierra(); setI(3); }}>Preguntarle a {MI.nombre}</button></>}</Hoja>
      <Hoja abierta={hoja === 'bascula'} titulo="Medirme" alCerrar={cierra}><Bascula alListo={cierra} /></Hoja>
      <Hoja abierta={hoja === 'pagar'} titulo="Pagar mi mes" alCerrar={cierra}><Pagar pago={pago} alListo={cierra} /></Hoja>
      <Pase abierta={pase} alCerrar={() => setPase(false)} frente={<><Logo de="elite" /><QRCodeSVG value={`SANTUARIO:${YO.id}`} size={214} bgColor="#f4f4f2" fgColor="#0b0b0c" /><b>{YO.nombre}</b><span>Acércalo al lector de la entrada</span></>} reverso={<><h2>{YO.plan}</h2><dl><div><dt>Vence</dt><dd>{dice(masDias(hoyK(), YO.vence + (pago ? 30 : 0)))}</dd></div><div><dt>Coach</dt><dd>{MI.nombre}</dd></div><div><dt>Este mes viniste</dt><dd>{YO.vino.reduce((a, b) => a + b, 0)} días</dd></div><div><dt>Meta</dt><dd>{YO.meta}</dd></div></dl></>}>
        <button type="button" className="sc-boton" onClick={() => { setPase(false); setTimeout(() => abre({ que: 'pagar' }), 380); }}>{pago ? 'Ver mi pago' : 'Pagar mi mes'}</button><p>Toca el pase para ver tu plan. Deslízalo para guardarlo.</p>
      </Pase>
    </div>
  );
}
