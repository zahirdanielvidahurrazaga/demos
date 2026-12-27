import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Clock, Coffee, Minus, Plus, Receipt, ShoppingBag, Trash2, Trophy } from 'lucide-react';
import {
  MODS, SELLOS,
  activo, agregarCarrito, ahoraDe, cantidadCarrito, diasRestantes, dinero, enLista, estadoCafe, fechaCorta, filaDe, horaDe, lasDe, inicioDia, invitarAmigo, itemDe, marcarAvisosLeidos, marcarWallet, nombreCorto,
  pagosDe, pedirDesdeApp, periodoDe, precioDe, precioLinea, premiosListos, renovar, sellosDe, sucursalDe, termoDe, textoMods, usarGratis, yo,
} from './datos';
import { CodigoPase, Isotipo, TermoPlano, Vaso, Wordmark } from './marca';
import { BotonPagar, DICE_PEDIDO, Deslizable, Pantalla, Recipiente, TarjetaPrueba, vibra } from './AppPiezas';
import { Opinar } from './Pasaporte';
import LarryP from './LarryP';

// Lo que se abre encima de las pestañas: producto, pedido, pase, historial, pagos, avisos y hojas.
const EnQue = ({ l, socio }) => <span className="bca-producto-vaso"><Recipiente l={l} socio={socio} size={38} /></span>;
const comoViene = (m) => textoMods(m).replace('En su', 'En tu') || 'Como viene';

export function ProductoHoja({ e, socio, id, nav }) {
  const m = itemDe(id);
  const [mods, setMods] = useState({ tamano: 'chico', leche: 'entera', extras: [] }); const [cant, setCant] = useState(1);
  const pon = (k, v) => { vibra(4); setMods((o) => ({ ...o, [k]: v })); };
  const extra = (x) => pon('extras', mods.extras.includes(x) ? mods.extras.filter((y) => y !== x) : [...mods.extras, x]);
  const linea = { id, mods, cant }; const socioVa = activo(e, socio); const ahorra = precioLinea(e, linea, false) - precioLinea(e, linea, socioVa);
  return (
    <div className="bca-ficha">
      <div className="bca-ficha-vaso"><motion.div initial={{ y: 40, rotate: -6 }} animate={{ y: 0, rotate: 0, scale: mods.tamano === 'grande' ? 1.16 : 1 }} transition={{ type: 'spring', stiffness: 180, damping: 14 }}><Vaso v={m.v} size={104} /></motion.div></div>
      <h2>{m.nombre}</h2><p>{m.texto}</p>
      <Opciones titulo="Tamaño" lista={MODS.tamano} si={(x) => mods.tamano === x} alElegir={(v) => pon('tamano', v)} />
      {m.leche && <Opciones titulo="Leche" lista={MODS.leche} si={(x) => mods.leche === x} alElegir={(v) => pon('leche', v)} />}
      <Opciones titulo="Extras" lista={MODS.extra} si={(x) => mods.extras.includes(x)} alElegir={extra} />
      <div className="bca-ficha-pie">
        {ahorra > 0 && <p>Ahorras {dinero(ahorra)} por ser socio</p>}
        <Cantidad n={cant} alCambiar={(n) => setCant(Math.max(1, n))} />
        <button type="button" className="bca-boton" onClick={() => { vibra(12); agregarCarrito(linea); nav.setHoja(null); }}>Agregar por {dinero(precioLinea(e, linea, socioVa))}</button>
      </div>
    </div>
  );
}
function Opciones({ titulo, lista, si, alElegir }) {
  return <div className="bca-opciones"><h3>{titulo}</h3><div>{lista.map((x) => <button key={x.id} type="button" className={si(x.id) ? 'activo' : ''} aria-pressed={si(x.id)} onClick={() => alElegir(x.id)}>{x.nombre}{x.extra ? <em>+{dinero(x.extra)}</em> : null}</button>)}</div></div>;
}
function Cantidad({ n, alCambiar, quita }) {
  return (
    <div className="bca-cantidad">
      <button type="button" onClick={() => { vibra(4); alCambiar(n - 1); }} aria-label={quita && n === 1 ? 'Quitar' : 'Menos'}>{quita && n === 1 ? <Trash2 size={16} /> : <Minus size={17} />}</button>
      <b>{n}</b><button type="button" onClick={() => { vibra(4); alCambiar(n + 1); }} aria-label="Más"><Plus size={17} /></button>
    </div>
  );
}

