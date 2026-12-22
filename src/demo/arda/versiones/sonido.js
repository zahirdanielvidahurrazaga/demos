// ─────────────────────────────────────────────────────────────────────────────
// SONIDO — ambiente de terraza hecho con Web Audio (sin archivos):
// murmullo de ciudad (ruido café filtrado), un trío de jazz tranquilo generado aquí
// y, de vez en cuando, copas que chocan. Las cuatro referencias traen sonido;
// aquí arranca solo al tocar «Entrar» y se apaga con el botón.
// ─────────────────────────────────────────────────────────────────────────────

let ctx = null; let maestro = null; let vivo = false; let timer = 0;
const oyentes = new Set();

// ── música: TRÍO DE JAZZ tranquilo, generado aquí (nada de archivos) ──
// contrabajo que camina, piano eléctrico que acompaña a contratiempo, escobillas
// y un ride suavecito con swing; de vez en cuando el piano suelta una frase.
// 8 compases en fa: Gm9 · C13 · Fmaj9 · Fmaj9 · Am7 · D7(b9) · Gm9 · C7(13),
// a 84 pulsos por minuto. Muy bajito: es ambiente de terraza, no concierto.
const PULSO = 60 / 84; const SWING = 0.64; // la corchea de «y» cae a 64 % del pulso
const COMPASES = [
  { raiz: 43, tonos: [43, 46, 50, 53], voz: [58, 62, 65, 69] }, // Gm9
  { raiz: 48, tonos: [48, 52, 55, 58], voz: [58, 64, 69, 74] }, // C13
  { raiz: 41, tonos: [41, 45, 48, 52], voz: [57, 60, 64, 67] }, // Fmaj9
  { raiz: 41, tonos: [41, 45, 48, 50], voz: [57, 60, 62, 67] }, // Fmaj9 (6/9)
  { raiz: 45, tonos: [45, 48, 52, 55], voz: [55, 60, 64, 67] }, // Am7
  { raiz: 50, tonos: [50, 54, 57, 60], voz: [54, 60, 63, 69] }, // D7(b9)
  { raiz: 43, tonos: [43, 46, 50, 53], voz: [58, 62, 65, 69] }, // Gm9
  { raiz: 48, tonos: [48, 52, 55, 58], voz: [58, 64, 69, 76] }, // C7(13)
];
const MELODIA = [65, 67, 69, 72, 74, 77, 79, 81]; // fa mayor (sin el si), arriba
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
let musica = null; let ruidoB = null; let reloj = 0; let siguiente = 0; let paso = 0;

