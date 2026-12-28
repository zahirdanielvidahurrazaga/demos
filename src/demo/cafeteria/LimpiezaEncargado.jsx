import { useRef, useState } from 'react';
import { Check, ChevronDown, Download, ExternalLink, Printer, X } from 'lucide-react';
import { EQUIPO, NEGOCIO, SUCURSALES, ahoraDe, encargadoDe, horaDe, lasDe, inicioDia, nombreCorto, sucursalDe } from './datos';
import { bajarExcel, cumplimiento, diasLimpieza, filasLimpieza, horaDeLista, lecturas, listaAbierta, listaDeHoy, quienDe, registrarCurso, registrarFumigacion, temasDe } from './operacion';
import { DIARIAS, FUENTES, LISTAS, NORMA, conDetalle, fueraDeRango, hechosDe, rangoDe, tareasDe } from './listas';
import { Cifras, Panel, Partes, Vacio } from './MarcoStaff';
import { Ventana, avisar, imprimir } from './comun';
import { Lecturas } from './Graficas';
import { Wordmark } from './marca';
import Lista from './Limpieza';
import './limpieza.css';

// ─────────────────────────────────────────────────────────────────────────────
// ENCARGADO → LIMPIEZA. Hoy = el local visto desde arriba: cada zona se va limpiando
// conforme el equipo palomea su lista, y al lado la hoja punto por punto (quién, a qué
// hora, cuánto marcó, qué no se pudo). Días anteriores = un mes de hojas. Temperaturas =
// las lecturas contra su límite. La norma = qué pide cada numeral y cómo van.
// ─────────────────────────────────────────────────────────────────────────────

const MES = 86400000;
const mayus = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const fechaLarga = (t) => mayus(new Date(t).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }));
const fechaMedia = (t) => new Date(t).toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '').replace(',', '');
const cuandoFue = (t) => (t >= inicioDia(0) ? `hoy, ${horaDe(t)}` : t >= inicioDia(-1) ? `ayer, ${horaDe(t)}` : `${fechaMedia(t)}, ${horaDe(t)}`);
const minutos = (l) => Math.max(1, Math.round((l.fin - l.inicio) / 60000));
const hoyDe = (e, suc, tipo) => (tipo === 'mantenimiento' ? listaAbierta(e, suc, tipo) || e.op.listas.filter((x) => x.suc === suc && x.tipo === tipo && x.fin).sort((a, b) => a.fin - b.fin).pop() : listaDeHoy(e, suc, tipo) || listaAbierta(e, suc, tipo));

export default function LimpiezaSeccion({ e, suc, quien, parte, setParte }) {
  const [hacer, setHacer] = useState(null); const [papel, setPapel] = useState(null);
  const s = sucursalDe(suc);
  return (
    <>
      <Partes titulo="Limpieza" parte={parte} setParte={setParte} partes={[['hoy', 'Hoy'], ['dias', 'Días anteriores'], ['temperatura', 'Temperaturas'], ['norma', 'La norma']]}
        derecha={<div className="be-acciones">
          <button type="button" className="be-b" onClick={() => setPapel(inicioDia(0))}><Printer size={16} />Imprimir hoja</button>
          <button type="button" className="be-b negro" onClick={() => { bajarExcel(`limpieza-${s.nombre.toLowerCase().replace(/\s+/g, '-')}`, filasLimpieza(e, suc)); avisar('Un mes de limpieza, listo para Excel'); }}><Download size={16} />Bajar a Excel</button>
        </div>} />
      {parte === 'hoy' && <DeHoy e={e} suc={suc} alHacer={setHacer} />}
      {parte === 'dias' && <Dias e={e} suc={suc} alImprimir={setPapel} />}
      {parte === 'temperatura' && <Temperaturas e={e} suc={suc} />}
      {parte === 'norma' && <Norma e={e} suc={suc} quien={quien} />}
      {hacer && <Ventana titulo={LISTAS[hacer].nombre} alCerrar={() => setHacer(null)} ancho={940} className="be-ventana"><Lista e={e} suc={suc} tipo={hacer} emp={quien} boton="Firmar" norma alFirmar={() => setHacer(null)} /></Ventana>}
      {papel && <HojaImpresa e={e} suc={suc} dia={papel} alCerrar={() => setPapel(null)} />}
    </>
  );
}

