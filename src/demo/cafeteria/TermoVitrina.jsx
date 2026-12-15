import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { termoDe } from './datos';
import { ALTO_TERMO, ARCHIVOS, armarEtiqueta, equipoModesto, pintarEtiqueta, prepararTermo, soportaWebGL } from './termo3d';

// ─────────────────────────────────────────────────────────────────────────────
// VITRINA DEL TERMO (sitio v3, 15-dic-2026): el único 3D del sitio nuevo. Solo tu
// termo, girando despacito, con su estampa y tu nombre grabado. Se arrastra para
// girarlo; al cambiar de modelo o color da una vuelta completa. Usa las mismas
// piezas que la historia 3D (prepararTermo, armarEtiqueta, pintarEtiqueta).
// ─────────────────────────────────────────────────────────────────────────────

function Ambiente() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env; scene.environmentIntensity = 0.85;
    return () => { scene.environment = null; env.dispose(); pmrem.dispose(); };
  }, [gl, scene]);
  return null;
}

function Termo({ termo, nombre, arrastre }) {
  const gltfVaso = useLoader(GLTFLoader, ARCHIVOS.vaso);
  const gltfTermo = useLoader(GLTFLoader, ARCHIVOS.termo);
  const gltfJarra = useLoader(GLTFLoader, ARCHIVOS.jarra);
  const preps = useMemo(() => ({
    vaso: prepararTermo(gltfVaso.scene, 'vaso'),
    termo: prepararTermo(gltfTermo.scene, 'termo'),
    jarra: prepararTermo(gltfJarra.scene, 'jarra'),
  }), [gltfVaso, gltfTermo, gltfJarra]);
  const etiquetas = useMemo(() => {
    const r = {}; Object.entries(preps).forEach(([m, p]) => { r[m] = armarEtiqueta(p, m); }); return r;
  }, [preps]);
  const elegido = termoDe(termo);

  useEffect(() => {
    const pintar = () => {
      const p = preps[elegido.modelo]; const et = etiquetas[elegido.modelo];
      if (p.cuerpo) p.cuerpo.material.color.set(elegido.cuerpo);
      if (p.tapa && elegido.modelo !== 'jarra') p.tapa.material.color.set(elegido.tapa);
      pintarEtiqueta(et.lienzo, elegido, nombre);
      et.tex.needsUpdate = true;
    };
    pintar();
    document.fonts?.ready.then(pintar);
  }, [preps, etiquetas, elegido, nombre]);

  // vuelta completa al cambiar de termo; si no, gira despacito (o lo que lo arrastres)
  const giro = useRef(null);
  const g = useRef({ ultimo: termo, angulo: -0.5, extra: 0 });
  useEffect(() => {
    const s = g.current;
    if (s.ultimo !== termo) { s.ultimo = termo; s.extra += Math.PI * 2; }
  }, [termo]);
  useFrame((_, dt) => {
    const s = g.current; const a = arrastre.current;
    const paso = Math.min(dt, 0.05);
    if (s.extra > 0.001) { const d = s.extra * (1 - Math.exp(-paso * 4)); s.extra -= d; s.angulo += d; }
    if (a.activo) { s.angulo += a.dx * 0.012; a.dx = 0; } else { s.angulo += a.vel * 0.012 + paso * 0.35; a.vel *= 0.92; }
    if (giro.current) {
      giro.current.rotation.y = s.angulo;
      giro.current.position.y = Math.sin(performance.now() / 900) * 0.002;
    }
    Object.entries(preps).forEach(([m, p]) => { p.grupo.visible = m === elegido.modelo; });
  });

  return (
    <group ref={giro}>
      {Object.values(preps).map((p) => <primitive key={p.modelo} object={p.grupo} />)}
    </group>
  );
}

function Camara() {
  const { camera, size } = useThree();
  useEffect(() => {
    const angosto = size.width / size.height < 0.8;
    camera.position.set(0, ALTO_TERMO * 0.62, angosto ? 0.82 : 0.66);
    camera.lookAt(0, ALTO_TERMO * 0.48, 0);
    camera.fov = 24; camera.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

export default function TermoVitrina({ termo, nombre }) {
  const ok = useMemo(() => soportaWebGL(), []);
  const modesto = useMemo(() => equipoModesto(), []);
  const arrastre = useRef({ activo: false, x: 0, dx: 0, vel: 0 });
  if (!ok) return null;
  const abajo = (ev) => { arrastre.current.activo = true; arrastre.current.x = ev.clientX; ev.currentTarget.setPointerCapture?.(ev.pointerId); };
  const mover = (ev) => {
    const a = arrastre.current; if (!a.activo) return;
    a.dx += ev.clientX - a.x; a.vel = ev.clientX - a.x; a.x = ev.clientX;
  };
  const arriba = () => { arrastre.current.activo = false; };
  return (
    <div className="bk-vitrina-lienzo" onPointerDown={abajo} onPointerMove={mover} onPointerUp={arriba} onPointerCancel={arriba}>
      <Canvas dpr={[1, modesto ? 1.25 : 1.75]} camera={{ position: [0, 0.08, 0.5], fov: 24, near: 0.01, far: 5 }}
        gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}>
        <Suspense fallback={null}>
          <Ambiente />
          <Camara />
          <ambientLight intensity={0.35} />
          <spotLight position={[-0.6, 0.9, 0.9]} angle={0.5} penumbra={0.9} intensity={3.2} color="#FFF1DC" />
          <directionalLight position={[0.8, 0.4, -0.4]} intensity={0.9} color="#B8E4DE" />
          <Termo termo={termo} nombre={nombre} arrastre={arrastre} />
        </Suspense>
      </Canvas>
    </div>
  );
}
