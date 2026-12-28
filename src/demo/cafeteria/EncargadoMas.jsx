import { useState } from 'react';
import { Camera } from 'lucide-react';
import { DIA, EQUIPO, INSUMOS, cancelarTicket, dinero, dinero2, fechaCorta, habil, horaDe, inicioDia, insumosAlerta, itemDe, nombreCorto, registrarMerma, sucursalDe } from './datos';
import {
  MOTIVOS_MERMA, PROVEEDORES, cantidadDe, compraSugerida, guardarConteo, indicadores, listaDeHoy, medidaDe, moverEspecial, nuevoEspecial, pedirAutorizacion,
  prediccion, quienDe, recibirCompra, reloj, responderCambio, tirarCaducado,
} from './operacion';
import { Ventana, avisar } from './comun';
import { Panel, Partes, Vacio } from './MarcoStaff';
import Asistencia from './Asistencia';
import Lista from './Limpieza';
import { tareasDe } from './listas';
import { Incidencias, Tareas } from './Encargado';
import { Barras } from './Graficas';
import Envase from './Envase';
import { Turnos } from './EquipoPiezas';
import { Opiniones, PromosBarra } from './ClientesPiezas';
import { Agotados, LoQueHay } from './InventarioBarra';

// Las tres secciones grandes del Encargado: Inventario, Equipo y Clientes.
const cuando = (t) => (t < inicioDia(0) ? fechaCorta(t) : horaDe(t)); const Mayus = (t) => t.replace(/^./, (c) => c.toUpperCase());

// foto de evidencia: se achica antes de guardarla (el almacén de la demo es chico)
const achicar = (archivo) => new Promise((si, no) => {
  const img = new Image(); const url = URL.createObjectURL(archivo);
  img.onload = () => { const k = Math.min(1, 320 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); si(c.toDataURL('image/jpeg', 0.6)); };
  img.onerror = no; img.src = url;
});

// ── inventario ──────────────────────────────────────────────────────────────
export function Inventario({ e, suc, quien, parte, setParte, ir }) {
  const [merma, setMerma] = useState(null); const xs = insumosAlerta(e, suc);
  const cad = e.op.caducidades.filter((c) => c.suc === suc).sort((a, b) => a.vence - b.vence); const vienen = e.op.compras.filter((c) => c.suc === suc && c.estado === 'pedida');
  return (
    <>
      <Partes titulo="Inventario" bajada="Cada bebida vendida descuenta su receta: café, leche, vaso." parte={parte} setParte={setParte} derecha={<button type="button" className="be-b negro" onClick={() => setMerma(xs[0].id)}>Registrar merma</button>}
        partes={[['hay', 'Lo que hay'], ['compras', 'Compras', vienen.length], ['conteo', 'Conteo físico'], ['caduca', 'Caducidad', cad.filter((c) => c.vence <= inicioDia(0)).length], ['mermas', 'Mermas'], ['agotados', 'Agotados']]} />
      {parte === 'hay' && <LoQueHay xs={xs} suc={suc} ir={ir} />}
      {parte === 'compras' && <Compras e={e} suc={suc} quien={quien} vienen={vienen} />}
      {parte === 'conteo' && <Conteo e={e} suc={suc} quien={quien} />}
      {parte === 'caduca' && <Panel titulo="Lo que caduca primero" nota="Lo más viejo al frente. Lo que ya no sirve se va a merma y se descuenta.">
        <div>{cad.map((c) => { const d = Math.round((c.vence - inicioDia(0)) / DIA); return <div key={c.id} className="be-fila junta"><Envase ins={c.ins} dias={d <= 0 ? 0.5 : 7} size={32} /><div><b>{INSUMOS[c.ins].nombre}</b><em>{cantidadDe(c.ins, c.cant)}. <span className={d <= 0 ? 'bz-mal' : ''}>{d <= 0 ? 'Caduca hoy' : d === 1 ? 'Caduca mañana' : `Caduca en ${d} días`}</span></em></div><button type="button" className="be-b" onClick={() => { tirarCaducado(c.id, quien); avisar('Se descontó y quedó como merma'); }}>Pasar a merma</button></div>; })}{!cad.length && <Vacio>Nada por caducar.</Vacio>}</div>
      </Panel>}
      {parte === 'mermas' && <Mermas e={e} suc={suc} />}
      {parte === 'agotados' && <Agotados e={e} suc={suc} quien={quien} />}
      {merma && <VentanaMerma e={e} suc={suc} quien={quien} inicial={merma} alCerrar={() => setMerma(null)} />}
    </>
  );
}

