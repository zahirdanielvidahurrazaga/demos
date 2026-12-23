// ─────────────────────────────────────────────────────────────────────────────
// C · EL PABELLÓN (concepto tomado de cartier.com/watchesandwonders): Arda
// como un pabellón con UNA SALA POR EXPERIENCIA alrededor de la cámara; atrás,
// siempre, Puebla de noche y la Estrella.
// Salas: 0 entrada · 1 El mirador · 2 Noche de Arte · 3 Noche Neón · 4 Taller · 5 Privada
//
// 22-dic-2026: LAS SALAS YA NO SE ILUMINAN EN VIVO. Se arman y se calculan en
// Blender (scripts/arda/pabellon: gente, muebles, sombras, reflejos) y aquí se
// pinta el resultado (`horneado.js`). En vivo solo queda lo que se mueve o se
// toca: la puerta, el atún, tu bastidor, focos y velas, vapor, la ciudad.
//
// «Explorar» NO cambia de página: `enfocar(i)` lleva la cámara DENTRO de la
// sala (barras de cine). En Arte y Neón quedas frente a TU bastidor y lo
// pintas con el dedo/ratón (`pincel`, `limpiar`, `firmar`); en el mirador,
// tocar la Estrella le cambia el patrón de luces (`siguienteLuz`).
// ─────────────────────────────────────────────────────────────────────────────
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { azar, ciclo, crearCine, lerp, liberar, tramo } from './cine';
import { puntoSuave } from './piezas3d';
import { CALLE, crearMundo } from './mundoPuebla';
import { apagador, firma as suenaFirma, pincelada, puerta as suenaPuerta, pulso, sala as suenaSala } from './sonido';
import { crearRonqueo } from './ronqueo';
import { cargarSala, comunes, textura } from './horneado';
import { crearHojas } from './primerPlano';

const suaveIO = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const rad = THREE.MathUtils.degToRad;

// ── TU BASTIDOR: el lienzo donde pintas (arte: lino con boceto a lápiz · neón: negro con gis).
// El caballete viene horneado con la sala; esto es solo la tela, que toma su luz
// de la misma textura horneada (`colocar`), así la lámpara la baña de verdad.
function bastidor(neon) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 640; const x = c.getContext('2d');
  const base = () => {
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
    x.fillStyle = neon ? '#0C0912' : '#DCD3C4'; x.fillRect(0, 0, 512, 640);
    for (let i = 0; i < 2400; i += 1) { x.fillStyle = neon ? 'rgba(255,255,255,0.025)' : 'rgba(120,100,80,0.05)'; x.fillRect(Math.random() * 512, Math.random() * 640, 2, 1); }
    // boceto: horizonte, la Estrella, la torre (para que no dé miedo la hoja en blanco)
    x.strokeStyle = neon ? 'rgba(255,255,255,0.22)' : 'rgba(60,55,70,0.28)'; x.lineWidth = 1.6;
    x.beginPath(); x.moveTo(0, 470); x.bezierCurveTo(140, 455, 330, 480, 512, 462); x.stroke();
    x.beginPath(); x.arc(230, 250, 130, 0, Math.PI * 2); x.stroke();
    for (let i = 0; i < 24; i += 1) { const a = (i / 24) * Math.PI * 2; x.beginPath(); x.moveTo(230, 250); x.lineTo(230 + Math.cos(a) * 130, 250 + Math.sin(a) * 130); x.stroke(); }
    x.beginPath(); x.moveTo(230, 250); x.lineTo(160, 470); x.moveTo(230, 250); x.lineTo(300, 470); x.stroke();
    x.beginPath(); x.moveTo(380, 470); x.lineTo(380, 150); x.quadraticCurveTo(400, 70, 430, 40); x.quadraticCurveTo(470, 110, 470, 200); x.lineTo(470, 470); x.stroke();
  };
  base();
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const uniforms = { tPinta: { value: tex }, tLuz: { value: null }, uK: { value: 1 }, uTono: { value: 1 }, uE: { value: Array.from({ length: 4 }, () => new THREE.Vector2()) } };
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    uniforms, defines: neon ? { NEON: 1 } : {},
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    // uE = las 4 esquinas de la tela dentro de la textura de luz; 0.5 = el tono de la tela en blanco que se horneó
    fragmentShader: `precision highp float; uniform sampler2D tPinta, tLuz; uniform vec2 uE[4]; uniform float uK, uTono; varying vec2 vUv;
      void main(){ vec3 p = texture2D(tPinta, vUv).rgb; vec2 q = clamp(vUv, 0.02, 0.98); vec2 l = mix(mix(uE[0], uE[1], q.x), mix(uE[3], uE[2], q.x), q.y); vec3 h = texture2D(tLuz, l).rgb; h = h * h * h * 4.0;
      #ifdef NEON
        gl_FragColor = vec4(p * mix(0.5, 1.9, uTono) * max(uK, 0.04), 1.0);
      #else
        gl_FragColor = vec4(p * h * vec3(1.72, 1.95, 2.3) * uK, 1.0);
      #endif
      }`,
  }));
  tela.visible = false;
  let color = neon ? '#39FF88' : '#1E2350'; let tam = 1; let ultimo = null; let pintado = 0;
  const cerdas = Array.from({ length: 11 }, (_, k) => ({ o: (k - 5) * 2.6 + (Math.random() - 0.5), r: 2.6 + Math.random() * 2.2, a: 0.6 + Math.random() * 0.7 }));
  return {
    tela, tex,
    // e = 4 esquinas [x, y, z, u, v] de la tela horneada (abajo-izq, abajo-der, arriba-der, arriba-izq)
    colocar(e, tLuz) {
      const p = e.map((q) => new THREE.Vector3(q[0], q[1], q[2])); const der = p[1].clone().sub(p[0]); const arr = p[3].clone().sub(p[0]); const W = der.length(); const H = arr.length();
      const n = der.clone().cross(arr).normalize(); const m = new THREE.Matrix4().makeBasis(der.normalize(), arr.normalize(), n);
      tela.quaternion.setFromRotationMatrix(m); tela.scale.set(W, H, 1); tela.position.copy(p[0]).add(p[1]).add(p[2]).add(p[3]).multiplyScalar(0.25).addScaledVector(n, 0.002);
      e.forEach((q, i) => uniforms.uE.value[i].set(q[3], q[4])); uniforms.tLuz.value = tLuz; tela.visible = true;
    },
    luz(k, tono) { uniforms.uK.value = k; uniforms.uTono.value = tono; },
    get pintado() { return pintado; },
    pincel(op) { if (op.color) color = op.color; if (op.tam) tam = op.tam; },
    soltar() { ultimo = null; },
    // un brochazo por CERDAS: a lo largo del trazo se estampan puntitos (uno por
    // cerda) con poca opacidad; así no se marcan uniones y se ve como óleo
    pintar(u, v) {
      const px = u * 512; const py = (1 - v) * 640;
      const de = ultimo || { x: px, y: py, nx: 0, ny: 1 };
      const dx = px - de.x; const dy = py - de.y; const l = Math.hypot(dx, dy);
      let nx = de.nx; let ny = de.ny;
      if (l > 0.5) { nx = -dy / l; ny = dx / l; }
      x.globalCompositeOperation = neon ? 'lighter' : 'source-over';
      x.fillStyle = color;
      const pasos = Math.max(1, Math.ceil(l / 2));
      for (let s = 1; s <= pasos; s += 1) {
        const f = s / pasos; const cx = de.x + dx * f; const cy = de.y + dy * f;
        for (let k = 0; k < cerdas.length; k += 1) {
          const c = cerdas[k]; const o = c.o * tam;
          x.globalAlpha = (neon ? 0.16 : 0.32) * c.a;
          x.beginPath(); x.arc(cx + nx * o, cy + ny * o, c.r * tam, 0, Math.PI * 2); x.fill();
        }
      }
      x.globalAlpha = 1; ultimo = { x: px, y: py, nx, ny }; pintado += l; tex.needsUpdate = true;
    },
    limpiar() { base(); pintado = 0; tex.needsUpdate = true; },
    // la obra a la mitad de tamaño, para colgarla en el muro (muro.js)
    foto() { const m = document.createElement('canvas'); m.width = 512; m.height = 640; m.getContext('2d').drawImage(c, 0, 0, 512, 640); return m.toDataURL('image/jpeg', 0.82); },
    firmar(nombre = 'tú') {
      x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
      x.fillStyle = neon ? '#FFFFFF' : '#3A2A22'; x.font = '500 32px Cormorant, Georgia, serif'; x.textAlign = 'right';
      x.fillText(`— ${nombre} · Casa Arda`, 492, 612); tex.needsUpdate = true;
    },
  };
}

