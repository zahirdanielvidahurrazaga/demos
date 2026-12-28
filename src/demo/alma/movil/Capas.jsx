import { memo, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useAbierta, useArrastre } from './gestos';
import { crearBoleto, crearHoja, crearPantalla } from './motores';

// Lo que se pone encima de la app: hojas, el boleto y pantallas completas. Todas esperan a terminar de salir antes de quitarse.

/** Mientras algo va saliendo se queda como estaba, aunque sus datos ya se hayan borrado. */
export const Congela = memo(({ children }) => children, (_, b) => !b.viva);
const mundo = () => document.querySelector('.ak-mundo');

function usePresencia(abierta) { const [montada, setMontada] = useState(abierta); if (abierta && !montada) setMontada(true); return [montada, () => setMontada(false)]; }

/** Motor de una capa: se crea al montarse y entra o sale según `abierta`. */
function useMotor(crear, abierta, alCerrar, alFin) {
  const motor = useRef(null); const nace = useEffectEvent(crear); const cerrar = useEffectEvent(() => alCerrar?.()); const fin = useEffectEvent(() => alFin()); useAbierta(abierta, alCerrar);
  useLayoutEffect(() => { const m = nace({ alCerrar: () => cerrar(), alFin: () => fin() }); motor.current = m; const antes = document.activeElement; return () => { m.fin(); motor.current = null; antes?.focus?.({ preventScroll: true }); }; }, []);
  useEffect(() => { if (abierta) motor.current?.entrar?.(); else motor.current?.salir(); }, [abierta]);
  return motor;
}

export function HojaMovil({ abierta, ...p }) {
  const [montada, quita] = usePresencia(abierta); const capa = document.getElementById('alma-hojas');
  if (!montada || !capa) return null;
  return createPortal(p.boleto ? <BoletoAbierto abierta={abierta} alFin={quita} {...p} /> : <HojaAbierta abierta={abierta} alFin={quita} {...p} />, capa);
}

function HojaAbierta({ abierta, alFin, alCerrar, titulo, children }) {
  const caja = useRef(null); const velo = useRef(null);
  useMotor((q) => crearHoja(caja.current, { velo: velo.current, fondo: mundo(), ...q }), abierta, alCerrar, alFin);
  useEffect(() => { caja.current?.focus({ preventScroll: true }); }, []);
  return (
    <>
      <div ref={velo} className="ak-velo-m" onClick={() => alCerrar?.()} />
      <section ref={caja} className="ak-hoja movil" role="dialog" aria-modal="true" aria-label={titulo} tabIndex={-1}>
        <i className="ak-asa" />
        <div className="ak-hoja-in" data-rollo data-hule=""><div className="ak-goma"><Congela viva={abierta}>{children}</Congela></div></div>
        <button type="button" className="ak-x" aria-label="Cerrar" onClick={alCerrar}><X size={21} strokeWidth={2.4} /></button>
      </section>
    </>
  );
}

function BoletoAbierto({ abierta, alFin, alCerrar, titulo, frente, reverso, children }) {
  const caja = useRef(null); const velo = useRef(null); const [atras, setAtras] = useState(false);
  const motor = useMotor((q) => crearBoleto(caja.current, { velo: velo.current, fondo: mundo(), ...q, alVoltear: setAtras }), abierta, alCerrar, alFin);
  useEffect(() => { caja.current?.focus({ preventScroll: true }); }, []);
  return (
    <>
      <div ref={velo} className="ak-velo-m noche" />
      <section ref={caja} className="ak-boleto" role="dialog" aria-modal="true" aria-label={titulo} tabIndex={-1} onClick={(e) => e.target === e.currentTarget && alCerrar?.()}>
        <div className="ak-giro" role="button" tabIndex={0} aria-label={atras ? 'Ver tu QR' : 'Ver tu próxima clase'} onClick={() => motor.current?.voltear()} onKeyDown={(e) => { if (e.key === 'Enter') motor.current?.voltear(); }}>
          <div className="ak-lado" aria-hidden={atras}><Congela viva={abierta}>{frente}</Congela></div><div className="ak-lado atras" aria-hidden={!atras}><Congela viva={abierta}>{reverso}</Congela></div>
        </div>
        <div className="ak-boleto-pie"><Congela viva={abierta}>{children}</Congela></div>
      </section>
    </>
  );
}

