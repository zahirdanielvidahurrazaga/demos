// ─────────────────────────────────────────────────────────────────────────────
// B · EL LIENZO (concepto tomado de oryzo.ai, adaptado): UN solo objeto en
// todo el sitio — el lienzo de 40×50 que te llevas a casa. Con el scroll:
// llega en blanco → se pinta capa por capa (cielo, Estrella, luces) → se
// voltea y atrás trae la fecha a mano → se vuelve portada → se prende en
// neón → termina colgado en una pared.
// ─────────────────────────────────────────────────────────────────────────────
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { brochazo, lino, obraPorCapas, OBRA_W, OBRA_H } from '../obra';
import { azar, ciclo, clave, crearCine, liberar } from './cine';

const ANCHO = 0.8; const ALTO = 1.0; const FONDO = 0.05;

// pinceladas que van descubriendo cada capa (siempre las mismas)
function trazosDe(capa, r) {
  const t = [];
  if (capa === 2) { // luces: toques cortos
    for (let i = 0; i < 90; i += 1) { const x = r() * OBRA_W; const y = r() * OBRA_H; t.push([x, y, x + 20 + r() * 40, y + (r() - 0.5) * 20, 60]); }
    return t;
  }
  const filas = capa === 0 ? 12 : 16;
  for (let f = 0; f < filas; f += 1) {
    const y = ((f + 0.5) / filas) * OBRA_H;
    for (let k = 0; k < 3; k += 1) { const x = (k / 3) * OBRA_W - 60 + r() * 60; t.push([x, y + (r() - 0.5) * 30, x + 360 + r() * 120, y + (r() - 0.5) * 50, capa === 0 ? 150 : 110]); }
  }
  return t.sort(() => r() - 0.5);
}

