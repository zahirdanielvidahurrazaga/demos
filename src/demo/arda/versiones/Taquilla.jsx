import { Fragment, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ALERGIAS, EXPERIENCIAS, EXTRA_NEON, MESES, OCASIONES, OFERTA_MIN, PAQUETES, ahora, buscarCodigo, codigosDe, cuentaDe, entrar,
  entrarEspera, esperaDe, fechaDe, fechaLarga, horario, isoDe, libres, misEsperas, nochePorId, pesos, posicionEspera, precioDe,
  proximas, puntosDe, reservar, salir, useArda, inicioDe, soltarCandado, tomarCandado } from '../datos';
import { calendarioIcs } from '../foto';
import Entrar from '../Entrar';
import { Flama } from '../marca';
import { CANAL_IG, cargarSerif } from './hojas';
import './hojas.css';

// ─────────────────────────────────────────────────────────────────────────────
// TAQUILLA (21-dic-2026) — la reserva y la pasarela con el estilo del
// pabellón: hoja de papel hueso como la Ficha, Cormorant enorme, líneas finas.
// 01 Fecha (calendario de mes) · 02 Paquete · 03 Tú · 04 Pago, con «Tu noche»
// a la derecha como boleto. Misma lógica que Reserva.jsx (lista de espera,
// anticipo 50 %, grupo, códigos), pago de PRUEBA: 4242… aprueba, …0002 rechaza.
// Cuenta: NO se pide para pagar (hoy reservan por WhatsApp sin cuenta: pedirla
// espanta). Si ya eres de la Familia Arda entras y se llenan tus datos; si no,
// al pagar tu cuenta se crea sola con tu WhatsApp (el pago ya lo confirma).
// ─────────────────────────────────────────────────────────────────────────────

const PASOS = ['Fecha', 'Paquete', 'Tú', 'Pago'];
const APARTA_MS = 10 * 60 * 1000;
const CARTERA = typeof navigator !== 'undefined' && /iPhone|iPad|Macintosh/.test(navigator.userAgent) ? 'Apple Pay' : 'Google Pay';
const DIAS_LARGOS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const fmtTarjeta = (v) => v.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
const fmtVence = (v) => { const d = v.replace(/\D/g, '').slice(0, 4); return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d; };
const marcaDe = (n) => (/^4/.test(n) ? 'Visa' : /^5[1-5]/.test(n) ? 'Mastercard' : /^3[47]/.test(n) ? 'Amex' : '');
const diaCorto = (iso) => { const d = fechaDe(iso); return `${DIAS_LARGOS[d.getDay()].slice(0, 3)} ${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}`; };

// ── CALENDARIO POR ACTIVIDAD (también va en el pie del sitio) ───────────────
// 22-dic: Zahir prefirió elegir PRIMERO qué hacer y luego cuándo: cada
// actividad es un renglón editorial (número, nombre gigante, cuándo y desde
// cuánto); al tocarlo se abre con su foto y sus fechas como boletos.
const ACTIVIDADES = [
  { tipo: 'arte', dias: 'Martes a sábado', desde: 397 },
  { tipo: 'neon', dias: 'Jueves', desde: 447 },
  { tipo: 'taller', dias: 'Sábados por la tarde', desde: 650 },
];
const MES_CORTO = (iso) => MESES[fechaDe(iso).getMonth()].slice(0, 3);
const DIA_CORTO = (iso) => DIAS_LARGOS[fechaDe(iso).getDay()].slice(0, 3);

