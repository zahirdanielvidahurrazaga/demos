import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { BellRing, CalendarDays, Castle, IdCard, NotebookPen } from 'lucide-react';
import { FAMILIA, MOMENTOS, adulto, ahoraMin, alumno, dia, entregar, grado, hora, irA, llamar, meToca, momentoDe, obtener, pedirPermiso, registrarEntrada, useEscuela, useReloj, yaVa } from '../datos';
import Iphone from '../../cafeteria/Iphone';
import { crearRollos, toque } from '../../alma/movil/gestos';
import { crearPaginas } from '../../alma/movil/motores';
import { Amigo, Logo } from '../marca';
import { Opciones } from '../comun';
import { useMedia } from '../util';
import Hoy from './Hoy';
import Recoger from './Recoger';
import Calendario from './Calendario';
import AvisosApp from './AvisosApp';
import Escuela from './Escuela';
import { Permiso } from './piezas';
import './familia.css';

// ─────────────────────────────────────────────────────────────────────────────
// LA FAMILIA — la app de Mariana, mamá de Emilia (kínder) y Mateo (primaria).
// Una sola pregunta manda: ¿dónde está mi hijo? La contesta el portón. El color y
// el amigo son los de su grupo, los mismos de su credencial, así se sabe de quién
// se habla sin leer. En compu va dentro de un teléfono; en celular llena la pantalla.
//
// Se siente de teléfono: las pestañas se pasan con el dedo, las hojas se jalan para
// cerrarlas y la página rebota (los motores son los de la app de Studio Alma).
// ─────────────────────────────────────────────────────────────────────────────

const PESTANAS = [{ id: 'hoy', nombre: 'Hoy', Icono: Castle }, { id: 'recoger', nombre: 'Recoger', Icono: IdCard }, { id: 'calendario', nombre: 'Calendario', Icono: CalendarDays }, { id: 'avisos', nombre: 'Avisos', Icono: BellRing }, { id: 'escuela', nombre: 'Escuela', Icono: NotebookPen }];

// La barra de arriba del teléfono con la hora de la escuela (la del iPhone de Barista siempre dice 9:41 y aquí se contradice)
const Estado = ({ min }) => (
  <div className="cc-fa-estado" aria-hidden="true"><b>{hora(min)}</b>
    <span><svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5.4" width="3" height="6.6" rx="1" /><rect x="10" y="2.8" width="3" height="9.2" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg><svg viewBox="0 0 16 12"><path d="M8 2.4c2.2 0 4.2.9 5.7 2.3l1.1-1.2A9.9 9.9 0 0 0 8 .7C5.400 .7 3 1.700 1.200 3.500l1.100 1.200A8.200 8.200 0 0 1 8 2.400Zm0 3.700c1.200 0 2.300.500 3.100 1.200l1.200-1.200A6.300 6.300 0 0 0 8 4.400c-1.700 0-3.200.700-4.300 1.700l1.200 1.200C5.700 6.600 6.800 6.100 8 6.100Zm1.900 2.500a2.700 2.700 0 0 0-3.800 0L8 10.600l1.900-2Z" /></svg><svg viewBox="0 0 27 12"><rect x=".5" y=".5" width="22" height="11" rx="3.400" fill="none" stroke="currentColor" opacity=".45" /><rect x="2" y="2" width="17" height="8" rx="2" /><path d="M24 4v4c.900-.300 1.500-1.100 1.500-2S24.900 4.300 24 4Z" opacity=".5" /></svg></span>
  </div>
);

