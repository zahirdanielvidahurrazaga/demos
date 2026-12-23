import { useCallback, useRef, useState } from 'react';
import { Grid2x2, Grid3x3, List } from 'lucide-react';
import {
  DIAS, EXPERIENCIAS, MESES, PAQUETES, activarLluvia, ahora, catalogoDe, editarNoche, esperaDe, fechaCorta, fechaDe, fotosDe, horario, isoDe, libres,
  nochePorId, ocupados, pesos, yaPaso,
} from '../datos';
import { Cuadro, Obra } from '../piezas';
import ObraAbierta from '../versiones/ObraAbierta';
import { Contador, Dato, Segmentos } from './Centro';
import CuadroVivo from './CuadroVivo';
import { clavesMes, debe, gentes, invitacion, mayus, moverMes, privadaDe, saldoDe, vendida } from './cuentas';

// ─────────────────────────────────────────────────────────────────────────────
// LAS NOCHES DEL DUEÑO — el mismo calendario que ve la gente (selector, tamaños,
// cuadros), pero cada obra está pintada hasta donde se ha vendido. Tocar una la
// abre en grande: quién viene, lista de espera y lo que se puede cambiar.
// ─────────────────────────────────────────────────────────────────────────────

const FILTROS = [['todo', 'Todo'], ['arte', 'Arte'], ['neon', 'Neón'], ['taller', 'Taller']];
const TAMANOS = [['lista', 'Lista', List], ['medianos', 'Cuadros medianos', Grid3x3], ['grandes', 'Cuadros grandes', Grid2x2]];
export const MesNav = ({ mes, alMover, children }) => (
  <div className="ct-mesnav">
    <h1>{mayus(MESES[mes.m])} {mes.y}</h1>
    <div>
      <button type="button" onClick={() => alMover(moverMes(mes, -1))} aria-label="Mes anterior">←</button>
      <button type="button" onClick={() => alMover(moverMes(mes, 1))} aria-label="Mes siguiente">→</button>
    </div>
    {children}
  </div>
);

function Estado({ e, n, van }) {
  const espera = esperaDe(e, n.id).length;
  if (n.lluvia) return <span className="estado pocos"><b>Plan B por lluvia</b></span>;
  if (n.privada) return <span className="estado"><b>Privada</b>, {privadaDe(e, n)?.nombre}</span>;
  if (n.cerrada) return <span className="estado"><b>Ventas cerradas</b></span>;
  if (van >= n.cupo) return <span className="estado agotada ct-agotada"><b><i />Agotada</b>{espera > 0 && ` ${espera} en espera`}</span>;
  return <span className="estado"><b>{van} de {n.cupo}</b> lugares</span>;
}

