import { AnimatePresence, motion } from 'framer-motion';
import { EQUIPO, TURNOS, ahoraDe, avanzarPedido, horaDe, horaDecimal, iniciales, nombreCorto, sucursalDe, textoMods, turnoEn } from './datos';
import { LISTAS, comoVa, horaDeLista, listaAbierta, listaDeHoy, quienDe, reloj, tocarMesa } from './operacion';
import { Panel } from './MarcoStaff';
import { hechosDe, tareasDe } from './listas';
import './piezas.css';

// Lo que el Encargado ve de su barra en vivo: el día completo en una línea (quién está,
// qué limpieza ya se hizo y qué sigue), los pedidos por paso y las mesas desde arriba.

// ── el día en la barra ──────────────────────────────────────────────────────
const DE = 6.25; const A = 21.5;
const en = (h) => `${Math.min(100, Math.max(0, ((h - DE) / (A - DE)) * 100)).toFixed(2)}%`;

export function DiaBarra({ e, suc, ir }) {
  const h = horaDecimal(e); const cerca = window.innerWidth < 640 ? 2.3 : 0.95; const horas = [7, 9, 11, 13, 15, 17, 19, 21].filter((x) => Math.abs(x - h) > cerca); // que la hora de ahora no tape a las demás
  const gente = EQUIPO.filter((p) => p.suc === suc).map((p) => ({ p, st: comoVa(e, p) })).sort((a, b) => (TURNOS[a.st.tu]?.entra ?? 99) - (TURNOS[b.st.tu]?.entra ?? 99));
  const listas = ['apertura', 'cambio', 'cierre'].map((t) => {
    const l = listaDeHoy(e, suc, t); const a = listaAbierta(e, suc, t); const cuando = horaDeLista(suc, t);
    const hechos = a ? Object.keys(hechosDe(a)).length : 0; const total = a ? tareasDe(a).length : 0;
    return { t, cuando, l, a, hechos, total, est: l ? 'si' : h > cuando + (t === 'apertura' ? 0 : 0.75) ? 'falta' : a ? 'va' : 'espera', texto: l ? `${nombreCorto(quienDe(l.emp))}, ${horaDe(l.fin)}` : a ? `Van ${hechos} de ${total}` : h > cuando ? 'Falta hacerla' : `A las ${reloj(cuando)}` };
  });
  const hechas = listas.filter((x) => x.l).length; const { abierta, cerro } = e.cajas[suc];
  return (
    <Panel titulo="El día en la barra" accion={<div className="bz-dia-clave"><span><i className="m" />Mañana</span><span><i className="t" />Tarde</span><span><i className="e" />Encargado</span></div>}>
      <div className="bz-dia" style={{ '--ahora': en(h) }}>
        <div className="bz-dia-fila horas"><span /><div className="bz-via">{horas.map((x) => <i key={x} className={x % 4 === 1 ? 'par' : ''} style={{ left: en(x) }}>{((x + 11) % 12) + 1}{x === 7 ? ' a.m.' : x === 13 ? ' p.m.' : ''}</i>)}<b style={{ left: `clamp(36px, ${en(h)}, calc(100% - 36px))` }}>{reloj(h)}</b></div></div>
        <div className="bz-dia-fila limpieza">
          <div className="bz-quien"><b>Limpieza</b><em>{hechas} de 3 listas</em></div>
          <div className="bz-via">
            {listas.map((x, i) => (
              <button key={x.t} type="button" className={`bz-lim ${x.est} ${x.a && !x.l ? 'van' : ''} ${i === 0 ? 'inicio' : i === 2 ? 'fin' : ''}`} style={{ left: en(x.cuando), '--p': x.a && x.total ? x.hechos / x.total : 0 }} onClick={() => ir('limpieza', 'hoy')}>
                <i>{x.l ? '✓' : x.est === 'falta' && !x.a ? '!' : ''}</i><b>{LISTAS[x.t].corto}</b><em>{x.texto}</em>
              </button>
            ))}
          </div>
        </div>
        {gente.map(({ p, st }) => {
          const { tu } = st; const T = turnoEn(p.suc, tu);
          return (
            <div key={p.id} className="bz-dia-fila">
              <div className="bz-quien persona"><i className={tu}>{iniciales(p.nombre)}</i><div><b>{nombreCorto(p.nombre)}</b><em className={st.tipo}>{st.texto}</em></div></div>
              <div className="bz-via" title={T ? `${p.nombre}, ${reloj(T.entra)} a ${reloj(T.sale)}` : undefined}>
                {T ? <span className={`bz-turno ${tu} ${st.tipo === 'falta' ? 'falta' : ''}`} style={{ left: en(T.entra), width: `calc(${en(T.sale)} - ${en(T.entra)})` }} /> : <span className="bz-libre" />}
                {st.hecho && <motion.span className={`bz-turno hecho ${tu}`} style={{ left: en(st.hecho[0]) }} initial={{ width: 0 }} animate={{ width: `calc(${en(Math.max(st.hecho[1], st.hecho[0] + 0.12))} - ${en(st.hecho[0])})` }} transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }} />}
              </div>
            </div>
          );
        })}
      </div>
      {!abierta && listas[0].l && h < sucursalDe(suc).cierra && (!cerro || cerro.emp === 'e2') && <p className="bs-nota">{cerro ? `Luis ya cerró su turno en la caja 1. Le toca abrirla a ${nombreCorto(quienDe('e3'))}.` : 'La limpieza ya está. Falta abrir la caja.'}</p>}
    </Panel>
  );
}

