import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { CARTA, cuentaDeMesa, cuponesDe, enPalabras, pagarCuenta, pedir, pesos, soltarCandado, tomarCandado } from '../datos';
import { acomodo, mayus, mesaDe } from '../centro/cuentas';
import { tuMesa, useApp, useCerrar } from './contexto';
import { isla, toque } from './nativo';
import { Pagar, Paso, Segmento } from './partes';

// ── PEDIR A LA MESA: cae en Anfitrión → Cocina con el número de mesa ────────
const GRUPOS = [['barra', 'Para tomar'], ['cocina', 'Para comer'], ['taller', 'Para tu obra']];
export function Pedir() {
  const { e, c, f } = useApp(); const cerrar = useCerrar(); const { r, n } = f;
  const [van, setVan] = useState({});
  const cupones = cuponesDe(c); const de = (x) => x.canje && cupones.find((y) => y.nombre === x.canje);
  const pon = (id, k) => setVan((v) => ({ ...v, [id]: k }));
  const elegidas = CARTA.filter((x) => van[x.id]);
  const total = elegidas.reduce((s, x) => s + x.precio * (van[x.id] - (de(x) ? 1 : 0)), 0);
  const mesa = mesaDe(n, acomodo(e, n), r);
  const mandar = () => {
    pedir(r.id, elegidas.map((x) => ({ id: x.id, n: van[x.id], cupon: de(x)?.codigo }))); toque(24);
    isla({ k: 'listo', t: elegidas[0].de === 'cocina' ? 'Ya está en la cocina' : elegidas[0].de === 'taller' ? 'Ya avisamos' : 'Ya está en la barra', s: `Va a ${tuMesa(mesa)}` }, 2400); cerrar();
  };
  return (
    <div className="ap-pedir">
      {GRUPOS.map(([k, t]) => (
        <section key={k} className={k}>
          <h3>{t}{k === 'taller' && <small>Sin costo</small>}</h3>
          <ul>
            {CARTA.filter((x) => x.de === k).map((x) => {
              const n2 = van[x.id] || 0;
              if (k === 'taller') return <li key={x.id}><button type="button" className={`ap-chip ${n2 ? 'on' : ''}`} aria-pressed={!!n2} onClick={() => { toque(); pon(x.id, n2 ? 0 : 1); }}>{n2 ? <Check size={15} strokeWidth={2.6} /> : <Plus size={15} strokeWidth={2.2} />}{x.nombre}</button></li>;
              return (
                <li key={x.id} className="fila">
                  <span className="tx"><b>{x.nombre}</b><small>{de(x) ? 'Una va con tus puntos' : [x.nota, pesos(x.precio)].filter(Boolean).join(', ')}</small></span>
                  {n2 ? <Paso v={n2} max={12} dice={x.nombre} alCambiar={(v) => pon(x.id, v)} /> : <button type="button" className="ap-mas" aria-label={`Agregar ${x.nombre}`} onClick={() => { toque(); pon(x.id, 1); }}><Plus size={19} /></button>}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <div className="ap-hoja-pie"><button type="button" className="ap-boton" disabled={!elegidas.length} onClick={mandar}>{!elegidas.length ? 'Escoge algo' : total ? `Pedir, ${pesos(total)} a tu cuenta` : 'Pedir'}</button></div>
    </div>
  );
}

// ── LA CUENTA: con propina y entre cuántos ──────────────────────────────────
export function Cuenta() {
  const { e, f, cartera } = useApp(); const cerrar = useCerrar(); const { r } = f;
  const [prop, setProp] = useState('15'); const [entre, setEntre] = useState(1); const [fase, setFase] = useState('');
  const abiertos = cuentaDeMesa(e, r.id); const consumo = abiertos.reduce((s, p) => s + p.total, 0);
  const [visto] = useState({ consumo, cosas: abiertos.flatMap((p) => p.cosas).filter((x) => x.total > 0) }); // al pagar no se vacía la hoja
  const propina = Math.round(visto.consumo * Number(prop) / 100); const total = visto.consumo + propina;
  const pagar = () => {
    if (fase || !tomarCandado()) return; setFase('paga'); toque(20); isla({ k: 'cara' });
    setTimeout(() => {
      const ok = pagarCuenta(r.id, propina); soltarCandado(); toque(36);
      isla(ok ? { k: 'listo', t: 'Cuenta pagada', s: `${pesos(ok)} con ${cartera}` } : { k: 'mal', t: 'Ya estaba pagada', s: 'No se cobró nada' }, 2600); cerrar();
    }, 1200);
  };
  return (
    <div className="ap-cuenta">
      <ul>{visto.cosas.map((x, i) => <li key={i}><span>{mayus(enPalabras([x]))}</span><b>{pesos(x.total)}</b></li>)}</ul>
      <p className="ap-et">Propina</p>
      <Segmento etiqueta="Propina" opciones={[['0', 'Sin'], ['10', '10%'], ['15', '15%'], ['20', '20%']]} valor={prop} alCambiar={setProp} />
      <div className="ap-entre"><span>Entre cuántos</span><Paso v={entre} min={1} max={Math.max(2, r.personas)} dice="personas" alCambiar={setEntre} /></div>
      <p className="ap-total"><span>Total</span><b>{pesos(total)}</b>{entre > 1 && <small>{pesos(Math.ceil(total / entre))} cada quien</small>}</p>
      <div className="ap-hoja-pie"><Pagar ocupado={!!fase} onClick={pagar} /><p className="ap-nota">Pago de prueba</p></div>
    </div>
  );
}
