// ─────────────────────────────────────────────────────────────────────────────
// PELÍCULA — cuadros renderizados en Blender que se recorren con el dedo.
// Los archivos se bajan todos (ligeros), pero solo se tienen ABIERTOS los de
// alrededor: abiertos pesan ~6 MB cada uno y 120 juntos ahogarían el celular.
// ─────────────────────────────────────────────────────────────────────────────
const ABIERTOS = 26;
export const MEDIDA = { w: 1600, h: 900 };

export function crearPelicula(lienzo, base, { fundir = false, foco = [0.5, 0.5], focoAlto, alCargar } = {}) {
  const ctx = lienzo.getContext('2d', { alpha: false });
  const crudos = new Map(); const abiertos = new Map(); const abriendo = new Set();
  let hay = []; let total = 1; let pos = 0; let vivo = true; let W = 1; let H = 1; let dpr = 1; let sucio = true; let caja = { x: 0, y: 0, k: 1 }; let alto = false;

  const medir = () => {
    W = lienzo.clientWidth || 1; H = lienzo.clientHeight || 1; dpr = Math.min(window.devicePixelRatio || 1, 2);
    lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr);
    const k = Math.max(W / MEDIDA.w, H / MEDIDA.h); caja = { k, x: (W - MEDIDA.w * k) * foco[0], y: (H - MEDIDA.h * k) * foco[1] }; sucio = true; alto = W / H < 0.9;
  };
  const ro = new ResizeObserver(medir); ro.observe(lienzo); medir();

  // el cuadro que existe más cerca (mientras termina el render o la descarga)
  const cerca = (f, tabla) => { let m = null; for (const i of tabla) if (m === null || Math.abs(i - f) < Math.abs(m - f)) m = i; return m; };
  const abrir = async (i) => {
    if (i === null || abiertos.has(i) || abriendo.has(i) || !crudos.has(i)) return;
    abriendo.add(i);
    try { const b = await createImageBitmap(crudos.get(i)); if (vivo) { abiertos.set(i, b); sucio = true; } else b.close(); } catch { /* se intenta otra vez al volver a pasar */ }
    abriendo.delete(i);
    if (abiertos.size > ABIERTOS) { const lejos = [...abiertos.keys()].sort((a, b) => Math.abs(b - pos) - Math.abs(a - pos)); while (abiertos.size > ABIERTOS) { const x = lejos.shift(); abiertos.get(x).close(); abiertos.delete(x); } }
  };

  (async () => {
    const r = await fetch(`${base}/indice.json`); const ind = await r.json(); total = ind.total; hay = ind.hay;
    // de grueso a fino: con los primeros ya se puede mover
    const orden = [...hay].sort((a, b) => (a % 8 ? 1 : 0) - (b % 8 ? 1 : 0) || (a % 4 ? 1 : 0) - (b % 4 ? 1 : 0) || a - b); const primeros = orden.filter((i) => i % 8 === 0).length || 1; let listos = 0;
    const baja = async () => {
      while (orden.length && vivo) {
        const i = orden.shift();
        try { const q = await fetch(`${base}/${String(i).padStart(4, '0')}.webp`); if (q.ok) crudos.set(i, await q.blob()); } catch { /* falta ese cuadro: se usa el de junto */ }
        listos += 1; alCargar?.(Math.min(1, listos / primeros)); if (Math.abs(i - pos) < 6) abrir(i);
      }
    };
    await Promise.all(Array.from({ length: 6 }, baja));
  })().catch(() => alCargar?.(1));

  const dibuja = (i, a) => { const b = abiertos.get(i); if (!b) return false; ctx.globalAlpha = a; ctx.drawImage(b, caja.x * dpr, caja.y * dpr, MEDIDA.w * caja.k * dpr, MEDIDA.h * caja.k * dpr); return true; };
  return {
    /** p: 0..1 a lo largo de la película */
    pinta(p) {
      const f = Math.max(0, Math.min(1, p)) * (total - 1); if (Math.abs(f - pos) > 0.004) sucio = true; pos = f;
      if (alto && focoAlto) { const x = (W - MEDIDA.w * caja.k) * focoAlto(p); if (Math.abs(x - caja.x) > 0.05) { caja.x = x; sucio = true; } } // en vertical el encuadre viaja
      const listos = [...crudos.keys()]; if (!listos.length) return;
      for (let d = 0; d <= 7; d += 1) { abrir(cerca(f + d, listos)); abrir(cerca(f - d, listos)); }
      if (!sucio) return; sucio = false; ctx.imageSmoothingQuality = 'high';
      const ab = [...abiertos.keys()]; if (!ab.length) { sucio = true; return; }
      if (!fundir) { dibuja(cerca(f, ab), 1); ctx.globalAlpha = 1; return; }
      const abajo = Math.max(...ab.filter((i) => i <= f), -1); const arriba = Math.min(...ab.filter((i) => i > f), Infinity);
      if (abajo < 0) dibuja(arriba, 1); else { dibuja(abajo, 1); if (arriba < Infinity) dibuja(arriba, (f - abajo) / (arriba - abajo)); } ctx.globalAlpha = 1;
    },
    /** un punto de la foto (0..1) → pixeles de la pantalla */
    punto: (x, y) => [caja.x + x * MEDIDA.w * caja.k, caja.y + y * MEDIDA.h * caja.k],
    alto: () => H,
    cierra() { vivo = false; ro.disconnect(); abiertos.forEach((b) => b.close()); abiertos.clear(); crudos.clear(); },
  };
}
