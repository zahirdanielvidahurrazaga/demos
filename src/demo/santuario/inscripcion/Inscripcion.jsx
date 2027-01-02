/* eslint-disable react-refresh/only-export-components */
import { useEffect, useRef, useState } from 'react';
import { Check, FileText, Receipt, ShieldCheck, Users } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { ORDEN, SUCURSALES, pesos, planDe, planesDe } from '../sucursales';
import { useSeguimiento } from '../app/almacen';
import { FORMAS } from '../app/datos';
import { dice, hoyK } from '../app/dia';
import { masMes } from '../app/membresia';
import { coachesDe, enFrase, perfilDe } from '../app/perfiles';
import { PARENTESCOS, confirma, desglose, edad, lugarDe, revisaCodigo, valida } from '../app/registro';
import { bienCorreo, cuentaDe, useSesion } from '../app/sesion';
import { docCarta, docRecibo } from '../papeles/docs';
import Papel, { VerPapel } from '../papeles/Papel';
import { Campo, Correo, Ejemplo, Firma, Incluye, Marco, Ops, Pago, useCuenta } from './Pasos';
import Codigo from './Codigo';

// INSCRIBIRSE, el mismo camino desde el sitio, la app, Recepción y Dirección: plan, cuenta (solo si se inscribe la persona misma), datos, carta responsiva con firma, coach, pago y un resumen para revisar todo antes de confirmar.
// `origen` = sitio | app | recepcion | direccion. Todo es de prueba: no se cobra ni se manda nada. Los datos se quedan en este navegador.
export const pideInscripcion = (detalle = {}) => window.dispatchEvent(new CustomEvent('sn-inscribe', { detail: detalle }));
const FOTO = { santuario: '/santuario/secciones/fuerza.webp', elite: '/santuario/lugares/barril.webp', cancun: '/santuario/lugares/cancun-v.webp' };
const VACIO = { de: 'elite', plan: '', coach: null, codigo: '', nombre: '', correo: '', cel: '', nacimiento: '', eNombre: '', eCel: '', eQue: '', lesion: null, salud: '', tutor: '', firma: null, lei: false, despues: false };
const numero = (x) => x.replace(/\D/g, '').slice(0, 10);

