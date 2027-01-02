import { cambia } from './almacen';
import { hoyK, masDias } from './dia';

// LAS PROMOCIONES que salen al abrir el sitio. Se prenden, se programan y se escriben en Dirección, en Promociones. DE EJEMPLO: ninguna es una oferta real del gimnasio.
// `boton` = a dónde lleva: agendar una visita, inscribirse o la tienda de la app. `codigo` es un cupón de app/tienda.js.
export const FOTOS = [['/santuario/lugares/barril.webp', 'Sauna'], ['/santuario/lugares/agua.webp', 'Agua fría'], ['/santuario/secciones/abierto.webp', 'Santuario'], ['/santuario/secciones/fuerza.webp', 'Dominada'], ['/santuario/secciones/cancun-0.webp', 'Cancún'], ['/santuario/secciones/cancun-2.webp', 'Kids'], ['/santuario/tienda/playera.webp', 'Playera'], ['/santuario/tienda/termo.webp', 'Termo'], ['/santuario/letrero/si-v.webp', 'Letrero'], ['/santuario/ejercicios/frontAhora.webp', 'Front lever'], ['/santuario/ejercicios/manos.webp', 'Parada de manos']];
export const BOTONES = [['visita', 'Agendar una visita'], ['inscripcion', 'Inscribirme'], ['tienda', 'Ver la tienda'], ['pagina', 'Ver la sucursal']];
export const promosDeArranque = () => {
  const h = hoyK(); const fin = masDias(h, 30);
  return [
    { id: 'p1', de: 'elite', titulo: 'Visita con sauna y agua fría', texto: 'Entrena una clase y termina con sauna y tina de agua fría. Por tiempo limitado, $600 en lugar de $800.', codigo: 'SAUNA200', foto: FOTOS[0][0], desde: h, hasta: fin, boton: 'visita', activa: true },
    { id: 'p2', de: 'santuario', titulo: 'Inscripción sin costo', texto: 'Inscríbete y solo pagas tu primer mes. Te ahorras $1,650.', codigo: 'SININSCRIPCION', foto: FOTOS[2][0], desde: h, hasta: fin, boton: 'inscripcion', activa: true },
    { id: 'p3', de: 'cancun', titulo: 'Tu primera clase es gratis', texto: 'Conoce Plaza Momoto y entrena una clase completa sin pagar. Solo elige el día.', codigo: '', foto: FOTOS[4][0], desde: h, hasta: fin, boton: 'visita', activa: true },
    { id: 'p4', de: 'todas', titulo: '15% en ropa de Santuario', texto: 'Playeras y toallas con el símbolo de Santuario. Compras en la app y recoges en tu sucursal.', codigo: 'ENERO15', foto: FOTOS[6][0], desde: h, hasta: fin, boton: 'tienda', activa: true },
  ];
};
/** Las que se ven hoy: prendidas y dentro de sus fechas. En la página de una sucursal, solo las suyas y las generales. */
export const promosDeHoy = (s, de) => s.promos.filter((p) => p.activa && p.desde <= hoyK() && p.hasta >= hoyK() && (!de || p.de === de || p.de === 'todas'));
export const comoVaPromo = (p) => { const h = hoyK(); return !p.activa ? 'Apagada' : p.hasta < h ? 'Ya terminó' : p.desde > h ? 'Programada' : 'En el sitio'; };
export const guardaPromo = (p) => cambia((s) => { const i = s.promos.findIndex((x) => x.id === p.id); if (i < 0) s.promos.unshift({ ...p, id: `p${Date.now()}` }); else s.promos[i] = p; });
export const prendePromo = (id) => cambia((s) => { const p = s.promos.find((x) => x.id === id); p.activa = !p.activa; });
export const quitaPromo = (id) => cambia((s) => { s.promos = s.promos.filter((x) => x.id !== id); });
export const prendeAnuncio = () => cambia((s) => { s.anuncio = !s.anuncio; });
