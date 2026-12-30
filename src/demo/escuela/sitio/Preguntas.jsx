import { PAPELES } from '../datos';

// Los costos no van en el sitio (lo pidió Zahir el 29-dic): se dan en la visita, y aquí se dice cómo saberlos.
const PREGUNTAS = [
  ['¿A qué hora entran y salen?', 'La puerta abre a las 8:00 y la campana suena a las 8:30, con diez minutos de tolerancia. La salida empieza a las 2:00.'],
  ['¿Y si trabajamos en la tarde?', 'Hay horario extendido hasta las 5:00. Comen aquí, hacen la tarea y eligen un taller. Pueden quedarse diario o solo algunos días.'],
  ['¿Cómo es la entrada a primero de kínder?', 'Dos semanas de adaptación con mamá o papá adentro. El primer día dura una hora y va creciendo.'],
  ['¿Qué hacen si tiene una alergia?', 'Su maestra la ve cada mañana en la lista del salón y en la cocina la tienen a la vista. Si ustedes quieren, también va impresa en su credencial.'],
  ['¿Quién puede recogerlos?', 'Las personas que ustedes registren, con foto. Si un día va alguien más, le hacen un pase desde el teléfono que sirve una sola vez.'],
  ['¿Tengo que usar la app?', 'No. Para recoger basta con estar en la lista: en la puerta los reconocemos por su foto. Los avisos también van en papel, en la mochila, o les llamamos.'],
  ['¿Qué papeles piden?', `${PAPELES.slice(0, -1).map((x, i) => (i ? x.charAt(0).toLowerCase() + x.slice(1) : x)).join(', ').replace('cURP', 'CURP')}. La foto se la tomamos aquí.`],
  ['¿Y los costos?', 'Se los damos en la visita, ya sabiendo a qué grado entraría y si vienen hermanos.'],
];

export default function Preguntas({ alVisita }) {
  return (
    <section id="preguntas" className="cc-pr">
      <h2>Lo que casi todos preguntan</h2>
      <div>{PREGUNTAS.map(([p, r]) => <details key={p} name="dudas"><summary>{p}</summary><p>{r}</p></details>)}
        <p className="cc-pr-otra">¿Otra duda? <button type="button" className="cc-enlace" onClick={alVisita}>Ven y pregúntala aquí</button></p></div>
    </section>
  );
}
