import { arrastre, enCarrusel, enFija, liga, lugarDe, resorte } from './gestos';

// CÓMO ENTRAN Y SALEN LAS COSAS. Cada motor lleva un solo estado que el resorte mueve de un lugar a otro: por eso se puede agarrar a medio
// camino. Las piezas de React están en Capas.jsx y Paginas.jsx.
const mezcla = (a, b, p) => a + (b - a) * p;
const tope01 = (n) => Math.max(0, Math.min(1, n));

// ── las cuatro pestañas, una junto a la otra ──
export function crearPaginas(el, { inicial, sale = false, alMover, alCambiar }) {
  const hojas = [...el.children]; const N = hojas.length; let pos = inicial; let meta = inicial; let lugar = hojas.map((_, i) => i); let parar = null; let ini = 0;
  const pon = (n) => {
    pos = n; hojas.forEach((h, k) => { const x = lugar[k] - n; h.style.transform = `translate3d(${(x * 100).toFixed(3)}%, 0, 0)`; h.style.visibility = Math.abs(x) < 0.999 ? '' : 'hidden'; });
    const a = Math.max(0, Math.min(N - 1, Math.floor(n))); const en = (s) => { const k = lugar.indexOf(s); return k < 0 ? meta : k; }; alMover(en(a), en(Math.min(N - 1, a + 1)), Math.max(-0.2, Math.min(1.2, n - a)));
  };
  const a = (slot, v = 0, fin) => { parar?.(); parar = resorte({ de: pos, a: slot, v, respuesta: 0.4, amort: 1, mueve: pon, fin: () => { parar = null; fin?.(); } }); };
  const ordena = () => { lugar = hojas.map((_, i) => i); pon(meta); };
  const ir = (j) => {
    if (j === meta) return; if (parar) { parar(); parar = null; ordena(); }
    const c = meta; const s = Math.sign(j - c); meta = j; lugar = hojas.map((_, i) => (i === c ? c : i === j ? c + s : 99)); a(c + s, 0, ordena);   // la pestaña a la que vas siempre llega de junto, aunque esté lejos
  };
  const suelta = (d, v, salto = 1) => { const w = el.clientWidth; const t = Math.max(0, Math.min(N - 1, Math.max(meta - salto, Math.min(meta + salto, Math.round(pos - (v * 0.17) / w))))); const cambia = t !== meta; meta = t; a(t, -v / w); if (cambia) alCambiar(t); };
  const inicia = () => { parar?.(); parar = null; ini = pos; };
  const mueve = (d) => { const p = ini - d / el.clientWidth; pon(p < 0 ? -liga(-p * 300, 90) / 300 : p > N - 1 ? N - 1 + liga((p - N + 1) * 300, 90) / 300 : p); };
  const libre = () => lugar.every((l, i) => l === i);
  const quita = arrastre(el, { eje: 'x', puede: (d, b) => libre() && !enCarrusel(b, el) && !(sale && d > 0 && meta === 0 && Math.abs(pos) < 0.03), inicia, mueve, suelta });
  pon(inicial);
  return { ir, inicia, mueve, suelta, libre, fin() { parar?.(); quita(); } };
}

