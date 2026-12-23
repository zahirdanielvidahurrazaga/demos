import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { EXPERIENCIAS, EXTRA_NEON, PAQUETES, cuentaDe, fechaLarga, horario, libres, misEsperas, pesos, precioDe } from '../datos';
import { Cuadro, Obra } from '../piezas';
import { volarAlResumen } from './vuelo';
import './obraAbierta.css';

// ─────────────────────────────────────────────────────────────────────────────
// LA OBRA ABIERTA (22-dic-2026) — como la portada de la florería Dalia: el
// cuadro que tocas crece desde su lugar en la lista, lo demás se desvanece y a
// un lado sale la ficha con paquete, personas y total. «Reservar» lleva directo
// a la taquilla (tus datos, o el pago si ya entraste). Al cerrar, el cuadro
// regresa a su lugar. ← → cambian de noche, Esc cierra.
// `miniDe(id)` devuelve el cuadro chico de esa noche en la lista.
// El Dueño usa la misma (centro/Noches.jsx) con su propio cuadro y su ficha:
// `cuadro(n)` y `ficha(n)`.
// ─────────────────────────────────────────────────────────────────────────────

const CURVA = 'cubic-bezier(.3, .75, .15, 1)';
const lento = () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const desde = (chico, grande) => {
  const a = chico.getBoundingClientRect(); const b = grande.getBoundingClientRect();
  return `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width})`;
};

export default function ObraAbierta({ e, noches, inicial, miniDe, alCerrar, alReservar, cuadro, ficha }) {
  const [id, setId] = useState(inicial);
  const [saliendo, setSaliendo] = useState(false);
  const caja = useRef(null); const grande = useRef(null);
  const i = Math.max(0, noches.findIndex((n) => n.id === id));
  const n = noches[i];
  const x = EXPERIENCIAS[n.tipo];

  // entra: el cuadro crece desde la lista (el chico se esconde: es el mismo cuadro)
  useLayoutEffect(() => {
    const chico = miniDe(inicial);
    caja.current.focus({ preventScroll: true });
    if (!chico || !lento()) return undefined;
    const a = grande.current.animate([{ transform: desde(chico, grande.current) }, { transform: 'none' }], { duration: 750, easing: CURVA });
    return () => a.cancel();
  }, [inicial, miniDe]);
  useEffect(() => {
    const chico = miniDe(id);
    if (!chico) return undefined;
    chico.style.visibility = 'hidden';
    return () => { chico.style.visibility = ''; };
  }, [id, miniDe]);
  // la página de atrás no se mueve (clase propia: la taquilla usa el overflow de <body>)
  useEffect(() => {
    document.documentElement.classList.add('ob-quieta');
    return () => document.documentElement.classList.remove('ob-quieta');
  }, []);

  const cerrar = () => {
    if (saliendo) return;
    setSaliendo(true);
    const chico = miniDe(id);
    if (!chico || !lento()) { setTimeout(alCerrar, 250); return; }
    const r = chico.getBoundingClientRect();
    if (r.top < 90 || r.bottom > window.innerHeight - 20) chico.scrollIntoView({ block: 'center', behavior: 'instant' });
    const a = grande.current.animate([{ transform: 'none' }, { transform: desde(chico, grande.current) }], { duration: 560, easing: CURVA, fill: 'forwards' });
    a.onfinish = alCerrar;
  };
  const mover = (d) => {
    if (saliendo) return;
    const sig = noches[(i + d + noches.length) % noches.length];
    setId(sig.id);
    if (lento()) grande.current.animate([{ opacity: 0, transform: `translateX(${d * 36}px)` }, { opacity: 1, transform: 'none' }], { duration: 480, easing: CURVA });
  };
  const reservar = (que) => {
    if (saliendo) return;
    setSaliendo(true);
    volarAlResumen(caja.current, grande.current); // el cuadro se encoge hasta el renglón de la taquilla
    alCerrar(); alReservar(que);
  };

  useEffect(() => {
    // en captura: si abajo está la taquilla, Esc cierra solo el cuadro
    const tecla = (ev) => {
      if (ev.key === 'Escape') { ev.stopPropagation(); cerrar(); }
      if (ev.target?.tagName === 'INPUT') return;
      if (ev.key === 'ArrowRight') mover(1);
      if (ev.key === 'ArrowLeft') mover(-1);
    };
    window.addEventListener('keydown', tecla, true);
    return () => window.removeEventListener('keydown', tecla, true);
  });

  return createPortal(
    <div ref={caja} tabIndex={-1} className={`hj ob ${saliendo ? 'sale' : ''}`} role="dialog" aria-modal="true" aria-label={`${n.obra.nombre}, ${fechaLarga(n.fecha)}`}>
      <div className="ob-fondo" />
      <div className="ob-cuerpo">
        <div className="ob-muro">
          <div ref={grande} className="ob-grande">{cuadro ? cuadro(n) : <Cuadro tipo={n.tipo}><Obra key={n.id} obra={n.obra} grande /></Cuadro>}</div>
        </div>
        <section className="ob-ficha">
          <header className="ob-cab">
            <span>{i + 1} de {noches.length}</span>
            <div>
              <button type="button" onClick={() => mover(-1)} aria-label="Noche anterior">←</button>
              <button type="button" onClick={() => mover(1)} aria-label="Noche siguiente">→</button>
              <button type="button" onClick={cerrar} aria-label="Cerrar">✕</button>
            </div>
          </header>
          <div className="ob-datos" key={n.id}>
            <p className={`tipo t-${n.tipo}`}>{x.nombre}</p>
            <h2>{n.obra.nombre}</h2>
            <p className="cuando">{fechaLarga(n.fecha)}, {horario(x)}</p>
            {ficha ? ficha(n) : (
              <>
                <p className="frase">{x.frase}</p>
                <Eleccion e={e} n={n} alReservar={reservar} />
              </>
            )}
          </div>
        </section>
      </div>
    </div>,
    document.body,
  );
}

