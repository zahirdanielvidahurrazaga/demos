import { useState } from 'react';
import { ArrowLeftRight, BadgeCheck, ClipboardList, MessagesSquare, NotebookText, Package, SprayCan, Store, Sun, Users } from 'lucide-react';
import {
  EQUIPO, NEGOCIO, abrirCaja, ahoraDe, dinero, dinero2, encargadoDe, fechaCorta, hacerCorte, horaDe, lasDe, iniciales, inicioDia, insumosAlerta,
  movimientoCaja, noAlcanza, nombreCorto, resumenCaja, sucursalDe, useBarista,
} from './datos';
import {
  LISTAS, TIPOS_AUT, contraDia, hacerTarea, listaDeHoy, momentoSalida, nuevaIncidencia, nuevaTarea, pedirAutorizacion, quienDe, resolverIncidencia, sinLeerTotal, ventasDe,
} from './operacion';
import { Ventana, avisar } from './comun';
import { Contador, sumaCuenta } from './Staff';
import Marco, { Cifras, Delta, Panel, Partes, Vacio } from './MarcoStaff';
import Lista from './Limpieza';
import LimpiezaSeccion from './LimpiezaEncargado';
import Bitacora from './Bitacora';
import { Chat, Envios, QuienTiene } from './Entre';
import { Clientes, Equipo, Inventario } from './EncargadoMas';
import { DiaBarra, Mesas, Pedidos, Pendientes } from './OperacionBarra';

// ─────────────────────────────────────────────────────────────────────────────
// ENCARGADO = una sucursal. Todo lo que pasa en su barra, por secciones: Hoy (lo
// que falta por hacer), Operación, Inventario, Otras barras, Equipo, Clientes,
// Autorizar (lo que le pide al dueño a distancia), Chat y Bitácora.
// ─────────────────────────────────────────────────────────────────────────────

const pct = (a, b) => (b ? ((a - b) / b) * 100 : NaN);

export default function Encargado() {
  const e = useBarista();
  const [suc, setSuc] = useState('upaep');
  const [vista, setVista] = useState('hoy');
  const [parte, setParte] = useState({});
  const enc = encargadoDe(suc); const quien = enc.id;
  const ir = (v, p) => { setVista(v); if (p) setParte((x) => ({ ...x, [v]: p })); };
  const pend = pendientesDe(e, suc);
  const n = (v) => pend.filter((x) => x.a === v).length;
  const comun = { e, suc, quien, ir };
  const P = (v, def) => ({ parte: parte[v] || def, setParte: (p) => setParte((x) => ({ ...x, [v]: p })) });
  const secciones = [
    { id: 'hoy', nombre: 'Hoy', Icon: Sun, n: pend.length }, { id: 'operacion', nombre: 'Operación', Icon: Store, n: n('operacion') }, { id: 'limpieza', nombre: 'Limpieza', Icon: SprayCan, n: n('limpieza') }, { id: 'inventario', nombre: 'Inventario', Icon: Package, n: n('inventario') },
    { id: 'barras', nombre: 'Otras barras', Icon: ArrowLeftRight, n: n('barras') }, { id: 'equipo', nombre: 'Equipo', Icon: Users, n: n('equipo') }, { id: 'clientes', nombre: 'Clientes', Icon: ClipboardList, n: n('clientes') },
    { id: 'autorizar', nombre: 'Autorizaciones', Icon: BadgeCheck, corte: true }, { id: 'chat', nombre: 'Chat', Icon: MessagesSquare, n: sinLeerTotal(e, quien, suc) }, { id: 'bitacora', nombre: 'Bitácora', Icon: NotebookText },
  ];
  return (
    <Marco e={e} titulo="Encargado" clase="bs-encargado" suc={suc} alCambiarSuc={setSuc} secciones={secciones} vista={vista} setVista={setVista}
      derecha={<span className="bs-cajero"><i>{iniciales(enc.nombre)}</i>{enc.nombre}</span>}>
      {vista === 'hoy' && <Hoy {...comun} pend={pend} />}
      {vista === 'operacion' && <Operacion {...comun} {...P('operacion', 'caja')} />}
      {vista === 'limpieza' && <LimpiezaSeccion {...comun} {...P('limpieza', 'hoy')} />}
      {vista === 'inventario' && <Inventario {...comun} {...P('inventario', 'hay')} />}
      {vista === 'barras' && <OtrasBarras {...comun} {...P('barras', 'hay')} alChat={() => setVista('chat')} />}
      {vista === 'equipo' && <Equipo {...comun} {...P('equipo', 'asistencia')} />}
      {vista === 'clientes' && <Clientes {...comun} {...P('clientes', 'quejas')} />}
      {vista === 'autorizar' && <Autorizaciones {...comun} />}
      {vista === 'chat' && <><Partes titulo="Chat" bajada="Con las otras barras, los encargados y tu equipo." /><Chat e={e} quien={quien} suc={suc} /></>}
      {vista === 'bitacora' && <><Partes titulo="Bitácora" bajada="Todo lo que se movió, con nombre y hora." /><Bitacora e={e} suc={suc} /></>}
    </Marco>
  );
}

