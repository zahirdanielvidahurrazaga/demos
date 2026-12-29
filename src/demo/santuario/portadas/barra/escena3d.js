// La escena: una palabra gigante, él colgado de la T y la cámara que se aleja. Pasa de SANTUARIO a ELITE sin que suelte la barra: en las dos palabras la T cae en el mismo lugar.
import * as THREE from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { ALTO, ATRAS, BARRA, FONDO, LETRAS, RENGLON, acomoda, apila, perfilPiso } from './letras3d';
import { sombraDe, traerPersona, vestir } from './persona3d';
import { etapas, suave, tramo } from './etapas';

const mez = (a, b, t) => a + (b - a) * t; const tope = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const YB = ALTO - BARRA / 2; const V3 = (x, y, z) => new THREE.Vector3(x, y, z); const col = (h) => new THREE.Color(h);
export const FONDOS = { s: '#8f1014', e: '#e4ddd0' };

// Cada mundo: rampa del piso (sombra, medio, luz), luces y materiales.
const MUNDO = {
  s: { rampa: ['#1d0305', '#8d0d12', '#d01a1c'], llave: ['#fffaf5', 4.1], contra: ['#ff4636', 3.6], cielo: ['#94282b', '#5a0a0d', 1.05], letra: '#0a090a', brillo: [1, 0.24], piel: '#c9c6c2', tela: '#252327' },
  e: { rampa: ['#8f8676', '#d3cabb', '#f3eee4'], llave: ['#fff3df', 2.9], contra: ['#e9f1fa', 1.2], cielo: ['#e9e8e6', '#cfc3b0', 1.55], letra: '#3a4e61', brillo: [0.55, 0.4], piel: '#cdc5b9', tela: '#1f2c38' },
};

