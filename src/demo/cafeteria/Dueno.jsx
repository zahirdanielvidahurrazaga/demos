import { useState } from 'react';
import { BadgeCheck, Banknote, BookOpen, Coffee, HeartHandshake, LayoutDashboard, MessagesSquare, NotebookText, Package, Store, Users } from 'lucide-react';
import {
  CURVA, DIA, EQUIPO, INSUMOS, MENU, SUCURSALES, cierra, dinero, dinero2, fechaCorta, horaDe, inicioDia, insumosAlerta, itemDe, nombreCorto, noAlcanza, sociosEnRiesgo, sucursalDe, useBarista,
} from './datos';
import {
  CANALES, PERIODOS, PROVEEDORES, TIPOS_AUT, agregarGasto, bajarExcel, compararBarras, contraDia, cumplimiento, finanzas, leerAvisosDueno, pendientesAut, porPagar, prediccion, quienDe,
  rentabilidad, responderAutorizacion, sinAbrir, sinLeerTotal,
} from './operacion';
import { Ventana, avisar } from './comun';
import Marco, { Cifras, Delta, Panel, Partes, Vacio } from './MarcoStaff';
import { Barras, Columnas } from './Graficas';
import Bitacora from './Bitacora';
import Asistencia from './Asistencia';
import { Chat, Envios, Matriz } from './Entre';
import { Mermas } from './EncargadoMas';
import { ComoVan, Permisos, Turnos } from './EquipoPiezas';
import { Opiniones, Promos } from './ClientesPiezas';
import { Club, Menu, Riesgo } from './DuenoClub';
import { ComprasDueno, DeDondeEntra, Equilibrio, PorPagar, PreciosInsumos, Proveedores, VasoDinero } from './DuenoDinero';
import { LimpiezaBarras } from './LimpiezaEncargado';

// ─────────────────────────────────────────────────────────────────────────────
// DUEÑO = el negocio. Mismo marco que el Encargado, pero con las 4 barras: Panel,
// Comparar barras, Dinero, Inventario y proveedores, Equipo, Clientes y promos,
// El club, Menú, y Autorizar (lo que le mandan los encargados). El selector de
// arriba filtra todo por una barra. Gráficas en SVG (Graficas.jsx).
// ─────────────────────────────────────────────────────────────────────────────

const pct = (a, b) => (b ? ((a - b) / b) * 100 : NaN);
const cuando = (t) => (t < inicioDia(0) ? fechaCorta(t) : horaDe(t));
const diaCorto = (t) => new Date(t).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric' }).replace(',', '').replace(/^./, (c) => c.toUpperCase());
const corto = (v) => (v >= 1e6 ? `$${(v / 1e6).toFixed(1)}M` : v >= 1000 ? `$${+(v / 1000).toFixed(1)}k` : `$${Math.round(v)}`);

