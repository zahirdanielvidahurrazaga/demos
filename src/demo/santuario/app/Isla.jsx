import { useEffect, useState } from 'react';
import { Check, Dumbbell, Watch, X } from 'lucide-react';
import { toque } from '../../arda/app/nativo';
import Fijo from './Fijo';
import { useIsla } from './isla';

const reloj = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const Aro = ({ u }) => <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="10" pathLength="1" style={{ strokeDashoffset: 1 - u }} /></svg>;
function useYa(ms) { const [ya, setYa] = useState(() => Date.now()); useEffect(() => { const i = setInterval(() => setYa(Date.now()), ms); return () => clearInterval(i); }, [ms]); return ya; }
/** El descanso: chico enseña cuánto falta; al tocarlo se abre para darle más tiempo o terminarlo. */
function Descanso({ q, abre, alAbrir }) {
  const ya = useYa(200); const s = Math.max(0, (q.hasta - ya) / 1000); const u = Math.min(1, s / q.total); const t = reloj(Math.ceil(s));
  return abre ? <div key="g" className="tn-abierta"><Aro u={u} /><div><small>Descansa</small><b><Fijo t={t} /></b></div><button type="button" onClick={() => { toque(); q.alMas(); }}>+15 s</button><button type="button" aria-label="Terminar el descanso" onClick={() => { toque(); q.alFin(); }}><X size={20} strokeWidth={2.6} /></button></div>
    : <button key="c" type="button" className="tn-dentro" aria-label={`Descanso, faltan ${t}. Abrir`} onClick={() => { toque(); alAbrir(); }}><Aro u={u} /><b><Fijo t={t} /></b></button>;
}
function Sesion({ q }) { const ya = useYa(1000); return <button type="button" className="tn-dentro" aria-label="Volver a tu sesión" onClick={q.alTocar}><span><Dumbbell size={17} strokeWidth={2.2} /><em>{q.van}/{q.total}</em></span><b><Fijo t={reloj(Math.max(0, Math.round((ya - q.desde) / 1000)))} /></b></button>; }
/** La isla del teléfono de muestra. Crece con lo que pasa en la app y se toca para volver ahí. */
export default function Isla() {
  const q = useIsla(); const tipo = q?.tipo || ''; const [abre, setAbre] = useState(false); if (abre && tipo !== 'descanso') setAbre(false);
  useEffect(() => { if (!abre) return undefined; const i = setTimeout(() => setAbre(false), 5200); return () => clearTimeout(i); }, [abre, q]); // se cierra sola si no la tocan
  return (
    <div className={`tn-isla ${tipo} ${abre ? 'abre' : ''}`} role={q ? 'status' : undefined} aria-hidden={!q}>
      {tipo === 'descanso' ? <Descanso q={q} abre={abre} alAbrir={() => setAbre(true)} /> : tipo === 'sesion' ? <Sesion q={q} /> : q && <span key={q.n} className="tn-dentro"><i>{tipo === 'reloj' ? <Watch size={17} /> : <Check size={17} strokeWidth={3.4} />}</i><b>{q.t}</b></span>}</div>
  );
}
