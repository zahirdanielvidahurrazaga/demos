import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ALERGIAS, EXPERIENCIAS, EXTRA_NEON, MESES, OCASIONES, OFERTA_MIN, PAQUETES, ahora, buscarCodigo, codigosDe, cuentaDe, entrar,
  entrarEspera, esperaDe, fechaDe, fechaLarga, horario, isoDe, libres, misEsperas, nochePorId, pesos, posicionEspera, precioDe,
  proximas, puntosDe, reservar, salir, useArda, inicioDe, soltarCandado, tomarCandado } from '../datos';
import { calendarioIcs } from '../foto';
import Entrar from '../Entrar';
import { Cuadro, Obra } from '../piezas';
import { Flama } from '../marca';
import { ListaFechas } from './Calendario';
import { ACTIVIDADES, CANAL_IG, cargarSerif } from './hojas';
import './hojas.css';
import { firma } from './sonido';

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
const CARTERAS = { apple: { nombre: 'Apple Pay', logo: '/arda/pago/apple-pay.svg', confirma: 'Confirmar con Face ID' }, google: { nombre: 'Google Pay', logo: '/arda/pago/google-pay.svg', confirma: 'Pagar' } };
// cuándo se le avisa que falta el resto: un día antes, o unas horas antes si ya es muy pronto
const cuandoAvisa = (noche) => {
  const ini = inicioDe(noche);
  if (ini - ahora() < 36 * 3600000) return 'Unas horas antes';
  const d = new Date(ini - 86400000);
  return `El ${DIAS_LARGOS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`;
};
const DIAS_LARGOS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const fmtTarjeta = (v) => v.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
const fmtVence = (v) => { const d = v.replace(/\D/g, '').slice(0, 4); return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d; };
const marcaDe = (n) => (/^4/.test(n) ? 'Visa' : /^5[1-5]/.test(n) ? 'Mastercard' : /^3[47]/.test(n) ? 'Amex' : '');
const diaCorto = (iso) => { const d = fechaDe(iso); return `${DIAS_LARGOS[d.getDay()].slice(0, 3)} ${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}`; };

