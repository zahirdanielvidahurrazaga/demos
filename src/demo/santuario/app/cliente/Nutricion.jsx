import { useState } from 'react';
import { Camera, Check, ChevronLeft, ListChecks, Minus, Plus, RefreshCw, X } from 'lucide-react';
import { AnimatePresence, motion as M } from 'framer-motion';
import { toque } from '../../../arda/app/nativo';
import { DIAS } from '../../sucursales';
import { useSeguimiento } from '../almacen';
import { guardaArchivo } from '../archivos';
import { dice, hoyK, masDias } from '../dia';
import { GRUPO, VASO, comio, elDia, eligeOpcion, porciones, quitaComida, sigue, super_, tacha, tomaAgua } from '../nutricion';
import FotoGuardada from '../FotoGuardada';
import Plato from '../Plato';
import '../nutricion.css';

// LO QUE COME, en la app. El plan de la nutrióloga, un toque para decir «lo comí», foto si comió otra cosa y el agua. Se mide con la mano, sin contar calorías.
const litros = (v) => (v * VASO) / 1000; const SALE = { type: 'spring', stiffness: 300, damping: 34 };
const achica = (f) => new Promise((si, no) => { const u = URL.createObjectURL(f); const i = new Image(); i.onload = () => { const e = Math.min(1, 900 / Math.max(i.width, i.height)); const c = document.createElement('canvas'); c.width = i.width * e; c.height = i.height * e; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob((b) => (b ? si(b) : no(new Error('sin foto'))), 'image/jpeg', 0.8); }; i.onerror = no; i.src = u; });

function Registra({ comida, alGuardar, alCerrar }) {
  const [t, setT] = useState(''); const [p, setP] = useState({ v: 1, p: 1, c: 1, g: 0 }); const [foto, setFoto] = useState(null); const [mal, setMal] = useState(null);
  const toma = async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; try { const b = await achica(f); setFoto({ b, u: URL.createObjectURL(b) }); setMal(null); } catch { setMal('No se pudo leer esa foto.'); } };
  const guarda = async () => { toque(); const h = { t: t.trim() || 'Comió otra cosa', p, otra: true }; if (foto) { const k = `comida:${Date.now()}`; try { await guardaArchivo(k, foto.b); h.foto = k; } catch { /* sin permiso para guardar: va sin foto */ } } alGuardar(h); };
  return (
    <><M.div className="np-velo" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={alCerrar} /><M.section className="np-hoja" role="dialog" aria-label={`Registrar ${comida.toLowerCase()}`} initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={SALE}><header><h2>{comida}</h2><button type="button" aria-label="Cerrar" onClick={alCerrar}><X size={22} /></button></header>
      <label className={`np-toma ${foto ? 'con' : ''}`}>{foto ? <img src={foto.u} alt="Tu comida" /> : <><Camera size={26} /><b>Tómale foto</b><span>Tu coach la ve y te contesta</span></>}<input type="file" accept="image/*" capture="environment" onChange={toma} /></label>{mal && <p role="alert">{mal}</p>}
      <input value={t} onChange={(e) => setT(e.target.value)} placeholder="¿Qué comiste?" aria-label="Qué comiste" />
      <ul>{GRUPO.map(([k, n, m]) => <li key={k} className={`np-${k}`}><i /><span><b>{n}</b>{m} por porción</span><button type="button" aria-label={`Menos ${n}`} disabled={!p[k]} onClick={() => { toque(); setP({ ...p, [k]: p[k] - 1 }); }}><Minus size={17} /></button><em>{p[k]}</em><button type="button" aria-label={`Más ${n}`} disabled={p[k] > 5} onClick={() => { toque(); setP({ ...p, [k]: p[k] + 1 }); }}><Plus size={17} /></button></li>)}</ul>
      <button type="button" className="sc-boton" onClick={guarda}>Guardar</button></M.section></>
  );
}

