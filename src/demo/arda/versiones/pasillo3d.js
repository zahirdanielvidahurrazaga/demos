import * as THREE from 'three';

// ─────────────────────────────────────────────────────────────────────────────
// EL PASILLO DE LA FAMILIA (22-dic-2026, idea de Zahir): el muro de obras como
// una galería de verdad. UN solo pasillo: caminas hacia adelante (rueda, dedo
// o flechas) y las obras cuelgan a los dos lados, cada una con su marco, su
// cédula y su luz; al tocar una, la cámara se planta frente a ella. Al fondo,
// una ventana a la Estrella. Todo en código (sin modelos): yeso, duela de
// madera, vigas y charcos de luz que fingen los reflectores (barato y cálido).
// ─────────────────────────────────────────────────────────────────────────────

const ANCHO = 4.4; const ALTO = 4.1; const PASO = 3; const OJO = 1.62;
const ALTO_CUADRO = 1.3; const Y_CUADRO = 1.72; const ANTES = 3.2; const DESPUES = 5.5;
const SALA = { arte: 'Noche de Arte', neon: 'Noche Neón' };

function lienzo(w, h, pintar, repetir) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  pintar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repetir) { t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; }
  return t;
}
function azar(s) { let v = s >>> 0; return () => { v = (v * 1664525 + 1013904223) >>> 0; return v / 4294967296; }; }

// yeso cálido con manchas suaves (repite)
const texYeso = () => lienzo(512, 512, (x, w, h) => {
  const r = azar(7);
  x.fillStyle = '#E4DACB'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i += 1) {
    const px = r() * w; const py = r() * h; const rad = 20 + r() * 90;
    const g = x.createRadialGradient(px, py, 0, px, py, rad);
    const c = r() < 0.5 ? '255,250,240' : '170,150,125';
    g.addColorStop(0, `rgba(${c},${0.025 + r() * 0.04})`); g.addColorStop(1, `rgba(${c},0)`);
    x.fillStyle = g; x.fillRect(px - rad, py - rad, rad * 2, rad * 2);
  }
  for (let i = 0; i < 9000; i += 1) { x.fillStyle = `rgba(90,70,50,${r() * 0.05})`; x.fillRect(r() * w, r() * h, 1, 1); }
}, true);

// duela de madera: tablas a lo largo del pasillo, cada una de su tono y veta
const texDuela = () => lienzo(1024, 1024, (x, w, h) => {
  const r = azar(21); const tablas = 8; const aw = w / tablas;
  for (let k = 0; k < tablas; k += 1) {
    let y0 = -r() * 400;
    while (y0 < h) {
      const largo = 380 + r() * 520; const tono = 0.82 + r() * 0.3;
      x.fillStyle = `rgb(${Math.round(92 * tono)},${Math.round(60 * tono)},${Math.round(38 * tono)})`;
      x.fillRect(k * aw, y0, aw, largo);
      for (let v = 0; v < 26; v += 1) { // veta
        x.strokeStyle = `rgba(${r() < 0.5 ? '40,24,14' : '150,105,70'},${0.06 + r() * 0.1})`; x.lineWidth = 0.6 + r() * 1.6;
        const vx = k * aw + r() * aw; x.beginPath(); x.moveTo(vx, y0); x.bezierCurveTo(vx + (r() - 0.5) * 18, y0 + largo * 0.3, vx + (r() - 0.5) * 18, y0 + largo * 0.7, vx + (r() - 0.5) * 10, y0 + largo); x.stroke();
      }
      x.fillStyle = 'rgba(20,12,6,.7)'; x.fillRect(k * aw, y0 + largo - 2, aw, 2);
      y0 += largo;
    }
    x.fillStyle = 'rgba(20,12,6,.75)'; x.fillRect(k * aw, 0, 2, h);
  }
}, true);

// charco de luz: un óvalo suave más fuerte arriba (el reflector viene del techo)
const texCharco = () => lienzo(256, 256, (x, w, h) => {
  const g = x.createRadialGradient(w / 2, h * 0.38, 0, w / 2, h * 0.45, w * 0.5);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
});
const texRedondo = () => lienzo(128, 128, (x, w, h) => {
  const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
});

