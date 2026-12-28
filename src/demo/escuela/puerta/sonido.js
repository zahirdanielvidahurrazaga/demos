// Sonidos de la puerta, hechos con Web Audio (sin archivos). Cada grado tiene su nota, de grave a aguda conforme
// van creciendo: dos hermanos suenan juntos.
const NOTAS = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3, 784, 880];
const LLAVE = 'demo_cricri_silencio';
let ctx = null; let sale = null;
export const enSilencio = () => { try { return localStorage.getItem(LLAVE) === '1'; } catch { return false; } };
export const ponerSilencio = (si) => { try { localStorage.setItem(LLAVE, si ? '1' : '0'); } catch { /* sin almacenamiento */ } };

function listo() {
  if (enSilencio()) return null;
  try {
    if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); sale = ctx.createGain(); sale.gain.value = 0.32; sale.connect(ctx.destination); }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch { return null; }
}
// una tecla de marimba: el tono y un armónico corto que hace el golpe
function tecla(f, t, fuerza = 1, dura = 0.9) {
  [[1, 1, dura], [3.93, 0.28, 0.12], [9.2, 0.07, 0.05]].forEach(([m, g, d]) => {
    const o = ctx.createOscillator(); const v = ctx.createGain(); o.frequency.value = f * m;
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g * fuerza, t + 0.004); v.gain.exponentialRampToValueAtTime(0.0008, t + d);
    o.connect(v).connect(sale); o.start(t); o.stop(t + d + 0.02);
  });
}
export function sonar(que, grados = [4]) {
  if (!listo()) return;
  const t = ctx.currentTime + 0.01;
  if (que === 'lee') { tecla(1568, t, 0.22, 0.12); return; }
  if (que === 'nota') { tecla(NOTAS[grados[0]] || 440, t, 0.8, 1.1); return; }
  if (que === 'no') { tecla(174.6, t, 0.9, 0.5); tecla(164.8, t + 0.2, 0.9, 0.7); return; }
  if (que === 'llama') { tecla(523.3, t, 0.6); tecla(659.3, t + 0.13, 0.6); tecla(523.3, t + 0.26, 0.6); return; }
  grados.forEach((g, i) => {
    const f = NOTAS[g] || 440; const c = t + i * 0.09;
    if (que === 'sale') { tecla(f * 1.5, c, 0.6); tecla(f, c + 0.16, 0.8, 1.2); } else { tecla(f, c, 0.8); tecla(f * 1.5, c + 0.14, 0.7, 1.1); if (i === grados.length - 1) tecla(f * 2, c + 0.28, 0.5, 1.3); }
  });
}
