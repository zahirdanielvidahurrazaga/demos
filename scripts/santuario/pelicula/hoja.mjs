import { prepara, espera } from './arma.mjs'; import { createCanvas } from '@napi-rs/canvas'; import fs from 'node:fs';
const [, , o, w, h, lista, cols = '4', esc = '.25', tt = '1.4'] = process.argv; const { c, x } = await prepara(o === 'v', +w, +h, +(process.env.DPR || 1)); const ps = lista.split(',').map(Number); const n = +cols; const e = +esc; const W = Math.round(w * e); const H = Math.round(h * e);
const q = createCanvas(n * (W + 4), Math.ceil(ps.length / n) * (H + 4)); const g = q.getContext('2d'); g.fillStyle = '#400'; g.fillRect(0, 0, q.width, q.height);
for (const [i, p] of ps.entries()) { for (let k = 0; k < 6; k += 1) { x.pinta(p, 0, { x: 0, y: 0 }, +tt); await espera(60); } g.drawImage(c, (i % n) * (W + 4), Math.floor(i / n) * (H + 4), W, H); }
fs.writeFileSync('/home/claude/persona/foto/x.png', q.toBuffer('image/png')); x.soltar();
