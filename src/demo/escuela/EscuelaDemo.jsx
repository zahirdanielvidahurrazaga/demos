import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { GraduationCap, LayoutDashboard, MessageCircle, RotateCcw, ScanLine, Smartphone, Castle } from 'lucide-react';
import BarraDemo from '../kaizen/BarraDemo';
import { KAIZEN } from '../kaizen/marca';
import { ESCUELA, abrirPanel, reiniciarDemo, useVuelta, velar } from './datos';
import { QUIETO } from './util';
import { AvisoListo } from './comun';
import Sitio from './sitio/Sitio';
import Direccion from './direccion/Direccion';
import Puerta from './puerta/Puerta';
import Maestra from './maestra/Maestra';
import Familia from './familia/Familia';
import { ponerLetra } from './letra';
import './escuela.css';

const ROLES = [
  { id: 'sitio', etiqueta: 'Sitio', Icon: Castle },
  { id: 'direccion', etiqueta: 'Dirección', Icon: LayoutDashboard },
  { id: 'puerta', etiqueta: 'Puerta', Icon: ScanLine },
  { id: 'maestra', etiqueta: 'Salón', Icon: GraduationCap },
  { id: 'familia', etiqueta: 'Familia', Icon: Smartphone },
];
const GUIA = {
  sitio: [
    'Toca los ladrillos del castillo: se pintan y suenan. Luego baja: se abre el portón y el carrusel te enseña los nueve grados.',
    'En «¿En qué grado va?» escribe un nombre y el año en que nació. Sale su grado, si hay lugar y su credencial.',
    'En «Un día aquí» arrastra al grillo para ver qué hacen a cada hora.',
    'Pasa la credencial de Mariana por el portón y ve a quién le avisa.',
    'En el calendario toca un día de color y pasa los meses con el dedo o con las flechas. Son las mismas fechas que ve la familia en su app.',
    'Agenda una visita y toca «Ver cómo le llega a la escuela». El sitio no enseña costos: se dan en la visita.',
  ],
  direccion: [
    'Imprime la «Lista del día»: cada niño con su foto y quién se lo puede llevar. Se queda en la puerta por si se va la luz o el internet.',
    'En Avisos toca «Está lloviendo». Te dice a cuántas familias les llega por la app y a cuáles hay que llamarles.',
    'En un aviso, imprime las hojas de quien no usa la app: salen con su talón para firmar.',
    'Toca «Si hay que salir». Cuenta a los que están adentro en este momento.',
    'Alumnos, Credenciales: imprime un grupo, o toca «La perdió» y la anterior deja de abrir la puerta.',
    'Alumnos, Inscripciones: inscribe a Leo. Aparece en su grupo y en la puerta sin volver a capturarlo.',
  ],
  puerta: [
    'Cambia a «Salida» y escoge «Con su foto». Toca a Emilia y luego a Mariana: salen ella y su hermano Mateo.',
    '¿Papá con prisa? Toca la foto y «Que vayan saliendo». Cuando lleguen a la puerta, tocas con quién se van.',
    'Toca a Leonardo o a Iker y luego «Otra persona»: se pide permiso por la app o por teléfono, y queda anotado quién lo dio.',
    'Toca a Pablo: su papá no puede recogerlo y aquí se ve por qué.',
    'Con lector: toma una credencial de abajo y pásala. Un lector USB también lee las que imprimas.',
    'Hasta abajo de las fotos, adelanta la demo a las 2:38 para ver qué pasa si nadie viene por alguien.',
  ],
  maestra: [
    'El grupo se llena solo con lo que pasa en la puerta. Si alguien trae un recado de su casa, sale arriba de su cara: tócalo.',
    'En «Su día» toca «Todos bien y comieron todo» y cambia solo a quien le fue distinto. Las familias lo ven en su teléfono.',
    'Cambia a «Salida». Aquí aparece por quién ya vinieron: toca «Ya va».',
    'En Evaluación termina las notas y mándalas a las familias. A quien no usa la app le sale en papel.',
  ],
  familia: [
    'La app es opcional: la escuela funciona igual con las familias que no la usan.',
    'Con las opciones de la izquierda haz que pase algo en la puerta. En celular están hasta abajo, en Hoy.',
    'Cuando llegue Raúl, contéstale a la escuela desde el teléfono: «Sí, solo hoy» o «No».',
    'En Recoger dale permiso por hoy a alguien más. Ese pase sirve una sola vez y se lee en Puerta.',
    'En Calendario ves si mañana hay clases. Pasa los meses con el dedo y toca un día de color para saber qué hay.',
    'En Escuela están las colegiaturas, la evaluación y los permisos.',
  ],
};