// ── lo que falta por hacer: UNA sola lista, cada renglón lleva a donde se resuelve ──
function pendientesDe(e, suc) {
  const xs = []; const hoy = inicioDia(0); const h = new Date(ahoraDe(e)).getHours(); const s = sucursalDe(suc);
  if (!listaDeHoy(e, suc, 'apertura') && h < 13) xs.push({ u: 0, id: 'ap', a: 'limpieza', p: 'hoy', t: 'Falta la limpieza de apertura', d: 'Sin ella no se abre la caja' });
  if (h >= s.cierra - 1 && !listaDeHoy(e, suc, 'cierre')) xs.push({ u: 0, id: 'ci', a: 'limpieza', p: 'hoy', t: 'Falta la limpieza de cierre', d: 'Se cierra con ella' });
  e.op.traspasos.filter((x) => x.de === suc && x.estado === 'pedido').forEach((x) => xs.push({ u: 1, id: x.id, a: 'barras', p: 'envios', t: `${sucursalDe(x.para).nombre} te pide un envío`, d: `${x.folio}, desde ${lasDe(x.t)}` }));
  e.op.traspasos.filter((x) => x.para === suc && x.estado === 'camino').forEach((x) => xs.push({ u: 1, id: x.id, a: 'barras', p: 'envios', t: `Viene en camino un envío de ${sucursalDe(x.de).nombre}`, d: 'Confírmalo cuando llegue' }));
  e.op.compras.filter((c) => c.suc === suc && c.estado === 'pedida').forEach((c) => xs.push({ u: 1, id: c.id, a: 'inventario', p: 'compras', t: `Falta recibir la compra ${c.folio}`, d: 'Revisa que llegue completa' }));
  e.op.caducidades.filter((c) => c.suc === suc && c.vence <= hoy).forEach((c) => xs.push({ u: 1, id: c.id, a: 'inventario', p: 'caduca', t: 'Hay producto que caduca hoy', d: 'Úsalo o regístralo como merma' }));
  insumosAlerta(e, suc).filter((i) => i.dias < 1).forEach((i) => xs.push({ u: 0, id: i.id, a: 'inventario', p: 'hay', t: `${noAlcanza(i.nombre)} para hoy`, d: 'Pídelo a otra barra o cómpralo' }));
  e.op.incidencias.filter((x) => x.suc === suc && x.estado === 'abierta').forEach((x) => xs.push({ u: x.tipo === 'queja' ? 1 : 2, id: x.id, a: x.tipo === 'queja' ? 'clientes' : 'operacion', p: x.tipo === 'queja' ? 'quejas' : 'incidencias', t: x.texto, d: x.tipo === 'queja' ? `Queja de ${x.cliente || 'un cliente'}` : 'Incidencia abierta' }));
  e.op.cambios.filter((c) => c.estado === 'pendiente' && EQUIPO.find((p) => p.id === c.emp).suc === suc).forEach((c) => xs.push({ u: 2, id: c.id, a: 'equipo', p: 'turnos', t: `${nombreCorto(quienDe(c.emp))} pide cambiar su turno`, d: `${fechaCorta(c.dia)}. ${c.motivo}` }));
  e.op.especiales.filter((x) => x.suc === suc && x.estado === 'por confirmar').forEach((x) => xs.push({ u: x.para < inicioDia(2) ? 1 : 2, id: x.id, a: 'clientes', p: 'especiales', t: `Confirma el pedido de ${x.cliente}`, d: `Para el ${fechaCorta(x.para)}` }));
  return xs;
}

