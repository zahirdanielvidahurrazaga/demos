/* eslint-disable react-refresh/only-export-components */
import { useEffect, useRef, useState } from 'react';
import { QUIETO } from '../portadas/comun';
import { LOGOS, ROJO } from '../marcas';
import { Marca } from './piezas';
import './cortina.css';

// EL PASO A CADA SUCURSAL. En lugar de cambiar de golpe, cada lugar tiene su entrada (Zahir, 29-dic: «una transición o animación más perra y no solo que dé el pantallazo»):
//   Santuario: dos puertas de acero con la aguja del logo se azotan, y se abren de par en par hacia adentro.   Elite: sube el agua, el nombre queda flotando y el agua sigue de largo.
//   Cancún: sale el sol, llena la pantalla y se abre.   Para regresar al inicio, las puertas, más rápido.
// `pasa(lugar, cambia)` tapa la pantalla, llama a `cambia()` con todo tapado, espera a que cargue la foto del lugar y destapa.
export const pasa = (lugar, cambia, rapida = false) => { if (QUIETO() || window.dispatchEvent(new CustomEvent('sn-paso', { detail: { lugar, cambia, rapida }, cancelable: true }))) cambia(); };
const espera = (ms) => new Promise((r) => { setTimeout(r, ms); });
const foto = (lugar) => { if (!['santuario', 'elite', 'cancun'].includes(lugar)) return Promise.resolve(); const i = new Image(); i.src = `/santuario/lugares/${lugar}-${window.innerWidth / window.innerHeight < 0.9 ? 'v' : 'h'}.webp`; return Promise.race([i.decode?.().catch(() => {}) ?? Promise.resolve(), espera(1400)]); };

function Puertas() {
  const { w, h, aguja, punto: [x, y, r] } = LOGOS.simbolo; const mitad = (lado) => <svg viewBox={lado === 'izq' ? `0 0 ${w / 2} ${h}` : `${w / 2} 0 ${w / 2} ${h}`} aria-hidden="true"><path d={aguja} fill="currentColor" /><circle cx={x} cy={y} r={r} fill={ROJO} /></svg>;
  return <div className="co-puertas"><div className="izq"><i />{mitad('izq')}</div><div className="der"><i />{mitad('der')}</div><b className="co-rendija" /></div>;
}
/** El agua: dos olas que suben en un lienzo. `u` de 0 a 1 tapa la pantalla; de 1 a 2, la deja. */
function Agua({ u }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; const g = c.getContext('2d'); let id = 0; const k = Math.min(window.devicePixelRatio || 1, 1.5); const W = c.clientWidth; const H = c.clientHeight; c.width = W * k; c.height = H * k; const t0 = performance.now();
    const ola = (base, t, a, f, v) => { g.lineTo(0, base + Math.sin(t * v) * a); for (let x = 0; x <= W + 12; x += 12) g.lineTo(x, base + Math.sin(x * f + t * v) * a + Math.sin(x * f * 2.3 - t * v * 1.4) * a * 0.42); };
    const pinta = (n) => {
      const t = (n - t0) / 1000; const p = u.current; const A = Math.min(46, H * 0.05); const alto = (d) => H + A * 2 - (H + A * 4) * Math.max(0, Math.min(1.25, p - d)); const bajo = (d) => H + A * 2 - (H + A * 4) * Math.max(0, p - 1 - d); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H);
      for (const [d, a, f, v, tono, luz] of [[0, 1, 0.0052, 3.1, 'rgba(74, 122, 156, .55)', 0], [0.06, 0.8, 0.0068, -2.6, 'rgba(38, 68, 92, .8)', 0], [0.12, 0.7, 0.0045, 2.3, null, 1]]) {
        const y = alto(d); const z = bajo(0.12 - d); if (y > H + A * 2) continue; const q = g.createLinearGradient(0, y, 0, Math.max(y + 10, z)); q.addColorStop(0, '#2c4a60'); q.addColorStop(0.25, '#1b2d3b'); q.addColorStop(1, '#131b23');
        g.beginPath(); g.moveTo(0, y); ola(y, t, A * a, f, v); if (p > 1) { g.lineTo(W, z); for (let x = W; x >= 0; x -= 12) g.lineTo(x, z + Math.sin(x * f * 1.2 + t * v) * A * a); } else { g.lineTo(W, H + 10); g.lineTo(0, H + 10); } g.closePath(); g.fillStyle = tono || q; g.fill();
        if (luz) { g.beginPath(); g.moveTo(0, y + Math.sin(t * v) * A * a); ola(y, t, A * a, f, v); g.strokeStyle = 'rgba(214, 236, 250, .75)'; g.lineWidth = 1.6; g.stroke(); }
      }
      id = requestAnimationFrame(pinta);
    };
    id = requestAnimationFrame(pinta); return () => cancelAnimationFrame(id);
  }, [u]);
  return <canvas ref={ref} className="co-agua" />;
}

export default function Cortina() {
  const [v, setV] = useState(null); const u = useRef(0); const ocupada = useRef(false);
  useEffect(() => {
    const lleva = (a, b, ms, curva) => new Promise((r) => { const t0 = performance.now(); const paso = (n) => { const t = Math.min(1, (n - t0) / ms); u.current = a + (b - a) * curva(t); if (t < 1) requestAnimationFrame(paso); else r(); }; requestAnimationFrame(paso); });
    const va = async (e) => {
      e.preventDefault(); const { lugar, cambia, rapida } = e.detail; if (ocupada.current) return; ocupada.current = true; u.current = 0; const carga = foto(lugar); setV({ lugar, fase: 'cierra', rapida }); const agua = lugar === 'elite';
      if (agua) await lleva(0, 1.12, 900, (t) => 1 - (1 - t) ** 2.2); else await espera(rapida ? 430 : 640);
      setV({ lugar, fase: 'quieta', rapida }); await Promise.all([carga, espera(rapida ? 60 : 620)]); cambia(); await espera(90); setV({ lugar, fase: 'abre', rapida }); document.documentElement.classList.add('sn-llega');
      if (agua) await lleva(1.12, 2.3, 950, (t) => t * t * (3 - 2 * t)); else await espera(rapida ? 620 : 1050);
      setV(null); ocupada.current = false; setTimeout(() => document.documentElement.classList.remove('sn-llega'), 900);
    };
    window.addEventListener('sn-paso', va); return () => window.removeEventListener('sn-paso', va);
  }, []);
  if (!v) return null;
  return (
    <div className={`co ${v.lugar} ${v.fase} ${v.rapida ? 'rapida' : ''}`} aria-hidden="true">
      {v.lugar === 'elite' ? <Agua u={u} /> : v.lugar === 'cancun' ? <div className="co-sol"><i /><i /><i /></div> : <Puertas />}
      {v.lugar === 'elite' && <div className="co-nombre"><Marca de="elite" /></div>}{v.lugar === 'cancun' && <div className="co-nombre"><b>Cancún</b></div>}
    </div>
  );
}
