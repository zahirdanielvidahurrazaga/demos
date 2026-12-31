import { useRef, useState } from 'react';
import { Bell, Camera, ChevronRight, Clapperboard, CreditCard, Salad, FileText, HeartPulse, IdCard, LogOut, MessageCircle, Repeat, ShoppingBag, Snowflake, Ticket, Wallet, Watch } from 'lucide-react';
import { toque } from '../../../arda/app/nativo';
import { ORDEN, SUCURSALES, pesos } from '../../sucursales';
import { Marca, Simbolo } from '../../sitio/piezas';
import { PRECIO } from '../datos';
import { cambia, useSeguimiento } from '../almacen';
import { TARJETAS, cambiaPlan, cancela, cobroSolo, conQue, pausa, ponAuto, ponTarjeta, reactiva, useMembresia } from '../membresia';
import { dice } from '../dia';
import { asistencia } from './asistencia';
import { Interruptor, Pantalla } from '../Nativo';
import { bolsaDe, cuantos } from '../tienda';

// EL PERFIL: quién es, su membresía y sus pagos. Las reglas de pausar, cancelar y volver son las de Be Fit (membresia.js). La tarjeta es de ejemplo y no se cobra nada.
const PLANES = (suc) => (SUCURSALES[suc].planes?.length ? SUCURSALES[suc].planes : [{ nombre: '2 clases a la semana', precio: PRECIO['2 clases a la semana'], dice: 'Vienes los dos días que tú escojas.' }, { nombre: '3 clases a la semana', precio: PRECIO['3 clases a la semana'], dice: 'Vienes los tres días que tú escojas.' }, { nombre: 'Clases ilimitadas', precio: PRECIO['Clases ilimitadas'], dice: 'Entras a todas las clases de la semana.' }]);
const iniciales = (n) => n.split(' ').slice(0, 2).map((x) => x[0]).join('');
const guardaPerfil = (id, campos) => cambia((s) => { s.perfiles[id] = { ...s.perfiles[id], ...campos }; });
// la foto se achica antes de guardarse y no sale de este teléfono
const achica = (f) => new Promise((si, no) => { const u = URL.createObjectURL(f); const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = 240; c.height = 240; const m = Math.min(i.width, i.height); c.getContext('2d').drawImage(i, (i.width - m) / 2, (i.height - m) / 2, m, m, 0, 0, 240, 240); URL.revokeObjectURL(u); si(c.toDataURL('image/jpeg', 0.82)); }; i.onerror = no; i.src = u; });

export function Foto({ yo, chica }) { const s = useSeguimiento(); const f = s.perfiles[yo.id]?.foto; return <i className={`cp-foto ${chica ? 'chica' : ''}`}>{f ? <img src={f} alt="" /> : iniciales(s.perfiles[yo.id]?.nombre || yo.nombre)}</i>; }
function Fila(p) { const { Icono, children, nota, alTocar, mal } = p; return <button type="button" className={`cp-fila ${mal ? 'mal' : ''}`} onClick={alTocar}><Icono size={21} strokeWidth={1.9} /><span><b>{children}</b>{nota && <small>{nota}</small>}</span><ChevronRight size={19} /></button>; }

/** La membresía, como una credencial. */
export function Credencial({ yo, alTocar }) {
  const m = useMembresia(yo.id); const C = alTocar ? 'button' : 'div';
  return (
    <C type={alTocar ? 'button' : undefined} className="cp-cred" onClick={alTocar}><span className="cp-cred-alto">{yo.suc === 'elite' ? <Marca de="elite" /> : <Simbolo />}<em className={m.tono}>{m.corto}</em></span>
      <b>{m.plan}</b><strong>{pesos(m.monto)}<small> al mes</small></strong><p>{m.largo}</p></C>
  );
}

