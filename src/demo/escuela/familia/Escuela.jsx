import { useEffect, useRef, useState } from 'react';
import { CAMPOS, MESES, MES_ACTUAL, PERIODOS, adeudo, claveMes, cuotaDe, deClave, editarAlumno, evaluacion, fechaCorta, folioRecibo, nombreMes, pagar, pagoDe, peso, promedio, proximos } from '../datos';
import { Interruptor } from '../comun';
import { Sube } from './piezas';

// Pago de prueba: no sale a ningún lado
function Pagar({ e, hijos, alCerrar }) {
  const debe = hijos.flatMap((h) => adeudo(e, h).map((x) => ({ ...x, h }))); const [lista] = useState(debe); const total = lista.reduce((s, x) => s + x.monto, 0);
  const [forma, setForma] = useState('Tarjeta'); const [paso, setPaso] = useState('escoge'); const reloj = useRef(0); useEffect(() => () => clearTimeout(reloj.current), []);
  const va = () => { setPaso('va'); reloj.current = setTimeout(() => { lista.forEach((x) => pagar(x.h.id, x.mes, forma)); setPaso('listo'); }, 1500); };
  if (paso === 'listo') return <Sube titulo="Pagado" alCerrar={alCerrar}>{(cerrar) => <><p className="cc-fa-total">{peso(total)}</p><ul className="cc-fa-avisos">{lista.map((x) => <li key={x.h.id + claveMes(x.mes)}><p><b>{x.h.nombre}, {nombreMes(x.mes, true).toLowerCase()}</b><span>Recibo {folioRecibo(x.h, x.mes)}</span></p></li>)}</ul><button type="button" className="cc-boton verde ancho" onClick={cerrar}>Listo</button></>}</Sube>;
  return (
    <Sube titulo="Colegiatura" alCerrar={alCerrar}>
      <ul className="cc-fa-cuenta">{lista.map((x) => <li key={x.h.id + claveMes(x.mes)}><span>{x.h.nombre}, {nombreMes(x.mes, true).toLowerCase()}</span><b>{peso(x.monto)}</b></li>)}<li className="total"><span>Total</span><b>{peso(total)}</b></li></ul>
      <div className="cc-opciones" role="group" aria-label="Forma de pago">{['Tarjeta', 'Transferencia'].map((x) => <button key={x} type="button" aria-pressed={forma === x} onClick={() => setForma(x)}>{x}</button>)}</div>
      {forma === 'Tarjeta' ? <p className="cc-fa-tarjeta"><b className="cc-mono">4242 4242 4242 4242</b><span>Tarjeta de prueba, vence 12/29</span></p> : <p className="cc-fa-tarjeta"><b className="cc-mono">0000 0000 0000 0000 00</b><span>CLABE de ejemplo a nombre de {hijos[0].apellidos}. Se reconoce sola.</span></p>}
      <button type="button" className="cc-boton ancho" disabled={paso === 'va'} onClick={va}>{paso === 'va' ? 'Procesando…' : `Pagar ${peso(total)}`}</button>
      <p className="cc-fa-nota">Es una demo: no se cobra nada.</p>
    </Sube>
  );
}

export default function Escuela({ e, a, g, hijos }) {
  const [paga, setPaga] = useState(false); const kinder = g.nivel === 'kinder'; const enviada = e.avisos.some((x) => x.boleta === `${g.id}.1`); const [p, setP] = useState(enviada ? 1 : 0);
  const debe = adeudo(e, a); const todos = hijos.reduce((s, h) => s + adeudo(e, h).reduce((t, x) => t + x.monto, 0), 0); const nivel = cuotaDe(e, a);
  return (
    <>
      <section className="cc-fa-boleta">
        <div className="cc-fa-per" role="group" aria-label="Periodo">{PERIODOS.map((x, i) => <button key={x} type="button" aria-pressed={p === i} disabled={i > (enviada ? 1 : 0)} onClick={() => setP(i)}>{['Noviembre', 'Marzo', 'Julio'][i]}</button>)}</div>
        {kinder ? <><h1>Lo que ya puede hacer</h1><ul className="cc-fa-notas">{CAMPOS.map((c) => <li key={c.id}><b>{c.nombre}</b><p>{evaluacion(e, a, c.id, p) || 'Su maestra todavía lo está escribiendo.'}</p></li>)}</ul></>
          : <><h1 className="num">{promedio(e, a, p).toFixed(1)}<small>Promedio de {a.nombre}</small></h1><ul className="cc-fa-califas">{CAMPOS.map((c) => { const v = Number(evaluacion(e, a, c.id, p)) || 0; return <li key={c.id}><span>{c.nombre}</span><b>{v || '–'}</b><i>{Array.from({ length: 10 }, (_, k) => <u key={k} className={k < v ? 'si' : ''} />)}</i></li>; })}</ul></>}
      </section>
      <div className="cc-fa-lista">
        <section>
          <h2>Colegiatura</h2>
          <ol className="cc-fa-meses">{MESES.map((x) => { const y = pagoDe(e, a, x); return <li key={claveMes(x)} className={y ? 'ya' : x === MES_ACTUAL ? 'toca' : 'debe'}><b>{nombreMes(x)}</b><span>{y ? 'Pagado' : 'Falta'}</span></li>; })}</ol>
          {todos > 0 ? <button type="button" className="cc-boton ancho" onClick={() => setPaga(true)}>{hijos.filter((h) => adeudo(e, h).length).length > 1 ? 'Pagar lo de los dos: ' : 'Pagar '}{peso(todos)}</button> : <p className="cc-fa-nota">Estás al corriente. Gracias.</p>}
          <p className="cc-fa-nota">{debe.length ? `${a.nombre}: ${peso(nivel)} al mes${hijos[0].id === a.id ? ', ya con el descuento de hermanos' : ''}.` : ''}</p>
        </section>
        <section><h2>Permisos</h2><Interruptor prendido={a.fotos !== false} alCambiar={(x) => editarAlumno(a.id, { fotos: x })} nota="Su maestra lo ve al momento.">{a.nombre} puede salir en fotos de la escuela</Interruptor></section>
        <section><h2>Calendario</h2><ul className="cc-fa-cal">{proximos(6).map((x) => <li key={x.f}><b>{fechaCorta(deClave(x.f))}</b><span>{x.t}</span></li>)}</ul></section>
      </div>
      {paga && <Pagar e={e} hijos={hijos} alCerrar={() => setPaga(false)} />}
    </>
  );
}
