import { useEffect, useMemo, useRef, useState } from 'react';
import {
  EXPERIENCIAS, PAQUETES, cuentaDeMesa, deshacerLlegada, enPalabras, entregar, fechaLarga, horaDe, horario, leerPase, libres, marcarListo, nocheDeHoy, nochePorId,
  pesos, proximas, recibir, reservaPorId, reservasDe, simularNoche, useArda, ventanaPuerta, volverHoraReal,
} from './datos';
import Centro, { Avance, Dato, Segmentos } from './centro/Centro';
import Cobro from './centro/Cobro';
import CuadroVivo from './centro/CuadroVivo';
import Plano from './centro/Plano';
import { COMO, acomodo, adentro, cajaDe, debe, enCuanto, enOrilla, festejos, gentes, hace, mayus, mesaDe, moverMesa, normal, preparar, suma, vienenPor } from './centro/cuentas';
import { useReloj } from './centro/usar';
import { cargarSerif } from './versiones/hojas';

// ─────────────────────────────────────────────────────────────────────────────
// ANFITRIÓN (23-dic-2026) — el centro de control de LA NOCHE: Puerta (quién
// llega), Mesas (dónde se sienta), Cocina (qué hay que tener listo) y Caja (quién
// debe). El cuadro de esa noche está a lápiz y se pinta conforme llega la gente.
// El pase se lee con lector USB: escribe el link como teclado y da Enter. Sirve
// desde cualquier aspecto (regresa solo a Puerta). Sin noche hoy, enseña la que
// sigue para ir preparándola.
// ─────────────────────────────────────────────────────────────────────────────

export default function Anfitrion() {
  const e = useArda();
  const t = useReloj();
  const deHoy = nocheDeHoy(e);
  const n = deHoy || proximas(e)[0];
  const [sec, setSec] = useState('puerta');
  const [cobro, setCobro] = useState(null); // { id } de quien debe, o { nuevo: true }
  const [texto, setTexto] = useState('');
  const [leido, setLeido] = useState(null); // { id } | { mal }
  const tecleado = useRef(''); const campo = useRef(null);
  const plano = useMemo(() => n && acomodo(e, n), [e, n]);
  useEffect(() => { cargarSerif(); }, []);

  const escribir = (v) => { tecleado.current = v; setTexto(v); };
  const leer = (valor) => {
    escribir('');
    if (window.matchMedia('(hover: hover)').matches) campo.current?.focus({ preventScroll: true }); // en celular no: abriría el teclado encima del resultado
    const r = leerPase(e, valor);
    if (!r) { setLeido({ mal: 'Ese código no existe. Búscalo por su nombre en la lista.' }); return; }
    if (r.nocheId !== n.id) { setLeido({ mal: `El pase de ${r.nombre} es para el ${fechaLarga(nochePorId(e, r.nocheId).fecha)}.` }); return; }
    if (adentro(r)) { setLeido({ mal: `Este pase ya se usó: ${r.nombre} entró a las ${horaDe(r.llegada.abierta)}` }); return; }
    recibir(r.id); setLeido({ id: r.id });
  };
  // el lector escribe como teclado: si el foco está en un botón o en otro aspecto, lo que escriba entra completo
  useEffect(() => {
    if (!deHoy) return undefined;
    const f = (ev) => {
      if (ev.ctrlKey || ev.metaKey || ev.altKey || document.querySelector('.ct-velo')) return;
      if (/^(input|textarea|select)$/i.test(ev.target?.tagName || '')) return;
      if (ev.key === 'Enter' && tecleado.current) { ev.preventDefault(); leer(tecleado.current); return; }
      if (ev.key.length !== 1 || (ev.key === ' ' && !tecleado.current)) return;
      ev.preventDefault();
      setSec('puerta'); escribir(tecleado.current + ev.key);
      campo.current?.focus({ preventScroll: true });
    };
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  });

  if (!n) return null;
  const rs = reservasDe(e, n.id);
  const van = suma(rs, (r) => r.personas);
  const gente = suma(rs.filter(adentro), (r) => r.personas);
  const enMesas = rs.map((r) => ({ r, ps: cuentaDeMesa(e, r.id) })).filter((x) => x.ps.length); // lo pedido desde la app, sin pagar
  const deuda = suma(rs, debe) + suma(enMesas, (x) => suma(x.ps, (p) => p.total));
  const piden = (e.pedidos || []).filter((p) => p.nocheId === n.id && p.estado === 'nuevo').length;
  const prep = preparar(e, n); const listos = prep.filter((x) => n.listo?.[x.id]).length;
  const solas = plano.mesas.filter((m) => !m.quien.length).length;
  const secciones = [
    { k: 'puerta', t: 'Puerta', dato: deHoy ? `${gente} de ${van} adentro` : 'Hoy no se abre' },
    { k: 'mesas', t: 'Mesas', dato: solas ? `${solas} ${solas === 1 ? 'libre' : 'libres'}` : 'Todas apartadas' },
    { k: 'cocina', t: 'Cocina', ojo: piden > 0, dato: piden ? `${piden} por servir` : listos === prep.length ? 'Todo listo' : `${listos} de ${prep.length} listo` },
    { k: 'caja', t: 'Caja', dato: deuda ? `Faltan ${pesos(deuda)}` : 'Todo cobrado', ojo: rs.some((r) => adentro(r) && debe(r)) },
  ];
  const de = { e, n, t, rs, van, gente, plano, esHoy: !!deHoy };

  return (
    <Centro quien="Anfitrión" nombre="Karen" secciones={secciones} sec={sec} alCambiar={setSec}>
      <Horario e={e} n={n} t={t} esHoy={!!deHoy} />
      {sec === 'puerta' && <Puerta {...de} campo={campo} texto={texto} alEscribir={escribir} alLeer={leer} leido={leido} alCobrar={(id) => setCobro({ id })} alVender={() => setCobro({ nuevo: true })} />}
      {sec === 'mesas' && <Mesas {...de} />}
      {sec === 'cocina' && <Cocina {...de} prep={prep} listos={listos} />}
      {sec === 'caja' && <Caja {...de} deuda={deuda} enMesas={enMesas} alCobrar={(id, mesa) => setCobro({ id, mesa })} />}
      {cobro && <Cobro e={e} n={n} id={cobro.id} mesa={cobro.mesa} alCerrar={() => setCobro(null)} />}
    </Centro>
  );
}