export default function EscuelaDemo() {
  const [rol, setRol] = useState(() => { const r = new URLSearchParams(window.location.search).get('rol'); return ROLES.some((x) => x.id === r) ? r : 'sitio'; });
  const [guia, setGuia] = useState(false); const [sec, setSec] = useState('');
  const barra = useRef(null); const [alto, setAlto] = useState(76); const vuelta = useVuelta();

  useLayoutEffect(() => { const ro = new ResizeObserver(() => setAlto(barra.current?.offsetHeight || 76)); ro.observe(barra.current); return () => ro.disconnect(); }, []);
  useEffect(() => {
    document.title = `${ESCUELA.nombre} · Demo`;
    return ponerLetra();   // al salir se quita, para no dejársela a otra demo
  }, []);
  useEffect(() => { const antes = document.body.style.background; document.body.style.background = '#FFF8EA'; document.body.classList.add('cc-cuerpo'); return () => { document.body.style.background = antes; document.body.classList.remove('cc-cuerpo'); }; }, []);

  useEffect(() => velar(), []);
  useLayoutEffect(() => { if (rol !== 'sitio') abrirPanel(); }, [rol]);   // antes de pintar, para que no se vea brincar la hora

  // el perfil se queda en la dirección: al recargar sigues donde estabas
  const irRol = (r, s = '') => { const u = new URL(window.location.href); u.searchParams.set('rol', r); u.searchParams.delete('sec'); window.history.replaceState(window.history.state, '', u); setRol(r); setSec(typeof s === 'string' ? s : ''); setGuia(false); window.scrollTo({ top: 0, behavior: 'instant' }); };
  return (
    <div className={`cc ${QUIETO ? 'cc-quieto' : ''}`} style={{ '--cc-barra': `${alto}px` }}>
      <div ref={barra} className="cc-barra-demo">
        <BarraDemo roles={ROLES} rol={rol} alCambiar={irRol} guiaAbierta={guia} alGuia={() => setGuia((x) => !x)} aviso="Demo · personas y datos de ejemplo" />
      </div>
      {guia && (
        <aside className="cc-guia" style={{ top: alto + 4, maxHeight: `calc(100vh - ${alto + 24}px)`, fontFamily: KAIZEN.texto }}>
          <p className="cc-guia-rol">Guía · {ROLES.find((r) => r.id === rol).etiqueta}</p>
          <p className="cc-guia-titulo" style={{ fontFamily: KAIZEN.display }}>Qué probar aquí</p>
          <ol>{GUIA[rol].map((p, i) => <li key={p}><span>{String(i + 1).padStart(2, '0')}</span>{p}</li>)}</ol>
          <p className="cc-guia-nota">Todo funciona de verdad en este navegador. Abre Puerta y Familia en dos pestañas y se mueven juntas.</p>
          <a className="cc-guia-boton" href={`https://wa.me/${KAIZEN.whatsapp}?text=${encodeURIComponent('Hola KaiZen, vi la demo de la escuela y me interesa.')}`} target="_blank" rel="noreferrer"><MessageCircle size={17} /> Quiero esto para mi escuela</a>
          <button type="button" className="cc-guia-boton claro" onClick={() => { reiniciarDemo(); window.location.reload(); }}><RotateCcw size={16} /> Reiniciar la demo</button>
        </aside>
      )}
      {rol === 'sitio' && <Sitio alRol={irRol} />}
      {rol === 'direccion' && <Direccion alRol={irRol} empieza={sec} />}
      {rol === 'puerta' && <Puerta key={vuelta} empieza={sec} />}
      {rol === 'maestra' && <Maestra />}
      {rol === 'familia' && <Familia />}
      <AvisoListo />
    </div>
  );
}
