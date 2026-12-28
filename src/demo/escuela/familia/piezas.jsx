import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { crearHoja } from '../../alma/movil/motores';
import { adulto, alumno, contestarPermiso, grado } from '../datos';
import { Retrato, Silueta } from '../marca';
import { cortoDe, juntos } from '../puerta/lectura';
import { sonar } from '../puerta/sonido';

// Hoja que sube desde abajo, dentro del teléfono. Se cierra jalándola con el dedo, tocando afuera o con la equis.
// Los hijos pueden ser una función: reciben `cerrar` para irse con su animación.
export function Sube({ titulo, alCerrar, children }) {
  const caja = useRef(null); const velo = useRef(null); const motor = useRef(null); const fin = useEffectEvent(() => alCerrar()); const [sale, setSale] = useState(false); const cerrar = () => setSale(true); const raiz = document.querySelector('.cc-fa');
  useLayoutEffect(() => { const m = crearHoja(caja.current, { velo: velo.current, fondo: null, alCerrar: () => setSale(true), alFin: () => fin() }); motor.current = m; const antes = document.activeElement; (caja.current.querySelector('[data-foco]') || caja.current).focus({ preventScroll: true }); return () => { m.fin(); antes?.focus?.({ preventScroll: true }); }; }, []);
  useEffect(() => { if (sale) motor.current?.salir(); }, [sale]);
  useEffect(() => { const el = caja.current; const t = (ev) => { if (ev.key === 'Escape') setSale(true); }; el.addEventListener('keydown', t); return () => el.removeEventListener('keydown', t); }, []);
  return createPortal(
    <>
      <div ref={velo} className="cc-fa-velo" onClick={cerrar} />
      <section className="cc-fa-hoja" role="dialog" aria-modal="true" aria-label={titulo} tabIndex={-1} ref={caja}>
        <i className="asa" /><header><h2>{titulo}</h2><button type="button" onClick={cerrar} aria-label="Cerrar"><X size={20} strokeWidth={2.6} /></button></header>
        <div className="cc-fa-hoja-in" data-rollo>{typeof children === 'function' ? children(cerrar) : children}</div>
      </section>
    </>, raiz,   // encima de las pestañas, sin salirse del teléfono
  );
}

export const Cara = ({ ad, g }) => <span className="cc-fa-cara" style={g && { background: g.papel }}>{ad.foto ? <Retrato a={ad} alt="" /> : <Silueta color="#fff" />}</span>;

// Alguien que no está en la lista está en la puerta. No se puede hacer otra cosa hasta contestar.
export function Permiso({ e, p }) {
  const ad = adulto(e, p.quien) || p; const l = p.alumnos.map((i) => alumno(e, i)); const c = cortoDe(ad);
  return (
    <div className="cc-fa-permiso" role="alertdialog" aria-label={`${c} quiere recoger a ${juntos(l.map((a) => a.nombre))}`}>
      <div className="cc-fa-permiso-cara" style={{ background: `linear-gradient(90deg, ${l.map((a, i) => `${grado(a.grado).papel} ${(i / l.length) * 100}% ${((i + 1) / l.length) * 100}%`).join(', ')})` }}>{ad.foto ? <Retrato a={ad} alt={ad.nombre} /> : <Silueta />}</div>
      <h2>¿{c} puede recoger a {juntos(l.map((a) => a.nombre))}?</h2>
      <p>Está en la puerta. Dice que es su {ad.parentesco.toLowerCase()} y no está en tu lista. Si dices que sí, vale solo por hoy.</p>
      <div><button type="button" className="cc-boton claro" onClick={() => { contestarPermiso(false); sonar('no'); }}>No</button><button type="button" className="cc-boton verde" onClick={() => { contestarPermiso(true); sonar('entra', [4]); }}>Sí, solo hoy</button></div>
    </div>
  );
}
