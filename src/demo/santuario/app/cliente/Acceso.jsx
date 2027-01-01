import { useState } from 'react';
import { ArrowRight, CalendarCheck, ChevronLeft, ChevronRight, LogOut, MapPin, UserRoundPlus } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { AnimatePresence, motion as M } from 'framer-motion';
import { toque } from '../../../arda/app/nativo';
import { ORDEN, SUCURSALES, enMaps } from '../../sucursales';
import { LogoBarra } from '../../sitio/piezas';
import { Tramite } from '../../sitio/Visita';
import { useCuenta } from '../../inscripcion/Pasos';
import Inscripcion from '../../inscripcion/Inscripcion';
import { QR_VISITA, cuando, enDonde } from '../agenda';
import { useSeguimiento } from '../almacen';
import { APP } from '../cuentasApp';
import { hoyK } from '../dia';
import { entraA } from '../sesion';
import Heroe from './Heroe';
import './acceso.css';

// CÓMO EMPIEZA LA APP (Zahir, 1-ene): primero se inicia sesión o se crea la cuenta. Con cuenta pero sin inscripción se llega a la bienvenida: inscribirse, agendar una visita y cómo llegar. Ya inscrito, se abre la app completa.
const SALE = { type: 'spring', stiffness: 300, damping: 34 }; const TEMA = { elite: 'e', santuario: 's', cancun: 'c' };
const DICE = { elite: ['Tu coach, tu programa y tu membresía', 'Entra para ver tu sesión de hoy, tus avances y tus pagos.'], santuario: ['Tus clases y tus avances', 'Entra para ver la clase que sigue, tus récords y tus pagos.'], cancun: ['Tus clases en Cancún', 'Entra para ver la clase que sigue, tus marcas de Hyrox y tus pagos.'] };
/** La imagen de la sucursal, con el texto abajo. */
const Portada = ({ suc, children }) => <Heroe foto={suc === 'elite' ? 'elite' : suc === 'cancun' ? 'cancun' : undefined} clip={suc === 'santuario' ? 'dominadaSola' : undefined} titulo={DICE[suc][0]} texto={DICE[suc][1]}>{children}</Heroe>;
/** Un trámite adentro del teléfono: la inscripción o la visita, con los colores de la app. */
export const EnTelefono = ({ suc, children }) => <M.div className={`sc-encima ca-tramite ${TEMA[suc]}`} initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={SALE}>{children}</M.div>;

