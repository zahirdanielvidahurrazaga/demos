import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { termoDe } from './datos';
import { LARRY_OJOS, LARRY_TRAZOS } from './marca';
import { CLUB_EN, ISOTIPO, LETRERO, LETRERO_CLUB } from './logo';

// ─────────────────────────────────────────────────────────────────────────────
// LA HISTORIA EN 3D (2-dic-2026, v2 del sitio). Una sola toma que avanza con el
// scroll: granos que caen → la cafetera de barra (Sanremo Opera, modelo real
// de Sketchfab, CC BY MozzarellaARC; sus aros rojos se tiñen de mostaza) → el
// espresso cae… en tu termo → el termo sale al frente y es tuyo (sus 3 modelos
// reales: vaso reusable, termo de acero y 40 oz con asa) → acompaña al resto.
//
// `prog.current.q` = posición en la historia (0 = portada … 7 = tu club), la
// escribe Sitio.jsx ya suavizada. Unidades = las del modelo de la cafetera
// (≈ metros; la charola queda a 0.15 y las boquillas del grupo central a 0.296).
// ─────────────────────────────────────────────────────────────────────────────

const RUTA = '/modelos/barista/';
const ARCHIVOS = { maquina: `${RUTA}sanremo.glb`, vaso: `${RUTA}vaso.glb`, termo: `${RUTA}termo.glb`, jarra: `${RUTA}jarra40.glb` };
const MOSTAZA = new THREE.Color('#EDB23B');
const ALTO_TERMO = 0.125; // cabe bajo las boquillas
const BOQUILLA = { x: 0.0209, y: 0.2959, z: 0.3928 };
const FRENTE = new THREE.Vector3(0, 0, 0.84); // donde queda el termo al salir de la barra

const c01 = (x) => Math.min(1, Math.max(0, x));
const tramo = (q, a, b) => c01((q - a) / (b - a));
const suave = (t) => t * t * (3 - 2 * t);
const mezcla = (a, b, t) => a + (b - a) * t;
// 0 = la cafetera es la protagonista · 1 = el termo está en vitrina y la cafetera queda de fondo
const vitrinaEn = (q) => Math.min(suave(tramo(q, 3.05, 3.45)), 1 - suave(tramo(q, 5.9, 6.2)) + suave(tramo(q, 6.62, 6.9)));