export default function Dueno() {
  const e = useBarista();
  const [suc, setSuc] = useState(null); const [vista, setVista] = useState('panel'); const [per, setPer] = useState('dia'); const [parte, setParte] = useState({});
  const ir = (v, p) => { setVista(v); if (p) setParte((x) => ({ ...x, [v]: p })); };
  const P = (v, def) => ({ parte: parte[v] || def, setParte: (p) => setParte((x) => ({ ...x, [v]: p })) });
  const aut = pendientesAut(e, suc).length; const comun = { e, suc, ir, per, setPer };
  const secciones = [
    { id: 'panel', nombre: 'Panel', Icon: LayoutDashboard }, { id: 'barras', nombre: 'Comparar barras', Icon: Store }, { id: 'dinero', nombre: 'Dinero', Icon: Banknote }, { id: 'inventario', nombre: 'Inventario', Icon: Package },
    { id: 'equipo', nombre: 'Equipo', Icon: Users }, { id: 'clientes', nombre: 'Clientes y promos', Icon: HeartHandshake }, { id: 'club', nombre: 'El club', Icon: Coffee }, { id: 'menu', nombre: 'Menú y precios', Icon: BookOpen },
    { id: 'autorizar', nombre: 'Autorizar', Icon: BadgeCheck, n: aut, corte: true }, { id: 'chat', nombre: 'Chat', Icon: MessagesSquare, n: sinLeerTotal(e, 'dueno', suc) }, { id: 'bitacora', nombre: 'Bitácora', Icon: NotebookText },
  ];
  return (
    <Marco e={e} titulo="Dueño" clase="bs-dueno" suc={suc} alCambiarSuc={setSuc} todas secciones={secciones} vista={vista} setVista={setVista}>
      {vista === 'panel' && <Tablero {...comun} aut={aut} />}
      {vista === 'barras' && <Comparar {...comun} setSuc={setSuc} />}
      {vista === 'dinero' && <Dinero {...comun} {...P('dinero', 'resumen')} />}
      {vista === 'inventario' && <Inventario {...comun} {...P('inventario', 'hay')} />}
      {vista === 'equipo' && <Equipo {...comun} {...P('equipo', 'indicadores')} />}
      {vista === 'clientes' && <Clientes {...comun} {...P('clientes', 'promos')} />}
      {vista === 'club' && <><Partes titulo="El club" bajada="Mueve el precio o el descuento y mira qué deja." /><Club e={e} /></>}
      {vista === 'menu' && <><Partes titulo="Menú y precios" /><Menu e={e} /></>}
      {vista === 'autorizar' && <Autorizar {...comun} />}
      {vista === 'chat' && <><Partes titulo="Chat" bajada={suc ? undefined : `Para escribirle al equipo de una sola barra, elígela arriba.`} /><Chat key={suc || 'x'} e={e} quien="dueno" suc={suc} inicial={CANALES[0].id} /></>}
      {vista === 'bitacora' && <><Partes titulo="Bitácora" bajada="Todo lo que se movió, con nombre y hora." /><Bitacora e={e} suc={suc} /></>}
    </Marco>
  );
}

function Periodo({ per, setPer }) {
  return <div className="bs-segmento be-periodo">{Object.entries(PERIODOS).map(([id, p]) => <button key={id} type="button" className={per === id ? 'activo' : ''} onClick={() => setPer(id)}>{p.nombre}</button>)}</div>;
}
const CONTRA = { semana: 'contra los 7 días anteriores', mes: 'contra los 30 días anteriores', ano: 'contra el año anterior' };

