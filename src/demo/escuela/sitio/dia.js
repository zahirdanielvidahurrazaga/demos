import { tope } from '../util';
import { brochazo } from './brocha';

// ─────────────────────────────────────────────────────────────────────────────
// UN DÍA AQUÍ — el scroll es el reloj. Entre momento y momento la hora corre, la
// ventana cambia de forma y la foto que sigue se pinta encima con la brocha.
// `v` = la ventana en compu [x, y, ancho, alto] y `m` en celular, en fracciones
// de la pantalla; `f` = qué parte de la foto no se puede cortar.
// ─────────────────────────────────────────────────────────────────────────────
export const DIA = [
  { t: 460, foto: 'filtro', titulo: 'Se abre la puerta', texto: 'Miss Paola los recibe a la altura de sus ojos. Cada quien pasa su credencial y en casa ya saben que llegó.', v: [0.47, -0.02, 0.55, 0.88], m: [0, 0, 1, 0.56], f: [0.52, 0.5] },
  { t: 490, foto: 'lectura', titulo: 'Un cuento antes que nada', texto: 'Veinte minutos en voz alta, en los nueve salones. También en sexto.', v: [0.44, 0.17, 0.5, 0.67], m: [0.05, 0.13, 0.9, 0.42], f: [0.5, 0.4] },
  { t: 570, foto: 'salon', titulo: 'Frijoles en frasco', texto: 'Se pregunta, se prueba y se anota. A veces el resultado es que no germinó, y eso también se anota.', v: [0.5, -0.02, 0.52, 0.86], m: [0, 0, 1, 0.55], f: [0.55, 0.5] },
  { t: 645, foto: 'comedor', titulo: 'El recreo empieza comiendo', texto: 'Sentados y sin prisa, debajo del árbol. El postre casi siempre es fruta.', v: [0.45, 0.2, 0.57, 0.65], m: [0.05, 0.14, 0.95, 0.42], f: [0.45, 0.4] },
  { t: 680, foto: 'cancha', titulo: 'Y acaba corriendo', texto: 'Cuarenta y cinco minutos, todos juntos. Los grandes cuidan a los chicos.', v: [0.42, 0.15, 0.6, 0.69], m: [0, 0.1, 1, 0.45], f: [0.5, 0.55] },
  { t: 720, foto: 'huerto', titulo: 'Toca ensuciarse', texto: 'Cada grupo tiene su cama de siembra. Lo que sale se come o se regala.', v: [0.56, 0.12, 0.33, 0.73], m: [0.16, 0.1, 0.68, 0.47], f: [0.5, 0.35] },
  { t: 760, foto: 'musica', titulo: 'Hacer ruido, pero juntos', texto: 'Tambores en kínder, ensamble en primaria. El festival de junio sale de aquí.', v: [0.5, -0.02, 0.38, 0.88], m: [0, 0, 1, 0.56], f: [0.5, 0.32] },
  { t: 800, foto: 'biblioteca', titulo: 'Un rato a solas', texto: 'El último tramo es para leer, terminar algo o quedarse en silencio.', v: [0.59, 0.13, 0.31, 0.72], m: [0.18, 0.1, 0.64, 0.47], f: [0.5, 0.45] },
  { t: 840, foto: 'mochilas', titulo: 'Hasta mañana', texto: 'Salen uno por uno, solo con quien está en su lista. En casa les llega la hora y con quién.', v: [0.47, -0.02, 0.55, 0.88], m: [0, 0, 1, 0.56], f: [0.42, 0.5] },
];
const QUIETA = 0.26;   // qué tanto de cada tramo se queda en la foto, para leer
export const enCual = (p) => { const x = tope(p) * (DIA.length - 1); const i = Math.min(DIA.length - 2, Math.floor(x)); return { i, k: tope((x - i - QUIETA) / (1 - 2 * QUIETA)) }; };
export const minutoDe = ({ i, k }) => DIA[i].t + (DIA[i + 1].t - DIA[i].t) * k;
export const avanceDe = (min) => { const i = Math.max(0, Math.min(DIA.length - 2, DIA.findIndex((x) => x.t > min) - 1)); const k = (min - DIA[i].t) / (DIA[i + 1].t - DIA[i].t); return (i + (k <= 0 ? 0 : k >= 1 ? 1 : QUIETA + k * (1 - 2 * QUIETA))) / (DIA.length - 1); };

const suave = (t) => t * t * (3 - 2 * t); const mix = (a, b, t) => a + (b - a) * t;
export function crearDia(lienzo) {
  const x = lienzo.getContext('2d'); const fotos = []; let W = 1; let H = 1; let dpr = 1; let movil = false; let ya = null;
  function caja(i, k) { const a = DIA[i][movil ? 'm' : 'v']; const b = DIA[i + 1][movil ? 'm' : 'v']; const s = suave(k); return a.map((v, j) => mix(v, b[j], s) * (j % 2 ? H : W)); }
  function foto(n, [cx, cy, cw, ch], acerca) {
    const im = fotos[n]; if (!im) return; const [fx, fy] = DIA[n].f; const z = Math.max(cw / im.width, ch / im.height) * acerca; const w = im.width * z; const h = im.height * z;
    x.drawImage(im, cx + tope(cw / 2 - w * fx, cw - w, 0), cy + tope(ch / 2 - h * fy, ch - h, 0), w, h);
  }
  function pinta(d) {
    ya = d; const { i, k } = d; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
    const c = caja(i, k); const r = Math.min(c[2], c[3]) * 0.2; x.save(); x.beginPath(); x.roundRect(...c, [r, 8, r, 8]); x.clip();
    x.fillStyle = '#1A33AE'; x.fillRect(...c); if (k < 1) foto(i, c, 1.02 + 0.05 * k);
    if (k > 0) {
      const R = Math.hypot(c[2], c[3]) / 2; const largo = R * 0.5; const lado = i % 2 ? 1 : -1; const u = [0.94 * lado, -0.34];
      x.save(); x.clip(brochazo(c[0] + c[2] / 2, c[1] + c[3] / 2, u[0], u[1], mix(R + largo * 0.65, -R - largo * 1.05, suave(tope((k - 0.05) / 0.9))), R, largo)); x.fillStyle = '#1A33AE'; x.fillRect(...c); foto(i + 1, c, 1.08 - 0.06 * k); x.restore();
    }
    x.restore();
  }
  return {
    medir() { const r = lienzo.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); movil = W < 820; dpr = Math.min(window.devicePixelRatio || 1, 2); lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr); if (ya) pinta(ya); },
    pinta,
    async cargar() { for (let i = 0; i < DIA.length; i += 1) { if (fotos[i]) continue; const im = new Image(); im.src = `/escuela/img/${DIA[i].foto}${movil ? '-c' : ''}.webp`; try { await im.decode(); fotos[i] = im; if (ya && (ya.i === i || ya.i + 1 === i)) pinta(ya); } catch { /* sin foto se queda el azul */ } } },
  };
}
