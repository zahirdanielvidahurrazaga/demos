import * as THREE from 'three';

// ─────────────────────────────────────────────────────────────────────────────
// TERMO «DIBUJADO» (sitio v4, 15-dic-2026): el mismo GLB de termo3d.js, pero que
// parezca ilustración y no render: color plano en 3 tonos (MeshToonMaterial) y
// contorno de tinta con «casco invertido» (una copia un poco inflada, de espaldas,
// en negro). Así el 3D vive dentro del dibujo de la página.
// ─────────────────────────────────────────────────────────────────────────────
let rampa = null;
function rampaTonos() {
  if (rampa) return rampa;
  const datos = new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]); // sombra · medio · luz
  rampa = new THREE.DataTexture(datos, 3, 1, THREE.RGBAFormat);
  rampa.minFilter = THREE.NearestFilter; rampa.magFilter = THREE.NearestFilter; rampa.generateMipmaps = false; rampa.needsUpdate = true;
  return rampa;
}

function materialTinta(color, grosor) {
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.grosor = { value: grosor };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float grosor;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normalize(normal) * grosor;');
  };
  return m;
}

// prep = lo que regresa prepararTermo; grosor en unidades del modelo ANTES de escalar
export function entintar(prep, { tinta = '#151413', grosor = 0.0016 } = {}) {
  const mallas = [];
  prep.grupo.traverse((o) => { if (o.isMesh && o.visible && !o.userData.tinta && !o.userData.etiqueta) mallas.push(o); });
  mallas.forEach((m) => {
    const viejo = m.material;
    m.material = new THREE.MeshToonMaterial({ color: viejo.color ? viejo.color.clone() : new THREE.Color('#ffffff'), gradientMap: rampaTonos(), map: viejo.map || null });
    viejo.dispose?.();
    // la escala del grupo encoge el inflado: se compensa con la escala del mundo
    const s = new THREE.Vector3(); m.getWorldScale(s);
    const contorno = new THREE.Mesh(m.geometry, materialTinta(tinta, grosor / (s.x || 1)));
    contorno.userData.tinta = true;
    contorno.renderOrder = -1;
    m.add(contorno);
  });
  return prep;
}

// la cinta de la estampa también en plano (que no brille)
export function etiquetaPlana(et) {
  et.malla.userData.etiqueta = true;
  const viejo = et.malla.material;
  et.malla.material = new THREE.MeshToonMaterial({ map: et.tex, transparent: true, depthWrite: false, gradientMap: rampaTonos(), polygonOffset: true, polygonOffsetFactor: -2 });
  viejo.dispose?.();
  return et;
}
