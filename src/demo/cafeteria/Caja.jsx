import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Ban, Check, ChevronUp, CreditCard, Gift, Landmark, LogOut, Printer, RefreshCw, ScanLine, Trash2, UserPlus, Wallet, X } from 'lucide-react';
import {
  CATEGORIAS, EQUIPO, MENU, MODS, NEGOCIO, SELLOS, TERMOS,
  abrirCaja, activo, asistenciaHoy, cancelarTicket, checarEntrada, cobrar, dinero, dinero2, diasRestantes, empleadoDe, empleadoPorGafete, entregarPremio,
  estadoCafe, fechaCorta, hacerCorte, hacerseSocio, horaDe, lasDe, iniciales, itemDe, movimientoCaja, nombreCorto, precioDe, precioLinea, precioSocioDe,
  premiosListos, rebajaPremios, renovar, resumenCaja, retardoMin, salirTurno, socioPorCodigo, sucursalDe, textoMods, ticketClub, useBarista, iniciarSesion, cerrarSesion,
} from './datos';
import LarryP from './LarryP';
import { CodigoPase, TermoPlano, Vaso, Wordmark } from './marca';
import { Ventana, avisar, imprimir, useLector } from './comun';
import { CabStaff, Contador, PedirPin, sumaCuenta } from './Staff';
import { LISTAS, agotadoEn, descuentoPromo, momentoSalida, promoDe } from './operacion';
import Lista from './Limpieza';
import { BotonEntre } from './Entre';

// ─────────────────────────────────────────────────────────────────────────────
// CAJA — el flujo del POS de Tito, sin atajos: checar entrada con el gafete →
// limpieza firmada → abrir caja contando el fondo → vender → limpieza de salida → corte CIEGO (cierra caja y registra
// la salida) → turno cerrado. Aquí también se vende/renueva la membresía y se
// lee el QR del pase del socio (lector USB = teclado + Enter, o pases de prueba) para
// darle precio de socio y su café gratis. Cancelar pide el PIN del encargado.
// ─────────────────────────────────────────────────────────────────────────────

const SUC = 'upaep'; // la demo es la Caja 1 de UPAEP
const PAGOS = [['efectivo', 'Efectivo', Wallet], ['tarjeta', 'Tarjeta', CreditCard], ['transferencia', 'Transferencia', Landmark]];

export default function Caja() {
  const e = useBarista();
  const t = e.turno;
  const fase = !t ? 'checar' : t.fase;
  return (
    <div className="bs bs-caja">
      <CabStaff titulo="Caja 1" suc={SUC} e={e} derecha={t && t.fase !== 'cerrado' ? <><BotonEntre e={e} suc={SUC} quien={t.emp} /><Cajero e={e} /></> : null} />
      <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo(0, 0)}>
        <motion.main key={fase} className="bs-fase" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
          {fase === 'checar' && <ChecarEntrada e={e} />}
          {fase === 'limpieza' && <LimpiezaEntrada e={e} />}
          {fase === 'abrir' && <AbrirCaja e={e} />}
          {fase === 'vender' && <Vender e={e} />}
          {fase === 'cerrado' && <TurnoCerrado e={e} />}
        </motion.main>
      </AnimatePresence>
    </div>
  );
}

function Cajero({ e }) {
  const p = empleadoDe(e.turno.emp);
  return <span className="bs-cajero"><i>{iniciales(p.nombre)}</i>{nombreCorto(p.nombre)}, desde {lasDe(e.turno.entrada)}</span>;
}

function Pasos({ n }) {
  return (
    <ol className="bs-pasos-turno">
      {['Entrada', 'Limpieza', 'Abrir caja', 'Vender', 'Corte'].map((x, i) => <li key={x} className={i < n ? 'hecho' : i === n ? 'aqui' : ''}><i>{i < n ? <Check size={12} /> : i + 1}</i>{x}</li>)}
    </ol>
  );
}

// ── 1 · checar entrada ──────────────────────────────────────────────────────
function ChecarEntrada({ e }) {
  const [error, setError] = useState('');
  const [codigo, setCodigo] = useState('');
  const leer = (g) => {
    const p = empleadoPorGafete(g);
    if (!p) { setError(`"${g}" no es un gafete del equipo.`); return; }
    const r = checarEntrada(p.id, SUC);
    if (!r.ok) { setError(r.motivo); return; }
    setError('');
    avisar(r.retardo > 10 ? `Entrada de ${nombreCorto(p.nombre)}, con ${r.retardo} min de retardo` : `¡Buen turno, ${nombreCorto(p.nombre)}!`);
  };
  useLector(leer);
  const deAqui = EQUIPO.filter((p) => p.suc === SUC && p.turno !== 'e');
  const otro = EQUIPO.find((p) => p.suc === 'bravo' && p.turno === 'm');
  return (
    <div className="bs-centro">
      <Pasos n={0} />
      <div className="bs-larry-asoma"><LarryP id="caja-checar" pose="saluda" /></div>
      <h1>Checa tu entrada</h1>
      <p>Pasa tu gafete por el lector. Sin checar no se abre la caja.</p>
      <form className="bs-lector" onSubmit={(ev) => { ev.preventDefault(); if (codigo.trim()) leer(codigo); setCodigo(''); }}>
        <input value={codigo} onChange={(ev) => setCodigo(ev.target.value)} placeholder="Esperando gafete…" />
        <button type="submit" className="bs-boton">Checar</button>
      </form>
      <AnimatePresence>{error && <motion.p className="bs-error" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}><Ban size={16} /> {error}</motion.p>}</AnimatePresence>
      <div className="bs-pruebas">
        <span>Gafetes de prueba</span>
        {deAqui.map((p) => {
          const a = asistenciaHoy(e, p.id);
          return <button key={p.id} type="button" onClick={() => leer(p.gafete)}><b>{p.nombre}</b><em>{p.gafete}, turno de {p.turno === 'm' ? 'mañana' : 'tarde'}{a && !a.salida ? '. Ya checó' : ''}</em></button>;
        })}
        <button type="button" className="otro" onClick={() => leer(otro.gafete)}><b>{otro.nombre}</b><em>{otro.gafete}, es de Paseo Bravo</em></button>
      </div>
    </div>
  );
}

