import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, Check, ChevronDown, ChevronRight, Clock, Gift, Lock, LogOut, Plus, Receipt, ShoppingBag } from 'lucide-react';
import {
  CATEGORIAS, ESPECIALES_MES, MENU, SELLOS, SUCURSALES,
  activo, agregarCarrito, cerrarSesion, diasRestantes, dinero, estadoCafe, fechaCorta, filaDe, lasDe, horaDecimal, itemDe, misPedidos, nombreCorto, periodoDe, ponerCobroAuto,
  precioDe, precioLinea, precioSocioDe, premiosDe, premiosListos, retosDe, sellosDe, semanaDe, sucursalDe,
} from './datos';
import { Isotipo, TermoPlano, Vaso } from './marca';
import { agotadoEn } from './operacion';
import { DICE_PEDIDO, Interruptor, PASOS_PEDIDO, Pantalla, Recipiente, resorte, vibra } from './AppPiezas';
import { TarjetaPasaporte } from './Pasaporte';
import LarryP from './LarryP';
import Pin from './Pines';

// Las cuatro pestañas de la app: Inicio · Pedir · Club · Yo.
const saludo = (h) => (h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches');
const colorFila = (f) => (f.n > 5 ? 'pico' : f.n > 2 ? 'medio' : '');

function Anillo({ p, children }) {
  return (
    <span className="bca-anillo">
      <svg viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="24.5" />{p > 0 && <motion.circle className="va" cx="28" cy="28" r="24.5" pathLength="1" strokeDasharray="1 1" initial={{ strokeDashoffset: 1 }} animate={{ strokeDashoffset: 1 - Math.min(1, p) }} transition={{ duration: 0.9, ease: 'easeOut', delay: 0.15 }} />}</svg>
      <b>{children}</b>
    </span>
  );
}

// ── inicio ──────────────────────────────────────────────────────────────────
export function Inicio({ e, socio, nav }) {
  const st = estadoCafe(e, socio); const vigente = activo(e, socio); const dias = diasRestantes(e, socio);
  const pedido = misPedidos(e, socio).findLast((p) => p.estado !== 'entregado');
  const sinLeer = e.avisos.filter((a) => a.para === socio.id && !a.leido).length;
  const racha = retosDe(e, socio).find((r) => r.id === 'racha');
  return (
    <Pantalla nav={nav} antes={`${saludo(horaDecimal(e))},`} titulo={nombreCorto(socio.nombre)} corto="Inicio" recuerda="inicio" jalar derecha={
      <button type="button" className="bca-campana" onClick={() => nav.push('avisos')} aria-label={sinLeer ? `Avisos, ${sinLeer} sin leer` : 'Avisos'}><Bell size={22} />{sinLeer > 0 && <i>{sinLeer}</i>}</button>
    }>
      {pedido && <TarjetaPedido socio={socio} p={pedido} onClick={() => nav.push('seguimiento', { id: pedido.id })} />}

      <motion.button type="button" whileTap={{ scale: 0.98 }} className={`bca-cafe ${st.ok ? 'ok' : st.usado ? 'usado' : 'no'}`} onClick={() => (vigente ? nav.push('pase') : nav.setHoja({ id: 'renovar' }))}>
        <span className="bca-cafe-texto">
          <em>{vigente ? 'Tu café de hoy' : 'Tu club'}</em>
          <b>{st.ok ? 'Te está esperando' : st.va ? (st.va === 'listo' ? '¡Ya está listo!' : 'Ya lo pediste') : st.usado ? '¡Ya lo tomaste!' : !vigente ? 'Se venció' : st.tarde ? `Vuelve ${st.cuando}` : 'Todavía es temprano'}</b>
          <span>{st.tuyo || (vigente ? st.corto : `Venció el ${fechaCorta(socio.vence)}. Renueva y vuelve tu café.`)}</span>
          <i>{vigente ? (st.ok ? 'Mostrar mi pase' : 'Ver mi pase') : `Renovar por ${dinero(e.club.precio)}`}<ChevronRight size={17} /></i>
        </span>
        <motion.span className="bca-cafe-larry" initial={{ y: 40 }} animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 160, damping: 14, delay: 0.15 }}>
          <LarryP id="inicio-cafe" pose="asoma" ojos={st.ok || st.va ? 'abiertos' : st.usado ? 'medio' : 'dormido'} inclina={st.ok ? -8 : 4} />
        </motion.span>
      </motion.button>

      <div className="bca-par">
        <motion.button type="button" whileTap={{ scale: 0.97 }} onClick={() => nav.irTab('yo')}>
          <Anillo p={vigente ? Math.max(0.05, dias / e.club.dias) : 0}>{vigente ? dias : 0}</Anillo>
          <b>{!vigente ? 'Club vencido' : dias < 1 ? 'Último día' : dias === 1 ? 'Día de club' : 'Días de club'}</b><em>{vigente ? `${socio.auto ? 'Se renueva' : 'Vence'} ${dias < 1 ? 'hoy' : `el ${fechaCorta(socio.vence)}`}` : 'Renueva en un toque'}</em>
        </motion.button>
        <motion.button type="button" whileTap={{ scale: 0.97 }} onClick={() => nav.irTab('club')}>
          <Anillo p={racha.v / racha.meta}>{socio.racha || 0}</Anillo>
          <b>Mañanas seguidas</b><em>{racha.hecho ? 'Ya tienes tu premio' : `Con ${racha.meta} hay premio`}</em>
        </motion.button>
      </div>

      <section className="bca-seccion">
        <h2>Los especiales del mes</h2>
        <div className="bca-carrusel">
          {ESPECIALES_MES.map((id) => { const m = itemDe(id); return (
            <motion.button key={id} type="button" whileTap={{ scale: 0.96 }} className="bca-favorito" onClick={() => nav.setHoja({ id: 'producto', props: { id } })}>
              <span><Vaso v={m.v} size={78} /></span><b>{m.nombre}</b><Precio e={e} socio={socio} id={id} />
            </motion.button>
          ); })}
        </div>
      </section>

      <section className="bca-seccion">
        <h2>Cómo están las barras</h2>
        <div className="bca-lista">
          {SUCURSALES.map((s) => { const f = filaDe(e, s.id); return (
            <button key={s.id} type="button" className="bca-renglon barra" onClick={() => { nav.setSuc(s.id); nav.irTab('pedir'); }}>
              <Pin suc={s.id} size={44} /><span><b>{s.nombre}</b><em><u className={`bca-punto ${colorFila(f)}`} />{f.texto}</em></span><strong>{f.minutos} min</strong><ChevronRight size={18} />
            </button>
          ); })}
        </div>
      </section>
    </Pantalla>
  );
}

