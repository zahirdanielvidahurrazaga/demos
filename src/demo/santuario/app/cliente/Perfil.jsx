import { useRef, useState } from 'react';
import { Bell, Camera, Receipt, ChevronRight, Clapperboard, CreditCard, Salad, FileText, HeartPulse, IdCard, LogOut, MessageCircle, Repeat, ShoppingBag, Snowflake, Ticket, Wallet, Watch } from 'lucide-react';
import { toque } from '../../../arda/app/nativo';
import { ORDEN, SUCURSALES, pesos } from '../../sucursales';
import { Marca, Simbolo } from '../../sitio/piezas';
import { PRECIO } from '../datos';
import { cambia, useSeguimiento } from '../almacen';
import { TARJETAS, cambiaPlan, cancela, cobroSolo, conQue, pausa, ponAuto, ponTarjeta, reactiva, useMembresia } from '../membresia';
import { dice } from '../dia';
import { asistencia } from './asistencia';
import { Interruptor, Pantalla } from '../Nativo';
import Cuenta from '../Cuenta';
import { bolsaDe, comprasDe, cuantos } from '../tienda';
import { ESTADO_CARTA, fichaDe } from '../registro';
import { docCarta, docRecibo, folioDe } from '../../papeles/docs';
import { VerPapel } from '../../papeles/Papel';

// EL PERFIL: quién es, su membresía y sus pagos. Las reglas de pausar, cancelar y volver son las de Be Fit (membresia.js). La tarjeta es de ejemplo y no se cobra nada.
const PLANES = (suc) => (SUCURSALES[suc].planes?.length ? SUCURSALES[suc].planes : [{ nombre: '2 clases a la semana', precio: PRECIO['2 clases a la semana'], dice: 'Asistes los dos días que elijas.' }, { nombre: '3 clases a la semana', precio: PRECIO['3 clases a la semana'], dice: 'Asistes los tres días que elijas.' }, { nombre: 'Clases ilimitadas', precio: PRECIO['Clases ilimitadas'], dice: 'Entras a todas las clases de la semana.' }]);
const iniciales = (n) => n.split(' ').slice(0, 2).map((x) => x[0]).join('');
const guardaPerfil = (id, campos) => cambia((s) => { s.perfiles[id] = { ...s.perfiles[id], ...campos }; });
// la foto se achica antes de guardarse y no sale de este teléfono
const achica = (f) => new Promise((si, no) => { const u = URL.createObjectURL(f); const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = 240; c.height = 240; const m = Math.min(i.width, i.height); c.getContext('2d').drawImage(i, (i.width - m) / 2, (i.height - m) / 2, m, m, 0, 0, 240, 240); URL.revokeObjectURL(u); si(c.toDataURL('image/jpeg', 0.82)); }; i.onerror = no; i.src = u; });

