import { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Calculator, ClipboardList, Coffee, Globe, LayoutDashboard, MessageCircle, RotateCcw, Smartphone, Sun } from 'lucide-react';
import BarraDemo from '../kaizen/BarraDemo';
import { KAIZEN } from '../kaizen/marca';
import { NEGOCIO, reiniciarDemo, simular, simularManana, soyLider, useBarista, volverHoraReal } from './datos';
import { Avisos, useAncho } from './comun';
import { Larry, Wordmark } from './marca';
import Iphone from './Iphone';
import './barista.css';

const Sitio = lazy(() => import('./Sitio'));
const App = lazy(() => import('./App'));
const Caja = lazy(() => import('./Caja'));
const Barra = lazy(() => import('./Barra'));
const Encargado = lazy(() => import('./Encargado'));
const Dueno = lazy(() => import('./Dueno'));

// ─────────────────────────────────────────────────────────────────────────────
// BARISTA COFFEE CLUB — /cafeteria/barista (1-dic-2026)
//
// Prospecto REAL: la cafetería del profe de Emprendimiento de Zahir
// (instagram.com/barista_coffee_club). Sitio-experiencia con el termo 3D y
// cuenta de socio, app del socio, Caja con el turno de Tito, Barra en vivo,
// Encargado (asistencia, inventario por receta) y Dueño (sucursales en vivo,
// economía del club, socios en riesgo). Sin base de datos (datos.js).
// `?rol=sitio|app|caja|barra|encargado|dueno` abre directo.
// ─────────────────────────────────────────────────────────────────────────────

const ROLES = [
  { id: 'sitio', etiqueta: 'Sitio', Icon: Globe },
  { id: 'app', etiqueta: 'App', Icon: Smartphone },
  { id: 'caja', etiqueta: 'Caja', Icon: Calculator },
  { id: 'barra', etiqueta: 'Barra', Icon: Coffee },
  { id: 'encargado', etiqueta: 'Encargado', Icon: ClipboardList },
  { id: 'dueno', etiqueta: 'Dueño', Icon: LayoutDashboard },
];

const GUIA = {
  sitio: [
    'Es una historia: baja despacio (o usa las flechas) y la cámara recorre la barra; el espresso sale de la cafetera y cae… en tu termo.',
    'En Tu termo elige el modelo (vaso, termo o el de 40 oz con asa) y su color, y escribe tu nombre: se graba en el termo 3D al momento.',
    'El club: el calendario se llena con un café por día mientras bajas. "Hazte socio" cobra con la tarjeta de prueba.',
    'Menú: precio normal y precio de socio; toca una bebida para ver su ficha.',
    'Sucursales: el mapa marca cómo está la fila en cada barra ahora mismo.',
    'Tu club (Entrar): entra con Andrea o Diego. Ves tu café de hoy, tus días de club, tus bebidas desbloqueadas, y "Pedir ahora" abre la app dentro de la página.',
  ],
  app: [
    'Se siente app: las pantallas entran desde la derecha y regresas arrastrando a la derecha; las hojas se cierran hacia abajo.',
    'Entra con Andrea (socia) o Diego (club vencido), o hazte socio: eliges termo, nombre y pagas con la tarjeta de prueba.',
    'Inicio: tu café de hoy (toca para ver tu pase), cómo está la fila en cada sucursal, los favoritos del mes.',
    'Pedir: agrega tu americano gratis, elige tamaño y leche, y paga. El pedido aparece en la Barra al instante.',
    'Cuando la barra lo marca listo te llega el aviso como notificación. Abre Barra en otra pestaña y muévelo tú.',
    'Club: bebidas desbloqueadas (las que no has probado salen con candado), retos con premio e invitar a un amigo por WhatsApp.',
  ],
  caja: [
    'El flujo del POS de Tito, sin atajos: checar entrada con el gafete → abrir caja contando el fondo → vender → corte.',
    'Usa los gafetes de prueba (o el lector). El gafete de otra sucursal se rechaza.',
    'Al vender, lee el termo del socio (pases de prueba): pone precio de socio y, si le toca, su café gratis.',
    'Vender o renovar membresías también es desde aquí.',
    'Cancelar un ticket pide el PIN del encargado (sale en la ventana) y queda en la bitácora.',
    'El corte es CIEGO: cuentas sin ver cuánto debería haber. La diferencia solo la ven el encargado y el dueño.',
  ],
  barra: [
    'Los pedidos llegan solos de la caja, de la app y de la fila de socios. Toca para avanzar: Nuevo → Preparando → Listo.',
    'Fila de socios: lee el termo con el lector (o los pases de prueba) y se sirve el café gratis sin pasar a caja.',
    'Si ya lo tomó hoy, venció su club o es fuera de horario, el lector lo dice al momento.',
    'Al marcar listo un pedido de la app, al socio le llega el aviso en su teléfono.',
  ],
  encargado: [
    'Asistencia de hoy: quién checó, retardos y quién no ha llegado. Abajo, los últimos 14 días.',
    'Inventario por receta: cada bebida vendida descuenta café, leche, vasos… y dice para cuántos días alcanza.',
    'Registra merma (con motivo) o recibe mercancía y míralo cambiar.',
    'Bitácora: cancelaciones autorizadas, fondos que no cuadraron y cortes con su diferencia.',
  ],
  dueno: [
    'Las 4 sucursales en vivo contra el mismo día de la semana pasada.',
    'Economía del club: cuánto entra por membresías, cuánto cuesta el café gratis y cuánto gastan de más los socios. Mueve el precio y mira.',
    'Socios en riesgo: por vencer, que dejaron de venir y vencidos, con su mensaje de WhatsApp listo.',
    'Menú: cambia un precio y la caja y la app lo cobran al instante.',
  ],
};

