import { useMemo, useState } from 'react';
import { EXPERIENCIAS, TIPOS_PRIVADA, ahora, cuentaDe, estimarPrivada, fechaCorta, isoDe, pesos, solicitarPrivada, useArda } from './datos';
import { Hoja } from './piezas';

// ─────────────────────────────────────────────────────────────────────────────
// LA TERRAZA PARA TI — fiestas privadas (cumpleaños, empresas, pedidas). La
// persona arma su noche y ve un ESTIMADO al instante; la cotización final la
// manda Karen por WhatsApp desde el panel del dueño. Precios de EJEMPLO:
// mínimo 12 personas, entre semana 10% menos.
// ─────────────────────────────────────────────────────────────────────────────

export default function Privada({ alCerrar }) {
  const e = useArda();
  const c = cuentaDe(e);
  const fechas = useMemo(() => {
    const out = []; const hoy = ahora();
    for (let k = 7; out.length < 12 && k < 60; k += 1) {
      const iso = isoDe(hoy + k * 86400000); const dow = new Date(hoy + k * 86400000).getDay();
      if (dow !== 0 && dow !== 1 && !(iso >= '2026-12-24' && iso <= '2027-01-05')) out.push(iso);
    }
    return out;
  }, []);
  const [d, setD] = useState({ tipo: 'Cumpleaños', experiencia: 'arte', personas: 16, cena: true, fecha: fechas[3], nombre: c?.nombre || '', telefono: c?.telefono || '', nota: '' });
  const [listo, setListo] = useState(false);
  const estimado = estimarPrivada(d);

  if (listo) {
    return (
      <Hoja titulo="La terraza para ti" alCerrar={alCerrar}>
        <div className="ar-regalo-listo">
          <p className="ar-mano">¡Va!</p>
          <h3 className="ar-hoja-t">Karen te escribe <em>hoy</em></h3>
          <p>Te manda la cotización por WhatsApp con el menú, la obra que pueden pintar y cómo apartar la fecha. Tu estimado: <b>{pesos(estimado)}</b>.</p>
          <button type="button" className="ar-boton" onClick={alCerrar}>Listo</button>
        </div>
      </Hoja>
    );
  }

  return (
    <Hoja titulo="La terraza para ti" alCerrar={alCerrar} ancho={680}>
      <h3 className="ar-hoja-t">Toda la terraza, <em>solo para ustedes</em></h3>
      <p className="ar-r-sub">¿Qué celebran?</p>
      <div className="ar-r-filtro">{TIPOS_PRIVADA.map((t) => <button key={t} type="button" className={d.tipo === t ? 'on' : ''} onClick={() => setD({ ...d, tipo: t })}>{t}</button>)}</div>
      <p className="ar-r-sub">La experiencia</p>
      <div className="ar-r-filtro">
        {['arte', 'neon', 'taller'].map((k) => <button key={k} type="button" className={d.experiencia === k ? 'on' : ''} onClick={() => setD({ ...d, experiencia: k })}>{EXPERIENCIAS[k].nombre}</button>)}
        {d.experiencia !== 'taller' && <button type="button" className={d.cena ? 'on' : ''} onClick={() => setD({ ...d, cena: !d.cena })}>{d.cena ? 'Con cena ✓' : 'Sin cena'}</button>}
      </div>
      <div className="ar-r-personas">
        <span>¿Cuántos?</span>
        <button type="button" onClick={() => setD({ ...d, personas: Math.max(2, d.personas - 2) })} aria-label="Menos">−</button>
        <b>{d.personas}</b>
        <button type="button" onClick={() => setD({ ...d, personas: Math.min(40, d.personas + 2) })} aria-label="Más">+</button>
        <small>{d.personas < 12 ? 'Menos de 12: se cobra como 12 (la terraza es toda suya)' : 'Hasta 40 personas'}</small>
      </div>
      <p className="ar-r-sub">Fecha</p>
      <div className="ar-r-filtro">{fechas.map((f) => <button key={f} type="button" className={d.fecha === f ? 'on' : ''} onClick={() => setD({ ...d, fecha: f })}>{fechaCorta(f)}</button>)}</div>
      <div className="ar-r-campos">
        <label><span>Nombre</span><input value={d.nombre} onChange={(ev) => setD({ ...d, nombre: ev.target.value })} placeholder="A nombre de" /></label>
        <label><span>WhatsApp</span><input value={d.telefono} inputMode="tel" onChange={(ev) => setD({ ...d, telefono: ev.target.value })} placeholder="222 123 4567" /></label>
        <label><span>Algo que debamos saber <i>(opcional)</i></span><input value={d.nota} onChange={(ev) => setD({ ...d, nota: ev.target.value })} placeholder="Es sorpresa, ella no sabe" /></label>
      </div>
      <div className="ar-privada-total">
        <span>Estimado</span><b>{pesos(estimado)}</b>
        <small>{d.personas < 12 ? 12 : d.personas} personas · {EXPERIENCIAS[d.experiencia].nombre}{d.experiencia !== 'taller' && d.cena ? ' con cena' : ''} · Karen confirma el precio final</small>
      </div>
      <div className="ar-hoja-pie">
        <button type="button" className="ar-r-llenar" onClick={() => setD({ ...d, nombre: d.nombre || 'Andrea Torres', telefono: d.telefono || '222 555 0142' })}>Llenar con datos de prueba</button>
        <button type="button" className="ar-boton" disabled={d.nombre.trim().length < 2 || d.telefono.replace(/\D/g, '').length < 10}
          onClick={() => { solicitarPrivada({ ...d, estimado }); setListo(true); }}>Pedir mi cotización</button>
      </div>
    </Hoja>
  );
}
