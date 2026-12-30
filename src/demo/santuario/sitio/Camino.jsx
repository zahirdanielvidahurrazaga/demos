import { useEffect, useRef, useState } from 'react';
import { QUIETO, avance, fijo, suave, tope, tramo, useCiclo } from '../portadas/comun';

// DE COLGARTE A PARARTE DE MANOS. Una sola barra y la misma persona: al bajar, la barra se recorre en la pantalla y él pasa de una postura a la otra.
// La barra es de la página; las posturas son fotos sin fondo con el hueco de la barra, todas a la misma escala (`--m` = un metro). Por eso nunca brinca.
// ancho, alto y centro (cx, cz) en metros, como salieron de scripts/santuario/lugares; `barra` = a qué altura de la pantalla queda; `letra` = a cuántos metros abajo de la barra va la palabra, partida en `partes` para que su cuerpo quede en medio y no tape nada. En celular la palabra va abajo de él; `alto` y `mideAlto` son lo mismo para celular.
const PASOS = [
  { id: 'colgado', nombre: 'Colgarte', partes: ['Colg', 'arte'], dice: 'Treinta segundos. Por aquí empiezan todos.', w: 1.1, h: 2.7, cx: 0, cz: -1.2, barra: 17, letra: 1.35, mide: 24, alto: 14, mideAlto: 27.1 },
  { id: 'dominada', nombre: 'Dominada', partes: ['Domi', 'nada'], dice: 'La primera es la difícil.', w: 1.2, h: 2.3, cx: 0, cz: -0.85, barra: 24, letra: 1.15, mide: 24, alto: 22, mideAlto: 25.2 },
  { id: 'front', nombre: 'Front lever', dice: 'El cuerpo recto, como una tabla.', w: 2.4, h: 1.1, cx: 0.35, cz: -0.42, barra: 24, letra: 1.24, mide: 20.5, alto: 30, mideAlto: 20.5 },
  { id: 'arriba', nombre: 'Muscle up', partes: ['Muscle', 'up'], dice: 'De abajo de la barra a arriba, de un jalón.', w: 1.2, h: 2.5, cx: 0, cz: -0.1, barra: 46, letra: 0.72, mide: 15.5, alto: 38, mideAlto: 24.4 },
  { id: 'manos', nombre: 'Parada de manos', partes: ['Parada', 'de manos'], dice: 'De cabeza y sin temblar.', w: 1.2, h: 2.6, cx: 0, cz: 1.12, barra: 83, letra: -1.42, mide: 11.7, alto: 64, mideAlto: 14.2 },
];
const N = PASOS.length; const parado = () => window.innerWidth / window.innerHeight < 0.9;
const altura = (p, v) => { const i = Math.floor(tope(p, 0, N - 1)); const j = Math.min(i + 1, N - 1); const [a, b] = [PASOS[i], PASOS[j]].map((x) => (v ? x.alto : x.barra)); return a + (b - a) * suave(tramo(p - i, 0.22, 0.78)); };

export default function Camino() {
  const caja = useRef(null); const linea = useRef(null); const palabras = useRef(null); const figs = useRef([]); const letras = useRef([]); const dichos = useRef([]); const v = useRef(0); const enAlto = useRef(false); const [va, setVa] = useState(0); const quieto = QUIETO();
  useCiclo((dt) => {
    const c = caja.current; if (!c) return; const r = c.getBoundingClientRect(); if (r.top > window.innerHeight * 1.2 || r.bottom < -80) return;
    enAlto.current = parado(); const f = fijo(); const meta = (f ?? avance(c)) * (N - 1); v.current = f !== null || quieto ? meta : v.current + (meta - v.current) * (1 - Math.exp(-dt * 9)); const p = v.current;
    const y = altura(p, enAlto.current); linea.current.style.transform = `translate3d(0, ${y}svh, 0)`; palabras.current.style.transform = enAlto.current ? 'none' : `translate3d(0, ${y}svh, 0)`;
    PASOS.forEach((_, i) => {
      const d = p - i; const o = 1 - tramo(Math.abs(d), 0.36, 0.56); const x = figs.current[i]; if (x) { x.style.opacity = o; x.style.visibility = o > 0.01 ? 'visible' : 'hidden'; }
      const l = letras.current[i]; if (l) { const q = Math.sign(d) * suave(tramo(Math.abs(d), 0.18, 0.86)); l.style.transform = `translate3d(${-q * 116}vw, 0, 0)`; l.style.visibility = Math.abs(q) < 0.995 ? 'visible' : 'hidden'; }
      const t = dichos.current[i]; if (t) { const k = 1 - tramo(Math.abs(d), 0.2, 0.42); t.style.opacity = k; t.style.visibility = k > 0.01 ? 'visible' : 'hidden'; }
    });
    const n = Math.round(p); if (n !== va) setVa(n);
  });
  useEffect(() => { PASOS.forEach((s) => { const i = new Image(); i.src = `/santuario/camino/${s.id}.webp`; }); }, []);
  const lleva = (i) => { const c = caja.current; const r = c.getBoundingClientRect(); window.scrollTo({ top: window.scrollY + r.top + ((r.height - window.innerHeight) * i) / (N - 1), behavior: quieto ? 'auto' : 'smooth' }); };
  return (
    <section className="st-camino" aria-label="Lo que se aprende en Santuario">
      <h2>De colgarte<br />a pararte de manos.</h2>
      <div ref={caja} className="st-largo" style={{ height: `${N * 100}svh` }}>
        <div className="st-fijo">
          <div ref={palabras} className="st-palabras" aria-hidden="true">{PASOS.map((s, i) => <b key={s.id} ref={(x) => { letras.current[i] = x; }} className={s.partes ? 'en-dos' : ''} style={{ '--letra': s.letra, '--mide': s.mide, '--mide-alto': s.mideAlto }}>{s.partes ? <><span>{s.partes[0]}</span>{s.nombre.includes(' ') ? ' ' : ''}<span>{s.partes[1]}</span></> : s.nombre}</b>)}</div>
          <div ref={linea} className="st-linea">
            <i className="st-larga" />
            {PASOS.map((s, i) => <img key={s.id} ref={(x) => { figs.current[i] = x; }} src={`/santuario/camino/${s.id}.webp`} alt={s.nombre} draggable="false" style={{ width: `calc(${s.w} * var(--m))`, height: `calc(${s.h} * var(--m))`, left: `calc(50% + ${s.cx - s.w / 2} * var(--m))`, top: `calc(${-(s.cz + s.h / 2)} * var(--m))` }} />)}
          </div>
          <div className="st-dichos">{PASOS.map((s, i) => <p key={s.id} ref={(x) => { dichos.current[i] = x; }}>{s.dice}</p>)}</div>
          <ol>{PASOS.map((s, i) => <li key={s.id}><button type="button" aria-current={i === va} onClick={() => lleva(i)}>{s.nombre}</button></li>)}</ol>
        </div>
      </div>
    </section>
  );
}