export function Foto({ yo, chica }) { const s = useSeguimiento(); const f = s.perfiles[yo.id]?.foto; return <i className={`cp-foto ${chica ? 'chica' : ''}`}>{f ? <img src={f} alt="" /> : iniciales(s.perfiles[yo.id]?.nombre || yo.nombre)}</i>; }
export function Fila(p) { const { Icono, children, nota, alTocar, mal } = p; return <button type="button" className={`cp-fila ${mal ? 'mal' : ''}`} onClick={alTocar}><Icono size={21} strokeWidth={1.9} /><span><b>{children}</b>{nota && <small>{nota}</small>}</span><ChevronRight size={19} /></button>; }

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
      <dl className="cp-cifras"><div><dt>Semanas seguidas</dt><dd><Cuenta v={yo.racha} /></dd></div><div><dt>Días en 4 semanas</dt><dd><Cuenta v={asistencia(yo, s, dia).cuatro} /></dd></div></dl>
      <div className="cp-lista"><Fila Icono={Repeat} nota={m.auto && m.tarjeta ? 'Se renueva sola cada mes' : 'Se paga en recepción'} mal={m.tono === 'mal'} alTocar={() => abre('membresia')}>Membresía y pagos</Fila><Fila Icono={CreditCard} nota={m.tarjeta ? conQue(m.tarjeta) : 'Sin tarjeta guardada'} alTocar={() => alHoja('tarjeta')}>Forma de pago</Fila>{yo.suc === 'elite' && <Fila Icono={MessageCircle} nota="15 minutos para revisar tu programa" alTocar={() => alHoja('consulta')}>Agendar una consulta</Fila>}</div>
      <div className="cp-lista"><Fila Icono={ShoppingBag} nota={bolsa ? `${bolsa} en tu bolsa` : 'Equipo, ropa y programas'} alTocar={() => abre('tienda')}>Tienda</Fila><Fila Icono={Receipt} nota={comprasDe(s, yo.id).length ? `${comprasDe(s, yo.id).length} compras, con su comprobante` : 'Todavía no tienes compras'} alTocar={() => abre('compras')}>Mis compras</Fila><Fila Icono={Ticket} nota={s.tienda.saldo[yo.id] ? `Tienes ${pesos(s.tienda.saldo[yo.id])} a favor` : 'Gana saldo por cada invitado'} alTocar={() => abre('cupones')}>Cupones e invitaciones</Fila></div>
      <div className="cp-lista"><Fila Icono={Wallet} nota={s.billetera[yo.id] ? `Ya está en ${s.billetera[yo.id] === 'apple' ? 'Apple Wallet' : 'Google Wallet'}` : 'Tu código en Apple Wallet o Google Wallet'} alTocar={() => abre('billetera')}>Pase en la billetera</Fila><Fila Icono={HeartPulse} nota={s.salud[yo.id] ? `${s.salud[yo.id].reloj}, conectado` : 'Sueño, pulso y pasos de tu reloj'} alTocar={() => abre('salud')}>Reloj y salud</Fila><Fila Icono={Watch} nota="Series, descanso y cronómetro" alTocar={() => abre('reloj')}>App para el reloj</Fila><Fila Icono={Clapperboard} nota="Cómo se hace cada uno" alTocar={() => abre('videos')}>Videos de ejercicios</Fila>{yo.suc === 'elite' && <Fila Icono={Salad} nota="Tu plan, tu agua y la lista del súper" alTocar={() => abre('nutricion')}>Nutrición</Fila>}</div>
      <div className="cp-lista"><Fila Icono={IdCard} nota="Teléfono, correo y contacto de emergencia" alTocar={() => abre('datos')}>Tus datos</Fila><Fila Icono={Bell} nota="Qué te avisamos y cuándo" alTocar={() => abre('avisos')}>Notificaciones</Fila><Fila Icono={FileText} nota="Carta responsiva y reglamento" alTocar={() => abre('papeles')}>Documentos</Fila></div>
      {alSuc && <aside className="cp-demo"><b>Para la demo</b><p>La app cambia de diseño y de pestañas según la sucursal.</p><div>{ORDEN.filter((k) => k !== yo.suc).map((k) => <button key={k} type="button" onClick={() => alSuc(k)}>Ver la de {SUCURSALES[k].nombre}</button>)}</div></aside>}
      {alSalir && <button type="button" className="cp-salir" onClick={alSalir}><LogOut size={18} />Cerrar sesión</button>}
    </>
  );
}