// ── hoy ─────────────────────────────────────────────────────────────────────
function DeHoy({ e, suc, alHacer }) {
  const h = (ahoraDe(e) - inicioDia(0)) / 3600000;
  const toca = DIARIAS.find((t) => !listaDeHoy(e, suc, t)) || 'cierre';
  // la que está en curso; si la que sigue todavía no toca, la última que se firmó
  const actual = h >= horaDeLista(suc, toca) - 0.6 || toca === 'apertura' ? toca : DIARIAS[DIARIAS.indexOf(toca) - 1];
  const [sel, setSel] = useState(null); const [zona, setZona] = useState(null); const tipo = sel || actual;
  const l = hoyDe(e, suc, tipo); const elegir = (t) => { setSel(t); setZona(null); };
  return (
    <>
      <div className="bl-momentos">{[...DIARIAS, 'mantenimiento'].map((t) => <Momento key={t} e={e} suc={suc} tipo={t} activo={t === tipo} alElegir={() => elegir(t)} />)}</div>
      <div className="bl-hoy">
        {tipo !== 'mantenimiento' && <div>
          <Plano l={l} tipo={tipo} zona={zona} setZona={setZona} />
          <Marcas l={l} tipo={tipo} />
        </div>}
        <Hoja l={l} tipo={tipo} zona={zona} setZona={setZona} accion={!l?.fin && <button type="button" className="be-b negro" onClick={() => alHacer(tipo)}>{l ? 'Seguir la lista' : 'Empezar'}</button>} />
      </div>
    </>
  );
}

function Momento({ e, suc, tipo, activo, alElegir }) {
  const l = hoyDe(e, suc, tipo); const T = LISTAS[tipo]; const h = l && hechosDe(l); const xs = l ? tareasDe(l) : T.tareas; const n = h ? xs.filter((x) => h[x.id]).length : 0;
  const mal = h ? xs.filter((x) => conDetalle(x, h[x.id])).length : 0; const ahora = (ahoraDe(e) - inicioDia(0)) / 3600000; const hora = horaDeLista(suc, tipo);
  const tarde = !l && hora && ahora > hora + 0.75;
  const txt = l?.fin ? `${nombreCorto(quienDe(l.emp))}, ${tipo === 'mantenimiento' ? fechaMedia(l.fin) : horaDe(l.fin)}` : l ? `Va en ${n} de ${xs.length}` : tarde ? 'Nadie la ha hecho' : tipo === 'mantenimiento' ? 'Una vez por semana' : `Toca a ${lasDe(inicioDia(0) + hora * 3600000)}`;
  return (
    <button type="button" className={`bl-momento ${activo ? 'activo' : ''} ${tarde ? 'tarde' : ''}`} aria-pressed={activo} onClick={alElegir}>
      <Aro pct={n / xs.length} tono={mal ? 'detalle' : l?.fin ? 'bien' : 'curso'}>{l?.fin ? (mal ? '!' : <Check size={19} strokeWidth={3} />) : n || ''}</Aro>
      <span><b>{T.corto}</b><em>{txt}{mal > 0 && l?.fin ? `. ${mal} con detalle` : ''}</em></span>
    </button>
  );
}
function Aro({ pct, tono, children }) {
  return <span className={`bl-aro ${tono}`}><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20.5" pathLength="1" /><circle className="va" cx="24" cy="24" r="20.5" pathLength="1" strokeDasharray={`${Math.max(pct, 0.0001)} 2`} opacity={pct ? 1 : 0} /></svg><i>{children}</i></span>;
}

