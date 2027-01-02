// TEMPORAL, para grabar las transiciones cuadro por cuadro: con ?lento=7, cada toque frena un momento el reloj de la página. QUITAR ANTES DE PUBLICAR.
const N = Number(new URLSearchParams(window.location.search).get('lento')) || 0;
if (N > 1) {
  let r = 1; const p = performance.now.bind(performance); let real = p(); let virt = real; const d = Date.now() - real;
  const ya = () => virt + (p() - real) / r; performance.now = ya; Date.now = () => Math.round(d + ya());
  const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = (f) => raf(() => f(ya()));
  const st = window.setTimeout.bind(window); window.setTimeout = (f, ms = 0, ...a) => st(f, ms * r, ...a);
  const pasa = () => { document.getAnimations().forEach((a) => { if (a.timeline !== document.timeline) return; const q = 1 / r; if (Math.abs(a.playbackRate - q) > 1e-4) a.playbackRate = q; }); document.querySelectorAll('video').forEach((v) => { const q = Math.max(0.0625, 1 / r); if (v.playbackRate !== q) v.playbackRate = q; }); raf(pasa); }; raf(pasa);
  const pon = (q) => { virt = ya(); real = p(); r = q; }; let id = 0; window.addEventListener('pointerdown', () => { pon(N); clearTimeout(id); id = st(() => pon(1), N * 950); }, true);
}
