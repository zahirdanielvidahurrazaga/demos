// ─────────────────────────────────────────────────────────────────────────────
// SONIDO — «LA CANCIÓN DE LA CASA» (23-dic-2026). Una sola canción que cada sala
// toca a su manera, con instrumentos grabados (contrabajo, escobillas y piano;
// de dónde salen y cómo se vuelve a grabar: scripts/arda/musica/LEEME.md).
//
//   puerta    el trío, oído desde la calle: grave y tapado; se aclara al abrirse
//   mirador   el trío completo
//   arte      las escobillas al frente (suenan a pincel) y un piano que gotea
//   neón      se va la luz, se calla todo, y la misma canción vuelve en luz negra
//   taller    la percusión es la cocina: tabla, cuchillo, cazuela, cajón
//   privada   piano solo y contrabajo con arco, como si tocaran para tu mesa
//
// Todas las pistas miden lo mismo (16 compases) y giran a la vez, así que pasar
// de sala es que unos músicos se callan y otros entran, sin perder el compás.
// La firma de la casa son cuatro notas con su nombre, A·R·D·A = la-re-re-la:
// caben en todos los acordes, por eso puede sonar en cualquier momento.
// `pulso()` dice qué tan fuerte va la música: con eso laten las luces del 3D.
// ─────────────────────────────────────────────────────────────────────────────

const RUTA = '/arda/musica/';
const PULSO = 60 / 84;
const LARGO = 64 * PULSO; // 16 compases de 4
const PRE = 0.25; // lo que cada archivo trae de más antes del primer compás (empaca.py)
const SWING = 0.64; // la corchea de «y» cae al 64 % del pulso
const NIVEL = 1.5;

// quién toca en cada sala y qué tan fuerte (0 = la puerta; las demás, como en el motor)
const TRIO = { contrabajo: 1, escobillas: 0.42, 'piano-casa': 1.1 };
const SALAS = [TRIO, TRIO, { contrabajo: 0.72, escobillas: 0.62, 'piano-arte': 1.3 }, { neon: 0.8 }, { contrabajo: 0.9, cocina: 0.95 }, { privada: 1.15 }];
const LATE = { contrabajo: 1, neon: 1, cocina: 0.6, privada: 0.9, 'piano-casa': 0.25, 'piano-arte': 0.3 }; // cuánto mueve cada quien las luces
const NEON = 3;
const LIGERO = typeof window !== 'undefined' && window.matchMedia('(max-width: 760px)').matches; // en celular solo se guardan abiertas las salas de junto

let ctx = null; let maestro = null; let musica = null; let puertaF = null; let calle = null; let vivo = false;
let empezo = false; let t0 = 0; // cuándo cayó el primer compás en el reloj del audio
let salaHoy = 1; let abierta = 1; let lejosHoy = false; const motivos = new Set(); let latido = null; let timer = 0; let tSala = 0;
const pistas = {}; const crudos = {}; const oyentes = new Set();

// ── archivos ──
const baja = (n) => {
  crudos[n] ??= fetch(`${RUTA}${n}.m4a`).then((r) => { if (!r.ok) throw new Error(`${n} ${r.status}`); return r.arrayBuffer(); }).catch((e) => { delete crudos[n]; throw e; });
  return crudos[n];
};
const trae = (n) => {
  const p = (pistas[n] ??= {});
  if (p.buf) return Promise.resolve(p);
  p.espera ??= baja(n).then((b) => ctx.decodeAudioData(b.slice(0))).then((buf) => { p.buf = buf; return p; }).finally(() => { p.espera = null; });
  return p.espera;
};
const traeLatido = () => fetch(`${RUTA}latido.json`).then((r) => r.json()).then((j) => {
  latido = { cada: j.cada };
  Object.keys(LATE).forEach((n) => { if (j[n]) latido[n] = Uint8Array.from(atob(j[n]), (c) => c.charCodeAt(0)); });
}).catch(() => {});
// se pide desde la pantalla de carga: al tocar «Entrar con sonido» ya está lista
export function precargar() {
  if (navigator.connection?.saveData) return;
  ['firma', ...Object.keys(TRIO)].forEach((n) => baja(n).catch(() => {}));
}

// ── reloj: todo cae en su compás ──
const fase = (t) => (((t - t0) % LARGO) + LARGO) % LARGO;
const enPulso = (t) => t0 + Math.ceil((t - t0) / PULSO) * PULSO;
const enCorchea = (t) => { const b = Math.floor((t - t0) / PULSO); const dentro = (t - t0) / PULSO - b; return t0 + (b + (dentro <= 0 ? 0 : dentro <= SWING ? SWING : 1)) * PULSO; };
const lleva = (param, v, t, suave) => { param.cancelScheduledValues(ctx.currentTime); param.setTargetAtTime(v, Math.max(t, ctx.currentTime), suave); };