// ── tu pedido ───────────────────────────────────────────────────────────────
export function Carrito({ e, socio, nav }) {
  const [cuando, setCuando] = useState('ya'); const [nota, setNota] = useState('');
  const f = filaDe(e, nav.suc); const vigente = activo(e, socio); const ahora = ahoraDe(e);
  const suma = (comoSocio) => e.carrito.reduce((n, l) => n + precioLinea(e, l, comoSocio), 0);
  const total = suma(vigente); const ahorra = suma(false) - total + e.carrito.reduce((n, l) => n + (l.gratis ? precioDe(e, l.id) : 0), 0);
  const horas = [{ id: 'ya', min: f.minutos + 3, texto: 'Lo antes posible' }, ...[15, 30, 45, 60].filter((m) => m > f.minutos + 5).slice(0, 2).map((m) => ({ id: String(m), min: m, texto: `En ${m} min` }))];
  const elegida = horas.find((x) => x.id === cuando) || horas[0]; // la fila cambia y una hora puede dejar de alcanzar
  const suyo = !e.carrito.some((l) => l.gratis) && estadoCafe(e, socio).ok && e.carrito.find((l) => l.id === 'americano' && ['Como viene', 'En tu termo'].includes(comoViene(l.mods))); // está por pagar el que hoy es gratis
  const pedir = () => {
    const r = pedirDesdeApp({ suc: nav.suc, recoger: ahora + elegida.min * 60000, nota: nota.trim() || undefined });
    if (r) nav.cambiar('seguimiento', { id: r.pedido.id, nuevas: r.nuevas });
  };
  if (!e.carrito.length) {
    return (
      <Pantalla nav={nav} titulo="Tu pedido" atras>
        <div className="bca-vacio"><LarryP id="carrito-vacio" pose="duerme" /><b>Aún no agregas nada</b><p>Larry se durmió esperando.</p><button type="button" className="bca-boton" onClick={() => nav.irTab('pedir')}>Ver el menú</button></div>
      </Pantalla>
    );
  }
  return (
    <Pantalla nav={nav} titulo="Tu pedido" atras className="sola" pie={<BotonPagar total={total} texto={total ? 'Pagar' : 'Pedir'} alPagar={pedir} />}>
      <div className="bca-lista">
        <AnimatePresence initial={false}>
          {e.carrito.map((l) => (
            <Deslizable key={l.key} alQuitar={() => cantidadCarrito(l.key, 0)}>
              <div className="bca-linea">
                <EnQue l={l} socio={socio} />
                <span><b>{itemDe(l.id).nombre}</b><em>{comoViene(l.mods)}</em><strong>{l.gratis ? 'Gratis' : dinero(precioLinea(e, l, vigente))}</strong></span>
                {l.gratis ? <button type="button" className="bca-quitar" onClick={() => { vibra(4); cantidadCarrito(l.key, 0); }} aria-label="Quitar"><Trash2 size={16} /></button> : <Cantidad n={l.cant || 1} quita alCambiar={(n) => cantidadCarrito(l.key, n)} />}
              </div>
            </Deslizable>
          ))}
        </AnimatePresence>
        <button type="button" className="bca-mas-cosas" onClick={() => nav.irTab('pedir')}><Plus size={18} /> Agregar algo más</button>
      </div>
      {suyo && <button type="button" className="bca-gratis" onClick={() => { vibra(10); usarGratis(suyo.key); }}><TermoPlano color={socio.termo} size={34} /><span><b>Hoy te sale gratis</b><em>Tráete tu termo y no lo pagas</em></span><i className="texto">Usarlo</i></button>}
      <section className="bca-seccion">
        <h2>Recoger en {sucursalDe(nav.suc).nombre}</h2>
        <div className="bca-horas">{horas.map((o) => <button key={o.id} type="button" className={elegida.id === o.id ? 'activo' : ''} aria-pressed={elegida.id === o.id} onClick={() => { vibra(4); setCuando(o.id); }}><b>{horaDe(ahora + o.min * 60000).replace(/\s?[ap]\.?\s?m\.?/i, '')}</b><em>{o.texto}</em></button>)}</div>
        <label className="bca-nota"><input value={nota} onChange={(ev) => setNota(ev.target.value.slice(0, 80))} placeholder="Nota para la barra (si quieres)" /></label>
      </section>
      {total > 0 && <section className="bca-seccion"><h2>Pago</h2><TarjetaPrueba /></section>}
      <div className="bca-total"><span>Total</span><b>{dinero(total)}</b>{ahorra > 0 && <em>Ahorras {dinero(ahorra)} por ser socio</em>}</div>
    </Pantalla>
  );
}

