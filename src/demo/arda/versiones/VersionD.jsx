import { PAQUETES, pesos } from '../datos';
import { Flama } from '../marca';
import Escena from './Escena';
import { montarTunel } from './motorTunel';
import { BotonSonido, Fechas, Firma } from './comun';

// D · CAER EN LA NOCHE — túnel a dos tintas (concepto de sleep-well-creatives.com).
const PARADAS = [
  { n: '', titulo: ['Deja el día', 'en la puerta.'], texto: 'Martes a sábado, de 8 a 12. Arriba de Puebla.' },
  { n: '01', titulo: ['Pintas.'], texto: 'Nadie sabe cuando llega. Alguien te enseña, trazo por trazo.' },
  { n: '02', titulo: ['Brindas.'], texto: 'Cena de tres tiempos y una copa, entre caballetes.' },
  { n: '03', titulo: ['Se apaga', 'la luz.'], texto: 'Los jueves es Noche Neón: luz negra y pintura que brilla.' },
  { n: '04', titulo: ['Cocinas.'], texto: 'Los sábados en la tarde, la cocina es otro lienzo.' },
  { n: '05', titulo: ['Y abres', 'los ojos.'], texto: 'La Estrella, de frente, a la altura de tu copa.' },
];
const CORTES = [0.12, 0.3, 0.49, 0.67, 0.86];

export default function VersionD({ alReservar }) {
  return (
    <div className="av av-d">
      <header className="av-cab">
        <span className="av-marca">Casa Arda</span>
        <nav><a href="#d-fechas">Fechas</a><BotonSonido /></nav>
      </header>
      <Escena motor={montarTunel} alto={1000} cortes={CORTES} className="d">
        {(paso) => {
          const s = PARADAS[paso];
          return (
            <div className="d-capa">
              <div className="d-sello" aria-hidden="true"><Flama alto={30} /><svg viewBox="0 0 200 200"><defs><path id="d-circ" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs><text><textPath href="#d-circ">CASA ARDA · ARTE EN PUEBLA · DE 8 A 12 · </textPath></text></svg></div>
              <div className="d-texto" key={paso}>
                {s.n && <p className="d-n">Parada {s.n}</p>}
                <h2>{s.titulo.map((l) => <span key={l}>{l}</span>)}</h2>
                <p className="d-cuerpo">{s.texto}</p>
                {paso === 5 && <button type="button" className="av-boton d-boton" onClick={() => alReservar()}>Apartar mi noche · desde {pesos(PAQUETES.lienzo.precio)}</button>}
              </div>
              <ol className="d-puntos" aria-hidden="true">{PARADAS.map((_, i) => <li key={i} className={i === paso ? 'on' : ''} />)}</ol>
              {paso === 0 && <p className="d-baja">Déjate caer</p>}
            </div>
          );
        }}
      </Escena>
      <section id="d-fechas" className="av-pie d-pie">
        <h2>Escoge tu noche.</h2>
        <Fechas alReservar={alReservar} />
        <Firma />
      </section>
    </div>
  );
}
