import { useState } from 'react';
import { Download, Minus, Plus } from 'lucide-react';
import { pesos } from '../../sucursales';
import { MESES, NUMEROS } from '../datos';
import { ponMeta } from '../almacen';
import { bajaTabla, cuales, nom, por, serie, suma, ultimos } from './comun';

// REPORTES: seis meses de ingresos y de clientes, la meta del mes, de qué sale el dinero y cuánta gente se queda. Un solo color y el número escrito en cada barra: se lee sin tocar nada. Los números son de ejemplo.
const enMiles = (n) => `$${Math.round(n / 1000)} mil`;
function Barras({ datos, dice, titulo }) { const max = Math.max(...datos); const m = ultimos(); return <div className="sx-barras" role="img" aria-label={`${titulo}: ${datos.map((n, i) => `${m[i]} ${dice(n)}`).join(', ')}`}>{datos.map((n, i) => <div key={m[i]} className={i === datos.length - 1 ? 'hoy' : ''} title={`${m[i]}: ${dice(n)}`}><span>{dice(n)}</span><i style={{ '--v': n / max, '--i': i }} /><b>{m[i]}</b></div>)}</div>; }
function Meta({ s, de }) {
  const ks = cuales(de); const una = ks.length === 1; const meta = ks.reduce((n, k) => n + (s.metas[k] ?? MESES[k].meta), 0); const va = suma(ks, 'entra'); const f = va / meta; const h = new Date(); const quedan = new Date(h.getFullYear(), h.getMonth() + 1, 0).getDate() - h.getDate();
  return <section className="sx-meta"><h2>Meta del mes</h2><strong>{Math.round(f * 100)}%</strong><i><i style={{ transform: `scaleX(${Math.min(1, f)})` }} /></i><p>{f >= 1 ? `Ya se pasó la meta de ${pesos(meta)}.` : `Van ${pesos(va)} de ${pesos(meta)}. ${quedan > 0 ? (quedan === 1 ? 'Queda un día.' : `Quedan ${quedan} días.`) : 'Hoy cierra el mes.'}`}</p>{una ? <div><button type="button" aria-label="Bajar la meta" onClick={() => ponMeta(ks[0], Math.max(10000, meta - 10000))}><Minus size={18} /></button><b>{pesos(meta)}</b><button type="button" aria-label="Subir la meta" onClick={() => ponMeta(ks[0], meta + 10000)}><Plus size={18} /></button></div> : <span>Escoge una sucursal arriba para cambiar su meta.</span>}</section>;
}
export default function Reportes({ s, de }) {
  const ks = cuales(de); const entra = serie(ks, 'entra'); const activos = serie(ks, 'activos'); const [ve, setVe] = useState('entra'); const total = entra.at(-1); const de1 = Object.entries(ks.reduce((o, k) => { MESES[k].de.forEach(([n, p]) => { o[n] = (o[n] || 0) + (NUMEROS[k].entra * p) / 100; }); return o; }, {})).sort((a, b) => b[1] - a[1]); const queda = Math.round(ks.reduce((n, k) => n + NUMEROS[k].regresa * NUMEROS[k].activos, 0) / suma(ks, 'activos')); const porCliente = Math.round(total / activos.at(-1));
  const baja = () => bajaTabla(`reporte-${nom(de).toLowerCase()}`, [['Mes', ...ks.flatMap((k) => [`Ingresos ${nom(k)}`, `Clientes ${nom(k)}`])], ...ultimos().map((m, i) => [m, ...ks.flatMap((k) => [MESES[k].entra[i], MESES[k].activos[i]])])]);
  return (
    <>
      <section className="sx-meses"><header><div><h2>Últimos seis meses</h2><p>{ve === 'entra' ? `Entran ${por(total, entra[0])}% más que hace cinco meses.` : `Hay ${activos.at(-1) - activos[0]} clientes más que hace cinco meses.`}</p></div><div className="sd-ops">{[['entra', 'Ingresos'], ['activos', 'Clientes']].map(([k, n]) => <button key={k} type="button" aria-pressed={ve === k} onClick={() => setVe(k)}>{n}</button>)}</div></header><Barras key={ve + de} titulo={ve === 'entra' ? 'Ingresos por mes' : 'Clientes por mes'} datos={ve === 'entra' ? entra : activos} dice={ve === 'entra' ? enMiles : String} /><button type="button" className="sd-boton claro" onClick={baja}><Download size={18} />Bajar para Excel</button></section>
      <Meta s={s} de={de} />
      <section className="sx-de"><h2>De dónde sale el dinero</h2><ul>{de1.map(([n, v]) => <li key={n}><b>{n}</b><span>{pesos(Math.round(v))}</span><i style={{ '--v': v / de1[0][1] }} /></li>)}</ul></section>
      <section className="sx-queda"><h2>Quién se queda</h2><dl><div><dt>Siguen de un mes a otro</dt><dd>{queda}%</dd></div><div><dt>Se inscribieron este mes</dt><dd>{suma(ks, 'nuevos')}</dd></div><div><dt>Se dieron de baja</dt><dd>{suma(ks, 'bajas')}</dd></div><div><dt>Deja cada cliente al mes</dt><dd>{pesos(porCliente)}</dd></div></dl></section>
    </>
  );
}
