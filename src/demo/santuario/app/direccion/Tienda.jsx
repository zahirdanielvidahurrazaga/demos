import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { pesos } from '../../sucursales';
import { socios } from '../almacen';
import { FOTO, PREMIO, PROD, PRODUCTOS, creaCupon, cuantos, entrega, nombraTodo, prendeCupon, seInscribio, surte, vencePronto } from '../tienda';
import { dice, hoyK, masDias } from '../dia';
import Cupon from '../Cupon';
import { cuales, nom } from './comun';

// TIENDA EN DIRECCIÓN: cuánto se vendió, qué falta surtir en cada sucursal, los cupones con sus usos y quién ha invitado a quién. Son números de ejemplo.
const POCO = 2;
function Nuevo({ alListo }) {
  const [v, setV] = useState({ id: '', tipo: '%', valor: 10, para: 'todo', dias: 30, tope: 50 }); const pon = (c) => setV({ ...v, ...c }); const id = v.id.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  return (
    <form className="dt-nuevo" onSubmit={(e) => { e.preventDefault(); if (id.length < 3) return; creaCupon({ id, tipo: v.tipo, valor: Number(v.valor), para: v.para, hasta: masDias(hoyK(), v.dias), tope: v.tope || null, titulo: { todo: 'En toda la tienda', ropa: 'En ropa', equipo: 'En equipo', programa: 'En programas' }[v.para] }); alListo(); }}>
      <label>Código<input value={v.id} onChange={(e) => pon({ id: e.target.value })} placeholder="VERANO20" autoComplete="off" spellCheck={false} /></label>
      <div><span>Descuento</span><div className="sd-ops">{[['%', 10], ['%', 15], ['%', 20], ['$', 100], ['$', 200]].map(([t, n]) => <button key={`${t}${n}`} type="button" aria-pressed={v.tipo === t && v.valor === n} onClick={() => pon({ tipo: t, valor: n })}>{t === '%' ? `${n}%` : pesos(n)}</button>)}</div></div>
      <div><span>Sirve para</span><div className="sd-ops">{[['todo', 'Todo'], ['equipo', 'Equipo'], ['ropa', 'Ropa'], ['programa', 'Programas']].map(([k, t]) => <button key={k} type="button" aria-pressed={v.para === k} onClick={() => pon({ para: k })}>{t}</button>)}</div></div>
      <div><span>Dura</span><div className="sd-ops">{[[7, 'Una semana'], [30, 'Un mes'], [90, 'Tres meses']].map(([n, t]) => <button key={n} type="button" aria-pressed={v.dias === n} onClick={() => pon({ dias: n })}>{t}</button>)}</div></div>
      <div><span>Se puede usar</span><div className="sd-ops">{[[20, '20 veces'], [50, '50 veces'], [0, 'Sin límite']].map(([n, t]) => <button key={n} type="button" aria-pressed={v.tope === n} onClick={() => pon({ tope: n })}>{t}</button>)}</div></div>
      <button type="submit" className="sd-boton" disabled={id.length < 3}>Crear cupón</button></form>
  );
}

