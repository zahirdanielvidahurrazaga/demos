import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  EXPERIENCIAS, EXTRA_NEON, MESES, PAQUETES, ahora, editarPrecio, fechaCorta, fechaDe, fechaLarga, horaDe, horario, isoDe, moverPrivada, nocheDePrivada, nochePorId,
  ocultarFoto, ocupados, pesos, proximas, useArda,
} from './datos';
import { Cuadro, Obra } from './piezas';
import Centro, { Avance, Contador, Dato, Hoja, Segmentos } from './centro/Centro';
import CuadroVivo from './centro/CuadroVivo';
import Dinero from './centro/Dinero';
import Noches from './centro/Noches';
import { VISTAS_CLIENTES, clientesDe, dineroDe, gentes, hace, incluyeDe, mayus, nocheActual, normal, pendientesDe, saldoDe, suma, ultimoDe, vendida } from './centro/cuentas';
import { useReloj } from './centro/usar';
import { cargarSerif } from './versiones/hojas';

// ─────────────────────────────────────────────────────────────────────────────
// DUEÑO (23-dic-2026) — el centro de control DEL NEGOCIO: Hoy (qué le toca),
// Noches (el calendario que se vende), Dinero, Clientes, Privadas y regalos,
// Fotos y Precios. Cada cuadro está pintado hasta donde se ha vendido esa noche.
// Lo de la puerta (recibir, sentar, cobrar) es del anfitrión: aquí solo se mira.
// ─────────────────────────────────────────────────────────────────────────────

export default function Dueno({ alAnfitrion }) {
  const e = useArda();
  const t = useReloj(30000);
  const [donde, setDonde] = useState({ sec: 'hoy' }); // { sec, noche?, ver?, filtro? }: a dónde va y qué abre ahí
  const ir = (x) => { setDonde({ sec: 'noches', ...x, vez: ahora() }); window.scrollTo({ top: 0, behavior: 'instant' }); };
  useEffect(() => { cargarSerif(); }, []);

  const pendientes = pendientesDe(e);
  const hoy = new Date(t); const mes = { y: hoy.getFullYear(), m: hoy.getMonth() };
  const porContestar = (e.privadas || []).filter((p) => p.estado === 'nueva').length;
  const secciones = [
    { k: 'hoy', t: 'Hoy', dato: pendientes.length ? `${pendientes.length} por atender` : 'Todo en orden', ojo: pendientes.length > 0 },
    { k: 'noches', t: 'Noches', dato: `${proximas(e).filter((n) => !n.cerrada).length} a la venta` },
    { k: 'dinero', t: 'Dinero', dato: <>{pesos(dineroDe(e, mes).vendido)}<small> en {MESES[mes.m]}</small></> },
    { k: 'clientes', t: 'Clientes', dato: `${clientesDe(e).length} personas` },
    { k: 'privadas', t: 'Privadas y regalos', dato: porContestar ? `${porContestar} por contestar` : 'Todas contestadas', ojo: porContestar > 0 },
    { k: 'fotos', t: 'Fotos', dato: `${(e.fotos || []).length} subidas` },
    { k: 'precios', t: 'Precios', dato: `Desde ${pesos(Math.min(...Object.values(PAQUETES).filter((p) => !p.fijo).map((p) => p.precio)))}` },
  ];
  const llave = `${donde.sec}${donde.vez || ''}`;
  return (
    <Centro quien="Dueño" nombre="Casa Arda" secciones={secciones} sec={donde.sec} alCambiar={(sec) => setDonde({ sec })}>
      {donde.sec === 'hoy' && <Hoy e={e} pendientes={pendientes} ir={ir} alAnfitrion={alAnfitrion} />}
      {donde.sec === 'noches' && <Noches key={llave} e={e} ir={donde} alFotos={(noche) => ir({ sec: 'fotos', noche })} alPrivadas={() => ir({ sec: 'privadas' })} />}
      {donde.sec === 'dinero' && <Dinero e={e} alNoche={(noche) => ir({ noche })} />}
      {donde.sec === 'clientes' && <Clientes key={llave} e={e} inicial={donde.filtro} />}
      {donde.sec === 'privadas' && <Privadas e={e} />}
      {donde.sec === 'fotos' && <Fotos key={llave} e={e} noche={donde.noche} alVer={(noche) => ir({ sec: 'fotos', noche })} />}
      {donde.sec === 'precios' && <Precios />}
    </Centro>
  );
}

