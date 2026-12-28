import { ESCUELA, GRADOS } from '../datos';
import { CREMA, LADRILLOS, NOCHE, ROJO, SOL, arco, pared } from '../ladrillos';
import { fuente } from '../letra';
import { MEDIDAS } from '../medidas';
import { tope } from '../util';

// ─────────────────────────────────────────────────────────────────────────────
// LA PORTADA — todo en un solo lienzo 2D. El scroll es la cámara:
//   0 → ENTRA   la fachada de ladrillitos se acerca, el portón se abre y se pasa
//   ENTRA → …   adentro, el carrusel gira: una parada por grado
// Entre grado y grado la pared se pinta ladrillo por ladrillo del color que sigue.
//
// Color, el menos posible: el castillo es crema y solo el arco de BIENVENIDOS trae todos los colores. Los ladrillos se pintan
// cuando alguien los toca. Adentro manda un solo amigo, el del grado; los demás son siluetas.
//
// El castillo está dibujado para esta demo a partir de cómo es la fachada (torres
// de cono rojo, almenas, ladrillitos, arco de BIENVENIDOS). Los ladrillos suenan:
// `toca(x, y)` dice cuál se tocó.
// ─────────────────────────────────────────────────────────────────────────────
export const ENTRA = 1.35;      // pantallas de scroll para llegar adentro
export const PASO = 0.86;       // pantallas por grado
export const LARGO = ENTRA + PASO * (GRADOS.length - 1) + 0.35;
export const paradaDe = (i) => ENTRA + i * PASO;

