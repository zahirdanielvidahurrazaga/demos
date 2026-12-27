import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { termoDe } from './datos';
import { LARRY_OJOS, LARRY_TRAZOS } from './marca';
import { CLUB_EN, LETRERO, LETRERO_CLUB } from './logo';
import { AJUSTE, ARCHIVOS, armarEtiqueta, equipoModesto, pintarEtiqueta, prepararTermo, soportaWebGL } from './termo3d';

// ─────────────────────────────────────────────────────────────────────────────
// LA HISTORIA EN 3D (2-dic-2026, v2 del sitio). Una sola toma que avanza con el
// scroll: la cafetera de barra (Sanremo F18, modelo real de
// Sketchfab, CC BY hakangztk; desde el 11-dic, antes Sanremo Opera) → el
// espresso cae… en tu termo → el termo sale al frente y es tuyo (sus 3 modelos
// reales: vaso reusable, termo de acero y 40 oz con asa) → acompaña al resto.
//
// `prog.current.q` = posición en la historia (0 = portada … 7 = tu club), la
// escribe Sitio.jsx ya suavizada. Unidades = las del modelo de la cafetera
// (metros; la charola queda a 0.079 y la boquilla del grupo central a 0.2265).
// La F18 se prepara con `scripts/barista/cafetera-f18.mjs` (centrada, a metros, sin
// logo de Sanremo, panel claro en mostaza, charola 7 cm más abajo para que quepa el
// vaso y SIN sus dos rejillas perforadas, que pesaban 64k triángulos: aquí son placas).
// ─────────────────────────────────────────────────────────────────────────────


const MOSTAZA = new THREE.Color('#EDB23B');

const BOQUILLA = { x: 0.006, y: 0.2265, z: 0.39 }; // la F18 tiene una sola boquilla: dos chorros juntitos
// el pico doble de acero bajo la boquilla (12-dic-2026: Zahir pidió mejorar "de donde sale el café";
// antes los chorros salían de la base plana del portafiltro). Los chorros nacen en sus puntas.
const PICO = { cuerpo: 0.006, largo: 0.0085, abre: 0.32, sep: 0.0038 };
const GRUPOS_X = [-0.3788, 0.0052, 0.3895]; // centro de cada portafiltro (medido en el GLB); el café sale del de en medio
const PUNTA = {
  x: PICO.sep + Math.sin(PICO.abre) * PICO.largo,
  y: BOQUILLA.y - PICO.cuerpo - Math.cos(PICO.abre) * PICO.largo,
};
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
    { q: 2.05, pos: [0.42, 0.33, 1.12], tgt: [-0.06, 0.18, 0.39] },
    { q: 2.35, pos: [0.15, 0.265, 0.8], tgt: [-0.045, 0.145, 0.39] },
    { q: 2.85, pos: [0.08, 0.33, 0.66], tgt: [-0.03, 0.165, 0.39] },
    { q: 2.93, pos: [0.08, 0.33, 0.66], tgt: [-0.03, 0.165, 0.39] },
    { q: 3.12, pos: [0.1, 0.23, 1.15], tgt: [-0.03, 0.1, 0.56] },
    { q: 3.45, pos: [-0.10, 0.095, 1.29], tgt: [-0.10, 0.064, 0.84] },
    { q: 3.95, pos: [-0.10, 0.095, 1.29], tgt: [-0.10, 0.064, 0.84] },
    { q: 4.45, pos: [0.33, 0.11, 1.26], tgt: [0.18, 0.064, 0.84] }, // el vaso más a la izquierda: no se encima con el texto del club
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
    { q: 2.05, pos: [0.4, 0.38, 1.4], tgt: [0, 0.13, 0.39] },
    { q: 2.35, pos: [0.14, 0.26, 1], tgt: [0, 0.09, 0.39] },
    { q: 2.85, pos: [0.24, 0.38, 0.86], tgt: [0.02, 0.11, 0.39] },
    { q: 2.93, pos: [0.24, 0.38, 0.86], tgt: [0.02, 0.11, 0.39] },
    { q: 3.12, pos: [0.1, 0.21, 1.4], tgt: [0, 0.01, 0.66] },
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

