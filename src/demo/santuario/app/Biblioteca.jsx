import { useDeferredValue, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Plus, RotateCcw, Search, Upload, X } from 'lucide-react';
import { EJERCICIOS, GRUPOS, TECNICA } from './datos';
import { CUIDA, HAY, OCUPA, TRABAJA, encuentra, quitaVideo, subeVideo } from './videos';
import { useSeguimiento } from './almacen';
import { Foto, Video } from './Video';

// LA BIBLIOTECA DEL COACH. La misma lista sirve para armar la rutina (con el botón de agregar) y para revisar los videos o cambiarlos por uno suyo.
export function Lista({ alVer, alAgregar, dia }) {
  const [texto, setTexto] = useState(''); const busca = useDeferredValue(texto); const [grupo, setGrupo] = useState(''); const lista = encuentra(busca, grupo); const s = useSeguimiento(); const [puesto, setPuesto] = useState(null);
  return (
    <div className="bl"><div className="bl-filtra"><label><Search size={18} /><input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Busca por nombre, músculo o equipo" aria-label="Buscar ejercicio" /></label><div className="sa-grupos">{[['', 'Todos'], ...GRUPOS.map((g) => [g, g])].map(([k, t]) => <button key={t} type="button" aria-pressed={k === grupo} onClick={() => setGrupo(k)}>{t}</button>)}</div></div>
      <ul>{lista.map((k) => <li key={k}><button type="button" className="bl-ve" aria-label={`Ver ${EJERCICIOS[k].nombre}`} onClick={() => alVer(k)}><Foto id={k} />{s.propios[k] && <em>Tu video</em>}</button><div><b>{EJERCICIOS[k].nombre}</b><span>{TRABAJA[k].slice(0, 2).join(' y ').toLowerCase()}</span></div>{alAgregar && <button type="button" className="bl-pon" aria-label={`Agregar ${EJERCICIOS[k].nombre} al ${dia}`} onClick={() => { alAgregar(k); setPuesto(k); setTimeout(() => setPuesto((x) => (x === k ? null : x)), 1300); }}>{puesto === k ? 'Listo' : <Plus size={20} />}</button>}</li>)}</ul>
      {!lista.length && <p>No encontramos ese ejercicio. Prueba con un músculo, como espalda o pecho.</p>}</div>
  );
}

/** Un ejercicio: su video, cómo se hace y el botón para cambiarlo por uno propio. `nota` y `alNota`: lo que se le dice solo a este cliente. */
export function Uno({ id, coach, alCerrar, nota, alNota, cliente, children }) {
  const s = useSeguimiento(); const mio = s.propios[id]; const archivo = useRef(null); const [dice, setDice] = useState(null);
  // El video se abre arriba de la lista: si quedó fuera de la vista, la pantalla sube hasta él, y al cerrarlo regresa al ejercicio que se tocó.
  const caja = useRef(null); const subio = useRef(false);
  useEffect(() => { const { top } = caja.current.getBoundingClientRect(); if (top < 90 || top > window.innerHeight * 0.45) { subio.current = true; caja.current.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } }, []);
  const cierra = () => { alCerrar(); if (subio.current) requestAnimationFrame(() => document.querySelector(`.bl-ve[aria-label="Ver ${EJERCICIOS[id].nombre}"]`)?.scrollIntoView({ block: 'center' })); };
  const sube = async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; if (!f.type.startsWith('video/')) { setDice('Ese archivo no es un video.'); return; } if (f.size > 80e6) { setDice('Pesa más de 80 MB. Graba uno más corto.'); return; } setDice('Subiendo tu video…'); try { await subeVideo(id, f, coach); setDice('Listo. Tus clientes ya ven este.'); } catch { setDice('No se pudo guardar en este navegador.'); } };
  return (
    <div ref={caja} className="bl-uno"><Video id={id} />
      <div><header><div><h3>{EJERCICIOS[id].nombre}</h3><p>{EJERCICIOS[id].grupo}. {OCUPA[id]}.</p></div>{alCerrar && <button type="button" aria-label="Cerrar" onClick={cierra}><X size={21} /></button>}</header>
        <ul className="bi-datos">{TRABAJA[id].map((t) => <li key={t}>{t}</li>)}</ul>
        {alNota && <label>Nota para {cliente}<textarea rows={2} value={nota || ''} placeholder="Aparece junto al video en su app" onChange={(e) => alNota(e.target.value)} /></label>}
        <ol>{TECNICA[id].map((t) => <li key={t}>{t}</li>)}</ol><p><b>Cuida esto.</b> {CUIDA[id]}</p>
        <footer>{children}<button type="button" onClick={() => archivo.current.click()}><Upload size={17} />{mio ? 'Subir otro' : 'Usar un video mío'}</button>{mio && <button type="button" onClick={() => { quitaVideo(id); setDice('Volvió el de la biblioteca.'); }}><RotateCcw size={16} />Quitar el mío</button>}<input ref={archivo} type="file" accept="video/*" hidden onChange={sube} /></footer>{dice && <p role="status" className="bl-dice">{dice}</p>}</div></div>
  );
}

/** Todo el catálogo, sin cliente. */
export default function Biblioteca({ coach, alSalir }) {
  const [ve, setVe] = useState(null); const n = HAY.size;
  return <><header className="sa-quien"><button type="button" className="sa-atras" onClick={alSalir}><ArrowLeft size={20} /> Clientes</button><div><h2>Biblioteca de ejercicios</h2><p>{n} videos. Lo que cambies aquí les cambia a todos tus clientes.</p></div></header><div className="sa-cuerpo">{ve && <Uno key={ve} id={ve} coach={coach} alCerrar={() => setVe(null)} />}<Lista alVer={setVe} /></div></>;
}
