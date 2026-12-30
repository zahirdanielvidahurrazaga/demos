import { useEffect, useRef, useState } from 'react';
import { Check, ChevronLeft, Copy, Minus, Plus, Share2, ShoppingBag, Ticket, X } from 'lucide-react';
import { toque } from '../../../arda/app/nativo';
import { SUCURSALES, pesos } from '../../sucursales';
import { EJERCICIOS } from '../datos';
import { useSeguimiento } from '../almacen';
import { CLIP } from '../videos';
import { FOTO, PREMIO, PROD, PRODUCTOS, TIPOS, bolsaDe, codigoDe, compra, comprados, conQuePaga, cuanto, cuantos, mete, nombraTodo, ponCuantos, ponCupon, porEntregar, revisa, sub } from '../tienda';
import { Interruptor } from '../Nativo';
import Cupon from '../Cupon';
import '../tienda.css';

// LA TIENDA EN LA APP: se escoge, se paga con la tarjeta de la membresía y se recoge en recepción con el mismo pase. Los programas se abren aquí mismo. Es una compra de prueba.
function Uno({ p, yo, s, alVer, alBolsa }) {
  const [talla, setTalla] = useState(p.tallas?.[1]); const [va, setVa] = useState(0); const prog = p.tipo === 'programa'; const suyo = prog && comprados(s, yo.id).includes(p.id); const quedan = s.tienda.hay[p.id]?.[yo.suc]; const ya = bolsaDe(s, yo.id).some((l) => l.id === p.id && l.talla === talla); const enBolsa = bolsaDe(s, yo.id).filter((l) => l.id === p.id).reduce((n, l) => n + l.n, 0);
  return (
    <div className="ct-uno"><figure><img src={FOTO(p)} alt={p.nombre} />{va > 0 && <img key={va} className="ct-vuela" src={FOTO(p)} alt="" />}</figure>
      <h1>{p.nombre}</h1><strong>{pesos(p.precio)}</strong><p>{p.dice}</p>
      {p.tallas && <div className="ct-tallas" role="group" aria-label="Talla">{p.tallas.map((t) => <button key={t} type="button" aria-pressed={talla === t} onClick={() => { toque(); setTalla(t); }}>{t}</button>)}</div>}
      {prog && <section className="ct-dias"><h2>{p.semanas} semanas, {p.dias.length} sesiones por semana</h2>{p.dias.map(([t, ejs]) => <div key={t}><b>{t}</b><ul>{ejs.map((e) => <li key={e}>{suyo ? <button type="button" onClick={() => alVer(e)}><img src={`${CLIP(e)}.webp`} alt="" />{EJERCICIOS[e].nombre}</button> : <span><img src={`${CLIP(e)}.webp`} alt="" />{EJERCICIOS[e].nombre}</span>}</li>)}</ul></div>)}</section>}
      <footer>{suyo ? <p><Check size={18} strokeWidth={3} />Ya es tuyo. Toca un ejercicio para ver su video.</p> : prog && ya ? <button type="button" className="sc-boton" onClick={alBolsa}>Ver mi bolsa</button> : <><button type="button" className="sc-boton" disabled={!prog && enBolsa >= quedan} onClick={() => { toque(); mete(yo.id, p.id, talla); setVa(va + 1); }}>{ya ? 'Agregar otro' : 'Agregar a la bolsa'}</button>{!prog && <span>{!quedan ? `Agotado en ${SUCURSALES[yo.suc].nombre}` : quedan <= 3 ? `Quedan ${quedan} en ${SUCURSALES[yo.suc].nombre}` : `Lo recoges en ${SUCURSALES[yo.suc].nombre}`}</span>}</>}</footer></div>
  );
}
function Bolsa({ yo, s, alListo, alCupones, alTienda }) {
  const b = bolsaDe(s, yo.id); const cod = s.tienda.cupon[yo.id]; const [escribe, setEscribe] = useState(''); const [mal, setMal] = useState(''); const [conSaldo, setConSaldo] = useState(true); const [va, setVa] = useState(false); const saldo = s.tienda.saldo[yo.id] || 0; const quien = { ...yo, de: yo.suc }; const q = cuanto(s, b, cod, quien, conSaldo); const con = conQuePaga(s, yo.id); const fisico = b.some((l) => PROD[l.id].tipo !== 'programa');
  if (!b.length) return <div className="ct-vacia"><ShoppingBag size={34} strokeWidth={1.6} /><h1>Tu bolsa está vacía</h1><button type="button" className="sc-boton" onClick={alTienda}>Ver la tienda</button></div>;
  const pon = (e) => { e.preventDefault(); const r = revisa(s, escribe, b, quien); if (r.mal) { setMal(r.mal); return; } toque(); ponCupon(yo.id, r.c.id); setEscribe(''); setMal(''); };
  return (
    <div className="ct-bolsa"><h1>Tu bolsa</h1>
      <ul>{b.map((l, i) => { const p = PROD[l.id]; const tope = s.tienda.hay[l.id]?.[yo.suc] ?? 1; return <li key={`${l.id}${l.talla || ''}`}><img src={FOTO(p)} alt="" /><div><b>{p.nombre}</b><span>{l.talla ? `Talla ${l.talla}` : p.semanas ? `${p.semanas} semanas` : pesos(p.precio)}</span>{p.tipo === 'programa' ? <button type="button" className="texto" onClick={() => ponCuantos(yo.id, i, 0)}>Quitar</button> : <span className="ct-mas"><button type="button" aria-label={`Uno menos de ${p.nombre}`} onClick={() => { toque(); ponCuantos(yo.id, i, l.n - 1); }}><Minus size={17} /></button><b>{l.n}</b><button type="button" aria-label={`Uno más de ${p.nombre}`} disabled={l.n >= tope} onClick={() => { toque(); ponCuantos(yo.id, i, l.n + 1); }}><Plus size={17} /></button></span>}</div><strong>{pesos(p.precio * l.n)}</strong></li>; })}</ul>
      {cod && q.c && !q.mal ? <Cupon c={q.c} nota={`Te ahorra ${pesos(q.menos)}`}><button type="button" className="bo-x" aria-label="Quitar el cupón" onClick={() => ponCupon(yo.id, null)}><X size={18} /></button></Cupon> : <form className="ct-cupon" onSubmit={pon}><input value={escribe} onChange={(e) => { setEscribe(e.target.value); setMal(''); }} placeholder="Código de cupón" aria-label="Código de cupón" autoCapitalize="characters" autoComplete="off" spellCheck={false} />{escribe ? <button type="submit">Aplicar</button> : <button type="button" onClick={alCupones}><Ticket size={18} />Ver mis cupones</button>}</form>}
      {(mal || (cod && q.mal)) && <p role="alert" className="ct-mal">{mal || q.mal}</p>}
      {saldo > 0 && <Interruptor si={conSaldo} alCambiar={setConSaldo} nota="Te lo ganaste por invitar a alguien">Usar mis {pesos(saldo)} a favor</Interruptor>}
      <dl><div><dt>Subtotal</dt><dd>{pesos(sub(b))}</dd></div>{q.menos > 0 && <div><dt>Cupón {q.c.id}</dt><dd>−{pesos(q.menos)}</dd></div>}{q.saldo > 0 && <div><dt>Saldo a favor</dt><dd>−{pesos(q.saldo)}</dd></div>}<div><dt>Total</dt><dd>{pesos(q.total)}</dd></div></dl>
      <button type="button" className="sc-boton" disabled={va} onClick={() => { toque(); setVa(true); setTimeout(() => alListo(compra(quien, b, { cupon: cod, conSaldo })), 1300); }}>{va ? <i className="ct-gira" /> : q.total ? `Pagar ${pesos(q.total)}` : 'Confirmar pedido'}</button>
      <p className="ct-chico">{con ? `Se paga con tu ${con}. ` : 'Se paga en recepción al recogerlo. '}{fisico ? `Lo recoges en ${SUCURSALES[yo.suc].nombre}. ` : ''}Es una compra de prueba, no se cobra nada.</p></div>
  );
}
function Listo({ id, s, yo, alPase, alTienda, alVer }) {
  const p = s.tienda.pedidos.find((x) => x.id === id); const prog = p?.lineas.find((l) => PROD[l.id].tipo === 'programa'); const recoge = p?.lineas.some((l) => PROD[l.id].tipo !== 'programa'); if (!p) return null;
  return <div className="ct-listo"><i><Check size={42} strokeWidth={3} /></i><h1>Listo, ya es tuyo</h1><p>{nombraTodo(p)}. {pesos(p.total)}, pedido {p.id}.</p>{recoge && <><p>Pasa tu código en recepción de {SUCURSALES[yo.suc].nombre} y te lo entregan.</p><button type="button" className="sc-boton" onClick={alPase}>Ver mi código</button></>}{prog && <button type="button" className={`sc-boton ${recoge ? 'claro' : ''}`} onClick={() => alVer(prog.id)}>Abrir mi programa</button>}<button type="button" className="sc-boton claro" onClick={alTienda}>Seguir viendo</button></div>;
}
export function Cupones({ yo, s, alUsar }) {
  const [ya, setYa] = useState(false); const mio = codigoDe(yo); const quien = { ...yo, de: yo.suc }; const inv = s.tienda.invitados.filter((x) => x.por === yo.id); const texto = `Te invito a entrenar en ${SUCURSALES[yo.suc].nombre}. Tu primera clase es gratis con mi código ${mio}.`;
  const manda = async () => { toque(); try { if (navigator.share && window.matchMedia('(max-width: 600px)').matches) await navigator.share({ text: texto }); else { await navigator.clipboard.writeText(texto); setYa(true); } } catch { /* cerró la hoja de compartir */ } };
  const L = s.tienda.cupones.filter((c) => c.activo && !(c.racha && yo.racha < c.racha)).map((c) => ({ c, usado: s.tienda.pedidos.some((p) => p.cupon === c.id && p.quien.id === quien.id) }));
  return (
    <div className="ct-cupones"><h1>Cupones</h1>
      <section className="ct-invita"><h2>Invita a alguien</h2><p>Su primera clase es gratis. Cuando se inscribe, te abonamos {pesos(PREMIO)} para la tienda.</p><b>{mio}</b><button type="button" className="sc-boton" onClick={manda}>{ya ? <Copy size={18} /> : <Share2 size={18} />}{ya ? 'Mensaje copiado' : 'Compartir mi código'}</button>
        {inv.length > 0 && <ul>{inv.map((x) => <li key={x.n}><b>{x.nombre}</b><span>{x.estado === 'inscrito' ? `Se inscribió, ganaste ${pesos(PREMIO)}` : 'Ya vino a su primera clase'}</span></li>)}</ul>}{s.tienda.saldo[yo.id] > 0 && <p className="ct-saldo">Tienes <b>{pesos(s.tienda.saldo[yo.id])}</b> a favor</p>}</section>
      {L.map(({ c, usado }) => <Cupon key={c.id} c={c} usado={usado} nota={usado ? 'Ya lo usaste' : c.racha ? `Por tus ${yo.racha} semanas seguidas` : undefined}>{!usado && <button type="button" onClick={() => { toque(); ponCupon(yo.id, c.id); alUsar(c); }}>Usar</button>}</Cupon>)}{!L.length && <p>Por ahora no hay cupones.</p>}</div>
  );
}

