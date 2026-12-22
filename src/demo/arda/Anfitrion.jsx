import { useEffect, useState } from 'react';
import {
  EXPERIENCIAS, NEGOCIO, PAQUETES, abrirPuerta, ahora, cambiarModoPuerta, fechaLarga, horaDe, horario,
  liquidar, nocheDeHoy, ocupados, pesos, reservaPorId, reservasDe, simularNoche, useArda, ventanaPuerta, volverHoraReal,
} from './datos';
import { Flama } from './marca';
import { cargarSerif } from './versiones/hojas';

// ─────────────────────────────────────────────────────────────────────────────
// ANFITRIÓN — la tablet de arriba. El edificio no tiene recepción: la puerta
// tiene chapa eléctrica y se abre desde la terraza. Aquí llega el "timbre" de
// cada invitación ("Ya llegué"), se abre con un toque y queda en la bitácora.
// Modo "La invitación abre sola": entra quien tiene reserva de hoy, sin esperar.
// ─────────────────────────────────────────────────────────────────────────────

function useReloj() {
  const [, setT] = useState(0);
  useEffect(() => { const id = setInterval(() => setT((x) => x + 1), 1000); return () => clearInterval(id); }, []);
  return ahora();
}

export default function Anfitrion() {
  const e = useArda();
  const t = useReloj();
  const noche = nocheDeHoy(e);
  const [filtro, setFiltro] = useState('todos');
  useEffect(() => { cargarSerif(); }, []);

  if (!noche) {
    return (
      <div className="ar-staff ar-staff-vacio">
        <Flama alto={42} />
        <h2>Hoy no hay noche</h2>
        <p>Abrimos martes a sábado. Simula una noche para ver la puerta en acción.</p>
        <button type="button" className="ar-boton" onClick={simularNoche}>Simular la próxima noche (7:58 pm)</button>
      </div>
    );
  }

  const exp = EXPERIENCIAS[noche.tipo];
  const rs = reservasDe(e, noche.id);
  const enPuerta = rs.filter((r) => r.llegada && !r.llegada.abierta);
  const adentro = rs.filter((r) => r.llegada?.abierta && r.llegada.abierta <= t);
  const gente = adentro.reduce((s, r) => s + r.personas, 0);
  const v = ventanaPuerta(noche, t);
  const abiertaHace = (t - e.puerta.abierta) / 1000;
  const lista = rs
    .filter((r) => filtro === 'todos' || (filtro === 'faltan' ? !r.llegada : filtro === 'deben' ? r.total > r.pagado : r.llegada?.abierta))
    .sort((a, b) => (a.llegada?.timbre || 9e15) - (b.llegada?.timbre || 9e15));

  return (
    <div className="ar-staff">
      <header className="ar-staff-cab">
        <div>
          <p className="ar-staff-et">La puerta · {fechaLarga(noche.fecha)} · {horario(exp)}</p>
          <h1>{exp.nombre} <em>«{noche.obra.nombre}»</em></h1>
        </div>
        <div className={`ar-aforo t-${noche.tipo}`} style={{ '--a': gente / noche.cupo, '--b': enPuerta.reduce((s, r) => s + r.personas, 0) / noche.cupo, '--p': Math.max(0, ocupados(e, noche.id) - gente - enPuerta.reduce((s2, r) => s2 + r.personas, 0)) / noche.cupo }}>
          <div className="ar-aforo-num"><b>{gente}</b><span>de {noche.cupo} adentro</span></div>
          <div className="ar-aforo-barra"><i className="a" /><i className="b" /><i className="c" /></div>
          <p className="ar-aforo-ley"><span className="a">Adentro {gente}</span><span className="b">En la puerta {enPuerta.reduce((s, r) => s + r.personas, 0)}</span><span className="c">Por llegar {ocupados(e, noche.id) - gente - enPuerta.reduce((s, r) => s + r.personas, 0)}</span></p>
        </div>
      </header>

      <div className="ar-staff-rejilla">
        <section className="ar-staff-puerta">
          <div className={`ar-chapa ${abiertaHace >= 0 && abiertaHace < 8 ? 'abierta' : ''}`}>
            <div className="ar-puerta-vis" aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <i key={i} style={{ '--i': i }} />)}<span className="ar-chapa-luz" /></div>
            <p>{abiertaHace >= 0 && abiertaHace < 8 ? `Abierta · se cierra en ${Math.ceil(8 - abiertaHace)} s` : 'Cerrada'}</p>
            <button type="button" className="ar-boton" onClick={() => abrirPuerta(null)}>Abrir la puerta</button>
            <small>Para quien llega sin invitación (te toca por WhatsApp o te llama).</small>
          </div>

          <div className="ar-modo">
            <p>¿Quién abre?</p>
            <button type="button" className={e.puerta.modo === 'invitacion' ? 'on' : ''} onClick={() => cambiarModoPuerta('invitacion')}>
              <b>La invitación abre sola</b><span>Si tiene reserva de hoy y ya es la hora, entra sin esperar.</span>
            </button>
            <button type="button" className={e.puerta.modo === 'anfitrion' ? 'on' : ''} onClick={() => cambiarModoPuerta('anfitrion')}>
              <b>Yo abro</b><span>Me avisa quién llegó y yo decido.</span>
            </button>
            {!v.abierta && <p className="ar-modo-nota">Fuera de horario la invitación no abre (desde {horaDe(v.abre)}).</p>}
          </div>

          <div className="ar-bitacora">
            <p>Bitácora de la puerta</p>
            <ol>
              {e.puerta.bitacora.slice(0, 12).map((b) => {
                const r = b.reservaId && reservaPorId(e, b.reservaId);
                return <li key={`${b.t}${b.reservaId}`}><span>{horaDe(b.t)}</span>{r ? r.nombre : 'Sin invitación'} · <i>{b.como === 'invitación' ? 'con su invitación' : `abrió ${b.como}`}</i></li>;
              })}
              {!e.puerta.bitacora.length && <li className="vacio">Aún nadie ha entrado esta noche.</li>}
            </ol>
          </div>
        </section>

        <section className="ar-staff-centro">
          <div className="ar-timbres">
            <p className="ar-staff-et">En la puerta ahora</p>
            {enPuerta.length ? enPuerta.map((r) => (
              <article key={r.id} className="ar-timbre">
                <span className="ar-ini">{r.nombre[0]}</span>
                <div>
                  <b>{r.nombre}</b>
                  <span>{r.personas} {r.personas === 1 ? 'persona' : 'personas'} · {PAQUETES[r.paquete].nombre} · tocó hace {Math.max(1, Math.round((t - r.llegada.timbre) / 1000))} s</span>
                  {r.total > r.pagado && <em>Debe {pesos(r.total - r.pagado)}</em>}
                </div>
                <button type="button" className="ar-boton" onClick={() => abrirPuerta(r.id)}>Abrir</button>
              </article>
            )) : <p className="ar-timbres-vacio">{e.puerta.modo === 'invitacion' ? 'Las invitaciones están abriendo solas. Aquí verás si alguien necesita ayuda.' : 'Nadie esperando.'}</p>}
          </div>

          <div className="ar-staff-lista">
            <div className="ar-staff-filtros">
              {[['todos', 'Todos'], ['faltan', 'Por llegar'], ['adentro', 'Adentro'], ['deben', 'Deben']].map(([k, tx]) => (
                <button key={k} type="button" className={filtro === k ? 'on' : ''} onClick={() => setFiltro(k)}>{tx}</button>
              ))}
            </div>
            <ul>
              {lista.map((r) => {
                const est = !r.llegada ? 'falta' : !r.llegada.abierta ? 'puerta' : 'dentro';
                return (
                  <li key={r.id} className={`e-${est}`}>
                    <span className="n"><span className="ar-ini">{r.nombre[0]}</span>{r.nombre}{r.mia && <i> · tú</i>}</span>
                    <span className="d">{r.personas} · {PAQUETES[r.paquete].nombre} · {r.ocasion}{r.alergias?.length ? <b className="ar-alergia"> · {r.alergias.join(', ')}</b> : ''}{r.cedida ? ` · le cedió ${r.cedida.de.split(' ')[0]}` : ''}</span>
                    <span className="s">{est === 'falta' ? 'Por llegar' : est === 'puerta' ? 'En la puerta' : `Entró ${horaDe(r.llegada.abierta)}`}</span>
                    {r.total > r.pagado
                      ? <button type="button" className="ar-mini" onClick={() => liquidar(r.id)}>Cobrar {pesos(r.total - r.pagado)}</button>
                      : <span className="p">Pagado</span>}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      </div>
      {e.desfase ? <button type="button" className="ar-hora-real" onClick={volverHoraReal}>Simulando {horaDe(t)} · volver a la hora real</button> : null}
      <p className="ar-staff-nota">{NEGOCIO.nombre} · la puerta del edificio se abre con un relevador conectado al botón del interfón de arriba.</p>
    </div>
  );
}
