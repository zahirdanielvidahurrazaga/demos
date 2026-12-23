import { useEffect, useRef, useState } from 'react';
import {
  CANJES, EXPERIENCIAS, NEGOCIO, NIVELES, PAQUETES, PLAZO_CAMBIOS, RETOS, aceptarOferta, ahora, canjear, cambiarAuto, cambiarFecha,
  cedidasPor, cederLugar, codigosDe, cuentaDe, declinarOferta, fechaCorta, fechaDe, fechaLarga, fotosAbiertas, fotosDe, horario,
  inicioDe, isoDe, libres, liquidar, misEsperas, misReservas, nochePorId, obrasDe, posicionEspera, proximas, puedeCambiar, puntosDe,
  saldoAFavor, salir, salirEspera, subirObra, useArda, yaPaso, pesos,
} from './datos';
import Entrar from './Entrar';
import Galeria from './Galeria';
import Invitacion from './versiones/InvitacionNoche';
import Privada from './Privada';
import Regalo from './Regalo';
import Taquilla from './versiones/Taquilla';
import Muro from './versiones/Muro';
import { obrasDelMuro, srcDe, useMuro } from './versiones/muroDatos';
import { CANAL_IG, cargarSerif } from './versiones/hojas';
import './versiones/hojas.css';
import { Flama } from './marca';
import { Hoja, Obra } from './piezas';
import { achicarFoto, calendarioIcs } from './foto';

// ─────────────────────────────────────────────────────────────────────────────
// MI ARDA — la cuenta de la invitada. Inicio (lo que necesita atención) ·
// Noches (próximas, lista de espera, pasadas) · Fotos (solo de las noches a
// las que fue) · Obras (su colección: una por noche) · Club (puntos, niveles,
// retos, canjes y códigos). Desde aquí también se regala y se pide la
// terraza privada.
// ─────────────────────────────────────────────────────────────────────────────

const TABS = [['inicio', 'Inicio'], ['noches', 'Mis noches'], ['fotos', 'Fotos'], ['obras', 'Obras'], ['club', 'Club']];

function useReloj(ms = 1000) {
  const [, setT] = useState(0);
  useEffect(() => { const id = setInterval(() => setT((x) => x + 1), ms); return () => clearInterval(id); }, [ms]);
}

