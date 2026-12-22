import { useState } from 'react';
import { PAQUETES, pesos } from '../datos';
import { CAPAS } from '../obra';
import Escena from './Escena';
import Ficha from './Ficha';
import { montarLienzo } from './motorLienzo';
import { montarNoche } from './motorNoche';
import { montarPabellon } from './motorPabellon';
import { montarTunel } from './motorTunel';
import { BotonSonido, Fechas, Firma } from './comun';
import { CAPITULOS, SALAS } from './textos';

// E · LA MEZCLA — una sección de cada referencia, una tras otra:
// la llegada como Ivress → la obra como Oryzo → las experiencias como
// Cartier → la Noche Neón como Sleep Well. Cada sección dice de dónde viene.
const mapaLlegada = (p) => p * 0.62;
const mapaObra = (p) => p * 0.72;
const CORTES_LLEGADA = [0.14, 0.3, 0.5];
const CORTES_OBRA = [0.12, 0.22, 0.32, 0.44, 0.58];
const CORTES_SALAS = [0.12, 0.335, 0.55, 0.765];
const CORTES_NEON = [0.3, 0.7];
const NEON = { neon: true };

function Origen({ children }) { return <p className="e-origen">{children}</p>; }

export default function VersionE({ alReservar }) {
  const [abierta, setAbierta] = useState(null);
  return (
    <div className="av av-e">
      <header className="av-cab">
        <span className="av-marca">Casa Arda</span>
        <nav><a href="#e-fechas">Fechas</a><BotonSonido /></nav>
      </header>

      <Escena motor={montarNoche} alto={520} cortes={CORTES_LLEGADA} mapa={mapaLlegada} className="a e-llegada">
        {(paso) => (
          <div className="a-capa">
            <Origen>La llegada · como Ivress</Origen>
            <p className="a-cap" key={`n${paso}`}>{CAPITULOS[paso].nombre}</p>
            <p className="a-num"><b key={`b${paso}`}>0{paso + 1}</b><span>/04</span></p>
            <div className="a-vertical" key={`v${paso}`}>{CAPITULOS[paso].texto.map((l, i) => <p key={l} style={{ '--i': i }}>{l}</p>)}</div>
          </div>
        )}
      </Escena>

      <Escena motor={montarLienzo} alto={560} cortes={CORTES_OBRA} mapa={mapaObra} className="b e-obra">
        {(paso) => (
          <div className="b-capa">
            <Origen>La obra · como Oryzo</Origen>
            <div className={`b-par ${paso === 0 ? 'on' : ''}`}><h2><span>La obra de esta noche</span>UN LIENZO<br />EN BLANCO.</h2><p>Baja y se pinta solo, como lo pintarías tú en tres capas.</p></div>
            {CAPAS.map((c, i) => <div key={c.id} className={`b-par ${paso === i + 1 ? 'on' : ''}`}><h2><span>0{i + 1}/03</span>{c.nombre.toUpperCase()}.</h2><p>{c.consejo}</p></div>)}
            <div className={`b-par ${paso === 4 ? 'on' : ''}`}><h2><span>Atrás</span>Y TE LO<br />LLEVAS.</h2><p>La fecha, tu letra y el sello de la casa.</p></div>
            <div className={`b-revista ${paso === 5 ? 'on' : ''}`}><p className="b-cabezal">ARDA</p><p className="b-linea l1">Noche sobre<br /><em>la Estrella</em></p><p className="b-linea l2">Desde {pesos(PAQUETES.lienzo.precio)}</p></div>
          </div>
        )}
      </Escena>

      <Escena motor={montarPabellon} alto={760} cortes={CORTES_SALAS} className="c e-salas">
        {(paso) => (
          <div className="c-capa">
            <Origen>Las experiencias · como Cartier</Origen>
            <div className={`c-portada ${paso === 0 ? 'on' : ''}`}><h1>Cuatro salas</h1><p>Escoge cómo pasar la noche</p></div>
            {SALAS.map((s, i) => (
              <div key={s.tipo} className={`c-sala ${paso === i + 1 ? 'on' : ''}`}>
                <p className="c-n">Sala 0{i + 1}</p>
                <h2>{s.titulo[0]}<br />{s.titulo[1]}</h2>
                <p className="c-linea">{s.linea}</p>
                <button type="button" className="c-explorar" onClick={() => setAbierta(s)} tabIndex={paso === i + 1 ? 0 : -1}>Explorar</button>
              </div>
            ))}
          </div>
        )}
      </Escena>

      <Escena motor={montarTunel} opciones={NEON} alto={520} cortes={CORTES_NEON} className="d e-neon">
        {(paso) => (
          <div className="d-capa">
            <Origen>La Noche Neón · como Sleep Well</Origen>
            <div className="d-texto" key={paso}>
              <p className="d-n">Jueves</p>
              <h2>{[['Apagamos', 'la luz.'], ['Luz negra,', 'pintura que brilla.'], ['Y la Estrella', 'en morado.']][paso].map((l) => <span key={l}>{l}</span>)}</h2>
              {paso === 2 && <button type="button" className="av-boton d-boton" onClick={() => alReservar()}>Apartar un jueves</button>}
            </div>
          </div>
        )}
      </Escena>

      <section id="e-fechas" className="av-pie e-pie">
        <h2>Escoge tu noche.</h2>
        <Fechas alReservar={alReservar} cuantas={6} />
        <Firma />
      </section>
      {abierta && <Ficha sala={abierta} alCerrar={() => setAbierta(null)} alReservar={(id) => { setAbierta(null); alReservar(id); }} />}
    </div>
  );
}
