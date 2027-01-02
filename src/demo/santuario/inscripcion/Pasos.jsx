/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion as M } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, CreditCard, Eraser, Eye, EyeOff, Fingerprint, LockKeyhole, Mail, Smartphone, Store, X } from 'lucide-react';
import { pesos } from '../sucursales';
import { LogoBarra } from '../sitio/piezas';
import { CUENTAS, bienCorreo, conCorreo, entraA, registra } from '../app/sesion';
import { garabato, lugarDe } from '../app/registro';
import './pasos.css';

// LAS PIEZAS DE UN TRÁMITE: el marco con sus pasos, los campos, la cuenta, la firma, el pago y el correo que llega. Las usan la visita (sitio/Visita.jsx) y la inscripción (Inscripcion.jsx), en el sitio, en la app, en Recepción y en Dirección.
// Regla de Zahir (1-ene): que cualquiera lo entienda a la primera. Una pregunta por pantalla, el botón de seguir siempre abajo y, si falta algo, se dice qué.
const espera = (ms) => new Promise((r) => { setTimeout(r, ms); });

/** El pie del marco. El botón de pagar se pinta ahí, siempre abajo y nunca encima de las formas de pago. */
const Pie = createContext(null);
/** El marco: a la izquierda la foto con lo que se va eligiendo, a la derecha el paso. `seguir` = { t, hacer, no } */
export function Marco({ de, foto, titulo, sub, paso, pasos, lado, children, falta, seguir, atras, alCerrar, nota }) {
  const cuerpo = useRef(null); const [pie, setPie] = useState(null); const [viene, setViene] = useState({ paso, atras: false }); if (viene.paso !== paso) setViene({ paso, atras: paso < viene.paso });
  useEffect(() => { if (cuerpo.current) cuerpo.current.scrollTop = 0; }, [paso]);
  return (
    <div className="pa-caja"><div className="pa">
      {lado && <aside className="pa-lado"><img src={foto} alt="" draggable="false" /><div className="pa-marca"><LogoBarra de={de} /></div><dl>{lado.filter((x) => x && x[1]).map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></aside>}
      <section className="pa-va">
        <header><div className="pa-tubo" role="img" aria-label={`Paso ${paso + 1} de ${pasos.length}: ${pasos[paso]}`}>{pasos.map((p, i) => <i key={p} className={i < paso ? 'ya' : i === paso ? 'va' : ''}><b>{p}</b></i>)}</div>{alCerrar && <button type="button" className="pa-x" aria-label="Cerrar" onClick={alCerrar}><X size={22} /></button>}</header>
        <div ref={cuerpo} className="pa-cuerpo"><div key={paso} className={`pa-paso ${viene.atras ? 'atras' : ''}`}><h2>{titulo}</h2>{sub && <p className="pa-sub">{sub}</p>}<Pie.Provider value={pie}>{children}</Pie.Provider></div></div>
        {(seguir || atras) && <footer>{falta && <p role="alert">{falta}</p>}<div>{atras && <button type="button" className="pa-boton claro" aria-label="Regresar al paso anterior" onClick={atras}><ArrowLeft size={19} /><span>Regresar</span></button>}{seguir && <button type="button" className="pa-boton" disabled={seguir.no} onClick={seguir.hacer}>{seguir.t}{!seguir.sin && <ArrowRight size={19} />}</button>}<span ref={setPie} className="pa-pie" /></div>{nota && <small>{nota}</small>}</footer>}
      </section>
    </div></div>
  );
}
const CAMPOS1 = /campos=1/.test(globalThis.location?.search || ''); // TEMPORAL: quitar antes de publicar
export function Campo({ t, ayuda, mal, de = 'text', children, ...x }) { const [ve, setVe] = useState(false); return <label className={`pa-campo ${mal ? 'mal' : ''}`}><span>{t}</span>{children || <input type={de === 'password' && ve ? 'text' : de} autoComplete="off" {...x} {...(CAMPOS1 && x.value ? { value: '', placeholder: de === 'password' ? '••••••••••' : x.value } : null)} />}{de === 'password' && <button type="button" aria-label={ve ? 'Ocultar la contraseña' : 'Ver la contraseña'} onClick={() => setVe((v) => !v)}>{ve ? <EyeOff size={19} /> : <Eye size={19} />}</button>}{(mal || ayuda) && <small>{mal || ayuda}</small>}</label>; }
/** Botones para escoger uno. `l` = [[valor, texto, nota]] */
export const Ops = ({ l, v, pon, fila, titulo }) => <fieldset className="pa-ops"><legend>{titulo}</legend><div className={fila ? 'fila' : ''}>{l.map(([k, t, nota]) => <button key={String(k)} type="button" aria-pressed={v === k} onClick={() => pon(k)}><b>{t}</b>{nota && <small>{nota}</small>}</button>)}</div></fieldset>;
/** Lo que incluye y lo que no, en palabras. */
export const Incluye = ({ si = [], no = [] }) => <ul className="pa-incluye">{si.map((x) => <li key={x}><Check size={18} strokeWidth={2.6} />{x}</li>)}{no.map((x) => <li key={x} className="no"><X size={18} />No incluye {x.toLowerCase()}</li>)}</ul>;
export const Ejemplo = ({ hacer, children = 'Llenar con datos de ejemplo' }) => <button type="button" className="pa-ejemplo" onClick={hacer}>{children}</button>;

/** CREAR CUENTA O INICIAR SESIÓN. Devuelve la cuenta a `alListo`. La contraseña no se guarda. */
export function useCuenta({ de, alListo, empieza = 'nueva' }) {
  const [modo, setModo] = useState(empieza); const [v, setV] = useState({ nombre: '', correo: '', cel: '', clave: '' }); const [mal, setMal] = useState({}); const [fase, setFase] = useState(''); const pon = (k) => (e) => { setV({ ...v, [k]: e.target.value }); setMal({ ...mal, [k]: '' }); };
  const manda = async () => {
    if (fase) return; const m = {}; const ya = conCorreo(v.correo); if (modo === 'nueva' && v.nombre.trim().split(/\s+/).length < 2) m.nombre = 'Escribe tu nombre y tu apellido.'; if (!bienCorreo(v.correo)) m.correo = 'Escribe tu correo completo.'; else if (modo === 'nueva' && ya) m.correo = 'Ya hay una cuenta con este correo. Inicia sesión.'; else if (modo === 'entra' && !ya) m.correo = 'No hay una cuenta con este correo. Crea una.';
    if (modo === 'nueva' && v.cel.replace(/\D/g, '').length !== 10) m.cel = 'El número lleva 10 dígitos.'; if (v.clave.length < 6) m.clave = 'Usa por lo menos 6 caracteres.'; setMal(m); if (Object.keys(m).length) return;
    setFase('va'); await espera(620); const c = modo === 'nueva' ? registra({ ...v, de }) : ya; if (modo === 'entra') entraA(c.id); setFase(''); alListo(c);
  };
  const entraCon = async (c) => { setFase('va'); await espera(420); entraA(c.id); setFase(''); alListo(c); };
  const cuerpo = (
    <>
      <div className="pa-dos" role="tablist">{[['nueva', 'Crear cuenta'], ['entra', 'Ya tengo cuenta']].map(([k, t]) => <button key={k} type="button" role="tab" aria-selected={modo === k} onClick={() => { setModo(k); setMal({}); }}>{t}</button>)}</div>
      <form className="pa-campos" onSubmit={(e) => { e.preventDefault(); manda(); }} noValidate>
        {modo === 'nueva' && <Campo t="Nombre completo" value={v.nombre} onChange={pon('nombre')} mal={mal.nombre} />}
        <Campo t="Correo" de="email" inputMode="email" autoCapitalize="none" spellCheck="false" value={v.correo} onChange={pon('correo')} mal={mal.correo} ayuda={modo === 'nueva' ? 'Aquí llega tu confirmación.' : ''} />
        {modo === 'nueva' && <Campo t="WhatsApp" inputMode="tel" value={v.cel} onChange={pon('cel')} mal={mal.cel} ayuda="10 dígitos, solo para avisarte de tu visita o de tus pagos." />}
        <Campo t="Contraseña" de="password" value={v.clave} onChange={pon('clave')} mal={mal.clave} ayuda={modo === 'nueva' ? 'Por lo menos 6 caracteres.' : ''} /><button type="submit" hidden />
      </form>
      {modo === 'nueva' ? <Ejemplo hacer={() => { const n = String(Date.now()).slice(-4); setV({ nombre: 'Mariana Ríos', correo: conCorreo('mariana@ejemplo.mx') ? `mariana${n}@ejemplo.mx` : 'mariana@ejemplo.mx', cel: '2220000150', clave: 'ejemplo123' }); setMal({}); }} /> : <div className="pa-ejemplos"><p>Cuentas de ejemplo</p>{CUENTAS.filter((c) => c.rol === 'cliente').map((c) => <button key={c.id} type="button" onClick={() => entraCon(c)}><b>{c.nombre}</b><span>{c.que}</span></button>)}</div>}
    </>
  );
  return { cuerpo, manda, fase, modo };
}

/** LA FIRMA, con el dedo, el mouse o una pluma. Guarda los trazos, no una imagen. */
export function Firma({ valor, alCambiar, nombre }) {
  const caja = useRef(null); const [t, setT] = useState(valor?.trazos || []); const pinta = useRef(false); const punto = (e) => { const r = caja.current.getBoundingClientRect(); return [Math.round(((e.clientX - r.left) / r.width) * 1000), Math.round(((e.clientY - r.top) / r.height) * 320)]; };
  const deja = (l) => { setT(l); alCambiar(l.length && l.reduce((n, x) => n + x.length, 0) > 12 ? { w: 1000, h: 320, trazos: l } : null); };
  return (
    <div className="pa-firma"><div ref={caja} className={t.length ? 'con' : ''} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); pinta.current = true; setT([...t, [punto(e)]]); }} onPointerMove={(e) => { if (!pinta.current) return; const p = punto(e); setT((l) => { const u = l.at(-1); const q = u.at(-1); return Math.hypot(p[0] - q[0], p[1] - q[1]) < 3 ? l : [...l.slice(0, -1), [...u, p]]; }); }} onPointerUp={() => { pinta.current = false; deja(t); }} onPointerCancel={() => { pinta.current = false; deja(t); }}>
      <svg viewBox="0 0 1000 320" preserveAspectRatio="none">{t.map((x, i) => <polyline key={i} vectorEffect="non-scaling-stroke" points={x.map((p) => p.join(',')).join(' ')} />)}</svg>{!t.length && <span>Firma aquí con el dedo o con el mouse</span>}</div>
    <p><button type="button" disabled={!t.length} onClick={() => deja([])}><Eraser size={17} />Borrar y repetir</button><Ejemplo hacer={() => deja(garabato(nombre || 'Santuario').trazos)}>Usar una firma de ejemplo</Ejemplo></p></div>
  );
}