function VentanaMerma({ e, suc, quien, inicial, alCerrar }) {
  const [ins, setIns] = useState(inicial); const [cant, setCant] = useState(''); const [motivo, setMotivo] = useState(MOTIVOS_MERMA[0]); const [foto, setFoto] = useState(null); const { u, k } = medidaDe(ins); const n = parseFloat(cant) * k;
  return (
    <Ventana titulo="Registrar merma" alCerrar={alCerrar} ancho={560}>
      <form className="bs-forma" onSubmit={(ev) => { ev.preventDefault(); registrarMerma(suc, ins, n, motivo.toLowerCase(), quien, foto); alCerrar(); avisar('Merma registrada'); }}>
        <div className="bs-grupo"><span>¿Qué fue?</span><div>{Object.entries(INSUMOS).map(([id, i]) => <button key={id} type="button" className={ins === id ? 'activo' : ''} onClick={() => setIns(id)}>{i.nombre}</button>)}</div></div>
        <label className="bs-campo">Cantidad en {u === 'pz' ? 'piezas' : u}, hay {cantidadDe(ins, e.insumos[suc][ins])}<input inputMode="decimal" value={cant} onChange={(ev) => setCant(ev.target.value.replace(/[^\d.]/g, ''))} /></label>
        <div className="bs-grupo"><span>Motivo</span><div>{MOTIVOS_MERMA.map((m) => <button key={m} type="button" className={motivo === m ? 'activo' : ''} onClick={() => setMotivo(m)}>{m}</button>)}</div></div>
        <div className="be-foto">{foto && <img src={foto} alt="Evidencia" />}<label className="be-b"><Camera size={17} />{foto ? 'Cambiar foto' : 'Agregar foto'}<input type="file" accept="image/*" onChange={async (ev) => { const f = ev.target.files?.[0]; if (f) try { setFoto(await achicar(f)); } catch { avisar('Esa foto no se pudo leer'); } }} /></label></div>
        <button className="bs-boton grande" disabled={!(n > 0) || n > e.insumos[suc][ins]}>Registrar{n > 0 ? `, ${dinero2(n * INSUMOS[ins].costo)}` : ''}</button>
      </form>
    </Ventana>
  );
}

export function Mermas({ e, suc }) {
  const xs = e.mermas.filter((m) => !suc || m.suc === suc); const valor = (m) => m.cant * INSUMOS[m.ins].costo;
  const suma = (de) => Object.entries(xs.reduce((o, m) => ({ ...o, [de(m)]: (o[de(m)] || 0) + valor(m) }), {})).sort((a, b) => b[1] - a[1]).map(([n, v]) => ({ n, v, t: dinero(v) })); const total = xs.reduce((n, m) => n + valor(m), 0);
  return (
    <div className="be-dos">
      <Panel titulo={xs.length ? `${dinero(total)} en merma` : 'Mermas'} nota="Lo que se tiró, a lo que costó."><div>{xs.slice(0, 15).map((m) => <div key={m.id} className="be-fila">{m.foto ? <img className="be-mini" src={m.foto} alt="Evidencia" /> : <Envase ins={m.ins} dias={7} size={32} />}<div><b>{cantidadDe(m.ins, m.cant)} de {INSUMOS[m.ins].nombre.toLowerCase()}</b><em>{Mayus(m.motivo)}. {suc ? '' : `${sucursalDe(m.suc).nombre}, `}{cuando(m.t)}{m.emp ? `, ${nombreCorto(quienDe(m.emp))}` : ''}</em></div><strong>{dinero2(valor(m))}</strong></div>)}{!xs.length && <Vacio>Sin mermas.</Vacio>}</div></Panel>
      <div><Panel titulo="Por qué se pierde"><Barras xs={suma((m) => Mayus(m.motivo))} /></Panel>{!suc && <Panel titulo="En qué barra"><Barras xs={suma((m) => sucursalDe(m.suc).nombre)} /></Panel>}</div>
    </div>
  );
}

