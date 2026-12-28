import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { toLocalDateStr } from '../../lib/dates';
import { ListaDia, TiraDias } from './Horario';
import { ilimitado } from './datos';
import { RITMOS } from './sitio/marcaRitmos';
import { INTENSIDAD } from './sitio/marcaTextos';
import { Onda } from './sitio/marcaPiezas';

// Pestaña Clases: dos semanas para reservar, con el mismo filtro por intensidad que el sitio.
export default function Clases({ alAbrirClase }) {
  const { classesRemaining } = useAuth(); const [fecha, setFecha] = useState(() => toLocalDateStr()); const [filtro, setFiltro] = useState(null); const [lado, setLado] = useState(null);
  return (
    <div className="ak-pag">
      <h1 className="ak-h1 ak-crece">Clases</h1>
      <p className="ak-sub" style={{ margin: '16px 0 22px' }}>{ilimitado(classesRemaining) ? 'Tu plan es ilimitado.' : `Te quedan ${classesRemaining} clases.`} Puedes cancelar hasta 5 horas antes.</p>
      <div className="ak-filtros">
        <button type="button" aria-pressed={!filtro} onClick={() => setFiltro(null)}>Todas</button>
        {RITMOS.map((r) => <button key={r.id} type="button" data-ritmo={r.id} aria-pressed={filtro === r.id} aria-label={`${r.nombre}, ${INTENSIDAD[r.id].nivel.toLowerCase()}`} onClick={() => setFiltro(filtro === r.id ? null : r.id)}><Onda r={r} w={28} h={16} />{r.nombre} <small>{INTENSIDAD[r.id].corto.toLowerCase()}</small></button>)}
      </div>
      <TiraDias fecha={fecha} alElegir={(f) => { setLado(f > fecha ? 'der' : 'izq'); setFecha(f); }} dias={14} />
      <div style={{ marginTop: 18 }}><ListaDia fecha={fecha} filtro={filtro} lado={lado} alAbrir={alAbrirClase} /></div>
    </div>
  );
}
