import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import './cumple.css';
import { useAuth } from '../../../context/AuthContext';
import { supabase } from '../../../lib/supabase';
import { Avatar, Hoja } from '../piezas';
import { HojaDatos } from '../Cuenta';
import { Pantalla } from '../movil/Capas';
import { Cabeza, PantallaSola } from '../movil/Sola';
import { toque, useArrastre } from '../movil/gestos';
import { Cuenta, Fiesta, Inclina } from '../cafe/Movibles';

// CUMPLEAÑOS en el estilo «A tu ritmo»: cuánto falta para el suyo con su pastel en 3D (ese día se prende y se soplan las velas) y el año del
// estudio, mes por mes. Mantiene todo lo de Cumpleanos.jsx de Be Fit: la cuenta regresiva, «hoy es tu día», agregar su fecha si falta, los doce
// meses con quién cumple, el mes en grande y el detalle de cada día (tú, coach, hoy). Los nombres llegan de get_birthdays, sin otros datos.

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const RIT = ['fluir', 'activar', 'soltar']; const ritmoMes = (m) => RIT[m % 3];
const parte = (s) => { const [, m, d] = s.split('-').map(Number); return { m: m - 1, d }; };
const casillas = (y, m) => [...Array((new Date(y, m, 1).getDay() + 6) % 7).fill(null), ...Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => i + 1)];
const primero = (p) => (p.full_name || 'Alguien del estudio').split(' ')[0];
const cuantos = (n) => (n === 0 ? 'Sin cumpleaños' : n === 1 ? '1 cumpleaños' : `${n} cumpleaños`);

export default function Cumple({ abierta, alCerrar, alFin }) {
  const { user } = useAuth(); const [gente, setGente] = useState(null); const [vuelta, setVuelta] = useState(0); const [datos, setDatos] = useState(false); const [mes, setMes] = useState(null); const [dia, setDia] = useState(null);
  useEffect(() => { let vivo = true; const f = () => supabase.rpc('get_birthdays').then(({ data }) => { if (vivo) setGente(data || []); }); f(); window.addEventListener('alma-actualiza', f); return () => { vivo = false; window.removeEventListener('alma-actualiza', f); }; }, [vuelta]);
  const [hoy] = useState(() => new Date()); const year = hoy.getFullYear(); const esHoy = (m, d) => hoy.getMonth() === m && hoy.getDate() === d;
  const porMes = useMemo(() => { const a = Array.from({ length: 12 }, () => new Map()); (gente || []).filter((p) => p.birth_date).forEach((p) => { const { m, d } = parte(p.birth_date); if (!a[m].has(d)) a[m].set(d, []); a[m].get(d).push(p); }); return a; }, [gente]);
  // Las que siguen, contando desde hoy y dando la vuelta al año.
  const siguen = useMemo(() => { const base = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()); return (gente || []).filter((p) => p.birth_date && p.id !== user?.id).map((p) => { const { m, d } = parte(p.birth_date); let f = new Date(base.getFullYear(), m, d); if (f < base) f = new Date(base.getFullYear() + 1, m, d); return { p, m, d, en: Math.round((f - base) / 864e5) }; }).sort((a, b) => a.en - b.en).slice(0, 4); }, [gente, hoy, user?.id]);
  const yo = (gente || []).find((p) => p.id === user?.id); const mio = yo?.birth_date && parte(yo.birth_date); const capa = document.getElementById('alma-pantallas');
  const abreDia = (m, d) => { const l = porMes[m].get(d); if (l) { toque(8); setDia({ m, d, l }); } };
  return (
    <>
      <PantallaSola titulo="Cumpleaños" className="cumple" abierta={abierta} alCerrar={alCerrar} alFin={alFin}>
        <Cabeza titulo="Cumpleaños" alSalir={alCerrar} data-ritmo="activar" className="cu-hoy"><Mio cargando={gente === null} mio={mio} nombre={yo ? primero(yo) : ''} hoy={mio && esHoy(mio.m, mio.d)} alAgregar={() => setDatos(true)} /></Cabeza>
        <div className="ak-pag">
          {siguen.length > 0 && <><div className="ak-fila-t"><h2 className="ak-h2">Los que siguen</h2></div><div className="ak-lista">{siguen.map(({ p, m, d, en }) => <button key={p.id} type="button" className="cu-quien" onClick={() => abreDia(m, d)}><Avatar src={p.avatar_url} nombre={p.full_name} tam={54} ritmo={ritmoMes(m)} /><span><b>{p.full_name}</b><small>{d} de {MESES[m].toLowerCase()}{p.role === 'COACH' ? ', coach' : ''}</small></span><strong data-ya={en === 0}>{en === 0 ? 'Hoy' : en === 1 ? 'Mañana' : `En ${en} días`}</strong></button>)}</div></>}
          <div className="ak-fila-t"><h2 className="ak-h2">{year}</h2></div>
          <div className="cu-ano">{MESES.map((n, m) => { const t = [...porMes[m].values()].flat().length; return (
            <button key={n} type="button" className="cu-mini" data-ritmo={ritmoMes(m)} data-ahora={m === hoy.getMonth()} aria-label={`${n}, ${cuantos(t)}`} onClick={(e) => setMes({ m, origen: e.currentTarget, k: Date.now() })}>
              <span><b>{n}</b><small>{t || ''}</small></span><i aria-hidden="true">{casillas(year, m).map((d, i) => <em key={i} data-n={d ? (porMes[m].has(d) ? 'si' : 'no') : undefined} data-hoy={d && esHoy(m, d) ? '' : undefined} />)}</i>
            </button>); })}</div>
        </div>
      </PantallaSola>
      {capa && createPortal(<Mes dato={mes} {...{ year, porMes, esHoy }} userId={user?.id} alCerrar={() => setMes(null)} alDia={abreDia} />, capa)}
      <Dia dato={dia} esHoy={esHoy} userId={user?.id} alCerrar={() => setDia(null)} />
      <HojaDatos abierta={datos} alCerrar={() => { setDatos(false); setVuelta((n) => n + 1); }} />
    </>
  );
}