export function montarLienzo(contenedor) {
  const cine = crearCine(contenedor, { grano: 0.045, vineta: 0.6, brillo: 0.8 });
  const escena = new THREE.Scene();
  escena.background = new THREE.Color('#1A1411');
  const pmrem = new THREE.PMREMGenerator(cine.renderer);
  escena.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  escena.environmentIntensity = 0.35;
  const camara = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camara.position.set(0, 0, 3.1);
  cine.alMedir((w, h) => { camara.aspect = w / h; camara.updateProjectionMatrix(); });

  // ── la tela (frente) ──
  const tela = document.createElement('canvas'); tela.width = OBRA_W; tela.height = OBRA_H;
  const tctx = tela.getContext('2d');
  const base = lino(OBRA_W, OBRA_H, '#EFE9DD');
  const capas = { noche: obraPorCapas({ neon: false }), neon: obraPorCapas({ neon: true }) };
  const ids = ['fondo', 'figura', 'luces'];
  const mascaras = ids.map(() => { const c = document.createElement('canvas'); c.width = OBRA_W; c.height = OBRA_H; return c; });
  const trazos = ids.map((_, i) => trazosDe(i, azar(30 + i)));
  const hechos = [0, 0, 0];
  const tmp = document.createElement('canvas'); tmp.width = OBRA_W; tmp.height = OBRA_H; const tmpx = tmp.getContext('2d');
  const texTela = new THREE.CanvasTexture(tela); texTela.colorSpace = THREE.SRGBColorSpace; texTela.anisotropy = 8;
  let pintura = -1; let usaNeon = false;
  function pintarHasta(f, neon) {
    if (Math.abs(f - pintura) < 0.004 && neon === usaNeon) return;
    pintura = f; usaNeon = neon;
    ids.forEach((_, i) => {
      const quiere = Math.round(Math.max(0, Math.min(1, f - i)) * trazos[i].length);
      const mx = mascaras[i].getContext('2d');
      if (quiere < hechos[i]) { mx.clearRect(0, 0, OBRA_W, OBRA_H); hechos[i] = 0; }
      const r = azar(99 + i + hechos[i]);
      for (let k = hechos[i]; k < quiere; k += 1) {
        const [x0, y0, x1, y1, a] = trazos[i][k];
        mx.globalAlpha = 0.7; mx.strokeStyle = '#fff'; mx.lineCap = 'round'; mx.lineWidth = a * 0.75;
        mx.beginPath(); mx.moveTo(x0, y0); mx.lineTo(x1, y1); mx.stroke(); mx.globalAlpha = 1;
        brochazo(mx, x0, y0, x1, y1, a, '#fff', r, { alfa: [0.5, 1], grosor: [3, 8] });
      }
      hechos[i] = quiere;
    });
    tctx.drawImage(base, 0, 0);
    const juego = capas[neon ? 'neon' : 'noche'];
    ids.forEach((id, i) => {
      if (!hechos[i]) return;
      tmpx.globalCompositeOperation = 'source-over'; tmpx.clearRect(0, 0, OBRA_W, OBRA_H);
      tmpx.drawImage(mascaras[i], 0, 0); tmpx.globalCompositeOperation = 'source-in'; tmpx.drawImage(juego[id], 0, 0);
      tctx.drawImage(tmp, 0, 0);
    });
    texTela.needsUpdate = true;
  }

  // ── el dorso: bastidor de madera, grapas y la fecha a mano ──
  const dorso = document.createElement('canvas'); dorso.width = 800; dorso.height = 1000;
  const texDorso = new THREE.CanvasTexture(dorso); texDorso.colorSpace = THREE.SRGBColorSpace;
  function pintarDorso() {
    const x = dorso.getContext('2d');
    x.drawImage(lino(800, 1000, '#D8CDB8'), 0, 0);
    const madera = (x0, y0, w, h) => {
      const g = x.createLinearGradient(x0, y0, x0 + (w > h ? 0 : w), y0 + (w > h ? h : 0));
      g.addColorStop(0, '#C9A57A'); g.addColorStop(0.5, '#DDBE93'); g.addColorStop(1, '#B48C5E');
      x.fillStyle = g; x.fillRect(x0, y0, w, h);
      const r = azar(x0 + y0);
      x.strokeStyle = 'rgba(110,70,30,0.25)'; x.lineWidth = 1.2;
      for (let k = 0; k < (w > h ? 9 : 14); k += 1) { x.beginPath(); if (w > h) { const yy = y0 + r() * h; x.moveTo(x0, yy); x.bezierCurveTo(x0 + w * 0.3, yy + 3, x0 + w * 0.6, yy - 3, x0 + w, yy + 1); } else { const xx = x0 + r() * w; x.moveTo(xx, y0); x.bezierCurveTo(xx + 3, y0 + h * 0.3, xx - 3, y0 + h * 0.6, xx + 1, y0 + h); } x.stroke(); }
      x.strokeStyle = 'rgba(60,35,15,0.35)'; x.strokeRect(x0 + 0.5, y0 + 0.5, w - 1, h - 1);
    };
    madera(20, 20, 760, 62); madera(20, 918, 760, 62); madera(20, 20, 62, 960); madera(718, 20, 62, 960); madera(371, 82, 58, 836);
    // grapas
    x.fillStyle = '#8C8C92';
    for (let k = 0; k < 9; k += 1) { x.fillRect(90 + k * 75, 8, 22, 4); x.fillRect(90 + k * 75, 988, 22, 4); }
    for (let k = 0; k < 12; k += 1) { x.fillRect(8, 90 + k * 72, 4, 22); x.fillRect(788, 90 + k * 72, 4, 22); }
    // la fecha y el sello
    x.fillStyle = '#2A2238'; x.font = '600 50px Caveat, cursive'; x.textAlign = 'left';
    x.save(); x.translate(110, 300); x.rotate(-0.04);
    x.fillText('Noche sobre la Estrella', 0, 0);
    x.font = '500 40px Caveat, cursive'; x.fillText('Casa Arda · jueves 18 de diciembre', 0, 62);
    x.fillText('Mi primera vez pintando.', 0, 124);
    x.font = '600 46px Caveat, cursive'; x.fillText('— A.', 330, 200);
    x.restore();
    x.save(); x.translate(560, 760); x.rotate(0.12);
    x.strokeStyle = 'rgba(176,58,46,0.8)'; x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 78, 0, Math.PI * 2); x.stroke();
    x.beginPath(); x.arc(0, 0, 64, 0, Math.PI * 2); x.stroke();
    x.fillStyle = 'rgba(176,58,46,0.85)'; x.font = '600 22px Saira, sans-serif'; x.textAlign = 'center';
    x.fillText('CASA ARDA', 0, -8); x.font = '400 16px Saira, sans-serif'; x.fillText('ARTE EN PUEBLA', 0, 18);
    x.restore();
    texDorso.needsUpdate = true;
  }
  pintarDorso();
  document.fonts?.load('600 50px Caveat').then(pintarDorso).catch(() => {});

  // ── la pieza ──
  const canto = lino(256, 32, '#E6DFD2');
  const texCanto = new THREE.CanvasTexture(canto); texCanto.colorSpace = THREE.SRGBColorSpace;
  const matCanto = new THREE.MeshStandardMaterial({ map: texCanto, roughness: 0.95 });
  const matFrente = new THREE.MeshStandardMaterial({ map: texTela, roughness: 0.88, emissive: '#ffffff', emissiveMap: texTela, emissiveIntensity: 0 });
  const matDorso = new THREE.MeshStandardMaterial({ map: texDorso, roughness: 0.92 });
  const pieza = new THREE.Mesh(new THREE.BoxGeometry(ANCHO, ALTO, FONDO), [matCanto, matCanto, matCanto, matCanto, matFrente, matDorso]);
  const giro = new THREE.Group(); giro.add(pieza); escena.add(giro);

  // sombra en la pared (al final)
  const sc = document.createElement('canvas'); sc.width = 256; sc.height = 256;
  const sx = sc.getContext('2d'); const sg = sx.createRadialGradient(128, 128, 20, 128, 128, 128);
  sg.addColorStop(0, 'rgba(0,0,0,0.55)'); sg.addColorStop(1, 'rgba(0,0,0,0)'); sx.fillStyle = sg; sx.fillRect(0, 0, 256, 256);
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, opacity: 0, depthWrite: false }));
  sombra.position.set(0.06, -0.08, -0.12); escena.add(sombra);
  // un clavo
  const clavo = new THREE.Mesh(new THREE.SphereGeometry(0.012, 12, 8), new THREE.MeshStandardMaterial({ color: '#5a5048', metalness: 0.8, roughness: 0.4 }));
  clavo.position.set(0, ALTO / 2 + 0.02, -0.02); clavo.visible = false; escena.add(clavo);

  // luces: una principal cálida y un contraluz
  const llave = new THREE.SpotLight('#FFE2BC', 16, 12, 0.5, 0.7, 1.2); llave.position.set(-1.6, 2.2, 3); escena.add(llave);
  const relleno = new THREE.DirectionalLight('#9AA6FF', 0.35); relleno.position.set(2, -1, 2); escena.add(relleno);
  const contra = new THREE.PointLight('#FF8A4C', 6, 6); contra.position.set(1.2, 1.2, -1.2); escena.add(contra);
  const uv = new THREE.PointLight('#8A4DFF', 0, 8); uv.position.set(0, 0.4, 2); escena.add(uv);

  const C = (h) => new THREE.Color(h).toArray();
  const CLAVES = [
    { en: 0.0, x: 0.0, y: -0.02, z: 0, rx: -0.12, ry: -0.28, rz: 0.04, escala: 0.82, pintura: 0, fondo: C('#1A1411'), neon: 0, pared: 0, luz: 1 },
    { en: 0.08, x: 0.0, y: -0.02, z: 0, rx: -0.12, ry: -0.28, rz: 0.04, escala: 0.82, pintura: 0, fondo: C('#1A1411'), neon: 0, pared: 0, luz: 1 },
    { en: 0.16, x: 0.0, y: 0, z: 0, rx: -0.05, ry: 0.22, rz: -0.02, escala: 0.9, pintura: 0.15, fondo: C('#16110F'), neon: 0, pared: 0, luz: 1 },
    { en: 0.42, x: 0.0, y: 0, z: 0, rx: 0.02, ry: -0.12, rz: 0.0, escala: 0.92, pintura: 3, fondo: C('#16110F'), neon: 0, pared: 0, luz: 1 },
    { en: 0.5, x: 0.0, y: 0, z: 0, rx: 0.05, ry: Math.PI + 0.18, rz: 0.03, escala: 0.9, pintura: 3, fondo: C('#211813'), neon: 0, pared: 0, luz: 1 },
    { en: 0.56, x: 0.0, y: 0, z: 0, rx: 0.05, ry: Math.PI - 0.12, rz: 0.02, escala: 0.9, pintura: 3, fondo: C('#211813'), neon: 0, pared: 0, luz: 1 },
    { en: 0.63, x: 0.0, y: 0, z: 0, rx: 0, ry: Math.PI * 2, rz: 0, escala: 1.0, pintura: 3, fondo: C('#EDE3D2'), neon: 0, pared: 0, luz: 0.8 },
    { en: 0.71, x: 0.0, y: 0, z: 0, rx: 0, ry: Math.PI * 2, rz: 0, escala: 1.0, pintura: 3, fondo: C('#EDE3D2'), neon: 0, pared: 0, luz: 0.8 },
    { en: 0.77, x: 0.0, y: 0, z: 0, rx: 0.1, ry: Math.PI * 2 + 0.35, rz: -0.05, escala: 0.95, pintura: 3, fondo: C('#07040D'), neon: 1, pared: 0, luz: 0.15 },
    { en: 0.86, x: 0.0, y: 0, z: 0, rx: 0.06, ry: Math.PI * 2 - 0.25, rz: 0.04, escala: 0.95, pintura: 3, fondo: C('#07040D'), neon: 1, pared: 0, luz: 0.15 },
    { en: 0.93, x: 0.0, y: 0.12, z: 0, rx: 0, ry: Math.PI * 2, rz: 0, escala: 0.62, pintura: 3, fondo: C('#3A2C28'), neon: 0, pared: 1, luz: 1.1 },
    { en: 1.0, x: 0.0, y: 0.12, z: 0, rx: 0, ry: Math.PI * 2, rz: 0, escala: 0.62, pintura: 3, fondo: C('#3A2C28'), neon: 0, pared: 1, luz: 1.1 },
  ];

  let meta = 0; let p = 0;
  const raton = new THREE.Vector2(); const ratonS = new THREE.Vector2();
  const alMover = (ev) => raton.set(ev.clientX / window.innerWidth - 0.5, ev.clientY / window.innerHeight - 0.5);
  window.addEventListener('pointermove', alMover, { passive: true });
  // en teléfono el lienzo va más chico y más arriba (deja lugar al texto)
  let movil = false; cine.alMedir((w, h) => { movil = w < h; });

  const fondo = new THREE.Color();
  const parar = ciclo(contenedor, (t, dt) => {
    p += (meta - p) * (1 - Math.exp(-dt * 6));
    ratonS.lerp(raton, 1 - Math.exp(-dt * 3));
    const k = clave(CLAVES, p);
    pintarHasta(k.pintura, k.neon > 0.5);
    const flota = Math.sin(t * 0.8) * 0.012;
    giro.position.set(k.x, k.y + flota + (movil ? 0.22 : 0), k.z);
    giro.rotation.set(k.rx + ratonS.y * 0.18 * (1 - k.pared), k.ry + ratonS.x * 0.3 * (1 - k.pared), k.rz);
    giro.scale.setScalar(k.escala * (movil ? 0.62 : 1));
    fondo.fromArray(k.fondo); escena.background = fondo;
    matFrente.emissiveIntensity = k.neon * 0.95;
    uv.intensity = k.neon * 14; llave.intensity = 16 * k.luz; contra.intensity = 6 * k.luz * (1 - k.pared * 0.6);
    escena.environmentIntensity = 0.35 * k.luz;
    sombra.material.opacity = k.pared * 0.85; sombra.position.y = giro.position.y - 0.08; sombra.scale.setScalar(giro.scale.x);
    clavo.visible = k.pared > 0.6; clavo.position.y = giro.position.y + (ALTO / 2 + 0.03) * giro.scale.y;
    cine.render(escena, camara, t);
  });

  return {
    avance(v) { meta = v; },
    destruir() { parar(); window.removeEventListener('pointermove', alMover); liberar(escena); pmrem.dispose(); cine.destruir(); },
  };
}
