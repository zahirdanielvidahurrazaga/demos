// ─────────────────────────────────────────────────────────────────────────────
// PRIMER PLANO (22-dic-2026): hojas fuera de foco pegadas al lente, en la esquina
// vacía del Mirador (en las otras salas el primer plano ya es la gente). Es lo que se hace en cine para dar profundidad: como
// están a un metro de la cámara, se mueven más que el fondo con el cursor, al
// acercarse y al girar. La foto sale de Blender (scripts/arda/pabellon/hojas.py).
// ─────────────────────────────────────────────────────────────────────────────
import * as THREE from 'three';

// sala (0 mirador … 4 privada) · lado (-1 izquierda, 1 derecha) · tamaño (del alto de la pantalla) · cuánto se sale por la orilla y por abajo
const DONDE = [
  { sala: 0, lado: -1, tam: 0.6, fuera: 0.12, baja: 0.2, gira: 0, color: [0.62, 0.64, 0.46] },
];
const D = 1; // metros frente a la cámara

export function crearHojas(base, textura, comunes) {
  const grupo = new THREE.Group(); grupo.visible = false; let hay = false; let muerto = false;
  const tex = { value: null }; const luz = { value: 1 };
  const geo = new THREE.PlaneGeometry(1, 1);
  const piezas = DONDE.map((d) => {
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      uniforms: { t: tex, uK: luz, uT: comunes.uT, uLado: { value: d.lado }, uTinte: { value: new THREE.Vector3(...d.color) } }, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `varying vec2 vUv; uniform float uT, uLado; void main(){ vUv = vec2(uLado > 0.0 ? 1.0 - uv.x : uv.x, uv.y); vec3 q = position; float h = uv.y; // las mueve el aire de la terraza
        q.x += (0.014 * sin(uT * 0.7 + uLado) + 0.006 * sin(uT * 1.9)) * h * h; gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.0); }`,
      fragmentShader: `precision highp float; uniform sampler2D t; uniform float uK; uniform vec3 uTinte; varying vec2 vUv; void main(){ vec4 c = texture2D(t, vUv); if (c.a < 0.004) discard; vec3 l = c.rgb * c.rgb * c.rgb * 4.0; l *= uTinte * uK; gl_FragColor = vec4(l / (1.0 + l * 2.2), c.a); }`,
    }));
    m.renderOrder = 8; m.frustumCulled = false; grupo.add(m); return m;
  });
  textura(`${base}hojas.avif`, null, 1, `${base}hojas-c.webp`).then((x) => { if (muerto) { x.dispose(); return; } tex.value = x; hay = true; }).catch(() => {}); // sin foto, la sala se ve igual, solo sin hojas
  const v = new THREE.Vector3();
  return {
    grupo,
    actualizar({ camara, angCam, angulos, p, t, cursor, foco, luz: k, movil }) {
      grupo.visible = hay && !movil && p > 0.1 && foco < 0.98; if (!grupo.visible) return;
      luz.value = k; const alto = 2 * Math.tan((camara.fov * Math.PI) / 360) * D; const ancho = alto * camara.aspect;
      DONDE.forEach((d, i) => {
        const m = piezas[i]; const a = Math.atan2(Math.sin(angCam - angulos[d.sala]), Math.cos(angCam - angulos[d.sala]));
        const u = Math.min(1.2, Math.max(0, (p - (0.13 + d.sala * 0.172)) / 0.115)); // qué tan adentro va de la sala
        const s = d.tam * alto * (1 + 0.16 * u); const sale = (0.16 * u + foco * 1.3 + 0.012 * Math.sin(t * 0.3)) * s;
        const x = d.lado * (ancho / 2 - s * (0.5 - d.fuera) + sale) - Math.tan(Math.max(-1.3, Math.min(1.3, a))) * D * 1.5 - cursor.x * 0.075;
        const y = -alto / 2 + s * (0.5 - d.baja) - 0.05 * u * s + cursor.y * 0.04;
        m.visible = Math.abs(x) - s < ancho * 0.6; if (!m.visible) return;
        m.position.copy(v.set(x, y, -D).applyQuaternion(camara.quaternion).add(camara.position)); m.quaternion.copy(camara.quaternion); m.rotateZ(d.gira * d.lado * -1); m.scale.set(s, s, 1);
      });
    },
    destruir() { muerto = true; tex.value?.dispose(); },
  };
}