function Hoy({ e, suc, quien, ir, pend }) {
  const v = ventasDe(e, 'dia', suc); const caja = e.cajas[suc]; const d = new Date(ahoraDe(e));
  return (
    <>
      <Partes titulo={`Hola, ${nombreCorto(quienDe(quien))}`} bajada={d.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, (c) => c.toUpperCase())} />
      <Cifras xs={[
        { t: 'Vendido hoy', v: dinero(v.ventas), d: <><Delta v={pct(v.ventas, v.antes)} /> {contraDia(v)}</> },
        { t: 'Tickets', v: v.tickets, d: `${dinero(v.promedio)} en promedio` },
        { t: 'Cafés del club', v: v.gratis },
        { t: suc === 'upaep' ? 'Caja 1' : 'Caja', v: caja.abierta ? 'Abierta' : 'Cerrada', d: caja.abierta ? `${nombreCorto(quienDe(caja.emp))}, desde ${lasDe(caja.t)}` : caja.cerro ? `${nombreCorto(quienDe(caja.cerro.emp))} la cerró a ${lasDe(caja.cerro.t)}` : suc === 'upaep' ? 'La caja 2 ya está cobrando' : 'Se abre después de la limpieza' },
      ]} />
      <DiaBarra e={e} suc={suc} ir={ir} />
      <div className="be-dos">
        <Pendientes xs={pend} ir={ir} />
        <Tareas e={e} suc={suc} />
      </div>
    </>
  );
}

// ── tareas: se asignan con nombre y se palomean ─────────────────────────────
export function Tareas({ e, suc }) {
  const [texto, setTexto] = useState(''); const gente = EQUIPO.filter((p) => p.suc === suc); const [emp, setEmp] = useState(gente.find((p) => p.turno !== 'e').id);
  const xs = e.op.tareas.filter((t) => t.suc === suc).slice(0, 8);
  return (
    <Panel titulo="Tareas del equipo">
      <div>{xs.map((t) => <div key={t.id} className={`be-fila ${t.hecha ? 'hecha' : ''}`}><button type="button" className={`be-casilla ${t.hecha ? 'si' : ''}`} onClick={() => hacerTarea(t.id)} aria-label={t.hecha ? 'Regresar a pendiente' : 'Marcar como hecha'}>{t.hecha ? '✓' : ''}</button><div><b>{t.texto}</b><em>{nombreCorto(quienDe(t.emp))}{t.hecha ? `, lista a ${lasDe(t.hecha)}` : ''}</em></div></div>)}{!xs.length && <Vacio>Sin tareas por ahora.</Vacio>}</div>
      <form className="bs-forma" onSubmit={(ev) => { ev.preventDefault(); if (texto.trim().length > 2) { nuevaTarea(suc, emp, texto.trim()); setTexto(''); avisar('Tarea asignada'); } }}>
        <label className="bs-campo">Nueva tarea<input value={texto} onChange={(ev) => setTexto(ev.target.value)} placeholder="Ej. acomodar la bodega" /></label>
        <div className="bs-grupo"><div>{gente.map((p) => <button key={p.id} type="button" className={emp === p.id ? 'activo' : ''} onClick={() => setEmp(p.id)}>{nombreCorto(p.nombre)}</button>)}</div></div>
        <button type="submit" className="be-b negro" disabled={texto.trim().length < 3}>Asignar</button>
      </form>
    </Panel>
  );
}

// ── operación: caja, pedidos, mesas, incidencias ────────────────────────────
function Operacion({ e, suc, quien, parte, setParte }) {
  const [caja, setCaja] = useState(false);
  const abiertas = e.op.incidencias.filter((x) => x.suc === suc && x.tipo !== 'queja' && x.estado === 'abierta').length;
  const pedidos = e.pedidos.filter((p) => p.suc === suc && p.estado !== 'entregado');
  return (
    <>
      <Partes titulo="Operación" parte={parte} setParte={setParte} partes={[['caja', 'Caja'], ['pedidos', 'Pedidos', pedidos.length], ['mesas', 'Mesas'], ['incidencias', 'Incidencias', abiertas]]} />
      {parte === 'caja' && <CajaDeBarra e={e} suc={suc} quien={quien} alAbrir={() => setCaja(true)} />}
      {parte === 'pedidos' && <Pedidos e={e} xs={pedidos} />}
      {parte === 'mesas' && <Mesas e={e} suc={suc} />}
      {parte === 'incidencias' && <Incidencias e={e} suc={suc} quien={quien} />}
      {caja && <VentanaCaja e={e} suc={suc} quien={quien} alCerrar={() => setCaja(false)} />}
    </>
  );
}