const Precio = ({ e, socio, id }) => (activo(e, socio) ? <span className="bca-precio"><b>{dinero(precioSocioDe(e, id))}</b><s>{dinero(precioDe(e, id))}</s></span> : <span className="bca-precio"><b>{dinero(precioDe(e, id))}</b></span>);

function TarjetaPedido({ p, socio, onClick }) {
  const i = PASOS_PEDIDO.indexOf(p.estado);
  return (
    <motion.button type="button" layout whileTap={{ scale: 0.98 }} className={`bca-pedido ${p.estado}`} onClick={onClick}>
      <Recipiente l={p.items?.[0]} socio={socio} size={40} />
      <span><b>{DICE_PEDIDO[p.estado]}</b><em>{sucursalDe(p.suc).nombre}, {p.estado === 'listo' ? 'pasa a la barra' : `para ${lasDe(p.recoger || p.t)}`}</em></span><ChevronRight size={20} />
      <i>{PASOS_PEDIDO.map((x, k) => <u key={x} className={k < i ? 'si' : k === i ? 'va' : ''} />)}</i>
    </motion.button>
  );
}

// ── pedir: una sola lista; las categorías siguen el scroll ──────────────────
const reloj = () => performance.now();
export function Pedir({ e, socio, nav }) {
  const [cat, setCat] = useState(CATEGORIAS[0].id); const [pegado, setPegado] = useState(false);
  const cats = useRef(null); const quieto = useRef(0);
  const st = estadoCafe(e, socio); const vigente = activo(e, socio); const f = filaDe(e, nav.suc);
  const piezas = e.carrito.reduce((n, l) => n + (l.cant || 1), 0);
  const total = e.carrito.reduce((n, l) => n + precioLinea(e, l, vigente), 0);
  const alcance = () => parseFloat(getComputedStyle(cats.current).top) + cats.current.offsetHeight;
  const espia = (el) => {
    setPegado(cats.current.offsetTop - el.scrollTop <= parseFloat(getComputedStyle(cats.current).top) + 1);
    if (reloj() < quieto.current) return;
    const y = el.scrollTop + alcance() + 40; let va = CATEGORIAS[0].id;
    el.querySelectorAll('[data-cat]').forEach((x) => { if (x.offsetTop <= y) va = x.dataset.cat; });
    setCat(el.scrollTop + el.clientHeight >= el.scrollHeight - 6 ? CATEGORIAS.at(-1).id : va);
  };
  const irA = (id, ev) => {
    const el = ev.currentTarget.closest('.bca-scroll');
    vibra(4); setCat(id); quieto.current = reloj() + 700;
    el.scrollTo({ top: el.querySelector(`[data-cat="${id}"]`).offsetTop - alcance() + 4, behavior: 'smooth' });
  };
  return (
    <Pantalla nav={nav} titulo="Pedir" recuerda="pedir" className={`bca-pedir ${pegado ? 'pegado' : ''}`} alBajar={espia} conPie={piezas > 0} pie={
      <AnimatePresence>
        {piezas > 0 && (
          <motion.button type="button" className="bca-carrito-barra" initial={{ y: 90, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 90, opacity: 0 }} transition={resorte} whileTap={{ scale: 0.98 }} onClick={() => nav.push('carrito')}>
            <motion.i key={piezas} initial={{ scale: 1.5 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 14 }}>{piezas}</motion.i><span>Ver mi pedido</span><b>{dinero(total)}</b>
          </motion.button>
        )}
      </AnimatePresence>
    }>
      <motion.button type="button" whileTap={{ scale: 0.98 }} className="bca-sucursal" onClick={() => nav.setHoja({ id: 'barra' })}>
        <Pin suc={nav.suc} size={44} /><span><b>{sucursalDe(nav.suc).nombre}</b><em><u className={`bca-punto ${colorFila(f)}`} />{f.texto}, unos {f.minutos} min</em></span><ChevronDown size={20} />
      </motion.button>
      {st.ok && !e.carrito.some((l) => l.gratis) && (
        <motion.button type="button" whileTap={{ scale: 0.98 }} className="bca-gratis" onClick={() => { vibra(10); agregarCarrito({ id: 'americano', mods: { termo: true }, cant: 1, gratis: true }); }}>
          <TermoPlano color={socio.termo} size={34} /><span><b>Tu americano gratis</b><em>Pídelo y pásalo a recoger en tu termo</em></span><i><Plus size={20} /></i>
        </motion.button>
      )}
      <div className="bca-cats" ref={cats}>
        {CATEGORIAS.map((c) => <button key={c.id} type="button" className={cat === c.id ? 'activo' : ''} aria-pressed={cat === c.id} onClick={(ev) => irA(c.id, ev)}>{cat === c.id && <motion.i layoutId="bca-cat" transition={resorte} />}<span>{c.nombre}</span></button>)}
      </div>
      {CATEGORIAS.map((c) => (
        <section key={c.id} data-cat={c.id} className="bca-menu">
          <h2>{c.nombre}</h2>
          {MENU.filter((m) => m.cat === c.id).map((m) => {
            const nohay = agotadoEn(e, nav.suc, m.id);
            const nueva = Array.isArray(socio.probadas) && !socio.probadas.includes(m.id);
            const n = e.carrito.reduce((k, l) => k + (l.id === m.id && !l.gratis ? l.cant || 1 : 0), 0);
            return (
              <div key={m.id} className={`bca-producto ${nohay ? 'agotado' : ''}`}>
                <button type="button" className="bca-producto-ver" disabled={nohay} onClick={() => nav.setHoja({ id: 'producto', props: { id: m.id } })}>
                  <span className="bca-producto-vaso"><Vaso v={m.v} size={50} /></span>
                  <span className="bca-producto-texto"><b>{m.nombre}</b><em>{m.texto}</em><span><Precio e={e} socio={socio} id={m.id} />{nueva && !nohay && <u>Por desbloquear</u>}</span></span>
                </button>
                {nohay ? <i className="bca-agotado">Agotado aquí</i> : (
                  <motion.button type="button" whileTap={{ scale: 0.82 }} className={`bca-mas ${n ? 'si' : ''}`} aria-label={`Agregar ${m.nombre}${n ? `, llevas ${n}` : ''}`} onClick={() => { vibra(10); agregarCarrito({ id: m.id, mods: { tamano: 'chico', leche: 'entera', extras: [] }, cant: 1 }); }}>{n || <Plus size={20} />}</motion.button>
                )}
              </div>
            );
          })}
        </section>
      ))}
    </Pantalla>
  );
}

