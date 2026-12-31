import { ChevronRight, UserPlus } from 'lucide-react';
import { toque } from '../../../arda/app/nativo';
import { hora, pesos } from '../../sucursales';
import { PREMIO } from '../tienda';
import { Reto } from './Avance';
import { adentro } from '../almacen';
import { HORAS, ahorita, dice } from '../dia';

// COMUNIDAD. Lo que se hace junto con los demás: el reto del mes (Santuario), quién está ahorita, las fechas del gimnasio e invitar a alguien. En Santuario es una pestaña; en Elite y en Cancún, la última parte de Hoy.
const NIVEL = { tranquilo: 'Está tranquilo', normal: 'Hay gente, pero se entrena bien', lleno: 'Está lleno' };
const horaCorta = (h) => hora(`${h}:00`, true);
export function BarrasGente({ a }) { return <div className="sc-barras" role="img" aria-label="Personas por hora">{HORAS.map((h, k) => <i key={h} className={k === a.i ? 'ya' : ''} style={{ '--v': a.g[k] / a.max }}>{(h % 3 === 0) && <span>{horaCorta(h).replace('.m.', 'm')}</span>}</i>)}</div>; }
export function Gente({ s, t, suc }) {
  const a = ahorita(suc, t); const n = adentro(s, suc); const antes = !a.abierto && a.i < 0 && a.calma !== null; const manana = antes ? a : ahorita(suc, { dia: (t.dia + 1) % 7, min: 0 });
  return (
    <section className="sc-tarjeta"><h2>Quién está ahorita</h2>
      <p>{a.abierto ? <><b>{n === 0 ? 'Nadie ahorita' : n === 1 ? 'Una persona ahorita' : `${n} personas ahorita`}.</b> {NIVEL[a.nivel]}.{a.calma !== null && ` Lo que queda de hoy, lo más tranquilo es a las ${horaCorta(a.calma)}`}</> : <><b>Ahorita está cerrado.</b>{manana.calma !== null && ` ${antes ? 'Hoy' : 'Mañana'} lo más tranquilo es a las ${horaCorta(manana.calma)}`}</>}</p><BarrasGente a={a.abierto ? a : manana} /></section>
  );
}
export function Fechas({ fechas }) { return fechas.length > 0 && <section className="sc-tarjeta"><h2>Fechas del gimnasio</h2><ul className="sc-fechas">{fechas.map((f) => <li key={f.id}><b>{dice(f.k, 'corto')}</b><span>{f.titulo}{f.tipo === 'cerrado' ? '. Cerrado' : ''}</span></li>)}</ul></section>; }
export function Invita({ alInvita }) { return <button type="button" className="cu-invita" onClick={() => { toque(); alInvita(); }}><UserPlus size={22} strokeWidth={1.6} /><span><b>Invita a alguien</b>Te abonamos {pesos(PREMIO)} cuando se inscriba</span><ChevronRight size={18} strokeWidth={1.8} /></button>; }
/** La parte de comunidad al final de Hoy. */
export function ConLosDemas({ s, t, suc, fechas, alInvita }) { return <><header className="cu-alto"><h2>Comunidad</h2></header><Gente s={s} t={t} suc={suc} /><Fechas fechas={fechas} /><Invita alInvita={alInvita} /></>; }
export default function Comunidad({ yo, s, t, fechas, alInvita }) {
  return <><header className="sc-alto"><h1>Comunidad</h1><p>Entrena con los demás, súmate al reto y trae a quien quieras.</p></header><Reto yo={yo} /><Gente s={s} t={t} suc={yo.suc} /><Fechas fechas={fechas} /><Invita alInvita={alInvita} /></>;
}
