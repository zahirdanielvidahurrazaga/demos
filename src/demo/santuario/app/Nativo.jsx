import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, X } from 'lucide-react';
import { toque } from '../../arda/app/nativo';
import { crearBoleto, crearHoja, crearPaginas } from '../../alma/movil/motores';
import { arrastre } from '../../alma/movil/gestos';
import Vidrio from '../sitio/vidrio/Vidrio';
import { DOBLA } from '../sitio/vidrio/lente';
import Icono from './cliente/Iconos';
import { Simbolo } from '../sitio/piezas';
import { crearTiron, rodillo } from './capas';
import { useEncima } from './useEncima';

// LO QUE HACE QUE SE SIENTA DE TELÉFONO. Los motores (pestañas que siguen al dedo, hoja que se jala para cerrar y pase que se voltea) son los de la app de Studio Alma; aquí solo van sus piezas con la cara de Santuario.

const marca = (m, y, mini) => { m?.toggleAttribute('data-bajo', y > 24); m?.toggleAttribute('data-mini', mini); };
const tope = (n) => Math.max(0, Math.min(1, n));
/** Las pestañas, una junto a la otra: se cambian tocando abajo, deslizando la pantalla o arrastrando la gota de la barra. `botones` son las de la barra; si hay una hoja más (Perfil), se abre desde arriba y la gota se apaga.
    La barra es una cápsula de vidrio que flota y se encoge al bajar, con el pase aparte. Cuánto va bajando la hoja se guarda en `.sc-mundo` (data-bajo, data-mini), para el encabezado y la barra. */
