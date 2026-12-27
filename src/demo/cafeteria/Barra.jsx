import { useEffect, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { Ban, Check, Clock, Coffee, ScanLine, Smartphone, Receipt, X } from 'lucide-react';
import { activo, atiendoBarra, canjearCafe, empleadoDe, estadoCafe, horaDe, iniciales, quienCobra, socioPorCodigo, textoMods, totalesHoy, useBarista, avanzarPedido, sucursalDe, nombreCorto } from './datos';
import LarryP from './LarryP';
import { CodigoPase, TermoPlano } from './marca';
import { useAhora, useLector } from './comun';
import { CabStaff } from './Staff';
import { ElegirBarra } from './MarcoStaff';
import { BotonEntre } from './Entre';

// ─────────────────────────────────────────────────────────────────────────────
// BARRA — pantalla de cocina para el barista. Los pedidos llegan solos de la
// caja, de la app (con hora de recoger) y de la fila de socios. Tocar avanza:
// Nuevo → Preparando → Listo → Entregado. A la derecha, la fila de socios: se
// lee el QR del pase (app o Wallet) con el lector y, si le toca, se sirve su americano sin pasar
// por caja. Si ya lo tomó, venció o es fuera de horario, lo dice al momento.
// ─────────────────────────────────────────────────────────────────────────────

const COLUMNAS = [
  { id: 'nuevo', titulo: 'Nuevos', accion: 'Empezar' },
  { id: 'preparando', titulo: 'Preparando', accion: 'Listo' },
  { id: 'listo', titulo: 'Listos para entregar', accion: 'Entregado' },
];
const ORIGEN = {
  app: { texto: 'App', Icon: Smartphone },
  caja: { texto: 'Caja', Icon: Receipt },
  termo: { texto: 'Pase', Icon: Coffee },
};

export default function Barra() {
  const e = useBarista();
  const [suc, setSuc] = useState('upaep');
  useEffect(() => atiendoBarra(), []); // mientras esta vista esté abierta, el pedido de la app lo mueves tú
  const ahora = useAhora(1000) + (e.desfase || 0);
  const pedidos = e.pedidos.filter((p) => p.suc === suc && p.estado !== 'entregado');
  const barista = empleadoDe(quienCobra(e, suc, ahora));
  return (
    <div className="bs bs-barra">
      <CabStaff titulo="Barra" suc={suc} e={e} selector={<ElegirBarra suc={suc} alElegir={setSuc} />} derecha={<><BotonEntre key={suc} e={e} suc={suc} quien={barista.id} /><span className="bs-cajero"><i>{iniciales(barista.nombre)}</i>{barista.nombre}</span></>} />
      <div className="bs-kds">
        <LayoutGroup>
          <div className="bs-columnas">
            {COLUMNAS.map((c) => {
              const lista = pedidos.filter((p) => p.estado === c.id).sort((a, b) => (a.recoger || a.t) - (b.recoger || b.t));
              return (
                <section key={c.id} className={`bs-col ${c.id}`}>
                  <header><h2>{c.titulo}</h2><motion.b key={lista.length} initial={{ scale: 1.4 }} animate={{ scale: 1 }}>{lista.length}</motion.b></header>
                  <div className="bs-col-lista">
                    <AnimatePresence mode="popLayout">
                      {lista.map((p) => <Comanda key={p.id} p={p} ahora={ahora} accion={c.accion} />)}
                    </AnimatePresence>
                    {!lista.length && c.id === 'listo' && <div className="bs-col-vacia-larry"><LarryP id="barra-vacia" pose="duerme" filo /></div>}
                    {!lista.length && <p className="bs-col-vacia">{c.id === 'nuevo' ? 'Sin pedidos nuevos' : c.id === 'preparando' ? 'Nada en la máquina' : 'Nada esperando'}</p>}
                  </div>
                </section>
              );
            })}
          </div>
        </LayoutGroup>
        <FilaSocios e={e} suc={suc} quien={barista.id} />
      </div>
    </div>
  );
}

function Comanda({ p, ahora, accion }) {
  const total = Math.max(0, Math.floor((ahora - p.t) / 1000));
  const min = Math.floor(total / 60);
  const urgencia = p.estado === 'listo' ? '' : min >= 6 ? 'tarde' : min >= 3 ? 'medio' : '';
  const o = ORIGEN[p.origen] || ORIGEN.caja;
  const falta = p.recoger ? Math.round((p.recoger - ahora) / 60000) : null;
  return (
    <motion.button
      layout layoutId={p.id} type="button"
      className={`bs-comanda ${p.origen} ${urgencia}`}
      initial={{ opacity: 0, scale: 0.9, y: -10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
      onClick={() => avanzarPedido(p.id)}
    >
      <div className="bs-comanda-cab">
        <span className="bs-origen"><o.Icon size={13} /> {o.texto}{p.folio && p.origen !== 'termo' ? ` ${p.folio}` : ''}</span>
        <span className="bs-tiempo"><Clock size={12} /> {min}:{String(total % 60).padStart(2, '0')}</span>
      </div>
      <b className="bs-comanda-nombre">{p.nombre}</b>
      {p.recoger && p.estado !== 'listo' && <span className={`bs-recoge ${falta <= 2 ? 'ya' : ''}`}>Recoge {horaDe(p.recoger)}{falta > 0 ? `, en ${falta} min` : ', ya viene'}</span>}
      <ul>
        {p.items.map((it, i) => (
          <li key={i}>
            <span>{it.cant > 1 ? `${it.cant}× ` : ''}{it.nombre}{it.gratis ? ' (club)' : ''}</span>
            {textoMods(it.mods) && <em>{textoMods(it.mods)}</em>}
          </li>
        ))}
      </ul>
      {p.nota && <p className="bs-comanda-nota">“{p.nota}”</p>}
      <span className="bs-comanda-accion">{accion} <Check size={14} /></span>
    </motion.button>
  );
}

function FilaSocios({ e, suc, quien }) {
  const [codigo, setCodigo] = useState('');
  const [res, setRes] = useState(null);
  const leer = (c) => {
    const s = socioPorCodigo(e, c);
    const n = Math.random();
    if (!s) { setRes({ ok: false, titulo: 'No es un pase del club', motivo: `El código ${c} no está registrado.`, n }); return; }
    const r = canjearCafe(s.id, suc, quien);
    if (r.ok) { setRes({ ok: true, socio: s, titulo: `¡Sírvele a ${nombreCorto(s.nombre)}!`, motivo: 'Americano en su termo. Ya quedó en Preparando.', n }); return; }
    const vencido = !activo(e, s);
    setRes({ ok: false, socio: s, titulo: r.va ? 'Ya pidió su café de hoy' : r.usado ? 'Ya tomó su café hoy' : vencido ? 'Su club está vencido' : 'Fuera de horario', motivo: r.detalle || r.motivo, n });
  };
  useLector(leer);
  const hoy = totalesHoy(e, suc);
  const andrea = e.socios.find((s) => s.id === 'andrea');
  const st = estadoCafe(e, andrea);
  const ejemplos = [
    andrea,
    e.socios.find((s) => s.suc === suc && !s.cuenta && activo(e, s) && !s.hoy),
    e.socios.find((s) => s.suc === suc && !s.cuenta && activo(e, s) && s.hoy),
    e.socios.find((s) => s.id === 'diego'),
  ].filter(Boolean);
  return (
    <aside className="bs-fila">
      <div className="bs-fila-cab">
        <h2>Fila de socios</h2>
        <p><b>{hoy.gratis}</b> cafés del club hoy en {sucursalDe(suc).nombre}</p>
      </div>
      <AnimatePresence mode="wait">
        {res ? (
          <motion.div key={res.n} className={`bs-veredicto ${res.ok ? 'ok' : 'no'}`} initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ type: 'spring', stiffness: 380, damping: 26 }}>
            <button type="button" className="bs-veredicto-x" onClick={() => setRes(null)} aria-label="Listo"><X size={16} /></button>
            {res.socio
              ? (
                <motion.div initial={res.ok ? { rotate: -14, y: 10 } : { x: -10 }} animate={res.ok ? { rotate: 0, y: 0 } : { x: [10, -8, 6, -4, 0] }} transition={res.ok ? { type: 'spring', stiffness: 220, damping: 10 } : { duration: 0.4 }}>
                  <TermoPlano color={res.socio.termo} size={92} larry={res.socio.termo !== 'marino'} />
                </motion.div>
              )
              : <Ban size={54} />}
            <div className="bs-veredicto-icono">{res.ok ? <Check size={22} /> : <Ban size={20} />}</div>
            <h3>{res.titulo}</h3>
            {res.socio && <p className="quien">{res.socio.nombre}, {res.socio.codigo}</p>}
            <p>{res.motivo}</p>
          </motion.div>
        ) : (
          <motion.div key="espera" className="bs-espera" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="bs-larry-asoma chico"><LarryP id="barra-espera" pose="asoma" inclina={6} /></div>
            <h3>Que acerque su pase al lector</h3>
            <p>El QR de su app o de su Wallet. El café gratis sale directo de aquí, en su termo, sin pasar por caja.</p>
            {!st.ok && !st.usado && <p className="bs-aviso-hora">Ahorita es fuera de horario. En la guía, escoge «8:30 a.m.».</p>}
          </motion.div>
        )}
      </AnimatePresence>
      <form className="bs-lector" onSubmit={(ev) => { ev.preventDefault(); if (codigo.trim()) leer(codigo); setCodigo(''); }}>
        <input value={codigo} onChange={(ev) => setCodigo(ev.target.value)} placeholder="Código del pase…" />
        <button type="submit" className="bs-boton">Leer</button>
      </form>
      <div className="bs-pruebas compacto">
        <span>Pases de prueba</span>
        {ejemplos.map((s) => (
          <button key={s.id} type="button" onClick={() => leer(s.codigo)}>
            <span className="bs-qr-mini"><CodigoPase codigo={s.codigo} size={24} /></span>
            <div><b>{s.nombre}</b><em>{s.codigo}. {estadoCafe(e, s).equipo}</em></div>
          </button>
        ))}
      </div>
    </aside>
  );
}
