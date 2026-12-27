import { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Calculator, ClipboardList, Coffee, Globe, LayoutDashboard, MessageCircle, RotateCcw, Smartphone } from 'lucide-react';
import BarraDemo from '../kaizen/BarraDemo';
import { KAIZEN } from '../kaizen/marca';
import { NEGOCIO, ahoraDe, irAMomento, momentosDe, reiniciarDemo, simular, soyLider, useBarista } from './datos';
import { Avisos, useAncho, usePantallaCompleta } from './comun';
import { Larry, Wordmark } from './marca';
import Iphone from './Iphone';
import './barista.css';

const Sitio = lazy(() => import('./Sitio'));
const SitioClub = lazy(() => import('./SitioClub')); // v3 (15-dic, descartado: «genérico») → ?sitio=club
const SitioMundo = lazy(() => import('./SitioMundo')); // v4 «Mundo» (15-dic, muy parecido a su referencia) → ?sitio=mundo
const SitioPase = lazy(() => import('./SitioPase')); // v5 «El pase» (15-dic), el default
const VERSION_SITIO = new URLSearchParams(window.location.search).get('sitio'); // 3d | club | mundo | (nada = pase)
const App = lazy(() => import('./App'));
const Caja = lazy(() => import('./Caja'));
const Barra = lazy(() => import('./Barra'));
const Encargado = lazy(() => import('./Encargado'));
const Dueno = lazy(() => import('./Dueno'));
const Voltea = lazy(() => import('./Voltea'));
const ACOSTADO = '(orientation: landscape) and (min-width: 560px) and (max-height: 500px) and (pointer: coarse)'; // celular de lado (el ancho mínimo evita que salga al abrirse el teclado)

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
    'Entrada: Larry está dormido a las 6:59. Tócalo dos veces y se abre el sitio.',
    'El pase: baja o usa las flechas. En la hoja 01 está el QR, que es tu pase.',
    'Barras: toca una y su letrero crece con su mapa, la fila en vivo, fotos y opiniones de ejemplo. Al cerrar regresa a su lugar.',
    'Termos: elige modelo y color y arrástralo para girarlo.',
    'Abajo están las preguntas y respuestas.',
  ],
  app: [
    'Entra con la cuenta de Andrea, que tiene su club al día, o con la de Diego, que lo tiene vencido. También puedes hacerte socio con el pago de prueba.',
    'Regresa arrastrando desde la orilla izquierda, jala hacia abajo para actualizar y desliza un producto del carrito para quitarlo.',
    'Pasaporte: un pin de Larry por cada barra. Tócalo para voltearlo y usa «Demo: simular que ya compré aquí». Con los 4 sale el premio.',
    'Pedir: agrega tu café y paga. El pedido avanza solo, o a mano si abres la Barra en otra pestaña.',
    'Cuando te lo entregan, la app te pregunta cómo estuvo.',
  ],
  caja: [
    'Checa con un gafete de prueba → haz la limpieza → abre la caja → vende. Para ir rápido, «Llenar para la demo».',
    'En la limpieza toca «No se pudo», o escribe 9 en la temperatura del refrigerador: pide qué se hizo y le llega al encargado.',
    'Al vender, lee el pase de Andrea: le toca su americano y tiene un premio por usar. El de Diego está vencido y se renueva ahí mismo. También puedes escribir el cupón TARO con un taro en la cuenta.',
    'Otras barras: mira quién te puede prestar un insumo, pídelo y platícalo en el chat.',
    'Para salir: limpieza, corte sin ver cuánto debería haber y salida. Si no cuadra, al dueño le llega un aviso.',
  ],
  barra: [
    'Los pedidos llegan solos de la caja, de la app y de la fila de socios. Toca para avanzar.',
    'Fila de socios: lee un pase de prueba y se sirve el café gratis sin pasar a caja.',
    'Otras barras: pide lo que te falte sin salir de aquí.',
  ],
  encargado: [
    'Hoy junta todo lo pendiente de su barra. «Resolver» te lleva a donde se arregla.',
    'Limpieza: el plano de la barra dice qué falta, y trae el mes, las temperaturas, la norma y la hoja para imprimir.',
    'Otras barras → Envíos: Medicina pide leche. Prepárala y mándala: el inventario de las dos se mueve solo.',
    'Inventario → Compras: recibe la que viene en camino y pide lo que sugiere la demanda. El dueño la autoriza.',
    'Inventario → Agotados: apaga una bebida y desaparece de la Caja y la App.',
    'Clientes: cancela un ticket con su motivo y anota un pedido especial con día y hora.',
  ],
  dueno: [
    'Panel: cambia entre hoy, 7 días, 30 días y 12 meses. Arriba eliges una barra o las 4.',
    'Autorizar: contesta lo que piden los encargados. Una compra autorizada les sale en camino.',
    'Comparar barras: ventas, equipo y limpieza de las 4 lado a lado.',
    'Dinero: qué deja cada producto, gastos, qué se paga y cuándo, y todo a Excel.',
    'Clientes y promos: crea un cupón y úsalo en la Caja.',
    'El club: mueve el precio, el descuento y el premio del pasaporte, y mira cómo cambia.',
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

// el reloj del teléfono va con la hora de la demo
const horaTel = (e) => { const d = new Date(ahoraDe(e)); return `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`; };

export default function BaristaDemo() {
  const e = useBarista();
  const [rol, setRol] = useState(() => {
    const r = new URLSearchParams(window.location.search).get('rol');
    return ROLES.some((x) => x.id === r) ? r : 'sitio';
  });
  const [guia, setGuia] = useState(false);
  const [limpia, setLimpia] = useState(false); // app en celular: al primer toque se va la barra de KaiZen
  const encabezado = useRef(null);
  const alto = useAlto(encabezado);
  const compu = useAncho(760);
  const instalada = window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const completa = usePantallaCompleta().activa; // en pantalla completa se ve como la app: sin la barra de KaiZen
  const app = new URLSearchParams(window.location.search).get('app') === '1' || instalada || completa;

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
    const vuelve = () => { if (!document.hidden) { clearTimeout(id); paso(); } }; // el día siguió aunque nadie viera la pestaña
    document.addEventListener('visibilitychange', vuelve);
    return () => { clearTimeout(id); document.removeEventListener('visibilitychange', vuelve); };
  }, []);

  const [acostado, setAcostado] = useState(() => window.matchMedia(ACOSTADO).matches);
  useEffect(() => { const m = window.matchMedia(ACOSTADO); const f = () => setAcostado(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []);

  const [alPase, setAlPase] = useState(false); // «Mi pase» en el sitio abre la app en el pase
  const cambiarRol = (r, pase = false) => {
    setRol(r); setLimpia(false); setAlPase(pase === true);
    const u = new URL(window.location.href); u.searchParams.set('rol', r); window.history.replaceState(null, '', u);
  };
  const mensaje = 'Hola KaiZen, vi la demo de Barista Coffee Club y me interesa.';
  const sola = rol === 'app' && !compu && !app; const oculta = sola && limpia && !guia;

  return (
    <div className={`bc ${app ? 'bc-modo-app' : ''}`} style={{ '--bc-barra': `${app || oculta ? 0 : alto}px` }} data-rol={rol}>
      {!app && (
        <div ref={encabezado} className={`bc-barra-demo ${oculta ? 'oculta' : ''}`} inert={oculta}>
          <BarraDemo roles={ROLES} rol={rol} alCambiar={cambiarRol} guiaAbierta={guia} alGuia={() => setGuia((x) => !x)}
            aviso={compu ? 'Demostración · propuesta para Barista Coffee Club · por KaiZen' : 'Demo de KaiZen para Barista'} />
        </div>
      )}

      {guia && (
        <aside className="bc-guia" style={{ top: alto + 6, maxHeight: `calc(100vh - ${alto + 26}px)`, fontFamily: KAIZEN.texto }}>
          <p className="bc-guia-rol">Guía, {ROLES.find((r) => r.id === rol).etiqueta}</p>
          <p className="bc-guia-titulo" style={{ fontFamily: KAIZEN.display }}>Qué probar aquí</p>
          <ol>{GUIA[rol].map((p, i) => <li key={p}><span>{String(i + 1).padStart(2, '0')}</span>{p}</li>)}</ol>
          <p className="bc-guia-nota">Todo funciona de verdad en este navegador. Abre App y Barra en dos pestañas y se mueven juntas.</p>
          <div className="bc-guia-hora">
            <b>A qué hora verla</b>
            <div>{momentosDe().map((m) => <button key={m.id} type="button" className={e.momento === m.id ? 'si' : ''} aria-pressed={e.momento === m.id} onClick={() => irAMomento(m.id)}><b>{m.t}</b><em>{m.d}</em></button>)}</div>
            <em>Si regresas la hora, el día empieza otra vez. Tus cuentas, precios y promociones se quedan.</em>
          </div>
          <a className="bc-guia-boton" href={`https://wa.me/${KAIZEN.whatsapp}?text=${encodeURIComponent(mensaje)}`} target="_blank" rel="noreferrer">
            <MessageCircle size={17} /> Quiero esto para mi cafetería
          </a>
          <button type="button" className="bc-guia-boton claro" onClick={() => { reiniciarDemo(); window.location.reload(); }}>
            <RotateCcw size={16} /> Reiniciar la demo
          </button>
        </aside>
      )}

      <Suspense fallback={<div className="bc-cargando"><Larry size={64} color="#EDB23B" /></div>}>
        {rol === 'sitio' && (VERSION_SITIO === '3d' ? <Sitio alAbrirApp={() => cambiarRol('app')} />
          : VERSION_SITIO === 'club' ? <SitioClub alAbrirApp={() => cambiarRol('app')} />
          : VERSION_SITIO === 'mundo' ? <SitioMundo alAbrirApp={() => cambiarRol('app')} />
          : <SitioPase alAbrirApp={(p) => cambiarRol('app', p === 'pase')} />)}
        {rol === 'app' && (compu ? (
          <div className="bc-escenario-app">
            <div className="bc-escenario-texto">
              <Wordmark alto={30} color="#151413" />
              <p>La app del socio</p>
              <span>Misma cuenta que la web. Pídelo antes de llegar, enseña tu pase y desbloquea bebidas.</span>
            </div>
            <Iphone inclina logico={393} hora={horaTel(e)}><App marco inicio={alPase ? 'pase' : 'inicio'} /></Iphone>
          </div>
        ) : (
          <div className={`bc-app-solo ${oculta || app ? 'limpia' : ''}`} onClickCapture={() => setLimpia(true)}>
            <App inicio={alPase ? 'pase' : 'inicio'} />
          </div>
        ))}
        {oculta && <button type="button" className="bc-asa" onClick={() => setLimpia(false)} aria-label="Mostrar la barra de la demo" />}
        {rol === 'caja' && <Caja />}
        {rol === 'barra' && <Barra />}
        {rol === 'encargado' && <Encargado />}
        {rol === 'dueno' && <Dueno />}
        {acostado && ['sitio', 'app'].includes(rol) && <Voltea />}
      </Suspense>
      <Avisos equipo={!['sitio', 'app'].includes(rol)} barra={app || oculta ? 0 : alto} />
    </div>
  );
}