export function Seguimiento({ e, nav, id, nuevas = [] }) {
  const p = e.pedidos.find((x) => x.id === id); const estado = p?.estado || 'entregado'; const ya = estado === 'listo' || estado === 'entregado';
  const pasos = ['Recibido', 'Preparando', '¡Listo!']; const i = estado === 'nuevo' ? 0 : estado === 'preparando' ? 1 : 2;
  return (
    <Pantalla nav={nav} titulo={p ? `Pedido ${p.folio}` : 'Tu pedido'} atras chico fondo={ya ? '#EDB23B' : undefined} className={`bca-seguir ${ya ? 'ya' : ''}`}>
      <motion.div key={ya ? 'ya' : 'va'} className="bca-seg-arte" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 220, damping: 14 }}>
        {ya ? <LarryP id="seg" pose="brinca" /> : <div className={`bca-seg-vaso ${estado}`}><Recipiente l={p.items?.[0]} socio={yo(e)} size={104} /><i /><i /><i /></div>}
      </motion.div>
      <h1>{estado === 'entregado' ? '¡Que lo disfrutes!' : estado === 'nuevo' ? 'Recibimos tu pedido' : DICE_PEDIDO[estado]}</h1>
      <p className="bca-bajada">{!p || estado === 'entregado' ? 'Ya te lo entregaron.' : estado === 'listo' ? `Pasa a la barra de ${sucursalDe(p.suc).nombre} y di tu nombre.` : `Para ${lasDe(p.recoger || p.t)} en ${sucursalDe(p.suc).nombre}.`}</p>
      <ol className="bca-pasos">{pasos.map((t, k) => <li key={t} className={k < i || ya ? 'si' : k === i ? 'va' : ''}><i>{k < i || ya ? <Check size={15} strokeWidth={3} /> : k + 1}</i>{t}</li>)}<motion.b animate={{ scaleX: i / 2 }} transition={{ duration: 0.6 }} /></ol>
      {nuevas.length > 0 && <motion.div className="bca-desbloqueo" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6 }}><Vaso v={itemDe(p?.items?.find((x) => nuevas.includes(x.nombre))?.id || 'latte').v} size={40} /><span><b>{nuevas.length === 1 ? 'Bebida desbloqueada' : `${nuevas.length} bebidas desbloqueadas`}</b><em>{nuevas.join(', ')}</em></span></motion.div>}
      {estado === 'entregado' && <Opinar socio={yo(e)} suc={p?.suc || nav.suc} />}
      {p && <div className="bca-lista">{p.items.map((it, k) => <div key={k} className="bca-linea"><EnQue l={it} socio={yo(e)} /><span><b>{it.cant > 1 ? `${it.cant} × ` : ''}{it.nombre}</b><em>{comoViene(it.mods)}</em></span></div>)}</div>}
      {!ya && <p className="bca-nota-demo">En la demo la barra avanza sola. Si abres Barra en otra pestaña, lo mueves tú.</p>}
    </Pantalla>
  );
}

