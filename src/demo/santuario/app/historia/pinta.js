import { LOGOS, PALABRAS, ROJO } from '../../marcas';
import { DIAS, SUCURSALES, hora } from '../../sucursales';
import { primero, daClase, horario, queToca } from '../equipo';
import { deK, dice, diaCerrado, masDias } from '../dia';

// LAS IMÁGENES PARA INSTAGRAM (1080 × 1920), dibujadas en un lienzo: lo que se ve es exactamente lo que se comparte. Dos hojas:
//   pintaFicha    una sesión terminada o una clase a la que se invita: la persona en 3D haciendo ese ejercicio (o tu foto), los números y el logo de la sucursal. El texto y el logo van siempre abajo, nunca encima de la persona.
//   pintaHorario  las clases de un día o de la semana, para que el gimnasio las publique (Dirección, en Equipo > Clases). Es la misma idea que en Studio Alma.
// Arriba y abajo se deja libre lo que Instagram tapa con sus botones.
export const AN = 1080; export const AL = 1920; const PAD = 84; const ABAJO = 1640;
const CARA = {
  elite: { oscuro: ['#060a0f', '#eef3f7', 'rgba(222,234,244,.68)', 'rgba(214,230,245,.2)'], claro: ['#e9eff4', '#0b1a27', 'rgba(11,26,39,.7)', 'rgba(11,26,39,.16)'] },
  santuario: { oscuro: ['#050505', '#f4f4f2', 'rgba(244,244,242,.68)', 'rgba(244,244,242,.2)'], claro: ['#edebe5', '#0d0d0e', 'rgba(13,13,14,.7)', 'rgba(13,13,14,.16)'] },
  cancun: { oscuro: ['#0b0a09', '#f7f4ee', 'rgba(247,244,238,.7)', 'rgba(247,244,238,.2)'], claro: ['#e6e3dc', '#17181b', 'rgba(23,24,27,.7)', 'rgba(23,24,27,.16)'] },
};
// de dónde a dónde llega la persona en cada imagen (izquierda, arriba, derecha, abajo), medido sobre las de /santuario/ejercicios
const CUERPO = { dominada: [0.35, 0.08, 0.65, 0.71], dominadaLenta: [0.35, 0.07, 0.65, 0.71], dominadaSola: [0.35, 0.08, 0.65, 0.71], escapular: [0.35, 0.06, 0.65, 0.9], femoral: [0.13, 0.52, 0.89, 0.89], fondo: [0.27, 0.19, 0.8, 0.96], fondoSolo: [0.27, 0.2, 0.8, 0.96], frontAhora: [0.13, 0.31, 0.86, 0.62], hollow: [0.16, 0.58, 0.88, 0.88], lagartija: [0.13, 0.63, 0.82, 0.87], manos: [0.45, 0.07, 0.68, 0.94], muscle: [0.31, 0.25, 0.84, 0.72], piernas: [0.21, 0.07, 0.48, 0.48], pike: [0.14, 0.55, 0.86, 0.89], pistol: [0.29, 0.4, 0.78, 0.91], plancha: [0.09, 0.48, 0.89, 0.77], remo: [0.15, 0.29, 0.85, 0.85], sentadilla: [0.3, 0.38, 0.77, 0.93], zancada: [0.08, 0.31, 0.85, 0.95] };

