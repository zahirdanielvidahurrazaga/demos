import { useEffect, useRef } from 'react';
import { EXPERIENCIAS, PAQUETES, pesos } from '../datos';
import { Fechas } from './comun';
import { montarObjeto } from './motorObjeto';

// Página editorial blanca de una sala (el «Explore» de Cartier): título enorme,
// el objeto de la sala en 360° (se arrastra), qué incluye, paquetes y fechas.

function Objeto({ tipo }) {
  const caja = useRef(null);
  useEffect(() => {
    let m;
    try { m = montarObjeto(caja.current, { tipo }); } catch (err) { console.warn('Arda objeto', err); }
    return () => m?.destruir();
  }, [tipo]);
  return (
    <figure className={`c-objeto ${tipo === 'neon' || tipo === 'estrella' ? 'oscuro' : ''}`}>
      <div ref={caja} className="c-objeto-lienzo" />
      <figcaption>Arrastra para girarlo · 360°</figcaption>
    </figure>
  );
}

export default function Ficha({ sala, alCerrar, alReservar }) {
  const exp = EXPERIENCIAS[sala.tipo];
  const caja = useRef(null);
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && alCerrar();
    window.addEventListener('keydown', k); document.body.style.overflow = 'hidden';
    caja.current?.focus();
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, [alCerrar]);
  const paquetes = Object.values(PAQUETES).filter((q) => q.para.includes(sala.tipo === 'mirador' ? 'arte' : sala.tipo));
  const conFechas = sala.tipo !== 'privada';
  const tipoFechas = sala.tipo === 'mirador' ? undefined : sala.tipo;
  return (
    <div ref={caja} tabIndex={-1} className={`c-ficha ${sala.tipo}`} role="dialog" aria-modal="true" aria-label={sala.titulo.join(' ')}>
      <button type="button" className="c-cerrar" onClick={alCerrar}>Cerrar ✕</button>
      <p className="c-ficha-et">Casa Arda · {sala.dias}</p>
      <h2>{sala.titulo[0]} <em>{sala.titulo[1]}</em></h2>
      <div className="c-ficha-cols">
        <Objeto tipo={sala.objeto} />
        <div className="c-ficha-texto">
          <p className="c-ficha-frase">{sala.frase || exp?.frase}</p>
          {sala.incluye && (
            <ul className="c-incluye">{sala.incluye.map((x) => <li key={x}>{x}</li>)}</ul>
          )}
          {paquetes.length > 0 && (
            <dl>
              {paquetes.map((q) => (
                <div key={q.id}><dt>{q.nombre}</dt><dd>{pesos(q.precio)} <small>por {q.por}</small></dd></div>
              ))}
            </dl>
          )}
          <button type="button" className="av-boton oscuro" onClick={() => alReservar()}>{sala.tipo === 'privada' ? 'Cotizar mi noche' : 'Reservar'}</button>
        </div>
      </div>
      {conFechas && (
        <div className="c-ficha-fechas">
          <p className="c-ficha-et">Próximas fechas</p>
          <Fechas alReservar={alReservar} tipo={tipoFechas} cuantas={5} />
        </div>
      )}
    </div>
  );
}
