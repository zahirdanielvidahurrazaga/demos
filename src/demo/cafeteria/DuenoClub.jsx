import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Copy } from 'lucide-react';
import {
  CATEGORIAS, DIA, MENU, SUCURSALES, cambiarDescuento, cambiarPrecio, cambiarPrecioClub, cambiarPremioPasaporte, costoCafeGratis, costoReceta, dinero, dinero2, economiaClub,
  fechaCorta, inicioDia, nombreCorto, precioDe, precioSocioDe, proximoDia, renovacionesClub, sucursalDe,
} from './datos';
import { avisar } from './comun';
import { Cifras, Panel, Vacio } from './MarcoStaff';
import { Apiladas } from './Graficas';
import { Vaso } from './marca';
import './piezas.css';

// EL CLUB, SE PUEDEN IR y MENÚ: lo que el dueño mueve con la mano (precio, descuento, premio, menú)
// y lo que cambia al moverlo.

// ── el club ─────────────────────────────────────────────────────────────────
const CLAVES = [['renov', 'Renovaciones', '#00897B'], ['nuevos', 'Socios nuevos', '#C9850F']];
const AL_MES = 26; // un mes con domingos fuera

export function Club({ e }) {
  const ec = economiaClub(e); const ren = renovacionesClub(e); const cafe = costoCafeGratis(); const aguanta = e.club.precio / cafe;
  const [precio, setPrecio] = useState(e.club.precio); const desc = Math.round(e.club.descuento * 100);
  const historia = useMemo(() => e.hist[SUCURSALES[0].id].map((d, i) => ({ dia: d.dia, nuevos: SUCURSALES.reduce((n, s) => n + (e.hist[s.id][i]?.nuevos || 0), 0), renov: SUCURSALES.reduce((n, s) => n + (e.hist[s.id][i]?.renov || 0), 0) })), [e.hist]);
  const diario = e.club.precio - AL_MES * cafe + ec.margenExtra / Math.max(1, ec.activos);
  return (
    <>
      <Cifras xs={[
        { t: 'Te deja al mes', v: dinero(ec.neto), d: `${dinero(ec.porSocio)} por socio`, tono: ec.neto < 0 ? 'mal' : '' },
        { t: 'Socios activos', v: ec.activos.toLocaleString('es-MX'), d: 'En las 4 barras' },
        { t: 'Se renuevan solos', v: `${ren.pct}%`, d: `${ren.auto} de ${ren.activos}` },
        { t: 'Se cobra solo en 7 días', v: dinero(ren.cobros7), d: `${ren.n7} renovaciones` },
        { t: 'Vencen sin cobro', v: ren.manual7, d: 'En 7 días. Conviene avisarles' },
      ]} />
      <div className="be-dos">
        <div>
          <Panel titulo="Cómo se arma lo que deja" nota="Últimos 30 días, las 4 barras."><Cascada ec={ec} precio={e.club.precio} cafe={cafe} /></Panel>
          <Panel titulo="Altas y renovaciones" accion={<div className="bz-dia-clave">{CLAVES.map(([k, n, c]) => <span key={k}><i style={{ background: c }} />{n}</span>)}</div>}><Apiladas dias={historia} claves={CLAVES} etiqueta="Altas y renovaciones por día, últimos 30 días" /></Panel>
        </div>
        <div>
          <Panel titulo="Muévele y mira qué deja" nota="Los $125 son los de su Instagram. El descuento es un ejemplo.">
            <label className="bz-rango" style={{ '--p': (precio - 79) / 170 }}><b>Membresía al mes</b><strong>{dinero(precio)}</strong><input type="range" min={79} max={249} step={1} value={precio} onChange={(ev) => { const v = Number(ev.target.value); setPrecio(v); cambiarPrecioClub(v); }} /></label>
            <label className="bz-rango" style={{ '--p': desc / 30 }}><b>Descuento de socio en lo demás</b><strong>{desc}%</strong><input type="range" min={0} max={30} step={1} value={desc} onChange={(ev) => cambiarDescuento(Number(ev.target.value))} /></label>
          </Panel>
          <Panel titulo="¿Cuántos cafés aguanta?">
            <Vasitos uso={ec.usoPromedio} aguanta={aguanta} />
            <p className="bz-texto">Cada socio toma {ec.usoPromedio.toFixed(1)} al mes en promedio. {aguanta < AL_MES ? `La raya es donde el café ya cuesta lo mismo que la membresía: ${Math.floor(aguanta)}.` : 'Ni tomándolo diario el café cuesta lo que paga de membresía.'} {diario > 0 ? `Aunque viniera los ${AL_MES} días, con lo que compra de más te deja ${dinero(diario)}.` : `Si viniera los ${AL_MES} días, te costaría ${dinero(-diario)}.`}</p>
          </Panel>
          <Panel titulo="Premio del pasaporte" nota="Lo que se gana quien visita las 4 barras. Cambia en la app al momento.">
            <label className="bs-campo"><input key={e.club.premioPasaporte} aria-label="Premio del pasaporte" defaultValue={e.club.premioPasaporte} onBlur={(ev) => { if (ev.target.value.trim() !== e.club.premioPasaporte) { cambiarPremioPasaporte(ev.target.value); avisar('Premio cambiado en la app'); } }} onKeyDown={(ev) => { if (ev.key === 'Enter') ev.currentTarget.blur(); }} /></label>
          </Panel>
        </div>
      </div>
    </>
  );
}

