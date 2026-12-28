import { useRef, useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import { Pantalla } from '../movil/Capas';
import { toque } from '../movil/gestos';
import { gruposDe, pesos, ritmoCafe } from './datos';
import { Foto } from './Piezas';
import { Cuenta, Inclina } from './Movibles';

// Un producto: su foto grande, sus opciones y cuántos. Nace de su renglón y regresa ahí al jalarlo.
export default function Producto({ dato, ...p }) {
  const [ultimo, setUltimo] = useState(dato); if (dato && dato !== ultimo) setUltimo(dato);
  return ultimo && <Ficha key={ultimo.k} {...ultimo} {...p} abierta={Boolean(dato)} alFin={() => setUltimo((x) => (x === ultimo ? null : x))} />;
}

function Ficha({ p, origen, grupos, abierta, alFin, alCerrar, alAgregar }) {
  const suyos = gruposDe(grupos, p); const foto = useRef(null);
  // { grupo: opción | [opciones] }. Lo que es obligatorio trae ya la primera.
  const [sel, setSel] = useState(() => Object.fromEntries(suyos.map((g) => [g.id, g.selection_type === 'multi' ? [] : g.required ? g.opciones[0]?.id : undefined])));
  const [cuantos, setCuantos] = useState(1); const [nota, setNota] = useState('');
  const elige = (g, id) => { foto.current?.salta(); toque(8); setSel((s) => ({ ...s, [g.id]: g.selection_type === 'multi' ? (s[g.id].includes(id) ? s[g.id].filter((x) => x !== id) : [...s[g.id], id]) : s[g.id] === id && !g.required ? undefined : id })); };
  const puestas = suyos.flatMap((g) => [].concat(sel[g.id] ?? []).map((id) => ({ g, o: g.opciones.find((x) => x.id === id) })).filter((x) => x.o));
  const unidad = Number(p.price) + puestas.reduce((s, x) => s + Number(x.o.price_delta || 0), 0); const total = unidad * cuantos;
  const agregar = () => alAgregar({ lineId: crypto?.randomUUID?.() || String(Date.now() + Math.random()), product_id: p.id, name: p.name, image_url: p.image_url, qty: cuantos, option_ids: puestas.map((x) => x.o.id), optionsDisplay: puestas.map((x) => ({ group: x.g.name, name: x.o.name, delta: x.o.price_delta || 0 })), notes: nota.trim(), unitPrice: unidad, lineTotal: total }, foto.current?.img());
  return (
    <Pantalla modo="zoom" sobre=".ak-encima.cafe .ak-fondo" abierta={abierta} origen={origen} alCerrar={alCerrar} alFin={alFin} titulo={p.name} className="clase cf-producto" data-ritmo={ritmoCafe(p)}>
      <div className="ak-ficha-cab" data-ritmo={ritmoCafe(p)}>
        <button type="button" className="ak-x" aria-label="Cerrar" onClick={alCerrar}><X size={21} strokeWidth={2.4} /></button>
        <Inclina ref={foto}><Foto p={p} viva /></Inclina>
        <h2 className="ak-hoja-t">{p.name}</h2>
        {p.description && <p>{p.description}</p>}
      </div>
      <div className="ak-ficha-cuerpo">
        {(p.cals != null || p.protein != null) && <div className="cf-datos">{p.cals != null && <span className="ak-pas">{p.cals} calorías</span>}{p.protein != null && <span className="ak-pas">{p.protein} g de proteína</span>}</div>}
        {suyos.map((g) => { const multi = g.selection_type === 'multi'; return (
          <fieldset key={g.id} className="cf-grupo"><legend>{g.name}<small>{multi ? 'Las que quieras' : g.required ? 'Escoge una' : 'Opcional'}</small></legend>
            <div>{g.opciones.map((o) => { const si = multi ? sel[g.id].includes(o.id) : sel[g.id] === o.id; return <button key={o.id} type="button" role={multi ? 'checkbox' : 'radio'} aria-checked={si} onClick={() => elige(g, o.id)}>{si && <Check size={17} strokeWidth={3} className="ak-palomea" />}{o.name}{o.price_delta > 0 && <em>+{pesos(o.price_delta)}</em>}</button>; })}</div>
          </fieldset>
        ); })}
        <label className="cf-nota">¿Algo más que debamos saber?<textarea value={nota} onChange={(e) => setNota(e.target.value)} maxLength={200} rows={2} placeholder="Ej. sin crema, extra caliente" /></label>
        <div className="cf-pie"><div className="cf-mas"><button type="button" aria-label="Quitar uno" disabled={cuantos === 1} onClick={() => setCuantos((n) => n - 1)}><Minus size={20} strokeWidth={2.6} /></button><Cuenta n={cuantos} /><button type="button" aria-label="Agregar uno" onClick={() => { foto.current?.salta(); setCuantos((n) => n + 1); }}><Plus size={20} strokeWidth={2.6} /></button></div><button type="button" className="ak-boton marca" onClick={agregar}>Agregar <Cuenta n={total} pesos /></button></div>
      </div>
    </Pantalla>
  );
}
