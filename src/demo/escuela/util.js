import { useEffect, useRef, useSyncExternalStore } from 'react';

// Utilidades sin pantalla: medir, abrir ventanas, avisar.

const parametros = new URLSearchParams(typeof window === 'undefined' ? '' : window.location.search);
// `?mov=1` fuerza las animaciones en compus que las traen apagadas desde el sistema
export const QUIETO = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches && parametros.get('mov') !== '1';
export const tope = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

export function useMedia(q) {
  return useSyncExternalStore((f) => { const m = window.matchMedia(q); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, () => window.matchMedia(q).matches);
}

// Ventanas: foco adentro, Tab que no se sale, Escape cierra y la página de atrás no se mueve
let abiertas = 0;
export function useDialogo(alCerrar) {
  const ref = useRef(null); const cerrar = useRef(alCerrar);
  useEffect(() => { cerrar.current = alCerrar; });
  useEffect(() => {
    const antes = document.activeElement; const el = ref.current;
    if (abiertas === 0) { document.documentElement.style.setProperty('--cc-barra-scroll', `${window.innerWidth - document.documentElement.clientWidth}px`); document.documentElement.classList.add('cc-sin-scroll'); }
    abiertas += 1; const mio = abiertas;
    if (el && !el.contains(document.activeElement)) (el.querySelector('[data-foco]') || el).focus({ preventScroll: true });
    const tecla = (ev) => {
      if (mio !== abiertas) return;
      if (ev.key === 'Escape') { ev.stopPropagation(); cerrar.current?.(); }
      if (ev.key !== 'Tab' || !el) return;
      const l = [...el.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex="0"]')].filter((x) => x.offsetParent !== null);
      if (!l.length) return;
      if (ev.shiftKey && (document.activeElement === l[0] || document.activeElement === el)) { ev.preventDefault(); l[l.length - 1].focus(); } else if (!ev.shiftKey && document.activeElement === l[l.length - 1]) { ev.preventDefault(); l[0].focus(); }
    };
    document.addEventListener('keydown', tecla, true);
    return () => { document.removeEventListener('keydown', tecla, true); abiertas -= 1; if (abiertas === 0) document.documentElement.classList.remove('cc-sin-scroll'); antes?.focus?.({ preventScroll: true }); };
  }, []);
  return ref;
}

// Avisito de abajo: decir('Listo') · decir('Se borró', { texto: 'Deshacer', hacer })
let aviso = null; let reloj = 0; const oyen = new Set();
const cambia = (a) => { aviso = a; oyen.forEach((f) => f()); };
export function decir(texto, accion) { clearTimeout(reloj); cambia({ texto, accion, id: Date.now() }); reloj = setTimeout(() => cambia(null), accion ? 6500 : 3600); }
export const callar = () => { clearTimeout(reloj); cambia(null); };
export const useAviso = () => useSyncExternalStore((f) => { oyen.add(f); return () => oyen.delete(f); }, () => aviso);

// Lector USB de códigos: escribe como teclado muy rápido y termina en Enter. Sirve con el foco en cualquier lado
// (menos en un campo donde alguien esté escribiendo).
export function useLector(alLeer, activo = true) {
  const f = useRef(alLeer);
  useEffect(() => { f.current = alLeer; });
  useEffect(() => {
    if (!activo) return undefined;
    let junta = ''; let ultima = 0;
    const tecla = (ev) => {
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (ev.target.closest?.('input,textarea,select,[contenteditable]') && !ev.target.closest('[data-lector]')) return;
      const t = performance.now(); if (t - ultima > 400) junta = ''; ultima = t;
      if (ev.key === 'Enter') { if (junta.length > 5) { ev.preventDefault(); const x = junta; junta = ''; f.current(x); } } else if (ev.key.length === 1) junta += ev.key;
    };
    document.addEventListener('keydown', tecla);
    return () => document.removeEventListener('keydown', tecla);
  }, [activo]);
}

// Pantalla completa: se queda solo la escuela, sin la barra de KaiZen (en iPhone el navegador no deja: el botón no sale)
export const PUEDE_GRANDE = typeof document !== 'undefined' && !!document.documentElement.requestFullscreen;
const oyeGrande = (f) => { const g = () => { document.documentElement.classList.toggle('cc-grande', !!document.fullscreenElement); f(); }; document.addEventListener('fullscreenchange', g); return () => document.removeEventListener('fullscreenchange', g); };
export const useGrande = () => useSyncExternalStore(oyeGrande, () => !!document.fullscreenElement);
export const alternarGrande = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {});

export const bajarArchivo = (nombre, contenido, tipo) => { const u = URL.createObjectURL(new Blob([contenido], { type: tipo })); const a = document.createElement('a'); a.href = u; a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); };
export const whats = (tel, texto) => `https://wa.me/${tel ? `52${tel.replace(/\D/g, '')}` : ''}?text=${encodeURIComponent(texto)}`;

// Tira que se desliza de lado (pestañas, grupos): se recorre sola hasta lo que está escogido
export function useALaVista(cual) {
  const tira = useRef(null); const ya = useRef(false);
  useEffect(() => {
    const t = tira.current; const el = t?.querySelector('[aria-current], [aria-pressed="true"]'); const primera = !ya.current; ya.current = true;
    if (!el || t.scrollWidth <= t.clientWidth + 2) return;
    const x = el.getBoundingClientRect().left - t.getBoundingClientRect().left; t.scrollTo({ left: t.scrollLeft + x - (t.clientWidth - el.offsetWidth) / 2, behavior: primera || QUIETO ? 'auto' : 'smooth' });
  }, [cual]);
  return tira;
}
