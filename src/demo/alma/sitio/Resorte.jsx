import { useCallback, useEffect, useRef, useState } from 'react';
import { crearPelicula } from './pelicula';
import { Carga } from './comun';
import { apartaTexto, lugaresTexto, useClases, useSinMovimiento } from './usos';
import { despierta, duerme, rechina, tope } from './sonido';

// ─────────────────────────────────────────────────────────────────────────────
// A · EL RESORTE — la página ES el reformer. Jalar (scroll, dedo o flechas)
// estira el resorte: cada vez cuesta más y, si sueltas antes de tiempo, te
// regresa. Al vencerlo, el carro se va solo a la siguiente parada. El resorte
// que eliges cambia de verdad cuánto pesa la página y qué clases te enseña.
// ─────────────────────────────────────────────────────────────────────────────
const PARADAS = 4;
const RESORTES = [
  { id: 'suave', nombre: 'Suave', para: 'Es tu primera vez, o vuelves con calma', nivel: 'Principiante', fuerza: 420, color: '#CFBB99', punto: [0.238, 0.62] },
  { id: 'medio', nombre: 'Medio', para: 'Ya conoces el carro', nivel: 'Intermedio', fuerza: 760, color: '#889063', punto: [0.338, 0.62] },
  { id: 'fuerte', nombre: 'Fuerte', para: 'Quieres que tiemblen las piernas', nivel: 'Avanzado', fuerza: 1350, color: '#A4502F', punto: [0.439, 0.62] },
];
// el asiento de cada reformer, proyectado con la cámara de Blender; en celular, la orilla que sí se ve
const LUGARES = [[0.692, 0.688], [0.573, 0.594], [0.493, 0.531], [0.437, 0.486], [0.394, 0.452]];
const LUGARES_ALTO = [[0.6, 0.725], [0.503, 0.612], [0.45, 0.54], [0.415, 0.488], [0.392, 0.45]];
const EN_ALTO = [0.2, 0.3, 0.42, 0.5]; // qué parte de la foto se ve en celular en cada parada
const focoAlto = (p) => { const f = Math.max(0, Math.min(PARADAS - 1, p * (PARADAS - 1))); const i = Math.min(PARADAS - 2, Math.floor(f)); const k = f - i; return EN_ALTO[i] + (EN_ALTO[i + 1] - EN_ALTO[i]) * k * k * (3 - 2 * k); };
const VENCE = 0.6; // hasta dónde llega la película mientras jalas; lo demás se va solo
const suave = (k) => 1 - (1 - k) ** 3;

function Espira({ el }) { // el resorte de la orilla: se estira con tu fuerza
  return <svg className="as-espira" viewBox="0 0 24 200" preserveAspectRatio="none" aria-hidden="true"><path ref={el} fill="none" stroke="currentColor" strokeWidth="1.6" vectorEffect="non-scaling-stroke" /></svg>;
}
const trazo = (x) => { const n = 14; const l = 60 + 136 * x; let d = 'M12 0'; for (let i = 0; i <= n * 12; i += 1) d += `L${(12 + 9 * Math.sin((i / 12) * Math.PI * 2)).toFixed(1)} ${(2 + (l * i) / (n * 12)).toFixed(1)}`; return d; };