export default function MiArda() {
  const e = useArda();
  useReloj(1000);
  const c = cuentaDe(e);
  const [tab, setTab] = useState('inicio');
  const [abierto, setAbierto] = useState(null); // { tipo, ... }
  const cerrar = () => setAbierto(null);
  const cuerpo = useRef(null);
  const ir = (t) => { setTab(t); window.scrollTo({ top: 0 }); };
  useEffect(() => {
    cargarSerif(); document.body.classList.add('fa-claro');
    return () => document.body.classList.remove('fa-claro');
  }, []);

  if (!c) {
    return (
      <div className="ar-miarda fuera fa fa2">
        <div>
          <Entrar />
          <div className="fa2-entrar-extra">
            <p>¿Aún no vienes? Tu cuenta se crea sola la primera vez que reservas.</p>
            <a href={CANAL_IG} target="_blank" rel="noreferrer">Canal «Familia Arda» en Instagram ↗</a>
          </div>
        </div>
      </div>
    );
  }

  const ctx = { e, c, abrir: setAbierto, ir };
  const p = puntosDe(c);
  const cuantos = {
    noches: misReservas(e).filter((r) => { const n = nochePorId(e, r.nocheId); return n && !yaPaso(n); }).length,
    fotos: misReservas(e).filter((r) => { const n = nochePorId(e, r.nocheId); return n && fotosAbiertas(n); }).length,
    obras: obrasDe(e, c).length,
    club: p.saldo,
    inicio: avisosDe(e, c).length,
  };
  const [nombre, ...apellidos] = c.nombre.split(' ');
  return (
    <div className="ar-miarda fa fa2" ref={cuerpo}>
      <aside className="fa2-lado">
        <p className="fa2-et"><Flama alto={14} /> Familia Arda · Nº {numeroDe(c)}</p>
        <FlamaViva p={p} alTocar={() => ir('club')} />
        <h1 className="fa2-nombre">{nombre}<em>{apellidos.join(' ')}</em></h1>
        <p className="fa2-nivel"><b>{p.nivel.nombre}</b> · {p.saldo.toLocaleString('es-MX')} puntos{p.sig ? <span>Te faltan {(p.sig.desde - p.ganados).toLocaleString('es-MX')} para {p.sig.nombre}</span> : <span>Nivel más alto</span>}</p>
        <nav className="fa2-indice" aria-label="Secciones">
          {TABS.map(([k, t], i) => (
            <button key={k} type="button" className={tab === k ? 'on' : ''} onClick={() => ir(k)} aria-current={tab === k ? 'page' : undefined}>
              <span className="n">0{i + 1}</span><b>{t}</b>
              <small>{k === 'inicio' ? (cuantos.inicio ? `${cuantos.inicio} por atender` : '') : k === 'club' ? '' : cuantos[k] || ''}</small>
              {k === 'inicio' && cuantos.inicio > 0 && <i className="fa2-punto" />}
            </button>
          ))}
        </nav>
        <a className="fa2-canal-mini" href={CANAL_IG} target="_blank" rel="noreferrer">Canal «Familia Arda» ↗</a>
        <button type="button" className="fa2-salir" onClick={salir}>Salir de mi cuenta</button>
      </aside>

      <main className="fa2-pag ar-m-cuerpo" key={tab}>
        <p className="fa2-capitulo"><span>0{TABS.findIndex(([k]) => k === tab) + 1}</span>{TABS.find(([k]) => k === tab)[1]}</p>
        {tab === 'inicio' && <Inicio {...ctx} />}
        {tab === 'noches' && <Noches {...ctx} />}
        {tab === 'fotos' && <Fotos {...ctx} />}
        {tab === 'obras' && <Obras {...ctx} />}
        {tab === 'club' && <Club {...ctx} />}
      </main>

      <nav className="fa2-dock" aria-label="Secciones">
        {TABS.map(([k, t]) => (
          <button key={k} type="button" className={tab === k ? 'on' : ''} onClick={() => ir(k)}>
            {k === 'inicio' && cuantos.inicio > 0 && <i className="fa2-punto" />}{t}
          </button>
        ))}
      </nav>

      {abierto?.tipo === 'reservar' && <Taquilla nocheInicial={abierto.nocheId} alCerrar={cerrar} alListo={() => { cerrar(); ir('noches'); }} alFamilia={() => { cerrar(); ir('inicio'); }} />}
      {abierto?.tipo === 'muro' && <Muro resalta={abierto.resalta} alCerrar={cerrar} />}
      {abierto?.tipo === 'invitacion' && <Invitacion reservaId={abierto.id} alCerrar={cerrar} pantalla />}
      {abierto?.tipo === 'galeria' && <Galeria noche={nochePorId(e, abierto.nocheId)} alCerrar={cerrar} />}
      {abierto?.tipo === 'regalo' && <Regalo alCerrar={cerrar} />}
      {abierto?.tipo === 'privada' && <Privada alCerrar={cerrar} />}
      {abierto?.tipo === 'fecha' && <CambiarFecha e={e} r={abierto.r} alCerrar={cerrar} />}
      {abierto?.tipo === 'ceder' && <Ceder r={abierto.r} alCerrar={cerrar} />}
      {abierto?.tipo === 'grupo' && <Grupo e={e} r={e.reservas.find((x) => x.id === abierto.id)} alCerrar={cerrar} />}
      {abierto?.tipo === 'aviso' && <Hoja titulo="Listo" alCerrar={cerrar}><div className="ar-regalo-listo"><p>{abierto.texto}</p><button type="button" className="ar-boton" onClick={cerrar}>Va</button></div></Hoja>}
    </div>
  );
}

// número de familia: sale del teléfono (en el sistema real, el folio de su cuenta)
const numeroDe = (c) => String(Number(c.telefono.replace(/\D/g, '').slice(-4)) % 997 + 3).padStart(4, '0');

// TU FLAMA: el logo de Arda que crece con tu nivel (Chispa chica, Flama, Hoguera
// grande) y respira; el aro es lo que te falta para el siguiente.
function FlamaViva({ p, alTocar }) {
  const tam = { chispa: 0.58, flama: 0.8, hoguera: 1 }[p.nivel.id] || 0.8;
  const R = 46; const L = 2 * Math.PI * R;
  return (
    <button type="button" className={`fa2-flama n-${p.nivel.id}`} onClick={alTocar} style={{ '--tam': tam }} aria-label={`Nivel ${p.nivel.nombre}: ver tus puntos`}>
      <svg className="aro" viewBox="0 0 100 100" aria-hidden>
        <circle cx="50" cy="50" r={R} className="fondo" />
        <circle cx="50" cy="50" r={R} className="lleno" style={{ strokeDasharray: L, strokeDashoffset: L * (1 - (p.sig ? p.avance : 1)) }} />
      </svg>
      <span className="halo" aria-hidden />
      <Flama alto={120} className="fuego" />
    </button>
  );
}

// ── qué necesita atención ───────────────────────────────────────────────────
function avisosDe(e, c) {
  const out = [];
  for (const x of misEsperas(e)) if (x.estado === 'oferta') out.push({ tipo: 'oferta', x });
  const prox = misReservas(e).filter((r) => !yaPaso(nochePorId(e, r.nocheId)));
  for (const r of prox) if (r.lluvia) out.push({ tipo: 'lluvia', r });
  for (const r of prox) if (r.grupo && r.grupo.pagaron.length < r.grupo.partes && !r.grupo.cubrio) out.push({ tipo: 'grupo', r });
  if (c.cumple) {
    const d = Math.round((fechaDe(c.cumple).getTime() - fechaDe(isoDe(ahora())).getTime()) / 86400000);
    if (d >= 0 && d <= 14) out.push({ tipo: 'cumple', d });
  }
  return out;
}

