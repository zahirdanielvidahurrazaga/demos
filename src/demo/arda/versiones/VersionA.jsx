import { PAQUETES, pesos } from '../datos';
import Escena from './Escena';
import { montarNoche } from './motorNoche';
import { BotonSonido, Fechas, Firma } from './comun';
import { CAPITULOS } from './textos';

// A · LA NOCHE EN 7 CAPÍTULOS — cortometraje (concepto de brand.ivress.co.jp).

const CORTES = [0.14, 0.3, 0.5, 0.68, 0.83, 0.9];

export default function VersionA({ alReservar }) {
  return (
    <div className="av av-a">
      <header className="av-cab">
        <span className="av-marca">Casa Arda</span>
        <nav><a href="#a-fechas">Reservar</a><BotonSonido /></nav>
      </header>
      <Escena motor={montarNoche} alto={1300} cortes={CORTES} className="a">
        {(paso) => (
          <div className="a-capa">
            <p className="a-cap" key={`n${paso}`}>{CAPITULOS[paso].nombre}</p>
            <p className="a-num"><b key={`b${paso}`}>0{paso + 1}</b><span>/07</span></p>
            <div className="a-vertical" key={`v${paso}`}>
              {CAPITULOS[paso].texto.map((l, i) => <p key={l} style={{ '--i': i }}>{l}</p>)}
            </div>
            {paso === 0 && <p className="a-sigue">Baja para continuar</p>}
            {paso === 6 && (
              <div className="a-fin">
                <p>Noche de Arte · mar a sáb · 8 a 12</p>
                <p>Desde {pesos(PAQUETES.lienzo.precio)}</p>
                <button type="button" className="av-boton" onClick={() => alReservar()}>Apartar mi noche</button>
              </div>
            )}
          </div>
        )}
      </Escena>
      <section id="a-fechas" className="av-pie a-pie">
        <p className="a-et">Próximas noches</p>
        <h2>Escoge la tuya.</h2>
        <Fechas alReservar={alReservar} />
        <Firma />
      </section>
    </div>
  );
}
