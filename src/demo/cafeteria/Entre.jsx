import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, MessageCircle, Send } from 'lucide-react';
import { INSUMOS, SUCURSALES, fechaCorta, horaDe, iniciales, inicioDia, insumosAlerta, nombreCorto, sucursalDe } from './datos';
import { CANALES, PASOS_TRASPASO, cantidadDe, colchon, leerCanal, mandarMensaje, mensajesDe, moverTraspaso, pedirTraspaso, quienDe, sinLeer, sinLeerTotal } from './operacion';
import { Ventana, avisar } from './comun';
import { Panel } from './MarcoStaff';
import Pin from './Pines';
import Envase from './Envase';
import './equipo.css';

// ENTRE BARRAS: qué hay en cada una, pedirlo, seguir el envío y platicarlo.
// La misma pieza sale en Caja y Barra (en ventana) y en Encargado y Dueño (sección).

// ── ¿Quién tiene? ───────────────────────────────────────────────────────────
// Cada quien ve lo que necesita para resolver, no todo el inventario de las demás:
// · Caja y Barra: lo suyo, y de las otras barras solo si le pueden ayudar.
// · Encargado: además, cuánto le puede prestar cada una.
// · Dueño: las 4 completas (`Matriz`).
const estadoDe = (d) => (d < 1.5 ? 'critico' : d < 3 ? 'bajo' : 'bien');
const paraCuanto = (d) => (d < 1 ? 'Se acaba hoy' : d < 1.5 ? 'Se acaba mañana' : d < 10 ? `Para ${Math.floor(d)} días` : 'Más de 10 días');
const PUEDE = { si: 'Te puede ayudar', poco: 'Le alcanza para un poco', no: 'Ahorita no le alcanza' };

export function QuienTiene({ e, suc, quien, detalle = false, alChat }) {
  const mios = insumosAlerta(e, suc);
  const [ins, setIns] = useState(mios[0].id); const [pide, setPide] = useState(null); const panel = useRef(null);
  const mio = mios.find((i) => i.id === ins); const I = INSUMOS[ins];
  const otras = SUCURSALES.filter((s) => s.id !== suc).map((s) => { const presta = Math.floor(colchon(e, s.id, ins)); return { ...s, presta, puede: presta >= I.uso * sucursalDe(suc).peso * 0.5 ? 'si' : presta > (I.u === 'pz' ? 20 : 100) ? 'poco' : 'no' }; }).sort((a, b) => b.presta - a.presta);
  const nadie = otras.every((o) => o.puede === 'no');
  const elegir = (id) => { setIns(id); if (window.innerWidth < 900) panel.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); };
  return (
    <div className="be-quien">
      <section>
        <h3>¿Qué te falta?</h3>
        <div className="be-quien-rejilla">
          {mios.map((i) => <button key={i.id} type="button" className={`${estadoDe(i.dias)} ${i.id === ins ? 'activo' : ''}`} aria-pressed={i.id === ins} onClick={() => elegir(i.id)}><Envase ins={i.id} dias={i.dias} size={46} /><b>{i.nombre.split(' (')[0]}</b><em>{paraCuanto(i.dias)}</em></button>)}
        </div>
      </section>
      <section className="be-quien-panel" ref={panel}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={ins} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
            <header><Envase ins={ins} dias={mio.dias} size={64} /><div><h3>{I.nombre.split(' (')[0]}</h3><p>En tu barra: {mio.dias < 1.5 ? paraCuanto(mio.dias).toLowerCase() : `${paraCuanto(mio.dias).toLowerCase()}`}{detalle && `, quedan ${cantidadDe(ins, mio.hay)}`}.</p></div></header>
            <ul>
              {otras.map((o) => (
                <li key={o.id} className={o.puede}>
                  <Pin suc={o.id} size={56} puesto={o.puede !== 'no'} />
                  <div><b>{o.nombre}</b><em>{detalle && o.puede !== 'no' ? `Te puede prestar ${cantidadDe(ins, o.presta)}` : PUEDE[o.puede]}</em></div>
                  {o.puede !== 'no' && <button type="button" className="be-b negro" onClick={() => setPide({ ins, de: o.id })}>Pedir</button>}
                </li>
              ))}
            </ul>
            {alChat && <button type="button" className={`be-b ${nadie ? 'negro' : ''} be-quien-todas`} onClick={() => { mandarMensaje('todas', quien, `¿Alguien tiene ${I.nombre.split(' (')[0].toLowerCase()}? En ${sucursalDe(suc).nombre} ${mio.dias < 1.5 ? 'ya casi se acaba' : 'nos queda poco'}.`, suc); alChat(); }}><MessageCircle size={17} />Preguntar a todas en el chat</button>}
            <p className="be-quien-nota">{detalle ? 'De las otras barras ves lo que te pueden prestar sin quedarse cortas, no su inventario.' : 'De las otras barras solo ves si te pueden ayudar. Cuánto tienen lo saben su encargado y el dueño.'}</p>
          </motion.div>
        </AnimatePresence>
      </section>
      {pide && <PedirAOtra e={e} {...pide} para={suc} quien={quien} detalle={detalle} alCerrar={() => setPide(null)} />}
    </div>
  );
}

