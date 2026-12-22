import * as THREE from 'three';

// ─────────────────────────────────────────────────────────────────────────────
// RONQUEO INTERACTIVO (Sala 04 · Talleres, con «Explorar»; 19-dic-2026).
// Tú haces los tres cortes del atún: sobre el flanco aparece una línea de
// puntos y la recorres con el cuchillo (arrastrando el dedo o el ratón). Al
// terminar cada corte su lomo sale del pez y vuela a la charola (akami, chutoro,
// otoro); al final se emplata el sashimi. Si no quieres cortar, «Cortar por mí».
// Todo vive dentro del grupo del atún (`atun()` en motorPabellon.js): las
// coordenadas son locales a ese grupo, así se mueve con el aro sin hacer nada.
// ─────────────────────────────────────────────────────────────────────────────

const N = 44; // puntos por línea de corte
const ARRIBA = new THREE.Vector3(0, 1, 0);

// [x0, x1, z0, z1]: de dónde a dónde va cada corte sobre el flanco de arriba
// (hocico en -x; el dorso hacia -z, la panza hacia +z)
const CORTES = [
  [-0.52, -0.5, -0.3, 0.3], // detrás de la cabeza, de lado a lado
  [-0.46, 0.46, -0.07, -0.05], // a lo largo del lomo
  [-0.44, 0.3, 0.075, 0.09], // a lo largo de la panza
];

