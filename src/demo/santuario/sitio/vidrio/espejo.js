import { campo } from './lente';

// EL ESPEJO. Safari (Mac y iPhone) y Firefox no dejan que un filtro doble lo que hay detrás de un elemento, solo desenfocarlo. Aquí se vuelve a pintar en un lienzo lo que pasa por debajo del vidrio
// (fondos, fotos, trazos y letras) y a ese lienzo se le aplica la misma lente, punto por punto. Solo trabaja mientras algo se mueve.
const M = 40; const FONDOS = '.sn-rol :is(main, section, footer)'; const cajas = new WeakMap(); const estilos = new WeakMap(); const trazos = new Map();
const estilo = (el) => { let e = estilos.get(el); if (!e) { const c = getComputedStyle(el); e = { fondo: c.backgroundColor, fit: c.objectFit, pos: c.objectPosition.split(' ').map(parseFloat), color: c.color, letra: `${c.fontStyle} ${c.fontWeight} ${c.fontSize} ${c.fontFamily}`, mayus: c.textTransform === 'uppercase' }; estilos.set(el, e); } return e; };
const opaco = (el) => { let o = 1; for (let x = el, n = 0; x && n < 5; x = x.parentElement, n += 1) if (x.style?.opacity) o *= Number(x.style.opacity); return o; };
/** Los renglones de un texto, medidos una sola vez respecto a su caja. */
function renglones(el, r) {
  const g = cajas.get(el); if (g && Math.abs(g.w - r.width) < 1) return g.l; const l = []; const ra = document.createRange();
  for (const n of el.childNodes) { if (n.nodeType !== 3) continue; const re = /\S+/g; let m; while ((m = re.exec(n.data))) { ra.setStart(n, m.index); ra.setEnd(n, m.index + m[0].length); const q = ra.getBoundingClientRect(); if (!q.width) continue; const u = l[l.length - 1]; const y = q.top - r.top; if (u && Math.abs(u.y - y) < 3) u.t += ` ${m[0]}`; else l.push({ t: m[0], x: q.left - r.left, y, h: q.height }); } }
  cajas.set(el, { w: r.width, l }); return l;
}
function foto(g, el, r) {
  const W = el.naturalWidth || el.videoWidth || el.width; const H = el.naturalHeight || el.videoHeight || el.height; if (!W || !H) return; const e = estilo(el);
  if (e.fit !== 'cover') { g.drawImage(el, r.left, r.top, r.width, r.height); return; }
  const s = Math.max(r.width / W, r.height / H); const w = r.width / s; const h = r.height / s; g.drawImage(el, (W - w) * ((e.pos[0] ?? 50) / 100), (H - h) * ((e.pos[1] ?? 50) / 100), w, h, r.left, r.top, r.width, r.height);
}
function trazo(g, el, r) {
  const b = el.viewBox?.baseVal; if (!b?.width) return; g.save(); g.translate(r.left, r.top); g.scale(r.width / b.width, r.height / b.height); g.fillStyle = estilo(el).color;
  for (const p of el.querySelectorAll('path')) { const d = p.getAttribute('d'); let t = trazos.get(d); if (!t) { t = new Path2D(d); trazos.set(d, t); } g.fill(t, 'evenodd'); } g.restore();
}

