import { useEffect, useRef, useState } from 'react';
import { ChevronDown, X } from 'lucide-react';
import Icono from './Iconos';
import { toque } from '../../../arda/app/nativo';
import { cambia, mide, useSeguimiento } from '../almacen';
import { deK, dice } from '../dia';
import { METRICAS, altoDe, completa, diaDe, loQueMarca, rango } from '../medidas';
import './bascula.css';

// LA BÁSCULA, igual que en Be Fit: te subes, la app la encuentra, pesa, analiza y sale todo. Aquí se simula la báscula; en el gimnasio se conecta por Bluetooth con la que está junto a recepción.
const r1 = (v) => Math.round(v * 10) / 10; const PASOS = ['Quítate los tenis y los calcetines.', 'Súbete a la báscula que está junto a recepción.', 'Quédate sin moverte hasta que la app te avise.'];
const contra = (a, b, u) => { const d = r1(a - b); return d === 0 ? 'Igual que la vez pasada' : `${Math.abs(d)}${u === '%' ? '' : ' '}${u} ${d < 0 ? 'menos' : 'más'} que la vez pasada`; };

/** Todo lo de una medición, con lo que significa cada cosa al tocarla. */
export function Resultado({ id, m, antes, alto }) {
  const [abre, setAbre] = useState(null); const x = completa(m, alto); const a = antes && completa(antes, alto);
  return <ul className="bs-todo">{METRICAS.map((q, i) => { const [k, n, u, , , que] = q; const [lo, hi] = rango(id, q); const v = x[k]; const en = Math.max(0.03, Math.min(0.97, (v - (lo - (hi - lo) * 0.5)) / ((hi - lo) * 2))); const bien = v >= lo && v <= hi; return (
    <li key={k} style={{ '--i': i }} className={abre === k ? 'abre' : ''}><button type="button" aria-expanded={abre === k} onClick={() => { toque(); setAbre(abre === k ? null : k); }}><span>{n}</span><strong>{v.toLocaleString('es-MX')}{u && <small>{u === '%' ? '%' : ` ${u}`}</small>}</strong><i className="bs-regla" aria-hidden="true"><i style={{ left: `${en * 100}%` }} /></i><em>{bien ? 'En el rango habitual' : 'Fuera del rango habitual'}</em><ChevronDown size={18} /></button>
      {abre === k && <p>{que}{a && ` ${contra(v, a[k], u)}.`}{!bien && ' Coméntalo con tu coach.'}</p>}</li>); })}</ul>;
}
export default function Bascula({ yo, alCerrar, alListo }) {
  const s = useSeguimiento(); const [antes] = useState(() => s.medidas[yo.id]?.at(-1)); const [fase, setFase] = useState('antes'); const [kg, setKg] = useState(0); const [va, setVa] = useState(0); const reloj = useRef(0); const [alto, setAlto] = useState(() => altoDe(s, yo.id) || ''); const [m, setM] = useState(null); useEffect(() => () => clearInterval(reloj.current), []);
  const empieza = () => {
    toque(); if (!altoDe(s, yo.id)) cambia((q) => { q.perfiles[yo.id] = { ...q.perfiles[yo.id], alto: Number(alto) }; }); const meta = loQueMarca(s, yo.id); setM(meta); setFase('busca'); let n = 0;
    reloj.current = setInterval(() => { n += 1; if (n === 22) { setFase('pesa'); toque(); } if (n > 22 && n <= 62) { const u = (n - 22) / 40; setKg(r1(meta.peso * (1 - (1 - u) ** 3) + (u < 0.96 ? Math.sin(n * 1.3) * (1 - u) * 1.6 : 0))); } if (n === 62) { setKg(meta.peso); setFase('analiza'); toque(); } if (n > 62) setVa(Math.min(METRICAS.length, Math.floor((n - 62) / 5))); if (n === 62 + METRICAS.length * 5 + 6) { clearInterval(reloj.current); mide(yo.id, meta); toque(); setFase('listo'); } }, 55);
  };
  return (
    <section className={`bs ${fase}`} role="dialog" aria-modal="true" aria-label="Pesarme"><header><button type="button" aria-label="Cerrar" onClick={alCerrar}><X size={24} /></button></header>
      <div data-rollo className="bs-in">
        {fase === 'antes' ? <><i className="bs-icono"><Icono de="bascula" t={40} /></i><h1>Pésate en la báscula del gimnasio</h1><ol>{PASOS.map((p) => <li key={p}>{p}</li>)}</ol>{!altoDe(s, yo.id) && <label>Tu estatura, en centímetros<input inputMode="numeric" value={alto} placeholder="170" onChange={(e) => setAlto(e.target.value.replace(/\D/g, '').slice(0, 3))} /></label>}<p>La medición llega sola a tus avances{yo.coach ? ' y tu coach también la ve' : ''}.</p><button type="button" className="sc-boton" disabled={!alto || alto < 90 || alto > 230} onClick={empieza}>Ya estoy en la báscula</button></>
          : fase !== 'listo' ? <div className="bs-mide" role="status"><div className="bs-aro"><svg viewBox="0 0 240 240" aria-hidden="true"><circle cx="120" cy="120" r="112" /><circle cx="120" cy="120" r="112" pathLength="1" style={{ strokeDashoffset: fase === 'analiza' ? 1 - va / METRICAS.length : fase === 'pesa' ? 1 - kg / (m.peso * 1.02) : 1 }} /></svg>{fase === 'busca' ? <Icono de="bascula" t={56} /> : <strong>{kg.toFixed(1)}<small>kg</small></strong>}</div><h2>{{ busca: 'Buscando la báscula', pesa: 'Pesando, no te muevas', analiza: 'Analizando tu medición' }[fase]}</h2><p>{fase === 'analiza' ? METRICAS[Math.min(va, METRICAS.length - 1)][1] : fase === 'busca' ? 'Mantén el teléfono cerca.' : 'Ya casi.'}</p></div>
            : <><p className="bs-fecha">{dice(diaDe(s.medidas[yo.id].at(-1)))}</p><strong className="bs-peso">{m.peso.toFixed(1)}<small>kg</small></strong>{antes && <p className="bs-antes">{contra(m.peso, antes.peso, 'kg')}</p>}<Resultado id={yo.id} m={m} antes={antes} alto={Number(alto)} /><p className="bs-nota">Toca cualquier dato para saber qué significa. Son estimaciones de la báscula, no un estudio médico.</p><button type="button" className="sc-boton" onClick={alListo}>Ver mis avances</button></>}
      </div></section>
  );
}

