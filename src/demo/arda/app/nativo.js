import { useEffect, useEffectEvent, useSyncExternalStore } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// LO NATIVO (23-dic-2026) — lo que hace que la app se sienta de teléfono y no de
// página: resortes que heredan la velocidad del dedo, gestos que se pueden
// interrumpir, vibración y la isla. Todo a mano porque dentro del iPhone de
// escritorio la app va encogida con `transform` y las librerías miden mal.
// ─────────────────────────────────────────────────────────────────────────────

export const esCel = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 600px)').matches;
const UA = typeof navigator === 'undefined' ? '' : navigator.userAgent;
export const APPLE = /iPhone|iPad|Macintosh/.test(UA);
export const CARTERA = APPLE ? 'Apple Pay' : 'Google Pay';

// ── vibración: Android la trae; en iPhone se logra moviendo un interruptor escondido ──
let perilla = null;
export function toque(ms = 8) {
  try {
    if (navigator.vibrate) { navigator.vibrate(ms); return; }
    if (!/iPhone/.test(UA)) return;
    if (!perilla) {
      perilla = document.createElement('label'); perilla.style.display = 'none'; perilla.setAttribute('aria-hidden', 'true');
      const i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); perilla.append(i); document.head.append(perilla);
    }
    perilla.click();
  } catch { /* sin vibración */ }
}

// ── resorte de iOS: `respuesta` = segundos que tarda, `amort` 1 = sin rebote. Regresa con qué detenerlo ──
export function resorte({ de = 0, a = 1, v = 0, respuesta = 0.42, amort = 1, mueve, fin }) {
  const w = (2 * Math.PI) / respuesta; const k = w * w; const c = 2 * amort * w;
  const chico = Math.max(1e-4, Math.abs(a - de) * 0.0015);
  let x = de; let vel = v; let antes = performance.now(); let id = 0;
  const paso = (t) => {
    const dt = Math.min(0.034, Math.max(0.001, (t - antes) / 1000)); antes = t;
    const n = Math.ceil(dt / 0.004); const h = dt / n;
    for (let i = 0; i < n; i += 1) { vel += (-k * (x - a) - c * vel) * h; x += vel * h; }
    if (Math.abs(x - a) < chico && Math.abs(vel) < chico * 12) { mueve(a, 0); fin?.(); return; }
    mueve(x, vel); id = requestAnimationFrame(paso);
  };
  id = requestAnimationFrame(paso);
  return () => cancelAnimationFrame(id);
}
export const liga = (d, tope = 120) => (d <= 0 ? d : tope * (1 - 1 / ((d * 0.55) / tope + 1))); // jala más y avanza menos
export const mezcla = (a, b, p) => a + (b - a) * p;

// cuánto está encogido el teléfono (1 a pantalla completa)
export const escalaDe = (el) => { const r = el.getBoundingClientRect(); return el.offsetWidth ? r.width / el.offsetWidth : 1; };
// dónde está algo dentro de la pantalla del teléfono, en puntos de la app
export function lugarDe(el, raiz = el?.closest('.ap')) {
  if (!el?.isConnected || !raiz) return null;
  const k = escalaDe(raiz); const a = raiz.getBoundingClientRect(); const b = el.getBoundingClientRect();
  if (!b.width) return null;
  return { x: (b.left - a.left) / k, y: (b.top - a.top) / k, w: b.width / k, h: b.height / k };
}