export default function Tienda({ s, de }) {
  const [nuevo, setNuevo] = useState(false); const ks = cuales(de); const t = s.tienda; const mios = t.pedidos.filter((p) => ks.includes(p.quien.de)); const desde = masDias(hoyK(), -30); const mes = mios.filter((p) => p.k >= desde); const total = mes.reduce((n, p) => n + p.total, 0); const ahorro = mes.reduce((n, p) => n + p.menos, 0); const espera = mios.filter((p) => p.estado === 'listo'); const quien = Object.fromEntries(socios(s).map((q) => [q.id, q])); const inv = t.invitados.filter((x) => ks.includes(quien[x.por]?.de)); const dentro = inv.filter((x) => x.estado === 'inscrito').length;
  const vendidos = {}; mes.forEach((p) => p.lineas.forEach((l) => { vendidos[l.id] = (vendidos[l.id] || 0) + l.n; })); const lista = PRODUCTOS.filter((p) => p.tipo !== 'programa'); const falta = lista.flatMap((p) => ks.filter((k) => t.hay[p.id][k] <= POCO).map((k) => [p, k]));
  return (
    <>
      <section className="sd-alto"><div><p>Vendido en 30 días</p><strong>{pesos(total)}</strong><span>{mes.length} pedidos, {cuantos(mes.flatMap((p) => p.lineas))} artículos</span></div><div><p>Por entregar</p><strong>{espera.length}</strong><span>{espera.length ? espera.map((p) => p.quien.nombre).join(' y ') : 'No hay pedidos esperando'}</span></div><div><p>Llegaron por invitación</p><strong>{dentro}</strong><span>{inv.length} invitados, {pesos(dentro * PREMIO)} abonados a quien los trajo</span></div></section>
      <section className="dt-hay"><header><div><h2>Inventario</h2><p>{falta.length ? `Conviene surtir ${falta.slice(0, 3).map(([p, k]) => `${p.nombre.toLowerCase()} en ${nom(k)}`).join(', ')}.` : 'Hay suficiente de todo.'}</p></div></header>
        <ul>{lista.map((p) => <li key={p.id}><img src={FOTO(p)} alt="" loading="lazy" /><div><b>{p.nombre}</b><span>{pesos(p.precio)}. {vendidos[p.id] ? `${vendidos[p.id]} ${vendidos[p.id] === 1 ? 'vendido' : 'vendidos'} este mes` : 'Sin ventas este mes'}</span></div>{ks.map((k) => <span key={k} className={`dt-n ${t.hay[p.id][k] <= POCO ? 'poco' : ''}`}>{ks.length > 1 && <small>{nom(k)}</small>}<button type="button" aria-label={`Quitar uno de ${p.nombre} en ${nom(k)}`} onClick={() => surte(p.id, k, -1)}><Minus size={15} /></button><b>{t.hay[p.id][k]}</b><button type="button" aria-label={`Agregar uno de ${p.nombre} en ${nom(k)}`} onClick={() => surte(p.id, k, 1)}><Plus size={15} /></button></span>)}</li>)}</ul></section>
      <section className="dt-cupones"><header><div><h2>Cupones</h2><p>Salen en la app de tus clientes y también sirven en recepción.</p></div><button type="button" className="sd-boton claro" onClick={() => setNuevo(!nuevo)}>{nuevo ? 'Cerrar' : 'Nuevo cupón'}</button></header>
        {nuevo && <Nuevo alListo={() => setNuevo(false)} />}
        {t.cupones.map((c) => <Cupon key={c.id} c={c} usado={!c.activo} nota={`${c.usos} ${c.usos === 1 ? 'uso' : 'usos'}${c.tope ? ` de ${c.tope}` : ''}. ${c.activo ? (vencePronto(c.hasta) <= 7 ? `Vence en ${vencePronto(c.hasta)} días` : `Hasta el ${dice(c.hasta).toLowerCase()}`) : 'Apagado'}${c.racha ? `. Con ${c.racha} semanas seguidas` : ''}`}><button type="button" onClick={() => prendeCupon(c.id)}>{c.activo ? 'Apagar' : 'Activar'}</button></Cupon>)}</section>
      <div className="sd-col dt-col"><section className="dt-pedidos"><h2>Pedidos</h2><ul>{mios.slice(0, 7).map((p) => <li key={p.id}><b>{p.quien.nombre}</b><span>{nombraTodo(p)}. {p.k === hoyK() ? 'Hoy' : dice(p.k, 'corto')}, {p.de === 'la app' ? 'en la app' : 'en recepción'}{p.cupon ? `, con ${p.cupon}` : ''}</span><em>{pesos(p.total)}</em>{p.estado === 'listo' ? <button type="button" onClick={() => entrega(p.id)}>Entregar</button> : <small>Entregado</small>}</li>)}</ul>{ahorro > 0 && <p>Los cupones descontaron {pesos(ahorro)} este mes.</p>}</section>
      <section className="dt-invitados"><h2>Invitados</h2><p>Quien invita gana {pesos(PREMIO)} para la tienda cuando su invitado se inscribe.</p><ul>{inv.map((x) => <li key={x.n}><b>{x.nombre}</b><span>Lo invitó {quien[x.por]?.nombre}, {dice(x.k, 'corto')}</span>{x.estado === 'inscrito' ? <small>Inscrito</small> : <button type="button" onClick={() => seInscribio(x.n)}>Ya se inscribió</button>}</li>)}{!inv.length && <li className="nada">Todavía no hay invitados en esta sucursal.</li>}</ul></section></div>
    </>
  );
}