function CajaDeBarra({ e, suc, quien, alAbrir }) {
  const c = e.cajas[suc]; const r = resumenCaja(e, suc); const [mov, setMov] = useState(null); const [monto, setMonto] = useState(''); const [motivo, setMotivo] = useState('');
  const cortes = e.bitacora.filter((b) => b.suc === suc && b.tipo === 'corte').slice(0, 6);
  const movs = [...c.movs.map((m) => ({ ...m, suc })), ...e.op.movs].filter((m) => m.suc === suc).slice(0, 7);
  return (
    <div className="be-dos">
      <Panel titulo={`${suc === 'upaep' ? 'Caja 1' : 'Caja'} ${c.abierta ? 'abierta' : 'cerrada'}`} nota={c.abierta ? `La abrió ${quienDe(c.emp)} a ${lasDe(c.t)}, con ${dinero(c.fondo)} de fondo.` : c.cerro ? `${nombreCorto(quienDe(c.cerro.emp))} hizo su corte a ${lasDe(c.cerro.t)}` : 'Primero va la limpieza de apertura y luego el fondo.'}
        accion={<div className="be-acciones" style={{ flexWrap: 'wrap' }}>
          {c.abierta && <><button type="button" className="be-b" onClick={() => setMov('entrada')}>Meter efectivo</button><button type="button" className="be-b" onClick={() => setMov('salida')}>Sacar efectivo</button></>}
          <button type="button" className="be-b negro" onClick={alAbrir}>{c.abierta ? 'Hacer corte' : 'Abrir caja'}</button>
        </div>}>
        {c.abierta && <Cifras xs={[{ t: 'Cobrado', v: dinero(r.total) }, { t: 'Tickets', v: r.tickets }, { t: 'En efectivo', v: dinero(r.por.efectivo) }, { t: 'Con tarjeta', v: dinero(r.por.tarjeta) }]} />}
        <div>{movs.map((m) => <div key={m.id} className="be-fila"><div><b>{m.motivo}</b><em>{m.t < inicioDia(0) ? fechaCorta(m.t) : horaDe(m.t)}, {nombreCorto(quienDe(m.emp))}</em></div><strong>{m.tipo === 'salida' ? '−' : '+'}{dinero(m.monto)}</strong></div>)}{!movs.length && <Vacio>Sin entradas ni salidas de efectivo.</Vacio>}</div>
      </Panel>
      <Panel titulo="Cortes anteriores">
        <div>{cortes.map((b) => <div key={b.id} className="be-fila"><div><b>{b.texto.split(/\. Fue/)[0]}</b><em>{b.t < inicioDia(0) ? `${fechaCorta(b.t)}, ${horaDe(b.t)}` : `Hoy, ${horaDe(b.t)}`}</em></div></div>)}{!cortes.length && <Vacio>Aquí van a quedar los cortes de cada turno.</Vacio>}</div>
      </Panel>
      {mov && <Ventana titulo={mov === 'entrada' ? 'Meter efectivo' : 'Sacar efectivo'} alCerrar={() => setMov(null)} ancho={420}><form className="bs-forma" onSubmit={(ev) => { ev.preventDefault(); movimientoCaja(suc, mov, parseFloat(monto), motivo.trim(), quien); setMov(null); setMonto(''); setMotivo(''); avisar('Movimiento registrado'); }}>
        <label className="bs-campo">Monto<input autoFocus inputMode="decimal" value={monto} onChange={(ev) => setMonto(ev.target.value.replace(/[^\d.]/g, ''))} /></label><label className="bs-campo">Motivo<input value={motivo} onChange={(ev) => setMotivo(ev.target.value)} placeholder="Ej. bolsa de hielo" /></label>
        <button className="bs-boton grande" disabled={!(parseFloat(monto) > 0) || motivo.trim().length < 3}>Registrar</button></form></Ventana>}
    </div>
  );
}

