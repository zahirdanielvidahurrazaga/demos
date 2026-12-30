/* eslint-disable react-refresh/only-export-components */
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Eye, EyeOff, X } from 'lucide-react';
import { CUENTAS, cuentaDe, entraA, sal, useSesion } from '../app/sesion';
import { pideVisita } from './Visita';
import { Marca, Simbolo } from './piezas';

// INICIAR SESIÓN desde el sitio. Con una cuenta de ejemplo se llena solo y abre su pantalla: la app del cliente, la del coach o Dirección. Con la sesión abierta, el mismo botón lleva directo a la app.
export const pideEntrar = (detalle = {}) => window.dispatchEvent(new CustomEvent('sn-entrar', { detail: detalle }));
const espera = (ms) => new Promise((r) => { setTimeout(r, ms); });

export default function Entrar({ alAbrir }) {
  const caja = useRef(null); const yo = cuentaDe(useSesion()); const [de, setDe] = useState('santuario'); const [correo, setCorreo] = useState(''); const [clave, setClave] = useState(''); const [ve, setVe] = useState(false); const [dice, setDice] = useState(null); const [fase, setFase] = useState('');
  useEffect(() => { const abre = (e) => { setDe(e.detail?.de || 'santuario'); setDice(null); setFase(''); setClave(''); caja.current.showModal(); }; window.addEventListener('sn-entrar', abre); return () => window.removeEventListener('sn-entrar', abre); }, []);
  const cierra = () => caja.current.close();
  const listo = async (c) => { setDice(null); setFase('entra'); await espera(650); entraA(c.id); setFase('listo'); await espera(620); cierra(); alAbrir(c.rol, c.de); };
  const manda = (e) => {
    e.preventDefault(); if (fase) return; const q = correo.trim().toLowerCase(); const c = CUENTAS.find((x) => x.correo === q);
    if (!/^\S+@\S+\.\S+$/.test(q)) { setDice({ mal: true, t: 'Escribe tu correo completo.' }); return; } if (clave.length < 4) { setDice({ mal: true, t: 'Escribe tu contraseña.' }); return; } if (!c) { setDice({ mal: true, t: 'No hay una cuenta con ese correo. Entra con una de ejemplo.' }); return; } listo(c);
  };
  // la cuenta de ejemplo se escribe sola, para que se vea cómo entra alguien
  const prueba = async (c) => { if (fase) return; setDice(null); setFase('escribe'); setClave(''); for (let i = 1; i <= c.correo.length; i += 2) { setCorreo(c.correo.slice(0, i)); await espera(16); } setCorreo(c.correo); for (let i = 1; i <= 8; i += 1) { setClave('•'.repeat(i)); await espera(26); } await espera(180); listo(c); };
  return (
    <dialog ref={caja} className={`st-visita se-entrar ${de === 'elite' ? 'e' : 's'} ${fase}`} aria-label="Iniciar sesión" onClick={(e) => e.target === caja.current && cierra()}>
      <div className="se-lado"><img src={`/santuario/secciones/fondo-${de}.webp`} alt="" draggable="false" /><div className="se-marca">{de === 'elite' ? <Marca de="elite" /> : <Simbolo />}</div>
        {!(yo && !fase) && <fieldset className="se-prueba"><legend>Entra con una cuenta de ejemplo</legend>{CUENTAS.map((c) => <button key={c.id} type="button" onClick={() => prueba(c)}><i>{c.nombre[0]}</i><b>{c.nombre}</b><span>{c.que}</span><ArrowRight size={18} /></button>)}</fieldset>}</div>
      <div>
        <button type="button" className="st-cerrar" aria-label="Cerrar" onClick={cierra}><X size={22} /></button>
        {yo && !fase ? (
          <div className="se-ya"><h2>Hola, {yo.nombre.split(' ')[0]}</h2><p>{yo.que}. Tu sesión sigue abierta en este equipo.</p><button type="button" className="st-boton" onClick={() => { cierra(); alAbrir(yo.rol, yo.de); }}>{yo.rol === 'cliente' ? 'Abrir mi app' : 'Abrir mi pantalla'} <ArrowRight size={18} /></button><button type="button" className="se-liga" onClick={() => { sal(); setCorreo(''); }}>Cerrar sesión</button></div>
        ) : (
          <form onSubmit={manda} noValidate>
            <h2>Iniciar sesión</h2><p>Entra a tu rutina, tu pase y tus pagos.</p>
            <label className="se-campo"><span>Correo</span><input value={correo} onChange={(e) => setCorreo(e.target.value)} type="email" inputMode="email" autoComplete="off" autoCapitalize="none" spellCheck="false" /></label>
            <label className="se-campo"><span>Contraseña</span><input value={clave} onChange={(e) => setClave(e.target.value)} type={ve || fase === 'escribe' ? 'text' : 'password'} autoComplete="off" /><button type="button" aria-label={ve ? 'Ocultar la contraseña' : 'Ver la contraseña'} onClick={() => setVe((v) => !v)}>{ve ? <EyeOff size={19} /> : <Eye size={19} />}</button></label>
            <button type="submit" className="st-boton" disabled={!!fase}>{fase === 'listo' ? <><Check size={20} strokeWidth={3} /> Listo</> : fase === 'entra' ? <i className="se-gira" role="status" aria-label="Entrando" /> : 'Entrar'}</button>
            <p className="se-dice" role="alert" data-mal={dice?.mal || undefined}>{dice?.t}</p>
            <button type="button" className="se-liga" onClick={() => setDice(/^\S+@\S+\.\S+$/.test(correo.trim()) ? { t: `Mandamos a ${correo.trim()} una liga para poner una contraseña nueva. Es una demo: no llega ningún correo.` } : { mal: true, t: 'Escribe tu correo arriba y te mandamos una liga para cambiarla.' })}>Olvidé mi contraseña</button>
            <p className="se-pie">¿Todavía no entrenas aquí? <button type="button" className="se-liga" onClick={() => { cierra(); pideVisita(de === 'santuario' ? {} : { de, fija: true }); }}>Agenda tu visita</button></p>
          </form>
        )}
      </div>
    </dialog>
  );
}
