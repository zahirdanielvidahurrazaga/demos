import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Check, Pause, X } from 'lucide-react';
import { toque } from '../../../arda/app/nativo';
import { Aro } from './Pose';
import Fijo from '../Fijo';
import { Clip } from '../Video';
import Letrero from '../../sitio/Letrero';
import { HAY } from '../videos';
import { mueveDescanso, trasSerie, useDescanso } from './rutina';

// EL MODO ENTRENAR. Un ejercicio a la vez, en grande, para leerlo desde el piso: la serie que sigue, el descanso con reloj y, al terminar, qué tan pesada estuvo la sesión (eso lo ve el coach).
// La pantalla no se apaga mientras está abierto, si el teléfono lo permite.
const foto_ = (id) => (HAY.has(id) ? id : null); const reloj = (seg) => `${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, '0')}`;
const NIVEL = ['Muy ligera', 'Ligera', 'Bien', 'Pesada', 'Al límite'];

function useSegundos(corre, lleva) { const [t, setT] = useState(lleva); useEffect(() => { if (!corre) return undefined; const i = setInterval(() => setT((x) => x + 1), 1000); return () => clearInterval(i); }, [corre]); return t; }
function useDespierta() { useEffect(() => { let c = null; let vivo = true; navigator.wakeLock?.request('screen').then((x) => { if (vivo) c = x; else x.release(); }).catch(() => {}); return () => { vivo = false; c?.release().catch(() => {}); }; }, []); }

function Descanso({ seg, sigue, alAcabar }) {
  const [queda, setQueda] = useState(seg); const [total, setTotal] = useState(seg); const fin = useRef(0); const acaba = useEffectEvent(alAcabar);
  useEffect(() => { fin.current = Date.now() + seg * 1000; const i = setInterval(() => { const q = Math.max(0, Math.ceil((fin.current - Date.now()) / 1000)); setQueda(q); if (!q) { clearInterval(i); toque(); acaba(); } }, 200); return () => clearInterval(i); }, [seg]);
  useDescanso((q) => { if (q === 'sigue') alAcabar(); else { fin.current += q * 1000; setTotal((x) => x + q); } });
  return (
    <div className="ce-descansa"><div className="ce-aro" role="timer"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="92" /><circle cx="100" cy="100" r="92" pathLength="1" style={{ strokeDashoffset: 1 - queda / total }} /></svg><span>Descansa</span><b><Fijo t={reloj(queda)} /></b></div>
      <p>Sigue <b>{sigue}</b></p><div className="ce-dos"><button type="button" onClick={() => mueveDescanso(15)}>15 segundos más</button><button type="button" className="lleno" onClick={() => mueveDescanso('sigue')}>Continuar</button></div></div>
  );
}

/** `lista`: [{ nombre, meta, peso, series, hechas, descanso }]. `alMarcar(i, n)` guarda la serie. */
export default function Entrena({ titulo, lista, alMarcar, alGuardar, alCerrar, quien, lleva = 0 }) {
  const total = lista.reduce((n, x) => n + x.series, 0); const van = lista.reduce((n, x) => n + Math.min(x.hechas, x.series), 0); const i = lista.findIndex((x) => x.hechas < x.series); const x = lista[i]; const foto = HAY.has(x?.id) ? x.id : null; const [pausa, setPausa] = useState(null); const [quieto, setQuieto] = useState(false); const [nivel, setNivel] = useState(null); const t = useSegundos(!quieto && i >= 0, lleva); useDespierta();
  // En la demo nadie entrena de verdad: si todo se marcó de corrido, se usa lo que tomaría esa sesión (40 segundos por serie más su descanso).
  const tomaria = lista.reduce((n, q) => n + q.series * (40 + (q.descanso || 60)), 0); const dura = t < tomaria * 0.3 ? tomaria : t;
  const hecha = () => { toque(); alMarcar(i, x.hechas + 1); };
  // el descanso arranca al subir la cuenta, la haya marcado aquí o en el reloj
  const [antes, setAntes] = useState(van); if (van !== antes) { setAntes(van); setPausa(van > antes ? trasSerie(lista) : null); }
  return (
    <section className="ce-entrena" role="dialog" aria-modal="true" aria-label="Entrenando">
      <header><button type="button" aria-label="Salir" onClick={() => alCerrar(t)}><X size={24} /></button><div className="ce-tramos" aria-label={`${van} de ${total} series`}>{lista.map((q, k) => <i key={q.nombre + k} style={{ flexGrow: q.series }}><i style={{ transform: `scaleX(${Math.min(1, q.hechas / q.series)})` }} /></i>)}</div>{x ? <button type="button" className="ce-tiempo" aria-label={quieto ? 'Seguir el reloj' : 'Detener el reloj'} onClick={() => setQuieto((q) => !q)}>{quieto ? <Pause size={15} fill="currentColor" /> : null}<Fijo t={reloj(t)} /></button> : <i className="ce-tiempo" aria-hidden="true" />}</header>
      {i < 0 ? (
        <div className="ce-fin"><div className="ce-letrero"><Letrero de="p" /></div><h2>Sesión completa</h2><p>{titulo}</p><dl><div><dt>Tiempo</dt><dd>{reloj(dura)}</dd></div><div><dt>Series</dt><dd>{van}</dd></div><div><dt>Ejercicios</dt><dd>{lista.length}</dd></div></dl>
          <fieldset><legend>¿Qué tan pesada estuvo?</legend><div>{NIVEL.map((n, k) => <button key={n} type="button" aria-pressed={nivel === k} aria-label={n} onClick={() => { toque(); setNivel(k); }}>{k + 1}</button>)}</div><p>{nivel === null ? `Con esto ${quien} ajusta tu siguiente sesión.` : NIVEL[nivel]}</p></fieldset>
          <button type="button" className="ce-hecha" disabled={nivel === null} onClick={() => alGuardar({ min: Math.max(1, Math.floor(dura / 60)), seg: dura, nivel, ejs: lista.map((q) => ({ id: foto_(q.id), nombre: q.nombre, series: q.series, meta: q.meta, peso: q.peso || '' })) })}>Guardar y ver mi historia</button></div>
      ) : pausa ? <Descanso key={van} seg={pausa.seg} sigue={pausa.sigue} alAcabar={() => setPausa(null)} /> : (
        <div className={`ce-ahora ${foto ? 'con-foto' : ''}`} key={foto ? i : `${i}${x.hechas}`}><p>{titulo}. Ejercicio {i + 1} de {lista.length}</p><h2>{x.nombre}</h2>{foto ? <div className="ce-pose cine"><Clip key={foto} id={foto} /></div> : <Aro series={x.series} hechas={x.hechas} />}<dl>{foto && <div><dt>Serie</dt><dd>{x.hechas + 1}<small> de {x.series}</small></dd></div>}<div className={!foto && !x.peso ? 'ancho meta' : ''}><dt>Meta</dt><dd>{x.meta.split(' ')[0]}<small> {x.meta.split(' ').slice(1).join(' ')}</small></dd></div>{x.peso && <div className={foto ? 'ancho' : 'peso'}><dt>{x.pesoDice || 'Peso'}</dt><dd>{x.peso}</dd></div>}</dl>
          {x.nota && <p className="ce-nota">{x.de && <b>{x.de}: </b>}{x.nota}</p>}<button type="button" className="ce-hecha" onClick={hecha}><Check size={26} strokeWidth={3} />Serie hecha</button></div>
      )}
    </section>
  );
}