export default function Resorte({ alApp }) {
  const raiz = useRef(null); const lienzo = useRef(null); const espira = useRef(null); const lineas = useRef([]); const botones = useRef([]); const puntos = useRef([]);
  const quieto = useSinMovimiento(); const [carga, setCarga] = useState(0); const [n, setN] = useState(0); const [res, setRes] = useState(1); const [clase, setClase] = useState(null); const [lugar, setLugar] = useState(null);
  const m = useRef({ n: 0, jalon: 0, x: 0, ida: null, ultimo: 0, candado: 0, previo: 0, fuerza: 760 });
  const dias = useClases(6);
  const nivel = RESORTES[res].nivel;
  const lista = dias.flatMap((d) => d.clases).filter((c) => c.estado !== 'paso' && (c.nivel === nivel || c.nivel === 'Todos los niveles')).slice(0, 5);
  const elegida = lista.find((c) => c.id === clase) || lista[0];
  useEffect(() => { m.current.fuerza = RESORTES[res].fuerza; }, [res]);

  const irA = useCallback((k) => {
    const s = m.current; const a = Math.max(0, Math.min(PARADAS - 1, k)); if (a === s.n && !s.x) return;
    s.ida = { de: s.n + s.x, a, t0: performance.now(), dura: quieto ? 1 : 900 + 700 * Math.abs(a - s.n - s.x) }; s.n = a; s.x = 0; s.jalon = 0; s.candado = performance.now() + 750; setN(a); setLugar(null);
  }, [quieto]);

  useEffect(() => {
    const s = m.current; const el = raiz.current; const peli = crearPelicula(lienzo.current, '/alma/pelicula/resorte', { foco: [0.5, 0.6], focoAlto, alCargar: setCarga }); let cuadro = 0; let antes = performance.now(); let xAntes = 0;
    const jala = (d) => {
      const t = performance.now();
      if (s.ida || t < s.candado) { if (Math.abs(d) >= 4) s.candado = Math.max(s.candado, Math.min(t + 90, s.candado + 60)); s.ultimo = t; return; }
      if ((s.n === 0 && s.jalon + d < 0) || (s.n === PARADAS - 1 && s.jalon + d > 0)) { s.jalon = 0; return; }
      s.jalon += d / s.fuerza; s.ultimo = t;
      if (Math.abs(s.jalon) >= 1) { const a = s.n + Math.sign(s.jalon); irA(a); setTimeout(() => tope(), 620); navigator.vibrate?.(12); }
    };
    const rueda = (e) => { if (e.target.closest?.('.as-desliza')) return; e.preventDefault(); const d = e.deltaY * (e.deltaMode ? 24 : 1); const raton = Math.abs(d) >= 80 && e.wheelDeltaY && e.wheelDeltaY % 120 === 0; jala(raton ? Math.sign(d) * 240 : Math.max(-140, Math.min(140, d))); if (raton) s.ultimo += 170; };
    let y0 = null; const baja = (e) => { despierta(); if (e.pointerType === 'mouse' || e.target.closest?.('button')) return; y0 = e.clientY; };
    const mueve = (e) => { if (y0 === null) return; jala((y0 - e.clientY) * 2.6); y0 = e.clientY; }; const suelta = () => { y0 = null; };
    const tecla = (e) => { if (e.target.closest?.('button') && e.key === ' ') return; const d = { ArrowDown: 1, PageDown: 1, ' ': 1, ArrowUp: -1, PageUp: -1 }[e.key]; if (d) { e.preventDefault(); jala(d * s.fuerza * 0.34); } };
    el.addEventListener('wheel', rueda, { passive: false }); el.addEventListener('pointerdown', baja); window.addEventListener('pointermove', mueve); window.addEventListener('pointerup', suelta); window.addEventListener('pointercancel', suelta); window.addEventListener('keydown', tecla);
    const corre = (t) => {
      const dt = Math.min(50, t - antes); antes = t; let p;
      if (s.ida) { const k = Math.min(1, (t - s.ida.t0) / s.ida.dura); p = s.ida.de + (s.ida.a - s.ida.de) * suave(k); if (k >= 1) s.ida = null; } else {
        if (t - s.ultimo > 110) s.jalon *= Math.exp(-dt / (s.fuerza > 1000 ? 90 : s.fuerza > 600 ? 150 : 260)); // sueltas y te regresa: el fuerte jala más
        if (Math.abs(s.jalon) < 0.002) s.jalon = 0;
        const q = Math.min(1, Math.abs(s.jalon)); const meta = Math.sign(s.jalon) * VENCE * (1 - (1 - q) ** 1.7); s.x += (meta - s.x) * (1 - Math.exp(-dt / 55)); if (Math.abs(s.x) < 0.0008) s.x = 0; p = s.n + s.x;
      }
      peli.pinta(p / (PARADAS - 1));
      const tension = Math.min(1, Math.abs(s.x) / VENCE); espira.current?.setAttribute('d', trazo(tension)); el.style.setProperty('--jalon', tension.toFixed(3));
      rechina(s.ida ? 0 : Math.abs(s.x - xAntes) * 60, tension); xAntes = s.x;
      const H = peli.alto(); const caja = el.getBoundingClientRect();
      RESORTES.forEach((r, i) => { const b = botones.current[i]; const l = lineas.current[i]; if (!b || !l) return; const [x, y] = peli.punto(...r.punto); const c = b.getBoundingClientRect(); const bx = c.left - caja.left + c.width / 2; const by = c.top - caja.top; l.setAttribute('d', `M${x - 3} ${y}a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M${x} ${y + 3}L${bx} ${by}`); });
      (caja.width / caja.height < 0.9 ? LUGARES_ALTO : LUGARES).forEach((q, i) => { const b = puntos.current[i]; if (!b) return; const [x, y] = peli.punto(...q); b.style.transform = `translate(${x}px, ${Math.min(y, H - 40)}px) translate(-50%, -50%)`; });
      cuadro = requestAnimationFrame(corre);
    };
    cuadro = requestAnimationFrame(corre);
    if (import.meta.env.DEV) window.__resorte = { irA, s };
    return () => { cancelAnimationFrame(cuadro); peli.cierra(); duerme(); el.removeEventListener('wheel', rueda); el.removeEventListener('pointerdown', baja); window.removeEventListener('pointermove', mueve); window.removeEventListener('pointerup', suelta); window.removeEventListener('pointercancel', suelta); window.removeEventListener('keydown', tecla); };
  }, [irA]);

  return (
    <section ref={raiz} className="as-a" data-parada={n}>
      <canvas ref={lienzo} className="as-lienzo" aria-label="Un reformer de roble en el estudio; el carro se mueve cuando deslizas" />
      <div className="as-capa a0" inert={n !== 0}>
        <h1>Tú pones<br />la fuerza.</h1>
        <p>Pilates reformer en Puebla. Desliza: el carro pesa, igual que en clase.</p>
      </div>
      <div className="as-capa a1" inert={n !== 1}>
        <svg className="as-guias" aria-hidden="true">{RESORTES.map((r, i) => <path key={r.id} ref={(e) => { lineas.current[i] = e; }} className={i === res ? 'on' : ''} />)}</svg>
        <div className="as-elige">
          <h2>Elige tu resorte</h2>
          <p>Cambia cuánto pesa esta página, y las clases que te enseña. Pruébalo: jala y suelta.</p>
          <div className="as-resortes" role="radiogroup" aria-label="Resorte">
            {RESORTES.map((r, i) => <button key={r.id} type="button" role="radio" aria-checked={i === res} ref={(e) => { botones.current[i] = e; }} onClick={() => { setRes(i); setClase(null); }}><i style={{ background: r.color }} /><b>{r.nombre}</b><span>{r.para}</span></button>)}
          </div>
        </div>
      </div>
      <div className="as-capa a2" inert={n !== 2}>
        <h2>Tus clases con resorte {RESORTES[res].nombre.toLowerCase()}</h2>
        <div className="as-horas">
          {lista.length ? lista.map((c) => <button key={c.id} type="button" aria-pressed={c.id === elegida?.id} onClick={() => { setClase(c.id); irA(3); }}><small>{c.dia}</small><b>{c.hora}<em>{c.sufijo}</em></b><span>{c.titulo} <br />con {c.coach}</span><small>{lugaresTexto(c)}</small></button>) : <p>Trayendo el horario…</p>}
        </div>
      </div>
      <div className="as-capa a3" inert={n !== 3}>
        {LUGARES.map((_, i) => <button key={i} ref={(e) => { puntos.current[i] = e; }} type="button" className="as-lugar" aria-pressed={lugar === i} aria-label={`Reformer ${i + 1}`} onClick={() => setLugar(i)}>{i + 1}</button>)}
        <div className="as-aparta">
          <h2>{lugar === null ? '¿Cuál es el tuyo?' : `El ${lugar + 1} es tuyo`}</h2>
          {elegida && <p>{elegida.dia}, {elegida.hora} {elegida.sufijo}. {elegida.titulo} con {elegida.coach}.</p>}
          <button type="button" className="as-boton" disabled={lugar === null} onClick={() => alApp(elegida)}>{lugar === null ? 'Toca un reformer' : apartaTexto(elegida)}</button>
        </div>
      </div>
      <div className="as-tension" aria-hidden="true"><Espira el={espira} /></div>
      <nav className="as-pasos" aria-label="Paradas">{['Inicio', 'Resorte', 'Clases', 'Tu lugar'].map((t, i) => <button key={t} type="button" aria-current={i === n} onClick={() => irA(i)}>{t}</button>)}</nav>
      <Carga v={carga} />
    </section>
  );
}
