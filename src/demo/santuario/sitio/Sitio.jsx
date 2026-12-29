import { useEffect, useMemo, useRef, useState } from 'react';
import { DIAS, DIFERENCIAS, SUCURSALES, hora, pesos } from '../sucursales';
import Nave from './Nave';

// EL SITIO. Una sola página que cambia de piel según la sucursal: `sede` nula = las dos, 'santuario' o 'elite'.
const minutos = (h) => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };
const diaHoy = () => (new Date().getDay() + 6) % 7;   // lunes = 0
const ahora = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const clasesDe = (s, d) => (d === 6 ? s.clases.domingo : d === 5 ? s.clases.sabado : s.clases.semana.filter((c) => !(d === 4 && c[3] === 'sin viernes')));
const abiertoDe = (s, d) => (d === 6 ? s.abierto.domingo : d === 5 ? s.abierto.sabado : s.abierto.semana);

export default function Sitio() {
  const [sede, setSede] = useState(() => { const s = new URLSearchParams(window.location.search).get('sucursal'); return s === 'elite' || s === 'santuario' ? s : null; });
  const horario = useRef(null);
  const va = (s, sube = true) => {
    const u = new URL(window.location.href); if (s) u.searchParams.set('sucursal', s); else u.searchParams.delete('sucursal'); window.history.replaceState(window.history.state, '', u);
    setSede(s); if (sube) window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const aHorario = () => horario.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return (
    <main className="sn" data-sede={sede || 'dos'}>
      <nav className="sn-nav" aria-label="Sucursales">
        {['santuario', 'elite'].map((id) => <button key={id} type="button" data-de={id} aria-pressed={sede === id} onClick={() => va(sede === id ? null : id)}>{SUCURSALES[id].nombre}</button>)}
        <a href="#sucursales">Cancún y más</a>
      </nav>
      <Nave sede={sede} alEntrar={(s) => va(s, false)} alSalir={() => va(null, false)} alHorario={aHorario} />
      <div className="sn-cuerpo">
        {!sede && <Diferencias alEntrar={va} />}
        <div ref={horario} className="sn-ancla"><Horario key={sede || 'dos'} sede={sede} /></div>
        <Planes key={`p-${sede || 'dos'}`} sede={sede} />
        <Sucursales sede={sede} alEntrar={va} />
      </div>
    </main>
  );
}

const Cual = ({ de, cambia, nombre }) => (
  <div className="sn-cual" role="group" aria-label={nombre}>{['santuario', 'elite'].map((id) => <button key={id} type="button" data-de={id} aria-pressed={de === id} onClick={() => cambia(id)}>{SUCURSALES[id].nombre}</button>)}</div>
);

function Diferencias({ alEntrar }) {
  const celda = (v) => (v === false ? <i className="no" role="img" aria-label="No hay">—</i> : v === true ? <b>Sí</b> : <b>{v}</b>);
  return (
    <section className="sn-dif" aria-labelledby="sn-dif-t">
      <h2 id="sn-dif-t" className="sn-titulo">¿Cuál va contigo?</h2>
      <div className="sn-tabla" role="table" aria-label="Diferencias entre Santuario y Elite">
        <div role="row" className="cab"><span role="columnheader" className="s">Santuario</span><span role="columnheader" className="e">Elite</span></div>
        {DIFERENCIAS.map((d) => <div role="row" key={d.que}><span role="cell" className="s">{celda(d.santuario)}</span><em role="rowheader">{d.que}</em><span role="cell" className="e">{celda(d.elite)}</span></div>)}
        <div className="pie"><button type="button" className="s" onClick={() => alEntrar('santuario')}>Entrar a Santuario</button><button type="button" className="e" onClick={() => alEntrar('elite')}>Entrar a Elite</button></div>
      </div>
    </section>
  );
}

function Horario({ sede }) {
  const [cual, setCual] = useState(sede || 'santuario'); const [dia, setDia] = useState(diaHoy); const [min, setMin] = useState(ahora);
  useEffect(() => { const id = setInterval(() => setMin(ahora()), 20000); return () => clearInterval(id); }, []);
  const s = SUCURSALES[sede || cual]; const clases = clasesDe(s, dia); const abre = abiertoDe(s, dia); const hoy = dia === diaHoy();
  const sigue = hoy ? clases.findIndex((c) => minutos(c[1]) > min) : -1;
  const estado = (i) => { if (!hoy) return ''; if (i < sigue || sigue < 0) return 'paso'; if (i > sigue) return ''; return minutos(clases[i][0]) <= min ? 'ahora' : 'sigue'; };
  const LETRA = { paso: 'Ya fue', ahora: 'Ahora', sigue: 'Sigue' };
  const [ini, fin] = [6 * 60, 22 * 60]; const pct = (m) => `${((Math.min(fin, Math.max(ini, m)) - ini) / (fin - ini)) * 100}%`;
  return (
    <section className="sn-hor" data-piel={sede || cual} aria-labelledby="sn-hor-t">
      <header><h2 id="sn-hor-t" className="sn-titulo">Horarios</h2><p>Sin cupo ni reservación: llegas y entrenas.</p>{!sede && <Cual de={cual} cambia={setCual} nombre="Horarios de" />}</header>
      <div className="sn-dias" role="group" aria-label="Día">{DIAS.map((d, i) => <button key={d} type="button" aria-pressed={dia === i} aria-label={d} onClick={() => setDia(i)}><b>{d.slice(0, 3)}</b>{i === diaHoy() && <i>Hoy</i>}</button>)}</div>
      <div className="sn-dia">
        <div className="sn-toca"><small>{s.programa[dia] ? 'Toca' : DIAS[dia]}</small><strong key={`${s.id}-${dia}`}>{s.programa[dia] || (abre ? 'Gym abierto' : 'Cerrado')}</strong></div>
        {clases.length > 0 && <ol className="sn-clases">{clases.map((c, i) => { const e = estado(i); return <li key={c[0] + (c[2] || '')} data-estado={e}><time>{hora(c[0])}</time><span>{c[2] || s.programa[dia]}</span><small>{e ? LETRA[e] : `hasta ${hora(c[1])}`}</small></li>; })}</ol>}
        <div className="sn-abierto"><p><b>Gym abierto</b>{abre ? `${hora(abre[0], true)} a ${hora(abre[1], true)}` : 'Hoy no'}</p>{abre && <div className="riel"><i style={{ left: pct(minutos(abre[0])), right: `calc(100% - ${pct(minutos(abre[1]))})` }} />{hoy && min > ini && min < fin && <u style={{ left: pct(min) }} />}</div>}</div>
      </div>
    </section>
  );
}

function Planes({ sede }) {
  const [cual, setCual] = useState(sede || 'santuario'); const s = SUCURSALES[sede || cual];
  const promo = useMemo(() => (s.promo && new Date() <= new Date(`${s.promo.hasta}T23:59:59`) ? s.promo.texto : null), [s]);
  return (
    <section className="sn-pla" data-piel={sede || cual} aria-labelledby="sn-pla-t">
      <header><h2 id="sn-pla-t" className="sn-titulo">Precios</h2><p>Por mes, en pesos.</p>{!sede && <Cual de={cual} cambia={setCual} nombre="Precios de" />}</header>
      <ul className="sn-planes">{s.planes.map((p) => <li key={p.nombre} className={p.fuerte ? 'fuerte' : ''}><span><b>{p.nombre}</b>{p.nota && <small>{p.nota}</small>}</span><strong>{pesos(p.precio)}</strong></li>)}</ul>
      <dl className="sn-sueltos">{s.sueltos.map(([n, v]) => <div key={n}><dt>{n}</dt><dd>{pesos(v)}</dd></div>)}</dl>
      {promo && <p className="sn-promo">{promo}</p>}
    </section>
  );
}

function Sucursales({ sede, alEntrar }) {
  const [abierta, setAbierta] = useState(sede || 'santuario');
  return (
    <section className="sn-suc" id="sucursales" aria-labelledby="sn-suc-t">
      <header><h2 id="sn-suc-t" className="sn-titulo">Sucursales</h2></header>
      <div className="sn-puertas">
        {Object.values(SUCURSALES).map((s) => (
          <article key={s.id} data-de={s.id} data-abre={abierta === s.id}>
            <button type="button" aria-expanded={abierta === s.id} onClick={() => setAbierta(s.id)} onMouseEnter={() => { if (window.matchMedia('(hover:hover)').matches) setAbierta(s.id); }}><b>{s.nombre}</b><small>{s.zona}</small></button>
            <div className="mas"><p>{s.linea}</p>{s.direccion && <address>{s.direccion}</address>}{(s.id === 'santuario' || s.id === 'elite') && s.id !== sede && <button type="button" onClick={() => alEntrar(s.id)}>Entrar a {s.nombre}</button>}</div>
          </article>
        ))}
      </div>
    </section>
  );
}
