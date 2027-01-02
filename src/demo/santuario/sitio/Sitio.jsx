import { useEffect, useRef, useState } from 'react';
import { MapPin, Plus, X } from 'lucide-react';
import Telefono from '../app/Telefono';
import { ORDEN, SUCURSALES } from '../sucursales';
import Portada from '../portadas/Portada';
import Cabeza from './Cabeza';
import Coaches from './Coaches';
import Comunidad from './Comunidad';
import Ejercicios from './Ejercicios';
import Lugares from './Lugares';
import Neon from './Neon';
import { pidePromos } from './Promos';
import Trabaja from './Trabaja';
import { pideVisita } from './Visita';
import { Rutina } from './Seguimiento';
import { Titulo, useAsoma } from './piezas';
import './sitio.css';
import './diseno.css';

// EL INICIO. En orden: qué ejercicios se entrenan, qué servicios hay, quiénes son los coaches, qué se hace en comunidad, dónde están, las preguntas de todo el que llega y las vacantes. «¿Qué es la calistenia?» ya no va en la página: se abre desde el menú (Zahir, 1-ene). Cada parte abre igual: un título que dice
// de qué se trata y un párrafo que lo explica (Zahir, 29-dic: «títulos y párrafos adecuados y no conceptuales»). Horarios y precios viven en la página de cada sucursal (Sucursal.jsx).
const S = '/santuario/secciones'; const FIJOS = ['comunidad', 'sucursales'];
const ENLACES = [['ejercicios', 'Ejercicios', '/santuario/ejercicios/frontAhora.webp'], ['servicios', 'Servicios', `${S}/personal.webp`, 86], ['coaches', 'Coaches', '/santuario/coaches/sergio.webp'], ['comunidad', 'Comunidad', `${S}/clases.webp`, 78], ['sucursales', 'Sucursales', `${S}/abierto.webp`]];
export const pideCalistenia = () => window.dispatchEvent(new CustomEvent('sn-calistenia')); // eslint-disable-line react-refresh/only-export-components
const OTROS = [['¿Qué es la calistenia?', pideCalistenia], ['Promociones', pidePromos], ['Preguntas frecuentes', 'preguntas'], ['Trabaja con nosotros', 'trabaja']];

// Tres fotos altas, juntas. La que se toca o se señala se abre; las otras se hacen a un lado. En «Técnica» se dibuja la línea que el coach corrige: hombro, cadera y tobillo.
const TRES = [
  ['fuerza', 'Fuerza', 'Se aprende a jalar, empujar y sostener el propio peso. Cada ejercicio trabaja varios grupos musculares a la vez.'],
  ['tecnica', 'Técnica', 'Un coach revisa la postura en cada clase y la corrige antes de aumentar la dificultad, para avanzar con seguridad.'],
  ['niveles', 'Para todos los niveles', 'Cada ejercicio tiene variantes de menor y mayor dificultad. En una misma clase entrenan principiantes y avanzados.'],
];
function Calistenia() {
  const [ref, asoma] = useAsoma(); const [va, setVa] = useState(null);
  return (
    <section id="calistenia" ref={ref} className={`st-sec st-que ${asoma}`} aria-label="Qué es la calistenia">
      <Titulo texto="Es un entrenamiento de fuerza que utiliza el peso del propio cuerpo. En lugar de máquinas se trabaja con barras, anillas, paralelas y el piso, mediante ejercicios como dominadas, fondos, lagartijas y sentadillas.">¿Qué es la <b className="st-roja">calistenia</b>?</Titulo>
      <ul className="sd-tres" onPointerLeave={() => setVa(null)}>{TRES.map(([id, n, t], i) => (
        <li key={id} className={`${id} ${va === i ? 'va' : va !== null ? 'no' : ''}`} style={{ '--i': i }} onPointerEnter={(e) => e.pointerType === 'mouse' && setVa(i)}>
          <div className="sd-foto"><div><img src={`/santuario/secciones/${id}.webp`} alt="" loading="lazy" draggable="false" />{id === 'tecnica' && <svg viewBox="0 0 1200 1420" aria-hidden="true"><path d="M350 697 L925 745" /><circle cx="350" cy="697" r="13" /><circle cx="610" cy="719" r="13" /><circle cx="925" cy="745" r="13" /></svg>}</div></div>
          <div className="sd-dice"><h3>{n}</h3><p>{t}</p></div>
        </li>
      ))}</ul>
    </section>
  );
}