// ── las 4 barras completas (solo Dueño) ─────────────────────────────────────
export function Matriz({ e, suc }) {
  const [todo, setTodo] = useState(false); const [pide, setPide] = useState(null);
  const dias = Object.fromEntries(SUCURSALES.map((s) => [s.id, Object.fromEntries(insumosAlerta(e, s.id).map((i) => [i.id, i.dias]))]));
  const peor = (ins) => Math.min(...(suc ? [suc] : SUCURSALES.map((s) => s.id)).map((id) => dias[id][ins]));
  const orden = Object.keys(INSUMOS).sort((a, b) => peor(a) - peor(b)); const urge = orden.filter((x) => peor(x) < 3);
  const ver = todo || !urge.length ? orden : urge;
  // lo que se puede arreglar hoy: a quien se le acaba, con la barra que más le puede prestar
  const envios = SUCURSALES.filter((s) => !suc || s.id === suc).flatMap((s) => orden.filter((x) => dias[s.id][x] < 1.5).map((ins) => {
    const de = SUCURSALES.filter((o) => o.id !== s.id).map((o) => ({ id: o.id, presta: colchon(e, o.id, ins) })).sort((a, b) => b.presta - a.presta)[0];
    const ya = e.op.traspasos.some((t) => t.para === s.id && t.ins === ins && !['recibido', 'rechazado'].includes(t.estado));
    return { para: s.id, ins, de: de.id, presta: de.presta, ya };
  })).filter((x) => x.presta > INSUMOS[x.ins].uso * 0.3).slice(0, 4);
  return (
    <>
      {envios.length > 0 && <Panel className="mostaza" titulo="Se arregla con un envío"><div className="be-arreglos">{envios.map((x) => (
        <div key={x.para + x.ins}><Envase ins={x.ins} dias={dias[x.para][x.ins]} size={40} /><div><b>{INSUMOS[x.ins].nombre.split(' (')[0]} para {sucursalDe(x.para).nombre}</b><em>{paraCuanto(dias[x.para][x.ins])}. {sucursalDe(x.de).nombre} puede mandar {cantidadDe(x.ins, x.presta)}.</em></div>{x.ya ? <span className="be-ya">Ya lo pidieron</span> : <button type="button" className="be-b negro" onClick={() => setPide(x)}>Pedir envío</button>}</div>
      ))}</div></Panel>}
      <Panel titulo="Existencias" accion={urge.length > 0 && urge.length < orden.length && <button type="button" className="be-b" onClick={() => setTodo((x) => !x)}>{todo ? 'Solo lo que urge' : `Ver los ${orden.length}`}</button>}>
        <div className="be-matriz-env">
          <table className="be-matriz">
            <thead><tr><th>Insumo</th>{SUCURSALES.map((s) => <th key={s.id} className={s.id === suc ? 'mia' : ''}><span><Pin suc={s.id} size={34} />{s.nombre}</span></th>)}</tr></thead>
            <tbody>{ver.map((ins) => (
              <tr key={ins}><th><span><Envase ins={ins} dias={peor(ins)} size={30} />{INSUMOS[ins].nombre.split(' (')[0]}</span></th>
                {SUCURSALES.map((s) => { const d = dias[s.id][ins]; return <td key={s.id} data-t={s.nombre} className={`${estadoDe(d)} ${suc && s.id !== suc ? 'otra' : ''}`}><b>{cantidadDe(ins, e.insumos[s.id][ins])}</b><i><u style={{ width: `${Math.max(4, Math.min(100, (d / 7) * 100))}%` }} /></i><em>{paraCuanto(d)}</em></td>; })}
              </tr>
            ))}</tbody>
          </table>
        </div>
        {!todo && urge.length > 0 && <p className="bs-nota">Aquí sale lo que en alguna barra dura menos de 3 días. La barra llena es una semana.</p>}
      </Panel>
      {pide && <PedirAOtra e={e} ins={pide.ins} de={pide.de} para={pide.para} quien="dueno" detalle alCerrar={() => setPide(null)} />}
    </>
  );
}

