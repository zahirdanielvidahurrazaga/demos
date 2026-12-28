import { useState } from 'react';
import { ESCUELA, FAMILIA, adulto, cancelarPase, codigoQR, crearPase, versionDe } from '../datos';
import { QR } from '../marca';
import { Credencial } from '../credencial/Credencial';
import { cortoDe, juntos } from '../puerta/lectura';
import { whats } from '../util';
import { Cara, Sube } from './piezas';

const PARIENTES = ['Tía', 'Tío', 'Abuela', 'Abuelo', 'Vecina', 'Amigo'];

// El pase se manda por WhatsApp. Es un código de un solo uso que solo sirve hoy.
function Pase({ e, id, alCerrar }) {
  const p = e.pases.find((x) => x.id === id); if (!p) return null; const ninos = juntos(p.alumnos.map((i) => (i === 'k2-0' ? 'Emilia' : 'Mateo'))); const c = p.nombre.split(' ')[0];
  return (
    <Sube titulo={`Pase de ${c}`} alCerrar={alCerrar}>
      <div className="am-fa-pase"><span><QR valor={codigoQR(id, versionDe(e, id))} /></span><b>{p.clave}</b><p>{p.nombre}, {p.parentesco.toLowerCase()}. Puede recoger a {ninos} solo hoy. En la puerta le van a pedir su identificación.</p></div>
      <a className="am-boton ancho" href={whats('', `Hola ${c}. Hoy recoges a ${ninos} en el ${ESCUELA.nombre}, ${ESCUELA.direccion}. Tu clave es ${p.clave}. Lleva tu identificación.`)} target="_blank" rel="noreferrer">Mandárselo por WhatsApp</a>
      <button type="button" className="am-boton claro ancho" onClick={() => { cancelarPase(id); alCerrar(); }}>Cancelar el pase</button>
    </Sube>
  );
}

function Nuevo({ hijos, a, alCrear, alCerrar }) {
  const [f, setF] = useState({ nombre: '', parentesco: 'Tía', alumnos: hijos.map((h) => h.id) });
  const cambia = (id) => setF((x) => ({ ...x, alumnos: x.alumnos.includes(id) ? x.alumnos.filter((i) => i !== id) : [...x.alumnos, id] }));
  return (
    <Sube titulo="Alguien más, solo hoy" alCerrar={alCerrar}>
      <form className="am-pila" onSubmit={(ev) => { ev.preventDefault(); if (f.nombre.trim() && f.alumnos.length) alCrear(crearPase({ ...f, nombre: f.nombre.trim() })); }}>
        <label className="am-campo">Nombre, como en su identificación<input data-foco value={f.nombre} autoComplete="off" onChange={(ev) => setF({ ...f, nombre: ev.target.value })} placeholder="Lucía Rivera Solís" /></label>
        <div className="am-opciones" role="group" aria-label={`Qué es de ${a.nombre}`}>{PARIENTES.map((x) => <button key={x} type="button" aria-pressed={f.parentesco === x} onClick={() => setF({ ...f, parentesco: x })}>{x}</button>)}</div>
        <div className="am-opciones" role="group" aria-label="A quién recoge">{hijos.map((h) => <button key={h.id} type="button" aria-pressed={f.alumnos.includes(h.id)} onClick={() => cambia(h.id)}>{h.nombre}</button>)}</div>
        <button type="submit" className="am-boton ancho" disabled={!f.nombre.trim() || !f.alumnos.length}>Crear el pase</button>
      </form>
    </Sube>
  );
}

export default function Recoger({ e, a, g, hijos }) {
  const [abre, setAbre] = useState(null); const pases = e.pases.filter((p) => p.alumnos.some((i) => FAMILIA.hijos.includes(i))); const yo = FAMILIA.tutor;
  return (
    <>
      <section className="am-fa-credencial">
        <h1>Tu credencial</h1><p>Enséñala en el lector de la puerta. Si traes la impresa, también sirve.</p>
        <div><Credencial e={e} tipo="adulto" de={yo} /></div>
      </section>
      <div className="am-fa-lista">
        <section>
          <h2>Pueden recoger a {a.nombre}</h2>
          <ul className="am-fa-quien">{a.recogen.map((i) => { const ad = adulto(e, i); return <li key={i}><Cara ad={ad} g={g} /><p><b>{i === yo ? 'Tú' : cortoDe(ad)}</b><span>{ad.parentesco}</span></p></li>; })}</ul>
          <button type="button" className="am-boton ancho" onClick={() => setAbre('nuevo')}>Que hoy recoja alguien más</button>
          <p className="am-fa-nota">Para agregar a alguien de manera fija, dirección le toma la foto y le imprime su credencial.</p>
        </section>
        {pases.length > 0 && <section><h2>Pases de hoy</h2><ul className="am-fa-avisos">{pases.map((p) => <li key={p.id}><button type="button" disabled={p.usado} onClick={() => setAbre(p.id)}><b>{p.nombre}</b><span>{p.usado ? 'Ya se usó' : `${p.parentesco}. Clave ${p.clave}`}</span></button></li>)}</ul></section>}
      </div>
      {abre === 'nuevo' && <Nuevo hijos={hijos} a={a} alCrear={setAbre} alCerrar={() => setAbre(null)} />}
      {abre && abre !== 'nuevo' && <Pase e={e} id={abre} alCerrar={() => setAbre(null)} />}
    </>
  );
}
