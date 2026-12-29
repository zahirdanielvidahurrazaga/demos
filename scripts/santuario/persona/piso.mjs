// node piso.mjs → letras.json y piso.json para hornear la luz (luzpiso.py)
import fs from 'fs'; import { ALTO, ATRAS, BARRA, FONDO, RENGLON, acomoda, apila, perfilPiso } from '../../../src/demo/santuario/portadas/barra/letras3d.js';
const T = JSON.parse(fs.readFileSync('trazos.json')); const pon = (a, sube) => a.letras.map((o) => ({ l: o.l, x: o.x, y: (o.y || 0) + sube, p: T[o.l].p })); const r = { ALTO, BARRA, ATRAS, FONDO, h: {}, v: {} };
for (const p of ['SANTUARIO', 'ELITE']) { r.h[p] = pon(acomoda(p), 0); r.v[p] = pon(apila(p), RENGLON); }
fs.writeFileSync('letras.json', JSON.stringify(r)); fs.writeFileSync('piso.json', JSON.stringify({ ...perfilPiso(), ambiente: { SANTUARIO: 0.05, ELITE: 0.5 }, luces: JSON.parse(fs.readFileSync('luces.json')) }));
