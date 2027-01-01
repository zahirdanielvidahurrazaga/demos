// LOS ICONOS DE LA APP. Dibujados para Santuario en una cuadrícula de 24, con línea fina. `.lleno` es el relleno que aparece en la pestaña donde estás.
const D = {
  hoy: <><g className="lleno"><circle cx="6.8" cy="15.3" r="4.1" /><circle cx="17.2" cy="15.3" r="4.1" /></g><path d="M2.8 3.7h18.4M6.8 3.7v7.5M17.2 3.7v7.5" /><circle cx="6.8" cy="15.3" r="4.1" /><circle cx="17.2" cy="15.3" r="4.1" /></>, // las anillas
  semana: <><rect className="lleno" x="3.6" y="5" width="16.8" height="15.4" rx="4.6" /><rect x="3.6" y="5" width="16.8" height="15.4" rx="4.6" /><path d="M8.3 3v3.6M15.7 3v3.6M4 10.4h16" /></>,
  avances: <><g className="lleno"><rect x="3.4" y="13" width="4.4" height="7.4" rx="2.2" /><rect x="9.8" y="8.6" width="4.4" height="11.8" rx="2.2" /><rect x="16.2" y="3.6" width="4.4" height="16.8" rx="2.2" /></g><rect x="3.4" y="13" width="4.4" height="7.4" rx="2.2" /><rect x="9.8" y="8.6" width="4.4" height="11.8" rx="2.2" /><rect x="16.2" y="3.6" width="4.4" height="16.8" rx="2.2" /></>,
  coach: <><path className="lleno" d="M12 3.9c5 0 8.9 3.3 8.9 7.6S17 19.1 12 19.1c-1 0-2-.1-2.9-.4L5 20.6l.8-3.5c-1.7-1.4-2.7-3.4-2.7-5.6 0-4.3 3.9-7.6 8.9-7.6Z" /><path d="M12 3.9c5 0 8.9 3.3 8.9 7.6S17 19.1 12 19.1c-1 0-2-.1-2.9-.4L5 20.6l.8-3.5c-1.7-1.4-2.7-3.4-2.7-5.6 0-4.3 3.9-7.6 8.9-7.6Z" /><path d="M8.6 11.5h6.8" /></>,
  reto: <><circle className="lleno" cx="12" cy="9.2" r="5.9" /><circle cx="12" cy="9.2" r="5.9" /><path d="m8.5 14.2-1.3 6.5 4.8-2.5 4.8 2.5-1.3-6.5" /></>,
  pase: <><rect x="3.7" y="3.7" width="6.6" height="6.6" rx="2" /><rect x="13.7" y="3.7" width="6.6" height="6.6" rx="2" /><rect x="3.7" y="13.7" width="6.6" height="6.6" rx="2" /><path d="M14 14.4h2.6M20 14v3M14.4 17.6v2.7M17.6 20.3h2.7" /></>,
  aviso: <><path d="M6.2 9.7a5.8 5.8 0 0 1 11.6 0c0 5.2 2 6.3 2 7H4.2c0-.7 2-1.8 2-7Z" /><path d="M10 19.8a2.3 2.3 0 0 0 4 0" /></>,
};
D.clases = D.semana;
D.bascula = <><rect x="3.6" y="3.6" width="16.8" height="16.8" rx="4.4" /><path d="M7.4 10.6a4.9 4.9 0 0 1 9.2 0c.2.5-.2 1-.7 1H8.100c-.5 0-.9-.5-.7-1ZM12 11.600l1.500-2.500" /></>;
D.comunidad = <><g className="lleno"><circle cx="12" cy="8.1" r="3.6" /><path d="M5.6 19.6c.4-3.7 3-5.9 6.4-5.9s6 2.2 6.4 5.9c0 .5-.3.8-.8.8H6.4c-.5 0-.8-.3-.8-.8Z" /></g><circle cx="12" cy="8.1" r="3.6" /><path d="M5.6 19.6c.4-3.7 3-5.9 6.4-5.9s6 2.2 6.4 5.9c0 .5-.3.8-.8.8H6.4c-.5 0-.8-.3-.8-.8ZM5.9 11.9a2.7 2.7 0 0 1-.6-5.2M18.1 11.9a2.7 2.7 0 0 0 .6-5.2M2.4 17.2c.1-1.6.7-2.7 1.8-3.4M21.6 17.2c-.1-1.6-.7-2.7-1.8-3.4" /></>;
export default function Icono({ de, t = 25 }) { return <svg className="ic" width={t} height={t} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{D[de]}</svg>; }
