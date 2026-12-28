// ─────────────────────────────────────────────────────────────────────────────
// CUADROS — la película 3D que avanza con el scroll (propuesta J «La sala del sol»).
// Una versión para compu (h, 16:9) y otra para celular (v, 9:16), renderizadas con su
// propia cámara. Se bajan de grueso a fino y solo hay ~24 cuadros abiertos a la vez.
// indice.json: { total, w, h, hay: [cuadros], puntos: { cuadro: { pieza: [x, y] } } }
// ─────────────────────────────────────────────────────────────────────────────
const ABIERTOS = 24;

export function crearCuadros(lienzo, base, { alCargar } = {}) {
  const ctx = lienzo.getContext('2d');
  const crudos = new Map(); const abiertos = new Map(); const abriendo = new Set();
  let ind = null; let pos = 0; let puesto = -1; let vivo = true; let W = 1; let H = 1; let dpr = 1; let caja = { x: 0, y: 0, k: 1 }; let listos = [];

  const medir = () => {
    W = lienzo.clientWidth || 1; H = lienzo.clientHeight || 1; dpr = Math.min(window.devicePixelRatio || 1, 2);
    lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr); puesto = -1;
    if (ind) caja = encuadre(pos / (ind.total - 1));
  };
  // Cubre la pantalla. Al final, si por la forma de la pantalla se cortaría algún lugar, se aleja hasta que quepan los diez.
  const encuadre = (t) => {
    const lleno = Math.max(W / ind.w, H / ind.h); const cabe = ind.w > ind.h ? (W / H < 1.6 ? W / ind.w : lleno) : (W / H > 0.5625 ? H / ind.h : lleno); const u = Math.max(0, Math.min(1, (t - 0.84) / 0.13)); const k = lleno + (cabe - lleno) * u * u * (3 - 2 * u);
    return { k, x: (W - ind.w * k) * (ind.w > ind.h ? 0.5 - 0.3 * u : 0.5), y: (H - ind.h * k) / 2 };
  };
  // si la imagen no llega a la orilla, se apaga suave hacia el color del piso
  const orillas = () => {
    const an = ind.w * caja.k; const al = ind.h * caja.k; const f = (x0, y0, x1, y1, x, y, w, h) => { const g = ctx.createLinearGradient(x0 * dpr, y0 * dpr, x1 * dpr, y1 * dpr); g.addColorStop(0, '#1d210f'); g.addColorStop(1, 'rgba(29,33,15,0)'); ctx.fillStyle = g; ctx.fillRect(x * dpr, y * dpr, w * dpr, h * dpr); };
    if (al < H - 1) { const s = al * 0.08; f(0, caja.y, 0, caja.y + s, 0, caja.y - 1, W, s + 1); f(0, caja.y + al, 0, caja.y + al - s, 0, caja.y + al - s, W, s + 1); }
    if (an < W - 1) { const s = an * 0.08; f(caja.x, 0, caja.x + s, 0, caja.x - 1, 0, s + 1, H); f(caja.x + an, 0, caja.x + an - s, 0, caja.x + an - s, 0, s + 1, H); }
  };
  const ro = new ResizeObserver(medir); ro.observe(lienzo);
  const cerca = (f, tabla) => { let m = null; for (const i of tabla) if (m === null || Math.abs(i - f) < Math.abs(m - f)) m = i; return m; };
  const abrir = async (i) => {
    if (i === null || abiertos.has(i) || abriendo.has(i) || !crudos.has(i)) return;
    abriendo.add(i);
    try { const b = await createImageBitmap(crudos.get(i)); if (vivo) abiertos.set(i, b); else b.close(); } catch { /* se intenta otra vez al volver a pasar */ }
    abriendo.delete(i);
    if (abiertos.size > ABIERTOS) { const lejos = [...abiertos.keys()].sort((a, b) => Math.abs(b - pos) - Math.abs(a - pos)); while (abiertos.size > ABIERTOS) { const x = lejos.shift(); abiertos.get(x).close(); abiertos.delete(x); } }
  };

  (async () => {
    for (let v = 0; v < 3 && !ind; v += 1) { try { ind = await (await fetch(`${base}/indice.json`)).json(); } catch { await new Promise((r) => { setTimeout(r, 600 * (v + 1)); }); } } if (!ind) throw new Error('sin película'); if (!vivo) return; medir();
    const pasos = [32, 16, 8, 4, 2, 1]; const nivel = (i) => pasos.findIndex((p) => i % p === 0);
    const orden = [...ind.hay].sort((a, b) => nivel(a) - nivel(b) || a - b); const primeros = orden.filter((i) => i % 16 === 0).length || 1; let van = 0;
    const baja = async () => {
      while (orden.length && vivo) {
        const i = orden.shift();
        try { const q = await fetch(`${base}/${String(i).padStart(4, '0')}.webp`); if (q.ok) { crudos.set(i, await q.blob()); listos = [...crudos.keys()]; } } catch { /* falta ese cuadro: se usa el de junto */ }
        van += 1; alCargar?.(Math.min(1, van / primeros)); if (Math.abs(i - pos) < 8) abrir(i);
      }
    };
    await Promise.all(Array.from({ length: 6 }, baja));
  })().catch(() => alCargar?.(1));

  return {
    /** t: 0..1 a lo largo de la película */
    pinta(t) {
      if (!ind || !listos.length) return; pos = Math.max(0, Math.min(1, t)) * (ind.total - 1);
      for (let d = 0; d <= 8; d += 1) { abrir(cerca(pos + d, listos)); abrir(cerca(pos - d, listos)); }
      const i = cerca(pos, abiertos.keys()); const c = encuadre(pos / (ind.total - 1)); if (i === null || (i === puesto && Math.abs(c.k - caja.k) + Math.abs(c.x - caja.x) / 900 < 1e-4)) return; puesto = i; caja = c;
      ctx.imageSmoothingQuality = 'high'; ctx.fillStyle = '#1d210f'; ctx.fillRect(0, 0, lienzo.width, lienzo.height); ctx.drawImage(abiertos.get(i), caja.x * dpr, caja.y * dpr, ind.w * caja.k * dpr, ind.h * caja.k * dpr); orillas();
    },
    /** dónde quedó una pieza en la pantalla (pixeles), en el cuadro que se está viendo */
    punto(n) { const p = ind?.puntos?.[Math.max(0, puesto)]?.[n]; return p ? [caja.x + p[0] * ind.w * caja.k, caja.y + p[1] * ind.h * caja.k] : null; },
    /** los diez lugares, vistos desde arriba (último cuadro) */
    lugares() { const p = ind?.puntos?.[ind.total - 1]; if (!p) return null; const caja = encuadre(1); return Array.from({ length: 10 }, (_, i) => { const q = p[`l${i}`]; return [caja.x + q[0] * ind.w * caja.k, caja.y + q[1] * ind.h * caja.k]; }); },
    cierra() { vivo = false; ro.disconnect(); abiertos.forEach((b) => b.close()); abiertos.clear(); crudos.clear(); },
  };
}