// ── panel ───────────────────────────────────────────────────────────────────
function Tablero({ e, suc, ir, per, setPer, aut }) {
  const f = finanzas(e, per, suc); const v = f.v; const R = rentabilidad(e, suc); const porUds = [...R].sort((a, b) => b.uds - a.uds);
  const avisos = e.op.avisos.filter((a) => !a.leido && a.tipo !== 'autorizar' && (!suc || a.suc === suc)); const pagar = porPagar(e).filter((c) => (!suc || c.suc === suc) && c.vence <= inicioDia(3));
  const bajos = SUCURSALES.filter((s) => !suc || s.id === suc).flatMap((s) => insumosAlerta(e, s.id).filter((i) => i.dias < 1).map((i) => ({ ...i, s })));
  const nada = !aut && !avisos.length && !pagar.length && !bajos.length;
  const huecos = sinAbrir(per).map((d) => new Date(d).toLocaleDateString('es-MX', { day: 'numeric', month: 'long' })); const porDia = per === 'semana' || per === 'mes';
  return (
    <>
      <Partes titulo={suc ? sucursalDe(suc).nombre : 'Las 4 barras'} derecha={<Periodo per={per} setPer={setPer} />} />
      <Cifras xs={[
        { t: 'Ventas', v: dinero(v.ventas), d: <><Delta v={pct(v.ventas, v.antes)} /> {CONTRA[per] || contraDia(v)}</> },
        { t: 'Gastos', v: dinero(f.egresos), d: 'Insumos, renta, sueldos y lo demás' },
        { t: 'Te queda', v: dinero(f.utilidad), d: `Ya con ${dinero(f.club)} de membresías. Estimado`, tono: f.utilidad < 0 ? 'mal' : '' },
        { t: 'Por cliente', v: dinero2(v.promedio), d: <><Delta v={pct(v.promedio, v.antesPromedio)} /> en {v.tickets.toLocaleString('es-MX')} tickets</> },
      ]} />
      <div className="be-dos">
        <div>
        <Panel titulo={{ dia: 'Ventas por hora', semana: 'Ventas por día', mes: 'Ventas por día', ano: 'Ventas por mes' }[per]} nota={huecos.length ? `El ${huecos.join(' y el ')} no se abrió.` : undefined}>
          <Columnas etiqueta="Ventas del periodo" serie={v.serie.map((s) => ({ ...s, v: s.ventas }))} formato={corto} detalle={(d) => (porDia && !d.tickets && d.k !== 'hoy' ? { v: 'Cerrado', d: '' } : { v: dinero(d.ventas), d: `${d.tickets.toLocaleString('es-MX')} tickets` })} />
        </Panel>
        <div className="be-dos igual">
          <Panel titulo="Lo que más se vende" nota="Últimos 30 días."><Barras xs={porUds.slice(0, 6).map((p) => ({ n: p.nombre, v: p.uds, t: p.uds.toLocaleString('es-MX') }))} /></Panel>
          <Panel titulo="Lo que menos se vende" nota="Últimos 30 días, en la misma escala."><Barras tope={porUds[0].uds} xs={porUds.slice(-6).reverse().map((p) => ({ n: p.nombre, v: p.uds, t: p.uds.toLocaleString('es-MX'), baja: true }))} /></Panel>
        </div>
        </div>
        <Panel titulo="Por atender" className={nada ? '' : 'mostaza'}>
          <div>
            {aut > 0 && <div className="be-fila"><div><b>{aut} {aut === 1 ? 'solicitud espera' : 'solicitudes esperan'} tu respuesta</b><em>Compras, gastos, cancelaciones</em></div><button type="button" className="be-b negro" onClick={() => ir('autorizar')}>Ver</button></div>}
            {avisos.slice(0, 4).map((a) => <div key={a.id} className="be-fila"><div><b>{a.texto}</b><em>{a.suc ? sucursalDe(a.suc).nombre : ''}, {cuando(a.t)}</em></div></div>)}
            {pagar.length > 0 && <div className="be-fila"><div><b>{dinero(pagar.reduce((n, c) => n + c.total, 0))} por pagar a proveedores</b><em>Vence en 3 días o menos</em></div><button type="button" className="be-b" onClick={() => ir('dinero', 'pagar')}>Ver</button></div>}
            {bajos.slice(0, 3).map((i) => <div key={i.s.id + i.id} className="be-fila"><div><b>{noAlcanza(i.nombre)} hoy</b><em>{i.s.nombre}</em></div><button type="button" className="be-b" onClick={() => ir('inventario', 'hay')}>Ver</button></div>)}
          </div>
          {nada && <Vacio>Nada pendiente.</Vacio>}
          {avisos.length > 0 && <button type="button" className="bs-link" onClick={leerAvisosDueno}>Ya los vi</button>}
        </Panel>
      </div>
      <div className="be-dos igual">
        <Panel titulo="Horas con más gente" nota="Tickets por hora en un día normal."><Calor e={e} suc={suc} /></Panel>
        <Demanda e={e} suc={suc} />
      </div>
    </>
  );
}