/** Pantalla completa encima de la app (o de `sobre`). `libre`: trae sus propias pestañas adentro. «zoom» nace de `origen`; «lado» entra por la derecha. Se regresa deslizando. */
export function Pantalla({ modo = 'lado', abierta, origen, alCerrar, alFin, titulo, className = '', sobre = '.ak-fondo', libre = false, children, ...p }) {
  const caja = useRef(null);
  useMotor((q) => crearPantalla(caja.current, { modo, origen, debajo: document.querySelector(sobre), ...q }), abierta, alCerrar, alFin);
  useEffect(() => { caja.current?.focus({ preventScroll: true }); }, []);
  return (
    <section ref={caja} className={`ak-encima ${className}`} data-modo={modo} role="dialog" aria-modal="true" aria-label={titulo} tabIndex={-1} {...p}>
      <div className="ak-capa">{libre ? children : <div className="ak-rollo" data-rollo data-hule={modo === 'zoom' ? '' : undefined}>{modo === 'zoom' ? <div className="ak-goma"><Congela viva={abierta}>{children}</Congela></div> : <Congela viva={abierta}>{children}</Congela>}</div>}</div>
    </section>
  );
}

/** Las pantallas de Be Fit (café, eventos…) creen que se desliza la ventana. Mientras están abiertas, la ventana es su propia capa. */
export function PantallaBeFit(p) {
  const marca = useRef(null);
  useLayoutEffect(() => {
    const r = marca.current.closest('[data-rollo]'); const ir = window.scrollTo; const de = Object.getOwnPropertyDescriptor(window, 'scrollY');
    window.scrollTo = (...a) => r.scrollTo(...a); if (de?.configurable) Object.defineProperty(window, 'scrollY', { configurable: true, get: () => r.scrollTop });
    const f = () => window.dispatchEvent(new Event('scroll')); r.addEventListener('scroll', f, { passive: true });
    return () => { window.scrollTo = ir; if (de?.configurable) Object.defineProperty(window, 'scrollY', de); r.removeEventListener('scroll', f); };
  }, []);
  return <Pantalla {...p} className="befit ajena"><i ref={marca} hidden />{p.children}</Pantalla>;
}

/** Un renglón que se jala a la izquierda para enseñar su acción (como en Mail). */
export function RenglonConAccion({ accion, alAccion, children }) {
  const caja = useRef(null); const x = useRef(0); const ini = useRef(0); const ANCHO = 112;
  const pon = (n, suave) => { x.current = n; const e = caja.current; if (!e) return; e.style.setProperty('--x', `${n}px`); if (n < 0) e.dataset.abre = ''; else setTimeout(() => { if (x.current === 0) delete e.dataset.abre; }, 460); e.dataset.suave = suave ? '' : 'no'; };
  useArrastre(caja, {
    eje: 'x', puede: (d) => d < 0 || x.current < 0, inicia: () => { ini.current = x.current; },
    mueve: (d) => { const n = ini.current + d; pon(n > 0 ? 0 : n < -ANCHO ? -ANCHO + (n + ANCHO) * 0.3 : n); }, suelta: (d, v) => pon(x.current + v * 0.12 < -ANCHO / 2 ? -ANCHO : 0, true),
  });
  return <div ref={caja} className="ak-renglon" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) pon(0, true); }}><button type="button" className="accion" tabIndex={-1} onClick={() => { pon(0, true); alAccion(); }}>{accion}</button><div>{children}</div></div>;
}
