import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, ArrowDownRight, ArrowUpRight, Copy, MessageCircle } from 'lucide-react';
import {
  CATEGORIAS, CURVA, DIA, MENU, SUCURSALES, costoCafeGratis, costoReceta, cambiarPrecio, cambiarPrecioClub, dinero, dinero2, economiaClub, renovacionesClub,
  fechaCorta, filaDe, horaDecimal, inicioDia, insumosAlerta, nombreCorto, precioDe, precioSocioDe, sociosEnRiesgo, semanaPasada, sucursalDe,
  totalesHoy, useBarista,
} from './datos';
import { avisar } from './comun';
import { CabStaff } from './Staff';
import { Bitacora } from './Encargado';

// ─────────────────────────────────────────────────────────────────────────────
// DUEÑO — las 4 sucursales en vivo contra el mismo día de la semana pasada, la
// economía del club (lo que entra por membresías, lo que cuesta el café gratis
// y lo que los socios gastan de más; con el precio editable para jugar), los
// socios en riesgo con su mensaje de WhatsApp listo y el menú con precios.
// Gráficas en SVG (recharts no corre con Vite 8). Paleta validada para
// daltonismo: hoy = teal #00897B, semana pasada = mostaza #C9850F.
// ─────────────────────────────────────────────────────────────────────────────

const C_HOY = '#00897B';
const C_PASADA = '#C9850F';
const VISTAS = [['vivo', 'En vivo'], ['club', 'El club'], ['riesgo', 'Socios en riesgo'], ['menu', 'Menú y precios']];
const pct = (a, b) => (b ? (a - b) / b : 0);