export function Paginas({ i, alIr, botones, alPase, alJalar, children }) {
  const pista = useRef(null); const motor = useRef(null); const gota = useRef(null); const barra = useRef(null); const va = useRef({ y: 0, d: 0 }); const cambia = useEffectEvent((j) => { toque(); alIr(j); }); const jala = useEffectEvent(() => { toque(); return alJalar(); }); const N = botones.length;
  const mueve = useEffectEvent((a, b, u) => {
    const g = gota.current; if (!g) return; const fa = a >= N; const fb = b >= N; const x = fa ? b : fb ? a : a + (b - a) * u; const ve = fa && fb ? 0 : fa ? tope(u) : fb ? 1 - tope(u) : 1; const jala = fa || fb ? 0 : Math.sin(Math.PI * tope(u)) * Math.min(1, Math.abs(b - a));
    g.style.transform = `translate3d(${Math.min(N - 1, Math.max(0, x)) * 100}%, 0, 0) scale(${(1 + jala * 0.2).toFixed(4)}, ${(1 + jala * 0.09).toFixed(4)})`; g.style.opacity = ve;
  });
  useLayoutEffect(() => { const m = crearPaginas(pista.current, { inicial: i, alMover: (a, b, u) => mueve(a, b, u), alCambiar: (j) => cambia(j) }); motor.current = m;
    const K = () => -(N * pista.current.clientWidth) / barra.current.offsetWidth; const quita = arrastre(barra.current, { eje: 'x', puede: () => m.libre(), inicia: () => m.inicia(), mueve: (d) => m.mueve(d * K()), suelta: (d, v) => m.suelta(d * K(), v * K(), N) });
    const mundo = pista.current.closest('.sc-mundo'); const quitan = [rodillo(pista.current, { puede: () => m.libre(), inicia: () => m.inicia(), mueve: (d) => m.mueve(d), suelta: (d, v) => m.suelta(d, Math.abs(d) > pista.current.clientWidth * 0.4 ? Math.sign(d) * Math.max(1100, Math.abs(v)) : 0) }), ...[...pista.current.children].filter((h) => !h.classList.contains('llena')).map((h) => crearTiron(h, { mundo, alJalar: () => jala() }))];
    return () => { quitan.forEach((q) => q()); quita(); m.fin(); motor.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- se monta una vez; después lo mueve `ir`
  }, []);
  useEffect(() => { motor.current?.ir(i); const y = pista.current.children[i]?.scrollTop || 0; va.current = { y, d: 0 }; marca(pista.current.closest('.sc-mundo'), y, false); }, [i]);
  const baja = (e) => {
    const h = e.target; if (!h.classList?.contains('sc-hoja') || h !== pista.current.children[i]) return; const y = Math.max(0, h.scrollTop); const q = va.current; const d = y - q.y; q.d = Math.sign(d) === Math.sign(q.d) ? q.d + d : d; q.y = y; h.querySelector('.ch-heroe')?.style.setProperty('--y', `${Math.min(700, y)}px`);
    const m = pista.current.closest('.sc-mundo'); const fin = y > h.scrollHeight - h.clientHeight - 30; marca(m, y, y > 80 && !fin && (q.d > 10 || (m.hasAttribute('data-mini') && q.d > -14)));
  };
  return (
    <>
      <i className="sc-tiron" aria-hidden="true"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" pathLength="1" /></svg><Simbolo /></i>
      <div ref={pista} className="sc-pista" onScrollCapture={baja}>{children}</div>
      <nav className="sc-barra"><div ref={barra} className="sc-capsula" style={{ '--n': N }}><Vidrio radio={33} bisel={24} grueso={30} borroso={7} vivo={DOBLA} /><i ref={gota} className="sc-gota" />{botones.map(([k, t]) => { const j = botones.findIndex((b) => b[0] === k); return <button key={k} type="button" aria-current={j === i} onClick={() => { toque(); if (j === i) pista.current.children[i].scrollTo({ top: 0, behavior: 'smooth' }); else alIr(j); }}><Icono de={k} /><span>{t}</span></button>; })}</div>
        <button type="button" className="sc-qr" aria-label="Tu pase" onClick={() => { toque(); alPase(); }}><Vidrio radio={33} bisel={24} grueso={30} borroso={7} vivo={DOBLA} /><Icono de="pase" t={26} /></button></nav>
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

function PantallaAbierta({ abierta, alCerrar, alFin, titulo, children }) {
  const caja = useRef(null); const [bajo, setBajo] = useState(false); useEncima(caja, { modo: 'lado' }, abierta, alCerrar, alFin);
  return <section ref={caja} className="sc-pantalla" role="dialog" aria-modal="true" aria-label={titulo} tabIndex={-1}><header className={bajo ? 'bajo' : ''}><button type="button" aria-label="Regresar" onClick={alCerrar}><ChevronLeft size={26} strokeWidth={2.2} /></button><b>{titulo}</b></header><div data-rollo className="sc-pantalla-in" onScroll={(e) => setBajo(e.currentTarget.scrollTop > 44)}><h1>{titulo}</h1>{children}</div></section>;
}
/** Una pantalla que entra por la derecha, encima de la app o de otra pantalla. Se regresa con la flecha o deslizando desde donde sea. */
export function Pantalla(p) { const [montada, quita] = usePresencia(p.abierta); return montada ? <PantallaAbierta {...p} alFin={quita} /> : null; }
/** Escoger uno de varios, con la ficha que se desliza de uno a otro. `ops`: [[clave, texto]]. */
export function Tramos({ ops, va, alCambiar, nombre, className = '', pestana }) {
  const j = ops.findIndex(([k]) => k === va);
  return <div className={`sc-tramos ${className}`} style={{ '--n': ops.length, '--j': Math.max(0, j) }} role={pestana ? 'tablist' : 'group'} aria-label={nombre}><i className={j < 0 ? 'nada' : ''} aria-hidden="true" />{ops.map(([k, t]) => <button key={k} type="button" {...(pestana ? { role: 'tab', 'aria-selected': k === va } : { 'aria-pressed': k === va })} onClick={() => { toque(); alCambiar(k); }}>{t}</button>)}</div>;
}
/** Un interruptor. */
export function Interruptor({ si, alCambiar, children, nota }) { return <button type="button" role="switch" aria-checked={si} className="sc-inter" onClick={() => { toque(); alCambiar(!si); }}><span><b>{children}</b>{nota && <small>{nota}</small>}</span><i /></button>; }
