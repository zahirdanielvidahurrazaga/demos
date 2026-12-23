import { useEffect, useRef, useState } from 'react';
import { EXTRA_NEON, PAQUETES, cuentaDeMesa, enPalabras, libres, liquidar, pagarCuenta, pesos, precioDe, reservaPorId, venderEnPuerta } from '../datos';
import { Contador, Hoja } from './Centro';
import { COMO, acomodo, debe, gentes, incluyeDe, mayus, mesaDe, suma } from './cuentas';

// ─────────────────────────────────────────────────────────────────────────────
// COBRAR EN LA PUERTA — la misma pasarela de la taquilla, del lado de quien
// recibe: cómo paga, con cuánto y su cambio. Sin `id` es alguien que llegó sin
// reserva: se le vende el lugar, paga completo y entra. Con `mesa` se cobra lo que
// pidieron desde la app y prefirieron pagar en persona.
// ─────────────────────────────────────────────────────────────────────────────

const FORMAS = [
  ['tarjeta', 'Con la terminal: crédito o débito'],
  ['efectivo', 'Te decimos cuánto regresarle'],
  ['transferencia', 'Revisa en el banco que ya cayó'],
];
// billetes con los que se suele pagar esa cuenta
const billetes = (monto) => [...new Set([50, 100, 200, 500, 1000].map((b) => Math.ceil(monto / b) * b))].filter((x) => x > monto).slice(0, 3);

