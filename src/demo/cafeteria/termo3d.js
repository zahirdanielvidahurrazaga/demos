import * as THREE from 'three';
import { LARRY_OJOS, LARRY_TRAZOS } from './marca';
import { CLUB_EN, ISOTIPO, LETRERO, LETRERO_CLUB } from './logo';

// ─────────────────────────────────────────────────────────────────────────────
// PIEZAS DEL TERMO 3D compartidas por la historia (Historia3D.jsx) y la vitrina
// del sitio nuevo (TermoVitrina.jsx). Viven en un .js porque un .jsx con
// componentes que exporta constantes rompe el Fast Refresh de Vite.
// ─────────────────────────────────────────────────────────────────────────────
const RUTA = '/modelos/barista/';
export const ARCHIVOS = { maquina: `${RUTA}f18.glb`, vaso: `${RUTA}vaso.glb`, termo: `${RUTA}termo.glb`, jarra: `${RUTA}jarra40.glb` };
export const ALTO_TERMO = 0.125; // cabe bajo las boquillas

// La estampa del termo (la "U", Larry o el letrero BARISTA, calcados de su marca) + el
// nombre grabado: los dos forman un bloque centrado en la cinta.
export function pintarEtiqueta(canvas, t, nombre) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width; const H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  ctx.strokeStyle = t.tinta; ctx.fillStyle = t.tinta; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const altoNombre = nombre ? H * 0.13 : 0;
  const hueco = nombre ? H * 0.09 : 0;
  const cajaW = W * (t.estampa === 'barista' ? 0.6 : t.estampa === 'larry' ? 0.5 : 0.4);
  const cajaH = H * (nombre ? 0.6 : 0.78);
  let ew; let eh; let dibujar;
  if (t.estampa === 'larry') {
    ew = 200; eh = 280;
    dibujar = () => { ctx.lineWidth = 8; [...LARRY_TRAZOS, ...LARRY_OJOS].forEach((d) => ctx.stroke(new Path2D(d))); };
  } else if (t.estampa === 'barista') {
    ew = LETRERO.w; eh = CLUB_EN.y + LETRERO_CLUB.h;
    dibujar = () => { ctx.fill(new Path2D(LETRERO.d), 'evenodd'); ctx.translate(CLUB_EN.x, CLUB_EN.y); ctx.fill(new Path2D(LETRERO_CLUB.d), 'evenodd'); };
  } else {
    ew = ISOTIPO.w; eh = ISOTIPO.h;
    dibujar = () => ctx.fill(new Path2D(ISOTIPO.d), 'evenodd');
  }
  const k = Math.min(cajaW / ew, cajaH / eh);
  const y0 = (H - (eh * k + hueco + altoNombre)) / 2;
  ctx.save(); ctx.translate(W / 2 - (ew * k) / 2, y0); ctx.scale(k, k); dibujar(); ctx.restore();
  if (nombre) {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.globalAlpha = 0.92;
    const txt = nombre.toUpperCase().slice(0, 14).split('').join(' ');
    let tam = altoNombre;
    ctx.font = `600 ${tam}px 'General Sans', 'Inter', sans-serif`;
    while (ctx.measureText(txt).width > W * 0.62 && tam > 10) { tam -= 2; ctx.font = `600 ${tam}px 'General Sans', 'Inter', sans-serif`; }
    ctx.fillText(txt, W / 2, y0 + eh * k + hueco + altoNombre / 2);
    ctx.globalAlpha = 1;
  }
}

export const AJUSTE = {
  vaso: { cuerpo: /^material$/, tapa: /^material_1$/, ocultar: /sleeve/i, banda: [0.27, 0.69], arco: 2.0, rugoso: 0.32 },
  termo: { cuerpo: /body/i, tapa: null, ocultar: null, banda: [0.52, 0.87], arco: 1.9, rugoso: 0.5 }, // solo la parte ancha, arriba del escalón
  jarra: { cuerpo: /cup/i, tapa: /lid/i, ocultar: null, banda: [0.34, 0.7], arco: 1.7, rugoso: 0.55 }, // la parte ancha, abajo de la tapa
};

