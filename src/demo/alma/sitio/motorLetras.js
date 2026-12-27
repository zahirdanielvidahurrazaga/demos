import * as THREE from 'three';
import { acerca, escena3d, suave } from './escena3d';

// ─────────────────────────────────────────────────────────────────────────────
// LAS LETRAS — A, L, M, A ya son posturas: la A es un elefante, la L un teaser,
// la M se abre como acordeón y la última A levanta la pierna en la barra.
// Cada trazo es un cordón gordo con resortes: se estira, rebota y regresa.
// ─────────────────────────────────────────────────────────────────────────────
const R = 0.2; const N = 120; const C = 24;
// reposo → ejercicio (k 0..1). Puntos del trazo principal, en el plano de la letra.
const giro = (o, l, a) => [o[0] + Math.cos((a * Math.PI) / 180) * l, o[1] + Math.sin((a * Math.PI) / 180) * l];
const LETRAS = [
  { ancho: 1.62, tono: '#889063', barra: true, pose: (k) => [[-0.68 - k * 0.42, 0], [-k * 0.2, 2.08 - k * 0.9], [0.68 + k * 0.24, 0]] },
  { ancho: 1.12, tono: '#CFBB99', pose: (k) => { const o = [-0.4 + k * 0.2, 0]; return [giro(o, 1.72, 90 + k * 32), o, giro(o, 0.98 + k * 0.42, k * 42)]; } },
  { ancho: 1.9, tono: '#4F5E33', pose: (k) => [[-0.78 - k * 0.2, 0], [-0.6 - k * 0.08, 2.02 - k * 0.42], [0, 0.3 + k * 1.5], [0.6 + k * 0.08, 2.02 - k * 0.42], [0.78 + k * 0.2, 0]] },
  { ancho: 1.62, tono: '#E3CDAA', barra: true, pose: (k) => [[-0.68 + k * 0.5, 0], [k * 0.04, 2.08], giro([k * 0.04, 2.08], 2.19, -71.9 + k * 62)] },
];
const HUECO = 0.36; const LARGO = LETRAS.reduce((s, l) => s + l.ancho, 0) + HUECO * 3;

