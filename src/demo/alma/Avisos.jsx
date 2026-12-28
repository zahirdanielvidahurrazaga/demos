import { useEffect } from 'react';
import { Bell, CalendarDays, Clock, CreditCard, Megaphone, PartyPopper, Trophy } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Hoja } from './piezas';
import { EstampaFija } from './sitio/marcaEstampas';

// Centro de avisos (la campana) e insignia recién ganada. Mismos datos que
// Be Fit: notification_logs vía useAuth (notifications, markNotificationsRead)
// y la cola badgeQueue que llena AuthContext al ganar una insignia.

const ICONOS = {
  badge_unlocked: Trophy, class_reminder: CalendarDays, reservation: CalendarDays, payment: CreditCard,
  admin: Megaphone, waitlist_promoted: PartyPopper, waitlist_confirmed: PartyPopper,
  waitlist_offer: Clock, waitlist_expired: Clock,
};

function cuando(iso) {
  const d = new Date(iso);
  const min = Math.round((Date.now() - d.getTime()) / 60000);
  if (min < 1) return 'ahora';
  if (min < 60) return `hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `hace ${h} h`;
  const dias = Math.round(h / 24);
  return dias === 1 ? 'ayer' : dias < 7 ? `hace ${dias} días` : d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
}

export function BotonAvisos({ alAbrir }) {
  const { unreadCount } = useAuth();
  return <button type="button" className="ak-ico" onClick={alAbrir} aria-label={unreadCount ? `Avisos, ${unreadCount} sin leer` : 'Avisos'}><Bell size={24} strokeWidth={2.1} />{unreadCount > 0 && <em>{unreadCount > 9 ? '9+' : unreadCount}</em>}</button>;
}

export function HojaAvisos({ abierta, alCerrar }) {
  const { notifications, markNotificationsRead } = useAuth();
  // Al abrir se marcan como leídas (con una pausa para que se alcance a ver cuáles eran nuevas).
  useEffect(() => {
    if (!abierta) return undefined;
    const t = setTimeout(() => markNotificationsRead?.(), 900);
    return () => clearTimeout(t);
  }, [abierta]); // eslint-disable-line react-hooks/exhaustive-deps
  const lista = notifications || [];
  return (
    <Hoja abierta={abierta} alCerrar={alCerrar} titulo="Avisos">
      <h2 className="ak-hoja-t" style={{ marginBottom: 20 }}>Avisos</h2>
      {!lista.length && <div className="ak-vacio"><Bell size={28} /><b>No tienes avisos</b>Aquí te avisamos de tus clases, tu lista de espera y tus pagos.</div>}
      <ul className="ak-lista ak-avisos">{lista.map((n) => { const Icono = ICONOS[n.type] || Bell; return <li key={n.id} data-nueva={!n.read_at}><span className="ak-simbolo"><Icono size={22} /></span><div><b>{n.title}</b><small>{cuando(n.sent_at || n.created_at)}</small></div><p>{n.body}</p></li>; })}</ul>
    </Hoja>
  );
}

// La insignia que se acaba de ganar, a pantalla completa: la misma estampa del sitio.
export function InsigniaNueva() {
  const { badgeQueue, dismissBadge } = useAuth(); const b = badgeQueue?.[0]; if (!b) return null;
  return <div className="ak-premio" role="dialog" aria-label="Nueva insignia" onClick={dismissBadge}><b>Ganaste una insignia</b><EstampaFija nombre={b.label} dibujo={b.icon} ganada /><h2 className="ak-hoja-t" style={{ padding: 0 }}>{b.label}</h2><p>{b.description || 'La encuentras en Progreso.'}</p><button type="button" className="ak-boton marca">Guardarla</button></div>;
}
