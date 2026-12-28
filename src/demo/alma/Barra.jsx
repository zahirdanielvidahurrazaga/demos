import { useEffect, useState } from 'react';
import { CalendarDays, House, QrCode, TrendingUp, UserRound } from 'lucide-react';

// Barra de abajo. El pase abre su hoja sin ser pestaña. Al bajar la página se encoge.
const BOTONES = [{ id: 'portal', texto: 'Inicio', Icono: House }, { id: 'agenda', texto: 'Clases', Icono: CalendarDays }, { id: 'pase', texto: 'Mi pase', Icono: QrCode }, { id: 'evolucion', texto: 'Progreso', Icono: TrendingUp }, { id: 'yo', texto: 'Yo', Icono: UserRound }];

export default function Barra({ vista, alIr, alPase }) {
  const [chica, setChica] = useState(false);
  useEffect(() => {
    let u = window.scrollY; const f = () => { const y = window.scrollY; if (Math.abs(y - u) < 10) return; setChica(y > 140 && y > u); u = y; };
    window.addEventListener('scroll', f, { passive: true }); return () => window.removeEventListener('scroll', f);
  }, []);
  const toca = (id) => { if (id === 'pase') alPase(); else if (id !== vista) { alIr(id); window.scrollTo({ top: 0 }); } };
  return (
    <nav className="ak-barra" data-chica={chica} aria-label="Navegación">
      {BOTONES.map((b) => <button key={b.id} type="button" onClick={() => toca(b.id)} aria-label={b.texto} aria-current={b.id === vista ? 'page' : undefined}><b.Icono size={22} strokeWidth={2.1} />{b.id === vista && b.texto}</button>)}
    </nav>
  );
}
