import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, X } from 'lucide-react';
import { toque } from '../../arda/app/nativo';
import { crearBoleto, crearHoja, crearPaginas, crearPantalla } from '../../alma/movil/motores';

// LO QUE HACE QUE SE SIENTA DE TELÉFONO. Los motores (pestañas que siguen al dedo, hoja que se jala para cerrar y pase que se voltea) son los de la app de Studio Alma; aquí solo van sus piezas con la cara de Santuario.

/** Las pestañas, una junto a la otra: se cambian tocando abajo o deslizando la pantalla. La barrita roja de abajo va con el dedo. */
export function Paginas({ i, alIr, botones, children }) {
  const pista = useRef(null); const motor = useRef(null); const raya = useRef(null); const cambia = useEffectEvent((j) => { toque(); alIr(j); }); const N = botones.length;
  useLayoutEffect(() => { const m = crearPaginas(pista.current, { inicial: i, alMover: (a, b, u) => { if (raya.current) raya.current.style.transform = `translate3d(${(a + (b - a) * u) * 100}%, 0, 0)`; }, alCambiar: (j) => cambia(j) }); motor.current = m; return () => { m.fin(); motor.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- se monta una vez; después lo mueve `ir`
  }, []);
  useEffect(() => { motor.current?.ir(i); }, [i]);
  return (
    <>
      <div ref={pista} className="sc-pista">{children}</div>
      <nav className="sc-tabs" style={{ '--n': N }}><i ref={raya} />{botones.map((b, k) => { const Icono = b[2]; return <button key={b[0]} type="button" aria-current={k === i} onClick={() => { toque(); alIr(k); }}><Icono size={22} strokeWidth={1.9} /><span>{b[1]}</span></button>; })}</nav>
    </>
  );
}

function usePresencia(abierta) { const [montada, setMontada] = useState(abierta); if (abierta && !montada) setMontada(true); return [montada, () => setMontada(false)]; }
function useCapa(crear, abierta, alCerrar, alFin) {
  const motor = useRef(null); const nace = useEffectEvent(crear); const cierra = useEffectEvent(() => alCerrar()); const fin = useEffectEvent(() => alFin());
  useLayoutEffect(() => { const m = nace({ alCerrar: () => cierra(), alFin: () => fin() }); motor.current = m; return () => { m.fin(); motor.current = null; }; }, []);
  useEffect(() => { if (abierta) motor.current?.entrar?.(); else motor.current?.salir(); }, [abierta]);
  useEffect(() => { const k = (e) => e.key === 'Escape' && cierra(); window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);
  return motor;
}
const fondo = (el) => el.closest('.sc')?.querySelector('.sc-mundo');

function HojaAbierta({ abierta, alCerrar, alFin, titulo, children }) {
  const caja = useRef(null); const velo = useRef(null); useCapa((q) => crearHoja(caja.current, { velo: velo.current, fondo: fondo(caja.current), ...q }), abierta, alCerrar, alFin); useEffect(() => { caja.current?.focus({ preventScroll: true }); }, []);
  return <><div ref={velo} className="sc-velo" onClick={alCerrar} /><section ref={caja} className="sc-sube" role="dialog" aria-modal="true" aria-label={titulo} tabIndex={-1}><i className="sc-asa" /><button type="button" className="sc-x" aria-label="Cerrar" onClick={alCerrar}><X size={22} /></button><div data-rollo className="sc-sube-in"><h2>{titulo}</h2>{children}</div></section></>;
}
/** Una hoja que sube desde abajo. Se cierra jalándola, tocando afuera o con la X. */
export function Hoja(p) { const [montada, quita] = usePresencia(p.abierta); return montada ? <HojaAbierta {...p} alFin={quita} /> : null; }

function PaseAbierto({ abierta, alCerrar, alFin, frente, reverso, children }) {
  const caja = useRef(null); const velo = useRef(null); const [atras, setAtras] = useState(false); const motor = useCapa((q) => crearBoleto(caja.current, { velo: velo.current, fondo: fondo(caja.current), ...q, alVoltear: setAtras }), abierta, alCerrar, alFin); useEffect(() => { caja.current?.focus({ preventScroll: true }); }, []);
  return (
    <><div ref={velo} className="sc-velo" />
      <section ref={caja} className="sc-pase" role="dialog" aria-modal="true" aria-label="Tu pase" tabIndex={-1} onClick={(e) => e.target === e.currentTarget && alCerrar()}>
        <div className="ak-giro" role="button" tabIndex={0} aria-label={atras ? 'Ver el código' : 'Ver tu plan'} onClick={() => motor.current?.voltear()} onKeyDown={(e) => { if (e.key === 'Enter') motor.current?.voltear(); }}><div aria-hidden={atras}>{frente}</div><div aria-hidden={!atras}>{reverso}</div></div>
        <div className="ak-boleto-pie">{children}</div>
      </section></>
  );
}
/** El pase: baja de arriba, se voltea con el dedo y se avienta para guardarlo. */
export function Pase(p) { const [montada, quita] = usePresencia(p.abierta); return montada ? <PaseAbierto {...p} alFin={quita} /> : null; }

function PantallaAbierta({ abierta, alCerrar, alFin, titulo, encima, children }) {
  const caja = useRef(null); const [bajo, setBajo] = useState(false); useCapa((q) => crearPantalla(caja.current, { modo: 'lado', debajo: encima ? caja.current.closest('.sc').querySelector('.sc-pantalla') : fondo(caja.current), ...q }), abierta, alCerrar, alFin); useEffect(() => { caja.current?.focus({ preventScroll: true }); }, []);
  return <section ref={caja} className="sc-pantalla" role="dialog" aria-modal="true" aria-label={titulo} tabIndex={-1}><header className={bajo ? 'bajo' : ''}><button type="button" aria-label="Regresar" onClick={alCerrar}><ChevronLeft size={26} strokeWidth={2.2} /></button><b>{titulo}</b></header><div data-rollo className="sc-pantalla-in" onScroll={(e) => setBajo(e.currentTarget.scrollTop > 44)}><h1>{titulo}</h1>{children}</div></section>;
}
/** Una pantalla que entra por la derecha, encima de la app. Se regresa con la flecha o deslizando desde donde sea. `encima` = va sobre otra pantalla. */
export function Pantalla(p) { const [montada, quita] = usePresencia(p.abierta); return montada ? <PantallaAbierta {...p} alFin={quita} /> : null; }
/** Un interruptor. */
export function Interruptor({ si, alCambiar, children, nota }) { return <button type="button" role="switch" aria-checked={si} className="sc-inter" onClick={() => { toque(); alCambiar(!si); }}><span><b>{children}</b>{nota && <small>{nota}</small>}</span><i /></button>; }
