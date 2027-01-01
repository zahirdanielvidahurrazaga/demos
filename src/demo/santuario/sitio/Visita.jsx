/* eslint-disable react-refresh/only-export-components */
import { useEffect, useRef, useState } from 'react';
import { CalendarPlus, MapPin } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { DIAS, ORDEN, SUCURSALES, enMaps, hora, pesos, visitasDe } from '../sucursales';
import { agenda, cuando, enDonde, QR_VISITA } from '../app/agenda';
import { useSeguimiento } from '../app/almacen';
import { alCalendario, hoyK, masDias } from '../app/dia';
import { revisaCodigo } from '../app/registro';
import { cuentaDe, sal, useSesion } from '../app/sesion';
import { Correo, Incluye, Marco, Ops, Pago, useCuenta } from '../inscripcion/Pasos';
import Codigo from '../inscripcion/Codigo';
import { useCierres } from './cierres';
import { clasesDe, enMin, useAhora } from './piezas';

// AGENDA TU VISITA, paso por paso (Zahir, 1-ene): qué visita, qué día y a qué hora, con qué cuenta, el pago y la confirmación con su código QR y cómo llegar. La cuenta se pide hasta el final, cuando ya se escogió.
// Es demo: no se cobra ni se manda nada; la visita se guarda en este navegador y le sale a Recepción y a Dirección. Cancún no publica horarios, así que ahí solo se escoge el día.
export const pideVisita = (detalle = {}) => window.dispatchEvent(new CustomEvent('sn-visita', { detail: detalle }));
const FOTO = { santuario: '/santuario/secciones/fuerza.webp', elite: '/santuario/lugares/elite-v.webp', cancun: '/santuario/lugares/cancun-v.webp' };
const NUEVO = { de: 'elite', tipo: '', plan: '', fija: false, dia: null, hora: '', codigo: '' };

