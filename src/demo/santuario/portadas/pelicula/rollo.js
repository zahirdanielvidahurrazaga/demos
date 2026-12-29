// Los cuadros de la portada llegan en paquetes: muchas imágenes pegadas en un solo archivo, para no pedir 170 archivos sueltos.
// `guion.json` dice dónde empieza y acaba cada una. Se van usando conforme llegan, sin esperar el paquete completo.

/** Baja un paquete. `orden[k]` es el número de cuadro que va en el lugar k: primero unos cuantos salteados, para que se pueda bajar la página antes de que llegue todo. */
export function rollo(nombre, url, { cortes, orden }) {
  const n = cortes.length - 1; const imagenes = new Array(n).fill(null); const r = { nombre, n, imagenes, llegaron: 0, listo: false };
  r.baja = async (alLlegar, señal) => {
    const res = await fetch(url, { signal: señal }); if (!res.ok) throw new Error(`${nombre}: ${res.status}`);
    const todo = new Uint8Array(cortes[n]); let van = 0; let k = 0; const lector = res.body?.getReader?.();
    const corta = () => { while (k < n && van >= cortes[k + 1]) { imagenes[orden ? orden[k] : k] = new Blob([todo.subarray(cortes[k], cortes[k + 1])], { type: 'image/webp' }); k += 1; r.llegaron = k; } alLlegar?.(van / cortes[n]); };
    if (!lector) { todo.set(new Uint8Array(await res.arrayBuffer())); van = cortes[n]; corta(); } else for (;;) { const { done, value } = await lector.read(); if (done) break; todo.set(value, van); van += value.length; corta(); }
    r.listo = true;
  };
  return r;
}

const abre = async (blob) => {
  if (typeof createImageBitmap === 'function') return createImageBitmap(blob);
  const i = new Image(); i.src = URL.createObjectURL(blob); try { await i.decode(); } finally { URL.revokeObjectURL(i.src); } return i;
};

/** Tiene abiertas solo las imágenes que están por usarse. Abiertas todas pesan cerca de 1 GB y el teléfono cierra la página. */
export function mesa(tope) {
  const abiertas = new Map(); const abriendo = new Set(); let reloj = 0; let vive = true;
  const clave = (r, i) => `${r.nombre}.${i}`;
  const suelta = () => { if (abiertas.size <= tope) return; const lista = [...abiertas].sort((a, b) => a[1].usada - b[1].usada); for (const [k, v] of lista.slice(0, abiertas.size - tope)) { v.img.close?.(); abiertas.delete(k); } };
  return {
    /** Pide abrir estos cuadros, del más urgente al que menos. */
    pide(lista) {
      reloj += 1; lista.forEach(([r, i], lugar) => {
        const k = clave(r, i); const ya = abiertas.get(k); if (ya) { ya.usada = reloj - lugar * 0.01; return; }
        if (abriendo.size >= 4 || abriendo.has(k) || !r.imagenes[i]) return;
        abriendo.add(k); abre(r.imagenes[i]).then((img) => { if (!vive) { img.close?.(); return; } abiertas.set(k, { img, usada: reloj }); suelta(); }).catch(() => {}).finally(() => abriendo.delete(k));
      });
    },
    /** El cuadro que se pide o, si todavía no abre, el más cercano que sí. Devuelve [imagen, número]. */
    toma(r, i) {
      for (let d = 0; d < r.n; d += 1) for (const j of d ? [i - d, i + d] : [i]) { const x = abiertas.get(clave(r, j)); if (x) { x.usada = reloj; return [x.img, j]; } }
      return null;
    },
    cierra() { vive = false; abiertas.forEach((v) => v.img.close?.()); abiertas.clear(); },
  };
}