// ── el local visto desde arriba ─────────────────────────────────────────────
const T2 = { fill: 'none', stroke: '#151413', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
const DIBUJO = {
  Personal: <g><rect x="12" y="10" width="42" height="28" rx="7" fill="#fff" {...T2} style={{ fill: '#fff' }} /><ellipse cx="33" cy="26" rx="13" ry="7" {...T2} style={{ fill: '#BFE0DB' }} /><path d="M33 10v8" {...T2} /><ellipse cx="62" cy="76" rx="25" ry="14" {...T2} style={{ fill: '#151413' }} /><path d="M50 84c4 5 20 5 24 0v6H50z" {...T2} style={{ fill: '#EDB23B' }} /><circle cx="62" cy="72" r="12" {...T2} style={{ fill: '#6B3F24' }} /></g>,
  Barra: <g><rect x="6" y="6" width="188" height="20" rx="6" {...T2} style={{ fill: '#EAD7B4' }} />{[22, 40, 58, 76, 94, 112, 130].map((x) => <circle key={x} cx={x} cy="16" r="5.5" {...T2} style={{ fill: '#fff' }} />)}<rect x="150" y="9" width="36" height="14" rx="3" {...T2} style={{ fill: '#1E6B67' }} />
    <rect x="6" y="50" width="188" height="50" rx="11" {...T2} style={{ fill: '#D2A86C' }} /><rect x="18" y="56" width="74" height="26" rx="6" {...T2} style={{ fill: '#E3E0D8' }} /><path d="M24 64h62" {...T2} />{[32, 55, 78].map((x) => <circle key={x} cx={x} cy="88" r="5" {...T2} style={{ fill: '#151413' }} />)}
    <circle cx="112" cy="72" r="11" {...T2} style={{ fill: '#6B3F24' }} /><circle cx="112" cy="72" r="4" {...T2} style={{ fill: '#EAD7B4' }} /><rect x="133" y="60" width="28" height="24" rx="6" {...T2} style={{ fill: '#D8ECEC' }} /><path d="M140 67h6v6h-6zM149 73h6v6h-6z" {...T2} strokeWidth="1.6" /><circle cx="178" cy="74" r="9" {...T2} style={{ fill: '#fff' }} /></g>,
  Refrigerador: <g><rect x="10" y="8" width="64" height="88" rx="9" {...T2} style={{ fill: '#E6EDEC' }} /><path d="M10 78h64M34 87h16" {...T2} /></g>,
  Baño: <g><rect x="24" y="8" width="34" height="13" rx="4" {...T2} style={{ fill: '#fff' }} /><ellipse cx="41" cy="42" rx="15" ry="20" {...T2} style={{ fill: '#fff' }} /><ellipse cx="41" cy="44" rx="8" ry="12" {...T2} style={{ fill: '#D8ECEC' }} /><rect x="68" y="58" width="26" height="36" rx="7" {...T2} style={{ fill: '#fff' }} /><ellipse cx="81" cy="77" rx="8" ry="11" {...T2} style={{ fill: '#BFE0DB' }} /></g>,
  Salón: <g>{[[46, 40], [128, 62], [212, 38], [276, 72]].map(([x, y], i) => <g key={x}><rect x={x - 36} y={y - 9} width="12" height="18" rx="5" {...T2} style={{ fill: i % 2 ? '#EDB23B' : '#E8672C' }} /><rect x={x + 24} y={y - 9} width="12" height="18" rx="5" {...T2} style={{ fill: i % 2 ? '#EDB23B' : '#E8672C' }} /><circle cx={x} cy={y} r="19" {...T2} style={{ fill: '#fff' }} /></g>)}</g>,
  Basura: <g>{[[12, '#1E6B67'], [50, '#E8672C']].map(([x, c]) => <g key={x}><rect x={x} y="20" width="30" height="34" rx="7" {...T2} style={{ fill: c }} /><path d={`M${x} 30h30M${x + 11} 25h8`} {...T2} /></g>)}</g>,
  Bodega: <g><rect x="8" y="8" width="84" height="22" rx="5" {...T2} style={{ fill: '#EAD7B4' }} /><rect x="16" y="12" width="20" height="14" rx="3" {...T2} style={{ fill: '#D2A86C' }} /><rect x="40" y="12" width="14" height="14" rx="3" {...T2} style={{ fill: '#86CFC6' }} /><circle cx="70" cy="19" r="6" {...T2} style={{ fill: '#fff' }} /><path d="M20 70 74 46" {...T2} strokeWidth="3" /><path d="m72 40 10 18 8-10-6-10z" {...T2} style={{ fill: '#EDB23B' }} /></g>,
};
const CAJA = { Personal: '0 0 92 100', Barra: '0 0 200 106', Refrigerador: '0 0 84 104', Baño: '0 0 104 102', Salón: '0 0 320 100', Basura: '0 0 92 74', Bodega: '0 0 100 76' };
const POLVO = [[12, 22], [28, 74], [46, 34], [61, 82], [74, 18], [86, 58], [38, 56], [90, 86]];

function Plano({ l, tipo, zona, setZona }) {
  const xs = l ? tareasDe(l) : LISTAS[tipo].tareas; const h = l ? hechosDe(l) : {};
  const refri = h.refri?.valor;
  return (
    <div className="bl-plano" role="group" aria-label="El local por zonas">
      {Object.keys(DIBUJO).map((z) => {
        const ts = xs.filter((x) => x.area === z); const n = ts.filter((x) => h[x.id]).length; const mal = ts.some((x) => conDetalle(x, h[x.id])); const p = ts.length ? n / ts.length : 0;
        const estado = !ts.length ? 'nada' : mal ? 'mal' : p === 1 ? 'limpia' : p ? 'va' : 'falta';
        return (
          <button key={z} type="button" disabled={!ts.length} className={`bl-zona ${estado} ${zona === z ? 'elegida' : ''}`} data-zona={z.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '')} aria-pressed={zona === z}
            aria-label={ts.length ? `${z}, ${n} de ${ts.length}` : `${z}, no toca en esta lista`} onClick={() => setZona(zona === z ? null : z)}>
            {ts.length > 0 && <span className="bl-polvo" style={{ opacity: 1 - p }} aria-hidden="true">{POLVO.map(([x, y]) => <i key={x} style={{ left: `${x}%`, top: `${y}%` }} />)}</span>}
            <span className="bl-dibujo"><svg viewBox={CAJA[z]} aria-hidden="true">{DIBUJO[z]}</svg>{z === 'Refrigerador' && <b>{refri != null ? `${refri}°` : '–'}</b>}</span>
            <span className="bl-pie"><em>{z === 'Refrigerador' ? 'Refri' : z}</em>{ts.length > 0 && <u>{mal ? '!' : p === 1 ? <Check size={14} strokeWidth={3.2} /> : `${n}/${ts.length}`}</u>}</span>
          </button>
        );
      })}
    </div>
  );
}

