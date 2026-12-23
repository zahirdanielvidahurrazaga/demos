import { Camera, Flashlight } from 'lucide-react';
import { ahora, isoDe, fechaLarga } from '../datos';
import { acomodo, mayus, mesaDe } from '../centro/cuentas';
import { Flama } from '../marca';
import { archivoDe } from '../cuadros';
import { isla, toque, useTic } from './nativo';
import { Falta } from './partes';

// ── LA PANTALLA BLOQUEADA: doce minutos antes, el pase ya está ahí ──────────
export default function Bloqueo({ e, r, n, alAbrir }) {
  useTic(5000);
  const d = new Date(ahora());
  const abrir = () => { toque(18); isla({ k: 'cara' }); setTimeout(() => { isla(null); alAbrir(); }, 820); };
  return (
    <div className="ap-bloqueo" style={{ backgroundImage: `url(/arda/cuadros/grande/${archivoDe(n.obra.nombre)}.webp)` }}>
      <div className="hora"><p>{mayus(fechaLarga(isoDe(d)))}</p><b>{d.getHours() % 12 || 12}:{String(d.getMinutes()).padStart(2, '0')}</b></div>
      <button type="button" className="ap-envivo" onClick={abrir}>
        <span className="cab"><Flama alto={17} /> Casa Arda <small><Falta n={n} /></small></span>
        <span className="cuerpo"><img src={`/arda/cuadros/${archivoDe(n.obra.nombre)}.webp`} alt="" /><span><b>Ya puedes subir</b><small>{mesaDe(n, acomodo(e, n), r)}, {r.personas === 1 ? 'tu lugar' : `${r.personas} lugares`}</small></span></span>
        <span className="boton">Enseñar mi pase</span>
      </button>
      <span className="izq" aria-hidden="true"><Flashlight size={20} strokeWidth={1.7} /></span><span className="der" aria-hidden="true"><Camera size={20} strokeWidth={1.7} /></span>
    </div>
  );
}