// ── 2 · limpieza (quien cobra también limpia) ───────────────────────────────
function LimpiezaEntrada({ e }) {
  const p = empleadoDe(e.turno.emp); const tipo = e.turno.momento || 'apertura';
  return (
    <div className="be-limpieza">
      <Pasos n={1} />
      <h1>{LISTAS[tipo].nombre}</h1>
      <p>{nombreCorto(p.nombre)}, déjala lista antes de abrir la caja. Queda con tu nombre y la hora.</p>
      <Lista e={e} suc={SUC} tipo={tipo} emp={p.id} boton="Firmar y abrir caja" />
    </div>
  );
}

// ── 3 · abrir caja contando billetes ────────────────────────────────────────
function AbrirCaja({ e }) {
  const [cuenta, setCuenta] = useState({});
  const [motivo, setMotivo] = useState('');
  const total = sumaCuenta(cuenta);
  const cuadra = total === NEGOCIO.fondo;
  const p = empleadoDe(e.turno.emp);
  const a = asistenciaHoy(e, p.id);
  const rm = a ? retardoMin(a) : 0;
  return (
    <div className="bs-dos">
      <div className="bs-columna">
        <Pasos n={2} />
        <h1>Abre tu caja</h1>
        <p>Hola {nombreCorto(p.nombre)}, checaste a {lasDe(a?.entrada)}{rm > 10 ? ` (${rm} min tarde).` : ''} Cuenta el fondo que te dejaron: deben ser <b>{dinero(NEGOCIO.fondo)}</b>.</p>
        <button type="button" className="bs-link" onClick={() => setCuenta({ 200: 2, 100: 3, 50: 4, 20: 4, 10: 1, 5: 2 })}>Llenar como si contara bien</button>
        <div className={`bs-suma ${total === 0 ? '' : cuadra ? 'ok' : 'mal'}`}>
          <span>Contaste</span><b>{dinero2(total)}</b>
          {total > 0 && !cuadra && <em>{total > NEGOCIO.fondo ? 'Sobran' : 'Faltan'} {dinero2(Math.abs(total - NEGOCIO.fondo))}</em>}
          {cuadra && <em><Check size={15} /> Cuadra</em>}
        </div>
        {total > 0 && !cuadra && (
          <label className="bs-campo">¿Por qué no cuadra? Le llega a la encargada<input value={motivo} onChange={(ev) => setMotivo(ev.target.value)} placeholder="Ej. el turno anterior dejó $20 de menos" /></label>
        )}
        <button type="button" className="bs-boton grande" disabled={total === 0 || (!cuadra && motivo.trim().length < 4)} onClick={() => { abrirCaja(SUC, p.id, total, motivo); avisar('Caja abierta'); }}>{total === 0 ? 'Cuenta el fondo para abrir' : !cuadra && motivo.trim().length < 4 ? 'Escribe por qué no cuadra' : `Abrir caja con ${dinero2(total)}`}</button>
      </div>
      <Contador cuenta={cuenta} setCuenta={setCuenta} />
    </div>
  );
}