// a qué hora se abre, y para la demo: adelantar el reloj a las 7:58 pm
function Horario({ e, n, t, esHoy }) {
  const v = ventanaPuerta(n, t);
  if (e.desfase) return <p className="ct-hora"><span>Estás viendo la noche adelantada.</span><button type="button" onClick={volverHoraReal}>Volver a la hora real</button></p>;
  if (v.abierta && esHoy) return null;
  const cuando = !esHoy ? `La próxima noche es el ${fechaLarga(n.fecha)}.` : t < v.abre ? `Se abre a las ${horaDe(v.abre)}, en ${enCuanto(v.falta)}.` : 'Ya no entra nadie: la noche está por terminar.';
  return <p className="ct-hora"><span>{cuando}</span>{(t < v.abre || !esHoy) && <button type="button" onClick={simularNoche}>Adelantar a esa noche, 7:58 pm</button>}</p>;
}

// ── PUERTA ───────────────────────────────────────────────────────────────────
function Puerta({ e, n, rs, van, gente, plano, esHoy, campo, texto, alEscribir, alLeer, leido, alCobrar, alVender }) {
  const [filtro, setFiltro] = useState('todos');
  const [busca, setBusca] = useState('');
  const x = EXPERIENCIAS[n.tipo];
  const quedan = libres(e, n);
  const faltan = rs.filter((r) => !adentro(r));
  const q = normal(busca);
  const pasa = { todos: () => true, faltan: (r) => !adentro(r), adentro, deben: (r) => debe(r) > 0 };
  // arriba los que faltan, por nombre; abajo los que ya entraron, el último primero
  const lista = rs.filter((r) => pasa[filtro](r) && (!q || normal(r.nombre).includes(q) || normal(r.codigo).includes(q)))
    .sort((a, b) => (a.llegada?.abierta || 0) && (b.llegada?.abierta || 0) ? b.llegada.abierta - a.llegada.abierta : adentro(a) - adentro(b) || a.nombre.localeCompare(b.nombre, 'es'));
  const r = leido?.id && reservaPorId(e, leido.id);

  return (
    <div className="ct-puerta">
      <section className="ct-obra">
        <CuadroVivo obra={n.obra} tipo={n.tipo} p={van ? gente / van : 0} talla="medio" etiqueta={`${n.obra.nombre}. Se pinta conforme llega la gente: ${gente} de ${van}`} />
        <div className="ct-cedula">
          <p className={`ct-tipo t-${n.tipo}`}>{x.nombre}</p>
          <h1>{n.obra.nombre}</h1>
          <p className="ct-cuando">{esHoy ? 'Hoy' : mayus(fechaLarga(n.fecha))}, {horario(x)}</p>
          <div className="ct-datos tres">
            <Dato n={gente}>adentro</Dato><Dato n={van - gente}>por llegar</Dato><Dato n={quedan}>{quedan === 1 ? 'lugar libre' : 'lugares libres'}</Dato>
          </div>
        </div>
      </section>

      <section className="ct-trabajo">
        {esHoy && (
          <div className="ct-lector">
            <form onSubmit={(ev) => { ev.preventDefault(); if (texto.trim()) alLeer(texto); }}>
              <label className="tq2-campo"><input ref={campo} value={texto} onChange={(ev) => alEscribir(ev.target.value)} placeholder=" " autoComplete="off" autoCapitalize="characters" spellCheck="false" enterKeyHint="go" /><span>Lee el QR<i> del pase</i> o escribe su código</span></label>
              <button type="submit" className="tq2-cta">Entrar</button>
            </form>
            <div className="ct-lector-abajo">
              {faltan.length > 0 && <button type="button" className="tq2-link" onClick={() => alLeer((faltan.find((y) => debe(y)) || faltan[0]).codigo)}>Demo: probar con un pase</button>}
              {quedan > 0 && <button type="button" className="tq2-link" onClick={alVender}>Llegó sin reserva</button>}
            </div>
            <div aria-live="polite">
              {r && adentro(r) && <Boleto key={r.id} n={n} r={r} plano={plano} alCobrar={alCobrar} />}
              {leido?.mal && <p className="tq2-aviso">{leido.mal}</p>}
            </div>
          </div>
        )}

        <div className="ct-herramientas">
          <Segmentos que="Ver" valor={filtro} alCambiar={setFiltro} de={[['todos', 'Todos'], ['faltan', 'Por llegar', faltan.length], ['adentro', 'Adentro', rs.length - faltan.length], ['deben', 'Deben', rs.filter(debe).length]]} />
          <label className="ct-busca"><input value={busca} onChange={(ev) => setBusca(ev.target.value)} placeholder="Buscar por nombre" autoComplete="off" /></label>
        </div>
        <ul className="ct-lista">
          {lista.map((y) => <Invitado key={y.id} n={n} r={y} plano={plano} esHoy={esHoy} alCobrar={alCobrar} />)}
          {!lista.length && <li className="ct-vacio">{q ? `Nadie se llama «${busca.trim()}» esta noche.` : filtro === 'deben' ? 'Nadie debe nada.' : filtro === 'faltan' ? 'Ya llegaron todos.' : 'Todavía no llega nadie.'}</li>}
        </ul>
      </section>
    </div>
  );
}

