import { useEffect, useMemo, useState } from 'react';
import {
  EXPERIENCIAS, MESES, PAQUETES, activarLluvia, ahora, editarNoche, editarPrecio, esperaDe, fechaCorta, fechaDe, fechaLarga,
  horaDe, isoDe, moverPrivada, nivelDe, nochePorId, ocultarFoto, ocupados, pesos, reservasDe, tel, useArda,
} from './datos';
import Galeria from './Galeria';
import { cargarSerif } from './versiones/hojas';

// ─────────────────────────────────────────────────────────────────────────────
// DUEÑO — la temporada en un vistazo. El calendario es el mismo que hoy
// publican en Instagram (mar–sáb), pero vivo: cada noche con su ocupación,
// su obra y lo que falta cobrar. Precios y cupos se cambian aquí y el sitio
// los cobra al instante.
// ─────────────────────────────────────────────────────────────────────────────

const SECCIONES = [['temporada', 'Temporada'], ['dinero', 'Dinero'], ['clientes', 'Clientes'], ['fotos', 'Fotos'], ['extras', 'Regalos y privadas'], ['precios', 'Paquetes'], ['puerta', 'La puerta']];

export default function Dueno() {
  const e = useArda();
  const [sec, setSec] = useState('temporada');
  useEffect(() => { cargarSerif(); }, []);
  const titulo = SECCIONES.find(([k]) => k === sec)[1];
  return (
    <div className="ar-staff ar-dueno">
      <header className="ar-staff-cab">
        <div>
          <p className="ar-staff-et">Casa Arda · dueño · {fechaLarga(isoDe(ahora()))}</p>
          <h1>{titulo}{sec === 'temporada' && <em> de {MESES[new Date(ahora()).getMonth()]}</em>}</h1>
        </div>
        <nav className="ar-staff-filtros grande">
          {SECCIONES.map(([k, t]) => <button key={k} type="button" className={sec === k ? 'on' : ''} onClick={() => setSec(k)}>{t}</button>)}
        </nav>
      </header>
      {sec === 'temporada' && <HoyNoche e={e} />}
      {sec === 'temporada' && <Temporada e={e} />}
      {sec === 'dinero' && <Dinero e={e} />}
      {sec === 'clientes' && <Clientes e={e} />}
      {sec === 'fotos' && <FotosModera e={e} />}
      {sec === 'extras' && <Extras e={e} />}
      {sec === 'precios' && <Precios e={e} />}
      {sec === 'puerta' && <PuertaInfo e={e} />}
    </div>
  );
}

