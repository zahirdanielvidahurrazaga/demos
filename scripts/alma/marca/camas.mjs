// Los diez reformers pintados de amarillo, sin fondo, para ensenalr «el tuyo» encima de la foto de la sala (src/demo/alma/cama/).
// Sale de las fotos de la sala que ya existen: no hace falta Blender. Volver a correrlo si se rehace la sala o cambian los colores.
//   node scripts/alma/marca/camas.mjs   →  public/alma/marca/camas-<ritmo>.webp
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { AMARILLO, PEDAZOS, TAPIZ } from '../../../src/demo/alma/sitio/marcaSala.js';

const DIR = fileURLToPath(new URL('../../../public/alma/marca/', import.meta.url));
const suave = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const dentro = (x, y, p) => { let si = false; for (let i = 0, j = p.length - 1; i < p.length; j = i, i += 1) if ((p[i][1] > y) !== (p[j][1] > y) && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) si = !si; return si; };
for (const [ritmo, t] of Object.entries(TAPIZ)) {
  const { data, info } = await sharp(`${DIR}sala-${ritmo}-v.webp`).removeAlpha().raw().toBuffer({ resolveWithObject: true }); const { width: W, height: H } = info; const sal = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) {
    const i = y * W + x; const [r, g, b] = [0, 1, 2].map((c) => data[i * 3 + c] / 255); const senal = [(r - b) / (r + 1e-3), (r - b) / (Math.max(r, b) + 1e-3), g / (r + 1e-3)][t.canal];
    const k = suave(t.de, t.a, senal); const luz = Math.max(0.36, Math.min(1.14, (0.3 * r + 0.59 * g + 0.11 * b) / t.luz)); const si = k > 0 && PEDAZOS.some((p) => dentro((x + 0.5) / W, (y + 0.5) / H, p));
    for (let c = 0; c < 3; c += 1) sal[i * 4 + c] = Math.min(255, Math.round(AMARILLO[c] * luz * 255)); sal[i * 4 + 3] = si ? Math.round(k * 255) : 0;
  }
  const a = await sharp(sal, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(`${DIR}camas-${ritmo}.webp`); console.log(ritmo, W, H, `${Math.round(a.size / 1024)} KB`);
}
