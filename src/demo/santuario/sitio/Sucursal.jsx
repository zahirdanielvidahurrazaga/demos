import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { DIAS, SUCURSALES, hora } from '../sucursales';
import Cabeza from './Cabeza';
import { DICE, Donde, Lugar, Nombre } from './Lugares';
import Planes from './Planes';
import Seguimiento from './Seguimiento';
import Recuperacion from './Recuperacion';
import Semana from './Semana';
import { pideVisita } from './Visita';
import { useCierres } from './cierres';
import { Logo, Titulo, clasesDe, enMin, proxima, useAhora, useAsoma } from './piezas';
import './sitio.css';
import './diseno.css';

// LA PÁGINA DE CADA SUCURSAL. Todo lo de esa sucursal y nada de las otras: se puede poner en la biografía de su propio Instagram.
const S = '/santuario/secciones'; const G = '/santuario/lugares';
const MENU = { santuario: [['horarios', 'Horarios', `${S}/clases.webp`, 78], ['planes', 'Planes', `${S}/fuerza.webp`], ['llegar', 'Cómo llegar', `${S}/abierto.webp`]], elite: [['personal', 'Entrenamiento personal', `${S}/personal.webp`, 86], ['recuperacion', 'Recuperación', `${G}/spa-h.webp`], ['horarios', 'Horarios', `${G}/elite-h.webp`, 0], ['planes', 'Planes', `${G}/sauna.webp`], ['llegar', 'Cómo llegar', `${G}/agua-h.webp`]], cancun: [['clases', 'Clases', `${S}/cancun-0.webp`], ['llegar', 'Cómo llegar', `${S}/cancun-2.webp`]] };
const FIJOS = { santuario: ['horarios', 'planes', 'llegar'], elite: ['personal', 'horarios', 'planes'], cancun: ['clases', 'llegar'] }; // los que van en la barra; los demás, en el menú
const CLASES = [['Calistenia', 'Entrenamiento de fuerza con tu propio peso: dominadas, fondos, lagartijas y sentadillas. Sirve para empezar desde cero y para seguir avanzando.'], ['Hyrox', 'Preparación para esta competencia, que combina ocho tramos de carrera con ocho estaciones de trabajo, como remo, trineo y zancadas con peso.'], ['Kids', 'Clases para niños. Aprenden a colgarse, saltar y mantener el equilibrio con un coach.']];