export default function Dueno() {
  const e = useBarista();
  const [suc, setSuc] = useState(null);
  const [vista, setVista] = useState('vivo');
  const riesgo = sociosEnRiesgo(e);
  const nRiesgo = riesgo.porVencer.length + riesgo.sinVenir.length;
  return (
    <div className="bs bs-dueno">
      <CabStaff titulo="Dueño" suc={suc} e={e} alCambiarSuc={setSuc} todas />
      <nav className="bs-pestanas">
        {VISTAS.map(([id, n]) => (
          <button key={id} type="button" className={vista === id ? 'activo' : ''} onClick={() => setVista(id)}>
            {vista === id && <motion.i layoutId="bs-pestana-dueno" className="bs-pestana-fondo" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
            <span>{n}{id === 'riesgo' ? <em className="bs-punto-alerta">{nRiesgo}</em> : null}</span>
          </button>
        ))}
      </nav>
      <AnimatePresence mode="wait">
        <motion.div key={vista} className="bs-panel" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
          {vista === 'vivo' && <EnVivo e={e} suc={suc} alElegir={setSuc} />}
          {vista === 'club' && <Club e={e} />}
          {vista === 'riesgo' && <Riesgo e={e} suc={suc} riesgo={riesgo} />}
          {vista === 'menu' && <Menu e={e} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Delta({ v, chico }) {
  const sube = v >= 0;
  return <span className={`bs-delta ${sube ? 'sube' : 'baja'} ${chico ? 'chico' : ''}`}>{sube ? <ArrowUpRight size={chico ? 12 : 14} /> : <ArrowDownRight size={chico ? 12 : 14} />}{Math.abs(Math.round(v * 100))}%</span>;
}

// ── en vivo ─────────────────────────────────────────────────────────────────
function EnVivo({ e, suc, alElegir }) {
  const t = totalesHoy(e, suc);
  const sp = semanaPasada(e, suc);
  const activos = e.socios.filter((s) => s.vence >= inicioDia(0) && (!suc || s.suc === suc)).length;
  return (
    <div className="bs-rejilla-panel">
      <div className="bs-kpis fila4 grandes">
        <div><span>Ventas de hoy</span><b>{dinero(t.ventas)}</b><Delta v={pct(t.ventas, sp)} /><em>vs. {dinero(sp)} el {new Date(inicioDia(-7)).toLocaleDateString('es-MX', { weekday: 'long' })} pasado a esta hora</em></div>
        <div><span>Tickets</span><b>{t.tickets.toLocaleString('es-MX')}</b><em>promedio {dinero(t.promedio)} por ticket</em></div>
        <div><span>Cafés del club hoy</span><b>{t.gratis.toLocaleString('es-MX')}</b><em>cuestan {dinero(t.gratis * costoCafeGratis())} en café</em></div>
        <div><span>Socios activos</span><b>{activos.toLocaleString('es-MX')}</b><em>{Math.round((t.socio / Math.max(1, t.tickets)) * 100)}% de los tickets son de socios</em></div>
      </div>

      <div className="bs-dos-panel ancho">
        <section className="bs-tarjeta-panel">
          <div className="bs-tarjeta-cab">
            <h3>Ventas por hora{suc ? ` · ${sucursalDe(suc).nombre}` : ''}</h3>
            <div className="bs-leyenda"><span><i style={{ background: C_HOY }} />Hoy</span><span><i className="linea" style={{ background: C_PASADA }} />Mismo día, semana pasada</span></div>
          </div>
          <GraficaHoras e={e} suc={suc} />
        </section>
        <section className="bs-tarjeta-panel">
          <h3>Lo que pasó</h3>
          <Bitacora e={e} suc={suc} compacta />
        </section>
      </div>

      <div className="bs-sucursales">
        {SUCURSALES.map((s) => {
          const ts = totalesHoy(e, s.id); const sps = semanaPasada(e, s.id); const f = filaDe(e, s.id);
          const peor = insumosAlerta(e, s.id)[0];
          const caja = e.cajas[s.id];
          return (
            <button key={s.id} type="button" className={`bs-suc ${suc === s.id ? 'activo' : ''}`} onClick={() => alElegir(suc === s.id ? null : s.id)}>
              <div className="bs-suc-cab"><b>{s.nombre}</b><Delta v={pct(ts.ventas, sps)} chico /></div>
              <strong>{dinero(ts.ventas)}</strong>
              <dl>
                <div><dt>Tickets</dt><dd>{ts.tickets}</dd></div>
                <div><dt>Club</dt><dd>{ts.gratis} cafés</dd></div>
                <div><dt>Barra</dt><dd className={f.n > 5 ? 'pico' : ''}>{f.n} en fila</dd></div>
                <div><dt>Caja 1</dt><dd>{caja.abierta ? 'abierta' : 'cerrada'}</dd></div>
              </dl>
              {peor && peor.dias < 1.5 && <p className="bs-suc-alerta"><AlertTriangle size={13} /> {peor.nombre}: alcanza {peor.dias < 1 ? 'hoy' : `${peor.dias.toFixed(1)} días`}</p>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// barras por hora (hoy) + marca de la semana pasada, con tooltip
function GraficaHoras({ e, suc }) {
  const [hover, setHover] = useState(null);
  const lista = suc ? [suc] : SUCURSALES.map((s) => s.id);
  const horas = Object.keys(CURVA).map(Number);
  const sumCurva = horas.reduce((n, h) => n + CURVA[h], 0);
  const datos = horas.map((h) => {
    let hoy = 0; let pasada = 0;
    lista.forEach((id) => {
      hoy += e.hoyHoras[id]?.[h]?.ventas || 0;
      const d = e.hist[id]?.[e.hist[id].length - 7];
      if (d) pasada += d.ventas * (CURVA[h] / sumCurva);
    });
    return { h, hoy, pasada };
  });
  const ahora = horaDecimal(e);
  const max = Math.max(...datos.map((d) => Math.max(d.hoy, d.pasada)), 1);
  const tope = Math.ceil(max / 1000) * 1000;
  const W = 640; const H = 240; const L = 44; const B = 26; const T = 10;
  const ancho = (W - L - 8) / datos.length;
  const y = (v) => T + (H - T - B) * (1 - v / tope);
  const marcas = [0, tope / 2, tope];
  return (
    <div className="bs-grafica">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Ventas por hora de hoy contra el mismo día de la semana pasada">
        {marcas.map((m) => <g key={m}><line x1={L} x2={W - 8} y1={y(m)} y2={y(m)} className="rejilla" /><text x={L - 8} y={y(m) + 4} className="eje" textAnchor="end">{m >= 1000 ? `$${m / 1000}k` : '$0'}</text></g>)}
        {datos.map((d, i) => {
          const x = L + i * ancho;
          const futura = d.h > ahora;
          const alto = Math.max(0, y(0) - y(d.hoy));
          return (
            <g key={d.h} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <rect x={x} y={T} width={ancho} height={H - T - B} fill="transparent" />
              {alto > 0 && <path d={barra(x + ancho * 0.18, y(d.hoy), ancho * 0.64, alto)} fill={C_HOY} opacity={hover === null || hover === i ? 1 : 0.45} />}
              <line x1={x + ancho * 0.1} x2={x + ancho * 0.9} y1={y(d.pasada)} y2={y(d.pasada)} stroke={C_PASADA} strokeWidth={2.5} strokeLinecap="round" opacity={futura ? 0.45 : 1} />
              <text x={x + ancho / 2} y={H - 8} className="eje" textAnchor="middle">{d.h}</text>
            </g>
          );
        })}
        {ahora >= horas[0] && ahora <= horas[horas.length - 1] + 1 && <line x1={L + (ahora - horas[0]) * ancho} x2={L + (ahora - horas[0]) * ancho} y1={T} y2={H - B} className="ahora" />}
      </svg>
      {hover !== null && (
        <div className="bs-tooltip" style={{ left: `${((L + hover * ancho + ancho / 2) / W) * 100}%` }}>
          <b>{datos[hover].h}:00 – {datos[hover].h + 1}:00</b>
          <span><i style={{ background: C_HOY }} />Hoy <em>{dinero(datos[hover].hoy)}</em></span>
          <span><i style={{ background: C_PASADA }} />Semana pasada <em>{dinero(datos[hover].pasada)}</em></span>
        </div>
      )}
    </div>
  );
}
// barra con las esquinas de arriba redondeadas (4px) y base plana
function barra(x, y, w, h) {
  const r = Math.min(4, h, w / 2);
  return `M${x},${y + h} V${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h} Z`;
}

// ── el club ─────────────────────────────────────────────────────────────────
function Club({ e }) {
  const ec = economiaClub(e);
  const ren = renovacionesClub(e);
  const [precio, setPrecio] = useState(e.club.precio);
  const cafe = costoCafeGratis();
  const usoMax = 26; // un mes con domingos fuera
  const equilibrio = e.club.precio / cafe;
  const partes = [
    { id: 'ingreso', nombre: 'Membresías', v: ec.ingreso, signo: 1, nota: `${ec.activos} socios × ${dinero(e.club.precio)}` },
    { id: 'costo', nombre: 'Café gratis', v: ec.costoCafes, signo: -1, nota: `${ec.cafes30.toLocaleString('es-MX')} cafés × ${dinero2(cafe)}` },
    { id: 'extra', nombre: 'Margen de lo que compran de más', v: ec.margenExtra, signo: 1, nota: `gastan ${dinero(ec.gastoExtra)} en bebidas de más` },
  ];
  const tope = Math.max(ec.ingreso + ec.margenExtra, 1);
  const historia = useMemo(() => {
    const dias = e.hist[SUCURSALES[0].id].map((d, i) => ({ dia: d.dia, nuevos: SUCURSALES.reduce((n, s) => n + (e.hist[s.id][i]?.nuevos || 0), 0), renov: SUCURSALES.reduce((n, s) => n + (e.hist[s.id][i]?.renov || 0), 0) }));
    return dias;
  }, [e.hist]);
  return (
    <div className="bs-dos-panel ancho">
      <section className="bs-tarjeta-panel">
        <div className="bs-tarjeta-cab"><h3>Lo que deja el club al mes</h3><p className="bs-nota">Últimos 30 días, las 4 sucursales.</p></div>
        <div className="bs-neto">
          <span>Neto del club</span>
          <motion.b key={Math.round(ec.neto)} initial={{ opacity: 0.4, y: 6 }} animate={{ opacity: 1, y: 0 }}>{dinero(ec.neto)}</motion.b>
          <em>{dinero(ec.porSocio)} por socio al mes</em>
        </div>
        <div className="bs-renov">
          <div><b>{ren.pct}%</b><span>se renueva solo<em>{ren.auto} de {ren.activos} socios activos</em></span></div>
          <div><b>{dinero(ren.cobros7)}</b><span>se cobra solo en 7 días<em>{ren.n7} renovaciones automáticas</em></span></div>
          <div><b>{ren.manual7}</b><span>vencen en 7 días<em>sin cobro automático: avisarles</em></span></div>
        </div>
        <div className="bs-cascada">
          {partes.map((p) => (
            <div key={p.id} className={`bs-cascada-fila ${p.signo < 0 ? 'resta' : 'suma'}`}>
              <div><b>{p.nombre}</b><em>{p.nota}</em></div>
              <div className="bs-cascada-barra"><motion.i initial={false} animate={{ width: `${(p.v / tope) * 100}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} /></div>
              <span>{p.signo < 0 ? '−' : '+'}{dinero(p.v)}</span>
            </div>
          ))}
        </div>
        <div className="bs-precio-club">
          <div>
            <b>Precio de la membresía</b>
            <em>Lo que vimos en su IG: $125. Muévelo y mira el neto.</em>
          </div>
          <input type="range" min={79} max={249} step={1} value={precio} onChange={(ev) => { const v = Number(ev.target.value); setPrecio(v); cambiarPrecioClub(v); }} aria-label="Precio de la membresía" />
          <strong>{dinero(precio)}</strong>
        </div>
      </section>

      <div className="bs-columna">
        <section className="bs-tarjeta-panel">
          <h3>¿Cuántos cafés aguanta?</h3>
          <div className="bs-uso">
            <div className="bs-uso-barra">
              <i style={{ width: `${(ec.usoPromedio / usoMax) * 100}%` }} />
              <span className="marca" style={{ left: `${Math.min(100, (equilibrio / usoMax) * 100)}%` }}><em>{Math.round(equilibrio)} cafés: aquí el café cuesta lo que la membresía</em></span>
            </div>
            <p className="bs-nota">En promedio cada socio toma <b>{ec.usoPromedio.toFixed(1)}</b> cafés al mes. Aun si fuera diario ({usoMax}), el café le cuesta {dinero(usoMax * cafe)}, y lo que compra de más lo paga de sobra.</p>
          </div>
        </section>
        <section className="bs-tarjeta-panel">
          <div className="bs-tarjeta-cab"><h3>Altas y renovaciones</h3><div className="bs-leyenda"><span><i style={{ background: C_HOY }} />Renovaciones</span><span><i style={{ background: C_PASADA }} />Socios nuevos</span></div></div>
          <Altas dias={historia} />
        </section>
      </div>
    </div>
  );
}

function Altas({ dias }) {
  const [hover, setHover] = useState(null);
  const W = 520; const H = 160; const B = 20; const T = 8;
  const max = Math.max(...dias.map((d) => d.nuevos + d.renov), 1);
  const ancho = W / dias.length;
  const esc = (v) => ((H - T - B) * v) / max;
  return (
    <div className="bs-grafica">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Altas y renovaciones por día, últimos 30 días">
        <line x1={0} x2={W} y1={H - B} y2={H - B} className="rejilla" />
        {dias.map((d, i) => {
          const x = i * ancho + ancho * 0.15; const w = ancho * 0.7;
          const hR = esc(d.renov); const hN = esc(d.nuevos);
          return (
            <g key={d.dia} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} opacity={hover === null || hover === i ? 1 : 0.5}>
              <rect x={i * ancho} y={0} width={ancho} height={H} fill="transparent" />
              {hR > 0 && <rect x={x} y={H - B - hR} width={w} height={hR} fill={C_HOY} />}
              {hN > 0 && <path d={barra(x, H - B - hR - hN - (hR > 0 ? 2 : 0), w, hN)} fill={C_PASADA} />}
              {i % 5 === 0 && <text x={i * ancho + ancho / 2} y={H - 5} className="eje" textAnchor="middle">{new Date(d.dia).getDate()}</text>}
            </g>
          );
        })}
      </svg>
      {hover !== null && (
        <div className="bs-tooltip" style={{ left: `${((hover + 0.5) / dias.length) * 100}%` }}>
          <b>{fechaCorta(dias[hover].dia)}</b>
          <span><i style={{ background: C_HOY }} />Renovaciones <em>{dias[hover].renov}</em></span>
          <span><i style={{ background: C_PASADA }} />Nuevos <em>{dias[hover].nuevos}</em></span>
        </div>
      )}
    </div>
  );
}

// ── socios en riesgo ────────────────────────────────────────────────────────
function mensaje(tipo, s) {
  const n = nombreCorto(s.nombre);
  if (tipo === 'porVencer') return `Hola ${n}, tu Coffee Club vence el ${fechaCorta(s.vence)}. Renueva en la app o en caja y sigue tu café de cada mañana ☕`;
  if (tipo === 'sinVenir') return `Hola ${n}, te extrañamos en Barista ${sucursalDe(s.suc).nombre}. Tu café de mañana sigue esperándote, nomás trae tu termo 🦙`;
  return `Hola ${n}, tu club venció el ${fechaCorta(s.vence)}. Si renuevas esta semana, tu primer café va con un pan de regalo 🥐`;
}

function Riesgo({ e, suc, riesgo }) {
  const hoy = inicioDia(0);
  const grupos = [
    { id: 'porVencer', titulo: 'Por vencer', sub: 'en los próximos 3 días', lista: riesgo.porVencer, det: (s) => { const d = Math.round((s.vence - hoy) / DIA); return d <= 0 ? 'vence hoy' : `vence en ${d} día${d === 1 ? '' : 's'}`; } },
    { id: 'sinVenir', titulo: 'Dejaron de venir', sub: 'activos, 7+ días sin su café', lista: riesgo.sinVenir, det: (s) => `última vez hace ${Math.round((hoy - s.ultima) / DIA)} días` },
    { id: 'vencidos', titulo: 'Vencidos', sub: 'en los últimos 20 días', lista: riesgo.vencidos, det: (s) => `venció hace ${Math.round((hoy - s.vence) / DIA)} días` },
  ];
  const valor = (riesgo.porVencer.length + riesgo.sinVenir.length) * e.club.precio;
  return (
    <div className="bs-rejilla-panel">
      <p className="bs-riesgo-intro">Hay <b>{dinero(valor)}</b> al mes en socios que se pueden ir. Un mensaje a tiempo los regresa. <em>En la demo el botón abre WhatsApp sin número; en la real abre el chat de cada socio.</em></p>
      <div className="bs-riesgo">
        {grupos.map((g) => {
          const lista = g.lista.filter((s) => !suc || s.suc === suc);
          return (
            <section key={g.id} className={`bs-tarjeta-panel ${g.id}`}>
              <div className="bs-tarjeta-cab"><h3>{g.titulo} <b className="bs-cuenta">{lista.length}</b></h3><p className="bs-nota">{g.sub}</p></div>
              <div className="bs-socios-lista">
                {lista.slice(0, 40).map((s) => (
                  <div key={s.id} className="bs-socio-riesgo">
                    <div><b>{s.nombre}</b><em>{sucursalDe(s.suc).nombre} · {g.det(s)} · {s.usos30} cafés en 30 días</em></div>
                    <button type="button" title="Copiar mensaje" onClick={() => { navigator.clipboard?.writeText(mensaje(g.id, s)); avisar('Mensaje copiado'); }}><Copy size={15} /></button>
                    <a href={`https://wa.me/?text=${encodeURIComponent(mensaje(g.id, s))}`} target="_blank" rel="noreferrer" title={mensaje(g.id, s)}><MessageCircle size={15} /> WhatsApp</a>
                  </div>
                ))}
                {lista.length > 40 && <p className="bs-nota">y {lista.length - 40} más…</p>}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

// ── menú y precios ──────────────────────────────────────────────────────────
function Menu({ e }) {
  const [editando, setEditando] = useState({});
  const guardar = (id) => {
    const v = parseFloat(editando[id]);
    if (v > 0 && v !== precioDe(e, id)) { cambiarPrecio(id, v); avisar(`${MENU.find((m) => m.id === id).nombre}: ahora ${dinero(v)} en caja y app`); }
    setEditando((x) => { const c = { ...x }; delete c[id]; return c; });
  };
  return (
    <div className="bs-tabla-env sin-padding">
      <p className="bs-nota arriba">Cambia un precio y la caja y la app lo cobran al momento (prueba con la Caja abierta en otra pestaña). El precio de socio es 15% menos.</p>
      <table className="bs-tabla">
        <thead><tr><th>Producto</th><th>Categoría</th><th className="num">Precio</th><th className="num">Socio</th><th className="num">Costo receta</th><th className="num">Margen</th></tr></thead>
        <tbody>
          {MENU.map((m) => {
            const p = precioDe(e, m.id); const c = costoReceta(m.id); const mg = 1 - c / p;
            return (
              <tr key={m.id}>
                <td><b>{m.nombre}</b>{m.gratis ? <em className="bs-etq">café del club</em> : null}</td>
                <td>{CATEGORIAS.find((x) => x.id === m.cat).nombre}</td>
                <td className="num">
                  <input className="bs-precio" inputMode="numeric" value={editando[m.id] ?? p} onChange={(ev) => setEditando((x) => ({ ...x, [m.id]: ev.target.value.replace(/[^\d]/g, '') }))} onBlur={() => guardar(m.id)} onKeyDown={(ev) => { if (ev.key === 'Enter') ev.currentTarget.blur(); }} aria-label={`Precio de ${m.nombre}`} />
                </td>
                <td className="num">{dinero(precioSocioDe(e, m.id))}</td>
                <td className="num">{dinero2(c)}</td>
                <td className="num"><b className={mg < 0.7 ? 'bs-bajo' : ''}>{Math.round(mg * 100)}%</b></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
