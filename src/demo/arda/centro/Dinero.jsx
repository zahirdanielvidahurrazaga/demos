import { useRef, useState } from 'react';
import { DIAS, MESES, ahora, fechaDe, fechaLarga, isoDe, pesos } from '../datos';
import { Avance, Dato } from './Centro';
import CuadroVivo from './CuadroVivo';
import { MesNav } from './Noches';
import { dineroDe, mayus, vendida } from './cuentas';

// ─────────────────────────────────────────────────────────────────────────────
// EL DINERO DEL MES — lo vendido, lo cobrado y lo que falta; qué día entró; qué
// se vende más y por dónde reservan. Todo sale de `dineroDe` (cuentas.js).
// ─────────────────────────────────────────────────────────────────────────────

const UNIDAD = { cita: ['pareja', 'parejas'], privada: ['noche', 'noches'], mesas: ['cuenta', 'cuentas'] };

export default function Dinero({ e, alNoche }) {
  const [mes, setMes] = useState(() => { const d = new Date(ahora()); return { y: d.getFullYear(), m: d.getMonth() }; });
  const d = dineroDe(e, mes);
  const enSitio = d.origen.find((x) => x.k === 'web')?.n || 0;
  const topeP = Math.max(...d.paquetes.map((x) => x.v), 1); const topeO = Math.max(...d.origen.map((x) => x.n), 1);
  return (
    <>
      <MesNav mes={mes} alMover={setMes} />
      <section className="ct-resumen-mes">
        <div className="ct-datos tres">
          <Dato className="grande" n={pesos(d.vendido)}>vendido para las noches de {MESES[mes.m]}</Dato>
          <Dato n={pesos(d.cobrado)}>ya cobrado</Dato>
          <Dato n={pesos(d.falta)}>por cobrar en la puerta</Dato>
        </div>
        <Avance p={d.vendido ? d.cobrado / d.vendido : 0} />
      </section>

      <Grafica key={`${mes.y}${mes.m}`} dias={d.dias} total={d.entro} mes={mes} />

      <div className="ct-tercios">
        <section>
          <h2 className="ct-sub">Qué se vende</h2>
          <ul className="ct-barras">
            {d.paquetes.map((x) => <li key={x.id}><p><span>{x.nombre} <small>{x.n} {(UNIDAD[x.id] || ['persona', 'personas'])[x.n === 1 ? 0 : 1]}</small></span><b>{pesos(x.v)}</b></p><Avance p={x.v / topeP} /></li>)}
            {!d.paquetes.length && <li className="ct-vacio">Todavía no hay ventas de {MESES[mes.m]}.</li>}
          </ul>
        </section>
        <section>
          <h2 className="ct-sub">Por dónde reservan</h2>
          <ul className="ct-barras">
            {d.origen.map((x) => <li key={x.k}><p><span>{x.nombre}</span><b>{x.n}</b></p><Avance p={x.n / topeO} /></li>)}
          </ul>
          {d.reservas > 0 && <p className="ct-pista">{Math.round((enSitio / d.reservas) * 100)} de cada 100 reservaron sin que nadie les contestara un mensaje.</p>}
        </section>
        <section>
          <h2 className="ct-sub">Falta cobrar</h2>
          <ul className="ct-porcobrar">
            {d.noches.slice(0, 5).map(({ n, falta, deben, privada }) => (
              <li key={n.id}><button type="button" onClick={() => alNoche(n.id)}>
                <CuadroVivo obra={n.obra} tipo={n.tipo} p={vendida(e, n)} className="mini" />
                <span><b>{n.obra.nombre}</b><small>{mayus(fechaLarga(n.fecha))}, {privada ? 'terraza privada' : `${deben} ${deben === 1 ? 'reserva' : 'reservas'}`}</small></span>
                <b>{pesos(falta)}</b>
              </button></li>
            ))}
            {!d.noches.length && <li className="ct-vacio">Nadie debe nada de {MESES[mes.m]}.</li>}
          </ul>
        </section>
      </div>
    </>
  );
}

// eje con números redondos: 3 o 4 líneas
const escala = (pico) => {
  const paso = [250, 500, 1000, 2000, 2500, 5000, 10000, 20000, 25000, 50000, 100000].find((x) => pico / x <= 4) || 250000;
  const n = Math.max(2, Math.ceil(pico / paso));
  return Array.from({ length: n + 1 }, (_, i) => i * paso);
};

