import { useEffect, useState } from 'react';
import Resorte from './Resorte';
import Respira from './Respira';
import Luz from './Luz';
import Forma from './Forma.jsx';
import Cortina from './Cortina.jsx';
import Letras from './Letras.jsx';
import Revista from './Revista.jsx';
import Editorial from './Editorial.jsx';
import Adentro from './Adentro.jsx';
import Sala from './Sala.jsx';
import Marca from './Marca.jsx';
import { calla, despierta } from './sonido';
import './sitio.css';

// SITIO DE STUDIO ALMA. La versión que se queda (Zahir, 28-dic) es k «A tu ritmo»: es la única que se enseña.
// Las anteriores siguen abriendo con ?sitio=j|i|h|d|e|a|b|c|f|g, y solo entonces sale el cambiador.
const CONCEPTOS = [['k', 'A tu ritmo', Marca], ['j', 'La sala', Sala], ['i', 'Adentro', Adentro], ['h', 'Editorial', Editorial], ['d', 'La forma', Forma], ['e', 'La cortina', Cortina], ['f', 'Las letras', Letras], ['a', 'El resorte', Resorte], ['b', 'Respira', Respira], ['c', 'La luz', Luz], ['g', 'La revista', Revista]];
const A_LA_VISTA = CONCEPTOS.slice(0, 6);

export default function SitioAlma({ altoEncabezado, alApp }) {
  const [cual, setCual] = useState(() => { const q = new URLSearchParams(window.location.search).get('sitio'); return CONCEPTOS.some(([id]) => id === q) ? q : 'k'; });
  const [viendo] = useState(() => cual !== 'k'); const [mudo, setMudo] = useState(false); const Pieza = CONCEPTOS.find(([id]) => id === cual)[2];
  useEffect(() => { const q = new URLSearchParams(window.location.search); q.set('rol', 'sitio'); if (cual === 'k') q.delete('sitio'); else q.set('sitio', cual); window.history.replaceState(window.history.state, '', `${window.location.pathname}?${q}`); }, [cual]);
  useEffect(() => { calla(mudo); }, [mudo]);
  return (
    <main className="as" style={{ '--arriba': `${altoEncabezado}px` }}>
      <Pieza key={cual} alApp={alApp} />
      <div className="as-escoge" role="group" aria-label={viendo ? 'Versiones del sitio' : 'Sonido'}>
        {viendo && A_LA_VISTA.map(([id, t]) => <button key={id} type="button" aria-pressed={id === cual} onClick={() => setCual(id)}>{t}</button>)}
        <button type="button" className="as-voz" aria-pressed={!mudo} onClick={() => { despierta(); setMudo((v) => !v); }}>{mudo ? 'Mudo' : 'Sonido'}</button>
      </div>
    </main>
  );
}
