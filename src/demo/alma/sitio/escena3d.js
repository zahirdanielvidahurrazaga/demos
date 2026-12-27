import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/** Lo que comparten las piezas en 3D del sitio: lienzo, luz de estudio y medidas. */
export function escena3d(lienzo, { fov = 28, ambiente = 0.5, sombra = 2048, alMedir } = {}) {
  const r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const esc = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(fov, 1, 0.1, 60);
  const pm = new THREE.PMREMGenerator(r); const cuarto = new RoomEnvironment(); const amb = pm.fromScene(cuarto, 0.04); esc.environment = amb.texture; esc.environmentIntensity = ambiente;
  const sol = new THREE.DirectionalLight('#ffe9cf', 3); sol.castShadow = true; sol.shadow.mapSize.set(sombra, sombra); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.02; sol.shadow.radius = 6; esc.add(sol, sol.target);
  const x = { r, esc, cam, sol, W: 1, H: 1, alto: false };
  x.medir = () => { x.W = lienzo.clientWidth || 1; x.H = lienzo.clientHeight || 1; r.setPixelRatio(Math.min(window.devicePixelRatio || 1, x.W < 760 ? 1.75 : 2)); r.setSize(x.W, x.H, false); cam.aspect = x.W / x.H; x.alto = cam.aspect < 0.9; cam.updateProjectionMatrix(); alMedir?.(x); };
  const ro = new ResizeObserver(x.medir); ro.observe(lienzo);
  x.cierra = () => { ro.disconnect(); esc.traverse((o) => { o.geometry?.dispose(); [o.material].flat().forEach((m) => m?.dispose?.()); }); amb.dispose(); pm.dispose(); r.dispose(); };
  return x;
}
export const suave = (k) => { const q = Math.max(0, Math.min(1, k)); return q * q * (3 - 2 * q); };
export const acerca = (a, b, dt, ms) => a + (b - a) * (1 - Math.exp(-dt / ms));
