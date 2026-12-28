import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { supabase, errorDeFuncion } from '../../../lib/supabase';
import { resolveCafeImage } from '../../../lib/cafeImage';
import { avisa } from '../movil/avisa';
import { toque } from '../movil/gestos';

// CAFÉ ALMA, lo que no se ve: catálogo, carrito, pedidos y puntos. Las mismas tablas y funciones que Cafeteria.jsx de Be Fit
// (cafe_products, cafe_option_groups, cafe_covers, cafe_orders, cafe_loyalty, stripe-cafe-checkout, cash-cafe-checkout).

// La bebida de bulto de cada producto de la demo (scripts/alma/marca/cafe.py). Si desde Dirección le suben otra foto, gana esa foto.
const BULTO = { 'Latte de vainilla': 'latte', 'Matcha latte': 'matcha', 'Cold brew': 'coldbrew', 'Latte frío de avena': 'avena', 'Smoothie de frutos rojos': 'rojos', 'Smoothie verde post-clase': 'verde', 'Bowl de açaí': 'acai', 'Chai de temporada': 'chai', 'Pan de plátano': 'pan' };
const SIEMBRA = /78e62e8b|6ab0b874|48550983|c688f9e2|4728bc9e|97867ce2|990ab1c2|6b0ddff7|fdd68ef7/;   // las fotos con las que nace la demo (02_demo_reset.sql)
export function fotoDe(p) { const subida = p?.image_url; const b = BULTO[p?.name]; return b && (!subida || SIEMBRA.test(subida)) ? { src: `/alma/cafe/${b}.webp`, bulto: true } : { src: subida || resolveCafeImage(p), bulto: false }; }

// La demo sembraba el matcha «con leche de almendra», pero la leche se escoge (y la de almendra cuesta más). Ya está corregido en 02_demo_reset.sql.
const MATCHA = ['Matcha ceremonial con leche de almendra.', 'Matcha ceremonial con la leche que elijas.'];

export const CATEGORIAS = [{ id: 'temporada', nombre: 'Especiales', ritmo: 'activar' }, { id: 'coffee', nombre: 'Café', ritmo: 'soltar' }, { id: 'smoothie', nombre: 'Smoothies y bowls', ritmo: 'fluir' }];
export const ritmoCafe = (p) => CATEGORIAS.find((c) => c.id === p?.category)?.ritmo || 'soltar';
export const pesos = (n) => `$${Number(n || 0).toLocaleString('es-MX')}`;
export const META_PUNTOS = 12;   // compras por regalo, igual que en la base

// ── pedidos ──
export const ESTADOS = {
  paid: { i: 0, corto: 'Recibido', titulo: 'Recibimos tu pedido', ritmo: 'soltar' }, preparing: { i: 1, corto: 'Preparando', titulo: 'Se está preparando', ritmo: 'fluir' }, ready: { i: 2, corto: 'Listo', titulo: 'Ya está listo', ritmo: 'activar' },
  completed: { i: 3, corto: 'Entregado', titulo: 'Entregado', ritmo: 'soltar' }, cancelled: { i: -1, corto: 'Cancelado', titulo: 'Cancelado', ritmo: 'soltar' },
};
export const enCurso = (o) => ['paid', 'preparing', 'ready'].includes(o?.status);
export const resumenDe = (o) => (o?.items || []).map((i) => `${i.qty} ${i.name}`).join(', ');