// ── cámara: (q, posición, a dónde mira) para pantalla ancha y para celular ──
const CAM = {
  ancho: [
    { q: 0.0, pos: [-0.74, 0.74, 3.25], tgt: [-0.74, 0.40, 0.10] },
    { q: 0.75, pos: [-0.62, 0.66, 2.75], tgt: [-0.62, 0.38, 0.10] },
    { q: 1.45, pos: [1.4, 0.72, 2.35], tgt: [0.5, 0.36, 0.15] },
    { q: 2.05, pos: [0.42, 0.40, 1.12], tgt: [-0.06, 0.25, 0.39] },
    { q: 2.35, pos: [0.15, 0.335, 0.80], tgt: [-0.045, 0.215, 0.39] },
    { q: 2.85, pos: [0.08, 0.40, 0.66], tgt: [-0.03, 0.235, 0.39] },
    { q: 2.93, pos: [0.08, 0.40, 0.66], tgt: [-0.03, 0.235, 0.39] },
    { q: 3.12, pos: [0.10, 0.30, 1.15], tgt: [-0.03, 0.17, 0.56] },
    { q: 3.45, pos: [-0.10, 0.095, 1.29], tgt: [-0.10, 0.064, 0.84] },
    { q: 3.95, pos: [-0.10, 0.095, 1.29], tgt: [-0.10, 0.064, 0.84] },
    { q: 4.45, pos: [0.26, 0.11, 1.26], tgt: [0.11, 0.064, 0.84] },
    { q: 5.4, pos: [0.30, 0.20, 1.62], tgt: [0.30, 0.11, 0.80] },
    { q: 6.3, pos: [0.75, 0.62, 3.3], tgt: [0.75, 0.42, 0.3] },
    { q: 6.62, pos: [0.75, 0.62, 3.3], tgt: [0.75, 0.42, 0.3] },
    { q: 7.0, pos: [0.26, 0.11, 1.30], tgt: [0.12, 0.066, 0.84] },
  ],
  // celular: el 3D vive en la mitad de arriba (los textos van abajo)
  alto: [
    { q: 0.0, pos: [0.0, 0.85, 4.6], tgt: [0.0, 0.0, 0.1] },
    { q: 0.75, pos: [0.0, 0.8, 4.3], tgt: [0.0, 0.02, 0.1] },
    { q: 1.45, pos: [1.5, 0.95, 3.1], tgt: [0.1, 0.06, 0.2] },
    { q: 2.05, pos: [0.4, 0.45, 1.4], tgt: [0.0, 0.2, 0.39] },
    { q: 2.35, pos: [0.14, 0.33, 1.0], tgt: [0.0, 0.16, 0.39] },
    { q: 2.85, pos: [0.24, 0.45, 0.86], tgt: [0.02, 0.18, 0.39] },
    { q: 2.93, pos: [0.24, 0.45, 0.86], tgt: [0.02, 0.18, 0.39] },
    { q: 3.12, pos: [0.1, 0.28, 1.4], tgt: [0.0, 0.08, 0.66] },
    { q: 3.45, pos: [0.0, 0.12, 1.57], tgt: [0.0, -0.06, 0.84] },
    { q: 3.95, pos: [0.0, 0.12, 1.57], tgt: [0.0, -0.06, 0.84] },
    { q: 4.45, pos: [0.15, 0.1, 1.78], tgt: [0.02, -0.13, 0.84] },
    { q: 5.4, pos: [0.15, 0.12, 1.85], tgt: [0.0, -0.13, 0.8] },
    { q: 6.3, pos: [0.3, 0.85, 4.4], tgt: [0.0, 0.0, 0.2] },
    { q: 6.62, pos: [0.3, 0.85, 4.4], tgt: [0.0, 0.0, 0.2] },
    { q: 7.0, pos: [0.2, 0.14, 1.6], tgt: [0.02, -0.06, 0.84] },
  ],
};
function camaraEn(lista, q, pos, tgt) {
  let i = 0;
  while (i < lista.length - 2 && q > lista[i + 1].q) i++;
  const a = lista[i]; const b = lista[i + 1];
  const t = suave(tramo(q, a.q, b.q));
  pos.set(mezcla(a.pos[0], b.pos[0], t), mezcla(a.pos[1], b.pos[1], t), mezcla(a.pos[2], b.pos[2], t));
  tgt.set(mezcla(a.tgt[0], b.tgt[0], t), mezcla(a.tgt[1], b.tgt[1], t), mezcla(a.tgt[2], b.tgt[2], t));
}