// ── pase (lo lee el lector de la barra y el de la caja) ─────────────────────
export function Pase({ e, socio, nav }) {
  const st = estadoCafe(e, socio); const t = termoDe(socio.termo); const listos = premiosListos(socio); const uno = listos.length === 1; const vigente = activo(e, socio); const tinta = t.claro ? '#151413' : '#F7F2E8';
  return (
    <Pantalla nav={nav} titulo="Tu pase" atras chico>
      <div className="bca-pase">
        <div className="bca-pase-larry"><LarryP id="pase" pose="asoma" ojos={st.ok ? 'abiertos' : 'medio'} /></div>
        <div className="bca-pase-tarjeta" style={{ background: t.cuerpo, color: tinta }}>
          <div><Wordmark alto={20} color={tinta} /><em>Socio</em></div>
          <span className="bca-pase-codigo"><CodigoPase codigo={socio.codigo} size={184} /></span>
          <div><span><em>Nombre</em><b>{socio.nombre}</b></span><span><em>Pase</em><b>{socio.codigo}</b></span></div>
        </div>
        <p className={`bca-pase-estado ${st.ok ? 'ok' : ''}`}><i>{st.ok ? <Check size={18} strokeWidth={3} /> : <Clock size={18} />}</i><span><b>{st.ok ? 'Tu café de hoy te espera' : st.va ? (st.va === 'listo' ? 'Tu café ya está listo' : 'Ya pediste el de hoy') : st.usado ? 'Ya tomaste el de hoy' : st.corto}</b>{st.ok ? 'Acerca este código al lector de la barra y te lo sirven en tu termo.' : st.tuyo || st.motivo}</span></p>
        {listos.length > 0 && <p className="bca-pase-estado premio"><i><Trophy size={18} /></i><span><b>{uno ? `Tienes un premio ${vigente ? 'listo' : 'guardado'}` : `Tienes ${listos.length} premios ${vigente ? 'listos' : 'guardados'}`}</b>{enLista(listos.map((x) => x.nombre))}. {vigente ? `${uno ? 'Pídelo' : 'Pídelos'} en caja con este mismo código.` : `Renueva y ${uno ? 'pídelo' : 'pídelos'} en caja.`}</span></p>}
        {vigente ? <button type="button" className="bca-wallet" onClick={() => nav.setHoja({ id: 'wallet' })}><i />{socio.wallet ? 'Ya está en tu Wallet' : 'Agregar a Apple Wallet'}</button>
          : <button type="button" className="bca-boton" onClick={() => nav.setHoja({ id: 'renovar' })}>Renovar por {dinero(e.club.precio)}</button>}
        <p className="bca-nota-demo">{vigente ? 'En caja, el mismo código te da precio de socio.' : 'También puedes renovar en caja con este código.'}</p>
      </div>
    </Pantalla>
  );
}

