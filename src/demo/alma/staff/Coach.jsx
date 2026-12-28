import { useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Check, Lock } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { supabase } from '../../../lib/supabase';
import { Avatar, Hora, Simbolo, Trama } from '../piezas';
import { Onda } from '../sitio/marcaPiezas';
import { RITMO, ritmoDe } from '../sitio/marcaRitmos';
import { clasesDelDia, cuandoTexto, hora, inicioDeClase, proximosDias } from '../datos';
import { Cupo, Encabezado } from './Panel';
import Historias from './Historias';

// ─────────────────────────────────────────────────────────────────────────────
// COACH — Studio Alma. Mismas reglas que Coach.jsx de Be Fit:
//   · "Mía" = coach_id de la clase (el texto `instructor` lo cambia la dueña);
//     solo para clases viejas sin coach_id se compara el nombre COMPLETO.
//   · La lista de alumnas solo existe en SUS clases (la base no deja leer
//     reservas ajenas) e incluye a quien tiene un lugar ofrecido pendiente.
// Corrige dos detalles de Be Fit: las métricas son del día elegido (y lo dicen)
// y las clases van ordenadas por hora.
// ─────────────────────────────────────────────────────────────────────────────

const ahoraMs = () => Date.now();
const normalizar = (s) => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase().replace(/\s+/g, ' ');

export default function Coach({ seccion }) {
  if (seccion === 'pase') return <MiPase />;
  if (seccion === 'historias') return <Historias />;
  return <MiDia />;
}

function useEsMia() {
  const { user, profileName } = useAuth();
  const nombres = [user?.user_metadata?.full_name, profileName, user?.email?.split('@')[0]].map(normalizar).filter(Boolean);
  return (c) => (c?.coach_id ? c.coach_id === user?.id : nombres.includes(normalizar(c?.instructor)));
}

