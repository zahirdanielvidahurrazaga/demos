import { LOGOS, PALABRAS } from '/home/claude/demos/src/demo/santuario/marcas.js';
import sharp from '/home/claude/demos/node_modules/sharp/lib/index.js';
const e = LOGOS.elite; console.log(Object.keys(LOGOS), Object.keys(e), e.w, e.h, Object.entries(e).map(([k, v]) => k + ':' + (Array.isArray(v) ? 'lista ' + v.length : String(v).slice(0, 40))).join(' | '));
const todo = (o) => Object.entries(o).filter(([k]) => k !== 'w' && k !== 'h').flatMap(([k, v]) => (Array.isArray(v) ? v.map((x) => [k, x]) : [[k, v]])).filter(([, x]) => typeof x === 'string' && /^[Mm]/.test(x));
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${e.w} ${e.h}" width="900">${todo(e).map(([k, p]) => `<path fill-rule="evenodd" fill="${/punto|rojo|gota/.test(k) ? '#d3221a' : '#fff'}" d="${p}"/>`).join('')}</svg>`;
await sharp(Buffer.from(svg)).png().toFile('/home/claude/persona/adelanto/c/elite.png');