function Compras({ e, suc, quien, vienen }) {
  const [recibe, setRecibe] = useState(null); const sug = compraSugerida(e, suc).filter((i) => i.paq > 0); const [paq, setPaq] = useState({});
  const P = prediccion(e, suc); const provs = PROVEEDORES.map((p) => ({ ...p, xs: sug.filter((i) => i.prov === p.id) })).filter((p) => p.xs.length);
  const cuantos = (i) => paq[i.id] ?? i.paq;
  const pedida = (p) => e.op.autorizaciones.some((a) => a.suc === suc && a.tipo === 'compra' && a.estado === 'pendiente' && a.datos?.prov === p.id);
  return (
    <>
      {vienen.map((c) => <Panel key={c.id} className="mostaza" titulo={`${c.folio} viene en camino`} nota={`${PROVEEDORES.find((p) => p.id === c.prov).nombre}: ${c.items.map((i) => `${cantidadDe(i.ins, i.cant)} de ${INSUMOS[i.ins].nombre.toLowerCase()}`).join(', ')}`} accion={<button type="button" className="be-b negro" onClick={() => setRecibe(c)}>Recibir</button>} />)}
      <div className="be-dos">
        <Panel titulo="Qué comprar" nota={`Para los ${P.reduce((n, d) => n + d.tickets, 0).toLocaleString('es-MX')} tickets que se esperan en 7 días.`}>
          {provs.map((p) => { const total = p.xs.reduce((n, i) => n + cuantos(i) * i.paquete * i.costo, 0); return (
            <div key={p.id}><div className="be-fila"><div><b>{p.nombre}</b><em>Entrega: {p.dias.toLowerCase()}</em></div><button type="button" className="be-b negro" disabled={!total || pedida(p)} onClick={() => { const items = p.xs.filter((i) => cuantos(i)).map((i) => ({ ins: i.id, cant: cuantos(i) * i.paquete })); pedirAutorizacion({ suc, tipo: 'compra', titulo: items.map((i) => `${cantidadDe(i.ins, i.cant)} de ${INSUMOS[i.ins].nombre.toLowerCase()}`).join(', '), detalle: `${p.nombre}.`, monto: Math.round(total), pide: quien, datos: { items, prov: p.id } }); avisar('Solicitud enviada al dueño'); }}>{pedida(p) ? 'Esperando al dueño' : `Solicitar, ${dinero(total)}`}</button></div>
              {p.xs.map((i) => <div key={i.id} className="be-fila"><Envase ins={i.id} dias={i.dias} size={30} /><div>{i.nombre}<em>Hay {cantidadDe(i.id, i.hay)}, se ocupan {cantidadDe(i.id, i.ocupa)}</em></div><div className="be-acciones" style={{ alignItems: 'center' }}><button type="button" className="be-b" aria-label="Menos" onClick={() => setPaq({ ...paq, [i.id]: Math.max(0, cuantos(i) - 1) })}>−</button><strong className="bz-cuantos">{cantidadDe(i.id, cuantos(i) * i.paquete)}</strong><button type="button" className="be-b" aria-label="Más" onClick={() => setPaq({ ...paq, [i.id]: cuantos(i) + 1 })}>+</button></div></div>)}</div>
          ); })}{!provs.length && <Vacio>Alcanza para toda la semana.</Vacio>}
        </Panel>
        <Panel titulo="Lo que se espera vender" nota="Sale del mismo día en semanas pasadas y de la temporada."><Barras xs={P.map((d) => ({ n: new Date(d.dia).toLocaleDateString('es-MX', { weekday: 'long' }).replace(/^./, (c) => c.toUpperCase()), v: d.tickets, t: d.tickets ? `${d.tickets}` : 'Cerrado' }))} /></Panel>
      </div>
      {recibe && <Recibir e={e} suc={suc} quien={quien} c={recibe} alCerrar={() => setRecibe(null)} />}
    </>
  );
}

