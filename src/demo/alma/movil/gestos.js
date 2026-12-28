import { createContext, use, useEffect, useEffectEvent } from 'react';
import { escalaDe, liga, resorte as muelle } from '../../arda/app/nativo';

// EL DEDO. Lo que hace que la app de la clienta se sienta de teléfono: todo lo que se mueve sigue al dedo (o al mouse, en el teléfono de
// compu), se puede soltar a medio camino y termina solo con la velocidad que traía. Los resortes y la «liga» son los de la app de Casa Arda.
export { liga, lugarDe, toque } from '../../arda/app/nativo';
export const quieto = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Resorte que respeta «reducir movimiento»: ahí llega de una vez, sin animar. `basta(x)` lo da por terminado antes (ya salió de la pantalla). */
export const resorte = (op) => { if (!quieto()) { if (!op.basta) return muelle(op); let para = null; let ya = false; para = muelle({ ...op, mueve: (x, v) => { if (ya) return; op.mueve(x, v); if (op.basta(x)) { ya = true; para?.(); op.fin?.(); } }, fin: () => { if (!ya) op.fin?.(); } }); return () => { ya = true; para(); }; } let vivo = true; op.mueve(op.a ?? 1, 0); queueMicrotask(() => vivo && op.fin?.()); return () => { vivo = false; }; };

export const PESTANAS = ['portal', 'agenda', 'evolucion', 'yo'];

/** Dentro de la app móvil: `registrar(cerrar)` apunta lo que está abierto, para el botón de atrás y para cerrar todo. */
export const Movil = createContext(null);
export const useMovil = () => use(Movil);
export function useAbierta(abierta, cerrar) {
  const m = useMovil(); const registrar = m?.registrar; const c = useEffectEvent(() => cerrar?.());
  useEffect(() => (abierta && registrar ? registrar(() => c()) : undefined), [abierta, registrar]);
}

const rueda = (el, eje) => { const s = getComputedStyle(el); return eje === 'x' ? el.scrollWidth > el.clientWidth + 2 && /auto|scroll/.test(s.overflowX) : (el.scrollHeight > el.clientHeight + 1 || el.hasAttribute('data-hule')) && /auto|scroll/.test(s.overflowY); };
/** Lo primero que se desliza debajo del dedo. Una ventana fija (las de café, por ejemplo) corta la búsqueda: lo de atrás no se mueve. */
export function cajaDe(n, eje, tope) {
  for (let x = n; x && x !== tope; x = x.parentElement) { if (rueda(x, eje)) return x; if (getComputedStyle(x).position === 'fixed') return null; }
  return null;
}
export const enCarrusel = (n, tope) => Boolean(cajaDe(n, 'x', tope));
export const enFija = (n, tope) => { for (let x = n; x && x !== tope; x = x.parentElement) if (getComputedStyle(x).position === 'fixed') return true; return false; };

