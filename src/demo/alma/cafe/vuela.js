import { quieto } from '../movil/gestos';

/** Lo que agregas sale volando de la pantalla y cae en el carrito de la barra. */
export function vuela(img, destino) {
  const raiz = document.querySelector('.ak-movil'); if (!img || !destino || !raiz || quieto()) return;
  const a = img.getBoundingClientRect(); const b = destino.getBoundingClientRect(); const c = img.cloneNode(); c.className = 'cf-vuela'; c.style.cssText = `left:${a.x}px;top:${a.y}px;width:${a.width}px;height:${a.height}px`; raiz.append(c);
  const x = b.x + b.width / 2 - a.x - a.width / 2; const y = b.y + b.height / 2 - a.y - a.height / 2;
  c.animate([{ transform: 'none', easing: 'cubic-bezier(.3,0,.7,.4)' }, { transform: `translate(${x * 0.3}px, ${-40}px) scale(.62) rotate(-8deg)`, offset: 0.38, easing: 'cubic-bezier(.5,0,.8,.6)' }, { transform: `translate(${x}px, ${y}px) scale(.1) rotate(14deg)`, opacity: 1 }], { duration: 640 }).finished.then(() => { c.remove(); destino.classList.remove('cf-cae'); void destino.offsetWidth; destino.classList.add('cf-cae'); }, () => c.remove());
}