const cubre = (x, im, X, Y, W, H, cy = 0.5) => { const e = Math.max(W / im.width, H / im.height); const w = im.width * e; const h = im.height * e; x.drawImage(im, X + (W - w) / 2, Y + (H - h) * cy, w, h); };
const baja = (x, y0, y1, a, b) => { const g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, Math.min(y0, y1), AN, Math.abs(y1 - y0)); };
const sin = (c) => (c.startsWith('#') ? `${c}00` : c);
/** Letras: las de título son las de cada sucursal; lo demás, siempre Mona Sans. */
function letra(x, de, px, { titulo, peso = 480 } = {}) {
  const t = titulo && de === 'santuario'; x.font = t ? `800 ${Math.round(px * 1.16)}px Templo` : `${titulo ? 560 : peso} ${px}px 'Mona Sans', sans-serif`;
  try { x.fontStretch = titulo && !t ? 'semi-expanded' : 'normal'; x.letterSpacing = `${titulo ? (t ? 0 : -px * 0.045) : -px * 0.012}px`; } catch { /* navegador sin estas dos */ }
}
/** Safari todavía no junta las letras en un lienzo (letterSpacing): ahí se miden y se escriben una por una, para que la imagen salga igual que en los demás. */
export function junta(x) {
  if (!x || x.juntado || 'letterSpacing' in CanvasRenderingContext2D.prototype) return x; x.juntado = true; const mide = x.measureText.bind(x); const pinta = x.fillText.bind(x); const aire = () => parseFloat(x.letterSpacing) || 0;
  x.measureText = (t) => { const s = String(t); return { width: mide(s).width + aire() * [...s].length }; };
  x.fillText = (t, X, Y) => { const s = String(t); const a = aire(); if (!a) { pinta(s, X, Y); return; } const total = mide(s).width + a * [...s].length; const lado = x.textAlign; const u = X - (lado === 'center' ? total / 2 : lado === 'right' || lado === 'end' ? total : 0); x.textAlign = 'left'; let va = ''; for (const c of s) { pinta(c, u + mide(va + c).width - mide(c).width + a * [...va].length, Y); va += c; } x.textAlign = lado; };
  return x;
}
/** Escribe en una línea; si no cabe, se achica hasta que quepa. */
function cabe(x, de, t, X, Y, px, ancho, op) { let p = px; letra(x, de, p, op); while (x.measureText(t).width > ancho && p > 24) { p -= 2; letra(x, de, p, op); } x.fillText(t, X, Y); return p; }
/** Parte en dos renglones lo que es muy largo para uno. */
function parte(x, t, ancho) { const l = ['']; for (const w of t.split(' ')) { const q = l.at(-1) ? `${l.at(-1)} ${w}` : w; if (x.measureText(q).width > ancho && l.at(-1)) l.push(w); else l[l.length - 1] = q; } return l; }
function trazos(x, l, X, Y, e, color) { x.save(); x.translate(X, Y); x.scale(e, e); x.fillStyle = color; l.forEach((d) => x.fill(new Path2D(d), 'evenodd')); x.restore(); }
/** El logo de la sucursal en una línea, como en la barra del sitio. */
export function logo(x, de, X, Y, alto, tinta) {
  if (de === 'elite') { const r = alto / 53.1; x.save(); x.translate(X, Y); x.scale(r, r); x.translate(-376.9, -346.4); x.fillStyle = ROJO; x.fill(new Path2D(LOGOS.elite.rayo)); x.restore(); const p = PALABRAS.elite; trazos(x, p.letras, X + 68.8 * r + alto * 0.42, Y + alto * 0.04, (alto * 0.92) / p.h, tinta); return; }
  const s = LOGOS.simbolo; const a = alto * 1.62; const e = a / s.h; const y = Y - (a - alto) / 2; trazos(x, [s.aguja], X, y, e, tinta); x.fillStyle = ROJO; x.beginPath(); x.arc(X + s.punto[0] * e, y + s.punto[1] * e, s.punto[2] * e, 0, 7); x.fill();
  const p = PALABRAS.santuario; const k = (alto * 0.94) / p.h; const X2 = X + s.w * e + alto * 0.42; trazos(x, p.letras, X2, Y + alto * 0.03, k, tinta); if (de === 'cancun') { letra(x, 'elite', alto * 0.8, { titulo: true }); x.fillStyle = tinta; x.fillText('Cancún', X2 + p.w * k + alto * 0.5, Y + alto * 0.86); }
}
/** Lo que mide de ancho ese logo, para arrimarlo a la derecha. */
function anchoLogo(x, de, alto) { if (de === 'elite') { const p = PALABRAS.elite; return (68.8 * alto) / 53.1 + alto * 0.42 + (p.w * alto * 0.92) / p.h; } const s = LOGOS.simbolo; const p = PALABRAS.santuario; const w = (s.w * alto * 1.62) / s.h + alto * 0.42 + (p.w * alto * 0.94) / p.h; if (de !== 'cancun') return w; letra(x, 'elite', alto * 0.8, { titulo: true }); return w + alto * 0.5 + x.measureText('Cancún').width; }
/** La huella de la sesión: una barra por serie, juntas por ejercicio. Es lo que en una carrera sería el recorrido. */
function huella(x, ejs, X, Y, W, H, tinta) {
  const n = ejs.reduce((a, e) => a + e.series, 0); if (!n) return; const aire = 26; const g = 7; const w = (W - aire * (ejs.length - 1) - g * (n - ejs.length)) / n; let u = X;
  ejs.forEach((e, i) => { for (let k = 0; k < e.series; k += 1) { const alto = H * (0.46 + 0.54 * Math.abs(Math.sin(i * 1.7 + k * 0.62 + 0.9))); x.fillStyle = i === 0 ? ROJO : tinta; x.beginPath(); x.roundRect(u, Y + H - alto, w, alto, Math.min(9, w / 2)); x.fill(); u += w + g; } u += aire - g; });
}

