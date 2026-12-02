import { useState } from 'react';
import { SUCURSALES, ahoraDe, encargadoDe, nombreCorto, sucursalDe } from './datos';
import { Isotipo, Wordmark } from './marca';
import { Ventana } from './comun';
import './staff.css';

// Piezas compartidas de las pantallas del equipo (Caja, Barra, Encargado, Dueño).

export function CabStaff({ titulo, suc, e, derecha, alCambiarSuc, todas = false }) {
  const h = new Date(ahoraDe(e));
  return (
    <header className="bs-cab">
      <div className="bs-cab-marca"><Isotipo size={34} fondo="#EDB23B" color="#151413" grosor={11} /><Wordmark alto={19} sub={false} /></div>
      <div className="bs-cab-lugar">
        <b>{titulo}</b>
        {alCambiarSuc ? (
          <select value={suc || ''} onChange={(ev) => alCambiarSuc(ev.target.value || null)}>
            {todas && <option value="">Las 4 sucursales</option>}
            {SUCURSALES.map((s) => <option key={s.id} value={s.id}>{s.nombre}</option>)}
          </select>
        ) : <span>{sucursalDe(suc).nombre}</span>}
      </div>
      <div className="bs-cab-der">
        {derecha}
        <span className={`bs-reloj ${e.desfase ? 'simulado' : ''}`}>{h.toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' })}{e.desfase ? ' · simulado' : ''}</span>
      </div>
    </header>
  );
}

// Autorización con el PIN del encargado de la sucursal (cancelaciones, etc.).
export function PedirPin({ titulo, suc, alCerrar, alAutorizar }) {
  const enc = encargadoDe(suc);
  const [pin, setPin] = useState('');
  const [motivo, setMotivo] = useState('');
  const [error, setError] = useState('');
  const autorizar = () => {
    if (pin !== enc.pin) { setError('PIN incorrecto.'); setPin(''); return; }
    alAutorizar(motivo.trim(), enc.id);
  };
  return (
    <Ventana titulo={titulo} alCerrar={alCerrar} ancho={420}>
      <form className="bs-forma" onSubmit={(ev) => { ev.preventDefault(); autorizar(); }}>
        <label className="bs-campo">Motivo<input value={motivo} onChange={(ev) => setMotivo(ev.target.value)} placeholder="Ej. bebida equivocada" autoFocus /></label>
        <label className="bs-campo">PIN de {enc.nombre}<input value={pin} onChange={(ev) => { setPin(ev.target.value.replace(/\D/g, '').slice(0, 4)); setError(''); }} inputMode="numeric" type="password" placeholder="••••" /></label>
        <p className="bs-nota">Demo: el PIN de {nombreCorto(enc.nombre)} es <b>{enc.pin}</b>.</p>
        {error && <p className="bs-error">{error}</p>}
        <button type="submit" className="bs-boton grande" disabled={motivo.trim().length < 3 || pin.length < 4}>Autorizar</button>
      </form>
    </Ventana>
  );
}

// Conteo de billetes y monedas (abrir caja y corte).
export const DENOM = [500, 200, 100, 50, 20, 10, 5, 2, 1, 0.5];
export const sumaCuenta = (c) => Math.round(DENOM.reduce((n, d) => n + d * (c[d] || 0), 0) * 100) / 100;
export function Contador({ cuenta, setCuenta }) {
  const poner = (d, n) => setCuenta((c) => ({ ...c, [d]: Math.max(0, n) }));
  return (
    <div className="bs-contador">
      {DENOM.map((d) => (
        <div key={d} className={`bs-denom ${d >= 20 ? 'billete' : 'moneda'}`}>
          <span>{d === 0.5 ? '50¢' : `$${d}`}</span>
          <div className="bs-pasos">
            <button type="button" onClick={() => poner(d, (cuenta[d] || 0) - 1)} aria-label="Menos">−</button>
            <input inputMode="numeric" value={cuenta[d] || ''} placeholder="0" onChange={(ev) => poner(d, parseInt(ev.target.value, 10) || 0)} />
            <button type="button" onClick={() => poner(d, (cuenta[d] || 0) + 1)} aria-label="Más">+</button>
          </div>
          <em>{(cuenta[d] || 0) ? `$${(d * cuenta[d]).toLocaleString('es-MX', { minimumFractionDigits: d < 1 ? 2 : 0 })}` : ''}</em>
        </div>
      ))}
    </div>
  );
}
