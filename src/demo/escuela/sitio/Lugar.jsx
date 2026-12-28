import { useEffect, useRef, useState } from 'react';
import { QUIETO, tope } from '../util';
import { LUGARES, crearGaleria } from './galeria';

const ALTO = 270;   // vh: salir de la fachada (72 %) y un rato quieto para tocar las hojas
export default function Lugar() {
  const seccion = useRef(null); const lienzo = useRef(null); const motor = useRef(null); const dice = useRef(null); const toque = useRef(null);
  const [foco, setFoco] = useState(-1); const [fase, setFase] = useState(QUIETO ? 'arbol' : 'dentro'); const [hojas, setHojas] = useState([]); const [ancho, setAncho] = useState(0); const abierta = foco >= 0; const ult = useRef(0);
  useEffect(() => {
    const m = crearGaleria(lienzo.current, { alCambiar: setFoco }); motor.current = m; let f0 = QUIETO ? 'arbol' : 'dentro'; let raf = 0;
    const cuadro = () => {
      raf = 0; if (!seccion.current) return; const r = seccion.current.getBoundingClientRect(); const p = QUIETO ? 1 : tope(-r.top / Math.max(1, r.height - window.innerHeight)) / 0.72; m.ir(p); const f = p < 0.12 ? 'dentro' : p > 0.86 ? 'arbol' : 'camino';
      if (f !== f0) { f0 = f; setFase(f); if (f !== 'arbol') m.cierra(); }
    };
    const pide = () => { if (!raf) raf = requestAnimationFrame(cuadro); };
    const mide = () => { m.medir(); setHojas(m.hojas()); pide(); };
    const ro = new ResizeObserver(mide); ro.observe(lienzo.current); mide();
    const io = new IntersectionObserver(([x]) => { if (x.isIntersecting) m.cargar().then(() => setHojas(m.hojas())); }, { rootMargin: '140%' }); io.observe(seccion.current);
    const ve = new IntersectionObserver(([x]) => m.ver(x.isIntersecting)); ve.observe(seccion.current);
    window.addEventListener('scroll', pide, { passive: true });
    return () => { ro.disconnect(); io.disconnect(); ve.disconnect(); window.removeEventListener('scroll', pide); cancelAnimationFrame(raf); m.soltar(); };
  }, []);
  const abre = (i, h = 1) => { ult.current = i; motor.current.abre(i, h); setAncho(motor.current.marco(i)[0]); };
  const pasa = (d) => abre((ult.current + d + LUGARES.length) % LUGARES.length, d);
  const mueve = useRef(pasa); useEffect(() => { mueve.current = pasa; });
  useEffect(() => {
    if (!abierta) return undefined; dice.current?.focus({ preventScroll: true });
    const t = (ev) => { if (ev.key === 'Escape') motor.current.cierra(); else if (ev.key === 'ArrowRight') mueve.current(1); else if (ev.key === 'ArrowLeft') mueve.current(-1); };
    window.addEventListener('keydown', t); return () => window.removeEventListener('keydown', t);
  }, [abierta]);
  const l = LUGARES[Math.max(0, foco)];
  return (
    <section id="lugar" ref={seccion} className={`am-lu ${fase} ${abierta ? 'abierta' : ''}`} style={{ height: QUIETO ? '100vh' : `${ALTO}vh` }}>
      <div className="am-lu-escena">
        <canvas ref={lienzo} aria-hidden="true" />
        <p className="am-lu-placa" aria-hidden="true">Calle del Amate 14</p>
        <div className="am-lu-dice" inert={fase !== 'arbol' || abierta}><h2>Un árbol con escuela</h2><p>Primero estaba el amate. Hace once años le construimos nueve salones alrededor.</p><p className="am-lu-pista">Toca una hoja para asomarte.</p></div>
        <div className="am-lu-hojas" inert={fase !== 'arbol' || abierta}>{hojas.map((h, i) => <button key={LUGARES[i].foto} type="button" aria-label={LUGARES[i].titulo} style={{ left: h.x, top: h.y, width: h.w, height: h.h }} onClick={() => abre(i)} onPointerEnter={(ev) => ev.pointerType === 'mouse' && motor.current.sobre(i)} onPointerLeave={() => motor.current.sobre(-1)}><span>{LUGARES[i].titulo}</span></button>)}</div>
        {abierta && <div className="am-lu-toca" onPointerDown={(ev) => { toque.current = ev.clientX; }} onPointerUp={(ev) => { const d = ev.clientX - (toque.current ?? ev.clientX); toque.current = null; if (Math.abs(d) > 46) pasa(d < 0 ? 1 : -1); else if (Math.abs(d) < 6) pasa(1); }} />}
        {abierta && (
          <div className="am-lu-ficha" ref={dice} tabIndex={-1} style={{ '--libre': `${ancho}px` }}>
            <div key={foco}><h3>{l.titulo}</h3><p>{l.texto}</p></div>
            <nav aria-label="Fotos"><button type="button" onClick={() => pasa(-1)}>Anterior</button><span>{foco + 1} de {LUGARES.length}</span><button type="button" onClick={() => pasa(1)}>Siguiente</button></nav>
            <button type="button" className="am-boton claro" onClick={() => motor.current.cierra()}>Volver al árbol</button>
          </div>
        )}
      </div>
    </section>
  );
}
