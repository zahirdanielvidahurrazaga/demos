import { useEffect, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { addClassToCalendar } from '../../hooks/useCalendar';
import { mexicoClassStart } from '../../lib/dates';
import { Avatar, Aviso } from './piezas';
import { Pantalla } from './movil/Capas';
import { avisa } from './movil/avisa';
import { toque } from './movil/gestos';
import { Onda } from './sitio/marcaPiezas';
import { ritmoDe } from './sitio/marcaRitmos';
import Sala from './cama/Sala';
import Tarjeta from './cama/Tarjeta';
import { comoSeLlama, guardaLugar, sueltaLugar, useMiLugar } from './cama/lugares';
import { CLASES, COACHES, INTENSIDAD, lista } from './sitio/marcaTextos';
import {
  coachDe, descargarIcs, diaTexto, estadoDeClase, faltaTexto, hora, ilimitado, inicioDeClase, MOTIVOS_CANCELAR,
} from './datos';

// Una clase: qué es, quién la da, cuántos lugares quedan y LA acción que toca
// (reservar, entrar a la lista de espera, aceptar el lugar liberado o cancelar).
// Las reglas viven en AuthContext y en la base, igual que en la app de Be Fit.
// Nace de la fila (o de la portada) que tocaste y regresa ahí al cerrarla o jalarla.
// Al reservar escoges tu reformer en la sala (cama/Sala.jsx), y después lo puedes cambiar sin cancelar.
export default function HojaClase({ dato, ...p }) {
  const [ultimo, setUltimo] = useState(dato); if (dato && dato !== ultimo) setUltimo(dato);
  return ultimo && <Ficha key={ultimo.k || 'sitio'} {...ultimo} {...p} abierta={Boolean(dato)} alFin={() => setUltimo((x) => (x === ultimo ? null : x))} />;
}

function Ficha({ clase: claseAbierta, fecha, origen, cfg, abierta, alFin, alCerrar, alVerPase, alPlanes }) {
  const {
    bookClass, cancelClass, acceptOffer, declineOffer, myReservations, waitlistPositions,
    classesRemaining, planExpiresAt, coaches, globalClasses, user,
  } = useAuth();
  const miLugar = useMiLugar(); const [sala, setSala] = useState(null); // { origen, tenia }: la sala abierta
  const [enviando, setEnviando] = useState(false);
  const [mensaje, setMensaje] = useState(null);
  const [apartar, setApartar] = useState(true);
  const enVuelo = useRef(false);
  // La clase VIVA (cupos al día tras reservar/cancelar o por realtime), no la copia de cuando se abrió.
  const clase = (globalClasses || []).find((c) => c.id === claseAbierta?.id) || claseAbierta;
  const [verCoach, setVerCoach] = useState(false);
  const [companeras, setCompaneras] = useState(null);
  const [enCalendario, setEnCalendario] = useState(false);

  // Quién más va: solo si ella ya está inscrita (get_class_attendees no
  // devuelve rosters ajenos), igual que ClassmatesList de Be Fit.
  const inscrita = Boolean(clase && (myReservations || []).some((r) => r.classId === clase.id && (r.status || 'confirmed') === 'confirmed'));
  useEffect(() => {
    if (!inscrita || !clase?.id) return undefined;
    let vivo = true;
    supabase.rpc('get_class_attendees', { p_class_id: clase.id })
      .then(({ data, error }) => { if (vivo) setCompaneras(error ? [] : (data || [])); });
    return () => { vivo = false; };
  }, [inscrita, clase?.id]);

  const estado = estadoDeClase(clase, myReservations, fecha);
  const inicio = inicioDeClase(clase, fecha);
  const coach = coachDe(clase, coaches);
  const nombre = (coach?.full_name || clase.instructor || '').split(' ')[0];
  const h = hora(clase.time);
  const lugares = clase.spots ?? 0;
  const vencida = planExpiresAt && new Date(planExpiresAt) < new Date();

  const correr = async (accion) => {
    if (enVuelo.current) return undefined;
    enVuelo.current = true;
    setEnviando(true);
    setMensaje(null);
    try { return await accion(); } finally { enVuelo.current = false; setEnviando(false); }
  };

  const puedeReservar = () => {
    if (classesRemaining <= 0) { setMensaje(['error', 'No te quedan clases en tu paquete.', true]); return false; }
    if (vencida) { setMensaje(['error', 'Tu membresía venció. Renuévala para reservar.', true]); return false; }
    return true;
  };
  const [cama, Cama] = comoSeLlama(clase.title); const mio = estado.tipo === 'mia' ? miLugar(clase.id) : null;
  const abrirSala = (origenSala) => { if (mio === null && !puedeReservar()) return; setMensaje(null); setSala({ origen: origenSala, tenia: mio, k: Date.now() }); };
  // `n`: el reformer que escogió en la sala (de 0 a 9). Regresa true si ya es suyo, 'cierra' si no alcanzó lugar, o el error que se le dice ahí mismo.
  const reservar = (n = null) => correr(async () => {
    if (!puedeReservar()) return 'cierra';
    if (n !== null) guardaLugar(user?.id, clase.id, n, inicio);
    const r = await bookClass(clase, estado.tipo === 'llena' ? apartar : false);
    if (r === 'confirmed') { setMensaje(null); toque(30); avisa(n === null ? 'Lugar apartado' : `${Cama} ${n + 1} apartado`, clase.title); return true; }   // la hoja cambia sola y enseña tu reformer
    if (n !== null) sueltaLugar(user?.id, clase.id);
    if (r === 'waitlist') { setMensaje(['ok', apartar && n === null ? 'Estás en la lista. Si se libera un lugar, es tuyo automáticamente.' : 'Estás en la lista. Te avisamos si se libera un lugar.']); return 'cierra'; }
    if (n === null) setMensaje(['error', 'No se pudo reservar. Actualiza e inténtalo de nuevo.']);
    return 'No se pudo apartar. Inténtalo de nuevo.';
  });
  const elegir = async (n) => { if (mio === null) return reservar(n); guardaLugar(user?.id, clase.id, n, inicio); toque(30); avisa(`Ahora tienes el ${n + 1}`, clase.title); return true; };

  const cancelar = () => correr(async () => {
    const r = await cancelClass(clase.id);
    if (r?.success) sueltaLugar(user?.id, clase.id);
    if (r?.success) setMensaje(['ok', estado.tipo === 'espera' ? 'Saliste de la lista de espera.' : 'Cancelada. La clase regresó a tu paquete.']);
    else setMensaje(['error', MOTIVOS_CANCELAR[r?.reason] || 'No se pudo cancelar. Inténtalo de nuevo.']);
  });

  const aceptar = () => correr(async () => {
    const r = await acceptOffer(clase.id);
    const motivos = { expired: 'La oferta ya venció.', gone: 'Esa oferta ya no está.', no_credits: 'No te quedan clases.', membership: 'Tu membresía venció.' };
    setMensaje(r?.success ? ['ok', '¡Es tuyo! Te esperamos.'] : ['error', motivos[r?.reason] || 'No se pudo confirmar.']);
  });
  const ceder = () => correr(async () => {
    const r = await declineOffer(clase.id);
    setMensaje(r?.success ? ['ok', 'Cediste el lugar a la siguiente de la lista.'] : ['error', 'No se pudo ceder. Inténtalo de nuevo.']);
  });

  const posicion = waitlistPositions?.[clase.id];

  const agregarCalendario = async () => {
    if (!inicio) return;
    if (Capacitor.isNativePlatform()) {
      const id = await addClassToCalendar({ ...clase, classId: clase.id }, fecha || clase.date);
      setEnCalendario(Boolean(id));
      if (!id) setMensaje(['error', 'No se pudo agregar. Da permiso de calendario en Configuración.']);
      return;
    }
    // La hora del estudio (México), no la zona del teléfono.
    const inicioMx = mexicoClassStart(fecha || clase.date, clase.time) || inicio;
    descargarIcs({
      titulo: `${clase.title} — ${cfg?.nombre || 'Pilates'}`, inicio: inicioMx, lugar: cfg?.nombre || '',
      notas: `Con ${coach?.full_name || clase.instructor || 'tu coach'}. ${mio === null ? '' : `${Cama} ${mio + 1}. `}Lleva calcetines antiderrapantes. Tu pase está en la app.`,
    });
    setEnCalendario('descargado');
  };

  const r = ritmoDe(clase.title); const ficha = CLASES[clase.title]; const van = companeras?.length || 0;

  const dicho = mensaje && <><Aviso tono={mensaje[0]}>{mensaje[1]}</Aviso>{mensaje[2] && alPlanes && <button type="button" className="ak-boton marca ancho" onClick={alPlanes}>Ver planes</button>}</>;

  return (
    <>
    <Pantalla modo="zoom" abierta={abierta} origen={origen} alCerrar={alCerrar} alFin={alFin} titulo={clase.title} className="clase de-clase" data-ritmo={r.id} tapada={Boolean(sala)}>
      <div className="ak-ficha-cab" data-ritmo={r.id}>
        <p className="ak-ficha-cuando">{diaTexto(inicio)}, {h.texto} {h.sufijo} <span>{estado.tipo === 'paso' ? '' : faltaTexto(inicio)}</span></p>
        <h2 className="ak-hoja-t">{clase.title}</h2>
        <Onda r={r} w={330} h={46} viva grueso={8} />
      </div>
      <div className="ak-ficha-cuerpo">
      {/* Tu reformer: escogerlo es reservar; si ya es tuyo, aquí se cambia */}
      {(estado.tipo === 'libre' || estado.tipo === 'mia') && <div className="cm-elige">
        <Tarjeta ritmo={r.id} n={mio} cama={cama} Cama={Cama} cambia={lugares > 0} alAbrir={abrirSala} disabled={enviando} />
        {estado.tipo === 'libre' && <>{classesRemaining > 0 && <p>{ilimitado(classesRemaining) ? 'Tu plan es ilimitado.' : `Usa 1 de tus ${classesRemaining} clases.`} Puedes cancelar hasta 5 horas antes.</p>}{dicho}</>}
      </div>}
      <dl className="ak-datos">
        <div><dt>Qué se hace</dt><dd>{ficha?.haces || clase.description}</dd></div>
        {ficha && <div><dt>Qué trabajas</dt><dd>{lista(ficha.trabajas)}.</dd></div>}
        <div><dt>{INTENSIDAD[r.id].nivel}</dt><dd>{clase.level ? `${clase.level}. ` : ''}{lugares > 0 ? `${lugares === 1 ? 'Queda 1 lugar' : `Quedan ${lugares} lugares`} de ${clase.max_spots ?? lugares}.` : 'La clase está llena.'}</dd></div>
      </dl>
      <button type="button" className="ak-coach" aria-expanded={verCoach} onClick={() => setVerCoach((v) => !v)}>
        <Avatar src={coach?.avatar_url} nombre={coach?.full_name || clase.instructor} tam={54} ritmo={r.id} /><span><small>Tu coach</small><b>{coach?.full_name || clase.instructor}</b></span><i aria-hidden="true">+</i>
      </button>
      <div className="ak-pliega" data-abre={verCoach} inert={!verCoach}><p className="ak-coach-txt">{COACHES[nombre] ? `${COACHES[nombre].texto} ` : ''}{coach?.bio || (COACHES[nombre] ? '' : 'Pronto conocerás más de tu coach.')}{coach?.experience ? ` Tiene ${coach.experience} de experiencia.` : ''}</p></div>

      {/* La acción que toca según su reserva */}
      <div className="ak-accion">
        {estado.tipo === 'paso' && <Aviso>Esta clase ya pasó.</Aviso>}

        {estado.tipo === 'llena' && <>
          <div className="ak-nota"><div><b>Está llena. Entra a la lista de espera.</b><small>No se descuenta ninguna clase hasta que tengas lugar.</small>
            <label><input type="checkbox" checked={apartar} onChange={(e) => setApartar(e.target.checked)} />Apártamelo solo si se libera un lugar</label></div></div>
          <button type="button" className="ak-boton ancho" onClick={() => reservar()} disabled={enviando}>{enviando && <Loader2 className="ak-gira" size={18} />}Entrar a la lista de espera</button>
        </>}

        {estado.tipo === 'mia' && <>
          <div className="ak-pareja"><button type="button" className="ak-boton" onClick={alVerPase}>Ver mi pase</button><button type="button" className="ak-boton fino mal" onClick={cancelar} disabled={enviando}>{enviando && <Loader2 className="ak-gira" size={16} />}Cancelar</button></div>
          <button type="button" className="ak-boton fino ancho" onClick={agregarCalendario}>{enCalendario === 'descargado' ? 'Descargado: ábrelo para agregarlo' : enCalendario ? 'Ya está en tu calendario' : 'Agregar a mi calendario'}</button>
          <div><b style={{ fontWeight: 800 }}>{companeras === null ? 'Buscando quién más va…' : van ? `${van === 1 ? 'Va 1 persona' : `Van ${van} personas`} contigo` : 'Eres la primera en apartar'}</b>
            {van > 0 && <ul className="ak-gente">{companeras.map((m, i) => <li key={i}><Avatar src={m.avatar_url} nombre={m.first_name} tam={52} /><span>{m.first_name}</span></li>)}</ul>}</div>
        </>}

        {estado.tipo === 'espera' && <>
          <div className="ak-nota"><b>{posicion ?? '…'}</b><div><b>{posicion ? `Eres la número ${posicion} de la lista` : 'Estás en la lista de espera'}</b><small>{estado.r?.autoClaim ? 'Si se libera un lugar, es tuyo automáticamente.' : 'Te avisamos si se libera un lugar.'}</small></div></div>
          <button type="button" className="ak-boton fino ancho" onClick={cancelar} disabled={enviando}>Salir de la lista</button>
        </>}

        {estado.tipo === 'oferta' && <>
          <div className="ak-nota r" data-ritmo={r.id}><div><b>Se liberó un lugar para ti</b><small>Confirma antes de que pase a la siguiente persona.</small></div></div>
          <div className="ak-pareja"><button type="button" className="ak-boton" onClick={aceptar} disabled={enviando}>Lo quiero</button><button type="button" className="ak-boton fino" onClick={ceder} disabled={enviando}>Cederlo</button></div>
        </>}

        {estado.tipo !== 'libre' && dicho}
      </div>
      </div>
    </Pantalla>
    <Sala dato={abierta ? sala : null} clase={clase} llave={`${clase.id}-${fecha || clase.date}`} mio={mio} alCerrar={() => setSala(null)} alElegir={elegir} />
    </>
  );
}