// de dónde sale el neto: cada barra empieza donde acabó la anterior
function Cascada({ ec, precio, cafe }) {
  const queda = ec.ingreso - ec.costoCafes; const xs = [
    { n: 'Membresías', d: `${ec.activos.toLocaleString('es-MX')} socios a ${dinero(precio)}`, de: 0, a: ec.ingreso, t: `+${dinero(ec.ingreso)}`, c: 'suma' },
    { n: 'Cafés gratis', d: `${ec.cafes30.toLocaleString('es-MX')} cafés a ${dinero2(cafe)}`, de: queda, a: ec.ingreso, t: `−${dinero(ec.costoCafes)}`, c: 'resta' },
    { n: 'Lo que compran de más', d: `Gastan ${dinero(ec.gastoExtra)} en otras bebidas`, de: queda, a: ec.neto, t: `+${dinero(ec.margenExtra)}`, c: 'suma' },
    { n: 'Te deja', d: 'Al mes', de: 0, a: ec.neto, t: dinero(ec.neto), c: 'total' },
  ];
  const lo = Math.min(0, queda, ec.neto); const hi = Math.max(ec.ingreso, ec.neto, 1); const p = (v) => ((v - lo) / (hi - lo)) * 100;
  return (
    <div className="bz-cascada">
      {xs.map((x, i) => (
        <div key={x.n} className={x.c}>
          <div><b>{x.n}</b><em>{x.d}</em></div>
          <span><motion.i initial={false} animate={{ left: `${p(Math.min(x.de, x.a))}%`, width: `${Math.max(0.6, p(Math.max(x.de, x.a)) - p(Math.min(x.de, x.a)))}%` }} transition={{ type: 'spring', stiffness: 160, damping: 24 }} />{i < xs.length - 1 && <u style={{ left: `${p(x.c === 'resta' ? x.de : x.a)}%` }} />}</span>
          <strong>{x.t}</strong>
        </div>
      ))}
    </div>
  );
}

function Vasitos({ uso, aguanta }) {
  return (
    <div className="bz-vasitos" role="img" aria-label={`${uso.toFixed(1)} cafés al mes en promedio de ${AL_MES} posibles`}>
      {Array.from({ length: AL_MES }, (_, i) => <svg key={i} viewBox="0 0 20 27" className={i < Math.round(uso) ? 'lleno' : ''} aria-hidden="true"><path d="M3.4 6h13.2l-1.7 17.4a2 2 0 0 1-2 1.8H7.1a2 2 0 0 1-2-1.8z" /><path d="M2 1.8h16V6H2z" /></svg>)}
      {aguanta < AL_MES && <u style={{ left: `${(aguanta / AL_MES) * 100}%` }} />}
    </div>
  );
}

// ── socios que se pueden ir ─────────────────────────────────────────────────
function mensaje(tipo, s, dia) {
  const n = nombreCorto(s.nombre);
  if (tipo === 'porVencer') return `Hola ${n}, tu Coffee Club vence el ${fechaCorta(s.vence)}. Renueva en la app o en caja y sigue tu café de cada mañana`;
  if (tipo === 'sinVenir') return `Hola ${n}, te extrañamos en Barista ${sucursalDe(s.suc).nombre}. Tu americano gratis sigue esperándote cada mañana, nomás trae tu termo y tu pase`;
  return `Hola ${n}, tu club venció el ${fechaCorta(s.vence)}. Renuévalo en la app o en caja y ${dia} ya tienes tu café`;
}
const dias = (n) => `${n} ${n === 1 ? 'día' : 'días'}`;
const CABEN = 7;