// medidas en metros, ya con la charola bajada (ver scripts/barista/cafetera-f18.mjs)
const REJILLAS = [
  { x: [-0.643, 0.781], y: 0.0788, z: [0.337, 0.591] }, // la charola
  { x: [-0.584, 0.728], y: 0.673, z: [-0.132, 0.343] }, // la calientatazas de arriba
];
function Maquina({ prog, alBase }) {
  const gltf = useLoader(GLTFLoader, ARCHIVOS.maquina);
  const brillo = useMemo(() => ({ value: 0.4 }), []);
  const { escena, mats } = useMemo(() => {
    const s = gltf.scene; const m = new Map();
    // las dos rejillas perforadas (en el GLB se quitaron por pesadas): placas con textura
    const perf = textura(256, 256, pintarPerforado);
    perf.wrapS = perf.wrapT = THREE.RepeatWrapping;
    REJILLAS.forEach(({ x, y, z }) => {
      const t = perf.clone(); t.needsUpdate = true; t.repeat.set((x[1] - x[0]) / 0.16, (z[1] - z[0]) / 0.16);
      const placa = new THREE.Mesh(new THREE.BoxGeometry(x[1] - x[0], 0.004, z[1] - z[0]), new THREE.MeshStandardMaterial({ map: t, metalness: 0.85, roughness: 0.32 }));
      placa.position.set((x[0] + x[1]) / 2, y - 0.002, (z[0] + z[1]) / 2);
      s.add(placa);
    });
    // al bajar la charola quedó un hueco bajo los grupos: el cuerpo negro de la F18 lo tapa
    const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.235, 0.02), new THREE.MeshStandardMaterial({ color: '#141414', metalness: 0.5, roughness: 0.55 }));
    cuerpo.position.set(0.07, 0.1175, 0.3);
    s.add(cuerpo);
    s.traverse((o) => { if (o.isMesh) { o.material.side = THREE.FrontSide; teñirRojos(o.material, brillo); m.set(o.material, o.material.color.clone()); } });
    return { escena: s, mats: m };
  }, [gltf, brillo]);
  const fondo = useRef(-1);
  const sombra = useMemo(() => texturaSombra(), []);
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
  return (
    <>
      <primitive object={escena} />
      <mesh rotation-x={-Math.PI / 2} position={[0.07, 0.001, 0.2]} renderOrder={1}>
        <planeGeometry args={[2.1, 1.25]} />
        <meshBasicMaterial map={sombra} transparent depthWrite={false} opacity={0.7} />
      </mesh>
    </>
  );
}