function Inicio({ e, c, abrir, ir }) {
  const avisos = avisosDe(e, c);
  const prox = misReservas(e).map((r) => ({ r, n: nochePorId(e, r.nocheId) })).filter(({ n }) => n && !yaPaso(n)).sort((a, b) => a.n.fecha.localeCompare(b.n.fecha));
  const p = puntosDe(c);
  return (
    <>
      {avisos.length > 0 && (
        <section className="ar-m-avisos">
          {avisos.map((a) => <Aviso key={a.tipo + (a.x?.id || a.r?.id || '')} a={a} e={e} abrir={abrir} />)}
        </section>
      )}

      {prox[0] ? <ProximaNoche r={prox[0].r} n={prox[0].n} mas={prox.length - 1} abrir={abrir} ir={ir} /> : (
        <article className="fa2-vacia">
          <p className="fa2-et">Tu próxima noche</p>
          <h2>Aún no hay <em>fecha</em> en tu libreta</h2>
          <button type="button" className="ar-boton" onClick={() => abrir({ tipo: 'reservar' })}>Elegir una noche</button>
        </article>
      )}

      <section className="fa2-tres">
        <button type="button" className="fa2-carta regalo" onClick={() => abrir({ tipo: 'regalo' })}>
          <span className="sobre" aria-hidden><i /><Flama alto={18} /></span>
          <b>Regala <em>una noche</em></b><small>En un sobre lacrado, por WhatsApp</small>
        </button>
        <button type="button" className="fa2-carta terraza" onClick={() => abrir({ tipo: 'privada' })} style={{ '--foto': `url(${EXPERIENCIAS.arte.foto})` }}>
          <b>La terraza <em>para ti</em></b><small>Cumpleaños, empresa, pedida</small>
        </button>
        <button type="button" className="fa2-carta muro" onClick={() => abrir({ tipo: 'muro' })}>
          <span className="pasillo" aria-hidden><i /><i /><i /><i /></span>
          <b>El muro <em>de la familia</em></b><small>Camina el pasillo con las obras de todos</small>
        </button>
      </section>

      <a className="fa2-canal" href={CANAL_IG} target="_blank" rel="noreferrer">
        <span className="fa2-et">Canal de difusión · Instagram</span>
        <b>Las fechas nuevas y los lugares que se liberan llegan <em>primero</em> al canal.</b>
        <span className="ir">Unirme ↗</span>
      </a>
      <p className="fa2-nota">{p.saldo.toLocaleString('es-MX')} puntos · {p.nivel.nombre}. <button type="button" onClick={() => ir('club')}>Ver el club →</button></p>
    </>
  );
}

// La próxima noche como su invitación: boleto con talón, foto de la sala y la
// cuenta regresiva que corre en vivo.
function ProximaNoche({ r, n, mas, abrir, ir }) {
  const exp = EXPERIENCIAS[n.tipo];
  const falta = Math.max(0, inicioDe(n) - ahora());
  const d = Math.floor(falta / 86400000); const h = Math.floor(falta / 3600000) % 24; const m = Math.floor(falta / 60000) % 60; const sg = Math.floor(falta / 1000) % 60;
  const dd = (x) => String(x).padStart(2, '0');
  return (
    <article className={`fa2-boleto t-${n.tipo}`}>
      <div className="fa2-boleto-foto" style={{ backgroundImage: `url(${exp.foto})` }}>
        <p className="fa2-et">Tu próxima noche</p>
        <h2>{exp.nombre}</h2>
      </div>
      <div className="fa2-boleto-cuerpo">
        <p className="fecha">{fechaLarga(n.fecha)}<span>{horario(exp)}</span></p>
        <p className="obra">Pintarás <em>{n.obra.nombre}</em> <i>{n.obra.colores.map((col) => <em key={col} style={{ background: col }} />)}</i></p>
        <div className="cuenta" aria-label="Cuenta regresiva">
          {[[d, 'días'], [h, 'horas'], [m, 'min'], [sg, 'seg']].map(([v, t]) => <span key={t}><b>{dd(v)}</b>{t}</span>)}
        </div>
        <div className="acc">
          <button type="button" className="ar-boton" onClick={() => abrir({ tipo: 'invitacion', id: r.id })}>Abrir mi invitación</button>
          <button type="button" className="ar-boton fino" onClick={() => ir('noches')}>{mas > 0 ? `+${mas} ${mas === 1 ? 'noche más' : 'noches más'}` : 'Detalles'}</button>
        </div>
      </div>
      <div className="fa2-boleto-talon" aria-hidden>
        <span>Nº</span><b>{r.codigo}</b><span>{r.personas} {r.personas === 1 ? 'lugar' : 'lugares'}</span>
      </div>
    </article>
  );
}

