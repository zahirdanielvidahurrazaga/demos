import { useCallback, useState } from 'react';
import { GRADOS, useEscuela } from '../datos';
import { QUIETO } from '../util';
import Cabecera from './Cabecera';
import Castillo from './Castillo';
import { paradaDe } from './motorCastillo';
import TuGrado from './TuGrado';
import UnDia from './UnDia';
import Equipo from './Equipo';
import LaPuerta from './LaPuerta';
import Costos from './Costos';
import Pie from './Pie';
import Agenda from './Agenda';
import './sitio.css';
import './secciones.css';

// El sitio público: el castillo y su carrusel de grados, en cuál va el tuyo, un día, las maestras, la puerta, los costos y cómo llegar.
export default function Sitio({ alRol }) {
  const e = useEscuela(); const [tinta, setTinta] = useState('#1B2559'); const alTinta = useCallback((c) => setTinta(c), []);
  const [nino, setNino] = useState({ nombre: '', anio: null, grado: '' }); const [agenda, setAgenda] = useState(false); const visita = () => setAgenda(true);
  const sube = (y) => window.scrollTo({ top: y, behavior: QUIETO || Math.abs(y - window.scrollY) > window.innerHeight * 2 ? 'instant' : 'smooth' });
  const alGrado = (id) => { const i = GRADOS.findIndex((g) => g.id === id); const el = document.getElementById('grados'); window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top + paradaDe(i) * window.innerHeight, behavior: 'instant' }); };
  const ir = (id) => { if (id === 'inicio') return sube(0); if (id === 'grados') return alGrado('k1'); const el = document.getElementById(id); return el && sube(window.scrollY + el.getBoundingClientRect().top); };
  return (
    <div className="cc-sitio">
      <Cabecera tinta={tinta} alVisita={visita} ir={ir} grado={nino.grado} />
      <main>
        <Castillo alTinta={alTinta} alVisita={visita} />
        <TuGrado e={e} nino={nino} alNino={setNino} alVisita={visita} alGrado={alGrado} />
        <UnDia />
        <Equipo alGrado={alGrado} />
        <LaPuerta e={e} alRol={alRol} />
        <Costos alVisita={visita} />
      </main>
      <Pie alVisita={visita} ir={ir} />
      {agenda && <Agenda e={e} nino={nino} alCerrar={() => setAgenda(false)} alRol={alRol} />}
    </div>
  );
}