export function Calendario({ seleccion, alElegir, alPrivada, abre = null }) {
  const e = useArda();
  const futuras = useMemo(() => proximas(e).slice(0, 80), [e]);
  const nocheSel = seleccion && nochePorId(e, seleccion);
  const [abierta, setAbierta] = useState(nocheSel?.tipo || abre || null);
  const hoy = isoDe(ahora());
  const descanso = hoy <= '2027-01-05';
  return (
    <div className="tq-act">
      {ACTIVIDADES.map((a, k) => {
        const x = EXPERIENCIAS[a.tipo];
        const fechas = futuras.filter((n) => n.tipo === a.tipo);
        const prox = fechas.find((n) => libres(e, n) > 0) || fechas[0];
        const on = abierta === a.tipo;
        return (
          <section key={a.tipo} className={`tq-act-fila t-${a.tipo} ${on ? 'on' : ''}`}>
            <button type="button" className="tq-act-cab" aria-expanded={on} onClick={() => setAbierta(on ? null : a.tipo)}>
              <span className="n">0{k + 1}</span>
              <span className="nom"><b>{x.nombre}</b><small>{a.dias} · {horario(x)}</small><em className="tq-act-movil">Desde {pesos(a.desde)}{prox ? ` · próxima ${DIA_CORTO(prox.fecha)} ${Number(prox.fecha.slice(8))} ${MES_CORTO(prox.fecha)}` : ''}</em></span>
              <span className="dato"><small>Próxima</small>{prox ? `${DIA_CORTO(prox.fecha)} ${Number(prox.fecha.slice(8))} ${MES_CORTO(prox.fecha)}` : '—'}</span>
              <span className="dato"><small>Desde</small>{pesos(a.desde)}</span>
              <span className="mas" aria-hidden>{on ? '−' : '+'}</span>
            </button>
            <div className="tq-act-cuerpo" hidden={!on}>
              <div className="tq-act-foto" style={{ backgroundImage: `url(${x.foto})` }} />
              <div className="tq-act-fechas">
                <p className="frase">{x.frase}</p>
                <p className="hj-et">{fechas.length} fechas · elige la tuya</p>
                <ol>
                  {fechas.map((n) => {
                    const l = libres(e, n);
                    return (
                      <li key={n.id}>
                        <button type="button" className={`tq-boleto-fecha ${seleccion === n.id ? 'on' : ''} ${!l ? 'lleno' : ''}`} disabled={n.cerrada} onClick={() => alElegir(n.id)}>
                          <span className="d"><small>{DIA_CORTO(n.fecha)}</small><b>{Number(n.fecha.slice(8))}</b><small>{MES_CORTO(n.fecha)}</small></span>
                          <span className="o"><b>{n.obra.nombre}</b><small>{n.cerrada ? 'Cerrada' : l ? (l <= 6 ? `Quedan ${l}` : `${l} lugares`) : 'Lleno · lista de espera'}</small></span>
                          <span className="ir" aria-hidden>→</span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
                {descanso && <p className="tq-nota">Del 24 de diciembre al 5 de enero la terraza descansa.</p>}
              </div>
            </div>
          </section>
        );
      })}
      {alPrivada && (
        <section className="tq-act-fila t-privada">
          <button type="button" className="tq-act-cab" onClick={alPrivada}>
            <span className="n">04</span>
            <span className="nom"><b>Terraza privada</b><small>Cualquier noche · desde 12 personas</small></span>
            <span className="dato"><small>Fecha</small>La eliges tú</span>
            <span className="dato"><small>Precio</small>Cotiza</span>
            <span className="mas" aria-hidden>→</span>
          </button>
        </section>
      )}
    </div>
  );
}

// ── LA TAQUILLA ─────────────────────────────────────────────────────────────
export default function Taquilla({ nocheInicial, alCerrar, alListo, alFamilia }) {
  const e = useArda();
  const cuenta = cuentaDe(e);
  const [paso, setPaso] = useState(nocheInicial ? 1 : 0);
  const [nocheId, setNocheId] = useState(nocheInicial || null);
  const noche = nocheId && nochePorId(e, nocheId);
  const [paqueteElegido, setPaquete] = useState(null);
  const [personas, setPersonas] = useState(2);
  const vacio = { nombre: '', telefono: '', correo: '', ocasion: 'Cita', dedicatoria: '', alergias: [] };
  const [datos, setDatos] = useState(() => ({ ...vacio, nombre: cuenta?.nombre || '', telefono: cuenta?.telefono || '', correo: cuenta?.correo || '' }));
  const [entrando, setEntrando] = useState(false);
  const [codigos, setCodigos] = useState([]);
  const [escrito, setEscrito] = useState('');
  const [auto, setAuto] = useState(false);
  const [pago, setPago] = useState('anticipo');
  const [tarjeta, setTarjeta] = useState({ numero: '4242 4242 4242 4242', nombre: '', vence: '12/29', cvc: '123' });
  const [voltea, setVoltea] = useState(false);
  const [estado, setEstado] = useState('listo'); // listo | cobrando | rechazada
  const [hecha, setHecha] = useState(null);
  // como Cinépolis o Ticketmaster: al escoger fecha te guardamos el lugar unos minutos
  const [hasta, setHasta] = useState(() => (nocheInicial ? Date.now() + APARTA_MS : null));
  const [cartera, setCartera] = useState(false); // hoja de Apple Pay / Google Pay

  useEffect(() => {
    cargarSerif();
    const antes = document.body.style.overflow; document.body.style.overflow = 'hidden';
    const k = (ev) => { if (ev.key === 'Escape') alCerrar(); };
    window.addEventListener('keydown', k);
    return () => { document.body.style.overflow = antes; window.removeEventListener('keydown', k); };
  }, [alCerrar]);
  // si entra a su cuenta a medio camino, llenar con lo suyo
  // (se ajusta al pintar, como manda React para estado que depende de otro)
  const [vista, setVista] = useState(cuenta?.telefono || null);
  if (cuenta && cuenta.telefono !== vista) {
    setVista(cuenta.telefono);
    setDatos((d) => ({ ...d, nombre: d.nombre || cuenta.nombre, telefono: cuenta.telefono, correo: d.correo || cuenta.correo || '' }));
    setEntrando(false);
  }
  useEffect(() => { document.querySelector('.tq2-panel')?.scrollTo({ top: 0, behavior: 'smooth' }); }, [paso, hecha]);

  const validos = noche ? Object.values(PAQUETES).filter((p) => p.para.includes(noche.tipo)) : [];
  const paquete = validos.some((p) => p.id === paqueteElegido) ? paqueteElegido : validos[0]?.id || null;
  const paq = paquete && PAQUETES[paquete];
  const gente = paq?.fijo || personas;
  const total = noche && paq ? precioDe(paquete, noche.tipo, gente) : 0;
  const lugares = noche ? libres(e, noche) : 0;
  const lleno = !!noche && !!paq && gente > lugares;
  const yaEnFila = lleno && cuenta ? misEsperas(e).find((x) => x.nocheId === nocheId && ['espera', 'oferta'].includes(x.estado)) : null;
  const grupoPosible = !!paq && !paq.fijo && gente >= 3;
  const modo = pago === 'grupo' && !grupoPosible ? 'anticipo' : pago;
  const base = modo === 'total' ? total : modo === 'grupo' ? Math.round(total / gente) : Math.round(total / 2);
  const aplicados = codigos.map((c) => buscarCodigo(e, c)).filter(Boolean);
  const descuentos = aplicados.reduce((acc, g) => {
    const queda = base - acc.reduce((s2, d) => s2 + d.usa, 0);
    return [...acc, { g, usa: Math.max(0, Math.min(queda, g.monto - g.usado)) }];
  }, []);
  const cobro = base - descuentos.reduce((s2, d) => s2 + d.usa, 0);
  const ganaria = Math.floor(cobro / 10 * (cuenta ? puntosDe(cuenta).nivel.mult : 1));
  const misCodigos = cuenta ? codigosDe(e) : [];
  const agregarCodigo = (c) => { const g = buscarCodigo(e, c); if (g && !codigos.includes(g.codigo)) setCodigos([...codigos, g.codigo]); setEscrito(''); };
  const datosOk = datos.nombre.trim().length > 2 && datos.telefono.replace(/\D/g, '').length >= 10;
  const num = tarjeta.numero.replace(/\D/g, '');
  const tarjetaOk = num.length >= 15 && /^\d\d\/\d\d$/.test(tarjeta.vence) && tarjeta.cvc.length >= 3;

  const [tipoVista, setTipoVista] = useState(() => (nocheInicial && nochePorId(e, nocheInicial)?.tipo) || 'arte');
  const elegirNoche = (id) => { setNocheId(id); setHasta(Date.now() + APARTA_MS); };
  // sin cuenta: se crea con su WhatsApp al pagar (antes de reservar, para que sume los puntos)
  const asegurarCuenta = () => { if (!cuenta) entrar(datos.telefono, { nombre: datos.nombre.trim(), correo: datos.correo }); };
  const cobrar = (express) => {
    if ((!express && !tarjetaOk && cobro > 0) || !tomarCandado()) return;
    setEstado('cobrando');
    setTimeout(() => {
      soltarCandado();
      if (!express && cobro > 0 && num.endsWith('0002')) { setEstado('rechazada'); return; }
      const nueva = !cuenta;
      asegurarCuenta();
      const r = reservar({ nocheId, paquete, personas: gente, ...datos, pago: modo, codigos });
      if (!r) { setEstado('sinlugar'); return; }
      setHecha({ ...r, noche, cuentaNueva: nueva }); setEstado('listo');
    }, express ? 300 : 2200);
  };
  const formarme = () => {
    if (!tomarCandado()) return;
    setEstado('cobrando');
    setTimeout(() => {
      soltarCandado();
      if (num.endsWith('0002')) { setEstado('rechazada'); return; }
      const nueva = !cuenta;
      asegurarCuenta();
      const id = entrarEspera({ nocheId, paquete, personas: gente, nombre: datos.nombre, telefono: datos.telefono, auto });
      setHecha({ espera: true, id, posicion: esperaDe(e, nocheId).length + 1, nombre: datos.nombre, auto, noche, cuentaNueva: nueva });
      setEstado('listo');
    }, 1200);
  };

  // el botón de abajo cambia según el paso (como Cinépolis: el total siempre a la vista)
  const cta = paso === 0 ? { texto: noche ? 'Seguir' : 'Escoge una fecha', activo: !!noche, ir: () => setPaso(1) }
    : paso === 1 ? { texto: lleno ? 'Formarme en la lista' : 'Seguir', activo: !!paq && !yaEnFila, ir: () => setPaso(2) }
      : paso === 2 ? { texto: lleno ? 'Seguir' : 'Ir a pagar', activo: datosOk, ir: () => setPaso(3) }
        : lleno ? { texto: estado === 'cobrando' ? 'Formándote…' : 'Formarme · $0 hoy', activo: estado !== 'cobrando' && tarjetaOk, ir: formarme }
          : { texto: estado === 'cobrando' ? 'Procesando…' : cobro ? `Pagar ${pesos(cobro)}` : 'Confirmar con mi código', activo: estado !== 'cobrando' && (tarjetaOk || !cobro), ir: () => cobrar(false) };
  const pieMonto = !paq ? null : lleno ? 0 : paso === 3 ? cobro : total;

  return createPortal(
    <div className="hj tq2" role="dialog" aria-modal="true" aria-label="Reservar en Casa Arda">
      <Escena noche={noche} tipo={noche?.tipo || tipoVista} paq={paq} gente={gente} hasta={!hecha && (paso < 3 || !lleno) ? hasta : null}
        alVencer={() => setHasta(Date.now() + APARTA_MS)} hecha={!!hecha} />
      <section className="tq2-panel">
        <header className="tq2-cab">
          <span className="tq-marca"><Flama alto={20} /> Reservar</span>
          <button type="button" className="tq2-cerrar" onClick={alCerrar} aria-label="Cerrar">✕</button>
          {!hecha && (
            <ol className="tq2-pasos" style={{ '--p': paso }}>
              {PASOS.map((p, i) => (
                <li key={p} className={i === paso ? 'on' : i < paso ? 'ok' : ''}>
                  <button type="button" disabled={i > paso} onClick={() => setPaso(i)}><i /><span>{p}</span></button>
                </li>
              ))}
            </ol>
          )}
        </header>

        {hecha ? (
          <div className="tq2-main">
            {hecha.espera ? <EnFila h={hecha} alCerrar={alCerrar} alFamilia={alFamilia} /> : <Listo r={hecha} alListo={() => alListo?.(hecha)} alFamilia={alFamilia} />}
          </div>
        ) : (
          <>
            <main className="tq2-main" key={paso}>
              {paso === 0 && (
                <section>
                  <h2 className="tq2-titulo">¿Qué se te antoja?</h2>
                  <ElegirFecha tipo={tipoVista} setTipo={setTipoVista} seleccion={nocheId} alElegir={elegirNoche} />
                </section>
              )}

              {paso === 1 && noche && (
                <section>
                  <h2 className="tq2-titulo">Elige tu <em>paquete</em></h2>
                  <ul className="tq2-opciones" role="radiogroup" aria-label="Paquete">
                    {validos.map((p) => (
                      <li key={p.id}>
                        <button type="button" role="radio" aria-checked={paquete === p.id} className={paquete === p.id ? 'on' : ''} onClick={() => setPaquete(p.id)}>
                          <i className="tq-radio" />
                          <span className="n"><b>{p.nombre}</b><small>{p.incluye.join(' · ')}</small></span>
                          <span className="p"><b>{pesos(p.precio + (noche.tipo === 'neon' ? EXTRA_NEON * (p.fijo || 1) : 0))}</b><small>por {p.por}</small></span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  {noche.tipo === 'neon' && <p className="tq2-nota">Incluye +{pesos(EXTRA_NEON)} por persona de pintura fluorescente y luz negra.</p>}
                  {!paq?.fijo && (
                    <div className="tq2-caja tq2-personas">
                      <span><b>¿Cuántos vienen?</b><small>{lugares ? `${lugares} lugares libres esa noche` : 'Sin lugares'} · más de 10, terraza privada</small></span>
                      <div>
                        <button type="button" onClick={() => setPersonas((x) => Math.max(1, x - 1))} aria-label="Menos">−</button>
                        <b>{personas}</b>
                        <button type="button" onClick={() => setPersonas((x) => Math.min(10, x + 1))} aria-label="Más">+</button>
                      </div>
                    </div>
                  )}
                  {lleno && !yaEnFila && <p className="tq2-aviso">{lugares ? `Solo quedan ${lugares} lugares esa noche.` : 'Esa noche está llena.'} Fórmate en la lista de espera: no se cobra nada y, si se libera un lugar, es tuyo.</p>}
                  {yaEnFila && <p className="tq2-aviso">Ya estás en la fila de esa noche{yaEnFila.estado === 'oferta' ? ' y se liberó tu lugar: confírmalo en la app.' : ` (lugar ${posicionEspera(e, yaEnFila)}).`}</p>}
                </section>
              )}

              {paso === 2 && (
                <section>
                  <h2 className="tq2-titulo">¿A nombre <em>de quién</em>?</h2>
                  {cuenta ? (
                    <div className="tq2-caja tq2-cuenta">
                      <Flama alto={18} />
                      <p>Reservas como <b>{cuenta.nombre}</b>. Tu invitación y tu llave quedan en la app.</p>
                      <button type="button" className="tq2-link" onClick={() => { salir(); setDatos(vacio); }}>No soy yo</button>
                    </div>
                  ) : entrando ? (
                    <div className="tq-entrar fa">
                      <Entrar />
                      <button type="button" className="tq2-link" onClick={() => setEntrando(false)}>Mejor sigo sin cuenta</button>
                    </div>
                  ) : (
                    <button type="button" className="tq2-caja tq2-cuenta boton" onClick={() => setEntrando(true)}>
                      <Flama alto={18} />
                      <p><b>¿Ya tienes la app?</b> Entra con tu WhatsApp y llenamos esto por ti.</p>
                      <span className="ir">Entrar →</span>
                    </button>
                  )}
                  <div className="tq2-campos">
                    <Campo etiqueta="Nombre" valor={datos.nombre} alCambiar={(v) => setDatos({ ...datos, nombre: v })} auto="name" />
                    <Campo etiqueta="WhatsApp" valor={datos.telefono} soloLeer={!!cuenta} alCambiar={(v) => setDatos({ ...datos, telefono: v })} modo="tel" auto="tel" />
                    <Campo etiqueta="Correo (opcional)" valor={datos.correo} alCambiar={(v) => setDatos({ ...datos, correo: v })} modo="email" auto="email" ancho />
                  </div>
                  <p className="tq2-et">¿Qué celebran?</p>
                  <div className="tq-chips">
                    {OCASIONES.map((o) => <button key={o} type="button" className={datos.ocasion === o ? 'on' : ''} onClick={() => setDatos({ ...datos, ocasion: o })}>{o}</button>)}
                  </div>
                  <details className="tq2-caja tq2-mas">
                    <summary><span><b>Alergias y una línea para la invitación</b><small>{[datos.alergias.length ? datos.alergias.join(', ') : '', datos.dedicatoria ? 'con dedicatoria' : ''].filter(Boolean).join(' · ') || 'Opcional'}</small></span><i>+</i></summary>
                    <p className="tq2-et">Alergias o restricciones</p>
                    <div className="tq-chips">
                      {ALERGIAS.map((a) => {
                        const on = a === 'Ninguna' ? !datos.alergias.length : datos.alergias.includes(a);
                        return <button key={a} type="button" className={on ? 'on' : ''} onClick={() => setDatos({ ...datos, alergias: a === 'Ninguna' ? [] : on ? datos.alergias.filter((x) => x !== a) : [...datos.alergias, a] })}>{a}</button>;
                      })}
                    </div>
                    <div className="tq2-campos"><Campo etiqueta="Una línea para tu acompañante" valor={datos.dedicatoria} alCambiar={(v) => setDatos({ ...datos, dedicatoria: v.slice(0, 90) })} ancho /></div>
                  </details>
                  {!cuenta && <button type="button" className="tq2-link" onClick={() => setDatos({ nombre: 'Mariana López', telefono: '222 301 7788', correo: 'mariana@ejemplo.com', ocasion: 'Aniversario', dedicatoria: 'Un año, una obra. Te quiero.', alergias: [] })}>Llenar con datos de prueba</button>}
                </section>
              )}

              {paso === 3 && noche && lleno && (
                <section>
                  <h2 className="tq2-titulo">Fórmate en <em>la fila</em></h2>
                  <p className="tq2-nota">Ya hay {esperaDe(e, noche.id).length} en la fila de esa noche. Si se libera un lugar…</p>
                  <ul className="tq2-opciones">
                    <li><button type="button" className={!auto ? 'on' : ''} onClick={() => setAuto(false)}><i className="tq-radio" /><span className="n"><b>Avísame y confirmo yo</b><small>Te llega un WhatsApp y tienes {OFERTA_MIN / 60} h para decir que sí.</small></span></button></li>
                    <li><button type="button" className={auto ? 'on' : ''} onClick={() => setAuto(true)}><i className="tq-radio" /><span className="n"><b>Apártamelo solo</b><small>Es tuyo al instante y se cobra el 50 % a esta tarjeta.</small></span></button></li>
                  </ul>
                  <Pasarela tarjeta={tarjeta} setTarjeta={(t) => { setTarjeta(t); setEstado((s) => (s === 'cobrando' ? s : 'listo')); }} voltea={voltea} setVoltea={setVoltea} nota="Hoy no se cobra nada." />
                  {estado === 'rechazada' && <p className="tq-error">El banco rechazó la tarjeta. Prueba con otra.</p>}
                </section>
              )}

              {paso === 3 && noche && !lleno && (
                <section>
                  <h2 className="tq2-titulo">¿Cómo <em>pagas</em>?</h2>
                  <ul className="tq2-opciones">
                    <li><button type="button" className={modo === 'anticipo' ? 'on' : ''} onClick={() => setPago('anticipo')}><i className="tq-radio" /><span className="n"><b>Apartar con el 50 %</b><small>El resto antes de tu noche o ahí</small></span><span className="p"><b>{pesos(Math.round(total / 2))}</b></span></button></li>
                    <li><button type="button" className={modo === 'total' ? 'on' : ''} onClick={() => setPago('total')}><i className="tq-radio" /><span className="n"><b>Pagar todo</b><small>Llegas y solo disfrutas</small></span><span className="p"><b>{pesos(total)}</b></span></button></li>
                    {grupoPosible && <li><button type="button" className={modo === 'grupo' ? 'on' : ''} onClick={() => setPago('grupo')}><i className="tq-radio" /><span className="n"><b>Cada quien paga lo suyo</b><small>Pagas tu parte y mandas un link al grupo</small></span><span className="p"><b>{pesos(Math.round(total / gente))}</b></span></button></li>}
                  </ul>
                  {cobro > 0 && (
                    <>
                      <button type="button" className="tq-cartera tq2-cartera" onClick={() => setCartera(true)} disabled={estado === 'cobrando'}>Pagar con <b>{CARTERA}</b></button>
                      <p className="tq2-o"><span>o con tarjeta</span></p>
                      <Pasarela tarjeta={tarjeta} setTarjeta={(t) => { setTarjeta(t); setEstado((s) => (s === 'cobrando' ? s : 'listo')); }} voltea={voltea} setVoltea={setVoltea} />
                    </>
                  )}
                  {!cobro && <p className="tq2-nota">Tu código cubre todo: no hace falta tarjeta.</p>}
                  {estado === 'rechazada' && <p className="tq-error">El banco rechazó la tarjeta. Prueba con otra.</p>}
                  {estado === 'sinlugar' && <p className="tq-error">Se ocuparon esos lugares mientras pagabas. No se cobró nada: elige otra fecha o menos personas.</p>}
                  <details className="tq2-caja tq2-mas" open={misCodigos.length > 0 || codigos.length > 0}>
                    <summary><span><b>¿Código de regalo o saldo a favor?</b><small>{codigos.length ? `${codigos.length} aplicado` : 'Opcional'}</small></span><i>+</i></summary>
                    <div className="tq2-codigo">
                      <input value={escrito} onChange={(ev) => setEscrito(ev.target.value.toUpperCase())} placeholder="REGALO-XXXX" onKeyDown={(ev) => { if (ev.key === 'Enter') agregarCodigo(escrito); }} />
                      <button type="button" onClick={() => agregarCodigo(escrito)}>Aplicar</button>
                    </div>
                    {escrito.length > 8 && !buscarCodigo(e, escrito) && <p className="tq-error">Ese código no existe o ya se usó.</p>}
                    {misCodigos.filter((g) => !codigos.includes(g.codigo)).map((g) => <button key={g.codigo} type="button" className="tq2-link" onClick={() => agregarCodigo(g.codigo)}>Usar {g.nombre} · {pesos(g.monto - g.usado)}</button>)}
                  </details>
                  <div className="tq2-resumen">
                    <p><span>{paq.nombre} · {gente} {gente === 1 ? 'persona' : 'personas'}</span><b>{pesos(total)}</b></p>
                    {modo !== 'total' && <p><span>{modo === 'grupo' ? 'Tu parte' : 'Anticipo 50 %'}</span><b>{pesos(base)}</b></p>}
                    {descuentos.map(({ g, usa }) => <p key={g.codigo} className="desc"><span>{g.nombre} <button type="button" onClick={() => setCodigos(codigos.filter((x) => x !== g.codigo))}>quitar</button></span><b>−{pesos(usa)}</b></p>)}
                    <p className="fuerte"><span>Pagas hoy</span><b>{pesos(cobro)}</b></p>
                  </div>
                  <p className="tq2-nota">La dirección llega con tu invitación por WhatsApp; no la publicamos en ningún lado. {cuenta ? <>Ganas <b>{ganaria} puntos</b>.</> : <>Con tu WhatsApp entras a la app y empiezas con <b>{ganaria + 100} puntos</b>.</>}</p>
                </section>
              )}
            </main>
            <footer className="tq2-pie">
              <div className="tq2-pie-monto">
                {pieMonto != null ? <><small>{paso === 3 ? (lleno ? 'Hoy pagas' : 'Pagas hoy') : 'Total'}</small><b>{pesos(pieMonto)}</b></> : <small>Desde {pesos(397)} por persona</small>}
              </div>
              <button type="button" className={`tq2-cta ${estado === 'cobrando' ? 'cobrando' : ''}`} disabled={!cta.activo} onClick={cta.ir}>{cta.texto}</button>
            </footer>
          </>
        )}
      </section>
      {cartera && <Cartera monto={cobro} detalle={noche ? `${EXPERIENCIAS[noche.tipo].nombre} · ${diaCorto(noche.fecha)}` : ''} alCancelar={() => setCartera(false)} alPagar={() => { setCartera(false); cobrar(true); }} />}
    </div>,
    document.body,
  );
}

function Campo({ etiqueta, valor, alCambiar, modo, auto, soloLeer, ancho }) {
  return (
    <label className={`tq2-campo ${ancho ? 'ancho' : ''} ${valor ? 'lleno' : ''}`}>
      <input value={valor} readOnly={soloLeer} onChange={(ev) => alCambiar(ev.target.value)} inputMode={modo} autoComplete={auto || 'off'} placeholder=" " />
      <span>{etiqueta}</span>
    </label>
  );
}


// LA ESCENA: la foto de la actividad a la izquierda (arriba en el cel) con tu noche encima
function Escena({ noche, tipo, paq, gente, hasta, alVencer, hecha }) {
  const x = EXPERIENCIAS[tipo] || EXPERIENCIAS.arte;
  return (
    <aside className={`tq2-escena t-${tipo}`} aria-label="Tu noche">
      {['arte', 'neon', 'taller'].map((t) => (
        <div key={t} className={`tq2-foto ${t === tipo ? 'on' : ''}`} style={{ backgroundImage: `url(${EXPERIENCIAS[t].foto})` }} />
      ))}
      <div className="tq2-escena-txt" key={noche?.id || tipo}>
        <p className="et"><i className={`tq-punto t-${tipo}`} />{x.nombre} · {horario(x)}</p>
        {noche ? (
          <>
            <p className="fecha">{diaCorto(noche.fecha)}</p>
            <p className="obra">«{noche.obra.nombre}»{paq ? ` · ${paq.nombre}, ${gente} ${gente === 1 ? 'persona' : 'personas'}` : ''}</p>
          </>
        ) : <p className="fecha vacia">{x.frase}</p>}
        {hasta && <Reloj hasta={hasta} alVencer={alVencer} />}
        {hecha && <p className="obra">Pagado. La dirección va en tu invitación.</p>}
      </div>
    </aside>
  );
}

// 01: primero la actividad (tres fotos) y luego sus fechas como boletos, por mes
function ElegirFecha({ tipo, setTipo, seleccion, alElegir }) {
  const e = useArda();
  const futuras = useMemo(() => proximas(e).slice(0, 80), [e]);
  const fechas = futuras.filter((n) => n.tipo === tipo);
  const hoy = isoDe(ahora());
  return (
    <div className="tq2-fecha">
      <div className="tq2-acts" role="radiogroup" aria-label="Actividad">
        {ACTIVIDADES.map((a) => (
          <button key={a.tipo} type="button" role="radio" aria-checked={tipo === a.tipo} className={`t-${a.tipo} ${tipo === a.tipo ? 'on' : ''}`} onClick={() => setTipo(a.tipo)}>
            <span className="f" style={{ backgroundImage: `url(${EXPERIENCIAS[a.tipo].foto})` }} />
            <b>{EXPERIENCIAS[a.tipo].corto === 'Taller' ? 'Taller' : EXPERIENCIAS[a.tipo].nombre}</b>
            <small>{a.dias} · desde {pesos(a.desde)}</small>
          </button>
        ))}
      </div>
      <p className="tq2-et">{fechas.length} fechas · elige la tuya</p>
      <div className="tq2-dias" key={tipo}>
        {fechas.map((n, i) => {
          const l = libres(e, n);
          const mes = i === 0 || fechas[i - 1].fecha.slice(0, 7) !== n.fecha.slice(0, 7);
          return (
            <Fragment key={n.id}>
              {mes && <p className="tq2-mes">{MESES[fechaDe(n.fecha).getMonth()]}</p>}
              <button type="button" style={{ '--i': i }} className={`tq2-dia ${seleccion === n.id ? 'on' : ''} ${!l ? 'lleno' : l <= 6 ? 'pocos' : ''}`} disabled={n.cerrada} onClick={() => alElegir(n.id)}>
                <small>{DIA_CORTO(n.fecha)}</small>
                <b>{Number(n.fecha.slice(8))}</b>
                <span>{n.cerrada ? 'Cerrada' : !l ? 'Lista de espera' : l <= 6 ? `Quedan ${l}` : n.obra.nombre}</span>
              </button>
            </Fragment>
          );
        })}
      </div>
      {hoy <= '2027-01-05' && <p className="tq2-nota">Del 24 de diciembre al 5 de enero la terraza descansa.</p>}
    </div>
  );
}

// la pasarela: la tarjeta se escribe mientras tecleas y se voltea en el CVC
function Pasarela({ tarjeta, setTarjeta, voltea, setVoltea, nota }) {
  const num = tarjeta.numero.replace(/\D/g, '');
  const vista = (num + '•'.repeat(16)).slice(0, 16).replace(/(.{4})(?=.)/g, '$1 ');
  const set = (k, v) => setTarjeta({ ...tarjeta, [k]: v });
  return (
    <div className="tq-pasarela">
      <div className={`tq-tarjeta ${voltea ? 'vuelta' : ''}`} aria-hidden="true">
        <div className="cara frente">
          <span className="chip" />
          <Flama alto={22} />
          <p className="num">{vista}</p>
          <p className="pie"><span>{tarjeta.nombre || 'Tu nombre'}</span><span>{tarjeta.vence || 'MM/AA'}</span><b>{marcaDe(num)}</b></p>
        </div>
        <div className="cara atras"><span className="banda" /><p className="cvc">{tarjeta.cvc || '•••'}</p></div>
      </div>
      <div className="tq-campos tarjeta">
        <label className="ancho"><span>Número de tarjeta</span><input value={tarjeta.numero} onChange={(ev) => set('numero', fmtTarjeta(ev.target.value))} inputMode="numeric" autoComplete="off" name="tarjeta-prueba" /></label>
        <label className="ancho"><span>Nombre en la tarjeta</span><input value={tarjeta.nombre} onChange={(ev) => set('nombre', ev.target.value.toUpperCase())} placeholder="COMO VIENE EN LA TARJETA" autoComplete="off" /></label>
        <label><span>Vence</span><input value={tarjeta.vence} onChange={(ev) => set('vence', fmtVence(ev.target.value))} placeholder="MM/AA" inputMode="numeric" autoComplete="off" /></label>
        <label><span>CVC</span><input value={tarjeta.cvc} onFocus={() => setVoltea(true)} onBlur={() => setVoltea(false)} onChange={(ev) => set('cvc', ev.target.value.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" autoComplete="off" /></label>
      </div>
      <p className="tq-seguro">{nota ? `${nota} ` : ''}Pago de prueba: 4242 4242 4242 4242 aprueba · 4000 0000 0000 0002 se rechaza. No se mueve dinero.</p>
    </div>
  );
}

function CanalFamilia({ nueva, alFamilia }) {
  return (
    <div className="tq-canal">
      <p className="hj-et">La app de Casa Arda</p>
      <p>{nueva ? 'Entra a la app con tu WhatsApp, sin contraseña: ahí está tu invitación, la llave de la puerta, las fotos de esa noche y tu obra. Te regalamos 100 puntos.' : 'Tu invitación, la llave de la puerta y las fotos de la noche ya están en la app.'}</p>
      <div className="tq-canal-acc">
        {alFamilia && <button type="button" className="hj-boton claro chico" onClick={alFamilia}>Abrir la app</button>}
        <a className="hj-link" href={CANAL_IG} target="_blank" rel="noreferrer">Únete al canal «Familia Arda» en Instagram ↗</a>
      </div>
    </div>
  );
}

function Listo({ r, alListo, alFamilia }) {
  const d = fechaDe(r.noche.fecha);
  return (
    <section className="tq-listo">
      <p className="hj-et">Pagado · {r.codigo}</p>
      <h2 className="hj-titulo">Nos vemos <em>el {DIAS_LARGOS[d.getDay()]} {d.getDate()}</em></h2>
      <p className="hj-frase">{EXPERIENCIAS[r.noche.tipo].nombre} · «{r.noche.obra.nombre}» · {horario(EXPERIENCIAS[r.noche.tipo])}. {r.pagado < r.total ? `Apartaste con ${pesos(r.pagado)}; quedan ${pesos(r.total - r.pagado)}.` : 'Ya está todo pagado.'}</p>
      <div className="tq-wa">
        <span className="de">Casa Arda · WhatsApp</span>
        <p>Hola {r.nombre.split(' ')[0]} ✨ Ya tienes tu lugar. Aquí está tu invitación: ábrela para ver la dirección y, la noche que vengas, para abrir la puerta.</p>
        <span className="link">casaarda.mx/i/{r.codigo.slice(5).toLowerCase()}</span>
      </div>
      {r.grupo && (
        <div className="tq-wa">
          <span className="de">Para tu grupo</span>
          <p>Ya pagaste tu parte. Manda este link: cada quien paga {pesos(r.grupo.parte)} y le llega su invitación.</p>
          <span className="link">casaarda.mx/g/{r.codigo.slice(5).toLowerCase()}</span>
        </div>
      )}
      <div className="tq-listo-acc">
        <button type="button" className="hj-boton" onClick={alListo}>Abrir mi invitación</button>
        <button type="button" className="hj-link" onClick={() => calendarioIcs({ titulo: `Casa Arda · ${EXPERIENCIAS[r.noche.tipo].nombre}`, inicio: inicioDe(r.noche), fin: inicioDe(r.noche) + 4 * 3600000, lugar: 'La dirección llega en tu invitación', nota: `«${r.noche.obra.nombre}» · ${r.codigo}` })}>Guardar en mi calendario</button>
      </div>
      <CanalFamilia nueva={r.cuentaNueva} alFamilia={alFamilia} />
    </section>
  );
}

function EnFila({ h, alCerrar, alFamilia }) {
  return (
    <section className="tq-listo">
      <p className="hj-et">Lista de espera · {EXPERIENCIAS[h.noche.tipo].nombre} · {fechaLarga(h.noche.fecha)}</p>
      <h2 className="hj-titulo">Eres la número <em>{h.posicion}</em></h2>
      <p className="hj-frase">{h.auto ? 'Si se libera un lugar, es tuyo al instante y te llega la invitación.' : `Si se libera un lugar te escribimos y tienes ${OFERTA_MIN / 60} h para confirmar.`}</p>
      <div className="tq-listo-acc"><button type="button" className="hj-boton" onClick={alCerrar}>Va</button></div>
      <CanalFamilia nueva={h.cuentaNueva} alFamilia={alFamilia} />
    </section>
  );
}

// «Te guardamos el lugar»: cuenta regresiva del apartado; al vencer se vuelve a apartar
function Reloj({ hasta, alVencer }) {
  const [s, setS] = useState(APARTA_MS / 1000);
  useEffect(() => {
    const cuenta = () => { const r = Math.ceil((hasta - Date.now()) / 1000); setS(Math.max(0, r)); if (r <= 0) alVencer(); };
    cuenta(); const t = setInterval(cuenta, 1000);
    return () => clearInterval(t);
  }, [hasta, alVencer]);
  return <p className={`tq-reloj ${s < 120 ? 'poco' : ''}`}><i /> Te guardamos el lugar <b>{Math.floor(s / 60)}:{String(s % 60).padStart(2, '0')}</b></p>;
}

// hoja de Apple Pay / Google Pay SIMULADA (en la app real: Stripe Payment Request)
function Cartera({ monto, detalle, alCancelar, alPagar }) {
  const [fase, setFase] = useState('confirma'); // confirma | leyendo | listo
  const pagar = () => { setFase('leyendo'); setTimeout(() => setFase('listo'), 1300); setTimeout(alPagar, 2100); };
  return (
    <div className="tq-cartera-velo" onClick={fase === 'confirma' ? alCancelar : undefined}>
      <div className={`tq-cartera-hoja ${fase}`} role="dialog" aria-label={CARTERA} onClick={(ev) => ev.stopPropagation()}>
        <p className="cab"><b>{CARTERA}</b>{fase === 'confirma' && <button type="button" onClick={alCancelar}>Cancelar</button>}</p>
        <div className="tq-cartera-fila"><span className="tq-cartera-t" /><span><b>Visa ···· 4242</b><small>Tarjeta de prueba</small></span></div>
        <div className="tq-cartera-fila"><span>Pagar a</span><b>CASA ARDA</b></div>
        <div className="tq-cartera-fila"><span>{detalle}</span><b>{pesos(monto)}</b></div>
        {fase === 'confirma' ? (
          <button type="button" className="tq-cartera-ok" onClick={pagar}>{CARTERA === 'Apple Pay' ? 'Confirmar con Face ID' : 'Pagar'}</button>
        ) : (
          <div className="tq-cartera-cara"><i />{fase === 'listo' ? 'Listo' : 'Confirmando…'}</div>
        )}
      </div>
    </div>
  );
}
