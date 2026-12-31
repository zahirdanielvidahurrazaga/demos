import { useState } from 'react';
import { MapPin, Plus } from 'lucide-react';
import Telefono from '../app/Telefono';
import { ORDEN, SUCURSALES } from '../sucursales';
import Portada from '../portadas/Portada';
import Cabeza from './Cabeza';
import Comunidad from './Comunidad';
import Ejercicios from './Ejercicios';
import Lugares from './Lugares';
import Neon from './Neon';
import { pideVisita } from './Visita';
import { Rutina } from './Seguimiento';
import { Titulo, useAsoma } from './piezas';
import './sitio.css';
import './diseno.css';

// EL INICIO. En orden: qué es la calistenia, qué ejercicios se entrenan, qué servicios hay, qué se hace en comunidad, dónde están y las preguntas que hace todo el que llega. Cada parte abre igual: un título que dice
// de qué se trata y un párrafo que lo explica (Zahir, 29-dic: «títulos y párrafos adecuados y no conceptuales»). Horarios y precios viven en la página de cada sucursal (Sucursal.jsx).
const S = '/santuario/secciones'; const FIJOS = ['comunidad', 'sucursales'];
const ENLACES = [['calistenia', 'Calistenia', `${S}/fuerza.webp`], ['ejercicios', 'Ejercicios', '/santuario/ejercicios/frontAhora.webp'], ['servicios', 'Servicios', `${S}/personal.webp`, 86], ['comunidad', 'Comunidad', `${S}/clases.webp`, 78], ['sucursales', 'Sucursales', `${S}/abierto.webp`], ['preguntas', 'Preguntas', `${S}/tecnica.webp`]];

// Tres fotos altas, juntas. La que se toca o se señala se abre; las otras se hacen a un lado. En «Técnica» se dibuja la línea que el coach corrige: hombro, cadera y tobillo.
const TRES = [
  ['fuerza', 'Fuerza', 'Aprendes a jalar, empujar y sostener tu propio peso. Trabajas varios músculos en cada ejercicio, no uno por uno.'],
  ['tecnica', 'Técnica', 'Un coach revisa tu postura en cada clase y te corrige antes de subir la dificultad, para que avances sin lastimarte.'],
  ['niveles', 'Para todos los niveles', 'Cada ejercicio tiene una versión más fácil y otra más difícil. En la misma clase entrena quien empieza y quien ya compite.'],
];
function Calistenia() {
  const [ref, asoma] = useAsoma(); const [va, setVa] = useState(null);
  return (
    <section id="calistenia" ref={ref} className={`st-sec st-que ${asoma}`} aria-label="Qué es la calistenia">
      <Titulo texto="Es entrenamiento de fuerza con el peso de tu propio cuerpo. En lugar de máquinas se usan barras, anillas, paralelas y el piso, con ejercicios como dominadas, fondos, lagartijas y sentadillas.">¿Qué es la <b className="st-roja">calistenia</b>?</Titulo>
      <ul className="sd-tres" onPointerLeave={() => setVa(null)}>{TRES.map(([id, n, t], i) => (
        <li key={id} className={`${id} ${va === i ? 'va' : va !== null ? 'no' : ''}`} style={{ '--i': i }} onPointerEnter={(e) => e.pointerType === 'mouse' && setVa(i)}>
          <div className="sd-foto"><img src={`/santuario/secciones/${id}.webp`} alt="" loading="lazy" draggable="false" />{id === 'tecnica' && <svg viewBox="0 0 1200 1420" aria-hidden="true"><path d="M350 697 L925 745" /><circle cx="350" cy="697" r="13" /><circle cx="610" cy="719" r="13" /><circle cx="925" cy="745" r="13" /></svg>}</div>
          <div className="sd-dice"><h3>{n}</h3><p>{t}</p></div>
        </li>
      ))}</ul>
    </section>
  );
}