/** `d` = { de, clip, arriba, titulo, linea, datos: [[qué, cuánto]], ejs, pie } · `modo` = ejercicio | lugar | foto | calca · `im` = { clip, lugar, foto } ya cargadas */
export function pintaFicha(x, d, { modo, im }) {
  const { de } = d; const fondo = CARA[de].oscuro[0]; const tinta = '#fff'; const tenue = 'rgba(255,255,255,.76)'; x.clearRect(0, 0, AN, AL); x.textBaseline = 'alphabetic'; x.textAlign = 'left'; const calca = modo === 'calca'; const W = AN - PAD * 2;
  if (!calca) { x.fillStyle = fondo; x.fillRect(0, 0, AN, AL); }
  // de abajo hacia arriba se reserva el lugar del texto, para saber hasta dónde puede llegar la persona
  const conHuella = d.ejs?.length > 0; letra(x, de, 116, { titulo: true }); const renglones = parte(x, d.titulo, W).slice(0, 2); const altoT = de === 'santuario' ? 124 : 118; const techo = ABAJO - (conHuella ? 196 : 92) - 176 - (d.linea ? 62 : 0) - renglones.length * altoT - 58;
  if (modo === 'foto' && im.foto) { cubre(x, im.foto, 0, 0, AN, AL); baja(x, techo - 320, techo + 120, 'rgba(0,0,0,0)', 'rgba(0,0,0,.72)'); x.fillStyle = 'rgba(0,0,0,.72)'; x.fillRect(0, techo + 120, AN, AL); }
  else if (modo === 'letrero' && im.lugar) { const e = AN / im.lugar.width; const al = im.lugar.height * e; x.fillStyle = '#08090b'; x.fillRect(0, 0, AN, AL); x.drawImage(im.lugar, 0, techo - al * 0.66, AN, al); baja(x, techo - 330, techo - 20, 'rgba(8,9,11,0)', '#08090b'); x.fillStyle = '#08090b'; x.fillRect(0, techo - 20, AN, AL); }
  else if (modo === 'lugar' && im.lugar) { cubre(x, im.lugar, 0, 0, AN, techo + 260, 0.2); baja(x, techo - 300, techo + 20, sin(fondo), fondo); x.fillStyle = fondo; x.fillRect(0, techo + 20, AN, AL); }
  else if (!calca && im.clip) { const c = CUERPO[d.clip] || [0.2, 0.1, 0.8, 0.9]; const lado = im.clip.width; const e = Math.min(2.05, Math.max(AN / lado, Math.min(800, techo - 256) / ((c[3] - c[1]) * lado))); const t = lado * e; const X = Math.min(0, Math.max(AN - t, AN / 2 - ((c[0] + c[2]) / 2) * t)); const Y = techo - 46 - c[3] * t; x.drawImage(im.clip, X, Y, t, t); baja(x, Y - 2, Y + 170, fondo, sin(fondo)); baja(x, techo - 62, techo + 60, sin(fondo), fondo); x.fillStyle = fondo; x.fillRect(0, techo + 60, AN, AL); if (Y > 0) x.fillRect(0, 0, AN, Y); }
  if (calca) { x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 26; }
  const altoL = de === 'cancun' ? 40 : 48; logo(x, de, AN - PAD - anchoLogo(x, de, altoL), techo + 44 - altoL + 4, altoL, tinta); let y = techo + 44;
  x.fillStyle = tenue; letra(x, de, 37, { peso: 520 }); x.fillText(d.arriba, PAD, y); y += 12; x.fillStyle = tinta; renglones.forEach((t) => { y += altoT; cabe(x, de, t, PAD - 4, y, 116, W + 8, { titulo: true }); }); y += 14;
  if (d.linea) { y += 48; x.fillStyle = tenue; cabe(x, de, d.linea, PAD, y, 37, W, { peso: 480 }); }
  if (conHuella) { y += 40; huella(x, d.ejs, PAD, y, W, 92, tinta); y += 92 + 12; }
  y += 66; const col = W / d.datos.length; d.datos.forEach(([a, b], i) => { x.fillStyle = tenue; letra(x, de, 31, { peso: 500 }); x.fillText(a, PAD + i * col, y); x.fillStyle = tinta; cabe(x, de, b, PAD + i * col - 2, y + 80, 74, col - 26, { titulo: true }); });
  x.shadowColor = 'transparent';
}

