import { useState } from 'react';
import { HOY, fechaLarga, horaAmPm, mayus, registrarVisita } from '../datos';
import { Logo } from '../marca';
import { Ventana } from '../comun';
import Imprenta from '../imprenta';
import { decir } from '../util';

const MOTIVOS = ['Dirección', 'Conocer la escuela', 'Junta con maestra', 'Proveedor', 'Mantenimiento'];

// Etiqueta de 62 × 40 mm para impresora térmica: blanco y negro, se lee a dos metros
function Etiqueta({ nombre, motivo, min }) {
  const [uno, ...resto] = (nombre || 'Nombre Apellido').split(/\s+/); const dos = resto.join(' ');
  const mide = (t, tope) => `${Math.min(tope, 54 / (0.8 * Math.max(3, t.length))).toFixed(2)}mm`;
  return (
    <div className="cc-etq">
      <header><Logo size={20} corto /><b>VISITA</b></header>
      <p><span style={{ fontSize: mide(uno, 9.6) }}>{uno}</span>{dos && <span style={{ fontSize: mide(dos, 5.2) }}>{dos}</span>}</p>
      <footer><span>{motivo}</span><span>{mayus(fechaLarga(HOY)).split(',')[1]?.trim() || ''}, {horaAmPm(min)}</span></footer>
    </div>
  );
}

export default function Visita({ min, alCerrar }) {
  const [v, setV] = useState({ nombre: '', motivo: MOTIVOS[0] }); const [imprime, setImprime] = useState(false);
  const guarda = (ev) => { ev.preventDefault(); if (!v.nombre.trim() || imprime) return; registrarVisita({ nombre: v.nombre.trim(), motivo: v.motivo }); setImprime(true); };
  return (
    <Ventana titulo="Visita" sub="Se queda registrada y sale su etiqueta para la ropa." alCerrar={alCerrar} ancho={620}>
      <form className="cc-pila" onSubmit={guarda}>
        <label className="cc-campo">Nombre y apellido<input data-foco autoFocus required value={v.nombre} onChange={(ev) => setV({ ...v, nombre: ev.target.value })} autoComplete="off" /></label>
        <div className="cc-opciones" role="group" aria-label="A qué viene">{MOTIVOS.map((x) => <button key={x} type="button" aria-pressed={v.motivo === x} onClick={() => setV({ ...v, motivo: x })}>{x}</button>)}</div>
        <div className="cc-etq-caja"><Etiqueta nombre={v.nombre.trim()} motivo={v.motivo} min={min} /></div>
        <button className="cc-boton" type="submit" disabled={!v.nombre.trim() || imprime}>{imprime ? 'Abriendo la impresora…' : 'Registrar e imprimir'}</button>
      </form>
      {imprime && <Imprenta pagina="62mm 40mm" alTerminar={() => { decir(`${v.nombre.trim()} quedó en la lista de visitas`); alCerrar(); }}><Etiqueta nombre={v.nombre.trim()} motivo={v.motivo} min={min} /></Imprenta>}
    </Ventana>
  );
}
