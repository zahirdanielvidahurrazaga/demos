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
import { brillo, crearEstrella, puntoSuave } from './piezas3d';

export const CALLE = -12;
// la Estrella: real a ≈450 m; la acercamos a ≈340 para que pese como en sus fotos
const EST = { x: -25, z: -340 };
const BRUMA = new THREE.Color('#2A2140');

// paletas del cielo por momento (top · medio · horizonte)
export const CIELOS = {
  noche: ['#02030A', '#0C1030', '#3B2A4C'],
  neon: ['#010006', '#08031A', '#26093C'],
  tarde: ['#16224E', '#5A4478', '#F2955A'],
};

export function crearMundo() {
  const g = new THREE.Group(); const r = azar(4521);
  const mats = []; // materiales que se apagan con la Noche Neón
  const apagable = (m) => { m.userData.base = m.color.clone(); mats.push(m); return m; };

  // ── cielo: domo con degradado + resplandor de la ciudad en el horizonte ──
  const uCielo = { uTop: { value: new THREE.Color(CIELOS.noche[0]) }, uMid: { value: new THREE.Color(CIELOS.noche[1]) }, uHor: { value: new THREE.Color(CIELOS.noche[2]) } };
  const cielo = new THREE.Mesh(new THREE.SphereGeometry(1600, 32, 20), new THREE.ShaderMaterial({
    uniforms: uCielo, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform vec3 uTop,uMid,uHor; varying vec3 vP;
      void main(){ float h = normalize(vP).y; vec3 c = mix(uHor, uMid, smoothstep(-0.02, 0.16, h)); c = mix(c, uTop, smoothstep(0.16, 0.7, h));
        c += uHor * 0.35 * exp(-abs(h) * 30.0); gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  cielo.renderOrder = -10; g.add(cielo);

  const estrellasN = 700; const ep = new Float32Array(estrellasN * 3);
  for (let i = 0; i < estrellasN; i += 1) { const a = r() * Math.PI * 2; const h = 0.12 + r() * 0.88; const rr = Math.sqrt(1 - h * h); ep.set([Math.cos(a) * rr * 1500, h * 1500, Math.sin(a) * rr * 1500], i * 3); }
  const matEstrellas = new THREE.PointsMaterial({ size: 1.5, sizeAttenuation: false, color: '#ffffff', transparent: true, opacity: 0.55, depthWrite: false, fog: false });
  g.add(new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(ep, 3)), matEstrellas));

  // ── volcanes al oeste (a la derecha de la Estrella): Popo con su fumarola e Izta ──
  {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const x = c.getContext('2d');
    const cerro = (cx, ancho, alto, picos) => { x.beginPath(); x.moveTo(cx - ancho, 256); picos.forEach(([px, py]) => x.lineTo(cx + px * ancho, 256 - py * alto)); x.lineTo(cx + ancho, 256); x.fill(); };
    x.fillStyle = '#120F22';
    cerro(330, 300, 200, [[-0.55, 0.45], [-0.12, 0.96], [0.08, 0.97], [0.55, 0.42]]); // Popocatépetl
    cerro(760, 300, 150, [[-0.7, 0.4], [-0.35, 0.82], [-0.1, 0.9], [0.15, 0.95], [0.4, 0.8], [0.7, 0.45]]); // Iztaccíhuatl
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(150,150,190,0.22)'; x.fillRect(0, 0, 1024, 70); // nieve que apenas se ve
    x.globalCompositeOperation = 'source-over'; x.filter = 'blur(10px)'; x.fillStyle = 'rgba(90,80,120,0.25)'; x.beginPath(); x.ellipse(350, 30, 60, 22, -0.3, 0, Math.PI * 2); x.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const v = new THREE.Mesh(new THREE.PlaneGeometry(900, 225), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false }));
    v.position.set(1050, 90, -700); v.lookAt(0, 90, 0); v.renderOrder = -9; g.add(v);
  }

  // ── suelo de la ciudad ──
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshBasicMaterial({ color: '#06050A', fog: false }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.y = CALLE - 0.2; g.add(suelo);

  // ── la ciudad real (OSM): calles, río, parques, edificios, casas, coches ──
  const ciudad = crearCiudad({ CALLE, bruma: BRUMA, cielo: uCielo, hueco: { x: EST.x, z: EST.z, r: 52 } });
  ciudad.puntos.forEach((m) => { m.map = puntoSuave(); apagable(m); });
  g.add(ciudad.grupo);

  // ── 5 · LA ESTRELLA: 80 m de alto, 69 de diámetro, a ≈450 m ──
  const estrella = crearEstrella({ radio: 34.5, intensidad: 0.95 });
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
  let luz = 1; // 1 = ciudad prendida, ~0.15 = apagón de la Noche Neón
  return {
    grupo: g, estrella,
    posEstrella: (v = new THREE.Vector3()) => estrella.grupo.getWorldPosition(v),
    // cielo: nombre de paleta; apagon 0..1; dt para suavizar
    actualizar(t, dt, { cielo: nombre = 'noche', apagon = 0 } = {}) {
      const [a, b, c] = CIELOS[nombre] || CIELOS.noche; const k = 1 - Math.exp(-dt * 1.4);
      objetivo.top.set(a); objetivo.mid.set(b); objetivo.hor.set(c);
      uCielo.uTop.value.lerp(objetivo.top, k); uCielo.uMid.value.lerp(objetivo.mid, k); uCielo.uHor.value.lerp(objetivo.hor, k);
      matEstrellas.opacity += ((nombre === 'tarde' ? 0.06 : 0.55) - matEstrellas.opacity) * k;
      luz = 1 - apagon * 0.88;
      mats.forEach((m) => m.color.copy(m.userData.base).multiplyScalar(luz));
      estrella.actualizar(t, apagon > 0.5 ? 'neon' : 'ciclo');
      ciudad.actualizar(t, dt, luz);
    },
  };
}