function Grafica({ dias, total, mes }) {
  const [i, setI] = useState(null);
  const [tabla, setTabla] = useState(false);
  const caja = useRef(null);
  const hoy = isoDe(ahora());
  const pico = Math.max(...dias.map((d) => d.v), 0);
  const marcas = escala(pico); const techo = marcas.at(-1);
  const iPico = pico ? dias.findIndex((d) => d.v === pico) : -1; const iHoy = dias.findIndex((d) => d.iso === hoy);
  const conRotulo = (k) => k === iPico || (k === iHoy && dias[k].v > 0 && Math.abs(iHoy - iPico) > 3);
  const ultimo = dias.findLastIndex((d) => !d.futuro);
  const poner = (k) => setI(k >= 0 && k <= ultimo ? k : null);
  const mover = (ev) => { const r = caja.current.getBoundingClientRect(); poner(Math.floor(((ev.clientX - r.left) / r.width) * dias.length)); };
  const tecla = (ev) => {
    const va = { ArrowRight: (i ?? -1) + 1, ArrowLeft: (i ?? ultimo + 1) - 1, Home: 0, End: ultimo }[ev.key];
    if (va === undefined) return;
    ev.preventDefault(); poner(Math.max(0, Math.min(ultimo, va)));
  };
  const titulo = (iso) => mayus(fechaLarga(iso));
  const con = dias.filter((d) => d.v > 0);

  return (
    <section className="ct-graf">
      <header>
        <div><h2 className="ct-sub">Lo que entró cada día</h2><p>{con.length ? `Entraron ${pesos(total)} en ${MESES[mes.m]}. Cuenta el día en que pagaron, aunque vengan otro mes.` : ultimo < 0 ? `En ${MESES[mes.m]} todavía no entra nada: lo ya cobrado de esas noches lo pagaron antes.` : `En ${MESES[mes.m]} no entró nada.`}</p></div>
        {con.length > 0 && <button type="button" className="tq2-link" onClick={() => setTabla(!tabla)}>{tabla ? 'Ver la gráfica' : 'Ver en tabla'}</button>}
      </header>
      {!con.length ? null : tabla ? (
        <div className="ct-tabla"><table><thead><tr><th>Día</th><th>Entró</th></tr></thead><tbody>{con.map((d) => <tr key={d.iso}><td>{titulo(d.iso)}</td><td>{pesos(d.v)}</td></tr>)}</tbody></table></div>
      ) : (
        <div className="ct-lienzo">
          {marcas.map((m) => <span key={m} className="linea" style={{ bottom: `${(m / techo) * 100}%` }}><small>{pesos(m)}</small></span>)}
          <div ref={caja} className="barras" role="group" tabIndex={0} aria-label="Lo que entró cada día. Usa las flechas para recorrerlo." onPointerMove={mover} onPointerDown={mover} onPointerLeave={() => setI(null)} onBlur={() => setI(null)} onKeyDown={tecla}>
            {dias.map((d, k) => (
              <span key={d.iso} className={`${k === i ? 'on' : ''} ${d.futuro ? 'futuro' : ''} ${d.iso === hoy ? 'hoy' : ''}`}>
                <i style={{ height: `${(d.v / techo) * 100}%`, '--k': k }} />
                {conRotulo(k) && i === null && <b style={{ bottom: `calc(${(d.v / techo) * 100}% + 6px)` }}>{pesos(d.v)}</b>}
                <small className={d.iso === hoy ? 'hoy' : (k === 0 || (k + 1) % 5 === 0) && (iHoy < 0 || Math.abs(k - iHoy) > 2) ? '' : 'no'}>{d.iso === hoy ? 'Hoy' : k + 1}</small>
              </span>
            ))}
          </div>
          {i !== null && (
            <p className="ct-globo" aria-live="polite" style={{ left: `clamp(80px, calc(var(--eje) + (100% - var(--eje)) * ${(i + 0.5) / dias.length}), calc(100% - 80px))`, bottom: `calc(${(dias[i].v / techo) * 100}% + 12px)` }}>
              <b>{pesos(dias[i].v)}</b><span>{DIAS[fechaDe(dias[i].iso).getDay()]} {i + 1}</span>
            </p>
          )}
        </div>
      )}
    </section>
  );
}