const Titulo = ({ titulo, children }) => <header className="ct-titulo"><h1>{titulo}</h1>{children && <p>{children}</p>}</header>;

// ── HOY ──────────────────────────────────────────────────────────────────────
function Hoy({ e, pendientes, ir, alAnfitrion }) {
  const n = nocheActual(e);
  if (!n) return <Titulo titulo="No hay noches a la venta">Agrega fechas para volver a abrir.</Titulo>;
  const { cobrado, falta, van } = saldoDe(e, n);
  const x = EXPERIENCIAS[n.tipo]; const esHoy = n.fecha === isoDe(ahora());
  const siguen = proximas(e).filter((y) => y.id !== n.id).slice(0, 6);
  return (
    <div className="ct-puerta">
      <section className="ct-obra">
        <button type="button" className="ct-abre" onClick={() => ir({ noche: n.id })} aria-label={`Abrir ${n.obra.nombre}`}>
          <CuadroVivo obra={n.obra} tipo={n.tipo} p={vendida(e, n)} talla="medio" etiqueta={`${n.obra.nombre}. Se pinta conforme se vende: ${van} de ${n.cupo} lugares`} />
        </button>
        <div className="ct-cedula">
          <p className={`ct-tipo t-${n.tipo}`}>{esHoy ? 'Hoy' : 'La que sigue'}, {x.nombre}</p>
          <h1>{n.obra.nombre}</h1>
          <p className="ct-cuando">{mayus(fechaLarga(n.fecha))}, {horario(x)}</p>
          <div className="ct-datos tres"><Dato n={`${van} de ${n.cupo}`}>lugares</Dato><Dato n={pesos(cobrado)}>cobrado</Dato><Dato n={pesos(falta)}>por cobrar</Dato></div>
          {esHoy && <button type="button" className="tq2-link ct-ver" onClick={alAnfitrion}>Ver cómo va la puerta</button>}
        </div>
      </section>

      <section className="ct-trabajo">
        <h2 className="ct-sub grande">{pendientes.length ? 'Lo que te toca' : 'Todo en orden'}</h2>
        <ul className="ct-lista ct-toca">
          {pendientes.map((p) => (
            <li key={p.id} className="ct-fila">
              {p.n ? <CuadroVivo obra={p.n.obra} tipo={p.n.tipo} p={ocupados(e, p.n.id) / p.n.cupo} className="mini" /> : <span className="ct-num"><small>{p.num[0]}</small><b>{p.num[1]}</b></span>}
              <div className="txt"><b>{p.titulo}</b><span>{p.texto}</span></div>
              <button type="button" className="ct-pill" onClick={() => ir(p.ir)}>{p.boton}</button>
            </li>
          ))}
          {!pendientes.length && <li className="ct-vacio">Nadie espera respuesta y las noches van bien.</li>}
        </ul>

        <h2 className="ct-sub">Lo que viene</h2>
        <ul className="ct-siguen">
          {siguen.map((y, i) => {
            const v = ocupados(e, y.id); const d = fechaDe(y.fecha);
            return (
              <li key={y.id}><button type="button" onClick={() => ir({ noche: y.id })} aria-label={`${y.obra.nombre}, ${fechaLarga(y.fecha)}, ${v} de ${y.cupo}`}>
                <CuadroVivo obra={y.obra} tipo={y.tipo} p={vendida(e, y)} espera={i * 90} />
                <b>{d.getDate()} <small>{MESES[d.getMonth()].slice(0, 3)}</small></b><span>{y.privada ? 'Privada' : y.cerrada ? 'Cerrada' : v >= y.cupo ? 'Agotada' : `${v} de ${y.cupo}`}</span>
              </button></li>
            );
          })}
        </ul>

        <h2 className="ct-sub">Lo último</h2>
        <ol className="ct-ultimo">
          {ultimoDe(e).map((x2) => <li key={x2.id}><time>{isoDe(x2.t) === isoDe(ahora()) ? horaDe(x2.t) : hace(x2.t)}</time><span><b>{x2.que}</b><small>{x2.de}</small></span>{x2.v ? <b className="v">{pesos(x2.v)}</b> : null}</li>)}
        </ol>
      </section>
    </div>
  );
}

