import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, PenLine } from 'lucide-react';
import { empleadoDe, horaDe, nombreCorto } from './datos';
import { empezarLista, firmarLista, listaAbierta, llenarLista, marcarTarea, pendientesLista } from './operacion';
import { LISTAS, QUE_HICISTE, fueraDeRango, rangoDe, tareasDe } from './listas';
import { avisar } from './comun';
import './equipo.css';

// LISTA CON RESPONSABLE Y HORA (limpieza de apertura, cambio de turno y cierre; también
// mantenimiento y recepción). La misma pantalla la usan la Caja y el Encargado.
// Lo que no se pudo hacer se anota con su motivo; una lectura fuera de rango pide qué se
// hizo. Al firmar, los dos casos se vuelven incidencia. `norma` enseña el numeral.
export default function Lista({ e, suc, tipo, emp, alFirmar, boton = 'Firmar y seguir', omite, norma = false }) {
  const T = LISTAS[tipo];
  const l = listaAbierta(e, suc, tipo);
  const [motivo, setMotivo] = useState(null); // { id, texto }
  useEffect(() => { if (!l) empezarLista(suc, tipo, emp, omite); }, [l, suc, tipo, emp, omite]);
  if (!l) return null;
  const xs = tareasDe(l); const areas = [...new Set(xs.map((t) => t.area))];
  const faltan = pendientesLista(l); const n = xs.length - faltan;
  const firmar = () => { if (firmarLista(l.id, emp)) { avisar(`${T.nombre} firmada`); alFirmar?.(); } };
  return (
    <div className="be-lista">
      <div className="be-lista-avance">
        <b>{n} de {xs.length}</b>
        <span><motion.i animate={{ scaleX: n / xs.length }} transition={{ type: 'spring', stiffness: 200, damping: 28 }} /></span>
        {faltan > 0 && <button type="button" className="bs-link" onClick={() => llenarLista(l.id, emp)}>Llenar para la demo</button>}
      </div>
      <div className="be-lista-areas">
        {areas.map((a) => (
          <section key={a}>
            <h4>{a}</h4>
            {xs.filter((t) => t.area === a).map((t) => (
              <Tarea key={t.id} t={t} h={l.hechos[t.id]} norma={norma} pide={motivo?.id === t.id ? motivo.texto : null} setPide={(texto) => setMotivo(texto == null ? null : { id: t.id, texto })}
                marcar={(dato) => marcarTarea(l.id, t.id, emp, dato)} />
            ))}
          </section>
        ))}
      </div>
      <div className="be-lista-firma">
        <span><PenLine size={18} /><b>{empleadoDe(emp)?.nombre}</b></span>
        <button type="button" className="bs-boton grande" disabled={faltan > 0} onClick={firmar}>{faltan ? `${faltan === 1 ? 'Falta' : 'Faltan'} ${faltan}` : boton}</button>
      </div>
    </div>
  );
}

function Tarea({ t, h, norma, pide, setPide, marcar }) {
  const fuera = !!t.valor && !!h && !h.no && fueraDeRango(t.valor, h.valor);
  const quien = h && `${nombreCorto(empleadoDe(h.emp)?.nombre || '')}, ${horaDe(h.t)}`;
  const mandar = (ev) => { ev.preventDefault(); if (pide.trim().length > 2) { marcar(fuera ? { valor: h.valor, accion: pide.trim() } : { no: pide.trim() }); setPide(null); } };
  return (
    <div className={`be-tarea ${h ? (h.no || fuera ? 'mal' : 'si') : ''}`}>
      {t.valor ? (
        <label className="be-tarea-valor">
          <span>{t.texto}<em>{fuera ? h.accion || `Está fuera. ${rangoDe(t.valor)}` : h ? quien : rangoDe(t.valor)}{norma && t.norma && !fuera ? <small className="be-num">{t.norma}</small> : null}</em></span>
          <input inputMode="decimal" defaultValue={h?.valor ?? ''} key={h?.valor ?? 'v'} placeholder={String(t.valor.ej)} aria-label={`${t.texto}, ${t.valor.unidad}`}
            onBlur={(ev) => { const v = parseFloat(ev.target.value.replace(',', '.')); if (Number.isFinite(v) && v !== h?.valor) { marcar({ valor: v }); if (fueraDeRango(t.valor, v)) setPide(''); else setPide(null); } }}
            onKeyDown={(ev) => { if (ev.key === 'Enter') ev.currentTarget.blur(); }} /><small>{t.valor.unidad}</small>
        </label>
      ) : (
        <button type="button" className="be-tarea-boton" aria-pressed={!!h && !h.no} onClick={() => marcar()}>
          <i>{h && (h.no ? '!' : <Check size={17} strokeWidth={3} />)}</i>
          <span>{t.texto}{(h || (norma && t.norma)) && <em>{h ? h.no || quien : null}{norma && t.norma && !h?.no ? <small className={`be-num ${h ? '' : 'solo'}`}>{t.norma}</small> : null}</em>}</span>
        </button>
      )}
      {!h && !t.valor && pide == null && <button type="button" className="be-nopudo" onClick={() => setPide('')}>No se pudo</button>}
      {((pide != null && !h) || (fuera && !h.accion)) && (
        <form className="be-motivo" onSubmit={mandar}>
          {fuera && <div className="be-motivo-rapido">{(t.valor.hacer || QUE_HICISTE[t.valor.unidad] || []).map((x) => <button key={x} type="button" onClick={() => { marcar({ valor: h.valor, accion: x }); setPide(null); }}>{x}</button>)}</div>}
          <input autoFocus={!fuera} value={pide || ''} onChange={(ev) => setPide(ev.target.value)} placeholder={fuera ? '¿Qué hiciste?' : '¿Por qué? Ej. no hay jabón'} />
          <button type="submit" disabled={(pide || '').trim().length < 3}>Anotar</button>
        </form>
      )}
    </div>
  );
}
