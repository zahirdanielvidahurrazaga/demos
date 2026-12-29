// Corre la película de la portada fuera del navegador, para revisarla cuadro por cuadro y para grabar clips.
import { createCanvas, loadImage, ImageData } from '@napi-rs/canvas'; import fs from 'node:fs';
export const PUB = process.env.PUB || '/home/claude/prueba/pub';
globalThis.window = { screen: { width: 1440, height: 900 } };
globalThis.document = { createElement: () => { const c = createCanvas(1, 1); return c; } };
globalThis.createImageBitmap = async (b) => loadImage(Buffer.from(await b.arrayBuffer()));
globalThis.fetch = async (u) => { const f = PUB + u.replace('/santuario/pelicula', ''); if (!fs.existsSync(f)) return { ok: false, status: 404, json: async () => null, blob: async () => { throw new Error('no hay ' + f); } }; const b = fs.readFileSync(f); return { ok: true, body: null, json: async () => JSON.parse(b), arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.length), blob: async () => new Blob([b]) }; };
export async function prepara(alto, w, h, dpr, extra = {}) {
  if (alto) globalThis.window.screen = { width: 390, height: 844 };
  const { montar } = await import('/home/claude/demos/src/demo/santuario/portadas/pelicula/pelicula.js'); const c = createCanvas(w * dpr, h * dpr); const x = await montar(c, { alto, ...extra }); x.medir(w, h, dpr); await new Promise((r) => setTimeout(r, 400)); return { c, x };
}
export const espera = (ms) => new Promise((r) => setTimeout(r, ms));
