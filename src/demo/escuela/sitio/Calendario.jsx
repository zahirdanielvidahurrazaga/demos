import { useState } from 'react';
import { ESCUELA } from '../datos';
import { CICLO, MES_HOY, nombreDelMes } from '../calendario/fechas';
import Meses, { LoDelMes } from '../calendario/Meses';

// El ciclo completo, mes por mes. Las fechas salen de EVENTOS (datos.js), las mismas que ve la familia en su app.
export default function Calendario() {
  const [i, setI] = useState(MES_HOY); const [dia, setDia] = useState(''); const va = (j) => { setI(j); setDia(''); };
  return (
    <section id="calendario" className="cc-ke" data-piso="#E7DFFB #1B2559">
      <header><h2>Calendario</h2><p>Ciclo {ESCUELA.ciclo}: clases, vacaciones, juntas y fiestas.</p>
        <nav aria-label="Meses del ciclo">{CICLO.map((m, j) => <button key={m.join('-')} type="button" aria-current={i === j} onClick={() => va(j)}>{nombreDelMes(j, true)}</button>)}</nav></header>
      <div className="cc-ke-mes"><Meses i={i} alMes={va} dia={dia} alDia={setDia} /></div>
      <div className="cc-ke-lista"><LoDelMes i={i} dia={dia} /><p>Vacaciones y días sin clases, según el calendario oficial de la SEP. Las juntas y las fiestas son de ejemplo.</p></div>
    </section>
  );
}
