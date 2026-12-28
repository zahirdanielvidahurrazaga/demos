import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight } from 'lucide-react';
import './eventos.css';
import { useAuth } from '../../../context/AuthContext';
import { Cabeza, PantallaSola } from '../movil/Sola';
import { Cuenta } from '../cafe/Movibles';
import { pesos } from '../cafe/datos';
import { cuandoEs, estadoEv, paso, useEventos } from './datos';
import Evento from './Evento';

// EVENTOS de la clienta en el estilo «A tu ritmo»: el que sigue arriba con su cuenta regresiva, y cada evento es un boleto que se abre.
// Mantiene todo lo de Eventos.jsx de Be Fit: inscribirse gratis y cancelar, comprar, traer invitados con su propio boleto y QR, el QR de
// entrada, la asistencia en vivo, compartir y la galería que suben las que fueron.
export default function Eventos({ abierta, alCerrar, alFin }) {
  const { user } = useAuth(); const datos = useEventos(user); const { proximos, pasados, todos, cargando, miLugar } = datos;
  const [ver, setVer] = useState(null); const abre = (e, ev) => setVer({ id: e.id, origen: ev?.currentTarget || null, k: Date.now() });
  const sigue = proximos.find((e) => e.event_date); const c = sigue && cuandoEs(sigue.event_date); const capa = document.getElementById('alma-pantallas');
  return (
    <>
      <PantallaSola titulo="Eventos" className="eventos" abierta={abierta} alCerrar={alCerrar} alFin={alFin}>
        <Cabeza foto="/alma/cafe/eventos.webp" titulo="Eventos" alSalir={alCerrar} data-ritmo="fluir" className="ev-hoy">
          <div className="ak-hoy-txt">
            {sigue ? <><small>{miLugar(sigue.id) ? 'Ya tienes tu lugar' : 'El que sigue'}</small><h1>{sigue.title}</h1><p className="ak-hoy-dato"><span>{c.dia} {c.num} de {c.mes}, {c.hora}</span></p><Falta para={sigue.event_date} /><button type="button" className="ak-boton marca ancho" onClick={(ev) => abre(sigue, ev)}>Ver evento</button></>
              : <><h1>{cargando ? 'Cargando…' : 'Aún no hay eventos nuevos'}</h1>{!cargando && <p className="ak-hoy-dato"><span>Aquí vas a ver talleres, retiros y clases especiales.</span></p>}</>}
          </div>
        </Cabeza>
        <div className="ak-pag">
          {proximos.length > 0 && <><div className="ak-fila-t"><h2 className="ak-h2">Próximos</h2></div><div className="ev-lista">{proximos.map((e) => <Boleto key={e.id} e={e} mio={miLugar(e.id)} alAbrir={abre} />)}</div></>}
          {pasados.length > 0 && <><div className="ak-fila-t"><h2 className="ak-h2">Anteriores</h2></div><div className="ev-lista">{pasados.map((e) => <Boleto key={e.id} e={e} mio={miLugar(e.id)} alAbrir={abre} />)}</div></>}
        </div>
      </PantallaSola>
      {capa && createPortal(<Evento dato={ver} evento={todos.find((e) => e.id === ver?.id)} datos={datos} alCerrar={() => setVer(null)} />, capa)}
    </>
  );
}

/** Días, horas, minutos y segundos que faltan. */
function Falta({ para }) {
  const [ahora, setAhora] = useState(() => Date.now()); useEffect(() => { const t = setInterval(() => setAhora(Date.now()), 1000); return () => clearInterval(t); }, []);
  const s = Math.max(0, Math.floor((new Date(para).getTime() - ahora) / 1000)); const p = [[Math.floor(s / 86400), 'día'], [Math.floor(s / 3600) % 24, 'hora'], [Math.floor(s / 60) % 60, 'min'], [s % 60, 'seg']];
  return <ul className="ev-falta" role="timer" aria-label={`Faltan ${p[0][0]} días`}>{p.map(([n, t], i) => <li key={t}><b><Cuenta n={i ? String(n).padStart(2, '0') : n} /></b><small>{i > 1 || n === 1 ? t : `${t}s`}</small></li>)}</ul>;
}

function Boleto({ e, mio, alAbrir }) {
  const c = e.event_date && cuandoEs(e.event_date); const ya = paso(e);
  return (
    <button type="button" className="ev-boleto" data-ritmo={e.ritmo} data-paso={ya} onClick={(ev) => alAbrir(e, ev)}>
      <span className="ev-talon">{c ? <><b>{c.num}</b><small>{c.mes}</small></> : <small>Pronto</small>}</span>
      <span className="ev-cuerpo"><strong>{e.title}</strong><small>{c ? `${c.dia}, ${c.hora}` : 'Fecha por anunciar'}{e.location ? `. ${e.location}` : ''}</small><span className="ev-pie">{!ya && e.price != null && <b>{Number(e.price) ? pesos(e.price) : 'Gratis'}</b>}<i data-si={Boolean(mio)}>{estadoEv(e, mio)}</i><ArrowRight size={20} /></span></span>
    </button>
  );
}
