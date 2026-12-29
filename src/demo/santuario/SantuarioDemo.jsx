import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ClipboardList, Globe, LayoutDashboard, ScanLine, Smartphone } from 'lucide-react';
import BarraDemo from '../kaizen/BarraDemo';
import { cargarLetras, limpio } from './portadas/comun';
import Barra from './portadas/Barra';
import Sitio from './sitio/Sitio';
import Coach from './app/Coach';
import Direccion from './app/Direccion';
import Recepcion from './app/Recepcion';
import PantallaCliente from './app/PantallaCliente';
import './santuario.css';
import './app/app.css';

// ─────────────────────────────────────────────────────────────────────────────
// SANTUARIO (prospecto real, calistenia, Puebla y Cancún) — /gimnasio/santuario
//
// Sin base de datos: el seguimiento vive en este navegador (app/almacen.js) y lo que cambia el coach le sale al cliente.
//   ?rol=sitio    la portada con la persona en la barra (portadas/Barra.jsx) y el sitio de las dos sucursales (sitio/)
//   ?rol=direccion  las tres sucursales en números · ?rol=recepcion  el lector de la entrada
//   ?rol=cliente  la app del cliente de Elite, en un teléfono
//   ?rol=coach    la pantalla del coach
// ?limpio=1 quita la barra de KaiZen, para capturas. Los datos de las sucursales están en `sucursales.js`; las personas de ejemplo, en `app/datos.js`.
// ─────────────────────────────────────────────────────────────────────────────
const ROLES = [{ id: 'sitio', etiqueta: 'Sitio', Icon: Globe }, { id: 'direccion', etiqueta: 'Dirección', Icon: LayoutDashboard }, { id: 'recepcion', etiqueta: 'Recepción', Icon: ScanLine }, { id: 'coach', etiqueta: 'Coach', Icon: ClipboardList }, { id: 'cliente', etiqueta: 'Cliente', Icon: Smartphone }];
const GUIA = {
  sitio: ['Baja despacio: la cámara se aleja y la barra resulta ser la T de Santuario. Sigue bajando y se vuelve Elite.', 'Compara las dos sucursales y toca «Ver Elite»: horarios y planes cambian.', 'En «Tú entrenas. Tu coach lo ve» marca una serie en el teléfono y mira la pantalla del coach.', 'Toca «Agenda tu visita» y aparta un día.'],
  direccion: ['Cambia entre las tres sucursales o una sola: todos los números cambian.', 'Mira a qué hora llega más gente. Como no hay cupos, eso dice dónde hace falta otro coach.', 'Toca a un coach y ves su pantalla, tal como la ve.'],
  recepcion: ['Pasa una credencial de abajo. Con un lector USB también lee el pase del teléfono del cliente.', 'Pasa la de Renata: debe su mes. Toca «Ya pagó».', 'Pasa la de Lucía: ya usó sus dos clases de la semana.', 'Aparta una visita en el sitio y aquí te sale.'],
  cliente: ['Marca las series de hoy. Entre una y otra corre el descanso.', 'En «Andrea» mándale un video de tu serie. Luego cambia a Coach y revísalo.', 'En Avances está el camino a cada habilidad, paso por paso.'],
  coach: ['Arriba salen los que te necesitan: quién escribió, quién no ha venido y a quién se le acaba el plan.', 'Abre a Daniela y súbele el peso a un ejercicio. En su teléfono sale el aviso.', 'Pasa la sesión del jueves de alguien a otro día.', 'En Mensajes abre un video, dibuja encima y mándaselo con tu comentario.'],
};
const rolDe = () => { const r = new URLSearchParams(window.location.search).get('rol'); return ROLES.some((x) => x.id === r) ? r : 'sitio'; };

export default function SantuarioDemo() {
  const [rol, setRol] = useState(rolDe); const [guia, setGuia] = useState(false); const [coach, setCoach] = useState('andrea'); const barra = useRef(null); const [alto, setAlto] = useState(limpio() ? 0 : 76); useState(cargarLetras);
  useEffect(() => { const t = document.title; const f = document.body.style.background; document.title = 'Santuario · Demo'; document.body.style.background = '#000'; if (limpio()) document.documentElement.style.scrollbarWidth = 'none'; window.scrollTo(0, 0); return () => { document.title = t; document.body.style.background = f; }; }, []);
  useLayoutEffect(() => { const x = barra.current; if (!x) return undefined; const o = new ResizeObserver(() => setAlto(x.offsetHeight || 76)); o.observe(x); return () => o.disconnect(); }, []);
  const ir = (r) => { const u = new URL(window.location.href); u.searchParams.set('rol', r); window.history.replaceState(window.history.state, '', u); setRol(r); setGuia(false); window.scrollTo({ top: 0, behavior: 'instant' }); };
  return (
    <div className={`sn ${limpio() ? 'limpio' : ''}`} style={{ '--barra': `${alto}px` }}>
      {!limpio() && <div ref={barra} className={`sn-kaizen ${rol}`}><BarraDemo roles={ROLES} rol={rol} alCambiar={ir} guiaAbierta={guia} alGuia={() => setGuia((v) => !v)} aviso="Demo · personas de ejemplo" />
        {guia && <div className="sn-guia"><b>Prueba esto</b><ol>{GUIA[rol].map((p) => <li key={p}>{p}</li>)}</ol><button type="button" onClick={() => setGuia(false)}>Cerrar</button></div>}</div>}
      <div className="sn-rol" style={rol === 'sitio' ? undefined : { paddingTop: alto }}>{rol === 'sitio' ? <><Barra /><Sitio /></> : rol === 'coach' ? <Coach key={coach} empieza={coach} /> : rol === 'direccion' ? <Direccion alCoach={(c) => { setCoach(c); ir('coach'); }} /> : rol === 'recepcion' ? <Recepcion /> : <PantallaCliente />}</div>
    </div>
  );
}
