import { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { DoorOpen, Flame, Globe, LayoutDashboard, Mail, MessageCircle, Moon, RotateCcw, Smartphone } from 'lucide-react';
import BarraDemo from '../kaizen/BarraDemo';
import { KAIZEN } from '../kaizen/marca';
import { reiniciarDemo, simular, simularNoche, soyLider, useArda, volverHoraReal } from './datos';
import { Flama } from './marca';
import { cargarFuentes } from './fuentes';
import './arda.css';

const SitioV2 = lazy(() => import('./Sitio'));
const SitioLienzo = lazy(() => import('./SitioLienzo'));
// EL DEFAULT es «El pabellón» (versión C, la que escogió Zahir el 18-dic, noche).
// Las demás se guardan: ?sitio=a|b|d|e (las otras versiones, con su barrita para
// comparar), ?sitio=lienzo (la pintada / 3D) y ?sitio=v2 («Enciende el momento»).
const Versiones = lazy(() => import('./versiones/Versiones'));
const PARAM_SITIO = new URLSearchParams(window.location.search).get('sitio');
const VERSION = ['a', 'b', 'c', 'd', 'e'].includes(PARAM_SITIO) ? PARAM_SITIO : null;
const Sitio = PARAM_SITIO === 'v2' ? SitioV2 : PARAM_SITIO === 'lienzo' ? SitioLienzo
  : (props) => <Versiones version={VERSION || 'c'} comparar={!!VERSION} {...props} />;
const Invitacion = lazy(() => import('./versiones/InvitacionNoche'));
const Anfitrion = lazy(() => import('./Anfitrion'));
const Dueno = lazy(() => import('./Dueno'));
const AppArda = lazy(() => import('./AppArda'));

// ─────────────────────────────────────────────────────────────────────────────
// CASA ARDA — /eventos/arda (15-dic-2026)
//
// Prospecto REAL: instagram.com/casa.arda (amigo del hermano de Zahir). Terraza
// "Arte en Puebla": Noches de Arte (pintas con cena y vino), Noche Neón los
// jueves y talleres gastroculturales los sábados. Hoy reservan por WhatsApp y
// apartan con el 50%; la ubicación es secreta y la mandan al pagar; el edificio
// no tiene recepción: chapa eléctrica que abren desde arriba.
// La demo: sitio para reservar + pago, invitación (con la dirección y que ABRE
// LA PUERTA), tablet del anfitrión y panel del dueño. Sin base de datos.
// `?rol=sitio|invitacion|anfitrion|dueno`.
// ─────────────────────────────────────────────────────────────────────────────

const ROLES = [
  { id: 'sitio', etiqueta: 'Sitio', Icon: Globe },
  { id: 'invitacion', etiqueta: 'Invitación', Icon: Mail },
  { id: 'app', etiqueta: 'App', Icon: Smartphone },
  { id: 'anfitrion', etiqueta: 'Anfitrión', Icon: DoorOpen },
  { id: 'dueno', etiqueta: 'Dueño', Icon: LayoutDashboard },
];

const GUIA = {
  sitio: [
    'El sitio es un pabellón (como una exposición): cuenta 0→100% mientras arma la escena y luego «Entrar» (con sonido) o «Entrar sin sonido».',
    'Baja despacio: la cámara camina de sala en sala y entre una y otra cruza una celosía. Sala 01 El mirador: un arco y, del otro lado, su terraza (muro de corazones, magueyes, pizarrón) con la Estrella, la torre y el corazón de luz, como en sus fotos.',
    'Después: Noche de Arte, Noche Neón, Talleres gastroculturales (con el ronqueo de atún) y Terraza privada. Los puntos de la derecha llevan directo a cada sala.',
    '«Explorar» mete la cámara a la sala: en Noche de Arte y Noche Neón quedas frente a tu bastidor y lo pintas (colores, grueso, borrar, firmar); en el mirador tocas la Estrella y cambia de luces. «Fechas y paquetes» abre la ficha con el objeto en 360°.',
    'Pinta tu bastidor y FÍRMALO: se cuelga en «El muro de la familia» junto a los cuadros de los demás (dale ♥). También al final del sitio.',
    'Reservar abre la taquilla nueva: calendario del mes → paquete → tus datos → pago con la tarjeta que se escribe sola (4242… aprueba, …0002 se rechaza). No pide cuenta: se crea sola con tu WhatsApp al pagar. Si ya eres de la familia, «Entrar con mi WhatsApp» llena todo.',
    'Arriba a la derecha, «La app» lleva a la app de Casa Arda (ahí vive tu cuenta). Otras propuestas siguen guardadas: ?sitio=a, b, d, e, lienzo y v2.',
  ],
  invitacion: [
    'Rompe el sello: el sobre se abre, sale la carta y empieza tu invitación en historias (toca a la derecha para seguir, a la izquierda para regresar, mantén para pausar).',
    'Tu noche con cuenta regresiva, la obra que se pinta sola con un pincel, tu mesa con lo que incluye y tu dedicatoria.',
    'La dirección no está en ningún lado: RÁSPALA con el dedo (o «No puedo raspar, enséñamela»).',
    'La llave: la noche que vienes, mantén «Ya llegué» y la puerta de tablillas se abre. En modo «Yo abro» le llega al anfitrión (ábrelo en otra pestaña).',
    'Llévala: Wallet, calendario, mandarla por WhatsApp a quien viene contigo y liquidar si apartaste con el 50%. Después queda como boleto con talón.',
  ],
  app: [
    'La app nativa: en compu va dentro de un iPhone, en el celular a pantalla completa. Arranca con la flama y entra con tu WhatsApp (el código se escribe solo).',
    'Hoy: tu próxima noche como «actividad en vivo» con cuenta regresiva, Wallet y tu llave. A los segundos baja una notificación de preventa.',
    'Fechas: lista por mes con «quedan N» y ♥ para que te avise si se libera un lugar. Toca una: hoja nativa con paquete, personas y pago con Apple/Google Pay de prueba.',
    'Llave (botón del centro): se enciende 45 min antes de tu noche. «Demo: simular que ya es la noche» y mantén el botón: la puerta se abre.',
    'Colección: tus obras como cuadros colgados y las fotos de cada noche. Yo: tu flama, niveles, canjes, avisos y Wallet.',
  ],
  anfitrion: [
    'La tablet de arriba: quién está en la puerta, quién falta, quién debe.',
    'Cambia a «Yo abro» y toca «Ya llegué» en la Invitación (otra pestaña): aparece aquí para abrirle.',
    'Los demás invitados van llegando solos durante la noche.',
    '«Abrir la puerta» sirve para quien llega sin invitación. Todo queda en la bitácora.',
  ],
  dueno: [
    'Temporada: el mismo calendario que publican en Instagram, pero vivo, con la ocupación de cada noche.',
    'Toca una noche: cambia la obra o el cupo, cierra ventas y mira quién viene y quién debe.',
    'Dinero: cobrado, anticipos por cobrar y cuánta gente ya reserva sola sin escribir.',
    'Clientes: quién vuelve, quién ya tiene próxima noche y a quién no has visto en 3 semanas.',
    'Fotos: todo lo que suben los invitados; oculta lo que no deba estar. En una noche de Temporada: plan B por lluvia y su lista de espera.',
    'Regalos y privadas: tarjetas vendidas, lo que falta canjear y las cotizaciones de fiestas privadas.',
    'Paquetes: cambia un precio y el sitio lo cobra al instante. La puerta: cómo se conecta sin cambiar la chapa.',
  ],
};

function useAlto(ref) {
  const [alto, setAlto] = useState(64);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const ro = new ResizeObserver(() => setAlto(el.offsetHeight)); ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return alto;
}

export default function ArdaDemo() {
  const e = useArda();
  const [rol, setRol] = useState(() => {
    const r0 = new URLSearchParams(window.location.search).get('rol');
    const r = r0 === 'cuenta' ? 'app' : r0; // Familia Arda ya vive en la app
    return ROLES.some((x) => x.id === r) ? r : 'sitio';
  });
  const [guia, setGuia] = useState(false);
  const barra = useRef(null);
  const alto = useAlto(barra);
  // las hojas claras (taquilla, muro) van por portal a <body>: necesitan saber cuánto mide la barra
  useEffect(() => { document.documentElement.style.setProperty('--hj-arriba', `${alto}px`); }, [alto]);

  useEffect(() => {
    document.title = 'Casa Arda · Demo';
    cargarFuentes();
    const antes = document.body.style.background;
    document.body.style.background = '#0B0908';
    return () => { document.body.style.background = antes; };
  }, []);

  useEffect(() => {
    let id;
    const paso = () => { if (!document.hidden && soyLider()) simular(); id = setTimeout(paso, 5000 + Math.random() * 5000); };
    id = setTimeout(paso, 3000);
    return () => clearTimeout(id);
  }, []);

  const cambiarRol = (r) => {
    setRol(r); window.scrollTo(0, 0);
    const u = new URL(window.location.href); u.searchParams.set('rol', r); window.history.replaceState(null, '', u);
  };
  const mensaje = 'Hola KaiZen, vi la demo de Casa Arda y me interesa.';

  return (
    <div className="ar-demo" style={{ '--ar-barra': `${alto}px` }} data-rol={rol}>
      <div ref={barra} className="ar-barra-demo">
        <BarraDemo roles={ROLES} rol={rol} alCambiar={cambiarRol} guiaAbierta={guia} alGuia={() => setGuia((x) => !x)}
          aviso="Demostración · propuesta para Casa Arda · por KaiZen" />
      </div>

      {guia && (
        <aside className="ar-guia" style={{ top: alto + 6, maxHeight: `calc(100vh - ${alto + 26}px)`, fontFamily: KAIZEN.texto }}>
          <p className="ar-guia-rol">Guía · {ROLES.find((r) => r.id === rol).etiqueta}</p>
          <p className="ar-guia-titulo" style={{ fontFamily: KAIZEN.display }}>Qué probar <em>aquí</em></p>
          <ol>{GUIA[rol].map((p, i) => <li key={p}><span>{String(i + 1).padStart(2, '0')}</span>{p}</li>)}</ol>
          <p className="ar-guia-nota">Todo funciona en este navegador. Abre Invitación y Anfitrión en dos pestañas y se mueven juntas.</p>
          <button type="button" className="ar-guia-boton" onClick={() => (e.desfase ? volverHoraReal() : simularNoche())}>
            <Moon size={16} /> {e.desfase ? 'Volver a la hora real' : 'Simular que es la noche (7:58 pm)'}
          </button>
          <a className="ar-guia-boton" href={`https://wa.me/${KAIZEN.whatsapp}?text=${encodeURIComponent(mensaje)}`} target="_blank" rel="noreferrer">
            <MessageCircle size={17} /> Quiero esto para mi negocio
          </a>
          <button type="button" className="ar-guia-boton claro" onClick={() => { reiniciarDemo(); window.location.reload(); }}>
            <RotateCcw size={16} /> Reiniciar la demo
          </button>
        </aside>
      )}

      <Suspense fallback={<div className="ar-cargando"><Flama alto={54} /></div>}>
        {rol === 'sitio' && <Sitio alInvitacion={() => cambiarRol('invitacion')} alCuenta={() => cambiarRol('app')} />}
        {rol === 'invitacion' && <div className="ar ar-escena-iv"><Invitacion /></div>}
        {rol === 'app' && <AppArda />}
        {rol === 'anfitrion' && <div className="ar"><Anfitrion /></div>}
        {rol === 'dueno' && <div className="ar"><Dueno /></div>}
      </Suspense>
    </div>
  );
}