function PedirAOtra({ e, ins, de, para: fija, quien, detalle, alCerrar }) {
  const I = INSUMOS[ins]; const tope = Math.floor(colchon(e, de, ins));
  const paso = I.u === 'pz' ? 50 : I.uso > 1000 ? 1000 : 100;
  const [cant, setCant] = useState(Math.min(tope, Math.max(paso, Math.round((I.uso * 0.8) / paso) * paso)));
  const [para, setPara] = useState(fija || SUCURSALES.find((s) => s.id !== de).id);
  const [nota, setNota] = useState('');
  return (
    <Ventana titulo={`Pedir ${I.nombre.toLowerCase()}`} alCerrar={alCerrar} ancho={460}>
      <div className="bs-forma">
        <p className="be-ruta"><span><Pin suc={de} size={44} /><b>{sucursalDe(de).nombre}</b></span><ArrowRight size={18} /><span><Pin suc={para} size={44} /><b>{sucursalDe(para).nombre}</b></span></p>
        {!fija && <div className="bs-grupo"><span>¿Para qué barra?</span><div>{SUCURSALES.filter((s) => s.id !== de).map((s) => <button key={s.id} type="button" className={para === s.id ? 'activo' : ''} onClick={() => setPara(s.id)}>{s.nombre}</button>)}</div></div>}
        <div className="be-cuanto">
          <button type="button" onClick={() => setCant((c) => Math.max(Math.min(paso, tope), c - paso))} aria-label="Menos">−</button>
          <b>{cantidadDe(ins, cant)}</b>
          <button type="button" onClick={() => setCant((c) => Math.min(tope, c + paso))} aria-label="Más">+</button>
        </div>
        <p className="bs-nota centro">{detalle ? `Puede mandar hasta ${cantidadDe(ins, tope)} sin quedarse corta.` : cant >= tope ? 'Hasta aquí le alcanza para prestarte.' : `Te dura ${Math.max(1, Math.round(cant / (I.uso * sucursalDe(para).peso)))} ${Math.round(cant / (I.uso * sucursalDe(para).peso)) > 1 ? 'días' : 'día'}, más o menos.`}</p>
        <label className="bs-campo">Nota (si quieres)<input value={nota} onChange={(ev) => setNota(ev.target.value)} placeholder="Ej. lo necesito antes de las 2" /></label>
        <button type="button" className="bs-boton grande" disabled={cant <= 0} onClick={() => { const f = pedirTraspaso({ de, para, ins, cant, pide: quien, nota: nota.trim() }); alCerrar(); avisar(`Pedido ${f} enviado a ${sucursalDe(de).nombre}`); }}>Pedir a {sucursalDe(de).nombre}</button>
      </div>
    </Ventana>
  );
}