const FRIOS = ['leche', 'vegetal', 'fruta']; // lo que llega frío lleva termómetro
function Recibir({ e, suc, quien, c, alCerrar }) {
  const [listo, setListo] = useState(false); const [llego, setLlego] = useState(() => Object.fromEntries(c.items.map((i) => [i.ins, String(i.cant / medidaDe(i.ins).k)])));
  const [omite] = useState(() => (c.items.some((i) => FRIOS.includes(i.ins)) ? undefined : ['temp'])); const firmada = listaDeHoy(e, suc, 'recepcion');
  return (
    <Ventana titulo={`Recibir ${c.folio}`} alCerrar={alCerrar} ancho={listo ? 500 : 860} className="be-ventana">
      {!listo ? <Lista e={e} suc={suc} tipo="recepcion" emp={quien} omite={omite} norma boton="Firmar y contar" alFirmar={() => setListo(true)} /> : (
        <form className="bs-forma" onSubmit={(ev) => { ev.preventDefault(); recibirCompra(c.id, Object.fromEntries(Object.entries(llego).map(([k, v]) => [k, Math.round((parseFloat(v) || 0) * medidaDe(k).k)])), quien); alCerrar(); avisar('Ya está en tu inventario'); }}>
          <p>Firmada por {nombreCorto(quienDe(firmada?.emp || quien))}{firmada ? `, ${tareasDe(firmada).length} puntos revisados` : ''}. ¿Cuánto llegó?</p>
          <div className="be-lineas">{c.items.map((i) => <label key={i.ins}><span className="bz-que"><Envase ins={i.ins} dias={7} size={28} />{INSUMOS[i.ins].nombre}</span><em>Pediste {cantidadDe(i.ins, i.cant)}</em><input inputMode="decimal" value={llego[i.ins]} onChange={(ev) => setLlego({ ...llego, [i.ins]: ev.target.value.replace(/[^\d.]/g, '') })} /><em>{medidaDe(i.ins).u}</em></label>)}</div>
          <button className="bs-boton grande">Meter al inventario</button>
        </form>)}
    </Ventana>
  );
}

function Conteo({ e, suc, quien }) {
  const [c, setC] = useState({}); const [res, setRes] = useState(null); const llenos = Object.entries(c).filter(([, v]) => v !== ''); const antes = e.op.conteos.filter((x) => x.suc === suc);
  const guardar = () => { setRes(guardarConteo(suc, Object.fromEntries(llenos.map(([k, v]) => [k, Math.round((parseFloat(v) || 0) * medidaDe(k).k)])), quien)); setC({}); avisar('Conteo guardado'); };
  return (
    <div className="be-dos">
      <Panel titulo="Cuenta lo que ves" nota="No te decimos cuánto debería haber hasta que guardes. Puedes contar solo algunos." accion={<button type="button" className="bs-link" onClick={() => setC(Object.fromEntries(Object.keys(INSUMOS).map((k, i) => [k, String(+(e.insumos[suc][k] * (i === 1 ? 0.96 : i === 9 ? 0.98 : 1) / medidaDe(k).k).toFixed(medidaDe(k).k > 1 ? 1 : 0))])))}>Llenar para la demo</button>}>
        <div className="be-lineas">{Object.entries(INSUMOS).map(([id, i]) => <label key={id}><span className="bz-que"><Envase ins={id} dias={7} size={28} />{i.nombre}</span><em /><input inputMode="decimal" value={c[id] ?? ''} placeholder="0" onChange={(ev) => setC({ ...c, [id]: ev.target.value.replace(/[^\d.]/g, '') })} /><em>{medidaDe(id).u}</em></label>)}</div>
        <button type="button" className="bs-boton grande" disabled={!llenos.length} onClick={guardar}>Guardar conteo{llenos.length ? ` de ${llenos.length}` : ''}</button>
      </Panel>
      <div>
        {res && <Panel className={res.lineas.length ? 'mostaza' : 'teal'} titulo={res.lineas.length ? `${res.valor < 0 ? 'Faltan' : 'Sobran'} ${dinero2(Math.abs(res.valor))}` : 'Todo cuadró'}><div>{res.lineas.map((l) => <div key={l.ins} className="be-fila"><div><b>{INSUMOS[l.ins].nombre}</b><em>Debía haber {cantidadDe(l.ins, l.habia)}</em></div><strong>{l.dif > 0 ? '+' : '−'}{cantidadDe(l.ins, Math.abs(l.dif))}</strong></div>)}</div></Panel>}
        <Panel titulo="Conteos anteriores"><div>{antes.slice(0, 6).map((x) => <div key={x.id} className="be-fila"><div><b>{x.lineas.length ? `${x.lineas.length} con diferencia` : 'Todo cuadró'}</b><em>{cuando(x.t)}, {nombreCorto(quienDe(x.quien))}</em></div><strong>{dinero2(x.valor)}</strong></div>)}{!antes.length && <Vacio>Este sería el primero.</Vacio>}</div></Panel>
      </div>
    </div>
  );
}

