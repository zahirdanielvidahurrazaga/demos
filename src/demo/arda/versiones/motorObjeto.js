// ─────────────────────────────────────────────────────────────────────────────
// OBJETO EN 360° para la ficha de cada sala (el producto que se gira en la
// página de Cartier). Fondo claro, una luz suave y sombra en el piso. Gira
// solo y se arrastra con el dedo o el ratón (con inercia).
//   estrella · caballete · neon · olla · copa
// ─────────────────────────────────────────────────────────────────────────────
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ciclo, liberar } from './cine';
import { caballete, crearEstrella } from './piezas3d';

function hacer(tipo) {
  const g = new THREE.Group();
  if (tipo === 'estrella') {
    const e = crearEstrella({ radio: 1, estructura: '#3A3F4A', intensidad: 1.2, cabinas: 54 });
    e.grupo.position.y = 1.35; e.grupo.scale.setScalar(1.05); g.add(e.grupo);
    g.userData.vivo = (t) => e.actualizar(t, 'calido');
    g.userData.alto = 2.6; g.userData.oscuro = true;
  } else if (tipo === 'caballete' || tipo === 'neon') {
    const c = caballete({ capas: 3, neon: tipo === 'neon', semilla: 2412 }); g.add(c);
    g.userData.alto = 1.75; g.userData.oscuro = tipo === 'neon';
  } else if (tipo === 'olla') {
    const perfil = [[0, 0], [0.28, 0], [0.42, 0.05], [0.5, 0.2], [0.52, 0.36], [0.46, 0.5], [0.36, 0.56], [0.34, 0.62], [0.38, 0.66], [0.37, 0.68], [0.3, 0.66]].map(([x, y]) => new THREE.Vector2(x, y));
    const barro = new THREE.MeshStandardMaterial({ color: '#A4512E', roughness: 0.75 });
    const olla = new THREE.Mesh(new THREE.LatheGeometry(perfil, 64), barro); olla.material.side = THREE.DoubleSide; g.add(olla);
    // asas
    [-1, 1].forEach((s) => { const a = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.022, 8, 20, Math.PI), barro); a.position.set(s * 0.47, 0.5, 0); a.rotation.set(0, s > 0 ? -Math.PI / 2 : Math.PI / 2, 0); g.add(a); });
    // greca pintada (franja crema)
    const franja = new THREE.Mesh(new THREE.CylinderGeometry(0.523, 0.523, 0.04, 64, 1, true), new THREE.MeshStandardMaterial({ color: '#EAD9BC', roughness: 0.8 })); franja.position.y = 0.33; g.add(franja);
    const cuchara = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.9, 10), new THREE.MeshStandardMaterial({ color: '#C79A62', roughness: 0.6 })); cuchara.position.set(0.12, 0.8, 0); cuchara.rotation.z = -0.35; g.add(cuchara);
    g.scale.setScalar(1.6); g.userData.alto = 1.2;
  } else {
    const perfil = [[0, 0], [0.32, 0.005], [0.33, 0.02], [0.04, 0.05], [0.025, 0.55], [0.09, 0.6], [0.27, 0.78], [0.3, 1.0], [0.28, 1.18], [0.275, 1.19]].map(([x, y]) => new THREE.Vector2(x, y));
    const copa = new THREE.Mesh(new THREE.LatheGeometry(perfil, 64), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.04, transmission: 1, thickness: 0.05, ior: 1.45, side: THREE.DoubleSide }));
    g.add(copa);
    const vino = new THREE.Mesh(new THREE.LatheGeometry([[0, 0.62], [0.12, 0.64], [0.24, 0.75], [0.27, 0.86], [0, 0.86]].map(([x, y]) => new THREE.Vector2(x, y)), 48), new THREE.MeshStandardMaterial({ color: '#5A0E1C', roughness: 0.2 }));
    g.add(vino);
    g.scale.setScalar(1.35); g.userData.alto = 1.6;
  }
  return g;
}

export function montarObjeto(contenedor, { tipo = 'caballete' } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab';
  contenedor.appendChild(renderer.domElement);
  const escena = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; escena.environmentIntensity = 0.6;
  const llave = new THREE.DirectionalLight('#FFF1DE', 2.2); llave.position.set(2, 4, 3); escena.add(llave);
  const obj = hacer(tipo); const giro = new THREE.Group(); giro.add(obj); escena.add(giro);
  const alto = obj.userData.alto || 1.6;
  // sombra suave
  const sc = document.createElement('canvas'); sc.width = 128; sc.height = 128; const sx = sc.getContext('2d');
  const sg = sx.createRadialGradient(64, 64, 4, 64, 64, 64); sg.addColorStop(0, 'rgba(40,25,15,0.35)'); sg.addColorStop(1, 'rgba(40,25,15,0)'); sx.fillStyle = sg; sx.fillRect(0, 0, 128, 128);
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = 0.001; escena.add(sombra);
  const camara = new THREE.PerspectiveCamera(30, 1, 0.05, 50);
  const medir = () => {
    const w = contenedor.clientWidth || 1; const h = contenedor.clientHeight || 1;
    renderer.setSize(w, h, false); camara.aspect = w / h;
    const d = (alto * 0.75) / Math.tan((camara.fov * Math.PI) / 360) / Math.min(1, camara.aspect) + 0.6;
    camara.position.set(0, alto * 0.62, d); camara.lookAt(0, alto * 0.48, 0); camara.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(medir); ro.observe(contenedor); medir();

  // arrastrar con inercia
  let vel = 0.35; let arrastra = false; let x0 = 0; let ultimo = 0;
  const abajo = (e) => { arrastra = true; x0 = e.clientX; ultimo = performance.now(); renderer.domElement.style.cursor = 'grabbing'; renderer.domElement.setPointerCapture(e.pointerId); };
  const mueve = (e) => { if (!arrastra) return; const dx = e.clientX - x0; x0 = e.clientX; const ahora = performance.now(); const dt = Math.max(1, ahora - ultimo) / 1000; ultimo = ahora; giro.rotation.y += dx * 0.01; vel = (dx * 0.01) / dt; };
  const arriba = () => { arrastra = false; renderer.domElement.style.cursor = 'grab'; };
  const el = renderer.domElement;
  el.addEventListener('pointerdown', abajo); el.addEventListener('pointermove', mueve); el.addEventListener('pointerup', arriba); el.addEventListener('pointercancel', arriba);

  const parar = ciclo(contenedor, (t, dt) => {
    if (!arrastra) { vel += (0.35 - vel) * (1 - Math.exp(-dt * 1.5)); giro.rotation.y += vel * dt; }
    obj.userData.vivo?.(t);
    renderer.render(escena, camara);
  });
  return {
    destruir() { parar(); ro.disconnect(); el.removeEventListener('pointerdown', abajo); el.removeEventListener('pointermove', mueve); el.removeEventListener('pointerup', arriba); el.removeEventListener('pointercancel', arriba); liberar(escena); pmrem.dispose(); renderer.dispose(); el.remove(); },
  };
}