// ── CLIENTES ─────────────────────────────────────────────────────────────────
const VISTAS = [['todos', 'Todos'], ['vuelven', 'Vuelven'], ['vienen', 'Ya apartaron'], ['perdidos', 'No han vuelto']];
const primer = (nombre) => nombre.split(' ')[0];
const cuando = (c) => (c.proxima ? `Viene el ${fechaLarga(c.proxima)}` : c.sinVenir === 1 ? 'Vino ayer' : c.ultima ? `Vino hace ${c.sinVenir} días` : '');
const wa = (texto) => `https://wa.me/?text=${encodeURIComponent(texto)}`;

function Clientes({ e, inicial }) {
  const [vista, setVista] = useState(inicial || 'todos');
  const [busca, setBusca] = useState('');
  const [todas, setTodas] = useState(false);
  const [sel, setSel] = useState(null);
  const todos = useMemo(() => clientesDe(e), [e]);
  const q = normal(busca);
  const lista = todos.filter((c) => VISTAS_CLIENTES[vista](c) && (!q || normal(c.nombre).includes(q)));
  const c = sel && todos.find((x) => x.id === sel);
  const sigue = proximas(e).find((n) => !n.cerrada);
  const invita = (x) => wa(`Hola ${primer(x.nombre)}, te extrañamos en Casa Arda. El ${fechaLarga(sigue.fecha)} pintamos ${sigue.obra.nombre}. ¿Te aparto tu lugar? ${window.location.origin}/eventos/arda`);
  return (
    <>
      <Titulo titulo="La gente que viene">Lo que ha pintado cada quien y lo que ha pagado en total. {todos.filter(VISTAS_CLIENTES.vuelven).length} ya volvieron por lo menos una vez.</Titulo>
      <div className="ct-herramientas">
        <Segmentos className="largo" que="Ver" valor={vista} alCambiar={(k) => { setVista(k); setTodas(false); }} de={VISTAS.map(([k, t]) => [k, t, todos.filter(VISTAS_CLIENTES[k]).length])} />
        <label className="ct-busca"><input value={busca} onChange={(ev) => setBusca(ev.target.value)} placeholder="Buscar por nombre" autoComplete="off" /></label>
      </div>
      <ul className="ct-lista">
        {lista.slice(0, todas ? 200 : 14).map((x) => (
          <li key={x.id} className="ct-fila ct-cliente">
            <Coleccion c={x} />
            <button type="button" className="txt" onClick={() => setSel(x.id)}>
              <b>{x.nombre}</b>
              <span>{x.vino ? `${x.vino} ${x.vino === 1 ? 'noche' : 'noches'}` : 'Primera vez'}{x.nivel ? `, nivel ${x.nivel}` : ''}</span>
              <span>{cuando(x)}</span>
            </button>
            {vista === 'perdidos' && sigue ? <a className="ct-pill" href={invita(x)} target="_blank" rel="noreferrer">Invitar</a> : <span className="ct-monto">{pesos(x.gastado)}</span>}
          </li>
        ))}
        {!lista.length && <li className="ct-vacio">{q ? `No hay nadie que se llame «${busca.trim()}».` : 'Nadie por aquí.'}</li>}
      </ul>
      {!todas && lista.length > 14 && <button type="button" className="cal-mas" onClick={() => setTodas(true)}>Ver {lista.length - 14} más</button>}
      {c && (
        <Hoja titulo={c.nombre} alCerrar={() => setSel(null)} pie={sigue && <a className="tq2-cta ct-cta" href={invita(c)} target="_blank" rel="noreferrer">Escribirle por WhatsApp</a>}>
          <div className="ct-datos tres ct-ficha-datos"><Dato n={c.vino}>{c.vino === 1 ? 'noche' : 'noches'}</Dato><Dato n={pesos(c.gastado)}>ha pagado</Dato><Dato n={c.proxima ? fechaCorta(c.proxima).replace(/^\S+ /, '') : c.sinVenir || '—'}>{c.proxima ? 'su próxima' : c.sinVenir === 1 ? 'día sin venir' : 'días sin venir'}</Dato></div>
          {c.ocasiones.length > 0 && <p className="tq2-nota">Ha venido por: {c.ocasiones.join(', ').toLowerCase()}.</p>}
          <p className="tq2-et">Lo que ha pintado</p>
          <ul className="ct-pintados">{c.obras.map(({ n, personas }) => <li key={n.id}><Cuadro tipo={n.tipo}><Obra obra={n.obra} chico /></Cuadro><b>{n.obra.nombre}</b><small>{mayus(fechaLarga(n.fecha))}, {gentes(personas)}</small></li>)}</ul>
        </Hoja>
      )}
    </>
  );
}
// sus últimos cuadros, encimados como en una repisa
const Coleccion = ({ c }) => <span className="ct-coleccion">{c.obras.slice(0, 3).map(({ n }) => <Cuadro key={n.id} tipo={n.tipo}><Obra obra={n.obra} chico /></Cuadro>)}</span>;