const LINEAS = [['peso', 'Peso', 'kg'], ['grasa', 'Grasa', '%'], ['musculo', 'Músculo', 'kg']];
/** Sus medidas en Avances: la línea de las últimas mediciones y cada una por fecha. */
export function Medidas({ yo, s, alPesar }) {
  const [que, setQue] = useState('peso'); const [punto, setPunto] = useState(null); const [ve, setVe] = useState(null); const l = s.medidas[yo.id] || []; const alto = altoDe(s, yo.id) || 168; const [, nombre, u] = LINEAS.find(([k]) => k === que);
  if (!l.length) return <section className="sc-tarjeta"><h2>Tu peso y composición</h2><p>Súbete a la báscula de recepción y aquí aparecen tu peso, tu grasa, tu músculo y cinco datos más.</p><button type="button" className="sc-boton" onClick={alPesar}><Icono de="bascula" t={20} />Pesarme por primera vez</button></section>;
  const q = l.slice(-6); const vs = q.map((m) => m[que]); const lo = Math.min(...vs); const hi = Math.max(...vs); const X = (i) => 18 + (i * 304) / Math.max(1, q.length - 1); const Y = (v) => 78 - ((v - lo) / (hi - lo || 1)) * 52; const en = punto === null || punto >= q.length ? q.length - 1 : punto;
  return (
    <section className="sc-tarjeta bs-medidas"><h2>Tu peso y composición</h2><div className="sc-tramos" role="group" aria-label="Qué ver">{LINEAS.map(([k, t]) => <button key={k} type="button" aria-pressed={que === k} onClick={() => { toque(); setQue(k); }}>{t}</button>)}</div>
      <div className="bs-linea"><p><strong>{q[en][que]}<small>{u === '%' ? '%' : ` ${u}`}</small></strong><span>{dice(diaDe(q[en]))}{en > 0 && <><br />{contra(q[en][que], q[en - 1][que], u)}</>}</span></p>
        <svg viewBox="0 0 340 96" role="img" aria-label={`${nombre}: ${q.map((m) => `${m[que]} ${u}`).join(', ')}`}><polyline points={q.map((m, i) => `${X(i)},${Y(m[que])}`).join(' ')} />{q.map((m, i) => <circle key={i} cx={X(i)} cy={Y(m[que])} r={i === en ? 7 : 4.5} className={i === en ? 'va' : ''} />)}</svg><div>{q.map((m, i) => <button key={i} type="button" aria-label={`${dice(diaDe(m))}: ${m[que]} ${u}`} aria-pressed={i === en} style={{ left: `${(X(i) / 340) * 100}%` }} onClick={() => { toque(); setPunto(i); }}>{deK(diaDe(m)).getDate()} {dice(diaDe(m), 'corto').split(' ')[1]}</button>)}</div></div>
      <button type="button" className="sc-boton" onClick={alPesar}><Icono de="bascula" t={20} />Pesarme ahora</button>
      <ul className="bs-lista">{[...l].reverse().map((m, i, r) => { const k = diaDe(m); return <li key={`${k}${i}`} className={ve === i ? 'abre' : ''}><button type="button" aria-expanded={ve === i} onClick={() => { toque(); setVe(ve === i ? null : i); }}><b>{dice(k).replace(/^\S+ /, '')}</b><span>{m.peso} kg, {m.grasa}% de grasa, {m.musculo} kg de músculo</span><ChevronDown size={18} /></button>{ve === i && <Resultado id={yo.id} m={m} antes={r[i + 1]} alto={alto} />}</li>; })}</ul></section>
  );
}
