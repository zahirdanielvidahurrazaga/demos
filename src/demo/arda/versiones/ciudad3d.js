// ─────────────────────────────────────────────────────────────────────────────
// LA CIUDAD REAL (19-dic-2026): calles, río, parques y edificios de
// OpenStreetMap (© colaboradores de OpenStreetMap, ODbL) alrededor de Casa Arda,
// convertidos a metros por scripts/arda/ciudad.py → ciudadDatos.js.
// Lo que OSM no trae (las casas del barrio) se levanta a lo largo de las calles
// reales. Todo se pinta con UN shader: ventanas a escala real (pisos de 3.2 m),
// luz de sodio desde la calle, torres de vidrio y bruma por distancia.
// ─────────────────────────────────────────────────────────────────────────────
import * as THREE from 'three';
import { azar } from './cine';
import DATOS from './ciudadDatos';

const RUIDO = `float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + 1.0), f.x), f.y); }`;

// ── shader de edificios ──
const VERT = `attribute vec4 aB; varying vec4 vB; varying vec2 vUv; varying float vDist; varying vec3 vN; varying vec2 vW;
void main(){ vB = aB; vUv = uv; vN = normal; vW = position.xz; vec4 mv = modelViewMatrix * vec4(position, 1.0); vDist = -mv.z; gl_Position = projectionMatrix * mv; }`;
// la Estrella tiñe lo que tiene cerca: techos, calles y árboles
const TINTE = `uniform vec3 uEst; uniform vec2 uEstP; varying vec2 vW; float tinte(){ vec2 d = vW - uEstP; return 1.0 / (1.0 + dot(d, d) / 3200.0); }`;
const FRAG = `${TINTE} uniform float uLuz, uK; uniform vec3 uBruma, uCieloA, uCieloB; varying vec4 vB; varying vec2 vUv; varying float vDist; varying vec3 vN;
${RUIDO}
// escalón filtrado: el borde se difumina según lo que mide un pixel (sin escalones ni parpadeo)
float fs(float e, float x, float w){ return clamp((x - e) / max(w, 1e-4) + 0.5, 0.0, 1.0); }
float caja(vec2 f, vec4 r, vec2 w){ return (fs(r.x, f.x, w.x) - fs(r.y, f.x, w.x)) * (fs(r.z, f.y, w.y) - fs(r.w, f.y, w.y)); }
void main(){
  float h = vB.x, tipo = vB.y, sem = vB.z, techo = vB.w; vec3 col;
  float y = vUv.y;
  vec2 px = vec2(fwidth(vUv.x), fwidth(vUv.y)) + 1e-4; // metros por pixel
  vec3 calido = vec3(1.0, 0.6, 0.28), frio = vec3(0.72, 0.84, 1.0);
  float cara = 0.65 + 0.35 * abs(dot(normalize(vN.xz + 1e-4), normalize(vec2(0.6, 0.8)))); // cada cara con su tono
  if (techo > 0.5) {
    col = vec3(0.03, 0.032, 0.05) * (0.75 + 0.5 * sem) * (0.65 + 0.7 * n2(vW * 0.45 + sem * 9.0)); // la luna en los techos, con sus manchas
  } else if (tipo < 0.5) { // CASA de noche: muro casi negro, la luz de la calle lo pinta desde abajo
    vec3 tonos[6]; tonos[0]=vec3(.95,.82,.62); tonos[1]=vec3(.9,.66,.48); tonos[2]=vec3(.82,.52,.42); tonos[3]=vec3(.78,.8,.74); tonos[4]=vec3(.96,.9,.78); tonos[5]=vec3(.7,.76,.86);
    vec3 muro = tonos[int(sem * 5.99)];
    float sodio = exp(-max(y, 0.0) / 2.2) * (0.6 + 0.4 * sin(vUv.x * 0.19 + sem * 20.0)); // charcos de luz de los postes
    float cerca = (1.0 - smoothstep(260.0, 520.0, vDist)); // el detalle fino solo hace falta en las primeras cuadras
    float aplanado = mix(1.0, 0.62 + 0.5 * n2(vec2(vUv.x * 0.8, y * 0.5) + sem * 40.0) + 0.26 * n2(vec2(vUv.x * 5.0, y * 3.2)), cerca);
    col = muro * aplanado * (vec3(0.015, 0.017, 0.029) + 0.34 * sodio * calido) * cara;
    float corn = fs(h - 0.3, y, px.y); col += (muro * vec3(0.028, 0.031, 0.05) * corn - col * 0.55 * (fs(h - 0.62, y, px.y) - corn)) * cerca; // remate del pretil y su sombra
    vec2 cw = vec2(3.6, 3.1); vec2 c = floor(vec2(vUv.x, y + 0.3) / cw); vec2 f = fract(vec2(vUv.x, y + 0.3) / cw); vec2 w = px / cw;
    float lejos = smoothstep(0.12, 0.35, max(w.x, w.y)); float r = h21(c + sem * 13.0), forma = h21(c * 1.7 + sem * 5.0);
    vec4 vano = forma < 0.45 ? vec4(0.3, 0.7, 0.42, 0.78) : forma < 0.8 ? vec4(0.38, 0.63, 0.36, 0.8) : vec4(0.32, 0.68, 0.14, 0.8); // ventana ancha, angosta o de piso a techo
    float puerta = step(c.y, 0.5) * step(h21(vec2(c.x + 3.0, sem * 7.0)), 0.5); // en la calle: puerta o cochera en vez de ventana
    float hay = step(h21(c + sem * 3.3), 0.8) * (1.0 - puerta); float m = caja(f, vano, w) * hay; float marco = (caja(f, vano + vec4(-0.03, 0.03, -0.035, 0.035), w) * hay - m) * cerca;
    float on = step(r, 0.26); vec3 luzV = mix(calido * 0.95, vec3(1.0, 0.8, 0.56), h21(c.yx + sem)) * (0.42 + 0.6 * h21(c * 2.1));
    vec2 t = vec2(vano.y - vano.x, vano.w - vano.z); vec2 q = (f - vano.xz) / t, wq = w / t; float tela = h21(c * 3.1 + sem);
    float cruz = 1.0 - 0.8 * cerca * max(fs(0.465, q.x, wq.x) - fs(0.535, q.x, wq.x), forma < 0.45 ? 0.0 : fs(0.66, q.y, wq.y) - fs(0.7, q.y, wq.y)); // herrería
    float cortina = mix(0.42 + 0.2 * sin(q.x * 34.0) * step(max(wq.x, 0.0), 0.05), 1.0, tela < 0.4 ? 1.0 : smoothstep(0.12, 0.2, abs(q.x - 0.5) < 0.5 ? min(q.x, 1.0 - q.x) * (1.6 - tela) : 0.0));
    vec3 dentro = luzV * (0.55 + 0.65 * smoothstep(0.0, 1.0, q.y)) * mix(1.0, cortina, cerca) * cruz;
    col += muro * marco * (vec3(0.02, 0.022, 0.036) + calido * 0.1 * sodio);
    col = mix(col, vec3(0.006, 0.008, 0.016) + uCieloB * 0.07 * q.y, m * (1.0 - on) * (1.0 - lejos) * cerca);
    col = mix(col, dentro, m * on * (1.0 - lejos)); col += luzV * 0.14 * 0.09 * lejos * step(1.5, y);
    vec2 dv = (f - (vano.xz + vano.yw) * 0.5) * cw; col += muro * luzV * on * hay * 0.045 * exp(-dot(dv, dv) * 0.55) * cerca * (1.0 - m); // la luz que se sale por la ventana
    float hoja = caja(vec2(f.x, y / 3.1), vec4(0.2, 0.8, -0.1, 0.74), w) * puerta * cerca; col = mix(col, col * 0.35, hoja * (0.75 + 0.25 * sin(vUv.x * 24.0) * step(px.x, 0.1)));
    vec2 df = vec2((f.x - 0.5) * 3.6, y - 2.62); col += calido * puerta * step(h21(vec2(c.x, sem * 23.0)), 0.55) * (1.1 * exp(-dot(df, df) * 26.0) + 0.13 * exp(-dot(df, df) * 0.8)) * cerca; // farolito de la entrada
  } else if (tipo < 1.5) { // edificio de concreto
    vec2 cw = vec2(3.0, 3.2); vec2 c = floor(vUv / cw); vec2 f = fract(vUv / cw); vec2 w = px / cw;
    float m = caja(f, vec4(0.2, 0.8, 0.3, 0.85), w); float lejos = smoothstep(0.12, 0.35, max(w.x, w.y));
    float on = step(h21(c + sem * 17.0), 0.3);
    vec3 luzV = mix(calido * 1.1, frio, step(0.62, h21(c.yx + sem))) * (0.5 + 0.4 * h21(c * 1.9));
    col = vec3(0.03, 0.028, 0.034) * (0.7 + 0.6 * sem) * cara + calido * 0.06 * exp(-y / 3.0);
    col += luzV * on * m * (1.0 - lejos) + luzV * 0.3 * 0.42 * lejos;
  } else if (tipo < 2.5) { // TORRE de vidrio: reflejo del cielo, losas y pisos de oficina prendidos en franjas
    float k = clamp(y / max(h, 1.0), 0.0, 1.0);
    vec3 vidrio = mix(uCieloB * 0.4, uCieloA * 0.75, k) * cara + vec3(0.008, 0.012, 0.025);
    float pisoF = y / 3.6; float piso = floor(pisoF); float fy = fract(pisoF); float wy = px.y / 3.6;
    float banda = fs(0.22, fy, wy) - fs(0.9, fy, wy); // la parte de vidrio de cada piso
    float ocup = h21(vec2(piso, sem * 9.0)); // qué tan prendido está el piso
    float tramo = h21(vec2(piso, floor(vUv.x / 7.0) + sem * 3.0)); // oficinas por tramos de 7 m
    float on = step(tramo, 0.15 + 0.7 * ocup);
    float lejos = smoothstep(0.25, 0.6, wy);
    on = mix(on * banda, (0.15 + 0.7 * ocup) * 0.68, lejos);
    vec3 luzV = mix(vec3(1.0, 0.92, 0.8), frio, step(0.55, h21(vec2(piso, sem + 1.0)))) * (0.38 + 0.3 * ocup);
    float mont = (1.0 - fs(0.06, fract(vUv.x / 1.5), px.x / 1.5)) * (1.0 - lejos); // montantes
    col = vidrio * (1.0 - 0.5 * mont) + luzV * on * (1.0 - 0.6 * mont);
    col += frio * 0.45 * smoothstep(h - 5.0, h - 1.0, y); // corona iluminada
  } else { // comercial: muro oscuro, letrero arriba por tramos y vitrinas abajo
    col = vec3(0.022, 0.02, 0.026) * (0.7 + 0.6 * sem) * cara;
    float lejos = smoothstep(0.1, 0.4, px.x / 6.0);
    // el letrero: letras de 1.6 m, unas altas y otras bajas, con su hueco (de lejos se leían como un tapón blanco)
    float lx = fract(vUv.x / 60.0 + sem) * 60.0; vec2 lw = px / vec2(1.3, 1.6); vec2 lf = vec2(fract(lx / 1.3), (y - h + 2.6) / 1.6);
    float lr = h21(vec2(floor(lx / 1.3) + 17.0 * floor(vUv.x / 60.0 + sem), sem * 31.0)); float la = lr > 0.6 ? 1.0 : 0.7;
    float letra = caja(lf, vec4(0.08, 0.84, 0.0, la), lw) - caja(lf, lr > 0.35 ? vec4(0.34, 0.6, 0.2, la - 0.2) : vec4(0.36, 0.95, 0.24, 0.44), lw);
    float enL = smoothstep(-2.5, 1.0, lx) * (1.0 - smoothstep(9.5, 14.0, lx)); vec3 colL = mix(calido, vec3(1.0, 0.94, 0.86), step(0.5, sem));
    col += colL * (0.85 * max(letra, 0.0) * step(0.12, lr) * step(lx, 10.4) + 0.05 * enL * exp(-(lf.y - 0.4) * (lf.y - 0.4) * 0.81));
    col += vec3(1.0, 0.8, 0.6) * 0.3 * (1.0 - fs(3.4, y, px.y)) * mix(step(0.55, fract(vUv.x / 6.0)) * step(h21(vec2(floor(vUv.x / 6.0), sem)), 0.5), 0.25, lejos);
  }
  col *= uLuz;
  vec2 haciaE = normalize(uEstP - vW); col += uEst * tinte() * (techo > 0.5 ? 0.085 : 0.05 * max(0.0, dot(normalize(vN.xz + 1e-4), haciaE)));
  col = mix(col, uBruma, 1.0 - exp(-vDist / uK));
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

// ── calles: asfalto con charcos de luz de los postes ──
const VERT_C = `attribute vec2 aC; varying vec2 vUv; varying vec2 vC, vW; varying float vDist;
void main(){ vUv = uv; vC = aC; vW = position.xz; vec4 mv = modelViewMatrix * vec4(position, 1.0); vDist = -mv.z; gl_Position = projectionMatrix * mv; }`;
const FRAG_C = `${TINTE} uniform float uLuz, uK; uniform vec3 uBruma; varying vec2 vUv; varying vec2 vC; varying float vDist;
void main(){
  float clase = vC.x; float lado = abs(vUv.y);
  float paso = 32.0; float d = fract(vUv.x / paso) - 0.5;
  float charco = exp(-d * d * 22.0) * (0.55 + 0.45 * smoothstep(0.2, 1.0, lado));
  vec3 tono = clase < 0.5 ? vec3(0.85, 0.9, 1.0) : vec3(1.0, 0.55, 0.2);
  vec3 col = vec3(0.018, 0.017, 0.02) + tono * (0.06 + 0.34 * charco) * (clase < 2.5 ? 1.0 : 0.7);
  float lejos = smoothstep(0.4, 2.0, fwidth(vUv.x));
  col = mix(col, vec3(0.018) + tono * 0.07, lejos);
  col *= uLuz;
  col += uEst * tinte() * 0.1;
  col = mix(col, uBruma, 1.0 - exp(-vDist / uK));
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

function puntosPorLongitud(p) {
  const l = [0]; for (let i = 2; i < p.length; i += 2) l.push(l[l.length - 1] + Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1])); return l;
}
function enPolilinea(p, l, s) {
  let i = 1; while (i < l.length - 1 && l[i] < s) i += 1;
  const t = (s - l[i - 1]) / Math.max(1e-6, l[i] - l[i - 1]); const x0 = p[(i - 1) * 2]; const z0 = p[(i - 1) * 2 + 1]; const x1 = p[i * 2]; const z1 = p[i * 2 + 1];
  return [x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, x1 - x0, z1 - z0];
}
function dentro(px, pz, poly) {
  let c = false;
  for (let i = 0, j = poly.length / 2 - 1; i < poly.length / 2; j = i, i += 1) {
    const xi = poly[i * 2]; const zi = poly[i * 2 + 1]; const xj = poly[j * 2]; const zj = poly[j * 2 + 1];
    if (((zi > pz) !== (zj > pz)) && (px < ((xj - xi) * (pz - zi)) / (zj - zi) + xi)) c = !c;
  }
  return c;
}

