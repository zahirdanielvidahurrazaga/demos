import { useEffect, useRef, useState } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// ESCENA — una sección alta con la pantalla fija adentro. Mientras la
// recorres, el avance (0..1) va a la escena 3D (`motor.avance(p)`) y a los
// textos (variable CSS --p y el número de paso según `cortes`).
// La escena 3D se monta solo cuando está cerca y se libera al alejarse, así
// la versión E puede apilar varias sin tener cuatro WebGL a la vez. Con `seQueda`
// ya no se desarma (el pabellón: al volver del calendario sigue ahí, sin recargar;
// fuera de pantalla no se pinta, así que no gasta).
// ─────────────────────────────────────────────────────────────────────────────

export default function Escena({ motor, opciones, alto = 600, cortes = [], mapa, className = '', seQueda = false, alMotor, children }) {
  const seccion = useRef(null);
  const fija = useRef(null);
  const lienzo = useRef(null);
  const m = useRef(null);
  const [paso, setPaso] = useState(0);
  const [cerca, setCerca] = useState(false);
  const [fallo, setFallo] = useState(false);
  const [vuelta, setVuelta] = useState(0); // cuántas veces se ha tenido que volver a armar
  const pasoRef = useRef(0); const avance = useRef(0);

  // montar solo cuando está cerca
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setCerca((antes) => e.isIntersecting || (seQueda && antes)), { rootMargin: '120% 0px' });
    io.observe(seccion.current);
    return () => io.disconnect();
  }, [seQueda]);

  useEffect(() => {
    if (!cerca) return undefined;
    let x;
    try { x = motor(lienzo.current, opciones || {}); } catch (err) { console.warn('Arda escena', err); queueMicrotask(() => setFallo(true)); return undefined; }
    m.current = x; x.avance(avance.current); alMotor?.(x);
    if (import.meta.env.DEV) { window.__escenas = window.__escenas || {}; window.__escenas[className || 'escena'] = x; }
    // el celular puede tirar el 3D mientras estás en otra app (Safari lo hace seguido): al
    // volver se arma otra vez en el mismo punto, en lugar de quedarse la pantalla en negro
    const c = lienzo.current.querySelector('canvas'); let perdido = false; let espera = 0;
    const rearmar = () => { if (!perdido || document.hidden) return; perdido = false; if (vuelta < 4) setVuelta((v) => v + 1); else setFallo(true); };
    const alPerder = (ev) => { ev.preventDefault(); perdido = true; clearTimeout(espera); espera = setTimeout(rearmar, 500); };
    c?.addEventListener('webglcontextlost', alPerder); document.addEventListener('visibilitychange', rearmar);
    return () => {
      clearTimeout(espera); c?.removeEventListener('webglcontextlost', alPerder); document.removeEventListener('visibilitychange', rearmar);
      x.destruir(); m.current = null; alMotor?.(null);
    };
  }, [cerca, vuelta]); // eslint-disable-line react-hooks/exhaustive-deps

  // avance con el scroll
  useEffect(() => {
    let raf = 0;
    const calcular = () => {
      raf = 0;
      if (!seccion.current || !fija.current) return;
      const r = seccion.current.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      let p = total > 0 ? Math.max(0, Math.min(1, -r.top / total)) : 0;
      if (mapa) p = mapa(p);
      fija.current.style.setProperty('--p', p.toFixed(4));
      avance.current = p; m.current?.avance(p);
      let i = 0; while (i < cortes.length && p >= cortes[i]) i += 1;
      if (i !== pasoRef.current) { pasoRef.current = i; setPaso(i); }
    };
    const alScroll = () => { if (!raf) raf = requestAnimationFrame(calcular); };
    window.addEventListener('scroll', alScroll, { passive: true });
    window.addEventListener('resize', alScroll);
    const id = setInterval(calcular, 400); // por si el motor se montó después
    calcular();
    return () => { window.removeEventListener('scroll', alScroll); window.removeEventListener('resize', alScroll); cancelAnimationFrame(raf); clearInterval(id); };
  }, [cortes, mapa]);

  return (
    <section ref={seccion} className={`av-escena ${className}`} style={{ height: `${alto}vh` }}>
      <div ref={fija} className="av-fija" data-paso={paso}>
        <div ref={lienzo} className="av-lienzo" aria-hidden="true">
          {fallo && <div className="av-sin3d">Esta vista necesita WebGL.</div>}
        </div>
        {children?.(paso)}
      </div>
    </section>
  );
}
