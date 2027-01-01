/* eslint-disable react-refresh/only-export-components */
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CalendarPlus, Check, Eye, EyeOff, X } from 'lucide-react';
import { CUENTAS, bienCorreo, conCorreo, cuentaDe, entraA, registra, sal, useSesion } from '../app/sesion';
import { pideInscripcion } from '../inscripcion/Inscripcion';
import { pideVisita } from './Visita';
import { Marca, Simbolo } from './piezas';

// INICIAR SESIÓN o CREAR CUENTA desde el sitio. Con una cuenta de ejemplo se llena solo y abre su pantalla: la app del cliente, la del coach o Dirección. Con la sesión abierta, el mismo botón lleva directo a la app.
// La contraseña se pide para que se vea el paso completo, pero NO se revisa ni se guarda en ningún lado.
export const pideEntrar = (detalle = {}) => window.dispatchEvent(new CustomEvent('sn-entrar', { detail: detalle }));
const espera = (ms) => new Promise((r) => { setTimeout(r, ms); });
const VACIO = { nombre: '', correo: '', cel: '', clave: '' };

export default function Entrar({ alAbrir }) {
  const caja = useRef(null); const yo = cuentaDe(useSesion()); const [de, setDe] = useState('elite'); const [modo, setModo] = useState('entra'); const [v, setV] = useState(VACIO); const [ve, setVe] = useState(false); const [dice, setDice] = useState(null); const [fase, setFase] = useState(''); const pon = (k) => (e) => { setV({ ...v, [k]: e.target.value }); setDice(null); };
  useEffect(() => { const abre = (e) => { setDe(e.detail?.de || 'santuario'); setModo(e.detail?.nueva ? 'nueva' : 'entra'); setDice(null); setFase(''); setV(VACIO); caja.current.showModal(); }; window.addEventListener('sn-entrar', abre); return () => window.removeEventListener('sn-entrar', abre); }, []);
  const cierra = () => caja.current.close(); const no = (t) => setDice({ mal: true, t });
  const listo = async (c) => { setDice(null); setFase('entra'); await espera(650); entraA(c.id); setFase('listo'); await espera(620); cierra(); alAbrir(c.rol, c.de); };
  const manda = async (e) => {
    e.preventDefault(); if (fase) return; const c = conCorreo(v.correo); if (modo === 'nueva' && v.nombre.trim().split(/\s+/).length < 2) return no('Escribe tu nombre y tu apellido.'); if (!bienCorreo(v.correo)) return no('Escribe tu correo completo.');
    if (modo === 'nueva') { if (c) return no('Ya hay una cuenta con este correo. Inicia sesión.'); if (v.cel.replace(/\D/g, '').length !== 10) return no('Tu WhatsApp lleva 10 dígitos.'); if (v.clave.length < 6) return no('Tu contraseña lleva por lo menos 6 caracteres.'); setFase('entra'); await espera(650); registra({ ...v, de }); setFase(''); setV(VACIO); return null; }
    if (v.clave.length < 4) return no('Escribe tu contraseña.'); if (!c) return no('No hay una cuenta con ese correo. Créala o entra con una de ejemplo.'); return c.cliente || c.rol !== 'cliente' ? listo(c) : entraA(c.id);
  };
  // la cuenta de ejemplo se escribe sola, para que se vea cómo entra alguien
  const prueba = async (c) => { if (fase) return; setModo('entra'); setDice(null); setFase('escribe'); for (let i = 1; i <= c.correo.length; i += 2) { setV({ ...VACIO, correo: c.correo.slice(0, i) }); await espera(16); } for (let i = 1; i <= 8; i += 1) { setV({ ...VACIO, correo: c.correo, clave: '•'.repeat(i) }); await espera(26); } await espera(180); listo(c); };
  const sin = yo?.rol === 'cliente' && !yo.cliente;
  return (
    <dialog ref={caja} className={`st-visita se-entrar ${de === 'elite' ? 'e' : 's'} ${fase}`} aria-label="Iniciar sesión" onClick={(e) => e.target === caja.current && cierra()}>
      <div className="se-lado"><img src={`/santuario/secciones/fondo-${de}.webp`} alt="" draggable="false" /><div className="se-marca">{de === 'elite' ? <Marca de="elite" /> : <Simbolo />}</div>
        {!(yo && !fase) && <fieldset className="se-prueba"><legend>Entra con una cuenta de ejemplo</legend>{CUENTAS.map((c) => <button key={c.id} type="button" onClick={() => prueba(c)}><i>{c.nombre[0]}</i><b>{c.nombre}</b><span>{c.que}</span><ArrowRight size={18} /></button>)}</fieldset>}</div>
      <div>
        <button type="button" className="st-cerrar" aria-label="Cerrar" onClick={cierra}><X size={22} /></button>
        {yo && !fase ? (
          sin ? <div className="se-ya"><h2>Tu cuenta está lista, {yo.nombre.split(' ')[0]}</h2><p>Con ella puedes agendar tu visita o inscribirte. Elige por dónde empezar.</p><button type="button" className="st-boton" onClick={() => { cierra(); pideInscripcion({ de }); }}>Inscribirme <ArrowRight size={18} /></button><button type="button" className="st-boton hueco" onClick={() => { cierra(); pideVisita({ de, fija: false }); }}><CalendarPlus size={18} /> Agendar una visita</button><button type="button" className="se-liga" onClick={() => { cierra(); alAbrir('cliente', yo.de); }}>Conocer la app primero</button><button type="button" className="se-liga" onClick={sal}>Cerrar sesión</button></div>
            : <div className="se-ya"><h2>Hola, {yo.nombre.split(' ')[0]}</h2><p>{yo.que}. Tu sesión sigue abierta en este equipo.</p><button type="button" className="st-boton" onClick={() => { cierra(); alAbrir(yo.rol, yo.de); }}>{yo.rol === 'cliente' ? 'Abrir mi app' : 'Abrir mi pantalla'} <ArrowRight size={18} /></button><button type="button" className="se-liga" onClick={() => { sal(); setV(VACIO); }}>Cerrar sesión</button></div>
        ) : (
          <form onSubmit={manda} noValidate>
            <div className="se-modo" role="tablist">{[['entra', 'Iniciar sesión'], ['nueva', 'Crear cuenta']].map(([k, t]) => <button key={k} type="button" role="tab" aria-selected={modo === k} onClick={() => { setModo(k); setDice(null); }}>{t}</button>)}</div>
            <h2>{modo === 'entra' ? 'Iniciar sesión' : 'Crear cuenta'}</h2><p>{modo === 'entra' ? 'Consulta tu rutina, tu pase y tus pagos.' : 'Con tu cuenta agendas visitas, te inscribes y usas la app.'}</p>
            {modo === 'nueva' && <label className="se-campo"><span>Nombre y apellido</span><input value={v.nombre} onChange={pon('nombre')} autoComplete="off" /></label>}
            <label className="se-campo"><span>Correo</span><input value={v.correo} onChange={pon('correo')} type="email" inputMode="email" autoComplete="off" autoCapitalize="none" spellCheck="false" /></label>
            {modo === 'nueva' && <label className="se-campo"><span>WhatsApp, 10 dígitos</span><input value={v.cel} onChange={pon('cel')} inputMode="tel" autoComplete="off" /></label>}
            <label className="se-campo"><span>Contraseña</span><input value={v.clave} onChange={pon('clave')} type={ve || fase === 'escribe' ? 'text' : 'password'} autoComplete="off" /><button type="button" aria-label={ve ? 'Ocultar la contraseña' : 'Ver la contraseña'} onClick={() => setVe((x) => !x)}>{ve ? <EyeOff size={19} /> : <Eye size={19} />}</button></label>
            <button type="submit" className="st-boton" disabled={!!fase}>{fase === 'listo' ? <><Check size={20} strokeWidth={3} /> Listo</> : fase === 'entra' ? <i className="se-gira" role="status" aria-label="Entrando" /> : modo === 'entra' ? 'Iniciar sesión' : 'Crear mi cuenta'}</button>
            <p className="se-dice" role="alert" data-mal={dice?.mal || undefined}>{dice?.t}</p>
            {modo === 'entra' ? <button type="button" className="se-liga" onClick={() => (bienCorreo(v.correo) ? setDice({ t: `Enviamos a ${v.correo.trim()} un enlace para crear una contraseña nueva. Es una demo: no llega ningún correo.` }) : no('Escribe tu correo arriba y te enviamos un enlace para cambiarla.'))}>Olvidé mi contraseña</button> : <button type="button" className="se-liga" onClick={() => setV({ nombre: 'Mariana Ríos', correo: conCorreo('mariana@ejemplo.mx') ? `mariana${String(Date.now()).slice(-4)}@ejemplo.mx` : 'mariana@ejemplo.mx', cel: '2220000150', clave: 'ejemplo123' })}>Llenar con datos de ejemplo</button>}
          </form>
        )}
      </div>
    </dialog>
  );
}