function VentanaCaja({ e, suc, quien, alCerrar }) {
  const c = e.cajas[suc]; const [abierta] = useState(c.abierta); const [cuenta, setCuenta] = useState({}); const [motivo, setMotivo] = useState(''); const total = sumaCuenta(cuenta);
  const tipo = abierta ? momentoSalida(e, suc, c.emp || quien) : 'apertura'; const falta = !listaDeHoy(e, suc, tipo) && (abierta || new Date(ahoraDe(e)).getHours() < 13);
  if (falta) return <Ventana titulo={LISTAS[tipo].nombre} alCerrar={alCerrar} ancho={900} className="be-ventana"><p className="be-antes">Primero la limpieza y luego la caja.</p><Lista e={e} suc={suc} tipo={tipo} emp={quien} boton="Firmar y seguir" /></Ventana>;
  const cuadra = total === NEGOCIO.fondo;
  return (
    <Ventana titulo={abierta ? 'Corte de caja' : 'Abrir caja'} alCerrar={alCerrar} ancho={1040}><div className="bs-dos compacto"><div className="bs-columna">
      <p>{abierta ? 'Cuenta todo el efectivo del cajón, con el fondo incluido. Si no cuadra, al dueño le llega un aviso.' : `Cuenta el fondo. Deben ser ${dinero(NEGOCIO.fondo)}.`}</p>
      <div className="bs-suma"><span>Contaste</span><b>{dinero2(total)}</b></div>
      {!abierta && total > 0 && !cuadra && <label className="bs-campo">¿Por qué no cuadra?<input value={motivo} onChange={(ev) => setMotivo(ev.target.value)} /></label>}
      <button type="button" className="bs-boton grande" disabled={!total || (!abierta && !cuadra && motivo.trim().length < 4)} onClick={() => { if (abierta) hacerCorte(suc, total); else abrirCaja(suc, quien, total, motivo); alCerrar(); avisar(abierta ? 'Corte hecho' : 'Caja abierta'); }}>{!total ? 'Cuenta el efectivo' : !abierta && !cuadra && motivo.trim().length < 4 ? 'Escribe por qué no cuadra' : abierta ? 'Cerrar caja' : 'Abrir caja'}</button>
    </div><Contador cuenta={cuenta} setCuenta={setCuenta} /></div></Ventana>
  );
}

const TIPOS_INC = { equipo: 'Equipo', limpieza: 'Limpieza', pedido: 'Pedido', personal: 'Personal', seguridad: 'Seguridad' };
export function Incidencias({ e, suc, quien, queja = false }) {
  const [texto, setTexto] = useState(''); const [tipo, setTipo] = useState('equipo'); const [cliente, setCliente] = useState(''); const [res, setRes] = useState(null); const [sol, setSol] = useState('');
  const xs = e.op.incidencias.filter((x) => (!suc || x.suc === suc) && (x.tipo === 'queja') === queja).sort((a, b) => (a.estado === b.estado ? b.t - a.t : a.estado === 'abierta' ? -1 : 1));
  return (
    <div className="be-dos">
      <Panel titulo={queja ? 'Quejas' : 'Incidencias'}>
        <div>{xs.map((x) => <div key={x.id} className="be-fila"><div><b>{x.texto}</b><em>{queja ? x.cliente || 'Cliente' : TIPOS_INC[x.tipo] || x.tipo}, {x.t < inicioDia(0) ? fechaCorta(x.t) : horaDe(x.t)}{x.solucion ? `. Se resolvió: ${x.solucion.toLowerCase()}` : ''}</em></div>{x.estado === 'abierta' && <button type="button" className="be-b" onClick={() => { setRes(x); setSol(''); }}>Resolver</button>}</div>)}{!xs.length && <Vacio>Nada por aquí.</Vacio>}</div>
      </Panel>
      <Panel titulo={queja ? 'Anotar una queja' : 'Levantar una'}>
        <form className="bs-forma" onSubmit={(ev) => { ev.preventDefault(); nuevaIncidencia({ suc, tipo: queja ? 'queja' : tipo, texto: texto.trim(), quien, ...(queja ? { cliente: cliente.trim() } : {}) }); setTexto(''); setCliente(''); avisar('Anotada'); }}>
          {queja ? <label className="bs-campo">Cliente<input value={cliente} onChange={(ev) => setCliente(ev.target.value)} placeholder="Nombre (si lo dio)" /></label>
            : <div className="bs-grupo"><div>{Object.entries(TIPOS_INC).map(([id, n]) => <button key={id} type="button" className={tipo === id ? 'activo' : ''} onClick={() => setTipo(id)}>{n}</button>)}</div></div>}
          <label className="bs-campo">¿Qué pasó?<input value={texto} onChange={(ev) => setTexto(ev.target.value)} /></label>
          <button className="bs-boton" disabled={texto.trim().length < 4}>Guardar</button>
        </form>
      </Panel>
      {res && <Ventana titulo="¿Cómo se resolvió?" alCerrar={() => setRes(null)} ancho={440}><form className="bs-forma" onSubmit={(ev) => { ev.preventDefault(); resolverIncidencia(res.id, sol.trim()); setRes(null); avisar('Resuelta'); }}><p>{res.texto}</p><label className="bs-campo">Solución<input autoFocus value={sol} onChange={(ev) => setSol(ev.target.value)} placeholder={queja ? 'Ej. se le preparó otro' : 'Ej. vino el técnico'} /></label><button className="bs-boton grande" disabled={sol.trim().length < 3}>Cerrar</button></form></Ventana>}
    </div>
  );
}

