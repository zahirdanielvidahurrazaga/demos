import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// ─────────────────────────────────────────────────────────────────────────────
// LOS CINCO LISTONES del logo, en satín y en vivo. Una sola pieza que toma
// cuatro formas: el 8 de la marca, la columna, el resorte y cinco días tendidos.
// `aire` (0..1) la abre al inhalar; `forma` (0..3) dice en cuál va.
// ─────────────────────────────────────────────────────────────────────────────
const L = 5; const N = 200; const A = 6; const TAU = Math.PI * 2;
const TONOS = ['#E5D7C4', '#CFBB99', '#F2E8DA', '#A9AE86', '#889063'];
const suave = (k) => k * k * (3 - 2 * k);

// cada forma regresa el centro del listón (x,y,z) y hacia dónde va su ancho (a,b,c · w)
const FORMAS = [
  (o, u, aire, t, s) => { // el 8
    const q = u * TAU + 0.25; const k = 1 + aire * 0.16; const sep = o * (0.115 + aire * 0.075); const arriba = Math.cos(q) > 0 ? 0.82 : 1;
    const nx = Math.sin(2 * q) * 0.92 * arriba; const r = 1 + sep * 0.62;
    s[0] = nx * r * k; s[1] = Math.cos(q) * 1.5 * (1 + sep * 0.3) * k - 0.12; s[2] = Math.sin(q) * 0.4 + o * 0.1 + Math.sin(t * 0.5 + u * 9 + o) * 0.03;
    s[3] = Math.cos(q) * 0.8 + 0.25; s[4] = 0.5 * Math.sin(q); s[5] = 0.42; s[6] = 0.31 + 0.06 * Math.sin(q * 2 + o);
  },
  (o, u, aire, t, s) => { // la columna: se alarga y abre espacio entre vértebras
    const y = (0.5 - u) * (3.7 + aire * 0.95); const g = o * (TAU / L) + u * 4.4 + t * 0.12; const v = 0.5 + 0.5 * Math.cos(u * TAU * 9); const r = (0.2 + 0.2 * v * (1 - aire * 0.35)) * Math.min(1, Math.sin(Math.PI * u) * 3 + 0.12);
    const cx = Math.sin(u * TAU * 0.95 + 0.5) * 0.34 * (1 - aire * 0.55); const cz = Math.cos(u * TAU * 0.95) * 0.22;
    s[0] = cx + Math.cos(g) * r; s[1] = y; s[2] = cz + Math.sin(g) * r; s[3] = -Math.sin(g); s[4] = 0.3; s[5] = Math.cos(g); s[6] = 0.2 + 0.12 * v;
  },
  (o, u, aire, t, s) => { // el resorte: inhalar lo estira
    const g = u * TAU * 3 + o * (TAU / L) * 0.62 + t * 0.25; const alto = 2.1 + aire * 1.9; const r = 1.12 - aire * 0.3;
    s[0] = Math.cos(g) * r; s[1] = (0.5 - u) * alto + o * 0.13 * (1 + aire * 0.6); s[2] = Math.sin(g) * r; s[3] = 0; s[4] = 1; s[5] = 0.12; s[6] = 0.105;
  },
  (o, u, aire, t, s, ancho) => { // cinco días tendidos
    const x = (u - 0.5) * ancho; const y = -o * 0.5;
    s[0] = x; s[1] = y + Math.sin(u * 7 + t * 0.6 + o * 1.3) * (0.025 + aire * 0.05); s[2] = Math.sin(u * 5 - t * 0.45 + o * 0.9) * (0.12 + aire * 0.16) - 0.3; s[3] = 0; s[4] = 1; s[5] = 0.5 * Math.sin(u * 6 + o + t * 0.3); s[6] = 0.34;
  },
];

