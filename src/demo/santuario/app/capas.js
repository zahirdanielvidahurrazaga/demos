import { arrastre, enCarrusel, enFija, liga, lugarDe, resorte } from '../../alma/movil/gestos';
import { escalaDe } from '../../arda/app/nativo';

// CÓMO SE ENCIMA UNA PANTALLA SOBRE OTRA (Zahir, 1-ene: «que tenga todos los elementos de una app nativa»). Tres maneras: «lado» entra por la derecha y se regresa deslizando; «zoom» crece desde lo que se tocó y vuelve ahí;
// «sube» llega desde abajo y se cierra jalándola. Todo lo mueve un resorte, así que se puede agarrar a medio camino. Nace de crearPantalla, de Studio Alma; aquí la copia de lo que se tocó crece junto con la pantalla, se cierra
// también con dos dedos en el trackpad y la capa de atrás puede ser otra pantalla.
const mezcla = (a, b, p) => a + (b - a) * p; const tope01 = (n) => Math.max(0, Math.min(1, n));
const LLENA = { x: 0, y: 0, s: 1, t: 0, r: 0, b: 0, l: 0, q: 0, p: 1, c: 0 }; const CAMPOS = Object.keys(LLENA);

/** Dos dedos de lado en el trackpad mueven la pantalla igual que un dedo. Al soltar, la Mac sigue mandando el impulso: ese ya no cuenta. De paso, Safari no se regresa de página a media demostración. */
export function rodillo(el, { puede, inicia, mueve, suelta }) {
  let g = null; let sordo = false; let id = 0;
  const calla = () => { sordo = false; if (!g) return; const h = g; g = null; suelta(h.d, 0); };
  const f = (e) => {
    const lado = Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.15; if (e.ctrlKey || (!lado && !g) || enCarrusel(e.target, el)) return;
    e.preventDefault(); e.stopPropagation(); clearTimeout(id); id = setTimeout(calla, 110); if (sordo) return;
    const dx = (-e.deltaX * (e.deltaMode ? 16 : 1)) / (escalaDe(el) || 1); if (!g) { if (Math.abs(dx) < 1.5 || !puede(dx, e.target)) return; g = { d: 0, v: 0, t: performance.now() }; inicia(e.target); }
    const t = performance.now(); g.v = g.v * 0.6 + (dx / Math.max(8, t - g.t)) * 400; g.t = t; g.d += dx; mueve(g.d, g.v);
    if (Math.abs(g.d) > el.clientWidth * 0.42) { const h = g; g = null; sordo = true; suelta(h.d, h.v); }
  };
  el.addEventListener('wheel', f, { passive: false }); return () => { clearTimeout(id); el.removeEventListener('wheel', f); };
}

