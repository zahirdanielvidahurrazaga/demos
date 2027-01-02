import { useState } from 'react';
import Resguardo from './Resguardo';
import Telefono from './Telefono';
import { ORDEN, SUCURSALES } from '../sucursales';
import { useSeguimiento } from './almacen';
import { quienDebe, yoDe, yoSocio } from './miApp';
import { simulaRechazo } from './membresia';
import { cuentaDe, sal, useSesion } from './sesion';
import App from './cliente/App';
import { Acceso, Bienvenida } from './cliente/Acceso';
import './app.css';
import './escenario.css';

// La app del cliente en su teléfono. Se escoge la sucursal y la app cambia de cara, de pestañas y de lo que mide. En un celular de verdad llena la pantalla, sin marco.
const INICIO = ['inicio', 'Entrar a la app', 'Cómo empieza: iniciar sesión o crear una cuenta, inscribirse y entrar.'];
const HOY = ['hoy', 'Hoy', 'La clase que sigue, su versión de cada ejercicio y un modo para entrenar con reloj.']; const BASCULA = ['bascula', 'Báscula', 'Se pesa en recepción y llega todo: grasa, músculo, agua y más.']; const PAGO = ['membresia', 'Membresía y pagos', 'Se cobra sola cada mes. Cambia de tarjeta, de plan, la pausa o la cancela.']; const PASE = ['billetera', 'Pase en la billetera', 'Su código en Apple Wallet o Google Wallet, y también en el reloj.']; const COMIDA = ['nutricion', 'Nutrición', 'El plan en porciones, sin contar calorías. Registra con un toque o con foto.']; const TIENDA = ['tienda', 'Tienda y cupones', 'Productos, programas y su historial de compras. Paga con tarjeta, Apple Pay o en recepción.']; const SALUD = ['salud', 'Datos de su reloj', 'Sueño, pulso y pasos de Garmin, WHOOP, Apple Watch y otros.']; const VIDEOS = ['videos', 'Videos de ejercicios', 'La biblioteca del gimnasio, con cámara lenta y lo que hay que cuidar.']; const RELOJ = ['reloj', 'App para el reloj', 'Marca series, descanso y tiempos sin sacar el teléfono.'];
const FIN = ['fin', 'Al terminar de entrenar', 'El resumen de su sesión y su historia para compartir en Instagram.'];
const DEBE = ['debe', 'Si no paga', 'Solo ve lo que debe y cómo pagar. En cuanto paga, su app se activa sola.'];
// Si en esa sucursal ya todos pagaron, a esta persona se le simula un cobro rechazado.
const LE_FALLA = { elite: 'arturo', santuario: 'pablo', cancun: 'gael' };
const DICE = {
  santuario: [HOY, FIN, VIDEOS, ['clases', 'Clases', 'Todas las horas con su coach. Avisa a cuál va, sin apartar lugar.'], ['avances', 'Avances', 'Sus récords, los días que vino y lo que falta para cada ejercicio.'], ['comunidad', 'Comunidad', 'El reto, quién está en el gimnasio y las fechas que vienen.'], BASCULA, SALUD, TIENDA, PAGO, DEBE, PASE, RELOJ],
  elite: [['hoy', 'Rutina del día', 'La sesión que le asignó su coach, con reloj, hábitos y el check-\u2060in de la semana.'], FIN, VIDEOS, COMIDA, SALUD, TIENDA, ['semana', 'Su semana', 'Qué le toca cada día y en qué semana del programa va.'], ['avances', 'Avances y medidas', 'Sus récords, su evaluación y los días que ha venido.'], BASCULA, ['comunidad', 'Comunidad', 'Quién está en el gimnasio, los eventos que vienen y cómo invitar a alguien.'], ['coach', 'Mensajes con su coach', 'Envía video de una serie y lo recibe corregido.'], PAGO, DEBE, PASE, RELOJ],
  cancun: [HOY, FIN, VIDEOS, ['clases', 'Clases', 'Calistenia y Hyrox de cada día, con su coach.'], ['avances', 'Marcas de Hyrox', 'Su mejor tiempo en cada estación.'], ['comunidad', 'Comunidad', 'Quién está en el gimnasio, los eventos que vienen y cómo invitar a alguien.'], BASCULA, SALUD, TIENDA, PAGO, DEBE, PASE, RELOJ],
};
export default function PantallaCliente({ suc, alCara, alReloj }) {
  const s = useSeguimiento(); const [ve, setVe] = useState(() => { const k = new URLSearchParams(window.location.search).get('ve'); const sirve = ['cupones', 'compras', 'bascula'].includes(k) || DICE[suc].some(([x]) => x === k); const d = quienDebe(s, suc); return { k: sirve && (k !== 'debe' || d) ? k : 'inicio', n: 0, d }; }); const id = useSesion(); const chico = window.matchMedia('(max-width: 600px)').matches;
  // `inicio` = como la abre cualquiera: pide sesión. Las demás opciones de la lista entran directo a esa pantalla, con la persona de ejemplo si no hay sesión de esta sucursal o si quien entró se acaba de inscribir y todavía no tiene programa (así la lista siempre enseña algo).
  const cuenta = cuentaDe(id); const mia = cuenta?.rol === 'cliente' ? cuenta : null; const suyo = mia && yoDe(s, mia); const aqui = suyo?.suc === suc ? suyo : null; const inicio = ve.k === 'inicio'; const quien = ve.k === 'debe' ? yoSocio(s, ve.d) : inicio || (aqui && Object.keys(s.semanas[aqui.id] || {}).length) ? aqui : null; const pon = (k) => { alCara(k); setVe({ k: inicio || ve.k === 'billetera' ? ve.k : 'hoy', n: ve.n + 1 }); }; const entro = (c) => { if (c.rol && c.rol !== 'cliente') return; const q = yoDe(s, c); if (c.de && c.de !== suc) alCara(c.de); setVe({ k: 'inicio', n: ve.n + 1, q: !!q }); }; const salir = () => { sal(); setVe({ k: 'inicio', n: ve.n + 1 }); };
  const moroso = () => { const d = quienDebe(s, suc); if (d) return d; simulaRechazo(LE_FALLA[suc]); return LE_FALLA[suc]; };
  const [tramite, setTramite] = useState(false); // mientras ve su confirmación, todavía no entra a la app
  const dentro = inicio && !mia ? <Acceso key={`a${suc}`} suc={suc} alSuc={chico ? pon : undefined} alEntrar={entro} /> : inicio && (!suyo || tramite) ? <Bienvenida key={mia.id} cuenta={mia} suc={suc} alTramite={setTramite} alSalir={salir} alInscrito={(x, de) => { if (de !== suc) alCara(de); }} /> : inicio && !aqui ? <Otra key="o" suc={suc} suyo={suyo} alIr={() => alCara(suyo.suc)} alSalir={salir} /> : <App key={`${suc}${ve.k}${ve.n}${quien?.id || ''}`} suc={suc} yo={quien || undefined} empieza={inicio || ve.k === 'debe' ? 'hoy' : ve.k} alSuc={chico ? pon : undefined} alSalir={salir} />;
  const app = <Resguardo key={`r${suc}${ve.k}${ve.n}`} telefono alVolver={() => setVe({ k: inicio ? 'inicio' : 'hoy', n: ve.n + 1 })}>{dentro}</Resguardo>; // lo que falle dentro del teléfono se queda en el teléfono
  return (
    <div className={`se ${suc}`}><i className="se-fondo" key={suc} aria-hidden="true" />
      <div><h1>La app del cliente</h1><p>Cada sucursal tiene la suya: cambia el diseño, las pestañas y lo que se mide.</p><div className="se-suc" role="group" aria-label="Sucursal">{ORDEN.map((k) => <button key={k} type="button" aria-pressed={suc === k} onClick={() => pon(k)}>{SUCURSALES[k].nombre}</button>)}</div></div>
      <div className="st-tel">{chico ? app : <Telefono>{app}</Telefono>}</div>
      <ul>{[INICIO, ...DICE[suc]].map(([k, t, d]) => <li key={k}><button type="button" aria-current={ve.k === k} onClick={() => { if (k === 'reloj') alReloj(); else { if (k === 'inicio') sal(); setVe({ k, n: ve.n + 1, d: k === 'debe' ? moroso() : null }); } }}><b>{t}</b><span><u>{d}</u></span></button></li>)}</ul>
    </div>
  );
}
/** La sesión es de otra sucursal: se dice y se ofrece ir. */
function Otra({ suc, suyo, alIr, alSalir }) { return <div className="sc ca" data-suc={suc}><div className="sc-mundo"><div className="ca-hoja hola"><header className="sc-alto"><h1>Tu cuenta es de {SUCURSALES[suyo.suc].nombre}</h1><p>Iniciaste sesión como {suyo.nombre}.</p></header><div className="ca-botones"><button type="button" className="sc-boton" onClick={alIr}>Ir a mi app de {SUCURSALES[suyo.suc].nombre}</button><button type="button" className="sc-boton claro" onClick={alSalir}>Cerrar sesión</button></div></div></div></div>; }
