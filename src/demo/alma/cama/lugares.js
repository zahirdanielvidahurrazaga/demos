import { useMemo, useSyncExternalStore } from 'react';
import { useAuth } from '../../../context/AuthContext';

// QUÉ REFORMER TIENE CADA QUIEN. La base de la demo guarda la reserva, pero no el número: el número se queda en este navegador, atado a la
// clienta y a la clase que apartó. Lo escriben la app y el sitio, y lo leen la clase, Inicio, el pase y el boleto. En un estudio real hace
// falta una columna en `reservations` para que también lo vean el mostrador y la coach.
const LLAVE = 'alma_reformer'; const oyen = new Set(); let crudo; let todo = {};
const lee = () => { let s = null; try { s = localStorage.getItem(LLAVE); } catch { return todo; } if (s !== crudo) { crudo = s; try { todo = JSON.parse(s) || {}; } catch { todo = {}; } } return todo; };
const escribe = (n) => { todo = n; try { crudo = JSON.stringify(n); localStorage.setItem(LLAVE, crudo); } catch { crudo = null; /* sin almacenamiento: vale mientras esté abierta */ } oyen.forEach((f) => f()); };
const oye = (f) => { oyen.add(f); window.addEventListener('storage', f); return () => { oyen.delete(f); window.removeEventListener('storage', f); }; };

/** Aparta el reformer `n` (0 a 9) de esa clienta en esa clase. De paso borra los de clases que ya pasaron. */
export function guardaLugar(uid, clase, n, inicio) {
  if (!uid || !clase) return; const ayer = Date.now() - 864e5; const suyos = Object.fromEntries(Object.entries(lee()[uid] || {}).filter(([, x]) => x.hasta > ayer));
  escribe({ ...lee(), [uid]: { ...suyos, [clase]: { n, hasta: inicio ? inicio.getTime() : Date.now() + 15 * 864e5 } } });
}
/** Al cancelar, su reformer queda libre. */
export function sueltaLugar(uid, clase) { const suyos = { ...lee()[uid] }; if (!suyos[clase]) return; delete suyos[clase]; escribe({ ...lee(), [uid]: suyos }); }

// Las reservas que no se hicieron aquí (las de ejemplo, o la que entró sola desde la lista de espera) también traen número: siempre el mismo.
const deEjemplo = (uid, clase) => [...`${clase}${uid}`].reduce((a, x) => (a * 33 + x.charCodeAt(0)) >>> 0, 5381) % 10;
/** `(clase) => número` de la clienta que entró, y se entera solo cuando cambia. */
export function useMiLugar() { const { user } = useAuth(); const uid = user?.id; const t = useSyncExternalStore(oye, lee); return useMemo(() => (clase) => t[uid]?.[clase]?.n ?? deEjemplo(uid, clase), [t, uid]); }

/** En las clases de reformer se escoge «reformer»; en las demás (Barre, Stretch & Restore) se escoge «lugar». Igual que en el sitio. */
export const comoSeLlama = (titulo) => (/reformer/i.test(titulo || '') ? ['reformer', 'Reformer'] : ['lugar', 'Lugar']);