// ── pendientes por urgencia ─────────────────────────────────────────────────
const URGE = ['Primero esto', 'Para hoy', 'Puede esperar'];
export function Pendientes({ xs, ir }) {
  const fila = (x) => <div key={x.id} className="be-fila"><div><b>{x.t}</b><em>{x.d}</em></div><button type="button" className={`be-b ${x.u === 0 ? 'negro' : ''}`} onClick={() => ir(x.a, x.p)}>Resolver</button></div>;
  return (
    <Panel titulo={xs.length ? `${xs.length} ${xs.length === 1 ? 'pendiente' : 'pendientes'}` : 'Todo al día'}>
      {!xs.length && <p className="be-vacio">No hay nada por atender en esta barra.</p>}
      {URGE.map((n, u) => { const g = xs.filter((x) => x.u === u); return g.length ? <div key={n} className={`bz-urge ${u === 0 ? 'ya' : ''}`}><h3>{n}</h3>{g.map(fila)}</div> : null; })}
    </Panel>
  );
}

// ── pedidos: los tres pasos lado a lado ─────────────────────────────────────
const PASOS = [
  { id: 'nuevo', titulo: 'Por empezar', accion: 'Empezar', vacio: 'Nada nuevo.' },
  { id: 'preparando', titulo: 'En preparación', accion: 'Marcar listo', vacio: 'Nada en la máquina.' },
  { id: 'listo', titulo: 'Listos para entregar', accion: 'Entregar', vacio: 'Nada esperando.' },
];
const vino = (p) => (p.origen === 'termo' ? 'Café del club' : `${p.folio ? `Folio ${p.folio}, ` : 'Pagado '}${p.origen === 'app' ? 'en la app' : 'en caja'}`); // con el folio lo encuentras en Clientes, para cancelarlo
export function Pedidos({ e, xs }) {
  const T = 6; // los que caben sin que la página se haga eterna
  return (
    <div className="bz-pedidos">
      {PASOS.map((s) => { const col = xs.filter((p) => p.estado === s.id).sort((a, b) => a.t - b.t); return (
        <section key={s.id} className={s.id}>
          <header><h2>{s.titulo}</h2><b>{col.length}</b></header>
          <AnimatePresence initial={false} mode="popLayout">
            {col.slice(0, T).map((p) => { const min = Math.floor((ahoraDe(e) - p.t) / 60000); const tarde = min >= 6 && s.id !== 'listo'; return (
              <motion.article key={p.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.2 }}>
                <div className="bz-pedido-cab"><b>{p.nombre}</b><strong className={tarde ? 'tarde' : ''}>{min < 1 ? 'Ahorita' : `${min} min`}</strong></div>
                <ul>{p.items.map((it, i) => <li key={i}>{it.cant > 1 ? `${it.cant} × ` : ''}{it.nombre}{textoMods(it.mods) && <em>{textoMods(it.mods)}</em>}</li>)}</ul>
                <footer><em>{vino(p)}</em><button type="button" className={`be-b ${s.id === 'listo' ? 'teal' : ''}`} onClick={() => avanzarPedido(p.id)}>{s.accion}</button></footer>
              </motion.article>
            ); })}
          </AnimatePresence>
          {col.length > T && <p className="bz-mas">Y {col.length - T} más en la fila</p>}
          {!col.length && <p className="be-vacio">{s.vacio}</p>}
        </section>
      ); })}
    </div>
  );
}

