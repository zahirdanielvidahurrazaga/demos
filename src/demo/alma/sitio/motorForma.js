import * as THREE from 'three';
import { acerca, escena3d, suave } from './escena3d';

// ─────────────────────────────────────────────────────────────────────────────
// LA FORMA — un cuerpo de perfil hace el ejercicio. Cada instante es una lámina
// recortada; cerradas son una figura que se mueve y abiertas, la escultura del
// movimiento completo. Las posturas son ángulos (0 = derecha, 90 = arriba).
// c: columna (3 tramos) · k: cabeza · p: piernas [muslo, pantorrilla, pie] · b: brazos
// ─────────────────────────────────────────────────────────────────────────────
const G = Math.PI / 180; const LAMINAS = 46;
const POSES = {
  teaser: { fija: 'pelvis', q: [
    { t: 0, c: [180, 180, 180], k: 180, p: [[1, 1, -4]], b: [[164, 170]] },
    { t: 0.42, c: [176, 162, 146], k: 138, p: [[22, 22, 18]], b: [[84, 78]] },
    { t: 1, c: [130, 121, 114], k: 108, p: [[47, 47, 43]], b: [[30, 28]] }] },
  empuje: { fija: 'tobillo', q: [
    { t: 0, c: [180, 180, 180], k: 178, p: [[76, -27, 66]], b: [[88, 88]] },
    { t: 0.55, c: [180, 180, 180], k: 178, p: [[46, 1, 68]], b: [[46, 46]] },
    { t: 1, c: [180, 180, 180], k: 178, p: [[17, 13, 72]], b: [[34, 26]] }] },
  elefante: { fija: 'mano', q: [
    { t: 0, c: [13, 13, 14], k: 20, p: [[201, 201, -76]], b: [[-88, -90]] },
    { t: 0.5, c: [-14, -16, -18], k: -28, p: [[222, 222, -56]], b: [[-68, -70]] },
    { t: 1, c: [-44, -48, -50], k: -66, p: [[248, 248, -28]], b: [[-50, -52]] }] },
  barra: { fija: 'punta', q: [
    { t: 0, c: [90, 90, 90], k: 92, p: [[270, 270, -54], [264, 258, 236]], b: [[-62, -48], [-104, -94]] },
    { t: 0.45, c: [83, 92, 98], k: 98, p: [[270, 270, -54], [218, 214, 208]], b: [[4, 8], [202, 194]] },
    { t: 1, c: [60, 84, 102], k: 100, p: [[270, 270, -54], [167, 172, 172]], b: [[40, 32], [196, 192]] }] },
  rodar: { fija: 'punta', q: [
    { t: 0, c: [90, 90, 90], k: 90, p: [[270, 270, 0]], b: [[93, 91]] },
    { t: 0.4, c: [88, 58, 18], k: -14, p: [[272, 272, 0]], b: [[14, 8]] },
    { t: 1, c: [44, -38, -76], k: -94, p: [[277, 274, 0]], b: [[-90, -92]] }] },
};
const mezcla = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => mezcla(v, b[i], k)) : a + (b - a) * k);
function postura(def, t) { const q = def.q; let i = 0; while (i < q.length - 2 && t > q[i + 1].t) i += 1; const k = suave((t - q[i].t) / (q[i + 1].t - q[i].t)); return Object.fromEntries(['c', 'k', 'p', 'b'].map((n) => [n, mezcla(q[i][n], q[i + 1][n], k)])); }

