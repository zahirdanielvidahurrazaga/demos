import { useState } from 'react';
import { EQUIPO, grado } from '../datos';
import { Amigo, Retrato } from '../marca';

// Quién le da clase a cada grupo; en primaria, cada quien lleva dos grados. Cada quien en su arco; al tocarlo se asoma el amigo del grado.
export default function Equipo({ alGrado }) {
  const [abre, setAbre] = useState('');
  return (
    <section id="maestras" className="cc-eq">
      <h2>¿Quién los va a cuidar?</h2><p>Son grupos de cinco o seis niños. Aquí todos se conocen por su nombre.</p>
      <ul>
        {EQUIPO.filter((m) => m.grados).map((m) => { const g = grado(m.grados[0]); const si = abre === m.id; return (
          <li key={m.id} className={si ? 'on' : ''}>
            <button type="button" aria-pressed={si} onClick={() => setAbre(si ? '' : m.id)} style={{ '--p': g.suave }}><span><Retrato a={m} alt="" /><Amigo de={g.animal} vivo={si} className={g.animal} /></span><b>{m.corto}</b><small>{m.puesto}</small></button>
            {si && <button type="button" className="cc-enlace" onClick={() => alGrado(g.id)}>Qué hacen</button>}
          </li>
        ); })}
      </ul>
    </section>
  );
}
