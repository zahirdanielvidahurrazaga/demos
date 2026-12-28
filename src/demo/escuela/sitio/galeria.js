import { GRADOS } from '../datos';
import { HOJAS } from '../hojas';
import { QUIETO, tope } from '../util';
import { brochazo } from './brocha';

// ─────────────────────────────────────────────────────────────────────────────
// EL LUGAR — las nueve hojas del logo son ventanas a la escuela.
// Al bajar, la cámara sale de la fachada (que llena la pantalla) hasta que se ve
// el árbol completo. Al tocar una hoja, esa ventana se abre; de una foto a otra
// se pasa con la misma brocha del resto del sitio.
// `f` = qué punto de la foto no se puede cortar.
// ─────────────────────────────────────────────────────────────────────────────
export const LUGARES = [
  { foto: 'juego', titulo: 'El patio de kínder', texto: 'Troncos, sogas y arena. Los chicos tienen el suyo, lejos de los balonazos.', f: [0.5, 0.42] },
  { foto: 'barro', titulo: 'El taller de barro', texto: 'Cada quien modela al animal de su grado y en junio los hornean todos juntos.', f: [0.5, 0.4] },
  { foto: 'fachada', titulo: 'La fachada', texto: 'Ladrillo de Cuachayotla, hecho a mano, y una sola puerta: se entra y se sale por ahí.', f: [0.5, 0.5] },
  { foto: 'aula', titulo: 'Un salón', texto: 'Bancas en herradura para que todos se vean, ventanas que sí se abren y en la pared solo lo que hacen ellos.', f: [0.5, 0.5] },
  { foto: 'corredor', titulo: 'El corredor', texto: 'Casi siempre hay un suéter olvidado. Lupita los guarda hasta el viernes.', f: [0.5, 0.5] },
  { foto: 'patio', titulo: 'El patio', texto: 'Todo pasa debajo del amate: el recreo, los honores, la ofrenda y las juntas.', f: [0.5, 0.5] },
  { foto: 'rosca', titulo: 'La rosca', texto: 'El día que regresan en enero se parte bajo el árbol, con las familias.', f: [0.5, 0.5] },
  { foto: 'copa', titulo: 'El amate', texto: 'Estaba antes que la escuela. Los salones se acomodaron para no tocarle las raíces.', f: [0.5, 0.6] },
  { foto: 'kinder', titulo: 'El salón de kínder', texto: 'Un papel para todos y un solo color. Así se aprende a compartir el azul.', f: [0.5, 0.5] },
];
const FACHADA = 2; const N = 40;
const mix = (a, b, t) => a + (b - a) * t; const suave = (t) => t * t * (3 - 2 * t);

// la hoja del logo y la ventana abierta van con los mismos puntos: por eso una se vuelve la otra
const CURVA = (() => {
  const c = (p, t) => { const u = 1 - t; return [0, 1].map((j) => u ** 3 * p[0][j] + 3 * u * u * t * p[1][j] + 3 * u * t * t * p[2][j] + t ** 3 * p[3][j]); };
  const l = []; [[[-13.6, 0], [-9, -7.4], [5, -8.6], [13.6, 0]], [[13.6, 0], [5, 8.6], [-9, 7.4], [-13.6, 0]]].forEach((p) => { for (let i = 0; i < N * 3; i += 1) l.push(c(p, i / (N * 3))); }); return l;
})();
const hoja = (x, y, giro, k) => { const c = Math.cos(giro); const s = Math.sin(giro); return CURVA.map(([u, v]) => [x + (u * c - v * s) * k, y + (u * s + v * c) * k]); };
function ventana([x, y, w, h], r, espejo) {
  const l = []; const tramo = (a, e, b, sa, sb) => {   // de punta a punta, pasando por la esquina redonda e
    const p = [e[0] + sa[0] * r, e[1] + sa[1] * r]; const q = [e[0] + sb[0] * r, e[1] + sb[1] * r];
    for (let i = 0; i < N; i += 1) l.push([mix(a[0], p[0], i / N), mix(a[1], p[1], i / N)]);
    for (let i = 0; i < N; i += 1) { const t = i / N; const u = 1 - t; l.push([u * u * p[0] + 2 * u * t * e[0] + t * t * q[0], u * u * p[1] + 2 * u * t * e[1] + t * t * q[1]]); }
    for (let i = 0; i < N; i += 1) l.push([mix(q[0], b[0], i / N), mix(q[1], b[1], i / N)]);
  };
  const [tl, tr, br, bl] = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  if (espejo) { tramo(tl, tr, br, [-1, 0], [0, 1]); tramo(br, bl, tl, [1, 0], [0, -1]); } else { tramo(bl, tl, tr, [0, 1], [1, 0]); tramo(tr, br, bl, [0, -1], [-1, 0]); }
  return l;
}
// cuánto tiene que crecer la hoja para tapar una pantalla de w × h
function llena(w, h) { let k = 1; const arriba = CURVA.slice(0, N * 3); const cabe = (q) => [-1, 1].every((s) => { const x = (s * w) / 2 / q; const p = arriba.findIndex((c) => c[0] > x); return p > 0 && -arriba[p][1] > h / 2 / q; }); while (!cabe(k) && k < 4000) k *= 1.04; return k * 1.03; }