// ── una pantalla que nace de lo que tocaste y regresa ahí (la clase), o que entra por la derecha (café, eventos…) ──
const LLENA = { x: 0, y: 0, s: 1, t: 0, r: 0, b: 0, l: 0, q: 0, p: 1, c: 0 }; const CAMPOS = Object.keys(LLENA);
export function crearPantalla(el, { modo, origen, debajo, alCerrar, alFin }) {
  const W = el.offsetWidth; const H = el.offsetHeight; let v = { ...LLENA }; let parar = null; let sale = false; let ini = null; let empuje = 0; let copia = null;
  const rollo = () => el.querySelector('[data-rollo]');
  const pon = (n) => {
    v = n; el.style.transform = `translate3d(${n.x}px, ${n.y}px, 0) scale(${n.s})`; const corta = n.t > 0.5 || n.r > 0.5 || n.b > 0.5 || n.l > 0.5 || n.q > 0.5;
    el.style.clipPath = corta ? `inset(${Math.max(0, n.t)}px ${Math.max(0, n.r)}px ${Math.max(0, n.b)}px ${Math.max(0, n.l)}px round ${Math.max(0, n.q)}px)` : '';
    el.style.setProperty('--dentro', tope01(1.25 - n.c * 1.9).toFixed(3)); if (copia) { copia.style.opacity = tope01(n.c * 2.6 - 1.5); copia.style.display = n.c < 0.55 ? 'none' : ''; }
    debajo?.style.setProperty('--tras', tope01(n.p).toFixed(4));
  };
  const lugar = () => { const o = origen?.isConnected && (origen.closest('.ak-tab')?.dataset.on ?? 'true') === 'true' ? lugarDe(origen, debajo) : null; return o && o.y < H - 30 && o.y + o.h > 60 ? o : null; };
  const cerrada = () => { if (modo === 'lado') return { ...LLENA, x: W, p: 0 }; const o = lugar(); return o ? { x: 0, y: o.y, s: 1, t: 0, l: o.x, r: W - o.x - o.w, b: H - o.h, q: o.h > 300 ? 44 : 24, p: 0, c: 1 } : { ...LLENA, y: H, p: 0 }; };
  const ir = (meta, { vel = 0, respuesta = 0.44, amort = 1, basta, fin } = {}) => { parar?.(); const de = { ...v }; parar = resorte({ de: 0, a: 1, v: vel, respuesta, amort, mueve: (u) => { const n = {}; for (const c of CAMPOS) n[c] = mezcla(de[c], meta[c], u); pon(n); }, basta, fin }); };
  // lo que tocaste, calcado: al abrir se desvanece y al cerrar vuelve a salir, como esté en ese momento (si ya reservaste, ya cambió)
  const calca = (o) => { const c = origen.cloneNode(true); c.className += ' ak-copia'; c.inert = true; c.style.cssText = `left:${o.x}px;width:${o.w}px;height:${o.h}px`; c.dataset.copia = ''; return c; };
  const salir = () => { if (sale) return; sale = true; el.inert = true; if (copia) { const o = lugar(); if (o) { const c = calca(o); c.style.display = 'none'; copia.replaceWith(c); copia = c; } } const m = cerrada(); ir(m, { vel: empuje, respuesta: modo === 'lado' ? 0.36 : 0.4, amort: modo === 'lado' ? 1 : 0.94, basta: (u) => u > 0.996, fin: () => { if (origen) origen.style.visibility = ''; alFin(); } }); };
  const inicia = () => { parar?.(); ini = { ...v }; };
  const mueve = (eje) => (d) => {
    if (modo === 'lado') { const x = Math.max(0, ini.x + d); pon({ ...LLENA, x, p: 1 - x / W }); return; }
    const k = Math.max(0, d); const s = 1 - Math.min(0.26, k / 1200); const x = W * (1 - s) * 0.5; const y = H * (1 - s) * 0.34;
    pon({ ...LLENA, s, x: eje === 'x' ? x + liga(k, 260) * 0.8 : x, y: eje === 'y' ? y + liga(k, 300) * 0.8 : y, q: Math.min(46, k * 0.6), p: 1 - Math.min(0.5, k / 420) });
  };
  const suelta = (d, vel) => { if (d + vel * 0.18 > (modo === 'lado' ? W * 0.4 : 120)) { empuje = Math.min(8, Math.max(0, vel / (modo === 'lado' ? W : 480))); alCerrar(); } else ir(LLENA, { respuesta: 0.34, amort: 0.84 }); };
  const gestos = [arrastre(el, { eje: 'x', puede: (d, b) => !sale && d > 0 && !enCarrusel(b, el) && !enFija(b, el), inicia, mueve: mueve('x'), suelta })];
  if (modo === 'zoom') gestos.push(arrastre(el, { eje: 'y', puede: (d) => !sale && d > 0 && (rollo()?.scrollTop || 0) <= 0, inicia, mueve: mueve('y'), suelta }));
  const o = modo === 'zoom' ? lugar() : null;
  if (o) { copia = calca(o); el.append(copia); }
  if (debajo) debajo.dataset.tras = modo; pon(cerrada()); if (o) origen.style.visibility = 'hidden';
  let id = requestAnimationFrame(() => { id = requestAnimationFrame(() => { if (!sale) ir(LLENA, { respuesta: modo === 'lado' ? 0.42 : 0.46, amort: modo === 'lado' ? 1 : 0.9 }); }); });   // primero se pinta, luego se mueve
  return { salir, fin() { cancelAnimationFrame(id); parar?.(); gestos.forEach((g) => g()); copia?.remove(); if (origen) origen.style.visibility = ''; if (debajo) { debajo.style.removeProperty('--tras'); delete debajo.dataset.tras; } } };
}

