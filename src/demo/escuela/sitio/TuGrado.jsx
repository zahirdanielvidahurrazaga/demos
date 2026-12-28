import { useEffect, useRef, useState } from 'react';
import { ESCUELA, GRADOS, conQuien, grado, gradoPara, lugaresEn, plural, titular } from '../datos';
import { Animal, Retrato } from '../marca';
import { Credencial } from '../credencial/Credencial';
import { QUIETO } from '../util';
import Fondo from './Fondo';
import { useColgante } from './colgante';

// ¿En qué rama va el tuyo? Un nombre y un año: con eso la escuela ya sabe el grado, quién lo recibe y si hay lugar.
// Los años van en el orden del árbol, de los más chicos a los más grandes.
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
    <section id="tu-grado" ref={seccion} className={`am-tg ${sale ? 'ya' : ''}`} data-piso={sale ? `${sale.papel} ${sale.sobre}` : undefined} style={{ '--p': sale ? sale.papel : '#fff', '--s': sale ? sale.sobre : 'var(--am-tinta)' }}>
      <Fondo color={sale ? sale.papel : '#ffffff'} hacia={[1, -0.35]} />
      <div className="am-tg-dice">
        <h2>¿En qué rama va el tuyo?</h2>
        <label className="am-tg-nombre"><span>¿Cómo se llama?</span><input value={nino.nombre} onChange={(ev) => alNino({ ...nino, nombre: ev.target.value.slice(0, 14) })} placeholder="Mía" autoComplete="off" spellCheck="false" /></label>
        <fieldset><legend>¿En qué año nació?</legend>
          <div className="am-tg-anios">{ANIOS.map(({ g: x, anio }) => <button key={x.id} type="button" aria-pressed={nino.anio === anio} style={{ '--q': x.papel, '--t': x.sobre }} onClick={() => escoge(anio, x.id)}><b>{anio}</b><Animal de={x.animal} className={x.animal} /></button>)}</div>
        </fieldset>
        <div className="am-tg-sale" aria-live="polite">
          {sale ? (
            <div key={sale.id}>
              <span className="am-tg-miss" style={{ background: sale.sobre === '#FFFFFF' ? sale.hondo : '#fff' }}><Retrato a={miss} alt={miss.nombre} /></span>
              <div>
                <h3>{nombre ? `${nombre} va` : 'Va'} con los {sale.plural.toLowerCase()}.</h3>
                <p>En agosto de 2027 le toca {sale.nombre} con {conQuien(miss)}. {quedan ? `${quedan === 1 ? 'Queda' : 'Quedan'} ${plural(quedan, 'lugar', 'lugares')}.` : 'El grupo está completo y hay lista de espera.'}</p>
                <p className="am-acciones"><button type="button" className="am-boton tinta" onClick={() => alVisita()}>Agenda una visita</button><button type="button" className="am-enlace" onClick={() => alGrado(sale.id)}>Qué se hace en {sale.nombre.split(' ')[0]}</button></p>
              </div>
            </div>
          ) : <p className="am-tg-pista">Escoge el año y te decimos su grado, quién le toca y si hay lugar.</p>}
        </div>
      </div>
      <div className="am-tg-cuelga">
        <div ref={ref} className="am-colgante">
          <svg className="am-cordon" viewBox="0 0 200 600" preserveAspectRatio="none" aria-hidden="true"><path className="v" d="M52 -20L100 588L148 -20" /><path className="lazo" d="M100 20C58 150 80 430 100 588C120 430 142 150 100 20" /></svg>
          <i className="am-gancho" />
          <div className="am-colgada" key={g.id}><Credencial e={e} tipo="alumno" de={de} plantilla="asomado" /></div>
        </div>
      </div>
      <span className="am-oculto">{grado(g.id).nombre}</span>
    </section>
  );
}