function reverb() {
  const largo = ctx.sampleRate * 2.6; const ir = ctx.createBuffer(2, largo, ctx.sampleRate);
  for (let c = 0; c < 2; c += 1) { const d = ir.getChannelData(c); for (let i = 0; i < largo; i += 1) d[i] = (Math.random() * 2 - 1) * (1 - i / largo) ** 3; }
  const v = ctx.createConvolver(); v.buffer = ir; return v;
}
const panear = (x) => { const p = ctx.createStereoPanner(); p.pan.value = x; p.connect(musica); return p; };
// piano eléctrico: seno + campanita de la 2ª y un trémolo lento
function piano(m, t, vel, dur, pan = 0) {
  const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + 0.012); g.gain.exponentialRampToValueAtTime(vel * 0.4, t + 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1900;
  [[1, 1], [2, 0.12], [4.01, 0.025]].forEach(([k, a]) => { const o = ctx.createOscillator(); o.frequency.value = hz(m) * k; o.detune.value = (Math.random() - 0.5) * 5; const ga = ctx.createGain(); ga.gain.value = a; o.connect(ga).connect(g); o.start(t); o.stop(t + dur + 0.05); });
  g.connect(f).connect(panear(pan));
}
// contrabajo: pulsado redondo, mucho cuerpo y casi nada de brillo
function bajo(m, t, vel = 0.11) {
  const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + 0.008); g.gain.exponentialRampToValueAtTime(vel * 0.35, t + 0.18); g.gain.exponentialRampToValueAtTime(0.0001, t + PULSO * 1.05);
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(320, t + 0.25);
  [['sine', 1, 1], ['triangle', 2, 0.25]].forEach(([tipo, k, a]) => { const o = ctx.createOscillator(); o.type = tipo; o.frequency.value = hz(m) * k; const ga = ctx.createGain(); ga.gain.value = a; o.connect(ga).connect(g); o.start(t); o.stop(t + PULSO * 1.1); });
  g.connect(f).connect(panear(-0.15));
}
// ruido filtrado: ride, escobillas, hi-hat
function ruido(t, dur, { tipo = 'bandpass', frec = 6000, q = 0.8, vel = 0.01, ataque = 0.003, pan = 0 } = {}) {
  const src = ctx.createBufferSource(); src.buffer = ruidoB; src.playbackRate.value = 0.9 + Math.random() * 0.2;
  const f = ctx.createBiquadFilter(); f.type = tipo; f.frequency.value = frec; f.Q.value = q;
  const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(panear(pan)); src.start(t, Math.random() * 1.5); src.stop(t + dur + 0.05);
}
function compas(c, sig, t) {
  const y = (b) => t + (b + SWING) * PULSO; // la «y» con swing del pulso b
  // contrabajo: raíz, dos tonos del acorde y una nota de paso al siguiente
  const camino = [c.raiz, c.tonos[1 + Math.floor(Math.random() * 3)], c.tonos[1 + Math.floor(Math.random() * 3)], sig.raiz + (Math.random() < 0.5 ? 1 : -1)];
  camino.forEach((m, b) => bajo(m, t + b * PULSO, b === 0 ? 0.12 : 0.095));
  // ride: ding · ding-da · ding · ding-da (acento en 2 y 4)
  [0, 1, 2, 3].forEach((b) => ruido(t + b * PULSO, 0.5, { frec: 7200, q: 1.2, vel: b % 2 ? 0.011 : 0.007, pan: 0.35 }));
  [1, 3].forEach((b) => ruido(y(b), 0.3, { frec: 7600, q: 1.2, vel: 0.005, pan: 0.35 }));
  // escobillas: barrido en cada pulso y golpecito en 2 y 4; pie del hi-hat en 2 y 4
  [0, 1, 2, 3].forEach((b) => ruido(t + b * PULSO, PULSO * 0.9, { frec: 2600, q: 0.5, vel: 0.0045, ataque: PULSO * 0.45, pan: -0.25 }));
  [1, 3].forEach((b) => { ruido(t + b * PULSO, 0.18, { frec: 3200, q: 0.7, vel: 0.009, pan: -0.25 }); ruido(t + b * PULSO, 0.06, { tipo: 'highpass', frec: 8000, q: 0.5, vel: 0.004, pan: 0.2 }); });
  // piano: acompaña a contratiempo (charleston o «y» del 2 + el 4)
  const patron = Math.random() < 0.5 ? [[t, 1.3], [y(1), 0.9]] : [[y(1), 0.6], [t + 3 * PULSO, 1]];
  patron.forEach(([tt, d]) => c.voz.forEach((m, i) => piano(m, tt + i * 0.008, 0.016, d * PULSO + 0.4, 0.1)));
  // una frase de vez en cuando (corcheas con swing que bajan o suben)
  if (Math.random() < 0.38) {
    let k = Math.floor(Math.random() * MELODIA.length); const dir = Math.random() < 0.5 ? -1 : 1; const n = 3 + Math.floor(Math.random() * 3); const b0 = Math.floor(Math.random() * 2);
    for (let i = 0; i < n; i += 1) { const tt = i % 2 ? y(b0 + (i - 1) / 2) : t + (b0 + i / 2) * PULSO; piano(MELODIA[Math.max(0, Math.min(MELODIA.length - 1, k))], tt, i === n - 1 ? 0.03 : 0.022, i === n - 1 ? 1.6 : 0.5, -0.1); k += dir * (Math.random() < 0.75 ? 1 : 2); }
  }
}
function programar() { // agenda los compases que vienen (mira 1 s adelante)
  if (!vivo) return;
  while (siguiente < ctx.currentTime + 1) {
    compas(COMPASES[paso % COMPASES.length], COMPASES[(paso + 1) % COMPASES.length], siguiente);
    siguiente += 4 * PULSO; paso += 1;
  }
}

