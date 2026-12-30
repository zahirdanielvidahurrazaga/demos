import { useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { sonar } from '../../escuela/puerta/sonido';
import { pesos } from '../sucursales';
import { FORMAS } from './datos';
import { socios, useSeguimiento } from './almacen';
import { FOTO, PROD, PRODUCTOS, compra, cuanto, nombraLinea, revisa } from './tienda';
import './tienda.css';

// VENDER EN RECEPCIÓN: se toca lo que se lleva, se pone su cupón y se cobra. Baja del mismo inventario que la app. Los programas también se venden aquí, y se abren en la app del cliente.
export default function Vender({ de, alCerrar, alVender }) {
  const s = useSeguimiento(); const [l, setL] = useState([]); const [busca, setBusca] = useState(''); const [quien, setQuien] = useState(null); const [cod, setCod] = useState(''); const [cupon, setCupon] = useState(null); const [mal, setMal] = useState('');
  const nadie = { id: 'mostrador', nombre: 'Venta en recepción', de }; const q = cuanto(s, l, cupon, quien || nadie); const halla = busca.trim().length > 1 ? socios(s).filter((x) => x.nombre.toLowerCase().includes(busca.trim().toLowerCase())).slice(0, 4) : []; const lleva = (id) => l.filter((x) => x.id === id).reduce((n, x) => n + x.n, 0); const progs = l.some((x) => PROD[x.id].tipo === 'programa');
  const pon = (p, talla) => { const i = l.findIndex((x) => x.id === p.id && x.talla === talla); if (p.tipo !== 'programa' && lleva(p.id) >= s.tienda.hay[p.id][de]) return; if (i < 0) setL([...l, { id: p.id, talla, n: 1 }]); else if (p.tipo !== 'programa') setL(l.map((x, j) => (j === i ? { ...x, n: x.n + 1 } : x))); }; const menos = (i) => setL(l.flatMap((x, j) => (j !== i ? [x] : x.n > 1 ? [{ ...x, n: x.n - 1 }] : [])));
  const cobra = (f) => { const x = quien || nadie; const texto = l.map(nombraLinea).join(' y '); compra({ ...x, de }, l, { cupon, conSaldo: !!quien, forma: f, de: 'recepción' }); sonar('entra', [5]); alVender({ nombre: x.nombre, texto, total: q.total, forma: f }); };
  return (
    <div className="vt"><header><h2>Vender</h2><button type="button" aria-label="Cerrar" onClick={alCerrar}><X size={22} /></button></header>
      <ul className="vt-cosas">{PRODUCTOS.map((p) => { const hay = p.tipo === 'programa' ? null : s.tienda.hay[p.id][de]; const n = lleva(p.id); return <li key={p.id} className={n ? 'si' : ''}><button type="button" disabled={hay === 0} onClick={() => pon(p, p.tallas?.[1])}><img src={FOTO(p)} alt="" loading="lazy" /><b>{p.nombre}</b><span>{pesos(p.precio)}{hay !== null && `, ${hay === 0 ? 'agotado' : `hay ${hay}`}`}</span></button>{n > 0 && <em>{n}</em>}</li>; })}</ul>
      <section><h3>Se lleva</h3>{!l.length && <p>Toca los productos para agregarlos.</p>}
        <ul className="vt-lleva">{l.map((x, i) => { const p = PROD[x.id]; return <li key={`${x.id}${x.talla || ''}`}><b>{p.nombre}</b>{p.tallas && <span className="vt-tallas">{p.tallas.map((t) => <button key={t} type="button" aria-pressed={x.talla === t} aria-label={`Talla ${t}`} onClick={() => setL(l.map((y, j) => (j === i ? { ...y, talla: t } : y)))}>{t}</button>)}</span>}<span className="vt-mas"><button type="button" aria-label={`Uno menos de ${p.nombre}`} onClick={() => menos(i)}><Minus size={16} /></button>{x.n}<button type="button" aria-label={`Uno más de ${p.nombre}`} disabled={p.tipo === 'programa'} onClick={() => pon(p, x.talla)}><Plus size={16} /></button></span><strong>{pesos(p.precio * x.n)}</strong></li>; })}</ul>
        {l.length > 0 && <>{quien ? <p className="vt-quien">Cliente: <b>{quien.nombre}</b><button type="button" onClick={() => { setQuien(null); setBusca(''); }}>Cambiar</button></p> : <div className="vt-busca"><input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder={progs ? 'Nombre del cliente, para abrirle su programa' : 'Nombre del cliente, si es socio'} aria-label="Nombre del cliente" autoComplete="off" />{halla.length > 0 && <ul>{halla.map((x) => <li key={x.id}><button type="button" onClick={() => setQuien(x)}>{x.nombre}</button></li>)}</ul>}</div>}
          {q.menos > 0 ? <p className="vt-quien">Cupón <b>{q.c.id}</b><button type="button" onClick={() => setCupon(null)}>Quitar</button></p> : <form onSubmit={(e) => { e.preventDefault(); const r = revisa(s, cod, l, quien); if (r.mal) setMal(r.mal); else { setCupon(r.c.id); setCod(''); setMal(''); } }}><input value={cod} onChange={(e) => { setCod(e.target.value); setMal(''); }} placeholder="Código de cupón" aria-label="Código de cupón" autoComplete="off" spellCheck={false} /><button type="submit" disabled={!cod.trim()}>Aplicar</button></form>}{(mal || (cupon && q.mal)) && <p role="alert" className="ct-mal">{mal || q.mal}</p>}
          <dl>{q.menos > 0 && <div><dt>Cupón</dt><dd>−{pesos(q.menos)}</dd></div>}{q.saldo > 0 && <div><dt>Saldo a favor</dt><dd>−{pesos(q.saldo)}</dd></div>}<div><dt>Total</dt><dd>{pesos(q.total)}</dd></div></dl>
          {progs && !quien ? <p>Escoge al cliente para cobrar: el programa se abre en su app.</p> : <div className="sr-cobro"><p>¿Cómo paga?</p><div>{FORMAS.map((f) => <button key={f} type="button" onClick={() => cobra(f)}>{f}</button>)}</div></div>}</>}</section></div>
  );
}