// ── los termos ──────────────────────────────────────────────────────────────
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
    Object.entries(preps).forEach(([modelo, prep]) => { r[modelo] = armarEtiqueta(prep, modelo); });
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
  const geoChorro = useMemo(() => { const g = new THREE.CylinderGeometry(0.0019, 0.0014, 1, 12, 1, true); g.translate(0, -0.5, 0); return g; }, []);
  const geoPico = useMemo(() => {
    const p = [[0, 0], [0.0135, 0], [0.0128, -0.0015], [0.0085, -PICO.cuerpo + 0.001], [0.0075, -PICO.cuerpo], [0, -PICO.cuerpo]]
      .map(([a, b]) => new THREE.Vector2(a, b));
    return new THREE.LatheGeometry(p, 32);
  }, []);
  const geoBoca = useMemo(() => { const g = new THREE.CylinderGeometry(0.0026, 0.0021, PICO.largo, 16); g.translate(0, -PICO.largo / 2, 0); return g; }, []);
  const gotas = useRef([]);
  const salpica = useRef([]);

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
    const t = st.clock.elapsedTime;
    chorros.current.forEach((c, i) => {
      if (!c) return;
      c.visible = flujo > 0.01;
      const lado = i === 0 ? -1 : 1;
      const grueso = (0.35 + 0.65 * flujo) * (1 + 0.07 * Math.sin(t * 21 + i * 2.1)); // el chorro "respira"
      c.position.set(GRUPOS_X[1] + PUNTA.x * lado, PUNTA.y, BOQUILLA.z);
      c.scale.set(grueso, Math.max(0.001, PUNTA.y - yLiquido), grueso);
      c.rotation.z = lado * (0.012 + 0.03 * (1 - flujo)) + Math.sin(t * 7 + i) * 0.004;
    });
    // donde el chorro pega en la crema: un aro que late
    salpica.current.forEach((m, i) => {
      if (!m) return;
      m.visible = flujo > 0.05 && q > 2.31 && enBarra;
      const lado = i === 0 ? -1 : 1;
      const k = 0.8 + 0.25 * Math.sin(t * 17 + i * 1.7);
      m.position.set(GRUPOS_X[1] + PUNTA.x * lado, yLiquido + 0.0008, BOQUILLA.z);
      m.scale.setScalar(k * (0.5 + 0.5 * flujo));
    });
    // al cortar: caen las últimas gotas de cada punta
    const goteo = q > 2.79 && q < 2.9 && enBarra;
    gotas.current.forEach((m, i) => {
      if (!m) return;
      const lado = i === 0 ? -1 : 1;
      const f = ((t * 0.85 + i * 0.47) % 1);
      const cae = f < 0.55 ? 0 : (f - 0.55) / 0.45; // cuelga, se alarga y cae
      m.visible = goteo && cae < 0.8; // se esconde antes de tocar la crema (si no, queda una bolita encima)
      const caida = cae * cae * (PUNTA.y - yLiquido);
      m.position.set(GRUPOS_X[1] + PUNTA.x * lado, PUNTA.y - 0.0015 - caida, BOQUILLA.z);
      const estira = f < 0.55 ? 0.6 + f * 0.9 : 1.1;
      m.scale.set(1, estira, 1);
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
      {/* el pico doble de acero, en los tres grupos */}
      {GRUPOS_X.map((gx) => (
      <group key={gx} position={[gx, BOQUILLA.y, BOQUILLA.z]}>
        <mesh geometry={geoPico}><meshStandardMaterial color="#D6D9DC" metalness={1} roughness={0.16} side={THREE.DoubleSide} /></mesh>
        {[-1, 1].map((lado) => (
          <mesh key={lado} geometry={geoBoca} position={[PICO.sep * lado, -PICO.cuerpo + 0.0004, 0]} rotation-z={lado * PICO.abre}>
            <meshStandardMaterial color="#C9CCD0" metalness={1} roughness={0.2} />
          </mesh>
        ))}
      </group>
      ))}
      {[0, 1].map((i) => (
        <mesh key={i} ref={(m) => { chorros.current[i] = m; }} geometry={geoChorro} visible={false}>
          <meshPhysicalMaterial map={texChorro} roughness={0.08} clearcoat={1} emissive="#2a1306" emissiveIntensity={0.45} transparent opacity={0.94} />
        </mesh>
      ))}
      {[0, 1].map((i) => (
        <mesh key={`s${i}`} ref={(m) => { salpica.current[i] = m; }} rotation-x={-Math.PI / 2} visible={false}>
          <ringGeometry args={[0.0022, 0.0055, 24]} />
          <meshBasicMaterial color="#E9C9A0" transparent opacity={0.55} depthWrite={false} />
        </mesh>
      ))}
      {[0, 1].map((i) => (
        <mesh key={`g${i}`} ref={(m) => { gotas.current[i] = m; }} visible={false}>
          <sphereGeometry args={[0.0019, 12, 10]} />
          <meshPhysicalMaterial color="#5A2E12" roughness={0.05} clearcoat={1} />
        </mesh>
      ))}
    </>
  );
}