// ── RONQUEO DE ATÚN ──────────────────────────────────────────────────────────
// Un aleta azul de ~1.9 m acostado de lado en la tabla, como se presenta antes
// de cortarlo. El cuerpo se arma por secciones (alto y ancho por separado:
// lomo alto, pedúnculo delgado con quillas) y la piel es una textura pintada:
// dorso azul marino tornasol, flanco plateado con las filas de puntos claros,
// opérculo y boca. Aletas: cola en media luna, pectoral larga en hoz, segunda
// dorsal y anal, pínulas amarillas con punta negra.
const LARGO_ATUN = 1.72;
const altoAtun = (u) => { const p = u < 0.34 ? Math.pow(Math.sin((u / 0.34) * Math.PI / 2), 0.62) : Math.pow(Math.cos(((u - 0.34) / 0.66) * Math.PI / 2), 1.25); return 0.205 * p + 0.03 * THREE.MathUtils.smoothstep(u, 0.5, 1); };
const anchoAtun = (u) => altoAtun(u) * (0.7 + 0.9 * THREE.MathUtils.smoothstep(u, 0.88, 1)); // las quillas del pedúnculo

function texAtun() {
  const W = 1024; const H = 512; const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  // alrededor (v): 0 = flanco de este lado · 0.25 = dorso · 0.5 = otro flanco · 0.75 = vientre
  const gr = x.createLinearGradient(0, 0, 0, H);
  [[0, '#A8B3C1'], [0.022, '#8494AC'], [0.045, '#45659A'], [0.07, '#1F3769'], [0.11, '#0E1B39'], [0.39, '#0E1B39'], [0.43, '#1F3769'], [0.455, '#45659A'], [0.478, '#8494AC'], [0.5, '#A8B3C1'], [0.6, '#CDD4DC'], [0.75, '#DCE1E6'], [0.9, '#CDD4DC'], [1, '#B4BECA']].forEach(([o, col]) => gr.addColorStop(o, col));
  x.fillStyle = gr; x.fillRect(0, 0, W, H);
  // franja tornasol azul eléctrico donde el dorso se vuelve flanco
  [[0.05, 0.02], [0.45, 0.02]].forEach(([v, a]) => { const g2 = x.createLinearGradient(0, (v - a) * H, 0, (v + a) * H); g2.addColorStop(0, 'rgba(70,120,200,0)'); g2.addColorStop(0.5, 'rgba(80,140,225,0.6)'); g2.addColorStop(1, 'rgba(70,120,200,0)'); x.fillStyle = g2; x.fillRect(0, (v - a) * H, W, a * 2 * H); });
  const r = azar(311);
  // filas transversales de puntos y rayitas plateadas en la parte baja del flanco
  for (let u = 0.3; u < 0.86; u += 0.021) {
    [[0.52, 0.68], [0.82, 0.98]].forEach(([v0, v1]) => {
      for (let v = v0; v < v1; v += 0.012) { if (r() < 0.25) continue; x.fillStyle = `rgba(236,242,248,${0.25 + r() * 0.35})`; x.beginPath(); x.ellipse((u + (r() - 0.5) * 0.004) * W, v * H, 1.6, r() < 0.4 ? 4 : 1.8, 0, 0, Math.PI * 2); x.fill(); }
    });
  }
  // línea lateral, cabeza más oscura, opérculo y boca
  x.strokeStyle = 'rgba(20,30,50,0.35)'; x.lineWidth = 1.5; [0.04, 0.46].forEach((v) => { x.beginPath(); x.moveTo(0.22 * W, v * H); x.bezierCurveTo(0.45 * W, (v + (v < 0.25 ? 0.02 : -0.02)) * H, 0.7 * W, (v + (v < 0.25 ? 0.05 : -0.05)) * H, 0.95 * W, (v + (v < 0.25 ? 0.01 : -0.01)) * H); x.stroke(); });
  const gc = x.createLinearGradient(0, 0, 0.22 * W, 0); gc.addColorStop(0, 'rgba(10,16,30,0.45)'); gc.addColorStop(1, 'rgba(10,16,30,0)'); x.fillStyle = gc; x.fillRect(0, 0, 0.22 * W, H);
  x.strokeStyle = 'rgba(12,18,34,0.75)'; x.lineWidth = 4;
  [[0, 0.24], [0.26, 0.5], [0.5, 0.74], [0.76, 1]].forEach(([v0, v1]) => { x.beginPath(); x.moveTo(0.175 * W, v0 * H); x.quadraticCurveTo(0.215 * W, ((v0 + v1) / 2) * H, 0.175 * W, v1 * H); x.stroke(); });
  x.strokeStyle = 'rgba(200,210,225,0.35)'; x.lineWidth = 2; [[0, 0.24], [0.76, 1]].forEach(([v0, v1]) => { x.beginPath(); x.moveTo(0.183 * W, v0 * H); x.quadraticCurveTo(0.223 * W, ((v0 + v1) / 2) * H, 0.183 * W, v1 * H); x.stroke(); });
  x.strokeStyle = 'rgba(8,10,18,0.9)'; x.lineWidth = 3; [0.965, 0.535].forEach((v) => { x.beginPath(); x.moveTo(0, v * H); x.lineTo(0.075 * W, (v + (v > 0.75 ? -0.035 : 0.035)) * H); x.stroke(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.flipY = false; return t; // sin voltear: el azul va en el dorso y la plata en la panza
}

// carne de atún: rojo con las vetas de grasa en "W" (miótomos); `grasa` 0 akami → 1 otoro
function texLomo(grasa) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
  const base = new THREE.Color('#7A0F20').lerp(new THREE.Color('#D07C80'), grasa * 0.7);
  x.fillStyle = `#${base.getHexString()}`; x.fillRect(0, 0, 512, 256);
  const r = azar(90 + Math.round(grasa * 10));
  for (let i = -2; i < 26; i += 1) {
    const x0 = i * 22 + r() * 6; x.strokeStyle = `rgba(255,${225 + grasa * 20},${225 + grasa * 20},${0.12 + grasa * 0.45})`; x.lineWidth = 1.5 + grasa * 5;
    x.beginPath(); x.moveTo(x0, 0); x.quadraticCurveTo(x0 + 26, 64, x0, 128); x.quadraticCurveTo(x0 + 26, 192, x0, 256); x.stroke();
  }
  for (let i = 0; i < 400; i += 1) { x.fillStyle = `rgba(40,0,8,${r() * 0.12})`; x.fillRect(r() * 512, r() * 256, 2, 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}

function aletaHoz(pts, mat, grosor = 0.006) {
  const sh = new THREE.Shape(); sh.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i += 1) { const [a, b, ca, cb] = pts[i]; if (ca !== undefined) sh.quadraticCurveTo(ca, cb, a, b); else sh.lineTo(a, b); }
  const geo = new THREE.ExtrudeGeometry(sh, { depth: grosor, bevelEnabled: true, bevelSize: grosor * 0.5, bevelThickness: grosor * 0.5, bevelSegments: 1, curveSegments: 14 });
  geo.translate(0, 0, -grosor / 2); return new THREE.Mesh(geo, mat);
}

function atun() {
  const g = new THREE.Group(); const pez = new THREE.Group(); g.add(pez);
  // cuerpo por secciones: x a lo largo (hocico en -x), y dorso, z flanco
  const NU = 90; const NA = 56; const pos = []; const uv = []; const idx = [];
  for (let i = 0; i <= NU; i += 1) {
    const u = i / NU; const H = altoAtun(u); const Wd = anchoAtun(u); const cy = 0.012 * Math.sin(u * Math.PI) - 0.01 * (1 - u) * (1 - u);
    for (let j = 0; j <= NA; j += 1) {
      const v = j / NA; const a = v * Math.PI * 2; const sa = Math.sin(a);
      pos.push(-LARGO_ATUN / 2 + u * LARGO_ATUN, cy + H * sa * (sa < 0 ? 0.93 : 1), Wd * Math.cos(a) * (1 - 0.08 * Math.abs(sa)));
      uv.push(u, v);
      if (i < NU && j < NA) { const k = i * (NA + 1) + j; idx.push(k, k + NA + 1, k + 1, k + 1, k + NA + 1, k + NA + 2); }
    }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const piel = new THREE.MeshPhysicalMaterial({ map: texAtun(), roughness: 0.34, metalness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.22, iridescence: 0.3, iridescenceIOR: 1.5, envMapIntensity: 1 });
  const cuerpo = new THREE.Mesh(geo, piel); pez.add(cuerpo);
  const xDe = (u) => -LARGO_ATUN / 2 + u * LARGO_ATUN;
  const aletaOsc = new THREE.MeshPhysicalMaterial({ color: '#1B2942', roughness: 0.35, metalness: 0.3, clearcoat: 0.6 });
  const aletaGris = new THREE.MeshPhysicalMaterial({ color: '#4A4E46', roughness: 0.4, metalness: 0.2, clearcoat: 0.4 });
  // cola en media luna (vertical), con su base dura
  const cola = aletaHoz([[0, 0.02], [0.34, 0.44, 0.1, 0.2], [0.3, 0.42], [0.12, 0.0, 0.16, 0.16], [0.3, -0.42, 0.16, -0.16], [0.34, -0.44], [0, -0.02, 0.1, -0.2]], aletaOsc, 0.008);
  cola.position.set(xDe(1) - 0.02, 0.01, 0); pez.add(cola);
  // segunda dorsal y anal (hoz, gris amarillento) y primera dorsal plegada
  const dors2 = aletaHoz([[0, 0], [0.04, 0.2, -0.02, 0.12], [0.1, 0.16], [0.12, 0, 0.06, 0.06]], aletaGris, 0.005); dors2.position.set(xDe(0.56), altoAtun(0.56) * 0.92, 0); pez.add(dors2);
  const anal = dors2.clone(); anal.scale.y = -0.9; anal.position.set(xDe(0.6), -altoAtun(0.6) * 0.86, 0); pez.add(anal);
  const dors1 = aletaHoz([[0, 0], [0.04, 0.05], [0.3, 0.012, 0.18, 0.05], [0.3, 0]], aletaOsc, 0.004); dors1.position.set(xDe(0.27), altoAtun(0.27) * 0.97, 0); pez.add(dors1);
  // pectoral larga, recostada sobre el flanco de arriba
  const pect = aletaHoz([[0, 0.02], [0.5, -0.03, 0.22, 0.05], [0.47, -0.05], [0, -0.03, 0.2, -0.02]], aletaOsc, 0.005);
  pect.position.set(xDe(0.22), 0.0, anchoAtun(0.24) * 0.98); pect.rotation.set(0, -0.12, -0.08); pez.add(pect);
  const pelv = aletaHoz([[0, 0], [0.12, -0.03], [0.02, -0.02]], aletaOsc, 0.004); pelv.position.set(xDe(0.26), -altoAtun(0.26) * 0.9, 0.02); pez.add(pelv);
  // pínulas: amarillas con punta negra
  const amarillo = new THREE.MeshPhysicalMaterial({ color: '#F0C232', roughness: 0.4, clearcoat: 0.5, emissive: '#3A2A00' });
  const punta = new THREE.MeshStandardMaterial({ color: '#0B0E14', roughness: 0.5 });
  for (let i = 0; i < 9; i += 1) {
    const u = 0.68 + i * 0.033; const h = altoAtun(u); const tam = 0.045 - i * 0.002;
    [1, -1].forEach((s) => {
      if (s < 0 && i > 7) return;
      const f = aletaHoz([[0, 0], [tam * 0.5, tam], [tam * 1.1, tam * 0.9], [tam * 0.9, 0]], amarillo, 0.003); f.position.set(xDe(u), s * h * 0.96, 0); f.scale.y = s; pez.add(f);
      const pt = new THREE.Mesh(new THREE.SphereGeometry(tam * 0.16, 6, 4), punta); pt.position.set(xDe(u) + tam * 1.05, s * (h * 0.96 + tam * 0.92), 0); pez.add(pt);
    });
  }
  // quillas del pedúnculo
  [1, -1].forEach((s) => { const q = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8), aletaOsc); q.scale.set(0.09, 0.012, 0.02); q.position.set(xDe(0.95), 0.005, s * anchoAtun(0.95) * 0.95); pez.add(q); });
  // ojos: negro brillante con aro plateado
  const ojoM = new THREE.MeshPhysicalMaterial({ color: '#020306', roughness: 0.02, clearcoat: 1, metalness: 0.2 });
  const aroM = new THREE.MeshStandardMaterial({ color: '#C8CDD4', metalness: 0.9, roughness: 0.25 });
  [1, -1].forEach((s) => {
    const z = anchoAtun(0.085) * 0.86 * s;
    const ojo = new THREE.Mesh(new THREE.SphereGeometry(0.026, 20, 14), ojoM); ojo.scale.z = 0.55; ojo.position.set(xDe(0.085), 0.028, z); pez.add(ojo);
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.029, 0.006, 8, 28), aroM); aro.position.copy(ojo.position); aro.rotation.y = Math.PI / 2 - s * 0.35; aro.rotation.x = Math.PI / 2; aro.rotation.set(0, s > 0 ? 0.3 : -0.3, 0); pez.add(aro);
  });
  // acostado de lado: el flanco +z mira al techo, el dorso hacia el fondo
  pez.rotation.x = -Math.PI / 2 + 0.3; pez.position.y = anchoAtun(0.34) * 0.92;

  // ── los cortes: lomos en una charola negra y un plato con sashimi en abanico ──
  const matChar = new THREE.MeshPhysicalMaterial({ color: '#1A1714', roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.3 });
  const charola = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.014, 0.3), matChar); charola.position.set(0.32, 0.007, 0.44); g.add(charola);
  [[0, 0.147, 0.78, 0.008], [0, -0.147, 0.78, 0.008], [0.386, 0, 0.008, 0.3], [-0.386, 0, 0.008, 0.3]].forEach(([x, z, a, b]) => { const o = new THREE.Mesh(new THREE.BoxGeometry(a, 0.022, b), matChar); o.position.set(0.32 + x, 0.017, 0.44 + z); g.add(o); });
  const corte = new THREE.Shape(); corte.moveTo(-0.07, 0); corte.lineTo(0.07, 0); corte.quadraticCurveTo(0.065, 0.07, 0, 0.085); corte.quadraticCurveTo(-0.065, 0.07, -0.07, 0);
  const lomos = []; const rebanadas = [];
  [[0.06, 0.26, 0.05], [0.34, 0.24, 0.45], [0.6, 0.2, 0.95]].forEach(([x, l, grasa]) => {
    const tx = texLomo(grasa); tx.repeat.set(2.5, 2.5);
    const m = new THREE.MeshPhysicalMaterial({ map: tx, roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.35, sheen: 0.4, sheenColor: '#FFD0D0' });
    const geo2 = new THREE.ExtrudeGeometry(corte, { depth: l, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 3, curveSegments: 12 });
    geo2.translate(0, 0, -l / 2); geo2.rotateY(Math.PI / 2);
    const lomo = new THREE.Mesh(geo2, m); lomo.position.set(x, 0.022, 0.44); g.add(lomo); lomos.push(lomo);
  });
  const plato = new THREE.Mesh(new THREE.LatheGeometry([[0, 0.012], [0.108, 0.012], [0.122, 0.0145], [0.134, 0.023], [0.17, 0.03], [0.1735, 0.0285], [0.172, 0.0255], [0.135, 0.016], [0.118, 0.001], [0, 0.001]].map(([a, b]) => new THREE.Vector2(a, b)), 72), new THREE.MeshPhysicalMaterial({ color: '#2E2A2B', roughness: 0.5, clearcoat: 0.9, clearcoatRoughness: 0.2, side: THREE.DoubleSide })); plato.position.set(-0.5, 0, 0.42); g.add(plato);
  // sashimi: rebanadas delgadas con orilla redonda, de los tres cortes, encimadas
  // como tejas sobre una hoja de shiso, con daikon rallado y wasabi
  const rebF = new THREE.Shape(); const RW = 0.055; const RH = 0.021; const RR = 0.012;
  rebF.moveTo(-RW + RR, -RH); rebF.lineTo(RW - RR, -RH); rebF.quadraticCurveTo(RW, -RH, RW, -RH + RR); rebF.lineTo(RW, RH - RR); rebF.quadraticCurveTo(RW, RH, RW - RR, RH);
  rebF.lineTo(-RW + RR, RH); rebF.quadraticCurveTo(-RW, RH, -RW, RH - RR); rebF.lineTo(-RW, -RH + RR); rebF.quadraticCurveTo(-RW, -RH, -RW + RR, -RH);
  const rebG = new THREE.ExtrudeGeometry(rebF, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 3, curveSegments: 6 });
  rebG.rotateX(-Math.PI / 2); rebG.center();
  const matsS = [0.05, 0.45, 0.95].map((gr) => { const t = texLomo(gr); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 8); return new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.25, sheen: 0.3 }); });
  const shiso = new THREE.Mesh(new THREE.CircleGeometry(0.075, 24), new THREE.MeshStandardMaterial({ color: '#3F7A2C', roughness: 0.55, side: THREE.DoubleSide }));
  shiso.scale.set(1.5, 0.8, 1); shiso.rotation.set(-Math.PI / 2, 0, 0.5); shiso.position.set(-0.49, 0.0255, 0.43); g.add(shiso); rebanadas.push(shiso);
  [0, 0, 0, 1, 1, 2, 2].forEach((k, i) => {
    const reb = new THREE.Mesh(rebG, matsS[k]);
    reb.position.set(-0.56 + i * 0.022, 0.031 + i * 0.0012, 0.47 - i * 0.016); reb.rotation.set(0, 0.55, -0.38); g.add(reb); rebanadas.push(reb);
  });
  const daikon = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 10), new THREE.MeshStandardMaterial({ color: '#F3F1EA', roughness: 0.95 }));
  daikon.scale.set(1, 0.55, 0.8); daikon.position.set(-0.4, 0.035, 0.33); g.add(daikon); rebanadas.push(daikon);
  const wasabi = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 8), new THREE.MeshStandardMaterial({ color: '#8DB04A', roughness: 0.8 })); wasabi.scale.y = 0.6; wasabi.position.set(-0.58, 0.034, 0.36); g.add(wasabi); rebanadas.push(wasabi);
  // cuchillo largo de ronqueo: hoja afilada en punta, virola y mango de madera
  const hojaF = new THREE.Shape(); hojaF.moveTo(0, -0.022); hojaF.lineTo(0.62, -0.01); hojaF.quadraticCurveTo(0.7, 0.0, 0.72, 0.02); hojaF.lineTo(0, 0.022);
  const cuchillo = new THREE.Group();
  const hoja = new THREE.Mesh(new THREE.ExtrudeGeometry(hojaF, { depth: 0.002, bevelEnabled: false }), new THREE.MeshPhysicalMaterial({ color: '#F1F3F5', metalness: 0.7, roughness: 0.2, clearcoat: 0.6, emissive: '#5A6068', emissiveIntensity: 0.35, side: THREE.DoubleSide }));
  hoja.position.z = -0.001; cuchillo.add(hoja);
  const mango = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.22, 12), new THREE.MeshStandardMaterial({ color: '#3B2416', roughness: 0.55 })); mango.rotation.z = Math.PI / 2; mango.position.set(-0.11, 0, 0); cuchillo.add(mango);
  cuchillo.position.set(-0.12, 0.02, -0.36); cuchillo.rotation.set(-Math.PI / 2, 0, -0.1); g.add(cuchillo);
  g.userData.ronqueo = { pez, cuerpo, lomos, rebanadas, cuchillo };
  return g;
}