// ── equipo ──────────────────────────────────────────────────────────────────
export function Equipo({ e, suc, quien, parte, setParte }) {
  const cambios = e.op.cambios.filter((c) => EQUIPO.find((p) => p.id === c.emp).suc === suc); const pend = cambios.filter((c) => c.estado === 'pendiente'); const T = { m: 'mañana', t: 'tarde' };
  return (
    <>
      <Partes titulo="Equipo" parte={parte} setParte={setParte} partes={[['asistencia', 'Asistencia'], ['turnos', 'Turnos', pend.length], ['tareas', 'Tareas']]} />
      {parte === 'asistencia' && <Asistencia e={e} suc={suc} />}
      {parte === 'turnos' && <>
        {pend.map((c) => <Panel key={c.id} className="mostaza" titulo={`${nombreCorto(quienDe(c.emp))} pide cambiar su turno`} nota={`${fechaCorta(c.dia)}: de la ${T[c.de]} a la ${T[c.a]}. ${c.motivo}.`} accion={<div className="be-acciones"><button type="button" className="be-b" onClick={() => responderCambio(c.id, false, quien)}>No se puede</button><button type="button" className="be-b negro" onClick={() => { responderCambio(c.id, true, quien); avisar('Aprobado: ya está en los turnos'); }}>Aprobar</button></div>} />)}
        <Turnos e={e} suc={suc} />
      </>}
      {parte === 'tareas' && <div className="be-dos"><Tareas e={e} suc={suc} /><Panel titulo="Cómo van"><div>{EQUIPO.filter((p) => p.suc === suc).map((p) => { const i = indicadores(e, p.id); return <div key={p.id} className="be-fila"><div><b>{p.nombre}</b><em>{i.tareas ? `${i.hechas} de ${i.tareas} tareas` : 'Sin tareas'}, {i.listas} listas firmadas</em></div><strong>{i.puntual}% a tiempo</strong></div>; })}</div></Panel></div>}
    </>
  );
}