export function crearCapa(el, { modo, origen, debajo, fija, alCerrar, alFin }) {
  const W = el.offsetWidth; const H = el.offsetHeight; const marco = debajo?.querySelector(':scope > .sc-capa') || debajo; let v = { ...LLENA }; let parar = null; let sale = false; let ini = null; let empuje = 0; let copia = null; let pieza = null; let meta = null;
  const radio = (x) => parseFloat(getComputedStyle(x).borderRadius) || 0;
  const rollo = () => el.querySelector('[data-rollo]');
  const pon = (n) => {
    if (modo === 'sube' && n.y > 0.5) n.q = Math.max(n.q, Math.min(38, n.y * 0.8)); v = n; el.style.transform = `translate3d(${n.x}px, ${n.y}px, 0) scale(${n.s})`; const corta = n.t > 0.5 || n.r > 0.5 || n.b > 0.5 || n.l > 0.5 || n.q > 0.5;
    el.style.clipPath = corta ? `inset(${Math.max(0, n.t)}px ${Math.max(0, n.r)}px ${Math.max(0, n.b)}px ${Math.max(0, n.l)}px round ${Math.max(0, n.q)}px)` : '';
    if (modo === 'zoom') el.style.setProperty('--dentro', tope01(1.15 - n.c * 1.7).toFixed(3));
    if (copia && meta) { // la foto viaja hasta el lugar que ocupa adentro: es la misma, nunca se ven dos
      const u = 1 - n.c; const listo = n.c < 0.012; copia.style.transform = `translate3d(${mezcla(pieza.x, meta.x, u)}px, ${mezcla(pieza.y, meta.y, u) - n.y}px, 0)`; copia.style.width = `${mezcla(pieza.w, meta.w, u)}px`; copia.style.height = `${mezcla(pieza.h, meta.h, u)}px`; copia.style.borderRadius = `${Math.max(0, mezcla(pieza.q, meta.q, u))}px`; copia.style.display = listo ? 'none' : ''; meta.el.style.visibility = listo ? '' : 'hidden';
    } else if (copia) { const w = W - n.l - n.r; if (pieza.sola) { copia.style.transform = `translate3d(${n.l}px, 0, 0)`; copia.style.width = `${w}px`; copia.style.height = `${H - n.b}px`; } else copia.style.transform = `translate3d(${n.l}px, 0, 0) scale(${w / pieza.w})`; copia.style.opacity = tope01(n.c * 2.1 - 0.9); copia.style.display = n.c < 0.42 ? 'none' : ''; }
    debajo?.style.setProperty('--tras', tope01(n.p).toFixed(4));
  };
  const lugar = () => { const o = origen?.isConnected ? lugarDe(origen, marco) : null; return o && o.w > 20 && o.x > -20 && o.x + o.w < W + 20 && o.y < H - 40 && o.y + o.h > 70 ? o : null; };
  const cerrada = () => { if (modo === 'lado') return { ...LLENA, x: W, p: 0 }; const o = modo === 'zoom' && lugar(); return o ? { ...LLENA, y: o.y, l: o.x, r: W - o.x - o.w, b: H - o.h, q: Math.min(44, radio(origen) || radio(origen.querySelector('img') || origen)), p: 0, c: 1 } : { ...LLENA, y: H, q: 38, p: 0 }; };
  const ir = (meta, { vel = 0, respuesta = 0.44, amort = 1, basta, fin } = {}) => { parar?.(); const de = { ...v }; parar = resorte({ de: 0, a: 1, v: vel, respuesta, amort, mueve: (u) => { const n = {}; for (const c of CAMPOS) n[c] = mezcla(de[c], meta[c], u); pon(n); }, basta, fin }); };
  // a dónde llega la foto: lo que adentro va marcado con `data-llega`
  const llegada = () => { const x = el.querySelector('[data-llega]'); const p = x && lugarDe(x, el); return p && p.w > 20 && p.y < H - 80 && p.y + p.h > 90 ? { ...p, el: x, q: radio(x) } : null; };
  // lo que se tocó, calcado: si es una foto va la foto sola; si no, la tarjeta completa. Al cerrar se vuelve a calcar, por si ya cambió.
  const calca = (o) => {
    const im = origen.matches('img') ? origen : origen.querySelector('img'); const sola = im && !origen.textContent.trim(); let c;
    if (sola) { c = new Image(); c.src = im.currentSrc || im.src; c.alt = ''; c.style.cssText = `object-fit:cover;object-position:${getComputedStyle(im).objectPosition};`; } else { c = origen.cloneNode(true); c.inert = true; c.removeAttribute('id'); }
    c.classList.add('sn-copia'); c.style.width = `${o.w}px`; c.style.height = `${o.h}px`; pieza = { ...o, sola, q: radio(im && sola ? im : origen) || radio(origen) }; if (meta) meta.el.style.visibility = ''; meta = sola ? llegada() : null; return c;
  };
  const suelto = () => { if (origen) origen.style.visibility = ''; if (meta) meta.el.style.visibility = ''; };
  const salir = () => {
    if (sale) return; sale = true; el.inert = true; const o = modo === 'zoom' && lugar(); if (o) { const c = calca(o); c.style.display = 'none'; copia?.remove(); el.append(c); copia = c; origen.style.visibility = 'hidden'; } else { copia?.remove(); copia = null; suelto(); }
    ir(cerrada(), { vel: empuje, respuesta: modo === 'lado' ? 0.36 : 0.4, amort: modo === 'lado' || !o ? 1 : 0.9, basta: (u) => u > 0.996, fin: () => { suelto(); alFin(); } });
  };
  const inicia = () => { parar?.(); ini = { ...v }; };
  const mueve = (eje) => (d) => {
    if (modo === 'lado') { const x = Math.max(0, ini.x + d); pon({ ...LLENA, x, p: 1 - x / W }); return; } const k = Math.max(0, d);
    if (fija) { pon({ ...LLENA, y: liga(k, 60) * 0.5, q: Math.min(38, k) }); return; }
    if (modo === 'sube' || !origen) { pon({ ...LLENA, y: k, q: Math.min(38, k * 0.8), p: 1 - Math.min(1, k / H) }); return; }
    const s = 1 - Math.min(0.26, k / 1200); const x = W * (1 - s) * 0.5; const y = H * (1 - s) * 0.34; pon({ ...LLENA, s, x: eje === 'x' ? x + liga(k, 260) * 0.8 : x, y: eje === 'y' ? y + liga(k, 300) * 0.8 : y, q: Math.min(46, k * 0.6), p: 1 - Math.min(0.5, k / 420) });
  };
  const suelta = (d, vel) => { if (!fija && d + vel * 0.18 > (modo === 'lado' ? W * 0.4 : 120)) { empuje = Math.min(8, Math.max(0, vel / (modo === 'lado' ? W : 480))); alCerrar(); } else ir(LLENA, { respuesta: 0.34, amort: 0.84 }); };
  const quitan = [];
  if (modo !== 'sube') { const op = { puede: (d, b) => !sale && !fija && d > 0 && !enCarrusel(b, el) && !enFija(b, el), inicia, mueve: mueve('x'), suelta }; quitan.push(arrastre(el, { eje: 'x', ...op }), rodillo(el, op)); } else quitan.push(rodillo(el, { puede: () => false }));
  if (modo !== 'lado') quitan.push(arrastre(el, { eje: 'y', puede: (d, b) => { const r = rollo(); return !sale && d > 0 && (!r?.contains(b) || r.scrollTop <= 0); }, inicia, mueve: mueve('y'), suelta }));
  const o = modo === 'zoom' ? lugar() : null; if (o) { copia = calca(o); el.append(copia); } if (debajo) debajo.dataset.tras = modo; pon(cerrada()); if (o) origen.style.visibility = 'hidden';
  let id = requestAnimationFrame(() => { id = requestAnimationFrame(() => { if (!sale) ir(LLENA, { respuesta: modo === 'lado' ? 0.42 : 0.48, amort: modo === 'lado' ? 1 : 0.88 }); }); }); // primero se pinta, luego se mueve
  return { salir, fin() { cancelAnimationFrame(id); parar?.(); quitan.forEach((q) => q()); copia?.remove(); suelto(); if (debajo) { debajo.style.removeProperty('--tras'); delete debajo.dataset.tras; } } };
}

