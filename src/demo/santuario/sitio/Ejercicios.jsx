import { useEffect, useRef, useState } from 'react';
import { QUIETO, avance, fijo, suave, tope, tramo, useCiclo } from '../portadas/comun';
import { Titulo } from './piezas';

// LOS EJERCICIOS. El texto va a la izquierda, siempre en el mismo lugar, y la persona en la orilla derecha para que no tape ni corte el nombre (Zahir, 29-dic). Al bajar pasa de un ejercicio al otro.
// Las posturas son fotos sin fondo con el hueco de la barra, todas a la misma escala (`--m` = un metro). w, h y centro (cx, cz) en metros, como salieron de scripts/santuario/lugares.
// `x` = en qué parte del ancho van sus manos y `barra` = a qué altura; `xv` y `barraV`, lo mismo en pantalla parada.
const PASOS = [
  { id: 'colgado', nombre: ['Suspensión', 'en barra'], otro: 'Dead hang', dice: 'Te cuelgas de la barra con los brazos estirados y los hombros activos. Es el primer ejercicio que se practica: da fuerza de agarre y prepara los hombros para los demás.', musculos: 'Antebrazos, hombros y espalda', nivel: 'Principiante', meta: 'Aguantar 30 segundos', w: 1.1, h: 2.7, cx: 0, cz: -1.2, x: 77, barra: 19, xv: 72, barraV: 17 },
  { id: 'dominada', nombre: ['Dominada'], otro: 'Pull up', dice: 'Desde los brazos estirados, subes hasta pasar la barbilla por arriba de la barra, sin columpiarte. Si todavía no te sale la primera, se practica con liga o bajando lento.', musculos: 'Espalda, bíceps y abdomen', nivel: 'Principiante', meta: 'Hacer 5 seguidas', w: 1.2, h: 2.3, cx: 0, cz: -0.85, x: 77, barra: 25, xv: 72, barraV: 21 },
  { id: 'front', nombre: ['Front lever'], otro: 'Palanca frontal', dice: 'Colgado de la barra, sostienes todo el cuerpo recto y horizontal, boca arriba. Se llega por etapas: primero con las piernas encogidas, luego con una estirada y al final con las dos.', musculos: 'Dorsales, abdomen y glúteos', nivel: 'Avanzado', meta: 'Aguantar 10 segundos', w: 2.4, h: 1.1, cx: 0.35, cz: -0.42, x: 67, barra: 38, xv: 37, barraV: 26 },
  { id: 'arriba', nombre: ['Muscle up'], otro: 'Dominada con transición', dice: 'Es una dominada que termina con el cuerpo arriba de la barra y los brazos estirados. Junta un jalón rápido, el paso de los codos por encima de la barra y un fondo.', musculos: 'Espalda, pecho y tríceps', nivel: 'Avanzado', meta: 'Hacer 1 sin impulso', w: 1.2, h: 2.5, cx: 0, cz: -0.1, x: 77, barra: 50, xv: 72, barraV: 33 },
  { id: 'manos', nombre: ['Parada', 'de manos'], otro: 'Handstand', dice: 'Sostienes el cuerpo de cabeza y en línea recta, con los brazos estirados. Se empieza con los pies en la pared y después se trabaja el equilibrio sin apoyo.', musculos: 'Hombros, muñecas y abdomen', nivel: 'Intermedio', meta: 'Aguantar 30 segundos', w: 1.2, h: 2.6, cx: 0, cz: 1.12, x: 77, barra: 88, xv: 72, barraV: 57 },
];
const N = PASOS.length; const parado = () => window.innerWidth / window.innerHeight < 0.9;
const altura = (p, v) => { const i = Math.floor(tope(p, 0, N - 1)); const j = Math.min(i + 1, N - 1); const [a, b] = [PASOS[i], PASOS[j]].map((x) => (v ? x.barraV : x.barra)); return a + (b - a) * suave(tramo(p - i, 0.22, 0.78)); };

