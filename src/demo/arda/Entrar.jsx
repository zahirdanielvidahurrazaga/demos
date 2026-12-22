import { useEffect, useRef, useState } from 'react';
import { CLIENTE, CODIGO_SMS, entrar, existeCuenta, tel } from './datos';
import { Flama } from './marca';

// ─────────────────────────────────────────────────────────────────────────────
// ENTRAR — con el WhatsApp y un código, sin contraseña (como reservan hoy).
// En la demo el código "llega" solo; la cuenta de prueba es Andrea, que ya
// trae noches, fotos, obras, puntos y un cumpleaños en grupo.
// En el sistema real: código por WhatsApp (API de WhatsApp Business) o SMS.
// ─────────────────────────────────────────────────────────────────────────────

export default function Entrar({ alListo }) {
  const [paso, setPaso] = useState('tel'); // tel | codigo | datos
  const [telefono, setTelefono] = useState('');
  const [cod, setCod] = useState('');
  const [llego, setLlego] = useState(false);
  const [datos, setDatos] = useState({ nombre: '', dia: '', mes: '' });
  const campo = useRef(null);
  const ok = tel(telefono).length === 10;

  useEffect(() => { campo.current?.focus(); }, [paso]);
  useEffect(() => {
    if (paso !== 'codigo') return undefined;
    const a = setTimeout(() => setLlego(true), 1300);
    return () => clearTimeout(a);
  }, [paso]);

  const verificar = (c) => {
    setCod(c);
    if (c.length < 6) return;
    if (c !== CODIGO_SMS) return;
    if (existeCuenta(telefono)) { entrar(telefono); alListo?.(); } else setTimeout(() => setPaso('datos'), 350);
  };
  const crear = () => {
    const cumple = datos.dia && datos.mes ? `${datos.mes.padStart(2, '0')}-${datos.dia.padStart(2, '0')}` : '';
    entrar(telefono, { nombre: datos.nombre.trim(), cumple });
    alListo?.();
  };

  return (
    <div className="ar-entrar">
      <Flama alto={44} />
      {paso === 'tel' && (
        <>
          <h2>Familia <em>Arda</em></h2>
          <p>Tus noches, las fotos de cada una, tus obras y tus puntos. Entras con tu WhatsApp, sin contraseña.</p>
          <label className="ar-campo"><span>WhatsApp</span>
            <input ref={campo} value={telefono} onChange={(ev) => setTelefono(ev.target.value)} inputMode="tel" autoComplete="tel" placeholder="222 123 4567" onKeyDown={(ev) => { if (ev.key === 'Enter' && ok) setPaso('codigo'); }} />
          </label>
          <button type="button" className="ar-boton" disabled={!ok} onClick={() => setPaso('codigo')}>Mandarme el código</button>
          <button type="button" className="ar-r-llenar" onClick={() => setTelefono(CLIENTE.telefono)}>Usar la cuenta de prueba ({CLIENTE.nombre.split(' ')[0]})</button>
        </>
      )}
      {paso === 'codigo' && (
        <>
          <h2>Revisa tu <em>WhatsApp</em></h2>
          <p>Te mandamos un código de 6 números al {telefono}.</p>
          {llego && (
            <button type="button" className="ar-wa ar-entrar-wa" onClick={() => verificar(CODIGO_SMS)}>
              <span className="ar-wa-de">Casa Arda</span>
              <span>Tu código es <b>{CODIGO_SMS}</b>. Tócalo para llenarlo.</span>
            </button>
          )}
          <input ref={campo} className="ar-entrar-cod" value={cod} maxLength={6} inputMode="numeric" autoComplete="one-time-code" placeholder="······"
            onChange={(ev) => verificar(ev.target.value.replace(/\D/g, ''))} />
          {cod.length === 6 && cod !== CODIGO_SMS && <p className="ar-r-error">Ese no es. Revisa el mensaje.</p>}
          <button type="button" className="ar-r-llenar" onClick={() => { setPaso('tel'); setCod(''); setLlego(false); }}>Cambiar número</button>
        </>
      )}
      {paso === 'datos' && (
        <>
          <h2>Mucho <em>gusto</em></h2>
          <p>Es tu primera vez. ¿Cómo te llamas y cuándo es tu cumpleaños? Ese día hay regalo.</p>
          <label className="ar-campo"><span>Nombre</span>
            <input ref={campo} value={datos.nombre} onChange={(ev) => setDatos({ ...datos, nombre: ev.target.value })} autoComplete="name" placeholder="Como te dicen" />
          </label>
          <div className="ar-entrar-cumple">
            <label className="ar-campo"><span>Día</span><input value={datos.dia} inputMode="numeric" maxLength={2} onChange={(ev) => setDatos({ ...datos, dia: ev.target.value.replace(/\D/g, '') })} placeholder="12" /></label>
            <label className="ar-campo"><span>Mes</span><input value={datos.mes} inputMode="numeric" maxLength={2} onChange={(ev) => setDatos({ ...datos, mes: ev.target.value.replace(/\D/g, '') })} placeholder="03" /></label>
          </div>
          <button type="button" className="ar-boton" disabled={datos.nombre.trim().length < 2} onClick={crear}>Entrar · te regalamos 100 puntos</button>
        </>
      )}
    </div>
  );
}