const contorno = (Tipo, c) => new Tipo(c.map(([x, y]) => new THREE.Vector2(x, y)));
function geoLetra(l) {
  const d = LETRAS[l]; const ops = { depth: FONDO - 0.014, bevelEnabled: true, bevelThickness: 0.007, bevelSize: 0.007, bevelOffset: -0.007, bevelSegments: 2 };
  const g = mergeGeometries(d.p.map((p) => { const s = contorno(THREE.Shape, p.c); s.holes = p.h.map((h) => contorno(THREE.Path, h)); const e = new THREE.ExtrudeGeometry(s, ops); e.deleteAttribute('uv'); return toCreasedNormals(e, 0.36); }));
  // las caras van apenas abombadas de arriba abajo, para que el reflejo se deslice como en laca
  const n = g.attributes.normal; const q = g.attributes.position; for (let i = 0; i < n.count; i++) if (Math.abs(n.getZ(i)) > 0.96) { const t = (q.getY(i) / ALTO - 0.42) * 0.62; const m = Math.hypot(t, 1); n.setXYZ(i, 0, t / m, Math.sign(n.getZ(i)) / m); }
  g.translate(-d.w / 2, 0, -FONDO / 2 + 0.007); return g;
}
function geoBarra() {
  const a = LETRAS.T.w; const r = BARRA / 2; const k = 0.006; const tubo = new THREE.CylinderGeometry(r, r, a - 2 * k, 96, 1, true); const pzs = [tubo];
  for (const s of [1, -1]) { const b = new THREE.CylinderGeometry(s > 0 ? r - k : r, s > 0 ? r : r - k, k, 96, 1, true); b.translate(0, s * (a / 2 - k / 2), 0); const t = new THREE.CircleGeometry(r - k, 96); t.rotateX((-s * Math.PI) / 2); t.translate(0, (s * a) / 2, 0); pzs.push(b, t); }
  const g = mergeGeometries(pzs); g.rotateZ(-Math.PI / 2); return g;
}
function geoPiso() {
  const { x0, x1, perfil } = perfilPiso(); const pos = []; const uv = []; const I = []; perfil.forEach(([y, z, t], i) => { pos.push(x0, z, -y, x1, z, -y); uv.push(0, t, 1, t); if (i) { const k = i * 2; I.push(k - 2, k - 1, k + 1, k - 2, k + 1, k); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
/** Cuarto con cajas de luz: solo sirve para los reflejos. */
function entorno(r) {
  const e = new THREE.Scene(); const cuarto = new THREE.Mesh(new THREE.BoxGeometry(20, 12, 20), new THREE.MeshBasicMaterial({ color: '#1c1a1a', side: THREE.BackSide })); e.add(cuarto);
  const caja = (x, y, z, w, h, f) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(f, f, f), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
  caja(-8, 4.5, 6, 3.2, 7, 9); caja(9, 3, 2, 1.2, 8, 7); caja(0, 5.8, 1, 9, 1.4, 6); caja(1, 4.6, 8.5, 16, 2.2, 1.5); caja(-6, 0.5, 9.6, 1.1, 9, 1.6); caja(-9.5, 0, -5, 1, 9, 5);
  const p = new THREE.PMREMGenerator(r); const t = p.fromScene(e, 0.025).texture; p.dispose(); return t;
}

export async function montar(lienzo, { alAvanzar } = {}) {
  const r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' }); r.setClearColor(FONDOS.s, 1); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const ruta = '/santuario/'; const cargar = new THREE.TextureLoader(); let van = 0; const paso = (x) => { van += x; alAvanzar?.(tope(van)); };
  const luzDe = async (n) => { const t = await cargar.loadAsync(`${ruta}luz-${n}.webp`); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; t.generateMipmaps = true; paso(0.1); return t; };
  const [persona, lhs, lhe, lvs, lve] = await Promise.all([traerPersona(`${ruta}dominada.bin`).then((p) => { paso(0.6); return p; }), luzDe('h-s'), luzDe('h-e'), luzDe('v-s'), luzDe('v-e')]);
  const esc = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(30, 1, 0.05, 80); esc.environment = entorno(r);

  // piso y muro: la luz ya viene horneada; el color sale de la rampa de cada mundo
  const uP = { a: { value: lhs }, b: { value: lhe }, k: { value: 0 }, sA: { value: MUNDO.s.rampa.map(col) }, sB: { value: MUNDO.e.rampa.map(col) }, aqui: { value: new THREE.Vector3(0, YB - 1, 0) } };
  const piso = new THREE.Mesh(geoPiso(), new THREE.ShaderMaterial({ side: THREE.DoubleSide,
    uniforms: uP, toneMapped: false,
    vertexShader: 'varying vec2 v; varying vec4 c; varying vec3 m; void main(){ v = uv; m = (modelMatrix * vec4(position, 1.)).xyz; c = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = c; }',
    fragmentShader: `uniform sampler2D a, b; uniform float k; uniform vec3 sA[3], sB[3], aqui; varying vec2 v; varying vec4 c; varying vec3 m;
      float g(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      vec3 r(vec3 s[3], float l){ return l < .5 ? mix(s[0], s[1], smoothstep(0., .5, l)) : mix(s[1], s[2], smoothstep(.5, 1., l)); }
      void main(){ vec2 q = c.xy / c.w; float d = length((m - aqui) * vec3(1., 1., .8)); float kk = smoothstep(0., 1., (k * 13. + k * k * k * 16. - d) / 5.5); vec3 x = mix(r(sA, texture2D(a, v).r), r(sB, texture2D(b, v).r), kk); x *= 1. - dot(q, q) * mix(.2, .05, kk);
        gl_FragColor = linearToOutputTexel(vec4(x, 1.)); gl_FragColor.rgb += (g(gl_FragCoord.xy) - .5) * (1.6 / 255.); }`,
  })); esc.add(piso);

  // letras
  const deLetra = (n) => new THREE.MeshPhysicalMaterial({ color: MUNDO[n].letra, ior: 1.9, envMapIntensity: MUNDO[n].brillo[0], roughness: MUNDO[n].brillo[1] }); const mLetra = deLetra('s'); const mDe = { s: deLetra('s'), e: deLetra('e') }; const geos = {}; const geo = (l) => (geos[l] ??= geoLetra(l));
  const grupos = { s: new THREE.Group(), e: new THREE.Group() }; esc.add(grupos.s, grupos.e);
  const te = new THREE.Group(); te.add(new THREE.Mesh(geo('T'), mLetra)); te.children[0].position.z = -ATRAS; const barra = new THREE.Mesh(geoBarra(), mLetra); barra.position.y = YB; barra.castShadow = true; barra.receiveShadow = true; te.add(barra);
  const codo = new THREE.Mesh(new THREE.BoxGeometry(0.27, BARRA - 0.008, ATRAS + FONDO / 2), mLetra); codo.position.set(0, YB, -(ATRAS + FONDO / 2) / 2); te.add(codo); esc.add(te);
  function palabras(v) {
    for (const [k, p] of [['s', 'SANTUARIO'], ['e', 'ELITE']]) { const g = grupos[k]; g.clear(); const a = v ? apila(p) : acomoda(p); g.userData = a; a.letras.forEach((o) => { if (o.l === 'T') return; const m = new THREE.Mesh(geo(o.l), mDe[k]); m.position.set(o.x + LETRAS[o.l].w / 2, o.y || 0, -ATRAS); m.userData.d = Math.abs(o.x) + Math.abs(o.y || 0) * 0.5; m.userData.y = o.y || 0; g.add(m); }); }
  }
  // él
  const mPiel = vestir(new THREE.MeshStandardMaterial({ color: MUNDO.s.piel, roughness: 0.5, envMapIntensity: 0.55 }), persona.cuerpo, true); const mTela = vestir(new THREE.MeshStandardMaterial({ color: MUNDO.s.tela, roughness: 0.72, side: THREE.DoubleSide, envMapIntensity: 0.7 }), persona.ropa);
  const el = new THREE.Group(); el.position.y = YB; for (const [p, m] of [[persona.cuerpo, mPiel], [persona.ropa, mTela]]) { const o = new THREE.Mesh(p.g, m); o.frustumCulled = false; o.castShadow = true; o.receiveShadow = true; o.customDepthMaterial = sombraDe(p); el.add(o); } esc.add(el);

  // luces
  const llave = new THREE.DirectionalLight('#fff', 3); llave.position.set(-6.4, YB + 5.0, 3.4); llave.target.position.set(0, YB - 1, 0); llave.castShadow = true; llave.shadow.mapSize.set(2048, 2048); Object.assign(llave.shadow.camera, { left: -1.25, right: 1.25, top: 1.45, bottom: -1.45, near: 1, far: 24 }); llave.shadow.bias = -0.0004; llave.shadow.normalBias = 0.006; llave.shadow.radius = 4;
  const contra = new THREE.DirectionalLight('#f66', 3); contra.position.set(5, YB + 1.6, -4.2); contra.target.position.set(0, YB - 1, 0); const cielo = new THREE.HemisphereLight('#a33', '#500', 1); esc.add(llave, llave.target, contra, contra.target, cielo);

  const estado = { W: 1, H: 1, v: false, planos: null };
  function medir(W, H, dpr) {
    const v = W / H < 0.8; estado.W = W; estado.H = H; r.setPixelRatio(dpr); r.setSize(W, H, false); cam.aspect = W / H;
    if (v !== estado.v || !grupos.s.children.length) { estado.v = v; palabras(v); uP.a.value = v ? lvs : lhs; uP.b.value = v ? lve : lhe; piso.position.y = v ? -RENGLON : 0; }
    // tres planos: de cerca, palabra completa y ELITE
    const cabe = (a, y0, y1, aire, altura) => { const f = v ? 26 : 24; const t = Math.tan((f * Math.PI) / 360); const w = (a.x1 - a.x0) * aire; const h = (y1 - y0) * altura; return Math.max(w / (2 * t * cam.aspect), h / (2 * t)); };
    const s = grupos.s.userData; const e = grupos.e.userData; const cx = (a) => (a.x0 + a.x1) / 2; const f = v ? 26 : 24;
    const [s0, s1] = v ? [s.abajo, s.abajo + s.alto] : [0, ALTO]; const [e0, e1] = v ? [e.abajo, e.abajo + e.alto] : [0, ALTO];
    const dS = cabe(s, s0, s1, v ? 1.16 : 1.13, v ? 1.36 : 1.75); const dE = cabe(e, e0, e1, v ? 1.34 : 1.3, v ? 1.5 : 1.85); const cS = V3(cx(s), mez(s0, s1, v ? 0.49 : 0.5), 0); const cE = V3(cx(e), mez(e0, e1, v ? 0.47 : 0.5), 0);
    estado.planos = [
      v ? { mira: V3(-0.02, YB - 0.60, 0), dir: V3(0.5, -0.2, 1).normalize(), d: 3.0, f: 34 } : { mira: V3(-0.36 * Math.min(1.25, cam.aspect / 1.7), YB - 0.40, 0), dir: V3(0.62, -0.24, 1).normalize(), d: 2.75, f: 32 },
      { mira: cS, dir: V3(0, 0.035, 1).normalize(), d: dS, f }, { mira: cE, dir: V3(0, 0.035, 1).normalize(), d: dE, f }];
  }
  const cA = new THREE.Color(); const cB = new THREE.Color(); const mc = (o, a, b, t) => o.copy(cA.set(a)).lerp(cB.set(b), t); const mira = new THREE.Vector3(); const dir = new THREE.Vector3(); const ojo = { x: 0, y: 0 };
  /** Dibuja: `p` avance 0..1, `t` segundos, `cursor` {x,y} de -1 a 1. */
  function pinta(p, t, cursor) {
    const { lejos, q, k } = etapas(p); const [a, b, c] = estado.planos;
    const u = persona.ponle(t);
    // cámara: la distancia crece parejo a la vista (en proporción), y el centro se mueve conforme se aleja
    const d1 = a.d * (b.d / a.d) ** lejos; const w1 = tope((d1 - a.d) / (b.d - a.d)); const w = mez(lejos, w1, 0.7); mira.lerpVectors(a.mira, b.mira, w); dir.lerpVectors(a.dir, b.dir, suave(tope(lejos * 1.12))); let d = d1; let f = mez(a.f, b.f, lejos); if (k > 0) { mira.lerp(c.mira, k); d = mez(d1, c.d, k); f = mez(f, c.f, k); }
    ojo.x += ((cursor?.x || 0) - ojo.x) * 0.06; ojo.y += ((cursor?.y || 0) - ojo.y) * 0.06; const cerca = 1 - lejos; mira.y += (u - 0.42) * 0.17 * cerca;
    dir.normalize(); const g = mez(0.16, 0.045, lejos); dir.applyAxisAngle(THREE.Object3D.DEFAULT_UP, ojo.x * g + Math.sin(t * 0.23) * 0.035 * cerca); dir.y += -ojo.y * g * 0.5; dir.normalize();
    cam.position.copy(mira).addScaledVector(dir, d); cam.fov = f; cam.near = Math.max(0.05, d * 0.05); cam.updateProjectionMatrix(); cam.lookAt(mira);
    // letras: giran como persianas; unas se van y otras llegan, de la T hacia las orillas
    for (const n of ['s', 'e']) for (const m of grupos[n].children) { const re = Math.min(0.42, m.userData.d * 0.07); const z = suave(tramo(q, re, re + 0.5)); const x = n === 's' ? z * 2 : (z - 0.5) * 2; const ve = n === 's' ? x < 1 : x > 0; m.visible = ve; if (!ve) continue;
      if (n === 'e') { m.rotation.y = ((x - 1) * Math.PI) / 2; continue; } const ab = suave(tramo(lejos, 0.05 + re * 0.9, 0.42 + re * 0.9)); const canto = Math.atan2(cam.position.x - m.position.x, cam.position.z - m.position.z) + Math.PI / 2; m.rotation.y = canto * (1 - ab) + (x * Math.PI) / 2; 
      // en compu las lejanas suben del piso; en celular los otros renglones entran desde fuera
      const falta = 1 - suave(tramo(lejos, 0.03, estado.v ? 0.5 : 0.36)); m.position.y = m.userData.y + (estado.v ? Math.sign(m.userData.y) * 3.4 : m.userData.d > 1.2 ? -ALTO - 0.05 : 0) * falta; }
    const S = MUNDO.s; const E = MUNDO.e; uP.k.value = k;
    mc(llave.color, S.llave[0], E.llave[0], k); llave.intensity = mez(S.llave[1], E.llave[1], k); mc(contra.color, S.contra[0], E.contra[0], k); contra.intensity = mez(S.contra[1], E.contra[1], k); mc(cielo.color, S.cielo[0], E.cielo[0], k); mc(cielo.groundColor, S.cielo[1], E.cielo[1], k); cielo.intensity = mez(S.cielo[2], E.cielo[2], k);
    mc(mLetra.color, S.letra, E.letra, k); mLetra.envMapIntensity = mez(S.brillo[0], E.brillo[0], k); mLetra.roughness = mez(S.brillo[1], E.brillo[1], k); mc(mPiel.color, S.piel, E.piel, k); mc(mTela.color, S.tela, E.tela, k);
    r.render(esc, cam); return u;
  }
  const soltar = () => { esc.traverse((o) => { o.geometry?.dispose?.(); o.material?.dispose?.(); }); r.dispose(); };
  return { medir, pinta, soltar, T: persona.T, r, esc };
}
