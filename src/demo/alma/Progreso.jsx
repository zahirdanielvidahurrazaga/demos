import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, Camera, Minus, Plus, Scale } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import { monthlyGoalCap } from '../../lib/plans';
import ProgressPhotos from '../../components/ProgressPhotos';
import { Hoja } from './piezas';
import Piel from './Piel';
import { EstampaFija } from './sitio/marcaEstampas';
import { DIAS_CORTOS } from './datos';

// Progreso: meta del mes, últimos 7 días, báscula, fotos e insignias.
// Mismos datos y reglas que Evolución de Be Fit (asistencias = reservas con
// check-in; meta en users.target_monthly_classes; insignias por badgeConfigs).
export default function Progreso() {
  const { user, plan, monthlyGoal, updateMonthlyGoal, badgeConfigs, customBadges, profileName, avatarUrl } = useAuth();
  const [historial, setHistorial] = useState(null);
  const [medida, setMedida] = useState(null);
  const [editarMeta, setEditarMeta] = useState(false);
  const [insignia, setInsignia] = useState(null);
  const [fotos, setFotos] = useState(false);

  useEffect(() => {
    if (!user) return undefined;
    let vivo = true;
    supabase.from('reservations').select('created_at, classes(date, time, instructor)')
      .eq('user_id', user.id).eq('checked_in', true)
      .then(({ data }) => { if (vivo) setHistorial(data || []); });
    supabase.from('body_measurements').select('weight_kg, body_fat_pct, muscle_pct, measured_at')
      .eq('user_id', user.id).order('measured_at', { ascending: false }).limit(1)
      .then(({ data }) => { if (vivo) setMedida(data?.[0] || null); });
    return () => { vivo = false; };
  }, [user]);

  // Fecha de cada asistencia: la de la clase (no la de cuando se reservó).
  const asistencias = useMemo(() => (historial || []).map((h) => {
    const f = h.classes?.date;
    return { dia: f ? new Date(`${f}T12:00:00`) : new Date(h.created_at), creada: new Date(h.created_at), coach: h.classes?.instructor };
  }), [historial]);

  const { delMes, semana } = useMemo(() => {
    const hoy = new Date();
    const delMes = asistencias.filter((x) => x.dia.getMonth() === hoy.getMonth() && x.dia.getFullYear() === hoy.getFullYear()).length;
    const semana = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - 6 + i);
      const n = asistencias.filter((x) => x.dia.toDateString() === d.toDateString()).length;
      return { etiqueta: DIAS_CORTOS[d.getDay()], n, hoy: i === 6 };
    });
    return { delMes, semana };
  }, [asistencias]);

  const insignias = useMemo(() => {
    const total = asistencias.length;
    const coaches = new Set(asistencias.map((x) => x.coach).filter(Boolean)).size;
    const porSemana = {};
    // Igual que AuthContext (evaluateBadgesForUnlock): por fecha de reserva, para que la insignia anunciada y la de aquí coincidan.
    asistencias.forEach((x) => { const k = Math.floor(x.creada.getTime() / (7 * 86400000)); porSemana[k] = (porSemana[k] || 0) + 1; });
    const maxSemana = Math.max(0, ...Object.values(porSemana));
    const lista = (badgeConfigs || []).map((r) => {
      const manual = customBadges?.some((cb) => cb.label === r.label);
      const gano = manual || {
        TOTAL_CLASSES: total >= r.rule_value,
        DIFFERENT_COACHES: coaches >= r.rule_value,
        PROFILE_COMPLETE: Boolean(profileName?.trim() && avatarUrl),
        WEEKLY_CLASSES: maxSemana >= r.rule_value,
      }[r.rule_type];
      return { ...r, gano: Boolean(gano) };
    });
    (customBadges || []).forEach((cb) => {
      if ((cb.label || cb.icon) && !lista.some((x) => x.label === cb.label)) lista.push({ ...cb, gano: true });
    });
    return lista;
  }, [asistencias, badgeConfigs, customBadges, profileName, avatarUrl]);

  const meta = monthlyGoal || 0;
  const maxDia = Math.max(1, ...semana.map((d) => d.n));
  const ganadas = insignias.filter((x) => x.gano).length;

  return (
    <div className="ak-pag">
      <h1 className="ak-h1">Progreso</h1>
      <div className="ak-dos" style={{ marginTop: 28 }}>
        <div>
          {/* Meta del mes */}
          <section className="ak-bloque" data-ritmo="activar">
            <div className="ak-bloque-cab"><h2 className="ak-h2">Tu meta del mes</h2><button type="button" className="ak-liga" onClick={() => setEditarMeta(true)}>{meta ? 'Cambiar' : 'Elegir'}</button></div>
            <p className="ak-cifra"><b>{delMes}</b>{meta ? `de ${meta} clases` : delMes === 1 ? 'clase este mes' : 'clases este mes'}</p>
            {meta > 0 && <div className="ak-puntos" aria-hidden="true">{Array.from({ length: Math.min(31, meta) }, (_, i) => <i key={i} data-si={i < delMes} />)}</div>}
            <p style={{ marginTop: 16, fontWeight: 700 }}>{!meta ? 'Escoge cuántas clases quieres tomar este mes.' : delMes >= meta ? 'Ya la cumpliste.' : `Te ${meta - delMes === 1 ? 'falta 1 clase' : `faltan ${meta - delMes} clases`} para cumplirla.`}</p>
          </section>
          {/* Báscula y fotos */}
          <div className="ak-duo" style={{ marginTop: 10 }}>
            <div><Scale size={30} strokeWidth={1.8} />{medida ? <span><strong>{Number(medida.weight_kg).toFixed(1)}<small>kg</small></strong><p>{[medida.body_fat_pct && `${medida.body_fat_pct}% de grasa`, medida.muscle_pct && `${medida.muscle_pct}% de músculo`].filter(Boolean).join(', ') || 'Última medición'}</p></span> : <span><b>Pésate en el estudio</b><p>La báscula guarda aquí tu medición.</p></span>}</div>
            <button type="button" onClick={() => setFotos(true)}><Camera size={30} strokeWidth={1.8} /><span><b>Fotos de progreso</b><p>De frente, perfil y espalda <ArrowRight size={15} style={{ verticalAlign: -2 }} /></p></span></button>
          </div>
        </div>
        <div>
          {/* Últimos 7 días */}
          <div className="ak-fila-t"><h2 className="ak-h2">Últimos 7 días</h2></div>
          <ul className="ak-barras">{semana.map((d, i) => <li key={i} data-si={d.n > 0} data-hoy={d.hoy} aria-label={`${d.etiqueta}: ${d.n} ${d.n === 1 ? 'clase' : 'clases'}`}><i style={{ height: `${(d.n / maxDia) * 100 + 14}px` }} />{d.hoy ? 'Hoy' : d.etiqueta}</li>)}</ul>
          <p className="ak-sub" style={{ marginTop: 16 }}>{historial === null ? 'Cargando…' : `${asistencias.length} ${asistencias.length === 1 ? 'clase' : 'clases'} en total con nosotros.`}</p>
          {/* Insignias: las mismas estampas del sitio; las que faltan son su hueco en el álbum */}
          {insignias.length > 0 && <><div className="ak-fila-t"><h2 className="ak-h2">Tus insignias</h2><span className="ak-sub">{ganadas} de {insignias.length}</span></div>
            <div className="ak-estampas">{insignias.map((b, i) => <button key={`${b.label}-${i}`} type="button" onClick={() => setInsignia(b)}><EstampaFija nombre={b.label} dibujo={b.icon} ganada={b.gano} />{b.label}</button>)}</div></>}
        </div>
      </div>

      <HojaMeta abierta={editarMeta} alCerrar={() => setEditarMeta(false)} meta={meta} tope={monthlyGoalCap(plan)} alGuardar={updateMonthlyGoal} />
      <Hoja abierta={Boolean(insignia)} alCerrar={() => setInsignia(null)} titulo={insignia?.label}>
        {insignia && <div className="ak-listo"><EstampaFija nombre={insignia.label} dibujo={insignia.icon} ganada={insignia.gano} /><h2 className="ak-hoja-t">{insignia.label}</h2><p>{insignia.description || 'Se gana tomando clases.'}</p><span className="ak-pas">{insignia.gano ? 'Ya es tuya' : 'Aún no la tienes'}</span></div>}
      </Hoja>
      {/* Fotos de progreso a pantalla completa y SIN backdrop-filter: los modales
          de ProgressPhotos son position:fixed y un filtro los encerraría. */}
      {fotos && createPortal(
        <div role="dialog" aria-label="Fotos de progreso" style={{ position: 'fixed', inset: 0, zIndex: 9450, background: 'var(--p)', overflowY: 'auto', paddingTop: 'var(--alto)' }}>
          <div className="ak-fila-t" style={{ margin: '14px 20px' }}><h2 className="ak-h2">Fotos de progreso</h2><button type="button" className="ak-boton chico" onClick={() => setFotos(false)}>Listo</button></div>
          <div className="ajena" style={{ padding: '0 12px 30px' }}><Piel /><ProgressPhotos userId={user?.id} /></div>
        </div>,
        document.getElementById('alma-hojas') || document.body,
      )}
    </div>
  );
}

function HojaMeta({ abierta, alCerrar, meta, tope, alGuardar }) {
  const [n, setN] = useState(meta || 8);
  const [guardando, setGuardando] = useState(false);
  useEffect(() => { if (abierta) setN(meta || Math.min(8, tope)); }, [abierta, meta, tope]); // eslint-disable-line react-hooks/set-state-in-effect
  const guardar = async () => { setGuardando(true); await alGuardar(n); setGuardando(false); alCerrar(); };
  return (
    <Hoja abierta={abierta} alCerrar={alCerrar} titulo="Meta del mes">
      <h2 className="ak-hoja-t">¿Cuántas clases quieres tomar este mes?</h2>
      <p className="ak-hoja-p">Tu plan te da hasta {tope}.</p>
      <div className="ak-cuenta"><button type="button" aria-label="Menos" onClick={() => setN((x) => Math.max(1, x - 1))}><Minus size={24} /></button><b aria-live="polite">{n}</b><button type="button" aria-label="Más" onClick={() => setN((x) => Math.min(tope, x + 1))}><Plus size={24} /></button></div>
      <button type="button" className="ak-boton ancho" onClick={guardar} disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar meta'}</button>
    </Hoja>
  );
}