// ── texturas pintadas en canvas ─────────────────────────────────────────────
function texturaChorro() {
  const c = document.createElement('canvas'); c.width = 16; c.height = 256;
  const ctx = c.getContext('2d');
  for (let y = 0; y < 256; y++) {
    const v = 0.5 + 0.5 * Math.sin(y * 0.21) * Math.sin(y * 0.047 + 1.3);
    ctx.fillStyle = `rgb(${Math.round(70 + v * 70)}, ${Math.round(34 + v * 34)}, ${Math.round(14 + v * 14)})`;
    ctx.fillRect(0, y, 16, 1);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
// la crema del café
function texturaCrema() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(256, 256, 0, 256, 256, 256);
  g.addColorStop(0, '#C98E55'); g.addColorStop(0.55, '#A8682F'); g.addColorStop(0.9, '#6E3B1B'); g.addColorStop(1, '#43210F');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 512);
  const r = azar(11);
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = `rgba(255, 230, 190, ${r() * 0.12})`;
    ctx.beginPath(); ctx.arc(r() * 512, r() * 512, r() * 3.5, 0, Math.PI * 2); ctx.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// la cara de Larry en arte latte (capa aparte: aparece al terminar de llenarse)
function texturaArte() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const ctx = c.getContext('2d');
  ctx.save();
  ctx.translate(256 - 100 * 2.05, 262 - 112 * 2.05); ctx.scale(2.05, 2.05);
  ctx.beginPath(); ctx.rect(0, 0, 200, 186); ctx.clip(); // solo la cabeza (sin el cuello)
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.filter = 'blur(2.2px)'; ctx.strokeStyle = 'rgba(250, 232, 204, 0.55)'; ctx.lineWidth = 11;
  [...LARRY_TRAZOS, ...LARRY_OJOS].forEach((d) => ctx.stroke(new Path2D(d)));
  ctx.filter = 'blur(0.6px)'; ctx.strokeStyle = 'rgba(255, 244, 226, 0.92)'; ctx.lineWidth = 6;
  [...LARRY_TRAZOS, ...LARRY_OJOS].forEach((d) => ctx.stroke(new Path2D(d)));
  ctx.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function texturaSombra() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(0,0,0,0.75)'); g.addColorStop(0.5, 'rgba(0,0,0,0.3)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

// La estampa del termo (la "U", Larry o el letrero BARISTA, calcados de su marca) + el
// nombre grabado: los dos forman un bloque centrado en la cinta.
function pintarEtiqueta(canvas, t, nombre) {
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

// ── el grano de café ────────────────────────────────────────────────────────
function geometriaGrano() {
  const g = new THREE.SphereGeometry(1, 22, 16);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i) * 0.64; const y = p.getY(i); let z = p.getZ(i) * 0.46;
    if (z > 0) {
      const surco = Math.exp(-((x - Math.sin(y * 2.2) * 0.08) ** 2) / 0.006);
      z = z * 0.8 - surco * 0.12;
    }
    x *= 1 + 0.04 * Math.sin(y * 3);
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  return g;
}

// ── la cafetera ─────────────────────────────────────────────────────────────
// Sus aros, pantallas y LEDs rojos → mostaza (en el color y en lo que brilla).
function teñirRojos(material, brillo) {
  material.onBeforeCompile = (sh) => {
    sh.uniforms.uTinte = { value: MOSTAZA };
    sh.uniforms.uBrillo = brillo;
    sh.fragmentShader = `uniform vec3 uTinte;\nuniform float uBrillo;\n${sh.fragmentShader}`
      .replace('#include <map_fragment>', `#include <map_fragment>
        { float rojo = smoothstep(0.10, 0.32, diffuseColor.r - max(diffuseColor.g, diffuseColor.b));
          diffuseColor.rgb = mix(diffuseColor.rgb, uTinte * max(diffuseColor.r, 0.2), rojo); }`)
      .replace('#include <emissivemap_fragment>', `#ifdef USE_EMISSIVEMAP
          vec4 emisCol = texture2D( emissiveMap, vEmissiveMapUv );
          float rojoE = smoothstep(0.08, 0.3, emisCol.r - max(emisCol.g, emisCol.b));
          vec3 tenido = mix(emisCol.rgb, uTinte * max(emisCol.r, max(emisCol.g, emisCol.b)), rojoE);
          totalEmissiveRadiance *= tenido * uBrillo;
        #endif`);
  };
  material.needsUpdate = true;
}

function Maquina({ prog, alBase }) {
  const gltf = useLoader(GLTFLoader, ARCHIVOS.maquina);
  const brillo = useMemo(() => ({ value: 0.4 }), []);
  const { escena, mats } = useMemo(() => {
    const s = gltf.scene; const m = new Map();
    s.traverse((o) => { if (o.isMesh) { o.material.side = THREE.FrontSide; teñirRojos(o.material, brillo); m.set(o.material, o.material.color.clone()); } });
    return { escena: s, mats: m };
  }, [gltf, brillo]);
  const fondo = useRef(-1);
  // dónde se apoya el termo: lo que haya bajo las boquillas (la báscula de la charola)
  useEffect(() => {
    escena.updateMatrixWorld(true);
    const r = new THREE.Raycaster(new THREE.Vector3(0, BOQUILLA.y - 0.02, BOQUILLA.z), new THREE.Vector3(0, -1, 0));
    const h = r.intersectObject(escena, true)[0];
    alBase(h ? h.point.y : 0.15);
  }, [escena, alBase]);
  useFrame((st) => {
    const q = prog.current.q;
    // las pantallas despiertan al inicio y laten mientras sale el café
    const encendido = mezcla(0.35, 1.25, suave(tramo(q, 0.05, 0.9)));
    const latido = q > 2.2 && q < 2.9 ? 0.25 * (0.5 + 0.5 * Math.sin(st.clock.elapsedTime * 5)) : 0;
    const v = vitrinaEn(q);
    brillo.value = (encendido + latido) * mezcla(1, 0.5, v);
    const k = mezcla(1, 0.3, v);
    if (Math.abs(k - fondo.current) > 0.003) {
      fondo.current = k;
      mats.forEach((orig, mat) => { mat.color.copy(orig).multiplyScalar(k); });
    }
  });
  return <primitive object={escena} />;
}

// ── los termos ──────────────────────────────────────────────────────────────
const AJUSTE = {
  vaso: { cuerpo: /^material$/, tapa: /^material_1$/, ocultar: /sleeve/i, banda: [0.27, 0.69], arco: 2.0, rugoso: 0.32 },
  termo: { cuerpo: /body/i, tapa: null, ocultar: null, banda: [0.52, 0.87], arco: 1.9, rugoso: 0.5 }, // solo la parte ancha, arriba del escalón
  jarra: { cuerpo: /cup/i, tapa: /lid/i, ocultar: null, banda: [0.34, 0.7], arco: 1.7, rugoso: 0.55 }, // la parte ancha, abajo de la tapa
};

function prepararTermo(original, modelo) {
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

function Termo({ prog, termo, nombre, base }) {
  const gltfVaso = useLoader(GLTFLoader, ARCHIVOS.vaso);
  const gltfTermo = useLoader(GLTFLoader, ARCHIVOS.termo);
  const gltfJarra = useLoader(GLTFLoader, ARCHIVOS.jarra);
  const preps = useMemo(() => ({
    vaso: prepararTermo(gltfVaso.scene, 'vaso'),
    termo: prepararTermo(gltfTermo.scene, 'termo'),
    jarra: prepararTermo(gltfJarra.scene, 'jarra'),
  }), [gltfVaso, gltfTermo, gltfJarra]);

  const elegido = termoDe(termo);
  // en la barra siempre llega un vaso (sin tapa, para que se vea llenarse); luego es tu termo
  const delVaso = elegido.modelo === 'vaso' ? elegido : termoDe('vaso-blanco');

  // etiquetas: una cinta curva con la estampa y el nombre, a la medida de cada modelo
  const etiquetas = useMemo(() => {
    const r = {};
    Object.entries(preps).forEach(([modelo, prep]) => {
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
      r[modelo] = { lienzo, tex, malla };
    });
    return r;
  }, [preps]);

  // colores + estampa de cada modelo (el del vaso de la barra y el elegido)
  useEffect(() => {
    const pintar = () => {
      Object.entries(preps).forEach(([modelo, prep]) => {
        const t = modelo === 'vaso' ? delVaso : (elegido.modelo === modelo ? elegido : termoDe(`${modelo}-negro`));
        if (prep.cuerpo) prep.cuerpo.material.color.set(t.cuerpo);
        if (prep.tapa && modelo !== 'jarra') prep.tapa.material.color.set(t.tapa);
        const et = etiquetas[modelo];
        pintarEtiqueta(et.lienzo, t, modelo === elegido.modelo ? nombre : '');
        et.tex.needsUpdate = true;
      });
    };
    pintar();
    document.fonts?.ready.then(pintar);
  }, [preps, etiquetas, elegido, delVaso, nombre]);

  const grupo = useRef(null);
  const giro = useRef(null);
  const sombra = useRef(null);
  const liquido = useRef(null);
  const chorros = useRef([]);
  const giros = useRef({ ultimo: termo, extra: 0, objetivo: 0 });
  const texChorro = useMemo(() => texturaChorro(), []);
  const texCrema = useMemo(() => texturaCrema(), []);
  const texArte = useMemo(() => texturaArte(), []);
  const arte = useRef(null);
  const texSombra = useMemo(() => texturaSombra(), []);
  const geoChorro = useMemo(() => { const g = new THREE.CylinderGeometry(0.0021, 0.0016, 1, 10, 1, true); g.translate(0, -0.5, 0); return g; }, []);

  useFrame((st, dt) => {
    const q = prog.current.q;
    const g = grupo.current; if (!g) return;
    const enBarra = q < 3.02;
    const modelo = enBarra ? 'vaso' : elegido.modelo;
    Object.entries(preps).forEach(([m, prep]) => { prep.grupo.visible = m === modelo; });

    // 1) llega por la charola · 2) bajo las boquillas · 3) sale al frente
    const llega = suave(tramo(q, 1.96, 2.22));
    const sale = suave(tramo(q, 2.98, 3.36));
    const x = mezcla(0.62, 0, llega);
    const yBarra = base.current; // la báscula de la charola (la mide la cafetera al cargar)
    const zBarra = BOQUILLA.z;
    g.position.set(
      mezcla(x, FRENTE.x, sale),
      mezcla(yBarra, FRENTE.y, sale) + Math.sin(sale * Math.PI) * 0.06,
      mezcla(zBarra, FRENTE.z, sale),
    );
    g.visible = q > 1.9;

    // la tapa del vaso: fuera mientras se llena, baja al final
    const pv = preps.vaso;
    if (pv.tapa && pv.tapaBase) {
      const baja = suave(tramo(q, 2.93, 3.0));
      pv.tapa.visible = q > 2.93 || q < 1.9;
      pv.tapa.position.copy(pv.tapaBase);
      pv.tapa.position.y += (1 - baja) * (0.09 / pv.grupo.children[0].scale.x);
    }

    // el café: chorro y nivel
    const flujo = q < 2.25 ? 0 : q < 2.32 ? tramo(q, 2.25, 2.32) : q < 2.72 ? 1 : 1 - tramo(q, 2.72, 2.8);
    const fondo = 0.012;
    const nivel = suave(tramo(q, 2.3, 2.78)) * (preps.vaso.borde - fondo - 0.006); // casi al borde: que se vea la crema
    const yLiquido = g.position.y + fondo + nivel;
    if (liquido.current) {
      const visible = enBarra && q > 2.31 && modelo === 'vaso';
      liquido.current.visible = visible;
      if (visible) {
        const r = pv.radioEn(fondo + nivel) * 0.93;
        liquido.current.position.set(g.position.x, yLiquido, g.position.z);
        liquido.current.scale.set(r, r, r); // sin girar: Larry de frente a la cámara
      }
      if (arte.current) arte.current.material.opacity = suave(tramo(q, 2.78, 2.86));
    }
    texChorro.offset.y -= dt * 3.2;
    chorros.current.forEach((c, i) => {
      if (!c) return;
      c.visible = flujo > 0.01;
      const lado = i === 0 ? -1 : 1;
      c.position.set(BOQUILLA.x * lado, BOQUILLA.y, BOQUILLA.z);
      c.scale.set(0.4 + 0.6 * flujo, Math.max(0.001, BOQUILLA.y - yLiquido), 0.4 + 0.6 * flujo);
      c.rotation.z = lado * 0.03 * (1 - flujo);
    });

    // giro: de frente en la barra; una vuelta al cambiar de termo; en vitrina voltea hacia
    // la cámara (la estampa y el nombre siempre a la vista) y se mece apenas
    const gi = giros.current;
    if (gi.ultimo !== termo) { gi.ultimo = termo; gi.objetivo += Math.PI * 2; }
    gi.extra += (gi.objetivo - gi.extra) * (1 - Math.pow(0.015, dt));
    const vitrina = suave(tramo(q, 3.2, 3.5));
    const haciaCamara = Math.atan2(st.camera.position.x - g.position.x, st.camera.position.z - g.position.z);
    giro.current.rotation.y = gi.extra + vitrina * (haciaCamara + Math.sin(st.clock.elapsedTime * 0.5) * 0.32);

    if (sombra.current) {
      sombra.current.position.set(g.position.x, g.position.y + 0.0015, g.position.z);
      sombra.current.visible = g.visible;
    }
  });

  return (
    <>
      <mesh ref={sombra} rotation-x={-Math.PI / 2} renderOrder={1}>
        <planeGeometry args={[0.2, 0.2]} />
        <meshBasicMaterial map={texSombra} transparent depthWrite={false} opacity={0.85} />
      </mesh>
      <group ref={grupo}>
        <group ref={giro}>
          {Object.values(preps).map((p) => <primitive key={p.modelo} object={p.grupo} />)}
        </group>
      </group>
      <mesh ref={liquido} rotation-x={-Math.PI / 2} visible={false}>
        <circleGeometry args={[1, 48]} />
        <meshStandardMaterial map={texCrema} roughness={0.25} />
        <mesh ref={arte} position={[0, 0, 0.02]}>
          <circleGeometry args={[1, 48]} />
          <meshStandardMaterial map={texArte} roughness={0.35} transparent opacity={0} depthWrite={false} />
        </mesh>
      </mesh>
      {[0, 1].map((i) => (
        <mesh key={i} ref={(m) => { chorros.current[i] = m; }} geometry={geoChorro} visible={false}>
          <meshStandardMaterial map={texChorro} roughness={0.15} emissive="#2a1306" emissiveIntensity={0.5} />
        </mesh>
      ))}
    </>
  );
}

// ── granos cayendo (portada) ────────────────────────────────────────────────
function azar(semilla) { // mulberry32
  let a = semilla >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function Granos({ prog, cuantos = 70 }) {
  const malla = useRef(null);
  const geo = useMemo(() => geometriaGrano(), []);
  const datos = useMemo(() => {
    const r = azar(cuantos * 7 + 3); // siempre los mismos granos (y render puro)
    return Array.from({ length: cuantos }, () => ({
      x: (r() - 0.5) * 2.6, z: 0.75 + r() * 1.1, fase: r(), vel: 0.16 + r() * 0.14,
      rx: r() * 6, ry: r() * 6, vr: (r() - 0.5) * 3, tam: 0.016 + r() * 0.012,
    }));
  }, [cuantos]);
  const m = useMemo(() => new THREE.Object3D(), []);
  useFrame((st) => {
    const q = prog.current.q;
    const ver = 1 - tramo(q, 0.7, 1.25);
    const k = malla.current; if (!k) return;
    k.visible = ver > 0.001;
    if (!k.visible) return;
    const t = st.clock.elapsedTime;
    datos.forEach((d, i) => {
      const ciclo = (t * d.vel + d.fase) % 1;
      m.position.set(d.x, 1.55 - ciclo * 1.9 + q * 0.5, d.z);
      m.rotation.set(d.rx + t * d.vr, d.ry + t * d.vr * 0.7, 0);
      m.scale.setScalar(d.tam * ver);
      m.updateMatrix();
      k.setMatrixAt(i, m.matrix);
    });
    k.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={malla} args={[geo, null, cuantos]} frustumCulled={false}>
      <meshPhysicalMaterial color="#4B2A17" roughness={0.38} clearcoat={0.5} clearcoatRoughness={0.35} />
    </instancedMesh>
  );
}

// ── el fondo: barra de madera, pared y el letrero de neón de Larry ──────────
// `?fondo=noche|azulejo|madera` para compararlos (sin parámetro: noche).
const FONDOS = ['noche', 'azulejo', 'madera'];
function fondoDeUrl() {
  try { const f = new URLSearchParams(window.location.search).get('fondo'); return FONDOS.includes(f) ? f : 'noche'; } catch { return 'noche'; }
}
const PARED = { z: -1.05, ancho: 7, alto: 3 };
const NEON = { x: 0.22, y: 1.02, alto: 0.52 };

function textura(w, h, pintar, repetir) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  pintar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repetir) { t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; t.repeat.set(repetir[0], repetir[1]); }
  return t;
}
// tablas con veta (horizontales para la barra, verticales para el lambrín)
function pintarMadera(ctx, W, H, base, tablas, vertical, semilla) {
  const r = azar(semilla); const L = vertical ? W : H; const paso = L / tablas; const largo = vertical ? H : W;
  for (let i = 0; i < tablas; i++) {
    const v = 0.8 + r() * 0.32;
    ctx.fillStyle = `rgb(${base.map((x) => Math.round(x * v)).join(',')})`;
    if (vertical) ctx.fillRect(i * paso, 0, paso, H); else ctx.fillRect(0, i * paso, W, paso);
    for (let j = 0; j < 40; j++) {
      const off = r() * paso; const amp = 1 + r() * 5; const fr = 0.003 + r() * 0.01; const fase = r() * 6;
      ctx.strokeStyle = r() < 0.6 ? `rgba(0,0,0,${0.05 + r() * 0.08})` : `rgba(255,214,160,${0.03 + r() * 0.05})`;
      ctx.lineWidth = 0.6 + r() * 1.8;
      ctx.beginPath();
      for (let s = 0; s <= largo; s += 8) {
        const d = i * paso + off + Math.sin(s * fr + fase) * amp + Math.sin(s * fr * 3.1 + fase) * amp * 0.3;
        if (s === 0) { if (vertical) ctx.moveTo(d, s); else ctx.moveTo(s, d); } else if (vertical) ctx.lineTo(d, s); else ctx.lineTo(s, d);
      }
      ctx.stroke();
    }
    ctx.fillStyle = vertical ? 'rgba(0,0,0,.75)' : 'rgba(0,0,0,.45)';
    if (vertical) ctx.fillRect(i * paso, 0, Math.max(2, paso * 0.1), H); else ctx.fillRect(0, i * paso, W, 2);
  }
}
function pintarYeso(ctx, W, H) {
  ctx.fillStyle = '#1F1C1A'; ctx.fillRect(0, 0, W, H);
  const r = azar(3);
  for (let i = 0; i < 60; i++) {
    const x = r() * W; const y = r() * H; const rad = 40 + r() * 160;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    const claro = r() < 0.5; g.addColorStop(0, claro ? 'rgba(255,240,220,.035)' : 'rgba(0,0,0,.08)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  for (let i = 0; i < 9000; i++) { ctx.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${r() * 0.05})`; ctx.fillRect(r() * W, r() * H, 1.5, 1.5); }
}
function pintarAzulejo(ctx, W, H) {
  const r = azar(9); const cols = 8; const filas = 16; const tw = W / cols; const th = H / filas;
  ctx.fillStyle = '#0C1F1E'; ctx.fillRect(0, 0, W, H);
  for (let f = 0; f < filas; f++) {
    for (let c = -1; c <= cols; c++) {
      const x = c * tw + (f % 2 ? tw / 2 : 0); const y = f * th; const v = 0.82 + r() * 0.26;
      const g = ctx.createLinearGradient(0, y, 0, y + th);
      g.addColorStop(0, `rgb(${[44, 128, 122].map((k) => Math.round(k * v)).join(',')})`);
      g.addColorStop(1, `rgb(${[26, 92, 88].map((k) => Math.round(k * v)).join(',')})`);
      ctx.fillStyle = g; ctx.fillRect(x + 3, y + 3, tw - 6, th - 6);
      ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fillRect(x + 6, y + 5, tw - 12, 3);
    }
  }
}
// el neón: varias pasadas (halo ancho, tubo y núcleo casi blanco)
function texturaNeon(color) {
  const W = 512; const H = 717; const k = 2.3;
  return textura(W, H, (ctx) => {
    ctx.translate(W / 2 - 100 * k, H / 2 - 150 * k); ctx.scale(k, k);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const trazos = [...LARRY_TRAZOS, ...LARRY_OJOS].map((d) => new Path2D(d));
    [[22, 0.22, 14], [9, 0.9, 6], [2.6, 1, 0]].forEach(([blur, alfa, ancho], i) => {
      ctx.shadowColor = color; ctx.shadowBlur = blur * k;
      ctx.strokeStyle = i === 2 ? '#FFF6DE' : color; ctx.globalAlpha = alfa; ctx.lineWidth = ancho || 2.4;
      trazos.forEach((p) => ctx.stroke(p));
    });
  });
}
// prendido del neón: parpadea al cargar (como cuando abre el café) y luego zumba apenas
const PARPADEO = [[0.35, 0], [0.42, 1], [0.5, 0], [0.62, 0.8], [0.7, 0.1], [0.95, 1], [1.02, 0.3], [1.1, 1]];
function neonEn(t) {
  if (t < PARPADEO[0][0]) return 0;
  for (let i = PARPADEO.length - 1; i >= 0; i--) if (t >= PARPADEO[i][0]) return PARPADEO[i][1] * (0.96 + 0.04 * Math.sin(t * 50));
  return 1;
}

function Fondo({ variante }) {
  const tubo = useRef(null);
  const luz = useRef(null);
  const inicio = useRef(-1);
  const color = '#FFB53D'; // mostaza de la marca (sobre el azulejo teal queda en sus dos colores)
  const brillo = variante === 'azulejo' ? 0.6 : 1.4; // el azulejo refleja: menos luz para no deslavarlo
  const tex = useMemo(() => ({
    barra: textura(1024, 1024, (ctx, W, H) => pintarMadera(ctx, W, H, [58, 38, 25], 8, false, 5), [3, 5]),
    pared: variante === 'azulejo' ? textura(1024, 1024, pintarAzulejo, [5.8, 2.5])
      : variante === 'madera' ? textura(1024, 1024, (ctx, W, H) => pintarMadera(ctx, W, H, [92, 62, 38], 8, true, 8), [9.7, 1.6])
        : textura(1024, 512, pintarYeso, [3, 1.4]),
    neon: texturaNeon(color),
  }), [variante, color]);
  useEffect(() => () => Object.values(tex).forEach((t) => t.dispose()), [tex]);
  useFrame((st) => {
    if (inicio.current < 0) inicio.current = st.clock.elapsedTime;
    const on = neonEn(st.clock.elapsedTime - inicio.current);
    if (tubo.current) tubo.current.opacity = 0.08 + 0.92 * on;
    if (luz.current) luz.current.intensity = brillo * on;
  });
  const fondoZ = 4.0; // la barra llega hasta atrás de la cámara (en celular se ve más piso)
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.001, (PARED.z + fondoZ) / 2]}>
        <planeGeometry args={[PARED.ancho, fondoZ - PARED.z]} />
        <meshPhysicalMaterial map={tex.barra} roughness={0.42} clearcoat={0.55} clearcoatRoughness={0.3} />
      </mesh>
      <mesh position={[0, PARED.alto / 2, PARED.z]}>
        <planeGeometry args={[PARED.ancho, PARED.alto]} />
        <meshStandardMaterial map={tex.pared} roughness={variante === 'azulejo' ? 0.4 : 0.85} metalness={0} />
      </mesh>
      <mesh position={[NEON.x, NEON.y, PARED.z + 0.03]}>
        <planeGeometry args={[NEON.alto * (512 / 717), NEON.alto]} />
        <meshBasicMaterial ref={tubo} map={tex.neon} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} fog={false} />
      </mesh>
      <pointLight ref={luz} position={[NEON.x, NEON.y, PARED.z + 0.35]} color={color} distance={2.4} decay={2} intensity={0} />
    </group>
  );
}

