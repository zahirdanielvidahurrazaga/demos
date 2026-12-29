import { useState } from 'react';
import { DIAS, SUCURSALES, hora, pesos } from '../sucursales';
import { useAhora } from '../sitio/piezas';
import { CLIENTES, COACHES, NUMEROS, SOCIOS } from './datos';
import { useSeguimiento } from './almacen';
import { pulso, sesion } from './cuentas';

// DIRECCIÓN. Las tres sucursales juntas o una sola: gente activa, lo que entró, a qué hora llegan y cómo va cada coach. Los números son de ejemplo.
const TRES = ['santuario', 'elite', 'cancun']; const nom = (k) => (k === 'cancun' ? 'Cancún' : SUCURSALES[k].nombre);
const suma = (l, c) => l.reduce((n, k) => n + NUMEROS[k][c], 0); const por = (a, b) => Math.round((a / b - 1) * 100);

export default function Direccion({ alCoach }) {
  const s = useSeguimiento(); const { dia } = useAhora(); const [de, setDe] = useState('todas'); const ks = de === 'todas' ? TRES : [de]; const entra = suma(ks, 'entra'); const activos = suma(ks, 'activos'); const mas = Math.max(...TRES.map((k) => NUMEROS[k].entra));
  const horas = de === 'todas' ? NUMEROS.santuario.horas : NUMEROS[de].horas; const cual = de === 'todas' ? 'santuario' : de; const tope = Math.max(...horas.map((h) => h[1])); const llena = horas.find((h) => h[1] === tope); const vacia = horas.reduce((a, b) => (b[1] < a[1] ? b : a));
  const coaches = COACHES.map((c) => { const suyos = CLIENTES.filter((q) => q.coach === c.id); let van = 0; let total = 0; suyos.forEach((q) => Object.keys(s.semanas[q.id]).filter((k) => Number(k) < dia).forEach((k) => { const x = sesion(s, q.id, k); van += x.van; total += x.total; })); return { ...c, n: suyos.length, hecho: total ? Math.round((van / total) * 100) : null, falta: suyos.filter((q) => pulso(s, q, dia).orden < 4 && pulso(s, q, dia).orden > 0).length }; }).filter((c) => c.n);
  const pendientes = [...SOCIOS.filter((q) => q.debe && !s.pagos[q.id]).map((q) => ({ id: q.id, de: q.de, t: q.nombre, d: `Su pago venció hace ${q.debe} días` })), ...CLIENTES.filter((c) => pulso(s, c, dia).orden === 2).map((c) => ({ id: c.id, de: 'elite', t: c.nombre, d: 'No ha venido esta semana', ir: true })), ...SOCIOS.filter((q) => q.vence > 0 && q.vence <= 6).map((q) => ({ id: `v${q.id}`, de: q.de, t: q.nombre, d: `Se le acaba el plan en ${q.vence} días` }))].filter((x) => de === 'todas' || x.de === de);
  return (
    <div className="sd">
      <nav aria-label="Sucursal">{[['todas', 'Las tres'], ...TRES.map((k) => [k, nom(k)])].map(([k, n]) => <button key={k} type="button" aria-pressed={de === k} onClick={() => setDe(k)}>{n}</button>)}</nav>
      <section className="sd-alto"><div><p>Entró este mes</p><strong>{pesos(entra)}</strong><span>{por(entra, suma(ks, 'entraAntes'))}% más que el mes pasado</span></div><div><p>Gente activa</p><strong>{activos}</strong><span>{activos - suma(ks, 'antes')} más que el mes pasado</span></div><div><p>Nuevos y bajas</p><strong>{suma(ks, 'nuevos')}<small> y {suma(ks, 'bajas')}</small></strong><span>{Math.round(ks.reduce((n, k) => n + NUMEROS[k].regresa, 0) / ks.length)} de cada 100 renuevan</span></div></section>
      <section className="sd-suc"><h2>Por sucursal</h2>{TRES.map((k) => { const n = NUMEROS[k]; return <button key={k} type="button" className={de !== 'todas' && de !== k ? 'no' : ''} onClick={() => setDe(de === k ? 'todas' : k)}><b>{nom(k)}</b><i style={{ '--v': n.entra / mas }} /><span>{pesos(n.entra)}</span><em>{pesos(Math.round(n.entra / n.activos))} por persona</em></button>; })}</section>
      <section className="sd-horas"><h2>A qué hora llegan a {nom(cual)}</h2><div>{horas.map(([h, n]) => <i key={h} style={{ '--v': n / tope }} className={n === tope ? 'mas' : ''}><b>{n}</b><span>{hora(h, true)}</span></i>)}</div><p>A la de {hora(llena[0], true)} llegan {llena[1]} y a la de {hora(vacia[0], true)}, {vacia[1]}. {llena[1] >= 30 ? 'Conviene poner otro coach en la más llena.' : 'Caben todos en todas.'}</p></section>
      <section className="sd-coach"><h2>Coaches de Elite</h2>{coaches.map((c) => <button key={c.id} type="button" onClick={() => alCoach(c.id)}><b>{c.nombre}</b><span>{c.n} clientes</span><span>{c.hecho === null ? 'Empieza la semana' : `${c.hecho}% de la semana hecha`}</span><em>{c.falta ? `${c.falta} por atender` : 'Al día'}</em></button>)}</section>
      <section className="sd-pend"><h2>Por atender {DIAS[dia].toLowerCase() === 'domingo' ? 'el lunes' : 'hoy'}</h2><ul>{pendientes.map((x) => <li key={x.id}><b>{x.t}</b><span>{x.d}</span><em>{nom(x.de)}</em></li>)}{!pendientes.length && <li>Nada pendiente en esta sucursal.</li>}</ul></section>
    </div>
  );
}
