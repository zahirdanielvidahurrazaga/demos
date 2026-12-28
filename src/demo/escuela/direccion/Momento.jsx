import { HOY, MOMENTOS, fechaLarga, horaAmPm, irA, mayus, momentoDe } from '../datos';
import { Opciones } from '../comun';

// El reloj de la demo: en qué momento del día va la escuela
export default function Momento({ min }) {
  return (
    <div className="cc-momento">
      <span className="cc-momento-hora"><b>{horaAmPm(min)}</b>{mayus(fechaLarga(HOY))}</span>
      <Opciones nombre="Momento del día" valor={momentoDe(min)} alCambiar={irA} opciones={MOMENTOS} />
    </div>
  );
}