// ── mesas vistas desde arriba ───────────────────────────────────────────────
const lugaresDe = (n) => (n % 3 === 0 ? 4 : 2);
const FUERA = [[-5, 4, -14], [6, -3, 10], [3, 6, 16], [-4, -5, -9]]; // sillas sin acomodar cuando falta limpiar
function MesaDibujo({ n, estado }) {
  const sillas = lugaresDe(n); const ang = sillas === 4 ? [0, 90, 180, 270] : [0, 180];
  return (
    <svg viewBox="0 0 120 112" className="bz-mesa-svg" aria-hidden="true">
      {ang.map((g, i) => { const [dx, dy, gira] = estado === 'limpiar' ? FUERA[i] : [0, 0, 0]; return (
        <g key={g} transform={`translate(${60 + dx} ${56 + dy}) rotate(${g})`}><rect className="silla" x="-13" y="-50" width="26" height="16" rx="7" transform={`rotate(${gira} 0 -42)`} /></g>
      ); })}
      <circle className="tabla" cx="60" cy="56" r="29" />
      {estado === 'limpiar' && <g className="sucio"><circle cx="76" cy="42" r="7" /><circle cx="76" cy="42" r="3.4" /><circle cx="44" cy="71" r="7" /><circle cx="44" cy="71" r="3.4" /></g>}
      <text x="60" y="64.5" textAnchor="middle">{n}</text>
    </svg>
  );
}
export function Mesas({ e, suc }) {
  const xs = e.op.mesas[suc]; const c = (s) => xs.filter((m) => m.estado === s); const libres = c('libre'); const lugares = libres.reduce((n, m) => n + lugaresDe(m.n), 0);
  return (
    <Panel titulo={`${libres.length} ${libres.length === 1 ? 'mesa libre' : 'mesas libres'} de ${xs.length}`} nota={`${lugares} lugares para sentarse. Toca una mesa para cambiarla: libre, ocupada, por limpiar. El acomodo es de ejemplo: se dibuja el de cada barra.`}
      accion={<div className="bz-mesas-clave"><span><i className="libre" />Libre</span><span><i className="ocupada" />Ocupada, {c('ocupada').length}</span><span><i className="limpiar" />Por limpiar, {c('limpiar').length}</span></div>}>
      <div className="bz-mesas" style={{ '--n': Math.ceil(xs.length / 2) }}>
        {xs.map((m) => { const min = Math.max(1, Math.round((ahoraDe(e) - m.t) / 60000)); return (
          <button key={m.n} type="button" className={m.estado} onClick={() => tocarMesa(suc, m.n)} aria-label={`Mesa ${m.n}, ${{ libre: 'libre', ocupada: `ocupada hace ${min} minutos`, limpiar: 'por limpiar' }[m.estado]}`}>
            <MesaDibujo n={m.n} estado={m.estado} />
            <b>{{ libre: 'Libre', ocupada: `Hace ${min} min`, limpiar: 'Por limpiar' }[m.estado]}</b><em>{lugaresDe(m.n)} lugares</em>
          </button>
        ); })}
      </div>
    </Panel>
  );
}
