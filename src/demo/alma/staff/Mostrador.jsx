import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { supabase } from '../../../lib/supabase';
import { mexicoTodayStr } from '../../../lib/dates';
import { Avatar, Hoja, Hora, Simbolo } from '../piezas';
import { Onda } from '../sitio/marcaPiezas';
import { ritmoDe } from '../sitio/marcaRitmos';
import { hora } from '../datos';
import { Cupo, Encabezado } from './Panel';
import { clasesDeHoy, reloj, useVentana } from './checkin';

// ─────────────────────────────────────────────────────────────────────────────
// MOSTRADOR — Studio Alma. Mismas reglas que QrCheckIn de Be Fit:
// checkInClient(código, { openClassIds }) resuelve a la persona y su reserva
// de hoy; si tiene varias clases seguidas, recepción elige cuál
// (checkInReservation). Doble escaneo del mismo código < 90 s se ignora.
// El registro del día vive en localStorage con la misma clave que Be Fit.
// Los pases se leen con el lector USB (teclea el código y Enter), NUNCA con cámara.
// ─────────────────────────────────────────────────────────────────────────────

const ahoraMs = () => Date.now();

// Reservas de una clase con el estado de la RESERVA (confirmada, en espera u
// ofrecida). fetchClassReservations de AuthContext devuelve en `status` el de
// la MEMBRESÍA, y con eso una clienta en espera parecía inscrita.
async function reservasDeClase(claseId) {
  const { data, error } = await supabase.from('reservations')
    .select('id, user_id, checked_in, status, users:user_id(id, full_name, email, phone, avatar_url, membership_plan, classes_remaining, membership_status)')
    .eq('class_id', claseId);
  if (error) return [];
  return (data || []).map((r) => ({
    reservationId: r.id, userId: r.user_id, checkedIn: Boolean(r.checked_in), reserva: r.status || 'confirmed',
    name: r.users?.full_name || r.users?.email?.split('@')[0] || 'Sin nombre', email: r.users?.email || '', phone: r.users?.phone || '',
    avatar: r.users?.avatar_url || null, plan: r.users?.membership_plan || 'Sin plan', classesRemaining: r.users?.classes_remaining || 0,
    status: r.users?.membership_status || 'INACTIVE',
  }));
}

export default function Mostrador({ seccion }) {
  return seccion === 'clases' ? <ClasesHoy /> : <Escanear />;
}