/** Mis pedidos, al día mientras la app está abierta (también con la cafetería cerrada): aquí sale el aviso de «ya está listo». */
export function usePedidos(userId) {
  const [pedidos, setPedidos] = useState(null); const antes = useRef(null);
  const recarga = useCallback(async () => {
    if (!userId) return [];
    const { data, error } = await supabase.from('cafe_orders').select('id,status,items,total,created_at,is_gift,gift_recipient_name,pickup_time,no_straw').eq('user_id', userId).neq('status', 'pending_payment').order('created_at', { ascending: false }).limit(50);
    if (error) { setPedidos((p) => p || []); return []; }
    setPedidos(data || []); return data || [];
  }, [userId]);
  useEffect(() => {
    if (!userId) return undefined; recarga();   // eslint-disable-line react-hooks/set-state-in-effect
    const canal = supabase.channel(`alma-mis-pedidos-${userId}`).on('postgres_changes', { event: '*', schema: 'public', table: 'cafe_orders', filter: `user_id=eq.${userId}` }, () => recarga()).subscribe();
    const vuelve = () => { if (!document.hidden) recarga(); }; document.addEventListener('visibilitychange', vuelve);
    return () => { supabase.removeChannel(canal); document.removeEventListener('visibilitychange', vuelve); };
  }, [userId, recarga]);
  const activos = (pedidos || []).filter(enCurso); const hay = activos.length > 0;
  useEffect(() => { if (!hay) return undefined; const id = setInterval(recarga, 15000); return () => clearInterval(id); }, [hay, recarga]);   // por si la conexión en vivo se cae
  useEffect(() => {
    if (!pedidos) return; const m = new Map(pedidos.map((o) => [o.id, o.status])); const a = antes.current; antes.current = m; if (!a) return; const viendolo = Boolean(document.querySelector('.cf-sigue:not([inert])'));   // si está viendo su pedido, la pantalla ya se lo dice
    for (const [id, s] of m) { const era = a.get(id); if (!era || era === s) continue; if (s === 'ready') { toque(40); if (!viendolo) avisa('Tu pedido está listo', 'Recógelo en la barra'); } else if (s === 'preparing') { toque(14); if (!viendolo) avisa('Ya lo están preparando', 'Te avisamos cuando esté'); } }
  }, [pedidos]);
  return { pedidos, activos, recarga };
}

/** Puntos: una compra, un punto; a las 12 hay regalo. */
export function usePuntos(userId) {
  const [p, setP] = useState({ stamps: 0, gifts_available: 0 });
  useEffect(() => {
    if (!userId) return undefined; let vivo = true;
    const lee = async () => { const { data } = await supabase.from('cafe_loyalty').select('*').eq('user_id', userId).maybeSingle(); if (vivo) setP(data || { stamps: 0, gifts_available: 0 }); }; lee();
    const canal = supabase.channel(`alma-puntos-${userId}`).on('postgres_changes', { event: '*', schema: 'public', table: 'cafe_loyalty', filter: `user_id=eq.${userId}` }, lee).subscribe();
    return () => { vivo = false; supabase.removeChannel(canal); };
  }, [userId]);
  return { tiene: Math.min(META_PUNTOS, p.stamps || 0), regalos: p.gifts_available || 0 };
}

/** Lo que se edita desde Dirección: portadas de novedades y opciones de cada bebida. */
export function useCatalogo(cafeProducts) {
  const [portadas, setPortadas] = useState([]); const [grupos, setGrupos] = useState([]);
  useEffect(() => {
    let vivo = true; const lee = async () => { const { data } = await supabase.from('cafe_covers').select('*').eq('active', true).order('sort_order', { ascending: true }); if (vivo) setPortadas(data || []); }; lee();
    supabase.from('cafe_option_groups').select('*, cafe_options(*)').order('sort_order').then(({ data }) => { if (vivo) setGrupos(data || []); });
    const canal = supabase.channel('alma-novedades').on('postgres_changes', { event: '*', schema: 'public', table: 'cafe_covers' }, lee).subscribe();
    return () => { vivo = false; supabase.removeChannel(canal); };
  }, []);
  const productos = useMemo(() => (cafeProducts || []).filter((p) => p.available !== false).map((p) => (p.description === MATCHA[0] ? { ...p, description: MATCHA[1] } : p)), [cafeProducts]);
  const secciones = useMemo(() => CATEGORIAS.map((c) => ({ ...c, items: productos.filter((p) => p.category === c.id) })).filter((c) => c.items.length), [productos]);
  return { portadas, grupos, productos, secciones };
}
// Si el producto ya dice qué leche lleva («con leche de avena»), no se vuelve a preguntar.
const yaTrae = (g, p) => /leche/i.test(g.name) && /leche de \w+/i.test(p.description || '');
export const gruposDe = (grupos, p) => (grupos || []).filter((g) => (!g.applies_to?.length || g.applies_to.includes(p.category)) && !yaTrae(g, p))
  .map((g) => ({ ...g, opciones: (g.cafe_options || g.options || []).filter((o) => o.available !== false).sort((a, b) => a.sort_order - b.sort_order) })).filter((g) => g.opciones.length).sort((a, b) => a.sort_order - b.sort_order);

