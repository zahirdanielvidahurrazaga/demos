import { useMemo, useState } from 'react';
import { MessageCircle, Printer, Search } from 'lucide-react';
import { COLEGIATURA, HOY, MESES, MES_ACTUAL, adeudo, adulto, alumnosDe, claveMes, completo, cuotaDe, grado, juntos, nombreMes, pagar, pagoDe, peso, plural } from '../datos';
import { decir, whats } from '../util';
import { Opciones, Ventana } from '../comun';
import { Retrato } from '../marca';
import Imprenta from '../imprenta';
import Recibo from './Recibo';

const llano = (t) => t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const recuerda = (e, a, debe) => { const t = adulto(e, a.tutor); return whats(t.tel, `Hola ${t.nombre.split(' ')[0]}, te escribimos de la escuela Cri Cri. Está pendiente la colegiatura de ${debe.map((x) => nombreMes(x.mes, true).toLowerCase()).join(' y ')} de ${a.nombre}: ${peso(debe.reduce((s, x) => s + x.monto, 0))}. Puedes pagarla desde la app o aquí en la escuela.`); };

function Cobrar({ e, a, alCerrar }) {
  const [debe] = useState(() => adeudo(e, a)); const [meses, setMeses] = useState(() => debe.map((x) => claveMes(x.mes))); const [forma, setForma] = useState('Efectivo'); const [con, setCon] = useState(''); const [hecho, setHecho] = useState(false); const [papel, setPapel] = useState(false);
  const van = debe.filter((x) => meses.includes(claveMes(x.mes))); const total = van.reduce((s, x) => s + x.monto, 0); const cambio = Number(con || 0) - total; const t = adulto(e, a.tutor);
  if (hecho) return (
    <Ventana titulo="Pagado" sub={`${completo(a)}, ${juntos(van.map((x) => nombreMes(x.mes, true).toLowerCase()))}.`} alCerrar={alCerrar} ancho={460}>
      <p className="cc-co-total">{peso(total)}</p>
      <div className="cc-pila"><button type="button" data-foco className="cc-boton" onClick={() => setPapel(true)} disabled={papel}><Printer size={19} /> Imprimir recibo</button><a className="cc-boton claro" href={whats(t.tel, `Hola ${t.nombre.split(' ')[0]}, recibimos ${peso(total)} de la colegiatura de ${a.nombre} (${juntos(van.map((x) => nombreMes(x.mes, true).toLowerCase()))}). Gracias.`)} target="_blank" rel="noreferrer"><MessageCircle size={18} /> Mandarlo por WhatsApp</a></div>
      {papel && <Imprenta alTerminar={() => setPapel(false)}><Recibo a={a} meses={van.map((x) => x.mes)} monto={van[0].monto} forma={forma} /></Imprenta>}
    </Ventana>
  );
  return (
    <Ventana titulo={`Cobrar a ${a.nombre}`} sub={`${completo(a)}, ${grado(a.grado).nombre}. Paga ${t.nombre}.`} alCerrar={alCerrar} ancho={500}>
      <div className="cc-pila">
        <ul className="cc-co-meses">{debe.map((x) => { const k = claveMes(x.mes); return <li key={k}><label><input type="checkbox" checked={meses.includes(k)} onChange={() => setMeses((m) => (m.includes(k) ? m.filter((y) => y !== k) : [...m, k]))} /><b>{nombreMes(x.mes, true)}</b>{x.vencido && <em>vencida</em>}<span>{peso(x.monto)}</span></label></li>; })}</ul>
        <Opciones nombre="Forma de pago" valor={forma} alCambiar={setForma} opciones={['Efectivo', 'Tarjeta', 'Transferencia'].map((x) => ({ id: x, nombre: x }))} />
        {forma === 'Efectivo' && <div className="cc-dos"><label className="cc-campo">Recibes<input inputMode="numeric" value={con} onChange={(ev) => setCon(ev.target.value.replace(/\D/g, ''))} placeholder={String(total)} /></label><p className="cc-co-cambio">Cambio<b>{cambio > 0 ? peso(cambio) : '$0'}</b></p></div>}
        <button type="button" className="cc-boton" disabled={!van.length || (forma === 'Efectivo' && con !== '' && cambio < 0)} onClick={() => { van.forEach((x) => pagar(a.id, x.mes, forma)); setHecho(true); }}>Cobrar {peso(total)}</button>
      </div>
    </Ventana>
  );
}