export function Escanear() {
  const { checkInClient, checkInReservation, globalClasses } = useAuth();
  const { ventana, restante } = useVentana(globalClasses);
  const claveLog = `befit_scanlog_${mexicoTodayStr()}`;
  const [registro, setRegistro] = useState(() => { try { return JSON.parse(localStorage.getItem(claveLog)) || []; } catch { return []; } });
  const [ultimo, setUltimo] = useState(() => registro[0] || null);
  const [aviso, setAviso] = useState(null);
  const [eleccion, setEleccion] = useState(null);
  const [procesando, setProcesando] = useState(false);
  const [pruebas, setPruebas] = useState([]);

  useEffect(() => { try { localStorage.setItem(claveLog, JSON.stringify(registro.slice(0, 80))); } catch { /* sin almacenamiento */ } }, [registro, claveLog]);
  useEffect(() => {
    if (!aviso) return undefined;
    const t = setTimeout(() => setAviso(null), 3200);
    return () => clearTimeout(t);
  }, [aviso]);

  // Pases de prueba: quién tiene lugar en la(s) clase(s) del check-in, para
  // simular el escaneo en una demo en vivo sin teléfono ni lector.
  const idsPrueba = (ventana?.abiertas.length ? ventana.abiertas : ventana?.clase ? [ventana.clase] : []).map((c) => c.id).join();
  useEffect(() => {
    if (!idsPrueba) return undefined;
    let vivo = true;
    Promise.all(idsPrueba.split(',').map((id) => reservasDeClase(id))).then((listas) => {
      if (!vivo) return;
      const vistos = new Set();
      setPruebas(listas.flat().filter((r) => r.reserva === 'confirmed').filter((r) => !vistos.has(r.userId) && vistos.add(r.userId)).slice(0, 8));
    });
    return () => { vivo = false; };
  }, [idsPrueba]);

  const anotar = (r) => {
    if (!r.clientInfo) { setAviso({ ok: false, texto: r.message || 'No encontramos a esa persona.' }); return; }
    const fila = {
      ...r.clientInfo, message: r.message, success: r.success, clase: r.className, horaClase: r.classTime,
      scannedAt: new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }),
    };
    setUltimo(fila);
    setRegistro((prev) => [fila, ...prev]);
    if (r.outsideWindow) setAviso({ ok: true, texto: 'Registrada fuera del horario de la clase.' });
  };

  const leer = async (codigo) => {
    const texto = String(codigo || '').trim();
    if (!texto || procesando) return;
    const previo = Number(localStorage.getItem(`last_checkin_${texto}`) || 0);
    if (Date.now() - previo < 90000) { setAviso({ ok: false, texto: 'Ya se registró hace poco.' }); return; }
    setProcesando(true);
    const r = await checkInClient(texto, { openClassIds: ventana?.ids || [] });
    setProcesando(false);
    if (r.unreadable) { setAviso({ ok: false, texto: r.message }); return; }
    if (r.needsSelection) { setEleccion({ ...r, codigo: texto }); return; }
    if (r.success) localStorage.setItem(`last_checkin_${texto}`, String(Date.now()));
    anotar(r);
  };

  const elegir = async (cand) => {
    const sel = eleccion;
    setEleccion(null);
    const r = await checkInReservation(cand.reservationId, sel.clientInfo);
    if (r.success && sel.codigo) localStorage.setItem(`last_checkin_${sel.codigo}`, String(ahoraMs()));
    anotar({ ...r, className: cand.title, classTime: cand.time });
  };

  const entraron = registro.filter((x) => x.success).length;
  useLector(leer);
  const c = ventana?.clase; const r = c ? ritmoDe(c.title) : null; const h = c ? hora(c.time) : null;

  return (
    <>
      <Encabezado titulo="Entrada" sub="Pasa el QR de la clienta por el lector. Su asistencia se marca sola." />
      <div className="ak-dos" style={{ alignItems: 'stretch' }}>
        <div className="ak-col">
          {/* Clase en check-in */}
          {ventana && (
            <section className="ak-turno" data-ritmo={r.id}>
              <div>
                <span><p>{ventana.modo === 'abierto' ? 'Está entrando' : ventana.modo === 'espera' ? 'Sigue' : 'Ya terminaron las clases de hoy'}</p><h2>{c.title}</h2><p>{h.texto} {h.sufijo}{c.instructor ? `, con ${c.instructor.split(' ')[0]}` : ''}{ventana.abiertas.length > 1 ? `. También entra ${ventana.abiertas.slice(1).map((x) => x.title).join(' y ')}` : ''}</p></span>
                {ventana.meta && <span><p>{ventana.modo === 'abierto' ? 'La entrada cierra en' : 'La entrada abre en'}</p><span className="reloj">{reloj(restante)}</span></span>}
              </div>
              <Onda r={r} w={600} h={34} viva={ventana.modo === 'abierto'} grueso={7} />
            </section>
          )}
          <Visor fila={ultimo} procesando={procesando} />
        </div>
        <div className="ak-col">
          {pruebas.length > 0 && <section className="ak-caja"><h2>Pases de prueba</h2><p>Para la demostración: toca a una clienta como si pasaras su QR por el lector.</p>
            <div className="ak-pruebas">{pruebas.map((p) => <button key={p.userId} type="button" data-prueba="" onClick={() => leer(p.userId)} disabled={procesando}><Avatar nombre={p.name} tam={34} />{p.name.split(' ')[0]}{p.checkedIn && <Check size={16} strokeWidth={3} aria-label="Ya llegó" />}</button>)}</div></section>}
          <section className="ak-caja"><h2>Entradas de hoy <small>{entraron}</small></h2>
            {!registro.length && <p>Aquí sale cada persona que pasa por el lector.</p>}
            <ul className="ak-gentes ak-registro">{registro.map((x, i) => <li key={`${x.id}-${i}`}><Avatar src={x.avatar} nombre={x.name} tam={42} /><span className="n"><b>{x.name}</b><small style={x.success ? undefined : { color: 'var(--mal)' }}>{x.success ? x.clase || x.message : x.message}</small></span><small>{x.scannedAt}</small></li>)}</ul></section>
        </div>
      </div>

      {aviso && <div className="ak-toque" role="status"><span data-mal={!aviso.ok}>{aviso.texto}</span></div>}

      <Hoja abierta={Boolean(eleccion)} alCerrar={() => setEleccion(null)} titulo="Escoge la clase">
        {eleccion && <><h2 className="ak-hoja-t">¿A cuál clase entra {eleccion.clientInfo?.name?.split(' ')[0]}?</h2><p className="ak-hoja-p">Hoy tiene varias clases seguidas.</p>
          <div className="ak-eleccion">{eleccion.candidates.map((k) => <button key={k.reservationId} type="button" data-ritmo={ritmoDe(k.title).id} onClick={() => elegir(k)}><Hora h={hora(k.time)} /><b>{k.title}</b>{k.inWindow && <small>Está entrando</small>}</button>)}</div></>}
      </Hoja>
    </>
  );
}

/** Lo primero que ve recepción: listo para leer, o quién acaba de pasar. */
function Visor({ fila, procesando }) {
  if (!fila) return <section className="ak-visor"><span className="ak-mira" />{procesando ? <b>Leyendo…</b> : <><b>Listo para leer</b><p>El lector ya está conectado. No hay que tocar nada en la pantalla.</p></>}</section>;
  const ok = fila.success; const h = fila.clase ? hora(fila.horaClase) : null;
  return (
    <section className="ak-visor" key={`${fila.id}-${fila.scannedAt}`} data-estado={ok ? 'bien' : 'mal'} role="status">
      <div className="quien"><Avatar src={fila.avatar} nombre={fila.name} tam={128} ritmo="soltar" /><div><p>{ok ? 'Puede pasar' : 'Revisar antes de pasar'}</p><h2>{fila.name}</h2><p>{fila.message}</p></div></div>
      <dl><div><dt>Plan</dt><dd>{fila.plan || 'Sin plan'}</dd></div><div><dt>Le quedan</dt><dd>{fila.classesRemaining >= 9000 ? 'Ilimitadas' : `${fila.classesRemaining} ${fila.classesRemaining === 1 ? 'clase' : 'clases'}`}</dd></div>{h && <div><dt>{fila.clase}</dt><dd>{h.texto} {h.sufijo}</dd></div>}</dl>
    </section>
  );
}

