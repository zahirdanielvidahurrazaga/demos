import { useEffect, useRef, useState } from 'react';
import { arrastre } from '../../arda/app/nativo';
import './escenario.css';

// Lo que un teléfono pone encima de la app: la hora, la isla y la batería. La letra se aclara u oscurece según lo que tenga detrás, y al
// bajar la página sale un velo del color de esa pantalla para que nada se encime con la hora. También deja arrastrar con el mouse.
const numeros = (c) => { const n = (c.match(/[\d.]+/g) || []).map(Number); const k = c.startsWith('color(') ? 255 : 1; return n.length < 3 ? null : { r: n[0] * k, g: n[1] * k, b: n[2] * k, a: n[3] ?? 1 }; };
const fondoDe = (x, y) => {
  for (const el of document.elementsFromPoint(x, y)) {
    if (/^(VIDEO|IMG|CANVAS)$/.test(el.tagName)) { if (el.closest('.ak-portada')) return { r: 40, g: 40, b: 30, a: 1, foto: true }; continue; }
    const c = numeros(getComputedStyle(el).backgroundColor); if (c && c.a > 0.4) return c;
  }
  return { r: 255, g: 250, b: 243, a: 1 };
};
const hora = () => new Date().toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit', hour12: true }).replace(/[^\d:]/g, '');

export default function Estado() {
  const ref = useRef(null); const [t, setT] = useState(hora);
  useEffect(() => { const id = setInterval(() => setT(hora()), 5000); return () => clearInterval(id); }, []);
  useEffect(() => {
    const el = ref.current; document.documentElement.classList.add('en-telefono');
    const mira = () => { const c = fondoDe(36, 12); el.dataset.tono = 0.299 * c.r + 0.587 * c.g + 0.114 * c.b < 128 ? 'claro' : 'oscuro'; if (!c.foto && c.a > 0.99) el.style.setProperty('--capa', `rgb(${c.r} ${c.g} ${c.b})`); el.dataset.baja = window.scrollY > 6 && c.a > 0.99; // con una hoja abierta la página ya está oscura
      };
    mira(); const id = setInterval(mira, 200); window.addEventListener('scroll', mira, { passive: true });
    // con el mouse se arrastra como con el dedo: se mueve lo que esté debajo (la página o la hoja abierta)
    const raiz = document.documentElement; let caja = raiz; let ini = 0; let vuelo = 0;
    const rollo = (n) => { for (let q = n; q && q !== document.body && q !== raiz; q = q.parentElement) { if (q.scrollHeight > q.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(q).overflowY)) return q; } return document.body.style.overflow === 'hidden' ? null : raiz; };
    const quita = arrastre(raiz, {
      eje: 'y', soloRaton: true, puede: (d, n) => !n.closest?.('.ak-desliza') && Boolean(rollo(n)),
      inicia: (n) => { cancelAnimationFrame(vuelo); caja = rollo(n) || raiz; ini = caja.scrollTop; },
      mueve: (d) => { caja.scrollTop = ini - d; },
      suelta: (d, v) => { let vel = -v; let antes = performance.now(); const paso = (a) => { const dt = Math.min(0.034, (a - antes) / 1000); antes = a; vel *= Math.exp(-3.4 * dt); caja.scrollTop += vel * dt; if (Math.abs(vel) > 30) vuelo = requestAnimationFrame(paso); }; vuelo = requestAnimationFrame(paso); },
    });
    return () => { clearInterval(id); window.removeEventListener('scroll', mira); cancelAnimationFrame(vuelo); quita(); };
  }, []);
  return (
    <div ref={ref} className="ea" aria-hidden="true">
      <time>{t}</time><i />
      <span>
        <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect y="8" width="3" height="4" rx="1" /><rect x="5" y="5.500" width="3" height="6.500" rx="1" /><rect x="10" y="3" width="3" height="9" rx="1" /><rect x="15" width="3" height="12" rx="1" /></svg>
        <svg width="17" height="12" viewBox="0 0 17 12" fill="none" stroke="currentColor" strokeWidth="1.900" strokeLinecap="round"><path d="M1.300 4.300a10.200 10.200 0 0 1 14.400 0M4 7.200a6.400 6.400 0 0 1 9 0" /><circle cx="8.500" cy="10.200" r=".8" fill="currentColor" /></svg>
        <svg width="27" height="13" viewBox="0 0 27 13" fill="none"><rect x=".5" y=".5" width="23" height="12" rx="3.800" stroke="currentColor" opacity=".45" /><rect x="2" y="2" width="17" height="9" rx="2.500" fill="currentColor" /><path d="M25 4.500v4a2.200 2.200 0 0 0 0-4z" fill="currentColor" opacity=".5" /></svg>
      </span>
    </div>
  );
}