// ── carrito: vive en el teléfono, con la misma llave de siempre ──
const LLAVE = 'befit_cafe_cart';
export function useCarrito(cafeProducts) {
  const [todas, setLineas] = useState(() => { try { return JSON.parse(localStorage.getItem(LLAVE)) || []; } catch { return []; } });
  useEffect(() => { try { localStorage.setItem(LLAVE, JSON.stringify(todas)); } catch { /* sin espacio */ } }, [todas]);
  // Lo que ya no se vende no se cuenta ni se pide.
  const lineas = useMemo(() => { if (!cafeProducts?.length) return todas; const ids = new Set(cafeProducts.filter((p) => p.available !== false).map((p) => p.id)); return todas.filter((i) => ids.has(i.product_id)); }, [todas, cafeProducts]);
  return {
    lineas, n: lineas.reduce((s, i) => s + i.qty, 0), total: lineas.reduce((s, i) => s + i.lineTotal, 0),
    agrega: (l) => setLineas((c) => [...c, l]), quita: (id) => setLineas((c) => c.filter((i) => i.lineId !== id)), vacia: () => setLineas([]),
    suma: (id, d) => setLineas((c) => c.map((i) => { if (i.lineId !== id) return i; const qty = Math.max(1, i.qty + d); return { ...i, qty, lineTotal: i.unitPrice * qty }; })),
  };
}

/** Manda el pedido. El precio lo calcula el servidor. Con tarjeta pasa por el cobro de prueba (pago-prueba); si no pasa, el pedido se cancela. */
export async function mandaPedido({ lineas, meta, user }) {
  const body = { items: lineas.map((i) => ({ product_id: i.product_id, quantity: i.qty, option_ids: i.option_ids, notes: i.notes })), userEmail: user?.email, userId: user?.id, gift: meta.gift, pickupTime: meta.pickupTime, noStraw: meta.noStraw, returnUrl: window.location.origin };
  const f = async (nombre, cuerpo, respaldo) => { const { data, error } = await supabase.functions.invoke(nombre, { body: cuerpo }); if (error || data?.error) throw new Error(await errorDeFuncion(error, data, respaldo)); return data; };
  if (meta.pago === 'efectivo') {
    const d = await f('cash-cafe-checkout', body, 'No se pudo registrar el pedido. Inténtalo de nuevo.');
    supabase.functions.invoke('send-push', { body: { userId: user.id, title: 'Pedido confirmado', body: `${lineas.map((i) => `${i.qty}× ${i.name}`).join(', ')}. ¡Paga en caja al recoger!`, type: 'payment', skipLog: true } }).catch(() => {});
    return d?.orderId || d?.order_id || null;
  }
  const d = await f('stripe-cafe-checkout', body, 'No se pudo iniciar el pago. Inténtalo de nuevo.'); const orderId = d?.orderId;
  try { await f('pago-prueba', { orderId, accion: 'pagar', tarjeta: meta.tarjeta }, 'No se pudo cobrar. Inténtalo de nuevo.'); } catch (e) { supabase.functions.invoke('pago-prueba', { body: { orderId, accion: 'cancelar' } }).catch(() => {}); throw e; }
  return orderId;
}
