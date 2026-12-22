// ─────────────────────────────────────────────────────────────────────────────
// D · CAER EN LA NOCHE (concepto tomado de sleep-well-creatives.com): todo a
// DOS TINTAS (morado tinta y hueso) con grano. El scroll te mete en un túnel
// que ES la Estrella: cada aro dentado es la rueda, con sus rayos. Flotan las
// cosas de la noche — un pincel, una copa, un foco, una flor — y cada una es
// una parada. Al final el túnel se abre y la rueda queda de frente.
// ─────────────────────────────────────────────────────────────────────────────
import * as THREE from 'three';
import { azar, ciclo, crearCine, liberar, suave } from './cine';

const SEP = 9; const ANILLOS = 34;

function aroDentado(rIn, rOut, dientes, r) {
  const s = new THREE.Shape();
  for (let i = 0; i <= dientes * 2; i += 1) {
    const a = (i / (dientes * 2)) * Math.PI * 2;
    const rr = i % 2 ? rOut : rOut - (rOut - rIn) * (0.35 + r() * 0.3);
    if (i === 0) s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); else s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  const h = new THREE.Path(); h.absarc(0, 0, rIn, 0, Math.PI * 2, true); s.holes.push(h);
  return new THREE.ShapeGeometry(s, 64);
}