export default function Nutricion({ yo, coach, alCerrar }) {
  const s = useSeguimiento(); const [d, setD] = useState(0); const [otra, setOtra] = useState(null); const [cambia, setCambia] = useState(null); const [lista, setLista] = useState(false); const plan = s.plan[yo.id]; const hoy = hoyK(); const k = masDias(hoy, -d); const x = elDia(s, yo.id, k); const van = porciones(x); const metas = plan.metas; const es = d === 0; const nivel = Math.min(1, x.agua / metas.agua); const tachado = s.super[yo.id] || [];
  return (
    <section className="np" role="dialog" aria-modal="true" aria-label="Nutrición"><header><button type="button" aria-label="Regresar" onClick={alCerrar}><ChevronLeft size={26} strokeWidth={2.2} /></button></header>
      <div data-rollo className="np-in"><h1>Tu comida</h1><p>Plan de {plan.de}, nutrióloga. Se mide con la mano, no se cuentan calorías.</p>
        <nav className="np-dias" aria-label="Día">{[6, 5, 4, 3, 2, 1, 0].map((n) => { const q = masDias(hoy, -n); const v = sigue(elDia(s, yo.id, q), metas); return <button key={n} type="button" aria-pressed={d === n} aria-label={`${dice(q)}, ${v}% del plan`} onClick={() => { toque(); setD(n); }}><i style={{ '--v': v / 100 }} /><b>{Number(q.slice(8))}</b><span>{n ? DIAS[(new Date(`${q}T12:00:00`).getDay() + 6) % 7].slice(0, 3) : 'Hoy'}</span></button>; })}</nav>
        <div className="np-dia"><Plato van={van} metas={metas} /><ul className="np-leyenda">{GRUPO.map(([g, n, m]) => <li key={g} className={`np-${g}`}><i /><span><b>{n}</b>{m} cada una</span><em>{van[g]}<small> de {metas[g]}</small></em></li>)}</ul></div>
        <section className="np-agua" style={{ '--n': nivel }}><i aria-hidden="true"><i /></i><div><h2>Agua</h2><p><b>{litros(x.agua)}</b> de {litros(metas.agua)} litros</p></div>{es && <><button type="button" aria-label="Quitar un vaso" disabled={!x.agua} onClick={() => { toque(); tomaAgua(yo.id, -1); }}><Minus size={19} /></button><button type="button" className="lleno" onClick={() => { toque(); tomaAgua(yo.id, 1); }}><Plus size={19} />Un vaso</button></>}</section>
        {plan.nota && es && <blockquote><b>{plan.de.split(' ')[0]}</b>{plan.nota}</blockquote>}
        <ol className="np-comidas">{plan.comidas.map((c) => { const h = x.hechas[c.id]; const op = c.ops[c.elige]; const dijo = x.dice?.[c.id]; if (!h && !es) return <li key={c.id} className="nada"><header><b>{c.nombre}</b><time>Sin registrar</time></header></li>; return (
          <li key={c.id} className={h ? 'ya' : ''}><header><b>{c.nombre}</b><time>{h ? h.hora : c.hora}</time>{h && <i><Check size={15} strokeWidth={3.4} /></i>}</header>{h?.foto && <FotoGuardada llave={h.foto} alt={h.t} />}<p key={h ? 'h' : c.elige}>{h ? h.t : op.t}</p>
            <span className="np-puntos" aria-hidden="true">{GRUPO.flatMap(([g]) => Array.from({ length: (h || op).p[g] }, (_, i) => <i key={`${g}${i}`} className={`np-${g}`} />))}</span>
            {dijo && <blockquote><b>{dijo.de}</b>{dijo.t}</blockquote>}
            {es && (h ? <div><button type="button" onClick={() => { toque(); quitaComida(yo.id, c.id); }}>Deshacer</button></div> : <div><button type="button" className="lleno" onClick={() => { toque(); comio(yo.id, c.id, { t: op.t, p: op.p }); }}><Check size={18} strokeWidth={3} />Lo comí</button><button type="button" aria-expanded={cambia === c.id} onClick={() => setCambia(cambia === c.id ? null : c.id)}><RefreshCw size={16} />Cambiar</button><button type="button" onClick={() => setOtra(c)}><Camera size={17} />Otra cosa</button></div>)}
            {cambia === c.id && !h && <ul>{c.ops.map((q, n) => <li key={q.t}><button type="button" aria-pressed={n === c.elige} onClick={() => { toque(); eligeOpcion(yo.id, c.id, n); setCambia(null); }}>{q.t}</button></li>)}</ul>}</li>
        ); })}</ol>
        <button type="button" className="np-super" aria-expanded={lista} onClick={() => setLista((v) => !v)}><ListChecks size={21} /><span><b>Lista del súper</b>Sale sola de lo que escogiste</span><Plus size={20} /></button>
        {lista && <div className="np-lista">{super_(plan).map(([n, l]) => <fieldset key={n}><legend>{n}</legend>{l.map((q) => <button key={q} type="button" role="checkbox" aria-checked={tachado.includes(q)} onClick={() => { toque(); tacha(yo.id, q); }}><i><Check size={14} strokeWidth={3.4} /></i>{q}</button>)}</fieldset>)}</div>}
        <p className="np-pie">{coach} ve lo que registras y te contesta. Si tienes una condición médica, dile a {plan.de.split(' ')[0]} antes de seguir el plan.</p></div>
      <AnimatePresence>{otra && <Registra key="o" comida={otra.nombre} alCerrar={() => setOtra(null)} alGuardar={(h) => { comio(yo.id, otra.id, h); setOtra(null); }} />}</AnimatePresence>
    </section>
  );
}

/** El resumen que va en Hoy. */
export function ComidaHoy({ yo, s, alAbrir }) {
  const plan = s.plan[yo.id]; const x = elDia(s, yo.id, hoyK()); const van = porciones(x); const sig = plan.comidas.find((c) => !x.hechas[c.id]); const n = Object.keys(x.hechas).length;
  return <button type="button" className="np-hoy" onClick={() => { toque(); alAbrir(); }}><Plato van={van} metas={plan.metas} chico /><span><b>Tu comida</b><em>{sig ? `Sigue ${sig.nombre.toLowerCase()}: ${sig.ops[sig.elige].t.toLowerCase()}` : 'Registraste todo tu día'}</em><small>{n} de {plan.comidas.length} comidas y {litros(x.agua)} litros de agua</small></span></button>;
}
