// Cuadros de Blender → lo que usa la página (public/alma/sala). Se puede correr a medio render.
//   node scripts/alma/sala/empaca.mjs <carpeta de cuadros>
import sharp from 'sharp'; import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const H = process.argv[2]; const A = path.resolve('public/alma/sala'); fs.mkdirSync(A, { recursive: true });
const pngs = (d) => (fs.existsSync(d) ? fs.readdirSync(d).filter((f) => /^\d{4}\.png$/.test(f) && Date.now() - fs.statSync(path.join(d, f)).mtimeMs > 1500).sort() : []);
for (const m of ['h', 'v']) {
  // arma-X son 121 cuadros parejos; arma-X2, los de en medio (impares de 241) donde la cámara va despacio
  const de = path.join(H, `arma-${m}`); const de2 = `${de}2`; const a = path.join(A, m); fs.rmSync(a, { recursive: true, force: true }); fs.mkdirSync(a, { recursive: true }); let peso = 0; if (!pngs(de).length) continue; const puntos = {}; const total = 241;
  const lista = [...pngs(de).map((f) => [path.join(de, f), Number(f.slice(0, 4)) * 2]), ...pngs(de2).map((f) => [path.join(de2, f), Number(f.slice(0, 4))])].sort((x, y) => x[1] - y[1]);
  await Promise.all(lista.map(async ([o, i]) => { const s = path.join(a, `${String(i).padStart(4, '0')}.webp`); await sharp(o).webp({ quality: 84, effort: 5 }).toFile(s); peso += fs.statSync(s).size; }));
  for (const [d, k] of [[de, 2], [de2, 1]]) if (fs.existsSync(d)) for (const f of fs.readdirSync(d).filter((q) => q.startsWith('puntos'))) for (const [i, p] of Object.entries(JSON.parse(fs.readFileSync(path.join(d, f))))) puntos[Number(i) * k] = p;
  const { width: w, height: h } = await sharp(lista[0][0]).metadata();
  for (const [k, p] of Object.entries(puntos)) for (const n of Object.keys(p)) { if (n[0] === 'l' && Number(k) !== total - 1) delete p[n]; else p[n] = p[n].slice(0, 2); }
  fs.writeFileSync(path.join(a, 'indice.json'), JSON.stringify({ total, w, h, hay: lista.map((q) => q[1]), puntos })); console.log('arma', m, `${lista.length}/${total}`, (peso / 1e6).toFixed(1), 'MB');
  // la entrada: 32 cuadros a 4 por segundo; los de en medio los calcula ffmpeg (el movimiento es lento)
  const en = path.join(H, `entrada-${m}`); const q = pngs(en).filter((f) => Number(f.slice(0, 4)) % 2 === 0); if (q.length) {
    await sharp(path.join(en, q[0])).webp({ quality: 84, effort: 6 }).toFile(path.join(A, `entrada-${m}.webp`));
    if (q.length === 32 && !fs.existsSync(path.join(A, `entrada-${m}.mp4`))) { const T = fs.mkdtempSync('/tmp/entrada-'); [...q.slice(-3), ...q, ...q.slice(0, 3)].forEach((f, i) => fs.symlinkSync(path.join(en, f), path.join(T, `${String(i).padStart(4, '0')}.png`))); execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', '4', '-i', path.join(T, '%04d.png'), '-vf', 'minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,trim=start=0.75:end=8.75,setpts=PTS-STARTPTS,fillborders=left=4:right=4:top=4:bottom=4:mode=smear,noise=alls=3:allf=t,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', m === 'h' ? '20' : '21', '-movflags', '+faststart', '-an', path.join(A, `entrada-${m}.mp4`)]); }
  }
  const b = path.join(H, `barra-${m}`, '0000.png'); if (fs.existsSync(b)) await sharp(b).webp({ quality: 84, effort: 6 }).toFile(path.join(A, `barra-${m}.webp`));
}
const M = path.join(H, 'medallas'); if (fs.existsSync(M)) { fs.mkdirSync(path.join(A, 'm'), { recursive: true }); await Promise.all(fs.readdirSync(M).filter((f) => f.endsWith('.png')).map((f) => sharp(path.join(M, f)).webp({ quality: 82, alphaQuality: 90, effort: 5 }).toFile(path.join(A, 'm', f.replace('.png', '.webp'))))); }