// lo que marcaron el termómetro y la tira de cloro, sobre su rango permitido
function Marcas({ l, tipo }) {
  const xs = (l ? tareasDe(l) : LISTAS[tipo].tareas).filter((x) => x.valor); const h = l ? hechosDe(l) : {};
  return (
    <div className="bl-marcas">{xs.map((x) => { const v = h[x.id]?.valor; const tope = x.valor.min != null ? 2 : 10; const mal = fueraDeRango(x.valor, v); return (
      <div key={x.id} className={mal ? 'mal' : ''}><span>{x.id === 'agua' ? 'Cloro del agua' : 'Refrigerador'}<b>{v != null ? `${v} ${x.valor.unidad}` : 'Sin tomar'}</b></span>
        <i style={{ '--a': `${((x.valor.min || 0) / tope) * 100}%`, '--b': `${(x.valor.max / tope) * 100}%` }}>{v != null && <u style={{ left: `${Math.min(98, (v / tope) * 100)}%` }} />}</i><em>{rangoDe(x.valor)}</em></div>
    ); })}</div>
  );
}

// ── la hoja: punto por punto ────────────────────────────────────────────────
export function Hoja({ l, tipo, dia, zona, setZona, accion }) {
  const xs = l ? tareasDe(l) : LISTAS[tipo].tareas; const h = l ? hechosDe(l) : {}; const areas = [...new Set(xs.map((x) => x.area))].filter((a) => !zona || a === zona);
  const [abre, setAbre] = useState(null); const mal = xs.filter((x) => conDetalle(x, h[x.id])).length;
  return (
    <section className="be-panel bl-hoja">
      <div className="be-panel-cab"><div><h2>{LISTAS[tipo].nombre}</h2><p>{l?.fin ? `${dia || tipo === 'mantenimiento' ? `${fechaLarga(l.inicio)}. ` : ''}De ${horaDe(l.inicio)} a ${horaDe(l.fin)}, ${minutos(l)} minutos` : l ? `Empezó a ${lasDe(l.inicio)}` : dia ? `${fechaLarga(dia)}. Nadie la firmó` : 'Todavía no empieza'}</p></div>{accion}</div>
      {zona && <button type="button" className="bl-filtro" onClick={() => setZona(null)}>Solo {zona.toLowerCase()}<X size={14} /></button>}
      {(l || !dia) ? areas.map((a) => { const ts = xs.filter((x) => x.area === a); return (
        <div key={a} className="bl-area"><h3>{a}<em>{ts.filter((x) => h[x.id]).length} de {ts.length}</em></h3>
          <ul>{ts.map((x) => { const q = h[x.id]; const m = conDetalle(x, q); return (
            <li key={x.id} className={m ? 'mal' : q ? 'si' : ''}>
              <i>{m ? '!' : q ? <Check size={14} strokeWidth={3.2} /> : null}</i>
              <div><b>{x.texto}</b><em>{q ? `${q.no || q.accion ? `${(q.no || q.accion).replace(/\.$/, '')}. ` : ''}${nombreCorto(quienDe(q.emp))}, ${horaDe(q.t)}` : 'Pendiente'}</em>{abre === x.id && <p>{NORMA[x.norma]}</p>}</div>
              {x.valor && q && !q.no && <strong>{q.valor} {x.valor.unidad}</strong>}
              {x.norma ? <button type="button" aria-expanded={abre === x.id} onClick={() => setAbre(abre === x.id ? null : x.id)} aria-label={`Qué pide el punto ${x.norma} de la norma`}>{x.norma}<ChevronDown size={13} /></button> : <span className="bl-propia">Propia</span>}
            </li>
          ); })}</ul></div>
      ); }) : <Vacio>No hay registro de esa lista, así que cuenta como no cumplida.</Vacio>}
      {l?.fin && <footer><span>Firmó <b>{quienDe(l.emp)}</b></span><span>{horaDe(l.fin)}</span>{mal > 0 && <em>{mal === 1 ? 'Un punto quedó con detalle' : `${mal} puntos quedaron con detalle`}</em>}</footer>}
    </section>
  );
}

