// Los archivos que alguien graba o sube en la demo (videos del coach, notas de voz, fotos de comida). Se quedan en este navegador; en un gimnasio real van a la nube.
const base = () => new Promise((si, no) => { const r = indexedDB.open('santuario_archivos', 1); r.onupgradeneeded = () => r.result.createObjectStore('a'); r.onsuccess = () => si(r.result); r.onerror = () => no(r.error); });
const con = async (modo, fn) => { const d = await base(); return new Promise((si, no) => { const t = d.transaction('a', modo); const r = fn(t.objectStore('a')); t.oncomplete = () => { si(r.result); d.close(); }; t.onerror = () => no(t.error); t.onabort = () => no(t.error); }); };
export const guardaArchivo = (llave, blob) => con('readwrite', (o) => o.put(blob, llave));
export const traeArchivo = (llave) => con('readonly', (o) => o.get(llave));
export const borraArchivo = (llave) => con('readwrite', (o) => o.delete(llave));
