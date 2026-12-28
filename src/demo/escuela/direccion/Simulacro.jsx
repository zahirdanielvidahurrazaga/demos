import { useState } from 'react';
import { Check, HeartPulse, Printer } from 'lucide-react';
import { ESCUELA, GRADOS, HOY, adulto, alumnosDe, completo, dia, fechaLarga, horaAmPm, mayus, plural, titular } from '../datos';
import { Amigo, Logo } from '../marca';
import { Ventana } from '../comun';
import Imprenta from '../imprenta';
import './papeles.css';

// SI HAY QUE SALIR — sismo, humo o simulacro: cuántos hay adentro en este minuto, grupo por grupo, y quién falta de contar.
// La lista impresa trae a quién llamar y quién necesita su medicina, por si allá afuera no hay señal.
const adentroDe = (e, min) => GRADOS.map((g) => { const l = alumnosDe(e).filter((a) => a.grado === g.id).map((a) => ({ a, d: dia(e, a, min) })); return { g, miss: titular(g.id), estan: l.filter((x) => x.d.entro !== null && x.d.salio === null).map((x) => x.a), no: l.filter((x) => x.d.entro === null || x.d.salio !== null).map((x) => x.a) }; });

function Lista({ e, grupos, min, total }) {
  const hojas = [grupos.slice(0, 3), grupos.slice(3, 6), grupos.slice(6)];
  return hojas.map((h, i) => (
    <div key={i} className="cc-hojacarta cc-simu-papel">
      <header><Logo size={24} /><p><b>Quién está adentro</b><br />{mayus(fechaLarga(HOY))}, {horaAmPm(min)}. {total} en toda la escuela</p><em>Hoja {i + 1} de 3</em></header>
      {h.map(({ g, miss, estan, no }) => (
        <section key={g.id} style={{ '--p': g.claro }}>
          <h2>{g.nombre}<span>{miss.nombre}</span><b>{estan.length}</b></h2>
          <ul>{estan.map((a) => { const t = adulto(e, a.tutor); return <li key={a.id}><i /><b>{completo(a)}</b><span>{t?.nombre.split(' ').slice(0, 2).join(' ')}, {t?.tel}</span><em>{a.salud}</em></li>; })}</ul>
          {no.length > 0 && <p>No {no.length === 1 ? 'está' : 'están'} en la escuela: {no.map((a) => a.nombre).join(', ')}.</p>}
        </section>
      ))}
    </div>
  ));
}

export default function Simulacro({ e, min, alCerrar }) {
  const [fijo] = useState(() => ({ min, grupos: adentroDe(e, min) })); const [ya, setYa] = useState([]); const [papel, setPapel] = useState(false);   // se congela al abrir: en plena salida la lista no debe moverse sola
  const { grupos } = fijo; const con = grupos.filter((x) => x.estan.length); const total = grupos.reduce((n, x) => n + x.estan.length, 0); const van = con.filter((x) => ya.includes(x.g.id)).reduce((n, x) => n + x.estan.length, 0); const todos = total > 0 && van === total;
  return (
    <Ventana titulo="Si hay que salir" sub={`A las ${horaAmPm(fijo.min)} hay ${plural(total, 'niño', 'niños')} en ${ESCUELA.nombre}. Toca cada grupo cuando ya esté completo afuera.`} alCerrar={alCerrar} ancho={880} className="cc-simu"
      pie={<><p className={todos ? 'todos' : ''}><b key={van}>{van}</b> de {total}{todos ? '. Ya están todos afuera' : ' afuera'}</p><button type="button" className="cc-boton claro" onClick={() => setPapel(true)} disabled={papel}><Printer size={18} /> Imprimir la lista</button></>}>
      <ul className="cc-simu-grupos">
        {grupos.map(({ g, miss, estan }) => { const listo = ya.includes(g.id); const salud = estan.filter((a) => a.salud); return (
          <li key={g.id}><button type="button" aria-pressed={listo} disabled={!estan.length} style={{ '--p': g.claro }} onClick={() => setYa(listo ? ya.filter((x) => x !== g.id) : [...ya, g.id])}>
            <Amigo de={g.animal} cara /><span><b>{g.nombre}</b><small>{miss.corto}</small></span><em>{listo ? <Check size={26} strokeWidth={4} /> : estan.length}</em>
            {salud.length > 0 && <span className="cc-simu-salud"><HeartPulse size={16} />{salud.map((a) => `${a.nombre}: ${a.salud.toLowerCase()}`).join(', ')}</span>}
          </button></li>
        ); })}
      </ul>
      {papel && <Imprenta alTerminar={() => setPapel(false)}><Lista e={e} grupos={grupos} min={fijo.min} total={total} /></Imprenta>}
    </Ventana>
  );
}