// El aviso que cae de arriba, como en el teléfono de verdad
function Cae({ e, hijos, alTocar }) {
  const [n, setN] = useState(null); const visto = useRef(e.notif[0]?.id);
  useEffect(() => {
    const u = e.notif[0]; if (!u || u.id === visto.current) return undefined;
    visto.current = u.id; if (u.permiso || !hijos.includes(u.a)) return undefined;
    const pon = setTimeout(() => setN(u), 60); return () => clearTimeout(pon);
  }, [e.notif, hijos]);
  // su reloj va aparte: si el día vuelve a empezar mientras está puesto, no se queda pegado
  useEffect(() => { if (!n) return undefined; const quita = setTimeout(() => setN(null), 5200); return () => clearTimeout(quita); }, [n]);
  if (!n || !e.notif.some((x) => x.id === n.id)) return null; const g = grado(alumno(e, n.a).grado);
  return <button type="button" className={`cc-fa-cae ${n.alerta ? 'mal' : ''}`} key={n.id} onClick={() => { setN(null); alTocar(n.a); }} role="status"><span style={{ background: g.papel }}><Amigo de={g.animal} cara /></span><span><b>{n.titulo}</b><small>{n.texto}</small></span></button>;
}

function App({ e, min, id, alHijo, marco }) {
  const [ve, setVe] = useState(0); const pista = useRef(null); const motor = useRef(null); const raiz = useRef(null); const barra = useRef(null); const cambia = useEffectEvent((j) => { toque(); setVe(j); });
  const a = alumno(e, id); const g = grado(a.grado); const hijos = FAMILIA.hijos.map((i) => alumno(e, i));
  const pendientes = e.avisos.filter((x) => meToca(x, hijos) && x.pide && !e.enterado[x.id]).length;
  const permiso = e.permiso?.estado === 'espera' && e.permiso.alumnos.some((i) => FAMILIA.hijos.includes(i)) ? e.permiso : null;
  useLayoutEffect(() => {
    const m = crearPaginas(pista.current, { inicial: 0, alMover: (x, y, u) => barra.current?.style.setProperty('--en', (x + (y - x) * Math.max(0, Math.min(1, u))).toFixed(4)), alCambiar: (j) => cambia(j) }); motor.current = m;
    const quita = crearRollos(raiz.current, { alJalar: () => new Promise((r) => { setTimeout(r, 900); }) });
    return () => { m.fin(); quita(); motor.current = null; };
  }, []);
  useEffect(() => { motor.current?.ir(ve); }, [ve]);
  const ir = (v) => { const j = PESTANAS.findIndex((p) => p.id === v); if (j === ve) pista.current.children[j].scrollTo({ top: 0, behavior: 'smooth' }); setVe(j); };
  const props = { e, min, a, g, hijos, ir, alHijo };
  // de quién se está hablando: las caras de los hijos, siempre en el mismo lugar
  const quien = <div className="cc-fa-hijos" role="group" aria-label="Escoge a quién ver">{hijos.map((h) => { const gh = grado(h.grado); return <button key={h.id} type="button" aria-pressed={h.id === id} onClick={() => { toque(); alHijo(h.id); }} style={{ '--q': gh.papel }}><Amigo de={gh.animal} cara />{h.nombre}</button>; })}</div>;
  const paginas = { hoy: <Hoy {...props} />, recoger: <Recoger {...props} />, calendario: <Calendario />, avisos: <AvisosApp {...props} />, escuela: <Escuela {...props} /> };
  return (
    <div ref={raiz} className={`cc-fa ${PESTANAS[ve].id} ${permiso ? 'pregunta' : ''}`} style={{ '--p': g.suave, '--a': g.papel, '--b': g.sobre, '--s': g.tinta, '--h': g.hondo }}>
      {marco && <Estado min={min} />}
      <div className="cc-fa-pista" ref={pista}>{PESTANAS.map((p, i) => <section key={p.id} className={`cc-fa-pag ${p.id}`} data-rollo data-hule="actualiza" inert={ve !== i} aria-label={p.nombre}><div className="cc-fa-goma"><span className="cc-fa-jala" aria-hidden="true"><Amigo de={g.animal} vivo /></span>{!['avisos', 'calendario'].includes(p.id) && quien}{paginas[p.id]}</div></section>)}</div>
      <nav className="cc-fa-tabs" ref={barra} aria-label="Secciones"><i />{PESTANAS.map((p, i) => <button key={p.id} type="button" aria-current={ve === i ? 'page' : undefined} onClick={() => { toque(); ir(p.id); }}><span><p.Icono size={22} strokeWidth={2.4} />{p.id === 'avisos' && pendientes > 0 && <em>{pendientes}</em>}</span>{p.nombre}</button>)}</nav>
      <Cae e={e} hijos={FAMILIA.hijos} alTocar={(x) => { alHijo(x); ir('hoy'); }} />
      {permiso && <Permiso e={e} p={permiso} />}
    </div>
  );
}

