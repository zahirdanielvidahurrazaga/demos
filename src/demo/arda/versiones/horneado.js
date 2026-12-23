// ─────────────────────────────────────────────────────────────────────────────
// SALAS HORNEADAS (22-dic-2026). La luz, las sombras y los reflejos de cada sala
// se calculan UNA vez en Blender (scripts/arda/pabellon) y aquí solo se pintan:
// por eso se ve como fotografía y pesa menos que las luces en vivo de antes.
// Cada sala = 1 malla (todo lo fijo) + 1 piso + 1 hoja de carteles (la gente, las
// plantas y las copas, retratadas desde la cámara) + focos y velas que titilan.
// Las texturas guardan (luz/4)^(1/3); el sombreador las regresa con c·c·c·4.
// ─────────────────────────────────────────────────────────────────────────────
import * as THREE from 'three';

const BASE = `${import.meta.env.BASE_URL || '/'}arda/pabellon/`;
const VERSION = '4'; // súbelo al volver a hornear: así nadie se queda con la textura vieja

const NIEBLA = `uniform vec3 uNiebla; uniform vec2 uLejos; vec3 conNiebla(vec3 c, float d){ return mix(c, uNiebla, smoothstep(uLejos.x, uLejos.y, d)); }`;
// uTono: 1 = tal cual; 0 = la misma luz pero cálida y bajita (la Noche Neón antes del apagón); lo muy
// brillante se aplana, si no la tira de luz negra se asomaba en la sala de junto como una raya blanca
const LUZ = `uniform float uK, uTono; vec3 luz(vec3 c){ c = c * c * c * 4.0; float l = dot(c, vec3(0.28, 0.4, 0.32)); return mix(l / (1.0 + l * 1.6) * vec3(1.0, 0.52, 0.26) * 0.6, c, uTono) * uK; }`;

// uVis: 1 = se ve; 0 = ya no. En medio se deshace en grano fino (así una sala no brinca al irse)
// (el grano cambia en cada cuadro: el ojo lo promedia y se ve transparente, no como malla)
const VISTA = `uniform float uVis, uT; bool fuera(){ return uVis < 0.999 && fract(52.9829189 * fract(dot(gl_FragCoord.xy + 5.588238 * mod(floor(uT * 60.0), 64.0), vec2(0.06711056, 0.00583715)))) > uVis; }`;

// la gente va de UN color por sala (entinta.py); ?gente=color enseña la versión a color
export const AGENTE = { modo: /[?&]gente=color/.test(globalThis.location?.search || '') ? 'gente' : 'tinta' };

// con mala señal alguna descarga se cae: se vuelve a pedir (a los 0.5 y 1.5 s) antes de darla por perdida
export const pide = async (ruta, como, vez = 0) => {
  let fijo = false;
  try { const r = await fetch(ruta); fijo = r.status >= 400 && r.status < 500 && r.status !== 429; if (!r.ok) throw new Error(`${ruta} ${r.status}`); return await r[como](); } catch (mal) {
    if (fijo || vez > 1) throw mal;
    await new Promise((sigue) => { setTimeout(sigue, 500 * 3 ** vez); }); return pide(ruta, como, vez + 1);
  }
};
const cargaImagen = async (ruta) => {
  const b = await pide(ruta, 'blob');
  try { return { im: await createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), volteada: true }; } catch {
    const im = new Image(); im.src = URL.createObjectURL(b); await im.decode(); return { im, volteada: false };
  }
};
// las texturas van en AVIF (lo oscuro y parejo sale limpio, sin cuadritos); si el navegador
// es viejo y no lo abre, se usa la copia chica en webp
export const textura = async (ruta, renderer, aniso = 4, respaldo = '') => {
  const { im, volteada } = await cargaImagen(ruta).catch((e) => { if (!respaldo) throw e; return cargaImagen(respaldo); });
  const t = new THREE.Texture(im); t.flipY = !volteada; t.colorSpace = THREE.NoColorSpace; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true;
  t.anisotropy = renderer ? Math.min(aniso, renderer.capabilities.getMaxAnisotropy()) : 1; t.needsUpdate = true; if (im.close) t.onUpdate = () => { im.close(); t.onUpdate = null; }; return t;
};

