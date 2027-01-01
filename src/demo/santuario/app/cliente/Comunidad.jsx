import { Check, ChevronRight, UserPlus } from 'lucide-react';
import { toque } from '../../../arda/app/nativo';
import { hora, pesos } from '../../sucursales';
import { PREMIO } from '../tienda';
import { Reto } from './Avance';
import { adentro, voyA } from '../almacen';
import Icono from './Iconos';
import { HORAS, ahorita, dice } from '../dia';

// COMUNIDAD. Lo que se hace junto con los demás: el reto (Santuario), quién está ahorita, las fechas del gimnasio e invitar a alguien. En Santuario y en Cancún es una pestaña; en Elite se abre desde Hoy.
const NIVEL = { tranquilo: 'Está tranquilo', normal: 'Hay gente, pero se entrena bien', lleno: 'Está lleno' };
const horaCorta = (h) => hora(`${h}:00`, true);
export function BarrasGente({ a }) { return <div className="sc-barras" role="img" aria-label="Personas por hora">{HORAS.map((h, k) => <i key={h} className={k === a.i ? 'ya' : ''} style={{ '--v': a.g[k] / a.max }}>{(h % 3 === 0) && <span>{horaCorta(h).replace('.m.', 'm')}</span>}</i>)}</div>; }
export function Gente({ s, t, suc }) {
  const a = ahorita(suc, t); const n = adentro(s, suc); const antes = !a.abierto && a.i < 0 && a.calma !== null; const manana = antes ? a : ahorita(suc, { dia: (t.dia + 1) % 7, min: 0 });
  return (
    <section className="sc-tarjeta"><h2>Quién está entrenando</h2>
      <p>{a.abierto ? <><b>{n === 0 ? 'Nadie en este momento' : n === 1 ? 'Una persona en este momento' : `${n} personas en este momento`}.</b> {NIVEL[a.nivel]}.{a.calma !== null && ` Lo que queda de hoy, lo más tranquilo es a las ${horaCorta(a.calma)}`}</> : <><b>Ahorita está cerrado.</b>{manana.calma !== null && ` ${antes ? 'Hoy' : 'Mañana'} lo más tranquilo es a las ${horaCorta(manana.calma)}`}</>}</p><BarrasGente a={a.abierto ? a : manana} /></section>
  );
}
/** Lo que viene: a los eventos se les dice «Voy»; abajo, los días que cierra. */
export function Fechas({ yo, s, fechas }) {
  const eventos = fechas.filter((f) => f.tipo === 'evento' && f.id !== 'reto'); const cierra = fechas.filter((f) => f.tipo === 'cerrado').slice(0, 2);
  return (
    <section className="sc-tarjeta"><h2>Lo que viene</h2>
      {eventos.map((f) => { const [d, m] = dice(f.k, 'corto').split(' '); const voy = (s.voy[yo.id] || []).includes(`${f.k}|${f.id}`); return <article key={f.id} className="cu-evento"><time dateTime={f.k}><b>{d}</b>{m}</time><p><b>{f.titulo}</b>{dice(f.k).split(' ')[0]}</p><button type="button" aria-pressed={voy} aria-label={`Voy a ${f.titulo}`} onClick={() => { toque(); voyA(yo.id, f.k, f.id); }}>{voy && <Check size={16} strokeWidth={2.6} />}Voy</button></article>; })}
      {cierra.length > 0 && <ul className="sc-fechas">{cierra.map((f) => <li key={f.id}><b>{dice(f.k, 'corto')}</b><span>Cerrado. {f.titulo}</span></li>)}</ul>}</section>
  );
}
export function Invita({ alInvita }) { return <button type="button" className="cu-invita" onClick={() => { toque(); alInvita(); }}><UserPlus size={22} strokeWidth={1.6} /><span><b>Invita a alguien</b>Te abonamos {pesos(PREMIO)} cuando se inscriba</span><ChevronRight size={18} strokeWidth={1.8} /></button>; }
/** En Elite la comunidad no va en la barra: es esta línea de Hoy, con cuántos entrenan ahorita y lo que sigue. */
export function LineaComunidad({ s, t, suc, fechas, alAbrir }) {
  const n = ahorita(suc, t).abierto ? adentro(s, suc) : 0; const f = fechas.find((x) => x.tipo === 'evento');
  return <button type="button" className="cu-linea" onClick={() => { toque(); alAbrir(); }}><i className={n ? 'vivo' : ''}>{n || <Icono de="comunidad" t={24} />}</i><span><b>Comunidad</b>{n ? `${n === 1 ? 'Una persona entrena' : `${n} personas entrenan`} en este momento` : 'Quién está y lo que viene'}{f && <><br />{f.titulo}, {dice(f.k, 'corto')}</>}</span><ChevronRight size={18} strokeWidth={1.8} /></button>;
}
export default function Comunidad({ yo, s, t, fechas, alInvita }) {
  const reto = yo.suc === 'santuario';
  return <><header className="sc-alto"><h1>Comunidad</h1><p>{reto ? 'Entrena con los demás, súmate al reto y trae a quien quieras.' : 'Ve quién está, súmate a lo que viene y trae a quien quieras.'}</p></header>{reto && <Reto yo={yo} />}<Fechas yo={yo} s={s} fechas={fechas} /><Gente s={s} t={t} suc={yo.suc} /><Invita alInvita={alInvita} /></>;
}
