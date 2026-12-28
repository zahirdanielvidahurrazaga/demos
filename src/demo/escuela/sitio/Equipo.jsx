import { useState } from 'react';
import { GRADOS, titular } from '../datos';
import { Animal, Retrato } from '../marca';

// Nueve columnas, una por grupo, con quien les da clase. La que se toca se abre y se asoma su animal.
export default function Equipo({ alGrado }) {
  const [abre, setAbre] = useState('');
  return (
    <section id="maestras" className="am-eq">
      <div className="am-eq-dice"><h2>Nueve grupos de doce</h2><p>Así cada maestra sabe quién amaneció con sueño, a quién le cuesta empezar y quién ya acabó y necesita más.</p></div>
      <ul className={abre ? 'abierta' : ''}>
        {GRADOS.map((g) => { const m = titular(g.id); return (
          <li key={g.id} className={abre === g.id ? 'on' : ''} style={{ '--p': g.papel, '--s': g.sobre }}>
            <button type="button" aria-expanded={abre === g.id} onClick={() => setAbre(abre === g.id ? '' : g.id)}>
              <span className="am-eq-g"><b>{g.nombre.split(' de ')[0]} <i>de </i>{g.nombre.split(' de ')[1]}</b><small>{m.corto}</small></span>
              <Animal de={g.animal} className={`am-eq-a ${g.animal}`} /><Retrato a={m} alt={m.nombre} className="am-eq-m" />
            </button>
            <div className="am-eq-mas" inert={abre !== g.id}><p>{g.frase}</p><button type="button" className="am-enlace" onClick={() => alGrado(g.id)}>Conocer a los {g.plural.toLowerCase()}</button></div>
          </li>
        ); })}
      </ul>
    </section>
  );
}
