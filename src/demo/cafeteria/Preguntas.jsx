import { useState } from 'react';
import { SELLOS, SUCURSALES, dinero } from './datos';
import LarryP from './LarryP';

// Preguntas y respuestas del sitio. Las respuestas salen de los datos (precio, días, sellos):
// si el dueño cambia el precio, aquí también cambia.
export default function Preguntas({ e }) {
  const [abierta, setAbierta] = useState(0);
  const P = [
    ['¿Qué incluye el pase?', `Un americano cada día durante ${e.club.dias} días y tu termo. Cuesta ${dinero(e.club.precio)} al mes.`],
    ['¿Dónde enseño mi pase?', 'Tu QR es el pase. Está en la app y en tu Wallet: lo enseñas en la barra, lo leemos y te servimos.'],
    ['¿En qué barras vale?', `En las ${SUCURSALES.length}: ${SUCURSALES.map((s) => s.nombre).join(', ').replace(/, ([^,]*)$/, ' y $1')}. El mismo pase sirve en todas.`],
    ['¿Se junta si un día no voy?', 'No. Es un café por mañana y al día siguiente empieza otra vez.'],
    ['¿Se renueva solo?', 'Solo si tú lo prendes en la app. Lo apagas cuando quieras y tu pase sigue hasta su fecha.'],
    ['¿Para qué son los sellos?', `Cada mañana que vienes te llevas uno. Hay premios a los ${SELLOS.premios.map((x) => x.n).join(', ').replace(/, ([^,]*)$/, ' y $1')} sellos. Tienes un mes, desde el día que te haces socio o renuevas.`],
    ['¿Qué es el pasaporte?', `Cada barra tiene su propio pin. Te lo llevas la primera vez que compras ahí, y al juntar los ${SUCURSALES.length} hay premio: ${e.club.premioPasaporte.toLowerCase()}.`],
  ];
  return (
    <section id="bp-preguntas" className="bp-preg" data-revela>
      <div className="bp-preg-izq">
        <h2 className="bp-titulo chico"><span>Preguntas</span><span>y respuestas</span></h2>
        <LarryP id="preg" pose="asoma" className="bp-preg-larry" />
      </div>
      <ol>
        {P.map(([q, a], i) => (
          <li key={q} className={abierta === i ? 'si' : ''}>
            <button type="button" onClick={() => setAbierta(abierta === i ? -1 : i)} aria-expanded={abierta === i}><span>{q}</span><i aria-hidden="true" /></button>
            <div className="bp-preg-resp"><p>{a}</p></div>
          </li>
        ))}
      </ol>
    </section>
  );
}
