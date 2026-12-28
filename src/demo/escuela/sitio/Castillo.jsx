import { useEffect, useRef, useState } from 'react';
import { ESCUELA, GRADOS, NIVELES } from '../datos';
import { QUIETO, tope } from '../util';
import { sonar } from '../puerta/sonido';
import { cargarLetra } from '../letra';
import { ENTRA, LARGO, PASO, crearCastillo, paradaDe } from './motorCastillo';

// La portada: una sección muy alta con el escenario pegado. El scroll abre el portón y le da vuelta al carrusel
// (motorCastillo.js); los textos de cada grado van en HTML, encima.
export default function Castillo({ alTinta, alVisita }) {
  const seccion = useRef(null); const lienzo = useRef(null); const motor = useRef(null); const tinta = useRef(alTinta); const [d, setD] = useState({ cual: -1, cerca: true });
  useEffect(() => { tinta.current = alTinta; });
  useEffect(() => {
    let ult = ''; let ultTinta = '';
    const m = crearCastillo(lienzo.current, { quieto: QUIETO, alAvanzar: ({ cual, cerca, adentro }) => {
      const k = `${cual}${cerca}`; if (k !== ult) { ult = k; setD({ cual, cerca }); }
      const c = adentro ? GRADOS[Math.max(0, cual)].tinta : '#1B2559'; if (c !== ultTinta) { ultTinta = c; tinta.current?.(c); }
    } }); motor.current = m;
    const baja = () => { if (seccion.current) m.ir(tope(-seccion.current.getBoundingClientRect().top / window.innerHeight, 0, LARGO)); };
    m.medir(); baja(); cargarLetra().then(() => { m.medir(); baja(); });
    const ro = new ResizeObserver(() => { m.medir(); baja(); }); ro.observe(lienzo.current); const barra = document.querySelector('.cc-barra-demo'); if (barra) ro.observe(barra); const io = new IntersectionObserver(([x]) => m.ver(x.isIntersecting)); io.observe(lienzo.current);
    window.addEventListener('scroll', baja, { passive: true });
    return () => { ro.disconnect(); io.disconnect(); window.removeEventListener('scroll', baja); m.soltar(); motor.current = null; };
  }, []);
  const irA = (v, brusco) => window.scrollTo({ top: window.scrollY + seccion.current.getBoundingClientRect().top + v * window.innerHeight, behavior: QUIETO || brusco ? 'instant' : 'smooth' });
  const toca = (ev) => { const r = lienzo.current.getBoundingClientRect(); const x = motor.current.toca(ev.clientX - r.left, ev.clientY - r.top); if (!x) return; if (x.nota !== undefined) sonar('nota', [x.nota]); else { const i = GRADOS.findIndex((g) => g.animal === x.amigo); sonar('entra', [i < 0 ? 4 : i]); } };
  const { cual, cerca } = d;
  return (
    <section ref={seccion} id="grados" className="cc-ca" style={{ height: `calc(${LARGO * 100}vh + 100lvh)` }}>
      <div className={`cc-ca-escena ${cual < 0 ? 'fuera' : 'adentro'}`} style={{ '--sobre': cual < 0 ? '#1B2559' : GRADOS[cual].tinta, '--papel': cual < 0 ? '#D9F0FC' : GRADOS[cual].suave }}>
        <canvas ref={lienzo} aria-hidden="true" onClick={toca} />
        <h1 className="cc-oculto">{ESCUELA.nombre}. {ESCUELA.nivel} en {ESCUELA.ciudad}</h1>
        <div className={`cc-ca-entrar ${cual < 0 && cerca ? 'on' : ''}`} inert={cual >= 0 || !cerca}><button type="button" className="cc-boton sol" onClick={() => irA(ENTRA)}>Pásale</button><p>Toca los ladrillos, suenan</p></div>
        {GRADOS.map((g, i) => (
          <article key={g.id} className={`cc-ca-grado ${cual === i && cerca ? 'on' : ''}`} inert={!(cual === i && cerca)}>
            <p className="cc-ca-que"><b>{g.nombre}</b><span>{g.edad} años</span></p>
            <h2>{g.plural}</h2>
            <p className="cc-ca-hace">{g.hace}</p>
          </article>
        ))}
        <nav className={`cc-ca-mapa ${cual >= 0 ? 'on' : ''}`} aria-label="Grados" inert={cual < 0}>
          {['kinder', 'primaria'].map((v) => <div key={v}><span>{NIVELES[v]}</span>{GRADOS.map((g, i) => (g.nivel === v ? <button key={g.id} type="button" aria-current={cual === i} aria-label={`${g.nombre}, ${g.plural}`} onClick={() => irA(paradaDe(i), Math.abs(i - cual) > 2)}>{g.n}°</button> : null))}</div>)}
        </nav>
      </div>
      {QUIETO && <span className="cc-oculto">{PASO}</span>}
      <button type="button" className="cc-oculto" onClick={alVisita}>Agenda una visita</button>
    </section>
  );
}
