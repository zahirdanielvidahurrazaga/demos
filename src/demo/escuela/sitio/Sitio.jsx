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
import Calendario from './Calendario';
import Preguntas from './Preguntas';
import Pie from './Pie';
import Agenda from './Agenda';
import './sitio.css';
import './secciones.css';

// El sitio público: el castillo y su carrusel de grados, en cuál va el tuyo, un día, las maestras, la puerta, el calendario,
// las preguntas y la visita. No lleva costos: quien quiera saberlos agenda una visita.
export default function Sitio({ alRol }) {
  const e = useEscuela(); const [tinta, setTinta] = useState('#1B2559'); const alTinta = useCallback((c) => setTinta(c), []);
  const [nino, setNino] = useState({ nombre: '', anio: null, grado: '' });
  const sube = (y) => window.scrollTo({ top: y, behavior: QUIETO || Math.abs(y - window.scrollY) > window.innerHeight * 2 ? 'instant' : 'smooth' });
  const alGrado = (id) => { const i = GRADOS.findIndex((g) => g.id === id); const el = document.getElementById('grados'); window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top + paradaDe(i) * window.innerHeight, behavior: 'instant' }); };
  const ir = (id) => { if (id === 'inicio') return sube(0); if (id === 'grados') return alGrado('k1'); const el = document.getElementById(id); return el && sube(window.scrollY + el.getBoundingClientRect().top); };
  const visita = () => ir('visita');
  return (
    <div className="cc-sitio">
      <Cabecera tinta={tinta} alVisita={visita} ir={ir} grado={nino.grado} />
      <main>
        <Castillo alTinta={alTinta} alVisita={visita} />
        <TuGrado e={e} nino={nino} alNino={setNino} alVisita={visita} alGrado={alGrado} />
        <UnDia />
        <Equipo alGrado={alGrado} />
        <LaPuerta e={e} alRol={alRol} />
        <Calendario />
        <Preguntas alVisita={visita} />
        <Agenda e={e} nino={nino} alRol={alRol} />
      </main>
      <Pie ir={ir} />
    </div>
  );
}
