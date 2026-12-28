import { enterarse, grado, meToca } from '../datos';
import { Amigo } from '../marca';
import { Vacio } from '../comun';

export default function AvisosApp({ e, hijos }) {
  const l = e.avisos.filter((x) => meToca(x, hijos));
  return (
    <section className="cc-fa-buzon">
      <h1>Avisos</h1>
      <ul>
        {l.map((x) => { const g = grado(x.para); const todos = g.id !== x.para; const ya = e.enterado[x.id]; const quien = todos ? null : hijos.find((h) => h.grado === x.para); return (
          <li key={x.id} style={{ '--p': todos ? 'var(--cc-sol)' : g.papel }}>
            <header><Amigo de={todos ? 'grillo' : g.animal} cara /><p><b>{x.de}</b><small>{quien ? `Para el grupo de ${quien.nombre}` : 'Para toda la escuela'}. {x.hace}</small></p></header>
            {x.foto && <img src={`/escuela/img/${x.foto}-c.webp`} alt="" loading="lazy" className="foto" />}
            <h2>{x.titulo}</h2><p>{x.texto}</p>
            {x.pide && <button type="button" className={`cc-boton chico ${ya ? 'claro' : 'sol'}`} disabled={!!ya} onClick={() => enterarse(x.id)}>{ya ? 'Ya lo leíste' : 'Enterada'}</button>}
          </li>
        ); })}
      </ul>
      {!l.length && <Vacio titulo="Sin avisos">Cuando la escuela mande algo te llega aquí.</Vacio>}
    </section>
  );
}
