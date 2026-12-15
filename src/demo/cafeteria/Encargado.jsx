import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Ban, Clock, Droplet, LogIn, LogOut, PackagePlus, Receipt, Tag, Trash2, UserX } from 'lucide-react';
import {
  DIA, EQUIPO, INSUMOS, MENU, TURNOS, asistenciaHoy, costoCafeGratis, costoReceta, dinero, dinero2, encargadoDe, fechaCorta, horaDe, horaDecimal,
  iniciales, inicioDia, insumosAlerta, precioDe, recibirInsumo, registrarMerma, retardoMin, useBarista, sucursalDe,
} from './datos';
import { Ventana, avisar } from './comun';
import { CabStaff } from './Staff';

// ─────────────────────────────────────────────────────────────────────────────
// ENCARGADO — lo que ve la encargada de cada sucursal: quién checó y quién no
// (hoy y los últimos 14 días), el inventario POR RECETA (cada bebida vendida
// descuenta café, leche, vasos… y dice para cuántos días alcanza), merma con
// motivo, recibir mercancía y la bitácora (cancelaciones, fondos, cortes).
// ─────────────────────────────────────────────────────────────────────────────

const VISTAS = [['equipo', 'Equipo'], ['inventario', 'Inventario'], ['bitacora', 'Bitácora']];
const hhmm = (h) => `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
export const cantidad = (n, u) => {
  if (u === 'g' && n >= 1000) return `${(n / 1000).toLocaleString('es-MX', { maximumFractionDigits: 1 })} kg`;
  if (u === 'ml' && n >= 1000) return `${(n / 1000).toLocaleString('es-MX', { maximumFractionDigits: 1 })} L`;
  return `${Math.round(n).toLocaleString('es-MX')} ${u === 'pz' ? 'pz' : u}`;
};

export default function Encargado() {
  const e = useBarista();
  const [suc, setSuc] = useState('upaep');
  const [vista, setVista] = useState('equipo');
  const enc = encargadoDe(suc);
  const alertas = insumosAlerta(e, suc).filter((i) => i.dias < 1.5).length;
  return (
    <div className="bs bs-encargado">
      <CabStaff titulo="Encargada" suc={suc} e={e} alCambiarSuc={setSuc} derecha={<span className="bs-cajero"><i>{iniciales(enc.nombre)}</i>{enc.nombre}</span>} />
      <nav className="bs-pestanas">
        {VISTAS.map(([id, n]) => (
          <button key={id} type="button" className={vista === id ? 'activo' : ''} onClick={() => setVista(id)}>
            {vista === id && <motion.i layoutId="bs-pestana-enc" className="bs-pestana-fondo" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />}
            <span>{n}{id === 'inventario' && alertas ? <em className="bs-punto-alerta">{alertas}</em> : null}</span>
          </button>
        ))}
      </nav>
      <AnimatePresence mode="wait">
        <motion.div key={`${vista}-${suc}`} className="bs-panel" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
          {vista === 'equipo' && <Equipo e={e} suc={suc} />}
          {vista === 'inventario' && <Inventario e={e} suc={suc} quien={enc.id} />}
          {vista === 'bitacora' && <Bitacora e={e} suc={suc} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// ── equipo: hoy + 14 días ───────────────────────────────────────────────────
function estadoHoy(e, p) {
  const a = asistenciaHoy(e, p.id);
  const tu = TURNOS[p.turno];
  const h = horaDecimal(e);
  if (a && a.salida) return { tipo: 'salio', texto: `Salió a las ${horaDe(a.salida)}`, a };
  if (a) {
    const rm = retardoMin(a);
    return { tipo: rm > 10 ? 'retardo' : 'turno', texto: `Checó a las ${horaDe(a.entrada)}`, extra: rm > 10 ? `${rm} min tarde` : null, a };
  }
  if (h < tu.entra) return { tipo: 'espera', texto: `Entra a las ${hhmm(tu.entra)}` };
  // DEMO: el de la caja 1 de UPAEP lo checa quien usa la demo; no se marca como falta
  if (p.suc === 'upaep' && p.id === (h < 14 ? 'e2' : 'e3')) return { tipo: 'espera', texto: 'Le toca la caja 1 · por checar' };
  if (h > tu.sale) return { tipo: 'falta', texto: 'No vino hoy' };
  const tarde = Math.round((h - tu.entra) * 60);
  return { tipo: tarde > 10 ? 'falta' : 'espera', texto: tarde > 10 ? `No ha checado · ${tarde} min` : 'Por llegar' };
}

function Equipo({ e, suc }) {
  const equipo = EQUIPO.filter((p) => p.suc === suc);
  const estados = equipo.map((p) => ({ p, st: estadoHoy(e, p) }));
  const caja = e.cajas[suc];
  const dias = [];
  for (let d = 14; d >= 1; d--) { const dia = inicioDia(-d); if (new Date(dia).getDay() !== 0) dias.push(dia); }
  return (
    <div className="bs-rejilla-panel">
      <div className="bs-kpis fila4">
        <div><span>En turno ahora</span><b>{estados.filter((x) => x.st.tipo === 'turno' || x.st.tipo === 'retardo').length}</b></div>
        <div className={estados.some((x) => x.st.tipo === 'retardo') ? 'aviso' : ''}><span>Retardos hoy</span><b>{estados.filter((x) => x.st.tipo === 'retardo').length}</b></div>
        <div className={estados.some((x) => x.st.tipo === 'falta') ? 'alerta' : ''}><span>Sin checar</span><b>{estados.filter((x) => x.st.tipo === 'falta').length}</b></div>
        <div><span>Caja 1</span><b className="chico">{caja.abierta ? `Abierta · ${horaDe(caja.t)}` : 'Cerrada'}</b></div>
      </div>

      <section className="bs-tarjeta-panel">
        <h3>Hoy</h3>
        <div className="bs-personas">
          {estados.map(({ p, st }) => (
            <div key={p.id} className={`bs-persona ${st.tipo}`}>
              <i>{iniciales(p.nombre)}</i>
              <div><b>{p.nombre}</b><em>{p.puesto} · {TURNOS[p.turno].nombre.toLowerCase()} {hhmm(TURNOS[p.turno].entra)}–{hhmm(TURNOS[p.turno].sale)}</em></div>
              <span className="bs-estado">
                {st.tipo === 'turno' && <LogIn size={14} />}{st.tipo === 'retardo' && <Clock size={14} />}{st.tipo === 'salio' && <LogOut size={14} />}{st.tipo === 'falta' && <UserX size={14} />}
                {st.texto}{st.extra ? <b> · {st.extra}</b> : null}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="bs-tarjeta-panel">
        <div className="bs-tarjeta-cab"><h3>Últimos 14 días</h3>
          <div className="bs-leyenda"><span><i className="ok" />A tiempo</span><span><i className="retardo" />Retardo</span><span><i className="falta" />Falta</span><span><i className="olvido" />Sin salida</span></div>
        </div>
        <div className="bs-calendario" style={{ '--n': dias.length }}>
          <span />
          {dias.map((d) => <span key={d} className="dia">{new Date(d).toLocaleDateString('es-MX', { weekday: 'narrow' })}<b>{new Date(d).getDate()}</b></span>)}
          {equipo.map((p) => {
            let retardos = 0; let faltas = 0;
            const celdas = dias.map((d) => {
              const a = e.asistencia.find((x) => x.emp === p.id && x.dia === d);
              if (!a) { faltas += 1; return { d, t: 'falta', txt: 'Falta' }; }
              const rm = retardoMin(a);
              if (rm > 10) retardos += 1;
              if (!a.salida) return { d, t: 'olvido', txt: `Entró ${horaDe(a.entrada)} · no checó salida` };
              return { d, t: rm > 10 ? 'retardo' : 'ok', txt: `${horaDe(a.entrada)}–${horaDe(a.salida)}${rm > 10 ? ` · ${rm} min tarde` : ''}` };
            });
            return [
              <span key={`n${p.id}`} className="quien"><b>{p.nombre.split(' ')[0]}</b>{retardos || faltas ? <em>{[retardos && `${retardos} ret.`, faltas && `${faltas} falta`].filter(Boolean).join(' · ')}</em> : <em>impecable</em>}</span>,
              ...celdas.map((c) => <span key={`${p.id}${c.d}`} className={`celda ${c.t}`} title={`${p.nombre} · ${fechaCorta(c.d)}: ${c.txt}`} />),
            ];
          })}
        </div>
      </section>
    </div>
  );
}

// ── inventario por receta ───────────────────────────────────────────────────
const MOTIVOS = ['Se cortó', 'Se cayó', 'Caducó', 'Bebida rehecha', 'Prueba de receta'];

function Inventario({ e, suc, quien }) {
  const lista = insumosAlerta(e, suc);
  const [merma, setMerma] = useState(null);
  const [cant, setCant] = useState('');
  const [motivo, setMotivo] = useState(MOTIVOS[0]);
  const mermas = e.mermas.filter((m) => m.suc === suc).slice(0, 5);
  const cerrar = () => { setMerma(null); setCant(''); setMotivo(MOTIVOS[0]); };
  const bebidas = MENU.filter((m) => m.cat !== 'pan');
  return (
    <div className="bs-dos-panel">
      <section className="bs-tarjeta-panel">
        <div className="bs-tarjeta-cab">
          <h3>Inventario por receta</h3>
          <p className="bs-nota">Cada venta descuenta su receta. “Alcanza” usa el ritmo normal de {sucursalDe(suc).nombre}.</p>
        </div>
        <div className="bs-insumos">
          {lista.map((i) => {
            const estado = i.dias < 1.5 ? 'critico' : i.dias < 3 ? 'bajo' : 'bien';
            return (
              <div key={i.id} className={`bs-insumo ${estado}`}>
                <div className="bs-insumo-nombre">
                  <b>{i.nombre}</b>
                  <em>{cantidad(i.hay, i.u)} · paquete de {cantidad(i.paquete, i.u)}</em>
                </div>
                <div className="bs-insumo-barra" title={`Alcanza para ${i.dias.toFixed(1)} días`}>
                  <i style={{ width: `${Math.min(100, (i.dias / 7) * 100)}%` }} />
                </div>
                <span className="bs-insumo-dias">
                  {estado === 'critico' && <AlertTriangle size={14} />}
                  {i.dias < 1 ? `${Math.max(0, Math.round(i.dias * 14))} h` : `${i.dias.toFixed(1)} días`}
                </span>
                <div className="bs-insumo-acciones">
                  <button type="button" onClick={() => setMerma(i.id)} title="Registrar merma"><Trash2 size={15} /></button>
                  <button type="button" className="recibir" onClick={() => { recibirInsumo(suc, i.id, i.paquete); avisar(`Recibido: ${cantidad(i.paquete, i.u)} de ${i.nombre.toLowerCase()}`); }}><PackagePlus size={15} /> Recibir</button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="bs-columna">
        <section className="bs-tarjeta-panel">
          <h3>Lo que cuesta cada bebida</h3>
          <p className="bs-nota">Costo de insumos por receta (chico) contra precio. El café del club va en su termo: cuesta {dinero2(costoCafeGratis())}.</p>
          <div className="bs-costos">
            {bebidas.map((m) => {
              const c = costoReceta(m.id); const p = precioDe(e, m.id); const mg = p ? 1 - c / p : 0;
              return (
                <div key={m.id}>
                  <span>{m.nombre}</span>
                  <em>{dinero2(c)}</em>
                  <b className={mg < 0.7 ? 'bajo' : ''}>{Math.round(mg * 100)}%</b>
                </div>
              );
            })}
          </div>
        </section>
        <section className="bs-tarjeta-panel">
          <h3>Mermas recientes</h3>
          {!mermas.length && <p className="bs-nota">Sin mermas registradas hoy.</p>}
          {mermas.map((m) => <p key={m.id} className="bs-fila-simple"><span>{horaDe(m.t)} · {INSUMOS[m.ins].nombre}</span><em>{cantidad(m.cant, INSUMOS[m.ins].u)} · {m.motivo}</em></p>)}
        </section>
      </div>

      {merma && (
        <Ventana titulo={`Merma · ${INSUMOS[merma].nombre}`} alCerrar={cerrar} ancho={440}>
          <div className="bs-forma">
            <label className="bs-campo">Cantidad ({INSUMOS[merma].u})<input inputMode="decimal" value={cant} onChange={(ev) => setCant(ev.target.value.replace(/[^\d.]/g, ''))} placeholder={INSUMOS[merma].u === 'pz' ? '1' : INSUMOS[merma].u === 'g' ? '250' : '1000'} autoFocus /></label>
            <div className="bs-grupo"><span>Motivo</span><div>{MOTIVOS.map((x) => <button key={x} type="button" className={motivo === x ? 'activo' : ''} onClick={() => setMotivo(x)}>{x}</button>)}</div></div>
            <p className="bs-nota">Se descuenta del inventario y queda en la bitácora con tu nombre.</p>
            <button type="button" className="bs-boton grande" disabled={!(parseFloat(cant) > 0)} onClick={() => { registrarMerma(suc, merma, parseFloat(cant), motivo.toLowerCase(), quien); cerrar(); avisar('Merma registrada'); }}>Registrar merma</button>
          </div>
        </Ventana>
      )}
    </div>
  );
}

// ── bitácora ────────────────────────────────────────────────────────────────
const TIPOS = {
  corte: { nombre: 'Cortes', Icon: Receipt },
  cancelacion: { nombre: 'Cancelaciones', Icon: Ban },
  fondo: { nombre: 'Fondos', Icon: AlertTriangle },
  retardo: { nombre: 'Retardos', Icon: Clock },
  merma: { nombre: 'Mermas', Icon: Droplet },
  precio: { nombre: 'Precios', Icon: Tag },
};

export function Bitacora({ e, suc, compacta = false }) {
  const [filtro, setFiltro] = useState('todo');
  const lista = e.bitacora.filter((b) => (!suc || b.suc === suc || !b.suc) && (filtro === 'todo' || b.tipo === filtro));
  const hoy = inicioDia(0);
  return (
    <section className={`bs-tarjeta-panel ${compacta ? '' : 'ancha'}`}>
      {!compacta && (
        <div className="bs-cats">
          <button type="button" className={filtro === 'todo' ? 'activo' : ''} onClick={() => setFiltro('todo')}>Todo</button>
          {Object.entries(TIPOS).map(([id, t]) => <button key={id} type="button" className={filtro === id ? 'activo' : ''} onClick={() => setFiltro(id)}>{t.nombre}</button>)}
        </div>
      )}
      <div className="bs-bitacora">
        {!lista.length && <p className="bs-nota">Nada por aquí.</p>}
        <AnimatePresence initial={false}>
          {lista.slice(0, compacta ? 4 : 60).map((b) => {
            const T = TIPOS[b.tipo] || TIPOS.corte;
            const malo = (b.tipo === 'corte' || b.tipo === 'fondo') && b.monto < 0;
            return (
              <motion.div key={b.id} layout initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className={`bs-evento ${b.tipo} ${malo ? 'malo' : ''}`}>
                <i><T.Icon size={15} /></i>
                <div><b>{b.texto}</b><em>{b.t >= hoy ? `Hoy ${horaDe(b.t)}` : b.t >= hoy - DIA ? `Ayer ${horaDe(b.t)}` : fechaCorta(b.t)}{b.suc && !suc ? ` · ${sucursalDe(b.suc).nombre}` : ''}</em></div>
                {b.tipo === 'corte' && b.monto !== 0 && <span className={b.monto < 0 ? 'neg' : 'pos'}>{b.monto > 0 ? '+' : '−'}{dinero(Math.abs(b.monto))}</span>}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </section>
  );
}