// lo que sale al leer un pase: a dónde llevarlo, qué cuidar y si falta cobrar
function Boleto({ n, r, plano, alCobrar }) {
  const ids = plano.de[r.id] || [];
  return (
    <article className="ct-boleto">
      <p className="mesa"><span>{n.tipo === 'taller' ? 'Estación' : ids.length > 1 ? 'Mesas' : 'Mesa'}</span><b>{ids.join(' y ') || '—'}</b><small>{enOrilla(plano, r) ? 'En la orilla' : 'Al centro'}</small></p>
      <div className="quien">
        <h2>{r.nombre}</h2>
        <p>{gentes(r.personas)}, {PAQUETES[r.paquete].nombre}{vienenPor(r) && `. ${vienenPor(r)}`}</p>
        {r.alergias?.length > 0 && <p className="ct-alergia">Alergia: {r.alergias.join(', ')}</p>}
        {debe(r)
          ? <button type="button" className="ct-pill llena" onClick={() => alCobrar(r.id)}>Cobrar {pesos(debe(r))}</button>
          : <p className="ct-bien">Todo pagado, que pase.</p>}
      </div>
    </article>
  );
}

const Numero = ({ n, plano, r }) => {
  const ids = plano.de[r.id] || [];
  return <span className={`ct-num ${ids.length > 1 ? 'dos' : ''}`}><small>{n.tipo === 'taller' ? 'Est.' : 'Mesa'}</small><b>{ids.join(', ') || '—'}</b></span>;
};