// ── club ────────────────────────────────────────────────────────────────────
export function Club({ e, socio, nav }) {
  const probadas = Array.isArray(socio.probadas) ? socio.probadas : [];
  const bebidas = MENU.filter((m) => m.cat !== 'pan').slice(0, 12);
  const n = sellosDe(socio); const premios = premiosDe(socio); const listos = premiosListos(socio); const vigente = activo(e, socio); const racha = socio.racha || 0;
  const { fin } = periodoDe(e, socio); const pin = SELLOS.larryDelMes.mes;
  return (
    <Pantalla nav={nav} titulo="Club" recuerda="club">
      <div className="bca-racha">
        <p><b>{racha}</b><span>{racha === 1 ? 'mañana seguida' : 'mañanas seguidas'}</span></p>
        <div>{semanaDe(e, socio).map((x, k) => <span key={k} className={`${x.si ? 'si' : ''} ${x.hoy ? 'hoy' : ''} ${x.cerrado ? 'cerrado' : ''}`}><em>{x.d}</em><i>{x.si && <Check size={16} strokeWidth={3.2} />}</i></span>)}</div>
      </div>

      <div className="bca-sellos">
        <div className="bca-sellos-cab"><span><b>Tu pase del mes</b><em>{n === SELLOS.meta ? (socio.premiosUsados?.[20] ? `Lo llenaste: ya tienes mi pin de ${pin}` : `Lo llenaste. Pide mi pin de ${pin} en caja`) : vigente ? <>Llevas {n} de {SELLOS.meta} sellos.<br />Tienes hasta el {fechaCorta(fin)}</> : <>Te quedaste en {n} de {SELLOS.meta}.<br />Al renovar empiezas otro</>}</em></span><div><LarryP id="club-sellos" pose="sella" /></div></div>
        <div className="bca-sellos-hoja" role="img" aria-label={`${n} de ${SELLOS.meta} sellos`}>
          {Array.from({ length: SELLOS.meta }, (_, i) => {
            const si = i < n; const premio = premios.some((x) => x.n === i + 1); const ultimo = i === n - 1 && socio.hoy;
            return (
              <motion.i key={i} className={`${si ? 'si' : ''} ${premio ? 'premio' : ''}`} style={{ rotate: si ? ((i * 37) % 23) - 11 : 0 }} initial={ultimo ? { scale: 2.6, opacity: 0 } : false} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.45 }}>
                {si ? <Isotipo size={24} color="#151413" /> : i + 1}
              </motion.i>
            );
          })}
          <span className={n === SELLOS.meta ? 'si' : ''}><LarryP id="club-pin" pose="asoma" bufanda={SELLOS.larryDelMes.bufanda} /></span>
        </div>
        <ul>{premios.map((x) => <li key={x.n} className={x.usado ? 'usado' : x.faltan ? '' : 'listo'}><b>{x.n}</b><span>{x.premio}</span><em>{x.usado ? `${x.n === SELLOS.meta ? 'Tuyo desde el' : 'Usado el'} ${fechaCorta(x.usado)}` : x.faltan ? (!vigente ? '' : x.faltan === 1 ? 'Falta 1' : `Faltan ${x.faltan}`) : vigente ? 'Listo' : 'Guardado'}</em></li>)}</ul>
        {listos.length > 0 && (vigente ? <button type="button" className="bca-boton" onClick={() => nav.push('pase')}>{listos.length === 1 ? 'Pedir mi premio en caja' : `Pedir mis ${listos.length} premios en caja`}</button>
          : <button type="button" className="bca-boton" onClick={() => nav.setHoja({ id: 'renovar' })}>Renovar para {listos.length === 1 ? 'usarlo' : 'usarlos'}</button>)}
      </div>

      <TarjetaPasaporte socio={socio} nav={nav} />

      <section className="bca-seccion">
        <h2>Bebidas desbloqueadas<i>{Math.min(12, probadas.length)}/12</i></h2>
        <div className="bca-coleccion">
          {bebidas.map((m) => { const si = probadas.includes(m.id); return (
            <motion.button key={m.id} type="button" whileTap={{ scale: 0.94 }} className={si ? 'si' : ''} onClick={() => nav.setHoja({ id: 'producto', props: { id: m.id } })} aria-label={`${m.nombre}, ${si ? 'desbloqueada' : 'por desbloquear'}`}>
              <Vaso v={m.v} size={42} logo={si} />{!si && <i><Lock size={12} strokeWidth={2.6} /></i>}<span>{m.nombre}</span>
            </motion.button>
          ); })}
        </div>
      </section>

      <section className="bca-seccion">
        <h2>Retos</h2>
        <div className="bca-lista">
          {retosDe(e, socio).map((r) => (
            <div key={r.id} className={`bca-reto ${r.hecho ? 'hecho' : ''}`}>
              <b>{r.titulo}</b><strong>{r.hecho ? <Check size={17} strokeWidth={3} /> : `${r.v}/${r.meta}`}</strong>
              <div><motion.i initial={{ width: 0 }} whileInView={{ width: `${(r.v / r.meta) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.8, ease: 'easeOut' }} /></div>
              <em>{r.hecho ? `Ganaste: ${r.premio.toLowerCase()}` : `Premio: ${r.premio.toLowerCase()}`}</em>
            </div>
          ))}
        </div>
      </section>

      <motion.button type="button" whileTap={{ scale: 0.98 }} className="bca-invitar" onClick={() => nav.setHoja({ id: 'invitar' })}>
        <span><LarryP id="invitar" pose="asoma" /></span><span><b>Invítale un café a alguien</b><em>Si se une al club, tú ganas una semana más.</em></span><ChevronRight size={20} />
      </motion.button>
    </Pantalla>
  );
}

// ── yo ──────────────────────────────────────────────────────────────────────
export function Yo({ e, socio, nav }) {
  const vigente = activo(e, socio); const dias = diasRestantes(e, socio); const gratis = socio.usos30 || 0;
  const ahorro = Math.round(gratis * precioDe(e, 'americano') + (socio.gasto30 || 0) * e.club.descuento / (1 - e.club.descuento) - e.club.precio);
  const { inicio, vence } = periodoDe(e, socio);
  return (
    <Pantalla nav={nav} titulo="Yo" recuerda="yo">
      <div className="bca-perfil"><span><TermoPlano color={socio.termo} size={40} /></span><div><b>{socio.nombre}</b><em>{socio.codigo}, de {sucursalDe(socio.suc).nombre}</em></div></div>

      <div className={`bca-mem ${vigente ? '' : 'vencida'}`}>
        <div className="bca-mem-cab"><b>Tu membresía</b><i>{vigente ? 'Activa' : 'Vencida'}</i></div>
        <p><b>{vigente ? dias : 0}</b><span>{dias === 1 ? <>día<br />te queda</> : <>días<br />te quedan</>}</span></p>
        <div className="bca-mem-barra"><motion.i initial={{ width: 0 }} animate={{ width: `${(vigente ? Math.min(1, Math.max(0, 1 - dias / Math.round((vence - inicio) / 86400000))) : 1) * 100}%` }} transition={{ duration: 0.9, ease: 'easeOut' }} /></div>
        <div className="bca-mem-fechas"><span>Empezó<b>{fechaCorta(inicio)}</b></span><span>{vigente ? (socio.auto ? 'Se renueva' : 'Vence') : 'Venció'}<b>{fechaCorta(vence)}</b></span></div>
        {vigente && <Interruptor si={!!socio.auto} alCambiar={(v) => ponerCobroAuto(socio.id, v)} titulo="Renovación automática" detalle={socio.auto ? `Se cobran ${dinero(e.club.precio)} el ${fechaCorta(vence)}.` : `Vence el ${fechaCorta(vence)}. Te avisamos antes.`} />}
        {(!vigente || (!socio.auto && dias <= e.club.dias)) && <button type="button" className="bca-boton" onClick={() => nav.setHoja({ id: 'renovar' })}>{vigente ? 'Renovar desde ya' : 'Renovar mi club'} por {dinero(e.club.precio)}</button>}
        <button type="button" className="bca-wallet" onClick={() => nav.setHoja({ id: 'wallet' })}><i />{socio.wallet ? 'Ya está en tu Wallet' : 'Agregar a Apple Wallet'}</button>
      </div>

      {ahorro > 0 && <div className="bca-ahorro"><b>{dinero(ahorro)}</b><span>Es lo que te ahorraste en 30 días, con {gratis} cafés gratis.</span></div>}

      <div className="bca-lista ajustes">
        <button type="button" className="bca-renglon" onClick={() => nav.push('pagos')}><i><Receipt size={19} /></i><span><b>Pagos del club</b></span><ChevronRight size={18} /></button>
        <button type="button" className="bca-renglon" onClick={() => nav.push('historial')}><i><Clock size={19} /></i><span><b>Historial</b></span><ChevronRight size={18} /></button>
        <button type="button" className="bca-renglon" onClick={() => nav.push('avisos')}><i><Bell size={19} /></i><span><b>Avisos</b></span><ChevronRight size={18} /></button>
        <button type="button" className="bca-renglon" onClick={() => nav.irTab('pedir')}><i><ShoppingBag size={19} /></i><span><b>Pedir para recoger</b></span><ChevronRight size={18} /></button>
        <button type="button" className="bca-renglon" onClick={() => nav.setHoja({ id: 'invitar' })}><i><Gift size={19} /></i><span><b>Invitar a un amigo</b></span><ChevronRight size={18} /></button>
      </div>
      <div className="bca-lista ajustes"><button type="button" className="bca-renglon peligro" onClick={() => cerrarSesion()}><i><LogOut size={19} /></i><span><b>Cerrar sesión</b></span></button></div>
    </Pantalla>
  );
}
