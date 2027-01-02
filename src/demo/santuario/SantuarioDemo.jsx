import './lento';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ClipboardList, Globe, LayoutDashboard, ScanLine, Smartphone, Watch } from 'lucide-react';
import BarraDemo from '../kaizen/BarraDemo';
import { cargarLetras, limpio } from './portadas/comun';
import Sitio from './sitio/Sitio';
import Sucursal from './sitio/Sucursal';
import Visita from './sitio/Visita';
import Entrar from './sitio/Entrar';
import Promos from './sitio/Promos';
import { useCandado } from './sitio/candado';
import { VentanaInscripcion } from './inscripcion/Inscripcion';
import Cortina, { pasa } from './sitio/Cortina';
import BotonCompleta, { useCompleta } from './sitio/Completa';
import Coach from './app/Coach';
import Direccion from './app/Direccion';
import Recepcion from './app/Recepcion';
import PantallaCliente from './app/PantallaCliente';
import PantallaReloj from './app/PantallaReloj';
import Resguardo from './app/Resguardo';
import { reinicia } from './app/almacen';
import { cuentaDe, sal } from './app/sesion';
import { SUCURSALES } from './sucursales';
import './santuario.css';
import './app/app.css';

// ─────────────────────────────────────────────────────────────────────────────
// SANTUARIO (prospecto real, calistenia, Puebla y Cancún) — /gimnasio/santuario
//
// Sin base de datos: el seguimiento vive en este navegador (app/almacen.js) y lo que cambia el coach le sale al cliente.
//   ?rol=sitio    la portada (portadas/Portada.jsx) y el inicio: qué es la calistenia, ejercicios, servicios, sucursales y preguntas (sitio/Sitio.jsx)
//     &en=santuario | elite | cancun   la página de esa sucursal (sitio/Sucursal.jsx). No se comparan entre sí: cada una habla solo de lo suyo
//     ?rol=cliente&en=elite&ve=reloj   abre la app de esa sucursal en esa pantalla (hoy, avances, membresia, billetera, reloj…); con ?rol=direccion, la sección
//   ?rol=direccion  las tres sucursales en números, clientes, pagos, equipo, reportes y avisos (app/direccion/) · ?rol=recepcion  el lector de la entrada
//   ?rol=cliente  la app del cliente, en un teléfono, con la cara de cada sucursal (app/cliente/): Camila en Santuario, Daniel en Elite y Paola en Cancún
//   ?rol=reloj    la app del reloj en grande, junto al teléfono de la misma persona (app/PantallaReloj.jsx)
//   ?rol=coach    la pantalla del coach: su día, sus clientes, sus clases, la biblioteca y su perfil, que es el que se ve en el sitio (app/coach/)
// La visita (sitio/Visita.jsx) y la inscripción (inscripcion/) son las mismas en el sitio, en la app, en Recepción y en Dirección: cuenta, datos, carta responsiva, coach, pago y resumen antes de confirmar.
// Los PDF (carta, comprobantes, recibos y cortes) se hacen en papeles/. Las imágenes para Instagram, en app/historia/. El anuncio de entrada (sitio/Promos.jsx) se controla en Dirección, en Promociones.
// Quien debe su plan solo puede pagar y ver su perfil (app/cliente/Restringida.jsx). Ningún cobro, correo o WhatsApp es real.
// ?fecha=2027-01-05T10:30 adelanta el reloj de toda la demo, para revisar otro día (sitio/fecha.js).
// ?logo=barra deja el logo solo en la barra de arriba (sin él, va integrado: también en la portada).
// El botón de abajo a la derecha llena la pantalla y esconde la barra de KaiZen (sitio/Completa.jsx). ?limpio=1 las quita desde el principio, para capturas.
// Desde el sitio se inicia sesión con una cuenta de ejemplo (sitio/Entrar.jsx, app/sesion.js) y se abre la app, el coach o Dirección.
// Al entrar a una sucursal, cada una tiene su paso (sitio/Cortina.jsx). La membresía y sus cobros automáticos (app/membresia.js) siguen las reglas de Be Fit y son de prueba: no hay pasarela. El equipo está en app/equipo.js. Los datos de las sucursales están en `sucursales.js`; las personas de ejemplo, en `app/datos.js`.
// ─────────────────────────────────────────────────────────────────────────────
const ROLES = [{ id: 'sitio', etiqueta: 'Sitio', Icon: Globe }, { id: 'direccion', etiqueta: 'Dirección', Icon: LayoutDashboard }, { id: 'recepcion', etiqueta: 'Recepción', Icon: ScanLine }, { id: 'coach', etiqueta: 'Coach', Icon: ClipboardList }, { id: 'cliente', etiqueta: 'Cliente', Icon: Smartphone }, { id: 'reloj', etiqueta: 'Reloj', Icon: Watch }];
const GUIA = {
  sitio: ['Al abrir aparece el anuncio con las promociones vigentes. Se controla desde Dirección, en Promociones.', 'Entra a Elite: ahí están el entrenamiento personal, el sauna, los horarios, los planes y los coaches.', 'Toca un plan o una visita: se abre con lo que incluye, lo que no y cómo se paga.', 'Agenda una visita: eliges día y hora, entras con tu cuenta y recibes un código QR con la ubicación en Google Maps.', 'El menú de arriba lleva a las promociones, a las vacantes y a iniciar sesión.', 'El botón de abajo a la derecha muestra el sitio en pantalla completa.'],
  direccion: ['Abre en Elite. Cambia de sucursal o elige Todas: cada número dice de qué sucursal y de qué periodo es.', 'En Clientes abre una ficha: plan, fecha de inicio, día de pago, adeudo, inscripción, anualidad y carta responsiva en PDF.', 'En Pagos envía un comprobante y revisa el corte de cada sucursal.', 'En Promociones programa un cupón con fechas y condiciones, o cambia el anuncio del sitio.', 'En Equipo registra el pago de una quincena y envía el recibo. En Clases, publica el horario en Instagram.', 'En Avisos envía uno o marca un día cerrado. Luego abre Cliente: ya lo recibió.'],
  recepcion: ['Empieza por abrir la caja. Al final del día se cierra contando el efectivo.', 'Pasa un código de prueba. Con un lector USB también lee el pase del teléfono del cliente.', 'Pasa el de Renata: el banco rechazó su pago. Regístralo en ese momento y su acceso se activa.', 'Inscribe a alguien: datos, carta responsiva, coach, pago y un resumen antes de confirmar.', 'En Vender, agrega productos y pasa el QR del cliente para que quede en su historial.', 'Agenda una visita en el sitio y aquí aparece para recibirla.'],
  cliente: ['Inicia sesión con una cuenta de ejemplo, o crea una para ver la inscripción completa.', 'Cambia de sucursal a la izquierda: la app cambia de diseño y de pestañas.', 'Toca «Empezar a entrenar». Al terminar aparece tu historia para compartirla en Instagram.', 'En Avances, pésate en la báscula del gimnasio y revisa cada medida.', 'En la tienda, agrega productos y paga con tarjeta, Apple Pay o en recepción. Todo queda en Mis compras.', 'En «Si no paga» la app queda limitada: solo deja pagar y ver lo que se debe. Paga y se activa sola.'],
  reloj: ['Toca «Serie hecha» en el reloj: el teléfono avanza y empieza el descanso.', 'En «Cronómetro» mide un tiempo y guárdalo: queda en sus avances.', 'En Elite, responde a su coach desde el reloj. Luego abre Coach: ya lo recibió.', 'También se mueve como un reloj: con la rueda del mouse o con el dedo.'],
  coach: ['Mi día reúne a los clientes que necesitan atención, sus clases y su quincena.', 'En Mis clientes abre a Daniel y sube el peso de un ejercicio. En su teléfono aparece el aviso.', 'Usa una plantilla completa o copia la semana de otro cliente.', 'En Check-in revisa cómo durmió, sus hábitos y si pidió una consulta.', 'En Mensajes abre un video, dibuja encima y envíalo con tu comentario.', 'En Mi perfil cambia la foto y la presentación: así aparece en «Conoce a tus coaches».'],
};
/** La guía de arriba: qué probar en cada vista y, al pie, volver a los datos del principio (para enseñarla otra vez desde cero). */
function Guia({ rol, alCerrar }) {
  const [seguro, setSeguro] = useState(false); const limpia = () => { if (!seguro) { setSeguro(true); return; } reinicia(); sal(); try { sessionStorage.removeItem('santuario_promos'); } catch { /* sin permiso */ } window.location.reload(); };
  return <div className="sn-guia"><b>Prueba esto</b><ol>{GUIA[rol].map((p) => <li key={p}>{p}</li>)}</ol>{seguro && <p>Se borra lo que hiciste en esta demo y vuelven los datos de ejemplo.</p>}<footer><button type="button" onClick={alCerrar}>Cerrar</button><button type="button" className="otra" onClick={limpia}>{seguro ? 'Sí, reiniciar' : 'Reiniciar la demo'}</button></footer></div>;
}
const enDe = () => { const e = new URLSearchParams(window.location.search).get('en'); return SUCURSALES[e] ? e : null; };
const rolDe = () => { const r = new URLSearchParams(window.location.search).get('rol'); if (r === 'cliente' && new URLSearchParams(window.location.search).get('ve') === 'reloj' && window.innerWidth > 600) return 'reloj'; return ROLES.some((x) => x.id === r) ? r : 'sitio'; };