function Invitado({ n, r, plano, esHoy, alCobrar }) {
  const dentro = adentro(r); const d = debe(r);
  return (
    <li className={`ct-fila ${dentro ? 'dentro' : ''}`}>
      <Numero n={n} plano={plano} r={r} />
      <div className="txt">
        <b>{r.nombre}{r.mia && ' (tú)'}</b>
        <span>{gentes(r.personas)}, {PAQUETES[r.paquete].nombre}{r.cedida ? `, le cedió ${r.cedida.de.split(' ')[0]}` : ''}{!dentro && d ? <em> Debe {pesos(d)}</em> : null}</span>
        {r.alergias?.length > 0 && <span className="ct-alergia">Alergia: {r.alergias.join(', ')}</span>}
        {dentro && <button type="button" className="ct-deshacer" aria-label={`Deshacer la llegada de ${r.nombre}`} onClick={() => deshacerLlegada(r.id)}>Entró {horaDe(r.llegada.abierta)}<u>Deshacer</u></button>}
      </div>
      {!dentro ? (esHoy ? <button type="button" className="ct-pill" onClick={() => recibir(r.id, 'lista')}>Ya llegó</button> : <span className="ct-ok">{d ? '' : 'Pagado'}</span>)
        : d ? <button type="button" className="ct-pill llena" onClick={() => alCobrar(r.id)}>Cobrar {pesos(d)}</button>
          : <span className="ct-ok">Pagado</span>}
    </li>
  );
}

// ── MESAS ────────────────────────────────────────────────────────────────────
function Mesas({ e, n, rs, plano }) {
  const [sel, setSel] = useState(null); // la reserva que se va a mover
  const [aviso, setAviso] = useState(null); // { t, ojo }: qué se movió y si alguien perdió la orilla que pagó
  const r = sel && rs.find((x) => x.id === sel);
  const tocar = (m) => {
    setAviso(null);
    if (r && !m.quien.some((q) => q.r.id === r.id)) {
      moverMesa(n, plano, r.id, m.id);
      const antes = plano.mesas.find((x) => x.id === plano.de[r.id]?.[0]); const cambio = m.quien[0]?.r;
      // la Cita Arda paga la orilla: si alguno se quedó sin ella, se dice
      const pierde = r.paquete === 'cita' && !m.orilla ? r : cambio?.paquete === 'cita' && !antes?.orilla ? cambio : null;
      setAviso({ t: `${r.nombre} pasó a la mesa ${m.id}${cambio && antes ? ` y ${cambio.nombre} a la ${antes.id}` : ''}.`, ojo: pierde && `Ojo: la Cita Arda de ${pierde.nombre} incluye mesa en la orilla.` });
      setSel(null); return;
    }
    const i = m.quien.findIndex((q) => q.r.id === sel);
    setSel(m.quien[i + 1]?.r.id || null); // en una mesa compartida, tocar otra vez pasa al siguiente
  };
  const orilla = plano.mesas.filter((m) => m.orilla);
  const sinMesa = rs.filter((x) => !plano.de[x.id]);
  return (
    <>
      <Titulo titulo="Quién se sienta dónde">La Cita Arda ya trae la orilla. Toca una mesa y luego otra para cambiarlas.</Titulo>
      <div className="ct-dos ancha">
        <Plano n={n} mesas={plano.mesas} sel={sel} alTocar={tocar} />
        <aside className={`ct-ficha ${r ? 'viva' : ''}`} aria-live="polite">
          {r ? (
            <>
              <p className="ct-et">{mesaDe(n, plano, r)}{enOrilla(plano, r) ? ', en la orilla' : ''}</p>
              <h2>{r.nombre}</h2>
              <p>{gentes(r.personas)}, {PAQUETES[r.paquete].nombre}{vienenPor(r) && <i>. {vienenPor(r)}</i>}</p>
              <p className="llego">{adentro(r) ? `Entró a las ${horaDe(r.llegada.abierta)}` : 'Todavía no llega'}</p>
              {r.alergias?.length > 0 && <p className="ct-alergia">Alergia: {r.alergias.join(', ')}</p>}
              <p className="ct-pista">Toca otra mesa para cambiarla de lugar.</p>
              <button type="button" className="ct-pill" onClick={() => setSel(null)}>Dejarla ahí</button>
            </>
          ) : (
            <>
              {aviso && <p className="ct-hecho">{aviso.t}</p>}
              {aviso?.ojo && <p className="tq2-aviso">{aviso.ojo}</p>}
              <div className="ct-datos dos">
                <Dato n={plano.mesas.filter((m) => !m.quien.length).length}>mesas libres</Dato>
                {orilla.length > 0 && <Dato n={orilla.filter((m) => !m.quien.length).length}>de esas, en la orilla</Dato>}
              </div>
              <ul className="ct-clave"><li className="dentro"><i />Ya llegó</li><li className="falta"><i />Apartada</li><li className="libre"><i />Libre</li></ul>
              {sinMesa.length > 0 && <p className="tq2-aviso">Sin mesa: {sinMesa.map((x) => x.nombre).join(', ')}.</p>}
              {e.reservas.some((x) => x.nocheId === n.id && x.grupo) && <p className="ct-pista">Los grupos grandes juntan dos mesas o más.</p>}
            </>
          )}
        </aside>
      </div>
    </>
  );
}

