import { useDeferredValue, useState } from 'react';
import { ChevronLeft, MessageCircle, Search, X } from 'lucide-react';
import { toque } from '../../../arda/app/nativo';
import { DIAS } from '../../sucursales';
import { EJERCICIOS, GRUPOS, TECNICA } from '../datos';
import { CUIDA, OCUPA, TRABAJA, encuentra } from '../videos';
import { corto } from '../cuentas';
import { Foto, Video } from '../Video';
import { Encima } from '../Encima';

// LA BIBLIOTECA DE EJERCICIOS en la app. Se busca por nombre, músculo o equipo; primero salen los de su rutina. Al tocar uno, su foto crece y se vuelve el video.

/** Lo que se sabe de un ejercicio, debajo de su video: también va en la hoja que se abre desde la rutina. */
export function Ficha({ id, nota, quien }) {
  return (
    <div className="bi-ficha"><ul className="bi-datos">{TRABAJA[id].map((t) => <li key={t}>{t}</li>)}<li className="claro">{OCUPA[id]}</li></ul>
      {nota && <blockquote><b>Nota de {quien}</b>{nota}</blockquote>}
      <h3>Cómo se hace</h3><ol>{TECNICA[id].map((y) => <li key={y}>{y}</li>)}</ol><p className="bi-ojo"><b>Cuida esto.</b> {CUIDA[id]}</p></div>
  );
}
/** Un ejercicio a pantalla completa. */
export function UnEjercicio({ id, toca, nota, coach, alPreguntar, alCerrar }) {
  return <article className="bi-uno"><button type="button" className="bi-atras" aria-label="Regresar" onClick={alCerrar}><ChevronLeft size={26} strokeWidth={2.2} /></button>
    <div data-rollo><Video id={id} /><h2>{EJERCICIOS[id].nombre}</h2>{toca && <p className="bi-toca">{toca.map(({ d, e }) => `${DIAS[d]}, ${corto(e)}`).join('. ')}</p>}<Ficha id={id} nota={nota} quien={coach} />{alPreguntar && <button type="button" className="sc-boton" onClick={() => alPreguntar(id)}><MessageCircle size={19} />Preguntarle a {coach}</button>}</div></article>;
}
export default function Biblioteca({ semana, alCerrar, coach, alPreguntar }) {
  const mios = {}; Object.entries(semana || {}).forEach(([d, x]) => x.ejs.forEach((e) => { (mios[e.ej] ??= []).push({ d: Number(d), e }); }));
  const [grupo, setGrupo] = useState(semana ? 'mios' : ''); const [texto, setTexto] = useState(''); const busca = useDeferredValue(texto); const [ve, setVe] = useState(null);
  const lista = encuentra(busca, grupo && grupo !== 'mios' && !busca ? grupo : '').filter((k) => busca || grupo !== 'mios' || mios[k]);
  return (
    <section className="bi" role="dialog" aria-modal="true" aria-label="Biblioteca de ejercicios">
      <header><button type="button" aria-label="Regresar" onClick={alCerrar}><ChevronLeft size={26} strokeWidth={2.2} /></button><h1>Ejercicios</h1><label><Search size={19} /><input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Busca un ejercicio o un músculo" aria-label="Buscar ejercicio" />{texto && <button type="button" aria-label="Borrar" onClick={() => setTexto('')}><X size={18} /></button>}</label>
        {!busca && <nav data-lado>{[...(semana ? [['mios', 'En tu rutina']] : []), ['', 'Todos'], ...GRUPOS.map((g) => [g, g])].map(([k, t]) => <button key={t} type="button" aria-pressed={grupo === k} onClick={() => { toque(); setGrupo(k); }}>{t}</button>)}</nav>}</header>
      <div className="bi-lista" data-rollo><ul key={grupo + busca}>{lista.map((k, i) => <li key={k} style={{ '--i': Math.min(i, 9) }}><button type="button" onClick={() => { toque(); setVe(k); }}><i data-pieza className="bi-foto"><Foto id={k} /></i><b>{EJERCICIOS[k].nombre}</b><span>{TRABAJA[k].slice(0, 2).join(' y ').toLowerCase()}</span></button></li>)}</ul>{!lista.length && <p className="bi-nada">No encontramos ese ejercicio. Prueba con un músculo, como espalda o pecho.</p>}</div>
      <Encima abierta={!!ve} modo="zoom" alCerrar={() => setVe(null)}>{ve && <UnEjercicio id={ve} toca={mios[ve]} nota={mios[ve]?.find((x) => x.e.nota)?.e.nota} coach={coach} alPreguntar={alPreguntar} alCerrar={() => setVe(null)} />}</Encima>
    </section>
  );
}
