import { useEffect, useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import { supabase } from '../../../lib/supabase';
import { Pantalla } from '../movil/Capas';
import { quieto } from '../movil/gestos';
import { ESTADOS, fotoDe, pesos } from './datos';
import { Foto } from './Piezas';
import { Inclina } from './Movibles';

// EL PEDIDO EN VIVO: el vaso de lo que pidió se llena mientras lo preparan (24 cuadros de bulto en una lámina: scripts/alma/marca/cafe.py,
// «llena»). Lo que no va en vaso (taza, bowl, pan) se va pintando de abajo hacia arriba. Al quedar listo sale el producto terminado.
export default function Seguimiento({ dato, ...p }) {
  const [ultimo, setUltimo] = useState(dato); if (dato && dato !== ultimo) setUltimo(dato);
  return ultimo && <Vista key={ultimo.k} {...ultimo} {...p} abierta={Boolean(dato)} alFin={() => setUltimo((x) => (x === ultimo ? null : x))} />;
}

const PASOS = [['Recibido', 'Ya lo tiene la barra'], ['Preparando', 'Lo están haciendo ahora'], ['Listo', 'Recógelo en la barra']];
const hora = (iso) => new Date(iso).toLocaleString('es-MX', { weekday: 'long', hour: 'numeric', minute: '2-digit', hour12: true });

const VASOS = ['avena', 'matcha', 'coldbrew', 'rojos', 'verde'];
function Vista({ id, origen, pedidos, productos, abierta, alFin, alCerrar }) {
  const lista = (pedidos || []).find((o) => o.id === id); const [solo, setSolo] = useState(null); const o = { ...(solo || {}), ...(lista || {}) };
  useEffect(() => { let vivo = true; supabase.from('cafe_orders').select('*').eq('id', id).maybeSingle().then(({ data }) => { if (vivo && data) setSolo(data); }); return () => { vivo = false; }; }, [id]);
  const e = ESTADOS[o.status] || ESTADOS.paid; const listo = e.i >= 2; const vaso = useRef(null);
  const primero = o.items?.[0]; const p = productos.find((x) => x.id === primero?.product_id || x.name === primero?.name) || primero; const bebida = VASOS.find((v) => fotoDe(p).src === `/alma/cafe/${v}.webp`);
  return (
    <Pantalla modo="zoom" sobre=".ak-encima.cafe .ak-fondo" abierta={abierta} origen={origen} alCerrar={alCerrar} alFin={alFin} titulo="Tu pedido" className="clase cf-sigue" data-ritmo={e.ritmo}>
      <div className="ak-ficha-cab" data-ritmo={e.ritmo}>
        <button type="button" className="ak-x" aria-label="Cerrar" onClick={alCerrar}><X size={21} strokeWidth={2.4} /></button>
        <p className="ak-ficha-cuando">Pedido {String(id).slice(0, 4)}</p>
        <h2 className="ak-hoja-t" key={e.titulo} role="status">{e.titulo}</h2>
        <div className="cf-vaso-caja">{o.status === 'ready' && <Fiesta />}<Inclina ref={vaso}>{!p ? <div className="cf-vaso" /> : listo || o.status === 'cancelled' ? <Foto key="ya" p={p} viva /> : bebida ? <Vaso i={e.i} de={bebida} /> : <div className="cf-pinta" style={{ '--h': `${[24, 70][e.i] ?? 100}%` }}><Foto p={p} /><Foto p={p} /></div>}</Inclina></div>
      </div>
      <div className="ak-ficha-cuerpo">
        {o.status !== 'completed' && <ol className="cf-camino" style={{ '--n': Math.min(2, e.i) }}>{PASOS.map(([t, s], i) => <li key={t} data-si={i <= e.i} data-va={i === e.i && !listo}><i>{i < e.i || listo ? <Check size={17} strokeWidth={3.4} /> : null}</i><b>{t}</b>{i === e.i && <small>{s}</small>}</li>)}</ol>}
        <ul className={`cf-ticket ${o.status === 'completed' ? 'cf-ficha-sola' : ''}`}>{(o.items || []).map((i, k) => <li key={k}><b>{i.qty}</b><span>{i.name}{i.options?.length > 0 && <small>{i.options.map((x) => x.name).join(', ')}</small>}{i.notes && <small>«{i.notes}»</small>}</span><strong>{pesos(i.line_total ?? i.price * i.qty)}</strong></li>)}<li><span>Total</span><strong>{pesos(o.total)}</strong></li></ul>
        {(o.pickup_time || o.is_gift || o.no_straw) && <div className="cf-datos" style={{ marginTop: 14 }}>{o.pickup_time && <span className="ak-pas">Pasas el {hora(o.pickup_time)}</span>}{o.is_gift && <span className="ak-pas">Regalo{o.gift_recipient_name ? ` para ${o.gift_recipient_name}` : ''}</span>}{o.no_straw && <span className="ak-pas">Sin popote</span>}</div>}
        <div className="ak-accion">{!listo && <p>Te avisamos cuando esté listo. Puedes cerrar esta pantalla.</p>}<button type="button" className="ak-boton ancho" onClick={alCerrar}>{listo ? 'Listo' : 'Cerrar'}</button></div>
      </div>
    </Pantalla>
  );
}

const N = 24; const META = [3, 15];
function Vaso({ i, de }) {
  const ref = useRef(null); const cuadro = useRef(0);
  useEffect(() => {
    const pon = (c) => { cuadro.current = c; const k = Math.round(Math.max(0, Math.min(N - 1, c))); if (ref.current) ref.current.style.backgroundPosition = `${(k % 6) * 20}% ${Math.floor(k / 6) * (100 / 3)}%`; };
    const meta = META[Math.max(0, i)] ?? 23; if (quieto()) { pon(meta); return undefined; }
    let id = 0; let antes = performance.now(); let u = 0;
    const paso = (t) => { const dt = Math.min(0.05, (t - antes) / 1000); antes = t; const d = meta - cuadro.current; if (Math.abs(d) > 0.4) pon(cuadro.current + Math.sign(d) * Math.min(Math.abs(d), dt * 13)); else if (i === 1) { u += dt; pon(meta - 0.5 + 1.2 * Math.sin(u * 1.4)); } else return; id = requestAnimationFrame(paso); };
    id = requestAnimationFrame(paso); return () => cancelAnimationFrame(id);
  }, [i]);
  return <div ref={ref} className="cf-vaso" role="img" aria-label="Tu bebida" style={{ backgroundImage: `url(/alma/cafe/llena-${de}.webp)` }} />;
}

/** Ondas de los tres ritmos que salen cuando ya está. */
function Fiesta() {
  const [ps] = useState(() => Array.from({ length: 18 }, (_, i) => { const a = (Math.PI * 2 * i) / 18 + Math.random() * 0.3; const d = 120 + Math.random() * 90; return { x: Math.cos(a) * d, y: Math.sin(a) * d * 0.9, g: Math.random() * 300 - 150, c: ['#ffd23f', '#ffa4b9', '#fffaf3', '#394ee1'][i % 4] }; }));
  return <span className="cf-fiesta" aria-hidden="true">{ps.map((p, i) => <svg key={i} viewBox="0 0 34 14" style={{ '--x': `${p.x}px`, '--y': `${p.y}px`, '--g': `${p.g}deg`, color: p.c }}><path d="M2 7c5-8 10-8 15 0s10 8 15 0" /></svg>)}</span>;
}