function Formulario({ suc, empieza, alListo, alRegresar }) {
  const c = useCuenta({ de: suc, empieza, alListo }); const nueva = c.modo === 'nueva';
  return (
    <M.section className={`sc-encima ca-tramite ca-forma ${TEMA[suc]}`} initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={SALE} aria-label={nueva ? 'Crear cuenta' : 'Iniciar sesión'}><header><button type="button" aria-label="Regresar" onClick={alRegresar}><ChevronLeft size={26} strokeWidth={2.2} /></button></header>
      <div data-rollo className="pa"><h2>{nueva ? 'Crea tu cuenta' : 'Inicia sesión'}</h2><p className="pa-sub">{nueva ? 'Con ella te inscribes, agendas una visita y entras a la app.' : 'Con el mismo correo que usas en el sitio.'}</p>{c.cuerpo}</div>
      <footer><button type="button" className="pa-boton" disabled={!!c.fase} onClick={c.manda}>{c.fase ? <i className="pa-gira" role="status" aria-label="Un momento" /> : nueva ? 'Crear mi cuenta' : 'Iniciar sesión'}</button></footer></M.section>
  );
}
/** Sin sesión. `alEntrar(cuenta)` avisa quién entró. */
export function Acceso({ suc, alEntrar, alSuc }) {
  const [va, setVa] = useState(null); const ejemplo = APP[suc];
  return (
    <div className="sc ca" data-suc={suc}><div className="sc-mundo"><div className="ca-logo"><LogoBarra de={suc} /></div><div className="ca-hoja"><Portada suc={suc} />
      <div className="ca-botones"><button type="button" className="sc-boton" onClick={() => { toque(); setVa('entra'); }}>Iniciar sesión</button><button type="button" className="sc-boton claro" onClick={() => { toque(); setVa('nueva'); }}>Crear una cuenta</button></div>
      <aside className="cp-demo"><b>Para la demo</b><p>Entra con un toque como {ejemplo.nombre}, que ya es cliente de {SUCURSALES[suc].nombre}.</p><div><button type="button" onClick={() => { toque(); entraA(ejemplo.id); alEntrar({ id: ejemplo.id, de: suc }); }}>Entrar como {ejemplo.nombre.split(' ')[0]}</button>{alSuc && ORDEN.filter((k) => k !== suc).map((k) => <button key={k} type="button" onClick={() => alSuc(k)}>Ver la app de {SUCURSALES[k].nombre}</button>)}</div></aside></div></div>
      <AnimatePresence>{va && <Formulario key={va} suc={suc} empieza={va} alListo={(c) => alEntrar(c)} alRegresar={() => setVa(null)} />}</AnimatePresence></div>
  );
}
const Opcion = (p) => { const { I, t, d, hacer, lleno, href } = p; const C = href ? 'a' : 'button'; return <C {...(href ? { href, target: '_blank', rel: 'noreferrer' } : { type: 'button', onClick: () => { toque(); hacer(); } })} className={`ca-opcion ${lleno ? 'lleno' : ''}`}><I size={24} strokeWidth={1.7} /><span><b>{t}</b>{d}</span>{href ? <ArrowRight size={19} /> : <ChevronRight size={19} />}</C>; };
/** Con cuenta, pero sin inscribirse todavía. */
export function Bienvenida({ cuenta, suc, alSalir, alInscrito }) {
  const s = useSeguimiento(); const [va, setVa] = useState(null); const visita = s.citas.find((c) => c.cuenta === cuenta.id && c.k >= hoyK() && c.estado === 'agendada'); const inscribe = suc !== 'cancun'; const de = visita?.de || suc; const uno = cuenta.nombre.split(' ')[0];
  return (
    <div className="sc ca" data-suc={suc}><div className="sc-mundo"><div className="ca-logo"><LogoBarra de={suc} /></div><div className="ca-hoja hola"><header className="sc-alto"><h1>Hola, {uno}</h1><p>{visita ? 'Tu visita ya está confirmada. Presenta este código al llegar a recepción.' : inscribe ? 'Tu cuenta está lista. Inscríbete para activar tu pase y tu app completa, o agenda una visita para conocer el lugar.' : 'Tu cuenta está lista. Agenda tu primera clase para conocer el lugar.'}</p></header>
      {visita && <article className="ca-visita"><span><QRCodeSVG value={QR_VISITA(visita)} size={148} bgColor="#fff" fgColor="#0d0d0e" /></span><div><small>{visita.que}</small><b>{cuando(visita)}</b><p>{enDonde(visita.de)}<br />Folio {visita.folio}</p></div></article>}
      <div className="ca-opciones">{inscribe && <Opcion I={UserRoundPlus} lleno t="Inscribirme" d="Plan, datos, carta responsiva, coach y pago" hacer={() => setVa('inscripcion')} />}{!visita && <Opcion I={CalendarCheck} lleno={!inscribe} t="Agendar una visita" d={inscribe ? 'Conoce el lugar y entrena ese mismo día' : 'Tu primera clase es gratis. Ahí mismo te inscriben.'} hacer={() => setVa('visita')} />}<Opcion I={MapPin} t="Cómo llegar" d={SUCURSALES[de].direccion} href={enMaps(de)} /></div>
      <button type="button" className="cp-salir" onClick={alSalir}><LogOut size={18} />Cerrar sesión</button></div></div>
      <AnimatePresence>{va === 'inscripcion' && <EnTelefono key="i" suc={suc}><Inscripcion origen="app" arranca={{ de: suc }} alCerrar={() => setVa(null)} alListo={(id, d) => { setVa(null); alInscrito(id, d); }} /></EnTelefono>}{va === 'visita' && <EnTelefono key="v" suc={suc}><Tramite arranca={{ de: suc }} alCerrar={() => setVa(null)} /></EnTelefono>}</AnimatePresence></div>
  );
}
