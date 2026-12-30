import { Plus } from 'lucide-react';
import { SUCURSALES } from '../sucursales';
import { integrado } from '../portadas/comun';
import Portada from '../portadas/Portada';
import Cabeza from './Cabeza';
import Ejercicios from './Ejercicios';
import Lugares from './Lugares';
import { pideVisita } from './Visita';
import { Logo, Titulo, useAsoma } from './piezas';
import './sitio.css';

// EL INICIO. En orden: qué es la calistenia, qué ejercicios se entrenan, qué servicios hay, dónde están y las preguntas que hace todo el que llega. Cada parte abre igual: un título que dice
// de qué se trata y un párrafo que lo explica (Zahir, 29-dic: «títulos y párrafos adecuados y no conceptuales»). Horarios y precios viven en la página de cada sucursal (Sucursal.jsx).
const ENLACES = [['calistenia', 'Calistenia'], ['ejercicios', 'Ejercicios'], ['servicios', 'Servicios'], ['sucursales', 'Sucursales'], ['preguntas', 'Preguntas']];

function Calistenia() {
  const [ref, asoma] = useAsoma();
  return (
    <section id="calistenia" ref={ref} className={`st-sec st-que ${asoma}`} aria-label="Qué es la calistenia">
      <Titulo texto="Es entrenamiento de fuerza con el peso de tu propio cuerpo. En lugar de máquinas se usan barras, anillas, paralelas y el piso, con ejercicios como dominadas, fondos, lagartijas y sentadillas.">¿Qué es la calistenia?</Titulo>
      <ul>
        <li><h3>Fuerza</h3><p>Aprendes a jalar, empujar y sostener tu propio peso. Trabajas varios músculos en cada ejercicio, no uno por uno.</p></li>
        <li><h3>Técnica</h3><p>Un coach revisa tu postura en cada clase y te corrige antes de subir la dificultad, para que avances sin lastimarte.</p></li>
        <li><h3>Para todos los niveles</h3><p>Cada ejercicio tiene una versión más fácil y otra más difícil. En la misma clase entrena quien empieza y quien ya compite.</p></li>
      </ul>
    </section>
  );
}

const SERVICIOS = [
  ['Clases en grupo', 'Las dirige un coach y duran hora y media. Cada día se trabaja una parte distinta del cuerpo. No se aparta lugar: llegas a la hora de la clase y entrenas.', 'Santuario, Elite y Cancún'],
  ['Gimnasio abierto', 'Usas las barras, las anillas y el equipo a la hora que quieras, con tu propia rutina. Es para alumnos que ya entrenan por su cuenta.', 'Santuario y Elite'],
  ['Entrenamiento personal', 'Un coach revisa cómo estás, arma tu programa y entrena contigo. Tus sesiones, tus pesos y tus avances quedan en la app.', 'Santuario y Elite'],
  ['Programación en línea', 'Recibes tu rutina en la app, marcas lo que hiciste y mandas video de tus series para que tu coach las corrija. Sirve si vives en otra ciudad o viajas mucho.', 'En línea'],
  ['Kids', 'Clases para niños de 6 a 12 años. Aprenden a colgarse, saltar, rodar y mantener el equilibrio, con un coach.', 'Elite y Cancún'],
];
function Servicios() {
  const [ref, asoma] = useAsoma();
  return (
    <section id="servicios" ref={ref} className={`st-sec st-serv ${asoma}`} aria-label="Servicios">
      <Titulo texto="Puedes entrenar en grupo, por tu cuenta o con un coach para ti. Si no sabes cuál te conviene, agenda una visita y lo platicas con un coach.">Servicios</Titulo>
      <ul>{SERVICIOS.map(([n, t, d]) => <li key={n}><h3>{n}</h3><p>{t}</p><span>{d}</span></li>)}</ul>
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
      <Titulo texto="Lo que más nos preguntan antes de venir por primera vez. Si tu duda no está aquí, escríbenos por Instagram.">Preguntas frecuentes</Titulo>
      <div>{PREGUNTAS.map(([p, r], i) => <details key={p} name="st-preg" open={i === 0}><summary>{p}<Plus size={24} /></summary><p>{r}</p></details>)}</div>
    </section>
  );
}

function Cierre({ alEntrar }) {
  const [ref, asoma] = useAsoma('0px 0px -10% 0px');
  return (
    <footer ref={ref} className={`st-cierre ${asoma} ${integrado() ? 'con-logo' : ''}`}>
      <div className="st-ven"><Titulo texto="Conoces el lugar, platicas con un coach y entrenas una clase. Escoge la sucursal, el día y la hora.">Agenda tu visita</Titulo><button type="button" className="st-boton" onClick={() => pideVisita()}>Agenda tu visita</button></div>
      {integrado() && <Logo />}
      <ul>{Object.values(SUCURSALES).map((s) => <li key={s.id}><h3>{s.nombre}</h3><p>{s.direccion}</p><button type="button" onClick={() => alEntrar(s.id)}>Ver la página</button><a href={`https://www.instagram.com/${s.instagram}/`} target="_blank" rel="noreferrer">@{s.instagram}</a></li>)}</ul>
    </footer>
  );
}
export default function Sitio({ alEntrar }) { return <><Cabeza enlaces={ENLACES} /><Portada /><main className="st"><Calistenia /><Ejercicios /><Servicios /><Lugares alEntrar={alEntrar} /><Preguntas /><Cierre alEntrar={alEntrar} /></main></>; }