export function prepararTermo(original, modelo) {
  const aj = AJUSTE[modelo];
  const raiz = original.clone(true);
  const mallas = [];
  raiz.traverse((o) => { if (o.isMesh) mallas.push(o); });
  let cuerpo = null; let tapa = null;
  mallas.forEach((m) => {
    const nombreMat = m.material?.name || '';
    if (aj.ocultar && aj.ocultar.test(nombreMat)) { m.visible = false; return; }
    if (aj.cuerpo.test(nombreMat)) {
      m.material = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: aj.rugoso, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.4 });
      cuerpo = m;
    } else if (aj.tapa && aj.tapa.test(nombreMat)) {
      m.material = modelo === 'jarra'
        ? new THREE.MeshStandardMaterial({ color: '#C9CBCE', metalness: 0.92, roughness: 0.26 })
        : new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.38, clearcoat: 0.25 });
      tapa = m;
    } else {
      m.material = m.material.clone();
      if (m.material.metalness > 0.5) { m.material.roughness = 0.24; }
    }
  });
  // escala y centro: la jarra se centra en su tapa (el asa la descentra)
  raiz.updateMatrixWorld(true);
  const todo = new THREE.Box3().setFromObject(raiz);
  const ref = modelo === 'jarra' && tapa ? new THREE.Box3().setFromObject(tapa) : todo;
  const centro = ref.getCenter(new THREE.Vector3());
  const k = ALTO_TERMO / (todo.max.y - todo.min.y);
  raiz.position.set(-centro.x, -todo.min.y, -centro.z);
  const escala = new THREE.Group(); escala.scale.setScalar(k); escala.add(raiz);
  const grupo = new THREE.Group(); grupo.add(escala);
  grupo.updateMatrixWorld(true);

  // perfil del cuerpo: el radio de enfrente a cada altura, medido con un rayo horizontal
  // (con los vértices no basta: hay modelos con pocos y el radio salía corto → etiqueta por dentro)
  const bins = 48; const perfil = new Array(bins).fill(0);
  if (cuerpo) {
    const rayo = new THREE.Raycaster();
    const dir = new THREE.Vector3(0, 0, -1);
    for (let i = 0; i < bins; i++) {
      rayo.set(new THREE.Vector3(0, ((i + 0.5) / bins) * ALTO_TERMO, 1), dir);
      const h = rayo.intersectObject(cuerpo, false)[0];
      if (h) perfil[i] = h.point.z;
    }
    for (let i = 1; i < bins; i++) if (!perfil[i]) perfil[i] = perfil[i - 1];
    for (let i = bins - 2; i >= 0; i--) if (!perfil[i]) perfil[i] = perfil[i + 1];
  }
  const radioEn = (y) => perfil[Math.min(bins - 1, Math.max(0, Math.floor((y / ALTO_TERMO) * bins)))] || 0.04;
  const tapaBase = tapa ? tapa.position.clone() : null;
  // hasta dónde llega el cuerpo (sin tapa): ahí está el borde donde se asoma el café
  const borde = cuerpo ? new THREE.Box3().setFromObject(cuerpo).max.y : ALTO_TERMO;
  return { grupo, cuerpo, tapa, tapaBase, radioEn, borde, modelo };
}

// la cinta curva de la estampa + nombre, a la medida del cuerpo de cada modelo
export function armarEtiqueta(prep, modelo) {
  const aj = AJUSTE[modelo];
  const y0 = aj.banda[0] * ALTO_TERMO; const y1 = aj.banda[1] * ALTO_TERMO;
  const r0 = prep.radioEn(y0) * 1.012; const r1 = prep.radioEn(y1) * 1.012;
  const geo = new THREE.CylinderGeometry(r1, r0, y1 - y0, 64, 16, true, -aj.arco / 2, aj.arco);
  geo.translate(0, (y0 + y1) / 2, 0);
  // que la cinta abrace el cuerpo a cada altura (no solo en sus orillas)
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i); const ang = Math.atan2(pos.getX(i), pos.getZ(i)); const r = prep.radioEn(y) * 1.012;
    pos.setXYZ(i, Math.sin(ang) * r, y, Math.cos(ang) * r);
  }
  geo.computeVertexNormals();
  const lienzo = document.createElement('canvas');
  lienzo.width = 1024; lienzo.height = Math.round(1024 * (y1 - y0) / (((r0 + r1) / 2) * aj.arco));
  const tex = new THREE.CanvasTexture(lienzo); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: 0.45, polygonOffset: true, polygonOffsetFactor: -2 });
  const malla = new THREE.Mesh(geo, mat); malla.renderOrder = 2;
  prep.grupo.add(malla);
  return { lienzo, tex, malla };
}

export function equipoModesto() {
  try {
    const n = navigator.hardwareConcurrency || 8; const mem = navigator.deviceMemory || 8;
    return n <= 4 || mem <= 4 || window.matchMedia('(pointer: coarse)').matches;
  } catch { return false; }
}
export function soportaWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

