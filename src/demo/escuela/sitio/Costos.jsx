import { useState } from 'react';
import { COLEGIATURA, INSCRIPCION, MESES_CICLO, PAPELES, peso, plural } from '../datos';
import { Amigo } from '../marca';

// La cuenta de cada familia. Cada hijo que se suma es un amigo que se sube al número. Los costos son de ejemplo (laescuela.js).
const SUBEN = { kinder: ['catarina', 'caracol', 'mariposa'], primaria: ['abeja', 'escarabajo', 'camaleon'] };
const NIVEL = [['kinder', 'Kínder'], ['primaria', 'Primaria']];
const PREGUNTAS = [
  ['¿A qué hora entran y salen?', 'La puerta abre a las 8:00 y la campana suena a las 8:30, con diez minutos de tolerancia. La salida empieza a las 2:00.'],
  ['¿Y si trabajamos en la tarde?', 'Hay horario extendido hasta las 5:00. Comen aquí, hacen la tarea y eligen un taller. Cuesta $1,100 al mes y también se puede pagar por día.'],
  ['¿Cómo es la entrada a primero de kínder?', 'Dos semanas de adaptación con mamá o papá adentro. El primer día dura una hora y va creciendo.'],
  ['¿Qué hacen si tiene una alergia?', 'Su maestra la ve cada mañana en la lista del salón y en la cocina la tienen a la vista. Si ustedes quieren, también va impresa en su credencial.'],
  ['¿Quién puede recogerlos?', 'Las personas que ustedes registren, con foto. Si un día va alguien más, le hacen un pase desde el teléfono que sirve una sola vez.'],
  ['¿Tengo que usar la app?', 'No. Para recoger basta con estar en la lista: en la puerta los reconocemos por su foto. Los avisos también van en papel, en la mochila, o les llamamos.'],
  ['¿Qué papeles piden?', `${PAPELES.slice(0, -1).map((x, i) => (i ? x.charAt(0).toLowerCase() + x.slice(1) : x)).join(', ').replace('cURP', 'CURP')}. La foto se la tomamos aquí.`],
];

export default function Costos({ alVisita }) {
  const [n, setN] = useState({ kinder: 1, primaria: 1 }); const cuantos = n.kinder + n.primaria;
  const base = n.kinder * COLEGIATURA.kinder + n.primaria * COLEGIATURA.primaria; const menos = cuantos > 1 ? Math.round(COLEGIATURA[n.kinder ? 'kinder' : 'primaria'] * 0.1) : 0; const total = base - menos;
  const suma = (k, d) => setN((x) => { const y = { ...x, [k]: Math.min(3, Math.max(0, x[k] + d)) }; return y.kinder + y.primaria ? y : x; });
  const arriba = NIVEL.flatMap(([k]) => SUBEN[k].slice(0, n[k]));
  return (
    <section id="costos" className="cc-cu">
      <div className="cc-cu-cuenta" data-piso="#FFE9AC #1B2559">
        <div className="cc-cu-quienes">
          <h2>Cuánto cuesta</h2>
          <p>¿Cuántos vendrían?</p>
          {NIVEL.map(([k, nombre]) => (
            <div className="cc-cu-paso" key={k}><span><b>{nombre}</b>{peso(COLEGIATURA[k])} al mes</span>
              <button type="button" onClick={() => suma(k, -1)} disabled={!n[k] || cuantos === 1} aria-label={`Quitar uno de ${nombre.toLowerCase()}`}>−</button><output aria-label={`${n[k]} en ${nombre.toLowerCase()}`}>{n[k]}</output><button type="button" onClick={() => suma(k, 1)} disabled={n[k] === 3} aria-label={`Agregar uno de ${nombre.toLowerCase()}`}>+</button></div>
          ))}
          <ul>
            {menos > 0 && <li><span>El más chico paga 10 % menos</span><b>−{peso(menos)}</b></li>}
            <li><span>Inscripción, una vez por ciclo</span><b>{peso(INSCRIPCION * cuantos)}</b></li>
          </ul>
        </div>
        <div className="cc-cu-total" aria-live="polite">
          <div className="cc-cu-fila" aria-hidden="true" style={{ '--n': arriba.length }}>{arriba.map((a) => <Amigo key={a} de={a} className={a} />)}</div>
          <p className={`cc-cu-numero ${total > 9999 ? 'largo' : ''}`}><span className="cc-oculto">{peso(total)}</span><span aria-hidden="true">{peso(total).split('').map((c, i, l) => (/\d/.test(c) ? <i key={l.length - i}><b>{c}</b><em style={{ '--d': Number(c) }}>{'0123456789'.split('').map((d) => <s key={d}>{d}</s>)}</em></i> : <u key={l.length - i}>{c}</u>))}</span></p>
          <p className="cc-cu-pie">al mes, en {MESES_CICLO.length} pagos de septiembre a julio. Incluye materiales, inglés diario y un taller. El uniforme y las salidas van aparte. Son costos de ejemplo.</p>
        </div>
      </div>
      <div className="cc-cu-dudas">
        <h2>Lo que casi todos preguntan</h2>
        <div>{PREGUNTAS.map(([p, r]) => <details key={p} name="dudas"><summary>{p}</summary><p>{r}</p></details>)}
          <p className="cc-cu-otra">¿Otra duda? <button type="button" className="cc-enlace" onClick={alVisita}>Ven y pregúntala aquí</button></p></div>
      </div>
      <span className="cc-oculto">{plural(cuantos, 'hijo', 'hijos')}</span>
    </section>
  );
}