// piso de MOSAICO DE PASTA (el de las casonas de Puebla) en tonos quemados:
// flor de cuatro pétalos por pieza, junta fina y un poco de desgaste
function texMosaico() {
  const N = 4; const P = 256; const c = document.createElement('canvas'); c.width = N * P; c.height = N * P; const x = c.getContext('2d');
  const r = azar(1907);
  for (let i = 0; i < N; i += 1) for (let j = 0; j < N; j += 1) {
    const ox = i * P; const oy = j * P; const k = 0.9 + r() * 0.2;
    const tono = (h) => { const cc = new THREE.Color(h).multiplyScalar(k); return `#${cc.getHexString()}`; };
    x.fillStyle = tono('#2E241F'); x.fillRect(ox, oy, P, P);
    x.save(); x.translate(ox + P / 2, oy + P / 2);
    x.fillStyle = tono('#41322A'); for (let a = 0; a < 4; a += 1) { x.rotate(Math.PI / 2); x.beginPath(); x.ellipse(0, -P * 0.2, P * 0.09, P * 0.2, 0, 0, Math.PI * 2); x.fill(); }
    x.strokeStyle = tono('#56402F'); x.lineWidth = 3; x.beginPath(); x.arc(0, 0, P * 0.42, 0, Math.PI * 2); x.stroke();
    x.fillStyle = tono('#6A4A30'); x.beginPath(); x.arc(0, 0, P * 0.05, 0, Math.PI * 2); x.fill();
    x.fillStyle = tono('#382A23'); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { x.beginPath(); x.arc(a * P / 2, b * P / 2, P * 0.16, 0, Math.PI * 2); x.fill(); });
    x.restore();
    for (let q = 0; q < 160; q += 1) { x.fillStyle = `rgba(0,0,0,${r() * 0.12})`; x.fillRect(ox + r() * P, oy + r() * P, 2 + r() * 3, 2 + r() * 3); }
    x.fillStyle = '#0E0A08'; x.fillRect(ox, oy, P, 3); x.fillRect(ox, oy, 3, P); // junta
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; return t;
}