function MiDia() {
  const { globalClasses, profileName } = useAuth();
  const esMia = useEsMia();
  const dias = useMemo(() => proximosDias(14), []);
  const [fecha, setFecha] = useState(dias[0].fecha);
  const [abierta, setAbierta] = useState(null);
  const [listas, setListas] = useState({});

  const delDia = clasesDelDia(globalClasses, fecha);
  const mias = delDia.filter(esMia);
  const alumnas = mias.reduce((s, c) => s + Math.max(0, (c.max_spots ?? 10) - (c.spots ?? 0)), 0);
  const proxima = mias.map((c) => ({ c, inicio: inicioDeClase(c, fecha) })).find((x) => x.inicio && x.inicio.getTime() > ahoraMs());
  const elegido = dias.find((d) => d.fecha === fecha);
  const etiquetaDia = elegido?.i === 0 ? 'hoy' : `el ${elegido?.dia.toLowerCase()} ${elegido?.num}`;

  const abrir = async (c) => {
    if (abierta === c.id) { setAbierta(null); return; }
    setAbierta(c.id);
    // Se vuelve a leer en cada apertura (llegadas y cancelaciones del día), como Coach.jsx de Be Fit.
    if (!esMia(c)) return;
    setListas((l) => ({ ...l, [c.id]: undefined }));
    const { data, error } = await supabase.from('reservations')
      .select('id, checked_in, status, users:user_id(id, full_name, email, avatar_url)')
      .eq('class_id', c.id).in('status', ['confirmed', 'offered']);
    setListas((l) => ({
      ...l,
      [c.id]: error ? 'error' : (data || []).map((r) => ({
        id: r.id, nombre: r.users?.full_name || r.users?.email?.split('@')[0] || 'Sin nombre', foto: r.users?.avatar_url,
        llego: Boolean(r.checked_in), pendiente: r.status === 'offered',
      })).sort((x, y) => (Number(x.pendiente) - Number(y.pendiente)) || (Number(y.llego) - Number(x.llego)) || x.nombre.localeCompare(y.nombre)),
    }));
  };

  const r = proxima ? ritmoDe(proxima.c.title) : null; const hp = proxima ? hora(proxima.c.time) : null; const van = proxima ? Math.max(0, (proxima.c.max_spots ?? 10) - (proxima.c.spots ?? 0)) : 0;
  return (
    <>
      <Encabezado titulo={`Hola, ${(profileName || 'coach').split(' ')[0]}`} sub="Tus clases y quién va a cada una." />
      <div className="ak-dias" style={{ marginBottom: 16 }}>
        {dias.map((d) => <button key={d.fecha} type="button" onClick={() => { setFecha(d.fecha); setAbierta(null); }} aria-pressed={d.fecha === fecha} data-vacio={!clasesDelDia(globalClasses, d.fecha).some(esMia)}>{d.i === 0 ? 'Hoy' : d.dia}<b>{d.num}</b>{clasesDelDia(globalClasses, d.fecha).some(esMia) && <i />}</button>)}
      </div>
      {proxima ? (
        <section className="ak-turno" data-ritmo={r.id}><div><span><p>Tu próxima clase, {cuandoTexto(proxima.inicio)}</p><h2>{proxima.c.title}</h2><p>{van === 1 ? 'Va 1 persona' : `Van ${van} personas`} de {proxima.c.max_spots ?? 10}</p></span><span className="reloj">{hp.texto}<small style={{ fontSize: 24, letterSpacing: '-.03em', marginLeft: 6 }}>{hp.sufijo}</small></span></div><Onda r={r} w={600} h={34} viva grueso={7} /></section>
      ) : <div className="ak-vacio"><b>{mias.length ? 'Ya diste todas tus clases' : 'No das clases'} {etiquetaDia}</b></div>}
      <ul className="ak-numeros"><li><b>{mias.length}</b>{mias.length === 1 ? 'clase tuya' : 'clases tuyas'} {etiquetaDia}</li><li><b>{alumnas}</b>{alumnas === 1 ? 'alumna' : 'alumnas'} {etiquetaDia}</li><li><b>{delDia.length}</b>clases en el estudio</li></ul>

      <div className="ak-fila-t"><h2 className="ak-h2">Clases {etiquetaDia === 'hoy' ? 'de hoy' : etiquetaDia.replace('el', 'del')}</h2></div>
      {!delDia.length && <div className="ak-vacio"><b>No hay clases este día</b></div>}
      <div className="ak-lista">
        {delDia.map((c) => {
          const mia = esMia(c); const total = c.max_spots ?? 10; const ocupados = Math.max(0, total - (c.spots ?? 0)); const lista = listas[c.id]; const llegaron = Array.isArray(lista) ? lista.filter((x) => x.llego).length : 0;
          return (
            <div key={c.id} data-ajena={!mia}>
              <button type="button" className="ak-clase p" onClick={() => abrir(c)} aria-expanded={abierta === c.id}><Hora h={hora(c.time)} /><Simbolo titulo={c.title} /><span><b>{c.title}</b><small>{mia ? 'Tu clase' : `La da ${c.instructor || 'otra coach'}`}{c.level && <span className="solo-compu">, {c.level.toLowerCase()}</span>}</small></span><Cupo total={total} dentro={ocupados} llegaron={llegaron} /><span className="ak-cuantos">{ocupados} de {total}</span><i className="ak-mas-i" aria-hidden="true">+</i></button>
              {abierta === c.id && <div className="ak-dentro">
                {!mia ? <p className="ak-sub" style={{ display: 'flex', gap: 9, alignItems: 'center' }}><Lock size={18} />La lista de alumnas solo la ve quien da la clase.</p> : !lista ? <p className="ak-sub">Cargando…</p> : lista === 'error' ? <p className="ak-sub">No se pudo cargar la lista.</p> : !lista.length ? <p className="ak-sub">Nadie ha reservado todavía.</p>
                  : <ul className="ak-gentes">{lista.map((x) => <li key={x.id}><Avatar src={x.foto} nombre={x.nombre} tam={44} /><span className="n"><b>{x.nombre}</b></span>{x.pendiente ? <span className="ak-pas">Lugar ofrecido</span> : x.llego ? <span className="ak-pas r" data-ritmo="fluir"><Check size={16} strokeWidth={3} />Llegó</span> : <span className="ak-pas">Por llegar</span>}</li>)}</ul>}
              </div>}
            </div>
          );
        })}
      </div>
    </>
  );
}

// El QR de la coach: recepción lo pasa por el lector para registrar su entrada.
function MiPase() {
  const { user, profileName } = useAuth();
  return (
    <>
      <Encabezado titulo="Mi pase" sub="Enséñalo en recepción para registrar tu entrada." />
      <div className="ak-pase" data-ritmo="fluir" style={{ maxWidth: 420 }}><div><Trama r={RITMO.fluir} /><p className="ak-pase-cab"><b>alma</b>Pase de coach</p><div className="ak-qr"><QRCodeSVG value={user?.id || 'coach'} size={220} fgColor="#2f0b1a" bgColor="#fffaf3" level="M" /></div><h2>{profileName}</h2><p>Coach de Studio Alma</p></div><div className="talon"><span><b>Pásalo por el lector</b><small>Tu entrada queda registrada con la hora.</small></span></div></div>
    </>
  );
}
