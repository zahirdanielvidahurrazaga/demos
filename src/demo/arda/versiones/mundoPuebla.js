// ─────────────────────────────────────────────────────────────────────────────
// EL MUNDO DE AFUERA (19-dic-2026): lo que se ve desde la terraza de Casa Arda,
// modelado con la vista REAL. La terraza está en La Noria, junto al río Atoyac,
// en un edificio de 3–4 pisos (≈12 m). La Estrella queda a ≈450 m al
// sur-suroeste: primero casas de 2–3 pisos con sus tinacos, luego la franja
// oscura de árboles del río, el viaducto Atlixcáyotl con sus coches, el
// centro comercial de Angelópolis, la Estrella y detrás las torres (la curva
// azul que sale en sus fotos). Los volcanes quedan a la derecha (al oeste).
//
// Sustituye a las pantallas pintadas: TODAS las salas miran este mismo mundo.
// Origen del grupo = piso de la terraza (y 0), mirando hacia -z. La calle está
// en y = CALLE. Sin niebla de three: la bruma se hornea en cada color por
// distancia (así la niebla del pabellón no se come la ciudad).
// ─────────────────────────────────────────────────────────────────────────────
import * as THREE from 'three';
import { azar } from './cine';
import { crearCiudad } from './ciudad3d';
import { textura } from './horneado';
import { brillo, puntoSuave } from './piezas3d';
import { crearEstrellaPuebla } from './estrellaPuebla';

export const CALLE = -12;
// la Estrella: real a ≈450 m; la acercamos a ≈340 para que pese como en sus fotos
const EST = { x: -25, z: -340 };
const BRUMA = new THREE.Color('#2A2140');
const OCASO = 0.15; // cuánto queda del atardecer en la Terraza privada (0 = noche, 1 = atardecer)

// paletas del cielo por momento (top · medio · horizonte)
export const CIELOS = {
  noche: ['#02030A', '#0C1030', '#3B2A4C'],
  neon: ['#010006', '#08031A', '#26093C'],
  tarde: ['#16224E', '#5A4478', '#F2955A'],
  ocaso: ['#070B22', '#251E48', '#8A4A52'], // la última luz: la noche con un resto del atardecer
};