// ── LAS TOMAS de cada sala (metros, en coordenadas de la sala: la cámara está
// en +z y ve hacia -z). OJO: son las mismas de scripts/arda/pabellon/salas.py;
// desde ahí se calcularon los brillos y se retrató a la gente: si se mueven
// mucho hay que volver a hornear. `mundo` = cuántos grados se corre la ciudad
// para que la Estrella quede en su lugar del encuadre.
const TOMAS = [
  { nombre: 'mirador', pos: [-0.5, 1.6, 6.2], giro: -5.5, cab: 4.6, fov: 36, mundo: 7.5 },
  { nombre: 'arte', pos: [-0.3, 1.5, 4.2], giro: 2, cab: 3.6, fov: 35, mundo: 13.8 },
  { nombre: 'neon', pos: [-0.3, 1.5, 4.2], giro: 2, cab: 3.6, fov: 35, mundo: 13.8 },
  { nombre: 'taller', pos: [-0.5, 1.72, 3.3], giro: -3, cab: 1.8, fov: 35, mundo: 15 },
  { nombre: 'privada', pos: [0.3, 1.42, 3.5], giro: -6.5, cab: 3.4, fov: 37, mundo: 6.5 },
];
const hacia = ([x, y, z], giro, cab, d = 12) => [x + Math.sin(rad(giro)) * d, y + Math.tan(rad(cab)) * d, z - Math.cos(rad(giro)) * d];