// ── azar con semilla (texturas siempre iguales) ────────────────────────────
function azar(semilla) { // mulberry32
  let a = semilla >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// ── el fondo: LA BARRA de la cafetería ──────────────────────────────────────
// 11-dic-2026 (antes: pared lisa + neón de Larry, que a Zahir no le encantó y se
// sentía apagado). Todo hecho en código, no pesa: cubierta de madera clara, pared
// de AZULEJO NEGRO BRILLANTE en vertical con el letrero BARISTA en letras blancas
// (así es su local de verdad: su post fijado de Instagram), UNA repisa con sus
// 3 termos y tazas, molino junto a la cafetera y dos lámparas. Zahir lo sintió
// saturado con más cosas (pizarrón, Larry pintado, bolsas, planta, tazas arriba
// de la cafetera) y pidió NADA que parezca neón (ni halos ni brillos).
const PARED = { z: -1.05, ancho: 8, alto: 3.2 };
const LETRERO_EN = { x: 0.07, y: 1.07, ancho: 1.0 };
const REPISAS = { x0: 1.25, x1: 2.45, ys: [0.86], fondo: 0.24, grueso: 0.035 };
const MOLINO = { x: -1.08, z: 0.12 };
const LAMPARAS = [{ x: -0.95, z: -0.4 }, { x: 1.15, z: -0.4 }];
const LAMPARA_Y = 1.5; // dónde termina la pantalla de la lámpara
const CREMA = '#F7F2E8';
const NEGRO_BARRA = '#1A1716';

function textura(w, h, pintar, repetir) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  pintar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repetir) { t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; t.repeat.set(repetir[0], repetir[1]); }
  return t;
}
// tablas con veta
function pintarMadera(ctx, W, H, base, tablas, semilla) {
  const r = azar(semilla); const paso = H / tablas;
  for (let i = 0; i < tablas; i++) {
    const v = 0.86 + r() * 0.24;
    ctx.fillStyle = `rgb(${base.map((x) => Math.round(x * v)).join(',')})`;
    ctx.fillRect(0, i * paso, W, paso);
    for (let j = 0; j < 40; j++) {
      const off = r() * paso; const amp = 1 + r() * 5; const fr = 0.003 + r() * 0.01; const fase = r() * 6;
      ctx.strokeStyle = r() < 0.6 ? `rgba(70,40,20,${0.06 + r() * 0.08})` : `rgba(255,226,180,${0.05 + r() * 0.06})`;
      ctx.lineWidth = 0.6 + r() * 1.8;
      ctx.beginPath();
      for (let s = 0; s <= W; s += 8) {
        const d = i * paso + off + Math.sin(s * fr + fase) * amp + Math.sin(s * fr * 3.1 + fase) * amp * 0.3;
        if (s === 0) ctx.moveTo(s, d); else ctx.lineTo(s, d);
      }
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(40,22,10,.35)'; ctx.fillRect(0, i * paso, W, 2);
  }
}
// azulejo negro brillante en vertical, a hueso (como su local): 12 × 3 piezas de
// 7.5 × 30 cm = 0.9 × 0.9 m por textura; cada pieza es un poco distinta (hecho a mano)
const AZULEJO = { cols: 12, filas: 3, junta: 3 };
function pintarAzulejo(ctx, W, H) {
  const r = azar(9); const { cols, filas, junta: j } = AZULEJO; const tw = W / cols; const th = H / filas;
  ctx.fillStyle = '#3A3836'; ctx.fillRect(0, 0, W, H); // la junta, gris oscuro
  for (let f = 0; f < filas; f++) {
    for (let c = 0; c < cols; c++) {
      const x = c * tw; const y = f * th; const v = 10 + Math.round(r() * 9);
      const g = ctx.createLinearGradient(x, 0, x + tw, 0);
      g.addColorStop(0, `rgb(${v + 9},${v + 8},${v + 8})`); g.addColorStop(0.5, `rgb(${v},${v},${v})`); g.addColorStop(1, `rgb(${v + 5},${v + 4},${v + 4})`);
      ctx.fillStyle = g; ctx.fillRect(x + j, y + j, tw - j * 2, th - j * 2);
    }
  }
}
// relieve del azulejo: la orilla de cada pieza baja y la cara ondula un poco
function pintarRelieve(ctx, W, H) {
  const r = azar(21); const { cols, filas, junta: j } = AZULEJO; const tw = W / cols; const th = H / filas;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  for (let f = 0; f < filas; f++) {
    for (let c = 0; c < cols; c++) {
      const x = c * tw + j; const y = f * th + j; const w = tw - j * 2; const h = th - j * 2;
      ctx.fillStyle = '#9A9A9A'; ctx.fillRect(x, y, w, h);
      for (let k = 0; k < 5; k++) { // ondas suaves
        const yy = y + r() * h; const g = ctx.createLinearGradient(0, yy - 30, 0, yy + 30);
        g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, `rgba(255,255,255,${0.12 + r() * 0.18})`); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g; ctx.fillRect(x, yy - 30, w, 60);
      }
      const b = ctx.createLinearGradient(x, 0, x + w, 0); // orilla redondeada
      b.addColorStop(0, 'rgba(0,0,0,.55)'); b.addColorStop(0.12, 'rgba(0,0,0,0)'); b.addColorStop(0.88, 'rgba(0,0,0,0)'); b.addColorStop(1, 'rgba(0,0,0,.55)');
      ctx.fillStyle = b; ctx.fillRect(x, y, w, h);
    }
  }
}
// rejilla perforada de acero (la de la charola y la de arriba de la cafetera)
function pintarPerforado(ctx, W, H) {
  ctx.fillStyle = '#9EA2A6'; ctx.fillRect(0, 0, W, H);
  const n = 16; const p = W / n;
  for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) {
    const x = (i + 0.5) * p + (k % 2 ? p / 2 : 0); const y = (k + 0.5) * p;
    ctx.fillStyle = '#16181A'; ctx.beginPath(); ctx.arc(x % W, y, p * 0.27, 0, Math.PI * 2); ctx.fill();
  }
}
// el letrero: letras BLANCAS sobre el azulejo negro, como en su local (sin halo: nada que parezca neón)
function pintarLetrero(ctx, W) {
  const pad = 70; const k = W / (LETRERO.w + pad * 2);
  ctx.scale(k, k); ctx.translate(pad, pad);
  const barista = new Path2D(LETRERO.d); const club = new Path2D(LETRERO_CLUB.d);
  const todo = (estilo) => { ctx.fillStyle = estilo; ctx.fill(barista, 'evenodd'); ctx.save(); ctx.translate(CLUB_EN.x, CLUB_EN.y); ctx.fill(club, 'evenodd'); ctx.restore(); };
  ctx.shadowColor = 'rgba(0,0,0,.9)'; ctx.shadowBlur = 8 * k; ctx.shadowOffsetX = 3 * k; ctx.shadowOffsetY = 5 * k;
  todo('rgba(0,0,0,.6)'); // sombra: la letra está separada de la pared
  ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0;
  ctx.fillStyle = '#F4F1EA'; ctx.fill(barista, 'evenodd');
  ctx.save(); ctx.translate(CLUB_EN.x, CLUB_EN.y); ctx.fillStyle = '#EDB23B'; ctx.fill(club, 'evenodd'); ctx.restore();
}
function altoLetrero(W) { const pad = 70; return Math.round(W * (CLUB_EN.y + LETRERO_CLUB.h + pad * 2) / (LETRERO.w + pad * 2)); }
// una taza (perfil girado): para las pilas de la repisa y las de arriba de la cafetera
function geometriaTaza(r = 0.042, alto = 0.075) {
  const p = [[0, 0], [r * 0.62, 0], [r * 0.7, 0.006], [r * 0.95, alto * 0.75], [r, alto], [r * 0.93, alto], [r * 0.88, alto * 0.75], [r * 0.6, 0.012], [0, 0.012]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.LatheGeometry(p, 28); g.computeVertexNormals(); return g;
}

// sus 3 termos en exhibición (los mismos modelos de la historia, a escala de repisa)
function TermosRepisa({ y }) {
  const gltfVaso = useLoader(GLTFLoader, ARCHIVOS.vaso);
  const gltfTermo = useLoader(GLTFLoader, ARCHIVOS.termo);
  const gltfJarra = useLoader(GLTFLoader, ARCHIVOS.jarra);
  const piezas = useMemo(() => {
    const armar = (gltf, modelo, colores, alto) => {
      const aj = AJUSTE[modelo];
      const raiz = gltf.scene.clone(true);
      raiz.traverse((o) => {
        if (!o.isMesh) return;
        const n = o.material?.name || '';
        if (aj.ocultar && aj.ocultar.test(n)) { o.visible = false; return; }
        o.material = o.material.clone();
        if (aj.cuerpo.test(n)) { o.material.color.set(colores.cuerpo); o.material.map = null; o.material.roughness = 0.4; o.material.metalness = 0; }
        else if (aj.tapa && aj.tapa.test(n) && modelo !== 'jarra') { o.material.color.set(colores.tapa); o.material.map = null; }
      });
      raiz.updateMatrixWorld(true);
      const caja = new THREE.Box3().setFromObject(raiz); const c = caja.getCenter(new THREE.Vector3());
      const k = alto / (caja.max.y - caja.min.y);
      raiz.position.set(-c.x, -caja.min.y, -c.z);
      const g = new THREE.Group(); g.scale.setScalar(k); g.add(raiz);
      return g;
    };
    return [
      { obj: armar(gltfJarra, 'jarra', termoDe('jarra-negro'), 0.25), x: 1.42, rot: -0.5 },
      { obj: armar(gltfTermo, 'termo', { ...termoDe('termo-marino'), cuerpo: '#2A9CA6' }, 0.2), x: 1.6, rot: 0.2 }, // el turquesa de su post fijado
      { obj: armar(gltfVaso, 'vaso', termoDe('vaso-blanco'), 0.17), x: 1.78, rot: 0 },
    ];
  }, [gltfVaso, gltfTermo, gltfJarra]);
  return piezas.map((p, i) => <primitive key={i} object={p.obj} position={[p.x, y, PARED.z + 0.12]} rotation-y={p.rot} />);
}

function Molino() {
  return (
    <group position={[MOLINO.x, 0, MOLINO.z]}>
      <mesh position={[0, 0.02, 0]}><boxGeometry args={[0.2, 0.04, 0.24]} /><meshStandardMaterial color={NEGRO_BARRA} roughness={0.5} metalness={0.4} /></mesh>
      <mesh position={[0, 0.2, -0.02]}><boxGeometry args={[0.15, 0.32, 0.17]} /><meshStandardMaterial color="#222020" roughness={0.45} metalness={0.5} /></mesh>
      <mesh position={[0, 0.2, 0.065]}><boxGeometry args={[0.09, 0.08, 0.02]} /><meshStandardMaterial color="#EDB23B" roughness={0.4} /></mesh>
      <mesh position={[0, 0.14, 0.09]}><boxGeometry args={[0.05, 0.035, 0.05]} /><meshStandardMaterial color="#B9BDC1" roughness={0.25} metalness={0.9} /></mesh>
      <mesh position={[0, 0.43, -0.02]}><cylinderGeometry args={[0.06, 0.03, 0.12, 24]} /><meshStandardMaterial color="#3B2414" roughness={0.6} /></mesh>
      <mesh position={[0, 0.46, -0.02]}><cylinderGeometry args={[0.085, 0.035, 0.2, 28, 1, true]} /><meshPhysicalMaterial color="#ffffff" roughness={0.05} transparent opacity={0.22} side={THREE.DoubleSide} depthWrite={false} /></mesh>
      <mesh position={[0, 0.565, -0.02]}><cylinderGeometry args={[0.088, 0.088, 0.018, 28]} /><meshStandardMaterial color={NEGRO_BARRA} roughness={0.5} /></mesh>
    </group>
  );
}

function Lampara({ x, z }) {
  const domo = useMemo(() => {
    const p = [[0.02, 0.2], [0.03, 0.17], [0.09, 0.1], [0.15, 0.02], [0.16, 0]].map(([a, b]) => new THREE.Vector2(a, b));
    return new THREE.LatheGeometry(p, 32);
  }, []);
  return (
    <group position={[x, LAMPARA_Y, z]}>
      <mesh position={[0, (PARED.alto - LAMPARA_Y) / 2 + 0.2, 0]}><cylinderGeometry args={[0.004, 0.004, PARED.alto - LAMPARA_Y, 6]} /><meshBasicMaterial color="#111" /></mesh>
      <mesh geometry={domo}><meshStandardMaterial color="#1E1C1B" roughness={0.4} metalness={0.6} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0.03, 0]}><sphereGeometry args={[0.045, 16, 12]} /><meshBasicMaterial color="#FFE3B0" toneMapped={false} /></mesh>
      <pointLight position={[0, -0.05, 0]} color="#FFC27A" intensity={3.4} distance={3.4} decay={2} />
    </group>
  );
}