const ULTIMOS = MESES.slice(-5);   // la tabla enseña cinco meses; lo anterior está en la ficha de cada quien
export default function Colegiaturas({ e, alAbrir }) {
  const [ve, setVe] = useState('deben'); const [q, setQ] = useState(''); const [cobra, setCobra] = useState(null);
  const { filas, cobrado, total, vencidas, porPagar } = useMemo(() => {
    const l = alumnosDe(e).map((a) => ({ a, debe: adeudo(e, a), cuota: cuotaDe(e, a), pago: pagoDe(e, a, MES_ACTUAL) }));
    return { filas: l, cobrado: l.reduce((s, x) => s + (x.pago ? x.cuota : 0), 0), total: l.reduce((s, x) => s + x.cuota, 0), vencidas: l.filter((x) => x.debe.some((y) => y.vencido)), porPagar: l.filter((x) => !x.pago) };
  }, [e]);
  const t = llano(q.trim()); const lista = filas.filter((x) => (ve === 'vencidas' ? x.debe.some((y) => y.vencido) : ve === 'deben' ? x.debe.length : ve === 'corriente' ? !x.debe.length : true) && (!t || llano(completo(x.a)).includes(t))).sort((x, y) => y.debe.length - x.debe.length);
  const mes = nombreMes(MES_ACTUAL, true).toLowerCase();
  return (
    <div className="cc-co">
      <header className="cc-co-cab">
        <h1><small>Cobrado de {mes}</small>{peso(cobrado)}</h1>
        <div className="cc-co-barra" role="img" aria-label={`${Math.round((cobrado / total) * 100)} por ciento del mes`}><i style={{ '--v': cobrado / total }} /></div>
        <p><b>{peso(total - cobrado)}</b> por cobrar de {plural(porPagar.length, 'alumno', 'alumnos')}. {HOY.getDate() > 10 ? 'Se venció el día 10.' : 'Se vence el día 10.'}</p>
      </header>
      <div className="cc-al-filtros"><label className="cc-busca"><Search size={19} /><input value={q} onChange={(ev) => setQ(ev.target.value)} placeholder="Buscar alumno" aria-label="Buscar alumno" /></label>
        <Opciones nombre="Ver" valor={ve} alCambiar={setVe} opciones={[{ id: 'vencidas', nombre: 'Vencidas', n: vencidas.length }, { id: 'deben', nombre: 'Por cobrar', n: filas.filter((x) => x.debe.length).length }, { id: 'corriente', nombre: 'Al corriente', n: filas.filter((x) => !x.debe.length).length }]} /></div>
      <ul className="cc-co-lista cc-caja">
        <li className="cc-co-mesesh" aria-hidden="true"><span /><span className="cc-co-hojas">{ULTIMOS.map((m) => <b key={claveMes(m)}>{nombreMes(m)}</b>)}</span><span /></li>
        {lista.map(({ a, debe, cuota }) => { const g = grado(a.grado); const v = debe.some((x) => x.vencido); return (
          <li key={a.id} className={v ? 'vencida' : ''}>
            <button type="button" className="cc-co-quien" onClick={() => alAbrir(a.id)}><span className="cc-al-cara" style={{ background: g.claro }}><Retrato a={a} chico alt="" /></span><span><b>{completo(a)}</b><small>{g.nombre}, {peso(cuota)}{cuota < COLEGIATURA[g.nivel] ? ' con descuento de hermanos' : ''}</small></span></button>
            <span className="cc-co-hojas">{ULTIMOS.map((m) => { const p = pagoDe(e, a, m); return <i key={claveMes(m)} className={p ? 'si' : m === MES_ACTUAL ? 'falta' : 'mal'} title={`${nombreMes(m, true)}: ${p ? `pagado, ${p.forma.toLowerCase()}` : m === MES_ACTUAL ? 'por pagar' : 'vencido'}`} />; })}</span>
            <span className="cc-co-acc">{debe.length ? <><a className="cc-enlace" href={recuerda(e, a, debe)} target="_blank" rel="noreferrer">Recordar</a><button type="button" className={`cc-boton chico ${v ? 'mal' : ''}`} onClick={() => setCobra(a)}>Cobrar {peso(debe.reduce((s, x) => s + x.monto, 0))}</button></> : <small>Al corriente</small>}</span>
          </li>
        ); })}
        {lista.length === 0 && <li className="cc-vacio">Nadie en esta lista.</li>}
      </ul>
      {ve !== 'corriente' && lista.length > 1 && <button type="button" className="cc-boton claro cc-co-todos" onClick={() => decir(`Recordatorio enviado por la app a ${plural(lista.length, 'familia', 'familias')}.`)}>Recordarles a todos por la app</button>}
      {cobra && <Cobrar e={e} a={cobra} alCerrar={() => setCobra(null)} />}
    </div>
  );
}
