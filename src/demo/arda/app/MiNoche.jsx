import { useState } from 'react';
import { CalendarDays, CalendarPlus, ChevronRight, MapPin, Navigation, QrCode, UserRound, Wallet } from 'lucide-react';
import {
  ALERGIAS, EXPERIENCIAS, NEGOCIO, PAQUETES, PLAZO_CAMBIOS, avisarCocina, cambiarFecha, cederLugar, fechaCorta, fechaLarga, horario, libres, liquidar, nochePorId, pesos, proximas,
  puedeCambiar, reservaPorId, saldoAFavor, soltarCandado, tomarCandado,
} from '../datos';
import { acomodo, mayus, mesaDe } from '../centro/cuentas';
import CuadroVivo from '../centro/CuadroVivo';
import { Cuadro, Obra } from '../piezas';
import { Pantalla } from './Capas';
import { useApp, useCabeza, useCerrar, tonosDe } from './contexto';
import { isla, toque } from './nativo';
import { Falta, Gente, Pagar, Seccion } from './partes';
import { MAPA, alCalendario, ligaDe, whats } from './salidas';

// ── TU MESA: todo lo de una noche ya apartada ───────────────────────────────
export function MiNoche({ id, ...capa }) {
  const { e, hoja, abrir, cartera } = useApp(); const r = reservaPorId(e, id); const n = nochePorId(e, r.nocheId);
  const exp = EXPERIENCIAS[n.tipo]; const falta = r.cancelada ? 0 : r.total - r.pagado; const [paga, setPaga] = useState(false);
  const g = r.grupo && !r.grupo.cubrio ? r.grupo : null; const faltan = g ? Math.max(0, g.partes - g.pagaron.length) : 0;
  const cubrir = () => {
    if (paga || !tomarCandado()) return; setPaga(true); toque(20); isla({ k: 'cara' });
    setTimeout(() => { liquidar(r.id); soltarCandado(); setPaga(false); toque(34); isla({ k: 'listo', t: 'Tu noche está pagada', s: `${pesos(falta)} con ${cartera}` }, 2500); }, 1250);
  };
  const recordar = `¿Ya pusiste tu parte? Son ${pesos(g?.parte || 0)} para nuestra noche en Casa Arda, ${fechaLarga(n.fecha)}. Aquí la pagas: ${ligaDe(r)}`;
  return (
    <Pantalla {...capa} titulo={n.obra.nombre} clase={`noche t-${n.tipo}`} pie={<button type="button" className="ap-boton" onClick={() => { toque(); hoja('pase', { id }); }}><QrCode size={19} /> Tu pase</button>}>
      <div className={`ap-muro bajo t-${n.tipo}`} style={tonosDe(n.obra)}>
        <span className="cuelga" data-heroe><CuadroVivo obra={n.obra} tipo={n.tipo} p={1} talla="grande" /></span>
      </div>
      <div className="ap-ficha">
        <h1>{n.obra.nombre}</h1>
        <p className="cuando">{mayus(fechaLarga(n.fecha))}, {horario(exp)}. <Falta n={n} />.</p>

        <Seccion titulo={r.personas > 1 ? `${mesaDe(n, acomodo(e, n), r)}, ${r.personas} personas` : 'Tu lugar'} clase="ap-carta ap-grupo">
          {g ? (
            <>
              <ul className="ap-quienes">
                {g.pagaron.map((x) => <li key={x.nombre + x.t}><Gente nombres={[x.nombre]} chica /><b>{x.nombre}</b><small>Pagó {pesos(g.parte)}</small></li>)}
                {faltan > 0 && <li className="falta"><Gente nombres={[]} faltan={Math.min(3, faltan)} chica /><b>{faltan === 1 ? 'Falta 1' : `Faltan ${faltan}`}</b><small>{pesos(faltan * g.parte)}</small></li>}
              </ul>
              {faltan > 0 && <div className="ap-dos"><a className="ap-boton" href={whats(recordar)} target="_blank" rel="noreferrer">Recordarles</a><button type="button" className="ap-boton suave" disabled={paga} onClick={cubrir}>Cubrir {pesos(falta)}</button></div>}
            </>
          ) : falta > 0 ? (
            <><p className="ap-debe"><span>Llevas pagado {pesos(r.pagado)}</span><b>Faltan {pesos(falta)}</b></p><Pagar ocupado={paga} onClick={cubrir} /></>
          ) : <p className="ap-debe"><span>{PAQUETES[r.paquete].nombre}</span><b>Todo pagado</b></p>}
        </Seccion>

        <div className="ap-grupo-lista">
          <button type="button" className="ap-renglon" onClick={() => { toque(); hoja('cocina', { id }); }}><span className="tx"><b>Para la cocina</b><small>{r.alergias?.join(', ') || 'Sin alergias anotadas'}</small></span><ChevronRight size={18} /></button>
          <button type="button" className="ap-renglon" onClick={() => { toque(); abrir('guia', { id: n.id }); }}><span className="tx"><b>{n.tipo === 'taller' ? 'Así va la tarde' : 'Así se pinta tu obra'}</b><small>Cuatro etapas, para llegar con ideas</small></span><ChevronRight size={18} /></button>
          <button type="button" className="ap-renglon" onClick={() => { toque(); alCalendario(n); }}><span className="tx"><b>Guardar en mi calendario</b><small>Te recuerda tres horas antes</small></span><CalendarPlus size={18} strokeWidth={1.8} /></button>
        </div>
        <a className="ap-lugar" href={MAPA} target="_blank" rel="noreferrer"><MapPin size={19} strokeWidth={1.7} /><span><b>{NEGOCIO.direccion}</b>{NEGOCIO.piso}</span><Navigation size={18} strokeWidth={1.8} /></a>
        <button type="button" className="ap-liga sola" onClick={() => { toque(); hoja('cambios', { id }); }}>¿No puedes ir?</button>
      </div>
    </Pantalla>
  );
}

