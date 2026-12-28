import { useEffect, useRef, useState } from 'react';
import { GRADOS } from '../datos';
import { QUIETO, tope } from '../util';
import { HOJAS } from '../hojas';
import { Animal, Hojas } from '../marca';
import { ENTERO, LADO, crearMural } from './motorMural';

// El árbol: una sección muy alta con el escenario pegado. El scroll es la cámara (motorMural.js) y los textos de
// cada parada van en HTML encima, siempre del lado contrario al animal.
const PASO = 0.94;   // pantallas de scroll por parada
const PARADAS = [{ papel: '#7FD0CC', sobre: '#15151A' }, ...GRADOS, { papel: '#FFFFFF', sobre: '#15151A' }];

export default function Mural({ alTinta, alVisita, alGrado }) {
  const seccion = useRef(null); const escena = useRef(null); const lienzo = useRef(null); const motor = useRef(null);
  const [parada, setParada] = useState(0); const [aqui, setAqui] = useState(true);
  const [estado, setEstado] = useState('cargando'); const [lugares, setLugares] = useState([]);
  const [vez, setVez] = useState(0);   // cuántas veces el navegador tiró el WebGL
  const tinta = useRef(alTinta); useEffect(() => { tinta.current = alTinta; });

  useEffect(() => {
    let vivo = true; let m = null; let ult = -1; let cerca = null; let arriba = -1;
    // El lienzo de los animales nace aquí y no en el JSX. Un WebGL perdido ya no sirve y el navegador lo pinta de blanco, encima
    // de todo: cada montaje estrena el suyo (en desarrollo React monta dos veces) y, si se cae, se quita y se arma otro.
    const animales = document.createElement('canvas'); animales.className = 'vivos'; animales.setAttribute('aria-hidden', 'true'); lienzo.current.after(animales);
    const alCaer = () => { if (!vivo) return; animales.remove(); setTimeout(() => { if (vivo) { if (vez < 3) setVez(vez + 1); else { m?.soltar(); m = null; motor.current = null; setEstado('sin'); } } }, 300); };
    animales.addEventListener('webglcontextlost', alCaer);
    const avance = () => (seccion.current ? tope(-seccion.current.getBoundingClientRect().top / (window.innerHeight * PASO), 0, ENTERO) : 0);
    const alAvanzar = (p, q, papelEn) => {
      const n = Math.round(q); const c = Math.abs(q - n) < 0.3; const cab = papelEn(90, 120);
      if (cab !== arriba) { arriba = cab; tinta.current?.(PARADAS[cab].sobre); }
      if (n !== ult) { ult = n; setParada(n); }
      if (c !== cerca) { cerca = c; setAqui(c); }
    };
    const baja = () => m?.ir(avance());
    const mide = () => { if (!m || !vivo) return; m.medir(); setLugares(m.lugares()); baja(); }; const ro = new ResizeObserver(mide);
    const io = new IntersectionObserver(([x]) => m?.ver(x.isIntersecting), { rootMargin: '10%' });
    const techo = () => { const c = document.querySelector('.am-cab'); return c ? parseFloat(getComputedStyle(c).top) + c.offsetHeight : 0; };
    // los renglones del título tal como se ven (de la punta de la «d» a la línea), sin contar la animación con que entran
    const lapiz = document.createElement('canvas').getContext('2d'); const trazo = document.createRange();
    const titulo = () => { const o = escena.current.getBoundingClientRect(); return [...escena.current.querySelectorAll('h1 i')].map((y) => {
      const c = getComputedStyle(y); const p = y.parentElement; trazo.selectNodeContents(y); const r = trazo.getBoundingClientRect(); lapiz.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; const l = lapiz.measureText(y.textContent);
      const base = r.bottom - l.fontBoundingBoxDescent + p.getBoundingClientRect().top + parseFloat(getComputedStyle(p).paddingTop) - y.getBoundingClientRect().top - o.top; return { d: r.right - o.left, a: base - l.actualBoundingBoxAscent, b: base + l.actualBoundingBoxDescent }; }); };
    crearMural({ fondo: lienzo.current, figuras: animales, alAvanzar, techo, titulo, quieto: QUIETO }).then((r) => {
      if (!vivo) { r?.soltar(); return; }
      if (!r) { setEstado('sin'); return; }
      m = r; motor.current = r; r.ir(avance(), true); setEstado('listo'); setLugares(r.lugares());
      ro.observe(escena.current); io.observe(escena.current); r.resto(); document.fonts?.ready.then(mide);   // el título cambia de ancho al llegar su letra
    }).catch(() => vivo && setEstado('sin'));
    window.addEventListener('scroll', baja, { passive: true });
    return () => { vivo = false; window.removeEventListener('scroll', baja); ro.disconnect(); io.disconnect(); m?.soltar(); animales.remove(); motor.current = null; };
  }, [vez]);

  // sin WebGL no hay cámara: las paradas cambian con el scroll y ya
  useEffect(() => {
    if (estado !== 'sin') return undefined;
    const baja = () => { const n = Math.round(tope(-seccion.current.getBoundingClientRect().top / (window.innerHeight * PASO), 0, ENTERO)); setParada(n); setAqui(true); tinta.current?.(PARADAS[n].sobre); };
    baja(); window.addEventListener('scroll', baja, { passive: true }); return () => window.removeEventListener('scroll', baja);
  }, [estado]);

  const ir = (n) => { const y = window.scrollY + seccion.current.getBoundingClientRect().top + n * window.innerHeight * PASO; window.scrollTo({ top: y, behavior: QUIETO || Math.abs(n - parada) > 3 ? 'instant' : 'smooth' }); };
  const mueve = (ev) => { if (ev.pointerType !== 'mouse' || !motor.current) return; const r = escena.current.getBoundingClientRect(); motor.current.puntero(ev.clientX - r.left, ev.clientY - r.top); };

  return (
    <section ref={seccion} id="arbol" className={`am-mural ${estado}`} style={{ height: `calc(${ENTERO * PASO * 100}vh + 100lvh)` }} aria-label="Los nueve grados, del agua al cielo">
      <div ref={escena} className="am-escena" style={{ '--sobre': PARADAS[parada].sobre, background: PARADAS[parada].papel }} onPointerMove={mueve}>
        <canvas ref={lienzo} aria-hidden="true" />

        <div className={`am-parada portada ${parada === 0 && aqui ? 'on' : ''}`} inert={parada !== 0}>
          {estado === 'sin' && <Animal de="ajolote" className="am-parada-fija" />}
          <h1><span><i>Entran</i></span><span><i>nadando.</i></span></h1>
          <p className="am-entra">Kínder y primaria en San Andrés Cholula. Llegan de tres años y se van de doce, un animal a la vez.</p>
          <p className="am-acciones am-entra"><button type="button" className="am-boton tinta" onClick={alVisita}>Agenda una visita</button><button type="button" className="am-enlace" onClick={() => ir(1)}>Baja para subir</button></p>
        </div>

        {GRADOS.map((g, i) => {
          const on = parada === i + 1 && aqui;
          return (
            <article key={g.id} className={`am-parada grado ${LADO[g.animal] > 0 ? 'izq' : 'der'} ${on ? 'on' : ''}`} inert={!on}>
              {estado === 'sin' && <Animal de={g.animal} className="am-parada-fija" />}
              <p className="am-grado am-entra">{g.nombre}<b>{g.edad} años</b></p>
              <h2><span><i>{g.plural}</i></span></h2>
              <p className="am-frase am-entra">{g.frase}</p>
              <p className="am-dato am-entra">{g.dato}</p>
              <ul className="am-entra">{g.aprende.map((x) => <li key={x}>{x}</li>)}</ul>
            </article>
          );
        })}

        <div className={`am-parada final ${parada === ENTERO && aqui ? 'on' : ''}`} inert={parada !== ENTERO}>
          {estado === 'sin' && <img src="/escuela/mural.svg" alt="" className="am-parada-fija" />}
          <h2><span><i>Salen</i></span><span><i>volando.</i></span></h2>
          <p className="am-entra">Nueve grados en un solo árbol. Los de sexto pasan el año acompañando a un ajolote de primero, y así nadie sube solo.</p>
          <p className="am-acciones am-entra"><button type="button" className="am-boton" onClick={alGrado}>¿En qué rama va el tuyo?</button></p>
          <div className="am-tocables">{lugares.map((l, i) => <button key={l.id} type="button" onClick={() => ir(i + 1)} aria-label={`Ver ${GRADOS[i].nombre}, ${GRADOS[i].plural}`} style={{ left: l.x, top: l.y, width: l.w, height: l.w }}><span>{GRADOS[i].nombre}</span></button>)}</div>
        </div>

        {/* el logo es el mapa: nueve hojas, una por grado, que se llenan al subir */}
        <nav className={`am-mapa ${parada > 0 && parada < ENTERO && aqui ? 'on' : ''}`} aria-label="Grados">
          <Hojas size={112} colores={GRADOS.map((g, i) => (i + 1 === parada ? 'var(--sobre)' : i + 1 < parada ? 'color-mix(in srgb, var(--sobre) 55%, transparent)' : 'color-mix(in srgb, var(--sobre) 20%, transparent)'))} />
          <span className="am-mapa-toca">{GRADOS.map((g, i) => <button key={g.id} type="button" onClick={() => ir(i + 1)} aria-label={`${g.nombre}, ${g.plural}`} aria-current={parada === i + 1} title={g.nombre} style={{ left: `${((HOJAS[i][0] - 4) / 92) * 100}%`, top: `${HOJAS[i][1]}%` }} />)}</span>
        </nav>
      </div>
    </section>
  );
}