function armar() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  maestro = ctx.createGain(); maestro.gain.value = 0; maestro.connect(ctx.destination);
  puertaF = ctx.createBiquadFilter(); puertaF.type = 'lowpass'; puertaF.Q.value = 0.4; puertaF.connect(maestro);
  musica = ctx.createGain(); musica.connect(puertaF);
  // la ciudad: ruido café, lejos y bajito
  const n = ctx.sampleRate * 4; const buf = ctx.createBuffer(1, n, ctx.sampleRate); const d = buf.getChannelData(0);
  let ult = 0; for (let i = 0; i < n; i += 1) { ult = (ult + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = ult * 3.5; }
  const ruido = ctx.createBufferSource(); ruido.buffer = buf; ruido.loop = true;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 360;
  calle = ctx.createGain(); calle.gain.value = 0.03; ruido.connect(f).connect(calle).connect(maestro); ruido.start();
  acomodaPuerta(0);
}

// ── músicos ──
function gira(n) { // empieza a dar vueltas en el compás que va, en silencio
  const p = pistas[n]; if (p.src) return;
  p.gana = ctx.createGain(); p.gana.gain.value = 0; p.gana.connect(musica); p.v = 0;
  p.src = ctx.createBufferSource(); p.src.buffer = p.buf; p.src.loop = true; p.src.loopStart = PRE; p.src.loopEnd = PRE + LARGO; p.src.connect(p.gana);
  const t = Math.max(t0, ctx.currentTime + 0.04); p.src.start(t, PRE + fase(t));
}
function mezcla() {
  if (!vivo || !empezo) return;
  const quiere = SALAS[salaHoy]; const nombres = Object.keys(quiere);
  // las de esta sala primero; si falta alguna, los de antes siguen tocando mientras llega (menos en el apagón)
  const faltan = nombres.filter((n) => !pistas[n]?.buf);
  if (faltan.length) Promise.all(faltan.map(trae)).then(mezcla).catch(() => {});
  if (faltan.length && salaHoy !== NEON) return;
  const ya = ctx.currentTime; const entra = salaHoy === NEON ? enPulso(ya + 1.15) : enPulso(ya + 0.03);
  Object.entries(pistas).forEach(([n, p]) => {
    if (!p.buf || !(n in LATE || n === 'escobillas')) return;
    const v = quiere[n] || 0; if (v) gira(n);
    if (!p.src || p.v === v) return;
    const cambia = p.v > 0 && v > 0; p.v = v;
    if (v) lleva(p.gana.gain, v, cambia ? ya : entra, cambia ? 0.5 : salaHoy === NEON ? 0.6 : 0.22);
    else if (salaHoy === NEON) lleva(p.gana.gain, 0, ya, 0.018); // se fue la luz: se callan de golpe
    else lleva(p.gana.gain, 0, n === 'neon' ? ya : entra, n === 'neon' ? 0.12 : 0.3);
  });
  clearTimeout(mezcla.id); mezcla.id = setTimeout(vecinas, 2600);
}
// ir trayendo las salas de junto y, en celular, soltar las que quedaron lejos (cada una ocupa ~17 MB abierta)
function vecinas() {
  if (!vivo) return;
  const cerca = new Set([-1, 0, 1].flatMap((k) => Object.keys(SALAS[salaHoy + k] || {})));
  [...cerca].reduce((va, n) => va.then(() => trae(n)).catch(() => {}), Promise.resolve());
  if (LIGERO) Object.entries(pistas).forEach(([n, p]) => { if ((n in LATE || n === 'escobillas') && p.buf && !cerca.has(n)) { p.src?.stop(); p.gana?.disconnect(); delete pistas[n]; } });
}
function suelta(n, { desde = 0, dura, t, gana = 1, lado = 0 }) { // una nota o frase, una sola vez
  const s = ctx.createBufferSource(); s.buffer = pistas[n].buf; const g = ctx.createGain(); g.gain.value = gana;
  let fin = g; if (lado && ctx.createStereoPanner) { fin = ctx.createStereoPanner(); fin.pan.value = lado; g.connect(fin); }
  s.connect(g); fin.connect(maestro); s.start(t, desde, dura);
}

