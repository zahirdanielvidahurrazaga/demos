import { hoyK, masDias } from '../app/dia';
import { useSeguimiento } from '../app/almacen';

// LOS DÍAS CERRADOS QUE PONE DIRECCIÓN también cuentan en el sitio: ese día sale «Cerrado» en el horario y no se puede agendar visita.
/** Devuelve una función: dentro de `d` días, ¿está cerrada esta sucursal? Si sí, da la fecha ({ k, titulo }). */
export function useCierres(de) {
  const { fechas } = useSeguimiento(); const h = hoyK();
  return (d) => { const k = masDias(h, d); return fechas.find((f) => f.tipo === 'cerrado' && f.k === k && (f.para === 'todas' || f.para === de)); };
}
