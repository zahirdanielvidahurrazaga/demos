// LA REVISTA: lo que va impreso en cada página, dibujado en canvas.
// Página = 1240×1612. Donde va una foto viva la página se deja transparente:
// ahí el sombreador (motorRevista.js) pone la película.
export const MED = { w: 1240, h: 1612 };
const TINTA = '#2b2312'; const PAPEL = '#f1e7d6'; const HUESO = '#f6ead6'; const M = 92;

export const LETRAS = {
  bodoni: { nombre: 'Bodoni', css: '"Bodoni Moda"', url: 'Bodoni+Moda:opsz,wght@6..96,500', peso: 500, alto: 0.7, tr: -0.02 },
  gloock: { nombre: 'Gloock', css: 'Gloock', url: 'Gloock', peso: 400, alto: 0.7, tr: -0.015 },
  italiana: { nombre: 'Italiana', css: 'Italiana', url: 'Italiana', peso: 400, alto: 0.7, tr: -0.01 },
  manrope: { nombre: 'Manrope', css: 'Manrope', url: 'Manrope:wght@400;500;600', peso: 500, alto: 0.72, tr: -0.05 },
};

/** Los cinco artículos. foto = la del reformer; cine = la toma en la que se entra. */
export const ARTICULOS = [
  { tipo: 'Reformer Basics', corto: 'Basics', cine: 'basics', lado: 1, rect: [0, 0.4, 1, 0.6], foto: '8769176', fx: 0.5, cuerpo: 'Los pies en la barra y la espalda en el carro. Empujas y se va; aflojas y el resorte te quiere regresar. La clase es aprender a no dejarlo.', pie: 'El puente: cadera arriba, costillas quietas.' },
  { tipo: 'Reformer Flow', corto: 'Flow', cine: 'flow', lado: -1, rect: [0, 0, 1, 1], foto: '8769173', fx: 0.5, cuerpo: 'De un ejercicio sales al que sigue. A la mitad dejas de contar y ya vas respirando con el carro.', pie: 'De un lado al otro, sin soltar el piso.' },
  { tipo: 'Barre', corto: 'Barre', cine: 'barre', lado: 1, rect: [0.074, 0.12, 0.852, 0.823], foto: '8769171', fx: 0.6, cuerpo: 'La barra sostiene poquito. Lo demás lo sostienen tus piernas, que a los veinte minutos ya están temblando.', pie: 'La pierna sube cuando la cadera se queda.' },
  { tipo: 'Stretch & Restore', corto: 'Restore', cine: 'stretch', lado: -1, rect: [0, 0.4, 1, 0.6], foto: '8769168', fx: 0.4, cuerpo: 'Luces bajas y resortes ligeros. Cada postura dura lo que dura tu exhalación, y luego otra.', pie: 'Primero la espalda, luego lo que traías.' },
  { tipo: 'Power Reformer', corto: 'Power', cine: 'power', lado: 1, rect: [0, 0, 1, 1], foto: '8769163', fx: 0.7, cuerpo: 'Más resorte y menos descanso. Aquí el abdomen trabaja aunque el ejercicio sea de piernas.', pie: 'Tres segundos más de los que creías.' },
];
export const FOTOS = ['8769163', '8769177', ...ARTICULOS.map((a) => a.foto)];

const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function letra(g, L, px, peso) { g.font = `${peso || L.peso} ${px}px ${L.css}, Georgia, serif`; g.letterSpacing = `${(L.tr * px).toFixed(1)}px`; }
function texto(g, px, peso = 500) { g.font = `${peso} ${px}px Manrope, system-ui, sans-serif`; g.letterSpacing = '0px'; }
function parte(g, t, ancho) { const r = []; let l = ''; t.split(' ').forEach((p) => { const q = l ? `${l} ${p}` : p; if (g.measureText(q).width > ancho && l) { r.push(l); l = p; } else l = q; }); r.push(l); return r; }
function parrafo(g, t, x, y, ancho, inter) { const r = parte(g, t, ancho); r.forEach((l, i) => g.fillText(l, x, y + i * inter)); return y + r.length * inter; }
function foto(g, im, x, y, w, h, fx = 0.5, fy = 0.5) { if (!im) { g.fillStyle = '#b9a582'; g.fillRect(x, y, w, h); return; } const k = Math.max(w / im.width, h / im.height); const sw = w / k; const sh = h / k; g.drawImage(im, (im.width - sw) * fx, (im.height - sh) * fy, sw, sh, x, y, w, h); }
const der = (g, t, x, y) => { g.textAlign = 'right'; g.fillText(t, x, y); g.textAlign = 'left'; };

