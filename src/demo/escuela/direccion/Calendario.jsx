import { useState } from 'react';
import { Printer } from 'lucide-react';
import { ESCUELA, EVENTOS, HOY_K, clave, deClave, fechaCorta, hayClases, proximos } from '../datos';
import { Logo } from '../marca';
import Imprenta from '../imprenta';
import './papeles.css';

const MESES = [[2026, 8], [2026, 9], [2026, 10], [2026, 11], [2026, 12], [2027, 1], [2027, 2], [2027, 3], [2027, 4], [2027, 5], [2027, 6], [2027, 7]];
const eventoDe = (k) => EVENTOS.find((x) => x.f === k || (x.a && k >= x.f && k <= x.a));

function Mes({ m: [a, m] }) {
  const n = new Date(a, m, 0).getDate(); const hueco = (new Date(a, m - 1, 1).getDay() + 6) % 7;
  return (
    <section className="cc-cal-mes"><h3>{new Date(a, m - 1, 1).toLocaleDateString('es-MX', { month: 'long' })}</h3>
      <div>{['l', 'm', 'm', 'j', 'v', 's', 'd'].map((d, i) => <b key={i}>{d}</b>)}{Array.from({ length: hueco }, (_, i) => <span key={`h${i}`} />)}
        {Array.from({ length: n }, (_, i) => { const f = new Date(a, m - 1, i + 1); const k = clave(f); const ev = eventoDe(k); const fuera = k < '2026-08-31' || k > '2027-07-09'; const t = fuera ? 'nada' : ev && ev.tipo !== 'libre' ? ev.tipo : hayClases(f) ? '' : [0, 6].includes(f.getDay()) ? 'fin' : 'libre'; return <span key={k} className={`${t} ${k === HOY_K ? 'hoy' : ''}`} title={!fuera && ev ? ev.t : undefined}>{i + 1}</span>; })}</div>
    </section>
  );
}
const Ciclo = () => <div className="cc-cal-meses">{MESES.map((m) => <Mes key={m.join()} m={m} />)}</div>;
const Claves = () => <p className="cc-cal-claves"><i className="libre" />sin clases<i className="colegio" />de la escuela<i className="visita" />puertas abiertas<i className="sep" />inicio y fin</p>;

export default function Calendario() {
  const [papel, setPapel] = useState(false);
  return (
    <div className="cc-cal">
      <header className="cc-p-cab"><h1>Ciclo {ESCUELA.ciclo}</h1><button type="button" className="cc-boton claro" onClick={() => setPapel(true)} disabled={papel}><Printer size={18} /> Imprimir para el refri</button></header>
      <div className="cc-cal-dos"><div className="cc-caja"><Ciclo /><Claves /></div>
        <section><h2>Lo que viene</h2><ul className="cc-cal-lista">{proximos(9).map((x) => <li key={x.f + x.t} className={x.tipo}><b>{fechaCorta(deClave(x.f))}{x.a ? ` al ${fechaCorta(deClave(x.a))}` : ''}</b><span>{x.t}</span></li>)}</ul></section></div>
      {papel && <Imprenta pagina="letter landscape" alTerminar={() => setPapel(false)}><div className="cc-hojacarta cc-cal-papel"><header><Logo size={27} abajo /><h1>Ciclo {ESCUELA.ciclo}</h1></header><Ciclo /><div className="cc-cal-pie"><Claves /><ul>{EVENTOS.map((x) => <li key={x.f + x.t}><b>{fechaCorta(deClave(x.f))}{x.a ? ` al ${fechaCorta(deClave(x.a))}` : ''}</b> {x.t}</li>)}</ul></div></div></Imprenta>}
    </div>
  );
}