export function crearGaleria(lienzo, { alCambiar } = {}) {
  const ctx = lienzo.getContext('2d'); const chicas = []; const grandes = []; let W = 1; let H = 1; let dpr = 1; let movil = false; let barra = 0;
  let p = QUIETO ? 1 : 0; let foco = -1; let de = -1; let a = 0; let meta = 0; let cambia = 1; let lado = 1; let sobre = -1; const crece = LUGARES.map(() => 1); let raf = 0; let ve = false; let antes = 0; let M = 60;
  const base = () => { const h = movil ? Math.min((W * 0.94) / 0.92, H * 0.56) : Math.min((H - barra) * 0.9, (W * 0.5) / 0.92); return { u: h / 100, cx: movil ? W / 2 : W * 0.7, cy: movil ? barra + 20 + h / 2 : barra + (H - barra) / 2 }; };
  const sitio = (i, b = base()) => [b.cx + (HOJAS[i][0] - 50) * b.u, b.cy + (HOJAS[i][1] - 50) * b.u];
  function marco(i) {
    const im = chicas[i]; const parado = im ? im.height > im.width : false;
    if (movil) return [0, 0, W, Math.round(H * 0.6)];
    const m = tope(W * 0.04, 20, 60); const alto = H - barra - 52; const w = parado ? Math.min((alto * 2) / 3, W * 0.46) : Math.min(W * 0.62, alto * 1.5); const h = parado ? w * 1.5 : w / 1.5; return [W - m - w, barra + 24 + (alto - h) / 2, w, h];
  }
  const radio = () => (movil ? 46 : Math.min(120, H * 0.13));
  function foto(i, pts, grande) {
    const im = (grande && grandes[i]) || chicas[i]; let x0 = W; let y0 = H; let x1 = 0; let y1 = 0; pts.forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
    x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(W, x1); y1 = Math.min(H, y1); const w = x1 - x0; const h = y1 - y0; if (w <= 0 || h <= 0) return;
    if (!im) { ctx.fillStyle = GRADOS[i].papel; ctx.fillRect(x0, y0, w, h); return; }
    const z = Math.max(w / im.width, h / im.height) * 1.02; const iw = im.width * z; const ih = im.height * z; const [fx, fy] = LUGARES[i].f;
    ctx.drawImage(im, x0 + tope(w / 2 - iw * fx, w - iw, 0), y0 + tope(h / 2 - ih * fy, h - ih, 0), iw, ih);
  }
  const traza = (pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); };
  function pinta(t) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); const b = base(); const e = suave(p); const m = M ** (1 - e); const q = (m - 1) / (M - 1); const [fx, fy] = sitio(FACHADA, b);
    const cx = mix(fx, W / 2, q); const cy = mix(fy, H / 2, q); const o = suave(a); const [ox, oy] = foco >= 0 ? sitio(foco, b) : [0, 0];
    const de1 = (i) => {
      const [x, y] = sitio(i, b); const lejos = foco >= 0 && i !== foco ? 1 + o * 1.4 : 1; const viento = QUIETO ? 0 : (Math.sin(t / 1100 + i * 1.9) * 0.028) / m; const k = b.u * m * lejos * crece[i];
      return hoja((foco >= 0 ? ox + (x - ox) * lejos - fx : x - fx) * m + cx, (foco >= 0 ? oy + (y - oy) * lejos - fy : y - fy) * m + cy, (HOJAS[i][2] * Math.PI) / 180 + viento, k);
    };
    const orden = LUGARES.map((_, i) => i).filter((i) => i !== foco && i !== sobre); if (sobre >= 0 && sobre !== foco) orden.push(sobre);
    if (o < 1) orden.forEach((i) => { ctx.save(); ctx.globalAlpha = 1 - tope(o * 1.5); traza(de1(i)); ctx.clip(); foto(i, de1(i), i === FACHADA && m > 1.6); ctx.restore(); });
    if (foco < 0) return;
    const c = suave(cambia); const r1 = marco(foco); const r0 = de >= 0 ? marco(de) : r1; const caja = r1.map((v, j) => mix(r0[j], v, c)); const va = ventana(caja, radio(), HOJAS[foco][2] > 0 && de < 0); const h0 = o < 1 ? de1(foco) : null;
    const pts = h0 ? h0.map((s, j) => [mix(s[0], va[j][0], o), mix(s[1], va[j][1], o)]) : va;
    ctx.save(); traza(pts); ctx.clip();
    if (de >= 0 && cambia < 1) { foto(de, pts, true); const R = Math.hypot(caja[2], caja[3]) / 2; const largo = R * 0.5; ctx.clip(brochazo(caja[0] + caja[2] / 2, caja[1] + caja[3] / 2, 0.95 * lado, -0.3, mix(R + largo * 0.65, -R - largo * 1.05, c), R, largo)); }
    foto(foco, pts, true); ctx.restore();
  }
  const cuadro = (t) => {
    const dt = Math.min(0.05, (t - antes) / 1000); antes = t;
    if (a !== meta) a = tope(a + Math.sign(meta - a) * (dt / 0.75)); if (cambia < 1) cambia = tope(cambia + dt / 0.8); if (a === 0 && meta === 0 && foco >= 0) { foco = -1; de = -1; }
    if (cambia === 1) de = -1;
    crece.forEach((v, i) => { const q = i === sobre && foco < 0 ? 1.3 : 1; crece[i] = Math.abs(q - v) < 0.002 ? q : v + (q - v) * (1 - Math.exp(-11 * dt)); });
    pinta(t); raf = ve ? requestAnimationFrame(cuadro) : 0;
  };
  const una = async (i, grande) => { const l = grande ? grandes : chicas; if (l[i]) return; const im = new Image(); im.src = `/escuela/img/${LUGARES[i].foto}${grande ? '' : '-c'}.webp`; try { await im.decode(); l[i] = im; if (!raf) pinta(performance.now()); } catch { /* se queda el color de su grado */ } };
  return {
    medir() { const r = lienzo.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); movil = W < 820; barra = parseFloat(getComputedStyle(lienzo).getPropertyValue('--am-barra')) || 0; dpr = Math.min(window.devicePixelRatio || 1, 2); lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr); M = Math.max(4, llena(W, H) / base().u); pinta(performance.now()); },
    ir(x) { if (!QUIETO) p = tope(x); if (!raf) pinta(performance.now()); },
    abre(i, hacia = 1) { una(i, true); if (foco >= 0 && meta === 1) { if (i === foco) return; de = foco; foco = i; lado = hacia; cambia = QUIETO ? 1 : 0; } else { de = -1; foco = i; meta = 1; cambia = 1; if (QUIETO) a = 1; } una((i + 1) % 9, true); alCambiar?.(i); if (QUIETO) pinta(0); },
    cierra() { meta = 0; de = -1; cambia = 1; if (QUIETO) { a = 0; foco = -1; pinta(0); } alCambiar?.(-1); },
    sobre(i) { sobre = i; },
    hojas() { const b = base(); return LUGARES.map((_, i) => { const [x, y] = sitio(i, b); const g = (HOJAS[i][2] * Math.PI) / 180; return { x, y, w: 2 * b.u * Math.hypot(13.6 * Math.cos(g), 6 * Math.sin(g)), h: 2 * b.u * Math.hypot(13.6 * Math.sin(g), 6 * Math.cos(g)) }; }); },
    marco, ver(si) { ve = si; if (si && !raf && !QUIETO) { antes = performance.now(); raf = requestAnimationFrame(cuadro); } },
    async cargar() { await una(FACHADA, false); await Promise.all([una(FACHADA, true), ...LUGARES.map((_, i) => una(i, false))]); if (QUIETO) pinta(0); },
    soltar() { ve = false; cancelAnimationFrame(raf); },
  };
}