function Fondo() {
  const tex = useMemo(() => {
    const t = {
      barra: textura(1024, 1024, (ctx, W, H) => pintarMadera(ctx, W, H, [168, 118, 72], 8, 5), [3, 5]),
      azulejo: textura(1024, 1024, pintarAzulejo, [PARED.ancho / 0.9, PARED.alto / 0.9]),
      relieve: textura(1024, 1024, pintarRelieve, [PARED.ancho / 0.9, PARED.alto / 0.9]),
      letrero: textura(2048, altoLetrero(2048), pintarLetrero),
    };
    return t;
  }, []);
  useEffect(() => () => Object.values(tex).forEach((t) => t.dispose()), [tex]);
  const taza = useMemo(() => geometriaTaza(), []);
  const fondoZ = 4.0; // la barra llega hasta atrás de la cámara (en celular se ve más piso)
  const zRepisa = PARED.z + REPISAS.fondo / 2;
  const anchoRepisa = REPISAS.x1 - REPISAS.x0;
  const xRepisa = (REPISAS.x0 + REPISAS.x1) / 2;
  const sobre = (i) => REPISAS.ys[i] + REPISAS.grueso / 2;
  const altoLet = LETRERO_EN.ancho * (altoLetrero(2048) / 2048);
  return (
    <group>
      {/* la cubierta de la barra */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.001, (PARED.z + fondoZ) / 2]}>
        <planeGeometry args={[PARED.ancho, fondoZ - PARED.z]} />
        <meshPhysicalMaterial map={tex.barra} roughness={0.36} clearcoat={0.6} clearcoatRoughness={0.25} />
      </mesh>
      {/* pared: azulejo negro brillante de piso a techo (refleja las lámparas) */}
      <mesh position={[0, PARED.alto / 2, PARED.z]}>
        <planeGeometry args={[PARED.ancho, PARED.alto]} />
        <meshPhysicalMaterial map={tex.azulejo} bumpMap={tex.relieve} bumpScale={1.2} roughness={0.16} clearcoat={1} clearcoatRoughness={0.08} envMapIntensity={1.4} />
      </mesh>

      {/* el letrero de lámina */}
      <mesh position={[LETRERO_EN.x, LETRERO_EN.y, PARED.z + 0.02]}>
        <planeGeometry args={[LETRERO_EN.ancho, altoLet]} />
        <meshStandardMaterial map={tex.letrero} emissiveMap={tex.letrero} emissive="#ffffff" emissiveIntensity={0.35} transparent depthWrite={false} roughness={0.7} metalness={0} envMapIntensity={0.3} />
      </mesh>

      {/* repisas de madera con ménsulas negras */}
      {REPISAS.ys.map((y) => (
        <group key={y}>
          <mesh position={[xRepisa, y, zRepisa]}>
            <boxGeometry args={[anchoRepisa, REPISAS.grueso, REPISAS.fondo]} />
            <meshStandardMaterial map={tex.barra} roughness={0.55} />
          </mesh>
          {[REPISAS.x0 + 0.12, REPISAS.x1 - 0.12].map((x) => (
            <mesh key={x} position={[x, y - 0.06, PARED.z + 0.1]}>
              <boxGeometry args={[0.02, 0.1, 0.18]} />
              <meshStandardMaterial color={NEGRO_BARRA} roughness={0.5} metalness={0.5} />
            </mesh>
          ))}
        </group>
      ))}
      {/* la repisa: sus termos y unas tazas */}
      {[[2.05, 3, '#F4EFE6'], [2.2, 2, '#1E6B67']].map(([x, cuantas, color]) => (
        Array.from({ length: cuantas }, (_, i) => (
          <mesh key={`${x}-${i}`} geometry={taza} position={[x, sobre(0) + i * 0.052, zRepisa + 0.01]}>
            <meshStandardMaterial color={color} roughness={0.3} side={THREE.DoubleSide} />
          </mesh>
        ))
      ))}
      <TermosRepisa y={sobre(0)} />
      <Molino />
      {LAMPARAS.map((l) => <Lampara key={l.x} {...l} />)}
    </group>
  );
}