export function montarPabellon(contenedor, { alListo } = {}) {
  const cine = crearCine(contenedor, { grano: 0, vineta: 0.5, brillo: 1, rayas: 1 });
  const escena = new THREE.Scene();
  escena.background = new THREE.Color('#0D0A09');
  const pmrem = new THREE.PMREMGenerator(cine.renderer);
  escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; escena.environmentIntensity = 0.12;
  const camara = new THREE.PerspectiveCamera(38, 1, 0.1, 4000);
  let movil = false; let muerto = false;
  // el lente de cada toma es vertical; en ventanas angostas se abre para que quepa la sala
  const lente = (f) => (movil ? 62 : Math.max(f, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(rad(24.5)) / camara.aspect))));
  cine.alMedir((w, h) => { movil = w < h; camara.aspect = w / h; comunes.uPx.value = (h * cine.dpr) / 2; camara.updateProjectionMatrix(); });

  // EL MUNDO DE AFUERA (la vista real desde La Noria): lo ven todas las salas
  const mundo = crearMundo({ cielos: `${import.meta.env.BASE_URL || '/'}arda/pabellon/` }); const { estrella } = mundo;

  // ── EL ARO (como Cartier): las salas van alrededor de la cámara, en una azotea
  // hexagonal. Cada sala ocupa un lado (60°) y la puerta otro; al cambiar de sala
  // la cámara GIRA sobre el centro, siempre hacia la derecha.
  const ZC = 8; // centro del aro (en coordenadas de cada sala)
  const APO = 19.05; // del centro al pretil
  const ANG = [0, 60, 120, 240, 300].map(rad); // mirador, arte, neón, taller, privada (la puerta en 180)
  const NOMBRES = TOMAS.map((q) => q.nombre);
  const EJE = new THREE.Vector3(0, 1, 0); const tmpZ = new THREE.Vector3();
  const aAro = (phi, x, y, z, v = new THREE.Vector3()) => v.set(x, y, z - ZC).applyAxisAngle(EJE, -phi).add(tmpZ.set(0, 0, ZC));
  const lado = (phi) => { const g = new THREE.Group(); g.position.set(0, 0, ZC); g.rotation.y = -phi; escena.add(g); const d = new THREE.Group(); d.position.z = -ZC; g.add(d); return d; };
  const salas = ANG.map((phi) => lado(phi)); // aquí se cuelga lo de cada sala, en sus propias coordenadas
  // LA ESTRELLA DETRÁS DE TODAS LAS SALAS (19-dic, pedido de Zahir): la ciudad gira
  // con la cámara alrededor del centro del aro
  const giroMundo = new THREE.Group(); giroMundo.position.set(0, 0, ZC); escena.add(giroMundo);
  { const d = new THREE.Group(); d.position.z = -ZC; giroMundo.add(d); d.add(mundo.grupo); }

  // ── SALA 0: la fachada con la PUERTA DE TABLILLAS (viene horneada: horneado.js). Al
  // bajar giran, se levantan del centro hacia afuera y detrás aparece la Estrella
  const PUERTA_Z = 7; const ZE = APO + ZC - PUERTA_Z - 0.08; // corrida hasta su lado del aro
  const calidas = []; // luces cálidas en vivo: ya solo las del atún (se apagan en la Noche Neón)
  const luz = (l) => { calidas.push({ l, b: l.intensity }); return l; };

  // el atún es lo único con material en vivo: refleja el atardecer y los focos de su sala, no un estudio
  mundo.fotos.then((f) => {
    if (muerto || !f.tTarde.value) return;
    const e = new THREE.Scene(); const domo = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 24), new THREE.ShaderMaterial({
      side: THREE.BackSide, uniforms: { t: f.tTarde }, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform sampler2D t; varying vec3 vP; void main(){ vec3 d = normalize(vP); vec2 q = vec2((degrees(atan(d.x, -d.z)) + 19.0) / 160.0 + 0.5, (degrees(asin(d.y)) + 4.0) / 60.0); vec3 s = texture2D(t, clamp(q, 0.002, 0.998)).rgb; s *= s * s * 4.0;
        vec3 c = mix(vec3(0.05, 0.035, 0.1), s, (1.0 - smoothstep(0.3, 0.5, abs(q.x - 0.5)))); c = mix(c, vec3(0.3, 0.17, 0.09), (1.0 - smoothstep(-0.25, 0.08, d.y))); gl_FragColor = vec4(c, 1.0); }`,
    })); domo.rotation.y = -(ANG[3] + rad(TOMAS[3].mundo)); e.add(domo);
    const foco = new THREE.MeshBasicMaterial({ color: new THREE.Color(26, 14, 6) }); const bola = new THREE.SphereGeometry(0.09, 8, 6);
    for (let i = 0; i < 34; i += 1) { const a = (i / 34) * 6.28; const b = new THREE.Mesh(bola, foco); b.position.set(Math.cos(a) * 5.5, 3.4 + Math.sin(a * 3) * 0.7, Math.sin(a) * 5.5); e.add(b); }
    const viejo = escena.environment; escena.environment = pmrem.fromScene(e, 0.015).texture; escena.environmentIntensity = 1; viejo?.dispose?.(); liberar(e);
  });

  // ── LO QUE SE HORNEÓ: llega por la red. Primero la entrada y el mirador (con eso
  // se puede abrir la puerta) y las demás salas mientras bajas. Las texturas se
  // suben a la GPU de una en una, entre cuadros, para que nada dé un tirón.
  const cuartos = {}; const porSubir = []; let meta = null; // meta: hasta dónde va el scroll (0..1); null = todavía no llega el primero
  const lienzoArte = bastidor(false); const lienzoNeon = bastidor(true);
  const mosaico = texMosaico();
  const uBase = { value: new THREE.Color(0.0105, 0.0055, 0.0165) }; const uKPiso = { value: 1 };
  const soltar = (g) => { liberar(g); g.userData.texturas?.forEach((t) => t.dispose()); };
  const alLlegar = {
    arte: (g) => { const d = g.userData; if (d.datos.mio) { lienzoArte.colocar(d.datos.mio, d.texturas[0]); salas[1].add(lienzoArte.tela); } },
    neon: (g) => { const d = g.userData; if (d.datos.mio) { lienzoNeon.colocar(d.datos.mio, d.texturas[0]); salas[2].add(lienzoNeon.tela); } },
  };
  const traer = (nombre, k) => {
    const op = { renderer: cine.renderer, celular: Math.min(window.innerWidth, window.innerHeight) < 700, mosaico };
    return cargarSala(nombre, op).catch(() => new Promise((r) => { setTimeout(r, 1200); }).then(() => cargarSala(nombre, op))).then((g) => new Promise((listo) => {
      if (!g || muerto) { if (g) soltar(g); listo(); return; }
      g.visible = false; salas[k].add(g);
      g.userData.texturas.forEach((t) => porSubir.push(() => cine.renderer.initTexture(t)));
      porSubir.push(() => { cine.estrenar(escena, camara, g); g.visible = true; g.userData.nace = base ? 0 : 1; cuartos[nombre] = g; alLlegar[nombre]?.(g); listo(); }); // nace: si llega tarde (bajaron muy rápido) aparece suave
    })).catch((e) => console.warn('Arda sala', nombre, e));
  };
  const hojas = crearHojas(`${import.meta.env.BASE_URL || '/'}arda/pabellon/`, textura, comunes); escena.add(hojas.grupo);
  let base = false; // ya están la fachada, la entrada y el mirador
  // las demás, una por una, empezando por la que se está viendo (si alguien brinca con los puntos o se rearma a media página)
  const faltan = ['arte', 'neon', 'taller', 'privada']; const lejos = (n) => Math.abs(0.21 + NOMBRES.indexOf(n) * 0.172 - meta);
  const siguiente = () => { if (muerto || !faltan.length) return; faltan.sort((a, b) => lejos(a) - lejos(b)); const n = faltan.shift(); traer(n, NOMBRES.indexOf(n)).then(siguiente); };
  // lo que no viene horneado (atún y ronqueo, polvo del neón, vapor, los dos lienzos) se estrena durante la
  // carga, cuando ya llegó el cielo: de ahí sale lo que refleja el atún
  const estrenos = [3, 2, 1].map((k) => () => cine.estrenar(escena, camara, salas[k])); let conCielo = false; mundo.fotos.then(() => { conCielo = true; });
  Promise.all([traer('puerta', 0), traer('entrada', 0), traer('mirador', 0)]).then(() => { base = true; siguiente(); });

  // piso general (lo que queda entre los pisos horneados) y la fachada que baja a la calle
  {
    const R = APO / Math.cos(Math.PI / 6) - 0.25; const W = 2 * APO * Math.tan(Math.PI / 6);
    const piso = new THREE.Mesh(new THREE.CircleGeometry(R, 6), new THREE.ShaderMaterial({
      uniforms: { tMos: { value: mosaico }, uBase, uK: uKPiso },
      vertexShader: 'varying vec2 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: 'precision highp float; uniform sampler2D tMos; uniform vec3 uBase; uniform float uK; varying vec2 vP; void main(){ vec3 m = texture2D(tMos, vP / 1.6).rgb / max(texture2D(tMos, vP / 1.6, 9.0).rgb, vec3(0.002)); gl_FragColor = vec4(uBase * m * uK, 1.0); }',
    }));
    piso.rotation.set(-Math.PI / 2, 0, Math.PI / 2); piso.position.set(0, -0.02, ZC); piso.renderOrder = -3; escena.add(piso);
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 64; const x2 = cv.getContext('2d');
    x2.fillStyle = '#100C0B'; x2.fillRect(0, 0, 1024, 64);
    for (let i = 0; i < 120; i += 1) { const on = Math.random() < 0.3; x2.fillStyle = on ? `rgba(255,190,120,${0.5 + Math.random() * 0.5})` : 'rgba(30,26,30,1)'; x2.fillRect(4 + (i % 60) * 17, 8 + Math.floor(i / 60) * 28, 9, 14); }
    const tFach = new THREE.CanvasTexture(cv); tFach.colorSpace = THREE.SRGBColorSpace; tFach.wrapS = THREE.RepeatWrapping;
    const fachada = new THREE.MeshBasicMaterial({ map: tFach, color: '#8a8080' });
    [0, 60, 120, 180, 240, 300].forEach((g) => { const fa = new THREE.Mesh(new THREE.PlaneGeometry(W, -CALLE), fachada); fa.position.set(0, CALLE / 2, ZC - APO - 0.15); lado(rad(g)).add(fa); });
  }

  // ── 3 · Noche Neón: al entrar SE APAGA LA LUZ DE VERDAD (parpadeo, chasquido) y
  // queda la luz negra. Polvo fluorescente flotando:
  const polvo = { pts: null, base: null };
  {
    const n = 110; const pp = new Float32Array(n * 3); const pc = new Float32Array(n * 3); const cc = new THREE.Color();
    for (let i = 0; i < n; i += 1) { pp.set([(Math.random() - 0.5) * 12, Math.random() * 5.5, -8 + Math.random() * 10], i * 3); cc.set('#CDB8FF').multiplyScalar(0.7 + Math.random() * 0.6); pc.set([cc.r, cc.g, cc.b], i * 3); }
    polvo.pts = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pp, 3)).setAttribute('color', new THREE.BufferAttribute(pc, 3)), new THREE.PointsMaterial({ size: 0.035, map: puntoSuave(), vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    polvo.pts.frustumCulled = false; polvo.base = pp.slice(); salas[2].add(polvo.pts);
  }

  // ── 4 · Taller: el atún del ronqueo (se corta de verdad), su luz y el vapor de las cazuelas
  const pez = atun(); pez.position.set(-0.2, 0.955, -2.45); salas[3].add(pez);
  {
    const ce = luz(new THREE.SpotLight('#FFE2BE', 11, 7, 0.6, 0.9, 1.4)); ce.position.set(0.1, 3.9, -1.3); ce.target.position.set(-0.2, 0.9, -2.4); salas[3].add(ce, ce.target);
    const rb = luz(new THREE.HemisphereLight('#7A6AA0', '#B0703C', 1.5)); salas[3].add(rb); // rebote de la tabla: sin él la panza plateada sale negra
    const at = luz(new THREE.SpotLight('#FF9A58', 22, 9, 0.6, 0.9, 1.3)); at.position.set(-2.2, 3.0, -5.6); at.target.position.set(-0.2, 1.0, -2.4); salas[3].add(at, at.target); // el atardecer por detrás
  }
  const vapor = [];
  {
    const tv = puntoSuave();
    [-2.1, -0.95, 0.5, 1.95].forEach((ox, i) => { for (let k = 0; k < 3; k += 1) { const v = new THREE.Sprite(new THREE.SpriteMaterial({ map: tv, color: '#FFE6CE', transparent: true, opacity: 0, depthWrite: false })); v.userData = { ox, oz: -4.95, y0: 1.16, fase: k / 3 + i * 0.21 }; v.renderOrder = 5; salas[3].add(v); vapor.push(v); } });
  }

  // ── tomas: entrada → sala por sala. Cada toma dice a qué lado del aro ve (`ang`) y
  // su posición en coordenadas de esa sala; todo va en curvas suaves. La cámara
  // ENTRA a la sala (dolly de ~2 m) y se regresa al centro para girar.
  // (las cuentas de `en` van a mano con CORTES de VersionC: sala i empieza en 0.13 + i*0.172)
  const T = [
    { en: 0, ang: 0, pos: [0, 2.0, PUERTA_Z + 9.23 + ZE], mira: [0, 2.97, 24.2], fov: 36, mundo: 4.2 },
    { en: 0.032, ang: 0, pos: [0, 2.0, PUERTA_Z + 6.6 + ZE], mira: [0, 3.1, 14], fov: 37, mundo: 4.2 },
    { en: 0.075, ang: 0, pos: [0.15, 1.95, PUERTA_Z - 2.6 + ZE], mira: [0, 2.9, 8], fov: 37, mundo: 4.2 },
  ];
  TOMAS.forEach((q, i) => {
    const a = 0.13 + i * 0.172; const ang = ANG[i]; const [x, y, z] = q.pos;
    const pon = (en, dx, dy, dz, dg = 0) => { const pos = [x + dx, y + dy, z + dz]; T.push({ en, ang, pos, mira: hacia(pos, q.giro + dg, q.cab), fov: q.fov, mundo: q.mundo }); };
    if (i === 0) { pon(a, -0.7, 0.3, 4.2, 1.5); pon(a + 0.07, -0.2, 0.08, 1.2, 0.5); pon(a + 0.115, 0.15, 0, 0); } else { pon(a, -0.55, 0.12, 2.1, 2); pon(a + 0.065, 0, 0.02, 0.6); pon(a + 0.115, i === 4 ? 0.2 : 0.3, 0, -0.1, 1); } // en la terraza privada, menos: así el candelabro alto no tapa a la del brindis
  });
  { const u = T[T.length - 1]; T.push({ ...u, en: 1, pos: [u.pos[0] + 0.15, u.pos[1] + 0.05, u.pos[2] - 0.5], mira: u.mira }); }
  const curva = (f, tipo) => new THREE.CatmullRomCurve3(T.map(f), false, tipo, 0.5);
  const curvaPos = curva((k) => new THREE.Vector3(...k.pos), 'centripetal');
  const curvaMira = curva((k) => new THREE.Vector3(...k.mira), 'centripetal');
  const curvaAng = curva((k, i) => new THREE.Vector3(k.ang, i * 0.01, 0), 'catmullrom');
  const tramoDe = (v) => {
    let i = 0; while (i < T.length - 2 && v > T[i + 1].en) i += 1;
    const f = Math.max(0, Math.min(1, (v - T[i].en) / (T[i + 1].en - T[i].en || 1)));
    return { u: (i + f) / (T.length - 1), fov: lerp(T[i].fov, T[i + 1].fov, suaveIO(f)), mundo: lerp(T[i].mundo, T[i + 1].mundo, f * f * (3 - 2 * f)) };
  };

  // ── «Explorar»: tomas DENTRO de cada sala ──
  // frente a un bastidor: su centro y su normal, a la distancia en que cabe entero
  const frenteA = (l) => {
    const centro = l.tela.getWorldPosition(new THREE.Vector3());
    const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(l.tela.getWorldQuaternion(new THREE.Quaternion()));
    const fov = movil ? 62 : 36; const tg = Math.tan(rad(fov / 2));
    if (movil) { // celular vertical: el bastidor llena ~90% del ancho y sube un poco para que la paleta de abajo no lo tape
      const dm = 0.34 / 0.9 / (tg * camara.aspect);
      return { pos: centro.clone().addScaledVector(normal, dm), mira: centro.clone().add(new THREE.Vector3(0, -dm * tg * 0.3, 0)), fov };
    }
    const d = 0.74 / tg / Math.min(1, camara.aspect * 0.9);
    return { pos: centro.clone().addScaledVector(normal, d).add(new THREE.Vector3(0, 0.02, 0)), mira: centro.clone().add(new THREE.Vector3(0, -0.05, 0)), fov };
  };
  const FOCOS = [
    // el mirador: al borde de la azotea, viendo los techos, el río y la Estrella al fondo. El fondo
    // siempre llega al mismo ángulo (`mundo`): la rueda al centro y la vela y las copas a un lado
    () => { const g0 = giroMundo.rotation.y; const G = rad(-3.1); giroMundo.rotation.y = G; giroMundo.updateMatrixWorld(true); const e = mundo.posEstrella(); giroMundo.rotation.y = g0;
      const d = Math.hypot(e.x - 0.3, e.z + 5.6); const y = movil ? 2.3 : 1.5;
      return { mundo: G, pos: new THREE.Vector3(0.3, y, -5.6), mira: new THREE.Vector3(e.x, y + d * Math.tan(movil ? 0.11 : 0.073), e.z), fov: movil ? 44 : 23.5 }; },
    () => frenteA(lienzoArte),
    () => frenteA(lienzoNeon),
    () => {
      const t = { pos: aAro(ANG[3], -1.55, 1.62, -0.1), mira: aAro(ANG[3], movil ? -0.1 : -0.42, movil ? 1.26 : 1.36, -2.6), fov: movil ? 62 : 38, // de frente: el chef con su gorro y el atardecer
        pos2: aAro(ANG[3], -1.5, 2.05, -0.55), mira2: aAro(ANG[3], -0.1, 0.95, -2.5) }; // mientras cortas: más desde arriba, para ver las líneas
      if (movil) { t.pos = t.mira.clone().lerp(t.pos, 1.75); t.pos2 = t.mira2.clone().lerp(t.pos2, 1.9); } // vertical: más atrás para que quepa el atún entero
      return t;
    },
    // la mesa: sentado a la cabecera, con la Estrella al fondo de las velas
    () => (movil ? { pos: aAro(ANG[4], 0.62, 1.34, 1.75), mira: aAro(ANG[4], 0.62, 0.55, -8), fov: 62 }
      : { pos: aAro(ANG[4], 0.3, 1.38, 2.2), mira: aAro(ANG[4], -1.1, 1.36, -8), fov: 35 }), // un poco de lado: la mesa entra en diagonal y el muro del mirador queda fuera del cuadro
  ];
  let enFoco = null; let focoDestino = null; let fz = 0; let focoActual = null;
  let vc = 0; const mTmp = new THREE.Vector3(); // vc: de la toma de frente a la de corte (taller)

  // pintar con el puntero (solo con el foco en Arte o Neón)
  const lienzoDe = (i) => (i === 1 ? lienzoArte : i === 2 ? lienzoNeon : null);
  const rayo = new THREE.Raycaster(); const ndc = new THREE.Vector2();
  const el = cine.renderer.domElement;
  const ron = crearRonqueo(pez, { camara, el });
  let pintando = false; let toque = null;
  const golpe = (ev, l) => {
    const r = el.getBoundingClientRect(); ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    rayo.setFromCamera(ndc, camara);
    return rayo.intersectObject(l.tela)[0]?.uv || null;
  };
  const abajo = (ev) => {
    if (enFoco === null) return;
    if (enFoco === 3) { ron.abajo(ev); return; }
    toque = { x: ev.clientX, y: ev.clientY };
    const l = lienzoDe(enFoco); if (!l) return;
    const uv = golpe(ev, l);
    if (uv) { pintando = true; el.setPointerCapture?.(ev.pointerId); l.pintar(uv.x, uv.y); pincelada(uv.x, uv.y, enFoco === 2); }
  };
  const mueve = (ev) => {
    if (enFoco === 3) { ron.mueve(ev); return; }
    if (!pintando) return; const l = lienzoDe(enFoco); if (!l) return;
    const uv = golpe(ev, l);
    if (uv) { l.pintar(uv.x, uv.y); pincelada(uv.x, uv.y, enFoco === 2); } else l.soltar();
  };
  const arriba = (ev) => {
    ron.arriba();
    if (pintando) { pintando = false; lienzoDe(enFoco)?.soltar(); }
    else if (enFoco === 0 && toque && Math.hypot(ev.clientX - toque.x, ev.clientY - toque.y) < 8) { estrella.siguiente(); suenaFirma(0.6); }
    toque = null;
  };
  el.addEventListener('pointerdown', abajo); el.addEventListener('pointermove', mueve); window.addEventListener('pointerup', arriba);

  // precalentar: sube las texturas y compila todo ANTES de entrar
  camara.position.set(0, 2, 11); camara.lookAt(0, 3, -6);
  cine.precalentar(escena, camara);
  if (import.meta.env.DEV) window.__pab = { escena, camara, cine, ron, mundo, giroMundo, cuartos, comunes, T, THREE }; // solo para depurar en local
  const cTmp = new THREE.Color(); let salaAntes = 0; const vis = NOMBRES.map(() => 0); // cuánto se ve cada sala
  let oscuro = false; let tCambio = -9; let ap = 0; let uvk = 0; let late = 0;
  const quieta = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let p = 0; let wAng = null;
  const raton = new THREE.Vector2(); const rs = new THREE.Vector2();
  const alMover = (ev) => raton.set(ev.clientX / window.innerWidth - 0.5, ev.clientY / window.innerHeight - 0.5);
  window.addEventListener('pointermove', alMover, { passive: true });
  const pos = new THREE.Vector3(); const mira = new THREE.Vector3(); const tmp = new THREE.Vector3();
  let primero = true; let tListo = 0; let ultimoL = 0; let seguidos = 0; let compilado = false; let fovAntes = 0; let espera = 0;
  const parar = ciclo(contenedor, (t, dt) => {
    // una textura (o una sala) por cuadro; ya adentro, de preferencia cuando la cámara está quieta
    if (porSubir.length) { espera += dt; if (alListo || Math.abs(meta - p) < 0.004 || espera > 0.5) { espera = 0; porSubir.shift()(); } }
    if (base && !compilado) { compilado = true; cine.precalentar(escena, camara); } else if (compilado && estrenos.length && conCielo) estrenos.shift()();
    p += ((meta ?? p) - p) * (1 - Math.exp(-dt * 2.6));
    rs.lerp(raton, 1 - Math.exp(-dt * 1.6));
    const { u, fov: fovT, mundo: gM } = tramoDe(p);
    curvaPos.getPoint(u, pos); curvaMira.getPoint(u, mira); const angCam = curvaAng.getPoint(u, tmp).x;
    // celular (vertical): un poco más atrás y mirando más arriba, así la sala llena la mitad de abajo
    // y el cielo con la Estrella queda detrás del título
    if (movil) { const libre0 = 1 - fz; pos.z += 0.6 * libre0; mira.y += (1.3 * Math.min(1, p / 0.06) + 1.3 * tramo(p, 0.11, 0.16) * (1 - tramo(p, 0.25, 0.3)) + 0.6 * tramo(p, 0.27, 0.32) + 0.25 * tramo(p, 0.79, 0.84)) * libre0; } // en el mirador un poco más: el título va sobre el muro; en las demás, las series de focos quedan debajo de la frase
    aAro(angCam, pos.x, pos.y, pos.z, pos); aAro(angCam, mira.x, mira.y, mira.z, mira);
    // el fondo se queda atrás al girar y alcanza a la cámara después (21-dic, pedido de Zahir):
    // así la ciudad y la Estrella SÍ se ven girar al pasar de sala, y al quedarse quieto vuelve a centrarse
    if (wAng === null) wAng = angCam;
    wAng += (angCam - wAng) * (1 - Math.exp(-dt * 1.15));
    wAng = angCam - Math.max(-0.7, Math.min(0.7, angCam - wAng)); // máx ~40° de retraso aunque bajen rápido
    giroMundo.rotation.y = lerp(-(wAng + rad(gM)), focoActual?.mundo ?? 0, focoActual?.mundo === undefined ? 0 : suaveIO(fz));
    const libre = 1 - fz; // en el foco el cursor no mueve la cámara (para pintar)
    // la mano del camarógrafo: apenas respira
    const mx = (rs.x * 0.5 + Math.sin(t * 0.31) * 0.018 + Math.sin(t * 0.83) * 0.006) * libre; const c0 = Math.cos(angCam); const s0 = Math.sin(angCam);
    pos.x += mx * c0; pos.z += mx * s0; pos.y += (-rs.y * 0.25 + Math.sin(t * 0.47) * 0.01) * libre;
    const vx = rs.x * 1.4 * libre; mira.x += vx * c0; mira.z += vx * s0; mira.y -= rs.y * 0.7 * libre;
    // entrar / salir del foco
    if (focoDestino !== null) { fz = Math.min(1, fz + dt / 1.7); if (fz >= 1) enFoco = focoDestino; }
    else if (fz > 0) { fz = Math.max(0, fz - dt / 1.4); if (fz <= 0) focoActual = null; }
    if (focoActual && fz > 0) {
      const e = suaveIO(fz);
      const quieto = focoDestino === 1 || focoDestino === 2 || focoDestino === 3; // los bastidores y el ronqueo no respiran
      tmp.copy(focoActual.pos);
      if (focoActual.pos2) { vc += ((focoDestino === 3 ? ron.vista() : 0) - vc) * (1 - Math.exp(-dt * 2.4)); tmp.lerp(focoActual.pos2, suaveIO(vc)); mTmp.copy(focoActual.mira).lerp(focoActual.mira2, suaveIO(vc)); } else mTmp.copy(focoActual.mira);
      if (!quieto) { tmp.x += Math.sin(t * 0.3) * 0.06; tmp.y += Math.sin(t * 0.4) * 0.025; }
      pos.lerp(tmp, e); mira.lerp(mTmp, e);
    }
    camara.position.copy(pos); camara.lookAt(mira);
    const fov = focoActual?.fov ? lerp(lente(fovT), focoActual.fov, suaveIO(fz)) : lente(fovT);
    if (Math.abs(fovAntes - fov) > 0.005) { fovAntes = fov; camara.fov = fov; camara.updateProjectionMatrix(); }
    comunes.uT.value = t; comunes.uPx.value = (cine.h * cine.dpr) / 2 / Math.tan(rad(fov / 2));
    cine.pase.uniforms.uBarras.value = movil ? 0 : suaveIO(fz); comunes.uTexto.value = movil ? suaveIO(fz) : 0; // en celular las barras de cine se comen la pantalla
    // la canción de la casa: afuera se oye tapada y se aclara al abrirse la puerta; `late` = qué tan fuerte va
    suenaPuerta(tramo(p, 0.004, 0.058));
    late += ((quieta ? 0 : pulso()) - late) * (1 - Math.exp(-dt * 22));
    // la puerta: antes de abrir, la luz de adentro crece por las rendijas; al abrirse se deshace en la noche
    if (cuartos.puerta) {
      const { puerta, cortina } = cuartos.puerta.userData; cuartos.puerta.visible = p < 0.085;
      const f = (0.62 + 0.05 * Math.sin(t * 0.9) + late * 0.3 + tramo(p, 0.002, 0.014) * 0.5) * (1 - tramo(p, 0.012, 0.034)); // con sonido, la lumbre de adentro late con el contrabajo
      if (puerta) { puerta.uP.value = p; puerta.uFuga.value = f; cortina.visible = f > 0.004; }
    }
    let sala = 0; // 0 entrada · 1 mirador … 5 privada, según hacia dónde ve la cámara
    if (p > 0.1) { let mejor = 9; ANG.forEach((g, k) => { const dd = Math.abs(Math.atan2(Math.sin(angCam - g), Math.cos(angCam - g))); if (dd < mejor) { mejor = dd; sala = k + 1; } }); }
    // solo se pinta la sala que se está viendo (y la vecina mientras se gira); desde la puerta se ven todas.
    // Cada sala entra y sale del cuadro por su propio pie: el muro o un poste pasa frente a la cámara como
    // cortina. Se prende antes de asomarse y se apaga cuando ya salió, y ese cambio corre con el TIEMPO, no
    // con el scroll: si alguien se detiene a media vuelta, nada se queda a medio deshacer.
    const alDorso = Math.abs(angCam - Math.PI) < 1.25;
    NOMBRES.forEach((n, k) => {
      const dd = Math.abs(Math.atan2(Math.sin(angCam - ANG[k]), Math.cos(angCam - ANG[k]))); const a = 0.13 + k * 0.172;
      const toca = p < 0.12 || (p > a - 0.062 && p < a + 0.207 && dd < 1.25);
      vis[k] = primero ? Number(toca) : toca ? Math.min(1, vis[k] + dt / 0.25) : Math.max(0, vis[k] - dt / 0.45);
      const v = Math.max(vis[k], dd < 1.2 && !movil ? fz : 0); // en «Explorar» la vecina asoma por la orilla (vertical no: la cámara va más atrás y su poste taparía)
      const g = cuartos[n]; if (g) { if (g.userData.nace < 1 && v > 0) g.userData.nace = Math.min(1, g.userData.nace + dt / 0.9); g.userData.uVis.value = v * g.userData.nace; g.visible = v > 0.003; }
      if (k) salas[k].visible = v > 0.003; if (n === 'arte') lienzoArte.tela.visible = v > 0.5; if (n === 'neon') lienzoNeon.tela.visible = v > 0.5;
    });
    if (cuartos.entrada) { const e = movil ? 1 - Math.min(1, fz * 2.5) : 1; cuartos.entrada.userData.uVis.value = e; cuartos.entrada.visible = (p < 0.2 || alDorso) && e > 0.003; } // vertical: en «Explorar» la cámara se va más atrás y un poste de la entrada tapaba el atún
    { const o = (cuartos[NOMBRES[Math.max(0, salaAntes - 1)]] || cuartos.entrada)?.userData.datos.piso.orilla; if (o) uBase.value.lerp(cTmp.setRGB(o[0], o[1], o[2]), 1 - Math.exp(-dt * 2)); } // el piso general toma el color de la sala
    salaAntes = sala;
    // Noche Neón: se apaga la luz de verdad (parpadea dos veces) y queda la luz negra
    const quiere = sala === 3;
    if (quiere !== oscuro) { oscuro = quiere; tCambio = t; if (!primero) apagador(oscuro); }
    suenaSala(sala);
    const d = t - tCambio;
    if (oscuro) { ap = d < 0.12 ? 0.85 : d < 0.21 ? 0.1 : d < 0.36 ? 0.95 : d < 0.44 ? 0.35 : 1; uvk = Math.min(1, Math.max(0, (d - 0.5) / 0.9)); }
    else { ap = Math.max(0, ap - dt / 0.9); uvk = Math.max(0, uvk - dt / 0.6); }
    const prende = 1 - ap * 0.97;
    const titila = 1 + 0.022 * Math.sin(t * 5.3) * Math.sin(t * 2.1 + 1) + 0.018 * Math.sin(t * 9.7 + Math.sin(t * 1.3) * 2); // la mesa vive de las velas: su luz tiembla apenas
    calidas.forEach((c) => { c.l.intensity = c.b * prende * (0.98 + late * 0.07); });
    escena.environmentIntensity = (mundo.conFoto ? 1.1 : 0.12) * (1 - ap * 0.85); uKPiso.value = prende;
    Object.entries(cuartos).forEach(([n, g]) => { if (n === 'neon') { g.userData.uTono.value = uvk; g.userData.uK.value = lerp(prende, 0.97 + 0.03 * Math.sin(t * 2) + late * 0.16, uvk); } else { g.userData.uK.value = n === 'entrada' ? Math.max(0.16, prende) : prende * (n === 'privada' ? titila : 1) * (0.99 + late * 0.035); if (g.userData.focos) g.userData.focos.value = prende * (0.94 + late * 0.2); } }); // en el apagón también se van las series
    lienzoArte.luz(prende, 1); lienzoNeon.luz(lerp(prende, 1, uvk), uvk);
    cine.pase.uniforms.uBrillo.value = 1 + uvk * (0.52 + late * 0.22);
    polvo.pts.visible = uvk > 0; polvo.pts.material.opacity = uvk;
    if (uvk > 0) { const ar = polvo.pts.geometry.attributes.position; for (let i = 0; i < ar.count; i += 1) { ar.setY(i, (polvo.base[i * 3 + 1] + t * 0.12 * (0.4 + (i % 5) * 0.15)) % 5.5); ar.setX(i, polvo.base[i * 3] + Math.sin(t * 0.5 + i) * 0.15); } ar.needsUpdate = true; }
    mundo.actualizar(t, dt, { cielo: sala === 4 ? 'tarde' : sala === 5 ? 'ocaso' : sala === 3 ? 'neon' : 'noche', apagon: ap });
    hojas.actualizar({ camara, angCam, angulos: ANG, p, t, dt, cursor: rs, foco: fz, luz: prende, movil });
    ron.actualizar(dt);
    vapor.forEach((v) => { const k = (t * 0.25 + v.userData.fase) % 1; v.position.set(v.userData.ox + Math.sin(k * 6 + v.userData.fase * 9) * 0.07, v.userData.y0 + k * 0.85, v.userData.oz); v.scale.setScalar(0.18 + k * 0.6); v.material.opacity = Math.sin(k * Math.PI) * 0.06; });
    cine.render(escena, camara, t);
    if (primero) primero = false;
    // «listo» (la carga llega a 100 %) cuando ya están la entrada y el mirador y corre
    // FLUIDO: 20 cuadros seguidos sin tirón (o a los 4 s; o a los 15 s si la red no ayudó)
    if (alListo) {
      const ahoraL = performance.now(); if (!tListo) tListo = ahoraL;
      seguidos = base && !estrenos.length && ahoraL - ultimoL < 22 ? seguidos + 1 : 0; ultimoL = ahoraL;
      if (seguidos >= 20 || (base && ahoraL - tListo > 4000) || ahoraL - tListo > 15000) { const f = alListo; alListo = null; requestAnimationFrame(f); }
    }
  });
  return {
    avance(v) { if (meta === null) p = v; meta = v; }, // el primero coloca la cámara de golpe: si no, volaba desde la puerta
    // i = índice de sala (0 mirador … 4 privada) o null para regresar al scroll
    enfocar(i) {
      if (focoDestino === 3 && i !== 3) ron.salir();
      if (i === null) { focoDestino = null; enFoco = null; pintando = false; el.style.touchAction = ''; el.style.cursor = ''; return; }
      focoDestino = i; enFoco = null; focoActual = FOCOS[i]();
      if (i === 3) ron.empezar();
      el.style.touchAction = 'none'; el.style.cursor = i === 1 || i === 2 ? 'crosshair' : i === 0 ? 'pointer' : '';
    },
    pincel(op) { lienzoArte.pincel(op); lienzoNeon.pincel(op); },
    limpiar(i) { lienzoDe(i)?.limpiar(); },
    firmar(i, nombre) { lienzoDe(i)?.firmar(nombre); },
    pintado(i) { return lienzoDe(i)?.pintado || 0; },
    foto(i) { return lienzoDe(i)?.foto() || null; },
    siguienteLuz() { estrella.siguiente(); suenaFirma(0.6); return estrella.patron; },
    ronqueo: ron,
    destruir() {
      muerto = true; parar(); window.removeEventListener('pointermove', alMover); window.removeEventListener('pointerup', arriba);
      el.removeEventListener('pointerdown', abajo); el.removeEventListener('pointermove', mueve);
      Object.values(cuartos).forEach((g) => g.userData.texturas.forEach((t) => t.dispose())); mosaico.dispose(); lienzoArte.tex.dispose(); lienzoNeon.tex.dispose();
      hojas.destruir(); liberar(escena); pmrem.dispose(); cine.destruir();
    },
  };
}
