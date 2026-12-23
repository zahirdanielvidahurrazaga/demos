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
// no tiene recepción; arriba el anfitrión lee el pase de cada quien.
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
    'Carga con la flama del logo que se va llenando y luego eliges «Entrar con sonido» o «Entrar en silencio». Para compartir pantalla, toca «Pantalla completa» ahí mismo, antes de entrar.',
    'Baja despacio: se abre la puerta y la cámara gira de sala en sala, siempre con la Estrella de fondo. Sala 01 El mirador: el arco y, del otro lado, su terraza con el muro de corazones y el pizarrón, como en sus fotos.',
    'Después: Noche de Arte, Noche Neón (se apagan las luces), Talleres gastroculturales (con el ronqueo de atún) y Terraza privada. Los puntos de la derecha llevan directo a cada sala.',
    '«Explorar» mete la cámara a la sala: en Noche de Arte y Noche Neón pintas tu bastidor (colores, grueso, borrar, firmar); en el mirador tocas la Estrella y cambia de luces; en Talleres cortas el atún. «Fechas y paquetes» baja al calendario de esa actividad.',
    'Pinta tu bastidor y FÍRMALO: se cuelga en «El muro de la familia» junto a los cuadros de los demás (dale ♥). También al final del sitio.',
    'Fechas: cada noche es un cuadro; tócalo y se abre en grande para elegir paquete y personas. Luego tus datos y el pago de prueba con Apple Pay, Google Pay o tarjeta (4242… aprueba, …0002 se rechaza). No pide cuenta: se crea sola con tu WhatsApp al pagar.',
    'Arriba a la derecha, «La app» lleva a la app de Casa Arda (ahí vive tu cuenta). Otras propuestas siguen guardadas: ?sitio=a, b, d, e, lienzo y v2.',
  ],
  invitacion: [
    'La invitación ES el cuadro: colgado, con su cédula de museo al lado. El autor eres tú.',
    'Voltea el cuadro: atrás están la dirección secreta, tu dedicatoria y el sello de la casa.',
    'Más abajo queda tu boleto: cuenta regresiva, Wallet, calendario y liquidar si apartaste con el 50%.',
    '«Envolver»: pones su nombre y un mensaje, y ves cómo le llega el cuadro envuelto para regalo. Tócalo y se abre.',
  ],
  app: [
    'La app nativa: en compu va dentro de un iPhone, en el celular a pantalla completa. Arranca con la flama y entra con tu WhatsApp (el código se escribe solo).',
    'Hoy: tu próxima noche como «actividad en vivo» con cuenta regresiva y tu pase. A los segundos baja una notificación de preventa.',
    'Fechas: lista por mes con «quedan N» y ♥ para que te avise si se libera un lugar. Toca una: hoja nativa con paquete, personas y pago con Apple/Google Pay de prueba.',
    'Pase (botón del centro): el QR que enseñas al llegar arriba. Funciona como el boleto del cine.',
    'Colección: tus obras como cuadros colgados y las fotos de cada noche. Yo: tu flama, niveles, canjes, avisos y Wallet.',
  ],
  anfitrion: [
    'El centro de control de quien recibe: Puerta, Mesas, Cocina y Caja. El cuadro de la noche empieza a lápiz y se va pintando conforme llega la gente.',
    'Si todavía no es hora, «Adelantar a esa noche» la pone a las 7:58 pm y empiezan a llegar. «Volver a la hora real» lo regresa.',
    'Puerta: lee el QR del pase con el lector, desde cualquier sección, o escribe el código. «Demo: probar con un pase» lo simula. Sale su mesa, su alergia y si debe.',
    '«Cobrar» recibe tarjeta, efectivo (dice cuánto regresar) o transferencia. «Llegó sin reserva» vende el lugar ahí mismo y le da mesa.',
    'Mesas: toca una y luego otra para cambiarlas. Cocina: cuántos lienzos, cenas y botellas tener listos según lo que ya reservaron, y con quién tener cuidado.',
    'Caja: quién debe, cuánto se ha cobrado en la puerta y cómo. El dueño lo ve al mismo tiempo.',
  ],
  dueno: [
    'Hoy: cómo va la noche y lo que te toca decidir, cada cosa con su botón para resolverla.',
    'Noches: el mismo calendario del sitio, visto por dentro. Lo pintado de cada cuadro es lo que ya se vendió. Cambia de mes con las flechas.',
    'Abre una noche: quién viene, quién espera lugar y «Cambiar» para la obra, los lugares, cerrar ventas o el plan B por lluvia. El sitio cambia al momento.',
    'Dinero: lo que entró cada día (pasa el cursor por la gráfica), qué se vende, por dónde reservan y lo que falta cobrar.',
    'Clientes: cada quien con los cuadros que ha pintado aquí. «No han vuelto» son a quienes conviene invitar.',
    'Privadas y regalos: de por contestar a apartada; al apartarla, esa noche deja de venderse sola en el sitio. También las noches que ya están pagadas de regalo. Fotos: esconde la que no deba estar.',
    'Precios: muévelo y el sitio, la app y la puerta lo cobran al momento.',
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

  useLayoutEffect(() => {
    document.documentElement.classList.add('casa-arda'); // sin cursivas (arda.css)
    return () => document.documentElement.classList.remove('casa-arda');
  }, []);
  useEffect(() => {
    document.title = 'Casa Arda · Demo';
    cargarFuentes();
  }, []);
  // el fondo de atrás (se asoma al rebotar en el celular): papel en los centros de control, noche en lo demás
  useEffect(() => {
    const antes = document.body.style.background;
    document.body.style.background = ['anfitrion', 'dueno'].includes(rol) ? '#F7F3EE' : '#0B0908';
    return () => { document.body.style.background = antes; };
  }, [rol]);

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
          aviso="Demo para Casa Arda · por KaiZen" />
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
        {rol === 'anfitrion' && <Anfitrion />}
        {rol === 'dueno' && <Dueno alAnfitrion={() => cambiarRol('anfitrion')} />}
      </Suspense>
    </div>
  );
}