function Aviso({ a, e, abrir }) {
  if (a.tipo === 'oferta') {
    const n = nochePorId(e, a.x.nocheId);
    const min = Math.max(0, Math.round((a.x.ofertaVence - ahora()) / 60000));
    return (
      <article className="ar-m-aviso urgente">
        <p className="ar-et">Lista de espera · se liberó tu lugar</p>
        <h3>{EXPERIENCIAS[n.tipo].nombre} · {fechaCorta(n.fecha)}</h3>
        <p>{a.x.personas} lugares · {PAQUETES[a.x.paquete].nombre}. Tienes <b>{Math.floor(min / 60) ? `${Math.floor(min / 60)} h ` : ''}{min % 60} min</b> para confirmar; si no, pasa a la siguiente.</p>
        <div className="ar-m-fila">
          <button type="button" className="ar-boton" onClick={() => { const id = aceptarOferta(a.x.id); if (id) abrir({ tipo: 'aviso', texto: 'Es tuyo. Apartamos con el 50% en tu tarjeta guardada (•••• 4242) y ya te llegó la invitación.' }); }}>Lo quiero</button>
          <button type="button" className="ar-boton fino" onClick={() => declinarOferta(a.x.id)}>Cédelo</button>
        </div>
      </article>
    );
  }
  if (a.tipo === 'lluvia') {
    const n = nochePorId(e, a.r.nocheId);
    return (
      <article className="ar-m-aviso lluvia">
        <p className="ar-et">Plan B por lluvia</p>
        <h3>Tu noche del {fechaCorta(n.fecha)}</h3>
        <p>Se pronostica tormenta y la terraza no es lugar para tus lienzos. Cambia de fecha sin costo o quédate con tu pago como saldo a favor.</p>
        <div className="ar-m-fila">
          <button type="button" className="ar-boton" onClick={() => abrir({ tipo: 'fecha', r: a.r })}>Cambiar de fecha</button>
          <button type="button" className="ar-boton fino" onClick={() => { const g = saldoAFavor(a.r.id); abrir({ tipo: 'aviso', texto: `Listo: ${pesos(g.monto)} de saldo a favor con el código ${g.codigo}. Lo usas al pagar cualquier noche.` }); }}>Saldo a favor</button>
        </div>
      </article>
    );
  }
  if (a.tipo === 'grupo') {
    const g = a.r.grupo;
    return (
      <article className="ar-m-aviso">
        <p className="ar-et">{a.r.ocasion} · {fechaCorta(nochePorId(e, a.r.nocheId).fecha)}</p>
        <h3>Ya pagaron {g.pagaron.length} de {g.partes}</h3>
        <div className="ar-m-puntos-grupo">{Array.from({ length: g.partes }, (_, i) => <i key={i} className={i < g.pagaron.length ? 'on' : ''} />)}</div>
        <div className="ar-m-fila"><button type="button" className="ar-boton fino" onClick={() => abrir({ tipo: 'grupo', id: a.r.id })}>Ver quién falta</button></div>
      </article>
    );
  }
  return (
    <article className="ar-m-aviso cumple">
      <p className="ar-et">{a.d === 0 ? 'Hoy' : `En ${a.d} ${a.d === 1 ? 'día' : 'días'}`}</p>
      <h3>{a.d === 0 ? '¡Feliz cumpleaños!' : 'Tu cumpleaños viene'}</h3>
      <p>Ese día te regalamos <b>200 puntos</b> y, si vienes esa semana, la primera copa va por la casa.</p>
    </article>
  );
}

// ── noches ──────────────────────────────────────────────────────────────────
function Noches({ e, abrir }) {
  const todas = misReservas(e).map((r) => ({ r, n: nochePorId(e, r.nocheId) })).filter(({ n }) => n);
  const prox = todas.filter(({ n }) => !yaPaso(n)).sort((a, b) => a.n.fecha.localeCompare(b.n.fecha));
  const pasadas = todas.filter(({ n }) => yaPaso(n)).sort((a, b) => b.n.fecha.localeCompare(a.n.fecha));
  const esperas = misEsperas(e);
  const cedidas = cedidasPor(e);
  return (
    <>
      <h2 className="ar-m-t">Próximas</h2>
      {prox.length ? prox.map(({ r, n }) => <TarjetaNoche key={r.id} r={r} n={n} abrir={abrir} />) : <p className="ar-m-vacio">Nada apartado todavía.</p>}
      <button type="button" className="ar-boton fino ancho" onClick={() => abrir({ tipo: 'reservar' })}>Reservar otra noche</button>

      {esperas.length > 0 && (
        <>
          <h2 className="ar-m-t">Lista de espera</h2>
          {esperas.map((x) => {
            const n = nochePorId(e, x.nocheId);
            return (
              <article key={x.id} className="ar-m-noche espera">
                <p className="ar-et">{fechaLarga(n.fecha)}</p>
                <h3>{EXPERIENCIAS[n.tipo].nombre}</h3>
                {x.estado === 'oferta'
                  ? <p className="ar-m-estado on">Se liberó tu lugar · confírmalo en Inicio</p>
                  : <p className="ar-m-estado">Eres la número {posicionEspera(e, x)} en la fila · {x.personas} lugares</p>}
                <button type="button" className={`ar-switch ${x.auto ? 'on' : ''}`} onClick={() => cambiarAuto(x.id, !x.auto)} aria-pressed={x.auto}>
                  <i /> <span>{x.auto ? 'Si se libera, apártamelo y cóbrame el 50% solo' : 'Si se libera, avísame y confirmo yo (2 h)'}</span>
                </button>
                <button type="button" className="ar-mini" onClick={() => salirEspera(x.id)}>Salir de la lista</button>
              </article>
            );
          })}
        </>
      )}

      {pasadas.length > 0 && (
        <>
          <h2 className="ar-m-t">Ya fuiste</h2>
          {pasadas.map(({ r, n }) => (
            <article key={r.id} className="ar-m-noche pasada">
              <div>
                <p className="ar-et">{fechaLarga(n.fecha)}</p>
                <h3>{n.obra.nombre}</h3>
                <small>{EXPERIENCIAS[n.tipo].nombre} · {PAQUETES[r.paquete].nombre}</small>
              </div>
              <button type="button" className="ar-mini" onClick={() => abrir({ tipo: 'galeria', nocheId: n.id })}>Fotos ({fotosDe(e, n.id).length})</button>
            </article>
          ))}
        </>
      )}

      {cedidas.length > 0 && (
        <>
          <h2 className="ar-m-t">Cediste tu lugar</h2>
          {cedidas.map((r) => <p key={r.id} className="ar-m-vacio">{fechaCorta(nochePorId(e, r.nocheId).fecha)} · ahora es de {r.nombre}</p>)}
        </>
      )}
    </>
  );
}