export default function Cobro({ e, n, id, mesa, alCerrar }) {
  const r = id ? reservaPorId(e, id) : null; const pidio = mesa ? cuentaDeMesa(e, id) : [];
  const paqs = Object.values(PAQUETES).filter((p) => p.para.includes(n.tipo));
  const quedan = libres(e, n);
  const [paquete, setPaquete] = useState(paqs[0].id);
  const [personas, setPersonas] = useState(Math.min(2, quedan));
  const [nombre, setNombre] = useState('');
  const [como, setComo] = useState('tarjeta');
  const [con, setCon] = useState('');
  const [cobrando, setCobrando] = useState(false);
  const [recibo, setRecibo] = useState(null);
  const reloj = useRef(0);
  useEffect(() => () => clearTimeout(reloj.current), []);

  const gente = PAQUETES[paquete].fijo || personas;
  const monto = mesa ? suma(pidio, (p) => p.total) : r ? debe(r) : precioDe(paquete, n.tipo, gente);
  const paga = Number(con) || 0;
  const falta = como === 'efectivo' && con !== '' && paga < monto;
  const listo = r ? monto > 0 : nombre.trim().length > 1 && gente <= quedan;

  const cobrar = () => {
    setCobrando(true);
    reloj.current = setTimeout(() => {
      const quien = r ? r.nombre : nombre.trim();
      const nueva = mesa ? (pagarCuenta(r.id, 0, como), r.id) : r ? (liquidar(r.id, como), r.id) : venderEnPuerta({ nocheId: n.id, paquete, personas: gente, nombre: quien, como });
      setCobrando(false);
      setRecibo(nueva ? { id: nueva, quien, monto, como, cambio: como === 'efectivo' && paga > monto ? paga - monto : 0 } : { mal: 'Esos lugares se acaban de ocupar.' });
    }, como === 'tarjeta' ? 2100 : 700);
  };

  if (recibo) {
    const x = recibo.id && reservaPorId(e, recibo.id);
    return (
      <Hoja titulo={recibo.mal ? 'No se cobró' : 'Cobrado'} alCerrar={alCerrar} pie={<button type="button" className="tq2-cta" onClick={alCerrar}>Listo</button>}>
        {recibo.mal ? <p className="tq2-aviso">{recibo.mal}</p> : (
          <>
            <p className="ct-total">{pesos(recibo.monto)}</p>
            <div className="tq2-resumen">
              <p><span>De</span><b>{recibo.quien}</b></p>
              <p><span>Forma de pago</span><b>{COMO[recibo.como]}</b></p>
              {x && !r && <p><span>Le toca</span><b>{mesaDe(n, acomodo(e, n), x)}</b></p>}
              {recibo.cambio > 0 && <p className="fuerte"><span>Regrésale</span><b>{pesos(recibo.cambio)}</b></p>}
            </div>
          </>
        )}
      </Hoja>
    );
  }

  return (
    <Hoja titulo={mesa ? 'Cobrar la mesa' : r ? 'Cobrar' : 'Llegó sin reserva'} alCerrar={alCerrar} pie={(
      <>
        <span className="tq2-pie-monto"><small>Total</small><b>{pesos(monto)}</b></span>
        <button type="button" className={`tq2-cta ${cobrando ? 'cobrando' : ''}`} disabled={!listo || falta || cobrando} onClick={cobrar}>
          {cobrando ? (como === 'tarjeta' ? 'Esperando la terminal…' : 'Guardando…') : r ? 'Cobrar' : quedan && nombre.trim().length < 2 ? 'Falta el nombre' : 'Cobrar y pasar'}
        </button>
      </>
    )}>
      {r ? (
        <div className="tq2-resumen ct-a-quien">
          <p className="nombre">{r.nombre}</p>
          {mesa ? pidio.flatMap((p) => p.cosas.filter((c) => c.total > 0).map((c) => <p key={p.id + c.id}><span>{mayus(enPalabras([c]))}</span><b>{pesos(c.total)}</b></p>)) : <><p><span>{gentes(r.personas)}, {PAQUETES[r.paquete].nombre}</span><b>{pesos(r.total)}</b></p>
          <p><span>Ya había pagado</span><b>{pesos(r.pagado)}</b></p></>}
        </div>
      ) : (
        <>
          <p className="tq2-nota primera">{quedan ? `Quedan ${quedan} lugares para esta noche.` : 'Esta noche ya no queda ningún lugar.'}</p>
          <label className="tq2-campo ancho"><input value={nombre} onChange={(ev) => setNombre(ev.target.value)} placeholder=" " autoComplete="off" /><span>¿A nombre de quién?</span></label>
          <p className="tq2-et">Paquete</p>
          <div className="tq2-opciones ct-opciones" role="radiogroup" aria-label="Paquete">
            {paqs.map((p) => (
              <button key={p.id} type="button" role="radio" aria-checked={paquete === p.id} className={paquete === p.id ? 'on' : ''} onClick={() => setPaquete(p.id)}>
                <span className="n"><b>{p.nombre}</b><small>{incluyeDe(p)}</small></span>
                <span className="p"><b>{pesos(p.precio + (n.tipo === 'neon' ? EXTRA_NEON * (p.fijo || 1) : 0))}</b><small>por {p.por}</small></span>
              </button>
            ))}
          </div>
          {!PAQUETES[paquete].fijo && (
            <div className="tq2-caja tq2-personas"><span><b>¿Cuántos son?</b></span>
              <Contador que="personas" valor={personas} min={personas <= 1} max={personas >= quedan} alMenos={() => setPersonas(personas - 1)} alMas={() => setPersonas(personas + 1)} />
            </div>
          )}
        </>
      )}
      <p className="tq2-et">¿Cómo paga?</p>
      <div className="tq2-opciones ct-opciones" role="radiogroup" aria-label="Forma de pago">
        {FORMAS.map(([k, nota]) => (
          <button key={k} type="button" role="radio" aria-checked={como === k} className={como === k ? 'on' : ''} disabled={cobrando} onClick={() => setComo(k)}>
            <span className="n"><b>{COMO[k]}</b><small>{nota}</small></span>
          </button>
        ))}
      </div>
      {como === 'efectivo' && (
        <div className="ct-efectivo">
          <div className="tq-chips">
            <button type="button" className={con === String(monto) ? 'on' : ''} onClick={() => setCon(String(monto))}>Exacto</button>
            {billetes(monto).map((b) => <button key={b} type="button" className={con === String(b) ? 'on' : ''} onClick={() => setCon(String(b))}>{pesos(b)}</button>)}
          </div>
          <label className="tq2-campo ancho"><input value={con} inputMode="numeric" onChange={(ev) => setCon(ev.target.value.replace(/\D/g, '').slice(0, 6))} placeholder=" " autoComplete="off" /><span>¿Con cuánto paga?</span></label>
          {con !== '' && <p className={falta ? 'tq2-aviso' : 'ct-cambio'}>{falta ? `Faltan ${pesos(monto - paga)}.` : <><span>Regrésale</span><b>{pesos(paga - monto)}</b></>}</p>}
        </div>
      )}
    </Hoja>
  );
}
