import { useState } from 'react';
import { MENU, dinero, fechaCorta, horaDe, inicioDia, itemDe, precioDe, sucursalDe } from './datos';
import { barrasDe, calificacion, descuentoPromo, guardarPromo, prenderPromo, responderOpinion } from './operacion';
import { Estrellas, avisar } from './comun';
import { Delta, Panel, Vacio } from './MarcoStaff';
import { Barras } from './Graficas';
import './piezas.css';

// Lo que dicen los clientes (Encargado y Dueño) y si las promociones de verdad venden más (Dueño).
const cuando = (t) => (t < inicioDia(0) ? fechaCorta(t) : horaDe(t));

export function Opiniones({ e, suc }) {
  const [resp, setResp] = useState({}); const xs = e.op.opiniones.filter((o) => !suc || o.suc === suc).sort((a, b) => b.t - a.t); const cal = calificacion(e, suc); const sin = xs.filter((o) => !o.respuesta).length;
  const enviar = (o) => { if (!resp[o.id].trim()) return; responderOpinion(o.id, resp[o.id].trim()); avisar('Respuesta enviada'); };
  return (
    <div className="be-dos">
      <Panel titulo={sin ? `${sin} sin contestar` : 'Todas contestadas'} nota="Son de ejemplo. Las de verdad llegan desde la app, al entregar el pedido.">
        <div>{xs.map((o) => (
          <article key={o.id} className="bz-opina">
            <header><b>{o.nombre}</b><em>{suc ? '' : `${sucursalDe(o.suc).nombre}, `}{cuando(o.t)}</em><Estrellas n={o.estrellas} size={16} /></header>
            <p>{o.texto || 'Sin comentario'}</p>
            {o.respuesta ? <p className="tuya"><b>Contestaste</b>{o.respuesta}</p> : resp[o.id] === undefined ? <button type="button" className="be-b" onClick={() => setResp({ ...resp, [o.id]: '' })}>Responder</button>
              : <form className="be-motivo" style={{ padding: 0 }} onSubmit={(ev) => { ev.preventDefault(); enviar(o); }}><input autoFocus aria-label="Tu respuesta" value={resp[o.id]} onChange={(ev) => setResp({ ...resp, [o.id]: ev.target.value })} placeholder="Tu respuesta" /><button disabled={!resp[o.id].trim()}>Enviar</button></form>}
          </article>
        ))}{!xs.length && <Vacio>Todavía no hay opiniones.</Vacio>}</div>
      </Panel>
      <div>
        <Panel titulo="Cómo los califican">
          <div className="bz-cal"><strong>{cal.n ? cal.prom.toFixed(1) : '0'}</strong><span>de 5, con {cal.n} {cal.n === 1 ? 'opinión' : 'opiniones'}</span></div>
          <Barras tope={Math.max(1, cal.n)} xs={[5, 4, 3, 2, 1].map((n) => { const v = xs.filter((o) => o.estrellas === n).length; return { n: `${n} ${n === 1 ? 'estrella' : 'estrellas'}`, v, t: String(v) }; })} />
        </Panel>
        {!suc && <Panel titulo="Por barra"><Barras tope={5} xs={barrasDe().map((s) => ({ s, c: calificacion(e, s.id) })).sort((a, b) => b.c.prom - a.c.prom).map(({ s, c }) => ({ n: s.nombre, v: c.prom, t: c.n ? c.prom.toFixed(1) : 'Sin datos' }))} /></Panel>}
      </div>
    </div>
  );
}

const dicePromo = (p) => `${p.tipo === '%' ? `${p.valor}% menos` : `${dinero(p.valor)} menos`} en ${p.item ? itemDe(p.item).nombre.toLowerCase() : 'todo el menú'}`;
// lo que el encargado sí puede ofrecer: en cuánto queda, cómo se cobra y cuánto se ha usado en su barra
export function PromosBarra({ e, suc }) {
  const si = e.op.promos.filter((p) => p.activa); const no = e.op.promos.filter((p) => !p.activa);
  const queda = (p) => { const id = p.item || 'latte'; const de = precioDe(e, id); const a = de - descuentoPromo(e, p.codigo, [{ id, mods: {}, cant: 1 }]); return `${p.item ? `${itemDe(id).nombre}:` : 'Un latte, por ejemplo,'} queda en ${dinero(a)} en lugar de ${dinero(de)}.`; };
  return (
    <div className="be-dos">
      <Panel titulo="Lo que puedes ofrecer" nota="Las crea el dueño. En Caja, el cupón se escribe antes de cobrar.">
        <div>{si.map((p) => { const n = p.barras?.[suc] || 0; return (
          <article key={p.id} className="bz-promo">
            <header><div><b>{p.nombre}</b><em>{dicePromo(p)}</em></div><code>{p.codigo}</code></header>
            <p>{queda(p)} {n ? `En tu barra se ha usado ${n} ${n === 1 ? 'vez' : 'veces'}.` : 'En tu barra aún no se usa.'}</p>
          </article>); })}{!si.length && <Vacio>Ahora no hay ninguna.</Vacio>}</div>
      </Panel>
      {no.length > 0 && <Panel titulo="Ya no se ofrecen" nota="Si alguien trae el cupón, Caja no lo acepta.">
        <div>{no.map((p) => <article key={p.id} className="bz-promo apagada"><header><div><b>{p.nombre}</b><em>{dicePromo(p)}</em></div><code>{p.codigo}</code></header></article>)}</div>
      </Panel>}
    </div>
  );
}