/** El tamaño de letra con el que `t` mide justo `ancho` (o el tope). */
function aLaMedida(g, L, t, ancho, tope) { letra(g, L, 100); const px = Math.min(tope, (ancho / g.measureText(t).width) * 100); letra(g, L, px); return px; }

export const FILAS = { y0: 560, alto: 168 };
/** n = 0 portada · 1–2 índice · 3–12 artículos · 13 contraportada */
export function pagina(n, { L, tipos, fotos, escala = 1 }) {
  const c = lienzo(Math.round(MED.w * escala), Math.round(MED.h * escala)); const g = c.getContext('2d'); g.scale(escala, escala); const { w, h } = MED; g.textBaseline = 'alphabetic';
  const papel = () => { g.fillStyle = PAPEL; g.fillRect(0, 0, w, h); g.fillStyle = TINTA; };
  const folio = (izq) => { g.fillStyle = TINTA; texto(g, 25, 600); if (izq) { g.fillText(String(n + 1), M, h - 62); der(g, 'Alma, invierno 2026', w - M, h - 62); } else { g.fillText('Alma, invierno 2026', M, h - 62); der(g, String(n + 1), w - M, h - 62); } };
  if (n === 0) {
    g.fillStyle = HUESO; texto(g, 27, 600); g.fillText('Número 01', 62, 74); der(g, 'Invierno 2026', w - 62, 74);
    letra(g, L, 92); ['Cinco maneras', 'de moverte'].forEach((t, i) => g.fillText(t, 62, h - 250 + i * 92));
    texto(g, 30, 500); g.fillText('Reformer, barre y un rato para soltar', 62, h - 84);
    g.fillStyle = HUESO; g.fillRect(w - 62 - 176, h - 84 - 108, 176, 118); g.fillStyle = TINTA; let x = w - 62 - 162; [3, 2, 5, 2, 3, 6, 2, 4, 2, 3, 5, 2, 3, 2, 6, 3, 2, 4, 3, 2, 5, 2, 3, 2].forEach((q, i) => { if (i % 2 === 0) g.fillRect(x, h - 180, q, 76); x += q * 1.98; }); texto(g, 16, 600); g.fillText('7 502026 0001', w - 62 - 146, h - 86);
  } else if (n === 1) { papel(); foto(g, fotos['8769163'], 0, 0, w, h, 0.74); }
  else if (n === 2) {
    papel(); aLaMedida(g, L, 'En este número', w - M * 2, 230); g.fillText('En este número', M, 300); texto(g, 34, 500); parrafo(g, 'Cinco clases, contadas como se sienten. Entra a la que se te antoje.', M, 388, 720, 48);
    ARTICULOS.forEach((a, i) => { const y = FILAS.y0 + i * FILAS.alto; g.fillStyle = 'rgba(43,35,18,.3)'; g.fillRect(M, y, w - M * 2, 2); g.fillStyle = TINTA; letra(g, L, 84); g.fillText(a.tipo, M, y + 112); texto(g, 34, 600); der(g, String(i * 2 + 4), w - M, y + 108); }); folio(false);
  } else if (n === 13) {
    papel(); foto(g, fotos['8769177'], 0, 0, w, h, 0.86); const s = g.createLinearGradient(0, h, 0, h * 0.5); s.addColorStop(0, 'rgba(30,22,10,.72)'); s.addColorStop(1, 'rgba(30,22,10,0)'); g.fillStyle = s; g.fillRect(0, 0, w, h);
    g.fillStyle = HUESO; letra(g, L, 118); ['Ahora', 'te toca a ti'].forEach((t, i) => g.fillText(t, 62, h - 190 + i * 118));
  } else {
    const i = Math.floor((n - 3) / 2); const a = ARTICULOS[i]; const izq = n % 2 === 1; const esCine = (a.lado < 0) === izq; const t = tipos?.[i];
    papel();
    if (esCine) {
      const [rx, ry, rw, rh] = a.rect; g.clearRect(rx * w, (1 - ry - rh) * h, rw * w, rh * h);
      if (rh === 1) { const s = g.createLinearGradient(0, h, 0, h - 260); s.addColorStop(0, 'rgba(30,22,10,.55)'); s.addColorStop(1, 'rgba(30,22,10,0)'); g.fillStyle = s; g.fillRect(0, h - 260, w, 260); g.fillStyle = HUESO; texto(g, 28, 600); g.fillText(a.pie, 62, h - 62); }
      else if (rw === 1) { g.fillStyle = TINTA; texto(g, 32, 500); parrafo(g, a.pie, M, rh * h + 70, 620, 44); letra(g, L, 330); der(g, String(i + 1), w - M, h - 150); folio(izq); }
      else { texto(g, 28, 600); g.fillStyle = TINTA; g.fillText(a.pie, rx * w, h - 122); folio(izq); }
      return c;
    }
    const arriba = i % 2 === 1; const alto = 560; if (arriba) foto(g, fotos[a.foto], 0, 0, w, alto, a.fx, 0.5);
    g.fillStyle = TINTA; const [p1, ...p2] = a.tipo.split(' '); const lineas = p2.length ? [p1, p2.join(' ')] : [p1]; letra(g, L, 100); const mas = Math.max(...lineas.map((l) => g.measureText(l).width)); const px = Math.min(210, ((w - M * 2) / mas) * 100); letra(g, L, px);
    let y = arriba ? alto + 90 + px * 0.72 : 110 + px * 0.76; lineas.forEach((l) => { g.fillText(l, M, y); y += px * 0.94; });
    y += 4; texto(g, 40, 600); y = parrafo(g, t?.texto || '', M, y, w - M * 2 - 90, 54); texto(g, 35, 500); y = parrafo(g, a.cuerpo, M, y + 26, w - M * 2 - 90, 51); if (!arriba) foto(g, fotos[a.foto], M, y + 14, w - M * 2, h - 128 - y - 14, a.fx, 0.5); folio(izq); // la foto ocupa lo que deja el texto
  }
  return c;
}