export function crearCiudad({ CALLE, bruma: colorBruma, cielo, hueco = null }) {
  const g = new THREE.Group(); const r = azar(8813);
  const uni = { uLuz: { value: 1 }, uK: { value: 1100 }, uBruma: { value: colorBruma.clone() }, uCieloA: cielo.uMid, uCieloB: cielo.uHor, uEst: { value: new THREE.Color(0, 0, 0) }, uEstP: { value: new THREE.Vector2() } };

  // ── malla de ocupación (6 m) para no encimar casas con calles, edificios o parques ──
  const CEL = 6; const ocup = new Set(); const llave = (x, z) => `${Math.round(x / CEL)},${Math.round(z / CEL)}`;
  const marcarPoly = (p) => {
    let a = Infinity; let b = -Infinity; let c = Infinity; let d = -Infinity;
    for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); b = Math.max(b, p[i]); c = Math.min(c, p[i + 1]); d = Math.max(d, p[i + 1]); }
    for (let x = a; x <= b + CEL; x += CEL) for (let z = c; z <= d + CEL; z += CEL) if (dentro(x, z, p)) ocup.add(llave(x, z));
  };
  DATOS.edificios.forEach((e) => marcarPoly(e.p));
  DATOS.verdes.forEach(marcarPoly);
  const ANCHO = [24, 15, 11, 8];
  DATOS.calles.forEach(({ c, p }) => {
    const l = puntosPorLongitud(p); const L = l[l.length - 1];
    for (let s = 0; s <= L; s += 3) { const [x, z, dx, dz] = enPolilinea(p, l, s); const n = Math.hypot(dx, dz) || 1; for (let o = -ANCHO[c] / 2; o <= ANCHO[c] / 2; o += 3) ocup.add(llave(x - (dz / n) * o, z + (dx / n) * o)); }
  });
  for (let x = -30; x <= 30; x += CEL) for (let z = -30; z <= 30; z += CEL) ocup.add(llave(x, z)); // la terraza
  // la explanada de la Estrella: ni casas ni edificios encima de sus patas
  const enHueco = (x, z) => hueco && Math.hypot(x - hueco.x, (z - hueco.z) * 1.6) < hueco.r;
  if (hueco) for (let x = hueco.x - hueco.r; x <= hueco.x + hueco.r; x += CEL) for (let z = hueco.z - hueco.r; z <= hueco.z + hueco.r; z += CEL) if (enHueco(x, z)) ocup.add(llave(x, z));

  // ── edificios: OSM extruidos + casas a lo largo de las calles chicas ──
  const lista = DATOS.edificios.map((e) => ({ ...e, s: r() })).filter((e) => {
    let cx = 0; let cz = 0; const n = e.p.length / 2; for (let i = 0; i < e.p.length; i += 2) { cx += e.p[i]; cz += e.p[i + 1]; }
    return !enHueco(cx / n, cz / n);
  });
  const r2 = azar(5507); // aparte, para que las casas de siempre no cambien de lugar
  DATOS.calles.forEach(({ c, p }) => {
    if (c < 2) return;
    const l = puntosPorLongitud(p); const L = l[l.length - 1];
    for (let s = 4; s < L - 4; s += 7 + r() * 3) {
      const [x, z, dx, dz] = enPolilinea(p, l, s); const n = Math.hypot(dx, dz) || 1; const ux = dx / n; const uz = dz / n;
      if (Math.hypot(x, z) > 1500) continue;
      [-1, 1].forEach((lado) => {
        const w = 6 + r() * 3.5; const d = 9 + r() * 7; const off = ANCHO[c] / 2 + 1 + d / 2;
        const cx = x - uz * off * lado; const cz = z + ux * off * lado;
        if (ocup.has(llave(cx, cz)) || ocup.has(llave(cx - uz * (d / 3) * lado, cz + ux * (d / 3) * lado))) return;
        const pisos = r() < 0.12 ? 1 : (r() < 0.55 ? 2 : 3);
        const hw = w / 2; const hd = d / 2; const P = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].flatMap(([a, b]) => [cx + ux * a - uz * b, cz + uz * a + ux * b]);
        const H = pisos * 3.1 + 0.6 + r() * 0.8; lista.push({ h: H, t: 0, p: P, s: r(), casa: true });
        if (Math.hypot(x, z) < 520 && r2() < 0.55) { // el cuartito de la azotea
          const a = 1.3 + r2() * 0.9; const b = 1.2 + r2() * 1.1; const ox = (r2() - 0.5) * (w - 2 * a - 0.5); const oz = (r2() < 0.5 ? -1 : 1) * (hd - b - 0.4);
          lista.push({ b: H, h: H + 2.2 + r2() * 0.5, t: 0, s: r2(), p: [[-a, -b], [a, -b], [a, b], [-a, b]].flatMap(([q, k]) => [cx + ux * (q + ox) - uz * (k + oz), cz + uz * (q + ox) + ux * (k + oz)]) });
        }
        for (let k = -1; k <= 1; k += 1) ocup.add(llave(cx - uz * (d / 3) * lado * k, cz + ux * (d / 3) * lado * k));
      });
    }
  });

  const pos = []; const uv = []; const nor = []; const bb = []; const tinacos = []; const rojos = [];
  lista.forEach((e) => {
    const p = e.p; const n = p.length / 2; let area = 0;
    for (let i = 0; i < n; i += 1) { const j = (i + 1) % n; area += p[i * 2] * p[j * 2 + 1] - p[j * 2] * p[i * 2 + 1]; }
    const sentido = area > 0 ? 1 : -1; let u = 0; const b0 = e.b || 0; const y0 = CALLE + b0; const y1 = CALLE + e.h;
    for (let i = 0; i < n; i += 1) {
      const j = (i + 1) % n; const ax = p[i * 2]; const az = p[i * 2 + 1]; const bx = p[j * 2]; const bz = p[j * 2 + 1]; const lado = Math.hypot(bx - ax, bz - az);
      const nx = ((bz - az) / (lado || 1)) * sentido; const nz = (-(bx - ax) / (lado || 1)) * sentido;
      pos.push(ax, y0, az, bx, y0, bz, bx, y1, bz, ax, y0, az, bx, y1, bz, ax, y1, az);
      uv.push(u, b0, u + lado, b0, u + lado, e.h, u, b0, u + lado, e.h, u, e.h);
      for (let k = 0; k < 6; k += 1) { nor.push(nx, 0, nz); bb.push(e.h, e.t, e.s, 0); }
      u += lado;
    }
    const contorno = []; for (let i = 0; i < n; i += 1) contorno.push(new THREE.Vector2(p[i * 2], p[i * 2 + 1]));
    THREE.ShapeUtils.triangulateShape(contorno, []).forEach((tri) => tri.forEach((k) => { pos.push(p[k * 2], y1, p[k * 2 + 1]); uv.push(0, e.h); nor.push(0, 1, 0); bb.push(e.h, e.t, e.s, 1); }));
    let cx = 0; let cz = 0; for (let i = 0; i < n; i += 1) { cx += p[i * 2]; cz += p[i * 2 + 1]; } cx /= n; cz /= n;
    if (e.casa && e.s < 0.35) tinacos.push(cx + (e.s - 0.17) * 6, y1, cz);
    if (e.h > 55) rojos.push(cx, y1 + 2, cz, e.h);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('aB', new THREE.Float32BufferAttribute(bb, 4));
  const matEd = new THREE.ShaderMaterial({ uniforms: uni, vertexShader: VERT, fragmentShader: FRAG });
  g.add(new THREE.Mesh(geo, matEd));

  // tinacos negros sobre las casas
  const nT = tinacos.length / 3; const tin = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.5, 0.5, 1, 8), new THREE.MeshBasicMaterial({ color: '#16141C', fog: false }), nT);
  const tmp = new THREE.Object3D(); for (let i = 0; i < nT; i += 1) { tmp.position.set(tinacos[i * 3], tinacos[i * 3 + 1] + 0.6, tinacos[i * 3 + 2]); tmp.updateMatrix(); tin.setMatrixAt(i, tmp.matrix); }
  g.add(tin);

  // ── calles como cintas (los viaductos, elevados) ──
  {
    const P = []; const U = []; const C = []; const I = [];
    DATOS.calles.forEach(({ c, p, v }) => {
      const l = puntosPorLongitud(p); const w = ANCHO[c] / 2; const y = CALLE + 0.05 + (v ? 7 : 0) + (3 - c) * 0.01;
      for (let i = 0; i < p.length / 2; i += 1) {
        const a = Math.max(0, i - 1); const b = Math.min(p.length / 2 - 1, i + 1);
        const dx = p[b * 2] - p[a * 2]; const dz = p[b * 2 + 1] - p[a * 2 + 1]; const n = Math.hypot(dx, dz) || 1;
        const base = P.length / 3;
        P.push(p[i * 2] - (dz / n) * w, y, p[i * 2 + 1] + (dx / n) * w, p[i * 2] + (dz / n) * w, y, p[i * 2 + 1] - (dx / n) * w);
        U.push(l[i], -1, l[i], 1); C.push(c, 0, c, 0);
        if (i > 0) I.push(base - 2, base - 1, base, base - 1, base + 1, base);
      }
    });
    const gc = new THREE.BufferGeometry(); gc.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); gc.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); gc.setAttribute('aC', new THREE.Float32BufferAttribute(C, 2)); gc.setIndex(I);
    const mc = new THREE.ShaderMaterial({ uniforms: uni, vertexShader: VERT_C, fragmentShader: FRAG_C, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1 });
    g.add(new THREE.Mesh(gc, mc));
  }

  // ── postes: LED blanco en las avenidas, sodio naranja en lo demás ──
  const puntos = [];
  const capa = (arr, cols, tam) => {
    const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); ge.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    const m = new THREE.PointsMaterial({ size: tam, sizeAttenuation: true, map: null, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    const pt = new THREE.Points(ge, m); puntos.push(m); g.add(pt); return pt;
  };
  {
    const A = []; const Cc = []; const col = new THREE.Color();
    DATOS.calles.forEach(({ c, p, v }) => {
      const l = puntosPorLongitud(p); const L = l[l.length - 1]; const off = ANCHO[c] / 2 - 0.5;
      for (let s = 0; s <= L; s += 32) {
        const [x, z, dx, dz] = enPolilinea(p, l, s); const n = Math.hypot(dx, dz) || 1;
        [-1, 1].forEach((lado) => {
          if (c === 3 && lado === 1) return;
          A.push(x - (dz / n) * off * lado, CALLE + (v ? 7 : 0) + 7, z + (dx / n) * off * lado);
          col.set(c === 0 ? '#E8F0FF' : '#FFA54A').multiplyScalar(c === 0 ? 2.2 : 1.8); Cc.push(col.r, col.g, col.b);
        });
      }
    });
    capa(A, Cc, 4.2);
    capa(A.map((v, i) => (i % 3 === 1 ? v + 0.6 : v)), Cc.map((v) => v * 0.09), 11); // halo de cada poste
  }

  // ── coches en avenidas: faros blancos de ida, calaveras rojas de vuelta ──
  const rutas = DATOS.calles.filter((k) => k.c <= 1).map((k) => ({ ...k, l: puntosPorLongitud(k.p) })).filter((k) => k.l[k.l.length - 1] > 120);
  const nCoches = Math.min(420, rutas.length * 6); const coches = [];
  const cp = new Float32Array(nCoches * 3); const cc = new Float32Array(nCoches * 3);
  for (let i = 0; i < nCoches; i += 1) {
    const ru = rutas[Math.floor(r() * rutas.length)]; const va = r() < 0.5; const L = ru.l[ru.l.length - 1];
    coches.push({ ru, s: r() * L, L, v: (9 + r() * 7) * (va ? 1 : -1), carril: (va ? 1 : -1) * (1.5 + r() * 2.5) });
    const c = va ? [2.2, 2.1, 1.9] : [2.0, 0.25, 0.15]; cc.set(c, i * 3);
  }
  const geoC = new THREE.BufferGeometry(); geoC.setAttribute('position', new THREE.BufferAttribute(cp, 3)); geoC.setAttribute('color', new THREE.BufferAttribute(cc, 3));
  const matC = new THREE.PointsMaterial({ size: 1.9, sizeAttenuation: true, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  g.add(new THREE.Points(geoC, matC)); puntos.push(matC);

  // ── árboles: parques, orillas del río y algunos en las calles ──
  const arb = []; // x, z, tamaño
  DATOS.verdes.forEach((p) => {
    let a = Infinity; let b = -Infinity; let c = Infinity; let d = -Infinity;
    for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); b = Math.max(b, p[i]); c = Math.min(c, p[i + 1]); d = Math.max(d, p[i + 1]); }
    const n = Math.min(260, ((b - a) * (d - c)) / 110);
    for (let i = 0; i < n; i += 1) { const x = a + r() * (b - a); const z = c + r() * (d - c); if (dentro(x, z, p) && Math.hypot(x, z) < 2400 && Math.hypot(x, z) > 160) arb.push(x, z, 2.5 + r() * 3); }
  });
  DATOS.rio.forEach((p) => {
    const l = puntosPorLongitud(p); const L = l[l.length - 1];
    for (let s = 0; s < L; s += 4) { const [x, z, dx, dz] = enPolilinea(p, l, s); const n = Math.hypot(dx, dz) || 1; [-1, 1].forEach((lado) => { const o = 14 + r() * 26; const ax = x - (dz / n) * o * lado; const az = z + (dx / n) * o * lado; if (r() < 0.8 && Math.hypot(ax, az) > 120) arb.push(ax, az, 3 + r() * 4); }); }
  });
  const nA = arb.length / 3;
  // copa irregular (cada vértice se empuja un poco), en 3 niveles de detalle:
  // eran 26 mil árboles de 180 triángulos (4.7 millones, lo más pesado de toda
  // la escena) y de lejos cada uno mide unos pixeles
  const copa = (detalle) => {
    const geo = new THREE.IcosahedronGeometry(1, detalle); const p = geo.attributes.position; const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i += 1) { v.fromBufferAttribute(p, i); const k = 1 + 0.18 * Math.sin(v.x * 5.1 + v.y * 3.7) * Math.cos(v.z * 4.3 - v.y * 2.2); v.multiplyScalar(k); v.y *= 0.85; p.setXYZ(i, v.x, v.y, v.z); }
    geo.computeVertexNormals(); return geo;
  };
  const NIVELES = [{ hasta: 450, geo: copa(2) }, { hasta: 1100, geo: copa(1) }, { hasta: Infinity, geo: copa(0) }];
  const matArbol = new THREE.ShaderMaterial({ uniforms: uni,
    vertexShader: `varying vec3 vC, vN, vL; varying float vY, vDist, vCara; varying vec2 vW;
      void main(){ vC = instanceColor; vW = instanceMatrix[3].xz; vL = position * 3.0 + instanceMatrix[3].xyz * 0.37; vCara = abs(normalize(normalMatrix * mat3(instanceMatrix) * normal).z); vN = normalize(mat3(instanceMatrix) * normal); vY = position.y; vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0); vDist = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `${TINTE} uniform float uLuz, uK; uniform vec3 uBruma; varying vec3 vC, vN, vL; varying float vY, vDist, vCara;
      float h3(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
      float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec2 e = vec2(1.0, 0.0);
        return mix(mix(mix(h3(i), h3(i + e.xyy), f.x), mix(h3(i + e.yxy), h3(i + e.xxy), f.x), f.y), mix(mix(h3(i + e.yyx), h3(i + e.xyx), f.x), mix(h3(i + e.yxx), h3(i + e.xxx), f.x), f.y), f.z); }
      void main(){ float ho = 1.0;
        // de cerca: el follaje (montones de hojas y orilla despeinada) para que no parezcan bolas de plastilina
        if (vDist < 700.0) {
          float k = (1.0 - smoothstep(350.0, 700.0, vDist)), a = n3(vL * 1.3), b = n3(vL * 4.2), d = n3(vL * 11.0); float hoja = b * 0.45 + d * 0.55;
          ho = mix(1.0, 0.1 + 1.5 * a * a * hoja + 0.75 * smoothstep(0.55, 0.85, hoja), k);
          if (hoja > vCara * 1.5 + 0.16 + a * 0.22 + (1.0 - k)) discard; // la orilla se deshace en hojas
        }
        float abajo = clamp(0.5 - vY * 0.6, 0.0, 1.0); // la luz de la calle les pega por abajo
        float borde = 1.0 - abs(vN.z); borde *= borde * 0.5; // contraluz del cielo en la orilla
        vec3 c = vC * (0.32 + 0.6 * max(vN.y, 0.0)) + vec3(1.0, 0.55, 0.22) * 0.085 * abajo * abajo + vec3(0.25, 0.2, 0.45) * 0.03 * borde;
        c *= uLuz * ho; c += uEst * tinte() * 0.05 * (0.4 + 0.6 * max(vN.y, 0.0)) * ho; c = mix(c, uBruma, 1.0 - exp(-vDist / uK)); gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }` });
  const col = new THREE.Color();
  const porNivel = NIVELES.map(() => []);
  for (let i = 0; i < nA; i += 1) {
    const dC = Math.hypot(arb[i * 3], arb[i * 3 + 1]); const s = arb[i * 3 + 2] * Math.min(1, 0.45 + dC / 500); tmp.position.set(arb[i * 3], CALLE + s * 0.85, arb[i * 3 + 1]); tmp.rotation.set(r(), r(), r()); tmp.scale.set(s, s * 0.9, s); tmp.updateMatrix();
    col.setRGB(0.012, 0.02, 0.014).multiplyScalar(0.6 + r() * 0.8);
    porNivel[NIVELES.findIndex((nv) => dC < nv.hasta)].push(tmp.matrix.clone(), col.clone());
  }
  NIVELES.forEach((nv, k) => {
    const lista = porNivel[k]; const n = lista.length / 2; if (!n) return;
    const im = new THREE.InstancedMesh(nv.geo, matArbol, n);
    for (let i = 0; i < n; i += 1) { im.setMatrixAt(i, lista[i * 2]); im.setColorAt(i, lista[i * 2 + 1]); }
    g.add(im);
  });

  // ── el río: agua oscura que brilla con las luces ──
  {
    const P = []; const I = [];
    DATOS.rio.forEach((p) => {
      for (let i = 0; i < p.length / 2; i += 1) {
        const a = Math.max(0, i - 1); const b = Math.min(p.length / 2 - 1, i + 1); const dx = p[b * 2] - p[a * 2]; const dz = p[b * 2 + 1] - p[a * 2 + 1]; const n = Math.hypot(dx, dz) || 1; const base = P.length / 3;
        P.push(p[i * 2] - (dz / n) * 9, CALLE + 0.02, p[i * 2 + 1] + (dx / n) * 9, p[i * 2] + (dz / n) * 9, CALLE + 0.02, p[i * 2 + 1] - (dx / n) * 9);
        if (i > 0) I.push(base - 2, base - 1, base, base - 1, base + 1, base);
      }
    });
    const gr = new THREE.BufferGeometry(); gr.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); gr.setIndex(I);
    g.add(new THREE.Mesh(gr, new THREE.MeshBasicMaterial({ color: '#0A1020', fog: false })));
  }

  // ── el resto de Puebla hasta el horizonte: un mar de luces (1.5–7 km) ──
  {
    const n = 9000; const A = new Float32Array(n * 3); const Cc = new Float32Array(n * 3); const c2 = new THREE.Color();
    for (let i = 0; i < n; i += 1) {
      const d = 1500 + Math.pow(r(), 0.7) * 5500; const a = (r() - 0.5) * Math.PI * 1.6; // hacia el frente y los lados
      const calle = r() < 0.6; const fil = Math.round(d / 40) * 40; const dd = calle ? fil : d;
      A.set([Math.sin(a) * dd, CALLE + 2 + r() * 6, -Math.cos(a) * dd], i * 3);
      c2.set(r() < 0.75 ? '#FF9A3C' : (r() < 0.6 ? '#FFE2B8' : '#CFE0FF')).multiplyScalar(0.9 + r() * 1.2).lerp(colorBruma, Math.min(0.75, (d - 1500) / 7000));
      Cc.set([c2.r, c2.g, c2.b], i * 3);
    }
    const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.BufferAttribute(A, 3)); ge.setAttribute('color', new THREE.BufferAttribute(Cc, 3));
    const m = new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    g.add(new THREE.Points(ge, m)); puntos.push(m);
  }

  // ── luces rojas de las torres (parpadean) ──
  const nR = rojos.length / 4; const rp = new Float32Array(nR * 3); for (let i = 0; i < nR; i += 1) rp.set([rojos[i * 4], rojos[i * 4 + 1], rojos[i * 4 + 2]], i * 3);
  const matR = new THREE.PointsMaterial({ size: 6, sizeAttenuation: true, color: new THREE.Color(3, 0.2, 0.15), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  g.add(new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(rp, 3)), matR));

  // textura suave para todos los puntos (se asigna afuera para compartirla)
  return {
    grupo: g, puntos, matR,
    tenir(color, { x, z }) { uni.uEst.value = color; uni.uEstP.value.set(x, z); }, // el color de la Estrella (el mismo objeto: cambia solo)
    actualizar(t, dt, luz) {
      uni.uLuz.value = luz;
      for (let i = 0; i < nCoches; i += 1) {
        const k = coches[i]; k.s = (k.s + k.v * dt + k.L) % k.L;
        const [x, z, dx, dz] = enPolilinea(k.ru.p, k.ru.l, k.s); const n = Math.hypot(dx, dz) || 1;
        cp[i * 3] = x - (dz / n) * k.carril; cp[i * 3 + 1] = CALLE + (k.ru.v ? 7 : 0) + 0.9; cp[i * 3 + 2] = z + (dx / n) * k.carril;
      }
      geoC.attributes.position.needsUpdate = true;
      matR.opacity = (0.35 + 0.65 * (Math.sin(t * 2.2) > 0.2 ? 1 : 0)) * luz;
    },
  };
}
