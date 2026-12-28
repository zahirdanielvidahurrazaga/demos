import { useEffect, useMemo, useState } from 'react';
import { Coffee } from 'lucide-react';
import { supabase } from '../../../lib/supabase';
import { Encabezado } from './Panel';

// ─────────────────────────────────────────────────────────────────────────────
// BARRA (cafetería) — Studio Alma. Misma lógica que Barista.jsx de Be Fit:
// pedidos pagados en tiempo real; Preparar → Marcar listo → Entregado. Al
// quedar listo se avisa a quien recoge (en un regalo, a la persona regalada).
// ─────────────────────────────────────────────────────────────────────────────

const COLUMNAS = [
  { clave: 'paid', titulo: 'Nuevos', siguiente: 'preparing', accion: 'Preparar', ritmo: 'soltar', vacio: 'No hay pedidos nuevos.' },
  { clave: 'preparing', titulo: 'Preparando', siguiente: 'ready', accion: 'Ya está listo', ritmo: 'fluir', vacio: 'Nada en preparación.' },
  { clave: 'ready', titulo: 'Listos', siguiente: 'completed', accion: 'Entregar', ritmo: 'activar', vacio: 'Nada por recoger.' },
];
const POR_CLAVE = Object.fromEntries(COLUMNAS.map((c) => [c.clave, c]));

const hace = (iso, ahora) => {
  const m = Math.floor((ahora - new Date(iso).getTime()) / 60000);
  if (m < 1) return 'ahora';
  if (m < 60) return `hace ${m} min`;
  const h = Math.floor(m / 60); if (h < 24) return `hace ${h} h`;
  const d = Math.round(h / 24); return d === 1 ? 'ayer' : `hace ${d} días`;
};
const ahoraMs = () => Date.now();

export default function Barra({ seccion }) {
  const [pedidos, setPedidos] = useState(null);
  const [ahora, setAhora] = useState(ahoraMs);

  const cargar = async () => {
    const { data } = await supabase.from('cafe_orders').select('*, buyer:user_id(full_name)')
      .neq('status', 'pending_payment').order('created_at', { ascending: false }).limit(120);
    setPedidos(data || []);
  };

  useEffect(() => {
    cargar();   // eslint-disable-line react-hooks/set-state-in-effect
    const canal = supabase.channel(`alma-barra-${Math.random().toString(36).slice(2, 7)}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'cafe_orders' }, () => cargar())
      .subscribe();
    const reloj = setInterval(() => setAhora(ahoraMs()), 30000);
    return () => { supabase.removeChannel(canal); clearInterval(reloj); };
  }, []);

  const avanzar = async (p) => {
    const siguiente = POR_CLAVE[p.status]?.siguiente;
    if (!siguiente) return;
    setPedidos((ps) => ps.map((o) => (o.id === p.id ? { ...o, status: siguiente } : o)));
    const { error } = await supabase.from('cafe_orders').update({ status: siguiente }).eq('id', p.id);
    if (error) { cargar(); return; }
    if (siguiente === 'ready') {
      const destino = p.gift_recipient_user_id || p.user_id;
      if (destino) {
        supabase.functions.invoke('send-push', {
          body: { userId: destino, title: '¡Tu pedido está listo!', body: 'Pásalo a recoger en la barra.', type: 'payment' },
        }).catch(() => {});
      }
    }
  };

  const porEstado = useMemo(() => {
    const g = { paid: [], preparing: [], ready: [] };
    (pedidos || []).forEach((o) => { if (g[o.status]) g[o.status].push(o); });
    Object.values(g).forEach((l) => l.sort((x, y) => new Date(x.created_at) - new Date(y.created_at)));
    return g;
  }, [pedidos]);
  const activos = porEstado.paid.length + porEstado.preparing.length + porEstado.ready.length;
  const historial = (pedidos || []).filter((o) => o.status === 'completed' || o.status === 'cancelled');

  if (seccion === 'historial') {
    return (
      <>
        <Encabezado titulo="Historial" sub="Los últimos pedidos entregados o cancelados." />
        {!historial.length ? <div className="ak-vacio"><b>Sin historial todavía</b></div> : <div className="ak-tablero" style={{ '--p': 'var(--ar)', '--ar': 'var(--ar2)' }}>{historial.map((p) => <Pedido key={p.id} p={p} ahora={ahora} />)}</div>}
      </>
    );
  }

  return (
    <>
      <Encabezado titulo="Pedidos" sub={pedidos === null ? 'Cargando pedidos…' : activos ? `${activos === 1 ? '1 pedido por entregar' : `${activos} pedidos por entregar`}. Los nuevos aparecen solos.` : 'Los nuevos aparecen solos.'} />
      {pedidos !== null && !activos && <div className="ak-vacio"><Coffee size={34} /><b>No hay pedidos por hacer</b></div>}
      {activos > 0 && <div className="ak-tablero">{COLUMNAS.map((col) => (
        <section key={col.clave} data-ritmo={col.ritmo}><h2>{col.titulo}<b>{porEstado[col.clave].length}</b></h2>
          {!porEstado[col.clave].length && <p>{col.vacio}</p>}{porEstado[col.clave].map((p) => <Pedido key={p.id} p={p} ahora={ahora} alAvanzar={() => avanzar(p)} />)}</section>
      ))}</div>}
    </>
  );
}

function Pedido({ p, ahora, alAvanzar }) {
  const col = POR_CLAVE[p.status]; const tarde = col && p.status !== 'ready' && ahora - new Date(p.created_at).getTime() > 10 * 60000;
  return (
    <article className="ak-pedido" style={{ margin: alAvanzar ? undefined : 0 }}>
      <header><b>{p.buyer?.full_name || 'Clienta'}</b><span data-tarde={tarde}>{hace(p.created_at, ahora)}</span></header>
      <small>Pedido {p.id.slice(0, 4)}</small>
      {(p.pickup_time || p.no_straw || p.is_gift) && <div className="ak-senas">{p.pickup_time && <span className="ak-pas t">Para las {new Date(p.pickup_time).toLocaleString('es-MX', { weekday: 'short', hour: '2-digit', minute: '2-digit' })}</span>}{p.no_straw && <span className="ak-pas">Sin popote</span>}{p.is_gift && <span className="ak-pas">Regalo{p.gift_recipient_name ? ` para ${p.gift_recipient_name}` : ''}</span>}</div>}
      <ul>{(p.items || []).map((it, i) => <li key={i}><strong>{it.qty}</strong><span><b>{it.name}</b>{it.options?.length > 0 && <small>{it.options.map((o) => o.name).join(', ')}</small>}{it.notes && <small>Nota: {it.notes}</small>}</span></li>)}</ul>
      {p.gift_message && <blockquote>«{p.gift_message}»</blockquote>}
      <footer><b>${p.total}</b>{col && alAvanzar ? <button type="button" className="ak-boton" onClick={alAvanzar}>{col.accion}</button> : <span className="ak-pas">{p.status === 'cancelled' ? 'Cancelado' : 'Entregado'}</span>}</footer>
    </article>
  );
}