const HIST = { pagado: 'Pagado', rechazado: 'Rechazado' };
function Membresia({ yo, abre, alHoja }) {
  const m = useMembresia(yo.id); const [dijo, setDijo] = useState(null); const arriba = useRef(null); const prueba = (pasa) => { toque(); arriba.current?.closest('[data-rollo]')?.scrollTo({ top: 0, behavior: 'smooth' }); const con = conQue(m.tarjeta); const monto = m.despues; cobroSolo(yo.id, pasa); setDijo(pasa ? `Se cobraron ${pesos(monto)} a tu ${con}.` : `El banco rechazó el cobro de ${pesos(monto)}. Al regresar, la app queda limitada hasta que se pague.`); };
  return (
    <>
      <div ref={arriba}><Credencial yo={yo} /></div>
      {m.estado === 'rechazada' && <div className="cp-alerta"><b>No se pudo cobrar tu mes</b><p>Intento {m.intento} de 4. Tu acceso se activa en cuanto pase el pago.</p><div><button type="button" className="sc-boton" onClick={() => alHoja('tarjeta')}>Cambiar tarjeta</button><button type="button" className="sc-boton claro" onClick={() => { cobroSolo(yo.id, true); setDijo('El cobro ya pasó. Tu acceso está activo.'); }}>Intentar otra vez</button></div></div>}
      {(m.estado === 'pausa' || m.estado === 'termina') && <button type="button" className="sc-boton" onClick={() => { toque(); reactiva(yo.id); setDijo(m.estado === 'pausa' ? `Tu membresía está activa otra vez. Recuperaste tus ${m.guardados} días.` : 'Tu membresía sigue activa. Se renueva sola.'); }}>Reactivar mi membresía</button>}
      {dijo && <p className="cp-dijo" role="status">{dijo}</p>}
      <div className="cp-lista"><Fila Icono={Repeat} nota={m.cambio ? `Cambia a ${m.cambio} en tu siguiente cobro` : m.plan} alTocar={() => abre('planes')}>Cambiar de plan</Fila><Fila Icono={CreditCard} nota={m.tarjeta ? `${conQue(m.tarjeta)}, vence ${m.tarjeta.vence}` : 'Agrega una y se cobra sola'} alTocar={() => alHoja('tarjeta')}>Forma de pago</Fila></div>
      {m.tarjeta && m.estado === 'activa' && <Interruptor si={m.auto} alCambiar={(v) => ponAuto(yo.id, v)} nota={m.auto ? `Se cobran ${pesos(m.despues)} el ${dice(m.proximo).toLowerCase()}` : 'Te avisamos tres días antes para que pagues'}>Cobro automático</Interruptor>}
      {m.estado === 'porpagar' && <div className="cp-alerta"><b>Falta tu primer pago</b><p>Son {pesos(m.debe)}. Regresa a la pantalla anterior para pagar o hazlo en recepción.</p></div>}
      <section className="cp-pagos"><h2>Tus pagos</h2>{!m.historial.length && <p className="cp-chico">Todavía no hay pagos.</p>}<ul>{m.historial.slice(0, 12).map((h) => <li key={h.id}><button type="button" onClick={() => alHoja('recibo', h)}><b>{dice(h.k)}</b><span>{h.con}</span><em>{pesos(h.monto)}</em><i className={h.estado}>{HIST[h.estado]}</i></button></li>)}</ul></section>
      {m.estado === 'activa' && <div className="cp-dos"><button type="button" className="sc-boton claro" onClick={() => alHoja('pausar')}><Snowflake size={17} />Pausar</button><button type="button" className="sc-boton claro" onClick={() => alHoja('cancelar')}>Cancelar</button></div>}
      {m.tarjeta && m.auto && m.estado === 'activa' && <aside className="cp-demo"><b>Para la demo</b><p>Adelanta el día del cobro y observa qué cambia en la app y en Dirección. No se cobra nada.</p><div><button type="button" onClick={() => prueba(true)}>Simular un cobro aprobado</button><button type="button" onClick={() => prueba(false)}>Simular un cobro rechazado</button></div></aside>}
    </>
  );
}
function Planes({ yo }) {
  const m = useMembresia(yo.id); const va = m.cambio || m.plan;
  return <><p>{m.cambio ? `El cambio empieza el ${dice(m.proximo).toLowerCase()}, con tu siguiente cobro.` : 'Elige otro y empieza con tu siguiente cobro. Este mes sigues con el que ya pagaste.'}</p><ul className="cp-planes">{PLANES(yo.suc).map((q) => <li key={q.nombre}><button type="button" aria-pressed={va === q.nombre} onClick={() => { toque(); cambiaPlan(yo.id, q.nombre); }}><b>{q.nombre}</b><strong>{pesos(q.precio)}</strong><span>{q.dice}</span>{q.nombre === m.plan && <em>Tu plan de este mes</em>}</button></li>)}</ul></>;
}
const CAMPOS = [['nombre', 'Nombre', 'text'], ['correo', 'Correo', 'email'], ['cel', 'WhatsApp', 'tel'], ['nacimiento', 'Fecha de nacimiento', 'date'], ['sos', 'Contacto de emergencia', 'text'], ['sosCel', 'Teléfono de esa persona', 'tel']];
/** Los datos de su inscripción. Lo que cambia aquí lo ven Recepción y Dirección en su ficha. */
function Datos({ yo }) {
  const s = useSeguimiento(); const f = fichaDe(s, { ...yo, de: yo.suc }); const [v, setV] = useState(() => ({ nombre: yo.nombre, correo: f.correo, cel: f.cel, nacimiento: f.nacimiento, sos: f.emergencia.nombre, sosCel: f.emergencia.cel, ...s.perfiles[yo.id] })); const [ya, setYa] = useState(false);
  return <form className="cp-datos" onSubmit={(e) => { e.preventDefault(); guardaPerfil(yo.id, v); toque(); setYa(true); }}>{CAMPOS.map(([k, t, tipo]) => <label key={k}><span>{t}</span><input type={tipo} value={v[k] || ''} onChange={(e) => { setV({ ...v, [k]: e.target.value }); setYa(false); }} /></label>)}<button type="submit" className="sc-boton">{ya ? 'Guardado' : 'Guardar cambios'}</button></form>;
}
const AVISAR = [['clase', 'Tu clase', 'Una hora antes'], ['pago', 'Tus pagos', 'Tres días antes de cobrar y cuando pasa el cobro'], ['racha', 'Tu racha', 'Si vas a perderla esta semana'], ['gym', 'Avisos del gimnasio', 'Días cerrados, cambios de horario y eventos']];
function Avisar({ yo }) { const s = useSeguimiento(); const v = s.perfiles[yo.id]?.avisa || {}; return <div className="cp-inters">{AVISAR.map(([k, t, n]) => <Interruptor key={k} si={v[k] !== false} nota={n} alCambiar={(x) => guardaPerfil(yo.id, { avisa: { ...v, [k]: x } })}>{t}</Interruptor>)}{yo.suc === 'elite' && <Interruptor si={v.coach !== false} nota="Mensajes y cambios en tu programa" alCambiar={(x) => guardaPerfil(yo.id, { avisa: { ...v, coach: x } })}>Tu coach</Interruptor>}</div>; }
const PAPELES = [['Reglamento', 'Las reglas del gimnasio', 'Limpia el equipo que uses, regrésalo a su lugar y llega diez minutos antes de tu clase.'], ['Aviso de privacidad', 'Qué datos guardamos y para qué', 'Tus datos solo los ven tu coach, recepción y dirección.']];
function Papeles({ yo }) {
  const s = useSeguimiento(); const [ve, setVe] = useState(false); const q = { ...yo, de: yo.suc }; const f = fichaDe(s, q); const c = f.carta; const [t, tono] = ESTADO_CARTA[c.estado];
  return <div className="cp-papeles">{ve && <VerPapel doc={docCarta({ nombre: yo.nombre, de: yo.suc, plan: s.membresias[yo.id].plan, nacimiento: f.nacimiento, tutor: c.tutor, emergencia: f.emergencia, salud: f.salud, firma: c.firma, k: c.k || f.desde, valido: c.valido })} correo={f.correo} alCerrar={() => setVe(false)} />}
    <section className="cp-carta"><div><b>Carta responsiva</b><small className={tono}>{t}{c.firma && c.k ? `. Firmada el ${dice(c.k).toLowerCase()}` : ''}</small></div><button type="button" className="sc-boton claro" onClick={() => setVe(true)}><FileText size={18} />Ver y descargar en PDF</button></section>
    {PAPELES.map(([n, x, d]) => <details key={n}><summary><b>{n}</b><small>{x}</small></summary><p>{d}</p></details>)}<p className="cp-chico">Textos de ejemplo. Aquí van los documentos del gimnasio.</p></div>;
}

