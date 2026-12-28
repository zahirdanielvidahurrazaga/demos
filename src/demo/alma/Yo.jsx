import { useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { classDateTime } from '../../hooks/useLocalNotifications';
import { Hora, Simbolo } from './piezas';
import { ritmoDe } from './sitio/marcaRitmos';
import Cuenta from './Cuenta';
import FotoPerfil from './FotoPerfil';
import { RenglonConAccion } from './movil/Capas';
import { avisa } from './movil/avisa';
import { sueltaLugar } from './cama/lugares';
import { MOTIVOS_CANCELAR, diaTexto, diasHasta, faltaTexto, fechaLarga, hora, ilimitado, reservasProximas } from './datos';

// Pestaña Yo: membresía, cómo va el mes y sus reservas.
export default function Yo({ cfg, alAbrirClase, alPlanes, tema, alTema }) {
  const { profileName, plan, classesRemaining, planExpiresAt, myReservations, globalClasses, cancelClass, user } = useAuth();
  const proximas = reservasProximas(myReservations, globalClasses);

  // Clases tomadas: este mes y semanas seguidas con al menos una.
  const { mes, racha } = useMemo(() => {
    const ahora = new Date();
    const tomadas = (myReservations || [])
      .filter((r) => r.checkedIn === true && r.date && r.time)
      .map((r) => classDateTime(r.date, r.time))
      .filter((d) => d && d < ahora);
    const enMes = tomadas.filter((d) => d.getMonth() === ahora.getMonth() && d.getFullYear() === ahora.getFullYear()).length;
    const semana = (d) => Math.floor((d - new Date(2024, 0, 1)) / (7 * 86400000));
    const semanas = new Set(tomadas.map(semana));
    // La racha cuenta desde esta semana, o desde la pasada si esta aún no va.
    let s = semana(ahora);
    if (!semanas.has(s)) s -= 1;
    let n = 0;
    while (semanas.has(s)) { n += 1; s -= 1; }
    return { mes: enMes, racha: n };
  }, [myReservations]);

  const diasRestantes = diasHasta(planExpiresAt);

  // Jalando el renglón a la izquierda se cancela sin entrar a la clase; las reglas son las mismas (cancelClass).
  const cancelar = async (r) => { const x = await cancelClass(r.classId); if (x?.success) sueltaLugar(user?.id, r.classId); if (x?.success) avisa(r.status === 'waitlist' ? 'Saliste de la lista' : 'Clase cancelada', r.status === 'waitlist' ? '' : 'Regresó a tu paquete'); else avisa('No se canceló', MOTIVOS_CANCELAR[x?.reason] || 'Inténtalo de nuevo.', true); };

  const activo = plan && plan !== 'none';
  return (
    <div className="ak-pag">
      <div className="ak-yo"><FotoPerfil tam={92} /><div><h1>{profileName}</h1><p className="ak-sub" style={{ marginTop: 8 }}>Clienta de {cfg.nombre}</p></div></div>
      <div className="ak-dos">
        <div>
          {/* Membresía */}
          <section className="ak-bloque" data-ritmo="fluir">
            <div className="ak-bloque-cab"><h2 className="ak-h2">{activo ? plan : 'Sin plan activo'}</h2><span style={{ fontWeight: 650, textAlign: 'right' }}>{planExpiresAt ? `Vence el ${fechaLarga(planExpiresAt)}` : 'Actívalo aquí o en recepción'}</span></div>
            <p className="ak-cifra"><b>{ilimitado(classesRemaining) ? '∞' : classesRemaining}</b>{ilimitado(classesRemaining) ? 'clases ilimitadas' : classesRemaining === 1 ? 'clase disponible' : 'clases disponibles'}</p>
            {diasRestantes !== null && <div className="ak-dias-quedan" role="img" aria-label={`Quedan ${diasRestantes} días de tu plan`}><i style={{ width: `${Math.min(100, (diasRestantes / 30) * 100)}%` }} /></div>}
            <button type="button" className="ak-boton acento ancho" onClick={alPlanes}>{activo ? 'Renovar o cambiar de plan' : 'Escoger un plan'}</button>
          </section>
          <ul className="ak-numeros">{[[mes, mes === 1 ? 'clase este mes' : 'clases este mes'], [racha, racha === 1 ? 'semana seguida' : 'semanas seguidas'], [proximas.length, proximas.length === 1 ? 'clase por venir' : 'clases por venir']].map(([n, t]) => <li key={t}><b>{n}</b>{t}</li>)}</ul>
          {/* Reservas */}
          <div className="ak-fila-t"><h2 className="ak-h2">Tus reservas</h2></div>
          {!proximas.length ? <div className="ak-vacio"><b>No tienes clases por venir</b></div> : <div className="ak-lista">{proximas.map((r) => {
            const t = r.title ?? r.clase?.title;
            return <RenglonConAccion key={`${r.classId}-${r.id}`} accion={r.status === 'waitlist' ? 'Salir' : 'Cancelar'} alAccion={() => cancelar(r)}><button type="button" className="ak-clase" onClick={(e) => r.clase && alAbrirClase(r.clase, r.fecha, e.currentTarget)}><Hora h={hora(r.time ?? r.clase?.time)} /><Simbolo titulo={t} /><span><b>{t}</b><small>{diaTexto(r.inicio)}{faltaTexto(r.inicio) && `, ${faltaTexto(r.inicio)}`}</small></span>{r.status === 'offered' ? <span className="ak-pas r" data-ritmo={ritmoDe(t).id}>Confírmala</span> : r.status === 'waitlist' ? <span className="ak-pas">En espera</span> : <ArrowRight size={21} />}</button></RenglonConAccion>;
          })}</div>}
        </div>
        <Cuenta cfg={cfg} tema={tema} alTema={alTema} />
      </div>
    </div>
  );
}
