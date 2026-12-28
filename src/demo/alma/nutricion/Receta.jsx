import { useRef, useState } from 'react';
import { Check, Heart, Loader2, Utensils, X } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { Pantalla } from '../movil/Capas';
import { avisa } from '../movil/avisa';
import { toque } from '../movil/gestos';
import { Inclina } from '../cafe/Movibles';
import { fotoReceta, kcal, ritmoReceta } from './datos';

/** El platillo: de bulto y sin fondo, o la foto que subió el estudio. */
export function FotoReceta({ r }) { const f = fotoReceta(r); const [mal, setMal] = useState(null); if (!f.src || mal === f.src) return <span className="cf-foto hueco"><Utensils strokeWidth={1.7} /></span>; return <span className="cf-foto" data-bulto={f.bulto}><img src={f.src} alt="" decoding="async" onError={() => setMal(f.src)} /></span>; }

// Una receta: nace de su tarjeta. Los ingredientes se van palomeando y al final se apunta en el día.
export default function Receta({ dato, receta, ...p }) {
  const [u, setU] = useState(null); if (dato && receta && (u?.dato !== dato || u.receta !== receta)) setU({ dato, receta });
  return u && <Ficha key={u.dato.k} r={u.receta} origen={u.dato.origen} {...p} abierta={Boolean(dato)} alFin={() => setU((x) => (x?.dato === u.dato ? null : x))} />;
}
function Ficha({ r, origen, esFav, alFav, abierta, alFin, alCerrar }) {
  const { logFood } = useAuth(); const [tengo, setTengo] = useState([]); const [va, setVa] = useState(false); const [ya, setYa] = useState(false); const plato = useRef(null); const fav = esFav(r); const ritmo = ritmoReceta(r);
  const come = async () => { if (va) return; setVa(true); const fila = await logFood({ title: r.title, kcal: r.kcal, source: 'recipe', recipe_id: r.id, meal_time: r.time }); setVa(false); if (!fila) { avisa('No se pudo apuntar', 'Inténtalo de nuevo', true); return; } toque(24); plato.current?.salta(); setYa(true); setTimeout(() => setYa(false), 2200); avisa('Apuntado en tu día', r.title); };
  return (
    <Pantalla modo="zoom" sobre=".ak-encima.nutricion .ak-fondo" abierta={abierta} origen={origen} alCerrar={alCerrar} alFin={alFin} titulo={r.title} className="clase cf-producto nu-ficha" data-ritmo={ritmo}>
      <div className="ak-ficha-cab" data-ritmo={ritmo}>
        <button type="button" className="ak-x ev-comparte" aria-pressed={fav} aria-label={fav ? 'Quitar de favoritas' : 'Guardar en favoritas'} onClick={() => alFav(r)}><Heart size={21} strokeWidth={2.4} fill={fav ? 'currentColor' : 'none'} /></button><button type="button" className="ak-x" aria-label="Cerrar" onClick={alCerrar}><X size={21} strokeWidth={2.4} /></button>
        <Inclina ref={plato}><FotoReceta r={r} /></Inclina>
        <h2 className="ak-hoja-t">{r.title}</h2><p>{[r.time, r.time_prep, r.kcal && `${kcal(r.kcal)} calorías`].filter(Boolean).join(', ')}</p>
      </div>
      <div className="ak-ficha-cuerpo">
        {r.ingredients?.length > 0 && <><h3 className="ak-h2">Ingredientes</h3><ul className="nu-ingredientes">{r.ingredients.map((x, i) => { const si = tengo.includes(i); return <li key={i}><button type="button" role="checkbox" aria-checked={si} onClick={() => { toque(6); setTengo((l) => (si ? l.filter((y) => y !== i) : [...l, i])); }}><i>{si && <Check size={17} strokeWidth={3.2} className="ak-palomea" />}</i>{x}</button></li>; })}</ul></>}
        {r.steps?.length > 0 && <><h3 className="ak-h2">Preparación</h3><ol className="nu-pasos">{r.steps.map((x, i) => <li key={i}><b>{i + 1}</b><p>{x}</p></li>)}</ol></>}
        <div className="cf-pie"><button type="button" className="ak-boton marca" onClick={come} disabled={va}>{va ? <Loader2 className="ak-gira" size={19} /> : ya && <Check size={20} strokeWidth={3} className="ak-palomea" />}{ya ? 'Apuntado en tu día' : 'Me lo comí'}</button></div>
      </div>
    </Pantalla>
  );
}
