import { arrastre, escalaDe, liga, lugarDe, mezcla, resorte } from './nativo';

// ─────────────────────────────────────────────────────────────────────────────
// CÓMO ENTRAN Y SALEN LAS PANTALLAS (23-dic-2026)
//   · «zoom»: la pantalla nace del cuadro que tocaste y al cerrarla regresa a su
//     clavo. Se cierra jalando hacia abajo o hacia la derecha desde donde sea.
//   · «lado»: entra por la derecha; se regresa deslizando.
// Todo es un solo estado que un resorte lleva de un lugar a otro, así que se puede
// agarrar a medio camino y sigue a la velocidad del dedo.
// ─────────────────────────────────────────────────────────────────────────────

const LLENA = { x: 0, y: 0, s: 1, t: 0, r: 0, b: 0, l: 0, q: 0, o: 1, p: 1 };
const CAMPOS = Object.keys(LLENA);

// ¿el dedo está sobre algo que todavía se puede deslizar de lado?
const enCarrusel = (el, tope) => {
  for (let x = el; x && x !== tope; x = x.parentElement) if (x.scrollWidth > x.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(x).overflowX)) return true;
  return false;
};

export function crearPantalla(el, { modo, origen, vuelta, alSalir }) {
  const W = el.offsetWidth; const H = el.offsetHeight;
  const debajo = el.previousElementSibling;
  let v = { ...LLENA }; let parar = null; let sale = false; let ini = null;
  const rollo = () => el.querySelector('[data-rollo]');

  const pon = (n) => {
    v = n;
    el.style.transform = n.x || n.y || n.s !== 1 ? `translate3d(${n.x}px, ${n.y}px, 0) scale(${n.s})` : '';
    const recorte = n.t || n.r || n.b || n.l || n.q;
    el.style.clipPath = recorte ? `inset(${Math.max(0, n.t)}px ${Math.max(0, n.r)}px ${Math.max(0, n.b)}px ${Math.max(0, n.l)}px round ${n.q}px)` : '';
    el.style.opacity = n.o < 1 ? Math.max(0, n.o) : '';
    debajo?.style.setProperty('--tras', Math.max(0, Math.min(1, n.p)).toFixed(4));
  };
  let clavo = origen; // de dónde salió y a dónde regresa
  const cerrada = () => {
    if (modo === 'lado') return { ...LLENA, x: W, p: 0 };
    const cuadro = el.querySelector('[data-heroe]'); const o = lugarDe(clavo);
    if (!cuadro || !o || o.y > H - 20 || o.y + o.h < 40) return { ...LLENA, s: 0.88, x: W * 0.06, y: H * 0.12, o: 0, p: 0, q: 44 };
    const k = escalaDe(el) || 1; const a = el.getBoundingClientRect(); const c = cuadro.getBoundingClientRect();
    const h = { x: (c.left - a.left) / k, y: (c.top - a.top) / k, w: c.width / k, h: c.height / k };
    const s = o.w / h.w;
    return { x: o.x - h.x * s, y: o.y - h.y * s, s, t: h.y, l: h.x, r: W - h.x - h.w, b: H - h.y - h.h, q: 0, o: 1, p: 0 };
  };
  const ir = (meta, { vel = 0, respuesta = 0.44, amort = 1, fin } = {}) => {
    parar?.(); const de = { ...v };
    parar = resorte({ de: 0, a: 1, v: vel, respuesta, amort, mueve: (u) => { const n = {}; for (const c of CAMPOS) n[c] = mezcla(de[c], meta[c], u); pon(n); }, fin });
  };
  const salir = (vel = 0) => {
    if (sale) return; sale = true; el.inert = true;
    if (vuelta) { const otro = vuelta(); if (otro !== clavo) { if (clavo) clavo.style.visibility = ''; clavo = otro; if (clavo) clavo.style.visibility = 'hidden'; } }
    ir(cerrada(), { vel, respuesta: modo === 'zoom' ? 0.4 : 0.36, fin: () => { if (clavo) clavo.style.visibility = ''; alSalir(); } });
  };

  // jalar para regresar
  const gestos = [];
  const mueve = (eje) => (d) => {
    if (modo === 'lado') { pon({ ...LLENA, x: Math.max(0, ini.x + d), p: 1 - Math.max(0, ini.x + d) / W }); return; }
    const x = Math.max(0, d); const s = 1 - Math.min(0.3, x / 1100);
    const libre = eje === 'x' ? { x: W * (1 - s) * 0.5 + liga(x, 260) * 0.8, y: H * (1 - s) * 0.5 } : { x: W * (1 - s) * 0.5, y: H * (1 - s) * 0.35 + liga(x, 300) * 0.8 };
    pon({ ...LLENA, ...libre, s, q: Math.min(46, x * 0.6), p: 1 - Math.min(0.5, x / 420) });
  };
  const suelta = (d, vel) => {
    if (d + vel * 0.18 > (modo === 'lado' ? W * 0.42 : 130)) salir(Math.min(8, Math.max(0, vel / (modo === 'lado' ? W : 420))));
    else ir(LLENA, { respuesta: 0.34, amort: 0.86 });
  };
  const inicia = () => { parar?.(); ini = { ...v }; };
  gestos.push(arrastre(el, { eje: 'x', puede: (d, b) => !sale && d > 0 && !enCarrusel(b, el), inicia, mueve: mueve('x'), suelta }));
  if (modo === 'zoom') gestos.push(arrastre(el, { eje: 'y', puede: (d, b) => !sale && d > 0 && (rollo()?.scrollTop || 0) <= 0 && !b.closest('[data-pie]'), inicia, mueve: mueve('y'), suelta }));

  if (debajo) debajo.dataset.tras = modo;
  pon(cerrada());
  if (origen) origen.style.visibility = 'hidden';
  ir(LLENA, { respuesta: modo === 'zoom' ? 0.5 : 0.42, amort: modo === 'zoom' ? 0.9 : 1 });

  return {
    salir,
    fin() { parar?.(); gestos.forEach((g) => g()); if (clavo) clavo.style.visibility = ''; if (debajo) { debajo.style.removeProperty('--tras'); delete debajo.dataset.tras; } },
  };
}

