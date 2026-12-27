import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { termoDe } from './datos';
import { ALTO_TERMO, ARCHIVOS, armarEtiqueta, equipoModesto, pintarEtiqueta, prepararTermo, soportaWebGL } from './termo3d';
import { entintar, etiquetaPlana } from './tinta3d';

// ─────────────────────────────────────────────────────────────────────────────
// TERMO DIBUJADO (sitio v4 «Mundo», 15-dic-2026): el termo 3D con contorno de
// tinta y color plano, para que viva dentro de la ilustración. Se mece solo;
// `giro` (ref, 0..1) le suma vueltas desde afuera (el scroll de la portada).
// Arrastrable si `arrastrar`. Fondo transparente.
// ─────────────────────────────────────────────────────────────────────────────
function Termo({ termo, nombre, giro, arrastre }) {
  const archivo = termoDe(termo).modelo;
  const gltf = useLoader(GLTFLoader, ARCHIVOS[archivo]);
  const prep = useMemo(() => {
    const p = prepararTermo(gltf.scene, archivo);
    const et = etiquetaPlana(armarEtiqueta(p, archivo));
    entintar(p, { grosor: 0.0022 });
    return { ...p, et };
  }, [gltf, archivo]);
  const t = termoDe(termo);

  useEffect(() => {
    const pintar = () => {
      if (prep.cuerpo) prep.cuerpo.material.color.set(t.cuerpo);
      if (prep.tapa && archivo !== 'jarra') prep.tapa.material.color.set(t.tapa);
      pintarEtiqueta(prep.et.lienzo, t, nombre);
      prep.et.tex.needsUpdate = true;
    };
    pintar();
    document.fonts?.ready.then(pintar);
  }, [prep, t, nombre, archivo]);

  const g = useRef(null);
  const s = useRef({ angulo: 0 });
  useFrame((_, dt) => {
    const a = arrastre.current; const paso = Math.min(dt, 0.05);
    if (a.activo) { s.current.angulo += a.dx * 0.012; a.dx = 0; } else { s.current.angulo += a.vel * 0.012; a.vel *= 0.92; }
    const tiempo = performance.now() / 1000;
    if (g.current) {
      g.current.rotation.y = -0.35 + Math.sin(tiempo * 0.6) * 0.18 + s.current.angulo + (giro?.current || 0) * Math.PI * 2;
      g.current.rotation.z = Math.sin(tiempo * 0.9) * 0.015;
    }
    return paso;
  });
  return <group ref={g}><primitive object={prep.grupo} /></group>;
}

function Camara({ encuadre }) {
  const { camera, size } = useThree();
  useEffect(() => {
    const k = encuadre || 1;
    camera.position.set(0, ALTO_TERMO * 0.55, 0.62 * k);
    camera.lookAt(0, ALTO_TERMO * 0.5, 0);
    camera.updateProjectionMatrix();
  }, [camera, size, encuadre]);
  return null;
}

export default function TermoDibujado({ termo = 'vaso-blanco', nombre = '', giro, arrastrar = false, encuadre = 1, className = '' }) {
  const ok = useMemo(() => soportaWebGL(), []);
  const modesto = useMemo(() => equipoModesto(), []);
  const arrastre = useRef({ activo: false, x: 0, dx: 0, vel: 0 });
  if (!ok) return null;
  const eventos = arrastrar ? {
    onPointerDown: (ev) => { arrastre.current.activo = true; arrastre.current.x = ev.clientX; ev.currentTarget.setPointerCapture?.(ev.pointerId); },
    onPointerMove: (ev) => { const a = arrastre.current; if (!a.activo) return; a.dx += ev.clientX - a.x; a.vel = ev.clientX - a.x; a.x = ev.clientX; },
    onPointerUp: () => { arrastre.current.activo = false; },
    onPointerCancel: () => { arrastre.current.activo = false; },
  } : {};
  return (
    <div className={`bm-termo3d ${arrastrar ? 'arrastrable' : ''} ${className}`} {...eventos}>
      <Canvas dpr={[1, modesto ? 1.5 : 2]} camera={{ fov: 22, near: 0.01, far: 5 }} gl={{ antialias: true, alpha: true }}>
        <Suspense fallback={null}>
          <Camara encuadre={encuadre} />
          <ambientLight intensity={1.1} />
          <directionalLight position={[-0.8, 1, 0.9]} intensity={1.9} color="#FFF1DC" />
          <Termo termo={termo} nombre={nombre} giro={giro} arrastre={arrastre} />
        </Suspense>
      </Canvas>
    </div>
  );
}
