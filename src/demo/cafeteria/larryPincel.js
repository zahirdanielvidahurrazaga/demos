// ─────────────────────────────────────────────────────────────────────────────
// LARRY «PINCEL» (15-dic-2026): Larry dibujado desde cero en código, sin IA.
// Estilo: mancha plana color lana + trazos de pincel seco en tinta + UN acento
// (el popote y el vaso en naranja). Referencia de estilo: dontboardme.com (solo
// inspiración). Devuelve el SVG como texto para usarlo en HTML o en React.
// Cada trazo es una figura rellena que se adelgaza en las puntas (como pincel);
// el filtro `seco` le da orilla rasposa. Semilla fija: siempre sale igual.
// El vaso lleva su isotipo (la U con aro) calcado en logo.js.
// ─────────────────────────────────────────────────────────────────────────────
import { ISOTIPO, ISOTIPO_CIRCULO } from './logo';

function azar(semilla) {
  let a = semilla >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const f = (n) => Math.round(n * 10) / 10;

// trazo de pincel sobre una curva cúbica: grueso al centro, fino en las puntas
function trazo(p0, p1, p2, p3, ancho, { arranque = 0.25 } = {}) {
  const N = 18; const izq = []; const der = [];
  for (let i = 0; i <= N; i += 1) {
    const t = i / N; const u = 1 - t;
    const x = u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0];
    const y = u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1];
    const dx = 3 * u * u * (p1[0] - p0[0]) + 6 * u * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0]);
    const dy = 3 * u * u * (p1[1] - p0[1]) + 6 * u * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1]);
    const l = Math.hypot(dx, dy) || 1;
    // el pincel entra apoyado y sale levantándose
    const w = (ancho / 2) * Math.pow(Math.sin(Math.PI * Math.min(1, t + 0.04)), 0.55) * (1 - arranque * t);
    izq.push([x - (dy / l) * w, y + (dx / l) * w]);
    der.push([x + (dy / l) * w, y - (dx / l) * w]);
  }
  const pts = izq.concat(der.reverse());
  return `M${pts.map((p) => `${f(p[0])} ${f(p[1])}`).join('L')}Z`;
}

// contorno con borlas de lana (orilla esponjada) a partir de un polígono
function lanudo(puntos, { borla = 34, alto = 0.5, sinBorde = () => false, r }) {
  const cx = puntos.reduce((s, p) => s + p[0], 0) / puntos.length;
  const cy = puntos.reduce((s, p) => s + p[1], 0) / puntos.length;
  let d = `M${f(puntos[0][0])} ${f(puntos[0][1])}`;
  for (let i = 0; i < puntos.length; i += 1) {
    const a = puntos[i]; const b = puntos[(i + 1) % puntos.length];
    if (sinBorde(a, b)) { d += `L${f(b[0])} ${f(b[1])}`; continue; }
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.round(L / borla));
    let nx = (b[1] - a[1]) / L; let ny = -(b[0] - a[0]) / L;
    const mx = (a[0] + b[0]) / 2; const my = (a[1] + b[1]) / 2;
    if (nx * (mx - cx) + ny * (my - cy) < 0) { nx = -nx; ny = -ny; }
    for (let k = 0; k < n; k += 1) {
      const t0 = k / n; const t1 = (k + 1) / n; const tm = (t0 + t1) / 2;
      const h = (L / n) * alto * (0.7 + r() * 0.6);
      const qx = a[0] + (b[0] - a[0]) * tm + nx * h; const qy = a[1] + (b[1] - a[1]) * tm + ny * h;
      const ex = a[0] + (b[0] - a[0]) * t1; const ey = a[1] + (b[1] - a[1]) * t1;
      d += `Q${f(qx)} ${f(qy)} ${f(ex)} ${f(ey)}`;
    }
  }
  return `${d}Z`;
}

function dentro(p, poli) {
  let s = false;
  for (let i = 0, j = poli.length - 1; i < poli.length; j = i, i += 1) {
    const [xi, yi] = poli[i]; const [xj, yj] = poli[j];
    if ((yi > p[1]) !== (yj > p[1]) && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) s = !s;
  }
  return s;
}

