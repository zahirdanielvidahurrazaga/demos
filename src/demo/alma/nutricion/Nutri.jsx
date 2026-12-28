import { useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, Heart } from 'lucide-react';
import './nutricion.css';
import { useAuth } from '../../../context/AuthContext';
import { hasMealPlanAccess } from '../../../lib/plans';
import { Cabeza, PantallaSola } from '../movil/Sola';
import { toque } from '../movil/gestos';
import Hoy from './Hoy';
import Plan from './Plan';
import Receta, { FotoReceta } from './Receta';
import { kcal, ritmoReceta, tiempos, tocaAhora } from './datos';

// NUTRICIÓN de la clienta en el estilo «A tu ritmo»: la receta que toca a esta hora, lo que lleva del día (calorías y agua), su plan si su
// membresía lo trae, y el recetario. Mantiene todo lo de Nutricion.jsx de Be Fit: filtros y favoritas, «me lo comí», meta de calorías,
// diario del día, vasos de agua, plan por mes con sus comidas, el recetario guardado para quien tiene plan, ver planes y el aviso de salud.
export default function Nutri({ cfg, abierta, alCerrar, alFin, alPlanes }) {
  const { user, plan, plans, recipes, recipesLoaded, favoriteRecipeIds, toggleRecipeFavorite } = useAuth(); const recetas = recipes || []; const conPlan = hasMealPlanAccess(plan);
  const [ver, setVer] = useState(null); const [filtro, setFiltro] = useState('Todas'); const [libro, setLibro] = useState(false);
  const abre = (r, e) => setVer({ id: r.id, origen: e?.currentTarget || null, k: Date.now() }); const ahora = tocaAhora(recetas); const capa = document.getElementById('alma-pantallas');
  const esFav = (r) => favoriteRecipeIds.has(r.id); const favorita = (r) => { toque(12); toggleRecipeFavorite(r.id); }; const hayFav = recetas.some(esFav); const opciones = ['Todas', ...(hayFav ? ['Favoritas'] : []), ...tiempos(recetas)]; const activo = opciones.includes(filtro) ? filtro : 'Todas';
  const lista = recetas.filter((r) => activo === 'Todas' || (activo === 'Favoritas' ? esFav(r) : r.time === activo)); const traen = (plans || []).filter((p) => p.mealPlan).map((p) => p.name); const nombre = cfg.nombreNutricion || 'Nutrición'; const guardado = conPlan && !libro;
  return (
    <>
      <PantallaSola titulo={nombre} className="nutricion" abierta={abierta} alCerrar={alCerrar} alFin={alFin}>
        <Cabeza foto="/alma/cafe/recetas.webp" titulo={nombre} alSalir={alCerrar} className="nu-hoy">
          <div className="ak-hoy-txt">{ahora ? <><small>{ahora.time ? `Para tu ${ahora.time.toLowerCase().replace(/ (am|pm)$/, '')}` : 'Receta de hoy'}</small><h1>{ahora.title}</h1><p className="ak-hoy-dato"><span>{[ahora.time_prep, ahora.kcal && `${kcal(ahora.kcal)} calorías`].filter(Boolean).join(', ')}</span></p><button type="button" className="ak-boton rojo ancho" onClick={(e) => abre(ahora, e)}>Ver receta</button></> : <h1>{recipesLoaded ? 'Pronto habrá recetas aquí' : 'Cargando…'}</h1>}</div>
        </Cabeza>
        <div className="ak-pag">
          <Hoy userId={user?.id} />
          {conPlan && <Plan userId={user?.id} recetas={recetas} alAbrir={abre} />}
          {recetas.length > 0 && (guardado ? <button type="button" className="nu-libro" onClick={() => setLibro(true)}><span><b>Recetario completo</b><small>{recetas.length === 1 ? '1 receta' : `${recetas.length} recetas`}</small></span><ArrowRight size={22} /></button> : <>
            <div className="ak-fila-t"><h2 className="ak-h2">Recetas</h2>{conPlan && <button type="button" className="ak-liga" onClick={() => setLibro(false)}>Ocultar</button>}</div>
            {opciones.length > 2 && <div className="cf-partes nu-filtros" role="tablist" aria-label="Filtrar recetas">{opciones.map((t) => <button key={t} type="button" role="tab" aria-selected={t === activo} onClick={() => { toque(8); setFiltro(t); }}>{t}</button>)}</div>}
            <div key={activo} className="nu-recetas ak-llega" data-lado="der">{lista.map((r) => <Tarjeta key={r.id} r={r} fav={esFav(r)} alFav={() => favorita(r)} alAbrir={abre} />)}</div>
          </>)}
          {!conPlan && <section className="ak-bloque nu-sube" data-ritmo="activar"><h2 className="ak-h2">Un plan de comidas hecho para ti</h2><p>Tu coach te lo arma mes con mes.{traen.length > 0 && ` Viene en el ${traen.join(' y el ')}.`}</p><button type="button" className="ak-boton acento ancho" onClick={alPlanes}>Ver planes</button></section>}
          <Aclara />
        </div>
      </PantallaSola>
      {capa && createPortal(<Receta dato={ver} receta={recetas.find((r) => r.id === ver?.id)} esFav={esFav} alFav={favorita} alCerrar={() => setVer(null)} />, capa)}
    </>
  );
}

function Tarjeta({ r, fav, alFav, alAbrir }) {
  return (
    <div className="nu-receta" data-ritmo={ritmoReceta(r)}>
      <button type="button" className="nu-abre" onClick={(e) => alAbrir(r, { currentTarget: e.currentTarget.parentElement })}><FotoReceta r={r} /><span><small>{r.time}</small><b>{r.title}</b><small>{[r.time_prep, r.kcal && `${kcal(r.kcal)} cal`].filter(Boolean).join(', ')}</small></span></button>
      <button type="button" className="nu-fav" aria-pressed={fav} aria-label={fav ? `Quitar ${r.title} de favoritas` : `Guardar ${r.title} en favoritas`} onClick={alFav}><Heart size={23} strokeWidth={2.2} fill={fav ? 'currentColor' : 'none'} /></button>
    </div>
  );
}

const FUENTES = [['OMS, alimentación sana', 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet'], ['Harvard, The Nutrition Source', 'https://nutritionsource.hsph.harvard.edu/'], ['USDA, FoodData Central', 'https://fdc.nal.usda.gov/']];
const Aclara = () => <div className="nu-aclara"><p>Esta información es general y no sustituye la consulta con un profesional de la salud. Para algo hecho a tu medida, consulta a tu nutriólogo.</p><p>Fuentes</p><ul>{FUENTES.map(([t, u]) => <li key={u}><button type="button" onClick={() => window.open(u, '_blank', 'noopener')}>{t}</button></li>)}</ul></div>;