export function Perfil({ yo, dia, abre, alHoja, alSalir, alSuc }) {
  const s = useSeguimiento(); const m = useMembresia(yo.id); const p = s.perfiles[yo.id] || {}; const bolsa = cuantos(bolsaDe(s, yo.id)); const pone = async (e) => { const f = e.target.files?.[0]; if (f) guardaPerfil(yo.id, { foto: await achica(f).catch(() => undefined) }); };
  return (
    <>
      <header className="cp-yo"><label aria-label="Cambiar tu foto"><Foto yo={yo} /><input type="file" accept="image/*" onChange={pone} /><u><Camera size={15} /></u></label><div><h1>{p.nombre || yo.nombre}</h1><p>{SUCURSALES[yo.suc].nombre}, desde {yo.desde}</p></div></header>
      <Credencial yo={yo} alTocar={() => abre('membresia')} />
      <dl className="cp-cifras"><div><dt>Semanas seguidas</dt><dd>{yo.racha}</dd></div><div><dt>Días en 4 semanas</dt><dd>{asistencia(yo, s, dia).cuatro}</dd></div></dl>
      <div className="cp-lista"><Fila Icono={Repeat} nota={m.auto && m.tarjeta ? 'Se renueva sola cada mes' : 'Se paga en recepción'} mal={m.tono === 'mal'} alTocar={() => abre('membresia')}>Membresía y pagos</Fila><Fila Icono={CreditCard} nota={m.tarjeta ? conQue(m.tarjeta) : 'Sin tarjeta guardada'} alTocar={() => alHoja('tarjeta')}>Forma de pago</Fila>{yo.suc === 'elite' && <Fila Icono={MessageCircle} nota="15 minutos para revisar tu programa" alTocar={() => alHoja('consulta')}>Agendar una consulta</Fila>}</div>
      <div className="cp-lista"><Fila Icono={ShoppingBag} nota={bolsa ? `${bolsa} en tu bolsa` : 'Equipo, ropa y programas'} alTocar={() => abre('tienda')}>Tienda</Fila><Fila Icono={Ticket} nota={s.tienda.saldo[yo.id] ? `Tienes ${pesos(s.tienda.saldo[yo.id])} a favor` : 'Gana saldo por cada invitado'} alTocar={() => abre('cupones')}>Cupones e invitaciones</Fila></div>
      <div className="cp-lista"><Fila Icono={Wallet} nota={s.billetera[yo.id] ? `Ya está en ${s.billetera[yo.id] === 'apple' ? 'Apple Wallet' : 'Google Wallet'}` : 'Tu código en Apple Wallet o Google Wallet'} alTocar={() => abre('billetera')}>Pase en la billetera</Fila><Fila Icono={HeartPulse} nota={s.salud[yo.id] ? `${s.salud[yo.id].reloj}, conectado` : 'Sueño, pulso y pasos de tu reloj'} alTocar={() => abre('salud')}>Reloj y salud</Fila><Fila Icono={Watch} nota="Series, descanso y cronómetro" alTocar={() => abre('reloj')}>App para el reloj</Fila><Fila Icono={Clapperboard} nota="Cómo se hace cada uno" alTocar={() => abre('videos')}>Videos de ejercicios</Fila>{yo.suc === 'elite' && <Fila Icono={Salad} nota="Tu plan, tu agua y la lista del súper" alTocar={() => abre('nutricion')}>Nutrición</Fila>}</div>
      <div className="cp-lista"><Fila Icono={IdCard} nota="Teléfono, correo y contacto de emergencia" alTocar={() => abre('datos')}>Tus datos</Fila><Fila Icono={Bell} nota="Qué te avisamos y cuándo" alTocar={() => abre('avisos')}>Notificaciones</Fila><Fila Icono={FileText} nota="Carta responsiva y reglamento" alTocar={() => abre('papeles')}>Documentos</Fila></div>
      {alSuc && <aside className="cp-demo"><b>Para la demo</b><p>La app cambia de cara y de pestañas según la sucursal.</p><div>{ORDEN.filter((k) => k !== yo.suc).map((k) => <button key={k} type="button" onClick={() => alSuc(k)}>Ver la de {SUCURSALES[k].nombre}</button>)}</div></aside>}
      {alSalir && <button type="button" className="cp-salir" onClick={alSalir}><LogOut size={18} />Cerrar sesión</button>}
    </>
  );
}

