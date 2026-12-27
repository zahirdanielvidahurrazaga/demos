// Sonido sin archivos (Web Audio). Nace callado: solo suena tras el primer toque.
let ctx = null; let sal = null; let aire = null; let muelle = null; let mudo = false;
function prende() {
  if (ctx) { ctx.resume?.(); return true; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return false; }
  sal = ctx.createGain(); sal.gain.value = mudo ? 0 : 1; sal.connect(ctx.destination);
  const b = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate); const d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i += 1) { l = 0.97 * l + 0.03 * (Math.random() * 2 - 1); d[i] = l * 9; }
  const ruido = () => { const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.start(); return s; };
  aire = { f: ctx.createBiquadFilter(), g: ctx.createGain() }; aire.f.type = 'bandpass'; aire.f.Q.value = 0.7; aire.g.gain.value = 0; ruido().connect(aire.f); aire.f.connect(aire.g); aire.g.connect(sal);
  muelle = { f: ctx.createBiquadFilter(), g: ctx.createGain() }; muelle.f.type = 'bandpass'; muelle.f.Q.value = 9; muelle.g.gain.value = 0; ruido().connect(muelle.f); muelle.f.connect(muelle.g); muelle.g.connect(sal);
  return true;
}
const a = (p, v, t = 0.08) => p.setTargetAtTime(v, ctx.currentTime, t);
export const calla = (v) => { mudo = v; if (ctx) a(sal.gain, v ? 0 : 1); };
export const despierta = prende;
/** aire: qué tan fuerte sopla (0..1) y si entra (agudo) o sale (grave) */
export function sopla(k, entra) { if (!ctx) return; a(aire.g.gain, k * 0.22, 0.18); a(aire.f.frequency, entra ? 900 + k * 700 : 420 + k * 260, 0.25); }
/** resorte: velocidad con la que se estira y qué tan estirado va */
export function rechina(v, x) { if (!ctx) return; a(muelle.g.gain, Math.min(0.11, v * 0.09), 0.05); a(muelle.f.frequency, 320 + x * 900, 0.04); }
/** el carro llega a su tope: golpe acolchado de madera */
export function tope(f = 1) {
  if (!ctx) return; const t = ctx.currentTime;
  [[92, 0.34, 0.3], [184, 0.1, 0.12], [410, 0.03, 0.07]].forEach(([h, v, d]) => { const o = ctx.createOscillator(); const g = ctx.createGain(); o.frequency.setValueAtTime(h * 1.25, t); o.frequency.exponentialRampToValueAtTime(h, t + 0.06); g.gain.setValueAtTime(v * f, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(sal); o.start(t); o.stop(t + d + 0.05); });
}
export function campana(n = 0) {
  if (!ctx) return; const t = ctx.currentTime; const h = [392, 440, 523.25, 587.33][n % 4];
  [[1, 0.1, 3.2], [2.01, 0.035, 2], [3.9, 0.012, 1]].forEach(([m, v, d]) => { const o = ctx.createOscillator(); const g = ctx.createGain(); o.frequency.value = h * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(sal); o.start(t); o.stop(t + d); });
}
export const duerme = () => { if (ctx) { a(aire.g.gain, 0); a(muelle.g.gain, 0); } };
/** una hoja que pasa: roce de papel que sube y cae */
export function hoja() {
  if (!ctx) return; const t = ctx.currentTime; const s = ctx.createBufferSource(); const b = ctx.createBuffer(1, ctx.sampleRate * 0.7, ctx.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i += 1) d[i] = (Math.random() * 2 - 1) * (0.6 + 0.4 * Math.random()); s.buffer = b;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(1400, t); f.frequency.linearRampToValueAtTime(4200, t + 0.22); f.frequency.linearRampToValueAtTime(1100, t + 0.6); const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.075, t + 0.12); g.gain.linearRampToValueAtTime(0.025, t + 0.32); g.gain.linearRampToValueAtTime(0.06, t + 0.46); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.68); s.connect(f); f.connect(g); g.connect(sal); s.start(t);
}
