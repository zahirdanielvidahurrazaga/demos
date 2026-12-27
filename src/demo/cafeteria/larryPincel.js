import { larryCalco } from './larryCalco';
import { POSES_CALCO } from './larryPosesTrazos';
import { SENTADO_T, SENTADO_SILUETA, SENTADO_VASO, SENTADO_TINTA, SENTADO_HALO } from './larrySentadoTrazos';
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
const VISTAS = { busto: '0 0 1000 1100', sentado: '0 0 1000 1450', acostado: '180 0 1440 1100', asoma: '226 0 548 700', tres: '60 70 940 1030' };
const COPETE = Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return [500 + Math.cos(a) * 196, 238 + Math.sin(a) * 112]; });

/**
 * @param {object} o
 * @param {'busto'|'sentado'|'acostado'|'asoma'} [o.pose] busto = sentado de frente, cortado abajo · sentado = el busto con cuerpo completo (panza y patitas) · acostado = echado, largo (cruza dos páginas) · asoma = solo cabeza y cuello
 * @param {'abiertos'|'medio'|'dormido'} [o.ojos]
 * @param {string} [o.bufanda] color de la bufanda (el «Larry del mes»)
 * @param {number} [o.inclina] grados que ladea la cabeza
 * @param {boolean} [o.vaso] el vaso y el popote en naranja
 * @param {string} [o.lana] color de la mancha
 * @param {string} [o.tinta]
 * @param {string} [o.acento]
 * @param {boolean} [o.hierve] «line boil»: el trazo tiembla como animación a mano (3-4 cuadros por segundo)
 * @param {boolean} [o.filo] filo claro en las pezuñas de «duerme», para fondos negros
 * @param {'pincel'|'fiel'|'fiel-rizos'} [o.estilo] fiel = la anatomía de SU Larry (IG): contorno de tinta con borlas, ojos ∩ felices, nariz en Y, sonrisa ancha, sostiene el vaso
 * @param {string} [o.id] prefijo de los ids del SVG (para tener varios en la página)
 */