export default function Tienda({ yo, empieza = 'lista', alCerrar, alPase, alVideo }) {
  const s = useSeguimiento(); const [pila, setPila] = useState(empieza === 'cupones' ? [{ k: 'cupones' }] : [{ k: 'lista' }]); const [de, setDe] = useState('todo'); const ve = pila[pila.length - 1]; const ir = (k, x) => setPila([...pila, { k, x }]); const atras = () => (pila.length > 1 ? setPila(pila.slice(0, -1)) : alCerrar()); const n = cuantos(bolsaDe(s, yo.id)); const arriba = useRef(null); const espera = porEntregar(s, yo.id); const casa = () => setPila([{ k: 'lista' }]);
  useEffect(() => { arriba.current?.scrollTo({ top: 0 }); }, [pila.length]);
  const L = PRODUCTOS.filter((p) => de === 'todo' || p.tipo === de); const mios = comprados(s, yo.id);
  return (
    <section className="ct" role="dialog" aria-modal="true" aria-label="Tienda"><header><button type="button" aria-label="Regresar" onClick={atras}><ChevronLeft size={26} strokeWidth={2.2} /></button>{ve.k !== 'bolsa' && ve.k !== 'listo' && <button key={n} type="button" className="ct-ver" aria-label={`Tu bolsa, ${n} ${n === 1 ? 'cosa' : 'cosas'}`} onClick={() => ir('bolsa')}><ShoppingBag size={21} />{n > 0 && <em>{n}</em>}</button>}</header>
      <div data-rollo ref={arriba} className="ct-in" key={`${pila.length}${ve.k}${ve.x || ''}`}>
        {ve.k === 'uno' ? <Uno p={PROD[ve.x]} yo={yo} s={s} alVer={alVideo} alBolsa={() => ir('bolsa')} /> : ve.k === 'bolsa' ? <Bolsa yo={yo} s={s} alCupones={() => ir('cupones')} alTienda={casa} alListo={(id) => setPila([{ k: 'lista' }, { k: 'listo', x: id }])} /> : ve.k === 'listo' ? <Listo id={ve.x} s={s} yo={yo} alPase={alPase} alTienda={casa} alVer={(id) => setPila([{ k: 'lista' }, { k: 'uno', x: id }])} /> : ve.k === 'cupones' ? <Cupones yo={yo} s={s} alUsar={(c) => { if (bolsaDe(s, yo.id).length) ir('bolsa'); else { setDe(c.para === 'todo' ? 'todo' : c.para); setPila([{ k: 'lista' }]); } }} />
          : <><h1>Tienda</h1>{espera.length > 0 && <p className="ct-espera"><b>Tienes un pedido por recoger</b>{nombraTodo(espera[0])}. Pasa tu código en recepción.</p>}
            <button type="button" className="ct-promo" onClick={() => ir('cupones')}><Ticket size={22} /><span><b>Cupones e invitaciones</b>{s.tienda.saldo[yo.id] > 0 ? `Tienes ${pesos(s.tienda.saldo[yo.id])} a favor` : `Gana ${pesos(PREMIO)} por cada invitado`}</span></button>
            <nav aria-label="Qué ver">{[['todo', 'Todo'], ...TIPOS].map(([k, t]) => <button key={k} type="button" aria-pressed={de === k} onClick={() => { toque(); setDe(k); }}>{t}</button>)}</nav>
            <ul key={de}>{L.map((p) => { const q = s.tienda.hay[p.id]?.[yo.suc]; return <li key={p.id} className={p.tipo === 'programa' ? 'prog' : ''}><button type="button" onClick={() => { toque(); ir('uno', p.id); }}><img src={FOTO(p)} alt="" loading="lazy" /><b>{p.nombre}</b><span>{mios.includes(p.id) ? 'Ya es tuyo' : pesos(p.precio)}</span>{p.semanas ? <em>{p.semanas} semanas</em> : q === 0 ? <em>Agotado</em> : q <= 2 ? <em>{q === 1 ? 'Queda 1' : `Quedan ${q}`}</em> : null}</button></li>; })}</ul></>}
      </div></section>
  );
}