// Los servicios se apilan: cada uno llena la pantalla con su foto y el siguiente se le sube encima.
const SERVICIOS = [
  ['clases', 'Clases en grupo', 'Las dirige un coach y duran hora y media. Cada día se trabaja una parte distinta del cuerpo. No se aparta lugar: llegas a la hora de la clase y entrenas.', ORDEN],
  ['abierto', 'Gimnasio abierto', 'Usas las barras, las anillas y el equipo a la hora que quieras, con tu propia rutina. Es para alumnos que ya entrenan por su cuenta.', ['elite', 'santuario']],
  ['personal', 'Entrenamiento personal', 'Un coach revisa cómo estás, arma tu programa y entrena contigo. Tus sesiones, tus pesos y tus avances quedan en la app.', ['elite', 'santuario']],
  ['linea', 'Programación en línea', 'Recibes tu rutina en la app, marcas lo que hiciste y mandas video de tus series para que tu coach las corrija. Sirve si vives en otra ciudad o viajas mucho.', []],
  ['kids', 'Kids', 'Clases para niños de 6 a 12 años. Aprenden a colgarse, saltar, rodar y mantener el equilibrio, con un coach.', ['elite', 'cancun']],
];
function Servicios({ alEntrar }) {
  return (
    <section id="servicios" className="st-sec st-serv" aria-label="Servicios">
      <Titulo texto="Puedes entrenar en grupo, por tu cuenta o con un coach para ti. Si no sabes cuál te conviene, agenda una visita y lo platicas con un coach.">Servicios</Titulo>
      <ul className="sd-pila">{SERVICIOS.map(([id, n, t, d], i) => (
        <li key={id} className={id} style={{ '--i': i }}><article>
          {id === 'linea' ? <div className="sd-tel"><Telefono><Rutina /></Telefono></div> : <img src={`/santuario/secciones/${id}.webp`} alt="" loading="lazy" draggable="false" />}
          <div className="sd-dice"><h3>{n}</h3><p>{t}</p><div className="sd-donde">{d.map((k) => <button key={k} type="button" onClick={() => alEntrar(k)}><MapPin size={16} strokeWidth={2.2} />{SUCURSALES[k].nombre}</button>)}{!d.length && <span>En línea</span>}</div></div>
        </article></li>
      ))}</ul>
    </section>
  );
}

const PREGUNTAS = [
  ['¿Puedo entrar si nunca he entrenado?', 'Sí. En tu primera clase el coach revisa qué puedes hacer hoy y te da la versión del ejercicio que te toca. No necesitas hacer ni una dominada para empezar.'],
  ['¿Tengo que apartar lugar para las clases?', 'No. Las clases no llevan cupo: llegas a la hora que empieza y entrenas. Lo único que se agenda es tu primera visita, para recibirte.'],
  ['¿Qué necesito llevar?', 'Ropa cómoda, tenis, una toalla y agua. Llega diez minutos antes para que conozcas el lugar y al coach.'],
  ['¿Cuánto cuesta?', 'Depende de la sucursal y de cuántas veces entrenes a la semana. Los planes y sus precios están en la página de cada sucursal.'],
  ['¿Cómo veo mis avances?', 'En la app. Ahí está tu rutina del día, marcas tus series, ves tus medidas y sabes cuánto te falta para cada ejercicio.'],
];
function Preguntas() {
  const [ref, asoma] = useAsoma();
  return (
    <section id="preguntas" ref={ref} className={`st-sec st-preg ${asoma}`} aria-label="Preguntas frecuentes">
      <div className="sd-cuelga" aria-hidden="true"><i className="sd-barra" /><img src="/santuario/camino/colgado.webp" alt="" loading="lazy" draggable="false" /></div>
      <div className="sd-dudas"><Titulo texto="Lo que más nos preguntan antes de venir por primera vez. Si tu duda no está aquí, escríbenos por Instagram.">Preguntas frecuentes</Titulo>
        <div>{PREGUNTAS.map(([p, r], i) => <details key={p} name="st-preg" open={i === 0}><summary>{p}<Plus size={24} /></summary><p>{r}</p></details>)}</div></div>
    </section>
  );
}

function Cierre({ alEntrar }) {
  const [ref, asoma] = useAsoma('0px 0px -10% 0px');
  return (
    <footer ref={ref} className={`st-cierre ${asoma}`}>
      <div className="st-ven"><Titulo texto="Conoces el lugar, platicas con un coach y entrenas una clase con la comunidad. Escoge la sucursal, el día y la hora.">Agenda tu visita</Titulo><button type="button" className="st-boton" onClick={() => pideVisita()}>Agenda tu visita</button></div>
      <Neon />
      <ul>{ORDEN.map((k) => SUCURSALES[k]).map((s) => <li key={s.id}><h3>{s.nombre}</h3><p>{s.direccion}</p><button type="button" onClick={() => alEntrar(s.id)}>Ver la página</button><a href={`https://www.instagram.com/${s.instagram}/`} target="_blank" rel="noreferrer">@{s.instagram}</a></li>)}</ul>
    </footer>
  );
}
export default function Sitio({ alEntrar }) { return <><Cabeza enlaces={ENLACES} fijos={FIJOS} aElite={() => alEntrar('elite')} /><Portada /><main className="st"><Calistenia /><Ejercicios /><Servicios alEntrar={alEntrar} /><Comunidad /><Lugares alEntrar={alEntrar} /><Preguntas /><Cierre alEntrar={alEntrar} /></main></>; }