function TarjetaNoche({ r, n, abrir }) {
  const exp = EXPERIENCIAS[n.tipo];
  const cambia = puedeCambiar(n);
  const resta = r.total - r.pagado;
  const fin = fechaDe(n.fecha).getTime() + exp.fin * 3600000;
  return (
    <article className={`ar-m-noche t-${n.tipo}`}>
      <p className="ar-et">{fechaLarga(n.fecha)} · {horario(exp)}</p>
      <h3>{exp.nombre}{n.capitulo ? ` · Cap. ${n.capitulo}` : ''}</h3>
      <p className="ar-m-prox-obra">{n.obra.nombre} <i>{n.obra.colores.map((col) => <em key={col} style={{ background: col }} />)}</i></p>
      <p className="ar-m-datos">{r.personas} {r.personas === 1 ? 'persona' : 'personas'} · {PAQUETES[r.paquete].nombre} · {r.codigo}</p>
      <div className="ar-m-chips">
        {r.lluvia && <span className="lluvia">Plan B por lluvia</span>}
        {r.grupo && <span>Grupo {r.grupo.pagaron.length}/{r.grupo.partes}</span>}
        {resta > 0 ? <span className="debe">Faltan {pesos(resta)}</span> : <span className="ok">Pagado</span>}
        {r.deEspera && <span>De la lista de espera</span>}
        {r.cambio && <span>Cambiaste de fecha</span>}
        {fotosAbiertas(n) && <span className="ok">Fotos abiertas</span>}
      </div>
      <div className="ar-m-acciones">
        <button type="button" className="ar-boton" onClick={() => abrir({ tipo: 'invitacion', id: r.id })}>Invitación</button>
        {r.grupo && <button type="button" className="ar-mini" onClick={() => abrir({ tipo: 'grupo', id: r.id })}>El grupo</button>}
        {fotosAbiertas(n) && <button type="button" className="ar-mini" onClick={() => abrir({ tipo: 'galeria', nocheId: n.id })}>Fotos</button>}
        <button type="button" className="ar-mini" onClick={() => calendarioIcs({ titulo: `${exp.nombre} · Casa Arda`, inicio: inicioDe(n), fin, lugar: NEGOCIO.zona, nota: `Obra: ${n.obra.nombre}. La dirección está en tu invitación.` })}>Al calendario</button>
        {resta > 0 && !r.grupo && <button type="button" className="ar-mini" onClick={() => liquidar(r.id)}>Liquidar</button>}
        {cambia ? (
          <>
            <button type="button" className="ar-mini" onClick={() => abrir({ tipo: 'fecha', r })}>Cambiar fecha</button>
            <button type="button" className="ar-mini" onClick={() => { const g = saldoAFavor(r.id); abrir({ tipo: 'aviso', texto: `Cancelada. Te quedan ${pesos(g.monto)} de saldo a favor (código ${g.codigo}) para la noche que quieras.` }); }}>Saldo a favor</button>
          </>
        ) : <button type="button" className="ar-mini" onClick={() => abrir({ tipo: 'ceder', r })}>Ceder mi lugar</button>}
      </div>
      <p className="ar-m-regla">{cambia ? `Puedes cambiar de fecha o pedir saldo a favor hasta ${PLAZO_CAMBIOS} h antes.` : 'Ya pasó el plazo de cambios: si no puedes venir, cede tu lugar a alguien.'}</p>
    </article>
  );
}

