import { useEffect, useRef, useState } from 'react';
import { ESCUELA, GRADOS, deClave, fechaLarga, mayus, proximosDe } from '../datos';
import { Animal, Hojas } from '../marca';
import { QUIETO, whats } from '../util';
import { KAIZEN, KaizenWordmark } from '../../kaizen/marca';

// Se entra nadando y se cierra en el agua: la invitación a venir y, abajo, las nueve hojas que caen y arman el logo.
export default function Pie({ alVisita, ir }) {
  const pie = useRef(null); const [cae, setCae] = useState(QUIETO); const sabados = proximosDe('visita', 2);
  useEffect(() => { const io = new IntersectionObserver(([x]) => { if (x.isIntersecting) { setCae(true); io.disconnect(); } }, { threshold: 0.35 }); io.observe(pie.current); return () => io.disconnect(); }, []);
  return (
    <>
      <section id="visita" className="am-vi" data-piso="#7FD0CC #15151A">
        <div className="am-vi-dice">
          <h2>Ven un día normal</h2>
          <p>Con clases, recreo y ruido. Es la única manera de saber si aquí van a estar bien.</p>
          <p className="am-acciones"><button type="button" className="am-boton tinta" onClick={alVisita}>Agenda una visita</button><a className="am-enlace" href={whats('', `Hola, quiero conocer ${ESCUELA.nombre}.`)} target="_blank" rel="noreferrer">Escríbenos por WhatsApp</a></p>
        </div>
        <dl>
          <div><dt>O un sábado de puertas abiertas</dt>{sabados.map((x) => <dd key={x.f}>{mayus(fechaLarga(deClave(x.f)).replace(/^sábado,? /, ''))}, de 10 a 1</dd>)}</div>
          <div><dt>Dónde</dt><dd>Calle del Amate 14</dd><dd>San Andrés Cholula, Puebla</dd></div>
          <div><dt>Recepción, de 7:30 a 3:00</dt><dd>{ESCUELA.telefono}</dd><dd>{ESCUELA.correo}</dd></div>
        </dl>
        <Animal de="ajolote" className="am-vi-ajolote" />
      </section>
      <footer ref={pie} className={`am-pie ${cae ? 'cae' : ''}`} data-piso="#15151A #fff">
        <div className="am-pie-logo"><Hojas size={100} colores={GRADOS.map((g) => (g.id === 'p5' ? g.color : g.papel))} titulo="Colegio Amate" /><b aria-hidden="true">Amate</b></div>
        <nav aria-label="Secciones">{[['arbol', 'Grados'], ['un-dia', 'Un día'], ['maestras', 'Maestras'], ['lugar', 'El lugar'], ['costos', 'Costos']].map(([id, n]) => <button key={id} type="button" onClick={() => ir(id)}>{n}</button>)}</nav>
        <p>{ESCUELA.nombre} es una escuela de ejemplo. Los niños, las maestras y las fotos no existen: son imágenes generadas para esta demo.</p>
        <a className="am-pie-kaizen" href={KAIZEN.sitio} target="_blank" rel="noreferrer">Developed by <KaizenWordmark height={13} /></a>
      </footer>
    </>
  );
}