// ── el suyo ──
function Mio({ cargando, mio, nombre, hoy, alAgregar }) {
  const pastel = useRef(null); const [soplo, setSoplo] = useState(false); const [ahora, setAhora] = useState(() => new Date());
  useEffect(() => { if (hoy) return undefined; const t = setInterval(() => setAhora(new Date()), 1000); return () => clearInterval(t); }, [hoy]);
  let meta = mio && new Date(ahora.getFullYear(), mio.m, mio.d); if (meta && meta < ahora) meta = new Date(ahora.getFullYear() + 1, mio.m, mio.d);
  const s = meta ? Math.floor((meta - ahora) / 1000) : 0; const dias = Math.floor(s / 86400); const horas = Math.floor(s / 3600) % 24; const [grande, unidad] = dias ? [dias, dias === 1 ? 'día' : 'días'] : [horas, horas === 1 ? 'hora' : 'horas']; const prendido = hoy && !soplo;
  const sopla = () => { toque(30); setSoplo(true); pastel.current?.salta(); };
  return (
    <>
      <div className="cu-pastel"><Inclina ref={pastel}><img src="/alma/cafe/pastel.webp" alt="" /><img src="/alma/cafe/pastelluz.webp" alt="" className="luz" data-si={prendido} /></Inclina>{hoy && soplo && <Fiesta />}</div>
      <div className="ak-hoy-txt">
        {cargando ? <h1>Cargando…</h1> : !mio ? <><h1>¿Cuándo es tu cumpleaños?</h1><p className="ak-hoy-dato"><span>Agrégalo para que el estudio lo celebre contigo.</span></p><button type="button" className="ak-boton marca ancho" onClick={alAgregar}>Agregar mi fecha</button></>
          : hoy ? <><small>Hoy es tu día</small><h1>Feliz cumpleaños, {nombre}</h1><button type="button" className="ak-boton marca ancho" style={{ marginTop: 16 }} onClick={soplo ? () => setSoplo(false) : sopla}>{soplo ? 'Prender las velas' : 'Soplar las velas'}</button></>
            : <><small>Tu cumpleaños {dias ? 'es' : 'es mañana,'} {dias ? 'el ' : ''}{mio.d} de {MESES[mio.m].toLowerCase()}</small><h1 className="cu-dias"><b><Cuenta n={grande} /></b>{unidad}</h1><ul className="cu-reloj" role="timer" aria-label={`Faltan ${grande} ${unidad}`}>{[...(dias ? [[horas, 'horas']] : []), [Math.floor(s / 60) % 60, 'min'], [s % 60, 'seg']].map(([n, t]) => <li key={t}><b><Cuenta n={String(n).padStart(2, '0')} /></b>{t}</li>)}</ul></>}
      </div>
    </>
  );
}