function CambiarFecha({ e, r, alCerrar }) {
  const n = nochePorId(e, r.nocheId);
  const opciones = proximas(e).filter((x) => x.id !== n.id && x.tipo === n.tipo && libres(e, x) >= r.personas && puedeCambiar(x)).slice(0, 14);
  return (
    <Hoja titulo="Cambiar de fecha" alCerrar={alCerrar}>
      <h3 className="ar-hoja-t">¿Qué otra <em>noche</em>?</h3>
      <p className="ar-r-sub">Mismo paquete, mismo pago, sin costo. Cada noche tiene su propia obra.</p>
      <ul className="ar-r-noches">
        {opciones.map((x) => (
          <li key={x.id}>
            <button type="button" className={`t-${x.tipo}`} onClick={() => { cambiarFecha(r.id, x.id); alCerrar(); }}>
              <span className="f">{fechaCorta(x.fecha)}</span>
              <span className="t">{EXPERIENCIAS[x.tipo].nombre}</span>
              <span className="o">{x.obra.nombre}</span>
              <span className="l">{libres(e, x)} libres</span>
            </button>
          </li>
        ))}
      </ul>
    </Hoja>
  );
}

function Ceder({ r, alCerrar }) {
  const [d, setD] = useState({ nombre: '', telefono: '' });
  const [listo, setListo] = useState(false);
  return (
    <Hoja titulo="Ceder mi lugar" alCerrar={alCerrar}>
      {listo ? (
        <div className="ar-regalo-listo">
          <p>Le mandamos la invitación a <b>{d.nombre}</b> con un código nuevo. El tuyo ya no sirve para entrar.</p>
          <button type="button" className="ar-boton" onClick={alCerrar}>Listo</button>
        </div>
      ) : (
        <>
          <h3 className="ar-hoja-t">¿A quién se lo <em>pasas</em>?</h3>
          <p className="ar-r-sub">Le llega su propia invitación con la dirección. Lo que pagaste se queda con el lugar.</p>
          <div className="ar-r-campos">
            <label><span>Nombre</span><input value={d.nombre} onChange={(ev) => setD({ ...d, nombre: ev.target.value })} placeholder="Mariana Rivera" /></label>
            <label><span>WhatsApp</span><input value={d.telefono} inputMode="tel" onChange={(ev) => setD({ ...d, telefono: ev.target.value })} placeholder="222 123 4567" /></label>
          </div>
          <button type="button" className="ar-boton" disabled={d.nombre.trim().length < 2 || d.telefono.replace(/\D/g, '').length < 10} onClick={() => { cederLugar(r.id, d); setListo(true); }}>Ceder mi lugar</button>
        </>
      )}
    </Hoja>
  );
}

function Grupo({ e, r, alCerrar }) {
  if (!r?.grupo) return null;
  const g = r.grupo;
  const n = nochePorId(e, r.nocheId);
  const link = `casaarda.mx/g/${r.codigo.slice(5).toLowerCase()}`;
  const faltan = g.partes - g.pagaron.length;
  const texto = `¡Ya aparté mi ${r.ocasion.toLowerCase()} en Casa Arda! ${fechaLarga(n.fecha)}. Paga tu parte (${pesos(g.parte)}) aquí y te llega tu invitación: https://${link}`;
  return (
    <Hoja titulo={`${r.ocasion} · ${fechaCorta(n.fecha)}`} alCerrar={alCerrar}>
      <h3 className="ar-hoja-t">Cada quien paga <em>lo suyo</em></h3>
      <div className="ar-m-puntos-grupo grande">{Array.from({ length: g.partes }, (_, i) => <i key={i} className={i < g.pagaron.length ? 'on' : ''} />)}</div>
      <ul className="ar-noche-lista">
        {g.pagaron.map((p) => <li key={p.nombre + p.t}><span>{p.nombre}</span><b>pagó {pesos(g.parte)}</b></li>)}
        {Array.from({ length: faltan }, (_, i) => <li key={`f${i}`} className="falta"><span>Lugar {g.pagaron.length + i + 1}</span><b>por pagar</b></li>)}
      </ul>
      <p className="ar-r-sub">Cada quien recibe su invitación al pagar. Si a 48 h de la noche faltan partes, las cubre quien organizó (o se liberan esos lugares).</p>
      {faltan > 0 && !g.cubrio && (
        <div className="ar-hoja-pie">
          <a className="ar-boton fino" href={`https://wa.me/?text=${encodeURIComponent(texto)}`} target="_blank" rel="noreferrer">Recordarles por WhatsApp</a>
          <button type="button" className="ar-boton" onClick={() => liquidar(r.id)}>Pagar lo que falta ({pesos(r.total - r.pagado)})</button>
        </div>
      )}
      <p className="ar-m-link">{link}</p>
    </Hoja>
  );
}

