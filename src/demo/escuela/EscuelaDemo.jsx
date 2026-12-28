import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { GraduationCap, LayoutDashboard, MessageCircle, RotateCcw, ScanLine, Smartphone, TreeDeciduous } from 'lucide-react';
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
import './escuela.css';

const ROLES = [
  { id: 'sitio', etiqueta: 'Sitio', Icon: TreeDeciduous },
  { id: 'direccion', etiqueta: 'Dirección', Icon: LayoutDashboard },
  { id: 'puerta', etiqueta: 'Puerta', Icon: ScanLine },
  { id: 'maestra', etiqueta: 'Salón', Icon: GraduationCap },
  { id: 'familia', etiqueta: 'Familia', Icon: Smartphone },
];
const GUIA = {
  sitio: [
    'Baja despacio. Cada grado es un animal y el papel cambia a brochazos. Con la A de la derecha brincas al grado que quieras.',
    'En «¿En qué rama va el tuyo?» escribe un nombre y escoge el año. Sale su grado, si hay lugar y su credencial. Dale un empujón.',
    'En «Un día aquí» arrastra la hoja de abajo para ir a la hora que quieras.',
    'Arrastra la credencial de Mariana a la pantalla y ve a quién le avisa. Luego prueba con el tío Raúl.',
    'Agenda una visita y toca «Ver cómo le llega a la escuela».',
  ],
  direccion: [
    'En Credenciales escoge un grupo y toca «Imprimir». Salen nueve por hoja carta, por los dos lados, o una por una en tarjeta de PVC.',
    'Abre la que dice «Falta foto» y tómasela con la cámara de la compu. Se recorta sola y la credencial queda lista.',
    'Toca «La perdió» en cualquiera. Se cancela la anterior y en la puerta ya no pasa.',
    'En Inscripciones inscribe a Leo. Aparece en su grupo, en la puerta y en credenciales, sin volver a capturarlo.',
    'En Colegiaturas cobra una e imprime el recibo. En Avisos manda uno y ábrelo en Familia.',
  ],
  puerta: [
    'Toma una credencial de abajo y pásala por el lector. Con un lector USB también funciona: lee las que imprimas.',
    'Arriba cambia a «Salida» y pasa la de Mariana. Salen sus dos hijos y a cada maestra le avisa.',
    'Pasa la de Raúl, que no está en la lista. La pregunta le llega al teléfono de Mariana.',
    'Pasa la de Sofía. La perdió y ya tiene otra, así que esa no sirve.',
    'Ponla en pantalla completa: así se vería en la tableta de la entrada.',
  ],
  maestra: [
    'El grupo se llena solo con lo que se lee en la puerta. Toca a alguien para ver con quién se va y qué cuidados lleva.',
    'Cambia a «Salida» y pide que recojan a alguien desde Puerta. Aquí aparece a quién mandar.',
    'En Evaluación pinta las hojas de cada quien. Al terminar, manda la boleta a las familias.',
    'Manda un aviso y míralo llegar en Familia.',
  ],
  familia: [
    'Con las opciones de la izquierda haz que pase algo en la puerta. En celular están hasta abajo, en Hoy.',
    'Cuando llegue Raúl, contéstale a la escuela desde el teléfono: «Sí, solo hoy» o «No».',
    'En Recoger toca «Que hoy recoja alguien más». Ese pase sirve una sola vez y se lee en Puerta.',
    'Toca «Hoy no va» y revisa cómo lo ve su maestra en Salón.',
    'En Escuela están las colegiaturas, la boleta y el calendario.',
  ],
};
const LETRAS = { dela: 'Dela+Gothic+One', expandida: 'Special+Gothic+Expanded+One', grotesca: 'Schibsted+Grotesk:wght@900', serif: 'Young+Serif' };

