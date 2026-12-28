import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { adulto, alumno, contestarPermiso, grado } from '../datos';
import { Hojas, Retrato } from '../marca';
import { cortoDe, juntos } from '../puerta/lectura';
import { sonar } from '../puerta/sonido';

// Hoja que sube desde abajo, dentro del teléfono (no usa las ventanas de la página: aquí la pantalla es el teléfono)
export function Sube({ titulo, alCerrar, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current; (el.querySelector('[data-foco]') || el).focus({ preventScroll: true });
    const t = (ev) => { if (ev.key === 'Escape') alCerrar(); }; el.addEventListener('keydown', t); return () => el.removeEventListener('keydown', t);
  }, [alCerrar]);
  return createPortal(
    <div className="am-fa-velo" onPointerDown={(ev) => { if (ev.target === ev.currentTarget) alCerrar(); }}>
      <section className="am-fa-hoja" role="dialog" aria-modal="true" aria-label={titulo} tabIndex={-1} ref={ref}>
        <header><h2>{titulo}</h2><button type="button" onClick={alCerrar}>Cerrar</button></header>{children}
      </section>
    </div>, document.querySelector('.am-fa'),   // encima de las pestañas, sin salirse del teléfono
  );
}

export const Cara = ({ ad, g }) => <span className="am-fa-cara" style={g && { background: g.papel, color: g.sobre }}>{ad.foto ? <Retrato a={ad} alt="" /> : <Hojas size={34} />}</span>;

// Alguien que no está en la lista está en la puerta. No se puede hacer otra cosa hasta contestar.
export function Permiso({ e, p }) {
  const ad = adulto(e, p.quien) || p; const l = p.alumnos.map((i) => alumno(e, i)); const c = cortoDe(ad);
  return (
    <div className="am-fa-permiso" role="alertdialog" aria-label={`${c} quiere recoger a ${juntos(l.map((a) => a.nombre))}`}>
      <div className="am-fa-permiso-cara" style={{ background: `linear-gradient(90deg, ${l.map((a, i) => `${grado(a.grado).papel} ${(i / l.length) * 100}% ${((i + 1) / l.length) * 100}%`).join(', ')})` }}>{ad.foto ? <Retrato a={ad} alt={ad.nombre} /> : <Hojas size={90} />}</div>
      <h2>¿{c} puede recoger a {juntos(l.map((a) => a.nombre))}?</h2>
      <p>Está en la puerta. Dice que es su {ad.parentesco.toLowerCase()} y no está en tu lista. Si dices que sí, vale solo por hoy.</p>
      <div><button type="button" className="am-boton claro" onClick={() => { contestarPermiso(false); sonar('no'); }}>No</button><button type="button" className="am-boton" onClick={() => { contestarPermiso(true); sonar('entra', [4]); }}>Sí, solo hoy</button></div>
    </div>
  );
}