export function crearRonqueo(g, { camara, el }) {
  const { cuerpo, lomos, rebanadas, cuchillo } = g.userData.ronqueo;
  g.updateWorldMatrix(true, true); // también los padres: las salas ya se movieron al aro

  // ── las líneas: se proyectan desde arriba sobre la piel del pez ──
  const rayo = new THREE.Raycaster();
  const lado0 = cuerpo.material.side; cuerpo.material.side = THREE.DoubleSide; // que el rayo pegue sin importar el orden de las caras
  const lineas = CORTES.map(([x0, x1, z0, z1]) => {
    const pts = [];
    for (let i = 0; i <= 80; i += 1) {
      const k = i / 80; const x = x0 + (x1 - x0) * k; const z = z0 + (z1 - z0) * k;
      rayo.set(g.localToWorld(new THREE.Vector3(x, 2, z)), new THREE.Vector3(0, -1, 0));
      const hit = rayo.intersectObject(cuerpo, false)[0];
      if (hit) pts.push(g.worldToLocal(hit.point.clone()).add(new THREE.Vector3(0, 0.003, 0)));
    }
    if (pts.length < 2) { pts.length = 0; pts.push(new THREE.Vector3(x0, 0.25, z0), new THREE.Vector3(x1, 0.25, z1)); } // por si el rayo no da
    const curva = new THREE.CatmullRomCurve3(pts);
    const puntos = curva.getSpacedPoints(N);
    // la guía: puntitos de luz
    const guia = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0055, 8, 6), new THREE.MeshBasicMaterial({ color: '#FFE6C4', toneMapped: false, transparent: true }), N + 1);
    const m = new THREE.Matrix4();
    puntos.forEach((p, i) => guia.setMatrixAt(i, m.makeTranslation(p.x, p.y + 0.002, p.z)));
    guia.visible = false; g.add(guia);
    // la incisión que va dejando el cuchillo
    const tubo = new THREE.Mesh(new THREE.TubeGeometry(curva, 80, 0.0032, 6, false), new THREE.MeshStandardMaterial({ color: '#7A1A1C', roughness: 0.45, emissive: '#2A0506' }));
    tubo.geometry.setDrawRange(0, 0); g.add(tubo);
    return { curva, puntos, guia, tubo, prog: 0, hecho: false };
  });

  cuerpo.material.side = lado0;

  // poses guardadas
  const reposo = { pos: cuchillo.position.clone(), quat: cuchillo.quaternion.clone() };
  lomos.forEach((l) => { l.userData.fin = l.position.clone(); });
  rebanadas.forEach((r) => { r.userData.fin = r.position.clone(); r.userData.escala = r.scale.clone(); });

  let paso = -1; // -1 = fuera del foco (todo puesto) · 0 intro · 1..3 cortes · 4 emplatar · 5 fin
  let activo = false; let arrastrando = false; let solo = 0; let tEmplatar = -1; let t = 0;
  const vuelos = []; // { lomo, desde, t }
  let alCambio = () => {};

  const tTubo = (l) => { l.tubo.geometry.setDrawRange(0, Math.floor(l.prog * 80) * 6 * 6); };
  const avisar = () => alCambio({ paso, hechos: lineas.map((l) => l.hecho), emplatado: tEmplatar >= 0 });

  const completo = () => { // así se ve desde el pabellón: todo cortado y servido
    lineas.forEach((l) => { l.prog = 0; l.hecho = false; l.guia.visible = false; tTubo(l); });
    lomos.forEach((l) => { l.visible = true; l.position.copy(l.userData.fin); l.rotation.set(0, 0, 0); });
    rebanadas.forEach((r) => { r.visible = true; r.position.copy(r.userData.fin); r.scale.copy(r.userData.escala); });
    vuelos.length = 0; tEmplatar = -1; solo = 0;
  };
  const desdeCero = () => {
    lineas.forEach((l) => { l.prog = 0; l.hecho = false; tTubo(l); });
    lomos.forEach((l) => { l.visible = false; });
    rebanadas.forEach((r) => { r.visible = false; });
    vuelos.length = 0; tEmplatar = -1; solo = 0;
  };

  const corteActual = () => (paso >= 1 && paso <= 3 ? lineas[paso - 1] : null);
  const terminar = (l, k) => {
    l.prog = 1; l.hecho = true; tTubo(l); arrastrando = false; solo = 0;
    const desde = l.curva.getPoint(0.5).add(new THREE.Vector3(0, 0.03, 0));
    lomos[k].visible = true; lomos[k].position.copy(desde);
    vuelos.push({ lomo: lomos[k], desde, t: 0 });
    avisar();
  };

  // ── el puntero: hay que ir recorriendo la línea desde donde va el corte ──
  const v = new THREE.Vector3();
  const aPantalla = (p, r) => {
    v.copy(p); g.localToWorld(v); v.project(camara);
    return [(v.x + 1) / 2 * r.width + r.left, (1 - v.y) / 2 * r.height + r.top];
  };
  const cercano = (ev, l, desde, hasta, radio) => {
    const r = el.getBoundingClientRect(); let mejor = -1; let dMin = radio;
    for (let i = Math.max(0, desde); i <= Math.min(N, hasta); i += 1) {
      const [x, y] = aPantalla(l.puntos[i], r); const d = Math.hypot(x - ev.clientX, y - ev.clientY);
      if (d < dMin) { dMin = d; mejor = i; }
    }
    return mejor;
  };
  const abajo = (ev) => {
    const l = corteActual(); if (!activo || !l || l.hecho) return false;
    const i = cercano(ev, l, 0, Math.round(l.prog * N) + 10, 70);
    if (i < 0) return false;
    arrastrando = true; solo = 0; el.setPointerCapture?.(ev.pointerId);
    return true;
  };
  const mueve = (ev) => {
    const l = corteActual();
    if (activo && l && !l.hecho) {
      const enLinea = cercano(ev, l, 0, N, 50) >= 0;
      el.style.cursor = arrastrando ? 'grabbing' : enLinea ? 'grab' : '';
    }
    if (!arrastrando || !l || l.hecho) return;
    // avanza hasta el punto MÁS adelantado que quede cerca del dedo (perdona
    // trazos rectos sobre una línea curva)
    const ahora = Math.round(l.prog * N); const r = el.getBoundingClientRect(); let i = -1;
    for (let k = ahora + 1; k <= Math.min(N, ahora + 14); k += 1) {
      const [x, y] = aPantalla(l.puntos[k], r);
      if (Math.hypot(x - ev.clientX, y - ev.clientY) < 60) i = k;
    }
    if (i > ahora) { l.prog = i / N; tTubo(l); }
    if (l.prog >= 0.9) terminar(l, paso - 1);
  };
  const arriba = () => { arrastrando = false; };

  // ── el cuchillo: en reposo junto a la tabla, o con la hoja en la línea ──
  const meta = { pos: new THREE.Vector3(), quat: new THREE.Quaternion() };
  const mtx = new THREE.Matrix4();
  const poseDe = (l, k, alto) => {
    const p = l.curva.getPoint(Math.min(0.999, k)); const tg = l.curva.getTangent(Math.min(0.999, k));
    const xA = tg.clone().multiplyScalar(0.8).add(new THREE.Vector3(0, -0.6, 0)).normalize();
    const zA = new THREE.Vector3().crossVectors(xA, ARRIBA).normalize();
    const yA = new THREE.Vector3().crossVectors(zA, xA);
    mtx.makeBasis(xA, yA, zA); meta.quat.setFromRotationMatrix(mtx);
    meta.pos.copy(p).addScaledVector(xA, -0.42).addScaledVector(yA, 0.012 + alto);
  };

  const suave = (x) => x * x * (3 - 2 * x);
  const actualizar = (dt) => {
    t += dt;
    const l = corteActual();
    // «cortar por mí»
    if (l && !l.hecho && solo > 0) { l.prog = Math.min(1, l.prog + dt / 1.5); tTubo(l); if (l.prog >= 1) terminar(l, paso - 1); }
    // guía que respira (solo la del corte de ahora)
    lineas.forEach((ln) => { ln.guia.visible = activo && ln === l && !ln.hecho; });
    if (l) l.guia.material.opacity = 0.55 + 0.45 * Math.sin(t * 3.2);
    // cuchillo
    if (activo && l && !l.hecho) poseDe(l, l.prog, arrastrando || solo ? 0 : 0.06);
    else { meta.pos.copy(reposo.pos); meta.quat.copy(reposo.quat); }
    const k = 1 - Math.exp(-dt * (arrastrando || solo ? 18 : 6));
    cuchillo.position.lerp(meta.pos, k); cuchillo.quaternion.slerp(meta.quat, k);
    // lomos que vuelan a la charola
    for (let i = vuelos.length - 1; i >= 0; i -= 1) {
      const f = vuelos[i]; f.t = Math.min(1, f.t + dt / 1.2); const e = suave(f.t);
      f.lomo.position.lerpVectors(f.desde, f.lomo.userData.fin, e); f.lomo.position.y += Math.sin(e * Math.PI) * 0.28;
      f.lomo.rotation.set(0, (1 - e) * 1.4, Math.sin(e * Math.PI) * 0.25);
      if (f.t >= 1) vuelos.splice(i, 1);
    }
    // emplatar: las rebanadas caen una por una en abanico
    if (tEmplatar >= 0) {
      tEmplatar += dt;
      rebanadas.forEach((r, i) => {
        const e = suave(Math.min(1, Math.max(0, (tEmplatar - i * 0.16) / 0.45)));
        r.visible = e > 0; r.position.copy(r.userData.fin); r.position.y += (1 - e) * 0.12;
        r.scale.copy(r.userData.escala).multiplyScalar(0.4 + 0.6 * e);
      });
    }
  };

  // dónde poner los textos (en px de la pantalla)
  const ANCLAS = {
    cabeza: new THREE.Vector3(-0.68, 0.2, 0),
    plato: new THREE.Vector3(-0.5, 0.06, 0.42),
  };
  const ancla = (nombre) => {
    const r = el.getBoundingClientRect();
    let p = ANCLAS[nombre];
    const m = /^(linea|lomo)(\d)(?::(\d+))?$/.exec(nombre); // linea0:22 = punto 22 de la línea 0
    if (m) p = m[1] === 'linea' ? lineas[+m[2]].puntos[+(m[3] || 0)] : lomos[+m[2]].userData.fin.clone().add(new THREE.Vector3(0, 0.09, 0));
    if (!p) return null;
    v.copy(p); g.localToWorld(v); v.project(camara);
    if (v.z > 1) return null;
    return { x: (v.x + 1) / 2 * r.width + r.left, y: (1 - v.y) / 2 * r.height + r.top };
  };

  completo();
  return {
    abajo, mueve, arriba, actualizar, ancla,
    vista: () => (activo && paso >= 1 && paso <= 3 ? 1 : 0), // 1 = la cámara sube para ver las líneas
    alCambio(fn) { alCambio = fn || (() => {}); },
    empezar() { activo = true; paso = 0; desdeCero(); avisar(); },
    salir() { activo = false; arrastrando = false; paso = -1; completo(); el.style.cursor = ''; },
    irA(n) {
      paso = n;
      if (n >= 1 && n <= 3) lineas.slice(0, n - 1).forEach((ln, i) => { if (!ln.hecho) { ln.hecho = true; ln.prog = 1; tTubo(ln); lomos[i].visible = true; lomos[i].position.copy(lomos[i].userData.fin); } });
      avisar();
    },
    cortarSolo() { const l = corteActual(); if (l && !l.hecho) solo = 1; },
    emplatar() { if (tEmplatar < 0) { tEmplatar = 0; avisar(); } },
    reiniciar() { desdeCero(); paso = 0; avisar(); },
  };
}
