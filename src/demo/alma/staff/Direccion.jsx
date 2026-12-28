import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { supabase } from '../../../lib/supabase';
import { mexicoTodayStr } from '../../../lib/dates';
import Admin from '../../../pages/Admin';
import Piel from '../Piel';
import { ESTUDIO } from '../../../config/estudio';
import { Avatar, Hora, Simbolo } from '../piezas';
import { fechaLarga, hora } from '../datos';
import { Cupo, Encabezado } from './Panel';
import { Escanear } from './Mostrador';
import { clasesDeHoy } from './checkin';
import { useCajasAdmin } from './pielAdmin';

// ─────────────────────────────────────────────────────────────────────────────
// DIRECCIÓN — Studio Alma (modo mixto). "Hoy" es una pantalla propia; las demás
// secciones son las de Be Fit (pages/Admin.jsx incrustado, sin su menú) con la
// piel de Alma: misma letra, cajas y colores (Piel.jsx, piel.css y pielAdmin.js).
// ─────────────────────────────────────────────────────────────────────────────

export default function Direccion({ seccion, recepcion }) {
  if (seccion === 'hoy') return <Hoy />;
  if (seccion === 'mostrador') return <Escanear />;   // el mismo control de entrada que usa recepción
  return <SeccionBeFit seccion={seccion} recepcion={recepcion} />;
}

// Los links de eventos y boletos que enseña Dirección son del estudio inventado (como sus correos), no los de Be Fit.
const ENLACES = { sitio: 'https://demo.studioalma.mx', dominio: 'demo.studioalma.mx' };
let deBeFit = null;
function ponEnlaces() { const e = ESTUDIO.enlaces; deBeFit ??= { sitio: e.sitio, dominio: e.dominio }; Object.assign(e, ENLACES); return () => { Object.assign(e, deBeFit); }; }

export function SeccionBeFit({ seccion, recepcion }) {
  useState(ponEnlaces); useEffect(() => ponEnlaces(), []);
  const ref = useCajasAdmin();
  return (
    <div ref={ref} className="alma-admin ajena">
      <Piel />
      <Admin seccion={seccion} incrustado recepcion={recepcion} />
    </div>
  );
}

const saludoDelDia = () => { const h = new Date().getHours(); return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'; };
const pesos = (n) => `$${Number(n || 0).toLocaleString('es-MX')}`;

function Hoy() {
  const { globalClasses, profileName } = useAuth();
  const [datos, setDatos] = useState(null);
  const hoy = useMemo(() => clasesDeHoy(globalClasses), [globalClasses]);

  useEffect(() => {
    let vivo = true;
    const ahora = new Date();
    // Día y mes de MÉXICO (UTC-6, sin horario de verano), no de la zona de la compu.
    const hoyMx = mexicoTodayStr();
    const inicioDia = new Date(`${hoyMx}T00:00:00-06:00`).toISOString();
    const inicioMes = new Date(`${hoyMx.slice(0, 8)}01T00:00:00-06:00`).toISOString();
    const en7 = new Date(ahora.getTime() + 7 * 86400000).toISOString();
    Promise.all([
      supabase.from('sales').select('amount, plan_name, client_name, created_at, voided').gte('created_at', inicioMes).order('created_at', { ascending: false }),
      supabase.from('users').select('id', { count: 'exact', head: true }).eq('role', 'CLIENT').eq('membership_status', 'ACTIVE'),
      supabase.from('users').select('id, full_name, avatar_url, membership_plan, plan_expires_at').eq('role', 'CLIENT').gte('plan_expires_at', ahora.toISOString()).lte('plan_expires_at', en7).order('plan_expires_at'),
      supabase.from('reservations').select('id, classes!inner(date)', { count: 'exact', head: true }).eq('checked_in', true).eq('classes.date', mexicoTodayStr()),
    ]).then(([ventas, activas, vencen, entradas]) => {
      if (!vivo) return;
      const validas = (ventas.data || []).filter((v) => !v.voided);
      setDatos({
        mes: validas.reduce((s, v) => s + Number(v.amount || 0), 0),
        ventasMes: validas.length,
        hoy: validas.filter((v) => new Date(v.created_at).getTime() >= new Date(inicioDia).getTime()).reduce((s, v) => s + Number(v.amount || 0), 0),
        ultimas: validas.slice(0, 5),
        activas: activas.count ?? 0,
        vencen: vencen.data || [],
        entradas: entradas.count ?? 0,
      });
    });
    return () => { vivo = false; };
  }, []);

  const cupo = hoy.reduce((s, x) => s + (x.c.max_spots ?? 0), 0);
  const ocupados = hoy.reduce((s, x) => s + Math.max(0, (x.c.max_spots ?? 0) - (x.c.spots ?? 0)), 0);
  const ocupacion = cupo ? Math.round((ocupados / cupo) * 100) : 0;

  return (
    <>
      <Encabezado titulo="Hoy" sub={`${saludoDelDia()}, ${(profileName || 'Dirección').split(' ')[0]}. Así va el estudio.`} />
      <div className="ak-dos">
        <div className="ak-col">
          <section className="ak-bloque" data-ritmo="fluir"><h2 className="ak-h2">Ventas del mes</h2><p className="ak-cifra ak-dinero"><b>{datos ? pesos(datos.mes) : '…'}</b></p><p style={{ fontSize: 18, fontWeight: 700 }}>{datos ? `${datos.ventasMes} ${datos.ventasMes === 1 ? 'venta' : 'ventas'} en el mes. Hoy van ${pesos(datos.hoy)}.` : 'Cargando…'}</p></section>
          <ul className="ak-numeros" style={{ marginTop: 0 }}><li><b>{datos?.activas ?? '…'}</b>clientas activas</li><li><b>{ocupacion}%</b>de lugares ocupados hoy</li><li><b>{datos?.entradas ?? '…'}</b>entradas registradas hoy</li></ul>
          <section className="ak-caja"><h2>Clases de hoy</h2>{!hoy.length && <p>Hoy no hay clases.</p>}
            <ul className="ak-gentes">{hoy.map(({ c }) => { const total = c.max_spots ?? 0; const dentro = Math.max(0, total - (c.spots ?? 0)); return <li key={c.id}><span style={{ width: 86 }}><Hora h={hora(c.time)} /></span><Simbolo titulo={c.title} /><span className="n"><b>{c.title}</b><small>{c.instructor}</small></span><span className="solo-compu"><Cupo total={total} dentro={dentro} /></span><span className="d">{dentro} de {total}</span></li>; })}</ul></section>
        </div>
        <div className="ak-col">
          <section className="ak-caja"><h2>Planes que vencen esta semana <small>{datos ? datos.vencen.length : ''}</small></h2>{datos && !datos.vencen.length && <p>Nadie vence en los próximos 7 días.</p>}
            <ul className="ak-gentes">{(datos?.vencen || []).map((u) => <li key={u.id}><Avatar src={u.avatar_url} nombre={u.full_name} tam={42} /><span className="n"><b>{u.full_name}</b><small>{u.membership_plan}</small></span><span className="d">{fechaLarga(u.plan_expires_at)}</span></li>)}</ul></section>
          <section className="ak-caja"><h2>Últimas ventas</h2>{datos && !datos.ultimas.length && <p>Sin ventas este mes.</p>}
            <ul className="ak-gentes">{(datos?.ultimas || []).map((v, i) => <li key={i}><span className="n"><b>{v.client_name || 'Clienta'}</b><small>{v.plan_name}, {new Date(v.created_at).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}</small></span><span className="d">{pesos(v.amount)}</span></li>)}</ul></section>
        </div>
      </div>
    </>
  );
}
