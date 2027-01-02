import { useEffect, useRef, useState } from 'react';
import { Check, ImagePlus, Share2, X } from 'lucide-react';
import { toque } from '../../../arda/app/nativo';
import { ORDEN, SUCURSALES } from '../../sucursales';
import { useSeguimiento } from '../almacen';
import { hoyK } from '../dia';
import { AL, AN, letras, manda, pintaFicha, pintaHorario, trae, junta } from './pinta';
import './historia.css';

// LA HISTORIA DE INSTAGRAM. Al terminar de entrenar (o desde una clase) sale ya armada; se escoge el fondo y se comparte. En Dirección, la misma ventana arma el horario del día o de la semana.
// Nada se sube solo: en el celular se abre la hoja de compartir y la persona escoge Instagram; en la computadora se descarga.
const LUGAR = { elite: '/santuario/lugares/elite-v.webp', santuario: '/santuario/lugares/santuario-v.webp', cancun: '/santuario/lugares/cancun-v.webp' };
const DIJO = { compartida: 'Lista. Gracias por compartir.', descargada: 'La imagen se descargó. Ya puedes subirla a tu historia.' };
const MODOS = [['ejercicio', 'Ejercicio'], ['lugar', 'Sucursal'], ['letrero', 'Letrero'], ['foto', 'Tu foto'], ['calca', 'Sin fondo']];

function Boton({ lienzo, nombre, titulo }) {
  const [dijo, setDijo] = useState(null); const va = async () => { toque(); setDijo(await manda(lienzo.current, nombre, titulo)); };
  return <><button type="button" className="hi-manda" onClick={va}>{dijo ? <Check size={19} strokeWidth={2.6} /> : <Share2 size={19} />}{dijo ? 'Compartir otra vez' : 'Compartir en Instagram'}</button>{dijo && <p role="status" className="hi-dijo">{DIJO[dijo]}</p>}</>;
}
/** `d` viene de `deSesion` o `deClase` (fichas.js). */
export default function Historia({ d, encabezado, texto, alCerrar, cerrar = 'Ahora no' }) {
  const lienzo = useRef(null); const pide = useRef(null); const clips = (d.ejs || []).filter((e) => e.id); const [modo, setModo] = useState('ejercicio'); const [cual, setCual] = useState(clips[0]?.id || d.clip); const [foto, setFoto] = useState(null); const e = clips.find((q) => q.id === cual); const linea = e ? e.linea : d.linea; const { de } = d;
  useEffect(() => { let vivo = true; const pinta = async () => { const im = { clip: modo === 'ejercicio' ? await trae(`/santuario/ejercicios/${cual}.webp`) : null, lugar: modo === 'lugar' ? await trae(LUGAR[de]) : modo === 'letrero' ? await trae('/santuario/letrero/si-p.webp') : null, foto: modo === 'foto' ? await trae(foto) : null }; await letras(); const x = vivo && junta(lienzo.current?.getContext('2d')); if (x) pintaFicha(x, { ...d, clip: cual, linea, ejs: e ? [e, ...d.ejs.filter((q) => q !== e)] : d.ejs }, { modo, im }); }; pinta(); return () => { vivo = false; }; }, [d, de, modo, cual, foto, linea, e]);
  const toma = (ev) => { const f = ev.target.files?.[0]; ev.target.value = ''; if (f?.type.startsWith('image/')) { setFoto(URL.createObjectURL(f)); setModo('foto'); } };
  return (
    <section className={`hi ${de}`} role="dialog" aria-modal="true" aria-label="Historia para Instagram"><header><div><h1>{encabezado}</h1>{texto && <p>{texto}</p>}</div><button type="button" aria-label="Cerrar" onClick={alCerrar}><X size={23} /></button></header>
      <div data-rollo className="hi-in"><div className={`hi-marco ${modo === 'calca' ? 'calca' : ''}`}><canvas ref={lienzo} width={AN} height={AL} role="img" aria-label={`${d.titulo}. ${d.datos.map((q) => q.join(' ')).join(', ')}`} /></div>
        <div className="hi-modos" role="group" aria-label="Fondo">{MODOS.map(([k, t]) => <button key={k} type="button" aria-pressed={modo === k} onClick={() => { toque(); if (k === 'foto' && !foto) pide.current.click(); else setModo(k); }}>{k === 'foto' && <ImagePlus size={16} />}{t}</button>)}</div><input ref={pide} type="file" accept="image/*" hidden onChange={toma} />
        {modo === 'ejercicio' && clips.length > 1 && <div className="hi-ejs" role="group" aria-label="Ejercicio de la imagen">{clips.map((q) => <button key={q.id} type="button" aria-pressed={q.id === cual} aria-label={q.nombre} onClick={() => { toque(); setCual(q.id); }}><img src={`/santuario/ejercicios/${q.id}.webp`} alt="" /></button>)}</div>}
        {modo === 'foto' && <button type="button" className="hi-texto" onClick={() => pide.current.click()}>Elegir otra foto</button>}{modo === 'calca' && <p className="hi-nota">Solo los datos y el logo, sin fondo. En Instagram se pega encima de tu propia foto o video.</p>}</div>
      <footer><Boton lienzo={lienzo} nombre={d.nombre} titulo={d.titulo} /><button type="button" className="hi-texto" onClick={alCerrar}>{cerrar}</button></footer></section>
  );
}

