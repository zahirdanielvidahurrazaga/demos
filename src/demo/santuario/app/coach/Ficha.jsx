import { useState } from 'react';
import { Check, FileText, MessageCircle } from 'lucide-react';
import { dice, hoyK } from '../dia';
import { historialDe } from '../historial';
import { METRICAS, altoDe, completa, diaDe } from '../medidas';
import { comoVa } from '../membresia';
import { ESTADO_CARTA, edad, fichaDe } from '../registro';
import { docCarta } from '../../papeles/docs';
import { VerPapel } from '../../papeles/Papel';

// LA FICHA DE SU CLIENTE, vista por el coach: los primeros pasos de alguien nuevo, lo que hay que saber antes de entrenar, su asistencia con fechas y lo que marca la báscula. No trae montos: eso es de Dirección.
const Paso = ({ n, ya, t, d, children }) => <li className={ya ? 'ya' : ''}><i>{ya ? <Check size={17} strokeWidth={3} /> : n}</i><div><b>{t}</b><p>{d}</p>{!ya && children}</div></li>;
export default function Ficha({ s, c, alVer }) {
  const [papel, setPapel] = useState(null); const q = { ...c, de: 'elite' }; const f = fichaDe(s, q); const h = historialDe(s, q); const m = [...(s.medidas[c.id] || [])].reverse(); const alto = altoDe(s, c.id) || 170; const uno = c.nombre.split(' ')[0]; const [ct, tono] = ESTADO_CARTA[f.carta.estado]; const va = comoVa(s, c.id); const evaluo = !!s.evalua[c.id]?.length; const programa = Object.keys(s.semanas[c.id] || {}).length > 0; const escribio = (s.mensajes[c.id] || []).filter((x) => x.de === 'coach').length > 1;
  return (
    <div className="co-ficha">{papel && <VerPapel doc={papel} alCerrar={() => setPapel(null)} />}
      {c.nuevo && !(evaluo && programa) && <section className="co-caja co-pasos"><header><div><h3>Primeros pasos con {uno}</h3><p>Se inscribió el {dice(f.desde).toLowerCase()} y eres su coach.</p></div></header><ol>
        <Paso n={1} ya={evaluo} t="Haz su evaluación de fuerza" d="Cinco pruebas para saber de dónde parte."><button type="button" className="co-boton" onClick={() => alVer('avances')}>Empezar evaluación</button></Paso>
        <Paso n={2} ya={programa} t="Diseña su programa" d="Elige una plantilla y ajústala, o agrega ejercicio por ejercicio. Le llega a su app al momento."><button type="button" className="co-boton claro" onClick={() => alVer('semana')}>Ir a su programa</button></Paso>
        <Paso n={3} ya={escribio} t="Envíale un mensaje de bienvenida" d="Acuerden el día de su primera sesión."><button type="button" className="co-boton claro" onClick={() => alVer('mensajes')}><MessageCircle size={17} />Escribirle</button></Paso></ol></section>}
      <section className="co-caja"><header><div><h3>Antes de entrenar</h3></div></header><dl className="co-datos"><div className={f.salud ? 'ojo' : ''}><dt>Lesión o indicación médica</dt><dd>{f.salud || 'Ninguna registrada'}</dd></div><div><dt>Edad</dt><dd>{edad(f.nacimiento) ?? 'Sin dato'} años</dd></div><div><dt>En una emergencia</dt><dd>{f.emergencia.nombre}{f.emergencia.que ? `, ${f.emergencia.que.toLowerCase()}` : ''}<br />{f.emergencia.cel}</dd></div><div><dt>Carta responsiva</dt><dd className={tono}>{ct}{f.carta.firma && <button type="button" onClick={() => setPapel(docCarta({ nombre: c.nombre, de: 'elite', plan: s.membresias[c.id].plan, nacimiento: f.nacimiento, tutor: f.carta.tutor, emergencia: f.emergencia, salud: f.salud, firma: f.carta.firma, k: f.carta.k || f.desde, valido: f.carta.valido }))}><FileText size={15} />Ver</button>}</dd></div><div><dt>Plan</dt><dd>{s.membresias[c.id].plan}<br /><span className={va.tono}>{va.tono === 'mal' ? 'Tiene un pago pendiente' : 'Membresía activa'}</span></dd></div></dl></section>
      <section className="co-caja"><header><div><h3>Asistencia</h3><p>{h.lista.length ? `${h.semana} esta semana, ${h.mes} este mes.` : 'Todavía no tiene entradas.'}</p></div></header><ul className="co-entradas">{h.lista.slice(0, 8).map((x) => <li key={x.k}><b>{x.k === hoyK() ? 'Hoy' : dice(x.k)}</b><span>{x.que === 'Hoy' ? 'Sesión de hoy' : x.que}</span><em>{x.entra}{x.sale ? ` a ${x.sale}` : ''}</em></li>)}</ul></section>
      <section className="co-caja ancho"><header><div><h3>Báscula</h3><p>{m.length ? `Última medición: ${dice(diaDe(m[0])).toLowerCase()}.` : `${uno} todavía no se pesa. Lo hace en recepción y llega aquí solo.`}</p></div></header>{m.length > 0 && <div className="co-tabla"><table><thead><tr><th>Fecha</th><th>Peso</th>{METRICAS.slice(0, 6).map(([k, n]) => <th key={k}>{n}</th>)}</tr></thead><tbody>{m.map((x, i) => { const z = completa(x, alto); return <tr key={i}><td>{dice(diaDe(x), 'corto')}</td><td>{x.peso} kg</td>{METRICAS.slice(0, 6).map(([k, , u]) => <td key={k}>{z[k]}{u === '%' ? '%' : u ? ` ${u}` : ''}</td>)}</tr>; })}</tbody></table></div>}</section></div>
  );
}