// ── rendimiento: menos calidad en equipos modestos y si los cuadros no alcanzan ─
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
    scene.environmentIntensity = 0.7;
    scene.fog = new THREE.Fog('#1B1816', 4.5, 13);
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

function Escena({ prog, termo, nombre }) {
  const base = useRef(0.15);
  const alBase = useMemo(() => (y) => { base.current = y; }, []);
  return (
    <>
      <Ambiente />
      <Camara prog={prog} />
      <Rendimiento />
      <ambientLight intensity={0.3} />
      <hemisphereLight args={['#FFE9CC', '#3A2A1E', 0.35]} />
      <spotLight position={[-1.6, 2.4, 2.2]} angle={0.55} penumbra={0.8} intensity={14} color="#FFE7C2" />
      <directionalLight position={[2.5, 1.2, -0.6]} intensity={0.8} color="#9FD3CB" />
      <pointLight position={[0.0, 0.5, 1.2]} intensity={0.6} distance={2.2} color="#FFD9A0" />
      <Fondo />
      <Maquina prog={prog} alBase={alBase} />
      <Termo prog={prog} termo={termo} nombre={nombre} base={base} />
    </>
  );
}

export default function Historia3D({ prog, termo, nombre, alCargar }) {
  const ok = useMemo(() => soportaWebGL(), []);
  const modesto = useMemo(() => equipoModesto(), []);
  if (!ok) return null;
  return (
    <div className="bh-lienzo" aria-hidden="true">
      <Canvas dpr={[1, modesto ? 1.25 : 1.75]} camera={{ position: [0, 0.6, 3], fov: 30, near: 0.01, far: 20 }}
        gl={{ antialias: !modesto, alpha: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.12 }}
        onCreated={() => alCargar?.('lienzo')}>
        <Suspense fallback={null}>
          <Escena prog={prog} termo={termo} nombre={nombre} />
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