function trazo(q, sal) { // esquinas redondeadas: Bézier en cada codo, repartido parejo
  const pts = []; const n = q.length; pts.push(q[0]);
  for (let i = 1; i < n - 1; i += 1) { const a = q[i - 1]; const b = q[i]; const c = q[i + 1]; const la = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); const lc = Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]); const d = Math.min(0.62, la * 0.47, lc * 0.47); const p0 = b.map((v, j) => v + ((a[j] - v) / la) * d); const p1 = b.map((v, j) => v + ((c[j] - v) / lc) * d); for (let h = 0; h <= 20; h += 1) { const t = h / 20; pts.push(p0.map((v, j) => v * (1 - t) * (1 - t) + 2 * b[j] * t * (1 - t) + p1[j] * t * t)); } }
  pts.push(q[n - 1]); const ac = [0]; for (let i = 1; i < pts.length; i += 1) ac.push(ac[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2])); const L = ac[ac.length - 1]; let e = 1;
  for (let i = 0; i <= N; i += 1) { const d = (i / N) * L; while (e < ac.length - 1 && ac[e] < d) e += 1; const k = (d - ac[e - 1]) / (ac[e] - ac[e - 1] || 1); for (let j = 0; j < 3; j += 1) sal[i * 3 + j] = pts[e - 1][j] + (pts[e][j] - pts[e - 1][j]) * k; }
  for (let q2 = 0; q2 < 26; q2 += 1) { let a0 = sal[0]; let a1 = sal[1]; let a2 = sal[2]; for (let i = 1; i < N; i += 1) { const e0 = i * 3; const b0 = sal[e0]; const b1 = sal[e0 + 1]; const b2 = sal[e0 + 2]; sal[e0] = b0 * 0.5 + (a0 + sal[e0 + 3]) * 0.25; sal[e0 + 1] = b1 * 0.5 + (a1 + sal[e0 + 4]) * 0.25; sal[e0 + 2] = b2 * 0.5 + (a2 + sal[e0 + 5]) * 0.25; a0 = b0; a1 = b1; a2 = b2; } } // reparte la curva para que el codo no se pique
  return L;
}
const TAPA = 8; const FILAS = N + 1 + TAPA * 2;
function cordon(color, radio) {
  const g = new THREE.BufferGeometry(); const p = new Float32Array(FILAS * (C + 1) * 3); const nn = new Float32Array(p.length); const uv = new Float32Array(FILAS * (C + 1) * 2); const id = []; for (let i = 0; i < FILAS - 1; i += 1) for (let j = 0; j < C; j += 1) { const a = i * (C + 1) + j; id.push(a, a + 1, a + C + 1, a + 1, a + C + 2, a + C + 1); }
  for (let i = 0; i < FILAS; i += 1) for (let j = 0; j <= C; j += 1) { uv[(i * (C + 1) + j) * 2] = j / C; uv[(i * (C + 1) + j) * 2 + 1] = i / FILAS; }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(nn, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(id);
  const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color, roughness: 0.6, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#fff'), 0.55) })); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; const eje = new Float32Array((N + 1) * 3); const t = new THREE.Vector3(); const u = new THREE.Vector3(); const w = new THREE.Vector3();
  m.userData.arma = (q, natural) => {
    const L = trazo(q, eje); const flaco = radio * Math.max(0.62, Math.min(1.22, Math.sqrt(natural / L))); // si se estira adelgaza, como hule
    for (let f = 0; f < FILAS; f += 1) {
      const i = Math.max(0, Math.min(N, f - TAPA)); const a = Math.max(0, i - 1) * 3; const b = Math.min(N, i + 1) * 3; t.set(eje[b] - eje[a], eje[b + 1] - eje[a + 1], eje[b + 2] - eje[a + 2]).normalize(); w.set(0, 0, 1); u.crossVectors(w, t).normalize(); w.crossVectors(t, u);
      let r = flaco; let av = 0; let sesgo = 0; if (f < TAPA) { const h = ((TAPA - f) / TAPA) * (Math.PI / 2); r = flaco * Math.cos(h); av = -flaco * Math.sin(h); sesgo = -Math.sin(h); } else if (f >= FILAS - TAPA) { const h = ((f - (FILAS - TAPA - 1)) / TAPA) * (Math.PI / 2); r = flaco * Math.cos(h); av = flaco * Math.sin(h); sesgo = Math.sin(h); }
      const c0 = Math.sqrt(1 - sesgo * sesgo); for (let j = 0; j <= C; j += 1) { const g0 = (j / C) * Math.PI * 2; const cx = Math.cos(g0); const cy = Math.sin(g0); const e = (f * (C + 1) + j) * 3; const nx = u.x * cx + w.x * cy; const ny = u.y * cx + w.y * cy; const nz = u.z * cx + w.z * cy; p[e] = eje[i * 3] + nx * r + t.x * av; p[e + 1] = eje[i * 3 + 1] + ny * r + t.y * av; p[e + 2] = eje[i * 3 + 2] + nz * r + t.z * av; nn[e] = nx * c0 + t.x * sesgo; nn[e + 1] = ny * c0 + t.y * sesgo; nn[e + 2] = nz * c0 + t.z * sesgo; }
    }
    g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true;
  }; m.userData.en = (k) => { const i = Math.round(k * N) * 3; return [eje[i], eje[i + 1], eje[i + 2]]; }; m.userData.eje = eje; return m;
}

export function crearLetras(lienzo) {
  const x = escena3d(lienzo, { fov: 24, ambiente: 0.36 }); const { esc, cam, sol, r } = x; r.toneMappingExposure = 0.95;
  sol.position.set(-4, 6.5, 5.5); Object.assign(sol.shadow.camera, { left: -6, right: 6, top: 5, bottom: -4, near: 0.5, far: 20 });
  const contra = new THREE.DirectionalLight('#f1d9b0', 1.1); contra.position.set(5, 3, -3); esc.add(contra);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ color: '#3d2a12', opacity: 0.3 })); piso.rotation.x = -Math.PI / 2; piso.position.y = -R; piso.receiveShadow = true; esc.add(piso);
  let ini = -LARGO / 2; const L = LETRAS.map((d) => { const cx = ini + d.ancho / 2; ini += d.ancho + HUECO; const g = new THREE.Group(); esc.add(g); const q = d.pose(0).map((v) => [...v, 0]); const m = cordon(d.tono, R); const b = d.barra ? cordon(d.tono, R * 0.82) : null; g.add(m); if (b) g.add(b); const tmp = new Float32Array((N + 1) * 3); return { d, g, m, b, cx, q, v: q.map(() => [0, 0, 0]), natural: trazo(q, tmp), k: 0, ex: 0, z: 0, x: cx, baja: 0 }; });
  const s = { mano: null, foco: 0, cx: 0, cy: 0.9, d: 10, velocidad: 0, mx: 0 }; const ray = new THREE.Raycaster(); const pl = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0); const h = new THREE.Vector3(); const nd = new THREE.Vector2();
  const aMundo = (o, z) => { nd.set((o.x / o.W) * 2 - 1, 1 - (o.y / o.H) * 2); ray.setFromCamera(nd, cam); pl.constant = -z; return ray.ray.intersectPlane(pl, h) ? [h.x, h.y] : null; };
  return {
    s,
    agarra(o) { let m = 0.62; s.mano = null; L.forEach((l, i) => { const w = aMundo(o, l.g.position.z); if (!w) return; const X = w[0] - l.g.position.x; const Y = w[1] - l.g.position.y; for (let j = 0; j <= N; j += 2) { const e = l.m.userData.eje; const d = Math.hypot(e[j * 3] - X, e[j * 3 + 1] - Y); if (d < m) { m = d; s.mano = { i, k: j / N, dx: e[j * 3] - X, dy: e[j * 3 + 1] - Y }; } } }); if (s.mano) this.jala(o); return !!s.mano; },
    jala(o) { if (!s.mano) return; const l = L[s.mano.i]; const w = aMundo(o, l.g.position.z); if (w) { s.mano.x = w[0] - l.g.position.x + s.mano.dx; s.mano.y = Math.max(-0.02, w[1] - l.g.position.y + s.mano.dy); } },
    suelta() { s.mano = null; },
    /** foco: -1 todas, 0..3 la letra que pasa al frente, 4 todas descansan */
    pinta(t, dt, { foco, mx = 0, quieto }) {
      if (foco !== s.era) { s.era = foco; s.llego = t; } const uno = foco >= 0 && foco < 4; const reposo = foco === 4; let vel = 0;
      L.forEach((l, i) => {
        const yo = foco === i; const ola = quieto ? 0.8 : 0.5 - 0.62 * Math.cos((t - s.llego) * 1.35); l.ex = acerca(l.ex, yo ? 1 : 0, dt, 420); const portada = foco < 0 && !quieto ? Math.max(0, Math.sin(t * 0.7 - i * 0.95)) ** 6 * 0.42 : 0; const k = l.ex * (0.12 + 0.88 * suave(ola)) + portada * (1 - l.ex);
        l.baja = acerca(l.baja, reposo ? 1 : 0, dt, 520 + i * 160); const meta = l.d.pose(k); const n = meta.length; const mano = s.mano?.i === i ? s.mano : null; const sub = 3; const hd = Math.min(0.034, dt / 1000) / sub;
        for (let q = 0; q < sub; q += 1) for (let j = 0; j < n; j += 1) {
          const u = j / (n - 1); let X = meta[j][0]; let Y = meta[j][1]; let Z = 0; if (l.baja > 0.001) { const b = suave(l.baja); const aq = (u - 0.5) * (l.d.ancho + 0.5); X += (aq - X) * b; Y += ((quieto ? 0 : 0.045 * (1 + Math.sin(t * 0.9 + i))) - Y) * b; Z += Math.sin(u * Math.PI * 1.6 + i) * 0.32 * b; }
          let K = 95; if (mano) { const w = Math.exp(-(((u - mano.k) * (n - 1)) ** 2) * 1.4); X += (mano.x - l.m.userData.eje[Math.round(mano.k * N) * 3]) * w * 1.9 + (l.q[j][0] - X) * w * 0.8; Y += (mano.y - l.m.userData.eje[Math.round(mano.k * N) * 3 + 1]) * w * 1.9 + (l.q[j][1] - Y) * w * 0.8; K = 95 + 120 * w; }
          const v = l.v[j]; const p = l.q[j]; const am = 7.2; v[0] += ((X - p[0]) * K - v[0] * am) * hd; v[1] += ((Y - p[1]) * K - v[1] * am) * hd; v[2] += ((Z - p[2]) * K - v[2] * am) * hd; p[0] += v[0] * hd; p[1] += v[1] * hd; p[2] += v[2] * hd; if (p[1] < 0) { p[1] = 0; v[1] = Math.abs(v[1]) * 0.25; } vel += Math.abs(v[0]) + Math.abs(v[1]);
        }
        if (quieto) l.q.forEach((p, j) => { p[0] = meta[j][0]; p[1] = meta[j][1]; p[2] = 0; });
        l.m.userData.arma(l.q, l.natural); if (l.b) { const plana = suave(l.baja); const a = l.m.userData.en(0.22 + plana * 0.18); const b = l.m.userData.en(0.78 - plana * 0.18); const dl = Math.hypot(a[0] - b[0], a[1] - b[1]); l.b.userData.arma([a, b], Math.max(0.35, dl)); }
        const fuera = uno && !yo ? Math.sign(i - foco) * 9 : 0; l.z = acerca(l.z, yo ? 1.1 : 0, dt, 480); l.x = acerca(l.x, reposo ? (x.alto ? 0 : (i - 1.5) * 0.18) : (x.alto && !uno ? [-0.86, 0.86, -0.9, 0.98][i] : l.cx) + fuera, dt, fuera ? 700 : 520); l.y = acerca(l.y ?? 0, x.alto && foco < 0 && i < 2 ? 2.62 : 0, dt, 520); const fila = reposo ? (i - 1.5) * 0.82 : 0; l.fila = acerca(l.fila ?? 0, fila, dt, 520); l.g.position.set(l.x, l.y, l.z + l.fila);
      });
      s.velocidad = vel; const l = uno ? L[foco] : null; const anchoV = 2 * Math.tan((12 * Math.PI) / 180); const cabe = (w, m) => w / (anchoV * cam.aspect) / m; let d; let cx; let cy;
      if (l) { d = x.alto ? cabe(foco === 3 ? 4.5 : 3.5, 0.92) : Math.max(foco === 3 ? 9.4 : 8.4, cabe(3.4, 0.52)); cx = l.cx + (foco === 1 ? 0.05 : foco === 3 ? (x.alto ? 0.85 : 0.6) : 0) - (x.alto ? 0 : anchoV * d * cam.aspect * 0.215); cy = x.alto ? 0.05 : 0.86; } else if (reposo) { d = x.alto ? cabe(3.2, 0.9) : 9.6; cx = x.alto ? 0 : -anchoV * d * cam.aspect * 0.2; cy = x.alto ? -0.75 : 0.35; } else { d = x.alto ? cabe(3.95, 0.92) : cabe(LARGO + 0.4, 0.77); cx = 0; cy = x.alto ? 2.2 : 0.7; }
      const z0 = l ? 1.1 : 0; s.cx = acerca(s.cx, cx, dt, 560); s.cy = acerca(s.cy, cy, dt, 560); s.d = acerca(s.d, d + z0, dt, 560); s.mx = acerca(s.mx, mx, dt, 380); s.sube = acerca(s.sube ?? 0.5, reposo ? 3.4 : 0.55, dt, 620);
      cam.position.set(s.cx + s.mx * 0.7, s.cy + s.sube, s.d * (reposo ? 0.94 : 1)); cam.lookAt(s.cx, s.cy, 0); r.render(esc, cam);
    },
    cierra: x.cierra,
  };
}