function armar() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  maestro = ctx.createGain(); maestro.gain.value = 0; maestro.connect(ctx.destination);
  // ciudad: ruido café, lejos y bajito
  const largo = ctx.sampleRate * 4; const buf = ctx.createBuffer(1, largo, ctx.sampleRate); const d = buf.getChannelData(0);
  let ult = 0; for (let i = 0; i < largo; i += 1) { const b = Math.random() * 2 - 1; ult = (ult + 0.02 * b) / 1.02; d[i] = ult * 3.5; }
  const ruido = ctx.createBufferSource(); ruido.buffer = buf; ruido.loop = true;
  const filtro = ctx.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 360;
  const gr = ctx.createGain(); gr.gain.value = 0.07;
  ruido.connect(filtro).connect(gr).connect(maestro); ruido.start();
  // ruido blanco compartido (ride, escobillas)
  ruidoB = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); { const w = ruidoB.getChannelData(0); for (let i = 0; i < w.length; i += 1) w[i] = Math.random() * 2 - 1; }
  // la música pasa por una reverb de sala (mitad seca, mitad mojada)
  musica = ctx.createGain(); musica.gain.value = 1;
  const seco = ctx.createGain(); seco.gain.value = 0.7; const mojado = ctx.createGain(); mojado.gain.value = 0.42; // un club chico, no una catedral
  const rv = reverb(); musica.connect(seco).connect(maestro); musica.connect(rv).connect(mojado).connect(maestro);
}

function copas() {
  if (!vivo) return;
  const t = ctx.currentTime;
  [2350, 3170].forEach((f, i) => {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f * (0.97 + Math.random() * 0.06);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t + i * 0.05); g.gain.linearRampToValueAtTime(0.018, t + i * 0.05 + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.05 + 1.4);
    o.connect(g).connect(maestro); o.start(t + i * 0.05); o.stop(t + 1.6);
  });
  timer = setTimeout(copas, 14000 + Math.random() * 16000);
}

export function prender() {
  if (!ctx) armar();
  ctx.resume(); vivo = true;
  maestro.gain.cancelScheduledValues(ctx.currentTime);
  maestro.gain.linearRampToValueAtTime(0.9, ctx.currentTime + 2.5);
  clearTimeout(timer); timer = setTimeout(copas, 9000);
  siguiente = Math.max(siguiente, ctx.currentTime + 0.3); clearInterval(reloj); reloj = setInterval(programar, 250); programar();
  oyentes.forEach((f) => f(true));
}
export function apagar() {
  if (!ctx) return;
  vivo = false; clearTimeout(timer); clearInterval(reloj);
  maestro.gain.cancelScheduledValues(ctx.currentTime);
  maestro.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6);
  oyentes.forEach((f) => f(false));
}
export const sonando = () => vivo;
export function alCambiar(f) { oyentes.add(f); return () => oyentes.delete(f); }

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
  const gc = ctx.createGain(); gc.gain.value = 0.5; click.connect(hp).connect(gc).connect(maestro); click.start(t);
  if (oscuro) {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(32, t + 0.7);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    o.connect(g).connect(maestro); o.start(t); o.stop(t + 1);
    if (!zumbido) {
      const z = ctx.createOscillator(); z.type = 'sawtooth'; z.frequency.value = 120;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 520;
      zumbido = ctx.createGain(); zumbido.gain.value = 0; z.connect(lp).connect(zumbido).connect(maestro); z.start();
    }
    zumbido.gain.cancelScheduledValues(t); zumbido.gain.setValueAtTime(0, t + 0.5); zumbido.gain.linearRampToValueAtTime(0.012, t + 1.4);
  } else if (zumbido) {
    zumbido.gain.cancelScheduledValues(t); zumbido.gain.linearRampToValueAtTime(0, t + 0.3);
  }
}