export function Tramite({ arranca, alCerrar }) {
  const s = useSeguimiento(); const t = useAhora(); const [v, setV] = useState(() => { const de = arranca.de || 'elite'; const l = visitasDe(de); return { ...NUEVO, ...arranca, de, tipo: arranca.tipo || (l.length === 1 ? l[0].id : '') }; }); const [paso, setPaso] = useState(0); const [falta, setFalta] = useState(''); const [lista, setLista] = useState(null); const pon = (x) => { setV((q) => ({ ...q, ...x })); setFalta(''); };
  const suc = SUCURSALES[v.de]; const cerrado = useCierres(v.de); const tipos = visitasDe(v.de); const visita = tipos.find((x) => x.id === v.tipo); const sesion = cuentaDe(useSesion()); const yo = sesion?.rol === 'cliente' ? sesion : null;
  const cupon = v.codigo && revisaCodigo(s, v.codigo, { de: v.de, para: ['visita'], tipo: v.tipo }).c; const sub = visita?.precio || 0; const menos = cupon && sub ? (cupon.tipo === '%' ? Math.round((sub * cupon.valor) / 100) : Math.min(sub, cupon.valor)) : 0; const total = sub - menos;
  const dias = Array.from({ length: 9 }, (_, d) => { const k = (t.dia + d) % 7; const c = suc.clases ? clasesDe(suc, k).filter(([a]) => d > 0 || enMin(a) > t.min + 30) : k < 6 ? [['', '']] : []; return { d, k, c: visita?.abierto && suc.clases ? c.filter(([a]) => a) : c, nombre: d === 0 ? 'Hoy' : d === 1 ? 'Mañana' : DIAS[k], fecha: Number(masDias(hoyK(), d).slice(8)) }; }).filter((x) => x.c.length && !cerrado(x.d)).slice(0, 7); const cual = dias.find((x) => x.d === v.dia);
  const PASOS = ['Visita', 'Día y hora', 'Tu cuenta', ...(sub ? ['Pago'] : []), 'Listo'];
  const termina = (c, forma) => { const x = agenda({ nombre: c.nombre, correo: c.correo, cel: c.cel || '', cuenta: c.id, de: v.de, tipo: visita.id, que: visita.nombre, plan: v.plan, k: masDias(hoyK(), cual.d), hora: v.hora, monto: total, pago: forma && forma !== 'En recepción' ? forma : null, cupon: cupon?.id }); setLista(x); setPaso(PASOS.length - 1); };
  const conCuenta = (c) => { if (sub) setPaso(3); else termina(c); }; const cuenta = useCuenta({ de: v.de, alListo: conCuenta });
  const lado = [['Sucursal', enDonde(v.de)], ['Visita', visita?.nombre], ['Día y hora', cual && paso > 0 && `${cual.nombre} ${cual.fecha}${v.hora ? `, ${hora(v.hora)}` : ''}`], ['Te interesa', v.plan], ['Total', visita && (total ? pesos(total) : 'Gratis')]]; const marco = { de: v.de, foto: FOTO[v.de], lado, paso, pasos: PASOS, alCerrar, falta };
  if (paso === 0) return (
    <Marco {...marco} titulo={v.fija ? `Agenda tu visita a ${enDonde(v.de)}` : 'Agenda tu visita'} sub="Conoces las instalaciones, un coach valora tu nivel y entrenas ese mismo día. Elige cómo quieres venir." seguir={{ t: 'Elegir día y hora', hacer: () => (visita ? setPaso(1) : setFalta('Elige qué tipo de visita quieres.')) }}>
      {!v.fija && <Ops titulo="Sucursal" l={ORDEN.map((k) => [k, SUCURSALES[k].nombre])} v={v.de} pon={(de) => pon({ de, tipo: visitasDe(de).length === 1 ? visitasDe(de)[0].id : '', dia: null, hora: '', codigo: '' })} />}
      <ul className="pa-lista">{tipos.map((x) => <li key={x.id} className={x.id === v.tipo ? 'va' : ''}><button type="button" aria-pressed={x.id === v.tipo} onClick={() => pon({ tipo: x.id, hora: '' })}><b>{x.nombre}</b><strong>{!x.precio ? 'Gratis' : x.id === v.tipo && menos ? pesos(total) : pesos(x.precio)}<small>{!x.precio ? 'tu primera vez' : x.id === v.tipo && menos ? <>antes <s>{pesos(x.precio)}</s></> : x.nota.toLowerCase()}</small></strong><span>{x.dice}</span></button>{x.id === v.tipo && <Incluye si={x.incluye} />}</li>)}</ul>
    </Marco>
  );
  if (paso === 1) return (
    <Marco {...marco} titulo="Elige el día y la hora" sub={suc.clases ? 'Llega diez minutos antes de la clase para recibirte y mostrarte el lugar.' : 'En Cancún los horarios cambian cada semana. Elige el día y te confirmamos la hora por WhatsApp.'} atras={() => setPaso(0)} seguir={{ t: yo ? 'Continuar' : 'Continuar con mi cuenta', hacer: () => { if (!cual) setFalta('Elige el día de tu visita.'); else if (suc.clases && !v.hora) setFalta('Elige la hora.'); else if (yo) conCuenta(yo); else setPaso(2); } }} nota={yo ? `Agendas como ${yo.nombre}.` : ''}>
      <fieldset className="pa-ops"><legend>Día</legend><div className="pa-dias">{dias.map((x) => <button key={x.d} type="button" aria-pressed={x.d === v.dia} onClick={() => pon({ dia: x.d, hora: '' })}><small>{x.nombre}</small><b>{x.fecha}</b></button>)}</div></fieldset>
      {suc.clases && cual && <Ops titulo="Hora" l={cual.c.map(([a, , que]) => [a, hora(a), que || null])} v={v.hora} pon={(h) => pon({ hora: h })} />}
      {yo && <button type="button" className="pa-ejemplo" onClick={sal}>Usar otra cuenta</button>}
    </Marco>
  );
  if (paso === 2 && !lista) return <Marco {...marco} titulo="Tu cuenta" sub="Con tu cuenta guardamos tu visita, te enviamos la confirmación y puedes verla en la app." atras={() => setPaso(1)} seguir={{ t: cuenta.fase ? 'Un momento' : cuenta.modo === 'nueva' ? 'Crear mi cuenta y continuar' : 'Iniciar sesión y continuar', hacer: cuenta.manda, no: !!cuenta.fase }}>{cuenta.cuerpo}</Marco>;
  if (!lista) return (
    <Marco {...marco} titulo="Paga tu visita" sub={`${visita.nombre} en ${enDonde(v.de)}, ${cual.nombre.toLowerCase()} ${cual.fecha} a las ${hora(v.hora)}`} atras={() => setPaso(yo ? 1 : 2)}>
      <dl className="pa-cuenta"><div><dt>{visita.nombre}</dt><dd>{pesos(sub)}</dd></div>{menos > 0 && <div className="menos"><dt>Descuento {cupon.id}</dt><dd>-{pesos(menos)}</dd></div>}<div className="total"><dt>Total</dt><dd>{pesos(total)}</dd></div></dl>
      <Codigo valor={v.codigo} de={v.de} tipo={v.tipo} para={['visita']} alPoner={(c) => pon({ codigo: c })} />
      {total === 0 ? <button type="button" className="pa-boton ancho" onClick={() => termina(yo)}>Confirmar mi visita sin costo</button> : <Pago total={total} de={v.de} alPagar={(f) => termina(yo, f)} enRecepcion="Tu visita queda apartada y pagas al llegar, con efectivo, tarjeta o transferencia." />}
    </Marco>
  );
  const min = lista.hora ? enMin(lista.hora) : 600;
  return (
    <Marco {...marco} titulo={`Tu visita está confirmada, ${lista.nombre.split(' ')[0]}`} sub="Presenta este código al llegar. También quedó en tu cuenta y en tu correo." seguir={{ t: 'Listo', sin: true, hacer: alCerrar }}>
      <div className="pa-listo"><div className="pa-pase"><span className="pa-qr"><QRCodeSVG value={QR_VISITA(lista)} size={200} bgColor="#fff" fgColor="#0d0d0e" /></span><div><b>{cuando(lista)}</b><p>{lista.que}<br />{lista.monto ? (lista.pago ? `Pagada con ${lista.pago.toLowerCase().replace('apple pay', 'Apple Pay')}, ${pesos(lista.monto)}` : `Pagas ${pesos(lista.monto)} al llegar`) : 'Sin costo'}</p><p>Folio {lista.folio}</p></div></div>
        <div className="pa-pase llega"><div><b>{enDonde(lista.de)}</b><p>{SUCURSALES[lista.de].direccion}</p></div><div className="pa-botones"><a className="pa-boton" href={enMaps(lista.de)} target="_blank" rel="noreferrer"><MapPin size={18} />Abrir en Google Maps</a><button type="button" className="pa-boton claro" onClick={() => alCalendario({ titulo: `Visita a ${enDonde(lista.de)}`, k: lista.k, min, dura: 90, lugar: SUCURSALES[lista.de].direccion })}><CalendarPlus size={18} />Agregar a mi calendario</button></div></div>
        <div><h3>Qué llevar</h3><p className="pa-sub">Ropa cómoda, tenis, una toalla y agua. Llega diez minutos antes.</p></div>
        <details className="pa-ve"><summary>Ver el correo de confirmación</summary><Correo de={lista.de} para={lista.correo} asunto="Tu visita está confirmada"><p>Hola, {lista.nombre.split(' ')[0]}:</p><p>Te esperamos <b>{cuando(lista).toLowerCase()}</b> en {enDonde(lista.de)}, {SUCURSALES[lista.de].direccion}.</p><p>Tu folio es {lista.folio}. Presenta tu código en recepción; también está en tu cuenta.</p><p>Si necesitas cambiar el día, responde a este correo.</p></Correo></details></div>
    </Marco>
  );
}

export default function Visita() {
  const caja = useRef(null); const [va, setVa] = useState(null);
  useEffect(() => { const abre = (e) => { const x = e.detail || {}; setVa({ ...x, de: x.de || 'elite', n: Date.now() }); caja.current.showModal(); }; window.addEventListener('sn-visita', abre); return () => window.removeEventListener('sn-visita', abre); }, []);
  const cierra = () => caja.current.close();
  return <dialog ref={caja} className={`pa-ventana ${va?.de === 'elite' ? 'e' : va?.de === 'cancun' ? 'c' : 's'}`} aria-label="Agenda tu visita" onClose={() => setVa(null)} onClick={(e) => e.target === caja.current && cierra()}>{va && <Tramite key={va.n} arranca={va} alCerrar={cierra} />}</dialog>;
}
