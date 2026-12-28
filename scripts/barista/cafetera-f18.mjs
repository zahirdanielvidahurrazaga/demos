import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { flatten, clearNodeTransform, transformMesh, prune, simplify, weld } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
// Prepara la cafetera Sanremo F18 de Sketchfab (hakangztk, CC BY) para Historia3D.
// Uso: ERR=0.002 node scripts/barista/cafetera-f18.mjs coffee_machine.glb p.glb 7
//      npx @gltf-transform/cli optimize p.glb public/modelos/barista/f18.glb --compress quantize --texture-compress webp --texture-size 1024 --simplify false
// (necesita @gltf-transform/core, /extensions, /functions y meshoptimizer instalados)
const [,, entrada, salida, bajaStr] = process.argv;
const BAJA = Number(bajaStr || 7);   // cm que baja la charola
const K = 0.016;                     // cm del modelo → metros de la escena
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(entrada);
const root = doc.getRoot();
await doc.transform(flatten());
for (const n of root.listNodes()) if (n.getMesh()) clearNodeTransform(n);
// fuera el logo de Sanremo y el emblema "F18" del frente (que no se vea de marca ajena)
const AJENO = ['metal_Sanremo_logo', 'emision_f.18'];
for (const n of root.listNodes()) if (n.getMesh()?.listPrimitives().some(p => AJENO.includes(p.getMaterial()?.getName()))) n.dispose();
// rejillas perforadas (≈64k triángulos): se quitan y Historia3D pone placas lisas con textura
const REJILLA = /^(Plane\.005|Plane\.003)_/;
for (const n of root.listNodes()) if (n.getMesh() && REJILLA.test(n.getName())) n.dispose();
// charola más abajo: que quepa el vaso bajo las boquillas
const CHAROLA = /^(Cube\.004|Plane\.002|Plane\.003)_/;
const mov = (tx, ty, tz, s=1) => [s,0,0,0, 0,s,0,0, 0,0,s,0, tx,ty,tz,1];
for (const n of root.listNodes()) if (n.getMesh() && CHAROLA.test(n.getName())) transformMesh(n.getMesh(), mov(0, -BAJA, 0));
// todo junto: grupo central en x=0, boquilla en z=0.39 m, piso en y=0, a metros
const T = [K,0,0,0, 0,K,0,0, 0,0,K,0, 5.0*K, -0.154*K, 0.39 - 9*K, 1];
const hechas = new Set();
for (const n of root.listNodes()) { const m = n.getMesh(); if (m && !hechas.has(m)) { transformMesh(m, T); hechas.add(m); } }
// panel claro → mostaza de la marca (en lineal)
const lin = (c) => Math.pow(c / 255, 2.2);
for (const m of root.listMaterials()) {
  if (m.getName() === 'metal-gri') { m.setBaseColorFactor([lin(0xED), lin(0xB2), lin(0x3B), 1]); m.setMetallicFactor(0.25); m.setRoughnessFactor(0.42); }
  if (m.getExtension('KHR_materials_transmission')) { m.setExtension('KHR_materials_transmission', null); m.setAlphaMode('BLEND'); }
}
for (const e of root.listExtensionsUsed()) if (e.extensionName === 'KHR_materials_transmission') e.dispose();
await MeshoptSimplifier.ready;
await doc.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: 0.25, error: Number(process.env.ERR || 0.0004) }), prune());
await io.write(salida, doc);
let t = 0; for (const me of root.listMeshes()) for (const p of me.listPrimitives()) t += (p.getIndices()?.getCount() || 0) / 3;
console.log('triángulos', t | 0);