export default function EscuelaDemo() {
  const [rol, setRol] = useState(() => { const r = new URLSearchParams(window.location.search).get('rol'); return ROLES.some((x) => x.id === r) ? r : 'sitio'; });
  const [letra] = useState(() => { const l = new URLSearchParams(window.location.search).get('letra'); return LETRAS[l] ? l : 'dela'; });
  const [guia, setGuia] = useState(false); const [sec, setSec] = useState('');
  const barra = useRef(null); const [alto, setAlto] = useState(76); const vuelta = useVuelta();

  useLayoutEffect(() => { const ro = new ResizeObserver(() => setAlto(barra.current?.offsetHeight || 76)); ro.observe(barra.current); return () => ro.disconnect(); }, []);
  useEffect(() => {
    document.title = `${ESCUELA.nombre} · Demo`;
    const pide = (href) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l); return l; };
    const letras = [pide(`https://fonts.googleapis.com/css2?family=${LETRAS[letra]}&family=Atkinson+Hyperlegible+Next:wght@400;500;600;700&family=Atkinson+Hyperlegible+Mono:wght@400;600&display=swap`),
      // el cero de Atkinson lleva raya: solo ese signo se pide de otra letra. Al salir se quita, para no dejársela a otra demo
      pide('https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400..700&text=0&display=swap')];
    return () => letras.forEach((l) => l.remove());
  }, [letra]);
  useEffect(() => { const antes = document.body.style.background; document.body.style.background = '#fff'; document.body.classList.add('am-cuerpo'); return () => { document.body.style.background = antes; document.body.classList.remove('am-cuerpo'); }; }, []);

  useEffect(() => velar(), []);
  useLayoutEffect(() => { if (rol !== 'sitio') abrirPanel(); }, [rol]);   // antes de pintar, para que no se vea brincar la hora

  // el perfil se queda en la dirección: al recargar sigues donde estabas
  const irRol = (r, s = '') => { const u = new URL(window.location.href); u.searchParams.set('rol', r); u.searchParams.delete('sec'); window.history.replaceState(window.history.state, '', u); setRol(r); setSec(typeof s === 'string' ? s : ''); setGuia(false); window.scrollTo({ top: 0, behavior: 'instant' }); };
  return (
    <div className={`am am-tl-${letra} ${QUIETO ? 'am-quieto' : ''}`} style={{ '--am-barra': `${alto}px` }}>
      <div ref={barra} className="am-barra-demo">
        <BarraDemo roles={ROLES} rol={rol} alCambiar={irRol} guiaAbierta={guia} alGuia={() => setGuia((x) => !x)} aviso="Demo · escuela de ejemplo · por KaiZen" />
      </div>
      {guia && (
        <aside className="am-guia" style={{ top: alto + 4, maxHeight: `calc(100vh - ${alto + 24}px)`, fontFamily: KAIZEN.texto }}>
          <p className="am-guia-rol">Guía · {ROLES.find((r) => r.id === rol).etiqueta}</p>
          <p className="am-guia-titulo" style={{ fontFamily: KAIZEN.display }}>Qué probar aquí</p>
          <ol>{GUIA[rol].map((p, i) => <li key={p}><span>{String(i + 1).padStart(2, '0')}</span>{p}</li>)}</ol>
          <p className="am-guia-nota">Todo funciona de verdad en este navegador. Abre Puerta y Familia en dos pestañas y se mueven juntas.</p>
          <a className="am-guia-boton" href={`https://wa.me/${KAIZEN.whatsapp}?text=${encodeURIComponent('Hola KaiZen, vi la demo de la escuela y me interesa.')}`} target="_blank" rel="noreferrer"><MessageCircle size={17} /> Quiero esto para mi escuela</a>
          <button type="button" className="am-guia-boton claro" onClick={() => { reiniciarDemo(); window.location.reload(); }}><RotateCcw size={16} /> Reiniciar la demo</button>
        </aside>
      )}
      {rol === 'sitio' && <Sitio alRol={irRol} />}
      {rol === 'direccion' && <Direccion alRol={irRol} empieza={sec} />}
      {rol === 'puerta' && <Puerta key={vuelta} />}
      {rol === 'maestra' && <Maestra />}
      {rol === 'familia' && <Familia />}
      <AvisoListo />
    </div>
  );
}