const TITULOS = { membresia: 'Membresía', datos: 'Tus datos', avisos: 'Notificaciones', papeles: 'Documentos' };
/** Las pantallas del perfil. `cual` = la que está abierta; `planes` va encima de la membresía. */
export function PantallasPerfil({ yo, cual, planes, abre, cierra, cierraPlanes, alHoja }) {
  const [ve, setVe] = useState(cual || 'membresia'); if (cual && cual !== ve) setVe(cual);
  return (
    <>
      <Pantalla abierta={!!cual} titulo={TITULOS[ve]} alCerrar={cierra}>{ve === 'membresia' ? <Membresia yo={yo} abre={abre} alHoja={alHoja} /> : ve === 'datos' ? <Datos yo={yo} /> : ve === 'avisos' ? <Avisar yo={yo} /> : <Papeles yo={yo} />}</Pantalla>
      <Pantalla abierta={planes} titulo="Cambiar de plan" alCerrar={cierraPlanes}><Planes yo={yo} /></Pantalla>
    </>
  );
}

function Recibo({ yo, m, dato, alListo }) {
  const s = useSeguimiento(); const [ve, setVe] = useState(false); const f = fichaDe(s, { ...yo, de: yo.suc }); const paso = dato.estado === 'pagado';
  return <div className="cp-hoja">{ve && <VerPapel doc={docRecibo({ folio: folioDe(yo.nombre, dato.k), nombre: yo.nombre, de: yo.suc, k: dato.k, hora: dato.hora, concepto: dato.que || `Mensualidad, ${m.plan}`, total: dato.monto, forma: dato.con, correo: f.correo })} correo={f.correo} alCerrar={() => setVe(false)} />}<strong className="cp-monto">{pesos(dato.monto)}</strong><dl className="cp-recibo"><div><dt>Fecha</dt><dd>{dice(dato.k)}{dato.hora ? `, ${dato.hora}` : ''}</dd></div><div><dt>Concepto</dt><dd>{dato.que || `Mensualidad, ${m.plan}`}</dd></div><div><dt>Forma de pago</dt><dd>{dato.con}</dd></div><div><dt>Tipo</dt><dd>{dato.solo ? 'Cobro automático' : 'Pago directo'}</dd></div><div><dt>Estado</dt><dd>{HIST[dato.estado]}</dd></div></dl>{paso && <button type="button" className="sc-boton" onClick={() => setVe(true)}><Receipt size={18} />Ver comprobante en PDF</button>}<button type="button" className={`sc-boton ${paso ? 'claro' : ''}`} onClick={alListo}>Cerrar</button></div>;
}
/** Lo que sube en una hoja: tarjeta, pausar, cancelar y el recibo de un pago. */
export function HojaPago({ yo, que, dato, alListo }) {
  const m = useMembresia(yo.id);
  if (que === 'tarjeta') return <div className="cp-hoja"><p>{m.estado === 'rechazada' ? 'Al elegir otra se cobra en ese momento lo que quedó pendiente.' : 'Con esta tarjeta se cobra tu mes.'}</p>{TARJETAS.map((t) => <button key={t.fin} type="button" className={`cp-tarjeta ${t.marca.toLowerCase()}`} aria-pressed={m.tarjeta?.fin === t.fin} onClick={() => { toque(); ponTarjeta(yo.id, t); alListo(); }}><b>{t.marca}</b><span>•••• {t.fin}</span><em>{t.vence}</em></button>)}<p className="cp-chico">Tarjetas de ejemplo. En la app real aquí se abre la pantalla segura del banco y el gimnasio nunca ve el número.</p></div>;
  if (que === 'pausar') return <div className="cp-hoja"><p>Mientras esté en pausa no se te cobra. Los días que te quedan se guardan y los recuperas completos al reactivarla.</p><button type="button" className="sc-boton" onClick={() => { toque(); pausa(yo.id); alListo(); }}>Pausar mi membresía</button><button type="button" className="sc-boton claro" onClick={alListo}>No pausar</button></div>;
  if (que === 'cancelar') return <div className="cp-hoja"><p>Puedes entrenar hasta el {dice(m.proximo).toLowerCase()}. Después no se renueva ni se cobra nada. Si solo vas a faltar unas semanas, te conviene pausarla.</p><button type="button" className="sc-boton" onClick={() => { toque(); pausa(yo.id); alListo(); }}>Prefiero pausarla</button><button type="button" className="sc-boton claro" onClick={() => { toque(); cancela(yo.id); alListo(); }}>Cancelar mi membresía</button></div>;
  if (que === 'recibo' && dato) return <Recibo yo={yo} m={m} dato={dato} alListo={alListo} />;
  return null;
}