const mix = (a, b, t) => a + (b - a) * t; const suave = (t) => t * t * (3 - 2 * t); const LETRAS = 'BIENVENIDOS'.split('');
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const cruza = (a, b, t) => { const p = rgb(a); const q = rgb(b); return `rgb(${p.map((v, i) => Math.round(mix(v, q[i], t))).join(',')})`; };
const oscuro = (h, t = 0.12) => cruza(h, NOCHE, t); const claro = (h, t = 0.5) => cruza(h, '#FFFFFF', t);
const CIELO = '#D9F0FC'; const JUNTA = '#F2E7D0'; const DEL_ARCO = ['#3F74DD', ROJO, SOL, '#58BE6A'];
export function crearCastillo(lienzo, { alAvanzar, quieto } = {}) {
  const x = lienzo.getContext('2d', { alpha: false }); let W = 1; let H = 1; let dpr = 1; let movil = false; let p = 0; let q = 0; let raf = 0; let ve = false; let t0 = 0; let vivo = true;
  const figuras = {}; let logo = null; let E = null; let ondas = []; let notas = []; const brincan = {}; const nace = performance.now();

  // ── preparar ──
  const pinta1 = async (de, alto) => {   // el SVG se vuelve imagen una sola vez, al tamaño en que más grande se va a ver
    const [w, h] = MEDIDAS[de]; const im = new Image(); im.src = `/cricri/amigos/${de}.svg`; await im.decode().catch(() => {}); const k = (alto * dpr) / h; const c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const y = c.getContext('2d'); y.drawImage(im, 0, 0, c.width, c.height);
    const s = document.createElement('canvas'); s.width = c.width; s.height = c.height; const z = s.getContext('2d'); z.drawImage(c, 0, 0); z.globalCompositeOperation = 'source-in'; z.fillStyle = '#fff'; z.fillRect(0, 0, s.width, s.height); figuras[de] = { c, s, w: w / h };
  };
  const cargar = async () => { const alto = E.car.hf * 1.35; await Promise.all(Object.keys(MEDIDAS).map((de) => pinta1(de, de === 'grillo' ? E.grillo.h : alto))); if (ESCUELA.logo) { logo = new Image(); logo.src = ESCUELA.logo; await logo.decode().catch(() => { logo = null; }); } pide(); };

  function medir() {
    const r = lienzo.getBoundingClientRect(); const antes = [W, H]; W = Math.max(1, r.width); H = Math.max(1, r.height); movil = W < 760; dpr = Math.min(window.devicePixelRatio || 1, 2); lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr);
    const suelo = H * (movil ? 0.915 : 0.93); const gw = Math.min(W * (movil ? 0.52 : 0.22), H * (movil ? 0.27 : 0.35)); const gh = gw * (movil ? 1.12 : 0.98); const cx = W / 2; const banda = gw * 0.135; const alto = Math.max(20, gw * 0.125);
    const muro = suelo - Math.max(gh * 0.72, H * (movil ? 0.2 : 0.34)); const par = suelo - gh - banda - alto * 1.25; const pw = gw + banda * 2 + alto * 1.6;
    const tw = Math.max(58, Math.min(W * (movil ? 0.17 : 0.1), H * 0.2)); const torres = [movil ? tw * 0.36 : W * 0.085, movil ? W - tw * 0.36 : W * 0.915]; const alta = Math.min(muro - H * (movil ? 0.13 : 0.12), muro - tw * 0.8);
    const l = [];
    [...pared({ x: -alto, y: muro, w: cx - pw / 2 + alto, h: suelo - muro, alto, semilla: 11, almenas: true }), ...pared({ x: cx + pw / 2, y: muro, w: W - cx - pw / 2 + alto, h: suelo - muro, alto, semilla: 23, almenas: true })].forEach((b) => l.push(b));
    const dentro = (b) => { const rr = gw / 2 + banda * 0.5; const yy = suelo - gh + gw / 2; const qx = tope(cx, b.x, b.x + b.w); const lejos = [b.x, b.x + b.w].every((v) => (b.y + b.h > yy ? Math.abs(v - cx) < rr : Math.hypot(v - cx, b.y - yy) < rr && Math.hypot(v - cx, b.y + b.h - yy) < rr)); return lejos && Math.abs(qx - cx) < rr; };
    pared({ x: cx - pw / 2, y: par, w: pw, h: suelo - par, alto, semilla: 5, almenas: true }).filter((b) => !dentro(b)).forEach((b) => l.push(b));
    const tor = torres.flatMap((tx, i) => pared({ x: tx - tw / 2, y: alta, w: tw, h: suelo - alta, alto, semilla: 40 + i, largo: [1.1, 1.9] }).map((b) => ({ ...b, torre: i })));
    // el nombre va en el cielo, completo: en un renglón entre las torres, o en dos en el celular
    x.font = fuente(200); const mw = x.measureText('Cri').width / 200; const barra = document.querySelector('.cc-barra-demo')?.offsetHeight || 0; const techo = movil ? H * 0.205 : barra + 84; let cri;
    if (movil) { const fs = Math.min(((W - 34) * 0.92) / mw, (par - alto * 1.2 - techo) / 1.62); cri = [{ t: 'Cri', x: cx, y: par - alto * 1.1 - fs * 0.84, fs }, { t: 'Cri', x: cx, y: par - alto * 1.1 - fs * 0.02, fs }]; } else {
      const cabe = torres[1] - torres[0] - tw * 1.5; const fs = Math.min(cabe / (mw * 2 + 0.3), (par - alto * 1.5 - techo) / 0.76); const y = par - alto * 1.5; cri = [{ t: 'Cri Cri', x: cx, y, fs }];
    }
    const R = movil ? W * 0.56 : Math.min(W * 0.3, H * 0.66); const car = { cx: movil ? W * 0.5 : W * 0.7, piso: H * (movil ? 0.9 : 0.885), R, k: 0.2, hf: movil ? Math.min(H * 0.27, W * 0.62) : H * 0.44, poste: movil ? Math.min(H * 0.37, W * 0.86) : H * 0.62 };
    E = { suelo, gw, gh, cx, banda, alto, muro, par, pw, tw, torres, alta, ladrillos: [...l, ...tor], cri, car, Z: Math.max(W / gw, H / gh) * 1.22, foco: [cx, suelo - gh * 0.44], grillo: { h: movil ? gh * 0.8 : gh * 0.92, x: movil ? cx + gw * 0.7 : cx + gw * 1.02, y: suelo + H * 0.035 } };
    if (Math.abs(antes[0] - W) > 2 || Math.abs(antes[1] - H) > 160) cargar(); pide();
  }

  // ── piezas ──
  const pinta = (b) => b.c < 6 && !b.almena && Math.abs(b.x + b.w / 2 - E.cx) > E.gw * 0.86 && ((Math.round(b.x) * 73 + Math.round(b.y) * 151) % 100) < 6;   // los pocos que traen color
  const figura = (de, cx, base, h, { giro = 0, abre = 1, anc = 0.5, sombra = false } = {}) => { const f = figuras[de]; if (!f) return; const w = h * f.w; x.save(); x.translate(cx, base); if (giro) x.rotate(giro); x.scale(abre, 2 - abre); x.drawImage(sombra ? f.s : f.c, -w * anc, -h, w, h); x.restore(); };
  const redondo = (a, b, w, h, r) => { x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
  const nube = (cx, cy, s) => { x.beginPath(); [[-1.1, 0.1, 0.5], [-0.45, -0.28, 0.66], [0.4, -0.12, 0.56], [1.05, 0.14, 0.44]].forEach(([a, b, r]) => { x.moveTo(cx + a * s + r * s, cy + b * s); x.arc(cx + a * s, cy + b * s, r * s, 0, 7); }); x.roundRect(cx - 1.55 * s, cy + 0.02 * s, 3.05 * s, 0.58 * s, 0.29 * s); x.fill(); };

  function ladrillo(b, t) {
    let dy = 0; let br = 0; ondas.forEach((o) => { const d = Math.hypot(b.x + b.w / 2 - o.x, b.y + b.h / 2 - o.y); const k = (t - o.t) * 2.1 - d / (E.alto * 9); if (k > 0 && k < 1 && d < E.alto * 9) { const f = Math.sin(k * Math.PI) * (1 - d / (E.alto * 9)); dy -= f * E.alto * 0.85; br = Math.max(br, f); } });
    // al abrir la página el castillo se arma solo, de abajo hacia arriba
    const s = quieto ? 1 : tope((performance.now() - nace - 120 - (E.suelo - b.y) * 1.5 - (b.f || 0) * 4 - ((b.x * 7) % 90)) / 260); if (s <= 0) return; const m = Math.max(0.8, E.alto * 0.04); const y = b.y + dy + (1 - suave(s)) * -26;
    const base = pinta(b) ? LADRILLOS[b.c] : CREMA; x.globalAlpha = s; x.fillStyle = br ? cruza(base, LADRILLOS[b.c], Math.min(1, br * 1.6)) : base; x.fillRect(b.x + m, y + m, b.w - 2 * m, b.h - 2 * m); x.globalAlpha = 1;
  }
  function torre(i, t) {
    const { tw, torres, alta, suelo, alto } = E; const tx = torres[i]; x.fillStyle = JUNTA; x.fillRect(tx - tw / 2, alta, tw, suelo - alta); E.ladrillos.forEach((b) => b.torre === i && ladrillo(b, t));
    
    const vy = alta + (suelo - alta) * 0.2; x.fillStyle = NOCHE; portal(tx, vy + tw * 0.58, tw * 0.32, tw * 0.54);
    x.fillStyle = CREMA; redondo(tx - tw * 0.6, alta - alto * 0.5, tw * 1.2, alto * 0.9, alto * 0.3); const a = tw * 1.32; const h = tw * (movil ? 1.36 : 1.16); const by = alta - alto * 0.35;
    x.fillStyle = ROJO; x.beginPath(); x.moveTo(tx, by - h); x.quadraticCurveTo(tx + a * 0.26, by - h * 0.34, tx + a / 2, by); x.quadraticCurveTo(tx, by + h * 0.16, tx - a / 2, by); x.quadraticCurveTo(tx - a * 0.26, by - h * 0.34, tx, by - h); x.fill();
    x.fillStyle = 'rgb(27 37 89 / .14)'; x.beginPath(); x.moveTo(tx, by - h); x.quadraticCurveTo(tx + a * 0.26, by - h * 0.34, tx + a / 2, by); x.quadraticCurveTo(tx + a * 0.3, by + h * 0.09, tx + a * 0.12, by + h * 0.085); x.quadraticCurveTo(tx + a * 0.1, by - h * 0.4, tx, by - h); x.fill();
    const o = Math.sin(t * 2.2 + i) * tw * 0.05; x.strokeStyle = NOCHE; x.lineWidth = Math.max(2, tw * 0.035); x.lineCap = 'round'; x.beginPath(); x.moveTo(tx, by - h + 2); x.lineTo(tx, by - h - tw * 0.42); x.stroke(); x.fillStyle = SOL; x.beginPath(); x.moveTo(tx + 1, by - h - tw * 0.42); x.quadraticCurveTo(tx + tw * 0.24, by - h - tw * 0.46 + o, tx + tw * 0.46, by - h - tw * 0.28 + o); x.quadraticCurveTo(tx + tw * 0.22, by - h - tw * 0.2 + o, tx + 1, by - h - tw * 0.12); x.fill();
  }
  const portal = (cx, base, w, h) => { x.beginPath(); arco(cx, base, w, h).forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill(); };

  // cada hoja del portón, con su perspectiva al abrirse. a = 0 cerrada, 1 abierta de par en par
  function porton(a) {
    const { cx, suelo, gw, gh } = E; const r = gw / 2; const ang = a * Math.PI * 0.54; const cy = suelo - gh * 0.5;
    [-1, 1].forEach((s) => {
      const lleva = (u, y) => { const f = 1 - 0.3 * Math.sin(ang) * (u / r); return [cx + s * (r - u * Math.cos(ang)), cy + (y - cy) * f]; };   // u = distancia a la bisagra
      const borde = (u) => { const d = r - u; return suelo - gh + r - Math.sqrt(Math.max(0, r * r - d * d)); }; if (Math.cos(ang) < 0.01) return;
      x.fillStyle = cruza('#FFFFFF', NOCHE, 0.02 + a * 0.12); x.beginPath(); x.moveTo(...lleva(0, suelo)); for (let i = 0; i <= 18; i += 1) x.lineTo(...lleva((r * i) / 18, borde((r * i) / 18))); x.lineTo(...lleva(r, suelo)); x.closePath(); x.fill();
      x.strokeStyle = 'rgb(27 37 89 / .12)'; x.lineWidth = Math.max(1, gw * 0.007); for (let i = 1; i < 6; i += 1) { const u = (r * i) / 6; x.beginPath(); x.moveTo(...lleva(u, suelo)); x.lineTo(...lleva(u, borde(u) + 2)); x.stroke(); }
      if (a < 0.02 && s > 0) { x.beginPath(); x.moveTo(cx, suelo); x.lineTo(cx, suelo - gh); x.stroke(); }
      const [jx, jy] = lleva(r * 0.9, suelo - gh * 0.2); x.fillStyle = SOL; x.beginPath(); x.arc(jx, jy, gw * 0.026, 0, 7); x.fill();
    });
    // en el portón va su logo; mientras no lo haya, un nivel en cada hoja (el nombre ya está en el cielo)
    if (a > 0.22) return; x.save(); x.globalAlpha = 1 - a / 0.22; const y = suelo - gh * 0.5;
    if (logo) { const w = gw * 0.7; const h = Math.min(gh * 0.52, (w * logo.height) / logo.width); x.drawImage(logo, cx - (h * logo.width) / logo.height / 2, y - h / 2, (h * logo.width) / logo.height, h); } else { x.textAlign = 'center'; ESCUELA.nivel.split(' y ').forEach((n, i) => { x.fillStyle = i ? ROJO : '#1E8A40'; x.font = fuente(gw * 0.112, true); x.fillText(n.charAt(0).toUpperCase() + n.slice(1), cx + (i ? 1 : -1) * gw * 0.245, y + gw * 0.02); }); }
    x.restore();
  }
  function arcoLetras() {
    const { cx, suelo, gw, gh, banda } = E; const r = gw / 2 + banda / 2; const y = suelo - gh + gw / 2; x.fillStyle = CREMA; portal(cx, suelo, gw + banda * 2, gh + banda);
    const paso = Math.PI / LETRAS.length; const lado = Math.min(banda * 0.98, r * paso * 0.96); x.textAlign = 'center'; x.textBaseline = 'middle';
    LETRAS.forEach((l, i) => { const a = Math.PI - paso * (i + 0.5); x.save(); x.translate(cx + Math.cos(a) * r, y - Math.sin(a) * r); x.rotate(Math.PI / 2 - a); const c = DEL_ARCO[(i + 1) % 4]; x.fillStyle = c; redondo(-lado / 2, -lado / 2, lado, lado, lado * 0.14); x.fillStyle = c === SOL ? NOCHE : '#fff'; x.font = fuente(lado * 0.74, true); x.fillText(l, 0, lado * 0.05); x.restore(); });
    const n = Math.round((suelo - y) / lado); const h = (suelo - y) / n; for (let i = 0; i < n; i += 1) [-1, 1].forEach((s) => { x.fillStyle = DEL_ARCO[(i + (s > 0 ? 3 : 0)) % 4]; redondo(cx + s * r - lado / 2, y + i * h + 1.5, lado, h - 3, lado * 0.14); }); x.textBaseline = 'alphabetic';
  }

  function fachada(t, a) {
    const { suelo, cx, muro, pw, cri, grillo } = E;
    // La Malinche atrás, que desde Apizaco siempre se ve
    x.fillStyle = '#C8E8FA'; x.beginPath(); x.moveTo(-W, suelo); x.lineTo(-W, H * 0.66); x.bezierCurveTo(W * 0.1, H * 0.62, W * 0.42, H * 0.34, W * 0.56, H * 0.33); x.bezierCurveTo(W * 0.6, H * 0.31, W * 0.64, H * 0.34, W * 0.67, H * 0.36); x.bezierCurveTo(W * 0.8, H * 0.46, W * 1.05, H * 0.6, W * 2, H * 0.66); x.lineTo(W * 2, suelo); x.fill();
    x.fillStyle = '#fff'; nube(W * (movil ? 0.2 : 0.2) + Math.sin(t * 0.07) * 24, H * (movil ? 0.2 : 0.3), movil ? 20 : H * 0.045); if (!movil) nube(W * 0.83 + Math.sin(t * 0.06 + 2) * 30, H * 0.24, H * 0.034);
    const s = quieto ? 1 : tope((performance.now() - nace - 500) / 700); const sube = 1 - (1 - s) ** 3; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    cri.forEach((l) => { x.font = fuente(l.fs); const y = l.y + (1 - sube) * l.fs * 0.9; x.fillStyle = NOCHE; x.fillText(l.t, l.x, y); });
    x.fillStyle = JUNTA; x.fillRect(-W, muro, W * 3, suelo - muro); x.fillRect(cx - pw / 2, E.par, pw, suelo - E.par); E.ladrillos.forEach((b) => b.torre === undefined && ladrillo(b, t));
    torre(0, t); torre(1, t);
    x.fillStyle = '#F7E3B8'; x.fillRect(-W, suelo, W * 3, H);
    arcoLetras(); if (a <= 0) { x.fillStyle = '#FFF'; portal(cx, suelo, E.gw, E.gh); }
    return () => { porton(a); const b = brinco('grillo', t); figura('grillo', grillo.x, grillo.y - Math.abs(Math.sin(t * 2.6)) * grillo.h * 0.025 - b * grillo.h * 0.3, grillo.h, { giro: Math.sin(t * 1.3) * 0.025, abre: 1 - Math.sin(t * 5.2) * 0.008 }); };
  }
  const brinco = (de, t) => { const b = brincan[de]; if (!b) return 0; const k = (t - b) * 1.9; return k > 1 ? 0 : Math.sin(k * Math.PI); };

  // ── adentro ──
  function muroDentro(q1) {
    const i = Math.floor(q1); const k = q1 - i; const A = GRADOS[tope(i, 0, 8)].suave; const B = GRADOS[tope(i + 1, 0, 8)].suave; const h = movil ? 56 : 78; const w = h * 2.3; const e = tope((k - 0.24) / 0.52);
    x.fillStyle = A; x.fillRect(0, 0, W, H); const raya = (c) => { x.strokeStyle = c === NOCHE ? claro(c, 0.05) : oscuro(c, 0.035); x.lineWidth = 2; x.beginPath(); for (let f = 0; f * h < H; f += 1) { x.moveTo(0, f * h); x.lineTo(W, f * h); for (let n = -1; n * w < W; n += 1) { const px = n * w + (f % 2 ? w / 2 : 0); x.moveTo(px, f * h); x.lineTo(px, f * h + h); } } x.stroke(); }; raya(A);
    if (e > 0) { x.fillStyle = B; if (e >= 1) { x.fillRect(0, 0, W, H); raya(B); } else for (let f = 0; f * h < H; f += 1) for (let n = -1; n * w < W + w; n += 1) { const px = n * w + (f % 2 ? w / 2 : 0); const d = (px / W) * 0.55 + (1 - (f * h) / H) * 0.25 + (((n * 37 + f * 71) % 17) / 17) * 0.2; const s = suave(tope((e * 1.24 - d) / 0.24)); if (s > 0) x.fillRect(px + (w * (1 - s)) / 2, f * h + (h * (1 - s)) / 2, w * s + 0.6, h * s + 0.6); } }
    return { c: cruza(A, B, suave(e)), fuerte: cruza(GRADOS[tope(i, 0, 8)].papel, GRADOS[tope(i + 1, 0, 8)].papel, suave(e)), noche: (e < 0.5 ? A : B) === NOCHE };
  }
  function pisoDentro({ noche }) { x.fillStyle = noche ? 'rgb(255 255 255 / .07)' : 'rgb(255 255 255 / .55)'; x.beginPath(); x.ellipse(E.car.cx, E.car.piso + E.car.R * 0.1, E.car.R * 1.45, E.car.R * 0.4, 0, 0, 7); x.fill(); }
  // un solo amigo a todo color, el del grado; los demás van atrás en silueta. El toldo y la tarima, del color del grupo
  function carrusel(q1, t, { fuerte, noche }) {
    const { cx, piso, R, k, hf, poste } = E.car; const n = GRADOS.length; const giro = -((q1 * Math.PI * 2) / n); const ye = R * k; const alto = piso - poste; const D = ye * 0.42; const f1 = noche ? '#3F4C93' : fuerte;
    const tarima = (c, dy, rr) => { x.fillStyle = c; x.beginPath(); x.ellipse(cx, piso + dy, R * rr, ye * rr, 0, 0, Math.PI); x.lineTo(cx - R * rr, piso); x.ellipse(cx, piso, R * rr, ye * rr, 0, Math.PI, 0, true); x.fill(); };
    tarima(f1, D, 1.02); x.fillStyle = CREMA; x.beginPath(); x.ellipse(cx, piso, R * 1.02, ye * 1.02, 0, 0, 7); x.fill();
    const L = GRADOS.map((g, i) => { const a = giro + (i * Math.PI * 2) / n; return { g, i, s: Math.sin(a), z: Math.cos(a) }; }).sort((a, b) => a.z - b.z);
    const uno = ({ g, i, s, z }) => {
      const esc = mix(0.5, 0.7, (z + 1) / 2) + (z > 0 ? z ** 10 * 0.6 : 0); const px = cx + s * R * (movil ? 0.72 : 0.8); const py = piso + z * ye * 0.72; const bob = Math.sin(t * 1.5 + i * 1.9) * hf * 0.026; const w = Math.max(3, R * 0.013) * esc * 1.3; const yt = alto + z * ye * 0.6; const vivo1 = suave(tope((z - 0.84) / 0.14));
      x.fillStyle = CREMA; x.globalAlpha = noche ? 0.3 : 1; x.fillRect(px - w / 2, yt, w, py - yt); x.globalAlpha = 1;
      if (vivo1 > 0) { x.fillStyle = `rgb(27 37 89 / ${0.1 * vivo1})`; x.beginPath(); x.ellipse(px, py + 2, hf * 0.26 * esc, hf * 0.045 * esc, 0, 0, 7); x.fill(); }
      const [, mh] = MEDIDAS[g.animal]; const alt = hf * esc * (mh / 420); const base = py - hf * 0.05 * esc + bob - brinco(g.animal, t) * hf * 0.22; const op = { giro: Math.sin(t * 1.1 + i) * 0.025 };
      if (vivo1 < 1) { x.globalAlpha = (1 - vivo1) * (noche ? 0.12 : 0.6); figura(g.animal, px, base, alt, { ...op, sombra: true }); }
      if (vivo1 > 0) { x.globalAlpha = vivo1; figura(g.animal, px, base, alt, op); } x.globalAlpha = 1;
    };
    L.forEach(uno);
    const cima = alto - R * (movil ? 0.36 : 0.32); const N = 12; const r2 = R * 1.1; const e2 = ye * 0.96;
    const pt = (a) => [cx + Math.sin(a) * r2, alto + Math.cos(a) * e2 * 0.5]; for (let i = 0; i < N; i += 1) { const a = giro + (i / N) * Math.PI * 2; const b = a + (Math.PI * 2) / N + 0.004; const m = (a + b) / 2; if (Math.cos(m) < -0.3) continue; const p1 = pt(a); const p2 = pt(b); x.fillStyle = i % 2 ? CREMA : f1; x.beginPath(); x.moveTo(cx, cima); x.quadraticCurveTo(cx + (p1[0] - cx) * 0.62, mix(cima, p1[1], 0.44), ...p1); x.quadraticCurveTo(...pt(m).map((v, j) => (j ? v + R * 0.13 : v)), ...p2); x.quadraticCurveTo(cx + (p2[0] - cx) * 0.62, mix(cima, p2[1], 0.44), cx, cima); x.fill(); }
    x.fillStyle = SOL; x.beginPath(); x.arc(cx, cima - R * 0.03, R * 0.04, 0, 7); x.fill();
  }
  const adentro = (q1, t) => { const c = muroDentro(q1); pisoDentro(c); carrusel(q1, t, c); };

  // ── cuadro ──
  function cuadro(ms) {
    raf = 0; if (!vivo || !E) return; const t = quieto ? 2 : ms / 1000; const dt = Math.min(0.05, t - t0); t0 = t; const f = 1 - Math.exp(-dt * 11); q = quieto || Math.abs(p - q) > 2.5 ? p : mix(q, p, f); if (Math.abs(p - q) < 0.0008) q = p;
    ondas = ondas.filter((o) => t - o.t < 1.4); notas = notas.filter((o) => t - o.t < 1.5);
    x.setTransform(dpr, 0, 0, dpr, 0, 0); const k = tope(q / ENTRA); const c1 = Math.max(0, (q - ENTRA) / PASO);
    // en cada grado se queda quieto un rato: el giro pasa entre parada y parada
    const cual = Math.floor(c1); const cf = Math.min(GRADOS.length - 1, cual + suave(tope((c1 - cual - 0.2) / 0.6)));
    if (k >= 0.985) adentro(cf, t); else {
      const s = suave(tope((k - 0.1) / 0.88)); const z = Math.exp(Math.log(E.Z) * s); const [fx, fy] = E.foco; const cx = mix(fx, W / 2, s); const cy = mix(fy, H / 2, s); const abre = suave(tope((k - 0.12) / 0.42));
      x.fillStyle = CIELO; x.fillRect(0, 0, W, H); x.save(); x.translate(cx, cy); x.scale(z, z); x.translate(-fx, -fy); const frente = fachada(t, abre); x.restore();
      if (abre > 0) { x.save(); x.beginPath(); arco(E.cx, E.suelo, E.gw, E.gh).forEach(([a, b], i) => { const px = cx + (a - fx) * z; const py = cy + (b - fy) * z; if (i) x.lineTo(px, py); else x.moveTo(px, py); }); x.closePath(); x.clip(); const iz = mix(0.42, 1, suave(tope((k - 0.2) / 0.78))); x.translate(cx, cy); x.scale(iz, iz); x.translate(-W / 2, -H / 2); x.translate(mix(W / 2 - E.car.cx, 0, suave(tope((k - 0.55) / 0.45))), 0); x.fillStyle = GRADOS[0].suave; x.fillRect(-W * 2, -H * 2, W * 5, H * 5); adentro((1 - k) * -1.1, t); x.restore(); }
      x.save(); x.translate(cx, cy); x.scale(z, z); x.translate(-fx, -fy); frente(); x.restore();
    }
    notas.forEach((o) => { const a = (t - o.t) / 1.5; x.save(); x.translate(o.x + Math.sin(a * 7 + o.x) * 12, o.y - a * 120); x.rotate(Math.sin(a * 6) * 0.25); x.globalAlpha = 1 - a ** 3; const s = 0.7 + a * 0.5; x.scale(s, s); x.fillStyle = NOCHE; x.strokeStyle = NOCHE; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.ellipse(0, 0, 11, 8, -0.35, 0, 7); x.fill(); x.beginPath(); x.moveTo(9, -3); x.lineTo(9, -36); x.quadraticCurveTo(12, -26, 24, -23); x.stroke(); x.restore(); });
    alAvanzar?.({ q, adentro: k >= 0.8, cual: q < ENTRA - 0.4 ? -1 : Math.min(GRADOS.length - 1, Math.round(c1)), cerca: q < ENTRA - 0.4 ? k < 0.12 : Math.abs(c1 - Math.round(c1)) < 0.3 || c1 > GRADOS.length - 1 });
    if (ve && !quieto) pide(); else if (q !== p) pide();
  }
  function pide() { if (!raf && vivo) raf = requestAnimationFrame(cuadro); }

  return {
    medir, cargar,
    ir(v, ya) { p = v; if (ya) q = v; pide(); },
    ver(si) { ve = si; if (si) { t0 = performance.now() / 1000; pide(); } },
    // qué hay debajo del dedo: un personaje, un ladrillo (con su nota) o nada
    toca(px, py) {
      const t = performance.now() / 1000; if (q > 0.2) { if (q < ENTRA - 0.2) return null; const de = GRADOS[tope(Math.round((q - ENTRA) / PASO), 0, 8)].animal; const c = E.car; if (Math.abs(px - c.cx) < c.hf * 0.5 && py > c.piso - c.hf * 1.2 && py < c.piso + 20) { brincan[de] = t; notas.push({ x: px, y: py - 20, t }); return { amigo: de }; } return null; }
      const g = E.grillo; if (Math.abs(px - g.x) < g.h * 0.36 && py > g.y - g.h) { brincan.grillo = t; notas.push({ x: px, y: py - 10, t }); return { amigo: 'grillo' }; }
      const b = [...E.ladrillos].reverse().find((r) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h); if (!b) return null;
      ondas.push({ x: px, y: py, t }); notas.push({ x: px, y: py - 14, t }); const alto = 1 - (py - E.alta) / (E.suelo - E.alta); return { nota: tope(Math.floor(alto * 6 + (px / W) * 4), 0, 9) };
    },
    soltar() { vivo = false; cancelAnimationFrame(raf); },
  };
}