// ── PRIVADAS Y REGALOS ───────────────────────────────────────────────────────
const ETAPAS = [['nueva', 'Por contestar'], ['cotizada', 'Ya con precio'], ['apartada', 'Apartadas']];
function Privadas({ e }) {
  const privadas = e.privadas || [];
  const regalos = (e.regalos || []).filter((g) => g.tipo === 'regalo').sort((a, b) => b.creado - a.creado);
  const vendido = suma(regalos, (g) => g.monto); const usado = suma(regalos, (g) => g.usado);
  const no = privadas.filter((p) => p.estado === 'perdida');
  return (
    <>
      <Titulo titulo="Privadas y regalos">Quien quiere la terraza completa, y las noches que ya están pagadas de regalo.</Titulo>
      <div className="ct-etapas">
        {ETAPAS.map(([k, t]) => {
          const lista = privadas.filter((p) => p.estado === k);
          return (
            <section key={k}>
              <h2 className="ct-sub">{t} <small>{lista.length}</small></h2>
              {lista.map((p) => <Privada key={p.id} e={e} p={p} />)}
              {!lista.length && <p className="ct-vacio">{k === 'nueva' ? 'Nadie espera respuesta.' : 'Ninguna por ahora.'}</p>}
            </section>
          );
        })}
      </div>
      {no.length > 0 && <p className="ct-pista ct-nohubo">No se hicieron: {no.map((p) => <button key={p.id} type="button" className="tq2-link" onClick={() => moverPrivada(p.id, 'nueva')}>{p.nombre}, volver a abrir</button>)}</p>}

      <h2 className="ct-sub ct-aparte">Tarjetas de regalo</h2>
      <div className="ct-dos">
        <ul className="ct-regalos">
          {regalos.map((g) => (
            <li key={g.codigo}><span><b>{g.nombre}</b><small>De {g.de} para {g.para}. <i>{g.codigo}, {fechaCorta(isoDe(g.creado))}</i></small></span><b>{g.usado >= g.monto ? 'Ya la usó' : g.usado ? `Le quedan ${pesos(g.monto - g.usado)}` : pesos(g.monto)}</b></li>
          ))}
          {!regalos.length && <li className="ct-vacio">Todavía no se vende ninguna.</li>}
        </ul>
        <aside className="ct-caja">
          <p className="ct-et">Vendido en regalos</p>
          <p className="ct-total">{pesos(vendido)}</p>
          <Avance p={vendido ? usado / vendido : 0} />
          <p className="ct-pista">{pesos(vendido - usado)} por usar: gente que todavía va a venir.</p>
        </aside>
      </div>
    </>
  );
}

