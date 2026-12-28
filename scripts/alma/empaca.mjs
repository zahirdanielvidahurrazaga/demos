// PNG de Blender → WebP para la página + indice.json con los cuadros que ya existen.
//   node scripts/alma/empaca.mjs      (se puede correr a medio render)
import sharp from 'sharp'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const TOTAL = { resorte: 121, luz: 65 };
for (const [n, total] of Object.entries(TOTAL)) {
  const de = path.join(os.homedir(), 'alma-horno/cuadros', n); const a = path.resolve('public/alma/pelicula', n); fs.mkdirSync(a, { recursive: true });
  const hay = []; let peso = 0;
  const lista = fs.existsSync(de) ? fs.readdirSync(de).filter((f) => /^\d+\.png$/.test(f)).sort() : [];
  await Promise.all(lista.map(async (f) => {
    const s = path.join(a, f.replace('.png', '.webp')); const o = path.join(de, f);
    if (Date.now() - fs.statSync(o).mtimeMs < 1500) return; // se está escribiendo
    if (!fs.existsSync(s) || fs.statSync(s).mtimeMs < fs.statSync(o).mtimeMs) await sharp(o).modulate({ saturation: 1.06, brightness: 1.05 }).webp({ quality: 82, effort: 5 }).toFile(s);
    hay.push(Number(f.slice(0, 4))); peso += fs.statSync(s).size;
  }));
  fs.writeFileSync(path.join(a, 'indice.json'), JSON.stringify({ total, hay: hay.sort((x, y) => x - y) })); console.log(n, `${hay.length}/${total}`, (peso / 1e6).toFixed(1), 'MB');
}
