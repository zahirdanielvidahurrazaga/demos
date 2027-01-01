import { useRef, useState } from 'react';
import { Camera, Minus, Plus, Trash2 } from 'lucide-react';
import { CADA, PRUEBAS } from './evaluacion';
import { guardaEvaluacion, ponFoto, quitaFoto, useSeguimiento } from './almacen';
import { deK, dice, hoyK, masDias } from './dia';

// LA EVALUACIÓN Y LAS FOTOS DE AVANCE. El coach captura las pruebas; el cliente ve cuánto ha subido. Las fotos las toma el cliente y solo las ven los dos.
const corta = (k) => new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short' }).format(deK(k)).replace('.', '');
const subio = (l, p, u) => { const d = l.at(-1).v[p] - l[0].v[p]; return d > 0 ? `${d}${u ? ` ${u}` : ''} más que en la primera` : d < 0 ? `${-d}${u ? ` ${u}` : ''} menos que en la primera` : 'Igual que en la primera'; };

export default function Evaluacion({ c }) {
  const s = useSeguimiento(); const l = s.evalua[c.id] || []; const u = l.at(-1); const [v, setV] = useState(null); const nombre = c.nombre.split(' ')[0]; const sigue = u && masDias(u.k, CADA); const cero = Object.fromEntries(PRUEBAS.map(([p]) => [p, 0]));
  const mueve = (p, d) => setV((x) => ({ ...x, [p]: Math.max(0, x[p] + d) }));
  return (
    <section className="sa-eval"><header><div><h3>Evaluación de fuerza</h3><p>{v ? `Escribe lo que hizo ${nombre} en cada prueba.` : u ? `La última fue el ${dice(u.k).toLowerCase()}. La siguiente toca el ${dice(sigue).toLowerCase()}.` : `${nombre} todavía no tiene evaluación. Son cinco pruebas y con ellas se diseña su programa.`}</p></div>
      <div className="sa-junto">{v ? <><button type="button" onClick={() => setV(null)}>Cancelar</button><button type="button" className="lleno" onClick={() => { guardaEvaluacion(c.id, v); setV(null); }}>Guardar evaluación</button></> : <button type="button" className="lleno" onClick={() => setV({ ...(u?.v || cero) })}>{u ? 'Hacer una evaluación' : 'Hacer la primera evaluación'}</button>}</div></header>
      {(u || v) && <ol>{PRUEBAS.map(([p, n, un, tope]) => <li key={p}><b>{n}</b>{v ? <div className="sa-pasos"><button type="button" aria-label={`Bajar ${n}`} onClick={() => mueve(p, un ? -5 : -1)}><Minus size={16} /></button><b>{v[p]}{un && <small> {un}</small>}</b><button type="button" aria-label={`Subir ${n}`} onClick={() => mueve(p, un ? 5 : 1)}><Plus size={16} /></button></div> : <strong>{u.v[p]}{un && <small> {un}</small>}</strong>}
        {u && <><div className="sa-veces" aria-hidden="true">{l.map((e, i) => <i key={e.k} className={i === l.length - 1 ? 'hoy' : ''} style={{ '--v': Math.max(0.05, Math.min(1, e.v[p] / tope)) }}><em>{e.v[p]}</em></i>)}</div><span>{subio(l, p, un)}</span></>}</li>)}</ol>}</section>
  );
}
export function FotosCoach({ c }) {
  const s = useSeguimiento(); const l = s.fotos[c.id] || []; if (!l.length) return null;
  return <section className="sa-fotos"><h3>Fotos de avance</h3><p>{c.nombre.split(' ')[0]} las comparte contigo desde su app.</p><ul>{l.map((x) => <li key={x.n}><img src={x.f} alt={`Foto del ${corta(x.k)}`} /><span>{x.k === hoyK() ? 'Hoy' : corta(x.k)}</span></li>)}</ul></section>;
}

export function MiEvaluacion({ yo, coach }) {
  const s = useSeguimiento(); const l = s.evalua[yo.id]; if (!l?.length) return null; const u = l.at(-1);
  return <section className="sc-tarjeta cv-eval"><h2>Tu evaluación de fuerza</h2><p>{u.k === hoyK() ? `La aplicó ${coach} hoy.` : `La última fue el ${dice(u.k).toLowerCase()}.`} Se repite cada seis semanas.</p><ul>{PRUEBAS.map(([p, n, un, tope]) => <li key={p}><b>{n}</b><strong>{u.v[p]}{un && <small> {un}</small>}</strong><i style={{ '--a': Math.min(1, l[0].v[p] / tope), '--b': Math.min(1, u.v[p] / tope) }} /><span>{subio(l, p, un)}</span></li>)}</ul></section>;
}
const achica = (f) => new Promise((si, no) => { const u = URL.createObjectURL(f); const i = new Image(); i.onload = () => { const W = 420; const H = 560; const c = document.createElement('canvas'); c.width = W; c.height = H; const m = Math.max(W / i.width, H / i.height); c.getContext('2d').drawImage(i, (W - i.width * m) / 2, (H - i.height * m) / 2, i.width * m, i.height * m); URL.revokeObjectURL(u); si(c.toDataURL('image/jpeg', 0.74)); }; i.onerror = no; i.src = u; });
export function MisFotos({ yo, coach }) {
  const s = useSeguimiento(); const l = s.fotos[yo.id] || []; const [x, setX] = useState(50); const pide = useRef(null); const a = l[0]; const b = l.at(-1);
  const toma = async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; const d = await achica(f).catch(() => null); if (d) ponFoto(yo.id, d); };
  return (
    <section className="sc-tarjeta cv-fotos"><h2>Fotos de avance</h2><p>{l.length > 1 ? 'Desliza para comparar la primera con la última.' : l.length ? 'Toma otra en unas semanas, con la misma luz y a la misma distancia.' : `Toma una cada mes. Solo las ven tú y ${coach}.`}</p>
      {l.length > 1 ? <div className="cv-compara" style={{ '--x': `${x}%` }}><img src={b.f} alt="Tu última foto" /><img src={a.f} alt="Tu primera foto" /><i /><span>{corta(a.k)}</span><span>{b.k === a.k ? 'Última' : corta(b.k)}</span><input type="range" min={0} max={100} value={x} aria-label="Comparar la primera foto con la última" onPointerDown={(e) => e.stopPropagation()} onTouchStart={(e) => e.stopPropagation()} onChange={(e) => setX(Number(e.target.value))} /></div> : l.length === 1 && <div className="cv-compara una"><img src={a.f} alt="Tu primera foto" /></div>}
      <input ref={pide} type="file" accept="image/*" hidden onChange={toma} /><div className="ce-dos"><button type="button" className="sc-boton claro" onClick={() => pide.current.click()}><Camera size={18} />{l.length ? 'Agregar otra' : 'Tomar la primera'}</button>{l.length > 0 && <button type="button" className="cv-quita" aria-label="Quitar la última foto" onClick={() => quitaFoto(yo.id, b.n)}><Trash2 size={19} /></button>}</div></section>
  );
}