// ── la puerta: v 0 cerrada → 1 ya estás adentro. `lejos` = bajaste al calendario o hay una hoja abierta ──
function acomodaPuerta(suave = 0.09) {
  const t = ctx.currentTime; const v = abierta;
  const hz = Math.min(330 * (18500 / 330) ** v, lejosHoy ? 2600 : 18500);
  const gana = (1 + 0.1 * (1 - v)) * (lejosHoy ? 0.55 : 1); const ciudad = 0.03 + 0.1 * (1 - v);
  if (!suave) { puertaF.frequency.value = hz; musica.gain.value = gana; calle.gain.value = ciudad; return; }
  lleva(puertaF.frequency, hz, t, lejosHoy ? 0.4 : suave); lleva(musica.gain, gana, t, suave * 2); lleva(calle.gain, ciudad, t, suave * 2);
}
export function puerta(v) {
  if (Math.abs(v - abierta) < 0.004 && !(v !== abierta && (v === 0 || v === 1))) return;
  abierta = v; if (ctx) acomodaPuerta();
}
export function lejos(motivo, si) { if (si) motivos.add(motivo); else motivos.delete(motivo); const v = motivos.size > 0; if (lejosHoy === v) return; lejosHoy = v; if (ctx) acomodaPuerta(0.3); }

// ── en qué sala estás (la dice el motor en cada cuadro) ──
export function sala(i) {
  if (i === salaHoy) return;
  const neon = i === NEON || salaHoy === NEON; salaHoy = i;
  clearTimeout(tSala);
  if (neon) mezcla(); else tSala = setTimeout(mezcla, 160); // si solo va de paso, ni se enteran
}

// ── qué tan fuerte va la música ahorita (0..1), para que las luces laten con ella ──
export function pulso() {
  if (!vivo || !latido || !empezo) return 0;
  const t = ctx.currentTime - (ctx.outputLatency || 0); if (t < t0) return 0;
  const k = Math.floor(fase(t) * latido.cada); let s = 0;
  Object.keys(SALAS[salaHoy]).forEach((n) => { const l = latido[n]; if (l && pistas[n]?.v) s += (l[Math.min(k, l.length - 1)] / 255) * LATE[n]; });
  return Math.min(1, s);
}

// ── la firma: la-re-re-la. Sola encima de la canción, en el pulso que sigue ──
export function firma(gana = 0.8) {
  if (!vivo || !empezo) return;
  trae('notas').then(() => { if (vivo) suelta('notas', { desde: 16, dura: 6.5, t: enPulso(ctx.currentTime + 0.05), gana }); }).catch(() => {});
}

// ── pintar suena: cada tramo de pincel suelta una nota, en la corchea que sigue; más arriba, más aguda ──
const NOTAS = [69, 72, 74, 79, 81, 84, 86, 91]; // las mismas de notas.m4a, una cada 2 s
let trazo = null; let camino = 0; let ultima = 0; let eco = null;
export function pincelada(u, v, neon) {
  if (!vivo || !empezo) return;
  if (!pistas.notas?.buf) { trae('notas').catch(() => {}); return; }
  const ya = ctx.currentTime;
  if (trazo && ya - trazo.t < 0.25) camino += Math.hypot(u - trazo.u, v - trazo.v); else camino = 1; // al apoyar el pincel suena de una vez
  trazo = { u, v, t: ya };
  if (camino < 0.085) return;
  const t = enCorchea(ya + 0.02); if (t - ultima < 0.15) return;
  camino = 0; ultima = t;
  const k = Math.max(0, Math.min(7, Math.round(v * 7 + (Math.random() - 0.5) * 1.4))); const gana = 0.7 + Math.random() * 0.5; const lado = (u - 0.5) * 0.9;
  if (neon) vidrio(NOTAS[k], t, 0.03 * gana, lado); else suelta('notas', { desde: k * 2, dura: 1.95, t, gana: gana * 1.5, lado });
}
function vidrio(nota, t, gana, lado) { // la misma nota en luz negra: vidrio con eco
  if (!eco) { eco = ctx.createDelay(1); eco.delayTime.value = (PULSO * 2) / 3; const v = ctx.createGain(); v.gain.value = 0.42; eco.connect(v).connect(eco); v.connect(maestro); }
  const hz = 440 * 2 ** ((nota - 69) / 12);
  const o = ctx.createOscillator(); o.frequency.value = hz; const m = ctx.createOscillator(); m.frequency.value = hz * 3.5;
  const gm = ctx.createGain(); gm.gain.setValueAtTime(hz * 1.6, t); gm.gain.exponentialRampToValueAtTime(1, t + 0.5); m.connect(gm).connect(o.frequency);
  const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gana, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
  const p = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain(); if (p.pan) p.pan.value = lado;
  o.connect(g).connect(p); p.connect(maestro); p.connect(eco); [o, m].forEach((x) => { x.start(t); x.stop(t + 1.6); });
}

