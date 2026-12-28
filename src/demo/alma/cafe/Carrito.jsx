import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Banknote, CreditCard, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { Aviso, Deslizar, Hoja, Interruptor } from '../piezas';
import { RenglonConAccion } from '../movil/Capas';
import { toque } from '../movil/gestos';
import { diaTexto, reservasProximas } from '../datos';
import { mandaPedido, pesos } from './datos';
import { Foto } from './Piezas';
import { Cuenta } from './Movibles';

// EL CARRITO, en una hoja: lo que llevas, cuándo pasas, cómo pagas y «desliza para pedir». Quedan 5 segundos para arrepentirse antes de
// que salga; cerrar la hoja en ese momento también lo detiene.
const TARJETAS = [['4242 4242 4242 4242', 'Aprobada'], ['4000 0000 0000 0002', 'Rechazada']];
const MIN = 60000; const h12 = (d) => d.toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit', hour12: true }).replace(/\s?([ap])\.?\s?m\.?/i, ' $1m').toLowerCase();
const paraInput = (d) => new Date(d.getTime() - d.getTimezoneOffset() * MIN).toISOString().slice(0, 16);
const enUnRato = () => paraInput(new Date(Date.now() + 15 * MIN));

export default function Carrito({ abierta, alCerrar, carrito, productos, user, alPedirMas, alMenu, alListo }) {
  const { myReservations, globalClasses } = useAuth(); const { lineas, total, suma, quita } = carrito;
  const [paso, setPaso] = useState('lista'); const [error, setError] = useState(''); const [quedan, setQuedan] = useState(5); const enVuelo = useRef(false);
  const [sinPopote, setSinPopote] = useState(false); const [regalo, setRegalo] = useState(false); const [para, setPara] = useState(''); const [mensaje, setMensaje] = useState('');
  const [cuando, setCuando] = useState('ya'); const [otra, setOtra] = useState(''); const [pago, setPago] = useState('tarjeta'); const [tarjeta, setTarjeta] = useState(TARJETAS[0][0]);
  // Su próxima clase de hoy: la bebida puede esperarla a la salida.
  const clase = reservasProximas(myReservations, globalClasses).find((r) => (r.status || 'confirmed') === 'confirmed'); const sale = clase && new Date(clase.inicio.getTime() + 50 * MIN); const hoy = sale && diaTexto(sale) === 'Hoy' && sale > new Date();
  const recoge = () => (cuando === 'clase' && hoy ? sale.toISOString() : cuando === 'otra' && otra ? new Date(otra).toISOString() : null);

  const manda = useEffectEvent(async () => {
    if (enVuelo.current) return; enVuelo.current = true; setPaso('enviando');
    try {
      const id = await mandaPedido({ lineas, user, meta: { gift: regalo ? { is_gift: true, recipient_name: para.trim() || null, message: mensaje.trim() || null, recipient_user_id: null } : null, pickupTime: recoge(), noStraw: sinPopote, pago, tarjeta } });
      toque(30); await alListo(id); setPaso('lista'); setRegalo(false); setPara(''); setMensaje(''); setCuando('ya'); setOtra(''); setSinPopote(false);
    } catch (e) { setError(e.message || 'No se pudo hacer el pedido. Inténtalo de nuevo.'); setPaso('lista'); } finally { enVuelo.current = false; }
  });
  useEffect(() => {
    if (paso !== 'cuenta') return undefined;
    const t = setTimeout(() => { if (quedan <= 1) { manda(); return; } toque(6); setQuedan(quedan - 1); }, 1000); return () => clearTimeout(t);
  }, [paso, quedan]);
  const pedir = () => { setError(''); if (!user?.id) { setError('Entra a tu cuenta para pedir.'); return; } if (cuando === 'otra' && !otra) { setError('Escoge a qué hora pasas por tu pedido.'); return; } if (cuando === 'otra' && new Date(otra) < new Date()) { setError('Esa hora ya pasó. Escoge otra.'); return; } setQuedan(5); setPaso('cuenta'); };
  const cerrar = () => { if (paso === 'cuenta') setPaso('lista'); alCerrar(); };
  const adentro = new Set(lineas.map((i) => i.product_id)); const mas = productos.filter((p) => !adentro.has(p.id)).slice(0, 6); const de = (i) => productos.find((p) => p.id === i.product_id) || i;

  return (
    <Hoja abierta={abierta} alCerrar={cerrar} titulo="Tu carrito">
      {paso === 'cuenta' || paso === 'enviando' ? (
        <div className="cf-cuentaatras ak-paso" key="cuenta" data-lado="der">
          <h2 className="ak-hoja-t">{paso === 'cuenta' ? 'Tu pedido sale en' : 'Mandando tu pedido'}</h2>
          <div className="cf-reloj" data-ritmo="soltar" data-corre={paso === 'cuenta'}><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" pathLength="1" /></svg><b role="timer">{paso === 'cuenta' ? <Cuenta n={quedan} /> : '…'}</b></div>
          <p className="ak-hoja-p" style={{ margin: 0 }}>{paso === 'cuenta' ? '¿Te arrepentiste? Todavía lo puedes detener.' : pago === 'tarjeta' ? 'Estamos cobrando.' : 'Avisando a la barra.'}</p>
          <button type="button" className="ak-boton ancho" disabled={paso !== 'cuenta'} onClick={() => setPaso('lista')}>Detener</button>
        </div>
      ) : !lineas.length ? (
        <div className="cf-vacio" key="vacio"><h2 className="ak-hoja-t">Tu carrito</h2><div className="ak-vacio"><ShoppingBag size={36} strokeWidth={1.7} /><b>Aún no agregas nada</b><button type="button" className="ak-boton chico" onClick={alMenu}>Ver el menú</button></div></div>
      ) : (
        <div className="cf-carrito" key="lista">
          <h2 className="ak-hoja-t">Tu carrito</h2>
          <div className="ak-lista cf-lineas">{lineas.map((i) => (
            <RenglonConAccion key={i.lineId} accion="Quitar" alAccion={() => quita(i.lineId)}>
              <div className="cf-linea"><Foto p={de(i)} /><span><b>{i.name}</b>{i.optionsDisplay?.length > 0 && <small>{i.optionsDisplay.map((o) => o.name).join(', ')}</small>}{i.notes && <small>«{i.notes}»</small>}<strong><Cuenta n={i.lineTotal} pesos /></strong></span>
                <div className="cf-mas"><button type="button" aria-label={i.qty > 1 ? `Quitar uno de ${i.name}` : `Quitar ${i.name}`} onClick={() => (i.qty > 1 ? suma(i.lineId, -1) : quita(i.lineId))}>{i.qty > 1 ? <Minus size={18} strokeWidth={2.6} /> : <Trash2 size={18} strokeWidth={2.2} />}</button><Cuenta n={i.qty} /><button type="button" aria-label={`Otro ${i.name}`} onClick={() => suma(i.lineId, 1)}><Plus size={18} strokeWidth={2.6} /></button></div></div>
            </RenglonConAccion>
          ))}</div>
          {mas.length > 0 && <><h3>¿Algo más?</h3><div className="cf-mas-fila">{mas.map((p) => <button key={p.id} type="button" onClick={() => alPedirMas(p)}><Foto p={p} /><b>{p.name}</b><small>+{pesos(p.price)}</small></button>)}</div></>}

          <h3>¿Cuándo pasas?</h3>
          <div className="ak-opciones">{[['ya', 'Lo antes posible'], hoy && ['clase', `Al salir de tu clase, ${h12(sale)}`], ['otra', 'A otra hora']].filter(Boolean).map(([id, t]) => <button key={id} type="button" aria-pressed={cuando === id} onClick={() => setCuando(id)}>{t}</button>)}</div>
          <div className="ak-pliega" data-abre={cuando === 'otra'} inert={cuando !== 'otra'}><p><label className="ak-campo" style={{ marginTop: 0 }}>Día y hora<input type="datetime-local" value={otra} min={enUnRato()} onChange={(e) => setOtra(e.target.value)} /></label></p></div>

          <div className="ak-lista" style={{ marginTop: 12 }}>
            <button type="button" className="ak-opcion" role="switch" aria-checked={sinPopote} onClick={() => setSinPopote((v) => !v)}><span><b>Sin popote</b></span><Interruptor encendido={sinPopote} /></button>
            <div><button type="button" className="ak-opcion" role="switch" aria-checked={regalo} onClick={() => setRegalo((v) => !v)}><span><b>Es un regalo</b><small>Le ponemos su nombre y tu mensaje</small></span><Interruptor encendido={regalo} /></button>
              <div className="ak-pliega" data-abre={regalo} inert={!regalo}><p><label className="ak-campo" style={{ marginTop: 0 }}>¿Para quién?<input value={para} onChange={(e) => setPara(e.target.value)} autoComplete="off" /></label><label className="ak-campo">Tu mensaje, si quieres<input value={mensaje} onChange={(e) => setMensaje(e.target.value)} maxLength={120} autoComplete="off" /></label></p></div></div>
          </div>

          <h3>¿Cómo pagas?</h3>
          <div className="cf-pago">{[['tarjeta', 'Con tarjeta', CreditCard], ['efectivo', 'Efectivo al recoger', Banknote]].map(([id, t, icono]) => { const Icono = icono; return <button key={id} type="button" role="radio" aria-checked={pago === id} onClick={() => { setPago(id); setError(''); }}><Icono size={25} strokeWidth={2} />{t}</button>; })}</div>
          <div className="ak-pliega" data-abre={pago === 'tarjeta'} inert={pago !== 'tarjeta'}><p><label className="ak-campo" style={{ marginTop: 0 }}>Número de tarjeta<input value={tarjeta} inputMode="numeric" autoComplete="off" onChange={(e) => setTarjeta(e.target.value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 '))} /></label><span className="ak-opciones" style={{ marginBottom: 0 }}>{TARJETAS.map(([n, t]) => <button key={n} type="button" aria-pressed={tarjeta === n} onClick={() => setTarjeta(n)}>{t}, {n.slice(-4)}</button>)}</span><small className="cf-prueba">Es un pago de prueba, no se cobra nada.</small></p></div>

          {error && <Aviso tono="error">{error}</Aviso>}
          <div className="ak-cobro" data-ritmo="soltar"><span><small>Total</small><b>{lineas.reduce((s, i) => s + i.qty, 0) === 1 ? '1 producto' : `${lineas.reduce((s, i) => s + i.qty, 0)} productos`}</b></span><strong><Cuenta n={total} pesos /></strong></div>
          <div className="cf-desliza" data-ritmo="soltar"><Deslizar texto={pago === 'tarjeta' ? `Desliza para pagar ${pesos(total)}` : 'Desliza para pedir'} alTerminar={pedir} /></div>
        </div>
      )}
    </Hoja>
  );
}
