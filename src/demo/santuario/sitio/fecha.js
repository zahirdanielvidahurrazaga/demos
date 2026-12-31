// QUÉ HORA ES. Todo lo que pregunta el día o la hora pasa por aquí. `?fecha=2027-01-05T10:30` (hora de Puebla) adelanta el reloj, para revisar cómo se ve la demo otro día.
const pide = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('fecha');
const corre = pide && !Number.isNaN(Date.parse(`${pide}:00-06:00`)) ? Date.parse(`${pide}:00-06:00`) - Date.now() : 0;
export const elReloj = () => new Date(Date.now() + corre);