// ── fotos ───────────────────────────────────────────────────────────────────
function Fotos({ e, abrir }) {
  const noches = misReservas(e).map((r) => nochePorId(e, r.nocheId)).filter(Boolean)
    .filter((n, i, arr) => arr.findIndex((m) => m.id === n.id) === i)
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
  return (
    <>
      <h2 className="ar-m-t">La noche en fotos</h2>
      <p className="ar-m-intro">Cada noche tiene su galería y solo la ven los que estuvieron ahí. Se abre cuando llegas a la terraza.</p>
      <div className="ar-m-albumes">
        {noches.map((n) => {
          const fs = fotosDe(e, n.id);
          const abierta = fotosAbiertas(n);
          const mias = fs.filter((f) => f.tel === e.sesion);
          const reac = mias.reduce((s, f) => s + Object.values(f.r).reduce((a, b) => a + b, 0), 0);
          return (
            <button key={n.id} type="button" className={`ar-m-album ${abierta ? '' : 'cerrado'}`} disabled={!abierta} onClick={() => abrir({ tipo: 'galeria', nocheId: n.id })}>
              <span className="ar-m-album-foto" style={{ backgroundImage: `url(${fs[0]?.src || EXPERIENCIAS[n.tipo].foto})` }} />
              <span className="ar-et">{fechaLarga(n.fecha)}</span>
              <b>{n.obra.nombre}</b>
              <small>{abierta ? `${fs.length} fotos${mias.length ? ` · tus fotos llevan ${reac} reacciones` : ''}` : `Se abre el ${fechaCorta(n.fecha)}`}</small>
            </button>
          );
        })}
      </div>
    </>
  );
}

// ── obras ───────────────────────────────────────────────────────────────────
function Obras({ e, c, abrir }) {
  const obras = obrasDe(e, c);
  // las del muro hechas en este navegador (en el sistema real: las de su cuenta)
  const web = obrasDelMuro(useMuro()).filter((o) => o.de === 'mia');
  const entrada = useRef(null);
  const [para, setPara] = useState(null);
  const tengo = new Set(obras.map((o) => o.obra.nombre));
  const vistas = new Set();
  const faltan = proximas(e).filter((n) => n.tipo !== 'taller' && libres(e, n) > 0 && !tengo.has(n.obra.nombre) && !vistas.has(n.obra.nombre) && vistas.add(n.obra.nombre)).slice(0, 6);
  const elegir = (id) => { setPara(id); entrada.current?.click(); };
  return (
    <>
      <h2 className="ar-m-t">Tu colección · {obras.length} {obras.length === 1 ? 'obra' : 'obras'}</h2>
      <p className="ar-m-intro">Una obra por noche. Sube la foto de tu cuadro y aquí se queda; si no, la guardamos con los colores de esa noche.</p>
      <input ref={entrada} type="file" accept="image/*" hidden onChange={async (ev) => { const a = ev.target.files?.[0]; ev.target.value = ''; if (a && para) subirObra(para, await achicarFoto(a, 900)); }} />
      <div className="ar-m-galeria">
        {obras.map((o) => (
          <figure key={o.id} className={`ar-m-obra t-${o.tipo}`}>
            <div className="ar-m-marco">{o.foto ? <img src={o.foto} alt={o.obra.nombre} /> : <Obra obra={o.obra} semilla={o.id} />}</div>
            <figcaption>
              <b>{o.obra.nombre}</b>
              <span>{fechaCorta(o.fecha)} · {EXPERIENCIAS[o.tipo].corto}{o.capitulo ? ` · T${o.temporada} cap. ${o.capitulo}` : ''}</span>
              <button type="button" className="ar-mini" onClick={() => elegir(o.id)}>{o.foto ? 'Cambiar foto' : 'Subir la foto de mi cuadro'}</button>
            </figcaption>
          </figure>
        ))}
      </div>
      <section className="fa-web">
        <p className="hj-et">Pintadas en el sitio</p>
        <h2>El muro <em>de la familia</em></h2>
        {web.length ? (
          <div className="fa-web-fila">
            {web.map((o) => <button key={o.id} type="button" className={o.tipo} onClick={() => abrir({ tipo: 'muro', resalta: o.id })} aria-label={`Tu obra de ${EXPERIENCIAS[o.tipo].nombre}`}><img src={srcDe(o)} alt="" /></button>)}
          </div>
        ) : <p className="ar-m-intro">Aún no cuelgas ninguna. En el sitio, entra a Noche de Arte o Noche Neón con «Explorar», pinta tu bastidor y fírmalo.</p>}
        <div className="fa-web-acc">
          <button type="button" className="ar-boton fino" onClick={() => abrir({ tipo: 'muro' })}>Ver las de todos</button>
        </div>
      </section>

      {faltan.length > 0 && (
        <>
          <h2 className="ar-m-t">Obras que aún no tienes</h2>
          <div className="ar-m-faltan">
            {faltan.map((n) => (
              <button key={n.id} type="button" onClick={() => abrir({ tipo: 'reservar', nocheId: n.id })}>
                <span className="ar-m-marco chico vacio"><Obra obra={n.obra} semilla={n.id} /></span>
                <b>{n.obra.nombre}</b><small>{fechaCorta(n.fecha)} · Reservar</small>
              </button>
            ))}
          </div>
        </>
      )}
    </>
  );
}

