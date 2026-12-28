import { useEffect, useRef, useState } from 'react';
import { ESCUELA, GRADOS, conQuien, grado, gradoPara, lugaresEn, plural, titular } from '../datos';
import { Credencial } from '../credencial/Credencial';
import { QUIETO } from '../util';
import Fondo from './Fondo';
import { useColgante } from './colgante';

// ¿En qué grado va? Un nombre y un año: con eso la escuela ya sabe el grado, quién lo recibe y si hay lugar.
const ANIOS = GRADOS.map((g) => ({ g, anio: 2027 - g.edad }));

export default function TuGrado({ e, nino, alNino, alVisita, alGrado }) {
  const [ref, empuja] = useColgante(); const [azar, setAzar] = useState(0); const seccion = useRef(null);
  const sale = nino.anio ? gradoPara(`${nino.anio}-06-15`)?.grado : null; const g = sale || GRADOS[azar]; const nombre = nino.nombre.trim();
  // mientras no escogen, la credencial va enseñando a los nueve
  useEffect(() => {
    if (sale || QUIETO) return undefined; let ve = false; const io = new IntersectionObserver(([x]) => { ve = x.isIntersecting; }); io.observe(seccion.current);
    const t = setInterval(() => { if (ve && !document.hidden) setAzar((x) => (x + 1) % GRADOS.length); }, 1700); return () => { clearInterval(t); io.disconnect(); };
  }, [sale]);
  const escoge = (anio, id) => { alNino({ ...nino, anio, grado: id }); empuja(1.05); };
  const quedan = sale ? lugaresEn(e, sale.id) : 0; const miss = sale && titular(sale.id);
  const de = { id: 'nuevo', grado: g.id, nombre: nombre || 'Su nombre', apellidos: ESCUELA.nombre, matricula: 'Por inscribir', ciclo: ESCUELA.siguiente, foto: '', recogen: [], tutor: '' };
  return (
    <section id="tu-grado" ref={seccion} className={`cc-tg ${sale ? 'ya' : ''}`} data-piso={sale ? `${sale.suave} ${sale.tinta}` : undefined} style={{ '--s': sale ? sale.tinta : 'var(--cc-tinta)' }}>
      <Fondo color={sale ? sale.suave : '#FFF8EA'} />
      <div className="cc-tg-dice">
        <h2>¿En qué grado va?</h2>
        <label className="cc-tg-nombre"><span>¿Cómo se llama?</span><input value={nino.nombre} onChange={(ev) => alNino({ ...nino, nombre: ev.target.value.slice(0, 14) })} placeholder="Mía" autoComplete="off" spellCheck="false" /></label>
        <fieldset><legend>¿En qué año nació?</legend><div className="cc-tg-anios">{ANIOS.map(({ g: x, anio }) => <button key={x.id} type="button" aria-pressed={nino.anio === anio} onClick={() => escoge(anio, x.id)}>{anio}</button>)}</div></fieldset>
        <div className="cc-tg-sale" aria-live="polite">
          {sale && (
            <div key={sale.id}>
              <h3>{nombre ? `${nombre} entraría` : 'Entraría'} a {sale.nombre}</h3>
              <p>En agosto de 2027, con {conQuien(miss)}. {quedan ? `${quedan === 1 ? 'Queda' : 'Quedan'} ${plural(quedan, 'lugar', 'lugares')}.` : 'El grupo está completo y hay lista de espera.'}</p>
              <p className="cc-acciones"><button type="button" className="cc-boton" onClick={() => alVisita()}>Agenda una visita</button><button type="button" className="cc-enlace" onClick={() => alGrado(sale.id)}>Qué hacen en {sale.nombre.split(' ')[0]}</button></p>
            </div>
          )}
        </div>
      </div>
      <div className="cc-tg-cuelga">
        <div ref={ref} className="cc-colgante">
          <svg className="cc-cordon" viewBox="0 0 200 600" preserveAspectRatio="none" aria-hidden="true"><path className="v" d="M52 -20L100 588L148 -20" /><path className="lazo" d="M100 20C58 150 80 430 100 588C120 430 142 150 100 20" /></svg>
          <i className="cc-gancho" />
          <div className="cc-colgada" key={g.id}><Credencial e={e} tipo="alumno" de={de} plantilla="castillo" /></div>
        </div>
      </div>
      <span className="cc-oculto">{grado(g.id).nombre}</span>
    </section>
  );
}