function Temporada({ e }) {
  const hoy = new Date(ahora());
  const [mes, setMes] = useState(() => ({ y: hoy.getFullYear(), m: hoy.getMonth() }));
  const [sel, setSel] = useState(null);
  const semanas = useMemo(() => {
    const ini = new Date(mes.y, mes.m, 1);
    const fin = new Date(mes.y, mes.m + 1, 0).getDate();
    const filas = []; let fila = Array(5).fill(null);
    for (let d = 1; d <= fin; d += 1) {
      const dt = new Date(mes.y, mes.m, d); const dow = dt.getDay();
      if (dow === 0 || dow === 1) { if (dow === 1 && fila.some(Boolean)) { filas.push(fila); fila = Array(5).fill(null); } continue; }
      fila[dow - 2] = isoDe(dt);
    }
    if (fila.some(Boolean)) filas.push(fila);
    void ini; return filas;
  }, [mes]);
  const mover = (k) => setMes(({ y, m }) => { const d = new Date(y, m + k, 1); return { y: d.getFullYear(), m: d.getMonth() }; });
  const isoHoy = isoDe(hoy);
  const noche = sel && nochePorId(e, sel);

  return (
    <div className="ar-temporada">
      <div className="ar-cal">
        <div className="ar-cal-cab">
          <button type="button" onClick={() => mover(-1)} aria-label="Mes anterior">←</button>
          <h2>{MESES[mes.m]} <span>{mes.y}</span></h2>
          <button type="button" onClick={() => mover(1)} aria-label="Mes siguiente">→</button>
        </div>
        <div className="ar-cal-dias">{['Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map((d) => <span key={d}>{d}</span>)}</div>
        {semanas.map((f) => (
          <div className="ar-cal-fila" key={f.find(Boolean)}>
            {f.map((iso, i) => {
              if (!iso) return <div key={i} className="ar-cal-celda nada" />;
              const ns = e.noches.filter((n) => n.fecha === iso);
              return (
                <div key={iso} className={`ar-cal-celda ${iso === isoHoy ? 'hoy' : ''} ${iso < isoHoy ? 'paso' : ''} ${!ns.length ? 'cerrado' : ''}`}>
                  <span className="d">{fechaDe(iso).getDate()}</span>
                  {ns.map((n) => {
                    const o = ocupados(e, n.id) / n.cupo;
                    return (
                      <button key={n.id} type="button" className={`ar-cal-noche t-${n.tipo} ${sel === n.id ? 'on' : ''} ${n.cerrada ? 'cerr' : ''}`} onClick={() => setSel(n.id)}>
                        <b>{EXPERIENCIAS[n.tipo].corto}</b>
                        <small>{o >= 1 ? 'Lleno' : `${Math.round(o * 100)}%`}</small>
                        <em>{n.obra.nombre}</em>
                        <i style={{ '--o': Math.min(1, o) }} />
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        ))}
        <p className="ar-cal-ley"><i className="t-arte" /> Noche de Arte <i className="t-neon" /> Noche Neón <i className="t-taller" /> Taller · la barra es la ocupación</p>
      </div>

      <aside className="ar-cal-detalle">
        {noche ? <DetalleNoche e={e} n={noche} /> : (
          <div className="ar-cal-vacio">
            <p>Toca una noche para ver quién viene, cambiar la obra o el cupo.</p>
            <Proximas e={e} alElegir={setSel} />
          </div>
        )}
      </aside>
    </div>
  );
}

// HOY: la noche de hoy (o la próxima) en una franja, lo primero que ve el dueño
function HoyNoche({ e }) {
  const hoy = isoDe(ahora());
  const n = e.noches.find((x) => x.fecha === hoy && !x.cerrada) || e.noches.find((x) => x.fecha > hoy);
  if (!n) return null;
  const rs = reservasDe(e, n.id);
  const o = ocupados(e, n.id);
  const deben = rs.filter((r) => r.total > r.pagado);
  const alergias = rs.filter((r) => r.alergias?.length).length;
  return (
    <section className={`ar-hoy t-${n.tipo}`} style={{ '--o': Math.min(1, o / n.cupo) }}>
      <div className="ar-hoy-que">
        <p className="ar-staff-et">{n.fecha === hoy ? 'Hoy' : 'Próxima noche'} · {fechaLarga(n.fecha)}</p>
        <h2>{EXPERIENCIAS[n.tipo].nombre} <em>«{n.obra.nombre}»</em></h2>
      </div>
      <div className="ar-hoy-aro"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" /><circle cx="22" cy="22" r="19" className="v" pathLength="1" /></svg><b>{o}<small>/{n.cupo}</small></b></div>
      <p className="ar-hoy-dato"><b>{pesos(rs.reduce((s, r) => s + r.pagado, 0))}</b><span>cobrado</span></p>
      <p className="ar-hoy-dato"><b>{deben.length}</b><span>{deben.length === 1 ? 'mesa debe' : 'mesas deben'} · {pesos(deben.reduce((s, r) => s + r.total - r.pagado, 0))}</span></p>
      <p className="ar-hoy-dato"><b>{alergias}</b><span>con alergias</span></p>
      <p className="ar-hoy-dato"><b>{esperaDe(e, n.id).length}</b><span>en lista de espera</span></p>
    </section>
  );
}

function Proximas({ e, alElegir }) {
  const hoy = isoDe(ahora());
  const ns = e.noches.filter((n) => n.fecha >= hoy).slice(0, 7);
  return (
    <ul className="ar-prox">
      {ns.map((n) => {
        const o = ocupados(e, n.id);
        return (
          <li key={n.id}><button type="button" onClick={() => alElegir(n.id)}>
            <span>{fechaLarga(n.fecha)}</span><b>{EXPERIENCIAS[n.tipo].nombre}</b><em>{o}/{n.cupo}</em>
          </button></li>
        );
      })}
    </ul>
  );
}

function DetalleNoche({ e, n }) {
  const rs = reservasDe(e, n.id);
  const total = rs.reduce((s, r) => s + r.total, 0);
  const cobrado = rs.reduce((s, r) => s + r.pagado, 0);
  return (
    <div className="ar-noche-det">
      <p className="ar-staff-et">{fechaLarga(n.fecha)} · {EXPERIENCIAS[n.tipo].nombre}</p>
      <label className="ar-campo"><span>{n.tipo === 'taller' ? 'Taller' : 'Obra de la noche'}</span>
        <input value={n.obra.nombre} onChange={(ev) => editarNoche(n.id, { obra: { ...n.obra, nombre: ev.target.value } })} />
      </label>
      <div className="ar-noche-fila">
        <label className="ar-campo"><span>Cupo</span>
          <input type="number" min={ocupados(e, n.id)} max={80} value={n.cupo} onChange={(ev) => editarNoche(n.id, { cupo: Math.max(ocupados(e, n.id), Number(ev.target.value) || 0) })} />
        </label>
        <button type="button" className={`ar-mini ${n.cerrada ? 'on' : ''}`} onClick={() => editarNoche(n.id, { cerrada: !n.cerrada })}>{n.cerrada ? 'Reabrir ventas' : 'Cerrar ventas'}</button>
      </div>
      <button type="button" className={`ar-lluvia ${n.lluvia ? 'on' : ''}`} onClick={() => activarLluvia(n.id, !n.lluvia)}>
        <b>{n.lluvia ? 'Plan B por lluvia activado' : 'Activar plan B por lluvia'}</b>
        <span>{n.lluvia ? `Se avisó a ${rs.length} reservas: cada quien cambia de fecha o se queda con saldo a favor. Toca para quitarlo.` : 'Avisa a todos por WhatsApp y les deja cambiar de fecha o pedir saldo a favor con un toque.'}</span>
      </button>
      {esperaDe(e, n.id).length > 0 && (
        <div className="ar-noche-espera">
          <p className="ar-staff-et">Lista de espera · {esperaDe(e, n.id).length}</p>
          {esperaDe(e, n.id).map((x, i) => <p key={x.id}><span>{i + 1}. {x.nombre} · {x.personas}</span><em>{x.estado === 'oferta' ? 'oferta enviada' : x.auto ? 'automático' : 'le avisamos'}</em></p>)}
        </div>
      )}
      <div className="ar-noche-cifras">
        <p><b>{ocupados(e, n.id)}</b><span>de {n.cupo} lugares</span></p>
        <p><b>{pesos(cobrado)}</b><span>cobrado</span></p>
        <p><b>{pesos(total - cobrado)}</b><span>por cobrar</span></p>
      </div>
      <ul className="ar-noche-lista">
        {rs.sort((a, b) => b.creada - a.creada).map((r) => (
          <li key={r.id}>
            <span>{r.nombre}{r.nueva && <em> nueva</em>}</span>
            <small>{r.personas} · {PAQUETES[r.paquete].nombre} · {r.ocasion} · {r.origen === 'espera' ? 'lista de espera' : r.origen === 'web' ? 'web' : 'WhatsApp'}{r.alergias?.length ? ` · ${r.alergias.join(', ')}` : ''}{r.grupo ? ` · grupo ${r.grupo.pagaron.length}/${r.grupo.partes}` : ''}{r.cedida ? ` · cedida por ${r.cedida.de}` : ''}</small>
            <b>{r.total > r.pagado ? `debe ${pesos(r.total - r.pagado)}` : 'pagado'}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Dinero({ e }) {
  const t = ahora();
  const hoy = isoDe(t);
  const mesIso = hoy.slice(0, 7);
  const del = (pred) => e.reservas.filter((r) => { const n = !r.cancelada && nochePorId(e, r.nocheId); return n && pred(n, r); });
  const mesR = del((n) => n.fecha.startsWith(mesIso));
  const venta = mesR.reduce((s, r) => s + r.total, 0);
  const futuras = del((n) => n.fecha >= hoy);
  const porCobrar = futuras.reduce((s, r) => s + r.total - r.pagado, 0);
  const anticipos = futuras.reduce((s, r) => s + r.pagado, 0);
  const web = mesR.filter((r) => r.origen === 'web').length;
  // ventas por día (últimos 21 días) según cuándo se reservó
  const dias = Array.from({ length: 21 }, (_, i) => {
    const iso = isoDe(t - (20 - i) * 86400000);
    const v = e.reservas.filter((r) => !r.cancelada && isoDe(r.creada) === iso).reduce((s, r) => s + r.pagado, 0);
    return { iso, v };
  });
  const max = Math.max(...dias.map((d) => d.v), 1);
  const porPaq = Object.values(PAQUETES).map((p) => ({ p, n: mesR.filter((r) => r.paquete === p.id).length }));
  const totPaq = porPaq.reduce((s, x) => s + x.n, 0) || 1;
  const recientes = [...e.reservas].sort((a, b) => b.creada - a.creada).slice(0, 6);

  return (
    <div className="ar-dinero">
      <div className="ar-kpis">
        <p><b>{pesos(venta)}</b><span>vendido para noches de {MESES[new Date(t).getMonth()]}</span></p>
        <p><b>{pesos(anticipos)}</b><span>ya cobrado de noches que vienen</span></p>
        <p><b>{pesos(porCobrar)}</b><span>falta cobrar (anticipos del 50%)</span></p>
        <p><b>{Math.round((web / (mesR.length || 1)) * 100)}%</b><span>reservó solo, sin escribir por WhatsApp</span></p>
      </div>
      <div className="ar-graf">
        <p className="ar-staff-et">Cobrado por día · últimas 3 semanas</p>
        <svg viewBox="0 0 630 180" preserveAspectRatio="none">
          {dias.map((d, i) => {
            const h = (d.v / max) * 150;
            return <rect key={d.iso} x={i * 30 + 4} y={160 - h} width="22" height={h} rx="2" className={d.iso === hoy ? 'hoy' : ''}><title>{`${d.iso}: ${pesos(d.v)}`}</title></rect>;
          })}
          <line x1="0" y1="160.5" x2="630" y2="160.5" />
        </svg>
      </div>
      <div className="ar-dinero-bajo">
        <div className="ar-mezcla">
          <p className="ar-staff-et">Qué se vende este mes</p>
          {porPaq.map(({ p, n }) => (
            <p key={p.id}><span>{p.nombre}</span><i style={{ '--w': n / totPaq }} /><b>{Math.round((n / totPaq) * 100)}%</b></p>
          ))}
        </div>
        <div className="ar-recientes">
          <p className="ar-staff-et">Últimas reservas</p>
          <ul>{recientes.map((r) => { const n = nochePorId(e, r.nocheId); return (
            <li key={r.id}><span>{isoDe(r.creada) === hoy ? horaDe(r.creada) : fechaCorta(isoDe(r.creada))}</span><b>{r.nombre}</b><small>{n && fechaLarga(n.fecha)} · {PAQUETES[r.paquete].nombre}</small><em>{pesos(r.pagado)}</em></li>
          ); })}</ul>
        </div>
      </div>
    </div>
  );
}

function Precios() {
  return (
    <div className="ar-precios">
      <p className="ar-staff-nota">Precios de ejemplo (en Instagram dicen “desde $397”). Cámbialos y el sitio los cobra al instante.</p>
      {Object.values(PAQUETES).map((p) => (
        <div key={p.id} className="ar-precio">
          <div><b>{p.nombre}</b><span>{p.incluye.join(' · ')}</span></div>
          <div className="ar-precio-mueve">
            <button type="button" onClick={() => editarPrecio(p.id, Math.max(50, p.precio - 50))}>−</button>
            <b>{pesos(p.precio)}</b><small>por {p.por}</small>
            <button type="button" onClick={() => editarPrecio(p.id, p.precio + 50)}>+</button>
          </div>
        </div>
      ))}
    </div>
  );
}

function PuertaInfo({ e }) {
  const hoy = isoDe(ahora());
  const entradas = e.reservas.filter((r) => r.llegada?.abierta && isoDe(r.llegada.abierta) < hoy);
  const solas = entradas.filter((r) => r.llegada.como === 'invitación').length;
  return (
    <div className="ar-puerta-info">
      <div className="ar-kpis">
        <p><b>{entradas.length}</b><span>mesas entraron este mes sin que nadie bajara</span></p>
        <p><b>{Math.round((solas / (entradas.length || 1)) * 100)}%</b><span>abrieron con su invitación</span></p>
        <p><b>{e.puerta.modo === 'invitacion' ? 'Sola' : 'Anfitrión'}</b><span>modo de la puerta hoy</span></p>
      </div>
      <div className="ar-como">
        <h3>Cómo se conecta la puerta</h3>
        <ol>
          <li><b>No se cambia la chapa del edificio.</b> Arriba ya tienen el botón del interfón que la abre. Junto a él va un relevador wifi chiquito (tipo Shelly, ~$400–600) conectado a esos mismos dos cables: es como un dedo que aprieta el botón.</li>
          <li><b>La invitación pide abrir</b> a nuestro servidor, que revisa que la reserva sea de hoy, esté en horario y no se haya usado. Solo entonces manda el pulso de 2 segundos al relevador. El link nunca sabe cómo abrir la puerta por sí solo.</li>
          <li><b>Si se va el internet o la luz</b>, el botón del interfón sigue funcionando igual que hoy. Todo queda en la bitácora: quién, a qué hora y cómo.</li>
        </ol>
        <p className="ar-staff-nota">Antes de instalar: revisar el modelo del interfón y si la chapa es de las que abren con corriente (lo vemos en una visita).</p>
      </div>
    </div>
  );
}

// ── clientes: quién vuelve, quién gasta, quién dejó de venir ─────────────────
function Clientes({ e }) {
  const [filtro, setFiltro] = useState('todos');
  const t = ahora();
  const lista = useMemo(() => {
    const m = new Map();
    for (const r of e.reservas) {
      if (r.cancelada) continue;
      const n = nochePorId(e, r.nocheId); if (!n) continue;
      // en la demo los teléfonos de ejemplo son al azar: se agrupa por nombre (en el real, por WhatsApp)
      const k = e.cuentas?.[tel(r.telefono || '')] ? tel(r.telefono) : r.nombre;
      const c = m.get(k) || { nombre: r.nombre, noches: 0, gastado: 0, ultima: '', proxima: '', ocasiones: new Set(), cuenta: !!e.cuentas?.[k] };
      c.gastado += r.pagado;
      if (n.fecha < isoDe(t)) { c.noches += 1; if (n.fecha > c.ultima) c.ultima = n.fecha; } else if (!c.proxima || n.fecha < c.proxima) c.proxima = n.fecha;
      c.ocasiones.add(r.ocasion);
      m.set(k, c);
    }
    return [...m.values()].map((c) => ({ ...c, nivel: nivelDe(Math.floor(c.gastado / 10)).nivel.nombre })).sort((a, b) => b.gastado - a.gastado);
  }, [e, t]);
  const hace = (iso) => (iso ? Math.round((t - fechaDe(iso).getTime()) / 86400000) : 999);
  const vistas = {
    todos: lista,
    vuelven: lista.filter((c) => c.noches >= 2),
    vienen: lista.filter((c) => c.proxima),
    perdidos: lista.filter((c) => !c.proxima && c.noches && hace(c.ultima) > 21),
  };
  const ver = vistas[filtro];
  return (
    <section>
      <div className="ar-kpis">
        <p><b>{lista.length}</b><span>personas distintas en el calendario</span></p>
        <p><b>{vistas.vuelven.length}</b><span>han venido 2 o más noches</span></p>
        <p><b>{Object.keys(e.cuentas || {}).length}</b><span>ya tienen la app</span></p>
        <p><b>{vistas.perdidos.length}</b><span>no han vuelto en 3 semanas</span></p>
      </div>
      <div className="ar-staff-filtros">
        {[['todos', 'Todos'], ['vuelven', 'Los que vuelven'], ['vienen', 'Ya tienen próxima'], ['perdidos', 'No han vuelto']].map(([k, tx]) => (
          <button key={k} type="button" className={filtro === k ? 'on' : ''} onClick={() => setFiltro(k)}>{tx} ({vistas[k].length})</button>
        ))}
      </div>
      {filtro === 'perdidos' && ver.length > 0 && (
        <p className="ar-r-nota">Mándales la obra de la próxima semana por WhatsApp con 10% para volver. En el sistema real se manda desde aquí a todos juntos.</p>
      )}
      <ul className="ar-clientes">
        {ver.slice(0, 60).map((c) => (
          <li key={c.nombre + c.gastado}>
            <span className="n">{c.nombre}{c.cuenta && <i> · app</i>}</span>
            <span className="d">{c.noches} {c.noches === 1 ? 'noche' : 'noches'} · {[...c.ocasiones].slice(0, 2).join(', ')}</span>
            <span className="s">{c.proxima ? `Viene el ${fechaCorta(c.proxima)}` : c.ultima ? `Última: hace ${hace(c.ultima)} días` : ''}</span>
            <span className="p">{pesos(c.gastado)} · {c.nivel}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

// ── fotos: lo que suben los invitados, y ocultar lo que no va ────────────────
function FotosModera({ e }) {
  const [abierta, setAbierta] = useState(null);
  const recientes = [...(e.fotos || [])].sort((a, b) => b.t - a.t).slice(0, 40);
  const porNoche = new Map();
  for (const f of e.fotos || []) porNoche.set(f.nocheId, (porNoche.get(f.nocheId) || 0) + 1);
  const total = (e.fotos || []).length;
  const reac = (e.fotos || []).reduce((s2, f) => s2 + Object.values(f.r).reduce((a, b) => a + b, 0), 0);
  return (
    <section>
      <div className="ar-kpis">
        <p><b>{total}</b><span>fotos subidas por invitados</span></p>
        <p><b>{porNoche.size}</b><span>noches con galería</span></p>
        <p><b>{reac}</b><span>reacciones</span></p>
        <p><b>{(e.fotos || []).filter((f) => f.oculta).length}</b><span>ocultas por ti</span></p>
      </div>
      <p className="ar-r-nota">Cada galería solo la ven los que fueron a esa noche. Aquí ves todas y ocultas la que no deba estar. Con permiso, son contenido para su Instagram.</p>
      <ul className="ar-modera">
        {recientes.map((f) => {
          const n = nochePorId(e, f.nocheId);
          return (
            <li key={f.id} className={f.oculta ? 'oculta' : ''}>
              <button type="button" className="ar-modera-foto" onClick={() => setAbierta(n)}><img src={f.src} alt={`Foto de ${f.autor}`} loading="lazy" /></button>
              <span><b>{f.autor}</b>{n ? ` · ${fechaCorta(n.fecha)}` : ''}</span>
              <button type="button" className="ar-mini" onClick={() => ocultarFoto(f.id, !f.oculta)}>{f.oculta ? 'Mostrar' : 'Ocultar'}</button>
            </li>
          );
        })}
      </ul>
      {abierta && <Galeria noche={abierta} alCerrar={() => setAbierta(null)} dueno />}
    </section>
  );
}

// ── regalos y fiestas privadas ──────────────────────────────────────────────
const ESTADOS_PRIVADA = { nueva: 'Nueva', cotizada: 'Cotización enviada', apartada: 'Apartada', perdida: 'No se hizo' };
function Extras({ e }) {
  const regalos = (e.regalos || []).filter((g) => g.tipo === 'regalo').sort((a, b) => b.creado - a.creado);
  const vendido = regalos.reduce((s2, g) => s2 + g.monto, 0);
  const sinUsar = regalos.reduce((s2, g) => s2 + (g.monto - g.usado), 0);
  const privadas = e.privadas || [];
  return (
    <section className="ar-extras">
      <div className="ar-kpis">
        <p><b>{pesos(vendido)}</b><span>en tarjetas de regalo ({regalos.length})</span></p>
        <p><b>{pesos(sinUsar)}</b><span>por canjear: gente que va a venir</span></p>
        <p><b>{privadas.filter((p) => p.estado !== 'perdida').length}</b><span>fiestas privadas en curso</span></p>
        <p><b>{pesos(privadas.filter((p) => p.estado === 'apartada').reduce((s2, p) => s2 + p.estimado, 0))}</b><span>en privadas apartadas</span></p>
      </div>
      <h3 className="ar-hoja-t">Fiestas privadas</h3>
      <ul className="ar-privadas">
        {privadas.map((p) => (
          <li key={p.id} className={`e-${p.estado}`}>
            <div>
              <b>{p.nombre} · {p.tipo}</b>
              <span>{p.fecha ? fechaLarga(p.fecha) : ''} · {p.personas} personas · {EXPERIENCIAS[p.experiencia]?.nombre}{p.cena ? ' con cena' : ''}</span>
              {p.nota && <small>“{p.nota}”</small>}
            </div>
            <em>{pesos(p.estimado)}</em>
            <span className="ar-privada-estado">{ESTADOS_PRIVADA[p.estado]}</span>
            <div className="ar-privada-acc">
              {p.estado === 'nueva' && <a className="ar-mini" href={`https://wa.me/?text=${encodeURIComponent(`Hola ${p.nombre.split(' ')[0]}, soy Karen de Casa Arda. Tu ${p.tipo.toLowerCase()} para ${p.personas} el ${p.fecha ? fechaLarga(p.fecha) : ''}: ${pesos(p.estimado)}. Se aparta con el 50%.`)}`} target="_blank" rel="noreferrer" onClick={() => moverPrivada(p.id, 'cotizada')}>Mandar cotización</a>}
              {p.estado === 'cotizada' && <button type="button" className="ar-mini" onClick={() => moverPrivada(p.id, 'apartada')}>Ya apartó</button>}
              {p.estado !== 'apartada' && p.estado !== 'perdida' && <button type="button" className="ar-mini" onClick={() => moverPrivada(p.id, 'perdida')}>No se hizo</button>}
            </div>
          </li>
        ))}
      </ul>
      <h3 className="ar-hoja-t">Tarjetas de regalo</h3>
      <ul className="ar-noche-lista">
        {regalos.map((g) => (
          <li key={g.codigo}>
            <span>{g.nombre} · de {g.de} para {g.para}</span>
            <small>{g.codigo} · {fechaCorta(isoDe(g.creado))}{g.mio ? ' · desde la demo' : ''}</small>
            <b>{g.usado >= g.monto ? 'canjeada' : g.usado ? `quedan ${pesos(g.monto - g.usado)}` : pesos(g.monto)}</b>
          </li>
        ))}
      </ul>
    </section>
  );
}