let indice = null;
export const datosSalas = () => { indice ||= pide(`${BASE}salas.json?v=${VERSION}`, 'json').catch((err) => { indice = null; throw err; }); return indice; }; // si falla la red, el siguiente intento la vuelve a pedir

// los valores que comparten todas las salas (tiempo, niebla, tamaño de pantalla)
export const comunes = { uT: { value: 0 }, uNiebla: { value: new THREE.Color('#0D0A09') }, uLejos: { value: new THREE.Vector2(30, 90) }, uPx: { value: 900 }, uTexto: { value: 0 } }; // uTexto: celular en «Explorar», las flamas de abajo se apagan para no quedar detrás del texto

export async function cargarSala(nombre, { renderer, celular = false, mosaico = null } = {}) {
  const d = (await datosSalas())[nombre]; if (!d) return null;
  const s = celular ? '-c' : ''; const v = `?v=${VERSION}`;
  const tx = (k, aniso) => textura(`${BASE}${nombre}-${k}${s}.avif${v}`, renderer, aniso, `${BASE}${nombre}-${k}-c.webp${v}`);
  const [bin, tMalla, tPiso, tGente, tProf, tTablas] = await Promise.all([
    pide(`${BASE}${nombre}.bin${v}`, 'arrayBuffer'),
    tx('malla', 4),
    tx('piso', 8),
    d.carteles?.length ? tx(d.tinta ? AGENTE.modo : 'gente', 2) : null,
    d.carteles?.length ? textura(`${BASE}${nombre}-prof.webp${v}`, renderer, 1) : null,
    d.tablas ? tx('tablas', 4) : null,
  ]);
  const g = new THREE.Group(); g.name = nombre;
  const u = { uK: { value: 1 }, uTono: { value: 1 }, uVis: { value: 1 }, ...comunes };

  // ── todo lo fijo ──
  {
    const n = d.malla.v; const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Int16Array(bin, 0, n * 4), 4, true));
    geo.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(bin, n * 8, n * 2), 2, true));
    geo.setIndex(new THREE.BufferAttribute(n < 65536 ? new Uint16Array(bin, n * 12, d.malla.i) : new Uint32Array(bin, n * 12, d.malla.i), 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1.8); // en unidades de la malla (va escalada)
    // el tapete viene en dos tramos horneados con luces distintas: el de la entrada baja a la luz
    // que trae el del mirador donde se juntan (z 5.4; proporción medida en las dos texturas)
    const tap = nombre === 'entrada';
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      uniforms: { ...u, tLuz: { value: tMalla } },
      vertexShader: `varying vec2 vUv, vTap; varying float vD; void main(){ vUv = uv; vTap = ${tap ? `position.yz * ${d.malla.e.toFixed(5)} + vec2(${d.malla.c[1].toFixed(5)}, ${d.malla.c[2].toFixed(5)})` : 'vec2(0.0)'}; vec4 p = modelViewMatrix * vec4(position.xyz, 1.0); vD = -p.z; gl_Position = projectionMatrix * p; }`,
      fragmentShader: `precision highp float; uniform sampler2D tLuz; varying vec2 vUv, vTap; varying float vD; ${LUZ} ${NIEBLA} ${VISTA} void main(){ if (fuera()) discard; vec3 c = luz(texture2D(tLuz, vUv).rgb); ${tap ? 'c *= mix(vec3(0.165, 0.145, 0.24), vec3(1.0), max(smoothstep(5.4, 11.5, vTap.y), step(0.03, vTap.x)));' : ''} gl_FragColor = vec4(conNiebla(c, vD), 1.0); }`,
    }));
    m.position.set(...d.malla.c); m.scale.setScalar(d.malla.e); g.add(m);
  }

  // ── el piso: sus orillas se funden con el piso general de la azotea ──
  {
    const { x, z, w, d: f } = d.piso; const geo = new THREE.PlaneGeometry(w, f); geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      uniforms: { ...u, tLuz: { value: tPiso }, tMos: { value: mosaico }, uCaja: { value: new THREE.Vector4(x, z, w / 2, f / 2) }, uCuna: { value: nombre === 'puerta' ? 0 : nombre === 'entrada' ? 2 : 1 } }, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, depthWrite: nombre === 'puerta', // frente a la puerta no hay piso general que tape las calles de abajo
      vertexShader: 'uniform vec4 uCaja; varying vec2 vUv, vP; varying float vD; void main(){ vUv = uv; vP = position.xz + uCaja.xy; vec4 p = modelViewMatrix * vec4(position, 1.0); vD = -p.z; gl_Position = projectionMatrix * p; }',
      fragmentShader: `precision highp float; uniform sampler2D tLuz, tMos; uniform vec4 uCaja; uniform float uCuna; varying vec2 vUv, vP; varying float vD; uniform float uVis; ${LUZ} ${NIEBLA}
        void main(){ float cu = abs(8.0 - vP.y) * 0.577 - abs(vP.x); vec2 o = uCaja.zw - abs(vP - uCaja.xy);
          float a = smoothstep(-0.4, 1.4, cu) * smoothstep(0.0, 1.2, o.x) * (vP.y < -9.0 ? 1.0 : smoothstep(0.0, 1.4, o.y));
          if (uCuna < 0.5) a = smoothstep(0.0, 2.0, o.x);
          else if (uCuna > 1.5) a = smoothstep(0.0, 3.0, o.x) * smoothstep(0.0, 5.0, vP.y - uCaja.y + uCaja.w);
          // lo fino del mosaico (juntas, flor) se le vuelve a poner encima: de cerca la textura de luz no alcanza
          vec2 um = vec2(vP.x - uCaja.x + uCaja.z, uCaja.y + uCaja.w - vP.y) / 1.6; vec3 de = texture2D(tMos, um).rgb / max(texture2D(tMos, um, 3.5).rgb, vec3(0.002));
          gl_FragColor = vec4(conNiebla(luz(texture2D(tLuz, vUv).rgb) * mix(vec3(1.0), clamp(de, 0.0, 2.5), 0.75 * (1.0 - smoothstep(2.5, 11.0, vD))), vD), a * uVis); }`,
    }));
    m.position.set(x, 0, z); m.renderOrder = -2; g.add(m); // va en la lista de lo opaco y antes que todo: así nada de lo que está encima se corta con él
  }

  // ── la puerta: 20 tablillas de nogal en una sola malla; giran y suben en el sombreador ──
  if (tTablas) {
    const caja = new THREE.BoxGeometry(0.285, 6.27, 0.07); const n = 20; const nv = caja.attributes.position.count; const ni = caja.index.count;
    const po = new Float32Array(n * nv * 3); const no = new Float32Array(n * nv * 3); const ce = new Float32Array(n * nv); const ix = new Uint16Array(n * ni);
    for (let i = 0; i < n; i += 1) { po.set(caja.attributes.position.array, i * nv * 3); no.set(caja.attributes.normal.array, i * nv * 3); ce.fill(-2.85 + i * 0.3, i * nv, (i + 1) * nv); for (let k = 0; k < ni; k += 1) ix[i * ni + k] = caja.index.array[k] + i * nv; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(po, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(no, 3)); geo.setAttribute('aX', new THREE.BufferAttribute(ce, 1)); geo.setIndex(new THREE.BufferAttribute(ix, 1));
    const pu = { uP: { value: 0 }, uFuga: { value: 1 } }; const PZ = 26.97;
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      uniforms: { ...u, ...pu, tLuz: { value: tTablas } },
      vertexShader: `attribute float aX; uniform float uP; varying vec2 vT; varying vec3 vN; varying float vD, vAlto;
        void main(){ float lj = abs(aX); float g = smoothstep(0.008 + lj * 0.0012, 0.036 + lj * 0.0012, uP) * 1.42; float c = cos(g), s = sin(g);
          vT = vec2((aX + position.x + 3.0) / 6.0, (position.y + 3.135) / 6.27); vN = vec3(normal.x * c + normal.z * s, normal.y, normal.z * c - normal.x * s);
          float z = position.z * mix(0.12, 1.0, smoothstep(0.0, 0.5, g)); // cerradas son delgadas: así la rendija se ve pareja en todas, no a puntitos
          vec3 q = vec3(position.x * c + z * s + aX, position.y + 3.165 + smoothstep(0.03 + lj * 0.004, 0.058 + lj * 0.004, uP) * 7.5, z * c - position.x * s + ${PZ.toFixed(2)}); vAlto = q.y;
          vec4 p = modelViewMatrix * vec4(q, 1.0); vD = -p.z; gl_Position = projectionMatrix * p; }`,
      fragmentShader: `precision highp float; uniform sampler2D tLuz; uniform float uFuga; varying vec2 vT; varying vec3 vN; varying float vD, vAlto; uniform float uP; ${LUZ} ${NIEBLA}
        void main(){ vec3 c = luz(texture2D(tLuz, vT, (1.0 - abs(vN.z)) * 5.0).rgb); c *= mix(0.3, 1.0, clamp(vN.z, 0.0, 1.0)) * mix(1.0, smoothstep(0.0, 0.09, vT.y), smoothstep(0.01, 0.026, uP));
          // al girar, el canto y la cara de adentro agarran la luz cálida que sale
          c += (c * 6.0 + vec3(0.02, 0.008, 0.002)) * vec3(1.0, 0.55, 0.24) * (1.0 - abs(vN.z)) * uFuga * (0.35 + exp(-vAlto * 0.6)); gl_FragColor = vec4(conNiebla(c, vD), 1.0); }`,
    }));
    m.frustumCulled = false; g.add(m);
    // la lumbre de adentro, detrás de las tablillas. En reposo solo asoma por abajo (más alta hacia las orillas: el centro queda en calma para que se lea
    // el logo) y TAPA lo de atrás: por las rendijas se colaban focos y cielo, del mismo grueso que las letras. Al bajar sube como fuego, llena la puerta y se deshace.
    const cg = new THREE.PlaneGeometry(6.8, 7.2); cg.translate(0, 3.55, PZ - 0.06);
    const co = new THREE.Mesh(cg, new THREE.ShaderMaterial({ uniforms: { ...comunes, ...pu }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `precision highp float; uniform float uT, uP, uFuga; varying vec2 vP;
        void main(){ float x = vP.x / 3.05; float x2 = min(x * x, 1.2); float k = floor((vP.x + 2.85) / 0.3); float sube = smoothstep(0.0, 0.013, uP); // k = qué rendija es: cada una arde a su paso
          float alto = mix((0.3 + 0.62 * x2) * (1.0 + 0.15 * sin(uT * 0.9 + k * 2.4) + 0.07 * sin(uT * 2.3 + k * 5.3)), 1.61, sube);
          float orilla = smoothstep(0.5, 1.0, length(vec2(x * 1.02, (vP.y - 2.4) / 3.4))); // fuera del óvalo del logo sí quedan apenas encendidas
          float a = (2.6 * exp(-max(vP.y, 0.0) / alto) + 0.34 * mix(0.8 * orilla, 1.0, sube)) * (1.0 - 0.45 * x2) * (0.93 + 0.07 * sin(uT * 1.3 + vP.x * 1.7));
          gl_FragColor = vec4(vec3(1.0, 0.47, 0.16) * a * uFuga, 1.0 - smoothstep(0.009, 0.02, uP)); }` }));
    co.renderOrder = 6; g.add(co); g.userData.puerta = pu; g.userData.cortina = co;
  }

  // ── carteles: un cuadro por persona o planta, siempre de cara a la cámara ──
  if (tGente) {
    const n = d.carteles.length; const pos = new Float32Array(n * 12); const uv = new Float32Array(n * 8); const cen = new Float32Array(n * 12); const vida = new Float32Array(n * 8); const idx = [];
    d.carteles.forEach((c, i) => {
      const [u0, u1] = c.u; const [v0, v1] = c.v; const [a, b, e, f] = c.r;
      pos.set([u0, v0, 0, u1, v0, 0, u1, v1, 0, u0, v1, 0], i * 12); uv.set([a, 1 - f, e, 1 - f, e, 1 - b, a, 1 - b], i * 8);
      for (let k = 0; k < 4; k += 1) { cen.set([c.p[0], 0, c.p[1]], (i * 4 + k) * 3); vida.set([c.vivo ? 1 : 0, (i * 1.7) % 6.28], (i * 4 + k) * 2); }
      idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setAttribute('aCentro', new THREE.BufferAttribute(cen, 3)); geo.setAttribute('aVida', new THREE.BufferAttribute(vida, 2)); geo.setIndex(idx);
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.5, d.piso.z), 13);
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      uniforms: { ...u, tLuz: { value: tGente }, tProf: { value: tProf } }, transparent: true, depthWrite: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `attribute vec3 aCentro; attribute vec2 aVida; uniform float uT; varying vec2 vUv, vPz; varying float vD;
        void main(){ vUv = uv; vec3 c = (modelMatrix * vec4(aCentro, 1.0)).xyz; vec2 h = normalize(cameraPosition.xz - c.xz); vec3 lado = vec3(h.y, 0.0, -h.x);
          // respiran apenas: los hombros suben un par de milímetros y el peso cambia de pie
          float alto = position.y; float r = aVida.x * alto; vec3 w = c + lado * (position.x + r * 0.0035 * sin(uT * 0.7 + aVida.y)) + vec3(0.0, alto + r * 0.0022 * sin(uT * 1.6 + aVida.y * 2.0), 0.0);
          vec4 p = viewMatrix * vec4(w, 1.0); vD = -p.z; vPz = vec2(projectionMatrix[2][2], projectionMatrix[3][2]); gl_Position = projectionMatrix * p; }`,
      fragmentShader: `precision highp float; uniform sampler2D tLuz, tProf; varying vec2 vUv, vPz; varying float vD; ${LUZ} ${NIEBLA} ${VISTA}
        void main(){ vec4 t = texture2D(tLuz, vUv); if (t.a < 0.02 || fuera()) discard;
          // qué tan cerca está de verdad este punto (la mano sobre la mesa, el pie detrás del caballete)
          float z = vD - (texture2D(tProf, vUv).g * 255.0 / 127.5 - 1.0) - 0.025; gl_FragDepth = clamp((-vPz.x * z + vPz.y) / z * 0.5 + 0.5, 0.0, 1.0);
          gl_FragColor = vec4(conNiebla(luz(t.rgb), vD) * mix(1.0, t.a, smoothstep(uLejos.x, uLejos.y, vD)), t.a); }`,
    }));
    m.renderOrder = 3; m.frustumCulled = true; g.add(m);
  }

  // ── focos de las series, velas, farolitos y apliques ──
  {
    const p = []; const a = []; const gi = []; // a: tamaño, tipo, fase · gi: las de los candelabros van pegadas a su cartel (a un lado, al frente, brillo)
    (d.cuerdas || []).forEach(([p0, p1, n, comba, k], c) => { for (let i = 0; i < n; i += 1) { const t = (i + 0.5) / n; p.push(...[0, 1, 2].map((j) => p0[j] + (p1[j] - p0[j]) * t - (j === 1 ? Math.sin(t * Math.PI) * comba + 0.06 : 0))); a.push(0.3 * k, 0, i * 1.3 + c); gi.push(0, 0, 1); } });
    (d.flamas || []).forEach(([x, y, z, tam, tipo, lado = 0, frente = 0, brillo = 1], i) => { p.push(x, y, z); gi.push(lado, frente, brillo); a.push(tipo === 0 ? tam * 3.4 : tam * 2.4, tipo + 1, i * 2.1); });
    if (p.length) {
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('aFoco', new THREE.Float32BufferAttribute(a, 3)); geo.setAttribute('aGira', new THREE.Float32BufferAttribute(gi, 3)); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 2, d.piso.z), 14);
      const m = new THREE.Points(geo, new THREE.ShaderMaterial({
        uniforms: { ...u, uFocos: { value: 1 }, uTexto: comunes.uTexto }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: `attribute vec3 aFoco, aGira; uniform float uT, uPx, uTexto; varying float vT, vF; varying float vL;
          void main(){ vT = aFoco.y; vF = aFoco.z; vec3 q = position; if (aFoco.y < 0.5) { q.x += 0.02 * sin(uT * 0.6 + aFoco.z * 0.3); q.y += 0.006 * sin(uT * 0.9 + aFoco.z * 0.5); }
            vec4 w = modelMatrix * vec4(q, 1.0); vec2 h = normalize(cameraPosition.xz - w.xz); w.xz += vec2(h.y, -h.x) * aGira.x;
            vec4 p = viewMatrix * w; float s = aFoco.x * uPx / -p.z; gl_PointSize = clamp(s, 2.0, 420.0); vL = min(1.0, s / 2.0) * (aFoco.y > 1.5 && aFoco.y < 2.5 ? smoothstep(0.6, 2.4, -p.z) : 1.0) * aGira.z; gl_Position = projectionMatrix * p; vL *= mix(1.0, smoothstep(-0.58, -0.46, gl_Position.y / gl_Position.w), uTexto);
            if (aGira.x != 0.0) { float z = -p.z - aGira.y - 0.03; gl_Position.z = (projectionMatrix[3][2] - projectionMatrix[2][2] * z) / z * gl_Position.w; } }`, // se tapa según qué tan cerca está su vela, no el cartel
        fragmentShader: `precision highp float; uniform float uT, uK, uTono, uFocos, uVis; varying float vT, vF, vL;
          float az(float x){ return fract(sin(x * 91.7) * 43758.5); } float ru(float x){ float i = floor(x); float f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(az(i), az(i + 1.0), f); }
          void main(){ vec2 q = gl_PointCoord * 2.0 - 1.0; q.y = -q.y; float d = length(q); vec3 c = vec3(0.0); float t = uT;
            if (vT < 0.5) { float nu = (1.0 - smoothstep(0.13, 0.2, d)); float ha = pow(max(0.0, 1.0 - d), 3.2); c = nu * vec3(5.2, 3.0, 1.45) + ha * vec3(0.62, 0.29, 0.1); c *= 0.94 + 0.06 * sin(t * 2.0 + vF * 3.0); }
            else if (vT < 1.5) { // vela: gota que baila
              float f = ru(t * 7.0 + vF * 13.0); q.x += (f - 0.5) * 0.10 * (q.y + 0.4) + sin(t * 3.0 + vF) * 0.02; float y = (q.y + 0.34) / (0.62 + 0.1 * f); float an = 0.17 * sqrt(max(0.0, y)) * (1.0 - y) * 2.3; float g = (y > 0.0 && y < 1.0) ? (1.0 - smoothstep(an * 0.35, an, abs(q.x))) : 0.0;
              c = g * mix(vec3(6.0, 3.6, 1.5), vec3(5.0, 1.9, 0.5), clamp(y, 0.0, 1.0)); c += pow(max(0.0, 1.0 - d), 3.0) * vec3(0.7, 0.29, 0.08) * (0.8 + 0.35 * f); }
            else { float f = 0.86 + 0.14 * ru(t * 4.0 + vF * 7.0); float ha = pow(max(0.0, 1.0 - d), vT > 2.5 ? 3.4 : 2.6); c = ha * (vT > 3.5 ? vec3(0.5, 0.1, 0.02) : vec3(0.3, 0.125, 0.036)) * f; }
            gl_FragColor = vec4(c * vL * uFocos * uVis, 1.0); }`,
      }));
      m.renderOrder = 4; g.add(m); g.userData.focos = m.material.uniforms.uFocos;
    }
  }
  g.userData = { ...g.userData, datos: d, uK: u.uK, uTono: u.uTono, uVis: u.uVis, texturas: [tMalla, tPiso, tGente, tProf, tTablas].filter(Boolean) };
  return g;
}