// ── días anteriores ─────────────────────────────────────────────────────────
const ESTADOS = { bien: 'Completa', detalle: 'Con detalle', falta: 'Nadie la firmó', curso: 'En curso', espera: 'Todavía no toca', cerrado: 'Cerrado' };
export function Calendario({ dias, sel, alElegir, tipos = DIARIAS }) {
  const [tip, setTip] = useState(null);
  return (
    <div className="bl-cal" style={{ '--n': dias.length }} onMouseLeave={() => setTip(null)}>
      <span />{dias.map((d) => <span key={d.dia} className={`bl-cal-dia ${d.dia === inicioDia(0) ? 'hoy' : ''}`}>{new Date(d.dia).toLocaleDateString('es-MX', { weekday: 'narrow' })}<b>{new Date(d.dia).getDate()}</b></span>)}
      {tipos.map((t) => [<span key={t} className="bl-cal-n">{LISTAS[t].corto}</span>, ...dias.map((d, i) => { const c = d[t]; const quien = c.l ? `, ${nombreCorto(quienDe(c.l.emp))}` : ''; return (
        <button key={`${t}${d.dia}`} type="button" disabled={c.estado === 'cerrado' || c.estado === 'espera'} className={`${c.estado} ${sel && sel.dia === d.dia && sel.tipo === t ? 'elegido' : ''}`} aria-label={`${fechaMedia(d.dia)}, ${LISTAS[t].corto}: ${ESTADOS[c.estado]}${quien}`}
          onMouseEnter={(ev) => { const b = ev.currentTarget; setTip({ x: b.offsetLeft + b.offsetWidth / 2, y: b.offsetTop, i, a: `${mayus(fechaMedia(d.dia))}, ${LISTAS[t].corto.toLowerCase()}`, b: `${ESTADOS[c.estado]}${quien}` }); }} onClick={() => alElegir(d.dia, t)}>{{ detalle: '!', falta: '×' }[c.estado] || ''}</button>
      ); })])}
      {tip && <div className={`bl-tip ${tip.i < 3 ? 'izq' : tip.i > dias.length - 4 ? 'der' : ''}`} style={{ left: tip.x, top: tip.y }}><b>{tip.b}</b>{tip.a}</div>}
    </div>
  );
}
export const LeyendaCal = () => <div className="bl-leyenda"><span><i className="bien" />Completa</span><span><i className="detalle">!</i>Con detalle</span><span><i className="falta">×</i>Nadie la firmó</span></div>;