export function larryPincel({ pose = 'busto', ojos = 'abiertos', vaso = pose !== 'asoma', bufanda = null, inclina = 0, lana = '#FFFDF8', tinta = '#151413', acento = '#E8672C', id = 'lp', semilla = 7, hierve = false, estilo = 'fiel', largo = 0, filo = false } = {}) {
  if (POSES_CALCO[pose]) return larryPose({ pose, lana, tinta, acento, id, hierve, filo });
  if (pose === 'calco') return larryCalco({ lana, tinta, acento, id, hierve });
  if (estilo === 'fiel' || estilo === 'fiel-rizos') return larryFiel({ pose, ojos, vaso, bufanda, inclina, lana, tinta, acento, id, semilla, hierve, rizos: estilo === 'fiel-rizos', largo });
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
    </filter>${hierve ? `
    <filter id="${id}-hierve" x="-4%" y="-4%" width="108%" height="108%">
      <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="1" seed="1">
        <animate attributeName="seed" values="1;5;9;14" dur="1s" calcMode="discrete" repeatCount="indefinite"/>
      </feTurbulence>
      <feDisplacementMap in="SourceGraphic" scale="6"/>
    </filter>` : ''}
  </defs>${hierve ? `<g filter="url(#${id}-hierve)">` : ''}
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
  ${vasoSvg}${hierve ? '</g>' : ''}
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


// ─────────────────────────────────────────────────────────────────────────────
// LARRY «FIEL» (16-dic-2026): misma técnica (mancha plana + pincel seco + UN acento
// + hervor), pero con la anatomía del Larry que ellos ya usan (post «¿Por qué una
// alpaca?»): contorno grueso de tinta todo alrededor con borlas grandes, sin rizos
// por dentro, copete de nube que cae como fleco, orejas altas redondeadas, ojos
// cerrados felices (∩), nariz en Y, sonrisa ancha y el vaso agarrado con la pezuña.
// ─────────────────────────────────────────────────────────────────────────────
function borlas(puntos, { borla, alto, r, sinBorde = () => false }) {
  return lanudo(puntos, { borla, alto, r, sinBorde });
}
function larryFiel({ pose = 'busto', ojos = 'abiertos', vaso = pose !== 'asoma', bufanda = null, inclina = 0, lana = '#FFFDF8', tinta = '#151413', acento = '#E8672C', id = 'lf', semilla = 7, hierve = false, rizos = false, largo = 0 }) {
  if (pose === 'tres') return larryTres({ ojos, lana, tinta, acento, id, semilla, hierve, rizos, vaso });
  const r = azar(semilla);
  // largo: el busto sigue hacia abajo (la portada lo deja pasar a la sección del libro)
  const CUERPO = (CUERPOS[pose] || CUERPOS.busto).map(([x, y]) => (pose === 'busto' && largo && y >= 1100 ? [x < 500 ? x - 6 : x + 6, 1100 + largo] : [x, y]));
  const ALTO = pose === 'sentado' ? 1450 : 1100 + (pose === 'busto' ? largo : 0);
  const G = 17; // grueso del contorno
  const linea = (d, w = G) => `<path d="${d}" fill="none" stroke="${tinta}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const mancha = (d, w = G) => `<path d="${d}" fill="${lana}" stroke="${tinta}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const piso = (a, b) => a[1] >= ALTO && b[1] >= ALTO;

  // cuerpo y cuello: borlas grandes en la orilla
  const cuerpo = borlas(CUERPO, { borla: 64, alto: 0.34, r, sinBorde: piso });
  // unos rizos sueltos (solo en la variante «fiel-rizos»)
  const sueltos = [];
  if (rizos) {
    const xs = CUERPO.map((p) => p[0]); const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
    let n = 0; const usados = [];
    while (sueltos.length < (pose === 'acostado' ? 14 : 8) && n < 4000) {
      n += 1; const p = [x0 + r() * (x1 - x0), 680 + r() * 380];
      if (!dentro(p, CUERPO) || usados.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 120)) continue;
      // que no caiga detrás de la cara
      if (Math.abs(p[0] - 500) < 150 && p[1] < 760) continue;
      usados.push(p); sueltos.push(rizo(r, p[0], p[1], 20 + r() * 10, 9));
    }
  }

  // orejas: altas, punta redonda; la línea de adentro solo en una (como la suya)
  const oreja = (s) => {
    const X = (x) => (s < 0 ? x : 1000 - x);
    const d = `M${X(394)} 246C${X(342)} 204 ${X(314)} 142 ${X(326)} 100C${X(338)} 58 ${X(394)} 52 ${X(418)} 94C${X(440)} 134 ${X(450)} 184 ${X(454)} 236Z`;
    return mancha(d) + (s > 0 ? linea(`M${X(360)} 112C${X(354)} 142 ${X(364)} 178 ${X(390)} 210`, 13) : '');
  };

  // cabeza: frente + hocico largo y redondo (el contorno sigue al cuello)
  const cabeza = 'M352 300C340 380 350 470 380 540C404 594 448 624 500 626C552 624 596 594 620 540C650 470 660 380 648 300Z';
  // copete: nube de pocas borlas grandes que cae como fleco
  const COPETE_F = Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return [500 + Math.cos(a) * 176, 272 + Math.sin(a) * 100]; });
  const copete = borlas(COPETE_F, { borla: 72, alto: 0.55, r });

  // cara
  const ojo = (x) => {
    if (ojos === 'dormido') return linea(`M${x - 30} 404Q${x} 428 ${x + 30} 404`, 14);
    if (ojos === 'medio') return `<ellipse cx="${x}" cy="410" rx="13" ry="9" fill="${tinta}"/>${linea(`M${x - 28} 400L${x + 28} 400`, 12)}`;
    return `<g class="lp-ojo">${linea(`M${x - 28} 418Q${x} 380 ${x + 28} 418`, 14)}</g>`; // ∩ feliz
  };
  const cara = [
    ojo(436), ojo(564),
    // nariz en Y
    linea('M474 474L500 494L526 474', 14), linea('M500 494L500 528', 13),
    // sonrisa ancha y la barbilla
    linea('M436 512Q448 578 500 580Q552 578 564 512', 15),
  ].join('');

  // pezuña que agarra el vaso
  const pezuna = '<path d="M650 1010C622 990 630 950 664 948C690 946 716 958 724 980C732 1004 720 1030 694 1034C674 1036 660 1024 650 1010Z" fill="' + lana + '" stroke="' + tinta + '" stroke-width="' + (G - 2) + '" stroke-linejoin="round"/>';
  // sentado: el cuerpo es CALCADO (larrySentadoTrazos.js); aquí solo va encima la cabeza.
  // El vaso calcado queda en su pata; le ponemos el logo de Barista y el popote en código.
  const cuerpoSentado = `<path d="${SENTADO_HALO}" fill="${lana}" transform="${SENTADO_T}"/><path d="${SENTADO_SILUETA}" fill="${lana}" transform="${SENTADO_T}"/><path d="${SENTADO_VASO}" fill="${acento}" transform="${SENTADO_T}"/>`
    + `<path d="${ISOTIPO.d}" fill="${tinta}" fill-rule="evenodd" transform="translate(${f(576 - ISOTIPO_CIRCULO.cx * 0.46)} ${f(905 - ISOTIPO_CIRCULO.cy * 0.46)}) scale(.46)"/>`
    + `<path d="${SENTADO_TINTA}" fill="${tinta}" transform="${SENTADO_T}"/>`
    // la pata que agarra el vaso también es PEZUÑA (partida), como la otra: nada de dedos
    + `<path d="M638 874C616 882 606 902 606 926C606 952 616 972 638 980C654 960 660 944 660 926C660 908 654 892 638 874Z" fill="${tinta}"/>`
    + `<path d="M608 926L634 926" stroke="${lana}" stroke-width="9" stroke-linecap="round"/>`; // encima del logo

  const bufandaSvg = bufanda ? `
    <g class="lp-bufanda">
      <path d="M560 646L626 640L652 812Q620 826 586 818Z" fill="${bufanda}" stroke="${tinta}" stroke-width="12" stroke-linejoin="round"/>
      <path d="M336 606Q500 660 664 606L672 672Q500 730 328 672Z" fill="${bufanda}" stroke="${tinta}" stroke-width="12" stroke-linejoin="round"/>
    </g>` : '';

  const vasoSvg = pose === 'sentado' ? `
    <g class="lp-vaso">
      ${vaso ? `<path class="lp-popote" d="M532 562C550 622 570 684 576 744" fill="none" stroke="${acento}" stroke-width="17" stroke-linecap="round"/>` : ''}
      <circle class="lp-fondo" cx="578" cy="1010" r="1" fill="none"/>
    </g>` : vaso ? `
    <g class="lp-vaso">
      <path class="lp-popote" d="M532 560C610 630 712 720 772 892" fill="none" stroke="${acento}" stroke-width="17" stroke-linecap="round"/>
      <path d="M690 928L872 928L856 1112L706 1112Z" fill="${acento}" stroke="${tinta}" stroke-width="12" stroke-linejoin="round"/>
      <path d="M676 902Q676 888 690 888L870 888Q884 888 884 902L884 918Q884 932 870 932L690 932Q676 932 676 918Z" fill="${tinta}"/>
      <circle cx="781" cy="1016" r="54" fill="${lana}"/>
      <path d="${ISOTIPO.d}" fill="${tinta}" fill-rule="evenodd" transform="translate(${f(781 - ISOTIPO_CIRCULO.cx * 0.6)} ${f(1016 - ISOTIPO_CIRCULO.cy * 0.6)}) scale(.6)"/>
      ${pose === 'busto' ? pezuna : ''}
    </g>` : '';

  return `<svg viewBox="${pose === 'busto' && largo ? `0 0 1000 ${ALTO}` : (VISTAS[pose] || VISTAS.busto)}" preserveAspectRatio="xMidYMax meet" xmlns="http://www.w3.org/2000/svg" class="lp lp-fiel" role="img" aria-label="Larry, la alpaca de Barista Coffee Club">
  <defs>
    <filter id="${id}-seco" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="3" result="o"/>
      <feDisplacementMap in="SourceGraphic" in2="o" scale="5" result="m"/>
      <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed="8" result="g"/>
      <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -7 5.3" result="hueco"/>
      <feComposite in="m" in2="hueco" operator="in"/>
    </filter>${hierve ? `
    <filter id="${id}-hierve" x="-4%" y="-4%" width="108%" height="108%">
      <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="1" seed="1">
        <animate attributeName="seed" values="1;5;9;14" dur="1s" calcMode="discrete" repeatCount="indefinite"/>
      </feTurbulence>
      <feDisplacementMap in="SourceGraphic" scale="6"/>
    </filter>` : ''}
  </defs>${hierve ? `<g filter="url(#${id}-hierve)">` : ''}
  <g filter="url(#${id}-seco)">
  <g class="lp-cuerpo">${pose === 'sentado' ? cuerpoSentado : mancha(cuerpo) + sueltos.map((d) => `<path d="${d}" fill="${tinta}"/>`).join('')}</g>
  <g class="lp-cabeza"${inclina ? ` transform="rotate(${inclina} 500 600)"` : ''}>
    <g class="lp-orejas">${oreja(-1)}${oreja(1)}</g>
    ${mancha(cabeza)}
    ${cara}
    ${mancha(copete)}
  </g>
  ${bufandaSvg}
  ${vasoSvg}
  </g>
  ${hierve ? '</g>' : ''}
</svg>`;
}