function Proxima({ s }) {
  const t = useAhora(); const cierra = useCierres(s.id); if (!s.clases) return null; const x = proxima(s, t, cierra); if (!x) return null;
  return <p className="st-prox">Próxima clase: {x.faltan === 0 ? 'hoy' : x.faltan === 1 ? 'mañana' : `el ${DIAS[x.dia].toLowerCase()}`} a las {hora(x.clase[0])}</p>;
}
/** Si está abierto a esta hora y hasta cuándo, contando clases, gimnasio abierto y los días que cierra Dirección. */
function Estado({ s }) {
  const t = useAhora(); const cierra = useCierres(s.id); if (!s.clases) return null;
  const de = (dia, d) => { if (cierra(d)) return null; const l = [...clasesDe(s, dia).map(([a, b]) => [enMin(a), enMin(b)])]; const g = dia < 5 ? s.abierto.semana : dia === 5 ? s.abierto.sabado : s.abierto.domingo; if (g) l.push([enMin(g[0]), enMin(g[1])]); return l.length ? [Math.min(...l.map((x) => x[0])), Math.max(...l.map((x) => x[1]))] : null; };
  const txt = (m) => hora(`${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`); const hoy = de(t.dia, 0); if (hoy && t.min >= hoy[0] && t.min < hoy[1]) return <p className="sl-estado si"><i />Abierto. Cierra a las {txt(hoy[1])}</p>;
  for (let d = hoy && t.min < hoy[0] ? 0 : 1; d < 8; d += 1) { const x = de((t.dia + d) % 7, d); if (x) return <p className="sl-estado"><i />Cerrado. Abre {d === 0 ? 'hoy' : d === 1 ? 'mañana' : `el ${DIAS[(t.dia + d) % 7].toLowerCase()}`} a las {txt(x[0])}</p>; }
  return null;
}
function Llegar({ s }) {
  const [ref, asoma] = useAsoma();
  return (
    <section id="llegar" ref={ref} className={`st-sec st-llegar ${asoma}`} aria-label="Cómo llegar">
      <img className="sl-fondo" src={`/santuario/secciones/fondo-${s.id}.webp`} alt="" loading="lazy" draggable="false" />
      <Titulo texto={s.llegar}>Cómo llegar</Titulo>
      <div className="sl-tarjeta"><Estado s={s} /><address>{s.direccion}</address>
        <dl>{s.abre && <div><dt>Horario</dt><dd>{s.abre.map((x) => <span key={x}>{x}</span>)}</dd></div>}<div><dt>Instagram</dt><dd><a href={`https://www.instagram.com/${s.instagram}/`} target="_blank" rel="noreferrer">@{s.instagram}</a></dd></div></dl>
        <a className="st-boton" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.direccion)}`} target="_blank" rel="noreferrer">Abrir en Google Maps <ArrowUpRight size={18} /></a></div>
    </section>
  );
}

function Clases({ visita }) {
  const [ref, asoma] = useAsoma(); const [va, setVa] = useState(null);
  return (
    <section id="clases" ref={ref} className={`st-sec st-clases ${asoma}`} aria-label="Clases"><Titulo texto="Se entrena de lunes a sábado con un coach. Los horarios se publican cada semana en su Instagram.">Clases</Titulo><ul className="sd-tres">{CLASES.map(([n, t], i) => <li key={n} className={`${va === i ? 'va' : va !== null ? 'no' : ''}`} style={{ '--i': i }} onPointerEnter={(e) => e.pointerType === 'mouse' && setVa(i)} onPointerLeave={() => setVa(null)}><div className="sd-foto"><img src={`/santuario/secciones/cancun-${i}.webp`} alt="" loading="lazy" draggable="false" /></div><div className="sd-dice"><h3>{n}</h3><p>{t}</p></div></li>)}</ul><div className="st-gratis"><Titulo nivel="h3" texto="Vienes, conoces el lugar y entrenas una clase completa sin pagar. Solo aparta el día para que te reciban.">Tu primera clase es gratis</Titulo><button type="button" className="st-boton" onClick={visita}>Aparta tu clase</button></div></section>
  );
}

export default function Sucursal({ id, alInicio }) {
  const s = SUCURSALES[id]; const visita = () => pideVisita({ de: id, fija: true });
  return (
    <main className={`st st-suya ${id === 'elite' ? 'e' : id === 'cancun' ? 'c' : 's'}`}>
      <Cabeza de={id} enlaces={MENU[id]} fijos={FIJOS[id]} alInicio={alInicio} visita={{ de: id, fija: true }} />
      <section className={`st-entrada ${id} asoma dentro`}><Lugar id={id} /><div><h1><Nombre id={id} /></h1><Donde id={id} /><p>{DICE[id]}</p><Proxima s={s} /></div></section>
      {id === 'elite' && <><Seguimiento /><Recuperacion /></>}
      {s.clases && <><Semana s={s} /><Planes s={s} /></>}
      {id === 'cancun' && <Clases visita={visita} />}
      <Llegar s={s} />
      <footer className="st-pie">{id !== 'cancun' && <Logo de={id} />}<Titulo nivel="h2" texto="Escoge el día y la hora. Te recibe un coach y conoces a la comunidad.">Agenda tu visita</Titulo><button type="button" className="st-boton" onClick={visita}>Agenda tu visita</button></footer>
    </main>
  );
}
