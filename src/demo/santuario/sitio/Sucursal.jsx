import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { DIAS, SUCURSALES, hora } from '../sucursales';
import { DICE, Lugar, Nombre } from './Entradas';
import Planes from './Planes';
import Seguimiento from './Seguimiento';
import Semana from './Semana';
import { pideVisita } from './Visita';
import { proxima, useAhora, useAsoma } from './piezas';

// LA PÁGINA DE CADA SUCURSAL. Todo lo de esa sucursal y nada de las otras: se puede poner en la biografía de su propio Instagram.
// Santuario: qué toca hoy, planes y cómo llegar. Elite: tu coach, sauna y agua fría, horarios, planes y cómo llegar. Cancún: qué se entrena, primera clase gratis y cómo llegar.
const MENU = { santuario: [['horarios', 'Horarios'], ['planes', 'Planes'], ['llegar', 'Cómo llegar']], elite: [['coaches', 'Tu coach'], ['horarios', 'Horarios'], ['planes', 'Planes'], ['llegar', 'Cómo llegar']], cancun: [['clases', 'Clases'], ['llegar', 'Cómo llegar']] };
const CLASES = [['Calistenia', 'Dominadas, fondos y tu propio peso, desde cero.'], ['Hyrox', 'Correr y cargar, para competir o para retarte.'], ['Kids', 'Para que los niños también se cuelguen.']];

function Proxima({ s }) {
  const t = useAhora(); if (!s.clases) return null; const x = proxima(s, t); if (!x) return null;
  return <p className="st-prox">La próxima clase es {x.faltan === 0 ? 'hoy' : x.faltan === 1 ? 'mañana' : `el ${DIAS[x.dia].toLowerCase()}`} a las {hora(x.clase[0])}</p>;
}
function Llegar({ s }) {
  const [ref, asoma] = useAsoma();
  return (
    <section ref={ref} className={`st-llegar ${asoma}`} aria-label="Cómo llegar" data-ancla="llegar">
      <h2>{s.zona}</h2><p>{s.direccion}</p>
      <div><a className="st-boton" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.direccion)}`} target="_blank" rel="noreferrer">Cómo llegar <ArrowUpRight size={18} /></a><a href={`https://www.instagram.com/${s.instagram}/`} target="_blank" rel="noreferrer">@{s.instagram}</a></div>
    </section>
  );
}
function Agua() { const [ref, asoma] = useAsoma(); return <section ref={ref} className={`st-agua ${asoma}`} aria-label="Sauna y agua fría"><Lugar id="agua" /><h2>Al terminar,<br />sauna y agua fría.</h2></section>; }

export default function Sucursal({ id, alInicio }) {
  const s = SUCURSALES[id]; const [dice] = DICE[id]; const baja = (a) => document.querySelector(`[data-ancla='${a}']`)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); const visita = () => pideVisita({ de: id, fija: true });
  return (
    <main className={`st st-suya ${id === 'elite' ? 'e' : id === 'cancun' ? 'c' : 's'}`}>
      <header className="st-cab"><button type="button" onClick={alInicio}><ArrowLeft size={18} /> Inicio</button><nav>{MENU[id].map(([a, t]) => <button key={a} type="button" onClick={() => baja(a)}>{t}</button>)}</nav><button type="button" className="sn-cita" onClick={visita}>Agenda tu visita</button></header>
      <section className={`st-entrada ${id} asoma dentro`}><Lugar id={id} /><div><h1><Nombre id={id} /></h1><p>{dice}</p><Proxima s={s} /></div></section>
      {id === 'elite' && <><div data-ancla="coaches"><Seguimiento /></div><Agua /></>}
      {s.clases && <div className={`st-mundo ${id === 'elite' ? 'e' : 's'}`}><div data-ancla="horarios"><Semana s={s} /></div><div data-ancla="planes"><Planes s={s} /></div></div>}
      {id === 'cancun' && <section className="st-clases" data-ancla="clases"><ul>{CLASES.map(([n, t]) => <li key={n}><b>{n}</b><span>{t}</span></li>)}</ul><div><h2>Tu primera clase es gratis.</h2><button type="button" className="st-boton" onClick={visita}>Aparta tu clase</button></div></section>}
      <Llegar s={s} />
      <footer className="st-pie"><p>Ven un día y entrena con nosotros.</p><button type="button" className="st-boton" onClick={visita}>Agenda tu visita</button></footer>
    </main>
  );
}
