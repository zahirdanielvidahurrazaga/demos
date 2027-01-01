/** Lee una foto de la computadora o del teléfono y la deja ligera para guardarla en este navegador. Nada se sube a ningún lado. */
export function leeFoto(archivo, { an = 640, al = 640, recorta = true } = {}) {
  return new Promise((ok, no) => {
    if (!archivo?.type.startsWith('image/')) { no(new Error('tipo')); return; } const u = URL.createObjectURL(archivo); const i = new Image();
    i.onload = () => { const c = document.createElement('canvas'); const e = recorta ? Math.max(an / i.width, al / i.height) : Math.min(1, an / i.width, al / i.height); c.width = recorta ? an : Math.round(i.width * e); c.height = recorta ? al : Math.round(i.height * e); const w = i.width * e; const h = i.height * e; c.getContext('2d').drawImage(i, (c.width - w) / 2, recorta ? (c.height - h) * 0.35 : 0, w, h); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.82)); };
    i.onerror = () => { URL.revokeObjectURL(u); no(new Error('lectura')); }; i.src = u;
  });
}