function Calor({ e, suc }) {
  const horas = Object.keys(CURVA).map(Number); const tot = horas.reduce((n, h) => n + CURVA[h], 0); const ids = suc ? [suc] : SUCURSALES.map((s) => s.id); const D = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const prom = [1, 2, 3, 4, 5, 6, 0].map((w) => ({ w, t: ids.reduce((n, id) => { const x = e.hist[id].filter((d) => new Date(d.dia).getDay() === w && !cierra(d.dia)); return n + x.reduce((a, d) => a + d.tickets, 0) / Math.max(1, x.length); }, 0) })).filter((p) => p.t > 0); // el domingo no se abre
  const max = Math.max(...prom.map((p) => p.t)) * (Math.max(...horas.map((h) => CURVA[h])) / tot);
  return (
    <div className="be-calor" style={{ '--n': horas.length }}>
      <span />{horas.map((h) => <span key={h}>{h % 2 ? '' : h > 12 ? h - 12 : h}</span>)}
      {prom.map((p) => [<span key={p.w} className="d">{D[p.w]}</span>, ...horas.map((h) => { const n = p.t * (CURVA[h] / tot); return <i key={`${p.w}-${h}`} style={{ '--v': n / max }} title={`${D[p.w]} ${h}:00, ${Math.round(n)} tickets`} />; })])}
    </div>
  );
}

function Demanda({ e, suc }) {
  const xs = (suc ? [suc] : SUCURSALES.map((s) => s.id)).map((id) => prediccion(e, id)); const P = xs[0].map((d, i) => ({ dia: d.dia, t: xs.reduce((n, x) => n + x[i].tickets, 0) }));
  return <Panel titulo="Lo que viene" nota="Tickets esperados: mismo día en semanas pasadas, tendencia y temporada."><Barras xs={P.map((d) => ({ n: diaCorto(d.dia), v: d.t, t: d.t ? d.t.toLocaleString('es-MX') : 'Cerrado' }))} /></Panel>;
}

// ── comparar barras ─────────────────────────────────────────────────────────
function Comparar({ e, per, setPer, setSuc, ir }) {
  const xs = compararBarras(e, per).sort((a, b) => b.ventas - a.ventas);
  return (
    <>
      <Partes titulo="Comparar barras" derecha={<Periodo per={per} setPer={setPer} />} />
      <Panel><div className="be-tabla-env"><table className="be-tabla tarjetas"><thead><tr><th>Barra</th><th className="n">Ventas</th><th className="n">Cambio</th><th className="n">Tickets</th><th className="n">Por cliente</th><th className="n">Te queda</th><th className="n">Margen</th><th className="n">Opiniones</th><th className="n">Limpieza</th><th className="n">Insumos bajos</th><th /></tr></thead><tbody>
        {xs.map((s) => <tr key={s.id}><td className="todo"><b>{s.nombre}</b><em>{s.id === 'upaep' ? 'Caja 1' : 'Caja'} {e.cajas[s.id].abierta ? 'abierta' : 'cerrada'}</em></td><td data-t="Ventas" className="n"><b>{dinero(s.ventas)}</b></td><td data-t="Cambio" className="n"><Delta v={s.delta} /></td><td data-t="Tickets" className="n">{s.tickets.toLocaleString('es-MX')}</td><td data-t="Por cliente" className="n">{dinero2(s.promedio)}</td><td data-t="Te queda" className="n"><b style={{ color: s.utilidad < 0 ? '#A33C12' : undefined }}>{dinero(s.utilidad)}</b></td><td data-t="Margen" className="n">{Math.round(s.margen * 100)}%</td><td data-t="Opiniones" className="n">{s.estrellas.toFixed(1)}</td><td data-t="Limpieza" className="n">{cumplimiento(e, s.id).pct.toFixed(1)}%</td><td data-t="Insumos bajos" className="n">{s.bajos}</td><td className="n accion"><button type="button" className="be-b" onClick={() => { setSuc(s.id); ir('panel'); }}>Abrir</button></td></tr>)}
      </tbody></table></div></Panel>
      <LimpiezaBarras e={e} />
      <div className="be-dos igual"><Panel titulo="Quién vende más"><Barras xs={xs.map((s) => ({ n: s.nombre, v: s.ventas, t: dinero(s.ventas) }))} /></Panel><Panel titulo="Quién deja más"><Barras xs={[...xs].sort((a, b) => b.utilidad - a.utilidad).map((s) => ({ n: s.nombre, v: s.utilidad, t: dinero(s.utilidad), baja: s.utilidad < 0 }))} /></Panel></div>
    </>
  );
}