const HIST = { pagado: 'Pagado', rechazado: 'Rechazado' };
function Membresia({ yo, abre, alHoja }) {
  const m = useMembresia(yo.id); const [dijo, setDijo] = useState(null); const arriba = useRef(null); const prueba = (pasa) => { toque(); arriba.current?.closest('[data-rollo]')?.scrollTo({ top: 0, behavior: 'smooth' }); const con = conQue(m.tarjeta); const monto = m.despues; cobroSolo(yo.id, pasa); setDijo(pasa ? `Se cobraron ${pesos(monto)} a tu ${con}.` : `El banco rechazó el cobro de ${pesos(monto)}. Así le avisa la app.`); };
  return (
    <>
      <div ref={arriba}><Credencial yo={yo} /></div>
      {m.estado === 'rechazada' && <div className="cp-alerta"><b>No pudimos cobrar tu mes</b><p>Intento {m.intento} de 4. Mientras se resuelve, sigues entrando normal.</p><div><button type="button" className="sc-boton" onClick={() => alHoja('tarjeta')}>Cambiar tarjeta</button><button type="button" className="sc-boton claro" onClick={() => { cobroSolo(yo.id, true); setDijo('Listo, ya pasó el cobro.'); }}>Intentar ahorita</button></div></div>}
      {(m.estado === 'pausa' || m.estado === 'termina') && <button type="button" className="sc-boton" onClick={() => { toque(); reactiva(yo.id); setDijo(m.estado === 'pausa' ? `Bienvenido de vuelta. Te regresamos tus ${m.guardados} días.` : 'Tu membresía sigue activa. Se renueva sola.'); }}>Reactivar mi membresía</button>}
      {dijo && <p className="cp-dijo" role="status">{dijo}</p>}
      <div className="cp-lista"><Fila Icono={Repeat} nota={m.cambio ? `Cambia a ${m.cambio} en tu siguiente cobro` : m.plan} alTocar={() => abre('planes')}>Cambiar de plan</Fila><Fila Icono={CreditCard} nota={m.tarjeta ? `${conQue(m.tarjeta)}, vence ${m.tarjeta.vence}` : 'Agrega una y se cobra sola'} alTocar={() => alHoja('tarjeta')}>Forma de pago</Fila></div>
      {m.tarjeta && m.estado !== 'pausa' && m.estado !== 'termina' && <Interruptor si={m.auto} alCambiar={(v) => ponAuto(yo.id, v)} nota={m.auto ? `Se cobran ${pesos(m.despues)} el ${dice(m.proximo).toLowerCase()}` : 'Te avisamos tres días antes para que pagues'}>Cobro automático</Interruptor>}
      <section className="cp-pagos"><h2>Tus pagos</h2><ul>{m.historial.slice(0, 7).map((h) => <li key={h.id}><button type="button" onClick={() => alHoja('recibo', h)}><b>{dice(h.k)}</b><span>{h.con}</span><em>{pesos(h.monto)}</em><i className={h.estado}>{HIST[h.estado]}</i></button></li>)}</ul></section>
      {m.estado !== 'pausa' && m.estado !== 'termina' && <div className="cp-dos"><button type="button" className="sc-boton claro" onClick={() => alHoja('pausar')}><Snowflake size={17} />Pausar</button><button type="button" className="sc-boton claro" onClick={() => alHoja('cancelar')}>Cancelar</button></div>}
      {m.tarjeta && m.auto && m.estado === 'activa' && <aside className="cp-demo"><b>Para la demo</b><p>Adelanta el día del cobro y mira qué pasa en la app y en Dirección. No se cobra nada.</p><div><button type="button" onClick={() => prueba(true)}>Que pase el cobro</button><button type="button" onClick={() => prueba(false)}>Que lo rechace el banco</button></div></aside>}
    </>
  );
}
function Planes({ yo }) {
  const m = useMembresia(yo.id); const va = m.cambio || m.plan;
  return <><p>{m.cambio ? `El cambio empieza el ${dice(m.proximo).toLowerCase()}, con tu siguiente cobro.` : 'Escoge otro y empieza con tu siguiente cobro. Este mes sigues con el que ya pagaste.'}</p><ul className="cp-planes">{PLANES(yo.suc).map((q) => <li key={q.nombre}><button type="button" aria-pressed={va === q.nombre} onClick={() => { toque(); cambiaPlan(yo.id, q.nombre); }}><b>{q.nombre}</b><strong>{pesos(q.precio)}</strong><span>{q.dice}</span>{q.nombre === m.plan && <em>Tu plan de este mes</em>}</button></li>)}</ul></>;
}
const CAMPOS = [['nombre', 'Nombre', 'text'], ['correo', 'Correo', 'email'], ['cel', 'Teléfono', 'tel'], ['nace', 'Fecha de nacimiento', 'date'], ['sos', 'Contacto de emergencia', 'text'], ['sosCel', 'Su teléfono', 'tel']];
function Datos({ yo }) {
  const s = useSeguimiento(); const [v, setV] = useState(() => ({ nombre: yo.nombre, correo: `${yo.id}@ejemplo.mx`, cel: '222 000 0000', nace: '1996-05-14', sos: 'Mamá', sosCel: '222 000 0001', ...s.perfiles[yo.id] })); const [ya, setYa] = useState(false);
  return <form className="cp-datos" onSubmit={(e) => { e.preventDefault(); guardaPerfil(yo.id, v); toque(); setYa(true); }}>{CAMPOS.map(([k, t, tipo]) => <label key={k}><span>{t}</span><input type={tipo} value={v[k]} onChange={(e) => { setV({ ...v, [k]: e.target.value }); setYa(false); }} /></label>)}<button type="submit" className="sc-boton">{ya ? 'Guardado' : 'Guardar'}</button></form>;
}
const AVISAR = [['clase', 'Tu clase', 'Una hora antes'], ['pago', 'Tus pagos', 'Tres días antes de cobrar y cuando pasa el cobro'], ['racha', 'Tu racha', 'Si vas a perderla esta semana'], ['gym', 'Avisos del gimnasio', 'Días cerrados, cambios de horario y eventos']];
function Avisar({ yo }) { const s = useSeguimiento(); const v = s.perfiles[yo.id]?.avisa || {}; return <div className="cp-inters">{AVISAR.map(([k, t, n]) => <Interruptor key={k} si={v[k] !== false} nota={n} alCambiar={(x) => guardaPerfil(yo.id, { avisa: { ...v, [k]: x } })}>{t}</Interruptor>)}{yo.suc === 'elite' && <Interruptor si={v.coach !== false} nota="Mensajes y cambios en tu programa" alCambiar={(x) => guardaPerfil(yo.id, { avisa: { ...v, coach: x } })}>Tu coach</Interruptor>}</div>; }
const PAPELES = [['Carta responsiva', 'Firmada el día que te inscribiste', 'Dice que conoces los riesgos de entrenar y que avisaste de tus lesiones.'], ['Reglamento', 'Lo que se vale y lo que no', 'Limpia el equipo que usas, regrésalo a su lugar y llega diez minutos antes de tu clase.'], ['Aviso de privacidad', 'Qué datos guardamos y para qué', 'Tus datos solo los ven tu coach, recepción y dirección.']];
function Papeles() { return <div className="cp-papeles">{PAPELES.map(([t, n, d]) => <details key={t}><summary><b>{t}</b><small>{n}</small></summary><p>{d}</p></details>)}<p className="cp-chico">Textos de muestra. Aquí van los documentos del gimnasio.</p></div>; }