// ── envíos ──────────────────────────────────────────────────────────────────
const RUTA = ['pedido', 'aceptado', 'camino', 'recibido'];
export function Envios({ e, suc, quien }) {
  const xs = e.op.traspasos.filter((x) => !suc || x.de === suc || x.para === suc).slice(0, 12);
  if (!xs.length) return <p className="bs-nota">No hay envíos entre barras.</p>;
  return (
    <div className="be-envios">
      <AnimatePresence initial={false}>
        {xs.map((x) => {
          const i = RUTA.indexOf(x.estado); const da = !suc || x.de === suc; const recibe = !suc || x.para === suc;
          return (
            <motion.article key={x.id} layout initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className={x.estado}>
              <header><Envase ins={x.ins} size={34} /><b>{cantidadDe(x.ins, x.cant)} de {INSUMOS[x.ins].nombre.toLowerCase()}</b><em>{x.folio}{x.t < inicioDia(0) ? `, ${fechaCorta(x.t)}` : ''}</em></header>
              <p className="be-ruta chica"><Pin suc={x.de} size={30} />{sucursalDe(x.de).nombre}<ArrowRight size={15} /><Pin suc={x.para} size={30} />{sucursalDe(x.para).nombre}</p>
              {x.nota && <p className="bs-nota">{x.nota}</p>}
              {x.estado === 'rechazado' ? <p className="be-rechazo">{PASOS_TRASPASO.rechazado}</p> : (
                <ol>{RUTA.map((r, k) => { const p = x.pasos.find((y) => y.estado === r); return <li key={r} className={k <= i ? 'si' : ''}><i>{k <= i && <Check size={11} strokeWidth={3.5} />}</i><span>{PASOS_TRASPASO[r]}</span><em>{p ? horaDe(p.t) : ''}</em></li>; })}</ol>
              )}
              {quien && <footer>
                {x.estado === 'pedido' && da && <><button type="button" className="bs-boton suave" onClick={() => moverTraspaso(x.id, 'rechazado', quien)}>No me alcanza</button><button type="button" className="bs-boton" onClick={() => moverTraspaso(x.id, 'aceptado', quien)}>Sí, lo preparo</button></>}
                {x.estado === 'aceptado' && da && <button type="button" className="bs-boton" onClick={() => moverTraspaso(x.id, 'camino', quien)}>Ya salió</button>}
                {x.estado === 'camino' && recibe && <button type="button" className="bs-boton teal" onClick={() => { moverTraspaso(x.id, 'recibido', quien); avisar('Recibido: ya está en tu inventario'); }}>Ya llegó</button>}
              </footer>}
            </motion.article>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

// ── chat interno ────────────────────────────────────────────────────────────
export function Chat({ e, quien, suc, inicial = 'todas' }) {
  const canales = CANALES.filter((c) => (c.id !== 'equipo' || suc) && (c.id !== 'encargados' || quien === 'dueno' || ['e1', 'e5', 'e8', 'e11'].includes(quien)));
  const [canal, setCanal] = useState(inicial);
  const [texto, setTexto] = useState('');
  const caja = useRef(null);
  const ms = mensajesDe(e, canal, suc); const n = ms.length;
  const pendientes = sinLeer(e, quien, canal, suc);
  useEffect(() => { if (pendientes) leerCanal(quien, canal); }, [pendientes, quien, canal]);
  useEffect(() => { const c = caja.current; if (c) c.scrollTo({ top: c.scrollHeight, behavior: 'smooth' }); }, [n, canal]);
  const mandar = (t) => { if (!t.trim()) return; mandarMensaje(canal, quien, t, suc); setTexto(''); };
  return (
    <div className="be-chat">
      <nav>
        {canales.map((c) => { const s = c.id === canal ? 0 : sinLeer(e, quien, c.id, suc); return <button key={c.id} type="button" className={canal === c.id ? 'activo' : ''} onClick={() => setCanal(c.id)}><b>{c.nombre}</b><em>{c.sub}</em>{s > 0 && <i>{s}</i>}</button>; })}
      </nav>
      <div className="be-chat-hilo">
        <div className="be-chat-msgs" ref={caja}>
          {ms.map((m, i) => {
            const yo = m.de === quien; const sigue = ms[i - 1]?.de === m.de && m.t - ms[i - 1].t < 600000;
            const tr = m.folio && e.op.traspasos.find((x) => x.folio === m.folio);
            const dia = inicioDia(0, m.t); const nuevoDia = !i || inicioDia(0, ms[i - 1].t) !== dia;
            return (
              <div key={m.id}>
                {nuevoDia && <p className="be-chat-dia">{dia === inicioDia(0) ? 'Hoy' : dia === inicioDia(-1) ? 'Ayer' : fechaCorta(dia)}</p>}
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`be-msg ${yo ? 'yo' : ''} ${sigue ? 'sigue' : ''}`}>
                  {!yo && <i>{sigue ? '' : iniciales(quienDe(m.de))}</i>}
                  <div>{!yo && !sigue && <b>{nombreCorto(quienDe(m.de))}</b>}<p>{m.texto}</p>{tr && <span className="be-msg-folio">{tr.folio}, {PASOS_TRASPASO[tr.estado].toLowerCase()}</span>}<em>{horaDe(m.t)}</em></div>
                </motion.div>
              </div>
            );
          })}
        </div>
        {canal !== 'equipo' && <div className="be-chat-atajos">{['¿Quién tiene leche entera?', '¿Alguien tiene vasos fríos?', '¿Quién tiene matcha?'].map((t) => <button key={t} type="button" onClick={() => mandar(t)}>{t}</button>)}</div>}
        <form onSubmit={(ev) => { ev.preventDefault(); mandar(texto); }}>
          <input value={texto} onChange={(ev) => setTexto(ev.target.value)} placeholder="Escribe un mensaje" />
          <button type="submit" disabled={!texto.trim()} aria-label="Enviar"><Send size={18} /></button>
        </form>
      </div>
    </div>
  );
}

// ── todo junto en ventana (Caja y Barra) ────────────────────────────────────
export function BotonEntre({ e, suc, quien }) {
  const [abierto, setAbierto] = useState(false); const [v, setV] = useState('hay');
  const n = sinLeerTotal(e, quien, suc);
  return (
    <>
      <button type="button" className="be-boton-entre" onClick={() => setAbierto(true)}>Otras barras{n > 0 && <i>{n}</i>}</button>
      {abierto && (
        <Ventana titulo="Otras barras" alCerrar={() => setAbierto(false)} ancho={980} className="be-ventana">
          <div className="bs-segmento">{[['hay', '¿Quién tiene?'], ['envios', 'Envíos'], ['chat', 'Chat']].map(([id, t]) => <button key={id} type="button" className={v === id ? 'activo' : ''} onClick={() => setV(id)}>{t}</button>)}</div>
          {v === 'hay' && <QuienTiene e={e} suc={suc} quien={quien} alChat={() => setV('chat')} />}
          {v === 'envios' && <Envios e={e} suc={suc} quien={quien} />}
          {v === 'chat' && <Chat e={e} suc={suc} quien={quien} />}
        </Ventana>
      )}
    </>
  );
}
