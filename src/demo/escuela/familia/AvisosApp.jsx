import { enterarse, grado, meToca } from '../datos';
import { Animal, Hojas } from '../marca';

export default function AvisosApp({ e, hijos }) {
  const l = e.avisos.filter((x) => meToca(x, hijos));
  return (
    <section className="am-fa-buzon">
      <h1>Avisos</h1>
      <ul>
        {l.map((x) => { const g = grado(x.para); const todos = g.id !== x.para; const ya = e.enterado[x.id]; const quien = todos ? null : hijos.find((h) => h.grado === x.para); return (
          <li key={x.id}>
            {x.foto && <img src={`/escuela/img/${x.foto}-c.webp`} alt="" loading="lazy" />}
            <header><span style={{ background: todos ? 'var(--am-azul)' : g.papel }}>{todos ? <Hojas size={22} color="#fff" /> : <Animal de={g.animal} />}</span><p><b>{x.de}</b><small>{quien ? `Para el grupo de ${quien.nombre}` : 'Para toda la escuela'}. {x.hace}</small></p></header>
            <h2>{x.titulo}</h2><p>{x.texto}</p>
            {x.pide && <button type="button" className={`am-boton ${ya ? 'claro' : ''}`} disabled={!!ya} onClick={() => enterarse(x.id)}>{ya ? 'Ya lo leíste' : 'Enterado'}</button>}
          </li>
        ); })}
      </ul>
    </section>
  );
}