export default function SantuarioDemo() {
  const [rol, setRol] = useState(rolDe); const [en, setEn] = useState(enDe); const [guia, setGuia] = useState(false); const [coach, setCoach] = useState('andrea'); const [quien, setQuien] = useState(null); const [suya, setSuya] = useState(() => enDe() || cuentaDe(localStorage.getItem('santuario_sesion'))?.de || 'elite'); const barra = useRef(null); const [mide, setMide] = useState(limpio() ? 0 : 76); const [completa, alterna] = useCompleta(); const sola = completa || limpio(); const alto = sola ? 0 : mide; useState(cargarLetras); useCandado();
  useEffect(() => { const t = document.title; const f = document.body.style.background; document.title = 'Santuario · Demo'; document.body.style.background = '#000'; if (limpio()) document.documentElement.style.scrollbarWidth = 'none'; window.scrollTo(0, 0); return () => { document.title = t; document.body.style.background = f; }; }, []);
  useLayoutEffect(() => { const x = barra.current; if (!x) return undefined; const o = new ResizeObserver(() => setMide(x.offsetHeight || 76)); o.observe(x); return () => o.disconnect(); }, [sola]);
  // entrar a una sucursal y volver: cambia la dirección, para que «atrás» del navegador también funcione. Al volver, regresa a donde iba en el inicio
  const donde = useRef(0);
  const abre = useCallback((id, ancla) => pasa(id || 'inicio', () => {
    const u = new URL(window.location.href); if (id) { if (!u.searchParams.get('en')) donde.current = window.scrollY; u.searchParams.set('en', id); } else u.searchParams.delete('en');
    window.history.pushState(window.history.state, '', u); setEn(id); requestAnimationFrame(() => requestAnimationFrame(() => { if (ancla) document.getElementById(ancla)?.scrollIntoView(); else window.scrollTo({ top: id ? 0 : donde.current, behavior: 'instant' }); }));
  }, !id), []);
  useEffect(() => { const v = (e) => abre(e.detail.de, e.detail.a); const atras = () => { setEn(enDe()); setRol(rolDe()); requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo({ top: enDe() ? 0 : donde.current, behavior: 'instant' }))); }; window.addEventListener('sn-ir', v); window.addEventListener('popstate', atras); return () => { window.removeEventListener('sn-ir', v); window.removeEventListener('popstate', atras); }; }, [abre]);
  const ir = (r, ve) => { const u = new URL(window.location.href); u.searchParams.set('rol', r); u.searchParams.delete('en'); if (ve) u.searchParams.set('ve', ve); else u.searchParams.delete('ve'); setEn(null); window.history.replaceState(window.history.state, '', u); setRol(r); setGuia(false); window.scrollTo({ top: 0, behavior: 'instant' }); };
  return (
    <div className={`sn ${sola ? 'limpio' : ''}`} style={{ '--barra': `${alto}px` }}>
      {!sola && <div ref={barra} className={`sn-kaizen ${rol} ${rol === 'cliente' || rol === 'reloj' ? suya : ''}`}><BarraDemo roles={ROLES} rol={rol} alCambiar={ir} guiaAbierta={guia} alGuia={() => setGuia((v) => !v)} aviso="Demo · personas de ejemplo" />
        {guia && <Guia key={rol} rol={rol} alCerrar={() => setGuia(false)} />}</div>}
      <div className="sn-rol" style={rol === 'sitio' ? undefined : { paddingTop: alto }}><Resguardo key={`${rol}${en || ''}`} alVolver={() => ir(rol)}>{rol === 'sitio' ? <>{en ? <Sucursal key={en} id={en} alInicio={() => abre(null)} /> : <Sitio alEntrar={abre} />}<Visita /><VentanaInscripcion alApp={(id, de) => pasa('puertas', () => { setSuya(de); ir('cliente'); }, true)} /><Promos en={en} alEntrar={abre} alTienda={(de) => pasa('puertas', () => { setSuya(de); ir('cliente', 'tienda'); }, true)} /><Entrar alAbrir={(r, de) => pasa('puertas', () => { if (r === 'coach') { setCoach('andrea'); setQuien(null); } if (r === 'cliente') setSuya(de); ir(r); }, true)} /></> : rol === 'coach' ? <Coach key={`${coach}${quien}`} empieza={coach} quien={quien} /> : rol === 'direccion' ? <Direccion alCoach={(c, q = null) => { setCoach(c); setQuien(q); ir('coach'); }} /> : rol === 'recepcion' ? <Recepcion /> : rol === 'reloj' ? <PantallaReloj suc={suya} alCara={setSuya} /> : <PantallaCliente suc={suya} alCara={setSuya} alReloj={() => ir('reloj')} />}</Resguardo></div>
      <Cortina />
      {!limpio() && <BotonCompleta completa={completa} alterna={alterna} enApp={rol === 'cliente' || rol === 'reloj'} />}
    </div>
  );
}