export function Promos({ e }) {
  const vacia = { nombre: '', codigo: '', tipo: '%', valor: '', item: null }; const [f, setF] = useState(vacia); const xs = e.op.promos; const tope = Math.max(1, ...xs.map((p) => Math.max(p.antes, p.ahora)));
  const ok = f.nombre.trim().length > 2 && /^\w{3,12}$/.test(f.codigo) && parseFloat(f.valor) > 0 && (f.tipo !== '%' || parseFloat(f.valor) <= 100) && !xs.some((p) => p.codigo === f.codigo.toUpperCase());
  return (
    <div className="be-dos">
      <Panel titulo="¿De verdad vendieron más?" nota="Tickets al día, antes y durante cada promoción. Son de ejemplo.">
        <div>{xs.map((p) => (
          <article key={p.id} className={`bz-promo ${p.activa ? '' : 'apagada'}`}>
            <header><div><b>{p.nombre}</b><em>{dicePromo(p)}</em></div><code>{p.codigo}</code><button type="button" role="switch" className="be-sw" aria-checked={p.activa} aria-label={`${p.nombre} activa`} onClick={() => prenderPromo(p.id)} /></header>
            {p.antes > 0 && <div className="bz-antes"><span>Antes</span><i style={{ '--v': p.antes / tope }} /><b>{p.antes}</b><span>Con la promo</span><i className="con" style={{ '--v': p.ahora / tope }} /><b>{p.ahora} <Delta v={((p.ahora - p.antes) / p.antes) * 100} /></b></div>}
            <p>{p.usos ? `Se usó ${p.usos} veces y vendió ${dinero(p.venta)}.` : 'Aún no se usa.'}{p.activa ? '' : ' Está apagada: el cupón no pasa en Caja.'}</p>
          </article>
        ))}</div>
      </Panel>
      <Panel titulo="Crear una"><form className="bs-forma" onSubmit={(ev) => { ev.preventDefault(); guardarPromo({ nombre: f.nombre.trim(), codigo: f.codigo, tipo: f.tipo, valor: parseFloat(f.valor), item: f.item }); setF(vacia); avisar('Promoción activa: el cupón ya sirve en Caja'); }}>
        <label className="bs-campo">Nombre<input value={f.nombre} onChange={(ev) => setF({ ...f, nombre: ev.target.value })} placeholder="Ej. Tardes de matcha" /></label><label className="bs-campo">Cupón<input value={f.codigo} onChange={(ev) => setF({ ...f, codigo: ev.target.value.toUpperCase().replace(/\W/g, '').slice(0, 12) })} placeholder="MATCHA20" /></label>
        <div className="bs-segmento">{[['%', 'Porcentaje'], ['$', 'Pesos']].map(([id, n]) => <button key={id} type="button" className={f.tipo === id ? 'activo' : ''} onClick={() => setF({ ...f, tipo: id })}>{n}</button>)}</div>
        <label className="bs-campo">{f.tipo === '%' ? '¿Cuánto por ciento?' : '¿Cuántos pesos?'}<input inputMode="decimal" value={f.valor} onChange={(ev) => setF({ ...f, valor: ev.target.value.replace(/[^\d.]/g, '') })} /></label>
        <div className="bs-grupo"><span>¿En qué?</span><div><button type="button" className={!f.item ? 'activo' : ''} onClick={() => setF({ ...f, item: null })}>Todo</button>{MENU.map((m) => <button key={m.id} type="button" className={f.item === m.id ? 'activo' : ''} onClick={() => setF({ ...f, item: m.id })}>{m.nombre}</button>)}</div></div>
        <button className="bs-boton" disabled={!ok}>Crear</button></form></Panel>
    </div>
  );
}
