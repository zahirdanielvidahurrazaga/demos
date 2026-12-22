// ─────────────────────────────────────────────────────────────────────────────
// A · LA NOCHE EN 7 CAPÍTULOS (concepto tomado de brand.ivress.co.jp):
// un cortometraje oscuro, siluetas y UNA luz cálida. La cámara no camina como
// en un juego: cada capítulo es una toma compuesta y el scroll la empuja.
// 01 La calle → 02 La puerta sin letrero → 03 La subida (destello) →
// 04 La Estrella → 05 El lienzo → 06 La cena → 07 Te vas con tu cuadro.
// ─────────────────────────────────────────────────────────────────────────────
import * as THREE from 'three';
import { azar, ciclo, clave, crearCine, liberar } from './cine';
import { brillo, caballete, ciudad, crearEstrella, figura, puntoSuave, serieFocos } from './piezas3d';

export function montarNoche(contenedor, { neon = false } = {}) {
  const cine = crearCine(contenedor, { grano: 0.09, vineta: 0.75, brillo: 1.2 });
  const escena = new THREE.Scene();
  escena.background = new THREE.Color('#05060B');
  escena.fog = new THREE.FogExp2('#0A0D18', 0.035);
  const camara = new THREE.PerspectiveCamera(42, 1, 0.1, 2000);
  cine.alMedir((w, h) => { camara.aspect = w / h; camara.fov = w < h ? 58 : 42; camara.updateProjectionMatrix(); });
  escena.add(new THREE.HemisphereLight('#3A4470', '#000000', 0.35));
  const r = azar(7);

  // ── 01 LA CALLE: muros oscuros, ventanas cálidas, gente que pasa ──
  const muro = new THREE.MeshStandardMaterial({ color: '#15141A', roughness: 1 });
  const ventanaMat = new THREE.MeshBasicMaterial({ color: brillo('#FFB060', 1.6) });
  [-1, 1].forEach((lado) => {
    for (let i = 0; i < 9; i += 1) {
      const alto = 6 + r() * 9; const largo = 4 + r() * 3;
      const b = new THREE.Mesh(new THREE.BoxGeometry(3, alto, largo), muro);
      b.position.set(lado * 6.2, alto / 2, 6 - i * 5.2); escena.add(b);
      for (let k = 0; k < 4; k += 1) {
        if (r() < 0.55) continue;
        const v = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.1), ventanaMat);
        v.position.set(lado * 4.69, 2.5 + Math.floor(r() * (alto - 3)), b.position.z + (r() - 0.5) * (largo - 1)); v.rotation.y = -lado * Math.PI / 2; escena.add(v);
      }
    }
  });
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(14, 80), new THREE.MeshStandardMaterial({ color: '#0E0E13', roughness: 0.35, metalness: 0.2 }));
  piso.rotation.x = -Math.PI / 2; piso.position.z = -20; escena.add(piso);
  // farol
  const farol = new THREE.PointLight('#FFB466', 18, 14, 1.6); farol.position.set(-3.5, 4.5, -6); escena.add(farol);
  const caminantes = [];
  for (let i = 0; i < 5; i += 1) { const f = figura('pie', 10 + i, 1.7 + r() * 0.15); f.position.set(-2.5 + r() * 5, 0, -4 - r() * 14); f.userData.v = (r() < 0.5 ? -1 : 1) * (0.25 + r() * 0.3); escena.add(f); caminantes.push(f); }

  // ── 02 LA PUERTA SIN LETRERO (z = -38) ──
  const fachada = new THREE.Mesh(new THREE.BoxGeometry(14, 14, 1), muro); fachada.position.set(0, 7, -38.6); escena.add(fachada);
  const formaPuerta = new THREE.Shape(); formaPuerta.moveTo(-0.85, 0); formaPuerta.lineTo(0.85, 0); formaPuerta.lineTo(0.85, 2.2); formaPuerta.absarc(0, 2.2, 0.85, 0, Math.PI, false); formaPuerta.lineTo(-0.85, 0);
  const luzPuerta = new THREE.Mesh(new THREE.ShapeGeometry(formaPuerta, 24), new THREE.MeshBasicMaterial({ color: brillo('#FFD7A0', 3.2) }));
  luzPuerta.position.set(0, 0, -38.05); escena.add(luzPuerta);
  const derrame = new THREE.SpotLight('#FFC27A', 60, 22, 0.55, 0.8, 1.4); derrame.position.set(0, 2.2, -38.3); derrame.target.position.set(0, 0, -30); escena.add(derrame, derrame.target);
  // una silueta esperando junto a la puerta
  const anfitrion = figura('pie', 41, 1.75); anfitrion.position.set(1.4, 0, -37.6); escena.add(anfitrion);

  // ── 03 LA SUBIDA (detrás de la puerta, cubo de escalera cálido) ──
  const escalera = new THREE.Group(); escalera.position.set(0, 0, -42); escena.add(escalera);
  const pasoMat = new THREE.MeshStandardMaterial({ color: '#3A2A20', roughness: 0.9 });
  for (let i = 0; i < 22; i += 1) { const s = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.18, 0.32), pasoMat); s.position.set(0, i * 0.18, -i * 0.3); escalera.add(s); }
  [-1.2, 1.2].forEach((x) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 12, 9), new THREE.MeshStandardMaterial({ color: '#2A1C14', roughness: 1 })); m.position.set(x, 4, -3.5); escalera.add(m); });
  const luzArriba = new THREE.PointLight('#FF9F55', 26, 10, 1.4); luzArriba.position.set(0, 5, -6); escalera.add(luzArriba);
  const vanoArriba = new THREE.Mesh(new THREE.PlaneGeometry(2, 2.6), new THREE.MeshBasicMaterial({ color: brillo('#9FB2FF', 0.9) })); vanoArriba.position.set(0, 5.2, -8.5); escalera.add(vanoArriba);

  // ── 04-07 LA TERRAZA (arriba, y = 14, mirando al norte) ──
  const terraza = new THREE.Group(); terraza.position.set(0, 14, -90); escena.add(terraza);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(18, 0.3, 12), new THREE.MeshStandardMaterial({ color: '#2B1E17', roughness: 0.85 })); deck.position.y = -0.15; terraza.add(deck);
  const barandal = new THREE.Mesh(new THREE.BoxGeometry(18, 0.06, 0.06), new THREE.MeshStandardMaterial({ color: '#111', metalness: 0.8, roughness: 0.3 })); barandal.position.set(0, 1.05, -5.9); terraza.add(barandal);
  const vidrio = new THREE.Mesh(new THREE.PlaneGeometry(18, 1.05), new THREE.MeshBasicMaterial({ color: '#8899CC', transparent: true, opacity: 0.06 })); vidrio.position.set(0, 0.52, -5.9); terraza.add(vidrio);
  terraza.add(serieFocos(new THREE.Vector3(-8.5, 3.2, 5), new THREE.Vector3(8.5, 3.2, -5.6), { n: 26, comba: 0.9 }));
  terraza.add(serieFocos(new THREE.Vector3(8.5, 3.2, 5), new THREE.Vector3(-8.5, 3.2, -5.6), { n: 26, comba: 0.9 }));
  const calida = new THREE.PointLight('#FFB570', 22, 16, 1.3); calida.position.set(0, 3, 0); terraza.add(calida);
  // caballetes con gente
  const caballetes = [];
  [[-5, -2.4, 0.25], [-2.6, -3.1, 0.1], [2.8, -3.0, -0.12], [5.2, -2.2, -0.3]].forEach(([x, z, ry], i) => {
    const c = caballete({ capas: 1 + (i % 3), neon, semilla: 2412 + i }); c.position.set(x, 0, z); c.rotation.y = ry; c.scale.setScalar(1.05); terraza.add(c); caballetes.push(c);
    const p = figura(i % 2 ? 'pie' : 'sentada', 20 + i, 1.68); p.position.set(x - 0.55, 0, z + 0.85); terraza.add(p);
  });
  // mesa con velas y copas
  const mesa = new THREE.Group(); mesa.position.set(-1.5, 0, 2.6); terraza.add(mesa);
  const tabla = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.06, 1.1), new THREE.MeshStandardMaterial({ color: '#3A271B', roughness: 0.6 })); tabla.position.y = 0.76; mesa.add(tabla);
  const velas = [];
  for (let i = 0; i < 4; i += 1) {
    const v = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.14, 10), new THREE.MeshBasicMaterial({ color: '#E9DCC4' })); v.position.set(-1.2 + i * 0.8, 0.86, 0.1); mesa.add(v);
    const llama = new THREE.Sprite(new THREE.SpriteMaterial({ map: puntoSuave(), color: brillo('#FFB45C', 4), blending: THREE.AdditiveBlending, depthWrite: false })); llama.scale.set(0.12, 0.2, 1); llama.position.set(v.position.x, 0.98, 0.1); mesa.add(llama); velas.push(llama);
  }
  const luzVela = new THREE.PointLight('#FF9A4A', 5, 4, 1.5); luzVela.position.set(0, 1.2, 0); mesa.add(luzVela);
  [[-1.7, 'copa', 30], [-0.4, 'copa', 31], [1.0, 'sentada', 32], [2.0, 'copa', 33]].forEach(([x, t, s]) => { const f = figura(t, s, 1.7); f.position.set(x, 0, t === 'sentada' ? 0.7 : 0.75); mesa.add(f); });
  // la que se va con su cuadro
  const seVa = figura('pie', 50, 1.72); seVa.position.set(3.5, 0, 3.6); terraza.add(seVa);
  const cuadroBajo = caballete({ capas: 3, neon, semilla: 2412 }).children.find((o) => o.geometry?.parameters?.width === 0.62).clone();
  cuadroBajo.scale.setScalar(0.7); cuadroBajo.position.set(3.9, 0.85, 3.65); cuadroBajo.rotation.set(0, -0.2, 0); terraza.add(cuadroBajo);

  // LA ESTRELLA al fondo, de frente
  const estrella = crearEstrella({ radio: 40, intensidad: 2.4 });
  estrella.grupo.position.set(30, 14 + 30, -90 - 170); escena.add(estrella.grupo);
  escena.add(ciudad({ n: 7000, ancho: 1000, fondo: 600, y: -6, semilla: 5 }).translateZ(-140));
  // volcanes como recortes contra el cielo
  const volcan = (x, z, alto, ancho) => { const s = new THREE.Shape(); s.moveTo(-ancho, 0); s.quadraticCurveTo(-ancho * 0.45, alto * 0.35, -ancho * 0.12, alto); s.lineTo(ancho * 0.1, alto * 0.97); s.quadraticCurveTo(ancho * 0.45, alto * 0.3, ancho, 0); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: '#191A36', fog: false })); m.position.set(x, -10, z); escena.add(m); };
  volcan(-520, -1500, 190, 560); volcan(-120, -1600, 160, 500);
  // cielo: degradado lejano + luna
  const cieloC = document.createElement('canvas'); cieloC.width = 4; cieloC.height = 256; const cx = cieloC.getContext('2d');
  const gr = cx.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#05060E'); gr.addColorStop(0.6, '#16183A'); gr.addColorStop(1, '#3A2A48'); cx.fillStyle = gr; cx.fillRect(0, 0, 4, 256);
  const cielo = new THREE.Mesh(new THREE.PlaneGeometry(6000, 1400), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cieloC), fog: false, depthWrite: false }));
  cielo.position.set(0, 500, -1700); escena.add(cielo);
  const luna = new THREE.Sprite(new THREE.SpriteMaterial({ map: puntoSuave(), color: brillo('#E8E2FF', 2.2), fog: false })); luna.scale.set(60, 60, 1); luna.position.set(-420, 520, -1600); escena.add(luna);

  // ── TOMAS (pos, mira, niebla, destello) ──
  const T = [
    { en: 0.0, pos: [0.6, 1.6, 10], mira: [0, 1.7, -10], niebla: 0.04, destello: 0 },
    { en: 0.1, pos: [0.4, 1.6, 2], mira: [0, 1.8, -20], niebla: 0.04, destello: 0 },
    { en: 0.2, pos: [0, 1.6, -26], mira: [0, 1.8, -40], niebla: 0.03, destello: 0 },
    { en: 0.28, pos: [0, 1.65, -34.5], mira: [0, 1.9, -40], niebla: 0.03, destello: 0 },
    { en: 0.33, pos: [0, 1.8, -37.6], mira: [0, 2, -42], niebla: 0.03, destello: 1 },
    { en: 0.38, pos: [0, 2.2, -42.5], mira: [0, 4, -48], niebla: 0.03, destello: 0.15 },
    { en: 0.45, pos: [0, 3.2, -44.5], mira: [0, 5.2, -50], niebla: 0.03, destello: 0 },
    { en: 0.5, pos: [0, 5, -49.8], mira: [0, 5.2, -52], niebla: 0.02, destello: 1 },
    { en: 0.56, pos: [0, 15.7, -86], mira: [16, 40, -320], niebla: 0.0025, destello: 0.1 },
    { en: 0.64, pos: [-1, 15.6, -88], mira: [24, 52, -320], niebla: 0.0015, destello: 0 },
    { en: 0.72, pos: [-6.5, 15.2, -90.3], mira: [-2, 15, -93.5], niebla: 0.002, destello: 0 },
    { en: 0.8, pos: [-5.4, 15.4, -89.9], mira: [-1.2, 15.2, -93.5], niebla: 0.002, destello: 0 },
    { en: 0.86, pos: [-1.6, 15.5, -84.2], mira: [-1.6, 14.9, -87.4], niebla: 0.002, destello: 0 },
    { en: 0.92, pos: [3.5, 16.0, -80.5], mira: [14, 40, -320], niebla: 0.0015, destello: 0 },
    { en: 1.0, pos: [1, 16.2, -78], mira: [20, 44, -320], niebla: 0.0015, destello: 0 },
  ];

  let meta = 0; let p = 0;
  const raton = new THREE.Vector2(); const rs = new THREE.Vector2();
  const alMover = (ev) => raton.set(ev.clientX / window.innerWidth - 0.5, ev.clientY / window.innerHeight - 0.5);
  window.addEventListener('pointermove', alMover, { passive: true });
  const mira = new THREE.Vector3();

  const parar = ciclo(contenedor, (t, dt) => {
    p += (meta - p) * (1 - Math.exp(-dt * 4));
    rs.lerp(raton, 1 - Math.exp(-dt * 2));
    const k = clave(T, p);
    camara.position.set(k.pos[0] + rs.x * 0.35, k.pos[1] - rs.y * 0.2, k.pos[2]);
    mira.set(k.mira[0] + rs.x * 1.2, k.mira[1] - rs.y * 0.6, k.mira[2]);
    camara.lookAt(mira);
    escena.fog.density = k.niebla;
    cine.pase.uniforms.uDestello.value = Math.max(0, k.destello - 0.05) * 0.95;
    caminantes.forEach((f) => { f.position.x += f.userData.v * dt; if (Math.abs(f.position.x) > 3.2) f.userData.v *= -1; f.lookAt(camara.position.x, 0, camara.position.z); });
    [anfitrion, seVa].forEach((f) => f.lookAt(camara.position.x, f.parent === escena ? 0 : 14, camara.position.z));
    velas.forEach((v, i) => { const s = 1 + 0.15 * Math.sin(t * 13 + i * 2) * Math.sin(t * 7.3 + i); v.scale.set(0.12 * s, 0.2 * s, 1); });
    luzVela.intensity = 5 + Math.sin(t * 11) * 0.8;
    luzPuerta.material.color.copy(brillo('#FFD7A0', 3 + Math.sin(t * 1.3) * 0.25));
    estrella.actualizar(t, neon ? 'neon' : 'ciclo');
    cine.render(escena, camara, t);
  });

  return {
    avance(v) { meta = v; },
    destruir() { parar(); window.removeEventListener('pointermove', alMover); liberar(escena); cine.destruir(); },
  };
}