function Dias({ e, suc, alImprimir }) {
  const n = window.innerWidth < 620 ? 12 : 30; const D = diasLimpieza(e, suc, n); const C = cumplimiento(e, suc); const hoja = useRef(null);
  const def = C.mal.find((m) => m.l) || {}; const ult = [...D].reverse().find((d) => d.cierre.l?.fin);
  const [sel, setSel] = useState(null); const S = sel || (def.dia ? { dia: def.dia, tipo: def.tipo } : { dia: ult?.dia, tipo: 'cierre' });
  const l = e.op.listas.filter((x) => x.suc === suc && x.tipo === S.tipo && x.fin && x.inicio >= S.dia && x.inicio < S.dia + MES).pop();
  const ver = (dia, tipo) => { setSel({ dia, tipo }); if (window.innerWidth < 1100) hoja.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const lecturasMal = C.mal.filter((m) => m.h && m.h.valor != null).length; const noPudo = C.mal.filter((m) => m.h?.no).length;
  return (
    <>
      <Cifras xs={[
        { t: 'Cumplimiento, 30 días', v: `${C.pct.toFixed(1)}%`, d: 'De todos los puntos que tocaban' }, { t: 'Listas firmadas', v: `${C.firmadas} de ${C.listas}`, d: C.faltaron ? `${C.faltaron} sin firma` : 'Todas' },
        { t: 'No se pudieron', v: noPudo, d: 'Con su motivo anotado' }, { t: 'Lecturas fuera de rango', v: lecturasMal, d: lecturasMal ? 'Con lo que se hizo' : 'Ninguna' },
      ]} />
      <Panel titulo={`Últimos ${n} días`} accion={<LeyendaCal />}><Calendario dias={D} sel={S} alElegir={ver} /></Panel>
      <div className="be-dos fijo" ref={hoja}>
        <Hoja key={`${S.dia}${S.tipo}`} l={l} tipo={S.tipo} dia={S.dia} accion={<button type="button" className="be-b" onClick={() => alImprimir(S.dia)}><Printer size={16} />Imprimir el día</button>} />
        <Panel titulo="Lo que quedó con detalle" nota={C.mal.length ? 'Toca uno para ver su hoja.' : undefined}>
          <div className="bl-detalles">{C.mal.map((m, i) => <button key={i} type="button" className={S.dia === m.dia && S.tipo === m.tipo ? 'activo' : ''} onClick={() => ver(m.dia, m.tipo)}>
            <b>{!m.l ? `${LISTAS[m.tipo].corto} sin firmar` : m.h.no ? m.h.no : `${m.x.id === 'agua' ? 'Cloro' : 'Refrigerador'} en ${m.h.valor} ${m.x.valor.unidad}`}</b>
            <em>{mayus(fechaMedia(m.dia))}, {LISTAS[m.tipo].corto.toLowerCase()}{m.l ? `. ${m.h.no ? m.x.texto : m.h.accion}` : ''}</em></button>)}{!C.mal.length && <Vacio>Nada: un mes completo.</Vacio>}</div>
        </Panel>
      </div>
    </>
  );
}

// las 4 barras juntas (Dueño → Comparar): un cuadro por día, con lo peor que pasó ese día
export function LimpiezaBarras({ e }) {
  const n = window.innerWidth < 620 ? 12 : 30; const [tip, setTip] = useState(null); const [papel, setPapel] = useState(null);
  const F = SUCURSALES.map((s) => ({ s, dias: diasLimpieza(e, s.id, n) }));
  const peor = (d) => (d.cerrado ? 'cerrado' : ['falta', 'detalle'].find((k) => DIARIAS.some((t) => d[t].estado === k)) || (DIARIAS.every((t) => d[t].estado === 'bien') ? 'bien' : 'curso'));
  const que = (d) => DIARIAS.filter((t) => ['falta', 'detalle'].includes(d[t].estado)).map((t) => `${LISTAS[t].corto}: ${ESTADOS[d[t].estado].toLowerCase()}`).join('. ');
  return (
    <Panel titulo="Limpieza de cada barra" nota="Un cuadro por día. Tócalo y sale la hoja con cada punto, quién lo hizo y a qué hora." accion={<LeyendaCal />}>
      <div className="bl-cal" style={{ '--n': n }} onMouseLeave={() => setTip(null)}>
        <span />{F[0].dias.map((d) => <span key={d.dia} className={`bl-cal-dia ${d.dia === inicioDia(0) ? 'hoy' : ''}`}>{new Date(d.dia).toLocaleDateString('es-MX', { weekday: 'narrow' })}<b>{new Date(d.dia).getDate()}</b></span>)}
        {F.map(({ s, dias }) => [<span key={s.id} className="bl-cal-n">{s.nombre}</span>, ...dias.map((d, i) => { const k = peor(d); const txt = { bien: 'Las 3 listas completas', curso: 'Van a tiempo', cerrado: 'Cerrado' }[k] || que(d); return (
          <button key={`${s.id}${d.dia}`} type="button" disabled={k === 'cerrado'} className={k} aria-label={`${s.nombre}, ${fechaMedia(d.dia)}: ${txt}`} onClick={() => setPapel({ suc: s.id, dia: d.dia })}
            onMouseEnter={(ev) => { const b = ev.currentTarget; setTip({ x: b.offsetLeft + b.offsetWidth / 2, y: b.offsetTop, i, a: `${s.nombre}, ${fechaMedia(d.dia)}`, b: txt }); }}>{{ detalle: '!', falta: '×' }[k] || ''}</button>
        ); })])}
        {tip && <div className={`bl-tip ${tip.i < 3 ? 'izq' : tip.i > n - 4 ? 'der' : ''}`} style={{ left: tip.x, top: tip.y }}><b>{tip.b}</b>{tip.a}</div>}
      </div>
      {papel && <HojaImpresa e={e} suc={papel.suc} dia={papel.dia} alCerrar={() => setPapel(null)} />}
    </Panel>
  );
}

// ── temperaturas ────────────────────────────────────────────────────────────
function Temperaturas({ e, suc }) {
  const dias = window.innerWidth < 620 ? 7 : 14;
  const refri = lecturas(e, suc, 'refri', dias - 1); const agua = lecturas(e, suc, 'agua', dias - 1); const llego = lecturas(e, suc, 'temp', 30).reverse(); const mal = [...lecturas(e, suc, 'refri', 30), ...lecturas(e, suc, 'agua', 30)].filter((x) => x.fuera);
  const prom = (xs) => (xs.length ? (xs.reduce((n, x) => n + x.v, 0) / xs.length).toFixed(1) : '–');
  const quien = (x) => `${mayus(cuandoFue(x.t))}, ${nombreCorto(quienDe(x.emp))}`;
  return (
    <>
      <Panel titulo="Refrigerador" nota={`Se anota tres veces al día. Promedio de ${dias} días: ${prom(refri)} °C.`}>
        <Lecturas xs={refri} dias={dias} max={7} tope={10} unidad="°C" detalle={quien} etiqueta={`Temperatura del refrigerador, ${dias} días`} />
      </Panel>
      <div className="be-dos igual">
        <div>
          <Panel titulo="Cloro del agua" nota={`Una vez al día, antes de abrir. Promedio: ${prom(agua)} mg/L.`}><Lecturas xs={agua} dias={dias} min={0.2} max={1.5} tope={2} unidad="mg/L" detalle={quien} alto={190} etiqueta={`Cloro del agua, ${dias} días`} /></Panel>
          <Panel titulo="Fuera de rango" nota="Últimos 30 días, con lo que se hizo.">
            <div>{mal.map((x) => <div key={x.t} className="be-fila"><div><b>{x.accion}</b><em>{quien(x)}</em></div><strong>{x.v} {x.v > 2 ? '°C' : 'mg/L'}</strong></div>)}{!mal.length && <Vacio>Ninguna lectura se salió.</Vacio>}</div>
          </Panel>
        </div>
        <Panel titulo="Al recibir lácteos" nota="Deben llegar a 4 °C o menos. Si no, no se reciben.">
          <div className="be-tabla-env"><table className="be-tabla"><thead><tr><th>Día</th><th>Recibió</th><th className="n">Llegó a</th></tr></thead><tbody>{llego.slice(0, 11).map((x) => <tr key={x.t}><td><b>{mayus(fechaMedia(x.t))}</b><em>{horaDe(x.t)}</em></td><td>{nombreCorto(quienDe(x.emp))}</td><td className="n"><b style={x.fuera ? { color: '#A33C12' } : undefined}>{x.v} °C</b></td></tr>)}</tbody></table></div>
        </Panel>
      </div>
    </>
  );
}

// ── la norma ────────────────────────────────────────────────────────────────
function Norma({ e, suc, quien }) {
  const T = temasDe(e, suc); const P = e.op.papeles[suc]; const [abre, setAbre] = useState(T[0].nombre); const hoy = inicioDia(0); const C = cumplimiento(e, suc);
  const curso = (t) => { const vence = t + 365 * MES; const d = Math.round((vence - hoy) / MES); return { d, txt: d < 0 ? 'Ya se venció' : d < 45 ? `Vence en ${d} días` : `Vence el ${new Date(vence).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })}` }; };
  const fum = Math.round((P.fumigacion.vence - hoy) / MES);
  return (
    <>
      <section className="bl-norma">
        <div><h2>NOM-251-SSA1-2009</h2><p>Es la norma de higiene para quien prepara alimentos y bebidas. Está vigente: en su última revisión, del 7 de enero de 2025, se confirmó sin cambios.</p>
          <nav>{FUENTES.map((f) => <a key={f.url} href={f.url} target="_blank" rel="noreferrer">{f.nombre}<ExternalLink size={14} /></a>)}</nav></div>
        <div className="bl-norma-n"><b>{C.pct.toFixed(1)}%</b><span>de los puntos cumplidos en 30 días</span></div>
      </section>
      <div className="be-dos">
        <section className="be-panel bl-temas">
          <div className="be-panel-cab"><div><h2>Qué pide y cómo vamos</h2><p>{Object.keys(NORMA).length} puntos de la norma están dentro de las listas. El texto es un resumen.</p></div></div>
          {T.map((t) => <div key={t.nombre} className={`bl-tema ${abre === t.nombre ? 'abierto' : ''}`}>
            <button type="button" aria-expanded={abre === t.nombre} onClick={() => setAbre(abre === t.nombre ? null : t.nombre)}><b>{t.nombre}</b><span><i style={{ width: `${t.pct}%` }} /></span><em>{t.pct === 100 ? '100' : t.pct.toFixed(1)}%</em><ChevronDown size={18} /></button>
            {abre === t.nombre && <ul>{t.xs.map((x) => <li key={x.num}><strong>{x.num}</strong><div><b>{x.texto}</b><em>{[...x.listas].map((k) => LISTAS[k].corto).join(', ')}{x.ultima ? `. Última vez: ${cuandoFue(x.ultima.t)}` : ''}</em></div><span>{x.bien} de {x.veces}</span></li>)}</ul>}
          </div>)}
        </section>
        <div>
          <Panel titulo="Curso de higiene" nota="La norma lo pide una vez al año a quien prepara (5.14.1).">
            <div>{EQUIPO.filter((p) => p.suc === suc).map((p) => { const c = curso(P.cursos[p.id]); return <div key={p.id} className="be-fila"><div><b>{p.nombre}</b><em className={c.d < 45 ? 'bl-urge' : ''}>{c.txt}</em></div>{c.d < 45 && <button type="button" className="be-b negro" onClick={() => { registrarCurso(suc, p.id); avisar(`Curso de ${nombreCorto(p.nombre)} al día`); }}>Ya lo tomó</button>}</div>; })}</div>
          </Panel>
          <Panel titulo="Fumigación" nota="Con constancia y licencia sanitaria de quien la hace (5.10.11).">
            <div className="be-fila"><div><b>{P.fumigacion.quien}</b><em>{mayus(fechaMedia(P.fumigacion.t))}. Licencia {P.fumigacion.licencia}</em><em className={fum < 20 ? 'bl-urge' : ''}>{fum < 0 ? 'Ya toca otra' : `La siguiente, en ${fum} días`}</em></div>{fum < 45 && <button type="button" className="be-b" onClick={() => { registrarFumigacion(suc, quien); avisar('Fumigación registrada'); }}>Ya se hizo</button>}</div>
          </Panel>
          <p className="bs-nota">El Distintivo H es aparte y voluntario: se basa en la NMX-F-605-NORMEX-2018. Estas listas ya guardan los registros que sirven para pedirlo.</p>
        </div>
      </div>
    </>
  );
}

// ── la hoja en papel, por si llega una verificación ─────────────────────────
function HojaImpresa({ e, suc, dia, alCerrar }) {
  const ref = useRef(null); const s = sucursalDe(suc);
  const de = (tipo) => e.op.listas.filter((x) => x.suc === suc && x.tipo === tipo && x.inicio >= dia && x.inicio < dia + MES).pop();
  return (
    <Ventana titulo="Hoja del día" alCerrar={alCerrar} ancho={860} className="be-ventana">
      <div className="bl-papel-env"><div className="bl-papel" ref={ref}>
        <header><Wordmark alto={26} color="#111" /><div><b>Registro diario de limpieza y desinfección</b><span>{s.nombre}. {fechaLarga(dia)} de {new Date(dia).getFullYear()}</span></div></header>
        {DIARIAS.map((tipo) => { const l = de(tipo); const h = l ? hechosDe(l) : {}; return (
          <section key={tipo}><h3>{LISTAS[tipo].nombre}<span>{l?.fin ? `Firmó ${quienDe(l.emp)}, ${horaDe(l.fin)}` : l ? 'En curso' : 'Sin hacer'}</span></h3>
            <table><thead><tr><th>Punto</th><th>NOM-251</th><th>Resultado</th><th>Hora</th><th>Quién</th></tr></thead><tbody>{(l ? tareasDe(l) : LISTAS[tipo].tareas).map((x) => { const q = h[x.id]; return <tr key={x.id}><td>{x.texto}{q?.accion && <em>{q.accion}</em>}</td><td>{x.norma || ''}</td><td>{q ? q.no ? `No: ${q.no}` : x.valor ? `${q.valor} ${x.valor.unidad}` : 'Hecho' : ''}</td><td>{q ? horaDe(q.t) : ''}</td><td>{q ? nombreCorto(quienDe(q.emp)) : ''}</td></tr>; })}</tbody></table></section>
        ); })}
        <footer><span>Revisó: {encargadoDe(suc).nombre}</span><span>{NEGOCIO.nombre || 'Barista Coffee Club'}. Con base en la NOM-251-SSA1-2009</span></footer>
      </div></div>
      <button type="button" className="bs-boton grande bl-imprimir" onClick={() => imprimir(ref.current)}><Printer size={18} />Imprimir</button>
    </Ventana>
  );
}