/** Las clases de un día (`semana` = false) o de los siete. */
export function pintaHorario(x, s, { de, k, semana, claro, spa }) {
  const [fondo, tinta, tenue, raya] = CARA[de][claro ? 'claro' : 'oscuro']; const W = AN - PAD * 2; x.textBaseline = 'alphabetic'; x.fillStyle = fondo; x.fillRect(0, 0, AN, AL);
  const g = x.createRadialGradient(AN * 0.8, 0, 0, AN * 0.8, 0, 1100); g.addColorStop(0, claro ? 'rgba(255,255,255,.8)' : de === 'elite' ? 'rgba(70,110,145,.34)' : de === 'cancun' ? 'rgba(226,80,26,.3)' : 'rgba(150,20,24,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, AN, AL); logo(x, de, PAD, 272, 52, tinta);
  const dd = (q) => (deK(q).getDay() + 6) % 7; x.fillStyle = tinta; const H = (a) => hora(a, true);
  let pie = ABAJO + 18;
  if (!semana) {
    const d = dd(k); const l = diaCerrado(k) ? [] : horario(de, d);
    const conFoto = spa && l.length < 6; if (conFoto) { const y = 1300; const a = AL - y; x.drawImage(spa, 0, 400, spa.width, a, 0, y, AN, a); const v = x.createLinearGradient(0, y, 0, AL); v.addColorStop(0, fondo); v.addColorStop(0.3, `${fondo}30`); v.addColorStop(0.6, `${fondo}00`); v.addColorStop(1, `${fondo}b0`); x.fillStyle = v; x.fillRect(0, y - 2, AN, a + 2); }
    cabe(x, de, DIAS[d], PAD - 6, 520, 168, W, { titulo: true }); x.fillStyle = tenue; letra(x, de, 42, { peso: 500 }); x.fillText(dice(k).replace(/^\S+ /, ''), PAD, 592);
    if (!l.length) { x.fillStyle = tinta; cabe(x, de, diaCerrado(k) ? 'Cerrado por día festivo' : 'No hay clases este día', PAD, 800, 62, W, { titulo: true }); }
    const alto = Math.min(132, 900 / Math.max(1, l.length)); const y0 = 664; if (conFoto) pie = y0 + l.length * alto + 58; l.forEach((c, i) => { const y = y0 + i * alto; x.fillStyle = raya; x.fillRect(PAD, y, W, 2); const m = y + alto / 2; x.fillStyle = tinta; letra(x, de, Math.min(54, alto * 0.42), { titulo: true }); x.fillText(hora(c[0]), PAD, m + 18); const coach = daClase(s, de, d, c[0]); cabe(x, de, queToca(de, d, c), PAD + 330, m + (coach ? 0 : 14), Math.min(42, alto * 0.34), W - 330, { peso: 620 }); if (coach) { x.fillStyle = tenue; letra(x, de, Math.min(31, alto * 0.25), { peso: 480 }); x.fillText(`Con ${primero(coach.nombre)}`, PAD + 330, m + Math.min(40, alto * 0.32)); } });
  } else {
    const lunes = masDias(k, -dd(k)); const dias = [0, 1, 2, 3, 4, 5, 6].map((d) => ({ d, k: masDias(lunes, d) })).filter((q) => horario(de, q.d).length); cabe(x, de, 'Clases de la semana', PAD - 4, 494, 116, W, { titulo: true }); x.fillStyle = tenue; letra(x, de, 42, { peso: 500 }); x.fillText(`Del ${dice(dias[0].k).replace(/^\S+ /, '')} al ${dice(dias.at(-1).k).replace(/^\S+ /, '')}`, PAD, 566);
    const alto = Math.min(176, 960 / dias.length); dias.forEach((q, i) => { const y = 620 + i * alto; x.fillStyle = raya; x.fillRect(PAD, y, W, 2); const cierra = diaCerrado(q.k); const l = cierra ? [] : horario(de, q.d); const temas = [...new Set(l.map((c) => queToca(de, q.d, c)))]; x.fillStyle = tinta; letra(x, de, 47, { titulo: true }); x.fillText(DIAS[q.d], PAD, y + 66); x.fillStyle = tenue; letra(x, de, 33, { peso: 480 }); x.fillText(dice(q.k, 'corto'), PAD, y + 112);
      x.fillStyle = tinta; cabe(x, de, cierra ? 'Cerrado' : temas.join(', '), PAD + 282, y + 62, 38, W - 282, { peso: 620 }); const m = l.filter((c) => Number(c[0].split(':')[0]) < 12); const t = l.filter((c) => !m.includes(c)); const f = (z) => z.map((c) => H(c[0]).replace(/\s?[ap]\.?m\.?$/, '')).join(', '); x.fillStyle = tenue; const txt = [m.length && `${f(m)} a.m.`, t.length && `${f(t)} p.m.`].filter(Boolean).join('   '); cabe(x, de, txt, PAD + 282, y + 112, 33, W - 282, { peso: 480 }); });
  }
  x.fillStyle = tenue; cabe(x, de, SUCURSALES[de].direccion.split(',').slice(0, 2).join(','), PAD, pie, 31, W, { peso: 480 });
}

const ya = new Map();
/** Carga una imagen una sola vez. */
export const trae = (src) => { if (!src) return Promise.resolve(null); if (!ya.has(src)) ya.set(src, new Promise((si) => { const i = new Image(); i.onload = () => si(i); i.onerror = () => si(null); i.src = src; })); return ya.get(src); };
export const letras = () => Promise.all([document.fonts.load("800 60px 'Templo'"), document.fonts.load("560 60px 'Mona Sans'"), document.fonts.load("480 30px 'Mona Sans'")]).catch(() => {});
/** La manda: en el celular abre la hoja de compartir (ahí sale Instagram); en la computadora la descarga. Devuelve qué pasó. */
export async function manda(lienzo, nombre, titulo) {
  const blob = await new Promise((si) => { lienzo.toBlob(si, 'image/png'); }); const archivo = new File([blob], `${nombre}.png`, { type: 'image/png' });
  if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [archivo] })) { try { await navigator.share({ files: [archivo], title: titulo }); return 'compartida'; } catch (e) { if (e.name === 'AbortError') return null; } }
  const u = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = u; a.download = `${nombre}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 3000); return 'descargada';
}
