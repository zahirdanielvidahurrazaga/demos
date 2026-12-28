import { useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { Avatar, Aviso, Hoja } from './piezas';
import { fechaLarga } from './datos';

// Comprar o renovar plan con la pasarela de prueba (sin Stripe, no mueve
// dinero). El servidor hace lo mismo que el webhook: ver
// supabase/demos/30_alma_compra_plan.sql (demo_comprar_plan).
const TARJETAS = [['4242 4242 4242 4242', 'Aprobada'], ['4000 0000 0000 0002', 'Rechazada']];
const ERRORES = {
  TARJETA_RECHAZADA: 'El banco rechazó la tarjeta (es la tarjeta de prueba de rechazo).',
  TARJETA_INCOMPLETA: 'El número de tarjeta está incompleto.',
  PLAN_NO_EXISTE: 'Ese plan ya no está disponible.',
};

export default function Planes({ abierta, alCerrar }) {
  const { plans, plan: planActual, refreshUserData, fetchNotifications, user } = useAuth();
  const [elegido, setElegido] = useState(null);
  const [tarjeta, setTarjeta] = useState(TARJETAS[0][0]);
  const [pagando, setPagando] = useState(false);
  const [error, setError] = useState('');
  const [listo, setListo] = useState(null); const [volvio, setVolvio] = useState(false);
  const intento = useRef(0);

  const cerrar = () => { intento.current += 1; setElegido(null); setError(''); setListo(null); setPagando(false); setVolvio(false); alCerrar(); };

  const pagar = async () => {
    const mio = ++intento.current;
    setPagando(true);
    setError('');
    const { data, error: e } = await supabase.rpc('demo_comprar_plan', { p_plan: elegido.name, p_tarjeta: tarjeta });
    // El saldo se refresca aunque ya hayan cerrado la hoja; la pantalla, solo si sigue siendo este intento.
    if (!e) { refreshUserData?.(); if (user?.id) fetchNotifications?.(user.id); }
    if (mio !== intento.current) return;
    setPagando(false);
    if (e) {
      const clave = Object.keys(ERRORES).find((k) => e.message?.includes(k));
      setError(ERRORES[clave] || 'No se pudo cobrar. Inténtalo de nuevo.');
      return;
    }
    setListo(data);
  };

  return (
    <Hoja abierta={abierta} alCerrar={cerrar} titulo="Planes">
      {listo ? (
        <div className="ak-listo"><Avatar nombre="✓" tam={118} ritmo="fluir" /><h2 className="ak-hoja-t">Tu {listo.plan} ya está activo</h2><p className="ak-hoja-p" style={{ margin: 0 }}>{listo.clases >= 9000 ? 'Tienes clases ilimitadas' : `Tienes ${listo.clases} clases`} hasta el {fechaLarga(listo.vence)}.</p><button type="button" className="ak-boton ancho" onClick={cerrar}>Reservar mi siguiente clase</button></div>
      ) : !elegido ? (
        <div className="ak-paso" data-lado={volvio ? 'izq' : undefined} key="lista">
          <h2 className="ak-hoja-t">Escoge tu plan</h2><p className="ak-hoja-p">Cada plan dura un mes desde que lo pagas.</p>
          <div className="ak-planes">{(plans || []).map((p) => { const n = /ilimitad/i.test(p.name) ? '∞' : (p.classes ?? p.features?.join(' ').match(/(\d+) clases/)?.[1]); return <button key={p.name} type="button" className="ak-plan" data-ritmo="fluir" data-actual={p.name === planActual} onClick={() => { setElegido(p); setVolvio(false); }}><strong>{n}</strong><b>{p.title || p.name}</b><em>{p.price}</em><small>{p.name === planActual ? 'Tu plan de ahora. ' : ''}{p.features.join(', ').toLowerCase().replace(/^./, (x) => x.toUpperCase())}.</small></button>; })}</div>
        </div>
      ) : (
        <div className="ak-paso" data-lado="der" key="pago">
          <h2 className="ak-hoja-t">Paga tu plan</h2><p className="ak-hoja-p">Es un pago de prueba, no se cobra nada.</p>
          <div className="ak-cobro" data-ritmo="fluir"><span><small>Vas a pagar</small><b>{elegido.title || elegido.name}</b></span><strong>{elegido.price}</strong></div>
          <label className="ak-campo">Número de tarjeta<input value={tarjeta} inputMode="numeric" autoComplete="off" onChange={(e) => setTarjeta(e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 '))} /></label>
          <div className="ak-opciones">{TARJETAS.map(([n, t]) => <button key={n} type="button" aria-pressed={tarjeta === n} onClick={() => setTarjeta(n)}>{t}, {n.slice(-4)}</button>)}</div>
          {error && <Aviso tono="error">{error}</Aviso>}
          <div className="ak-accion"><button type="button" className="ak-boton ancho" onClick={pagar} disabled={pagando}>{pagando && <Loader2 className="ak-gira" size={18} />}{pagando ? 'Cobrando…' : `Pagar ${elegido.price}`}</button><button type="button" className="ak-boton fino ancho" onClick={() => { setElegido(null); setError(''); setVolvio(true); }} disabled={pagando}>Ver otros planes</button></div>
        </div>
      )}
    </Hoja>
  );
}
