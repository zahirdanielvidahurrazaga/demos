import { CATEGORIAS, MENU, lasDe, sucursalDe } from './datos';
import { agotadoEn, cantidadDe, ponerAgotado, proveedorDe, proximaEntrega } from './operacion';
import { Panel } from './MarcoStaff';
import Envase from './Envase';
import { Vaso } from './marca';
import './piezas.css';

// Lo que hay en la barra, en sus envases, y lo que se acabó. La pregunta que contesta no es
// «cuánto hay» sino «¿llega a la siguiente entrega?».

const GRUPOS = [
  { id: 'ya', titulo: 'Esto se acaba primero', si: (i) => i.dias < 1.5 },
  { id: 'justo', titulo: 'No llega a la siguiente entrega', si: (i) => i.dias >= 1.5 && i.dias < i.ent.en },
  { id: 'bien', titulo: 'Alcanza bien', si: (i) => i.dias >= 1.5 && i.dias >= i.ent.en },
];
const cuantos = (d) => (d < 1 ? 'No alcanza para hoy' : d >= 7 ? 'Más de una semana' : `Para ${d.toFixed(1).replace('.0', '')} ${d.toFixed(1) === '1.0' ? 'día' : 'días'}`);

export function LoQueHay({ xs, suc, ir }) {
  const L = xs.map((i) => { const p = proveedorDe(i.id); return { ...i, p, ent: proximaEntrega(p) }; });
  return GRUPOS.map((g) => { const de = L.filter(g.si); return de.length ? (
    <Panel key={g.id} titulo={g.titulo} className={g.id === 'ya' ? 'mostaza' : ''}>
      <div className="bz-hay">
        {de.map((i) => (
          <article key={i.id} className={i.dias < 1 ? 'critico' : g.id}>
            <Envase ins={i.id} dias={i.dias} size={42} />
            <div className="bz-hay-nombre"><b>{i.nombre}</b><em>Quedan {cantidadDe(i.id, i.hay)}</em></div>
            <div className="bz-hay-dias">
              <b>{cuantos(i.dias)}</b>
              <span title={`Se van ${cantidadDe(i.id, i.uso * sucursalDe(suc).peso)} al día`}><i style={{ width: `${Math.min(100, (i.dias / 7) * 100)}%` }} />{i.ent.en < 7 && <u style={{ left: `${(i.ent.en / 7) * 100}%` }} />}</span>
            </div>
            <div className="bz-hay-surte"><b>{i.p.nombre}</b><em>Surte {i.ent.texto}</em></div>
            {g.id === 'bien' ? <span /> : <button type="button" className={`be-b ${g.id === 'ya' ? 'negro' : ''}`} onClick={() => (g.id === 'ya' ? ir('barras', 'hay') : ir('inventario', 'compras'))}>{g.id === 'ya' ? 'Pedir a otra barra' : 'Ver qué comprar'}</button>}
          </article>
        ))}
      </div>
      {g.id === 'justo' && <p className="bs-nota">La raya marca el día en que vuelve a surtir su proveedor. Lo que no la alcanza se acaba antes.</p>}
    </Panel>
  ) : null; });
}

export function Agotados({ e, suc, quien }) {
  const apagadas = MENU.filter((m) => e.agotados[`${suc}:${m.id}`] || agotadoEn(e, suc, m.id)).length;
  return (
    <Panel titulo={apagadas ? `${apagadas} ${apagadas === 1 ? 'bebida apagada' : 'bebidas apagadas'}` : 'Todo el menú está disponible'} nota="Lo que apagues deja de venderse en la caja y en la app de los socios al momento.">
      <div className="bz-agotados">
        {CATEGORIAS.map((c) => { const L = MENU.filter((m) => m.cat === c.id); return L.length ? (
          <section key={c.id}><h3>{c.nombre}</h3>
            {L.map((m) => { const manual = !!e.agotados[`${suc}:${m.id}`]; const solo = !manual && agotadoEn(e, suc, m.id); return (
              <div key={m.id} className={manual || solo ? 'apagada' : ''}><i><Vaso v={m.v} size={26} logo={false} /></i><div><b>{m.nombre}</b>{(manual || solo) && <em>{solo ? 'Se apagó sola: falta un insumo' : `Desde ${lasDe(e.agotados[`${suc}:${m.id}`])}`}</em>}</div><button type="button" role="switch" className="be-sw" aria-checked={!manual && !solo} disabled={solo} aria-label={`${m.nombre} disponible`} onClick={() => ponerAgotado(m.id, suc, !manual, quien)} /></div>
            ); })}
          </section>
        ) : null; })}
      </div>
    </Panel>
  );
}