// de vez en cuando, dos copas que chocan (solo donde hay mesa y ya adentro)
function copas() {
  if (!vivo) return;
  if ((salaHoy === 1 || salaHoy === 5) && abierta > 0.9 && !lejosHoy) {
    const t = ctx.currentTime;
    [2349, 3136].forEach((f, i) => {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f * (0.995 + Math.random() * 0.01);
      const g = ctx.createGain(); g.gain.setValueAtTime(0, t + i * 0.05); g.gain.linearRampToValueAtTime(0.014, t + i * 0.05 + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.05 + 1.4);
      o.connect(g).connect(maestro); o.start(t + i * 0.05); o.stop(t + 1.6);
    });
  }
  timer = setTimeout(copas, 16000 + Math.random() * 18000);
}

// ── prender y apagar ──
// iPhone con el interruptor en silencio: sin esto Safari no deja sonar nada, aunque la persona haya elegido «con sonido»
const sesion = (tipo) => { try { if (navigator.audioSession) navigator.audioSession.type = tipo; } catch { /* Safari viejo */ } };

export function prender() {
  sesion('playback');
  if (!ctx) armar();
  ctx.resume(); vivo = true; clearTimeout(apagar.id);
  lleva(maestro.gain, NIVEL, ctx.currentTime, empezo ? 0.35 : 0.08);
  clearTimeout(timer); timer = setTimeout(copas, 15000);
  oyentes.forEach((f) => f(true));
  if (empezo) { mezcla(); return; }
  if (!latido) traeLatido();
  // primero la firma, sola; y en el compás que sigue le contestan los músicos (desde la puerta se oyen adentro)
  const arranca = (suena) => {
    if (empezo) return; empezo = true;
    const t = ctx.currentTime + 0.1; if (suena) suelta('firma', { t, gana: 1.15 });
    t0 = t + (suena ? 0.05 + 4 * PULSO : 0); mezcla();
  };
  Object.keys(SALAS[salaHoy]).forEach((n) => trae(n).catch(() => {}));
  trae('firma').then(() => arranca(true)).catch(() => arranca(false));
}
export function apagar() {
  if (!ctx) return;
  vivo = false; clearTimeout(timer); clearTimeout(tSala); clearTimeout(mezcla.id);
  lleva(maestro.gain, 0, ctx.currentTime, 0.16); sesion('auto');
  apagar.id = setTimeout(() => { if (!vivo) ctx.suspend(); }, 1100);
  oyentes.forEach((f) => f(false));
}
export const sonando = () => vivo;
export function alCambiar(f) { oyentes.add(f); return () => oyentes.delete(f); }
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (ctx && vivo) { if (document.hidden) ctx.suspend(); else ctx.resume(); } });

// el apagador de la Noche Neón: chasquido del interruptor; al apagar, un golpe
// grave (se cae la corriente) y después el zumbido bajito de los tubos de neón
let zumbido = null;
export function apagador(oscuro) {
  if (!ctx || !vivo) return;
  const t = ctx.currentTime;
  const largo = Math.floor(ctx.sampleRate * 0.05); const b = ctx.createBuffer(1, largo, ctx.sampleRate); const d = b.getChannelData(0);
  for (let i = 0; i < largo; i += 1) d[i] = (Math.random() * 2 - 1) * (1 - i / largo) ** 6;
  const click = ctx.createBufferSource(); click.buffer = b;
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1800;
  const gc = ctx.createGain(); gc.gain.value = 0.4; click.connect(hp).connect(gc).connect(maestro); click.start(t);
  if (oscuro) {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(32, t + 0.7);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    o.connect(g).connect(maestro); o.start(t); o.stop(t + 1);
    if (!zumbido) {
      const z = ctx.createOscillator(); z.type = 'sawtooth'; z.frequency.value = 110; // un la: cabe en todos los acordes
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520;
      zumbido = ctx.createGain(); zumbido.gain.value = 0; z.connect(lp).connect(zumbido).connect(maestro); z.start();
    }
    zumbido.gain.cancelScheduledValues(t); zumbido.gain.setValueAtTime(0, t + 0.5); zumbido.gain.linearRampToValueAtTime(0.009, t + 1.4);
  } else if (zumbido) {
    zumbido.gain.cancelScheduledValues(t); zumbido.gain.linearRampToValueAtTime(0, t + 0.3);
  }
}

if (import.meta.env?.DEV && typeof window !== 'undefined') window.__son = { pistas, estado: () => ({ vivo, empezo, sala: salaHoy, abierta, lejos: lejosHoy, t0, t: ctx?.currentTime, hz: puertaF?.frequency.value, toca: Object.fromEntries(Object.entries(pistas).filter(([, p]) => p.v).map(([n, p]) => [n, p.v])) }), nodo: () => maestro, ctx: () => ctx, pulso, puerta, sala, lejos, firma, pincelada };
