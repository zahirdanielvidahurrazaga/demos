import { useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { Hoja } from '../piezas';
import { RenglonConAccion } from '../movil/Capas';
import { toque } from '../movil/gestos';
import { Cuenta } from '../cafe/Movibles';
import { orilla } from '../sitio/marcaRitmos';
import { kcal, useAgua, VASOS } from './datos';

// Lo que lleva del día: calorías (el sello de la marca se va llenando), agua (la ola sube con cada vaso) y lo que comió.
const SELLO = orilla(16, 5, 82);
const OLA = Array.from({ length: 49 }, (_, i) => `${i ? 'L' : 'M'}${i * 10} ${(10 + 6 * Math.sin((i / 48) * Math.PI * 8)).toFixed(1)}`).join(' ');

export default function Hoy({ userId }) {
  const { todayLog, todayConsumed, calorieGoal, planCalories, removeFoodLog, updateCalorieGoal } = useAuth(); const [vasos, setVasos] = useAgua(userId); const [meta, setMeta] = useState(false); const [valor, setValor] = useState('');
  const hay = Number(calorieGoal) > 0; const delPlan = Number(planCalories) > 0; const va = hay ? Math.min(1, todayConsumed / calorieGoal) : 0; const falta = hay ? calorieGoal - todayConsumed : 0;
  const abre = () => { setValor(hay ? String(calorieGoal) : ''); setMeta(true); }; const guarda = () => { updateCalorieGoal(valor); toque(12); setMeta(false); };
  const suma = (d) => { toque(10); setVasos((n) => Math.max(0, n + d)); }; const litros = (vasos * 0.25).toFixed(2).replace(/\.?0+$/, '') || '0';
  return (
    <>
      <div className="ak-fila-t"><h2 className="ak-h2">Tu día</h2></div>
      <section className="nu-calorias" data-ritmo="soltar">
        <div className="nu-sello"><svg viewBox="0 0 200 200" aria-hidden="true"><path d={SELLO} pathLength="1" /><path d={SELLO} pathLength="1" className="va" data-hay={va > 0} style={{ strokeDashoffset: 1 - va }} /></svg><b><Cuenta n={kcal(todayConsumed)} /></b><small>calorías</small></div>
        <div><p>{!hay ? 'Pon una meta para ver cómo vas.' : falta >= 0 ? <>Te quedan <b>{kcal(falta)}</b> de {kcal(calorieGoal)}</> : <>Llegaste a tu meta de <b>{kcal(calorieGoal)}</b></>}</p>{delPlan ? <small>Meta de tu plan</small> : <button type="button" className="ak-boton chico" onClick={abre}>{hay ? 'Cambiar meta' : 'Poner meta'}</button>}</div>
      </section>
      <section className="nu-agua" data-ritmo="fluir" style={{ '--n': Math.min(1, vasos / VASOS) }}>
        <i aria-hidden="true"><svg viewBox="0 0 480 20" preserveAspectRatio="none"><path d={`${OLA} L480 20 L0 20 Z`} /></svg></i>
        <div><p><b><Cuenta n={litros} /></b>{litros === '1' ? 'litro' : 'litros'}</p><small>{vasos >= VASOS ? `${vasos} vasos, ya cumpliste` : `${vasos} de ${VASOS} vasos de agua`}</small></div>
        <span><button type="button" aria-label="Quitar un vaso" disabled={!vasos} onClick={() => suma(-1)}><Minus size={22} strokeWidth={2.6} /></button><button type="button" aria-label="Agregar un vaso" onClick={() => suma(1)}><Plus size={24} strokeWidth={2.6} /></button></span>
      </section>
      <h3 className="nu-comiste">Hoy comiste</h3>
      {todayLog.length ? <div className="ak-lista">{todayLog.map((x) => <RenglonConAccion key={x.id} accion="Quitar" alAccion={() => removeFoodLog(x.id)}><div className="nu-comida"><span><b>{x.title}</b>{x.meal_time && <small>{x.meal_time}</small>}</span><strong>{kcal(x.kcal)}</strong><button type="button" aria-label={`Quitar ${x.title}`} onClick={() => removeFoodLog(x.id)}><X size={18} strokeWidth={2.5} /></button></div></RenglonConAccion>)}</div>
        : <p className="ak-sub">Aún no apuntas nada. Abre una receta y toca «Me lo comí».</p>}
      <Hoja abierta={meta} alCerrar={() => setMeta(false)} titulo="Tu meta">
        <h2 className="ak-hoja-t">Tu meta al día</h2><p className="ak-hoja-p">Si no sabes cuánto poner, pregúntale a tu nutriólogo.</p>
        <label className="ak-campo">Calorías<input type="number" inputMode="numeric" value={valor} placeholder="1800" onChange={(e) => setValor(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') guarda(); }} /></label>
        <div className="ak-accion"><button type="button" className="ak-boton marca ancho" onClick={guarda}>{valor || !hay ? 'Guardar' : 'Quitar meta'}</button></div>
      </Hoja>
    </>
  );
}