// ── dinero ──────────────────────────────────────────────────────────────────
function Dinero({ e, suc, per, setPer, parte, setParte }) {
  const f = finanzas(e, per, suc); const R = rentabilidad(e, suc); const pagar = porPagar(e).filter((c) => !suc || c.suc === suc); const [g, setG] = useState({ concepto: '', monto: '', suc: suc || 'upaep' });
  const ent = suc ? sucursalDe(suc).nombre : 'Las 4 barras'; const fijos = f.fijos.reduce((n, x) => n + x.monto, 0);
  const movs = [...SUCURSALES.flatMap((s) => e.cajas[s.id].movs.map((m) => ({ ...m, suc: s.id }))), ...e.op.movs].filter((m) => !suc || m.suc === suc).sort((a, b) => b.t - a.t);
  const excel = {
    resumen: () => bajarExcel('barista-resumen', [['Barista', ent, PERIODOS[per].nombre], [], ['Concepto', 'Monto'], ['Ventas', f.v.ventas], ['Membresías', f.club], ['Insumos', -f.insumos], ...f.fijos.map((x) => [x.nombre, -x.monto]), ['Gastos variables', -f.variables], ['Mermas', -f.merma], ['Te queda', f.utilidad], [], ['Periodo', 'Ventas', 'Tickets'], ...f.v.serie.map((s) => [s.etiqueta, Math.round(s.ventas), s.tickets])]),
    costos: () => bajarExcel('barista-productos', [['Producto', 'Precio', 'Costo', 'Deja', 'Margen %', 'Vendidos 30 días', 'Deja al mes'], ...R.map((p) => [p.nombre, p.precio, +p.costo.toFixed(2), +p.deja.toFixed(2), Math.round(p.margen * 100), p.uds, Math.round(p.total)])]),
    movs: () => bajarExcel('barista-caja', [['Fecha', 'Barra', 'Tipo', 'Motivo', 'Monto', 'Quién'], ...movs.map((m) => [new Date(m.t).toLocaleString('es-MX'), sucursalDe(m.suc).nombre, m.tipo, m.motivo, m.tipo === 'salida' ? -m.monto : m.monto, quienDe(m.emp)])]),
    pagar: () => bajarExcel('barista-por-pagar', [['Folio', 'Proveedor', 'Barra', 'Vence', 'Total'], ...pagar.map((c) => [c.folio, PROVEEDORES.find((p) => p.id === c.prov).nombre, sucursalDe(c.suc).nombre, fechaCorta(c.vence), c.total])]),
    gastos: () => bajarExcel('barista-gastos', [['Fecha', 'Barra', 'Concepto', 'Monto'], ...f.listaVar.map((x) => [fechaCorta(x.t), sucursalDe(x.suc).nombre, x.concepto, x.monto])]),
  };
  return (
    <>
      <Partes titulo="Dinero" parte={parte} setParte={setParte} partes={[['resumen', 'Entra y sale'], ['costos', 'Qué deja cada producto'], ['gastos', 'Gastos'], ['movs', 'Movimientos de caja'], ['pagar', 'Por pagar', pagar.length]]}
        derecha={<div className="be-acciones">{['resumen', 'gastos'].includes(parte) && <Periodo per={per} setPer={setPer} />}<button type="button" className="be-b negro excel" onClick={() => { excel[parte](); avisar('Descargado para Excel'); }}>Bajar a Excel</button></div>} />
      {parte === 'resumen' && <>
        <Cifras xs={[{ t: 'Entró', v: dinero(f.ingresos), d: `${dinero(f.club)} son membresías` }, { t: 'Salió', v: dinero(f.egresos), d: 'Insumos, sueldos, renta y lo demás' }, { t: 'Te queda', v: dinero(f.utilidad), d: `${Math.round(f.margen * 100)}% de lo que entra`, tono: f.utilidad < 0 ? 'mal' : '' }]} />
        <div className="be-dos">
          <Panel titulo={f.utilidad < 0 ? 'De cada $100 que salen' : 'De cada $100 que entran'} nota="Los sueldos, la renta y los servicios son de ejemplo: se ponen los reales."><VasoDinero key={per + suc} f={f} /></Panel>
          <div><DeDondeEntra e={e} f={f} per={per} suc={suc} /><Equilibrio e={e} suc={suc} /></div>
        </div>
      </>}
      {parte === 'costos' && <Panel nota="El costo sale de la receta. Las unidades son de los últimos 30 días."><div className="be-tabla-env"><table className="be-tabla tarjetas"><thead><tr><th>Producto</th><th className="n">Precio</th><th className="n">Cuesta</th><th className="n">Deja</th><th className="n">Margen</th><th className="n">Vendidos</th><th className="n">Deja al mes</th></tr></thead><tbody>
        {[...R].sort((a, b) => b.total - a.total).map((p) => <tr key={p.id}><td className="todo"><b>{p.nombre}</b></td><td data-t="Precio" className="n">{dinero(p.precio)}</td><td data-t="Cuesta" className="n">{dinero2(p.costo)}</td><td data-t="Deja" className="n">{dinero2(p.deja)}</td><td data-t="Margen" className="n"><b style={{ color: p.margen < 0.65 ? '#A33C12' : undefined }}>{Math.round(p.margen * 100)}%</b></td><td data-t="Vendidos" className="n">{p.uds.toLocaleString('es-MX')}</td><td data-t="Deja al mes" className="n"><b>{dinero(p.total)}</b></td></tr>)}</tbody></table></div></Panel>}
      {parte === 'gastos' && <div className="be-dos">
        <div><Panel titulo={`Fijos, ${dinero(fijos)}`}><div>{f.fijos.map((x) => <div key={x.id} className="be-fila"><div><b>{x.nombre}</b></div><strong>{dinero(x.monto)}</strong></div>)}</div></Panel>
          <Panel titulo={`Variables, ${dinero(f.variables)}`} nota={per === 'ano' ? 'El año se estima con los últimos 30 días.' : undefined}><div>{f.listaVar.slice(0, 14).map((x) => <div key={x.id} className="be-fila"><div><b>{x.concepto}</b><em>{sucursalDe(x.suc).nombre}, {cuando(x.t)}</em></div><strong>{dinero(x.monto)}</strong></div>)}{!f.listaVar.length && <Vacio>Sin gastos en este periodo.</Vacio>}</div></Panel></div>
        <Panel titulo="Anotar un gasto"><form className="bs-forma" onSubmit={(ev) => { ev.preventDefault(); agregarGasto({ suc: g.suc, concepto: g.concepto.trim(), monto: parseFloat(g.monto) }); setG({ ...g, concepto: '', monto: '' }); avisar('Gasto anotado'); }}><label className="bs-campo">Concepto<input value={g.concepto} onChange={(ev) => setG({ ...g, concepto: ev.target.value })} placeholder="Ej. plomero" /></label><label className="bs-campo">Monto<input inputMode="decimal" value={g.monto} onChange={(ev) => setG({ ...g, monto: ev.target.value.replace(/[^\d.]/g, '') })} /></label><div className="bs-grupo"><div>{SUCURSALES.map((s) => <button key={s.id} type="button" className={g.suc === s.id ? 'activo' : ''} onClick={() => setG({ ...g, suc: s.id })}>{s.nombre}</button>)}</div></div><button className="bs-boton" disabled={g.concepto.trim().length < 3 || !(parseFloat(g.monto) > 0)}>Guardar</button></form></Panel>
      </div>}
      {parte === 'movs' && <Panel titulo="Dinero que entró o salió de las cajas"><div>{movs.slice(0, 40).map((m) => <div key={m.id} className="be-fila"><div><b>{m.motivo}</b><em>{sucursalDe(m.suc).nombre}, {cuando(m.t)}, {nombreCorto(quienDe(m.emp))}</em></div><strong>{m.tipo === 'salida' ? '−' : '+'}{dinero(m.monto)}</strong></div>)}{!movs.length && <Vacio>Sin movimientos.</Vacio>}</div></Panel>}
      {parte === 'pagar' && <PorPagar xs={pagar} />}
    </>
  );
}

