import { DIFERENCIAS } from '../sucursales';
import { Marca, useAsoma } from './piezas';

// SANTUARIO Y ELITE, LADO A LADO. Las dos cuelgan de la misma barra roja; cada renglón se lee de un lado al otro.
const pon = (v) => (v === true ? 'Sí' : v === false ? 'No' : v);

export default function Compara({ alEntrar }) {
  const [ref, asoma] = useAsoma();
  return (
    <section ref={ref} id="sucursales" className={`st-compara ${asoma}`} aria-label="En qué se distinguen Santuario y Elite">
      <i className="st-barra" aria-hidden="true" />
      <div className="st-lado s"><Marca de="santuario" /><p>Clases en grupo, gym abierto y buen ambiente.</p></div>
      <div className="st-lado e"><Marca de="elite" /><p>Un coach para ti, plan propio, sauna y agua fría.</p></div>
      <dl>
        {DIFERENCIAS.map((d, i) => (
          <div key={d.que} className="st-renglon" style={{ '--i': i }}>
            <dd className={`s ${d.santuario === false ? 'no' : ''}`}>{pon(d.santuario)}</dd><dt>{d.que}</dt><dd className={`e ${d.elite === false ? 'no' : ''}`}>{pon(d.elite)}</dd>
          </div>
        ))}
      </dl>
      <button type="button" className="st-boton s" onClick={() => alEntrar('santuario')}>Ver Santuario</button>
      <button type="button" className="st-boton e" onClick={() => alEntrar('elite')}>Ver Elite</button>
    </section>
  );
}
