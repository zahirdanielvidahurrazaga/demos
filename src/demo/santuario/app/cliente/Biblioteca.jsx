import { useDeferredValue, useState } from 'react';
import { ChevronLeft, MessageCircle, Search, X } from 'lucide-react';
import { AnimatePresence, motion as M } from 'framer-motion';
import { toque } from '../../../arda/app/nativo';
import { DIAS } from '../../sucursales';
import { EJERCICIOS, GRUPOS, TECNICA } from '../datos';
import { CUIDA, OCUPA, TRABAJA, encuentra } from '../videos';
import { corto } from '../cuentas';
import { Foto, Video } from '../Video';

// LA BIBLIOTECA DE EJERCICIOS en la app. Se busca por nombre, músculo o equipo; primero salen los de su rutina. Al tocar uno se abre su video.
const SALE = { type: 'spring', stiffness: 320, damping: 36 };

/** Lo que se sabe de un ejercicio, debajo de su video: también va en la hoja que se abre desde la rutina. */
export function Ficha({ id, nota, quien }) {
  return (
    <div className="bi-ficha"><ul className="bi-datos">{TRABAJA[id].map((t) => <li key={t}>{t}</li>)}<li className="claro">{OCUPA[id]}</li></ul>
      {nota && <blockquote><b>Nota de {quien}</b>{nota}</blockquote>}
      <h3>Cómo se hace</h3><ol>{TECNICA[id].map((y) => <li key={y}>{y}</li>)}</ol><p className="bi-ojo"><b>Cuida esto.</b> {CUIDA[id]}</p></div>
  );
}
export default function Biblioteca({ semana, abre, alCerrar, coach, alPreguntar }) {
  const mios = {}; Object.entries(semana || {}).forEach(([d, x]) => x.ejs.forEach((e) => { (mios[e.ej] ??= []).push({ d: Number(d), e }); }));
  const [grupo, setGrupo] = useState(semana ? 'mios' : ''); const [texto, setTexto] = useState(''); const busca = useDeferredValue(texto); const [ve, setVe] = useState(abre || null);
  const lista = encuentra(busca, grupo && grupo !== 'mios' && !busca ? grupo : '').filter((k) => busca || grupo !== 'mios' || mios[k]); const cual = ve && EJERCICIOS[ve]; const nota = ve && mios[ve]?.find((x) => x.e.nota)?.e.nota;
  return (
    <section className="bi" role="dialog" aria-modal="true" aria-label="Biblioteca de ejercicios">
      <header><button type="button" aria-label="Regresar" onClick={alCerrar}><ChevronLeft size={26} strokeWidth={2.2} /></button><h1>Ejercicios</h1><label><Search size={19} /><input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Busca un ejercicio o un músculo" aria-label="Buscar ejercicio" />{texto && <button type="button" aria-label="Borrar" onClick={() => setTexto('')}><X size={18} /></button>}</label>
        {!busca && <nav data-lado>{[...(semana ? [['mios', 'En tu rutina']] : []), ['', 'Todos'], ...GRUPOS.map((g) => [g, g])].map(([k, t]) => <button key={t} type="button" aria-pressed={grupo === k} onClick={() => { toque(); setGrupo(k); }}>{t}</button>)}</nav>}</header>
      <div className="bi-lista" data-rollo><ul key={grupo + busca}>{lista.map((k, i) => <li key={k} style={{ '--i': Math.min(i, 9) }}><button type="button" onClick={() => { toque(); setVe(k); }}><Foto id={k} /><b>{EJERCICIOS[k].nombre}</b><span>{TRABAJA[k].slice(0, 2).join(' y ').toLowerCase()}</span></button></li>)}</ul>{!lista.length && <p className="bi-nada">No hay ninguno con ese nombre. Prueba con un músculo, como espalda o pecho.</p>}</div>
      <AnimatePresence>{cual && <M.article key="f" className="bi-uno" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={SALE}><button type="button" className="bi-atras" aria-label="Regresar" onClick={() => (abre ? alCerrar() : setVe(null))}><ChevronLeft size={26} strokeWidth={2.2} /></button>
        <div data-rollo><Video id={ve} /><h2>{cual.nombre}</h2>{mios[ve] && <p className="bi-toca">{mios[ve].map(({ d, e }) => `${DIAS[d]}, ${corto(e)}`).join('. ')}</p>}<Ficha id={ve} nota={nota} quien={coach} />{alPreguntar && <button type="button" className="sc-boton" onClick={() => alPreguntar(ve)}><MessageCircle size={19} />Preguntarle a {coach}</button>}</div></M.article>}</AnimatePresence>
    </section>
  );
}