// ── inventario y proveedores ────────────────────────────────────────────────
function Inventario({ e, suc, parte, setParte }) {
  const compras = e.op.compras.filter((c) => !suc || c.suc === suc).sort((a, b) => b.t - a.t);
  return (
    <>
      <Partes titulo="Inventario" parte={parte} setParte={setParte} partes={[['hay', 'Existencias'], ['envios', 'Envíos entre barras'], ['compras', 'Compras'], ['prov', 'Proveedores'], ['precios', 'Precios de insumos'], ['mermas', 'Mermas']]} />
      {parte === 'hay' && <Matriz e={e} suc={suc} />}
      {parte === 'envios' && <Envios e={e} suc={suc} />}
      {parte === 'compras' && <ComprasDueno xs={compras} suc={suc} />}
      {parte === 'prov' && <Proveedores e={e} compras={compras} />}
      {parte === 'precios' && <PreciosInsumos e={e} />}
      {parte === 'mermas' && <Mermas e={e} suc={suc} />}
    </>
  );
}

// ── equipo ──────────────────────────────────────────────────────────────────
function Equipo({ e, suc, parte, setParte }) {
  return (
    <>
      <Partes titulo="Equipo" parte={parte} setParte={setParte} partes={[['indicadores', 'Cómo van'], ['asistencia', 'Asistencia'], ['turnos', 'Turnos'], ['permisos', 'Permisos']]} />
      {parte === 'indicadores' && <ComoVan e={e} suc={suc} />}
      {parte === 'asistencia' && <Asistencia e={e} suc={suc} />}
      {parte === 'turnos' && <Turnos e={e} suc={suc} />}
      {parte === 'permisos' && <Permisos e={e} suc={suc} />}
    </>
  );
}