// ── club ────────────────────────────────────────────────────────────────────
function Club({ e, c, abrir }) {
  const p = puntosDe(c);
  const obras = obrasDe(e, c);
  const progreso = {
    neon: obras.some((o) => o.tipo === 'neon') ? 1 : 0,
    cinco: Math.min(5, obras.length),
    temporada: Math.min(3, obras.filter((o) => o.tipo === 'taller' && o.temporada === 12).length),
    invita: 0,
  };
  const [cupon, setCupon] = useState(null);
  const codigos = codigosDe(e);
  const cupones = (c.cupones || []).filter((x) => x.tipo === 'cupon');
  const link = `casaarda.mx/r/${c.nombre.split(' ')[0].toLowerCase()}-${c.telefono.replace(/\D/g, '').slice(-4)}`;
  return (
    <>
      <section className="ar-m-club">
        <p className="ar-et">Tus puntos</p>
        <p className="ar-m-pts">{p.saldo.toLocaleString('es-MX')}</p>
        <div className="ar-m-niveles">
          {NIVELES.map((n) => <span key={n.id} className={n.id === p.nivel.id ? 'on' : p.ganados >= n.desde ? 'ok' : ''}><Flama alto={n.id === 'chispa' ? 14 : n.id === 'flama' ? 20 : 26} />{n.nombre}</span>)}
        </div>
        <div className="ar-m-barra solo"><i style={{ '--a': p.avance }} /></div>
        <p className="ar-m-intro">{p.sig ? `${(p.sig.desde - p.ganados).toLocaleString('es-MX')} puntos más y eres ${p.sig.nombre}.` : 'Estás en el nivel más alto.'} Ganas 1 punto por cada $10 que pagas.</p>
        <ul className="ar-m-beneficios">{p.nivel.beneficios.map((b) => <li key={b}>{b}</li>)}</ul>
        {p.sig && <p className="ar-m-sig">En {p.sig.nombre}: {p.sig.beneficios.filter((b) => !p.nivel.beneficios.includes(b)).join(' · ')}</p>}
      </section>

      <h2 className="ar-m-t">Retos</h2>
      <div className="ar-m-retos">
        {RETOS.map((r) => {
          const meta = r.meta || 1; const v = Math.min(meta, progreso[r.id]); const ok = !!c.retos?.[r.id]; const listo = !ok && v >= meta;
          return (
            <article key={r.id} className={ok || listo ? 'ok' : ''}>
              <b>{r.nombre}</b><span>{r.texto}</span>
              <i style={{ '--a': ok ? 1 : v / meta }} />
              <small>{ok ? `Ganado · +${r.pts}` : listo ? `¡Lo lograste! +${r.pts} al cerrar tu próxima noche` : `${v}/${meta} · +${r.pts} pts`}</small>
            </article>
          );
        })}
      </div>
      <p className="ar-m-link">Tu link para invitar: <b>{link}</b> · cuando alguien nuevo reserva con él, los dos ganan 200 puntos.</p>

      <h2 className="ar-m-t">Canjea</h2>
      <ul className="ar-m-canjes">
        {CANJES.map((cj) => (
          <li key={cj.id}>
            <span><b>{cj.nombre}</b><small>{cj.pts.toLocaleString('es-MX')} puntos</small></span>
            <button type="button" className="ar-mini" disabled={p.saldo < cj.pts} onClick={() => setCupon(canjear(cj.id))}>Canjear</button>
          </li>
        ))}
      </ul>
      {cupon && <p className="ar-m-cupon">Listo: <b>{cupon.nombre}</b> · código {cupon.codigo}. {cupon.monto ? 'Úsalo al pagar tu siguiente noche.' : 'Enséñaselo a Karen esa noche.'}</p>}

      {(codigos.length > 0 || cupones.length > 0) && (
        <>
          <h2 className="ar-m-t">Tus códigos</h2>
          <ul className="ar-m-canjes">
            {codigos.map((g) => <li key={g.codigo}><span><b>{g.nombre}</b><small>{g.codigo}</small></span><em>{pesos(g.monto - g.usado)}</em></li>)}
            {cupones.map((g) => <li key={g.codigo}><span><b>{g.nombre}</b><small>{g.codigo} · enséñalo esa noche</small></span></li>)}
          </ul>
        </>
      )}

      <button type="button" className="ar-boton ancho" onClick={() => abrir({ tipo: 'regalo' })}>Regala una noche</button>

      <h2 className="ar-m-t">Movimientos</h2>
      <ul className="ar-m-movs">
        {[...c.movs].sort((a, b) => b.t - a.t).slice(0, 14).map((m) => (
          <li key={m.t + m.texto}><span>{m.texto}<small>{fechaCorta(isoDe(m.t))}</small></span><b className={m.pts < 0 ? 'menos' : ''}>{m.pts > 0 ? '+' : ''}{m.pts}</b></li>
        ))}
      </ul>
    </>
  );
}
