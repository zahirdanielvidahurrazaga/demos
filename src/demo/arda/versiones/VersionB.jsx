import { PAQUETES, pesos } from '../datos';
import { CAPAS } from '../obra';
import Escena from './Escena';
import { montarLienzo } from './motorLienzo';
import { BotonSonido, Fechas, Firma } from './comun';

// B · EL LIENZO — un solo objeto durante todo el sitio (concepto de oryzo.ai).
// pasos: 0 portada · 1-3 se pinta · 4 el dorso · 5 portada de revista · 6 neón · 7 colgado
const CORTES = [0.12, 0.22, 0.32, 0.44, 0.58, 0.73, 0.88];

export default function VersionB({ alReservar }) {
  return (
    <div className="av av-b">
      <header className="av-cab">
        <span className="av-marca">Casa Arda</span>
        <nav><a href="#b-fechas">Fechas</a><BotonSonido /></nav>
      </header>
      <Escena motor={montarLienzo} alto={1100} cortes={CORTES} className="b">
        {(paso) => (
          <div className="b-capa">
            <div className={`b-portada ${paso === 0 ? 'on' : ''}`}>
              <h1>CASA<br />ARDA</h1>
              <p className="b-lema">Pinta. Cena. Llévatelo.</p>
              <div className="b-caja"><p>Un lienzo en blanco, una copa y la Estrella de Puebla enfrente.</p><p className="b-chico">A las doce te vas con esto.</p></div>
              <p className="b-baja">Baja para pintarlo</p>
            </div>
            {CAPAS.map((c, i) => (
              <div key={c.id} className={`b-par ${paso === i + 1 ? 'on' : ''}`}>
                <h2><span>0{i + 1}/03</span>{c.nombre.toUpperCase()}.</h2>
                <p>{c.consejo}</p>
              </div>
            ))}
            <div className={`b-par ${paso === 4 ? 'on' : ''}`}>
              <h2><span>Atrás</span>Y TE LO<br />LLEVAS.</h2>
              <p>La fecha, tu letra y el sello de la casa. Nadie sabe pintar cuando llega; todos se van con su cuadro.</p>
            </div>
            <div className={`b-revista ${paso === 5 ? 'on' : ''}`}>
              <p className="b-cabezal">ARDA</p>
              <p className="b-numero">Nº 12 · Diciembre</p>
              <p className="b-linea l1">Noche sobre<br /><em>la Estrella</em></p>
              <p className="b-linea l2">Cena de tres tiempos<br />y una copa</p>
              <p className="b-linea l3">Esta semana:<br />5 noches</p>
              <p className="b-codigo">||| | |||| || ||| | ||</p>
            </div>
            <div className={`b-par neon ${paso === 6 ? 'on' : ''}`}>
              <h2><span>Jueves</span>APAGAMOS<br />LA LUZ.</h2>
              <p>Noche Neón: luz negra y pintura fluorescente. El mismo lienzo, otra noche.</p>
            </div>
            <div className={`b-final ${paso === 7 ? 'on' : ''}`}>
              <h2>Tu noche,<br />colgada.</h2>
              <p>Desde {pesos(PAQUETES.lienzo.precio)} · con cena {pesos(PAQUETES.cena.precio)}</p>
              <button type="button" className="av-boton" onClick={() => alReservar()}>Reservar</button>
            </div>
          </div>
        )}
      </Escena>
      <section id="b-fechas" className="av-pie b-pie">
        <h2>Escoge tu noche.</h2>
        <Fechas alReservar={alReservar} />
        <Firma />
      </section>
    </div>
  );
}
