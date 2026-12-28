import { useState } from 'react';
import { EQUIPO, adeudo, alumnosDe, credencial, useEscuela, useReloj } from '../datos';
import { Logo, Retrato } from '../marca';
import { useALaVista } from '../util';
import Taller from '../credencial/Taller';
import Hoy from './Hoy';
import Alumnos from './Alumnos';
import Ficha from './Ficha';
import Inscripciones from './Inscripciones';
import Colegiaturas from './Colegiaturas';
import Avisos from './Avisos';
import Calendario from './Calendario';
import './panel.css';

const SECCIONES = [['hoy', 'Hoy'], ['alumnos', 'Alumnos'], ['credenciales', 'Credenciales'], ['inscripciones', 'Inscripciones'], ['colegiaturas', 'Colegiaturas'], ['avisos', 'Avisos'], ['calendario', 'Calendario']];

export default function Direccion({ alRol, empieza }) {
  const e = useEscuela(); const min = useReloj(4000);
  const [sec, setSec] = useState(() => { const s = empieza || new URLSearchParams(window.location.search).get('sec'); return SECCIONES.some(([id]) => id === s) ? s : 'hoy'; });
  const [ficha, setFicha] = useState(null); const [cual, setCual] = useState(null);
  const ir = (s, dato = null) => { setSec(s); setCual(dato); setFicha(null); window.scrollTo({ top: 0, behavior: 'instant' }); };
  const todos = alumnosDe(e);
  const pende = { credenciales: todos.filter((a) => ['foto', 'lista'].includes(credencial(e, a).estado)).length, inscripciones: e.solicitudes.filter((s) => s.etapa !== 'inscrita').length, colegiaturas: todos.filter((a) => adeudo(e, a).some((x) => x.vencido)).length };
  const yo = EQUIPO[0]; const tira = useALaVista(sec);

  return (
    <div className="cc-p">
      <aside className="cc-p-menu">
        <Logo size={30} className="cc-p-logo" />
        <nav aria-label="Secciones" ref={tira}>
          {SECCIONES.map(([id, nombre]) => <button key={id} type="button" aria-current={sec === id ? 'page' : undefined} onClick={() => ir(id)}>{nombre}{pende[id] > 0 && <b>{pende[id]}</b>}</button>)}
        </nav>
        <div className="cc-p-yo"><span><Retrato a={yo} chico /></span><p><b>{yo.nombre.split(' ').slice(0, 2).join(' ')}</b>{yo.puesto}</p></div>
      </aside>
      <main className="cc-p-main" key={sec}>
        {sec === 'hoy' && <Hoy e={e} min={min} alAbrir={setFicha} ir={ir} alRol={alRol} />}
        {sec === 'alumnos' && <Alumnos e={e} min={min} alAbrir={setFicha} busca={cual} />}
        {sec === 'credenciales' && <Taller key={cual || 't'} empieza={cual} />}
        {sec === 'inscripciones' && <Inscripciones e={e} ir={ir} alAbrir={setFicha} cual={cual} />}
        {sec === 'colegiaturas' && <Colegiaturas e={e} alAbrir={setFicha} />}
        {sec === 'avisos' && <Avisos e={e} />}
        {sec === 'calendario' && <Calendario />}
      </main>
      {ficha && <Ficha key={ficha} e={e} id={ficha} min={min} alCerrar={() => setFicha(null)} alCredencial={(id) => ir('credenciales', id)} alAbrir={setFicha} />}
    </div>
  );
}