export function Cocina({ id }) {
  const { e } = useApp(); const cerrar = useCerrar(); const r = reservaPorId(e, id); const [van, setVan] = useState(() => r.alergias || []);
  const alterna = (x) => { toque(); setVan(x === 'Ninguna' ? [] : van.includes(x) ? van.filter((y) => y !== x) : [...van, x]); };
  return (
    <div className="ap-cocina">
      <p className="ap-nota">Le llega a la cocina con tu mesa, no tienes que repetirlo al llegar.</p>
      <div className="ap-chips">{ALERGIAS.map((x) => { const on = x === 'Ninguna' ? !van.length : van.includes(x); return <button key={x} type="button" className={`ap-chip ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => alterna(x)}>{x}</button>; })}</div>
      <div className="ap-hoja-pie"><button type="button" className="ap-boton" onClick={() => { avisarCocina(id, { alergias: van }); toque(20); isla({ k: 'listo', t: 'La cocina ya sabe', s: van.join(', ') || 'Sin alergias' }, 2000); cerrar(); }}>Avisar a la cocina</button></div>
    </div>
  );
}

// ── NO PUEDES IR: cambiar de noche, dejarla como saldo o pasársela a alguien ──
export function Cambios({ id }) {
  const { e, ir } = useApp(); const cerrar = useCerrar(); const r = reservaPorId(e, id); const n = nochePorId(e, r.nocheId);
  const [paso, setPaso] = useState('que'); const [para, setPara] = useState(''); const [tel, setTel] = useState(''); const cabeza = useCabeza();
  const a = (p) => { toque(); setPaso(p); cabeza(p === 'que' ? null : { titulo: p === 'fecha' ? 'Escoge otra noche' : 'Pasarla a alguien', atras: () => a('que') }); };
  const aTiempo = puedeCambiar(n);
  const otras = proximas(e).filter((x) => x.tipo === n.tipo && x.id !== n.id && libres(e, x) >= r.personas && puedeCambiar(x)).slice(0, 8);
  const listo = (t, s, fuera) => { toque(26); isla({ k: 'listo', t, s }, 2500); if (fuera) ir('hoy'); else cerrar(); };
  if (paso === 'fecha') {
    return (
      <ul className="ap-otras">
        {otras.map((x) => <li key={x.id}><button type="button" className="ap-renglon" onClick={() => { cambiarFecha(id, x.id); listo('Cambiaste de noche', mayus(fechaCorta(x.fecha))); }}><span className="obra"><Cuadro tipo={x.tipo}><Obra obra={x.obra} chico /></Cuadro></span><span className="tx"><b>{mayus(fechaCorta(x.fecha))}</b><small>{x.obra.nombre}</small></span><ChevronRight size={18} /></button></li>)}
      </ul>
    );
  }
  if (paso === 'ceder') {
    return (
      <form className="ap-forma" onSubmit={(ev) => { ev.preventDefault(); cederLugar(id, { nombre: para.trim(), telefono: tel }); listo('Le pasaste tu noche', para.trim(), true); }}>
        <label><span>Su nombre</span><input value={para} autoComplete="off" onChange={(ev) => setPara(ev.target.value)} placeholder="Como lo va a dar al llegar" /></label>
        <label><span>Su WhatsApp</span><input value={tel} inputMode="tel" autoComplete="off" onChange={(ev) => setTel(ev.target.value)} placeholder="222 123 4567" /></label>
        <p className="ap-nota">Tu pase deja de servir y le llega uno nuevo.</p>
        <div className="ap-hoja-pie"><button type="submit" className="ap-boton" disabled={para.trim().length < 2 || tel.replace(/\D/g, '').length < 10}>Pasarle mi noche</button></div>
      </form>
    );
  }
  return (
    <div className="ap-grupo-lista">
      <button type="button" className="ap-renglon" disabled={!aTiempo || !otras.length} onClick={() => a('fecha')}><CalendarDays size={20} strokeWidth={1.7} /><span className="tx"><b>Cambiar de noche</b><small>{aTiempo ? 'Escoge otra, sin costo' : `Se puede hasta ${PLAZO_CAMBIOS} horas antes`}</small></span><ChevronRight size={18} /></button>
      <button type="button" className="ap-renglon" onClick={() => a('ceder')}><UserRound size={20} strokeWidth={1.7} /><span className="tx"><b>Pasársela a alguien</b><small>Entra con su propio pase</small></span><ChevronRight size={18} /></button>
      <button type="button" className="ap-renglon" disabled={!aTiempo} onClick={() => { const cod = saldoAFavor(id); listo('Quedó como saldo', cod ? pesos(cod.monto) : '', true); }}><Wallet size={20} strokeWidth={1.7} /><span className="tx"><b>Dejarla como saldo</b><small>{aTiempo ? `${pesos(r.pagado)} para otra noche` : `Se puede hasta ${PLAZO_CAMBIOS} horas antes`}</small></span><ChevronRight size={18} /></button>
    </div>
  );
}