export default function Noches({ e, ir, alFotos, alPrivadas }) {
  const [mes, setMes] = useState(() => {
    const d = fechaDe(nochePorId(e, ir.noche)?.fecha || isoDe(ahora()));
    return { y: d.getFullYear(), m: d.getMonth() };
  });
  const [filtro, setFiltro] = useState('todo');
  const [tamano, setTamano] = useState('medianos');
  const [abierta, setAbierta] = useState(ir.noche || null);
  const raiz = useRef(null);
  const miniDe = useCallback((id) => raiz.current?.querySelector(`[data-noche="${id}"] .mini`), []);
  const hoy = isoDe(ahora());
  const lista = e.noches.filter((n) => n.fecha.startsWith(clavesMes(mes.y, mes.m)) && (filtro === 'todo' || n.tipo === filtro));
  const vendidos = lista.reduce((s, n) => s + ocupados(e, n.id), 0);

  return (
    <div className="cal ct-noches">
      <MesNav mes={mes} alMover={setMes} />
      <div className="cal-barra">
        <div className="cal-seg" role="group" aria-label="Actividad">
          {FILTROS.map(([k, t]) => <button key={k} type="button" aria-pressed={filtro === k} className={filtro === k ? 'on' : ''} onClick={() => setFiltro(k)}>{t}</button>)}
        </div>
        <p aria-live="polite">{lista.length} {lista.length === 1 ? 'noche' : 'noches'}, {vendidos} lugares vendidos</p>
        <div className="cal-tam" role="group" aria-label="Tamaño de los cuadros">
          {TAMANOS.map((op) => {
            const [k, t, Icono] = op;
            return <button key={k} type="button" title={t} aria-label={t} aria-pressed={tamano === k} className={tamano === k ? 'on' : ''} onClick={() => setTamano(k)}><Icono size={18} strokeWidth={1.8} /></button>;
          })}
        </div>
      </div>
      <ul key={`${mes.y}${mes.m}${filtro}`} ref={raiz} className={`cal-lista ${tamano}`}>
        {lista.map((n, i) => {
          const van = ocupados(e, n.id); const d = fechaDe(n.fecha);
          return (
            <li key={n.id}>
              <div data-noche={n.id} className="cal-fila">
                <button type="button" className="cal-noche" onClick={() => setAbierta(n.id)}>
                  <span className="dia"><b>{d.getDate()}</b><i>{MESES[mes.m].slice(0, 3)}</i><span className="corto">{fechaCorta(n.fecha).split(' ')[0]}</span><span className="largo">{n.fecha === hoy ? 'Hoy' : DIAS[d.getDay()]}</span></span>
                  <CuadroVivo obra={n.obra} tipo={n.tipo} p={vendida(e, n)} className="mini" espera={Math.min(i, 8) * 70} talla={tamano === 'grandes' ? 'medio' : 'chico'} />
                  <span className="txt">
                    <b>{n.obra.nombre}</b>
                    <span className="que"><small className={`t-${n.tipo}`}>{EXPERIENCIAS[n.tipo].corto}</small>{horario(EXPERIENCIAS[n.tipo])}</span>
                    <Estado e={e} n={n} van={van} />
                  </span>
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {!lista.length && <p className="ct-vacio">No hay noches de esta actividad en {MESES[mes.m]}.</p>}
      {abierta && (
        <ObraAbierta e={e} noches={lista.some((n) => n.id === abierta) ? lista : [nochePorId(e, abierta)]} inicial={abierta} miniDe={miniDe} alCerrar={() => setAbierta(null)}
          cuadro={(n) => <CuadroVivo obra={n.obra} tipo={n.tipo} p={vendida(e, n)} talla="grande" />}
          ficha={(n) => (n.privada ? <DePrivada e={e} n={n} alPrivadas={alPrivadas} /> : <Ficha e={e} n={n} inicial={ir.noche === n.id ? ir.ver : null} alFotos={alFotos} />)} />
      )}
    </div>
  );
}

// la noche que alguien apartó completa: quién, para qué y lo que falta cobrar
function DePrivada({ e, n, alPrivadas }) {
  const { rs, privada: p, total, cobrado, falta } = saldoDe(e, n);
  if (!p) return null;
  return (
    <>
      <div className="ct-datos tres ct-ficha-datos"><Dato n={p.personas}>personas</Dato><Dato n={pesos(cobrado)}>ya cobrado</Dato><Dato n={pesos(falta)}>por cobrar</Dato></div>
      <div className="ct-ficha-parte">
        <p className="ct-et">Terraza privada</p>
        <ul>
          <li className="ct-reserva"><span><b>{p.nombre}</b><small>{p.tipo} para {p.personas}, {p.telefono}{p.nota ? `. ${p.nota}` : ''}</small></span><b>Debe {pesos(p.estimado / 2)}</b></li>
          {rs.map((r) => <li key={r.id} className="ct-reserva"><span><b>{r.nombre}</b><small>{gentes(r.personas)}, ya había reservado</small></span><b>Hay que moverla</b></li>)}
        </ul>
        <p className="ct-pista">Esa noche ya no se vende en el sitio ni en la app.</p>
      </div>
      <footer className="ob-pie"><span><small>Va vendido</small><b>{pesos(total)}</b></span><button type="button" onClick={alPrivadas}>Ver las privadas</button></footer>
    </>
  );
}

const DE_DONDE = { web: 'en el sitio', whatsapp: 'por WhatsApp', espera: 'de la lista de espera', puerta: 'en la puerta' };

function Ficha({ e, n, inicial, alFotos }) {
  const { rs, total, cobrado, falta, van } = saldoDe(e, n);
  const cola = esperaDe(e, n.id); const paso = yaPaso(n);
  const [ver, setVer] = useState(inicial || 'gente');
  const partes = [['gente', 'Quién viene', rs.length], ...(cola.length ? [['espera', 'En espera', cola.length]] : []), ...(paso ? [] : [['cambiar', 'Cambiar']])];
  const ve = partes.some(([k]) => k === ver) ? ver : 'gente';
  const fotos = fotosDe(e, n.id, true).length;
  return (
    <>
      <div className="ct-datos tres ct-ficha-datos"><Dato n={`${van} de ${n.cupo}`}>lugares vendidos</Dato><Dato n={pesos(cobrado)}>ya cobrado</Dato><Dato n={pesos(falta)}>por cobrar</Dato></div>
      {partes.length > 1 && <Segmentos que="De esta noche" valor={ve} alCambiar={setVer} de={partes} />}
      <div key={ve} className="ct-ficha-parte">
        {ve === 'gente' && (
          <ul>
            {[...rs].sort((a, b) => b.creada - a.creada).map((r) => (
              <li key={r.id} className="ct-reserva">
                <span><b>{r.nombre}{r.mia && ' (tú)'}</b><small>{gentes(r.personas)}, {PAQUETES[r.paquete].nombre}, {DE_DONDE[r.origen] || 'por WhatsApp'}{r.ocasion ? `. ${r.ocasion}` : ''}{r.grupo ? `. Grupo: pagaron ${r.grupo.pagaron.length} de ${r.grupo.partes}` : ''}{r.cedida ? `. Le cedió ${r.cedida.de}` : ''}</small>{r.alergias?.length > 0 && <small className="ct-alergia">Alergia: {r.alergias.join(', ')}</small>}</span>
                <b className={debe(r) ? '' : 'pagado'}>{debe(r) ? `Debe ${pesos(debe(r))}` : 'Pagado'}</b>
              </li>
            ))}
            {!rs.length && <li className="ct-vacio">Todavía nadie reserva esta noche.</li>}
          </ul>
        )}
        {ve === 'espera' && (
          <>
            <Lugares e={e} n={n} van={van} />
            <ul>{cola.map((x, i) => <li key={x.id} className="ct-reserva"><span><b>{i + 1}. {x.nombre}</b><small>{gentes(x.personas)}, {PAQUETES[x.paquete].nombre}</small></span><b className="pagado">{x.estado === 'oferta' ? 'Ya le ofrecimos' : x.auto ? 'Entra solo' : 'Se le avisa'}</b></li>)}</ul>
          </>
        )}
        {ve === 'cambiar' && <Cambiar e={e} n={n} van={van} rs={rs} />}
      </div>
      <footer className="ob-pie">
        <span><small>{paso ? 'Se vendió' : 'Va vendido'}</small><b>{pesos(total)}</b></span>
        {paso ? (fotos > 0 && <button type="button" onClick={() => alFotos(n.id)}>Ver sus {fotos} fotos</button>)
          : <a className="ct-cta" href={`https://wa.me/?text=${encodeURIComponent(invitacion(n, libres(e, n)))}`} target="_blank" rel="noreferrer">Invitar por WhatsApp</a>}
      </footer>
    </>
  );
}

const Lugares = ({ e, n, van }) => (
  <div className="tq2-caja ct-ajuste">
    <span><b>Lugares</b><small>{libres(e, n) ? `Quedan ${libres(e, n)} a la venta.` : 'Si subes el número, se le ofrecen al primero de la fila.'}</small></span>
    <Contador que="lugares" valor={n.cupo} min={n.cupo <= van} max={n.cupo >= 80} alMenos={() => editarNoche(n.id, { cupo: Math.max(van, n.cupo - 1) })} alMas={() => editarNoche(n.id, { cupo: Math.min(80, n.cupo + 1) })} />
  </div>
);

function Cambiar({ e, n, van, rs }) {
  const [otra, setOtra] = useState('');
  const que = n.tipo === 'taller' ? 'el platillo' : 'la obra';
  const poner = (obra) => editarNoche(n.id, { obra });
  return (
    <div className="ct-cambiar">
      <p className="ct-et">Cambia {que}: en el sitio se ve al momento</p>
      <ul className="ct-catalogo">
        {catalogoDe(n.tipo).map((o) => (
          <li key={o.nombre}><button type="button" className={o.nombre === n.obra.nombre ? 'on' : ''} aria-pressed={o.nombre === n.obra.nombre} title={o.nombre} aria-label={o.nombre} onClick={() => poner(o)}><Cuadro tipo={n.tipo}><Obra obra={o} chico /></Cuadro></button></li>
        ))}
      </ul>
      <form className="ct-otra" onSubmit={(ev) => { ev.preventDefault(); const nombre = otra.trim(); if (nombre) { poner({ ...n.obra, nombre }); setOtra(''); } }}>
        <label className="tq2-campo"><input value={otra} maxLength={40} onChange={(ev) => setOtra(ev.target.value)} placeholder=" " autoComplete="off" /><span>O escribe {n.tipo === 'taller' ? 'otro platillo' : 'otra obra'}</span></label>
        {otra.trim() && <button type="submit" className="ct-pill llena">Ponerla</button>}
      </form>
      <Lugares e={e} n={n} van={van} />
      <div className="tq2-caja ct-ajuste">
        <span><b>Ventas</b><small>{n.cerrada ? 'Nadie puede reservar esta noche.' : 'Se puede reservar en el sitio y en la app.'}</small></span>
        <button type="button" className="ct-pill" onClick={() => editarNoche(n.id, { cerrada: !n.cerrada })}>{n.cerrada ? 'Volver a abrir' : 'Cerrar ventas'}</button>
      </div>
      <div className={`tq2-caja ct-ajuste ${n.lluvia ? 'ojo' : ''}`}>
        <span><b>Plan B por lluvia</b><small>{n.lluvia ? `Se avisó a ${rs.length} reservas: cada quien cambia de fecha o se queda con saldo a favor.` : 'Cierra las ventas y avisa a todos por WhatsApp: cada quien cambia de fecha o pide saldo a favor.'}</small></span>
        <button type="button" className="ct-pill" onClick={() => activarLluvia(n.id, !n.lluvia)}>{n.lluvia ? 'Quitar' : 'Activar'}</button>
      </div>
    </div>
  );
}