// rizo: medio círculo abierto (la lana del copete)
function rizo(r, cx, cy, radio, ancho) {
  const a = r() * Math.PI * 2; const b = a + 2.1 + r() * 0.9;
  const p0 = [cx + Math.cos(a) * radio, cy + Math.sin(a) * radio];
  const p3 = [cx + Math.cos(b) * radio, cy + Math.sin(b) * radio];
  const k = radio * 1.25;
  const p1 = [p0[0] - Math.sin(a) * k, p0[1] + Math.cos(a) * k];
  const p2 = [p3[0] + Math.sin(b) * k, p3[1] - Math.cos(b) * k];
  return trazo(p0, p1, p2, p3, ancho, { arranque: 0.1 });
}

const CUERPOS = {
  busto: [[372, 470], [352, 600], [300, 712], [180, 800], [86, 920], [40, 1100], [960, 1100], [914, 920], [820, 800], [700, 712], [648, 600], [628, 470]],
  // echado como pan (así se sientan las alpacas): el cuello sale del frente y el lomo se va a la derecha
  acostado: [[372, 470], [352, 600], [310, 700], [250, 800], [205, 900], [200, 1000], [240, 1080], [300, 1100], [1450, 1100], [1540, 1060], [1590, 980], [1585, 890], [1540, 820], [1450, 770], [1300, 735], [1100, 722], [900, 722], [740, 705], [660, 640], [632, 560], [628, 470]],
};
const VISTAS = { busto: '0 0 1000 1100', acostado: '180 0 1440 1100', asoma: '226 0 548 700' };
const COPETE = Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return [500 + Math.cos(a) * 196, 238 + Math.sin(a) * 112]; });

/**
 * @param {object} o
 * @param {'busto'|'acostado'|'asoma'} [o.pose] busto = sentado de frente · acostado = echado, largo (cruza dos páginas) · asoma = solo cabeza y cuello
 * @param {'abiertos'|'medio'|'dormido'} [o.ojos]
 * @param {string} [o.bufanda] color de la bufanda (el «Larry del mes»)
 * @param {number} [o.inclina] grados que ladea la cabeza
 * @param {boolean} [o.vaso] el vaso y el popote en naranja
 * @param {string} [o.lana] color de la mancha
 * @param {string} [o.tinta]
 * @param {string} [o.acento]
 * @param {string} [o.id] prefijo de los ids del SVG (para tener varios en la página)
 */