// ── clientes ────────────────────────────────────────────────────────────────
export function Clientes({ e, suc, quien, parte, setParte }) {
  const [tk, setTk] = useState(null); const [motivo, setMotivo] = useState(''); const [dev, setDev] = useState('cancelacion');
  const quejas = e.op.incidencias.filter((x) => x.suc === suc && x.tipo === 'queja' && x.estado === 'abierta').length; const esp = e.op.especiales.filter((x) => x.suc === suc);
  const puede = !!e.op.permisos[quien]?.cancelar; const antes = e.bitacora.filter((b) => b.suc === suc && b.tipo === 'cancelacion').slice(0, 6);
  const pidio = (t) => e.op.autorizaciones.find((a) => a.datos?.ticket === t.id);
  return (
    <>
      <Partes titulo="Clientes" parte={parte} setParte={setParte} partes={[['quejas', 'Quejas', quejas], ['cancelar', 'Cancelar o devolver'], ['especiales', 'Pedidos especiales', esp.filter((x) => x.estado === 'por confirmar').length], ['promos', 'Promociones'], ['opiniones', 'Opiniones']]} />
      {parte === 'quejas' && <Incidencias e={e} suc={suc} quien={quien} queja />}
      {parte === 'cancelar' && <div className="be-dos"><TicketsBarra e={e} suc={suc} puede={puede} pidio={pidio} alTocar={(t) => { setTk(t); setMotivo(''); }} />
      <Panel titulo="Cancelados antes"><div>{antes.map((b) => { const [que, porque] = b.texto.split(/: |\. Autorizó/); return <div key={b.id} className="be-fila"><div><b>{que}</b><em>{[Mayus(porque || ''), `${fechaCorta(b.t)}, ${nombreCorto(quienDe(b.quien))}`].filter(Boolean).join('. ')}</em></div></div>; })}{!antes.length && <Vacio>Ninguno esta semana.</Vacio>}</div></Panel></div>}
      {parte === 'especiales' && <Especiales suc={suc} xs={esp} />}
      {parte === 'promos' && <PromosBarra e={e} suc={suc} />}
      {parte === 'opiniones' && <Opiniones e={e} suc={suc} />}
      {tk && <Ventana titulo={`Folio ${tk.folio}, ${dinero(tk.total)}`} alCerrar={() => setTk(null)} ancho={440}><form className="bs-forma" onSubmit={(ev) => { ev.preventDefault(); if (puede) { cancelarTicket(tk.id, motivo.trim(), quien, dev === 'cancelacion' ? 'Cancelación' : 'Devolución'); setTk(null); avisar(`Folio ${tk.folio} ${dev === 'cancelacion' ? 'cancelado' : 'devuelto'}`); return; } pedirAutorizacion({ suc, tipo: dev, titulo: `${dev === 'cancelacion' ? 'Cancelar' : 'Devolver'} el folio ${tk.folio}`, detalle: motivo.trim(), monto: tk.total, pide: quien, datos: { ticket: tk.id } }); setTk(null); avisar('Solicitud enviada al dueño'); }}>
        <div className="bs-segmento">{[['cancelacion', 'Cancelar'], ['devolucion', 'Devolver dinero']].map(([id, n]) => <button key={id} type="button" className={dev === id ? 'activo' : ''} onClick={() => setDev(id)}>{n}</button>)}</div>
        <label className="bs-campo">Motivo<input autoFocus value={motivo} onChange={(ev) => setMotivo(ev.target.value)} placeholder="Ej. se cobró dos veces" /></label><button className="bs-boton grande" disabled={motivo.trim().length < 4}>{!puede ? 'Enviar al dueño' : dev === 'cancelacion' ? 'Cancelar el ticket' : 'Registrar la devolución'}</button></form></Ventana>}
    </>
  );
}

// los últimos tickets de la barra, los de Caja y los de la app: se buscan por folio o producto y se cancelan con motivo
const PAGADO = { efectivo: 'Efectivo', tarjeta: 'Tarjeta', transferencia: 'Transferencia' };
const limpio = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const queLleva = (t) => (t.club ? (t.club === 'nueva' ? 'Alta al club' : 'Renovación del club') : t.lineas.map((l) => `${l.cant > 1 ? `${l.cant} ` : ''}${itemDe(l.id).nombre}`).join(', '));
const comoPago = (t) => (t.origen === 'app' ? (t.total ? 'Pagado en la app' : 'Su café del club, desde la app') : `${t.total ? PAGADO[t.pago] : 'Su café del club'}${t.emp ? `, cobró ${nombreCorto(quienDe(t.emp))}` : ''}`);
function TicketsBarra({ e, suc, puede, pidio, alTocar }) {
  const [q, setQ] = useState(''); const busca = limpio(q.trim());
  const todos = e.tickets.filter((t) => t.suc === suc); const xs = busca ? todos.filter((t) => `${t.folio} ${limpio(queLleva(t))}`.includes(busca)) : todos;
  return (
    <Panel titulo="Los últimos tickets" nota={puede ? 'Con motivo y tu nombre: queda en la bitácora.' : 'La solicitud le llega al dueño. Si la autoriza, el ticket se cancela solo.'} accion={todos.length > 4 && <label className="bs-campo"><input value={q} onChange={(ev) => setQ(ev.target.value)} placeholder="Folio o bebida" aria-label="Buscar un ticket" /></label>}>
      <div>{xs.slice(0, busca ? 30 : 10).map((t) => { const a = pidio(t); return <div key={t.id} className={`be-fila ${t.cancelado ? 'bz-anulado' : ''}`}><div><b>Folio {t.folio}</b><em>{horaDe(t.t)}, {queLleva(t)}</em><em>{comoPago(t)}</em></div><strong>{dinero(t.total)}</strong>{t.cancelado ? <span className="be-vacio">Cancelado</span> : a?.estado === 'pendiente' ? <span className="be-vacio">Esperando al dueño</span> : <button type="button" className="be-b" onClick={() => alTocar(t)}>{puede ? 'Cancelar' : 'Solicitar'}</button>}</div>; })}{!xs.length && <Vacio>{busca ? 'Ningún ticket reciente con eso.' : 'Aún no se cobra nada en esta barra.'}</Vacio>}</div>
    </Panel>
  );
}

