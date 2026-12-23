import { EXPERIENCIAS, NEGOCIO, inicioDe } from '../datos';
import { calendarioIcs } from '../foto';

// lo que sale de la app: calendario del teléfono, mapa y WhatsApp (siempre SIN número: la persona escoge a quién)
export const alCalendario = (n) => calendarioIcs({
  titulo: `${EXPERIENCIAS[n.tipo].nombre} en Casa Arda`, inicio: inicioDe(n), fin: inicioDe(n) + (EXPERIENCIAS[n.tipo].fin - EXPERIENCIAS[n.tipo].inicio) * 3600000,
  lugar: `${NEGOCIO.direccion}, ${NEGOCIO.piso}`, nota: `${n.obra.nombre}. Tu pase está en la app.`,
});
export const MAPA = `https://www.google.com/maps/search/?api=1&query=${NEGOCIO.lat},${NEGOCIO.lng}`;
export const whats = (texto) => `https://wa.me/?text=${encodeURIComponent(texto)}`;
export const ligaDe = (r) => `casaarda.mx/i/${r.codigo.slice(5).toLowerCase()}`;