export function espejo(lienzo, { radio, bisel, grueso }) {
  const suelto = document.createElement('canvas'); const g = suelto.getContext('2d', { willReadFrequently: true, alpha: false }); const sale = lienzo.getContext('2d'); let vivo = true; let pide = 0; let k = Math.min(window.devicePixelRatio || 1, 1.5) * 0.75; let q = null; let lentos = 0; let vistos = new Set(); let fondos = []; let ojo = null;
  const mide = () => {
    const r = lienzo.getBoundingClientRect(); if (!r.width) return; const c = campo({ w: r.width, h: r.height, radio, bisel, grueso, k }); const SW = Math.ceil((r.width + M * 2) * k); const SH = Math.ceil((r.height + M * 2) * k); suelto.width = SW; suelto.height = SH; lienzo.width = c.W; lienzo.height = c.H; const m = Math.round(M * k);
    const n = c.W * c.H; const de = [1, 0.93, 0.86].map((f) => { const a = new Int32Array(n); for (let o = 0; o < n; o += 1) { const x = Math.min(SW - 1, Math.max(0, Math.round((o % c.W) + m + c.dx[o] * k * f))); const y = Math.min(SH - 1, Math.max(0, Math.round(Math.floor(o / c.W) + m + c.dy[o] * k * f))); a[o] = y * SW + x; } return a; });
    q = { W: c.W, H: c.H, SW, SH, de, im: sale.createImageData(c.W, c.H), alto: r.height, abajo: r.bottom }; q.out = new Uint32Array(q.im.data.buffer); mira();
  };
  // solo lo que cruza la franja de arriba, para no medir toda la página en cada cuadro
  const mira = () => {
    ojo?.disconnect(); vistos = new Set(); fondos = [...document.querySelectorAll(FONDOS)]; ojo = new IntersectionObserver((l) => { l.forEach((e) => (e.isIntersecting ? vistos.add(e.target) : vistos.delete(e.target))); pinta(); }, { rootMargin: `0px 0px ${-Math.max(0, window.innerHeight - (q?.abajo || 80) - M)}px 0px` });
    document.querySelectorAll('.sn-rol :is(img, video, canvas, svg.st-marca, svg.st-logo, h1, h2, h3, p, b, strong, span, dt, dd, summary, small)').forEach((el) => { if (!el.closest('.sn-cab') && (el.matches('img, video, canvas, svg') || [...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim()))) ojo.observe(el); });
  };
  const dibuja = () => {
    pide = 0; if (!vivo) return; if (!q) { mide(); if (!q) return; } const t0 = performance.now(); const n = lienzo.getBoundingClientRect(); g.setTransform(k, 0, 0, k, (M - n.left) * k, (M - n.top) * k); g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(n.left - M, n.top - M, n.width + M * 2, n.height + M * 2);
    const toca = (r) => r.bottom > n.top - M && r.top < n.bottom + M && r.width > 0;
    for (const el of fondos) { const e = estilo(el); if (e.fondo === 'rgba(0, 0, 0, 0)' || e.fondo === 'transparent') continue; const r = el.getBoundingClientRect(); if (toca(r)) { g.fillStyle = e.fondo; g.fillRect(r.left, r.top, r.width, r.height); } }
    const letras = [];
    for (const el of vistos) { if (!el.isConnected) { vistos.delete(el); continue; } const r = el.getBoundingClientRect(); if (!toca(r)) continue; const o = opaco(el); if (o < 0.02) continue; if (el.matches('img, video, canvas')) { g.globalAlpha = o; try { foto(g, el, r); } catch { /* todavía no carga */ } } else letras.push([el, r, o]); }
    for (const [el, r, o] of letras) { g.globalAlpha = o; if (el.tagName === 'svg') { trazo(g, el, r); continue; } const e = estilo(el); g.font = e.letra; g.fillStyle = e.color; g.textBaseline = 'middle'; for (const l of renglones(el, r)) g.fillText(e.mayus ? l.t.toUpperCase() : l.t, r.left + l.x, r.top + l.y + l.h / 2); }
    const s = new Uint32Array(g.getImageData(0, 0, q.SW, q.SH).data.buffer); const [a, b, c] = q.de; const u = q.out;
    for (let i = 0; i < u.length; i += 1) u[i] = a[i] === c[i] ? s[a[i]] : (s[a[i]] & 0xff) | (s[b[i]] & 0xff00) | (s[c[i]] & 0xff0000) | 0xff000000;
    sale.putImageData(q.im, 0, 0);
    // si el equipo no alcanza, baja la resolución; si ni así, se quita y queda el desenfoque de CSS
    const d = performance.now() - t0; lentos = d > 8 ? lentos + 1 : Math.max(0, lentos - 0.25); if (lentos > 14) { lentos = 0; if (k > 0.5) { k = 0.45; q = null; } else { lienzo.style.display = 'none'; fin(); } }
  };
  const pinta = () => { if (vivo && !pide) pide = requestAnimationFrame(dibuja); }; let espera = 0; const cambia = () => { clearTimeout(espera); espera = setTimeout(() => { q = null; pinta(); }, 120); };
  const reloj = setInterval(() => { if (!document.hidden) pinta(); }, 220); const otra = setInterval(mira, 2600); window.addEventListener('scroll', pinta, { passive: true }); window.addEventListener('resize', cambia); document.fonts?.ready.then(pinta);
  const fin = () => { vivo = false; cancelAnimationFrame(pide); clearInterval(reloj); clearInterval(otra); clearTimeout(espera); ojo?.disconnect(); window.removeEventListener('scroll', pinta); window.removeEventListener('resize', cambia); };
  pinta(); return { fin, pinta };
}