export default function Ejercicios() {
  const caja = useRef(null); const linea = useRef(null); const figs = useRef([]); const textos = useRef([]); const v = useRef(0); const [va, setVa] = useState(0); const quieto = QUIETO();
  useCiclo((dt) => {
    const c = caja.current; if (!c) return; const r = c.getBoundingClientRect(); if (r.top > window.innerHeight * 1.2 || r.bottom < -80) return;
    const f = fijo(); const meta = (f ?? avance(c)) * (N - 1); v.current = f !== null || quieto ? meta : v.current + (meta - v.current) * (1 - Math.exp(-dt * 9)); const p = v.current;
    linea.current.style.transform = `translate3d(0, ${altura(p, parado())}svh, 0)`;
    PASOS.forEach((_, i) => {
      const d = p - i; const o = 1 - tramo(Math.abs(d), 0.36, 0.56); const x = figs.current[i]; if (x) { x.style.opacity = o; x.style.visibility = o > 0.01 ? 'visible' : 'hidden'; }
      const t = textos.current[i]; if (t) { const k = 1 - tramo(Math.abs(d), 0.26, 0.46); t.style.opacity = k; t.style.transform = `translate3d(0, ${(-Math.sign(d) * suave(tramo(Math.abs(d), 0.2, 0.5)) * 46).toFixed(1)}px, 0)`; t.style.visibility = k > 0.01 ? 'visible' : 'hidden'; }
    });
    const n = Math.round(p); if (n !== va) setVa(n);
  });
  useEffect(() => { PASOS.forEach((s) => { const i = new Image(); i.src = `/santuario/camino/${s.id}.webp`; }); }, []);
  const lleva = (i) => { const c = caja.current; const r = c.getBoundingClientRect(); window.scrollTo({ top: window.scrollY + r.top + ((r.height - window.innerHeight) * i) / (N - 1), behavior: quieto ? 'auto' : 'smooth' }); };
  return (
    <section id="ejercicios" className="st-ejer" aria-label="Ejercicios que se entrenan">
      <Titulo texto="Estos son cinco de los ejercicios que se entrenan en clase, de menor a mayor dificultad. La fuerza que ganas en uno te sirve para el siguiente, y el coach te dice en cuál empezar.">Ejercicios que vas a entrenar</Titulo>
      <div ref={caja} className="st-largo" style={{ height: `${N * 100}svh` }}>
        <div className="st-fijo">
          <div ref={linea} className="st-linea" aria-hidden="true">
            <i className="st-larga" />
            {PASOS.map((s, i) => <img key={s.id} ref={(x) => { figs.current[i] = x; }} src={`/santuario/camino/${s.id}.webp`} alt="" draggable="false" style={{ '--x': s.x, '--xv': s.xv, width: `calc(${s.w} * var(--m))`, height: `calc(${s.h} * var(--m))`, marginLeft: `calc(${s.cx - s.w / 2} * var(--m))`, top: `calc(${-(s.cz + s.h / 2)} * var(--m))` }} />)}
          </div>
          {PASOS.map((s, i) => (
            <article key={s.id} ref={(x) => { textos.current[i] = x; }} className="st-paso">
              <h3>{s.nombre.map((n) => <span key={n}>{n} </span>)}</h3><b>{s.otro}</b><p>{s.dice}</p>
              <dl><div><dt>Trabaja</dt><dd>{s.musculos}</dd></div><div><dt>Nivel</dt><dd>{s.nivel}</dd></div><div><dt>Primera meta</dt><dd>{s.meta}</dd></div></dl>
            </article>
          ))}
          <ol>{PASOS.map((s, i) => <li key={s.id}><button type="button" aria-current={i === va} aria-label={s.nombre.join(' ')} onClick={() => lleva(i)}><i /><span>{s.nombre.join(' ')}</span></button></li>)}</ol>
        </div>
      </div>
    </section>
  );
}