// Lo que pasa del otro lado (la puerta), a la mano para enseñar la app sin abrir otra pestaña
export function Pruebas({ e, min }) {
  const m = momentoDe(min); const [a, b] = FAMILIA.hijos.map((i) => ({ a: alumno(e, i), d: dia(e, alumno(e, i), min) })); const adentro = [a, b].filter((x) => x.d.entro !== null && x.d.salio === null).map((x) => x.a.id);
  const [ocupado, setOcupado] = useState(false);
  const recoge = () => {
    setOcupado(true); if (momentoDe(ahoraMin(obtener())) !== 'salida') irA('salida');
    setTimeout(() => llamar(FAMILIA.hijos, 'a-andres'), 500); setTimeout(() => FAMILIA.hijos.forEach(yaVa), 3600); setTimeout(() => { entregar(FAMILIA.hijos, 'a-andres'); setOcupado(false); }, 6800);
  };
  const pide = () => { if (momentoDe(ahoraMin(obtener())) !== 'salida') irA('salida'); setTimeout(() => pedirPermiso({ quien: 'a-raul', nombre: adulto(e, 'a-raul').nombre, parentesco: 'Tío', alumnos: FAMILIA.hijos }), 500); };
  return (
    <div className="cc-fa-pruebas">
      <p>Haz que pase algo en la puerta</p>
      <div>{m === 'entrada' && [a, b].map((x) => <button key={x.a.id} type="button" className="cc-boton chico claro" disabled={x.d.entro !== null} onClick={() => registrarEntrada(x.a.id)}>{x.a.nombre} llega</button>)}
        <button type="button" className="cc-boton chico claro" disabled={ocupado || (m === 'salida' && !adentro.length)} onClick={recoge}>Su papá los recoge</button>
        <button type="button" className="cc-boton chico claro" disabled={ocupado || !!e.permiso || (m === 'salida' && !adentro.length)} onClick={pide}>Llega el tío Raúl, que no está en la lista</button></div>
    </div>
  );
}

export default function Familia() {
  const e = useEscuela(); const min = useReloj(1000); const chico = useMedia('(max-width: 820px)');
  const [id, setId] = useState(() => { const h = new URLSearchParams(window.location.search).get('h'); return FAMILIA.hijos.includes(h) ? h : FAMILIA.hijos[0]; });
  const g = grado(alumno(e, id).grado); const app = <App e={e} min={min} id={id} alHijo={setId} marco={!chico} />;
  if (chico) return <div className="cc-fa-movil">{app}</div>;
  return (
    <div className="cc-fa-mesa" style={{ '--p': g.suave, '--s': g.tinta }}>
      <div className="cc-fa-lado">
        <Logo size={34} />
        <h1>¿Ya entró? ¿Con quién se fue?</h1>
        <p>Es el teléfono de Mariana, mamá de Emilia y Mateo. Todo lo que pasa en la puerta le llega aquí, y nadie se los lleva sin que ella lo sepa.</p>
        <Opciones nombre="Momento del día" valor={momentoDe(min)} alCambiar={irA} opciones={MOMENTOS.map((x) => ({ id: x.id, nombre: x.nombre }))} />
        <Pruebas e={e} min={min} />
        <p className="cc-fa-hora">En la escuela son las {hora(min)}.</p>
      </div>
      <Iphone logico={393} estado={false} className="cc-fa-iphone">{app}</Iphone>
    </div>
  );
}
