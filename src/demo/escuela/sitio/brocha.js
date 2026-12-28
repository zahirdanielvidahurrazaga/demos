// La orilla de brocha seca que separa un color de otro: la usan el mural, los fondos y las fotos del día.
// orilla de brocha seca: un solo contorno con cerdas de punta redonda que se adelantan distinto y, entre una y
// otra, rendijas en punta (casi todas cortas, algunas muy hondas) por donde se asoma el papel de abajo.
export const CERDAS = (() => {
  let s = 11; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const l = []; let u = -1.08; let onda = 0.5; let racha = 0;
  while (u < 1.08) {
    if (racha <= 0) { racha = 4 + r() * 10; onda = 0.1 + r() * 0.9; } racha -= 1;
    const a = 0.004 + r() ** 1.8 * 0.02; const g = 0.0022 + r() * 0.0045;
    l.push([u, a, onda * 0.7 + r() * 0.3, g, r() ** 2.6]); u += a + g;
  }
  return l;
})();
export function brochazo(cx, cy, dx, dy, d, R, largo) {
  const p = new Path2D(); const x = (u, v) => cx + dx * v - dy * u * R; const y = (u, v) => cy + dy * v + dx * u * R;
  p.moveTo(x(-1.2, 3 * R), y(-1.2, 3 * R)); p.lineTo(x(-1.2, d), y(-1.2, d));
  CERDAS.forEach(([u, a, k, g, h]) => {
    const t = d - k * largo * 0.6; const b = t + a * R * 0.9; const v = d + largo * (0.05 + h * 0.95); const m = u + a / 2;
    p.lineTo(x(u, b), y(u, b)); p.quadraticCurveTo(x(u + a * 0.06, t), y(u + a * 0.06, t), x(m, t), y(m, t)); p.quadraticCurveTo(x(u + a * 0.94, t), y(u + a * 0.94, t), x(u + a, b), y(u + a, b));
    p.lineTo(x(u + a + g / 2, v), y(u + a + g / 2, v));
  });
  p.lineTo(x(1.2, d), y(1.2, d)); p.lineTo(x(1.2, 3 * R), y(1.2, 3 * R)); p.closePath();
  return p;
}

// Pinta `color` sobre el lienzo entrando por el lado (dx, dy) y avisa al terminar. Regresa cómo cancelarlo.
export function pintar(c, color, [dx, dy], ms, alTerminar) {
  const W = c.clientWidth; const H = c.clientHeight; const k = Math.min(window.devicePixelRatio || 1, 2); c.width = Math.round(W * k); c.height = Math.round(H * k);
  const x = c.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0); x.fillStyle = color; const R = Math.hypot(W, H) / 2; const largo = R * 0.5; let raf = 0; const t0 = performance.now();
  const f = (t) => {
    const a = Math.min(1, Math.max(0, (t - t0) / ms)); const s = a < 0.5 ? 2 * a * a : 1 - ((2 - 2 * a) ** 2) / 2;
    x.clearRect(0, 0, W, H); x.fill(brochazo(W / 2, H / 2, dx, dy, R + largo * 0.65 - (2 * R + largo * 1.7) * s, R, largo));
    if (a < 1) raf = requestAnimationFrame(f); else alTerminar?.();
  };
  raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf);
}
