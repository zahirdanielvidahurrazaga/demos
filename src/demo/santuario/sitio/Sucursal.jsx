import { ArrowUpRight } from 'lucide-react';
import { DIAS, SUCURSALES, hora } from '../sucursales';
import Cabeza from './Cabeza';
import { DICE, Donde, Lugar, Nombre } from './Lugares';
import Planes from './Planes';
import Seguimiento from './Seguimiento';
import Semana from './Semana';
import { pideVisita } from './Visita';
import { useCierres } from './cierres';
import { Logo, Titulo, proxima, useAhora, useAsoma } from './piezas';

// LA PÁGINA DE CADA SUCURSAL. Todo lo de esa sucursal y nada de las otras: se puede poner en la biografía de su propio Instagram.
const MENU = { santuario: [['horarios', 'Horarios'], ['planes', 'Planes'], ['llegar', 'Cómo llegar']], elite: [['personal', 'Entrenamiento personal'], ['recuperacion', 'Recuperación'], ['horarios', 'Horarios'], ['planes', 'Planes'], ['llegar', 'Cómo llegar']], cancun: [['clases', 'Clases'], ['llegar', 'Cómo llegar']] };
const CLASES = [['Calistenia', 'Entrenamiento de fuerza con tu propio peso: dominadas, fondos, lagartijas y sentadillas. Sirve para empezar desde cero y para seguir avanzando.'], ['Hyrox', 'Preparación para esta competencia, que combina ocho tramos de carrera con ocho estaciones de trabajo, como remo, trineo y zancadas con peso.'], ['Kids', 'Clases para niños. Aprenden a colgarse, saltar y mantener el equilibrio con un coach.']];

function Proxima({ s }) {
  const t = useAhora(); const cierra = useCierres(s.id); if (!s.clases) return null; const x = proxima(s, t, cierra); if (!x) return null;
  return <p className="st-prox">Próxima clase: {x.faltan === 0 ? 'hoy' : x.faltan === 1 ? 'mañana' : `el ${DIAS[x.dia].toLowerCase()}`} a las {hora(x.clase[0])}</p>;
}
function Llegar({ s }) {
  const [ref, asoma] = useAsoma();
  return (
    <section id="llegar" ref={ref} className={`st-sec st-llegar ${asoma}`} aria-label="Cómo llegar">
      <Titulo texto={s.llegar}>Cómo llegar</Titulo>
      <dl><div><dt>Dirección</dt><dd>{s.direccion}</dd></div>{s.abre && <div><dt>Horario</dt><dd>{s.abre.map((x) => <span key={x}>{x}</span>)}</dd></div>}<div><dt>Instagram</dt><dd><a href={`https://www.instagram.com/${s.instagram}/`} target="_blank" rel="noreferrer">@{s.instagram}</a></dd></div></dl>
      <a className="st-boton" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.direccion)}`} target="_blank" rel="noreferrer">Abrir en Google Maps <ArrowUpRight size={18} /></a>
    </section>
  );
}
function Recuperacion() {
  const [ref, asoma] = useAsoma();
  return <section id="recuperacion" ref={ref} className={`st-agua ${asoma}`} aria-label="Recuperación"><Lugar id="agua" /><Titulo texto="Al terminar de entrenar puedes entrar al sauna y a la tina de agua fría. Ayudan a que los músculos se recuperen y a llegar mejor a la siguiente sesión. Vienen incluidos en los planes de Clases y Full Access.">Sauna y agua fría</Titulo></section>;
}

export default function Sucursal({ id, alInicio }) {
  const s = SUCURSALES[id]; const visita = () => pideVisita({ de: id, fija: true });
  return (
    <main className={`st st-suya ${id === 'elite' ? 'e' : id === 'cancun' ? 'c' : 's'}`}>
      <Cabeza de={id} enlaces={MENU[id]} alInicio={alInicio} visita={{ de: id, fija: true }} />
      <section className={`st-entrada ${id} asoma dentro`}><Lugar id={id} /><div><h1><Nombre id={id} /></h1><Donde id={id} /><p>{DICE[id]}</p><Proxima s={s} /></div></section>
      {id === 'elite' && <><Seguimiento /><Recuperacion /></>}
      {s.clases && <><Semana s={s} /><Planes s={s} /></>}
      {id === 'cancun' && <section id="clases" className="st-sec st-clases"><Titulo texto="Se entrena de lunes a sábado con un coach. Los horarios se publican cada semana en su Instagram.">Clases</Titulo><ul>{CLASES.map(([n, t]) => <li key={n}><h3>{n}</h3><p>{t}</p></li>)}</ul><div className="st-gratis"><Titulo nivel="h3" texto="Vienes, conoces el lugar y entrenas una clase completa sin pagar. Solo aparta el día para que te reciban.">Tu primera clase es gratis</Titulo><button type="button" className="st-boton" onClick={visita}>Aparta tu clase</button></div></section>}
      <Llegar s={s} />
      <footer className="st-pie">{id !== 'cancun' && <Logo de={id} />}<Titulo nivel="h2" texto="Escoge el día y la hora, y te recibe un coach.">Agenda tu visita</Titulo><button type="button" className="st-boton" onClick={visita}>Agenda tu visita</button></footer>
    </main>
  );
}