export default function Inscripcion({ arranca = {}, origen = 'sitio', alCerrar, alListo, fijo }) {
  const s = useSeguimiento(); const personal = ['recepcion', 'direccion'].includes(origen); const sesion = cuentaDe(useSesion()); const yo = !personal && sesion?.rol === 'cliente' && !sesion.cliente ? sesion : null;
  const [v, setV] = useState(() => ({ ...VACIO, ...arranca, ...(yo && { nombre: yo.nombre, correo: yo.correo, cel: yo.cel || '' }) })); const [yaTenia] = useState(!!yo); const [paso, setPaso] = useState('plan'); const [vuelve, setVuelve] = useState(false); const [falta, setFalta] = useState(''); const [mal, setMal] = useState({}); const [pago, setPago] = useState(null); const [hecho, setHecho] = useState(null); const [ve, setVe] = useState(null); const [abre, setAbre] = useState(null);
  const pon = (x) => { setV((q) => ({ ...q, ...x })); setFalta(''); }; const escribe = (k) => (e) => { const t = e.target.value; setV((q) => ({ ...q, [k]: ['cel', 'eCel'].includes(k) ? numero(t) : t })); setMal((m) => ({ ...m, [k]: '' })); setFalta(''); };
  const plan = planDe(v.de, v.plan); const anios = edad(v.nacimiento); const menor = plan?.kids || (anios !== null && anios < 18); const quien = menor ? v.tutor : v.nombre; const cupon = v.codigo && revisaCodigo(s, v.codigo, { de: v.de, para: ['inscripcion', 'plan'] }).c?.id; const cuenta$ = plan && desglose(s, { de: v.de, plan: v.plan, cupon }); const coaches = coachesDe(s, v.de).filter((c) => !plan?.personal || (perfilDe(s, c.id).atiende.includes('Entrenamiento personal') && perfilDe(s, c.id).recibe)); const coach = coaches.find((c) => c.id === v.coach);
  const CUALES = [['plan', 'Plan'], ...(personal || (yaTenia && !vuelve) ? [] : [['cuenta', 'Cuenta']]), ['datos', 'Datos'], ['carta', 'Carta responsiva'], ['coach', 'Coach'], ['pago', 'Pago'], ['revisa', 'Revisar'], ['listo', 'Listo']]; const ids = CUALES.map(([k]) => k); const i = Math.max(0, ids.indexOf(paso));
  const va = (k) => { setFalta(''); setPaso(k); }; const sigue = () => va(vuelve ? 'revisa' : ids[i + 1]); const regresa = vuelve ? () => va('revisa') : i > 0 && !(pago && ids[i - 1] === 'pago') ? () => va(ids[i - 1]) : undefined; const edita = (k) => { setVuelve(true); va(k); };
  const conCuenta = (c) => { pon({ nombre: v.nombre || c.nombre, correo: c.correo, cel: c.cel || v.cel, cuenta: c.id }); va('datos'); }; const cuenta = useCuenta({ de: v.de, alListo: conCuenta });
  const lado = [['Sucursal', lugarDe(v.de)], ['Plan', v.plan], ['Nombre', i > 1 && v.nombre], ['Coach', coach?.nombre || (ids.indexOf('coach') < i && 'Lo asigna el gimnasio')], [!pago ? 'Hoy se paga' : pago === 'En recepción' ? 'Por pagar en recepción' : 'Pagado', cuenta$ && pesos(cuenta$.total)]];
  const marco = { de: v.de, foto: FOTO[v.de], lado, paso: i, pasos: CUALES.map(([, t]) => t), alCerrar, falta };
  const emergencia = { nombre: v.eNombre.trim(), cel: v.eCel, que: v.eQue }; const papel = docCarta({ nombre: v.nombre || 'Nombre de la persona', de: v.de, plan: v.plan, nacimiento: v.nacimiento, tutor: menor ? v.tutor : '', emergencia, salud: v.lesion ? v.salud : '', firma: v.firma, k: hoyK() });
  const ver = ve && <VerPapel doc={ve} alCerrar={() => setVe(null)} correo={v.correo} cel={v.cel} />;

  if (paso === 'plan') return (
    <Marco {...marco} titulo={personal ? 'Inscribir a un cliente' : 'Inscríbete'} sub={personal ? 'Elige la sucursal y el plan. El total se calcula solo.' : 'Elige tu plan. Al tocarlo ves todo lo que incluye y lo que no.'} seguir={{ t: 'Continuar', hacer: () => (plan ? sigue() : setFalta('Elige un plan para continuar.')) }}>
      {!fijo && <Ops titulo="Sucursal" l={ORDEN.filter((k) => personal || k !== 'cancun').map((k) => [k, SUCURSALES[k].nombre])} v={v.de} pon={(de) => pon({ de, plan: '', coach: null, codigo: '' })} />}
      <ul className="pa-lista">{planesDe(v.de).map((p) => <li key={p.nombre} className={p.nombre === v.plan ? 'va' : ''}><button type="button" aria-pressed={p.nombre === v.plan} onClick={(e) => { const li = e.currentTarget.parentElement; pon({ plan: p.nombre, coach: null }); setTimeout(() => li.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }), 60); }}><b>{p.nombre}</b><strong>{pesos(p.precio)}<small>al mes</small></strong>{p.nombre !== v.plan && <span>{p.dice}</span>}</button>{p.nombre === v.plan && <Incluye si={p.incluye} no={p.no} />}</li>)}</ul>
      {cuenta$?.inscripcion > 0 && <p className="pa-nota">Al ingresar se paga una sola vez la inscripción de {pesos(s.cobros[v.de].inscripcion)}.</p>}
    </Marco>
  );
  if (paso === 'cuenta') return <Marco {...marco} titulo="Tu cuenta" sub="Con ella entras a la app, ves tu plan, tus pagos y tu pase." atras={regresa} seguir={{ t: cuenta.modo === 'nueva' ? 'Crear mi cuenta y continuar' : 'Iniciar sesión y continuar', hacer: cuenta.manda, no: !!cuenta.fase }}>{cuenta.cuerpo}</Marco>;
  if (paso === 'datos') {
    const revisa = () => { const m = {}; if (v.nombre.trim().split(/\s+/).length < 2) m.nombre = 'Escribe nombre y apellido.'; if (!v.nacimiento || anios < 3 || anios > 95) m.nacimiento = 'Elige la fecha de nacimiento.'; else if (plan.kids && (anios < 6 || anios > 12)) m.nacimiento = 'Kids es para niñas y niños de 6 a 12 años.'; if (!bienCorreo(v.correo)) m.correo = 'Escribe el correo completo.'; if (v.cel.length !== 10) m.cel = 'El número lleva 10 dígitos.'; if (menor && v.tutor.trim().split(/\s+/).length < 2) m.tutor = 'Escribe nombre y apellido.'; if (!v.eNombre.trim()) m.eNombre = '¿A quién llamamos en una emergencia?'; if (v.eCel.length !== 10) m.eCel = 'El número lleva 10 dígitos.'; else if (v.eCel === v.cel) m.eCel = 'Usa un número distinto al tuyo.'; if (v.lesion && !v.salud.trim()) m.salud = 'Cuéntanos cuál.'; setMal(m); if (Object.keys(m).length) setFalta('Revisa los datos marcados.'); else if (v.lesion === null) setFalta('Falta decir si hay alguna lesión o indicación médica.'); else sigue(); };
    return (
      <Marco {...marco} titulo={personal ? 'Datos del cliente' : plan.kids ? 'Datos de tu hija o hijo' : 'Tus datos'} sub={`Los usamos para ${personal || plan.kids ? 'su' : 'tu'} carta responsiva y para saber a quién llamar en una emergencia.`} atras={regresa} seguir={{ t: vuelve ? 'Guardar' : 'Continuar', hacer: revisa }}>
        <div className="pa-campos"><Campo t="Nombre completo" value={v.nombre} onChange={escribe('nombre')} mal={mal.nombre} /><Campo t="Fecha de nacimiento" de="date" value={v.nacimiento} max={hoyK()} onChange={escribe('nacimiento')} mal={mal.nacimiento} />{menor && <div className="todo"><Campo t="Nombre de su mamá, papá o tutor" value={v.tutor} onChange={escribe('tutor')} mal={mal.tutor} ayuda="Es menor de edad: esta persona firma la carta responsiva." /></div>}<Campo t="Correo" de="email" inputMode="email" value={v.correo} onChange={escribe('correo')} mal={mal.correo} /><Campo t="WhatsApp" inputMode="tel" value={v.cel} onChange={escribe('cel')} mal={mal.cel} /></div>
        <h3>En caso de emergencia, ¿a quién llamamos?</h3><div className="pa-campos"><Campo t="Nombre" value={v.eNombre} onChange={escribe('eNombre')} mal={mal.eNombre} /><Campo t="Teléfono" inputMode="tel" value={v.eCel} onChange={escribe('eCel')} mal={mal.eCel} /></div><Ops suelta titulo="" l={PARENTESCOS.map((p) => [p, p])} v={v.eQue} pon={(eQue) => pon({ eQue })} />
        <Ops titulo="¿Hay alguna lesión, padecimiento o indicación médica que el coach deba saber?" fila l={[[false, 'No, ninguna'], [true, 'Sí']]} v={v.lesion} pon={(lesion) => pon({ lesion })} />{v.lesion && <div className="pa-campos una"><Campo t="¿Cuál?" mal={mal.salud}><textarea value={v.salud} onChange={escribe('salud')} /></Campo></div>}
        <Ejemplo hacer={() => { setV({ ...v, nombre: v.nombre || (plan.kids ? 'Emma Ríos' : 'Mariana Ríos'), nacimiento: plan.kids ? `${Number(hoyK().slice(0, 4)) - 8}-03-14` : '1994-06-12', tutor: plan.kids ? 'Mariana Ríos' : '', correo: v.correo || 'mariana@ejemplo.mx', cel: v.cel || '2220000150', eNombre: 'Andrés Ríos', eCel: '2220000250', eQue: 'Hermana o hermano', lesion: false, salud: '' }); setMal({}); setFalta(''); }} />
      </Marco>
    );
  }
  if (paso === 'carta') return (
    <Marco {...marco} titulo="Carta responsiva" sub={menor ? `La firma ${v.tutor}, responsable de ${v.nombre}.` : personal ? 'Pide al cliente que la lea y la firme en esta pantalla.' : 'Léela completa y firma al final. Después la valida el gimnasio.'} atras={regresa} seguir={{ t: vuelve ? 'Guardar' : v.despues ? 'Continuar sin firmar' : 'Firmar y continuar', hacer: () => { if (v.despues) { sigue(); return; } if (!v.lei) setFalta('Marca que leíste la carta.'); else if (!v.firma) setFalta('Falta la firma.'); else sigue(); } }}>
      <div className="pa-hoja" tabIndex={0} aria-label="Texto de la carta"><Papel doc={{ ...papel, renglones: papel.renglones.filter((r) => !r.firma) }} /></div>
      {!v.despues && <><label className="pa-acepto"><input type="checkbox" checked={v.lei} onChange={(e) => pon({ lei: e.target.checked })} /><span>Leí la carta responsiva y estoy de acuerdo.</span></label><Firma valor={v.firma} nombre={quien} alCambiar={(firma) => pon({ firma })} /></>}
      {personal && <label className="pa-acepto"><input type="checkbox" checked={v.despues} onChange={(e) => pon({ despues: e.target.checked, firma: null })} /><span>La firmará después, desde su app. Su pase no abre hasta que la firme y se valide.</span></label>}
    </Marco>
  );
  if (paso === 'coach') return (
    <Marco {...marco} titulo={plan.personal ? (personal ? 'Asigna su coach' : 'Elige tu coach') : personal ? 'Su coach de referencia' : 'Tu coach de referencia'} sub={plan.personal ? (personal ? 'Es quien hace su evaluación, diseña su programa y lo entrena. Toca a cada coach para ver su perfil.' : 'Es quien hace tu evaluación, diseña tu programa y te entrena. Toca a cada coach para ver su perfil.') : personal ? 'Resuelve sus dudas y da seguimiento a sus avances. Puede entrar a clase con cualquier coach.' : 'Resuelve tus dudas y da seguimiento a tus avances. Puedes entrar a clase con cualquier coach.'} atras={regresa} seguir={{ t: vuelve ? 'Guardar' : 'Continuar', hacer: () => (v.coach === null ? setFalta('Elige un coach o deja que el gimnasio lo asigne.') : sigue()) }}>
      <ul className="pa-lista coaches">{coaches.map((c) => { const f = perfilDe(s, c.id); return <li key={c.id} className={c.id === v.coach ? 'va' : ''}><button type="button" aria-pressed={c.id === v.coach} onClick={() => { pon({ coach: c.id }); setAbre(c.id); }}>{f.foto ? <img src={f.foto} alt="" /> : <i>{c.nombre[0]}</i>}<b>{c.nombre}</b><span>{enFrase(f.especialidades.slice(0, 3))}</span>{c.id === v.coach && <Check size={22} strokeWidth={3} />}</button>{abre === c.id && <div className="pa-coach"><p>{f.descripcion}</p><p>{f.anios} años de experiencia. {f.certificaciones.join(', ')}.</p></div>}</li>; })}
        <li className={v.coach === '' ? 'va' : ''}><button type="button" aria-pressed={v.coach === ''} onClick={() => pon({ coach: '' })}><i><Users size={22} /></i><b>{personal ? 'Asignarlo después' : 'Que el gimnasio lo asigne'}</b><span>{personal ? 'Queda pendiente en Dirección' : 'Dirección elige según tu horario y tu objetivo'}</span>{v.coach === '' && <Check size={22} strokeWidth={3} />}</button></li></ul>
    </Marco>
  );
  if (paso === 'pago') return (
    <Marco {...marco} titulo={personal ? 'Cobro' : 'Pago'} sub={`${v.plan} en ${lugarDe(v.de)}.`} atras={regresa} nota={null}>
      <dl className="pa-cuenta">{cuenta$.lineas.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{pesos(b)}</dd></div>)}{cuenta$.menos > 0 && <div className="menos"><dt>Descuento {cupon}</dt><dd>-{pesos(cuenta$.menos)}</dd></div>}<div className="total"><dt>Total de hoy</dt><dd>{pesos(cuenta$.total)}</dd></div></dl>
      <Codigo valor={v.codigo} de={v.de} para={['inscripcion', 'plan']} alPoner={(codigo) => pon({ codigo })} />
      {personal ? <div className="pa-pago"><Ops titulo="¿Cómo paga?" l={FORMAS.map((f) => [f, f])} v={null} pon={(f) => { setPago(f); va('revisa'); }} /><p className="pa-nota">Al tocar la forma de pago se registra el cobro y pasas a revisar los datos.</p></div> : <Pago total={cuenta$.total} de={v.de} alPagar={(f) => { setPago(f); va('revisa'); }} despues={`Cada mes se renueva por ${pesos(cuenta$.mes)}. Puedes pausar o cancelar desde la app.`} />}
    </Marco>
  );
  if (paso === 'revisa') return (
    <Marco {...marco} titulo="Revisa antes de confirmar" sub={pago === 'En recepción' ? 'Todavía no pagas. Confirma que todo esté correcto.' : `${personal ? 'El pago ya quedó registrado' : 'Tu pago ya pasó'}. Solo falta confirmar que los datos estén correctos.`} seguir={{ t: 'Confirmar inscripción', hacer: () => { const id = confirma({ ...v, nombre: v.nombre.trim(), cupon, forma: pago, emergencia, salud: v.lesion ? v.salud.trim() : '', tutor: menor ? v.tutor.trim() : '', origen, cuenta: v.cuenta || yo?.id, coach: v.coach || '' }); setHecho(id); va('listo'); } }}>
      {ver}<div className="pa-revisa">
        <section><header><h3>Plan</h3></header><p>{v.plan}, {pesos(cuenta$.mes)} al mes. {lugarDe(v.de)}.<br />Empieza hoy, {dice(hoyK()).toLowerCase()}. El siguiente pago es el {dice(masMes(hoyK())).toLowerCase()}.</p></section>
        <section><header><h3>Datos</h3><button type="button" onClick={() => edita('datos')}>Corregir</button></header><p>{v.nombre}. Nació el {dice(v.nacimiento).replace(/^\S+ /, '')} de {v.nacimiento.slice(0, 4)}.{menor && <><br />Responsable: {v.tutor}.</>}<br />{v.correo}<br />{v.cel}</p></section>
        <section><header><h3>Emergencia y salud</h3><button type="button" onClick={() => edita('datos')}>Corregir</button></header><p>Llamar a {v.eNombre}, {v.eCel}.{v.eQue ? ` Parentesco: ${v.eQue.toLowerCase()}.` : ''}<br />{v.lesion ? v.salud : 'Sin lesiones ni indicaciones médicas.'}</p></section>
        <section><header><h3>Carta responsiva</h3><button type="button" onClick={() => (v.firma ? setVe(papel) : edita('carta'))}>{v.firma ? 'Ver' : 'Firmar ahora'}</button></header><p>{v.firma ? `Firmada por ${quien}. Falta que el gimnasio la valide.` : 'Se firma después, desde la app.'}</p></section>
        <section><header><h3>Coach</h3><button type="button" onClick={() => edita('coach')}>Cambiar</button></header><p>{coach ? coach.nombre : 'Lo asigna el gimnasio.'}</p></section>
        <section><header><h3>Pago</h3></header><p>{pago === 'En recepción' ? `Pagas ${pesos(cuenta$.total)} al llegar a recepción.` : `${pesos(cuenta$.total)} ${{ Efectivo: 'en efectivo', Transferencia: 'por transferencia', Tarjeta: 'con tarjeta' }[pago] || `con ${pago}`}.`}</p></section></div>
    </Marco>
  );
  const sol = s.solicitudes.find((x) => x.socio === hecho); const primero = v.nombre.trim().split(' ')[0]; const pagado = sol.pago.pagado; const recibo = docRecibo({ folio: sol.folio, nombre: sol.nombre, de: sol.de, k: sol.k, hora: sol.hora, lineas: [...sol.pago.lineas, ...(sol.pago.menos ? [[`Descuento ${sol.pago.cupon}`, -sol.pago.menos]] : [])], total: sol.pago.total, forma: pago, correo: sol.correo });
  return (
    <Marco {...marco} titulo={personal ? `${primero} ya está en el sistema` : `Te damos la bienvenida, ${primero}`} sub={sol.estado === 'validada' ? 'La carta quedó validada. El pase ya abre la entrada.' : sol.estado === 'falta' ? 'Falta la firma de la carta responsiva. En cuanto firme y se valide, su pase abre la entrada.' : personal ? 'Falta validar la carta responsiva. Puedes hacerlo ahora mismo.' : 'Tu inscripción está registrada. El gimnasio revisa tu carta responsiva y te avisa en la app; en ese momento tu pase abre la entrada.'} seguir={{ t: origen === 'sitio' ? 'Abrir mi app' : personal ? 'Ver su ficha' : 'Entrar a mi app', hacer: () => alListo(hecho, v.de) }}>
      {ver}<div className="pa-listo"><div className="pa-pase"><span className="pa-qr"><QRCodeSVG value={`SANTUARIO:${hecho}`} size={200} bgColor="#fff" fgColor="#0d0d0e" /></span><div><b>{sol.nombre}</b><p>{sol.plan}<br />{lugarDe(sol.de)}</p><p>{!pagado ? `Por pagar: ${pesos(sol.pago.total)}` : sol.estado === 'validada' ? 'Pase activo' : sol.estado === 'falta' ? 'Falta firmar la carta' : 'Carta en revisión'}</p></div></div>
        <div className="pa-botones">{personal && sol.estado === 'revision' && <button type="button" className="pa-boton" onClick={() => valida(sol.id, origen === 'recepcion' ? 'Recepción' : 'Dirección')}><ShieldCheck size={18} />Validar la carta</button>}<button type="button" className="pa-boton claro" onClick={() => setVe(docCarta({ ...sol, k: sol.k }))}><FileText size={18} /><em>Carta en PDF</em></button>{pagado && <button type="button" className="pa-boton claro" onClick={() => setVe(recibo)}><Receipt size={18} /><em>Comprobante de pago</em></button>}</div>
        <details className="pa-ve"><summary>Ver el correo de confirmación</summary><Correo de={sol.de} para={sol.correo} asunto={`Te damos la bienvenida a ${lugarDe(sol.de)}`}><p>Hola, {primero}:</p><p>Tu inscripción quedó registrada con el folio {sol.folio}.</p><dl className="pa-cuenta"><div><dt>Plan</dt><dd>{sol.plan}</dd></div><div><dt>{pagado ? 'Pagaste' : 'Por pagar en recepción'}</dt><dd>{pesos(sol.pago.total)}</dd></div><div><dt>Siguiente pago</dt><dd>{dice(masMes(sol.k))}</dd></div><div><dt>Coach</dt><dd>{coach?.nombre || 'Por asignar'}</dd></div></dl><p>{sol.estado === 'validada' ? 'Tu carta responsiva está validada y tu pase ya abre la entrada.' : 'Estamos revisando tu carta responsiva. Te avisamos en cuanto quede validada.'}</p><p>Adjuntamos tu carta y tu comprobante en PDF. {SUCURSALES[sol.de].direccion}.</p></Correo></details></div>
    </Marco>
  );
}

/** En una ventana, para el sitio. Se abre con `pideInscripcion({ de, plan, coach, codigo })`. */
export function VentanaInscripcion({ alApp }) {
  const caja = useRef(null); const [va, setVa] = useState(null);
  useEffect(() => { const abre = (e) => { setVa({ ...(e.detail || {}), n: Date.now() }); caja.current.showModal(); }; window.addEventListener('sn-inscribe', abre); return () => window.removeEventListener('sn-inscribe', abre); }, []);
  const cierra = () => caja.current.close();
  return <dialog ref={caja} className={`pa-ventana ${va?.de === 'santuario' ? 's' : 'e'}`} aria-label="Inscripción" onClose={() => setVa(null)}>{va && <Inscripcion key={va.n} arranca={{ ...va, de: va.de || 'elite' }} fijo={!!va.de && va.fija} origen="sitio" alCerrar={cierra} alListo={(id, de) => { cierra(); alApp(id, de); }} />}</dialog>;
}