/** La palabra gigante que va entre la modelo y el muro. Regresa también dónde empieza cada letra. */
export function palabra(t, L) {
  const px = 620; const g0 = lienzo(8, 8).getContext('2d'); letra(g0, L, px); const m = g0.measureText(t); const w = Math.ceil(m.width - Math.max(0, L.tr) * px + px * 0.06); const sube = Math.ceil(m.actualBoundingBoxAscent + 8); const baja = Math.ceil(m.actualBoundingBoxDescent + 8); const k = Math.min(1, 2048 / w);
  const c = lienzo(Math.round(w * k), Math.round((sube + baja) * k)); const g = c.getContext('2d'); g.scale(k, k); letra(g, L, px); g.fillStyle = '#fff'; g.fillText(t, px * 0.03, sube);
  const cortes = Array.from({ length: 10 }, (_, i) => (i < t.length ? (px * 0.03 + g.measureText(t.slice(0, i)).width) / w : 2)); return { c, aspecto: c.width / c.height, cortes, letras: t.length };
}

const hojas = {}; // una promesa por letra: quien llegue segundo también espera a que baje
export async function abreLetra(id, tabla = LETRAS) {
  const L = tabla[id]; hojas[L.url] ||= new Promise((r) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = `https://fonts.googleapis.com/css2?family=${L.url}&display=swap`; l.onload = r; l.onerror = r; document.head.append(l); }); await hojas[L.url];
  await Promise.race([Promise.all([document.fonts.load(`${L.peso} 100px ${L.css}`, 'Alma número'), document.fonts.load('500 40px Manrope'), document.fonts.load('600 40px Manrope')]), new Promise((r) => { setTimeout(r, 4000); })]).catch(() => {}); return L;
}