function Especiales({ suc, xs }) {
  const [f, setF] = useState({ cliente: '', texto: '', total: '', dias: 1, hora: 9 }); const sig = { 'por confirmar': ['confirmado', 'Confirmar'], confirmado: ['entregado', 'Marcar entregado'] };
  return (
    <div className="be-dos">
      <Panel titulo="Pedidos especiales"><div>{xs.map((x) => <div key={x.id} className={`be-fila ${x.estado === 'entregado' ? 'hecha' : ''}`}><div><b>{x.cliente}</b><em>{x.texto}. {fechaCorta(x.para)}, {horaDe(x.para)}</em></div><strong>{dinero(x.total)}</strong>{sig[x.estado] && <button type="button" className={`be-b ${x.estado === 'por confirmar' ? 'negro' : ''}`} onClick={() => moverEspecial(x.id, sig[x.estado][0])}>{sig[x.estado][1]}</button>}</div>)}{!xs.length && <Vacio>Sin pedidos especiales.</Vacio>}</div></Panel>
      <Panel titulo="Anotar uno"><form className="bs-forma" onSubmit={(ev) => { ev.preventDefault(); nuevoEspecial({ suc, cliente: f.cliente.trim(), texto: f.texto.trim(), total: parseFloat(f.total) || 0, para: habil(f.dias) + f.hora * 3600000 }); setF({ cliente: '', texto: '', total: '', dias: 1, hora: 9 }); avisar('Pedido anotado'); }}>
        <label className="bs-campo">Cliente<input value={f.cliente} onChange={(ev) => setF({ ...f, cliente: ev.target.value })} /></label><label className="bs-campo">¿Qué quiere?<input value={f.texto} onChange={(ev) => setF({ ...f, texto: ev.target.value })} placeholder="Ej. 20 americanos en cajas" /></label><label className="bs-campo">Total<input inputMode="decimal" value={f.total} onChange={(ev) => setF({ ...f, total: ev.target.value.replace(/[^\d.]/g, '') })} /></label>
        <div className="bs-grupo"><span>¿Para cuándo?</span><div>{[1, 2, 3, 4, 5, 6].map((d) => <button key={d} type="button" className={f.dias === d ? 'activo' : ''} onClick={() => setF({ ...f, dias: d })}>{Mayus(new Date(habil(d)).toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric' }).replace('.', ''))}</button>)}</div></div>
        <div className="bs-grupo"><span>¿A qué hora?</span><div>{[8, 9, 11, 13, 17].map((h) => <button key={h} type="button" className={f.hora === h ? 'activo' : ''} onClick={() => setF({ ...f, hora: h })}>{reloj(h)}</button>)}</div></div>
        <button className="bs-boton" disabled={f.cliente.trim().length < 2 || f.texto.trim().length < 3}>Guardar</button></form></Panel>
    </div>
  );
}