// ── clientes y promociones ──────────────────────────────────────────────────
function Clientes({ e, suc, parte, setParte }) {
  const riesgo = sociosEnRiesgo(e); const [q, setQ] = useState(''); const [ver, setVer] = useState(null); const [tope, setTope] = useState(15);
  const socios = e.socios.filter((s) => (!suc || s.suc === suc) && s.nombre.toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.usos30 - a.usos30 || b.gasto30 - a.gasto30);
  const S = ver && e.socios.find((s) => s.id === ver); const compras = S ? e.tickets.filter((t) => t.socio === S.id) : [];
  return (
    <>
      <Partes titulo="Clientes y promos" parte={parte} setParte={setParte} partes={[['promos', 'Promociones'], ['frecuentes', 'Los que más vienen'], ['riesgo', 'Se pueden ir', riesgo.porVencer.length + riesgo.sinVenir.length], ['opiniones', 'Opiniones']]} />
      {parte === 'promos' && <Promos e={e} />}
      {parte === 'frecuentes' && <Panel titulo="Socios" accion={<label className="bs-campo"><input value={q} onChange={(ev) => setQ(ev.target.value)} placeholder="Buscar por nombre" aria-label="Buscar socio" /></label>}><div className="be-tabla-env"><table className="be-tabla tarjetas"><thead><tr><th>Socio</th><th className="n">Cafés en 30 días</th><th className="n">Gastó de más</th><th>Última visita</th><th /></tr></thead><tbody>{socios.slice(0, tope).map((s) => <tr key={s.id}><td className="todo"><b>{s.nombre}</b><em>{sucursalDe(s.suc).nombre}</em></td><td data-t="Cafés en 30 días" className="n">{s.usos30}</td><td data-t="Gastó de más" className="n">{dinero(s.gasto30)}</td><td data-t="Última visita">{s.ultima ? cuando(s.ultima) : 'Aún no viene'}</td><td className="n accion"><button type="button" className="be-b" onClick={() => setVer(s.id)}>Historial</button></td></tr>)}</tbody></table>{!socios.length && <Vacio>Nadie con ese nombre.</Vacio>}</div>{socios.length > tope && <button type="button" className="be-b" onClick={() => setTope((n) => n + 30)}>Ver más</button>}</Panel>}
      {parte === 'riesgo' && <Riesgo e={e} suc={suc} riesgo={riesgo} />}
      {parte === 'opiniones' && <Opiniones e={e} suc={suc} />}
      {S && <Ventana titulo={S.nombre} alCerrar={() => setVer(null)} ancho={520}><Cifras xs={[{ t: 'Cafés en 30 días', v: S.usos30 }, { t: 'Gastó de más', v: dinero(S.gasto30) }]} /><div><div className="be-fila"><div><b>Su club vence el {fechaCorta(S.vence)}</b><em>{S.auto ? 'Se renueva solo' : 'Renueva a mano'}, su barra es {sucursalDe(S.suc).nombre}</em></div></div>{compras.map((t) => <div key={t.id} className="be-fila"><div><b>{t.club ? 'Coffee Club' : t.lineas.map((l) => itemDe(l.id).nombre).join(', ')}</b><em>{sucursalDe(t.suc).nombre}, {cuando(t.t)}</em></div><strong>{dinero(t.total)}</strong></div>)}{!compras.length && <Vacio>Las compras que haga desde ahora en la Caja salen aquí.</Vacio>}</div></Ventana>}
    </>
  );
}

