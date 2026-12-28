import { useCallback, useState } from 'react';
import { GRADOS, useEscuela } from '../datos';
import { QUIETO } from '../util';
import Cabecera from './Cabecera';
import Mural from './Mural';
import TuGrado from './TuGrado';
import UnDia from './UnDia';
import Equipo from './Equipo';
import Lugar from './Lugar';
import LaPuerta from './LaPuerta';
import Costos from './Costos';
import Pie from './Pie';
import Agenda from './Agenda';
import './sitio.css';
import './secciones.css';

// El sitio público: el árbol de los nueve grados, en cuál va el tuyo, un día, las maestras, el lugar, la puerta y cuánto cuesta.
export default function Sitio({ alRol }) {
  const e = useEscuela(); const [tinta, setTinta] = useState('#15151A'); const alTinta = useCallback((c) => setTinta(c), []);
  const [nino, setNino] = useState({ nombre: '', anio: null, grado: '' }); const [agenda, setAgenda] = useState(false); const visita = () => setAgenda(true);
  const ir = (id) => { const el = document.getElementById(id); if (!el) return; const y = window.scrollY + el.getBoundingClientRect().top; window.scrollTo({ top: id === 'arbol' ? 0 : y, behavior: QUIETO || Math.abs(y - window.scrollY) > window.innerHeight * 2 ? 'instant' : 'smooth' }); };
  // una parada del árbol = 0.94 de pantalla (Mural.jsx)
  const alGrado = (id) => { const i = GRADOS.findIndex((g) => g.id === id) + 1; const el = document.getElementById('arbol'); window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top + i * window.innerHeight * 0.94, behavior: 'instant' }); };
  return (
    <div className="am-sitio">
      <Cabecera tinta={tinta} alVisita={visita} ir={ir} grado={nino.grado} />
      <main>
        <Mural alTinta={alTinta} alVisita={visita} alGrado={() => ir('tu-grado')} />
        <TuGrado e={e} nino={nino} alNino={setNino} alVisita={visita} alGrado={alGrado} />
        <UnDia />
        <Equipo alGrado={alGrado} />
        <Lugar />
        <LaPuerta e={e} alRol={alRol} />
        <Costos alVisita={visita} />
      </main>
      <Pie alVisita={visita} ir={ir} />
      {agenda && <Agenda e={e} nino={nino} alCerrar={() => setAgenda(false)} alRol={alRol} />}
    </div>
  );
}