// paquete, personas y total
function Eleccion({ e, n, alReservar }) {
  const paqs = Object.values(PAQUETES).filter((p) => p.para.includes(n.tipo));
  const [paquete, setPaquete] = useState(paqs[0].id);
  const [personas, setPersonas] = useState(2);
  const p = PAQUETES[paquete];
  const gente = p.fijo || personas;
  const l = libres(e, n);
  const lleno = gente > l;
  const enFila = cuentaDe(e) && misEsperas(e).some((y) => y.nocheId === n.id);
  const nota = n.cerrada ? 'Esta noche está cerrada.' : lleno && enFila ? 'Ya estás en la lista de espera de esta noche.'
    : lleno ? `${l ? `Solo quedan ${l} lugares.` : 'Esta noche está agotada.'} Entra a la lista: hoy no se cobra nada.`
      : l <= 6 ? `Quedan ${l} lugares.` : 'La dirección llega con tu invitación.';
  return (
    <>
      <div className="ob-paqs" role="radiogroup" aria-label="Paquete">
        {paqs.map((q) => (
          <button key={q.id} type="button" role="radio" aria-checked={q.id === paquete} className={q.id === paquete ? 'on' : ''} onClick={() => setPaquete(q.id)}>
            <span><b>{q.nombre}</b><small>{q.incluye.join(', ')}</small></span>
            <span className="p"><b>{pesos(q.precio + (n.tipo === 'neon' ? EXTRA_NEON * (q.fijo || 1) : 0))}</b><small>por {q.por}</small></span>
          </button>
        ))}
      </div>
      {!p.fijo && (
        <div className="ob-gente">
          <span>¿Cuántos vienen?</span>
          <div>
            <button type="button" onClick={() => setPersonas((g) => Math.max(1, g - 1))} aria-label="Menos">−</button>
            <b>{personas}</b>
            <button type="button" onClick={() => setPersonas((g) => Math.min(10, g + 1))} aria-label="Más">+</button>
          </div>
        </div>
      )}
      <p className="ob-nota">{nota}</p>
      <footer className="ob-pie">
        <span><small>Total</small><b>{pesos(precioDe(paquete, n.tipo, gente))}</b></span>
        <button type="button" disabled={n.cerrada || (lleno && enFila)} onClick={() => alReservar({ nocheId: n.id, paquete, personas: gente })}>{lleno ? 'Entrar a la lista' : 'Reservar'}</button>
      </footer>
    </>
  );
}