/** Jalar hacia abajo estando hasta arriba: la pantalla se estira, la foto crece y, si se pasa de la raya, se actualiza. Con dedo, mouse o trackpad. */
export function crearTiron(el, { mundo, alJalar }) {
  const LISTO = 74; let y = 0; let parar = null; let ini = 0; let ocupado = false; let id = 0; let rueda = false; let ult = 0; const pon = (n) => { y = n; if (n > 0.05) el.style.setProperty('--tira', n.toFixed(2)); else el.style.removeProperty('--tira'); mundo.style.setProperty('--tira', n.toFixed(2)); mundo.toggleAttribute('data-lista', n > LISTO && !ocupado); };
  const regresa = (a = 0, fin) => { parar?.(); parar = resorte({ de: y, a, respuesta: 0.42, amort: 0.9, mueve: pon, fin }); };
  const suelta = () => { if (y > LISTO && !ocupado) { ocupado = true; mundo.toggleAttribute('data-gira', true); regresa(56); alJalar().finally(() => { ocupado = false; mundo.toggleAttribute('data-gira', false); regresa(); }); } else regresa(ocupado ? 56 : 0); };
  const arriba = () => el.scrollTop <= 0 && !ocupado; const quita = arrastre(el, { eje: 'y', puede: (d, b) => arriba() && d > 0 && !enFija(b, el), inicia: () => { parar?.(); ini = y; }, mueve: (d) => pon(Math.max(0, liga(ini + d, 230))), suelta });
  const f = (e) => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; if (!rueda && (!arriba() || e.deltaY > -3)) return; if (!rueda) { if (performance.now() - ult < 260) return; rueda = true; ini = 0; parar?.(); } e.preventDefault(); ini = Math.max(0, ini - e.deltaY * 0.55); pon(liga(ini, 200)); clearTimeout(id); id = setTimeout(() => { rueda = false; suelta(); }, 90); };
  const baja = () => { if (el.scrollTop > 0) ult = performance.now(); }; // si viene subiendo con impulso, llegar arriba no es jalar
  el.addEventListener('wheel', f, { passive: false }); el.addEventListener('scroll', baja, { passive: true });
  return () => { parar?.(); clearTimeout(id); quita(); el.removeEventListener('wheel', f); el.removeEventListener('scroll', baja); };
}