function cuerpo(def, t) { // cápsulas [x1, y1, r1, x2, y2, r2]
  const o = postura(def, t); const s = []; const va = (p, a, l) => [p[0] + Math.cos(a * G) * l, p[1] + Math.sin(a * G) * l]; const une = (a, r, b, R) => s.push([a[0], a[1], r, b[0], b[1], R]);
  const h = [0, 0]; const a = va(h, o.c[0], 0.17); const b = va(a, o.c[1], 0.17); const c = va(b, o.c[2], 0.13); const n = va(c, (o.c[2] + o.k) / 2, 0.12); const f = va(n, o.k, 0.075); const f2 = va(f, o.k, 0.06);
  une(h, 0.094, a, 0.068); une(a, 0.068, b, 0.086); une(b, 0.086, c, 0.054); une(c, 0.044, n, 0.034); une(f, 0.07, f2, 0.076); const g = va(h, o.c[0] + 90, 0.026); une(g, 0.092, g, 0.092);
  const mono = va(va(f2, o.k, 0.03), o.k + 90, 0.092); une(mono, 0.04, mono, 0.04); let punta; let tobillo; let mano;
  o.p.forEach(([m, p, d], i) => { const r = va(h, m, 0.42); const w = va(r, p, 0.15); const q = va(r, p, 0.42); const z = va(q, d, 0.165); une(h, 0.084, r, 0.047); une(r, 0.047, w, 0.052); une(w, 0.052, q, 0.028); une(q, 0.03, z, 0.013); if (!i) { punta = z; tobillo = q; } });
  o.b.forEach(([u, w], i) => { const e = va(c, u, 0.27); const m = va(e, w, 0.24); const z = va(m, w, 0.14); une(c, 0.038, e, 0.028); une(e, 0.028, m, 0.018); une(m, 0.02, z, 0.01); if (!i) mano = z; });
  const q = { pelvis: h, punta, tobillo, mano }[def.fija]; return s.map((v) => [v[0] - q[0], v[1] - q[1], v[2], v[3] - q[0], v[4] - q[1], v[5]]);
}

const PASO = 0.017;
function contornos(s) { // el recorte: distancia suavizada a las cápsulas y su línea de cero
  let x0 = 9; let y0 = 9; let x1 = -9; let y1 = -9; s.forEach((c) => { x0 = Math.min(x0, c[0] - c[2], c[3] - c[5]); x1 = Math.max(x1, c[0] + c[2], c[3] + c[5]); y0 = Math.min(y0, c[1] - c[2], c[4] - c[5]); y1 = Math.max(y1, c[1] + c[2], c[4] + c[5]); });
  x0 -= PASO * 2; y0 -= PASO * 2; const nx = Math.ceil((x1 - x0) / PASO) + 3; const ny = Math.ceil((y1 - y0) / PASO) + 3; const d = new Float32Array(nx * ny); const K = 0.022;
  const q = s.map((c) => { const bx = c[3] - c[0]; const by = c[4] - c[1]; return [c[0], c[1], bx, by, 1 / (bx * bx + by * by || 1), c[2], c[5] - c[2]]; });
  for (let j = 0; j < ny; j += 1) for (let i = 0; i < nx; i += 1) { const x = x0 + i * PASO; const y = y0 + j * PASO; let v = 9; for (let l = 0; l < q.length; l += 1) { const c = q[l]; const px = x - c[0]; const py = y - c[1]; const h = Math.max(0, Math.min(1, (px * c[2] + py * c[3]) * c[4])); const ex = px - c[2] * h; const ey = py - c[3] * h; const w = Math.sqrt(ex * ex + ey * ey) - c[5] - c[6] * h; const m = Math.max(0, K - Math.abs(v - w)) / K; v = Math.min(v, w) - m * m * K * 0.25; } d[j * nx + i] = v; }
  // segmentos orientados (lo lleno queda a la izquierda) y luego se encadenan
  const sig = new Map(); const pt = new Map(); const cruza = (id, xa, ya, va, xb, yb, vb) => { if (!pt.has(id)) { const k = va / (va - vb); pt.set(id, [x0 + (xa + (xb - xa) * k) * PASO, y0 + (ya + (yb - ya) * k) * PASO]); } return id; };
  for (let j = 0; j < ny - 1; j += 1) for (let i = 0; i < nx - 1; i += 1) {
    const e = j * nx + i; const v = [d[e], d[e + 1], d[e + nx + 1], d[e + nx]]; const m = v.reduce((t, w, l) => t | (w < 0 ? 1 << l : 0), 0); if (!m || m === 15) continue;
    const L = [() => cruza(e * 2, i, j, v[0], i + 1, j, v[1]), () => cruza((e + 1) * 2 + 1, i + 1, j, v[1], i + 1, j + 1, v[2]), () => cruza((e + nx) * 2, i, j + 1, v[3], i + 1, j + 1, v[2]), () => cruza(e * 2 + 1, i, j, v[0], i, j + 1, v[3])];
    ({ 1: [[0, 3]], 2: [[1, 0]], 3: [[1, 3]], 4: [[2, 1]], 5: [[0, 3], [2, 1]], 6: [[2, 0]], 7: [[2, 3]], 8: [[3, 2]], 9: [[0, 2]], 10: [[1, 0], [3, 2]], 11: [[1, 2]], 12: [[3, 1]], 13: [[0, 1]], 14: [[3, 0]] })[m].forEach(([A, B]) => sig.set(L[A](), L[B]()));
  }
  const vueltas = []; while (sig.size) { const ini = sig.keys().next().value; let k = ini; const l = []; while (sig.has(k)) { const w = sig.get(k); sig.delete(k); l.push(pt.get(k)); k = w; } if (k === ini && l.length > 7) vueltas.push(l.map((p, i) => { const a = l[(i || l.length) - 1]; const b = l[(i + 1) % l.length]; return new THREE.Vector2(p[0] * 0.5 + (a[0] + b[0]) * 0.25, p[1] * 0.5 + (a[1] + b[1]) * 0.25); })); }
  return vueltas;
}
const dentro = (p, l) => { let d = false; for (let i = 0, j = l.length - 1; i < l.length; j = i, i += 1) if ((l[i].y > p.y) !== (l[j].y > p.y) && p.x < ((l[j].x - l[i].x) * (p.y - l[i].y)) / (l[j].y - l[i].y) + l[i].x) d = !d; return d; };
const GRUESO = 0.026;
function lamina(def, t) {
  const v = contornos(cuerpo(def, t)); const area = v.map((l) => Math.abs(THREE.ShapeUtils.area(l))); const orden = v.map((_, i) => i).sort((a, b) => area[b] - area[a]); const formas = [];
  orden.forEach((i) => { if (area[i] < 0.0004) return; const en = formas.find((f) => dentro(v[i][0], f.borde)); if (en) en.f.holes.push(new THREE.Path(v[i])); else formas.push({ borde: v[i], f: new THREE.Shape(v[i]) }); });
  const g = new THREE.ExtrudeGeometry(formas.map((x) => x.f), { depth: GRUESO, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1, curveSegments: 1 }); g.translate(0, 0, -GRUESO / 2); g.computeBoundingBox(); return g;
}