export function crearListones(lienzo) {
  const r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.02; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const esc = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 40);
  const pm = new THREE.PMREMGenerator(r); const cuarto = new RoomEnvironment(); const amb = pm.fromScene(cuarto, 0.03); esc.environment = amb.texture; esc.environmentIntensity = 0.42;
  const sol = new THREE.DirectionalLight('#ffe2bd', 3.1); sol.position.set(-3.2, 4.2, 4.4); sol.castShadow = true; sol.shadow.mapSize.set(2048, 1024); Object.assign(sol.shadow.camera, { left: -7, right: 7, top: 3.6, bottom: -3.6, near: 0.5, far: 14 }); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.03; sol.shadow.radius = 5; esc.add(sol);
  const contra = new THREE.DirectionalLight('#b9c79a', 1.5); contra.position.set(3.5, -1, -3); esc.add(contra);
  const grupo = new THREE.Group(); esc.add(grupo);

  const indice = []; for (let i = 0; i < N; i += 1) for (let j = 0; j < A; j += 1) { const q = i * (A + 1) + j; indice.push(q, q + A + 1, q + 1, q + 1, q + A + 1, q + A + 2); }
  const cintas = TONOS.map((c) => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N + 1) * (A + 1) * 3), 3).setUsage(THREE.DynamicDrawUsage));
    const uv = new Float32Array((N + 1) * (A + 1) * 2); for (let i = 0; i <= N; i += 1) for (let j = 0; j <= A; j += 1) { const q = (i * (A + 1) + j) * 2; uv[q] = j / A; uv[q + 1] = (i / N) * 30; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(indice);
    const m = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.42, metalness: 0, sheen: 0.7, sheenRoughness: 0.35, sheenColor: new THREE.Color(c).lerp(new THREE.Color('#fff'), 0.5), anisotropy: 0.75, anisotropyRotation: Math.PI / 2, side: THREE.DoubleSide });
    const x = new THREE.Mesh(g, m); x.castShadow = true; x.receiveShadow = true; x.frustumCulled = false; grupo.add(x); return x;
  });

  let W = 1; let H = 1; let ancho = 8; let alto = false; let giro = 0;
  const medir = () => { W = lienzo.clientWidth || 1; H = lienzo.clientHeight || 1; r.setPixelRatio(Math.min(window.devicePixelRatio || 1, W < 760 ? 1.75 : 2)); r.setSize(W, H, false); cam.aspect = W / H; alto = W / H < 0.9; cam.position.set(0, 0, alto ? 11.4 : 9.2); cam.updateProjectionMatrix(); ancho = 2 * Math.tan((15 * Math.PI) / 180) * (cam.position.z + 0.6) * cam.aspect * (alto ? 1.4 : 1.12); };
  const ro = new ResizeObserver(medir); ro.observe(lienzo); medir();
  const a = new Array(7); const b = new Array(7); const v = new THREE.Vector3();

  return {
    alto: () => alto,
    /** elegido: el listón (día) que se prende cuando están tendidos */
    pinta(t, { aire, forma, elegido = -1, mx = 0, my = 0 }) {
      const f = Math.max(0, Math.min(2.9999, forma)); const i0 = Math.floor(f); const k0 = f - i0; const tendido = suave(Math.max(0, Math.min(1, forma - 2)));
      cintas.forEach((c, l) => {
        const o = l - 2; const p = c.geometry.attributes.position.array; const k = suave(Math.max(0, Math.min(1, k0 * 1.5 - l * 0.125))); // no cambian todos juntos: uno jala al otro
        for (let i = 0; i <= N; i += 1) {
          const u = i / N; FORMAS[i0](o, u, aire, t, a, ancho); if (k > 0) { FORMAS[i0 + 1](o, u, aire, t, b, ancho); for (let j = 0; j < 7; j += 1) a[j] += (b[j] - a[j]) * k; }
          const d = Math.hypot(a[3], a[4], a[5]) || 1; const w = a[6] * (tendido < 0.5 ? Math.min(1, Math.sin(Math.PI * Math.min(1, Math.max(0, u * 1.02 - 0.01))) * 5 + (i0 === 0 && k < 0.02 ? 1 : 0)) : 1);
          for (let j = 0; j <= A; j += 1) { const h = (j / A - 0.5) * 2; const q = (i * (A + 1) + j) * 3; const comba = (1 - h * h) * 0.035; p[q] = a[0] + (a[3] / d) * h * w * 0.5; p[q + 1] = a[1] + (a[4] / d) * h * w * 0.5; p[q + 2] = a[2] + (a[5] / d) * h * w * 0.5 + comba; }
        }
        c.geometry.attributes.position.needsUpdate = true; c.geometry.computeVertexNormals();
        const on = elegido < 0 || elegido === l; c.material.envMapIntensity = 1; const meta = tendido > 0.6 && !on ? 0.42 : 1; c.userData.luz = (c.userData.luz ?? 1) + (meta - (c.userData.luz ?? 1)) * 0.1; c.material.color.set(TONOS[l]).multiplyScalar(c.userData.luz);
      });
      giro += ((mx * 0.35 + (i0 < 2 ? Math.sin(t * 0.22) * 0.18 : 0)) * (1 - tendido) - giro) * 0.05; const enResorte = suave(Math.max(0, 1 - Math.abs(forma - 2))); grupo.rotation.set(my * 0.14 * (1 - tendido) + enResorte * 0.3, giro, enResorte * -0.12);
      const lado = (1 - tendido) * (alto ? 0 : 1.75); grupo.position.set(lado, alto ? 0.75 - tendido * 0.3 : 0, 0); grupo.scale.setScalar(alto ? 0.82 : 1);
      r.render(esc, cam);
    },
    /** alto en pantalla (px) de cada listón cuando están tendidos */
    renglon: (l) => { v.set(0, -(l - 2) * 0.5, -0.3).multiplyScalar(alto ? 0.82 : 1); v.y += alto ? 0.45 : 0; v.project(cam); return ((1 - v.y) / 2) * H; },
    cierra() { ro.disconnect(); cintas.forEach((c) => { c.geometry.dispose(); c.material.dispose(); }); amb.dispose(); pm.dispose(); cuarto.dispose?.(); r.dispose(); },
  };
}