function useAlto(ref) {
  const [alto, setAlto] = useState(70);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const ro = new ResizeObserver(() => setAlto(el.offsetHeight)); ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return alto;
}

export default function BaristaDemo() {
  const e = useBarista();
  const [rol, setRol] = useState(() => {
    const r = new URLSearchParams(window.location.search).get('rol');
    return ROLES.some((x) => x.id === r) ? r : 'sitio';
  });
  const [guia, setGuia] = useState(false);
  const encabezado = useRef(null);
  const alto = useAlto(encabezado);
  const compu = useAncho(760);
  const instalada = window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const app = new URLSearchParams(window.location.search).get('app') === '1' || instalada;

  useEffect(() => {
    document.title = `${NEGOCIO.nombre} · Demo`;
    // Tanker y General Sans (Fontshare: UN <link> por familia; juntas solo devuelve la primera) + Inter de respaldo
    [
      ['fuentes-barista-tanker', 'https://api.fontshare.com/v2/css?f[]=tanker@400&display=swap'],
      ['fuentes-barista-general', 'https://api.fontshare.com/v2/css?f[]=general-sans@400,500,600,700&display=swap'],
      ['fuentes-barista-inter', 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap'],
    ].forEach(([id, href]) => {
      if (document.getElementById(id)) return;
      const link = document.createElement('link');
      link.id = id; link.rel = 'stylesheet'; link.href = href;
      document.head.appendChild(link);
    });
    const antes = document.body.style.background;
    document.body.style.background = '#151413';
    return () => { document.body.style.background = antes; };
  }, []);

  // los demás clientes de las 4 sucursales
  useEffect(() => {
    let id;
    const paso = () => { if (!document.hidden && soyLider()) simular(); id = setTimeout(paso, 4000 + Math.random() * 4000); };
    id = setTimeout(paso, 2500);
    return () => clearTimeout(id);
  }, []);

  const cambiarRol = (r) => {
    setRol(r);
    const u = new URL(window.location.href); u.searchParams.set('rol', r); window.history.replaceState(null, '', u);
  };
  const mensaje = 'Hola KaiZen, vi la demo de Barista Coffee Club y me interesa.';
  const simulando = !!e.desfase;

  return (
    <div className={`bc ${app ? 'bc-modo-app' : ''}`} style={{ '--bc-barra': `${app ? 0 : alto}px` }} data-rol={rol}>
      {!app && (
        <div ref={encabezado} className="bc-barra-demo">
          <BarraDemo roles={ROLES} rol={rol} alCambiar={cambiarRol} guiaAbierta={guia} alGuia={() => setGuia((x) => !x)}
            aviso="Demostración · propuesta para Barista Coffee Club · por KaiZen" />
        </div>
      )}

      {guia && (
        <aside className="bc-guia" style={{ top: alto + 6, maxHeight: `calc(100vh - ${alto + 26}px)`, fontFamily: KAIZEN.texto }}>
          <p className="bc-guia-rol">Guía · {ROLES.find((r) => r.id === rol).etiqueta}</p>
          <p className="bc-guia-titulo" style={{ fontFamily: KAIZEN.display }}>Qué probar <em>aquí</em></p>
          <ol>{GUIA[rol].map((p, i) => <li key={p}><span>{String(i + 1).padStart(2, '0')}</span>{p}</li>)}</ol>
          <p className="bc-guia-nota">Todo funciona de verdad en este navegador. Abre App y Barra en dos pestañas y se mueven juntas.</p>
          <button type="button" className={`bc-guia-boton ${simulando ? 'activo' : ''}`} onClick={() => (simulando ? volverHoraReal() : simularManana())}>
            <Sun size={16} /> {simulando ? 'Volver a la hora real' : 'Simular que son las 8:30 am (café gratis)'}
          </button>
          <a className="bc-guia-boton" href={`https://wa.me/${KAIZEN.whatsapp}?text=${encodeURIComponent(mensaje)}`} target="_blank" rel="noreferrer">
            <MessageCircle size={17} /> Quiero esto para mi cafetería
          </a>
          <button type="button" className="bc-guia-boton claro" onClick={() => { reiniciarDemo(); window.location.reload(); }}>
            <RotateCcw size={16} /> Reiniciar la demo
          </button>
        </aside>
      )}

      <Suspense fallback={<div className="bc-cargando"><Larry size={64} color="#EDB23B" /></div>}>
        {rol === 'sitio' && <Sitio alAbrirApp={() => cambiarRol('app')} />}
        {rol === 'app' && (compu ? (
          <div className="bc-escenario-app">
            <div className="bc-escenario-texto">
              <Wordmark alto={30} color="#151413" />
              <p>La app del socio</p>
              <span>Misma cuenta que la web. Pídelo antes de llegar, enseña tu pase y desbloquea bebidas.</span>
            </div>
            <Iphone inclina logico={393}><App marco /></Iphone>
          </div>
        ) : <div className="bc-app-solo"><App /></div>)}
        {rol === 'caja' && <Caja />}
        {rol === 'barra' && <Barra />}
        {rol === 'encargado' && <Encargado />}
        {rol === 'dueno' && <Dueno />}
      </Suspense>
      <Avisos />
    </div>
  );
}