export function Riesgo({ e, suc, riesgo }) {
  const [todos, setTodos] = useState({}); const hoy = inicioDia(0); const de = (xs) => xs.filter((s) => !suc || s.suc === suc);
  const grupos = [
    { id: 'porVencer', titulo: 'por vencer', sub: 'En los próximos 3 días.', L: de(riesgo.porVencer), det: (s) => { const d = Math.round((s.vence - hoy) / DIA); return d <= 0 ? 'Vence hoy' : d === 1 ? 'Vence mañana' : `Vence en ${dias(d)}`; } },
    { id: 'sinVenir', titulo: 'dejaron de venir', sub: 'Pagaron, y llevan más de una semana sin su café.', L: de(riesgo.sinVenir), det: (s) => `Hace ${dias(Math.round((hoy - s.ultima) / DIA))} que no viene` },
    { id: 'vencidos', titulo: 'ya vencidos', sub: 'En los últimos 20 días.', L: de(riesgo.vencidos), det: (s) => `Venció hace ${dias(Math.round((hoy - s.vence) / DIA))}` },
  ];
  const valor = (grupos[0].L.length + grupos[1].L.length) * e.club.precio;
  return (
    <>
      <Panel className="mostaza" titulo={`${dinero(valor)} al mes en socios que se pueden ir`} nota="Un mensaje a tiempo ayuda a que se queden. En la demo, WhatsApp se abre sin número; en el sistema real abre el chat de cada quien." />
      <div className="bz-tres">
        {grupos.map((g) => (
          <Panel key={g.id} titulo={`${g.L.length} ${g.titulo}`} nota={g.sub}>
            <div>{(todos[g.id] ? g.L : g.L.slice(0, CABEN)).map((s) => (
              <div key={s.id} className="be-fila bz-socio">
                <div><b>{s.nombre}</b><em>{g.det(s)}{suc ? '' : `. ${sucursalDe(s.suc).nombre}`}</em></div>
                <div className="be-acciones"><button type="button" className="be-b solo" aria-label="Copiar mensaje" title={mensaje(g.id, s, proximoDia(e))} onClick={() => { navigator.clipboard?.writeText(mensaje(g.id, s, proximoDia(e))); avisar('Mensaje copiado'); }}><Copy size={16} /></button><a className="be-b" href={`https://wa.me/?text=${encodeURIComponent(mensaje(g.id, s, proximoDia(e)))}`} target="_blank" rel="noreferrer">WhatsApp</a></div>
              </div>
            ))}{!g.L.length && <Vacio>Nadie por ahora.</Vacio>}</div>
            {g.L.length > CABEN && <button type="button" className="bs-link" onClick={() => setTodos((x) => ({ ...x, [g.id]: !x[g.id] }))}>{todos[g.id] ? 'Ver menos' : `Ver los ${g.L.length}`}</button>}
          </Panel>
        ))}
      </div>
    </>
  );
}

// ── menú y precios ──────────────────────────────────────────────────────────
export function Menu({ e }) {
  const [editando, setEditando] = useState({});
  const guardar = (id) => {
    const v = parseFloat(editando[id]);
    if (v > 0 && v !== precioDe(e, id)) { cambiarPrecio(id, v); avisar(`${MENU.find((m) => m.id === id).nombre}: ahora ${dinero(v)} en caja y app`); }
    setEditando((x) => { const c = { ...x }; delete c[id]; return c; });
  };
  return (
    <Panel>
      <div className="be-tabla-env"><table className="be-tabla tarjetas bz-menu">
        <thead><tr><th>Bebida</th><th className="n">Precio</th><th className="n">Para socios</th><th className="n">Cuesta</th><th className="n">Deja</th><th className="n">Margen</th></tr></thead>
        {CATEGORIAS.map((c) => { const L = MENU.filter((m) => m.cat === c.id); return L.length ? (
          <tbody key={c.id}>
            <tr className="bz-grupo"><th colSpan={6}>{c.nombre}</th></tr>
            {L.map((m) => { const p = precioDe(e, m.id); const k = costoReceta(m.id); const mg = 1 - k / p; return (
              <tr key={m.id}>
                <td className="todo"><div className="bz-que"><i className="bz-vaso-chico"><Vaso v={m.v} size={26} logo={false} /></i><span><b>{m.nombre}</b>{m.gratis ? <em>El café del club</em> : null}</span></div></td>
                <td className="n accion"><label className="bz-precio">$<input inputMode="numeric" value={editando[m.id] ?? p} onChange={(ev) => setEditando((x) => ({ ...x, [m.id]: ev.target.value.replace(/[^\d]/g, '') }))} onBlur={() => guardar(m.id)} onKeyDown={(ev) => { if (ev.key === 'Enter') ev.currentTarget.blur(); }} aria-label={`Precio de ${m.nombre}`} /></label></td>
                <td data-t="Para socios" className="n">{dinero(precioSocioDe(e, m.id))}</td><td data-t="Cuesta" className="n">{dinero2(k)}</td><td data-t="Deja" className="n">{dinero2(p - k)}</td>
                <td data-t="Margen" className="n"><b className={mg < 0.7 ? 'bz-mal' : ''}>{Math.round(mg * 100)}%</b></td>
              </tr>
            ); })}
          </tbody>
        ) : null; })}
      </table></div>
    </Panel>
  );
}