// ── gestos ──────────────────────────────────────────────────────────────────
// Un solo dueño a la vez: el primero que se queda con el dedo lo tiene hasta soltar.
let dueno = null;
export function arrastre(el, { eje = 'x', puede, inicia, mueve, suelta, soloRaton = false }) {
  const yo = {}; let g = null;
  const baja = (x, y, blanco) => { g = { x, y, k: escalaDe(el), blanco, activo: false, fuera: false, d: 0, v: 0, t: performance.now(), base: 0 }; };
  const sigue = (x, y, ev) => {
    if (!g || g.fuera) return;
    const dx = (x - g.x) / g.k; const dy = (y - g.y) / g.k;
    const a = eje === 'x' ? dx : dy; const b = eje === 'x' ? dy : dx;
    if (!g.activo) {
      if (dueno && dueno !== yo) { g.fuera = true; return; }
      const mio = Math.abs(a) > Math.abs(b) * 1.15;
      // en iPhone hay que avisar desde el primer pixel que no es un scroll
      if (mio && ev.cancelable && ev.type === 'touchmove' && puede(a, g.blanco)) ev.preventDefault();
      if (Math.hypot(dx, dy) < 6) return;
      if (!mio || !puede(a, g.blanco)) { g.fuera = true; return; }
      g.activo = true; g.base = a; dueno = yo; el.dataset.jala = ''; inicia?.(g.blanco);
    }
    if (ev.cancelable) ev.preventDefault();
    const d = a - g.base; const t = performance.now(); const dt = Math.max(1, t - g.t);
    g.v = g.v * 0.55 + ((d - g.d) / dt) * 1000 * 0.45; g.d = d; g.t = t;
    mueve(d, g.v);
  };
  const sube = () => {
    const h = g; g = null; if (!h?.activo) return;
    dueno = null; delete el.dataset.jala;
    suelta(h.d, performance.now() - h.t > 90 ? 0 : h.v);
  };
  const t0 = (ev) => { if (ev.touches.length === 1) baja(ev.touches[0].clientX, ev.touches[0].clientY, ev.target); else { if (g) g.v = 0; sube(); } }; // otro dedo encima: se suelta, para no dejar tomado el gesto
  const t1 = (ev) => sigue(ev.touches[0].clientX, ev.touches[0].clientY, ev);
  const m0 = (ev) => {
    if (ev.button || /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return;
    baja(ev.clientX, ev.clientY, ev.target);
    const m1 = (e2) => sigue(e2.clientX, e2.clientY, e2);
    const m2 = () => {
      window.removeEventListener('mousemove', m1); window.removeEventListener('mouseup', m2);
      if (g?.activo) window.addEventListener('click', noClic, { capture: true, once: true }); // arrastrar no es tocar
      setTimeout(() => window.removeEventListener('click', noClic, true), 60);
      sube();
    };
    window.addEventListener('mousemove', m1); window.addEventListener('mouseup', m2);
  };
  const noArrastra = (ev) => ev.preventDefault(); // las fotos no se despegan con el mouse
  el.addEventListener('mousedown', m0); el.addEventListener('dragstart', noArrastra);
  if (!soloRaton) { el.addEventListener('touchstart', t0, { passive: true }); el.addEventListener('touchmove', t1, { passive: false }); el.addEventListener('touchend', sube); el.addEventListener('touchcancel', sube); }
  return () => {
    if (dueno === yo) dueno = null;
    el.removeEventListener('mousedown', m0); el.removeEventListener('dragstart', noArrastra);
    el.removeEventListener('touchstart', t0); el.removeEventListener('touchmove', t1); el.removeEventListener('touchend', sube); el.removeEventListener('touchcancel', sube);
  };
}
const noClic = (ev) => { ev.stopPropagation(); ev.preventDefault(); };

export function useArrastre(ref, op) {
  const puede = useEffectEvent((d, b) => (op.puede ? op.puede(d, b) : true));
  const inicia = useEffectEvent((b) => op.inicia?.(b));
  const mueve = useEffectEvent((d, v) => op.mueve(d, v));
  const suelta = useEffectEvent((d, v) => op.suelta(d, v));
  const { eje } = op;
  useEffect(() => (ref.current ? arrastre(ref.current, { eje, puede, inicia, mueve, suelta }) : undefined), [ref, eje]);
}

// con el mouse también se desliza como con el dedo (en el teléfono ya lo hace el sistema)
export function useDeslizable(ref, eje = 'y') {
  useEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const pos = eje === 'x' ? 'scrollLeft' : 'scrollTop';
    const tope = () => (eje === 'x' ? el.scrollWidth - el.clientWidth : el.scrollHeight - el.clientHeight);
    let ini = 0; let id = 0; let snap = '';
    const parar = () => cancelAnimationFrame(id);
    const quita = arrastre(el, {
      eje, soloRaton: true,
      puede: (d) => (d < 0 ? el[pos] < tope() - 1 : el[pos] > 0.5),
      inicia: () => { parar(); ini = el[pos]; snap = el.style.scrollSnapType; el.style.scrollSnapType = 'none'; },
      mueve: (d) => { el[pos] = ini - d; },
      suelta: (d, v) => {
        let vel = -v; let x = el[pos]; let antes = performance.now();
        const paso = (t) => {
          const dt = Math.min(0.034, (t - antes) / 1000); antes = t; vel *= Math.exp(-3.4 * dt); x += vel * dt; el[pos] = x;
          if (Math.abs(vel) > 24 && x > 0 && x < tope()) id = requestAnimationFrame(paso); else el.style.scrollSnapType = snap;
        };
        id = requestAnimationFrame(paso);
      },
    });
    el.addEventListener('wheel', parar, { passive: true });
    return () => { parar(); quita(); el.removeEventListener('wheel', parar); };
  }, [ref, eje]);
}

// ── la isla: una sola cosa a la vez. `null` la deja en su estado normal ──
let enIsla = null; let reloj = 0; const oyen = new Set();
export function isla(que, ms = 0) {
  clearTimeout(reloj); enIsla = que; oyen.forEach((f) => f());
  if (ms) reloj = setTimeout(() => isla(null), ms);
}
export const useIsla = () => useSyncExternalStore((f) => { oyen.add(f); return () => oyen.delete(f); }, () => enIsla, () => null);

// tic para lo que lleva reloj (solo se repinta quien lo usa)
const tics = new Map();
export function useTic(ms = 1000) {
  useSyncExternalStore((f) => {
    if (!tics.has(ms)) tics.set(ms, { n: 0, oyen: new Set(), id: 0 });
    const t = tics.get(ms); t.oyen.add(f);
    if (!t.id) t.id = setInterval(() => { t.n += 1; t.oyen.forEach((g) => g()); }, ms);
    return () => { t.oyen.delete(f); if (!t.oyen.size) { clearInterval(t.id); t.id = 0; } };
  }, () => tics.get(ms)?.n || 0, () => 0);
}
