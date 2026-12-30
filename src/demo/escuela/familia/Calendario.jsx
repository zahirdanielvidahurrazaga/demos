import { useState } from 'react';
import { toque } from '../../alma/movil/gestos';
import { MES_HOY, manana } from '../calendario/fechas';
import Meses, { LoDelMes } from '../calendario/Meses';

// Arriba, lo que se pregunta cada noche. Abajo, el mes: se pasa con el dedo y se tocan los días de color.
export default function Calendario() {
  const [i, setI] = useState(MES_HOY); const [dia, setDia] = useState(''); const va = (j) => { if (j === i) return; toque(); setI(j); setDia(''); }; const [t, s] = manana();
  return (
    <section className="cc-fa-ciclo">
      <h1>{t}</h1><p>{s}</p>
      <div className="cc-fa-mes"><Meses i={i} alMes={va} dia={dia} alDia={(k) => { toque(); setDia(k); }} /></div>
      <div className="cc-fa-del"><h2>En este mes</h2>{i !== MES_HOY && <button type="button" className="cc-enlace" onClick={() => va(MES_HOY)}>Regresar a hoy</button>}</div>
      <LoDelMes i={i} dia={dia} />
    </section>
  );
}