// ── la hoja que sube desde abajo y se jala para cerrar ──
export function crearHoja(el, { velo, fondo, alCerrar, alFin }) {
  let y = 0; let parar = null; let sale = false; let alto = el.offsetHeight; let ini = 0; let empuje = 0; const FUERA = 30; const rollo = () => el.querySelector('[data-rollo]');
  const pon = (n) => { y = n; el.style.transform = `translate3d(0, ${n.toFixed(2)}px, 0)`; const p = tope01(1 - n / (alto + FUERA)); velo.style.opacity = p; fondo?.style.setProperty('--hoja', p.toFixed(4)); };
  const ir = (a, { vel = 0, respuesta = 0.42, amort = 1, basta, fin } = {}) => { parar?.(); parar = resorte({ de: y, a, v: vel, respuesta, amort, mueve: pon, basta, fin }); };
  const quita = arrastre(el, {
    eje: 'y', puede: (d, b) => { if (sale) return false; const r = rollo(); return !r.contains(b) || (d > 0 && r.scrollTop <= 0) || (r.scrollHeight <= r.clientHeight + 1); },
    inicia: () => { parar?.(); ini = y; }, mueve: (d) => pon(ini + d > 0 ? ini + d : -liga(-(ini + d), 34)),
    suelta: (d, v) => { const cierra = y + v * 0.16 > Math.min(alto * 0.4, 260); ir(0, { vel: v, respuesta: 0.36, amort: 0.84 }); if (cierra) { empuje = v; alCerrar(); } },
  });
  const ojo = new ResizeObserver(() => { const h = el.offsetHeight; if (h === alto) return; const dif = h - alto; alto = h; if (!sale && Math.abs(dif) > 2 && y < alto) { pon(y + dif); ir(0, { respuesta: 0.4 }); } });   // si cambia lo de adentro, crece o se encoge sin brincar
  ojo.observe(el); pon(alto + FUERA); if (fondo) fondo.dataset.hoja = ''; ir(0, { respuesta: 0.46, amort: 0.9 });
  return {
    entrar() { if (!sale) return; sale = false; el.inert = false; ir(0, { respuesta: 0.46, amort: 0.9 }); },
    salir() { if (sale) return; sale = true; el.inert = true; ir(alto + FUERA, { vel: Math.max(0, empuje), respuesta: 0.34, basta: (n) => n > alto + FUERA * 0.4, fin: alFin }); },
    fin() { parar?.(); quita(); ojo.disconnect(); fondo?.style.removeProperty('--hoja'); if (fondo) delete fondo.dataset.hoja; },
  };
}

// ── el boleto: baja de arriba, se gira con el dedo y se avienta para guardarlo ──
export function crearBoleto(el, { velo, fondo, alCerrar, alFin, alVoltear }) {
  const giro = el.querySelector('.ak-giro'); const pie = el.querySelector('.ak-boleto-pie'); const H = el.offsetHeight; let y = -H; let g = -28; let parar = null; let pararG = null; let sale = 0; let ini = 0; let iniG = 0; let empuje = 0;
  const pon = (n) => { y = n; const p = tope01(1 - Math.abs(n) / (H * 0.8)); giro.style.setProperty('--y', `${n.toFixed(2)}px`); giro.style.setProperty('--z', `${(n * -0.012).toFixed(2)}deg`); velo.style.opacity = p; if (pie) pie.style.opacity = tope01(1 - Math.abs(n) / 150); fondo?.style.setProperty('--hoja', p.toFixed(4)); };
  const gira = (n) => { g = n; giro.style.setProperty('--g', `${n.toFixed(2)}deg`); };
  const ir = (a, op = {}) => { parar?.(); parar = resorte({ de: y, a, v: op.vel || 0, respuesta: op.respuesta || 0.5, amort: op.amort || 0.82, mueve: pon, basta: op.basta, fin: op.fin }); };
  const irG = (a, v = 0) => { pararG?.(); pararG = resorte({ de: g, a, v, respuesta: 0.55, amort: 0.72, mueve: gira }); alVoltear(Math.abs(Math.round(a / 180)) % 2 === 1); };
  const gestos = [
    arrastre(giro, { eje: 'y', puede: () => !sale, inicia: () => { parar?.(); ini = y; }, mueve: (d) => pon(ini + d), suelta: (d, v) => { const lejos = y + v * 0.16; ir(0, { vel: v }); if (Math.abs(lejos) > 150) { empuje = v; alCerrar(); } } }),
    arrastre(giro, { eje: 'x', puede: () => !sale, inicia: () => { pararG?.(); iniG = g; }, mueve: (d) => gira(iniG + d * 0.85), suelta: (d, v) => { const m = Math.round((g + v * 0.1) / 180) * 180; const c = Math.round(iniG / 180) * 180; irG(Math.max(c - 180, Math.min(c + 180, m)), v * 0.85); } }),
  ];
  if (fondo) fondo.dataset.hoja = ''; pon(-H); gira(-28); ir(0, { respuesta: 0.62, amort: 0.74 }); irG(0);
  return {
    voltear() { irG(Math.round(g / 180) * 180 + 180); },
    entrar() { if (!sale) return; sale = 0; el.inert = false; ir(0); },
    salir() { if (sale) return; sale = 1; el.inert = true; const s = y > 30 || empuje > 200 ? 1 : -1; ir(s * H, { vel: empuje, respuesta: 0.42, amort: 1, basta: (n) => Math.abs(n) > H * 0.96, fin: alFin }); },
    fin() { parar?.(); pararG?.(); gestos.forEach((q) => q()); fondo?.style.removeProperty('--hoja'); if (fondo) delete fondo.dataset.hoja; },
  };
}