// Los servicios se apilan: cada uno llena la pantalla con su foto y el siguiente se le sube encima.
const SERVICIOS = [
  ['clases', 'Clases en grupo', 'Sesiones de hora y media dirigidas por un coach. Cada día se trabaja una parte distinta del cuerpo. No es necesario reservar lugar.', ORDEN],
  ['abierto', 'Gimnasio abierto', 'Uso libre de barras, anillas y equipo con tu propia rutina. Está dirigido a alumnos avanzados que entrenan de forma independiente.', ['elite', 'santuario']],
  ['personal', 'Entrenamiento personal', 'Un coach evalúa tu nivel, diseña tu programa y te acompaña en cada sesión. Tus cargas y tus avances quedan registrados en la app.', ['elite', 'santuario']],
  ['linea', 'Programación en línea', 'Recibes tu rutina en la app, registras cada sesión y envías videos para que tu coach corrija la técnica. Ideal si vives en otra ciudad o viajas con frecuencia.', []],
  ['kids', 'Kids', 'Clases para niñas y niños de 6 a 12 años. Desarrollan fuerza, coordinación y equilibrio con la guía de un coach.', ['elite', 'cancun']],
];
function Servicios({ alEntrar }) {
  return (
    <section id="servicios" className="st-sec st-serv" aria-label="Servicios">
      <Titulo texto="Entrena en grupo, por tu cuenta o con un coach personal. Si tienes dudas sobre cuál elegir, agenda una visita y recibe la orientación de un coach.">Servicios</Titulo>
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
  ['¿Puedo entrar si nunca he entrenado?', 'Sí. En tu primera clase, el coach valora tu nivel y te indica la variante adecuada de cada ejercicio. No necesitas experiencia ni condición física previa.'],
  ['¿Necesito reservar lugar para las clases?', 'No. Las clases no tienen cupo limitado: basta con llegar a la hora de inicio. Solo se agenda la primera visita, para recibirte.'],
  ['¿Qué necesito llevar?', 'Ropa cómoda, tenis, una toalla y agua. Te recomendamos llegar diez minutos antes para conocer las instalaciones y al coach.'],
  ['¿Cuánto cuesta?', 'El precio depende de la sucursal y del número de clases por semana. En la página de cada sucursal puedes consultar los planes, lo que incluyen y cómo se pagan.'],
  ['¿Cómo consulto mis avances?', 'En la app. Ahí encuentras tu rutina del día, el registro de tus series, tus medidas y tu progreso en cada ejercicio.'],
];
function Preguntas() {
  const [ref, asoma] = useAsoma();
  return (
    <section id="preguntas" ref={ref} className={`st-sec st-preg ${asoma}`} aria-label="Preguntas frecuentes">
      <div className="sd-cuelga" aria-hidden="true"><i className="sd-barra" /><img src="/santuario/camino/colgado.webp" alt="" loading="lazy" draggable="false" /></div>
      <div className="sd-dudas"><Titulo texto="Resolvemos las dudas más comunes antes de una primera visita. Si necesitas algo más, escríbenos por Instagram.">Preguntas frecuentes</Titulo>
        <div>{PREGUNTAS.map(([p, r], i) => <details key={p} name="st-preg" open={i === 0}><summary>{p}<Plus size={24} /></summary><p>{r}</p></details>)}</div></div>
    </section>
  );
}

function Cierre({ alEntrar }) {
  const [ref, asoma] = useAsoma('0px 0px -10% 0px');
  return (
    <footer ref={ref} className={`st-cierre ${asoma}`}>
      <div className="st-ven"><Titulo texto="Conoce las instalaciones, recibe la orientación de un coach y entrena una clase. Elige la sucursal, el día y la hora.">Agenda tu visita</Titulo><button type="button" className="st-boton" onClick={() => pideVisita()}>Agenda tu visita</button></div>
      <Neon />
      <ul>{ORDEN.map((k) => SUCURSALES[k]).map((s) => <li key={s.id}><h3>{s.nombre}</h3><p>{s.direccion}</p><button type="button" onClick={() => alEntrar(s.id)}>Ver la página</button><a href={`https://www.instagram.com/${s.instagram}/`} target="_blank" rel="noreferrer">@{s.instagram}</a></li>)}</ul>
    </footer>
  );
}
/** Se abre desde el menú y llena la pantalla. */
function QueEs() {
  const caja = useRef(null); const [va, setVa] = useState(false);
  useEffect(() => { const abre = () => { setVa(true); caja.current.showModal(); caja.current.scrollTo({ top: 0 }); }; window.addEventListener('sn-calistenia', abre); return () => window.removeEventListener('sn-calistenia', abre); }, []);
  return <dialog ref={caja} className="st-hoja" aria-label="Qué es la calistenia" onClose={() => setVa(false)}><button type="button" className="st-fuera" onClick={() => caja.current.close()}>Cerrar <X size={19} /></button>{va && <div className="st"><Calistenia /></div>}</dialog>;
}
export default function Sitio({ alEntrar }) { return <><Cabeza enlaces={ENLACES} otros={OTROS} fijos={FIJOS} aElite={() => alEntrar('elite')} /><Portada /><main className="st"><Ejercicios /><Servicios alEntrar={alEntrar} /><Coaches /><Comunidad /><Lugares alEntrar={alEntrar} /><Preguntas /><Trabaja /><Cierre alEntrar={alEntrar} /></main><QueEs /></>; }