// ── 3 · vender ──────────────────────────────────────────────────────────────
function Vender({ e }) {
  const [vista, setVista] = useState('vender');
  const [cat, setCat] = useState('caliente');
  const [lineas, setLineas] = useState([]);
  const [socioId, setSocioId] = useState(null);
  const [opciones, setOpciones] = useState(null);
  const [cobrando, setCobrando] = useState(false);
  const [lector, setLector] = useState(false);
  const [aviso, setAviso] = useState(null);
  const [membresia, setMembresia] = useState(null); // { modo, codigo }
  const [corte, setCorte] = useState(false);
  const [cupon, setCupon] = useState('');
  const [premios, setPremios] = useState([]); // premios del club que va a usar en esta cuenta
  const [abierto, setAbierto] = useState(false); // en tableta y celular la cuenta es una barra que se abre
  const cuenta = useRef(null); const iban = useRef(0);
  useEffect(() => { const c = cuenta.current; if (c && lineas.length > iban.current) c.scrollTo({ top: c.scrollHeight, behavior: 'smooth' }); iban.current = lineas.length; }, [lineas.length]); // lo último que agregas queda a la vista
  const socio = socioId ? e.socios.find((s) => s.id === socioId) : null;
  const esSocio = activo(e, socio);
  const st = socio ? estadoCafe(e, socio) : null;
  const listos = esSocio ? premiosListos(socio) : []; const enUso = premios.filter((n) => listos.some((x) => x.n === n));
  const baja = rebajaPremios(e, enUso, lineas, esSocio); const premio = baja[5] + baja[12];
  const suma = lineas.reduce((n, l) => n + precioLinea(e, l, esSocio), 0) - premio;
  const promo = promoDe(e, cupon); const rebaja = Math.min(suma, descuentoPromo(e, cupon, lineas, esSocio));
  const total = suma - rebaja;
  const ahorro = esSocio ? lineas.reduce((n, l) => n + precioLinea(e, l, false) - precioLinea(e, l, true), 0) : 0;
  const tickets = e.tickets.filter((t) => t.suc === SUC && t.caja === 'caja1' && !t.cancelado).length;
  const nBebidas = lineas.reduce((n, l) => n + l.cant, 0);

  const leerTermo = (codigo) => {
    setAbierto(true);
    const s = socioPorCodigo(e, codigo);
    if (!s) { setAviso({ tipo: 'mal', texto: `${codigo}: no es un pase del club` }); setSocioId(null); return; }
    setSocioId(s.id); setLector(false); setVista('vender'); setPremios([]);
    setLineas((l) => l.filter((x) => !x.gratis));
    const x = estadoCafe(e, s);
    setAviso({ tipo: activo(e, s) ? (x.ok ? 'ok' : 'info') : 'mal', texto: s.nombre, detalle: activo(e, s) ? `${x.equipo}. ${diasRestantes(e, s) ? `${comoVence(e, s)} de club` : 'Su club vence hoy'}` : `Su club venció el ${fechaCorta(s.vence)}` });
  };
  useLector(leerTermo, vista === 'vender' && !cobrando && !membresia && !opciones && !corte);

  const agregar = (id, m = {}) => setLineas((l) => {
    const i = l.findIndex((x) => x.id === id && !x.gratis && JSON.stringify(x.mods) === JSON.stringify(m));
    if (i >= 0) { const c = [...l]; c[i] = { ...c[i], cant: c[i].cant + 1 }; return c; }
    return [...l, { id, mods: m, cant: 1, k: Math.random().toString(36).slice(2) }];
  });
  const darGratis = () => { setPremios((ps) => ps.filter((n) => n !== 12)); servirGratis(); };
  const servirGratis = () => setLineas((l) => (l.some((x) => x.gratis) ? l : [{ id: 'americano', mods: { termo: true }, cant: 1, gratis: true, k: 'gratis' }, ...l]));
  const limpiar = () => { setAbierto(false); setLineas([]); setSocioId(null); setAviso(null); setCupon(''); setPremios([]); };
  const quitarSocio = () => { setSocioId(null); setAviso(null); setPremios([]); setLineas((l) => l.filter((x) => !x.gratis)); };

  return (
    <div className="bs-vender">
      <nav className="bs-pestanas">
        {[['vender', 'Vender'], ['tickets', `Tickets (${tickets})`], ['caja', 'Caja y corte']].map(([id, n]) => (
          <button key={id} type="button" className={vista === id ? 'activo' : ''} onClick={() => setVista(id)}>
            {vista === id && <motion.i layoutId="bs-pestana" className="bs-pestana-fondo" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
            <span>{n}</span>
          </button>
        ))}
      </nav>

      {vista === 'vender' && (
        <div className="bs-pos">
          <section className="bs-catalogo">
            <div className="bs-cats">{CATEGORIAS.map((c) => <button key={c.id} type="button" className={cat === c.id ? 'activo' : ''} onClick={() => setCat(c.id)}>{c.nombre}</button>)}</div>
            <div className="bs-rejilla">
              {MENU.filter((m) => m.cat === cat).map((m) => (
                <motion.button key={m.id} type="button" whileTap={{ scale: 0.95 }} className={`bs-tecla ${agotadoEn(e, SUC, m.id) ? 'agotada' : ''}`} disabled={agotadoEn(e, SUC, m.id)} onClick={() => (m.cat === 'pan' ? agregar(m.id) : setOpciones(m.id))}>
                  <Vaso v={m.v} size={66} />
                  <b>{m.nombre}</b>
                  <span>{agotadoEn(e, SUC, m.id) ? 'Agotado' : esSocio ? <><em>{dinero(precioSocioDe(e, m.id))}</em><s>{dinero(precioDe(e, m.id))}</s></> : dinero(precioDe(e, m.id))}</span>
                </motion.button>
              ))}
            </div>
            <div className="bs-atajos">
              <button type="button" onClick={() => setLector(true)}><ScanLine size={18} /> <span>Leer pase<i> del socio</i></span></button>
              <button type="button" onClick={() => setMembresia({ modo: 'nueva' })}><UserPlus size={18} /> <span>Socio nuevo</span></button>
              <button type="button" onClick={() => setMembresia({ modo: 'renovar', codigo: socio?.codigo })}><RefreshCw size={18} /> <span>Renovar club</span></button>
            </div>
          </section>

          <aside className={`bs-ticket ${abierto ? 'abierto' : ''} ${!lineas.length && !aviso ? 'vacio' : ''}`}>
            <button type="button" className="bs-ticket-asa" onClick={() => setAbierto((v) => !v)} disabled={!lineas.length && !aviso} aria-expanded={abierto}>
              <span><b>{socio && !abierto ? socio.nombre : lineas.length || aviso ? 'Cuenta' : 'Toca un producto o lee un pase'}</b>{lineas.length > 0 && <em>{nBebidas} {nBebidas === 1 ? 'bebida' : 'bebidas'}</em>}</span>
              <ChevronUp size={20} />
            </button>
            <div className="bs-ticket-cuerpo"><div ref={cuenta}>
            <AnimatePresence>
              {aviso && (
                <motion.div className={`bs-socio ${aviso.tipo}`} initial={{ opacity: 0, y: -8, height: 0 }} animate={{ opacity: 1, y: 0, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                  <div className="bs-socio-fila">
                    {socio ? <TermoPlano color={socio.termo} size={34} /> : <Ban size={20} />}
                    <span>{aviso.texto}{aviso.detalle && <em>{aviso.detalle.replace('..', '.')}</em>}</span>
                    <button type="button" onClick={quitarSocio} aria-label="Quitar socio"><X size={15} /></button>
                  </div>
                  {socio && st?.ok && !enUso.includes(12) && !lineas.some((l) => l.gratis) && (
                    <button type="button" className="bs-socio-accion" onClick={darGratis}><Gift size={16} /> Servir su americano gratis en su termo</button>
                  )}
                  {listos.map((x) => {
                    const si = enUso.includes(x.n); const falta = si && !baja[x.n]; const espera = x.n === 12 && !si && !st?.ok;
                    return (
                      <div key={x.n} className={`bs-premio ${si ? 'si' : ''}`}>
                        <span><b>{x.n} sellos: {x.nombre}</b><em>{x.n === 20 ? 'Se lo entregas en la mano' : falta ? (x.n === 5 ? 'Agrega una bebida con shot extra o leche vegetal' : 'Agrega una bebida de Especiales') : si ? (x.n === 5 ? 'Ya se descontó de la cuenta' : 'Ya se descontó. Es su café de hoy') : x.n === 5 ? 'Vale por un shot extra o leche vegetal' : espera ? 'Otra mañana, en lugar de su americano' : 'Una de Especiales, en lugar de su americano'}</em></span>
                        <button type="button" disabled={espera} onClick={() => { if (x.n === 12 && !si) setLineas((l) => l.filter((y) => !y.gratis)); if (x.n === 20) { entregarPremio(socio.id, 20); avisar(`Pin de ${SELLOS.larryDelMes.mes} entregado a ${nombreCorto(socio.nombre)}`); } else setPremios((ps) => (si ? ps.filter((n) => n !== x.n) : [...ps, x.n])); }}>{x.n === 20 ? 'Entregar' : si ? 'Quitar' : 'Usar'}</button>
                      </div>
                    );
                  })}
                  {socio && !esSocio && (
                    <button type="button" className="bs-socio-accion" onClick={() => setMembresia({ modo: 'renovar', codigo: socio.codigo })}><RefreshCw size={16} /> Renovar su club por {dinero(e.club.precio)}</button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
            <div className="bs-lineas">
              {!lineas.length && <div className="bs-vacio"><ScanLine size={26} /><p>Toca productos, o lee el QR del pase del socio para cobrarle precio de socio.</p></div>}
              <AnimatePresence initial={false}>
                {lineas.map((l) => (
                  <motion.div key={l.k} layout initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24, height: 0 }} className={`bs-linea ${l.gratis ? 'gratis' : ''}`}>
                    <div><b>{l.cant > 1 ? `${l.cant} × ` : ''}{itemDe(l.id).nombre}</b><em>{[l.gratis && 'Café del club', textoMods(l.mods)].filter(Boolean).join('. ')}</em></div>
                    <span>{l.gratis ? 'Gratis' : dinero(precioLinea(e, l, esSocio))}</span>
                    <button type="button" onClick={() => setLineas((x) => x.filter((y) => y.k !== l.k))} aria-label="Quitar"><Trash2 size={15} /></button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
            <div className="bs-totales">
              {lineas.length > 0 && <label className="bs-cupon"><span>Cupón</span><input value={cupon} onChange={(ev) => setCupon(ev.target.value.toUpperCase().replace(/\W/g, '').slice(0, 12))} placeholder="Código" />{cupon.length > 2 && <em>{!promo ? 'No existe' : rebaja ? promo.nombre : 'No aplica aquí'}</em>}</label>}
              {premio > 0 && <p><span>Premio del club</span><b>−{dinero(premio)}</b></p>}
              {rebaja > 0 && <p><span>Con el cupón</span><b>−{dinero(rebaja)}</b></p>}
              <p className="total"><span>Total</span><motion.b key={total} initial={{ scale: 1.08 }} animate={{ scale: 1 }}>{dinero(total)}</motion.b></p>
              {ahorro > 0 && total > 0 && <p className="ahorro">Ya con precio de socio: se ahorra {dinero(ahorro)}</p>}
            </div>
            </div></div>
            <div className="bs-ticket-acciones">
              <button type="button" className="bs-boton suave" onClick={limpiar} disabled={!lineas.length && !socio && !aviso}>Limpiar</button>
              <button type="button" className="bs-boton grande" disabled={!lineas.length} onClick={() => setCobrando(true)}>{total === 0 && lineas.length ? 'Registrar café del club' : `Cobrar ${dinero(total)}`}</button>
            </div>
          </aside>
        </div>
      )}
      {vista === 'tickets' && <Tickets e={e} />}
      {vista === 'caja' && <CajaCorte e={e} alCorte={() => setCorte(true)} />}

      {opciones && <Opciones e={e} id={opciones} esSocio={esSocio} alCerrar={() => setOpciones(null)} alAgregar={(m) => { agregar(opciones, m); setOpciones(null); }} />}
      {lector && (
        <Ventana titulo="Lee el pase del socio" alCerrar={() => setLector(false)} ancho={460}>
          <LectorSocio e={e} alLeer={leerTermo} />
        </Ventana>
      )}
      {cobrando && <Cobro e={e} total={total} cupon={cupon} premios={enUso} lineas={lineas} socio={socio} alCerrar={() => setCobrando(false)} alTerminar={() => { setCobrando(false); limpiar(); }} />}
      {membresia && <Membresia e={e} inicial={membresia} alCerrar={() => setMembresia(null)} alListo={(s) => { setMembresia(null); if (s) leerTermo(s.codigo); }} />}
      {corte && <Corte e={e} alCerrar={() => setCorte(false)} />}
    </div>
  );
}

const comoVence = (e, s) => { const n = diasRestantes(e, s); return !activo(e, s) ? `Venció el ${fechaCorta(s.vence)}` : n < 1 ? 'Vence hoy' : n === 1 ? 'Le queda 1 día' : `Le quedan ${n} días`; };
function LectorSocio({ e, alLeer, renovar }) {
  const [codigo, setCodigo] = useState('');
  const suyo = (id) => e.socios.find((s) => s.id === id); const otros = e.socios.filter((s) => !s.cuenta && activo(e, s) && s.id !== 'andrea' && s.id !== 'diego');
  const ejemplos = (renovar ? [suyo('diego'), suyo('andrea'), ...otros.filter((s) => !s.auto).sort((a, b) => a.vence - b.vence).slice(0, 2)].filter(Boolean).sort((a, b) => a.vence - b.vence)
    : [suyo('andrea'), suyo('diego'), otros.find((s) => !s.hoy), otros.find((s) => s.hoy)]).filter(Boolean);
  return (
    <div className="bs-forma">
      <form className="bs-lector" onSubmit={(ev) => { ev.preventDefault(); if (codigo.trim()) alLeer(codigo); }}>
        <input value={codigo} onChange={(ev) => setCodigo(ev.target.value)} placeholder="Lee el QR del pase…" autoFocus />
        <button type="submit" className="bs-boton">Leer</button>
      </form>
      <div className="bs-pruebas compacto">
        <span>Pases de prueba</span>
        {ejemplos.map((s) => (
          <button key={s.id} type="button" onClick={() => alLeer(s.codigo)}>
            <span className="bs-qr-mini"><CodigoPase codigo={s.codigo} size={26} /></span>
            <div><b>{s.nombre}</b><em>{s.codigo}. {renovar ? comoVence(e, s) : estadoCafe(e, s).equipo}</em></div>
          </button>
        ))}
      </div>
    </div>
  );
}

function Opciones({ e, id, esSocio, alCerrar, alAgregar }) {
  const m = itemDe(id);
  const [mods, setMods] = useState({ tamano: 'chico', ...(m.leche ? { leche: 'entera' } : {}), extras: [] });
  return (
    <Ventana titulo={m.nombre} alCerrar={alCerrar} ancho={540}>
      <div className="bs-forma">
        <Grupo titulo="Tamaño" lista={MODS.tamano} valor={mods.tamano} alElegir={(v) => setMods((o) => ({ ...o, tamano: v }))} />
        {m.leche && <Grupo titulo="Leche" lista={MODS.leche} valor={mods.leche} alElegir={(v) => setMods((o) => ({ ...o, leche: v }))} />}
        <div className="bs-grupo">
          <span>Extras</span>
          <div>{MODS.extra.map((x) => <button key={x.id} type="button" className={mods.extras.includes(x.id) ? 'activo' : ''} onClick={() => setMods((o) => ({ ...o, extras: o.extras.includes(x.id) ? o.extras.filter((y) => y !== x.id) : [...o.extras, x.id] }))}>{x.nombre}<em>+{dinero(x.extra)}</em></button>)}</div>
        </div>
        <button type="button" className="bs-boton grande" onClick={() => alAgregar(mods)}>Agregar por {dinero(precioLinea(e, { id, mods, cant: 1 }, esSocio))}</button>
      </div>
    </Ventana>
  );
}
function Grupo({ titulo, lista, valor, alElegir }) {
  return (
    <div className="bs-grupo">
      <span>{titulo}</span>
      <div>{lista.map((x) => <button key={x.id} type="button" className={valor === x.id ? 'activo' : ''} onClick={() => alElegir(x.id)}>{x.nombre}{x.extra ? <em>+{dinero(x.extra)}</em> : null}</button>)}</div>
    </div>
  );
}

// Elegir forma de pago y efectivo recibido; devuelve { pago, recibido }.
function FormaPago({ total, alConfirmar, boton = 'Confirmar cobro' }) {
  const [pago, setPago] = useState('efectivo');
  const [recibido, setRecibido] = useState('');
  const r = parseFloat(recibido) || 0;
  const rapidos = [...new Set([total, Math.ceil(total / 50) * 50, Math.ceil(total / 100) * 100, 200, 500])].filter((x) => x >= total && x > 0).slice(0, 4);
  const listo = pago !== 'efectivo' || total === 0 || r >= total;
  return (
    <div className="bs-forma">
      {total > 0 && (
        <div className="bs-segmento">
          {PAGOS.map(([id, n, Icon]) => <button key={id} type="button" className={pago === id ? 'activo' : ''} onClick={() => setPago(id)}><Icon size={16} /> {n}</button>)}
        </div>
      )}
      {pago === 'efectivo' && total > 0 && (
        <>
          <label className="bs-campo">Recibido<input inputMode="decimal" value={recibido} onChange={(ev) => setRecibido(ev.target.value.replace(/[^\d.]/g, ''))} placeholder="0" autoFocus /></label>
          <div className="bs-rapidos">{rapidos.map((x) => <button key={x} type="button" className={r === x ? 'activo' : ''} onClick={() => setRecibido(String(x))}>{x === total ? 'Exacto' : dinero(x)}</button>)}</div>
          <div className={`bs-cambio ${r >= total ? 'ok' : ''}`}><span>{r > 0 && r < total ? 'Faltan' : 'Cambio'}</span><b>{dinero2(r > 0 ? Math.abs(r - total) : 0)}</b></div>
        </>
      )}
      {pago === 'tarjeta' && <p className="bs-nota">Cobra en la terminal y confirma cuando salga aprobada.</p>}
      {pago === 'transferencia' && <p className="bs-nota">Confirma cuando veas la transferencia en la app del banco.</p>}
      {total === 0 && <p className="bs-nota">No hay nada que cobrar: se registra el café del club y pasa a la barra.</p>}
      <button type="button" className="bs-boton grande" disabled={!listo} onClick={() => alConfirmar({ pago, recibido: pago === 'efectivo' ? (total === 0 ? 0 : r) : total })}>{boton}</button>
    </div>
  );
}

function Cobro({ e, total, cupon, premios, lineas, socio, alCerrar, alTerminar }) {
  const [ticket, setTicket] = useState(null);
  if (ticket) {
    return (
      <Ventana titulo={`Folio ${ticket.folio}, ${ticket.total ? 'cobrado' : 'registrado'}`} alCerrar={alTerminar} ancho={420}>
        <p className="bs-paso-barra"><Check size={16} strokeWidth={2.6} /> Ya pasó a la barra</p>
        <TicketImpreso e={e} tk={ticket} />
        <div className="bs-fila-botones">
          <button type="button" className="bs-boton suave" onClick={(ev) => imprimirTicket(ev)}><Printer size={16} /> Imprimir</button>
          <button type="button" className="bs-boton" onClick={alTerminar} autoFocus>Siguiente cliente</button>
        </div>
      </Ventana>
    );
  }
  return (
    <Ventana titulo={total ? `Cobrar ${dinero(total)}` : 'Café del club'} alCerrar={alCerrar} ancho={460}>
      <FormaPago total={total} boton={total ? 'Confirmar cobro' : 'Registrar y mandar a barra'} alConfirmar={({ pago, recibido }) => {
        const tk = cobrar({ suc: SUC, lineas: lineas.map(({ k, ...l }) => l), socio: socio?.id, pago, recibido, emp: e.turno.emp, cupon, premios });
        setTicket(tk);
      }} />
    </Ventana>
  );
}

const imprimirTicket = (ev) => imprimir(ev.currentTarget.closest('.bc-ventana').querySelector('.bs-impreso'), { rollo: true });
function TicketImpreso({ e, tk }) {
  const s = tk.socio ? e.socios.find((x) => x.id === tk.socio) : null;
  const deSocio = !!s && !tk.club;
  return (
    <div className="bs-impreso">
      <Wordmark alto={24} color="#151413" />
      <p>{sucursalDe(tk.suc).nombre}, Caja 1{empleadoDe(tk.emp) ? `. Atendió ${nombreCorto(empleadoDe(tk.emp).nombre)}` : ''}</p>
      <p>{new Date(tk.t).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' })}</p>
      <p>Folio {tk.folio}</p>
      <hr />
      {tk.club
        ? <p className="fila"><span>{tk.club === 'nueva' ? 'Alta al club + termo' : 'Renovación del club'} (30 días)</span><span>{dinero(tk.total)}</span></p>
        : tk.lineas.map((l, i) => (
          <div key={i}>
            <p className="fila"><span>{l.cant > 1 ? `${l.cant} ` : ''}{itemDe(l.id).nombre}{l.gratis ? ' (club)' : ''}</span><span>{dinero(precioLinea(e, l, deSocio && activo(e, s)))}</span></p>
            {textoMods(l.mods) && <p className="mods">  {textoMods(l.mods)}</p>}
          </div>
        ))}
      {tk.premio > 0 && <p className="fila"><span>Premio del club</span><span>−{dinero(tk.premio)}</span></p>}
      {tk.rebaja > 0 && <p className="fila"><span>Cupón {tk.cupon}</span><span>−{dinero(tk.rebaja)}</span></p>}
      <hr />
      <p className="fila total"><span>TOTAL</span><span>{dinero(tk.total)}</span></p>
      {tk.total > 0 && <p className="fila"><span>{PAGOS.find(([id]) => id === tk.pago)?.[1]}</span><span>{tk.pago === 'efectivo' ? dinero2(tk.recibido) : ''}</span></p>}
      {tk.pago === 'efectivo' && tk.recibido > tk.total && <p className="fila"><span>Cambio</span><span>{dinero2(tk.recibido - tk.total)}</span></p>}
      {s && <p className="club">Socio {s.codigo}, club hasta el {fechaCorta(s.vence)}{s.auto ? '. Se renueva solo' : ''}</p>}
      {tk.cancelado && <p className="cancelado">CANCELADO: {tk.cancelado.motivo}</p>}
      <p className="gracias">¡Gracias! Café gratis todas las mañanas. @{NEGOCIO.ig}</p>
    </div>
  );
}

function Membresia({ e, inicial, alCerrar, alListo }) {
  const [modo, setModo] = useState(inicial.modo);
  const [nombre, setNombre] = useState('');
  const [tel, setTel] = useState('');
  const [termo, setTermo] = useState('jarra-negro');
  const [codigo, setCodigo] = useState(inicial.codigo || '');
  const [paso, setPaso] = useState('datos');
  const [hecho, setHecho] = useState(null);
  const s = modo === 'renovar' ? socioPorCodigo(e, codigo) : null;

  const pagar = ({ pago, recibido }) => {
    const emp = e.turno.emp;
    if (modo === 'nueva') {
      const sesion = e.sesion;
      const nuevo = hacerseSocio({ nombre: nombre.trim(), tel, termo, suc: SUC });
      if (sesion) iniciarSesion(sesion); else cerrarSesion(); // la caja no le cambia la sesión a nadie
      ticketClub({ suc: SUC, socio: nuevo.id, tipo: 'nueva', pago, recibido, emp });
      setHecho(nuevo);
    } else {
      const antes = s.vence; const r = renovar(s.id, 'caja', SUC);
      ticketClub({ suc: SUC, socio: s.id, tipo: 'renovar', pago, recibido, emp, antes });
      setHecho(r);
    }
    setPaso('listo');
  };

  if (paso === 'listo' && hecho) {
    return (
      <Ventana titulo={modo === 'nueva' ? '¡Bienvenido al club!' : 'Club renovado'} alCerrar={() => alListo(hecho)} ancho={440}>
        <div className="bs-centro chico">
          <motion.div initial={{ rotate: -12, scale: 0.6, opacity: 0 }} animate={{ rotate: 0, scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 16 }}>
            <TermoPlano color={hecho.termo} size={96} />
          </motion.div>
          <h2>{hecho.nombre}</h2>
          <p>Pase <b>{hecho.codigo}</b>, club hasta el <b>{fechaCorta(hecho.vence)}</b>.</p>
          {modo === 'nueva' && <p className="bs-nota">Su pase con QR ya está en la app: que lo agregue a su Wallet. Con ese QR le sirven su café cada mañana.</p>}
          <button type="button" className="bs-boton grande" onClick={() => alListo(hecho)}>{modo === 'nueva' ? 'Entregar termo' : 'Listo'}</button>
        </div>
      </Ventana>
    );
  }
  if (paso === 'pago') {
    return (
      <Ventana titulo={`${modo === 'nueva' ? 'Alta al club' : 'Renovación'}: ${dinero(e.club.precio)}`} alCerrar={() => setPaso('datos')} ancho={460}>
        <p className="bs-nota arriba">{modo === 'nueva' ? `${nombre.trim()}, termo ${TERMOS.find((t) => t.id === termo).nombre.toLowerCase()}` : `${s.nombre}, ${s.codigo}`}. 30 días de club con su café diario.</p>
        <FormaPago total={e.club.precio} boton="Cobrar membresía" alConfirmar={pagar} />
      </Ventana>
    );
  }
  return (
    <Ventana titulo="Membresía del club" alCerrar={alCerrar} ancho={500}>
      <div className="bs-segmento">
        <button type="button" className={modo === 'nueva' ? 'activo' : ''} onClick={() => setModo('nueva')}><UserPlus size={16} /> Socio nuevo</button>
        <button type="button" className={modo === 'renovar' ? 'activo' : ''} onClick={() => setModo('renovar')}><RefreshCw size={16} /> Renovar</button>
      </div>
      {modo === 'nueva' ? (
        <div className="bs-forma">
          <div className="bs-alta">
            <TermoPlano color={termo} size={80} />
            <div className="bs-forma">
              <label className="bs-campo">Nombre del socio<input value={nombre} onChange={(ev) => setNombre(ev.target.value)} placeholder="Nombre y apellido" autoFocus /></label>
              <label className="bs-campo">WhatsApp<input value={tel} onChange={(ev) => setTel(ev.target.value.replace(/[^\d ]/g, ''))} placeholder="222 000 0000" inputMode="tel" /></label>
            </div>
          </div>
          <div className="bs-grupo"><span>Termo</span><div>{TERMOS.map((t) => <button key={t.id} type="button" className={termo === t.id ? 'activo' : ''} onClick={() => setTermo(t.id)}><i style={{ background: t.cuerpo }} className="bs-bolita" />{t.nombre}</button>)}</div></div>
          <button type="button" className="bs-boton grande" disabled={nombre.trim().length < 3} onClick={() => setPaso('pago')}>Cobrar {dinero(e.club.precio)}</button>
        </div>
      ) : (
        <div className="bs-forma">
          {!s && <LectorSocio e={e} renovar alLeer={(c) => setCodigo(c)} />}
          {codigo && !s && <p className="bs-error"><Ban size={16} /> {codigo} no es un pase del club.</p>}
          {s && (
            <div className="bs-renovar">
              <TermoPlano color={s.termo} size={44} />
              <div><b>{s.nombre}</b><em>{s.codigo}. {comoVence(e, s)}. {activo(e, s) ? `Se suman ${e.club.dias} más` : 'Vuelve a empezar hoy'}</em></div>
              <button type="button" className="bs-link" onClick={() => setCodigo('')}>Otro</button>
            </div>
          )}
          <button type="button" className="bs-boton grande" disabled={!s} onClick={() => setPaso('pago')}>Cobrar {dinero(e.club.precio)}</button>
        </div>
      )}
    </Ventana>
  );
}

// ── tickets de hoy (reimprimir / cancelar con PIN) ──────────────────────────
function Tickets({ e }) {
  const [cancelar, setCancelar] = useState(null);
  const [ver, setVer] = useState(null);
  const lista = e.tickets.filter((t) => t.suc === SUC && t.caja === 'caja1');
  const nombreTk = (t) => (t.club ? (t.club === 'nueva' ? 'Alta al club' : 'Renovación del club') : t.lineas.map((l) => `${l.cant > 1 ? `${l.cant} ` : ''}${itemDe(l.id).nombre}`).join(', '));
  return (
    <div className="bs-tabla-env">
      {!lista.length ? <div className="bs-vacio grande"><Printer size={28} /><p>Aún no hay tickets en esta caja hoy.</p></div> : (
        <table className="bs-tabla">
          <thead><tr><th>Folio</th><th>Hora</th><th>Venta</th><th>Pago</th><th className="num">Total</th><th /></tr></thead>
          <tbody>
            {lista.map((t) => {
              const s = t.socio ? e.socios.find((x) => x.id === t.socio) : null;
              return (
                <tr key={t.id} className={t.cancelado ? 'cancelado' : ''}>
                  <td><b>{t.folio}</b></td><td>{horaDe(t.t)}</td>
                  <td><span className="que">{nombreTk(t)}</span>{s ? <em className="bs-etq">Socio {nombreCorto(s.nombre)}</em> : null}</td>
                  <td className="cap">{t.total ? t.pago : '—'}</td><td className="num"><b>{dinero(t.total)}</b></td>
                  <td className="acciones">
                    <button type="button" onClick={() => setVer(t)} aria-label={`Ver folio ${t.folio}`} title="Ver o reimprimir"><Printer size={15} /></button>
                    {!t.cancelado ? <button type="button" className="peligro" onClick={() => setCancelar(t)} aria-label={`Cancelar folio ${t.folio}`} title="Cancelar"><Ban size={15} /></button> : <em>Cancelado</em>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      {ver && <Ventana titulo={`Folio ${ver.folio}`} alCerrar={() => setVer(null)} ancho={400}><TicketImpreso e={e} tk={ver} /><div className="bs-fila-botones"><button type="button" className="bs-boton" onClick={(ev) => imprimirTicket(ev)}><Printer size={16} /> Reimprimir</button></div></Ventana>}
      {cancelar && <PedirPin suc={SUC} propio={e.op.permisos[e.turno.emp]?.cancelar ? e.turno.emp : null} titulo={`Cancelar folio ${cancelar.folio}, ${dinero(cancelar.total)}`} alCerrar={() => setCancelar(null)} alAutorizar={(motivo, quien) => { cancelarTicket(cancelar.id, motivo, quien); setCancelar(null); avisar('Ticket cancelado. Quedó en la bitácora'); }} />}
    </div>
  );
}

// ── caja y corte ────────────────────────────────────────────────────────────
function CajaCorte({ e, alCorte }) {
  const c = e.cajas[SUC];
  const r = resumenCaja(e, SUC);
  const [mov, setMov] = useState(null);
  const [monto, setMonto] = useState('');
  const [motivo, setMotivo] = useState('');
  const cerrarMov = () => { setMov(null); setMonto(''); setMotivo(''); };
  return (
    <div className="bs-dos">
      <div className="bs-columna">
        <Pasos n={3} />
        <h2>Tu turno en Caja 1</h2>
        <p>Abriste a {lasDe(c.t)} con {dinero2(c.fondo)} de fondo.</p>
        <div className="bs-kpis">
          <div><span>Tickets</span><b>{r.tickets}</b></div>
          <div><span>Vendido</span><b>{dinero(r.total)}</b></div>
          <div><span>Con tarjeta</span><b>{dinero(r.por.tarjeta)}</b></div>
          <div><span>Cafés del club</span><b>{r.gratis}</b></div>
        </div>
        <p className="bs-nota">¿Cuánto efectivo debería haber? No se muestra: el corte es ciego. La diferencia la ven tu encargada y el dueño.</p>
        <div className="bs-fila-botones">
          <button type="button" className="bs-boton suave" onClick={() => setMov('entrada')}>+ Entrada de efectivo</button>
          <button type="button" className="bs-boton suave" onClick={() => setMov('salida')}>− Salida (hielo, proveedor…)</button>
        </div>
        <button type="button" className="bs-boton grande" onClick={alCorte}><LogOut size={18} /> Limpieza, corte y salida</button>
      </div>
      <div className="bs-movs">
        <h3>Movimientos de efectivo</h3>
        {!c.movs.length && <p className="bs-vacio">Sin entradas ni salidas en este turno.</p>}
        {c.movs.map((m) => <p key={m.id} className="fila"><span>{horaDe(m.t)}, {m.motivo}</span><b className={m.tipo}>{m.tipo === 'salida' ? '−' : '+'}{dinero2(m.monto)}</b></p>)}
      </div>
      {mov && (
        <Ventana titulo={mov === 'entrada' ? 'Entrada de efectivo' : 'Salida de efectivo'} alCerrar={cerrarMov} ancho={400}>
          <div className="bs-forma">
            <label className="bs-campo">Monto<input inputMode="decimal" value={monto} onChange={(ev) => setMonto(ev.target.value.replace(/[^\d.]/g, ''))} placeholder="$0" autoFocus /></label>
            <label className="bs-campo">Motivo<input value={motivo} onChange={(ev) => setMotivo(ev.target.value)} placeholder={mov === 'salida' ? 'Ej. bolsa de hielo' : 'Ej. cambio de la otra caja'} /></label>
            <button type="button" className="bs-boton grande" disabled={!(parseFloat(monto) > 0) || motivo.trim().length < 3} onClick={() => { movimientoCaja(SUC, mov, parseFloat(monto), motivo.trim(), e.turno.emp); cerrarMov(); avisar('Movimiento registrado'); }}>Registrar</button>
          </div>
        </Ventana>
      )}
    </div>
  );
}

function Corte({ e, alCerrar }) {
  const [cuenta, setCuenta] = useState({});
  const total = sumaCuenta(cuenta);
  const emp = e.turno?.emp; const tipo = momentoSalida(e, SUC, emp);
  if (!emp) return null;
  if (!e.turno.limpio) {
    return (
      <Ventana titulo={LISTAS[tipo].nombre} alCerrar={alCerrar} ancho={900} className="be-ventana">
        <p className="be-antes">Primero la limpieza, luego el corte y tu salida.</p>
        <Lista e={e} suc={SUC} tipo={tipo} emp={emp} boton="Firmar y hacer mi corte" />
      </Ventana>
    );
  }
  return (
    <Ventana titulo="Corte de caja" alCerrar={alCerrar} ancho={1040}>
      <div className="bs-dos compacto">
        <div className="bs-columna">
          <p>Cuenta todo el efectivo del cajón, con el fondo incluido. No te decimos cuánto debería haber.</p>
          <div className="bs-suma"><span>Contaste</span><b>{dinero2(total)}</b></div>
          <p className="bs-nota">Ya firmaste la limpieza. Al cerrar también se registra tu salida.</p>
          <button type="button" className="bs-boton grande" disabled={total === 0} onClick={() => { hacerCorte(SUC, total); alCerrar(); }}>{total === 0 ? 'Cuenta el efectivo para cerrar' : 'Cerrar caja y registrar salida'}</button>
        </div>
        <Contador cuenta={cuenta} setCuenta={setCuenta} />
      </div>
    </Ventana>
  );
}

function TurnoCerrado({ e }) {
  const p = empleadoDe(e.turno.emp);
  const r = e.turno.resumen || { tickets: 0, total: 0 };
  const a = asistenciaHoy(e, p.id);
  return (
    <div className="bs-centro">
      <Pasos n={5} />
      <motion.div className="bs-larry-echado" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 160, damping: 16 }}><LarryP id="caja-cerrado" pose="duerme" /></motion.div>
      <h1>Turno cerrado</h1>
      <p>{p.nombre}: {r.tickets} {r.tickets === 1 ? 'ticket' : 'tickets'}, {dinero(r.total)} vendidos. Tu salida quedó a las {a?.salida ? horaDe(a.salida) : '—'}</p>
      <p className="bs-nota">Si el corte no cuadró, al dueño le llega un aviso al momento.</p>
      <button type="button" className="bs-boton grande" onClick={() => salirTurno()}>Checar la entrada del siguiente turno</button>
    </div>
  );
}