const Titulo = ({ titulo, children }) => <header className="ct-titulo"><h1>{titulo}</h1>{children && <p>{children}</p>}</header>;

// ── COCINA ───────────────────────────────────────────────────────────────────
// lo que piden desde la app: cae con su mesa y «Listo» les avisa en el teléfono
function DeLasMesas({ e, n, plano }) {
  const ps = (e.pedidos || []).filter((p) => p.nocheId === n.id); const faltan = ps.filter((p) => p.estado === 'nuevo').sort((a, b) => a.t - b.t);
  return (
    <section>
      <h2>Piden en las mesas</h2>
      {faltan.map((p) => (
        <div key={p.id} className="ct-nota pide">
          <p><span>{mesaDe(n, plano, { id: p.reservaId })}, {hace(p.t)}</span><b>{mayus(enPalabras(p.cosas))}</b><small>{p.nombre}</small></p>
          <button type="button" className="ct-pill llena" onClick={() => entregar(p.id)}>Listo</button>
        </div>
      ))}
      {!faltan.length && <p className="ct-vacio">{ps.length ? `Todo servido, ${ps.length} ${ps.length === 1 ? 'pedido' : 'pedidos'} esta noche.` : 'Aquí cae lo que pidan desde la app.'}</p>}
    </section>
  );
}

