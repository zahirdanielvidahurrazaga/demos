import { useEffect } from 'react';

// EL CANDADO: mientras haya una ventana abierta, la página de atrás no se mueve (Zahir, 1-ene: «se puede seguir scrolleando lo de atrás»). Sirve para todas las ventanas de la demo, del sitio, de Recepción y de Dirección, sin que cada una tenga que acordarse.
export function useCandado() {
  useEffect(() => {
    const h = document.documentElement; const abierta = () => document.querySelector('.sn dialog[open]');
    const revisa = () => { const si = !!abierta(); if (si === h.classList.contains('sn-quieto')) return; if (si) h.style.setProperty('--sn-riel', `${window.innerWidth - h.clientWidth}px`); h.classList.toggle('sn-quieto', si); };
    const o = new MutationObserver(revisa); o.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['open'] }); revisa();
    // en iPhone no basta con esconder la barra: el dedo fuera de la ventana tampoco debe mover nada
    const frena = (e) => { const d = abierta(); if (d && (!d.contains(e.target) || e.target === d) && e.cancelable) e.preventDefault(); };
    document.addEventListener('touchmove', frena, { passive: false }); document.addEventListener('wheel', frena, { passive: false });
    return () => { o.disconnect(); h.classList.remove('sn-quieto'); document.removeEventListener('touchmove', frena); document.removeEventListener('wheel', frena); };
  }, []);
}
