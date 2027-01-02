import { useEffect, useEffectEvent, useLayoutEffect, useRef } from 'react';
import { crearCapa } from './capas';

/** Las pantallas que hay, de abajo hacia arriba, sin las que ya van saliendo. */
const pila = (el) => [...(el.closest('.sc')?.querySelectorAll(':scope > .sc-mundo, :scope > .sc-pantalla, :scope > .sc-capas > .sc-encima') || [])].filter((x) => !x.inert);
/** Motor de una pantalla: nace al montarse y sale cuando `abierta` es falso. Escape solo cierra la de hasta arriba. */
export function useEncima(caja, op, abierta, alCerrar, alFin) {
  const motor = useRef(null); const cierra = useEffectEvent(() => alCerrar()); const fin = useEffectEvent(() => alFin());
  const nace = useEffectEvent((e, q) => crearCapa(e, { ...op, debajo: pila(e).filter((x) => x !== e).at(-1), ...q }));
  useLayoutEffect(() => { const e = caja.current; const m = nace(e, { alCerrar: () => cierra(), alFin: () => fin() }); motor.current = m; e.focus({ preventScroll: true }); return () => { m.fin(); motor.current = null; }; }, [caja]);
  useEffect(() => { if (!abierta) motor.current?.salir(); }, [abierta]);
  useEffect(() => { const k = (e) => { if (e.key === 'Escape' && !op.fija && pila(caja.current).at(-1) === caja.current) cierra(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [caja, op.fija]);
}