// cielos: carpeta con cielo-noche.webp y cielo-tarde.webp (fotos CC0 ya con el color de la
// escena: scripts/arda/pabellon/cielos.py). Mientras llegan, o sin ellas, queda el degradado.
export function crearMundo({ cielos = '' } = {}) {
  const g = new THREE.Group(); const r = azar(4521);
  const mats = []; // materiales que se apagan con la Noche Neón
  const apagable = (m) => { m.userData.base = m.color.clone(); mats.push(m); return m; };

  // ── cielo: domo con degradado + resplandor de la ciudad en el horizonte ──
  const uCielo = { uTop: { value: new THREE.Color(CIELOS.noche[0]) }, uMid: { value: new THREE.Color(CIELOS.noche[1]) }, uHor: { value: new THREE.Color(CIELOS.noche[2]) } };
  const uFotos = { tNoche: { value: null }, tTarde: { value: null }, uFoto: { value: new THREE.Vector2() }, uTarde: { value: 0 }, uLuz: { value: 1 }, uT: { value: 0 } };
  // cada foto cubre 160° × 60°; az0 = hacia dónde cae su centro (la Estrella está en -4°)
  const FOTO = `uniform sampler2D tNoche, tTarde; uniform vec2 uFoto; uniform float uT;
    vec4 foto(sampler2D t, vec3 d, float az0){ vec2 q = vec2((degrees(atan(d.x, -d.z)) - az0 + 5.0 * sin(uT * 0.02)) / 160.0 + 0.5, (degrees(asin(clamp(d.y, -1.0, 1.0))) + 4.0) / 60.0);
      vec3 s = texture2D(t, q).rgb; return vec4(s * s * s * 4.0, (1.0 - smoothstep(0.34, 0.5, abs(q.x - 0.5))) * (1.0 - smoothstep(0.84, 1.0, q.y))); }`;
  const CIELO = `uniform vec3 uTop,uMid,uHor; uniform float uTarde, uLuz; ${FOTO}
    vec3 cieloEn(vec3 d){ float h = d.y; vec3 c = mix(uHor, uMid, smoothstep(-0.02, 0.16, h)); c = mix(c, uTop, smoothstep(0.16, 0.7, h));
      c += uHor * 0.35 * exp(-abs(h) * 30.0);
      if (uFoto.x > 0.0) { vec3 n = c; vec4 a = foto(tNoche, d, -14.0); n = mix(c, a.rgb * uLuz, a.a * uFoto.x);
        if (uTarde > 0.001 && uFoto.y > 0.0) { vec4 b = foto(tTarde, d, -19.0); n = mix(n, mix(c, b.rgb, b.a * uFoto.y), uTarde); } c = n; }
      return c; }`;
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(1600, 48, 32), new THREE.ShaderMaterial({
    uniforms: { ...uCielo, ...uFotos }, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `varying vec3 vP; ${CIELO}
      void main(){ gl_FragColor = vec4(cieloEn(normalize(vP)), 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  cielo.renderOrder = -10; g.add(cielo);
  const fotos = !cielos ? Promise.resolve(uFotos) : Promise.all(
    [['noche', 'tNoche', 'x'], ['tarde', 'tTarde', 'y']].map(([n, k, e]) => textura(`${cielos}cielo-${n}.avif`, null, 1, `${cielos}cielo-${n}.webp`)
      .then((t) => { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; uFotos[k].value = t; uFotos.uFoto.value[e] = 1; }).catch(() => {})), // sin foto queda el degradado
  ).then(() => uFotos);

  // estrellas: titilan apenas y las nubes las tapan
  const estrellasN = 900; const ep = new Float32Array(estrellasN * 3); const ef = new Float32Array(estrellasN * 2);
  for (let i = 0; i < estrellasN; i += 1) { const a = r() * Math.PI * 2; const h = 0.12 + r() * 0.88; const rr = Math.sqrt(1 - h * h); ep.set([Math.cos(a) * rr * 1500, h * 1500, Math.sin(a) * rr * 1500], i * 3); ef.set([r() ** 3, r() * 6.28], i * 2); }
  const matEstrellas = new THREE.ShaderMaterial({ uniforms: { ...uFotos, uOp: { value: 0.55 }, uPx: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec2 aE; uniform float uPx; varying float vA; ${FOTO}
      void main(){ vA = 0.35 + 0.9 * aE.x; if (uFoto.x > 0.0) { vec4 a = foto(tNoche, normalize(position), -14.0); vA *= mix(1.0, (1.0 - smoothstep(0.018, 0.05, dot(a.rgb, vec3(0.3, 0.5, 0.2)))), a.a); }
        vA *= 0.8 + 0.2 * sin(uT * (1.0 + aE.x * 2.0) + aE.y); gl_PointSize = (1.3 + aE.x * 1.5) * uPx; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: 'uniform float uOp; varying float vA; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vec3(0.85, 0.9, 1.0) * vA * uOp * (1.0 - smoothstep(0.3, 1.0, d)), 1.0); }' });
  { const ge = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(ep, 3)).setAttribute('aE', new THREE.BufferAttribute(ef, 2)); const pe = new THREE.Points(ge, matEstrellas); pe.renderOrder = -9; pe.onBeforeRender = (q) => { matEstrellas.uniforms.uPx.value = q.getPixelRatio(); }; g.add(pe); }

  // ── LOS VOLCANES (22-dic): el Popo y el Izta con su silueta REAL vista desde la terraza, sacada del
  // relieve (scripts/arda/pabellon/volcanes.py). La textura trae datos, no colores: sol rasante, luz del
  // cielo, bruma y orilla; aquí se pintan según la hora y la bruma toma el color del cielo de atrás. Están
  // más juntos a la Estrella de lo que son (62° en la realidad, 24° aquí) para que quepan en la toma de
  // Talleres, y crecidos como los ve un telefoto. La fumarola sale del cráter y se va con el viento.
  if (cielos) {
    const AZ = [47, 97]; const EL = [-0.15, 4.9]; const KA = 1.25; const KE = 1.7; const POPO = 24; const a0 = POPO + (AZ[0] - 62.4) * KA; const a1 = POPO + (AZ[1] - 62.4) * KA;
    const n = 48; const R = 1400; const v = []; const q = []; const ix = []; const g2r = Math.PI / 180;
    for (let i = 0; i <= n; i += 1) { const a = a0 + ((a1 - a0) * i) / n; [EL[0] * KE, 13].forEach((e) => { v.push(Math.sin(a * g2r) * R, 1.7 + Math.tan(e * g2r) * R, -Math.cos(a * g2r) * R); q.push(a, e); }); if (i < n) { const b = i * 2; ix.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); } }
    const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(v, 3)).setAttribute('aQ', new THREE.Float32BufferAttribute(q, 2)).setIndex(ix);
    const mat = new THREE.ShaderMaterial({ uniforms: { ...uCielo, ...uFotos, tVol: { value: null } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false,
      vertexShader: 'attribute vec2 aQ; varying vec2 vQ; void main(){ vQ = aQ; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec2 vQ; uniform sampler2D tVol; uniform vec3 uHor; uniform float uTarde, uLuz, uT;
        float az(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
        float ru(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(az(i), az(i + vec2(1.0, 0.0)), f.x), mix(az(i + vec2(0.0, 1.0)), az(i + vec2(1.0, 1.0)), f.x), f.y); }
        float nube(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * ru(p); p = p * 2.03 + 17.1; a *= 0.5; } return s; }
        void main(){
          vec4 r = texture2D(tVol, vec2((vQ.x - ${a0.toFixed(3)}) / ${(a1 - a0).toFixed(3)}, (vQ.y - ${(EL[0] * KE).toFixed(4)}) / ${((EL[1] - EL[0]) * KE).toFixed(4)}));
          float cerro = vQ.y < ${(EL[1] * KE - 0.05).toFixed(3)} ? smoothstep(0.2, 0.8, r.a) : 0.0;
          cerro *= smoothstep(${(a0 + 0.5).toFixed(2)}, ${(a0 + 9).toFixed(2)}, vQ.x) * smoothstep(${a1.toFixed(2)}, ${(a1 - 6).toFixed(2)}, vQ.x);
          float nv = r.g * r.g; vec3 bruma = mix(uHor * 0.42 * uLuz, mix(vec3(0.62, 0.20, 0.09), vec3(0.25, 0.115, 0.15), smoothstep(6.0, 26.0, vQ.x)), uTarde);
          vec3 noche = (vec3(0.006, 0.006, 0.014) + nv * vec3(0.045, 0.052, 0.090) + r.r * vec3(0.026, 0.030, 0.052)) * uLuz;
          vec3 tarde = vec3(0.022, 0.010, 0.034) + r.g * vec3(0.050, 0.026, 0.062) + nv * vec3(0.46, 0.32, 0.50) + r.r * vec3(1.35, 0.48, 0.24);
          vec3 c = mix(mix(noche, tarde, uTarde), bruma, r.b * r.b * mix(0.55, 0.78, uTarde)); // la cima limpia, la falda se pierde
          // la fumarola: sale del cráter, sube y se acuesta con el viento hacia la Estrella
          float hu = 0.0; vec3 ch = vec3(0.0); vec2 k = vec2(${(POPO + 0.1).toFixed(2)} - vQ.x, vQ.y - ${(4.13 * KE).toFixed(2)});
          if (k.x > -0.6 && k.x < 17.0 && k.y > -0.8) {
            float x = max(k.x, 0.0); float eje = 1.45 * (1.0 - exp(-x * 0.62)) + 0.06 * x; float an = 0.22 + 0.44 * pow(x, 0.70); float y = (k.y - eje) / an;
            vec2 m = vec2(x * 1.25 / (1.0 + 0.10 * x) - uT * 0.055, y * 0.72); float f = nube(m * 1.2 + nube(m * 0.8 + 5.0) * 1.1);
            hu = exp(-y * y * 1.1) * smoothstep(0.26, 0.66, f + 0.14 * exp(-x)) * smoothstep(-0.12, 0.25, k.x + 0.12 * k.y) * (1.0 - smoothstep(4.0, 16.0, x)) * mix(0.55, 0.92, uTarde);
            float lu = smoothstep(0.36, 0.78, f) * (0.62 + 0.38 * clamp(y, -1.0, 1.0));
            ch = mix(mix(vec3(0.016, 0.014, 0.028), vec3(0.060, 0.052, 0.085), lu) * uLuz, mix(vec3(0.26, 0.13, 0.19), vec3(1.55, 0.80, 0.55), lu), uTarde);
          }
          float a = cerro + hu * (1.0 - cerro); if (a < 0.004) discard;
          gl_FragColor = vec4((c * cerro + ch * hu * (1.0 - cerro)) / a, a);
          #include <colorspace_fragment>
        }` });
    const volcanes = new THREE.Mesh(geo, mat); volcanes.frustumCulled = false; volcanes.renderOrder = -8; volcanes.visible = false; g.add(volcanes);
    textura(`${cielos}volcanes.avif`, null, 1, `${cielos}volcanes.webp`).then((t) => { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; mat.uniforms.tVol.value = t; volcanes.visible = true; }).catch(() => {}); // sin archivo, solo se ven los cerros
  }

  // ── suelo de la ciudad ──
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshBasicMaterial({ color: '#06050A', fog: false }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.y = CALLE - 0.2; g.add(suelo);

  // ── la ciudad real (OSM): calles, río, parques, edificios, casas, coches ──
  const ciudad = crearCiudad({ CALLE, bruma: BRUMA, cielo: uCielo, hueco: { x: EST.x, z: EST.z, r: 52 } });
  ciudad.puntos.forEach((m) => { m.map = puntoSuave(); apagable(m); });
  g.add(ciudad.grupo);

  // ── 5 · LA ESTRELLA: 80 m de alto, 69 de diámetro, a ≈450 m ──
  const estrella = crearEstrellaPuebla(); ciudad.tenir(estrella.luz, EST);
  estrella.grupo.position.set(EST.x, CALLE + 45, EST.z); estrella.grupo.rotation.y = 0.22; g.add(estrella.grupo);
  // el parque al pie: faroles redondos
  {
    const n = 40; const fp = new Float32Array(n * 3);
    for (let i = 0; i < n; i += 1) { const a = (i / n) * Math.PI * 2; fp.set([EST.x + Math.cos(a) * 46, CALLE + 3, EST.z + Math.sin(a) * 26], i * 3); }
    g.add(new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(fp, 3)), apagable(new THREE.PointsMaterial({ size: 1.4, map: puntoSuave(), color: brillo('#FFF1DC', 0.8), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))));
  }

  // LA TORRE DE FRANJAS (la que sale detrás de la Estrella en sus fotos): esbelta,
  // se angosta hacia arriba, con bandas de luz fría piso por piso
  {
    const c = document.createElement('canvas'); c.width = 512; c.height = 1024; const x = c.getContext('2d');
    const gr = x.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, '#2B3A78'); gr.addColorStop(0.5, '#141B3E'); gr.addColorStop(1, '#0B0F22'); x.fillStyle = gr; x.fillRect(0, 0, 512, 1024);
    const rr = azar(808);
    for (let y = 8; y < 1024; y += 24) { const k = 0.55 + rr() * 0.45; x.fillStyle = `rgba(200,220,255,${k})`; x.fillRect(0, y, 512, 4); x.fillStyle = 'rgba(120,150,255,0.18)'; x.fillRect(0, y - 3, 512, 10); }
    for (let i = 0; i < 260; i += 1) { x.fillStyle = `rgba(255,236,205,${0.3 + rr() * 0.6})`; x.fillRect(Math.floor(rr() * 32) * 16 + 2, Math.floor(rr() * 42) * 24 + 13, 11, 6); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const geo = new THREE.CylinderGeometry(6.5, 15, 150, 48, 1, true); geo.scale(1, 1, 0.6); geo.translate(0, 75, 0);
    const torre = new THREE.Mesh(geo, apagable(new THREE.MeshBasicMaterial({ map: t, color: '#E6E4F2' })));
    torre.position.set(EST.x + 68, CALLE, EST.z - 210); g.add(torre);
    const remate = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.6, 22, 6), new THREE.MeshBasicMaterial({ color: '#1A1F33' })); remate.position.set(EST.x + 68, CALLE + 161, EST.z - 210); g.add(remate);
  }

  // cerros lejanos con bruma: el horizonte deja de ser una regla plana
  {
    const c = document.createElement('canvas'); c.width = 2048; c.height = 128; const x = c.getContext('2d'); const rr = azar(1313);
    const capa = (y0, amp, col, paso) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, 128); let v = 0; for (let i = 0; i <= 2048; i += paso) { v += (rr() - 0.5) * amp * 0.5; v *= 0.92; x.lineTo(i, y0 - Math.abs(Math.sin(i * 0.004 + rr() * 0.2)) * amp - v); } x.lineTo(2048, 128); x.fill(); };
    capa(112, 26, 'rgba(34,26,52,0.9)', 16); capa(120, 14, 'rgba(14,11,24,1)', 12);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.x = 3;
    const anillo = new THREE.Mesh(new THREE.CylinderGeometry(3800, 3800, 220, 96, 1, true, Math.PI * 0.55, Math.PI * 0.9), new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.BackSide, depthWrite: false, fog: false }));
    // crestas a ≈60 m sobre la terraza a 3.8 km: ≈1° sobre el horizonte
    anillo.position.y = 98; anillo.renderOrder = -8; g.add(anillo);
  }

  g.traverse((o) => { if (o.material && !Array.isArray(o.material)) o.material.fog = false; });

  // ── estado ──
  const objetivo = { top: new THREE.Color(), mid: new THREE.Color(), hor: new THREE.Color() };
  let enNeon = -9; let luz = 1; // 1 = ciudad prendida, ~0.15 = apagón de la Noche Neón
  return {
    grupo: g, estrella, fotos, // fotos: promesa con las texturas del cielo
    get conFoto() { return uFotos.uFoto.value.y > 0; },
    posEstrella: (v = new THREE.Vector3()) => estrella.grupo.getWorldPosition(v),
    // cielo: nombre de paleta; apagon 0..1; dt para suavizar
    actualizar(t, dt, { cielo: nombre = 'noche', apagon = 0 } = {}) {
      const [a, b, c] = CIELOS[nombre] || CIELOS.noche; const k = 1 - Math.exp(-dt * 1.4);
      objetivo.top.set(a); objetivo.mid.set(b); objetivo.hor.set(c);
      uCielo.uTop.value.lerp(objetivo.top, k); uCielo.uMid.value.lerp(objetivo.mid, k); uCielo.uHor.value.lerp(objetivo.hor, k);
      matEstrellas.uniforms.uOp.value += ((nombre === 'tarde' ? 0.04 : nombre === 'ocaso' ? 0.45 : 0.75) - matEstrellas.uniforms.uOp.value) * k;
      uFotos.uTarde.value += ((nombre === 'tarde' ? 1 : nombre === 'ocaso' ? OCASO : 0) - uFotos.uTarde.value) * k; uFotos.uLuz.value += ((nombre === 'neon' ? 0.42 : 1) - uFotos.uLuz.value) * k; uFotos.uT.value = t;
      luz = 1 - apagon * 0.88;
      mats.forEach((m) => m.color.copy(m.userData.base).multiplyScalar(luz));
      if (apagon > 0.5) enNeon = t; // el apagón parpadea dos veces: la Estrella cambia una sola vez y espera
      estrella.actualizar(t, t - enNeon < 0.9 ? 'neon' : 'ciclo');
      ciudad.actualizar(t, dt, luz);
    },
  };
}
