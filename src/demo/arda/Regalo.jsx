import { useState } from 'react';
import { REGALOS, comprarRegalo, cuentaDe, pesos, useArda } from './datos';
import { Flama } from './marca';
import { Hoja } from './piezas';

// ─────────────────────────────────────────────────────────────────────────────
// REGALA UNA NOCHE — tarjeta de regalo que llega en un sobre lacrado igual
// que la invitación. Quien la recibe elige la noche que quiera con su código
// (se aplica en el pago). Vence en 6 meses (propuesta; confirmar con ellos).
// ─────────────────────────────────────────────────────────────────────────────

const MONTOS = [500, 1000, 1500];
const formato = (v) => v.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');

export default function Regalo({ alCerrar }) {
  const e = useArda();
  const c = cuentaDe(e);
  const [paso, setPaso] = useState(0);
  const [regalo, setRegalo] = useState('cita');
  const [monto, setMonto] = useState(1000);
  const [d, setD] = useState({ para: '', telefono: '', de: c?.nombre?.split(' ')[0] || '', mensaje: '', cuando: 'ahora' });
  const [tarjeta, setTarjeta] = useState('4242 4242 4242 4242');
  const [cobrando, setCobrando] = useState(false);
  const [error, setError] = useState('');
  const [hecho, setHecho] = useState(null);
  const elegido = REGALOS.find((g) => g.id === regalo);
  const total = elegido ? elegido.monto : monto;

  const pagar = () => {
    setCobrando(true); setError('');
    setTimeout(() => {
      setCobrando(false);
      if (tarjeta.replace(/\D/g, '').endsWith('0002')) { setError('El banco rechazó la tarjeta. Prueba con otra.'); return; }
      setHecho(comprarRegalo({ regalo: elegido ? regalo : null, monto, ...d }));
    }, 1400);
  };

  return (
    <Hoja titulo="Regala una noche" alCerrar={alCerrar} ancho={620}>
      {hecho ? (
        <div className="ar-regalo-listo">
          <div className="ar-regalo-sobre">
            <span className="ar-regalo-para">Para {hecho.para.split(' ')[0]}</span>
            <span className="ar-sello grande"><Flama alto={36} /></span>
            <p className="ar-regalo-msg">“{hecho.mensaje || 'Una noche para crear, sin prisas.'}”</p>
            <p className="ar-regalo-de">— {hecho.de}</p>
            <p className="ar-regalo-cod"><span>{hecho.nombre}</span><b>{hecho.codigo}</b></p>
          </div>
          <p>{d.cuando === 'ahora' ? `Así le llega por WhatsApp a ${hecho.para.split(' ')[0]} ahora mismo.` : `Le llega el día que elegiste.`} Rompe el sello, elige su noche y usa el código al pagar. Vence en 6 meses.</p>
          {c && <p className="ar-regalo-pts">Ganaste puntos por este regalo.</p>}
          <button type="button" className="ar-boton" onClick={alCerrar}>Listo</button>
        </div>
      ) : (
        <>
          {paso === 0 && (
            <section className="ar-regalo-paso">
              <h3 className="ar-hoja-t">¿Qué le <em>regalas</em>?</h3>
              <div className="ar-regalo-opciones">
                {REGALOS.map((g) => (
                  <button key={g.id} type="button" className={regalo === g.id ? 'on' : ''} onClick={() => setRegalo(g.id)}>
                    <b>{g.nombre}</b><span>{g.para}</span><em>{pesos(g.monto)}</em>
                  </button>
                ))}
                <div className={`ar-regalo-libre ${!elegido ? 'on' : ''}`}>
                  <b>Saldo libre</b><span>que elija lo que quiera</span>
                  <em>{MONTOS.map((m) => <button key={m} type="button" className={!elegido && monto === m ? 'on' : ''} onClick={() => { setRegalo(null); setMonto(m); }}>{pesos(m)}</button>)}</em>
                </div>
              </div>
              <button type="button" className="ar-boton" onClick={() => setPaso(1)}>Seguir · {pesos(total)}</button>
            </section>
          )}
          {paso === 1 && (
            <section className="ar-regalo-paso">
              <h3 className="ar-hoja-t">¿Para <em>quién</em>?</h3>
              <div className="ar-r-campos">
                <label><span>Su nombre</span><input value={d.para} onChange={(ev) => setD({ ...d, para: ev.target.value })} placeholder="Mariana" /></label>
                <label><span>Su WhatsApp</span><input value={d.telefono} inputMode="tel" onChange={(ev) => setD({ ...d, telefono: ev.target.value })} placeholder="222 123 4567" /></label>
                <label><span>De parte de</span><input value={d.de} onChange={(ev) => setD({ ...d, de: ev.target.value })} placeholder="Tu nombre" /></label>
              </div>
              <label className="ar-r-dedica"><span>Tu mensaje <i>(va escrito a mano en el sobre)</i></span>
                <input value={d.mensaje} maxLength={90} onChange={(ev) => setD({ ...d, mensaje: ev.target.value })} placeholder="Feliz cumpleaños, ahora sí vas a pintar" />
              </label>
              <p className="ar-r-sub">¿Cuándo le llega?</p>
              <div className="ar-r-filtro">
                {[['ahora', 'Ahora'], ['cumple', 'El día de su cumpleaños'], ['navidad', 'El 24 de diciembre']].map(([k, t]) => (
                  <button key={k} type="button" className={d.cuando === k ? 'on' : ''} onClick={() => setD({ ...d, cuando: k })}>{t}</button>
                ))}
              </div>
              <button type="button" className="ar-r-llenar" onClick={() => setD({ para: 'Mariana Rivera', telefono: '222 334 9087', de: d.de || 'Andrea', mensaje: 'Feliz cumpleaños, amiga. Te debía esta noche.', cuando: 'ahora' })}>Llenar con datos de prueba</button>
              <div className="ar-hoja-pie">
                <button type="button" className="ar-boton fino" onClick={() => setPaso(0)}>Atrás</button>
                <button type="button" className="ar-boton" disabled={d.para.trim().length < 2 || d.de.trim().length < 2} onClick={() => setPaso(2)}>Ir a pagar</button>
              </div>
            </section>
          )}
          {paso === 2 && (
            <section className="ar-regalo-paso">
              <h3 className="ar-hoja-t">{elegido ? elegido.nombre : `Saldo de ${pesos(monto)}`} <em>para {d.para.split(' ')[0]}</em></h3>
              <label className="ar-r-tarjeta">
                <span>Tarjeta de prueba</span>
                <input value={tarjeta} onChange={(ev) => setTarjeta(formato(ev.target.value))} inputMode="numeric" autoComplete="off" name="tarjeta-prueba" />
                <small>4242… aprueba · …0002 se rechaza. No se mueve dinero.</small>
              </label>
              {error && <p className="ar-r-error">{error}</p>}
              <div className="ar-hoja-pie">
                <button type="button" className="ar-boton fino" onClick={() => setPaso(1)}>Atrás</button>
                <button type="button" className="ar-boton" disabled={cobrando} onClick={pagar}>{cobrando ? 'Cobrando…' : `Pagar ${pesos(total)}`}</button>
              </div>
            </section>
          )}
        </>
      )}
    </Hoja>
  );
}