// lo que pasa esa noche: si está libre, si ya hay gente con reserva o si es de alguien más
function esaNoche(e, p) {
  const n = nocheDePrivada(e, p); const van = n ? ocupados(e, n.id) : 0;
  if (!n) return null;
  if (n.privada && n.privada !== p.id) return ['Esa noche ya la apartó alguien más.', true];
  if (p.estado === 'apartada') return van ? [`Falta mover de fecha a ${gentes(van)} que ya habían reservado.`, true] : ['Esa noche ya no se vende en el sitio.'];
  return van ? [`Ojo: esa noche ya hay ${gentes(van)} con reserva.`, true] : ['Esa noche está libre. Si aparta, deja de venderse sola.'];
}
function Privada({ e, p }) {
  const d = p.fecha && fechaDe(p.fecha); const nota = p.estado !== 'perdida' && esaNoche(e, p);
  const saludo = wa(`Hola ${primer(p.nombre)}, soy Karen de Casa Arda. Tu ${p.tipo.toLowerCase()} para ${p.personas} el ${p.fecha ? fechaLarga(p.fecha) : ''}: ${pesos(p.estimado)}. Se aparta con el 50%.`);
  return (
    <article className="ct-privada">
      {d && <span className="ct-num"><small>{MESES[d.getMonth()].slice(0, 3)}</small><b>{d.getDate()}</b></span>}
      <div>
        <h3>{p.nombre}</h3>
        <p>{p.tipo} para {p.personas}, {EXPERIENCIAS[p.experiencia]?.nombre}{p.cena ? ' con cena' : ''}</p>
        {p.nota && <p>«{p.nota}»</p>}
        <p className="monto"><b>{pesos(p.estimado)}</b>{p.estado === 'apartada' && <span>Falta la mitad: {pesos(p.estimado / 2)}</span>}{p.estado === 'cotizada' && <span>Se mandó {hace(p.creada)}</span>}</p>
        {nota && <p className={`noche ${nota[1] ? 'ojo' : ''}`}>{nota[0]}</p>}
      </div>
      {p.estado !== 'apartada' && (
        <footer>
          {p.estado === 'nueva' ? <a className="ct-pill llena" href={saludo} target="_blank" rel="noreferrer" onClick={() => moverPrivada(p.id, 'cotizada')}>Mandar precio</a> : <button type="button" className="ct-pill llena" onClick={() => moverPrivada(p.id, 'apartada')}>Ya apartó</button>}
          <button type="button" className="tq2-link" onClick={() => moverPrivada(p.id, 'perdida')}>No se hizo</button>
        </footer>
      )}
      {p.estado === 'apartada' && <footer><button type="button" className="tq2-link" onClick={() => moverPrivada(p.id, 'perdida')}>Se canceló</button></footer>}
    </article>
  );
}

