import { useState } from 'react';
import { Download, Minus, Plus } from 'lucide-react';
import { pesos } from '../../sucursales';
import { MESES, NUMEROS } from '../datos';
import { ponMeta } from '../almacen';
import { bajaTabla, cuales, donde, esteMes, mesPasado, nom, por, serie, suma, ultimos, vaElMes } from './comun';
import { Parte } from './piezas';

// REPORTES: seis meses de ingresos y de clientes, la meta del mes, de qué sale el dinero y cuánta gente se queda. El número va escrito en cada barra y, al tocarla, dice cuánto fue de cada sucursal: se lee igual en la compu que en el celular. Los números son de ejemplo.
const enMiles = (n) => `$${Math.round(n / 1000)} mil`;
function Barras({ ks, campo, dinero }) {
  const datos = serie(ks, campo); const [ve, setVe] = useState(datos.length - 1); const max = Math.max(...datos); const m = ultimos(); const largo = ultimos('long'); const di = dinero ? enMiles : String; const antes = datos[ve - 1];
  return <><div className="sd-lee" role="status"><p><b>{largo[ve][0].toUpperCase() + largo[ve].slice(1)}: {dinero ? pesos(datos[ve]) : `${datos[ve]} clientes activos`}</b><span>{antes ? `${por(datos[ve], antes) >= 0 ? `${por(datos[ve], antes)}% más` : `${-por(datos[ve], antes)}% menos`} que el mes anterior` : 'El primero de la gráfica'}</span></p>{ks.length > 1 && <Parte l={ks.map((k) => [k, MESES[k][campo][ve]])} dinero={dinero} />}</div>
    <div className="sx-barras">{datos.map((n, i) => <button key={m[i]} type="button" aria-pressed={i === ve} aria-label={`${largo[i]}: ${di(n)}`} className={i === ve ? 'hoy' : ''} onPointerEnter={(e) => e.pointerType === 'mouse' && setVe(i)} onClick={() => setVe(i)}><span>{di(n)}</span><i style={{ '--v': n / max, '--i': i }} /><b>{m[i]}</b></button>)}</div></>;
}
function Meta({ s, de }) {
  const ks = cuales(de); const una = ks.length === 1; const metaDe = (k) => s.metas[k] ?? MESES[k].meta; const meta = ks.reduce((n, k) => n + metaDe(k), 0); const { va, cerraria, quedan } = vaElMes(ks); const f = va / meta;
  return <section className="sx-meta"><h2>Meta de ingresos de {esteMes()}, {donde(de)}</h2><strong>{Math.round(f * 100)}%</strong><i><i style={{ transform: `scaleX(${Math.min(1, f)})` }} /></i><p>{f >= 1 ? `Ya se superó la meta de ${pesos(meta)}.` : `Van ${pesos(va)} de ${pesos(meta)}. ${quedan > 0 ? `Faltan ${quedan} días y, a este ritmo, el mes cierra en ${pesos(cerraria)}.` : 'Hoy cierra el mes.'}`}</p>{una ? <div><button type="button" aria-label="Bajar la meta" onClick={() => ponMeta(ks[0], Math.max(10000, meta - 10000))}><Minus size={18} /></button><b>{pesos(meta)}</b><button type="button" aria-label="Subir la meta" onClick={() => ponMeta(ks[0], meta + 10000)}><Plus size={18} /></button></div> : <ul className="sx-metas">{ks.map((k) => { const x = vaElMes([k]).va / metaDe(k); return <li key={k}><b>{nom(k)}</b><i><i style={{ transform: `scaleX(${Math.min(1, x)})` }} /></i><span>{Math.round(x * 100)}% de {pesos(metaDe(k))}</span></li>; })}</ul>}</section>;
}
export default function Reportes({ s, de }) {
  const ks = cuales(de); const entra = serie(ks, 'entra'); const activos = serie(ks, 'activos'); const [ve, setVe] = useState('entra'); const total = entra.at(-1); const de1 = Object.entries(ks.reduce((o, k) => { MESES[k].de.forEach(([n, p]) => { o[n] = (o[n] || 0) + (NUMEROS[k].entra * p) / 100; }); return o; }, {})).sort((a, b) => b[1] - a[1]); const queda = Math.round(ks.reduce((n, k) => n + NUMEROS[k].regresa * NUMEROS[k].activos, 0) / suma(ks, 'activos')); const porCliente = Math.round(total / activos.at(-1));
  const baja = () => bajaTabla(`reporte-${nom(de).toLowerCase()}`, [['Mes', ...ks.flatMap((k) => [`Ingresos ${nom(k)}`, `Clientes ${nom(k)}`])], ...ultimos().map((m, i) => [m, ...ks.flatMap((k) => [MESES[k].entra[i], MESES[k].activos[i]])])]); const Q = [['De cada 100 clientes, siguen al mes siguiente', (k) => NUMEROS[k].regresa, queda], [`Se inscribieron en ${mesPasado()}`, (k) => NUMEROS[k].nuevos, suma(ks, 'nuevos')], [`Se dieron de baja en ${mesPasado()}`, (k) => NUMEROS[k].bajas, suma(ks, 'bajas')], ['Ingreso promedio por cliente al mes', (k) => pesos(Math.round(NUMEROS[k].entra / NUMEROS[k].activos)), pesos(porCliente)]];
  return (
    <>
      <section className="sx-meses"><header><div><h2>{ve === 'entra' ? 'Ingresos por mes' : 'Clientes activos por mes'}, {donde(de)}</h2><p>Últimos seis meses completos. {ve === 'entra' ? `El ingreso creció ${por(total, entra[0])}%` : `Hay ${activos.at(-1) - activos[0]} clientes más`} desde {ultimos('long')[0]}. Toca una barra para ver el detalle.</p></div><div className="sd-ops">{[['entra', 'Ingresos'], ['activos', 'Clientes']].map(([k, n]) => <button key={k} type="button" aria-pressed={ve === k} onClick={() => setVe(k)}>{n}</button>)}</div></header><Barras key={ve + de} ks={ks} campo={ve} dinero={ve === 'entra'} /><button type="button" className="sd-boton claro" onClick={baja}><Download size={18} />Descargar para Excel</button></section>
      <Meta s={s} de={de} />
      <section className="sx-de"><h2>Ingresos por tipo de servicio, {donde(de)}</h2><p>{mesPasado()[0].toUpperCase() + mesPasado().slice(1)} completo, {pesos(total)} en total.</p><ul>{de1.map(([n, v]) => <li key={n}><b>{n}</b><span>{pesos(Math.round(v))}, {Math.round((v / total) * 100)}%</span><i style={{ '--v': v / de1[0][1] }} /></li>)}</ul></section>
      <section className="sx-queda"><h2>Permanencia de clientes, {donde(de)}</h2><dl>{Q.map(([t, f, n]) => <div key={t}><dt>{t}</dt><dd>{n}</dd>{ks.length > 1 && <Parte l={ks.map((k) => [k, f(k)])} />}</div>)}</dl></section>
    </>
  );
}