// ── otras barras ────────────────────────────────────────────────────────────
function OtrasBarras({ e, suc, quien, parte, setParte, alChat }) {
  const n = e.op.traspasos.filter((x) => (x.de === suc && x.estado === 'pedido') || (x.para === suc && x.estado === 'camino')).length;
  return (
    <>
      <Partes titulo="Otras barras"  parte={parte} setParte={setParte} partes={[['hay', '¿Quién tiene?'], ['envios', 'Envíos', n]]} />
      {parte === 'hay' ? <QuienTiene e={e} suc={suc} quien={quien} detalle alChat={alChat} /> : <Envios e={e} suc={suc} quien={quien} />}
    </>
  );
}

// ── autorizaciones (se piden aquí, el dueño contesta desde donde esté) ──────
function Autorizaciones({ e, suc, quien }) {
  const [f, setF] = useState({ tipo: 'gasto', titulo: '', monto: '', detalle: '' }); const xs = e.op.autorizaciones.filter((a) => a.suc === suc);
  const EST = { pendiente: 'Esperando respuesta', si: 'Autorizada', no: 'No autorizada' };
  return (
    <>
      <Partes titulo="Autorizaciones" bajada="Lo que se sale de lo normal lo decide el dueño, sin tener que venir." />
      <div className="be-dos">
        <Panel titulo="Lo que has pedido"><div>{xs.map((a) => <div key={a.id} className="be-fila"><div><b>{a.titulo}</b><em>{TIPOS_AUT[a.tipo]}. {a.detalle}{a.nota ? ` Respuesta: ${a.nota}` : ''}</em></div><strong>{dinero(a.monto)}</strong><span className="be-b" style={a.estado === 'si' ? { background: '#D8ECE6' } : a.estado === 'no' ? { background: '#FBE0D3' } : undefined}>{EST[a.estado]}</span></div>)}{!xs.length && <Vacio>No has pedido nada.</Vacio>}</div></Panel>
        <Panel titulo="Pedir autorización">
          <form className="bs-forma" onSubmit={(ev) => { ev.preventDefault(); pedirAutorizacion({ suc, tipo: f.tipo, titulo: f.titulo.trim(), detalle: f.detalle.trim(), monto: parseFloat(f.monto), pide: quien }); setF({ tipo: f.tipo, titulo: '', monto: '', detalle: '' }); avisar('Enviada al dueño'); }}>
            <div className="bs-grupo"><div>{[['gasto', 'Gasto'], ['descuento', 'Descuento']].map(([id, n]) => <button key={id} type="button" className={f.tipo === id ? 'activo' : ''} onClick={() => setF({ ...f, tipo: id })}>{n}</button>)}</div></div>
            <label className="bs-campo">¿Qué necesitas?<input value={f.titulo} onChange={(ev) => setF({ ...f, titulo: ev.target.value })} placeholder={f.tipo === 'gasto' ? 'Ej. arreglar la chapa' : 'Ej. 10% a un pedido de 30 cafés'} /></label>
            <label className="bs-campo">Monto<input inputMode="decimal" value={f.monto} onChange={(ev) => setF({ ...f, monto: ev.target.value.replace(/[^\d.]/g, '') })} /></label>
            <label className="bs-campo">¿Por qué?<input value={f.detalle} onChange={(ev) => setF({ ...f, detalle: ev.target.value })} /></label>
            <button className="bs-boton" disabled={f.titulo.trim().length < 4 || !(parseFloat(f.monto) > 0)}>Enviar al dueño</button>
            <p className="bs-nota">Las compras se piden en Inventario y las cancelaciones en Clientes.</p>
          </form>
        </Panel>
      </div>
    </>
  );
}