/** El horario para publicar, en Dirección. Se escoge sucursal, día o semana y el fondo. */
export function HistoriaHorario({ empieza = 'elite', alCerrar }) {
  const s = useSeguimiento(); const caja = useRef(null); const lienzo = useRef(null); const [de, setDe] = useState(empieza); const [semana, setSemana] = useState(false); const [claro, setClaro] = useState(false); const [k, setK] = useState(hoyK);
  useEffect(() => { caja.current.showModal(); }, []);
  useEffect(() => { let vivo = true; Promise.all([letras(), de === 'elite' && !claro && !semana ? trae('/santuario/lugares/spa-v.webp') : null]).then(([, spa]) => { const x = vivo && junta(lienzo.current?.getContext('2d')); if (x) pintaHorario(x, s, { de, k, semana, claro, spa }); }); return () => { vivo = false; }; }, [s, de, k, semana, claro]);
  return (
    <dialog ref={caja} className="hi-ventana" aria-label="Horario para Instagram" onClose={alCerrar} onClick={(e) => e.target === caja.current && caja.current.close()}><div><div className="hi-marco"><canvas ref={lienzo} width={AN} height={AL} role="img" aria-label="Vista previa de la historia" /></div>
      <section><button type="button" className="hi-x" aria-label="Cerrar" onClick={() => caja.current.close()}><X size={22} /></button><h2>Horario para Instagram</h2><p>Se arma con las clases y los coaches que tienes guardados. Si cambias una clase, aquí también cambia.</p>
        <fieldset><legend>Sucursal</legend><div>{ORDEN.map((q) => <button key={q} type="button" aria-pressed={de === q} onClick={() => setDe(q)}>{SUCURSALES[q].nombre}</button>)}</div></fieldset>
        <fieldset><legend>Qué se publica</legend><div><button type="button" aria-pressed={!semana} onClick={() => setSemana(false)}>Un día</button><button type="button" aria-pressed={semana} onClick={() => setSemana(true)}>Toda la semana</button></div></fieldset>
        <label>{semana ? 'Cualquier día de esa semana' : 'Fecha'}<input type="date" value={k} onChange={(e) => e.target.value && setK(e.target.value)} /></label>
        <fieldset><legend>Fondo</legend><div><button type="button" aria-pressed={!claro} onClick={() => setClaro(false)}>Oscuro</button><button type="button" aria-pressed={claro} onClick={() => setClaro(true)}>Claro</button></div></fieldset>
        <Boton lienzo={lienzo} nombre={`horario-${de}-${semana ? 'semana' : k}`} titulo={`Horario de ${SUCURSALES[de].nombre}`} /><small>En el celular se abre Instagram para publicarla. En la computadora se descarga la imagen.</small></section></div></dialog>
  );
}