// ── autorizar ───────────────────────────────────────────────────────────────
function Autorizar({ e, suc }) {
  const [nota, setNota] = useState({}); const pend = pendientesAut(e, suc); const ya = e.op.autorizaciones.filter((a) => a.estado !== 'pendiente' && (!suc || a.suc === suc)).slice(0, 12);
  const responder = (a, si) => { responderAutorizacion(a.id, si, (nota[a.id] || '').trim()); avisar(si ? 'Autorizado' : 'No autorizado'); };
  return (
    <>
      <Partes titulo="Autorizar" bajada="Tus encargados te lo piden y tú contestas desde donde estés." />
      <div className="be-envios">{pend.map((a) => <article key={a.id}><header><b>{a.titulo}</b><em>{TIPOS_AUT[a.tipo]}</em></header><p className="be-monto">{dinero(a.monto)}</p><p style={{ margin: 0 }}>{a.detalle}</p><p className="bs-nota">{quienDe(a.pide)}, {sucursalDe(a.suc).nombre}, {cuando(a.t)}</p><label className="bs-campo"><input value={nota[a.id] || ''} onChange={(ev) => setNota({ ...nota, [a.id]: ev.target.value })} placeholder="Nota (si quieres)" aria-label="Nota" /></label><footer><button type="button" className="bs-boton suave" onClick={() => responder(a, false)}>No</button><button type="button" className="bs-boton teal" onClick={() => responder(a, true)}>Autorizar</button></footer></article>)}</div>
      {!pend.length && <Panel><Vacio>No hay solicitudes esperando.</Vacio></Panel>}
      {ya.length > 0 && <Panel titulo="Ya contestadas"><div>{ya.map((a) => <div key={a.id} className="be-fila"><div><b>{a.titulo}</b><em>{sucursalDe(a.suc).nombre}, {cuando(a.tR || a.t)}{a.nota ? `. ${a.nota}` : ''}</em></div><strong>{dinero(a.monto)}</strong><span>{a.estado === 'si' ? 'Autorizada' : 'No autorizada'}</span></div>)}</div></Panel>}
    </>
  );
}