// ── un mes en grande: nace de su cuadro, y se pasa al siguiente deslizando ──
function Mes({ dato, ...p }) {
  const [u, setU] = useState(null); if (dato && dato !== u) setU(dato);
  return u && <MesAbierto key={u.k} {...u} {...p} abierta={Boolean(dato)} alFin={() => setU((x) => (x === u ? null : x))} />;
}
function MesAbierto({ m: inicial, origen, abierta, alFin, alCerrar, year, porMes, esHoy, userId, alDia }) {
  const [m, setM] = useState(inicial); const [lado, setLado] = useState(null); const cuerpo = useRef(null); const dentro = useRef(null);
  const va = (k) => { const n = m + k; if (n < 0 || n > 11) return; toque(10); setLado(k > 0 ? 'der' : 'izq'); setM(n); };
  const pon = (x, suave) => { const e = dentro.current; if (!e) return; e.style.transition = suave ? 'transform .4s var(--curva)' : 'none'; e.style.transform = x ? `translate3d(${x}px, 0, 0)` : ''; };
  useArrastre(cuerpo, { eje: 'x', puede: () => true, mueve: (d) => pon((d < 0 && m === 11) || (d > 0 && m === 0) ? d * 0.22 : d * 0.8), suelta: (d, v) => { const t = d + v * 0.15; if (Math.abs(t) > 90 && m + (t < 0 ? 1 : -1) >= 0 && m + (t < 0 ? 1 : -1) < 12) { pon(0); va(t < 0 ? 1 : -1); } else pon(0, true); } });
  const l = [...porMes[m].entries()].sort((a, b) => a[0] - b[0]).flatMap(([d, g]) => g.map((p) => ({ d, p })));
  return (
    <Pantalla modo="zoom" sobre=".ak-encima.cumple .ak-fondo" abierta={abierta} origen={origen} alCerrar={alCerrar} alFin={alFin} titulo={MESES[m]} className="clase cu-mes" data-ritmo={ritmoMes(m)}>
      <div className="ak-ficha-cab" data-ritmo={ritmoMes(m)}>
        <button type="button" className="ak-x" aria-label="Cerrar" onClick={alCerrar}><X size={21} strokeWidth={2.4} /></button>
        <h2 key={m} className="ak-hoja-t ak-paso" data-lado={lado}>{MESES[m]}</h2>
        <div className="cu-pasa"><p>{cuantos(l.length)}</p><button type="button" aria-label="Mes anterior" disabled={m === 0} onClick={() => va(-1)}><ChevronLeft size={24} strokeWidth={2.4} /></button><button type="button" aria-label="Mes siguiente" disabled={m === 11} onClick={() => va(1)}><ChevronRight size={24} strokeWidth={2.4} /></button></div>
      </div>
      <div ref={cuerpo} className="ak-ficha-cuerpo"><div ref={dentro}><div key={m} className="ak-paso" data-lado={lado}>
        <div className="cu-sem" aria-hidden="true">{['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((x, i) => <span key={i}>{x}</span>)}</div>
        <div className="cu-dias-mes">{casillas(year, m).map((d, i) => { const g = d && porMes[m].get(d); if (!d) return <i key={i} />; return g ? <button key={i} type="button" data-hoy={esHoy(m, d)} aria-label={`${d} de ${MESES[m].toLowerCase()}, ${g.map(primero).join(' y ')}`} onClick={() => alDia(m, d)}><Avatar src={g[0].avatar_url} nombre={g[0].full_name} tam={42} ritmo={ritmoMes(m)} />{g.length > 1 && <em>{g.length}</em>}<small>{d}</small></button> : <span key={i} data-hoy={esHoy(m, d)}>{d}</span>; })}</div>
        {l.length > 0 ? <div className="ak-lista cu-lista">{l.map(({ d, p }) => <button key={p.id} type="button" className="cu-quien" onClick={() => alDia(m, d)}><b className="cu-num">{d}</b><span><b>{p.full_name}{p.id === userId ? ', tú' : ''}</b>{p.role === 'COACH' && <small>Coach</small>}</span>{esHoy(m, d) ? <strong data-ya="true">Hoy</strong> : <ArrowRight size={20} />}</button>)}</div> : <p className="cu-nadie">Nadie cumple años este mes.</p>}
      </div></div></div>
    </Pantalla>
  );
}

// ── un día ──
function Dia({ dato, esHoy, userId, alCerrar }) {
  const [u, setU] = useState(dato); if (dato && dato !== u) setU(dato); if (!u) return null; const hoy = esHoy(u.m, u.d);
  return (
    <Hoja abierta={Boolean(dato)} alCerrar={alCerrar} titulo="Cumpleaños"><div className="cu-dia" data-ritmo={ritmoMes(u.m)}>
      <h2 className="ak-hoja-t">{hoy ? 'Hoy cumplen' : `${u.d} de ${MESES[u.m].toLowerCase()}`}</h2>
      <ul>{u.l.map((p) => <li key={p.id}><Avatar src={p.avatar_url} nombre={p.full_name} tam={u.l.length > 1 ? 92 : 128} ritmo={ritmoMes(u.m)} /><b>{p.full_name}{p.id === userId ? ' (tú)' : ''}</b>{p.role === 'COACH' && <span className="ak-pas">Coach</span>}</li>)}</ul>
      <button type="button" className="ak-boton ancho" onClick={alCerrar}>Listo</button>
    </div></Hoja>
  );
}
