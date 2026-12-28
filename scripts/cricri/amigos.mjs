// Dibuja al grillo y a sus nueve amigos (uno por grado) y los guarda en public/cricri/amigos/.
//   node scripts/cricri/amigos.mjs
// Todos salen de las mismas piezas (ojos, cachetes, boca, botas) para que se vean de la misma familia.
// Personajes ORIGINALES de esta demo: no son el Cri-Cri de Gabilondo Soler ni el grillito del logo de la escuela.
// `cara` = el recorte [x, y, ancho, alto] para las miniaturas redondas.
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const N = '#1B2559'; const B = '#FFF8EA'; const ROJO = '#E5392F'; const AMA = '#FFC629'; const VER = '#2FA84F'; const ROSA = '#F9A9BD'; const CIELO = '#6EC3F4'; const NAR = '#FF8A2B';
const f1 = (n) => Number(n.toFixed(1));
const c = (x, y, r, f, m = '') => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${f}"${m}/>`;
const e = (x, y, rx, ry, f, g = 0, m = '') => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${f}"${g ? ` transform="rotate(${g} ${f1(x)} ${f1(y)})"` : ''}${m}/>`;
const p = (d, f, m = '') => `<path d="${d}" fill="${f}"${m}/>`;
const l = (d, s, w, m = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${m}/>`;
const r = (x, y, w, h, rx, f, g = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"${g ? ` transform="rotate(${g} ${x + w / 2} ${y + h / 2})"` : ''}/>`;
const g = (t, ...x) => `<g transform="${t}">${x.join('')}</g>`;
const parte = (k, o, ...x) => `<g class="${k}" style="transform-origin:${o}">${x.join('')}</g>`;

// ojos: óvalos de tinta con brillo. `par` = caída del párpado (0 a 1), del color `piel`: los grandes ven con más calma
const ojo = (x, y, s = 13, lado = 1) => e(x, y, s, s * 1.2, N) + c(x + s * 0.32 * lado, y - s * 0.42, s * 0.34, '#fff');
const ojos = (x, y, d, s = 13, { par = 0, piel = '' } = {}) => parte('ojos', `${x}px ${y}px`, ojo(x - d, y, s), ojo(x + d, y, s), par ? [-1, 1].map((k) => p(`M${x + k * d - s * 1.25} ${y - s * 1.35}h${s * 2.5}v${s * 2.6 * par}q${-s * 1.25} ${s * 0.36} ${-s * 2.5} 0z`, piel)).join('') : '');
const cachetes = (x, y, d, s = 14, f = '#FF8FA0') => e(x - d, y, s, s * 0.7, f) + e(x + d, y, s, s * 0.7, f);
const sonrie = (x, y, w = 15, h = 11) => l(`M${x - w} ${y}Q${x} ${y + h * 1.7} ${x + w} ${y}`, N, 6);
const rie = (x, y, w = 20, h = 20) => `<path d="M${x - w} ${y}Q${x} ${y + 5} ${x + w} ${y}Q${x + w * 0.9} ${y + h} ${x} ${y + h}Q${x - w * 0.9} ${y + h} ${x - w} ${y}Z" fill="${N}" stroke="${N}" stroke-width="4" stroke-linejoin="round"/>` + e(x, y + h * 0.8, w * 0.5, h * 0.26, '#FF6B6B');
const lado = (x, y, w = 16) => l(`M${x - w} ${y + 1}Q${x + w * 0.3} ${y + 11} ${x + w} ${y - 5}`, N, 6);
const bota = (x, y, f, k = 1, s = 1) => p(`M${x - 15 * k * s} ${y - 34 * s}h${26 * k * s}v${16 * s}q${22 * k * s} 0 ${22 * k * s} ${18 * s}q0 ${7 * s} ${-7 * k * s} ${7 * s}h${-37 * k * s}q${-6 * k * s} 0 ${-6 * k * s} ${-7 * s}z`, f);
const nota = (x, y, f, s = 1, giro = 0) => g(`translate(${x} ${y}) rotate(${giro}) scale(${s})`, e(0, 0, 13, 9.5, f, -20), l('M11 -4V-46', f, 6), l('M11 -46Q14 -34 28 -30', f, 7));

const A = {};

// ── EL GRILLO: verde, antenas que acaban en notas, mandil rojo y un güiro (los grillos también cantan raspando) ──
A.grillo = { w: 400, h: 470, cara: [78, 62, 244, 244], d: [
  // alas y patas de brincar, dobladas
  e(146, 326, 34, 88, '#8FD873', 26) + e(254, 326, 34, 88, '#8FD873', -26),
  l('M160 386L88 286', '#1E8A40', 40) + l('M88 286Q62 370 92 448', '#1E8A40', 17) + e(80, 456, 26, 11, '#1E8A40') + l('M240 386L312 286', '#1E8A40', 40) + l('M312 286Q338 370 308 448', '#1E8A40', 17) + e(320, 456, 26, 11, '#1E8A40'),
  l('M178 410V436', '#1E8A40', 18) + l('M222 410V436', '#1E8A40', 18) + bota(176, 458, ROJO, -1, 0.94) + bota(224, 458, ROJO, 1, 0.94),
  p('M200 262C250 262 270 306 270 350C270 398 242 424 200 424C158 424 130 398 130 350C130 306 150 262 200 262Z', VER),
  // mandil
  p('M160 300q40 16 80 0l8 48q18 8 16 36q-14 40-64 40t-64-40q-2-28 16-36z', ROJO),
  // cabeza
  parte('antena a', '168px 120px', l('M166 118C152 78 124 60 92 58', '#1E8A40', 9), e(84, 62, 21, 15, ROJO, -24)),
  parte('antena b', '232px 120px', l('M234 118C246 74 272 46 306 38', '#1E8A40', 9), e(314, 42, 21, 15, AMA, -24)),
  p('M200 92C266 92 304 128 304 188C304 248 262 284 200 284C138 284 96 248 96 188C96 128 134 92 200 92Z', VER),
  p('M200 176C252 176 278 196 278 222C278 258 244 276 200 276C156 276 122 258 122 222C122 196 148 176 200 176Z', '#D9F2A8'),
  ojos(200, 184, 50, 17) + cachetes(200, 226, 66, 16) + rie(200, 220, 24, 25),
  // güiro
  parte('brazo', '262px 330px', l('M260 322Q300 326 308 350', '#1E8A40', 19), g('rotate(-28 306 356)', p('M288 300q18-20 36 0q-2 22 6 40q14 60-24 66q-38-6-24-66q8-18 6-40z', AMA), l('M292 354h28M290 368h32M290 382h32', '#E08A00', 6), c(306, 304, 5, '#E08A00'))),
  parte('raspa', '140px 330px', l('M140 322Q104 336 120 366', '#1E8A40', 19), l('M108 382L156 344', NAR, 10)),
] };

// ── 1.º de kínder · CARACOL, su concha es un corno ──
A.caracol = { w: 400, h: 400, cara: [22, 92, 212, 212], d: [
  p('M262 122C280 96 300 62 306 26L392 92C364 104 334 128 318 158Z', AMA) + e(349, 59, 21, 55, '#E08A00', -52) + l('M268 128Q296 132 312 154', '#E08A00', 9),
  p('M46 372C40 372 34 366 40 358C60 340 300 332 352 340C378 344 384 372 360 372Z', '#FFD9B0'),
  c(252, 232, 122, '#4A7BE0'),
  l('M252 232C252 210 286 212 286 240C286 276 222 280 218 232C214 176 300 162 322 220C340 280 290 322 244 318', '#9CC0FF', 22),
  p('M66 372C34 360 30 300 38 252C44 208 70 188 106 188C146 188 166 220 162 262C160 300 178 330 214 344C240 354 200 374 160 374Z', '#FFD9B0'),
  parte('antena a', '74px 200px', l('M74 206L56 140', '#FFD9B0', 17), c(54, 134, 15, ROSA)), parte('antena b', '128px 200px', l('M126 206L146 138', '#FFD9B0', 17), c(148, 132, 15, ROSA)),
  ojos(100, 244, 30, 13) + cachetes(98, 276, 42, 13) + sonrie(98, 272, 13, 10),
] };

// ── 2.º de kínder · CATARINA, trae un tambor ──
A.catarina = { w: 400, h: 400, cara: [82, 34, 236, 236], d: [
  l('M150 348V372M250 348V372', N, 18) + e(142, 380, 26, 13, N) + e(258, 380, 26, 13, N),
  c(200, 240, 132, ROJO), l('M200 120V366', '#B8231C', 7), c(98, 236, 21, N) + c(302, 236, 21, N) + c(118, 306, 17, N) + c(282, 306, 17, N),
  parte('antena a', '172px 70px', l('M168 66Q160 36 132 30', N, 9), c(126, 30, 12, AMA)), parte('antena b', '228px 70px', l('M232 66Q240 36 268 30', N, 9), c(274, 30, 12, AMA)),
  p('M200 52C262 52 300 92 300 146C300 200 258 230 200 230C142 230 100 200 100 146C100 92 138 52 200 52Z', N),
  p('M200 104C214 84 266 86 274 134C280 184 244 214 200 214C156 214 120 184 126 134C134 86 186 84 200 104Z', '#FFE3C4'),
  ojos(200, 146, 40, 14) + cachetes(200, 178, 54, 14) + sonrie(200, 172, 15, 12),
  // tambor y baquetas
  r(140, 288, 120, 72, 14, AMA) + l('M146 304l27 42 27-42 27 42 27-42', '#fff', 6) + e(200, 290, 62, 17, '#fff') + `<ellipse cx="200" cy="290" rx="62" ry="17" fill="none" stroke="${NAR}" stroke-width="7"/>`,
  parte('brazo', '96px 262px', l('M92 262Q74 288 104 292', N, 17), l('M96 296L168 262', '#8A4B22', 8) + c(172, 260, 10, '#fff')), parte('raspa', '304px 262px', l('M308 262Q326 288 296 292', N, 17), l('M304 296L232 262', '#8A4B22', 8) + c(228, 260, 10, '#fff')),
] };

// ── 3.º de kínder · MARIPOSA, con pandero ──
A.mariposa = { w: 420, h: 400, cara: [102, 36, 216, 216], d: [
  parte('ala a', '200px 230px', p('M198 214C150 96 40 74 26 146C16 206 90 238 196 236Z', NAR), p('M198 232C120 232 56 268 72 330C90 386 176 356 204 262Z', '#FFB23E'), e(84, 150, 32, 25, AMA, 24) + e(118, 306, 23, 18, '#fff', -20) + c(140, 196, 13, '#fff')),
  parte('ala b', '220px 230px', p('M222 214C270 96 380 74 394 146C404 206 330 238 224 236Z', NAR), p('M222 232C300 232 364 268 348 330C330 386 244 356 216 262Z', '#FFB23E'), e(336, 150, 32, 25, AMA, -24) + e(302, 306, 23, 18, '#fff', 20) + c(280, 196, 13, '#fff')),
  parte('antena a', '186px 90px', l('M186 88C178 50 152 34 132 40C118 46 128 62 138 54', N, 8)), parte('antena b', '234px 90px', l('M234 88C242 50 268 34 288 40C302 46 292 62 282 54', N, 8)),
  r(180, 200, 60, 168, 30, '#5A3BA8') + r(180, 262, 60, 17, 0, '#8F6BE0') + r(180, 298, 60, 17, 0, '#8F6BE0'),
  c(210, 146, 78, '#5A3BA8') + p('M210 116C222 100 266 104 270 146C272 188 244 208 210 208C176 208 148 188 150 146C154 104 198 100 210 116Z', '#FFE3C4'),
  ojos(210, 150, 32, 13) + cachetes(210, 178, 44, 12) + rie(210, 172, 14, 15),
  parte('brazo', '240px 240px', l('M236 236Q268 240 280 222', '#5A3BA8', 14), `<circle cx="300" cy="206" r="33" fill="${B}" stroke="${ROJO}" stroke-width="12"/>` + c(300, 173, 7, AMA) + c(333, 206, 7, AMA) + c(300, 239, 7, AMA) + c(267, 206, 7, AMA)), l('M184 236Q154 250 146 276', '#5A3BA8', 14),
] };

// ── 1.º de primaria · ABEJA, con maracas ──
A.abeja = { w: 420, h: 420, cara: [96, 60, 228, 228], d: [
  parte('ala a', '160px 220px', e(94, 208, 66, 42, '#D6F0FF', 28)), parte('ala b', '260px 220px', e(326, 208, 66, 42, '#D6F0FF', -28)),
  l('M186 370V396M234 370V396', N, 15) + e(180, 402, 22, 11, N) + e(240, 402, 22, 11, N),
  `<clipPath id="ab"><path d="M210 214C268 214 296 256 296 304C296 354 258 384 210 384C162 384 124 354 124 304C124 256 152 214 210 214Z"/></clipPath><g clip-path="url(#ab)">${r(110, 200, 200, 200, 0, AMA)}${r(110, 268, 200, 32, 0, N)}${r(110, 328, 200, 32, 0, N)}</g>`,
  parte('antena a', '176px 80px', l('M174 84Q166 48 138 44', N, 8), c(132, 44, 11, N)), parte('antena b', '244px 80px', l('M246 84Q254 48 282 44', N, 8), c(288, 44, 11, N)),
  c(210, 164, 100, AMA), p('M110 150C114 96 160 64 210 64C260 64 306 96 310 150C290 118 256 124 240 104C226 132 160 104 110 150Z', '#8A4B22'),
  ojos(210, 172, 42, 15) + cachetes(210, 206, 60, 15, '#FF8A5C') + rie(210, 200, 20, 21),
  parte('brazo', '290px 270px', l('M288 272Q322 268 330 244', N, 15), g('rotate(18 338 220)', l('M338 252V214', '#8A4B22', 11), e(338, 190, 27, 32, ROJO), l('M314 184q24 12 48 0', '#fff', 7))), parte('raspa', '130px 270px', l('M132 272Q98 268 90 244', N, 15), g('rotate(-18 82 220)', l('M82 252V214', '#8A4B22', 11), e(82, 190, 27, 32, VER), l('M58 184q24 12 48 0', '#fff', 7))),
] };

// ── 2.º de primaria · CAMALEÓN, toca el xilófono con la cola ──
A.camaleon = { w: 440, h: 420, cara: [40, 66, 226, 226], d: [
  l('M300 300C372 300 404 244 372 206C344 176 304 196 312 228C318 250 346 246 344 230', '#0F8F84', 30),
  [[214, 84, 25], [254, 98, 25], [289, 125, 25], [317, 160, 24], [335, 200, 22], [343, 240, 19]].map(([x, y, k]) => c(x, y, k, NAR)).join(''),
  p('M96 176C100 110 150 78 196 84C276 84 346 150 346 234C346 306 296 336 226 336L160 336C116 336 92 290 100 240Z', '#17B3A6'),
  
  l('M176 326V378M270 322V378', '#0F8F84', 26) + e(168, 384, 28, 13, '#0F8F84') + e(262, 384, 28, 13, '#0F8F84'),
  c(226, 250, 17, '#8BE3D0') + c(272, 236, 11, '#8BE3D0') + c(258, 280, 13, '#8BE3D0'),
  p('M150 104C204 104 238 140 238 192C238 244 200 270 146 270C84 270 50 240 52 204C54 178 72 170 76 154C84 124 112 104 150 104Z', '#17B3A6'),
  p('M54 210C58 246 92 270 146 270C190 270 222 252 234 222C190 236 110 236 54 210Z', '#D9F2A8'),
  // ojos de torreta: uno ve para cada lado
  c(98, 146, 34, '#0F8F84') + c(98, 146, 23, '#fff') + parte('ojos', '92px 146px', c(90, 148, 12, N) + c(94, 143, 4, '#fff')), c(190, 140, 34, '#0F8F84') + c(190, 140, 23, '#fff') + parte('ojos', '198px 136px', c(199, 135, 12, N) + c(203, 130, 4, '#fff')),
  cachetes(144, 208, 64, 12) + lado(140, 224, 30),
  // xilófono
  g('translate(20 330) rotate(-3)', r(0, 14, 132, 44, 10, '#8A4B22'), [ROJO, NAR, AMA, VER, CIELO].map((x, i) => r(6 + i * 25, 2 + i * 3, 20, 66 - i * 6, 7, x)).join('')),
  parte('raspa', '120px 262px', l('M128 276Q98 290 104 312', '#0F8F84', 18), l('M104 316L74 336', N, 7) + c(70, 338, 9, ROJO)),
] };

// ── 3.º de primaria · COLIBRÍ, su pico es la flauta ──
A.colibri = { w: 460, h: 420, cara: [124, 40, 210, 210], d: [
  parte('ala a', '250px 210px', p('M262 214C300 120 384 66 446 74C440 160 366 246 270 252Z', '#2D7FD6') + p('M266 226C314 170 372 128 420 118C404 178 344 234 270 250Z', '#A9DDFB')),
  p('M286 300C330 330 352 372 350 410C312 404 268 372 252 326Z', '#2D7FD6') + p('M262 318C286 352 292 384 284 412C254 394 232 362 230 326Z', '#1B4FA0'),
  p('M210 122C286 122 322 190 314 256C306 318 262 346 220 340C172 332 146 286 148 226Z', '#3FA0EE'), p('M152 214C160 200 214 206 244 238C268 266 258 318 220 340C172 332 146 286 152 214Z', '#fff'),
  p('M156 194C190 216 228 208 250 186C250 236 214 262 176 250C160 244 152 220 156 194Z', '#E0338A'),
  c(214, 134, 82, '#3FA0EE') + p('M190 58C200 30 232 22 252 34C240 40 236 48 236 58Z', '#2D7FD6') + p('M212 54C228 32 258 34 272 50C258 52 250 58 248 68Z', '#3FA0EE'),
  p('M146 158C160 134 196 138 214 150C240 134 284 138 292 158C288 194 252 216 214 216C176 216 150 194 146 158Z', '#fff'),
  // pico de flauta
  g('rotate(8 210 176)', r(14, 166, 186, 21, 10, AMA), p('M168 166h22q22 2 22 10.500t-22 10.500h-22z', '#E08A00'), g('translate(6 18)', [44, 70, 96].map((x) => c(x, 157.5, 4.5, '#C98A00')).join('')), r(24, 162, 12, 29, 6, NAR)),
  parte('ojos', '218px 142px', ojo(186, 142, 14), ojo(248, 142, 14)) + e(270, 172, 15, 10, '#FF8FA0') + l('M260 116Q250 107 238 111', '#1B4FA0', 6) + l('M198 111Q186 107 176 116', '#1B4FA0', 6),
  nota(38, 92, N, 0.9, -8) + nota(82, 50, ROJO, 0.72, 10),
  parte('ala b', '262px 236px', p('M250 226C308 214 372 236 402 286C346 314 280 300 246 262Z', '#1B4FA0') + p('M256 238C304 232 348 248 374 280C330 294 284 284 254 260Z', '#6EC3F4')),
] };

// ── 4.º de primaria · ESCARABAJO, con guitarra ──
A.escarabajo = { w: 440, h: 460, cara: [92, 96, 236, 236], d: [
  l('M150 300Q96 300 84 340M290 300Q344 300 356 336', N, 17),
  l('M176 404V436M264 404V436', N, 20) + bota(172, 456, NAR, -1) + bota(268, 456, NAR, 1),
  p('M220 214C292 214 324 262 324 316C324 382 280 416 220 416C160 416 116 382 116 316C116 262 148 214 220 214Z', '#7A3FA0'), l('M220 236V412', '#5B2A7C', 7), p('M140 290C146 262 164 246 184 240', 'none', ' stroke="#B07BD6" stroke-width="13" stroke-linecap="round"'),
  l('M152 148Q120 128 116 92', '#5B2A7C', 9) + e(114, 82, 13, 18, '#B07BD6', 12) + l('M288 148Q320 128 324 100', '#5B2A7C', 9) + e(326, 90, 13, 18, '#B07BD6', -12),
  p('M170 150C170 96 196 66 190 22C189 14 200 10 206 16C218 28 224 42 226 56C234 42 248 32 264 30C272 29 276 38 271 44C254 66 262 104 270 150Z', '#9A5CC4') + p('M190 130C192 100 206 78 208 48C216 70 214 100 222 130Z', '#B07BD6'),
  p('M220 122C280 122 314 150 314 196C314 242 274 262 220 262C166 262 126 242 126 196C126 150 160 122 220 122Z', '#5B2A7C'),
  p('M220 160C262 156 292 174 292 204C292 236 260 250 220 250C180 250 148 236 148 204C148 174 178 156 220 160Z', '#E9D2FA'),
  // lentes
  g('translate(0 4)', r(150, 166, 62, 42, 19, N) + r(228, 166, 62, 42, 19, N) + l('M208 182h24', N, 9) + l('M164 180l12-6M242 180l12-6', '#fff', 6)), cachetes(220, 226, 56, 11) + lado(222, 228, 19),
  // guitarra
  parte('brazo', '220px 330px', g('rotate(-24 226 344)', r(262, 335, 150, 19, 8, '#8A4B22'), r(402, 326, 38, 37, 9, N), l('M282 341h112M282 348h112', '#fff', 2), p('M160 300C186 290 202 308 222 304C246 298 274 306 276 344C274 382 246 390 222 384C202 380 186 398 160 388C130 376 130 312 160 300Z', ROJO), c(222, 344, 19, N), r(166, 332, 14, 25, 5, N), l('M180 341h84M180 348h84', '#fff', 2))),
  parte('raspa', '116px 330px', l('M88 336Q110 376 176 352', N, 17)),
] };

// ── 5.º de primaria · MURCIÉLAGO, con audífonos ──
A.murcielago = { w: 480, h: 430, cara: [128, 50, 224, 224], d: [
  parte('ala a', '190px 250px', p('M196 226C150 176 84 158 14 176C36 200 34 236 24 268C54 256 78 268 88 300C112 282 142 290 156 324C168 306 184 300 200 304Z', '#2C3A8C'), l('M190 236C140 216 90 214 40 222M194 262C160 256 126 264 100 284', '#4A5BC0', 6)),
  parte('ala b', '290px 250px', p('M284 226C330 176 396 158 466 176C444 200 446 236 456 268C426 256 402 268 392 300C368 282 338 290 324 324C312 306 296 300 280 304Z', '#2C3A8C'), l('M290 236C340 216 390 214 440 222M286 262C320 256 354 264 380 284', '#4A5BC0', 6)),
  l('M216 372V398M264 372V398', '#2C3A8C', 17) + e(208, 404, 25, 12, NAR) + e(272, 404, 25, 12, NAR),
  p('M240 214C292 214 312 254 312 300C312 352 282 384 240 384C198 384 168 352 168 300C168 254 188 214 240 214Z', '#3F51B5') + e(240, 312, 46, 58, '#8E9BE8'),
  p('M160 146C138 92 140 48 156 26C190 44 212 74 218 108Z', '#3F51B5') + p('M320 146C342 92 340 48 324 26C290 44 268 74 262 108Z', '#3F51B5') + p('M168 110C158 84 158 64 162 54C180 66 192 82 196 100Z', ROSA) + p('M312 110C322 84 322 64 318 54C300 66 288 82 284 100Z', ROSA),
  p('M240 86C304 86 338 122 338 172C338 222 298 252 240 252C182 252 142 222 142 172C142 122 176 86 240 86Z', '#3F51B5'),
  p('M240 150C268 122 316 142 312 186C308 222 276 240 240 240C204 240 172 222 168 186C164 142 212 122 240 150Z', '#C9D1FB'),
  ojos(240, 180, 36, 14, { par: 0.3, piel: '#C9D1FB' }) + l('M190 156l24 5M290 156l-24 5', '#2C3A8C', 7) + lado(242, 208, 19) + p('M222 215l5 12 6-10z', '#fff'), cachetes(240, 208, 52, 11),
  // audífonos
  `<path d="M146 176C142 86 190 62 240 62C290 62 338 86 334 176" fill="none" stroke="${NAR}" stroke-width="15" stroke-linecap="round"/>` + r(120, 148, 40, 66, 18, NAR) + r(320, 148, 40, 66, 18, NAR) + r(128, 160, 13, 42, 6, '#fff') + r(339, 160, 13, 42, 6, '#fff'),
] };

// ── 6.º de primaria · LUCIÉRNAGA, con luz propia y micrófono ──
A.luciernaga = { w: 420, h: 500, cara: [98, 62, 224, 224], d: [
  `<g class="luz" style="transform-origin:210px 392px" opacity=".55"><circle cx="210" cy="392" r="106" fill="#FFE14A" opacity=".22"/><circle cx="210" cy="392" r="84" fill="#FFE14A" opacity=".34"/></g>`,
  parte('ala a', '180px 250px', e(108, 292, 88, 36, '#CDEBDD', 34)), parte('ala b', '240px 250px', e(312, 292, 88, 36, '#CDEBDD', -34)),
  p('M210 318C254 318 276 352 272 392C266 440 240 466 210 466C180 466 154 440 148 392C144 352 166 318 210 318Z', '#FFE14A') + l('M156 390Q210 414 264 390M164 426Q210 446 256 426', '#F5B800', 7),
  p('M210 224C258 224 280 260 278 300C276 336 250 352 210 352C170 352 144 336 142 300C140 260 162 224 210 224Z', '#0F5B3F') + p('M210 238l-34 44 34 58 34-58z', '#17805A'),
  parte('antena a', '182px 100px', l('M180 100Q158 52 116 52', '#0F5B3F', 9), c(108, 52, 13, '#FFE14A')), parte('antena b', '238px 100px', l('M240 100Q262 52 304 52', '#0F5B3F', 9), c(312, 52, 13, '#FFE14A')),
  p('M210 80C274 80 308 118 308 166C308 218 268 246 210 246C152 246 112 218 112 166C112 118 146 80 210 80Z', '#0F5B3F'),
  p('M210 134C228 112 284 118 286 170C286 212 254 234 210 234C166 234 134 212 134 170C136 118 192 112 210 134Z', '#FFE3C4'),
  p('M112 160C116 108 156 78 210 78C264 78 304 108 308 160C282 138 262 146 246 122C216 148 166 128 112 160Z', ROJO),
  ojos(210, 176, 38, 14, { par: 0.18, piel: '#FFE3C4' }) + cachetes(210, 206, 54, 12) + rie(210, 202, 17, 17),
  parte('brazo', '268px 272px', l('M268 270Q312 276 306 238', '#0F5B3F', 17), g('rotate(24 300 224)', r(293, 218, 14, 50, 6, N), c(300, 208, 19, '#C9CFE6') + l('M284 206h32M300 192v32', N, 3))), l('M152 270Q116 296 128 330', '#0F5B3F', 17),
] };

// movimiento suave: parpadeo, antenas, alas y brazos. Va adentro del SVG, así se mueve aunque sea una imagen
const VIVO = (n) => `<style>@media (prefers-reduced-motion:no-preference){.ojos{animation:o ${4 + (n % 5) * 0.7}s ${n * 0.37}s infinite}.antena{animation:a 2.600s ${n * 0.21}s ease-in-out infinite alternate}.antena.b{animation-direction:alternate-reverse}.ala.a{animation:w ${n === 5 || n === 4 ? 0.16 : 1.5}s ease-in-out infinite alternate}.ala.b{animation:v ${n === 5 || n === 4 ? 0.16 : 1.5}s ease-in-out infinite alternate}.brazo{animation:b .8s ease-in-out infinite alternate}.raspa{animation:c .4s ease-in-out infinite alternate}.luz{animation:l 1.700s ease-in-out infinite alternate}}@keyframes o{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.08)}}@keyframes a{from{transform:rotate(-5deg)}to{transform:rotate(6deg)}}@keyframes w{from{transform:rotate(-5deg)}to{transform:rotate(7deg)}}@keyframes v{from{transform:rotate(5deg)}to{transform:rotate(-7deg)}}@keyframes b{from{transform:rotate(-4deg)}to{transform:rotate(5deg)}}@keyframes c{from{transform:rotate(-5deg)}to{transform:rotate(7deg)}}@keyframes l{from{transform:scale(.82);opacity:.35}to{transform:scale(1.06);opacity:.62}}</style>`;

const fuera = fileURLToPath(new URL('../../public/cricri/amigos/', import.meta.url)); mkdirSync(fuera, { recursive: true });
const svg = (k, vb, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" width="${vb[2]}" height="${vb[3]}">${extra}${A[k].d.join('')}</svg>`;
Object.keys(A).forEach((k, i) => {
  const a = A[k]; const todo = [0, 0, a.w, a.h];
  writeFileSync(`${fuera}${k}.svg`, svg(k, todo)); writeFileSync(`${fuera}${k}-vivo.svg`, svg(k, todo, VIVO(i))); writeFileSync(`${fuera}${k}-cara.svg`, svg(k, a.cara));
});
writeFileSync(fileURLToPath(new URL('../../src/demo/escuela/medidas.js', import.meta.url)), `// GENERADO por scripts/cricri/amigos.mjs: [ancho, alto] de cada personaje.\nexport const MEDIDAS = ${JSON.stringify(Object.fromEntries(Object.entries(A).map(([k, a]) => [k, [a.w, a.h]])))};\n`);
