import { useState } from 'react';
import { GRADOS, titular } from '../datos';
import { Amigo, Retrato } from '../marca';

// Quién le da clase a cada grupo. Cada quien en su arco; al tocarlo se asoma el amigo del grado.
export default function Equipo({ alGrado }) {
  const [abre, setAbre] = useState('');
  return (
    <section id="maestras" className="cc-eq">
      <h2>¿Quién los va a cuidar?</h2><p>Cada grupo tiene doce niños y una maestra o un maestro que los conoce por su nombre.</p>
      <ul>
        {GRADOS.map((g) => { const m = titular(g.id); const si = abre === g.id; return (
          <li key={g.id} className={si ? 'on' : ''}>
            <button type="button" aria-pressed={si} onClick={() => setAbre(si ? '' : g.id)} style={{ '--p': g.suave }}><span><Retrato a={m} alt="" /><Amigo de={g.animal} vivo={si} className={g.animal} /></span><b>{m.corto}</b><small>{g.nombre}</small></button>
            {si && <button type="button" className="cc-enlace" onClick={() => alGrado(g.id)}>Qué hacen</button>}
          </li>
        ); })}
      </ul>
    </section>
  );
}