// ── rendimiento: menos calidad en equipos modestos y si los cuadros no alcanzan ─
function equipoModesto() {
  try {
    const n = navigator.hardwareConcurrency || 8; const mem = navigator.deviceMemory || 8;
    return n <= 4 || mem <= 4 || window.matchMedia('(pointer: coarse)').matches;
  } catch { return false; }
}
function Rendimiento() {
  const gl = useThree((s) => s.gl);
  const setDpr = useThree((s) => s.setDpr);
  const m = useRef({ t: 0, n: 0, lentos: 0 });
  useFrame((_, dt) => {
    if (dt > 0.25) return; // pestaña que regresa de estar oculta
    const r = m.current; r.t += dt; r.n += 1;
    if (r.t < 1) return;
    const fps = r.n / r.t; r.t = 0; r.n = 0;
    r.lentos = fps < 42 ? r.lentos + 1 : 0;
    if (r.lentos >= 2) {
      r.lentos = 0;
      const actual = gl.getPixelRatio();
      if (actual > 0.8) setDpr(Math.max(0.75, Math.round((actual - 0.25) * 100) / 100));
    }
  });
  return null;
}

// ── el ambiente ─────────────────────────────────────────────────────────────
function Ambiente() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.55;
    scene.fog = new THREE.Fog('#151413', 2.2, 6.5);
    return () => { scene.environment = null; scene.fog = null; env.dispose(); pmrem.dispose(); };
  }, [gl, scene]);
  return null;
}