export function larryPincel({ pose = 'busto', ojos = 'abiertos', vaso = pose !== 'asoma', bufanda = null, inclina = 0, lana = '#FFFDF8', tinta = '#151413', acento = '#E8672C', id = 'lp', semilla = 7 } = {}) {
  const r = azar(semilla);
  const CUERPO = CUERPOS[pose] || CUERPOS.busto;
  const xs = CUERPO.map((p) => p[0]);
  const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
  const cxC = xs.reduce((a, b) => a + b, 0) / xs.length; const cyC = CUERPO.reduce((a, p) => a + p[1], 0) / CUERPO.length;
  const pelo = []; const caraTrazos = []; const copeteTrazos = []; const orejas = [];

  // ── lana del cuerpo: rizos sueltos (alpaca = lana rizada, no pelo lacio) ──
  let tries = 0; const usados = [];
  const cuantos = pose === 'acostado' ? 66 : 40;
  while (pelo.length < cuantos && tries < 6000) {
    tries += 1;
    const p = [x0 + r() * (x1 - x0), 470 + r() * 610];
    if (!dentro(p, CUERPO) || usados.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 74)) continue;
    usados.push(p);
    pelo.push(rizo(r, p[0], p[1], 17 + r() * 15, 7 + r() * 3));
  }
  // flecos cortos en la orilla, hacia afuera (la normal de cada orilla)
  for (let i = 0; i < CUERPO.length - 1; i += 1) {
    const a = CUERPO[i]; const b = CUERPO[i + 1];
    if (a[1] >= 1100 && b[1] >= 1100) continue;
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let nx = (b[1] - a[1]) / L; let ny = -(b[0] - a[0]) / L;
    if (nx * ((a[0] + b[0]) / 2 - cxC) + ny * ((a[1] + b[1]) / 2 - cyC) < 0) { nx = -nx; ny = -ny; }
    const n = Math.round(L / 70);
    for (let k = 0; k < n; k += 1) {
      const t = (k + 0.3 + r() * 0.4) / n; const x = a[0] + (b[0] - a[0]) * t; const y = a[1] + (b[1] - a[1]) * t;
      if (y > 1050) continue;
      const cae = ny < -0.6 ? 0 : 1; // arriba el fleco se para; a los lados cae
      pelo.push(trazo([x - nx * 24, y - ny * 24 - 6 * cae], [x - nx * 6, y - ny * 6 + 4 * cae], [x + nx * 8, y + ny * 8 + 18 * cae], [x + nx * 14, y + ny * 18 + 38 * cae], 7 + r() * 3));
    }
  }

  // ── orejas (hojas lisas, con su línea de adentro) ──
  const oreja = (s) => {
    const X = (x) => (s < 0 ? x : 1000 - x);
    orejas.push(`<path d="M${X(368)} 254C${X(300)} 196 ${X(284)} 104 ${X(306)} 42C${X(316)} 14 ${X(346)} 12 ${X(358)} 36C${X(388)} 96 ${X(430)} 168 ${X(432)} 248Z" fill="${lana}"/>`);
    orejas.push(`<path d="${trazo([X(372), 214], [X(352), 160], [X(334), 108], [X(330), 62], 11)}" fill="${tinta}"/>`);
    orejas.push(`<path d="${trazo([X(318), 26], [X(286), 96], [X(298), 196], [X(362), 252], 8, { arranque: 0.5 })}" fill="${tinta}"/>`);
  };
  oreja(-1); oreja(1);

  // ── cara ──
  const cabeza = `M362 300C362 220 638 220 638 300L644 430C644 528 588 598 500 604C412 598 356 528 356 430Z`;
  caraTrazos.push(trazo([360, 360], [352, 440], [368, 520], [416, 576], 9, { arranque: 0.4 }));
  caraTrazos.push(trazo([640, 360], [648, 440], [632, 520], [584, 576], 9, { arranque: 0.4 }));
  const ojo = (x) => {
    if (ojos === 'medio') return `<ellipse cx="${x}" cy="432" rx="16" ry="11" fill="${tinta}"/><path d="${trazo([x - 27, 426], [x - 12, 416], [x + 12, 416], [x + 27, 426], 10, { arranque: 0 })}" fill="${tinta}"/>`;
    if (ojos === 'dormido') return `<path d="${trazo([x - 30, 418], [x - 15, 442], [x + 15, 442], [x + 30, 418], 10, { arranque: 0 })}" fill="${tinta}"/>`;
    return `<g class="lp-ojo"><ellipse cx="${x}" cy="424" rx="17" ry="22" fill="${tinta}"/><circle cx="${x + 6}" cy="415" r="6" fill="${lana}"/></g>`;
  };
  const nariz = `<path d="M472 500Q500 488 528 500Q521 529 500 534Q479 529 472 500Z" fill="${tinta}"/>`;
  caraTrazos.push(trazo([500, 530], [501, 540], [500, 548], [500, 558], 7, { arranque: 0 }));
  caraTrazos.push(trazo([462, 556], [482, 582], [518, 582], [538, 556], 9, { arranque: 0 }));

  // ── copete: nube de rizos ──
  for (let i = 0; i < 22; i += 1) {
    const a = r() * Math.PI * 2; const d = Math.sqrt(r());
    const cx = 500 + Math.cos(a) * 160 * d; const cy = 230 + Math.sin(a) * 84 * d;
    copeteTrazos.push(rizo(r, cx, cy, 15 + r() * 13, 7 + r() * 3));
  }

  const bufandaSvg = bufanda ? `
    <g class="lp-bufanda">
      <path d="M560 646L626 640L652 812Q620 826 586 818Z" fill="${bufanda}"/>
      <path d="M336 598Q500 652 664 598L672 664Q500 722 328 664Z" fill="${bufanda}"/>
      <g fill="${tinta}" filter="url(#${id}-seco)">
        <path d="${trazo([350, 626], [450, 666], [560, 666], [652, 626], 9, { arranque: 0 })}"/>
        <path d="${trazo([590, 700], [596, 740], [604, 776], [610, 806], 8)}"/>
        ${[592, 612, 632, 650].map((x) => `<path d="${trazo([x, 812], [x + 1, 826], [x + 2, 838], [x + 3, 852], 7, { arranque: 0 })}"/>`).join('')}
      </g>
    </g>` : '';

  const vasoSvg = vaso ? `
    <g class="lp-vaso">
      <path class="lp-popote" d="M528 566C610 630 712 720 772 892" fill="none" stroke="${acento}" stroke-width="17" stroke-linecap="round" filter="url(#${id}-seco)"/>
      <path d="M690 928L872 928L856 1112L706 1112Z" fill="${acento}"/>
      <path d="${trazo([694, 940], [700, 1000], [704, 1060], [708, 1108], 8)}" fill="${tinta}" opacity=".9"/>
      <path d="M676 902Q676 888 690 888L870 888Q884 888 884 902L884 918Q884 932 870 932L690 932Q676 932 676 918Z" fill="${tinta}"/>
      <circle cx="781" cy="1016" r="54" fill="${lana}"/>
      <path d="${ISOTIPO.d}" fill="${tinta}" fill-rule="evenodd" transform="translate(${f(781 - ISOTIPO_CIRCULO.cx * 0.6)} ${f(1016 - ISOTIPO_CIRCULO.cy * 0.6)}) scale(.6)"/>
    </g>` : '';

  return `<svg viewBox="${VISTAS[pose] || VISTAS.busto}" preserveAspectRatio="xMidYMax meet" xmlns="http://www.w3.org/2000/svg" class="lp" role="img" aria-label="Larry, la alpaca de Barista Coffee Club">
  <defs>
    <filter id="${id}-seco" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="3" result="o"/>
      <feDisplacementMap in="SourceGraphic" in2="o" scale="5" result="m"/>
      <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed="8" result="g"/>
      <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -7 5.3" result="hueco"/>
      <feComposite in="m" in2="hueco" operator="in"/>
    </filter>
  </defs>
  <g class="lp-cuerpo">
    <path d="${lanudo(CUERPO, { r, borla: 40, alto: 0.38, sinBorde: (a, b) => a[1] >= 1100 && b[1] >= 1100 })}" fill="${lana}"/>
    <g fill="${tinta}" filter="url(#${id}-seco)">${pelo.map((d) => `<path d="${d}"/>`).join('')}</g>
  </g>
  <g class="lp-cabeza"${inclina ? ` transform="rotate(${inclina} 500 600)"` : ''}>
    <g class="lp-orejas" filter="url(#${id}-seco)">${orejas.join('')}</g>
    <path d="${cabeza}" fill="${lana}"/>
    <g fill="${tinta}" filter="url(#${id}-seco)">${caraTrazos.map((d) => `<path d="${d}"/>`).join('')}${nariz}${ojo(438)}${ojo(562)}</g>
    <path d="${lanudo(COPETE, { r, borla: 30, alto: 0.55 })}" fill="${lana}"/>
    <g fill="${tinta}" filter="url(#${id}-seco)">${copeteTrazos.map((d) => `<path d="${d}"/>`).join('')}</g>
  </g>
  ${bufandaSvg}
  ${vasoSvg}
</svg>`;
}

// el vaso de Larry SOLO (sin popote), para ponerlo en otra escena. Su base queda en (0,0).
export function vasoLarry({ lana = '#FFFDF8', tinta = '#151413', acento = '#E8672C', escala = 1 } = {}) {
  return `<g transform="scale(${escala}) translate(-781 -1112)">
      <path d="M690 928L872 928L856 1112L706 1112Z" fill="${acento}"/>
      <path d="M676 902Q676 888 690 888L870 888Q884 888 884 902L884 918Q884 932 870 932L690 932Q676 932 676 918Z" fill="${tinta}"/>
      <circle cx="781" cy="1016" r="54" fill="${lana}"/>
      <path d="${ISOTIPO.d}" fill="${tinta}" fill-rule="evenodd" transform="translate(${f(781 - ISOTIPO_CIRCULO.cx * 0.6)} ${f(1016 - ISOTIPO_CIRCULO.cy * 0.6)}) scale(.6)"/>
    </g>`;
}