// ── la hoja que sube desde abajo ────────────────────────────────────────────
export function crearHoja(el, { velo, fondo, alSalir }) {
  let y = 0; let parar = null; let sale = false; let alto = el.offsetHeight; let ini = 0;
  const rollo = () => el.querySelector('[data-rollo]');
  const pon = (n) => {
    y = n; el.style.transform = `translate3d(0, ${n}px, 0)`;
    const p = Math.max(0, Math.min(1, 1 - n / (alto + 24))); velo.style.opacity = p; fondo?.style.setProperty('--hoja', p.toFixed(4));
  };
  const ir = (a, { vel = 0, respuesta = 0.4, amort = 1, fin } = {}) => { parar?.(); parar = resorte({ de: y, a, v: vel, respuesta, amort, mueve: pon, fin }); };
  const salir = (vel = 0) => { if (sale) return; sale = true; el.inert = true; ir(alto + 24, { vel, respuesta: 0.34, fin: alSalir }); };
  const quita = arrastre(el, {
    eje: 'y',
    puede: (d, b) => { if (sale) return false; const r = rollo(); const arriba = b.closest('[data-asa]') || !r || !r.contains(b); return arriba || (d > 0 && r.scrollTop <= 0); },
    inicia: () => { parar?.(); ini = y; },
    mueve: (d) => pon(ini + d > 0 ? ini + d : -liga(-(ini + d), 26)),
    suelta: (d, v) => { if (y + v * 0.16 > alto * 0.38) salir(v); else ir(0, { vel: v, respuesta: 0.36, amort: 0.86 }); },
  });
  // si cambia lo de adentro, la hoja crece o se encoge sin brincar
  const ojo = new ResizeObserver(() => { const h = el.offsetHeight; if (h === alto) return; const dif = h - alto; alto = h; if (!sale && Math.abs(dif) > 2) { pon(y + dif); ir(0, { respuesta: 0.38 }); } });
  ojo.observe(el);
  pon(alto + 24); ir(0, { respuesta: 0.46, amort: 0.92 });
  return { salir, fin() { parar?.(); quita(); ojo.disconnect(); fondo?.style.removeProperty('--hoja'); } };
}
