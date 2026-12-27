import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { clasesDelDia, diaTexto, estadoDeClase, hora, inicioDeClase, minutosDelDia, nombreCoach, proximosDias } from '../datos';

/** Las clases que vienen, de la base de la demo (las mismas que ve la app). */
export function useClases(dias = 6) {
  const { globalClasses, myReservations, coaches } = useAuth();
  return useMemo(() => proximosDias(dias).map((d) => ({
    ...d,
    clases: clasesDelDia(globalClasses, d.fecha).map((c) => {
      const h = hora(c.time); const inicio = inicioDeClase(c, d.fecha);
      return { cruda: c, fecha: d.fecha, id: `${c.id}-${d.fecha}`, titulo: c.title, nivel: c.level, lugares: Math.max(0, c.spots ?? 0), cupo: c.max_spots || 10, min: minutosDelDia(c.time), hora: h.texto, sufijo: h.sufijo, coach: nombreCoach(c, coaches), dia: diaTexto(inicio), inicio, estado: estadoDeClase(c, myReservations, d.fecha).tipo };
    }),
  })), [globalClasses, myReservations, coaches, dias]);
}

export const lugaresTexto = (c) => (c.estado === 'mia' ? 'Ya la tienes' : c.lugares === 0 ? 'Llena, con lista de espera' : c.lugares === 1 ? 'Queda 1 lugar' : `Quedan ${c.lugares} lugares`);

export const apartaTexto = (c) => (c?.estado === 'mia' ? 'Verla en la app' : c?.lugares === 0 ? 'Formarme en la lista' : 'Apartar en la app');

export function useSinMovimiento() {
  const q = '(prefers-reduced-motion: reduce)'; const [v, setV] = useState(() => window.matchMedia(q).matches && !new URLSearchParams(window.location.search).has('mov'));
  useEffect(() => { const m = window.matchMedia(q); const f = () => setV(m.matches && !new URLSearchParams(window.location.search).has('mov')); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []);
  return v;
}

/** Los cinco tipos de clase del estudio, cada uno con sus próximas tres fechas. */
const TEXTO_TIPO = {
  'Reformer Basics': 'Aprendes a empujar el carro y a regresarlo despacio. Si es tu primera vez, empieza aquí.',
  'Reformer Flow': 'Un ejercicio lleva al otro sin parar. Para cuando ya conoces la máquina.',
  Barre: 'De pie y en la barra. Pesos chicos, muchas repeticiones y piernas que tiemblan.',
  'Stretch & Restore': 'Bajas vértebra por vértebra y sueltas lo que cargaste en la semana.',
  'Power Reformer': 'Resortes pesados y abdomen todo el tiempo. Sales sudando.',
};
export function useTipos(nombres) {
  const semana = useClases(8);
  return useMemo(() => nombres.map((t) => ({ titulo: t, texto: TEXTO_TIPO[t], clases: semana.flatMap((d) => d.clases).filter((c) => c.titulo === t && c.estado !== 'paso').slice(0, 3) })), [semana, nombres]);
}