const TONOS = ['#F6EDE0', '#E9DAC3', '#CFBB99', '#A9AC82', '#7C8558', '#4D5A33'].map((c) => new THREE.Color(c)); const TINTA = new THREE.Color('#2f3a1f');
const tono = (k, c) => { const q = Math.max(0, Math.min(0.9999, k)) * (TONOS.length - 1); const i = Math.floor(q); return c.copy(TONOS[i]).lerp(TONOS[i + 1], q - i); };

export function crearForma(lienzo, orden, alListo) {
  const x = escena3d(lienzo, { fov: 26, ambiente: 0.4, alMedir: () => {} }); const { esc, cam, sol, r } = x; r.toneMappingExposure = 0.92;
  sol.position.set(-3.4, 5.2, 4.2); Object.assign(sol.shadow.camera, { left: -4, right: 4, top: 4, bottom: -3, near: 0.5, far: 16 });
  const contra = new THREE.DirectionalLight('#dfe6c2', 0.9); contra.position.set(4, 2, -4); esc.add(contra);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ color: '#4b361c', opacity: 0.3 })); piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; esc.add(piso);
  const eje = new THREE.Group(); esc.add(eje); const piezas = {}; let vivo = true; const pend = [...new Set(orden)].flatMap((n) => Array.from({ length: LAMINAS }, (_, i) => [n, i])); const total = LAMINAS;
  const pieza = (n) => { if (!piezas[n]) { const g = new THREE.Group(); g.visible = false; eje.add(g); piezas[n] = { g, l: [], y: 9, y1: -9, x0: 9, x1: -9 }; } return piezas[n]; };
  const corta = () => { // se van recortando en ratitos, sin trabar la pantalla
    if (!vivo) return; const t0 = performance.now(); while (pend.length && performance.now() - t0 < 9) { const [n, i] = pend.shift(); const p = pieza(n); const g = lamina(POSES[n], i / (LAMINAS - 1)); const b = g.boundingBox; p.y = Math.min(p.y, b.min.y); p.y1 = Math.max(p.y1, b.max.y); p.x0 = Math.min(p.x0, b.min.x); p.x1 = Math.max(p.x1, b.max.x); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ roughness: 0.62, metalness: 0 })); m.castShadow = true; m.receiveShadow = true; p.l[i] = m; p.g.add(m); }
    alListo(Math.min(1, piezas[orden[0]].l.length / total)); if (pend.length) setTimeout(corta, 4);
  };
  corta();
  const s = { abre: 0, giro: 0, alza: 0, sale: 1, cual: orden[0] }; const col = new THREE.Color();
  return {
    x, s, listo: (n) => piezas[n]?.l.length === LAMINAS,
    /** cual: pieza · fase 0..1: en qué instante va · abre 0..1 · texto: dónde queda lugar libre */
    pinta(t, dt, { cual, fase, abre, mx = 0, giro = 0 }) {
      if (cual !== s.cual) { s.sale = acerca(s.sale, -0.04, dt, 130); if (s.sale <= 0) s.cual = cual; } else s.sale = acerca(s.sale, 1, dt, 260);
      s.abre = acerca(s.abre, cual === s.cual ? abre : 0, dt, 170); s.giro = acerca(s.giro, giro, dt, 160); s.alza = acerca(s.alza, mx, dt, 400);
      const a = s.abre; const p = piezas[s.cual]; Object.entries(piezas).forEach(([n, q]) => { q.g.visible = n === s.cual && q.l.length === LAMINAS; });
      if (p?.g.visible) {
        const f = fase * (LAMINAS - 1); const ya = Math.round(f); const c = (p.x0 + p.x1) / 2;
        p.l.forEach((m, i) => {
          const lejos = Math.abs(i - f); const on = i === ya || lejos < a * LAMINAS * 1.05; m.visible = on; if (!on) return; const u = (i - (LAMINAS - 1) / 2) / LAMINAS; const base = (f - (LAMINAS - 1) / 2) / LAMINAS; const w = base + (u - base) * suave(a * 1.15);
          const arco = w * 0.95 * suave(a); const R = 3.5; m.rotation.y = -arco; m.position.set(-c * Math.cos(arco) + Math.sin(-arco) * 0 + (1 - Math.cos(arco)) * -R * 0.6, -p.y, Math.sin(arco) * R + c * Math.sin(-arco) * 0 + (w - base) * 0.0001 * i);
          tono(0.12 + 0.88 * (i / (LAMINAS - 1)), col); m.material.color.copy(TINTA).lerp(col, suave(a * 2.4)); /* la más reciente es la oscura: lo que ya pasó se va aclarando */
        });
      }
      const k = suave(s.sale); eje.scale.setScalar(0.94 + 0.06 * k); eje.position.y = (1 - k) * -0.05; lienzo.style.opacity = k.toFixed(3);
      const g = 0.05 + suave(a) * 0.6 + s.giro + s.alza * 0.12; const mide = p?.g.visible ? [p.x1 - p.x0, p.y1 - p.y] : [1.8, 1.6]; const TAN = 2 * Math.tan((13 * Math.PI) / 180); const cabe = Math.max((mide[1] * 1.12 + a * 0.75) / (x.alto ? 0.46 : 0.78), (mide[0] + a * 1.5) / (cam.aspect * (x.alto ? 0.86 : 0.47))) / TAN; s.d = acerca(s.d || cabe, cabe, dt, 300); s.alto = acerca(s.alto || mide[1], mide[1], dt, 300); const d = s.d; const medio = s.alto * 0.5; const ojo = medio + a * 1.3;
      cam.position.set(Math.sin(g) * d, ojo + 0.25, Math.cos(g) * d); cam.lookAt(0, medio + (x.alto ? s.alto * 0.12 : 0.04), 0); cam.translateX(x.alto ? 0 : -TAN * d * cam.aspect * 0.14);
      r.render(esc, cam);
    },
    cierra() { vivo = false; x.cierra(); },
  };
}
