import { useState } from 'react';
import { CakeSlice, Coffee, QrCode, Salad, Ticket } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { toLocalDateStr } from '../../lib/dates';
import { Avatar, Deslizar } from './piezas';
import { FilaClase, TiraDias } from './Horario';
import { BotonAvisos } from './Avisos';
import { ESTADOS } from './cafe/datos';
import { ritmoDe } from './sitio/marcaRitmos';
import { CamaTuya } from './cama/Tarjeta';
import { comoSeLlama, useMiLugar } from './cama/lugares';
import { clasesDelDia, coachDe, diaTexto, estadoDeClase, faltaTexto, hora, ilimitado, inicioDeClase, nombreCoach, proximosDias, reservasProximas } from './datos';

const saludo = () => { const h = new Date().getHours(); return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'; };
const medio = (q) => window.matchMedia(q).matches;

export default function Inicio({ cfg, alAbrirClase, alPase, alIr, alAvisos, alPlanes, pedido }) {
  const { profileName, avatarUrl, myReservations, globalClasses, coaches, classesRemaining } = useAuth();
  const [fecha, setFecha] = useState(() => toLocalDateStr()); const [lado, setLado] = useState(null); const elegir = (f) => { setLado(f > fecha ? 'der' : 'izq'); setFecha(f); };
  const proximas = reservasProximas(myReservations, globalClasses);
  const prox = proximas.find((r) => r.status === 'offered') || proximas.find((r) => (r.status || 'confirmed') === 'confirmed');
  // Del día elegido, solo lo que aún no pasa (hoy en la noche ya no hay nada que reservar).
  const vivas = (f) => clasesDelDia(globalClasses, f).filter((c) => estadoDeClase(c, myReservations, f).tipo !== 'paso');
  const delDia = vivas(fecha); const dias = proximosDias(14); const dia = dias.find((d) => d.fecha === fecha);
  const libre = !prox && dias.flatMap((d) => vivas(d.fecha).map((c) => ({ c, f: d.fecha }))).find((x) => estadoDeClase(x.c, myReservations, x.f).tipo === 'libre');
  const extras = [['cafeteria', cfg.nombreCafeteria || 'Cafetería', pedido ? `Tu pedido: ${ESTADOS[pedido.status].corto.toLowerCase()}` : 'Pide antes de tu clase', Coffee, { 'data-ritmo': 'soltar' }], ['eventos', 'Eventos', 'Talleres y retiros', Ticket, { 'data-ritmo': 'fluir' }], ['cumpleanos', 'Cumpleaños', 'Celebra en el estudio', CakeSlice, { 'data-ritmo': 'activar' }], ['nutricion', cfg.nombreNutricion || 'Nutrición', 'Recetas y tu plan', Salad, { className: 'arena' }]].filter(([id]) => cfg.modulos?.[id] !== false);

  return (
    <>
      <Hoy r={prox} libre={libre} coaches={coaches} quedan={classesRemaining} alPase={alPase} alAbrir={alAbrirClase}
        cab={<header className="ak-cab"><b>{saludo()}, {(profileName || '').split(' ')[0]}</b><BotonAvisos alAbrir={alAvisos} /><button type="button" className="ak-ico" aria-label="Mi pase" onClick={alPase}><QrCode size={24} strokeWidth={2.1} /></button><button type="button" className="ak-ico" aria-label="Mi perfil" onClick={() => alIr('yo')}><Avatar src={avatarUrl} nombre={profileName} tam={42} ritmo={ritmoDe((prox?.clase || prox || libre?.c)?.title).id} /></button></header>} />
      <div className="ak-pag" style={{ paddingTop: 0 }}>
        {!ilimitado(classesRemaining) && classesRemaining <= 2 && (
          <div className="ak-pocas"><b>{Math.max(0, classesRemaining)}</b><p>{classesRemaining <= 0 ? 'Se terminó tu paquete.' : classesRemaining === 1 ? 'Te queda una clase.' : 'Te quedan dos clases.'} Renueva para seguir reservando.</p><button type="button" className="ak-boton chico" onClick={alPlanes}>Ver planes</button></div>
        )}
        <div className="ak-fila-t"><h2 className="ak-h2">Tu semana</h2><button type="button" className="ak-liga" onClick={() => alIr('agenda')}>Ver todas las clases</button></div>
        <TiraDias fecha={fecha} alElegir={elegir} />
        <div style={{ marginTop: 16 }}>
          {delDia.length ? <div key={fecha} className="ak-lista ak-llega" data-lado={lado} aria-label={dia?.i === 0 ? 'Clases de hoy' : `Clases del ${dia?.dia} ${dia?.num}`}>{delDia.map((c) => <FilaClase key={c.id} c={c} fecha={fecha} alAbrir={alAbrirClase} />)}</div>
            : <div className="ak-vacio"><b>{dia?.i === 0 ? 'Ya terminaron las clases de hoy' : 'No hay clases este día'}</b>{dia?.i === 0 && <button type="button" className="ak-boton chico" onClick={() => elegir(dias[1].fecha)}>Ver mañana</button>}</div>}
        </div>
        {extras.length > 0 && <><div className="ak-fila-t"><h2 className="ak-h2">Más en el estudio</h2></div><div className="ak-mas">{extras.map(([id, t, sub, icono, p]) => { const Icono = icono; return <button key={id} type="button" {...p} onClick={() => alIr(id)}><Icono strokeWidth={1.8} /><span><b>{t}</b><small>{sub}</small></span></button>; })}</div></>}
      </div>
    </>
  );
}

/** La sala en 3D del sitio, pintada de la intensidad de tu próxima clase (o de la primera que puedes apartar). */
function Hoy({ r, libre, coaches, quedan, alPase, alAbrir, cab }) {
  const miLugar = useMiLugar(); const [compu] = useState(() => medio('(min-width: 900px)')); const [quieto] = useState(() => medio('(prefers-reduced-motion: reduce)'));
  const c = r ? (r.clase || { title: r.title, time: r.time, instructor: r.instructor, coach_id: r.coachId }) : libre?.c; if (!c) return <section className="ak-hoy" data-ritmo="soltar" style={{ minHeight: 0 }}>{cab}<div className="ak-hoy-txt" style={{ padding: '60px 0' }}><h1>Aún no hay clases publicadas</h1></div></section>;
  const ritmo = ritmoDe(c.title); const h = hora(c.time); const oferta = r?.status === 'offered'; const mio = r && !oferta ? miLugar(r.classId) : null; const inicio = r ? r.inicio : inicioDeClase(c, libre.f); const f = `/alma/marca/sala-${ritmo.id}-`; const detalle = (e) => { const de = (e?.currentTarget || e)?.closest?.('.ak-hoy') || null; if (r) { if (r.clase) alAbrir(r.clase, r.fecha, de); } else alAbrir(c, libre.f, de); };
  return (
    <section className="ak-hoy" data-ritmo={ritmo.id}>
      {compu && !quieto ? <video key={ritmo.id} src={`${f}h.mp4`} poster={`${f}h.webp`} autoPlay muted loop playsInline aria-hidden="true" /> : <picture data-y=""><source media="(min-width: 900px)" srcSet={`${f}h.webp`} /><img src={`${f}v.webp`} alt="" /></picture>}
      {mio !== null && !compu && <span className="cm-enfoto" data-y=""><CamaTuya ritmo={ritmo.id} n={mio} sola /></span>}
      {cab}
      <div className="ak-hoy-txt">
        <small>{oferta ? 'Se liberó un lugar para ti' : r ? 'Tu próxima clase' : 'Aparta tu próxima clase'}{mio !== null && <span className="cm-chapa">{comoSeLlama(c.title)[1]} <b>{mio + 1}</b></span>}</small>
        <h1>{c.title}</h1>
        <p className="ak-hoy-dato"><Avatar src={coachDe(c, coaches)?.avatar_url} nombre={nombreCoach(c, coaches)} tam={40} ritmo={ritmo.id} />{diaTexto(inicio)}, {h.texto} {h.sufijo} <span>con {nombreCoach(c, coaches)}{r ? (faltaTexto(inicio) && `, ${faltaTexto(inicio)}`) : `, ${c.spots} lugares`}</span></p>
        <div className="ak-acciones">
          {r && !oferta ? <><Deslizar texto="Desliza: tu pase" alTerminar={alPase} /><button type="button" className="ak-boton acento" onClick={detalle}>Ver clase</button></>
            : <Deslizar texto={oferta ? 'Desliza para confirmar' : quedan > 0 ? 'Desliza para reservar' : 'Desliza para verla'} alTerminar={detalle} />}
        </div>
      </div>
    </section>
  );
}