// ── pose «tres»: volteado 3/4 como el de su post, con el vaso en la mano ────
// Calcado de la composición de su dibujo (cabeza ladeada a la izquierda, oreja
// derecha inclinada, cuello largo de borlas que baja a la derecha, el vaso
// agarrado con la pezuña a la izquierda y tres rayitas de brillo).
function larryTres({ ojos = 'abiertos', lana = '#FFFDF8', tinta = '#151413', acento = '#E8672C', id = 'lt', semilla = 7, hierve = false, rizos = true, vaso = true }) {
  const r = azar(semilla + 3);
  const G = 17;
  const linea = (d, w = G) => `<path d="${d}" fill="none" stroke="${tinta}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const mancha = (d, w = G) => `<path d="${d}" fill="${lana}" stroke="${tinta}" stroke-width="${w}" stroke-linejoin="round"/>`;
  // cuello y lomo: baja de la quijada hacia abajo a la derecha y se sale del cuadro
  const CUELLO = [[512, 640], [494, 760], [480, 880], [472, 1000], [468, 1100], [1000, 1100], [1000, 960], [948, 922], [902, 872], [880, 780], [868, 680], [862, 580], [856, 480], [842, 400]];
  const fuera = (a, b) => (a[1] >= 1100 && b[1] >= 1100) || (a[0] >= 1000 && b[0] >= 1000);
  const cuello = lanudo(CUELLO, { borla: 66, alto: 0.34, r, sinBorde: fuera });
  const sueltos = [];
  if (rizos) {
    [[590, 880], [730, 790], [780, 980], [640, 1020], [920, 1030]].forEach(([x, y]) => sueltos.push(rizo(r, x, y, 20 + r() * 8, 9)));
  }
  const orejaIzq = 'M508 300C484 232 486 150 528 132C570 116 594 178 592 242C591 264 588 284 584 302Z';
  const orejaDer = 'M758 300C774 246 806 196 848 172C884 152 904 190 884 238C866 280 834 308 808 324Z';
  const cabeza = 'M478 350C456 436 460 540 492 610C524 678 604 706 694 686C784 666 842 602 854 522C864 452 858 392 838 350Z';
  const COPETE = Array.from({ length: 13 }, (_, i) => { const a = (i / 13) * Math.PI * 2; return [664 + Math.cos(a) * 240, 334 + Math.sin(a) * 110]; });
  const copete = lanudo(COPETE, { borla: 64, alto: 0.5, r });
  const ojo = (x, y) => {
    if (ojos === 'dormido') return linea(`M${x - 30} ${y - 6}Q${x} ${y + 18} ${x + 30} ${y - 6}`, 14);
    if (ojos === 'medio') return `<ellipse cx="${x}" cy="${y}" rx="13" ry="9" fill="${tinta}"/>${linea(`M${x - 28} ${y - 10}L${x + 28} ${y - 10}`, 12)}`;
    return `<g class="lp-ojo">${linea(`M${x - 30} ${y + 8}Q${x} ${y - 32} ${x + 30} ${y + 8}`, 14)}</g>`;
  };
  const cara = [
    ojo(574, 486), ojo(744, 492),
    linea('M626 548L656 568L686 548', 14), linea('M656 568L656 606', 13),
    linea('M548 590C566 658 640 672 720 606', 15), // sonrisa
    linea('M706 622Q730 610 742 586', 13), // cachete
  ].join('');
  const vasoSvg = vaso ? `
    <g class="lp-vaso" transform="translate(372 690) scale(1.14) translate(-372 -650)">
      ${linea('M196 520L244 536', 15)}${linea('M244 430L274 476', 15)}${linea('M326 392L332 444', 15)}
      <path d="M282 532L460 532L436 784L306 784Z" fill="${acento}" stroke="${tinta}" stroke-width="13" stroke-linejoin="round"/>
      <path d="M300 480Q371 448 442 480" fill="${tinta}" stroke="${tinta}" stroke-width="13" stroke-linejoin="round"/>
      <path d="M266 496Q266 478 284 478L458 478Q476 478 476 496L476 516Q476 534 458 534L284 534Q266 534 266 516Z" fill="${tinta}"/>
      <circle cx="372" cy="650" r="56" fill="${lana}"/>
      <path d="${ISOTIPO.d}" fill="${tinta}" fill-rule="evenodd" transform="translate(${f(372 - ISOTIPO_CIRCULO.cx * 0.62)} ${f(650 - ISOTIPO_CIRCULO.cy * 0.62)}) scale(.62)"/>
      <path d="M300 760C318 836 392 890 486 910L486 806C424 796 378 768 356 736Z" fill="${lana}" stroke="${tinta}" stroke-width="${G}" stroke-linejoin="round"/>
      <path d="M310 656C268 640 236 672 242 714C248 758 288 776 322 762C346 752 352 728 344 706C352 684 338 662 310 656Z" fill="${lana}" stroke="${tinta}" stroke-width="${G - 2}" stroke-linejoin="round"/>
      ${linea('M262 724Q290 730 310 714', 11)}
    </g>` : '';
  return `<svg viewBox="${VISTAS.tres}" preserveAspectRatio="xMidYMax meet" xmlns="http://www.w3.org/2000/svg" class="lp lp-fiel lp-tres" role="img" aria-label="Larry, la alpaca de Barista Coffee Club, con su café">
  <defs>
    <filter id="${id}-seco" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="3" result="o"/>
      <feDisplacementMap in="SourceGraphic" in2="o" scale="5" result="m"/>
      <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed="8" result="g"/>
      <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -7 5.3" result="hueco"/>
      <feComposite in="m" in2="hueco" operator="in"/>
    </filter>${hierve ? `
    <filter id="${id}-hierve" x="-4%" y="-4%" width="108%" height="108%">
      <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="1" seed="1">
        <animate attributeName="seed" values="1;5;9;14" dur="1s" calcMode="discrete" repeatCount="indefinite"/>
      </feTurbulence>
      <feDisplacementMap in="SourceGraphic" scale="6"/>
    </filter>` : ''}
  </defs>${hierve ? `<g filter="url(#${id}-hierve)">` : ''}
  <g filter="url(#${id}-seco)">
    <g class="lp-cuerpo">${mancha(cuello)}${sueltos.map((d) => `<path d="${d}" fill="${tinta}"/>`).join('')}</g>
    <g class="lp-cabeza">
      <g class="lp-orejas">${mancha(orejaIzq)}${mancha(orejaDer)}${linea('M862 194C840 224 822 256 810 290', 12)}</g>
      ${mancha(cabeza)}
      ${cara}
      ${mancha(copete)}
    </g>
    ${vasoSvg}
  </g>
  ${hierve ? '</g>' : ''}
</svg>`;
}

// POSES CALCADAS (18-dic-2026): camina · saluda · termo · duerme · brinca · sella. Hoja de Gemini
// (cuenta de Zahir) calcada con scripts/barista/poses.py; aquí solo se pintan las capas con la
// paleta de Larry y el mismo pincel seco. Tamaño: el viewBox de cada pose (proporción propia).
// La hoja traía cortada en recto la pezuña de atrás de «duerme»: se cierra a mano (y se tapa el filo claro de las dos).
const RETOQUE = { duerme: 'M1606 1220C1640 1226 1669 1242 1678 1268C1685 1296 1680 1326 1659 1340C1638 1351 1610 1348 1590 1338L1592 1258ZM486 1366C498 1393 524 1412 558 1412C592 1412 620 1401 634 1378L600 1350L510 1350Z' };
export function larryPose({ pose, lana = '#FFFDF8', tinta = '#151413', acento = '#E8672C', id = 'lp', hierve = false, filo = false }) {
  const P = POSES_CALCO[pose];
  const color = { lana, tinta, acento };
  const t = `translate(0 ${P.alto}) scale(.1 -.1)`;
  return `<svg viewBox="${P.vb.join(' ')}" xmlns="http://www.w3.org/2000/svg" class="lp lp-${pose}" aria-hidden="true">
  <defs>
    <filter id="${id}-seco" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="3" result="o"/>
      <feDisplacementMap in="SourceGraphic" in2="o" scale="5" result="m"/>
      <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed="8" result="g"/>
      <feColorMatrix in="g" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -7 5.3" result="hueco"/>
      <feComposite in="m" in2="hueco" operator="in"/>
    </filter>${hierve ? `
    <filter id="${id}-hierve" x="-4%" y="-4%" width="108%" height="108%">
      <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="1" seed="1">
        <animate attributeName="seed" values="1;5;9;14" dur="1s" calcMode="discrete" repeatCount="indefinite"/>
      </feTurbulence>
      <feDisplacementMap in="SourceGraphic" scale="6"/>
    </filter>` : ''}
  </defs>${hierve ? `<g filter="url(#${id}-hierve)">` : ''}
  <g filter="url(#${id}-seco)" transform="${t}">${P.capas.map(([c, d]) => `<path d="${d}" fill="${color[c] || c}"/>`).join('')}${RETOQUE[pose] ? `<path transform="scale(10 -10) translate(0 ${-P.alto})" d="${RETOQUE[pose]}" fill="${tinta}"${filo ? ` stroke="${lana}" stroke-width="11" paint-order="stroke"` : ''}/>` : ''}</g>
  ${hierve ? '</g>' : ''}
</svg>`;
}