function Camara({ prog }) {
  const { camera, size } = useThree();
  const pos = useMemo(() => new THREE.Vector3(), []);
  const tgt = useMemo(() => new THREE.Vector3(), []);
  const puntero = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const mover = (ev) => { puntero.current.x = (ev.clientX / window.innerWidth) * 2 - 1; puntero.current.y = (ev.clientY / window.innerHeight) * 2 - 1; };
    window.addEventListener('pointermove', mover, { passive: true });
    return () => window.removeEventListener('pointermove', mover);
  }, []);
  useFrame(() => {
    const alto = size.width / size.height < 0.85;
    camaraEn(alto ? CAM.alto : CAM.ancho, prog.current.q, pos, tgt);
    // un poco de paralaje con el cursor (menos en los acercamientos)
    const cerca = pos.distanceTo(tgt);
    pos.x += puntero.current.x * 0.035 * cerca; pos.y -= puntero.current.y * 0.02 * cerca;
    camera.position.copy(pos);
    camera.lookAt(tgt);
    const fov = alto ? 38 : 30;
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
  });
  return null;
}

function Escena({ prog, termo, nombre, modesto, variante }) {
  const base = useRef(0.15);
  const alBase = useMemo(() => (y) => { base.current = y; }, []);
  return (
    <>
      <Ambiente />
      <Camara prog={prog} />
      <Rendimiento />
      <ambientLight intensity={0.2} />
      <spotLight position={[-1.6, 2.4, 2.2]} angle={0.55} penumbra={0.8} intensity={14} color="#FFE7C2" />
      <directionalLight position={[2.5, 1.2, -0.6]} intensity={0.8} color="#9FD3CB" />
      <pointLight position={[0.0, 0.5, 1.2]} intensity={0.6} distance={2.2} color="#FFD9A0" />
      <Fondo variante={variante} />
      <Maquina prog={prog} alBase={alBase} />
      <Termo prog={prog} termo={termo} nombre={nombre} base={base} />
      <Granos prog={prog} cuantos={modesto ? 34 : 70} />
    </>
  );
}

function soportaWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

export default function Historia3D({ prog, termo, nombre, alCargar }) {
  const ok = useMemo(() => soportaWebGL(), []);
  const modesto = useMemo(() => equipoModesto(), []);
  const variante = useMemo(() => fondoDeUrl(), []);
  if (!ok) return null;
  return (
    <div className="bh-lienzo" aria-hidden="true">
      <Canvas dpr={[1, modesto ? 1.25 : 1.75]} camera={{ position: [0, 0.6, 3], fov: 30, near: 0.01, far: 20 }}
        gl={{ antialias: !modesto, alpha: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
        onCreated={() => alCargar?.('lienzo')}>
        <Suspense fallback={null}>
          <Escena prog={prog} termo={termo} nombre={nombre} modesto={modesto} variante={variante} />
          <Listo alCargar={alCargar} />
        </Suspense>
      </Canvas>
    </div>
  );
}
function Listo({ alCargar }) {
  useEffect(() => { alCargar?.('modelos'); }, [alCargar]);
  return null;
}