// ── FOTOS ────────────────────────────────────────────────────────────────────
const reacciones = (f) => suma(Object.values(f.r || {}), (x) => x);
const cuantas = (f) => `${reacciones(f)} ${reacciones(f) === 1 ? 'reacción' : 'reacciones'}`;
function Fotos({ e, noche, alVer }) {
  const [sel, setSel] = useState(null);
  const todas = useMemo(() => e.fotos || [], [e]);
  const grupos = useMemo(() => {
    const m = new Map();
    for (const f of [...todas].sort((a, b) => b.t - a.t)) { if (!noche || f.nocheId === noche) m.set(f.nocheId, [...(m.get(f.nocheId) || []), f]); }
    return [...m].map(([id, fotos]) => ({ n: nochePorId(e, id), fotos })).filter((g) => g.n).sort((a, b) => b.n.fecha.localeCompare(a.n.fecha));
  }, [e, todas, noche]);
  const fila = grupos.flatMap((g) => g.fotos);
  const i = fila.findIndex((f) => f.id === sel);
  const ocultas = todas.filter((f) => f.oculta).length;
  return (
    <>
      <Titulo titulo="Las fotos de cada noche">{todas.length} fotos y {suma(todas, reacciones)} reacciones. Solo las ven quienes vinieron esa noche. Esconde la que no deba estar{ocultas ? `; ya hay ${ocultas} escondidas` : ''}.</Titulo>
      {noche && <button type="button" className="tq2-link ct-todas" onClick={() => alVer(null)}>Ver todas las noches</button>}
      {grupos.map(({ n, fotos }) => (
        <section key={n.id} className="ct-album">
          <header><Cuadro tipo={n.tipo} className="mini"><Obra obra={n.obra} chico /></Cuadro><div><h2 className="ct-sub">{n.obra.nombre}</h2><p>{mayus(fechaLarga(n.fecha))}, {fotos.length} {fotos.length === 1 ? 'foto' : 'fotos'}</p></div></header>
          <ul>
            {fotos.map((f) => (
              <li key={f.id} className={f.oculta ? 'oculta' : ''}>
                <button type="button" onClick={() => setSel(f.id)} aria-label={`Ver la foto de ${f.autor}`}><img src={f.src} alt="" loading="lazy" decoding="async" /></button>
                <p><span>{primer(f.autor)}</span><button type="button" onClick={() => ocultarFoto(f.id, !f.oculta)}>{f.oculta ? 'Mostrar' : 'Esconder'}</button></p>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {!grupos.length && <p className="ct-vacio">Todavía nadie sube fotos.</p>}
      {i >= 0 && <Visor f={fila[i]} n={nochePorId(e, fila[i].nocheId)} alMover={(k) => setSel(fila[(i + k + fila.length) % fila.length].id)} alCerrar={() => setSel(null)} />}
    </>
  );
}

function Visor({ f, n, alMover, alCerrar }) {
  useEffect(() => {
    const tecla = (ev) => { if (ev.key === 'Escape') alCerrar(); if (ev.key === 'ArrowRight') alMover(1); if (ev.key === 'ArrowLeft') alMover(-1); };
    window.addEventListener('keydown', tecla);
    document.documentElement.classList.add('ob-quieta');
    return () => { window.removeEventListener('keydown', tecla); document.documentElement.classList.remove('ob-quieta'); };
  });
  return createPortal(
    <div className="hj ct-visor" role="dialog" aria-modal="true" aria-label={`Foto de ${f.autor}`}>
      <div className="foto" onPointerDown={(ev) => { if (ev.target === ev.currentTarget) alCerrar(); }}><img key={f.id} src={f.src} alt={`Foto de ${f.autor}`} className={f.oculta ? 'oculta' : ''} /></div>
      <footer>
        <p><b>{f.autor}</b><span>{n.obra.nombre}, {fechaLarga(n.fecha)}. {cuantas(f)}</span></p>
        <button type="button" className="ct-pill" onClick={() => ocultarFoto(f.id, !f.oculta)}>{f.oculta ? 'Volver a mostrar' : 'Esconder'}</button>
        <div className="ob-cab"><div><button type="button" onClick={() => alMover(-1)} aria-label="Anterior">←</button><button type="button" onClick={() => alMover(1)} aria-label="Siguiente">→</button><button type="button" onClick={alCerrar} aria-label="Cerrar">✕</button></div></div>
      </footer>
    </div>,
    document.body,
  );
}

// ── PRECIOS ──────────────────────────────────────────────────────────────────
function Precios() {
  return (
    <>
      <Titulo titulo="Lo que cuesta venir">Muévelo aquí y el sitio, la app y la puerta lo cobran al momento. Lo que ya se vendió no cambia.</Titulo>
      <ul className="ct-precios">
        {Object.values(PAQUETES).map((p) => (
          <li key={p.id} className="tq2-caja">
            <div><h2>{p.nombre}</h2><p>{incluyeDe(p)}</p>{p.para.includes('neon') && <small>En Noche Neón: {pesos(p.precio + EXTRA_NEON * (p.fijo || 1))}</small>}</div>
            <div className="mueve"><Contador que={`precio de ${p.nombre}`} valor={pesos(p.precio)} min={p.precio <= 50} alMenos={() => editarPrecio(p.id, Math.max(50, p.precio - 50))} alMas={() => editarPrecio(p.id, p.precio + 50)} /><small>por {p.por}</small></div>
          </li>
        ))}
      </ul>
    </>
  );
}