/** EL PAGO. De prueba: el flujo es el de Stripe (tarjeta, Apple Pay o pagar en recepción) y no se cobra nada. */
const FORMAS = { Tarjeta: [CreditCard, 'Tarjeta', 'Crédito o débito'], 'Apple Pay': [Smartphone, 'Apple Pay', 'Con tu iPhone o tu Mac'], 'En recepción': [Store, 'En recepción', 'Efectivo, tarjeta o transferencia'] };
export function Pago({ total, de, formas = Object.keys(FORMAS), alPagar, boton = 'Pagar', despues, enRecepcion = 'Guardamos tu registro y pagas al llegar. Tu pase se activa en cuanto pagues.' }) {
  const [f, setF] = useState(formas[0]); const [banco, setBanco] = useState(true); const [fase, setFase] = useState(''); const [hoja, setHoja] = useState(false); const pie = useContext(Pie);
  const cobra = async () => { if (fase) return; if (f === 'En recepción') { alPagar(f); return; } if (f === 'Apple Pay') { setHoja(true); return; } setFase('va'); await espera(1100); if (!banco) { setFase('no'); return; } setFase('si'); await espera(700); alPagar(f); };
  const cara = async () => { setFase('cara'); await espera(1000); setFase('si'); await espera(700); setHoja(false); alPagar(f); };
  return (
    <div className="pa-pago">
      <div className="pa-formas" role="radiogroup" aria-label="Forma de pago">{formas.map((k) => { const [I, t, n] = FORMAS[k]; return <button key={k} type="button" role="radio" aria-checked={f === k} onClick={() => { setF(k); setFase(''); }}><I size={22} /><b>{t}</b><small>{n}</small></button>; })}</div>
      {f === 'Tarjeta' && <div className="pa-tarjeta"><div className="pa-campos"><Campo t="Número de tarjeta" inputMode="numeric" value={banco ? '4242 4242 4242 4242' : '4000 0000 0000 0002'} readOnly /><div className="junto"><Campo t="Vence" value="08 / 29" readOnly /><Campo t="CVC" value="123" readOnly /></div></div><div className="pa-prueba"><span>Tarjeta de prueba</span>{[[true, 'El banco la acepta'], [false, 'El banco la rechaza']].map(([k, t]) => <button key={t} type="button" aria-pressed={banco === k} onClick={() => { setBanco(k); setFase(''); }}>{t}</button>)}</div></div>}
      {f === 'Apple Pay' && <p className="pa-nota">Se abre la hoja de pago de tu teléfono y confirmas con tu cara o tu huella.</p>}{f === 'En recepción' && <p className="pa-nota">{enRecepcion}</p>}
      {fase === 'no' && <p className="pa-mal" role="alert">Tu banco no aceptó el pago. Prueba con otra tarjeta o paga en recepción. No se cobró nada.</p>}
      {(pie ? (b) => createPortal(b, pie) : (b) => b)(<button type="button" className="pa-boton ancho" disabled={fase === 'va' || fase === 'si'} onClick={cobra}>{fase === 'va' ? <i className="pa-gira" role="status" aria-label="Procesando" /> : fase === 'si' ? <><Check size={20} strokeWidth={3} />Pago aprobado</> : f === 'En recepción' ? 'Pagar en recepción' : f === 'Apple Pay' ? `Apple Pay, ${pesos(total)}` : <><LockKeyhole size={17} />{boton} {pesos(total)}</>}</button>)}
      <small className="pa-stripe">{despues ? `${despues} ` : ''}Pago de prueba con el flujo de Stripe. No se cobra nada.</small>
      <AnimatePresence>{hoja && <M.div className="pa-sombra" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => !fase && setHoja(false)}><M.div className="pa-apple" role="dialog" aria-label="Apple Pay" onClick={(e) => e.stopPropagation()} initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 360, damping: 36 }}>
        <header><b>Apple Pay</b><button type="button" aria-label="Cancelar" onClick={() => { setHoja(false); setFase(''); }}><X size={18} /></button></header><dl><div><dt>Tarjeta</dt><dd>Visa 4242</dd></div><div><dt>Pagar a</dt><dd>{lugarDe(de)}</dd></div><div className="t"><dt>Total</dt><dd>{pesos(total)}</dd></div></dl><button type="button" className={fase} onClick={cara}><i>{fase === 'si' ? <Check size={30} strokeWidth={3} /> : <Fingerprint size={30} />}</i>{fase === 'si' ? 'Listo' : fase === 'cara' ? 'Confirmando' : 'Confirmar pago'}</button></M.div></M.div>}</AnimatePresence>
    </div>
  );
}

/** EL CORREO que le llega a la persona, tal como se ve en su bandeja. De ejemplo: no se manda. */
export function Correo({ de, para, asunto, children }) { return <article className="pa-correo"><header><i><Mail size={18} /></i><p><b>{asunto}</b><span>De {lugarDe(de)} para {para}</span></p></header><div><div className="pa-marca"><LogoBarra de={de} /></div>{children}</div></article>; }
