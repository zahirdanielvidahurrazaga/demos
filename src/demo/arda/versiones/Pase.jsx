import { QRCodeSVG } from 'qrcode.react';
import { EXPERIENCIAS, horaDe, inicioDe } from '../datos';
import { Flama, Palabra } from '../marca';
import { Obra } from '../piezas';
import './pase.css';

// EL PASE (22-dic-2026): el boleto de Wallet. Lo usan la invitación y la app.
// El QR trae el link de la invitación; al llegar arriba, el anfitrión lo lee con su
// lector y la mesa queda como «Adentro» (Anfitrion.jsx → `leerPase`).
export default function Pase({ r, noche }) {
  return (
    <div className="pase" style={{ '--c1': noche.obra.colores[0] }}>
      <div className="arriba"><Flama alto={22} /><Palabra alto={12} /><span><small>Fecha</small>{new Date(inicioDe(noche)).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}</span></div>
      <div className="franja"><Obra obra={noche.obra} grande /><p><small>{EXPERIENCIAS[noche.tipo].nombre}</small>{noche.obra.nombre}</p></div>
      <div className="datos"><span><small>Nombre</small>{r.nombre}</span><span><small>Hora</small>{horaDe(inicioDe(noche))}</span><span><small>Lugares</small>{r.personas}</span></div>
      <div className="qr"><QRCodeSVG value={`https://casaarda.mx/i/${r.codigo.slice(5).toLowerCase()}`} size={118} fgColor="#14100E" /><span>{r.codigo}</span></div>
    </div>
  );
}
