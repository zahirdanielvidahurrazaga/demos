// ─────────────────────────────────────────────────────────────────────────────
// EL CUADRO QUE SE ENCOGE (22-dic-2026): al dar «Reservar» en la obra abierta, el
// mismo cuadro vuela y se acomoda en el renglón «tu noche» de la taquilla.
// Se deja encima una copia congelada de la pantalla: la ficha se desvanece y solo
// el cuadro viaja. El destino se mide en cada cuadro de animación, porque la
// taquilla viene entrando y se mueve.
// ─────────────────────────────────────────────────────────────────────────────
const DURA = 780;
const suave = (t) => (t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2);

export function volarAlResumen(caja, grande) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const a = grande.getBoundingClientRect();
  const copia = caja.cloneNode(true);
  copia.className = 'hj ob ob-vuelo'; copia.inert = true;
  copia.removeAttribute('role'); copia.removeAttribute('aria-modal');
  const g = copia.querySelector('.ob-grande');
  Object.assign(g.style, { position: 'fixed', left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, transformOrigin: '0 0' });
  document.body.append(copia);
  copia.querySelector('.ob-ficha').scrollTop = caja.querySelector('.ob-ficha').scrollTop;

  const pedido = performance.now();
  let inicio = 0; let mini = null;
  const paso = (t) => {
    if (!mini) {
      mini = document.querySelector('.tq2-noche .mini');
      if (!mini) { if (t - pedido < 1200) requestAnimationFrame(paso); else copia.remove(); return; }
      mini.style.visibility = 'hidden'; inicio = t;
    }
    const p = Math.min(1, (t - inicio) / DURA); const q = suave(p);
    const b = mini.getBoundingClientRect();
    if (p >= 1 || !b.width) { mini.style.visibility = ''; copia.remove(); return; }
    g.style.transform = `translate(${(b.left - a.left) * q}px, ${(b.top - a.top) * q}px) scale(${1 + (b.width / a.width - 1) * q})`;
    requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}
