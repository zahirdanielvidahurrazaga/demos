import { useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Utensils } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { toLocalDateStr } from '../../../lib/dates';
import { toque, useArrastre } from '../movil/gestos';
import { FotoReceta } from './Receta';
import { kcal, usePlan } from './datos';

// El plan de comidas que le armó su coach, solo con la membresía que lo trae: el mes, el día y lo que toca. Las de hoy se palomean.
const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
export default function Plan({ userId, recetas, alAbrir }) {
  const { todayLog, logFood, removeFoodLog } = useAuth(); const [hoy] = useState(() => toLocalDateStr()); const [mes, setMes] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); }); const [dia, setDia] = useState(hoy); const [lado, setLado] = useState(null);
  const { plan, dias } = usePlan(userId, true, mes); const a = mes.getFullYear(); const m = mes.getMonth(); const caja = useRef(null); const va = (k) => { toque(8); setLado(k > 0 ? 'der' : 'izq'); setMes(new Date(a, m + k, 1)); };
  useArrastre(caja, { eje: 'x', mueve: () => {}, suelta: (d, v) => { const t = d + v * 0.15; if (Math.abs(t) > 70) va(t < 0 ? 1 : -1); } });
  const celdas = [...Array((new Date(a, m, 1).getDay() + 6) % 7).fill(null), ...Array.from({ length: new Date(a, m + 1, 0).getDate() }, (_, i) => i + 1)]; const comidas = dias[dia] || []; const f = new Date(`${dia}T12:00:00`);
  const receta = (c) => recetas.find((r) => (c.recipe_id ? r.id === c.recipe_id : r.title === c.title)); const comida = (c) => todayLog.find((x) => x.source === 'plan' && x.meal_time === c.time && x.title === c.title);
  const marca = (c) => { toque(16); const x = comida(c); if (x) removeFoodLog(x.id); else logFood({ title: c.title, kcal: c.kcal, source: 'plan', meal_time: c.time }); };
  return (
    <>
      <div className="ak-fila-t"><h2 className="ak-h2">Tu plan de comidas</h2></div>
      <section className="nu-plan" data-ritmo="activar"><p><b>{plan?.plan_name || 'Plan personalizado'}</b><small>{plan?.calories ? `${kcal(plan.calories)} calorías al día` : 'Tu coach lo está armando'}</small></p></section>
      <div className="nu-mes"><b>{MESES[m]}</b><button type="button" aria-label="Mes anterior" onClick={() => va(-1)}><ChevronLeft size={23} strokeWidth={2.4} /></button><button type="button" aria-label="Mes siguiente" onClick={() => va(1)}><ChevronRight size={23} strokeWidth={2.4} /></button></div>
      <div ref={caja} className="nu-cal"><div className="cu-sem" aria-hidden="true">{['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((x, i) => <span key={i}>{x}</span>)}</div>
        <div key={`${a}-${m}`} className="nu-dias ak-paso" data-lado={lado}>{celdas.map((d, i) => { if (!d) return <i key={i} />; const k = toLocalDateStr(new Date(a, m, d)); return <button key={i} type="button" aria-pressed={k === dia} data-hoy={k === hoy} data-hay={Boolean(dias[k]?.length)} onClick={() => { toque(6); setDia(k); }}>{d}</button>; })}</div></div>
      <h3 className="nu-comiste">{dia === hoy ? 'Hoy' : f.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, (x) => x.toUpperCase())}</h3>
      {comidas.length ? <div key={dia} className="ak-lista ak-llega" data-lado="der">{comidas.map((c, i) => { const r = receta(c); const ya = dia === hoy && comida(c); return (
        <div key={i} className="nu-toca" data-ya={Boolean(ya)}><button type="button" disabled={!r} onClick={(e) => alAbrir(r, { currentTarget: e.currentTarget.parentElement })}>{r ? <FotoReceta r={r} /> : <span className="cf-foto hueco"><Utensils strokeWidth={1.7} /></span>}<span><small>{c.time}</small><b>{c.title}</b>{c.kcal ? <small>{kcal(c.kcal)} calorías</small> : null}</span></button>
          {dia === hoy && <button type="button" className="nu-check" aria-pressed={Boolean(ya)} aria-label={ya ? `Quitar ${c.title}` : `Ya me comí ${c.title}`} onClick={() => marca(c)}>{ya && <Check size={21} strokeWidth={3.2} className="ak-palomea" />}</button>}</div>); })}</div>
        : <p className="ak-sub">{Object.keys(dias).length ? 'No hay comidas para este día.' : 'Aún no tienes comidas este mes.'}</p>}
    </>
  );
}