// ── LA TAQUILLA ─────────────────────────────────────────────────────────────
export default function Taquilla({ nocheInicial, paqueteInicial = null, personasIniciales = 2, alCerrar, alListo, alFamilia }) {
  const e = useArda();
  const cuenta = cuentaDe(e);
  const [paso, setPaso] = useState(() => (!nocheInicial ? 0 : !paqueteInicial ? 1 : cuenta ? 3 : 2)) /* con paquete ya elegido: tus datos, o directo al pago si ya entraste */;
  const [nocheId, setNocheId] = useState(nocheInicial || null);
  const noche = nocheId && nochePorId(e, nocheId);
  const [paqueteElegido, setPaquete] = useState(paqueteInicial);
  const [personas, setPersonas] = useState(personasIniciales);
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
  const [cartera, setCartera] = useState(null); // hoja de pago: 'apple' | 'google'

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

  const [filtro, setFiltro] = useState('todo');
  const elegirNoche = (r) => { setNocheId(r.nocheId); setPaquete(r.paquete); setPersonas(r.personas); setHasta(Date.now() + APARTA_MS); setPaso(cuenta ? 3 : 2); };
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
      setHecha({ ...r, noche, cuentaNueva: nueva, desde: document.querySelector('.tq2-noche .mini')?.getBoundingClientRect() }); setEstado('listo');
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
              {paso > 0 && noche && <TuNoche noche={noche} hasta={paso < 3 || !lleno ? hasta : null} alVencer={() => setHasta(Date.now() + APARTA_MS)} />}
              {paso === 0 && (
                <section>
                  <h2 className="tq2-titulo">Elige <em>tu noche</em></h2>
                  <ElegirFecha filtro={filtro} setFiltro={setFiltro} seleccion={nocheId} alElegir={elegirNoche} />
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
                  {lleno && !yaEnFila && <p className="tq2-aviso">{lugares ? `Solo quedan ${lugares} lugares esa noche.` : 'Esa noche está agotada.'} Fórmate en la lista de espera: no se cobra nada y, si se libera un lugar, es tuyo.</p>}
                  {yaEnFila && <p className="tq2-aviso">Ya estás en la fila de esa noche{yaEnFila.estado === 'oferta' ? ' y se liberó tu lugar: confírmalo en la app.' : ` (lugar ${posicionEspera(e, yaEnFila)}).`}</p>}
                </section>
              )}

              {paso === 2 && (
                <section>
                  <h2 className="tq2-titulo">¿A nombre <em>de quién</em>?</h2>
                  {cuenta ? (
                    <div className="tq2-caja tq2-cuenta">
                      <Flama alto={18} />
                      <p>Reservas como <b>{cuenta.nombre}</b>. Tu invitación y tu pase quedan en la app.</p>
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
                    <li><button type="button" className={modo === 'anticipo' ? 'on' : ''} onClick={() => setPago('anticipo')}><i className="tq-radio" /><span className="n"><b>Apartar con el 50 %</b><small>{cuandoAvisa(noche)} te llega una notificación para pagar el resto</small></span><span className="p"><b>{pesos(Math.round(total / 2))}</b></span></button></li>
                    <li><button type="button" className={modo === 'total' ? 'on' : ''} onClick={() => setPago('total')}><i className="tq-radio" /><span className="n"><b>Pagar todo</b><small>Llegas y solo disfrutas</small></span><span className="p"><b>{pesos(total)}</b></span></button></li>
                    {grupoPosible && <li><button type="button" className={modo === 'grupo' ? 'on' : ''} onClick={() => setPago('grupo')}><i className="tq-radio" /><span className="n"><b>Cada quien paga lo suyo</b><small>Pagas tu parte y mandas un link al grupo</small></span><span className="p"><b>{pesos(Math.round(total / gente))}</b></span></button></li>}
                  </ul>
                  {cobro > 0 && (
                    <>
                      <div className="tq2-carteras">
                        {Object.entries(CARTERAS).map(([k, c]) => (
                          <button key={k} type="button" className="tq-cartera" onClick={() => setCartera(k)} disabled={estado === 'cobrando'} aria-label={`Pagar con ${c.nombre}`}><img src={c.logo} alt="" className={k} /></button>
                        ))}
                      </div>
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
      {cartera && <Cartera marca={CARTERAS[cartera]} monto={cobro} detalle={noche ? `${EXPERIENCIAS[noche.tipo].nombre} · ${diaCorto(noche.fecha)}` : ''} alCancelar={() => setCartera(null)} alPagar={() => { setCartera(null); cobrar(true); }} />}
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


// tu noche en un renglón, arriba de los pasos 02 a 04 (antes era una foto a la izquierda)
function TuNoche({ noche, hasta, alVencer }) {
  const x = EXPERIENCIAS[noche.tipo];
  return (
    <aside className="tq2-noche" aria-label="Tu noche">
      <Cuadro tipo={noche.tipo} className="mini"><Obra obra={noche.obra} /></Cuadro>
      <span className="txt"><small className={`t-${noche.tipo}`}>{x.nombre}</small><b>{noche.obra.nombre}</b><span>{diaCorto(noche.fecha)}, {horario(x)}</span></span>
      {hasta && <Reloj hasta={hasta} alVencer={alVencer} />}
    </aside>
  );
}

// 01: la misma lista del calendario del sitio y de la app (22-dic); tocar una fecha abre su cuadro
function ElegirFecha({ filtro, setFiltro, seleccion, alElegir }) {
  const e = useArda();
  const futuras = useMemo(() => proximas(e).filter((n) => filtro === 'todo' || n.tipo === filtro), [e, filtro]);
  const [todas, setTodas] = useState(() => futuras.findIndex((n) => n.id === seleccion) >= 12);
  const lista = todas ? futuras : futuras.slice(0, 12);
  const faltan = futuras.length - lista.length;
  const act = ACTIVIDADES.find((a) => a.tipo === filtro);
  return (
    <div className="cal cal-tq">
      <ListaFechas e={e} lista={lista} filtro={filtro} alFiltrar={(k) => { setFiltro(k); setTodas(false); }} nota={act ? `${EXPERIENCIAS[act.tipo].nombre}: ${act.dias.toLowerCase()}, desde ${pesos(act.desde)}` : `Noches y talleres, desde ${pesos(397)}`} elegida={seleccion} alReservar={alElegir} />
      {faltan > 0 && <button type="button" className="cal-mas" onClick={() => setTodas(true)}>Ver {faltan} {faltan === 1 ? 'fecha' : 'fechas'} más</button>}
      {isoDe(ahora()) <= '2027-01-05' && <p className="cal-nota">Del 24 de diciembre al 5 de enero la terraza descansa.</p>}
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
      <p>{nueva ? 'Entra a la app con tu WhatsApp, sin contraseña: ahí están tu invitación, tu pase, las fotos de esa noche y tu obra. Te regalamos 100 puntos.' : 'Tu invitación, tu pase y las fotos de la noche ya están en la app.'}</p>
      <div className="tq-canal-acc">
        {alFamilia && <button type="button" className="hj-boton claro chico" onClick={alFamilia}>Abrir la app</button>}
        <a className="hj-link" href={CANAL_IG} target="_blank" rel="noreferrer">Únete al canal «Familia Arda» en Instagram ↗</a>
      </div>
    </div>
  );
}

// CONFIRMACIÓN (22-dic): como en una galería, el cuadro queda colgado con su punto
// rojo de «Reservado». El cuadro crece desde el renglón «tu noche» (r.desde).
function Listo({ r, alListo, alFamilia }) {
  const marco = useRef(null);
  const { noche, desde } = r;
  const exp = EXPERIENCIAS[noche.tipo];
  const d = fechaDe(noche.fecha);
  const resta = r.total - r.pagado;
  useEffect(() => { firma(0.9); }, []); // apartada: suena la firma de la casa (si entró con sonido)
  useLayoutEffect(() => {
    if (!desde || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const b = marco.current.getBoundingClientRect();
    const a = marco.current.animate([{ transform: `translate(${desde.left - b.left}px, ${desde.top - b.top}px) scale(${desde.width / b.width})` }, { transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.3, .75, .15, 1)' });
    return () => a.cancel();
  }, [desde]);
  return (
    <section className="ls">
      <div className="ls-muro">
        <div ref={marco} className="ls-cuadro"><Cuadro tipo={noche.tipo}><Obra obra={noche.obra} grande /></Cuadro></div>
        <p className="ls-punto"><i />Reservado para {r.nombre.split(' ')[0]}</p>
      </div>
      <div className="ls-txt">
        <h2>Nos vemos el {DIAS_LARGOS[d.getDay()]} {d.getDate()} de {MESES[d.getMonth()]}</h2>
        <dl>
          <div><dt>{exp.nombre}</dt><dd>{noche.obra.nombre}</dd></div>
          <div><dt>Horario</dt><dd>{horario(exp)}</dd></div>
          <div><dt>{PAQUETES[r.paquete].nombre}</dt><dd>{r.personas} {r.personas === 1 ? 'persona' : 'personas'}</dd></div>
          <div><dt>Pagado hoy</dt><dd>{pesos(r.pagado)}{resta > 0 ? ` de ${pesos(r.total)}` : ''}</dd></div>
        </dl>
        {resta > 0 && !r.grupo && <p className="ls-resta">Quedan {pesos(resta)}. {cuandoAvisa(noche)} te llega una notificación para pagarlos desde tu celular.</p>}
        {r.grupo && <p className="ls-resta">Ya pagaste tu parte. Manda este link y cada quien paga {pesos(r.grupo.parte)}: <b>casaarda.mx/g/{r.codigo.slice(5).toLowerCase()}</b></p>}
        <div className="ls-aviso">
          <span className="icono"><Flama alto={20} /></span>
          <p><b>Casa Arda <small>WhatsApp, ahora</small></b>{r.nombre.split(' ')[0]}, tu invitación está lista. Ábrela para ver la dirección.</p>
        </div>
        <div className="ls-acc">
          <button type="button" className="tq2-cta" onClick={alListo}>Abrir mi invitación</button>
          <button type="button" className="tq2-cta claro" onClick={() => calendarioIcs({ titulo: `Casa Arda · ${exp.nombre}`, inicio: inicioDe(noche), fin: inicioDe(noche) + 4 * 3600000, lugar: 'La dirección llega en tu invitación', nota: `«${noche.obra.nombre}» · ${r.codigo}` })}>Guardar en mi calendario</button>
        </div>
        <p className="ls-app">
          {alFamilia && <><button type="button" onClick={alFamilia}>Abrir la app</button>{r.cuentaNueva ? ' y estrena tus primeros 100 puntos. ' : '. '}</>}
          <a href={CANAL_IG} target="_blank" rel="noreferrer">Canal Familia Arda en Instagram</a>
        </p>
        <p className="ls-cod">{r.codigo}</p>
      </div>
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
function Cartera({ marca, monto, detalle, alCancelar, alPagar }) {
  const [fase, setFase] = useState('confirma'); // confirma | leyendo | listo
  const pagar = () => { setFase('leyendo'); setTimeout(() => setFase('listo'), 1300); setTimeout(alPagar, 2100); };
  return (
    <div className="tq-cartera-velo" onClick={fase === 'confirma' ? alCancelar : undefined}>
      <div className={`tq-cartera-hoja ${fase}`} role="dialog" aria-label={marca.nombre} onClick={(ev) => ev.stopPropagation()}>
        <p className="cab"><img src={marca.logo} alt={marca.nombre} />{fase === 'confirma' && <button type="button" onClick={alCancelar}>Cancelar</button>}</p>
        <div className="tq-cartera-fila"><span className="tq-cartera-t" /><span><b>Visa ···· 4242</b><small>Tarjeta de prueba</small></span></div>
        <div className="tq-cartera-fila"><span>Pagar a</span><b>CASA ARDA</b></div>
        <div className="tq-cartera-fila"><span>{detalle}</span><b>{pesos(monto)}</b></div>
        {fase === 'confirma' ? (
          <button type="button" className="tq-cartera-ok" onClick={pagar}>{marca.confirma}</button>
        ) : (
          <div className="tq-cartera-cara"><i />{fase === 'listo' ? 'Listo' : 'Confirmando…'}</div>
        )}
      </div>
    </div>
  );
}
