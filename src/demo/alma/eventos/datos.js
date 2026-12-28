import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase, errorDeFuncion } from '../../../lib/supabase';
import { uploadImage } from '../../../lib/cafeImage';
import { avisa } from '../movil/avisa';
import { EN_TELEFONO } from '../telefono/enlace';

// EVENTOS, lo que no se ve. Las mismas tablas y funciones que Eventos.jsx de Be Fit (events, event_registrations, event_photos,
// stripe-event-checkout): los lugares, el cupo y el cobro los decide el servidor.

export const paso = (e) => Boolean(e?.event_date) && new Date(e.event_date).getTime() < Date.now() - 3 * 3600000;
export const deCobro = (e) => Number(e?.price) > 0;
export const libres = (e) => (e?.capacity == null ? null : Math.max(0, e.capacity - (e.registered_count ?? 0)));
export const RITMOS_EV = ['soltar', 'fluir', 'activar'];
export const cuandoEs = (iso) => { const d = new Date(iso); return { d, num: d.getDate(), mes: d.toLocaleDateString('es-MX', { month: 'long' }), dia: d.toLocaleDateString('es-MX', { weekday: 'long' }).replace(/^./, (x) => x.toUpperCase()), hora: d.toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit', hour12: true }).replace(/\s?([ap])\.?\s?m\.?/i, ' $1m').toLowerCase() }; };

export function useEventos(user) {
  const uid = user?.id;
  const [eventos, setEventos] = useState(null); const [mias, setMias] = useState([]);
  const lee = useCallback(async () => { const { data } = await supabase.from('events').select('*').order('event_date', { ascending: true, nullsFirst: false }); setEventos(data || []); }, []);
  const leeMias = useCallback(async () => { if (!uid) return; const { data } = await supabase.from('event_registrations').select('event_id, checked_in').eq('user_id', uid); setMias(data || []); }, [uid]);
  useEffect(() => {
    const f = () => { lee(); leeMias(); }; f(); window.addEventListener('alma-actualiza', f); if (!uid) return () => window.removeEventListener('alma-actualiza', f);
    // En vivo: al leer su QR en la entrada, su boleto cambia solo.
    const canal = supabase.channel(`alma-eventos-${uid}`).on('postgres_changes', { event: '*', schema: 'public', table: 'event_registrations', filter: `user_id=eq.${uid}` }, (c) => { if (c.new?.checked_in && c.old?.checked_in !== true && c.eventType === 'UPDATE') avisa('Ya entraste al evento', 'Que lo disfrutes'); f(); }).subscribe();
    return () => { window.removeEventListener('alma-actualiza', f); supabase.removeChannel(canal); };
  }, [lee, leeMias, uid]);
  const orden = useMemo(() => { const e = (eventos || []).map((x, i) => ({ ...x, ritmo: RITMOS_EV[i % 3] })); return { todos: e, proximos: e.filter((x) => !paso(x)), pasados: e.filter(paso).reverse() }; }, [eventos]);
  const recarga = () => Promise.all([lee(), leeMias()]);

  const inscribe = async (e) => { const { error } = await supabase.from('event_registrations').insert({ event_id: e.id, user_id: user.id }); await recarga(); if (error && !/YA_INSCRITA|duplicate/i.test(error.message)) throw new Error(motivo(error.message)); };
  const cancela = async (e) => { const { error } = await supabase.from('event_registrations').delete().eq('event_id', e.id).eq('user_id', user.id); await recarga(); if (error) throw new Error('No se pudo cancelar. Inténtalo de nuevo.'); };
  /** Boletos de cobro: el suyo (si aún no lo tiene) y los de sus invitados. El total lo calcula el servidor y se paga en su página. */
  const compra = async (e, guests) => {
    const { data, error } = await supabase.functions.invoke('stripe-event-checkout', { body: { eventId: e.id, userId: user.id, userEmail: user.email, guests, returnUrl: window.location.origin } });
    if (error || data?.error) { const m = await errorDeFuncion(error, data, 'No se pudo abrir el pago. Inténtalo de nuevo.'); if (/YA_INSCRITA/.test(m)) recarga(); throw new Error(motivo(m)); }
    if (!data?.url) throw new Error('No se pudo abrir el pago. Inténtalo de nuevo.');
    if (EN_TELEFONO) window.open(data.url, '_blank'); else window.location.href = data.url;
  };
  return { ...orden, cargando: eventos === null, miLugar: (id) => mias.find((m) => m.event_id === id) || null, inscribe, cancela, compra };
}
export const estadoEv = (e, mio) => { const q = libres(e); if (mio?.checked_in) return 'Fuiste'; if (paso(e)) return 'Ya pasó'; if (mio) return 'Tienes tu lugar'; if (!e.registration_open) return 'Próximamente'; if (q === 0) return 'Agotado'; return q != null && q <= 8 ? (q === 1 ? 'Queda 1 lugar' : `Quedan ${q} lugares`) : 'Hay lugares'; };
const motivo = (m) => (/EVENT_FULL/.test(m) ? 'Ya no quedan lugares.' : /YA_INSCRITA/.test(m) ? 'Ya tienes tu lugar en este evento.' : /failed to send|fetch/i.test(m) ? 'No se pudo abrir el pago. Inténtalo de nuevo.' : m);

/** Los boletos de quienes trae ella: cada invitado con su código. */
export function useInvitados(eventId, userId, marca) {
  const [b, setB] = useState([]);
  useEffect(() => { if (!userId) return undefined; let vivo = true; supabase.from('event_registrations').select('id, guest_name, ticket_code, checked_in').eq('event_id', eventId).eq('invited_by', userId).order('created_at').then(({ data }) => { if (vivo) setB(data || []); }); return () => { vivo = false; }; }, [eventId, userId, marca]);
  return b;
}

export function useFotos(eventId, userId) {
  const [fotos, setFotos] = useState([]); const [subiendo, setSubiendo] = useState(0);
  const lee = useCallback(async () => { const { data } = await supabase.from('event_photos').select('*').eq('event_id', eventId).order('created_at', { ascending: false }); setFotos(data || []); }, [eventId]);
  useEffect(() => { lee(); }, [lee]);   // eslint-disable-line react-hooks/set-state-in-effect
  const sube = async (archivos) => {
    let mal = 0; setSubiendo(archivos.length);
    for (const f of archivos) { const { url, error } = await uploadImage(f, { bucket: 'event-gallery', folder: eventId }); if (error || !url) mal += 1; else { const r = await supabase.from('event_photos').insert({ event_id: eventId, user_id: userId, image_url: url }); if (r.error) mal += 1; } setSubiendo((n) => n - 1); }
    setSubiendo(0); await lee(); const bien = archivos.length - mal; if (mal) avisa(mal === 1 ? 'Una foto no se pudo subir' : `${mal} fotos no se pudieron subir`, 'Inténtalo de nuevo', true); else if (bien) avisa(bien === 1 ? 'Tu foto ya está' : 'Tus fotos ya están', 'Las ven todas las que fueron');
  };
  const borra = async (f) => { await supabase.from('event_photos').delete().eq('id', f.id); await lee(); };
  return { fotos, subiendo, sube, borra };
}