// ── historial, pagos y avisos ───────────────────────────────────────────────
const DIA = 86400000;
const semanaDeFecha = (t, hoy) => {
  const lunes = new Date(hoy); lunes.setHours(0, 0, 0, 0); lunes.setDate(lunes.getDate() - ((lunes.getDay() + 6) % 7));
  if (t >= lunes.getTime()) return 'Esta semana';
  if (t >= lunes.getTime() - 7 * DIA) return 'La semana pasada';
  const m = new Date(t).toLocaleDateString('es-MX', { month: 'long' }); return m[0].toUpperCase() + m.slice(1);
};
const diaYHora = (t, hoy) => {
  const d = new Date(t); const dif = Math.round((new Date(hoy).setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / DIA);
  const dia = dif === 0 ? 'Hoy' : dif === 1 ? 'Ayer' : d.toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric' }).replace(/[.,]/g, '');
  return `${dia[0].toUpperCase()}${dia.slice(1)}, ${horaDe(t)}`;
};
export function Historial({ e, socio, nav }) {
  const hoy = ahoraDe(e); const lista = e.historial.filter((h) => h.socio === socio.id).sort((a, b) => b.t - a.t).slice(0, 60); const grupos = [];
  lista.forEach((h) => { const s = semanaDeFecha(h.t, hoy); const g = grupos.find((x) => x.s === s); if (g) g.xs.push(h); else grupos.push({ s, xs: [h] }); });
  const mes = lista.filter((h) => h.t >= inicioDia(-29)); const compras = mes.filter((h) => h.tipo === 'compra');
  if (!lista.length) return <Pantalla nav={nav} titulo="Historial" atras><div className="bca-vacio"><LarryP id="historial-vacio" pose="duerme" /><b>Aquí salen tus cafés</b><p>El primero te espera en {sucursalDe(socio.suc).nombre}.</p><button type="button" className="bca-boton" onClick={() => nav.push('pase')}>Mostrar mi pase</button></div></Pantalla>;
  return (
    <Pantalla nav={nav} titulo="Historial" atras>
      <p className="bca-bajada">En los últimos 30 días.</p>
      <div className="bca-cifras"><p><b>{mes.filter((h) => h.tipo === 'gratis').length}</b><span>Cafés gratis</span></p><p><b>{dinero(compras.reduce((n, h) => n + h.total, 0))}</b><span>En {compras.length} {compras.length === 1 ? 'compra' : 'compras'}</span></p></div>
      {grupos.map((g) => (
        <section key={g.s} className="bca-seccion"><h2>{g.s}</h2>
          <div className="bca-lista">{g.xs.map((h) => (
            <div key={h.id} className="bca-renglon dato"><i className={h.tipo}>{h.tipo === 'gratis' ? <Coffee size={18} /> : h.tipo === 'club' ? <Receipt size={18} /> : <ShoppingBag size={18} />}</i><span><b>{h.texto}</b><em>{diaYHora(h.t, hoy)}, {sucursalDe(h.suc).nombre}</em></span><strong className={h.total ? '' : 'gratis'}>{h.total ? dinero(h.total) : 'Gratis'}</strong></div>
          ))}</div>
        </section>
      ))}
    </Pantalla>
  );
}

export function Pagos({ e, socio, nav }) {
  const vigente = activo(e, socio); const { inicio } = periodoDe(e, socio);
  return (
    <Pantalla nav={nav} titulo="Pagos del club" atras>
      <div className={`bca-cobro ${vigente ? '' : 'vencida'}`}>
        <span><em>{!vigente ? 'Tu club venció el' : socio.auto ? 'Próximo cobro' : 'Tu club vence el'}</em><b>{fechaCorta(socio.vence)}</b></span>
        {vigente && socio.auto ? <span><em>•••• 4242</em><b>{dinero(e.club.precio)}</b></span> : diasRestantes(e, socio) > e.club.dias ? <span><em>El que sigue</em><b>Ya está pagado</b></span> : <button type="button" className="bca-boton chico" onClick={() => nav.setHoja({ id: 'renovar' })}>Renovar</button>}
      </div>
      <section className="bca-seccion"><h2>Lo que ya pagaste</h2>
        <div className="bca-lista">{pagosDe(e, socio).map((p) => (
          <div key={p.t} className="bca-renglon dato"><i className={vigente && p.t >= inicio ? 'club' : ''}><Receipt size={18} /></i><span><b>{fechaCorta(p.t)} al {fechaCorta(p.hasta)}</b><em>{p.forma}{!vigente || p.t < inicio ? '' : p.t > inicio ? '. El que sigue' : '. Periodo actual'}</em></span><strong>{dinero(p.total)}</strong></div>
        ))}</div>
        <p className="bca-nota-demo">Eres del club desde el {fechaCorta(socio.alta)}. Cada pago cubre {e.club.dias} días.</p>
      </section>
    </Pantalla>
  );
}

export function AvisosPantalla({ e, socio, nav }) {
  const [sinLeer] = useState(() => new Set(e.avisos.filter((a) => !a.leido).map((a) => a.id))); // los que estaban sin leer al entrar
  useEffect(() => { marcarAvisosLeidos(); }, []);
  const lista = e.avisos.filter((a) => a.para === socio.id);
  const ICONO = { listo: Check, reto: Trophy, pin: Trophy, club: Receipt };
  return (
    <Pantalla nav={nav} titulo="Avisos" atras>
      {!lista.length && <div className="bca-vacio"><LarryP id="avisos-vacio" pose="duerme" /><b>Nada nuevo</b><p>Aquí te avisamos cuando tu pedido esté listo, cuando desbloquees una bebida o cuando tu club esté por vencer.</p></div>}
      {lista.length > 0 && <div className="bca-lista">{lista.map((a) => { const I = ICONO[a.tipo] || Coffee; return <div key={a.id} className="bca-renglon dato aviso"><i className={a.tipo}><I size={18} /></i><span><b>{a.texto}</b><em>{diaYHora(a.t, ahoraDe(e))}</em></span>{sinLeer.has(a.id) && <u aria-label="Nuevo" />}</div>; })}</div>}
    </Pantalla>
  );
}

// ── hojas ───────────────────────────────────────────────────────────────────
export function RenovarHoja({ e, socio, nav }) {
  return (
    <div className="bca-ficha">
      <Isotipo size={58} color="#151413" fondo="#EDB23B" grosor={11} />
      <h2>Renovar tu club</h2><p>{e.club.dias} días más con tu café gratis cada mañana y precio de socio.</p>
      <TarjetaPrueba />
      <BotonPagar total={e.club.precio} alPagar={() => { renovar(socio.id); nav.setHoja(null); }} />
    </div>
  );
}

export function InvitarHoja({ socio, nav }) {
  const [nombre, setNombre] = useState(''); const [codigo, setCodigo] = useState('');
  const texto = `¡${nombre || 'Hola'}! Te invito un café en Barista Coffee Club ☕🦙 Enseña este código en cualquier sucursal: ${codigo}. Si te unes al club, el café es diario.`;
  return (
    <div className="bca-ficha">
      <div className="bca-ficha-larry"><LarryP id="invitar-hoja" /></div>
      <h2>{codigo ? `Café para ${nombreCorto(nombre)}` : 'Invita un café'}</h2>
      {!codigo ? <>
        <p>Le mandas un código para un café gratis. Si se une al club, el tuyo dura una semana más.</p>
        <form className="bca-forma" onSubmit={(ev) => { ev.preventDefault(); if (nombre.trim()) { vibra(12); setCodigo(invitarAmigo(nombre.trim())); } }}>
          <input value={nombre} onChange={(ev) => setNombre(ev.target.value.slice(0, 20))} placeholder="¿A quién?" autoComplete="off" />
          <button type="submit" className="bca-boton" disabled={!nombre.trim()}>Crear invitación</button>
        </form>
      </> : <>
        <p>Vale por un café en cualquiera de las barras.</p>
        <motion.div className="bca-codigo" initial={{ scale: 0.8, rotate: -4 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 13 }}>{codigo}</motion.div>
        <a className="bca-boton" href={`https://wa.me/?text=${encodeURIComponent(texto)}`} target="_blank" rel="noreferrer">Mandar por WhatsApp</a>
        <button type="button" className="bca-boton claro" onClick={() => nav.setHoja(null)}>Listo, {nombreCorto(socio.nombre)}</button>
      </>}
    </div>
  );
}

// pase para Wallet: en la app nativa se agrega a Apple/Google Wallet de verdad
export function WalletHoja({ socio }) {
  const [estado, setEstado] = useState(socio.wallet ? 'listo' : ''); const reloj = useRef(0);
  useEffect(() => () => clearTimeout(reloj.current), []);
  const agregar = () => { setEstado('cargando'); vibra(10); reloj.current = setTimeout(() => { marcarWallet(socio.id); setEstado('listo'); vibra([10, 40, 10]); }, 1100); };
  return (
    <div className="bca-ficha">
      <motion.div className="bca-wpase" initial={{ y: 40, rotate: -3 }} animate={{ y: 0, rotate: 0 }} transition={{ type: 'spring', stiffness: 170, damping: 15 }}>
        <div className="bca-wpase-cab"><Isotipo size={30} color="#151413" fondo="#F2EDE2" grosor={11} /><b>Barista Coffee Club</b><em>Socio</em></div>
        <div className="bca-wpase-medio"><span><em>Nombre</em><b>{socio.nombre}</b></span><div><LarryP id="wallet" pose="asoma" /></div></div>
        <div className="bca-wpase-fila"><span><em>Pase</em><b>{socio.codigo}</b></span><span><em>{socio.auto ? 'Se renueva' : 'Vence'}</em><b>{fechaCorta(socio.vence)}</b></span><span><em>Sellos</em><b>{sellosDe(socio)}/{SELLOS.meta}</b></span></div>
        <div className="bca-wpase-codigo"><CodigoPase codigo={socio.codigo} size={112} /></div>
      </motion.div>
      <p>{estado === 'listo' ? 'Listo. Se actualiza solo cuando renuevas o juntas sellos.' : 'Tu pase en la Wallet del teléfono, a la mano sin abrir la app.'}</p>
      <button type="button" className={`bca-boton apple ${estado}`} disabled={!!estado} onClick={agregar}>{estado === 'cargando' ? <span className="bca-girando" /> : estado === 'listo' ? <><Check size={20} strokeWidth={3} /> En tu Wallet</> : <><i className="bca-wallet-ico" /> Agregar a Apple Wallet</>}</button>
      <p className="bca-nota-demo">En la demo es una vista previa; en la app de iPhone y Android se agrega de verdad.</p>
    </div>
  );
}