export function montarTunel(contenedor, { neon = false } = {}) {
  const cine = crearCine(contenedor, { grano: 0.11, vineta: 0.35, brillo: 0.6 });
  cine.pase.uniforms.uDuo.value = 1;
  if (neon) { cine.pase.uniforms.uTinta.value.set('#12002A'); cine.pase.uniforms.uPapel.value.set('#FF5BD8'); }
  const escena = new THREE.Scene();
  escena.background = new THREE.Color('#0C0A1C');
  escena.fog = new THREE.Fog('#0C0A1C', 20, SEP * 9);
  const camara = new THREE.PerspectiveCamera(60, 1, 0.1, 600);
  cine.alMedir((w, h) => { camara.aspect = w / h; camara.updateProjectionMatrix(); });
  escena.add(new THREE.AmbientLight('#ffffff', 0.5));
  const llave = new THREE.DirectionalLight('#ffffff', 2.2); llave.position.set(3, 4, 6); escena.add(llave);
  const r = azar(11);

  // aros de la rueda: alternan claro/oscuro, cada uno con rayos y "cabinas"
  const aros = [];
  for (let i = 0; i < ANILLOS; i += 1) {
    const g = new THREE.Group();
    const claro = i % 2 === 0;
    const rIn = 7 + r() * 0.8; const rOut = rIn + 2.2 + r() * 1.4;
    g.add(new THREE.Mesh(aroDentado(rIn, rOut, 26 + Math.floor(r() * 10), r), new THREE.MeshBasicMaterial({ color: claro ? '#F4EAD6' : '#2A2160', side: THREE.DoubleSide })));
    if (i % 3 === 0) {
      const pos = [];
      for (let k = 0; k < 18; k += 1) { const a = (k / 18) * Math.PI * 2; pos.push(Math.cos(a) * 1.2, Math.sin(a) * 1.2, 0, Math.cos(a) * rIn, Math.sin(a) * rIn, 0); }
      g.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)), new THREE.LineBasicMaterial({ color: '#C9BEDF', transparent: true, opacity: 0.35 })));
    }
    for (let k = 0; k < 12; k += 1) {
      const a = (k / 12) * Math.PI * 2 + i * 0.2;
      const cab = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.55, 0.3), new THREE.MeshBasicMaterial({ color: claro ? '#2A2160' : '#F4EAD6' }));
      cab.position.set(Math.cos(a) * (rIn - 0.4), Math.sin(a) * (rIn - 0.4), 0.2); g.add(cab);
    }
    g.position.z = -i * SEP; g.userData.giro = (r() - 0.5) * 0.12; g.rotation.z = r() * Math.PI;
    escena.add(g); aros.push(g);
  }

  // objetos flotantes (cada uno es una parada)
  const mate = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 });
  const pincel = new THREE.Group();
  { const mango = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 3, 16), mate('#E8DCC6')); pincel.add(mango);
    const virola = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.5, 16), mate('#9A93B8')); virola.position.y = 1.7; pincel.add(virola);
    const cerdas = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.9, 16), mate('#2A2160')); cerdas.position.y = 2.35; pincel.add(cerdas); }
  const copa = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.7, 0.02], [0.08, 0.1], [0.06, 1.3], [0.2, 1.45], [0.62, 2.0], [0.7, 2.6], [0.68, 2.62]].map(([x, y]) => new THREE.Vector2(x, y)), 40), new THREE.MeshStandardMaterial({ color: '#F4EAD6', roughness: 0.15, metalness: 0.2, side: THREE.DoubleSide }));
  const foco = new THREE.Group();
  { const bulbo = new THREE.Mesh(new THREE.SphereGeometry(0.75, 32, 20), new THREE.MeshBasicMaterial({ color: '#FFF6E2' })); bulbo.scale.y = 1.15; foco.add(bulbo);
    const rosca = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.32, 0.6, 20), mate('#6B6390')); rosca.position.y = 1.05; foco.add(rosca);
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 8, 6), mate('#2A2160')); cable.position.y = 5.3; foco.add(cable); }
  const flor = new THREE.Group();
  { const centro = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.2, 30), mate('#2A2160')); centro.rotation.x = Math.PI / 2; flor.add(centro);
    for (let k = 0; k < 16; k += 1) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), mate('#F4EAD6')); const a = (k / 16) * Math.PI * 2; p.scale.set(1, 3.2, 0.35); p.position.set(Math.cos(a) * 1.05, Math.sin(a) * 1.05, 0); p.rotation.z = a - Math.PI / 2; flor.add(p); }
    const tallo = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4, 8), mate('#9A93B8')); tallo.position.y = -2.4; flor.add(tallo); }
  const objetos = [[pincel, 1.6, -0.6], [copa, -1.8, -0.9], [foco, 1.2, 1.4], [flor, -1.4, 0.4]];
  objetos.forEach(([o, x, y], i) => { o.position.set(x, y, -(i + 1) * SEP * 6.4 + 6); escena.add(o); });

  // la Estrella al final, de frente, en el claro
  const fin = new THREE.Group(); fin.position.z = -ANILLOS * SEP - 30; escena.add(fin);
  fin.add(new THREE.Mesh(new THREE.TorusGeometry(16, 0.25, 8, 120), new THREE.MeshBasicMaterial({ color: '#F4EAD6' })));
  { const pos = []; for (let k = 0; k < 54; k += 1) { const a = (k / 54) * Math.PI * 2; pos.push(0, 0, 0, Math.cos(a) * 16, Math.sin(a) * 16, 0); }
    fin.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)), new THREE.LineBasicMaterial({ color: '#F4EAD6' }))); }
  const luna = new THREE.Mesh(new THREE.CircleGeometry(3, 48), new THREE.MeshBasicMaterial({ color: '#F4EAD6' })); luna.position.set(-24, 14, -10); fin.add(luna);

  let meta = 0; let p = 0;
  const raton = new THREE.Vector2(); const rs = new THREE.Vector2();
  const alMover = (ev) => raton.set(ev.clientX / window.innerWidth - 0.5, ev.clientY / window.innerHeight - 0.5);
  window.addEventListener('pointermove', alMover, { passive: true });
  const largo = ANILLOS * SEP + 4;
  const parar = ciclo(contenedor, (t, dt) => {
    p += (meta - p) * (1 - Math.exp(-dt * 3));
    rs.lerp(raton, 1 - Math.exp(-dt * 2));
    const z = 14 - p * largo;
    camara.position.set(rs.x * 2 + Math.sin(t * 0.3) * 0.3, -rs.y * 1.5 + Math.cos(t * 0.25) * 0.3, z);
    camara.lookAt(rs.x * 4, -rs.y * 3, z - 20);
    camara.rotation.z += t * 0.02 + p * 1.5;
    aros.forEach((a, i) => { a.rotation.z += a.userData.giro * dt; a.scale.setScalar(1 + 0.03 * Math.sin(t * 0.8 + i)); });
    objetos.forEach(([o], i) => { o.rotation.y = t * 0.5 + i; o.rotation.z = Math.sin(t * 0.7 + i) * 0.4; o.position.y += Math.sin(t * 1.1 + i) * 0.002; });
    escena.fog.far = SEP * 9 + suave((p - 0.85) / 0.15) * 200;
    cine.render(escena, camara, t);
  });
  return {
    avance(v) { meta = v; },
    destruir() { parar(); window.removeEventListener('pointermove', alMover); liberar(escena); cine.destruir(); },
  };
}
