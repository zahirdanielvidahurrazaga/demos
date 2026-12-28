import { useEffect, useState } from 'react';
import { ArrowRight, Bell, FileText, KeyRound, Moon, ShieldCheck, Trash2, UserRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { flushSync } from 'react-dom';
import { Aviso, Hoja, Interruptor } from './piezas';
import { quieto } from './movil/gestos';

// La luz se prende o se apaga desde el interruptor: un círculo que crece hasta cubrir la pantalla.
function cambiaLuz(e, cambia) {
  const s = e.currentTarget.querySelector('.ak-switch')?.getBoundingClientRect(); if (!document.startViewTransition || quieto() || !s) { cambia(); return; }
  const h = document.documentElement; h.style.setProperty('--lx', `${s.left + s.width / 2}px`); h.style.setProperty('--ly', `${s.top + s.height / 2}px`); h.classList.add('ak-luz');
  document.startViewTransition(() => flushSync(cambia)).finished.finally(() => h.classList.remove('ak-luz'));
}

// Opciones de la cuenta en "Yo": lo mismo que Mi Cuenta y Ajustes de Be Fit.
// Los datos personales se guardan de verdad (users, como MiCuenta.jsx). Lo
// que en una demo rompería la cuenta compartida (contraseña, eliminar) se
// enseña pero avisa que en la demo no aplica.
export default function Cuenta({ cfg, tema, alTema }) {
  const [datos, setDatos] = useState(false);
  const [aviso, setAviso] = useState(null);
  const [notif, setNotif] = useState(() => {
    try { return localStorage.getItem('befit_notifications') !== 'false'; } catch { return true; }
  });
  const cambiarNotif = () => {
    const v = !notif;
    setNotif(v);
    try { localStorage.setItem('befit_notifications', String(v)); } catch { /* sin almacenamiento */ }
  };

  const enDemo = (titulo, texto) => () => setAviso({ titulo, texto });

  return (
    <div>
      <div className="ak-fila-t"><h2 className="ak-h2">Tu cuenta</h2></div>
      <div className="ak-lista">
        <Fila icono={UserRound} titulo="Datos personales" sub="Nombre, teléfono y contacto de emergencia" onClick={() => setDatos(true)} />
        <Fila icono={Bell} titulo="Recordatorios" sub="Te avisamos 1 hora antes de cada clase" encendido={notif} onClick={cambiarNotif} />
        <Fila icono={Moon} titulo="Modo oscuro" sub="Más cómodo de noche" encendido={tema === 'oscuro'} onClick={(e) => cambiaLuz(e, () => alTema(tema === 'oscuro' ? 'claro' : 'oscuro'))} />
        <Fila icono={KeyRound} titulo="Contraseña" sub="Cámbiala cuando quieras" onClick={enDemo('Contraseña', 'En tu app cada clienta cambia su contraseña aquí. En la demostración todas comparten la cuenta de ejemplo, así que no se cambia.')} />
      </div>
      <div className="ak-fila-t"><h2 className="ak-h2">{cfg.nombre}</h2></div>
      <div className="ak-lista">
        <Fila icono={ShieldCheck} titulo="Aviso de privacidad" onClick={enDemo('Aviso de privacidad', `En tu app aquí va el aviso de privacidad de ${cfg.nombre}.`)} />
        <Fila icono={FileText} titulo="Términos y condiciones" onClick={enDemo('Términos y condiciones', `En tu app aquí van los términos de ${cfg.nombre}: reservas, cancelaciones y paquetes.`)} />
        <Fila icono={Trash2} titulo="Eliminar mi cuenta" peligro onClick={enDemo('Eliminar mi cuenta', 'En tu app la clienta borra su cuenta y sus datos desde aquí (lo pide Apple). En la demostración está apagado.')} />
      </div>
      <HojaDatos abierta={datos} alCerrar={() => setDatos(false)} />
      <Hoja abierta={Boolean(aviso)} alCerrar={() => setAviso(null)} titulo={aviso?.titulo}>
        {aviso && <><h2 className="ak-hoja-t">{aviso.titulo}</h2><p className="ak-hoja-p" style={{ marginBottom: 24 }}>{aviso.texto}</p><button type="button" className="ak-boton ancho" onClick={() => setAviso(null)}>Entendido</button></>}
      </Hoja>
    </div>
  );
}

function Fila({ icono, titulo, sub, encendido, onClick, peligro }) {
  const Icono = icono; const interruptor = encendido !== undefined;
  return <button type="button" className="ak-opcion" onClick={onClick} role={interruptor ? 'switch' : undefined} aria-checked={interruptor ? encendido : undefined} style={peligro ? { color: 'var(--mal)' } : undefined}><Icono size={25} strokeWidth={1.9} /><span><b>{titulo}</b>{sub && <small>{sub}</small>}</span>{interruptor ? <Interruptor encendido={encendido} /> : <ArrowRight size={21} />}</button>;
}

const CAMPOS = [
  ['full_name', 'Nombre completo', 'text'],
  ['phone', 'Teléfono', 'tel'],
  ['birth_date', 'Fecha de nacimiento', 'date'],
  ['height_cm', 'Estatura (cm)', 'number'],
  ['emergency_contact_name', 'Contacto de emergencia', 'text'],
  ['emergency_contact_phone', 'Teléfono de emergencia', 'tel'],
];

export function HojaDatos({ abierta, alCerrar }) {
  const { user, refreshUserData } = useAuth();
  const [valores, setValores] = useState(null);
  const [errorCarga, setErrorCarga] = useState(false);
  const [intento, setIntento] = useState(0);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState(null);

  // El formulario solo aparece con datos leídos de verdad: si se guardara un
  // formulario vacío por un error de red, se borrarían los datos de la clienta.
  useEffect(() => {
    if (!abierta || !user) return undefined;
    let vivo = true;
    supabase.from('users').select(CAMPOS.map(([k]) => k).join(', ')).eq('id', user.id).maybeSingle()
      .then(({ data, error }) => {
        if (!vivo) return;
        if (error || !data) { setErrorCarga(true); setValores(null); return; }
        setErrorCarga(false);
        setValores(Object.fromEntries(CAMPOS.map(([k]) => [k, data[k] ?? ''])));
      });
    return () => { vivo = false; };
  }, [abierta, user, intento]);

  const guardar = async () => {
    setGuardando(true);
    setMensaje(null);
    const cambios = { ...valores, birth_date: valores.birth_date || null, height_cm: valores.height_cm ? parseFloat(valores.height_cm) : null };
    const { error } = await supabase.from('users').update(cambios).eq('id', user.id);
    setGuardando(false);
    if (error) { setMensaje(['error', 'No se pudo guardar. Intenta de nuevo.']); return; }
    setMensaje(['ok', 'Guardado.']);
    refreshUserData?.();
  };

  return (
    <Hoja abierta={abierta} alCerrar={alCerrar} titulo="Datos personales">
      <h2 className="ak-hoja-t">Datos personales</h2>
      {errorCarga && <><Aviso tono="error">No pudimos cargar tus datos.</Aviso><button type="button" className="ak-boton fino ancho" style={{ marginTop: 12 }} onClick={() => setIntento((n) => n + 1)}>Volver a intentar</button></>}
      {!errorCarga && !valores ? <p className="ak-hoja-p">Cargando…</p> : !valores ? null : (
        <>
          {CAMPOS.map(([k, etiqueta, tipo]) => <label key={k} className="ak-campo">{etiqueta}<input type={tipo} value={valores[k] ?? ''} onChange={(e) => setValores((v) => ({ ...v, [k]: e.target.value }))} /></label>)}
          <button type="button" className="ak-boton ancho" style={{ marginTop: 22 }} onClick={guardar} disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar cambios'}</button>
          {mensaje && <Aviso tono={mensaje[0]}>{mensaje[1]}</Aviso>}
        </>
      )}
    </Hoja>
  );
}