/** Lector USB: «teclea» el código muy rápido y termina con Enter; se reconoce por la velocidad, sin casilla de texto. */
function useLector(alLeer) {
  const enviar = useRef(alLeer);
  useLayoutEffect(() => { enviar.current = alLeer; });
  useEffect(() => {
    let buffer = ''; let ultima = 0;
    const f = (e) => {
      const ahora = Date.now(); if (ahora - ultima > 60) buffer = ''; ultima = ahora;
      if (e.key === 'Enter') { if (buffer.length >= 8) { e.preventDefault(); enviar.current(buffer); } buffer = ''; } else if (e.key.length === 1) buffer += e.key;
    };
    window.addEventListener('keydown', f, true); return () => window.removeEventListener('keydown', f, true);
  }, []);
}

// Clases de hoy: ocupación y lista de cada clase, con pase de lista a mano.
function ClasesHoy() {
  const { globalClasses, checkInReservation } = useAuth();
  const hoy = useMemo(() => clasesDeHoy(globalClasses), [globalClasses]);
  const [abierta, setAbierta] = useState(null);
  const [listas, setListas] = useState({});
  const [marcando, setMarcando] = useState(null);
  const [ahora] = useState(ahoraMs);

  const cargar = async (id) => {
    const r = await reservasDeClase(id);
    setListas((l) => ({ ...l, [id]: r }));
  };
  // Se vuelve a leer en cada apertura: llegadas y cancelaciones cambian todo el día.
  const alternar = (id) => {
    const abrir = abierta !== id;
    setAbierta(abrir ? id : null);
    if (abrir) cargar(id);
  };
  const marcar = async (claseId, r) => {
    setMarcando(r.reservationId);
    await checkInReservation(r.reservationId, { id: r.userId, name: r.name, email: r.email, phone: r.phone, plan: r.plan, classesRemaining: r.classesRemaining, status: r.status });
    await cargar(claseId);
    setMarcando(null);
  };

  return (
    <>
      <Encabezado titulo="Clases de hoy" sub={`${hoy.length} ${hoy.length === 1 ? 'clase' : 'clases'}. Toca una para ver quién va y pasar lista.`} />
      {!hoy.length && <div className="ak-vacio"><b>Hoy no hay clases</b></div>}
      <div className="ak-lista">
        {hoy.map(({ c, inicio }) => {
          const total = c.max_spots ?? 0; const ocupados = Math.max(0, total - (c.spots ?? 0)); const lista = listas[c.id];
          const confirmadas = (lista || []).filter((r) => r.reserva !== 'waitlist'); const presentes = confirmadas.filter((r) => r.checkedIn).length;
          return (
            <div key={c.id}>
              <button type="button" className="ak-clase p" data-paso={inicio < ahora - 60 * 60000 && abierta !== c.id} onClick={() => alternar(c.id)} aria-expanded={abierta === c.id}>
                <Hora h={hora(c.time)} /><Simbolo titulo={c.title} /><span><b>{c.title}</b><small>{c.instructor}{lista ? `, llegaron ${presentes} de ${confirmadas.length}` : ''}</small></span>
                <Cupo total={total} dentro={ocupados} llegaron={presentes} /><span className="ak-cuantos">{ocupados} de {total}</span><i className="ak-mas-i" aria-hidden="true">+</i>
              </button>
              {abierta === c.id && <div className="ak-dentro">
                {!lista && <p className="ak-sub">Cargando…</p>}{lista && !lista.length && <p className="ak-sub">Nadie ha reservado esta clase.</p>}
                <ul className="ak-gentes">{(lista || []).map((r) => <li key={r.reservationId}><Avatar src={r.avatar} nombre={r.name} tam={44} /><span className="n"><b>{r.name}</b><small>{r.plan}, {r.classesRemaining >= 9000 ? 'ilimitado' : `le quedan ${r.classesRemaining}`}</small></span>
                  {r.checkedIn ? <span className="ak-pas r" data-ritmo="fluir"><Check size={16} strokeWidth={3} />Llegó</span> : r.reserva !== 'confirmed' ? <span className="ak-pas">{r.reserva === 'offered' ? 'Lugar ofrecido' : 'En espera'}</span> : <button type="button" className="ak-boton chico" onClick={() => marcar(c.id, r)} disabled={marcando === r.reservationId}>{marcando === r.reservationId && <Loader2 className="ak-gira" size={16} />}Marcar llegada</button>}</li>)}</ul></div>}
            </div>
          );
        })}
      </div>
    </>
  );
}
