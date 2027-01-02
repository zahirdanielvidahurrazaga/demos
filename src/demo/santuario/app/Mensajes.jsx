import { useEffect, useRef, useState } from 'react';
import { Mic, Pencil, SendHorizontal, Video } from 'lucide-react';
import { LISTOS } from './datos';
import { escribe } from './almacen';
import { Grabadora, NotaVoz } from './Voz';

// LA PLÁTICA entre coach y cliente, con video. El cliente manda su serie; el coach la detiene donde quiere, dibuja encima y se la regresa con un comentario en ese segundo.
// El video es de la persona hecha en 3D de la portada: aquí no sale nadie real.
const VIDEO = '/santuario/pelicula/serie.mp4'; const CUADRO = '/santuario/pelicula/serie.webp';
const trazo = (l) => l.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');

export function Revisa({ alMandar, alCerrar }) {
  const v = useRef(null); const caja = useRef(null); const [seg, setSeg] = useState(0); const [dura, setDura] = useState(1); const [corre, setCorre] = useState(true); const [lineas, setLineas] = useState([]); const [texto, setTexto] = useState(''); const dibuja = useRef(false);
  const donde = (e) => { const r = caja.current.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 177.8]; };
  const alterna = () => { const x = v.current; if (x.paused) { x.play(); setLineas([]); setCorre(true); } else { x.pause(); setCorre(false); } };
  return (
    <div className="sa-revisa">
      <div ref={caja} className="sa-video" onPointerDown={(e) => { if (!v.current.paused) { v.current.pause(); setCorre(false); } dibuja.current = true; e.currentTarget.setPointerCapture(e.pointerId); const p = donde(e); setLineas((l) => [...l, [p]]); }} onPointerMove={(e) => { if (!dibuja.current) return; const p = donde(e); setLineas((l) => [...l.slice(0, -1), [...l[l.length - 1], p]]); }} onPointerUp={() => { dibuja.current = false; }}>
        <video ref={v} src={VIDEO} poster={CUADRO} muted loop playsInline autoPlay onTimeUpdate={(e) => setSeg(e.currentTarget.currentTime)} onLoadedMetadata={(e) => setDura(e.currentTarget.duration)} />
        <svg viewBox="0 0 100 177.8" aria-hidden="true">{lineas.map((l, i) => <path key={i} d={trazo(l)} />)}</svg>
      </div>
      <div className="sa-tiempo"><button type="button" onClick={alterna}>{corre ? 'Detener' : 'Seguir'}</button><input type="range" aria-label="Segundo del video" min={0} max={dura} step={0.03} value={seg} onChange={(e) => { v.current.pause(); setCorre(false); v.current.currentTime = Number(e.target.value); setSeg(Number(e.target.value)); }} /><span>0:0{Math.floor(seg)}</span></div>
      <p>{lineas.length ? 'Escribe qué tiene que corregir.' : 'Dibuja sobre el video con el dedo o el mouse. Se detiene solo.'}</p>
      <form onSubmit={(e) => { e.preventDefault(); if (!texto.trim() && !lineas.length) return; alMandar({ texto: texto.trim() || 'Mira aquí.', dibujo: { seg: Number(seg.toFixed(2)), lineas } }); }}><input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="El codo va pegado al cuerpo" aria-label="Comentario" /><button type="submit">Mandar</button><button type="button" className="sa-ya" onClick={alCerrar}>Cancelar</button></form>
    </div>
  );
}
function Cuadro({ dibujo }) {
  const v = useRef(null); const seg = dibujo?.seg ?? 0.8;
  return <div className="sa-video chico"><video ref={v} src={`${VIDEO}#t=${seg}`} poster={CUADRO} muted loop playsInline preload="metadata" onLoadedMetadata={(e) => { e.currentTarget.currentTime = seg; }} />{dibujo && <svg viewBox="0 0 100 177.8" aria-hidden="true">{dibujo.lineas.map((l, i) => <path key={i} d={trazo(l)} />)}</svg>}</div>;
}
export default function Mensajes({ c, s, soy, borrador = '' }) {
  const [texto, setTexto] = useState(borrador); const [revisa, setRevisa] = useState(false); const [graba, setGraba] = useState(false); const fin = useRef(null); const lista = s.mensajes[c.id] || []; const otro = soy === 'coach' ? 'cliente' : 'coach';
  useEffect(() => { const x = fin.current; if (x) x.scrollTop = x.scrollHeight; }, [lista.length, revisa]);
  const manda = (t, extra) => { if (!t.trim() && !extra) return; escribe(c.id, soy, t.trim(), extra); setTexto(''); };
  if (revisa) return <Revisa alCerrar={() => setRevisa(false)} alMandar={(x) => { escribe(c.id, 'coach', x.texto, { dibujo: x.dibujo }); setRevisa(false); }} />;
  return (
    <div className="sa-platica">
      <ol ref={fin}>
        {!lista.length && <li className="nada">Todavía no hay mensajes.</li>}
        {lista.map((m, i) => <li key={i} className={m.de === soy ? 'yo' : 'el'}>{m.video && <button type="button" className="sa-abre" disabled={soy !== 'coach'} onClick={() => setRevisa(true)}><Cuadro />{soy === 'coach' && <span><Pencil size={16} /> Revisar video</span>}</button>}{m.dibujo && <Cuadro dibujo={m.dibujo} />}{m.voz && <NotaVoz voz={m.voz} de={m.de} />}{m.texto && <p>{m.texto}</p>}<time>{m.cuando}</time></li>)}
      </ol>
      {soy === 'coach' && <div className="sa-listos">{LISTOS.map((t) => <button key={t} type="button" onClick={() => manda(t)}>{t}</button>)}</div>}
      {graba ? <Grabadora alCerrar={() => setGraba(false)} alMandar={(voz) => { escribe(c.id, soy, '', { voz }); setGraba(false); }} /> : <form onSubmit={(e) => { e.preventDefault(); manda(texto); }}>
        {soy === 'cliente' && <button type="button" className="sa-graba" aria-label="Enviar video de tu serie" onClick={() => manda('Mi última serie.', { video: true })}><Video size={20} /></button>}
        <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder={`Escríbele a tu ${otro}`} aria-label={`Mensaje para tu ${otro}`} />{texto.trim() ? <button type="submit" aria-label="Mandar"><SendHorizontal size={19} /></button> : <button type="button" className="sa-mic" aria-label="Grabar una nota de voz" onClick={() => setGraba(true)}><Mic size={21} /></button>}
      </form>}
    </div>
  );
}
