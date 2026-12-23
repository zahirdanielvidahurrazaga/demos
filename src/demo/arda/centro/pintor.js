import { CUADROS, archivoDe } from '../cuadros';

// ─────────────────────────────────────────────────────────────────────────────
// EL PINTOR (23-dic-2026) — pinta una obra a brochazos sobre su boceto, hasta la
// parte que se le pida (0 a 1). Va de abajo hacia arriba para que se lea como un
// medidor, con la orilla dispareja de una brocha. Cada obra pinta siempre igual.
// ─────────────────────────────────────────────────────────────────────────────

const ALTO = 1.32; // alto de la tela entre su ancho (la tela del marco 4:5)
const LISTAS = new Map();

function trazosDe(nombre, finos) {
  const llave = `${nombre}${finos}`;
  if (LISTAS.has(llave)) return LISTAS.get(llave);
  let s = 7;
  for (const c of nombre) s = (s * 31 + c.charCodeAt(0)) >>> 0;
  const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const filas = finos ? 24 : 13; const cols = finos ? 5 : 3; const cerdas = finos ? 9 : 5;
  const lista = [];
  for (let f = 0; f < filas; f += 1) {
    for (let c = 0; c < cols; c += 1) {
      const y = ((f + 0.5 + (r() - 0.5) * 0.8) / filas) * ALTO;
      lista.push({
        x: (c + 0.5 + (r() - 0.5) * 0.7) / cols, y,
        largo: (finos ? 0.36 : 0.52) * (0.8 + r() * 0.5), ang: (r() - 0.5) * 0.75, curva: (r() - 0.5) * 0.3,
        grueso: (ALTO / filas) * (1.6 + r() * 0.6), hacia: r() < 0.5 ? 1 : -1, orden: -y + (r() - 0.5) * (finos ? 0.15 : 0.22), // dispareja, sin brochazos sueltos
        cerdas: Array.from({ length: cerdas }, () => [r() * 0.14, r() * 0.16, 0.5 + r() * 0.5]),
      });
    }
  }
  lista.sort((a, b) => a.orden - b.orden);
  LISTAS.set(llave, lista);
  return lista;
}

// un brochazo de `a` a `b` (0 a 1 de su largo), cerda por cerda
function trazar(c, W, t, a, b) {
  const cos = Math.cos(t.ang); const sin = Math.sin(t.ang); const n = t.cerdas.length;
  c.lineWidth = (t.grueso / n) * W * 1.7;
  for (let i = 0; i < n; i += 1) {
    const [ini, fin, alfa] = t.cerdas[i];
    const u0 = Math.max(a, ini); const u1 = Math.min(b, 1 - fin);
    if (u1 <= u0) continue;
    c.globalAlpha = alfa;
    c.beginPath();
    for (let k = 0; k <= 4; k += 1) {
      const u = u0 + ((u1 - u0) * k) / 4;
      const l = (u - 0.5) * t.largo * t.hacia;
      const v = Math.sin(u * Math.PI) * t.curva * t.largo + ((i + 0.5) / n - 0.5) * t.grueso;
      c[k ? 'lineTo' : 'moveTo']((t.x + l * cos - v * sin) * W, (t.y + l * sin + v * cos) * W);
    }
    c.stroke();
  }
}

const FOTOS = new Map();
function cargar(src) {
  if (!FOTOS.has(src)) {
    FOTOS.set(src, new Promise((si) => {
      const im = new Image();
      im.onload = () => si(im);
      im.onerror = () => { FOTOS.delete(src); si(null); };
      im.src = src;
    }));
  }
  return FOTOS.get(src);
}

// los archivos de cada obra por tamaño: chico (listas y calendario), medio y grande (la noche abierta)
export function archivosDe(obra, talla) {
  const a = archivoDe(obra?.nombre || '');
  if (!CUADROS.has(a)) return null;
  return {
    nombre: a,
    pintura: `/arda/cuadros/${{ chico: 'chico/', medio: '', grande: 'grande/' }[talla]}${a}.webp`,
    boceto: `/arda/cuadros/boceto/${talla === 'chico' ? 'chico/' : ''}${a}.webp`,
  };
}

export function crearPintor(lienzo, { nombre, pintura }, finos) {
  const trazos = trazosDe(nombre, finos); const N = trazos.length;
  const ctx = lienzo.getContext('2d');
  const mascara = document.createElement('canvas'); const m = mascara.getContext('2d');
  let W = 0; let H = 0; let img = null; let hecho = 0; let meta = 0; let animar = false; let raf = 0; let vivo = true;

  const marcar = (a, b) => {
    for (let i = Math.floor(a); i < Math.min(N, Math.ceil(b)); i += 1) trazar(m, W, trazos[i], Math.max(0, a - i), Math.min(1, b - i));
    if (b >= N) { m.globalAlpha = 1; m.fillRect(0, 0, W, H); }
  };
  const ver = () => {
    if (!img || !W) return;
    const k = Math.max(W / img.naturalWidth, H / img.naturalHeight); const w = img.naturalWidth * k; const h = img.naturalHeight * k;
    ctx.globalCompositeOperation = 'copy'; ctx.drawImage(mascara, 0, 0);
    ctx.globalCompositeOperation = 'source-in'; ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
  };
  const rehacer = () => { m.clearRect(0, 0, W, H); if (hecho > 0) marcar(0, hecho); ver(); };
  const correr = () => {
    cancelAnimationFrame(raf);
    if (!img || !W) return;
    if (!animar || document.hidden || meta <= hecho) { hecho = meta; rehacer(); return; }
    const de = hecho; const dura = 500 + (1700 * (meta - de)) / N; let t0 = 0;
    const paso = (t) => {
      if (!vivo) return;
      t0 = t0 || t;
      const u = Math.min(1, (t - t0) / dura); const e = u < 0.5 ? 2 * u * u : 1 - ((2 - 2 * u) ** 2) / 2;
      const sig = u < 1 ? de + (meta - de) * e : meta;
      marcar(hecho, sig); hecho = sig; ver();
      if (u < 1) raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
  };
  const medir = () => {
    const d = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(lienzo.clientWidth * d); const h = Math.round(lienzo.clientHeight * d);
    if (!w || !h || (w === W && h === H)) return;
    const primera = !W;
    W = w; H = h; lienzo.width = w; lienzo.height = h; mascara.width = w; mascara.height = h;
    m.lineCap = 'round'; m.lineJoin = 'round';
    if (primera) correr(); else rehacer();
  };
  const ojo = new ResizeObserver(medir); ojo.observe(lienzo);
  cargar(pintura).then((im) => { if (vivo && im) { img = im; correr(); } });

  return {
    ir(p, conAnimacion) { meta = Math.max(0, Math.min(1, p)) * N; animar = conAnimacion; correr(); },
    fin() { vivo = false; cancelAnimationFrame(raf); ojo.disconnect(); },
  };
}