// Un solo dueño a la vez: el primero que se queda con el dedo lo tiene hasta soltar. Lo de más adentro escoge primero.
let dueno = null;
const noClic = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
export function arrastre(el, { eje = 'x', puede = () => true, inicia, mueve, suelta }) {
  const yo = {}; let g = null;
  const baja = (x, y, blanco, tipo) => { g = { x, y, k: escalaDe(el) || 1, blanco, tipo, activo: false, fuera: false, d: 0, v: 0, t: performance.now(), base: 0 }; };
  const sigue = (x, y, ev) => {
    if (!g || g.fuera) return;
    const dx = (x - g.x) / g.k; const dy = (y - g.y) / g.k; const a = eje === 'x' ? dx : dy; const b = eje === 'x' ? dy : dx;
    if (!g.activo) {
      if (dueno && dueno !== yo) { g.fuera = true; return; }
      const mio = Math.abs(a) > Math.abs(b) * 1.15;
      if (mio && ev.cancelable && ev.type === 'touchmove' && puede(a, g.blanco, g.tipo)) ev.preventDefault();   // en iPhone hay que avisar desde el primer pixel que no es un scroll
      if (Math.hypot(dx, dy) < 6) return;
      if (!mio || !puede(a, g.blanco, g.tipo)) { g.fuera = true; return; }
      g.activo = true; g.base = a; dueno = yo; document.documentElement.dataset.jala = eje; inicia?.(g.blanco, g.tipo);
    }
    if (ev.cancelable) ev.preventDefault();
    const d = a - g.base; const t = performance.now(); const dt = Math.max(1, t - g.t);
    g.v = g.v * 0.55 + ((d - g.d) / dt) * 1000 * 0.45; g.d = d; g.t = t; mueve(d, g.v);
  };
  const sube = () => { const h = g; g = null; if (!h?.activo) return false; dueno = null; delete document.documentElement.dataset.jala; suelta(h.d, performance.now() - h.t > 90 ? 0 : h.v); return true; };
  const t0 = (ev) => { if (ev.touches.length === 1) baja(ev.touches[0].clientX, ev.touches[0].clientY, ev.target, 'dedo'); else { if (g) g.v = 0; sube(); } };
  const t1 = (ev) => sigue(ev.touches[0].clientX, ev.touches[0].clientY, ev);
  const m0 = (ev) => {
    if (ev.button || /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return;
    baja(ev.clientX, ev.clientY, ev.target, 'raton');
    const m1 = (e) => { if (!e.buttons) { m2(); return; } sigue(e.clientX, e.clientY, e); };
    const m2 = () => { window.removeEventListener('mousemove', m1); window.removeEventListener('mouseup', m2); if (sube()) { window.addEventListener('click', noClic, { capture: true, once: true }); setTimeout(() => window.removeEventListener('click', noClic, true), 60); } };   // arrastrar no es tocar
    window.addEventListener('mousemove', m1); window.addEventListener('mouseup', m2);
  };
  const q = (ev) => ev.preventDefault();   // las fotos no se despegan con el mouse
  el.addEventListener('mousedown', m0); el.addEventListener('dragstart', q);
  el.addEventListener('touchstart', t0, { passive: true }); el.addEventListener('touchmove', t1, { passive: false }); el.addEventListener('touchend', sube); el.addEventListener('touchcancel', sube);
  return () => {
    if (dueno === yo) { dueno = null; delete document.documentElement.dataset.jala; }
    el.removeEventListener('mousedown', m0); el.removeEventListener('dragstart', q);
    el.removeEventListener('touchstart', t0); el.removeEventListener('touchmove', t1); el.removeEventListener('touchend', sube); el.removeEventListener('touchcancel', sube);
  };
}
export function useArrastre(ref, op) {
  const puede = useEffectEvent((d, b, t) => (op.puede ? op.puede(d, b, t) : true)); const inicia = useEffectEvent((b) => op.inicia?.(b)); const mueve = useEffectEvent((d, v) => op.mueve(d, v)); const suelta = useEffectEvent((d, v) => op.suelta(d, v)); const { eje } = op;
  useEffect(() => (ref.current ? arrastre(ref.current, { eje, puede: (...a) => puede(...a), inicia: (b) => inicia(b), mueve: (d, v) => mueve(d, v), suelta: (d, v) => suelta(d, v) }) : undefined), [ref, eje]);
}

/** Algo que se agarra y se lleva a cualquier lado (el número de tu reformer). Se queda con el dedo desde que lo tocas y lo de atrás no se entera. */
export function lleva(el, { puede = () => true, toma, mueve, suelta }) {
  const yo = {}; let g = null;
  const baja = (x, y, ev) => { if (dueno || !puede()) return false; ev.stopPropagation(); g = { x, y, k: escalaDe(el.parentElement) || 1 }; dueno = yo; document.documentElement.dataset.jala = 'libre'; toma?.(); return true; };
  const sigue = (x, y, ev) => { if (!g) return; if (ev.cancelable) ev.preventDefault(); mueve((x - g.x) / g.k, (y - g.y) / g.k); };
  const sube = () => { if (!g) return; g = null; dueno = null; delete document.documentElement.dataset.jala; suelta(); };
  const t0 = (ev) => { if (ev.touches.length === 1) baja(ev.touches[0].clientX, ev.touches[0].clientY, ev); else sube(); }; const t1 = (ev) => sigue(ev.touches[0].clientX, ev.touches[0].clientY, ev);
  const m0 = (ev) => {
    if (ev.button || !baja(ev.clientX, ev.clientY, ev)) return; ev.preventDefault();
    const m1 = (e) => { if (e.buttons) sigue(e.clientX, e.clientY, e); else m2(); }; const m2 = () => { window.removeEventListener('mousemove', m1); window.removeEventListener('mouseup', m2); sube(); };
    window.addEventListener('mousemove', m1); window.addEventListener('mouseup', m2);
  };
  el.addEventListener('mousedown', m0); el.addEventListener('touchstart', t0, { passive: true }); el.addEventListener('touchmove', t1, { passive: false }); el.addEventListener('touchend', sube); el.addEventListener('touchcancel', sube);
  return () => { if (dueno === yo) { dueno = null; delete document.documentElement.dataset.jala; } el.removeEventListener('mousedown', m0); el.removeEventListener('touchstart', t0); el.removeEventListener('touchmove', t1); el.removeEventListener('touchend', sube); el.removeEventListener('touchcancel', sube); };
}

// ── DESLIZAR CON REBOTE, para toda la app desde un solo lugar ──
// Con el mouse mueve la página, las hojas y las filas de lado, con inercia. Con el dedo el scroll es el del teléfono, y aquí solo se toma lo
// que pasa al jalar hacia abajo estando hasta arriba. Lo que lleva `data-hule` rebota en las orillas; con `alJalar` también se actualiza.
const JALON = 60;
export function crearRollos(raiz, { alJalar }) {
  const vuelos = new WeakMap(); const para = (c) => { vuelos.get(c)?.(); vuelos.delete(c); }; const estira = new WeakMap();
  const hule = (c, px) => { if (!c.hasAttribute('data-hule')) return; estira.set(c, px); const goma = c.firstElementChild; goma.style.translate = px ? `0 ${px.toFixed(2)}px` : ''; c.style.setProperty('--tira', Math.max(0, px).toFixed(2)); };
  const regresa = (c, a = 0, v = 0, fin) => { para(c); vuelos.set(c, resorte({ de: estira.get(c) || 0, a, v, respuesta: 0.42, amort: v ? 0.9 : 1, mueve: (x) => hule(c, x), fin: () => { hule(c, a); fin?.(); } })); };
  const vuela = (c, eje, v0) => {
    const pos = eje === 'x' ? 'scrollLeft' : 'scrollTop'; const tope = eje === 'x' ? c.scrollWidth - c.clientWidth : c.scrollHeight - c.clientHeight; let v = v0; let x = c[pos]; let antes = performance.now(); let id = 0;
    if (quieto() || Math.abs(v) < 40) return;
    const paso = (t) => { const dt = Math.min(0.034, Math.max(0.001, (t - antes) / 1000)); antes = t; v *= Math.exp(-2.9 * dt); x += v * dt; c[pos] = Math.max(0, Math.min(tope, x)); if (x < 0 || x > tope) { if (eje === 'y') regresa(c, 0, Math.max(-900, Math.min(900, -v * 0.4))); return; } if (Math.abs(v) > 18) id = requestAnimationFrame(paso); };
    id = requestAnimationFrame(paso); vuelos.set(c, () => cancelAnimationFrame(id));
  };
  let c = null; let ini = 0;
  const quitaY = arrastre(raiz, {
    eje: 'y',
    puede: (d, b, tipo) => { const k = cajaDe(b, 'y', raiz); if (!k || k.dataset.cargando !== undefined) return false; return tipo === 'raton' ? true : d > 0 && k.scrollTop <= 0 && k.hasAttribute('data-hule'); },
    inicia: (b) => { c = cajaDe(b, 'y', raiz); para(c); ini = c.scrollTop - (estira.get(c) || 0); },
    mueve: (d) => { const tope = c.scrollHeight - c.clientHeight; const t = ini - d; c.scrollTop = Math.max(0, Math.min(tope, t)); hule(c, t < 0 ? liga(-t, 190) : t > tope ? -liga(t - tope, 130) : 0); },
    suelta: (d, v) => {
      const e = estira.get(c) || 0; const caja = c;
      if (e > JALON && caja.dataset.hule === 'actualiza') { caja.dataset.cargando = ''; regresa(caja, 58); alJalar().finally(() => { delete caja.dataset.cargando; regresa(caja); }); } else if (e) regresa(caja, 0, v * 0.25); else vuela(caja, 'y', -v);
    },
  });
  const quitaX = arrastre(raiz, { eje: 'x', puede: (d, b, tipo) => tipo === 'raton' && enCarrusel(b, raiz), inicia: (b) => { c = cajaDe(b, 'x', raiz); para(c); ini = c.scrollLeft; }, mueve: (d) => { c.scrollLeft = ini - d; }, suelta: (d, v) => vuela(c, 'x', -v) });
  const alto = (ev) => { for (let x = ev.target; x && x !== raiz; x = x.parentElement) if (vuelos.has(x) && x.dataset.cargando === undefined && !estira.get(x)) para(x); };   // tocar detiene la inercia
  raiz.addEventListener('mousedown', alto); raiz.addEventListener('wheel', alto, { passive: true });
  return () => { quitaY(); quitaX(); raiz.removeEventListener('mousedown', alto); raiz.removeEventListener('wheel', alto); };
}