// la cédula de cada obra (título, quién y en qué noche)
function texCedula(o) {
  return lienzo(512, 300, (x, w, h) => {
    x.fillStyle = '#F6F1E9'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#1A1210'; x.textBaseline = 'top';
    x.font = 'italic 500 50px Cormorant, Georgia, serif'; x.fillText(o.titulo || 'Sin título', 34, 34, w - 68);
    x.font = '500 34px Cormorant, Georgia, serif'; x.fillText(`${o.nombre}${o.de === 'mia' ? ' · la tuya' : ''}`, 34, 112, w - 68);
    x.fillStyle = 'rgba(26,18,16,.55)'; x.font = '600 20px "Inter Tight", Arial, sans-serif';
    x.fillText(`${(SALA[o.tipo] || '').toUpperCase()} · CASA ARDA`.split('').join(String.fromCharCode(8202)), 34, 210, w - 68);
    x.fillStyle = o.tipo === 'neon' ? '#7A3FE0' : '#C4572B'; x.fillRect(34, 252, 40, 4);
  });
}

export function montarPasillo(raiz, { obras, srcDe, alPaso, alEnfoque, inicio = null }) {
  const movil = matchMedia('(max-width: 760px)').matches;
  const render = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  render.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  render.outputColorSpace = THREE.SRGBColorSpace;
  render.toneMapping = THREE.ACESFilmicToneMapping; render.toneMappingExposure = 1.05;
  raiz.appendChild(render.domElement);

  const escena = new THREE.Scene();
  const FONDO = new THREE.Color('#130E0B');
  escena.background = FONDO; escena.fog = new THREE.Fog(FONDO, 6, movil ? 20 : 24);
  const camara = new THREE.PerspectiveCamera(movil ? 68 : 52, 1, 0.05, 80);
  camara.rotation.order = 'YXZ';

  const n = obras.length;
  const largo = ANTES + Math.max(1, n) * PASO + DESPUES;
  const basura = []; const guardar = (o) => { basura.push(o); return o; };

  // ── el cuarto ──
  const yeso = guardar(texYeso()); yeso.repeat.set(largo / 4, ALTO / 4);
  const muroMat = guardar(new THREE.MeshStandardMaterial({ map: yeso, color: '#C9BEAF', roughness: 0.95 }));
  const duela = guardar(texDuela()); duela.repeat.set(1, largo / 6);
  const pisoMat = guardar(new THREE.MeshStandardMaterial({ map: duela, color: '#E2CDB4', roughness: 0.42, metalness: 0.05 }));
  const techoMat = guardar(new THREE.MeshStandardMaterial({ color: '#1C1612', roughness: 1 }));
  const zc = -largo / 2 + 2;
  const plano = (w, h, mat) => new THREE.Mesh(guardar(new THREE.PlaneGeometry(w, h)), mat);
  const piso = plano(ANCHO, largo, pisoMat); piso.rotation.x = -Math.PI / 2; piso.position.set(0, 0, zc); escena.add(piso);
  const techo = plano(ANCHO, largo, techoMat); techo.rotation.x = Math.PI / 2; techo.position.set(0, ALTO, zc); escena.add(techo);
  [-1, 1].forEach((s) => {
    const m = plano(largo, ALTO, muroMat); m.rotation.y = -s * Math.PI / 2; m.position.set(s * ANCHO / 2, ALTO / 2, zc); escena.add(m);
    const zoc = new THREE.Mesh(guardar(new THREE.BoxGeometry(0.03, 0.14, largo)), guardar(new THREE.MeshStandardMaterial({ color: '#2A1E16', roughness: 0.6 })));
    zoc.position.set(s * (ANCHO / 2 - 0.015), 0.07, zc); escena.add(zoc);
  });
  // vigas: dan ritmo y profundidad
  const vigaGeo = guardar(new THREE.BoxGeometry(ANCHO, 0.22, 0.16)); const vigaMat = guardar(new THREE.MeshStandardMaterial({ color: '#3A2A1E', roughness: 0.8 }));
  for (let z = 1; z > -largo + 2; z -= PASO) { const v = new THREE.Mesh(vigaGeo, vigaMat); v.position.set(0, ALTO - 0.11, z); escena.add(v); }
  // la pared de atrás (la entrada) y el fondo con la ventana a la Estrella
  const entrada = plano(ANCHO, ALTO, muroMat); entrada.position.set(0, ALTO / 2, 3); entrada.rotation.y = Math.PI; escena.add(entrada);
  const zFin = -largo + 2;
  const fondo = plano(ANCHO, ALTO, muroMat); fondo.position.set(0, ALTO / 2, zFin); escena.add(fondo);
  const vista = new THREE.TextureLoader().load('/arda/rueda.jpg', (t) => { t.colorSpace = THREE.SRGBColorSpace; });
  guardar(vista);
  const ventana = plano(2.2, 2.9, guardar(new THREE.MeshBasicMaterial({ map: vista, fog: false, color: '#D9D2E6' }))); ventana.position.set(0, 1.75, zFin + 0.02); escena.add(ventana);
  const marcoV = new THREE.Mesh(guardar(new THREE.BoxGeometry(2.4, 3.1, 0.06)), guardar(new THREE.MeshStandardMaterial({ color: '#16100C', roughness: 0.5 }))); marcoV.position.set(0, 1.75, zFin + 0.005); escena.add(marcoV);
  const cruz = guardar(new THREE.MeshStandardMaterial({ color: '#16100C' }));
  const t1 = new THREE.Mesh(guardar(new THREE.BoxGeometry(0.05, 2.9, 0.04)), cruz); t1.position.set(0, 1.75, zFin + 0.04); escena.add(t1);
  const t2 = new THREE.Mesh(guardar(new THREE.BoxGeometry(2.2, 0.05, 0.04)), cruz); t2.position.set(0, 2.2, zFin + 0.04); escena.add(t2);

  // ── luz: tenue de ambiente + una cálida que acompaña a la cámara; los reflectores son charcos ──
  escena.add(new THREE.HemisphereLight('#FFE9D2', '#4A3424', 1.05));
  const lampara = new THREE.PointLight('#FFD3A0', 5, 10, 1.4); escena.add(lampara);
  const charco = guardar(texCharco()); const redondo = guardar(texRedondo());
  const matCharco = (color, op) => guardar(new THREE.MeshBasicMaterial({ map: charco, color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }));
  const matRedondo = (color, op) => guardar(new THREE.MeshBasicMaterial({ map: redondo, color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false }));
  const luzMuro = matCharco('#FFC88A', 0.5); const luzMuroNeon = matCharco('#9A5BFF', 0.42);
  const luzPiso = matRedondo('#FFB874', 0.2); const luzPisoNeon = matRedondo('#7A3FE0', 0.22);
  const luzVentana = matRedondo('#8FA6FF', 0.25);
  const pv = plano(3.4, 3.4, luzVentana); pv.rotation.x = -Math.PI / 2; pv.position.set(0, 0.01, zFin + 1.4); escena.add(pv);

  // ── las obras ──
  const marcos = {
    nogal: guardar(new THREE.MeshStandardMaterial({ color: '#3B2617', roughness: 0.55 })),
    roble: guardar(new THREE.MeshStandardMaterial({ color: '#A57E52', roughness: 0.6 })),
    negro: guardar(new THREE.MeshStandardMaterial({ color: '#0E0C0D', roughness: 0.4 })),
    paspartu: guardar(new THREE.MeshStandardMaterial({ color: '#F1ECE3', roughness: 0.9 })),
    foco: guardar(new THREE.MeshStandardMaterial({ color: '#1A1512', roughness: 0.35, metalness: 0.6 })),
  };
  const cargador = new THREE.TextureLoader();
  const cuadros = []; const tocables = [];
  const ubicar = (i) => { const s = i % 2 === 0 ? -1 : 1; return { s, z: -ANTES - i * PASO }; };
  obras.forEach((o, i) => {
    const { s, z } = ubicar(i);
    const g = new THREE.Group(); g.position.set(s * (ANCHO / 2 - 0.02), Y_CUADRO, z); g.rotation.y = -s * Math.PI / 2;
    escena.add(g);
    const mapa = cargador.load(srcDe(o), (t) => {
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      const asp = (t.image.width / t.image.height) || 0.8; armar(asp);
    });
    guardar(mapa);
    const neon = o.tipo === 'neon';
    const lienzoM = guardar(new THREE.MeshBasicMaterial({ map: mapa, color: neon ? '#FFFFFF' : '#EDE6DC', toneMapped: !neon }));
    const pieza = new THREE.Mesh(guardar(new THREE.PlaneGeometry(1, 1)), lienzoM); pieza.position.z = 0.062; g.add(pieza);
    const marco = new THREE.Mesh(guardar(new THREE.BoxGeometry(1, 1, 0.05)), neon ? marcos.negro : (o.producida ? marcos.roble : i % 3 ? marcos.nogal : marcos.negro)); marco.position.z = 0.02; g.add(marco);
    const pasp = o.producida ? new THREE.Mesh(guardar(new THREE.BoxGeometry(1, 1, 0.01)), marcos.paspartu) : null; if (pasp) { pasp.position.z = 0.05; g.add(pasp); }
    const muro = plano(1, 1, neon ? luzMuroNeon : luzMuro); muro.position.z = 0.004; g.add(muro);
    const suelo = plano(1.8, 1.4, neon ? luzPisoNeon : luzPiso); suelo.rotation.x = -Math.PI / 2; suelo.position.set(0, -Y_CUADRO + 0.012, 0.75); g.add(suelo);
    const ced = new THREE.Mesh(guardar(new THREE.PlaneGeometry(0.26, 0.152)), guardar(new THREE.MeshBasicMaterial({ map: guardar(texCedula(o)), color: '#E9E2D8' })));
    g.add(ced);
    // el reflector en el techo, apuntando al cuadro
    const f = new THREE.Mesh(guardar(new THREE.CylinderGeometry(0.06, 0.08, 0.2, 16)), marcos.foco); f.position.set(0, ALTO - Y_CUADRO - 0.32, 1.25); f.rotation.x = 0.7; g.add(f);
    const armar = (asp) => {
      const h = ALTO_CUADRO * (o.producida ? 1.08 : 1); const w = h * asp; const borde = o.producida ? 0.07 : 0.05; const p = o.producida ? 0.12 : 0;
      pieza.scale.set(w, h, 1);
      marco.scale.set(w + 2 * (borde + p), h + 2 * (borde + p), 1);
      if (pasp) pasp.scale.set(w + 2 * p, h + 2 * p, 1);
      muro.scale.set(w + 1.9, h + 2.3, 1); muro.position.y = 0.32;
      ced.position.set(w / 2 + p + borde + 0.32, -h / 2 + 0.2, 0.012);
    };
    armar(0.8);
    pieza.userData.i = i; tocables.push(pieza);
    cuadros.push({ g, s, z });
  });

  // ── cámara: caminar, mirar y enfocar ──
  const zMin = Math.min(-ANTES + 2, zFin + 3.2); const zMax = 1.2;
  let objZ = 0.2; let camZ = 2.6; /* entra caminando */ let camX = 0; let yaw = 0; let pitch = 0;
  let altoCam = 0; let objX = 0; let objYaw = 0; let mirarX = 0; let mirarY = 0; let enfocado = null; let ultimoCerca = -1;
  if (inicio !== null && cuadros[inicio]) { objZ = cuadros[inicio].z + 2.6; camZ = objZ; }
  const enfocar = (i) => {
    if (i === null || !cuadros[i]) { enfocado = null; objX = 0; objYaw = 0; alEnfoque?.(null); return; }
    const { s, z } = cuadros[i];
    enfocado = i; objZ = z; objX = s * (movil ? -0.75 : -0.15); objYaw = -s * Math.PI / 2;
    alEnfoque?.(i);
  };
  const caminar = (d) => {
    if (enfocado !== null) { enfocar(null); }
    objZ = Math.max(zMin, Math.min(zMax, objZ - d));
  };

  // entradas
  const lienzoEl = render.domElement; lienzoEl.style.touchAction = 'none'; lienzoEl.style.cursor = 'grab';
  const rueda = (e) => { e.preventDefault(); caminar(e.deltaY * 0.0045); };
  let arrastre = null;
  const abajo = (e) => { arrastre = { x: e.clientX, y: e.clientY, z: objZ, mov: 0, t: performance.now() }; lienzoEl.setPointerCapture?.(e.pointerId); lienzoEl.style.cursor = 'grabbing'; };
  const ray = new THREE.Raycaster(); const v2 = new THREE.Vector2();
  const tocado = (e) => {
    const r = lienzoEl.getBoundingClientRect();
    v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(v2, camara);
    const h = ray.intersectObjects(tocables)[0];
    return h ? h.object.userData.i : null;
  };
  const mover = (e) => {
    const r = lienzoEl.getBoundingClientRect();
    mirarX = ((e.clientX - r.left) / r.width - 0.5); mirarY = ((e.clientY - r.top) / r.height - 0.5);
    if (arrastre) {
      const dy = e.clientY - arrastre.y; arrastre.mov = Math.max(arrastre.mov, Math.abs(dy), Math.abs(e.clientX - arrastre.x));
      if (arrastre.mov > 6) { if (enfocado !== null) enfocar(null); objZ = Math.max(zMin, Math.min(zMax, arrastre.z + dy * (movil ? 0.02 : 0.012))); }
    } else if (e.pointerType === 'mouse') lienzoEl.style.cursor = tocado(e) !== null ? 'pointer' : 'grab';
  };
  let arrastro = false;
  const arriba = () => { arrastro = !!arrastre && arrastre.mov > 6; arrastre = null; lienzoEl.style.cursor = 'grab'; };
  const clic = (e) => {
    if (arrastro) { arrastro = false; return; }
    const i = tocado(e); if (i !== null) enfocar(i === enfocado ? null : i);
  };
  lienzoEl.addEventListener('click', clic);
  lienzoEl.addEventListener('wheel', rueda, { passive: false });
  lienzoEl.addEventListener('pointerdown', abajo); lienzoEl.addEventListener('pointermove', mover);
  lienzoEl.addEventListener('pointerup', arriba); lienzoEl.addEventListener('pointercancel', () => { arrastre = null; });

  const medir = () => {
    const w = raiz.clientWidth || 1; const h = raiz.clientHeight || 1;
    render.setSize(w, h, false); render.domElement.style.width = '100%'; render.domElement.style.height = '100%';
    camara.aspect = w / h; camara.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(medir); ro.observe(raiz); medir();

  let raf = 0; let antes = performance.now();
  const cuadro = (t) => {
    raf = requestAnimationFrame(cuadro);
    if (document.hidden) return;
    const dt = Math.min(0.05, (t - antes) / 1000); antes = t;
    const k = 1 - Math.exp(-dt * (enfocado !== null ? 3.2 : 4.5));
    camZ += (objZ - camZ) * k; camX += (objX - camX) * k; yaw += (objYaw - yaw) * (1 - Math.exp(-dt * 3));
    const respira = Math.sin(t / 1300) * 0.012;
    const px = enfocado !== null ? mirarX * 0.06 : mirarX * 0.22; const py = (enfocado !== null ? mirarY * 0.04 : mirarY * 0.12);
    pitch += (-py - pitch) * (1 - Math.exp(-dt * 3));
    // en celular la ficha tapa la mitad de abajo: la cámara mira un poco hacia abajo para subir el cuadro
    const bajar = movil && enfocado !== null ? 1 : 0; altoCam += (bajar - altoCam) * k;
    camara.position.set(camX, OJO + respira + altoCam * 0.15, camZ);
    camara.rotation.set(pitch - altoCam * 0.2, yaw - px, 0);
    lampara.position.set(camX, ALTO - 0.4, camZ - 1.6);
    renderPaso();
    render.render(escena, camara);
  };
  // avisa qué obra tienes más cerca (para el contador) y cuánto llevas
  const renderPaso = () => {
    const i = enfocado !== null ? enfocado : Math.max(0, Math.min(n - 1, Math.round((-camZ + 2.4 - ANTES) / PASO)));
    if (i !== ultimoCerca) { ultimoCerca = i; alPaso?.(i, n); }
  };
  raf = requestAnimationFrame(cuadro);

  const tecla = (e) => {
    if (e.key === 'ArrowUp' || e.key === 'w') { e.preventDefault(); caminar(PASO); }
    if (e.key === 'ArrowDown' || e.key === 's') { e.preventDefault(); caminar(-PASO); }
  };
  window.addEventListener('keydown', tecla);

  // cuando carga la letra, redibujar las cédulas
  document.fonts?.load('italic 500 50px Cormorant').then(() => {
    obras.forEach((o, i) => {
      const ced = cuadros[i]?.g.children.find((c) => c.material?.map && c.geometry?.parameters?.width === 0.26);
      if (ced) { const viejo = ced.material.map; ced.material.map = guardar(texCedula(o)); ced.material.needsUpdate = true; viejo.dispose(); }
    });
  }).catch(() => {});

  return {
    enfocar,
    siguiente(d) {
      const base = enfocado !== null ? enfocado : ultimoCerca;
      const i = Math.max(0, Math.min(n - 1, base + d)); enfocar(i);
    },
    caminar,
    destruir() {
      cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener('keydown', tecla);
      lienzoEl.removeEventListener('wheel', rueda);
      basura.forEach((o) => o.dispose?.());
      render.dispose(); lienzoEl.remove();
    },
  };
}
