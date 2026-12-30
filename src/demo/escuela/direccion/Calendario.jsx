import { useState } from 'react';
import { Printer } from 'lucide-react';
import { ESCUELA, EVENTOS, HOY_K, deClave, fechaCorta, proximos } from '../datos';
import { CICLO, cuadros, nombreDelMes } from '../calendario/fechas';
import { Logo } from '../marca';
import Imprenta from '../imprenta';
import './papeles.css';

function Mes({ i }) {
  const { hueco, dias } = cuadros(i);
  return (
    <section className="cc-cal-mes"><h3>{nombreDelMes(i)}</h3>
      <div>{['l', 'm', 'm', 'j', 'v', 's', 'd'].map((d, j) => <b key={j}>{d}</b>)}{Array.from({ length: hueco }, (_, j) => <span key={`h${j}`} />)}
        {dias.map((x) => <span key={x.k} className={`${x.tipo} ${x.k === HOY_K ? 'hoy' : ''}`} title={x.que.map((y) => y.t).join('. ') || undefined}>{x.d}</span>)}</div>
    </section>
  );
}
const Ciclo = () => <div className="cc-cal-meses">{CICLO.map((m, i) => <Mes key={m.join()} i={i} />)}</div>;
const Claves = () => <p className="cc-cal-claves"><i className="libre" />sin clases<i className="colegio" />fiestas<i className="junta" />juntas<i className="visita" />puertas abiertas y preinscripciones<i className="sep" />inicio y fin</p>;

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
