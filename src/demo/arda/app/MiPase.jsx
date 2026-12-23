import { useState } from 'react';
import { MapPin, Navigation, Share, Wallet } from 'lucide-react';
import { NEGOCIO, fechaLarga, marcarWallet } from '../datos';
import { acomodo, mesaDe, mayus } from '../centro/cuentas';
import { Cuadro, Obra } from '../piezas';
import Pase from '../versiones/Pase';
import { useApp, useCerrar } from './contexto';
import { isla, toque } from './nativo';
import { Falta } from './partes';
import { MAPA, ligaDe, whats } from './salidas';

// ── TU PASE: se enseña al llegar. Al tocar el código crece para el lector, y en
// cuanto lo leen arriba el pase se guarda solo y sale tu mesa ──
// `id` = el de esa noche (desde «Tu mesa»); sin él, el de la que sigue
export default function MiPase({ id }) {
  const { e, f, ir, hoja } = useApp(); const cerrar = useCerrar(); const [grande, setGrande] = useState(false);
  const sigue = (id && f.todas.find((x) => x.r.id === id)) || (f.fase === 'ayer' ? f.sigue : f);
  if (!sigue?.r) {
    return (
      <div className="ap-pase vacio"><h2>Aún no hay pase</h2><p>Aparta una noche y aquí aparece.</p><button type="button" className="ap-boton" onClick={() => { cerrar(); ir('fechas'); }}>Escoger una fecha</button></div>
    );
  }
  const { r, n } = sigue;
  if (r.llegada?.abierta) {
    const mesa = mesaDe(n, acomodo(e, n), r);
    return (
      <div className="ap-pase dentro">
        <span className="obra"><Cuadro tipo={n.tipo}><Obra obra={n.obra} /></Cuadro></span>
        <h2>{mesa}</h2>
        <p>Ya estás adentro. {r.alergias?.length ? `La cocina ya sabe: ${r.alergias.join(', ').toLowerCase()}.` : 'Tu lienzo ya está puesto.'}</p>
        <button type="button" className="ap-boton" onClick={() => { cerrar(); ir('hoy'); setTimeout(() => hoja('pedir'), 420); }}>Pedir a la mesa</button>
      </div>
    );
  }
  return (
    <div className="ap-pase">
      <p className="cuando">{f.fase === 'cerca' && r.id === f.r.id ? 'Ya puedes subir. Enséñalo arriba.' : <>{mayus(fechaLarga(n.fecha))}. <Falta n={n} />.</>}</p>
      <div className={`marco ${grande ? 'grande' : ''}`} onClick={(ev) => { if (ev.target.closest('.qr')) { toque(16); setGrande(!grande); } }}><Pase r={r} noche={n} /></div>
      <p className="ap-nota">{grande ? 'Toca otra vez para regresar' : 'Toca el código para hacerlo grande'}</p>
      <a className="ap-lugar" href={MAPA} target="_blank" rel="noreferrer"><MapPin size={19} strokeWidth={1.7} /><span><b>{NEGOCIO.direccion}</b>{NEGOCIO.piso}</span><Navigation size={18} strokeWidth={1.8} /></a>
      <div className="ap-dos">
        <button type="button" className="ap-boton suave" disabled={r.wallet} onClick={() => { toque(24); marcarWallet(r.id); isla({ k: 'listo', t: 'Tu pase está en Wallet', s: 'También sirve sin internet' }, 2400); }}><Wallet size={18} strokeWidth={1.8} /> {r.wallet ? 'En tu Wallet' : 'A Wallet'}</button>
        <a className="ap-boton suave" href={whats(`Nos vemos en Casa Arda: ${fechaLarga(n.fecha)}. ${ligaDe(r)}`)} target="_blank" rel="noreferrer"><Share size={18} strokeWidth={1.8} /> Compartir</a>
      </div>
    </div>
  );
}