const TITULOS = { membresia: 'Membresía', datos: 'Tus datos', avisos: 'Notificaciones', papeles: 'Documentos' };
/** Las pantallas del perfil. `cual` = la que está abierta; `planes` va encima de la membresía. */
export function PantallasPerfil({ yo, cual, planes, abre, cierra, cierraPlanes, alHoja }) {
  const [ve, setVe] = useState(cual || 'membresia'); if (cual && cual !== ve) setVe(cual);
  return (
    <>
      <Pantalla abierta={!!cual} titulo={TITULOS[ve]} alCerrar={cierra}>{ve === 'membresia' ? <Membresia yo={yo} abre={abre} alHoja={alHoja} /> : ve === 'datos' ? <Datos yo={yo} /> : ve === 'avisos' ? <Avisar yo={yo} /> : <Papeles />}</Pantalla>
      <Pantalla encima abierta={planes} titulo="Cambiar de plan" alCerrar={cierraPlanes}><Planes yo={yo} /></Pantalla>
    </>
  );
}

/** Lo que sube en una hoja: tarjeta, pausar, cancelar y el recibo de un pago. */
export function HojaPago({ yo, que, dato, alListo }) {
  const m = useMembresia(yo.id);
  if (que === 'tarjeta') return <div className="cp-hoja"><p>{m.estado === 'rechazada' ? 'Al escoger otra se cobra en ese momento lo que quedó pendiente.' : 'Con esta se cobra tu mes.'}</p>{TARJETAS.map((t) => <button key={t.fin} type="button" className={`cp-tarjeta ${t.marca.toLowerCase()}`} aria-pressed={m.tarjeta?.fin === t.fin} onClick={() => { toque(); ponTarjeta(yo.id, t); alListo(); }}><b>{t.marca}</b><span>•••• {t.fin}</span><em>{t.vence}</em></button>)}<p className="cp-chico">Tarjetas de ejemplo. En la app real aquí se abre la pantalla segura del banco y el gimnasio nunca ve el número.</p></div>;
  if (que === 'pausar') return <div className="cp-hoja"><p>Mientras esté en pausa no se te cobra. Tus días que faltan se guardan y te los regresamos completos cuando vuelvas.</p><button type="button" className="sc-boton" onClick={() => { toque(); pausa(yo.id); alListo(); }}>Pausar mi membresía</button><button type="button" className="sc-boton claro" onClick={alListo}>Mejor no</button></div>;
  if (que === 'cancelar') return <div className="cp-hoja"><p>Puedes entrenar hasta el {dice(m.proximo).toLowerCase()}. Después no se renueva ni se cobra nada. Si solo vas a faltar unas semanas, te conviene pausarla.</p><button type="button" className="sc-boton" onClick={() => { toque(); pausa(yo.id); alListo(); }}>Mejor pausarla</button><button type="button" className="sc-boton claro" onClick={() => { toque(); cancela(yo.id); alListo(); }}>Cancelar mi membresía</button></div>;
  if (que === 'recibo' && dato) return <div className="cp-hoja"><strong className="cp-monto">{pesos(dato.monto)}</strong><dl className="cp-recibo"><div><dt>Fecha</dt><dd>{dice(dato.k)}{dato.hora ? `, ${dato.hora}` : ''}</dd></div><div><dt>Plan</dt><dd>{m.plan}</dd></div><div><dt>Se pagó con</dt><dd>{dato.con}</dd></div><div><dt>Cómo</dt><dd>{dato.solo ? 'Cobro automático' : 'Pago directo'}</dd></div><div><dt>Quedó</dt><dd>{HIST[dato.estado]}</dd></div></dl><button type="button" className="sc-boton" onClick={alListo}>Listo</button></div>;
  return null;
}
