import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { addToAppleWallet, addToGoogleWallet, getWalletPlatform } from '../../hooks/useWallet';
import { useAuth } from '../../context/AuthContext';
import { Hora, Trama } from './piezas';
import { HojaMovil } from './movil/Capas';
import { Onda } from './sitio/marcaPiezas';
import { ritmoDe } from './sitio/marcaRitmos';
import { comoSeLlama, useMiLugar } from './cama/lugares';
import { diaTexto, fechaLarga, hora, ilimitado, reservasProximas } from './datos';

// El pase para entrar: es el mismo boleto del sitio, del color de tu próxima clase. El QR es
// el mismo que lee el mostrador en la app de Be Fit (el id de la clienta).
export default function Pase({ abierto, alCerrar }) {
  const { user, profileName, plan, classesRemaining, planExpiresAt, myReservations, globalClasses } = useAuth();
  const [wallet, setWallet] = useState(null); // null | 'cargando' | 'ok' | texto de aviso
  // En la app instalada se usa la función real (pase firmado por el estudio);
  // en la web solo se explica, porque Apple/Google exigen ese pase firmado.
  const nativo = getWalletPlatform();
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const nombreWallet = nativo === 'google' || (!nativo && /Android/i.test(ua)) ? 'Google Wallet' : 'Apple Wallet';
  const agregarWallet = async () => {
    if (!nativo) {
      setWallet(`En la app instalada este botón guarda tu pase en ${nombreWallet} y lo muestras sin abrir la app. En la demostración web no está disponible.`);
      return;
    }
    setWallet('cargando');
    const r = nativo === 'apple' ? await addToAppleWallet(user.id) : await addToGoogleWallet(user.id);
    setWallet(r?.success ? 'ok' : 'No se pudo agregar a Wallet. Inténtalo de nuevo.');
  };
  const prox = reservasProximas(myReservations, globalClasses).find((r) => r.status === 'confirmed' || !r.status);
  const miLugar = useMiLugar(); const tuyo = prox && <span className="cm-num"><small>{comoSeLlama(prox.title ?? prox.clase?.title)[1]}</small><b>{miLugar(prox.classId) + 1}</b></span>;
  const h = prox ? hora(prox.time ?? prox.clase?.time) : null;
  const r = ritmoDe(prox?.title ?? prox?.clase?.title);
  return (
    <HojaMovil boleto abierta={abierto} alCerrar={alCerrar} titulo="Mi pase" reverso={
      <div className="ak-pase reverso" data-ritmo={r.id}>
        <div><p className="ak-pase-cab"><b>alma</b>{prox ? 'Tu próxima clase' : 'Tu pase'}</p><strong>{prox ? r.nombre : 'Hola'}</strong><Onda r={r} w={300} h={72} viva={abierto} grueso={10} /><h2>{prox ? prox.title ?? prox.clase?.title : 'Aún no apartas clase'}</h2></div>
        <div className="talon">{prox ? <><span><b>{diaTexto(prox.inicio)}, {h.texto} {h.sufijo}</b><small>Llega 10 minutos antes, con calcetines antiderrapantes.</small></span>{tuyo}</> : <span><b>Aparta en Clases</b><small>Aquí vas a ver el día y la hora.</small></span>}</div>
      </div>} frente={
      <div className="ak-pase" data-ritmo={r.id}>
        <div><Trama r={r} />
          <p className="ak-pase-cab"><b>alma</b>Tu pase de entrada</p>
          <div className="ak-qr"><QRCodeSVG value={user?.id || 'alma'} size={200} fgColor="#2f0b1a" bgColor="#fffaf3" level="M" /></div>
          <h2>{profileName}</h2>
          <p>{plan && plan !== 'none' ? plan : 'Sin plan'}, {ilimitado(classesRemaining) ? 'ilimitado' : `${classesRemaining} clases`}{planExpiresAt ? `. Vence el ${fechaLarga(planExpiresAt)}` : ''}</p>
        </div>
        <div className="talon">{prox ? <><Hora h={h} /><span><b>{prox.title ?? prox.clase?.title}</b><small>{diaTexto(prox.inicio)}</small></span>{tuyo}</> : <span><b>No tienes clases apartadas</b><small>Tu pase sirve en cuanto reserves.</small></span>}</div>
      </div>}>
      <div className="ak-accion"><p style={{ color: 'inherit', fontWeight: 650 }}>Enséñalo en recepción al llegar. Gíralo para ver tu clase.</p>
        <div className="ak-pareja"><button type="button" className="ak-boton marca" onClick={agregarWallet} disabled={wallet === 'cargando' || wallet === 'ok'}>{wallet === 'ok' ? `Ya está en ${nombreWallet}` : wallet === 'cargando' ? 'Agregando…' : `Agregar a ${nombreWallet}`}</button><button type="button" className="ak-boton fino" onClick={alCerrar} style={{ flex: '0 0 auto', padding: '0 24px' }}>Cerrar</button></div></div>
      {wallet && !['cargando', 'ok'].includes(wallet) && <p className="ak-aviso" role="status" style={{ background: 'var(--papel)', color: 'var(--bosque)' }}>{wallet}</p>}
    </HojaMovil>
  );
}