function Cocina({ e, n, rs, plano, prep, listos, esHoy }) {
  const cuidado = rs.filter((r) => r.alergias?.length); const fiesta = festejos(rs);
  return (
    <>
      <Titulo titulo={listos === prep.length ? 'Todo está listo' : 'Lo que hay que tener listo'}>{esHoy ? 'Sale de lo que ya reservaron para hoy.' : `Para el ${fechaLarga(n.fecha)}, con lo que va reservado.`} Si alguien más reserva, el número sube solo.</Titulo>
      <div className="ct-dos">
        <ul className="ct-prep">
          {prep.map((x) => {
            const ok = !!n.listo?.[x.id];
            return (
              <li key={x.id}>
                <button type="button" className={ok ? 'ok' : ''} aria-pressed={ok} onClick={() => marcarListo(n.id, x.id)}>
                  <b className="cuantos">{x.n}</b>
                  <span className="que"><b>{mayus(x.que)}</b><small>{x.nota}</small></span>
                  <span className="listo">{ok ? 'Listo' : 'Marcar listo'}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="ct-notas">
          {esHoy && <DeLasMesas e={e} n={n} plano={plano} />}
          <section>
            <h2>Cuidado con</h2>
            {cuidado.map((r) => <p key={r.id} className="ct-nota ojo"><span>{mesaDe(n, plano, r)}</span><b>{r.alergias.join(', ')}</b><small>{r.nombre}, {PAQUETES[r.paquete].nombre}</small></p>)}
            {!cuidado.length && <p className="ct-vacio">Nadie avisó de alergias.</p>}
          </section>
          <section>
            <h2>{esHoy ? 'Hoy' : 'Esa noche'} se festeja</h2>
            {fiesta.map((r) => <p key={r.id} className="ct-nota"><span>{mesaDe(n, plano, r)}</span><b>{r.ocasion || 'Dedicatoria'}</b><small>{r.nombre}{r.dedicatoria ? `: «${r.dedicatoria}»` : ''}</small></p>)}
            {!fiesta.length && <p className="ct-vacio">Ningún festejo esta noche.</p>}
          </section>
        </div>
      </div>
    </>
  );
}

// ── CAJA ─────────────────────────────────────────────────────────────────────
function Caja({ e, n, rs, plano, deuda, enMesas, alCobrar }) {
  const deben = rs.filter(debe).sort((a, b) => adentro(b) - adentro(a) || a.nombre.localeCompare(b.nombre, 'es'));
  const { movs, total, por, enApp } = cajaDe(e, n.id);
  return (
    <>
      <Titulo titulo={deuda ? `Faltan ${pesos(deuda)}` : 'Todo está cobrado'}>{deben.length ? `${deben.length} ${deben.length === 1 ? 'reserva apartó' : 'reservas apartaron'} con la mitad. El resto se cobra al llegar.` : enMesas.length ? 'Todos llegaron pagados. Falta lo que pidieron en las mesas.' : 'Nadie debe nada esta noche.'}</Titulo>
      <div className="ct-dos">
        <ul className="ct-lista">
          {deben.map((r) => (
            <li key={r.id} className={`ct-fila ${adentro(r) ? 'dentro' : ''}`}>
              <Numero n={n} plano={plano} r={r} />
              <div className="txt"><b>{r.nombre}</b><span>{gentes(r.personas)}, {PAQUETES[r.paquete].nombre}</span><span>{adentro(r) ? 'Ya está adentro' : 'Todavía no llega'}</span></div>
              <button type="button" className={`ct-pill ${adentro(r) ? 'llena' : ''}`} onClick={() => alCobrar(r.id)}>Cobrar {pesos(debe(r))}</button>
            </li>
          ))}
          {enMesas.map(({ r, ps }) => (
            <li key={`m${r.id}`} className="ct-fila dentro">
              <Numero n={n} plano={plano} r={r} />
              <div className="txt"><b>{r.nombre}</b><span>{enPalabras(ps.flatMap((p) => p.cosas).filter((c) => c.total > 0))}</span><span>Lo pidieron a la mesa</span></div>
              <button type="button" className="ct-pill" onClick={() => alCobrar(r.id, true)}>Cobrar {pesos(suma(ps, (p) => p.total))}</button>
            </li>
          ))}
          {!deben.length && !enMesas.length && <li className="ct-vacio">Aquí sale quien llegue debiendo y las cuentas de las mesas.</li>}
        </ul>
        <aside className="ct-caja">
          <p className="ct-et">Cobrado en la puerta</p>
          <p className="ct-total">{pesos(total)}</p>
          <ul className="ct-formas">
            {por.map(({ k, v }) => <li key={k}><p><span>{COMO[k]}</span><b>{pesos(v)}</b></p><Avance p={total ? v / total : 0} /></li>)}
          </ul>
          {movs.length > 0 && <ol className="ct-movs">{movs.slice(0, 6).map((c) => <li key={`${c.t}${c.reservaId}`}><time>{horaDe(c.t)}</time><span>{reservaPorId(e, c.reservaId)?.nombre}</span><b>{pesos(c.monto)}</b></li>)}</ol>}
          {!movs.length && <p className="ct-vacio">Todavía no se cobra nada.</p>}
          {enApp > 0 && <p className="ct-pista">Otros {pesos(enApp)} ya se pagaron desde la app, sin pasar por aquí.</p>}
        </aside>
      </div>
    </>
  );
}
