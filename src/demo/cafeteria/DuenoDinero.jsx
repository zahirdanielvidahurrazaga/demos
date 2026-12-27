import { useId, useState } from 'react';
import { motion } from 'framer-motion';
import { DIA, INSUMOS, dinero, dinero2, fechaCorta, horaDe, inicioDia, sucursalDe } from './datos';
import { PROVEEDORES, cantidadDe, compararBarras, equilibrio, pagarCompra, preciosInsumos, proximaEntrega } from './operacion';
import { avisar } from './comun';
import { Panel, Vacio } from './MarcoStaff';
import { Barras, Linea } from './Graficas';
import Envase from './Envase';
import './piezas.css';

// Las vistas de Dinero y Proveedores con forma propia: de cada $100 en un vaso, lo que se
// debe por día de vencimiento y la ficha de cada proveedor.

const cuando = (t) => (t < inicioDia(0) ? fechaCorta(t) : horaDe(t));
const Mayus = (s) => s.replace(/^./, (c) => c.toUpperCase());

// ── el vaso: de cada $100 que entran, en qué se van ─────────────────────────
// Los costos van en UN tono (café, de oscuro a claro) y lo que queda en mostaza. El orden es
// fijo: el color es del concepto, no de su lugar.
const TONO = { insumos: '#3F2A1E', nomina: '#64442F', renta: '#87603F', luz: '#A67F58', red: '#C09E78', variables: '#D6BC9B', merma: '#E8D8BF', queda: '#EDB23B' };
// que los enteros sumen 100 (se reparte lo que sobra al que más decimales tenía)
function deCien(vs) {
  const t = vs.reduce((a, b) => a + b, 0) || 1; const x = vs.map((v) => (v / t) * 100); const n = x.map(Math.floor); let falta = 100 - n.reduce((a, b) => a + b, 0);
  x.map((v, i) => [v - n[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (falta > 0) { n[i] += 1; falta -= 1; } });
  return n;
}

export function VasoDinero({ f }) {
  const id = useId().replace(/:/g, ''); const chico = window.innerWidth < 620;
  const pierde = f.utilidad < 0; const total = Math.max(f.ingresos, f.egresos, 1);
  const costos = [{ id: 'insumos', nombre: 'Insumos', v: f.insumos }, ...['nomina', 'renta', 'luz', 'red'].map((k) => f.fijos.find((x) => x.id === k)).filter(Boolean).map((x) => ({ id: x.id, nombre: x.nombre, v: x.monto })), { id: 'variables', nombre: 'Gastos variables', v: f.variables }, { id: 'merma', nombre: 'Mermas', v: f.merma }].filter((c) => c.v > 0); // lo que hoy va en cero no se dibuja
  const capas = [...costos, ...(pierde ? [] : [{ id: 'queda', nombre: 'Te queda', v: f.utilidad }])]; // de abajo hacia arriba
  if (!capas.length) return <Vacio>Todavía no hay movimientos.</Vacio>;
  const cien = deCien(capas.map((c) => c.v)); const N = capas.length;
  // medidas en pixeles de verdad: así las líneas caen justo en su renglón
  const V = chico ? 92 : 148; const C = chico ? 26 : 56; const R = chico ? 58 : 50; const H = N * R; const T = 26; const B = 18; const alto = H - T - B; const mete = V * 0.075;
  const xIzq = (y) => 4 + mete * ((y - T) / alto); const xDer = (y) => V - 4 - mete * ((y - T) / alto);
  const pila = capas.reduce((L, c, i) => { const h = (c.v / total) * alto; const base = i ? L[i - 1].y : T + alto; return [...L, { ...c, cien: cien[i], h, y: base - h, m: base - h / 2, r: H - (i + 0.5) * R }]; }, []);
  const yEntro = T + alto * (1 - f.ingresos / total);
  const vaso = `M${xIzq(T)},${T}L${xIzq(T + alto)},${T + alto}Q${xIzq(T + alto) + 1},${H - 3} ${xIzq(T + alto) + 12},${H - 3}H${xDer(T + alto) - 12}Q${xDer(T + alto) - 1},${H - 3} ${xDer(T + alto)},${T + alto}L${xDer(T)},${T}`;
  return (
    <div className="bz-vaso" style={{ '--alto': `${H}px`, '--fila': `${R}px`, '--v': `${V + C}px` }}>
      <svg width={V + C} height={H} viewBox={`0 0 ${V + C} ${H}`} role="img" aria-label={`De cada 100 pesos que entran: ${pila.map((c) => `${c.cien} ${c.nombre.toLowerCase()}`).join(', ')}`}>
        <defs><clipPath id={id}><path d={`M${xIzq(T)},${T}L${xIzq(T + alto)},${T + alto}H${xDer(T + alto)}L${xDer(T)},${T}Z`} /></clipPath></defs>
        <path d={`M${V * 0.62},${T + 30}L${V * 0.76},2`} stroke="#E8672C" strokeWidth={chico ? 5 : 7} strokeLinecap="round" />
        <path d={`M${xIzq(T)},${T}L${xIzq(T + alto)},${T + alto}H${xDer(T + alto)}L${xDer(T)},${T}Z`} fill="#FFFDF6" />
        <g clipPath={`url(#${id})`}>
          {pila.map((c, i) => c.h > 0.4 && <motion.rect key={c.id} x="0" width={V} fill={TONO[c.id]} initial={{ y: T + alto, height: 0 }} animate={{ y: c.y, height: Math.max(0, c.h - (i < N - 1 ? 2 : 0)) }} transition={{ duration: 0.7, delay: i * 0.06, ease: [0.2, 0.8, 0.2, 1] }} />)}
        </g>
        {pierde && <line x1="2" x2={V - 2} y1={yEntro} y2={yEntro} stroke="#E8672C" strokeWidth="3" strokeDasharray="7 5" />}
        <path d={vaso} fill="none" stroke="#151413" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        {pila.map((c) => c.v > 0 && <motion.path key={c.id} d={`M${xDer(c.m) + 3},${c.m}H${V + C * 0.24}L${V + C * 0.72},${c.r}H${V + C}`} fill="none" stroke="#A89C85" strokeWidth="1.5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} />)}
      </svg>
      <ol>
        {[...pila].reverse().map((c) => (
          <li key={c.id} className={c.id === 'queda' ? 'queda' : ''}><i style={{ background: TONO[c.id] }} /><div><b>{c.nombre}</b><em>{c.v > 0 && c.cien < 1 ? 'Menos de $1' : `$${c.cien}`} de cada $100</em></div><strong>{dinero(c.v)}</strong></li>
        ))}
      </ol>
      {pierde && <p className="bs-nota">La raya naranja es lo que entró: salieron {dinero(-f.utilidad)} de más.</p>}
    </div>
  );
}

// ── con cuánto se paga el día ───────────────────────────────────────────────
export function Equilibrio({ e, suc }) {
  const q = equilibrio(e, suc); const tope = Math.max(q.normal, q.tickets, q.hoy) * 1.08; const p = (n) => `${(n / tope) * 100}%`; const falta = q.tickets - q.hoy;
  return (
    <Panel titulo="Con cuántos tickets se paga el día" nota="Renta, sueldos, servicios y cafés del club, menos lo que ya dejan las membresías.">
      {q.tickets > 0 ? (
        <div className="bz-equi">
          <p><b>{q.tickets.toLocaleString('es-MX')}</b><span>{falta > 0 ? `Hoy llevas ${q.hoy.toLocaleString('es-MX')}: faltan ${falta.toLocaleString('es-MX')}` : `Hoy llevas ${q.hoy.toLocaleString('es-MX')}: el día ya está pagado`}</span></p>
          <div className="bz-equi-via"><i style={{ width: p(Math.min(q.hoy, tope)) }} /><u style={{ left: p(q.tickets) }} /></div>
          <div className="bz-equi-pie"><span>De ahí en adelante, cada ticket deja {dinero(q.deja)}</span><span>Un día normal: {q.normal.toLocaleString('es-MX')}</span></div>
        </div>
      ) : <p className="bs-nota">Las membresías ya pagan lo fijo del mes: cada ticket deja {dinero(q.deja)} limpios.</p>}
    </Panel>
  );
}

export function DeDondeEntra({ e, f, per, suc }) {
  const xs = suc ? [{ n: 'Ventas', v: f.v.ventas }] : compararBarras(e, per).sort((a, b) => b.ventas - a.ventas).map((s) => ({ n: s.nombre, v: s.ventas }));
  return <Panel titulo="De dónde entra" nota={suc ? undefined : 'Ventas de cada barra y membresías de las cuatro.'}><Barras xs={[...xs, { n: 'Membresías', v: f.club }].map((x) => ({ ...x, t: dinero(x.v) }))} /></Panel>;
}

// ── por pagar: por el día en que vence ──────────────────────────────────────
const deQue = (c) => c.items.map((i) => INSUMOS[i.ins].nombre.split(' (')[0].toLowerCase()).join(', ');
export function PorPagar({ xs }) {
  const hoy = inicioDia(0); const dias = [...new Set(xs.map((c) => c.vence))].sort((a, b) => a - b); const suma = (L) => L.reduce((n, c) => n + c.total, 0);
  const nombreDia = (t) => { const d = Math.round((t - hoy) / DIA); return d < 0 ? `Venció hace ${-d} ${d === -1 ? 'día' : 'días'}` : d === 0 ? 'Hoy' : d === 1 ? 'Mañana' : Mayus(new Date(t).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })); };
  const deQuien = PROVEEDORES.map((p) => { const L = xs.filter((c) => c.prov === p.id); return { p, L, total: suma(L), vence: Math.min(...L.map((c) => c.vence)) }; }).filter((x) => x.L.length).sort((a, b) => b.total - a.total);
  const semana = suma(xs.filter((c) => c.vence < hoy + 7 * DIA));
  if (!xs.length) return <Panel><Vacio>No debes nada.</Vacio></Panel>;
  return (
    <div className="be-dos">
      <Panel titulo={`Debes ${dinero(suma(xs))}`} nota={semana ? `${dinero(semana)} vencen en los próximos 7 días.` : 'Nada vence en los próximos 7 días.'}>
        {dias.map((t) => { const L = xs.filter((c) => c.vence === t); const d = Math.round((t - hoy) / DIA); return (
          <section key={t} className={`bz-vence ${d <= 1 ? 'ya' : ''}`}>
            <header><h3>{nombreDia(t)}</h3><strong>{dinero(suma(L))}</strong></header>
            {L.map((c) => <div key={c.id} className="be-fila"><div><b>{PROVEEDORES.find((p) => p.id === c.prov).nombre}</b><em>{Mayus(deQue(c))}. {c.folio}, {sucursalDe(c.suc).nombre}{c.estado === 'pedida' ? ', viene en camino' : ''}</em></div>{L.length > 1 && <strong>{dinero(c.total)}</strong>}<button type="button" className="be-b" onClick={() => { pagarCompra(c.id); avisar('Marcada como pagada'); }}>Ya la pagué</button></div>)}
          </section>
        ); })}
      </Panel>
      <Panel titulo="A quién le debes">
        <div>{deQuien.map(({ p, L, total, vence }) => <div key={p.id} className="be-fila"><Envase ins={p.ins[0]} size={34} /><div><b>{p.nombre}</b><em>{L.length} {L.length === 1 ? 'compra' : 'compras'}, {vence < hoy ? 'ya venció una' : `la primera vence ${vence === hoy ? 'hoy' : `el ${fechaCorta(vence)}`}`}</em></div><strong>{dinero(total)}</strong></div>)}</div>
      </Panel>
    </div>
  );
}

// ── compras y proveedores ───────────────────────────────────────────────────
const estadoCompra = (c) => (c.estado === 'pedida' ? ['camino', 'En camino'] : c.pagada ? ['pagada', 'Pagada'] : ['debe', 'Por pagar']);
export function ComprasDueno({ xs, suc }) {
  const [tope, setTope] = useState(15);
  return (
    <Panel><div className="be-tabla-env"><table className="be-tabla tarjetas bz-compras"><thead><tr><th>Folio</th><th>Qué</th><th>Proveedor</th>{!suc && <th>Barra</th>}<th>Estado</th><th className="n">Total</th></tr></thead>
      <tbody>{xs.slice(0, tope).map((c) => { const [k, n] = estadoCompra(c); return (
        <tr key={c.id}><td className="folio"><b>{c.folio}</b><em>{cuando(c.t)}</em></td>
          <td className="todo"><div className="bz-que"><Envase ins={c.items[0].ins} size={30} /><span>{Mayus(c.items.map((i) => `${cantidadDe(i.ins, i.cant)} de ${INSUMOS[i.ins].nombre.split(' (')[0].toLowerCase()}`).join(', '))}</span></div></td>
          <td className="prov">{PROVEEDORES.find((p) => p.id === c.prov).nombre}</td>{!suc && <td>{sucursalDe(c.suc).nombre}</td>}
          <td className="estado"><span className={`bz-pildora ${k}`}>{n}</span></td><td className="n total"><b>{dinero(c.total)}</b></td></tr>
      ); })}</tbody></table></div>{xs.length > tope && <button type="button" className="be-b" onClick={() => setTope((n) => n + 30)}>Ver más</button>}</Panel>
  );
}

export function Proveedores({ e, compras }) {
  const precios = preciosInsumos(e);
  return (
    <div className="bz-provs">
      {PROVEEDORES.map((p) => {
        const mias = compras.filter((c) => c.prov === p.id); const debe = mias.filter((c) => !c.pagada).sort((a, b) => a.vence - b.vence); const total = debe.reduce((n, c) => n + c.total, 0);
        const sube = precios.filter((x) => p.ins.includes(x.ins))[0]; const ult = mias[0];
        return (
          <article key={p.id}>
            <header><div className="bz-prov-envases">{p.ins.slice(0, 3).map((i) => <Envase key={i} ins={i} size={38} />)}</div><div><h2>{p.nombre}</h2><p>{p.contacto}, {p.tel}</p></div></header>
            <p className="bz-prov-que">{Mayus(p.ins.map((i) => INSUMOS[i].nombre.split(' (')[0].toLowerCase()).join(', '))}</p>
            <dl>
              <div><dt>Próxima entrega</dt><dd>{Mayus(proximaEntrega(p).texto)}</dd></div>
              <div><dt>Última compra</dt><dd>{ult ? `${dinero(ult.total)}, ${fechaCorta(ult.t)}` : 'Ninguna aún'}</dd></div>
              <div className={total ? 'debe' : ''}><dt>Le debes</dt><dd>{total ? `${dinero(total)}, vence el ${fechaCorta(debe[0].vence)}` : 'Nada'}</dd></div>
              <div><dt>Crédito</dt><dd>{p.credito ? `${p.credito} días` : 'Se paga al recibir'}</dd></div>
            </dl>
            {sube && <footer><Linea xs={sube.serie.map((s) => s.costo)} ancho={96} /><span>{INSUMOS[sube.ins].nombre.split(' (')[0]}: {Math.abs(sube.pct) < 0.5 ? 'mismo precio' : `${sube.pct > 0 ? 'subió' : 'bajó'} ${Math.abs(sube.pct).toFixed(1)}%`} en dos meses</span></footer>}
          </article>
        );
      })}
    </div>
  );
}

const UNIDAD = { g: ['kg', 1000], ml: ['L', 1000], pz: ['pz', 1] };
export function PreciosInsumos({ e }) {
  return (
    <Panel titulo="Cómo ha cambiado lo que pagas" nota="Con lo que cobró cada proveedor en las últimas 8 semanas."><div className="be-tabla-env"><table className="be-tabla tarjetas bz-precios"><thead><tr><th>Insumo</th><th>Últimas compras</th><th className="n">Antes</th><th className="n">Ahora</th><th className="n">Cambio</th></tr></thead>
      <tbody>{preciosInsumos(e).map((p) => { const [u, g] = UNIDAD[INSUMOS[p.ins].u]; return (
        <tr key={p.ins}><td className="todo"><div className="bz-que"><Envase ins={p.ins} size={30} /><span><b>{INSUMOS[p.ins].nombre}</b><em>{PROVEEDORES.find((x) => x.ins.includes(p.ins)).nombre}</em></span></div></td>
          <td className="linea"><Linea xs={p.serie.map((s) => s.costo)} ancho={190} /></td><td data-t="Antes" className="n">{dinero2(p.de * g)}/{u}</td><td data-t="Ahora" className="n"><b>{dinero2(p.a * g)}/{u}</b></td>
          <td className="n accion"><b className={p.pct > 3 ? 'bz-mal' : ''}>{p.pct > 0 ? '+' : p.pct < 0 ? '−' : ''}{Math.abs(p.pct).toFixed(1)}%</b></td></tr>
      ); })}</tbody></table></div></Panel>
  );
}
