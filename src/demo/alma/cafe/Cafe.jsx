import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, ChevronLeft, Coffee, Gift, House, Receipt, ShoppingBag, Star } from 'lucide-react';
import './cafe.css';
import { useAuth } from '../../../context/AuthContext';
import { Pantalla } from '../movil/Capas';
import { Paginas, Pestana } from '../movil/Paginas';
import { quieto, toque } from '../movil/gestos';
import { diaTexto } from '../datos';
import { ESTADOS, META_PUNTOS, enCurso, fotoDe, pesos, resumenDe, ritmoCafe, useCarrito, useCatalogo, usePuntos } from './datos';
import { Foto, Sello } from './Piezas';
import { vuela } from './vuela';
import Producto from './Producto';
import Carrito from './Carrito';
import Seguimiento from './Seguimiento';

// CAFÉ ALMA: la cafetería de la clienta en el estilo «A tu ritmo», con la misma barra, las mismas pestañas que se deslizan y las mismas
// pantallas que el resto de la app (movil/). Un producto nace de su renglón, el carrito es una hoja y el pedido se ve llenarse en su vaso.
// Mantiene todo lo de Cafeteria.jsx de Be Fit: novedades, menú con opciones y notas, regalo, hora de recoger, popote, tarjeta o
// efectivo, los 5 segundos para arrepentirse, puntos, regalos, historial y seguimiento en vivo.

const IDS = ['inicio', 'menu', 'puntos', 'pedidos'];
const ya = () => Date.now();
const saludo = () => { const h = new Date().getHours(); return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'; };

export default function Cafe({ cfg, abierta, alCerrar, alFin, misPedidos }) {
  const { user, profileName, cafeProducts, cafeProductsLoaded } = useAuth();
  const { portadas, grupos, productos, secciones } = useCatalogo(cafeProducts); const puntos = usePuntos(user?.id); const carrito = useCarrito(cafeProducts);
  const { pedidos, activos, recarga } = misPedidos;
  const [pag, setPag] = useState('inicio'); const [chica, setChica] = useState(false); const [verCarrito, setVerCarrito] = useState(false);
  const [producto, setProducto] = useState(null); const [sigue, setSigue] = useState(null);   // { p | id, origen, k }
  const [todas, setTodas] = useState(false); useEffect(() => { const t = setTimeout(() => setTodas(true), 520); return () => clearTimeout(t); }, []);
  const vaso = carrito.lineas[0] && fotoDe(productos.find((p) => p.id === carrito.lineas[0].product_id) || carrito.lineas[0]).src?.match(/cafe\/(avena|matcha|coldbrew|rojos|verde)\.webp/)?.[1]; useEffect(() => { if (vaso) new Image().src = `/alma/cafe/llena-${vaso}.webp`; }, [vaso]);   // el vaso del pedido se va bajando desde el carrito
  const raiz = useRef(null); const regresaAlCarrito = useRef(false); const nombre = (profileName || '').split(' ')[0];
  const abreProducto = (p, e) => setProducto({ p, origen: e?.currentTarget || null, k: Date.now() });
  const abrePedido = (id, e) => setSigue({ id, origen: e?.currentTarget || null, k: Date.now() });
  const agrega = (linea, img) => {
    toque(18); const volver = regresaAlCarrito.current; regresaAlCarrito.current = false; carrito.agrega(linea); vuela(img, raiz.current?.querySelector('[data-boton="carrito"] svg')); setProducto(null); if (volver) setTimeout(() => setVerCarrito(true), 620);
  };
  const botones = useMemo(() => [{ id: 'inicio', texto: 'Inicio', Icono: House }, { id: 'menu', texto: 'Menú', Icono: Coffee }, { id: 'carrito', texto: 'Carrito', Icono: ShoppingBag, cuenta: carrito.n }, { id: 'puntos', texto: 'Puntos', Icono: Star }, { id: 'pedidos', texto: 'Pedidos', Icono: Receipt, cuenta: pag === 'pedidos' ? 0 : activos.length }], [carrito.n, activos.length, pag]);
  const llego = async (id) => { const l = await recarga(); const o = l.find((x) => x.id === id) || l[0]; setVerCarrito(false); carrito.vacia(); setPag('pedidos'); if (o) setTimeout(() => abrePedido(o.id), 380); };
  const pideMas = (p) => { regresaAlCarrito.current = true; setVerCarrito(false); setTimeout(() => abreProducto(p), 160); };

  const tab = (id, titulo, hijo, op = {}) => <Pestana key={id} on={pag === id} titulo={titulo} alRodar={setChica} {...op}>{(todas || pag === id) && hijo}</Pestana>;
  const capa = document.getElementById('alma-pantallas');
  return (
    <>
      <Pantalla libre abierta={abierta} alCerrar={alCerrar} alFin={alFin} titulo={cfg.nombreCafeteria || 'Cafetería'} className="cafe">
        <div ref={raiz} className="ak-fondo">
          <Paginas ids={IDS} botones={botones} nombre="Cafetería" vista={pag} alIr={setPag} alMedio={() => setVerCarrito(true)} chica={chica} alRodar={setChica} sale>
            {tab('inicio', null, <Inicio {...{ cfg, nombre, activo: activos[0], portadas, secciones, puntos }} alSalir={alCerrar} alIr={setPag} alAbrir={abreProducto} alVer={abrePedido} />, { actualiza: true })}
            {tab('menu', 'Menú', <Menu secciones={secciones} cargando={!cafeProductsLoaded && !productos.length} alAbrir={abreProducto} />)}
            {tab('puntos', 'Puntos', <Puntos {...puntos} alIr={setPag} />)}
            {tab('pedidos', 'Pedidos', <Pedidos pedidos={pedidos} alAbrir={abrePedido} alIr={setPag} />, { actualiza: true })}
          </Paginas>
        </div>
      </Pantalla>
      {capa && createPortal(<><Producto dato={producto} grupos={grupos} alCerrar={() => { setProducto(null); if (regresaAlCarrito.current) { regresaAlCarrito.current = false; setTimeout(() => setVerCarrito(true), 420); } }} alAgregar={agrega} /><Seguimiento dato={sigue} pedidos={pedidos} productos={cafeProducts || []} alCerrar={() => setSigue(null)} /></>, capa)}
      <Carrito abierta={verCarrito} alCerrar={() => setVerCarrito(false)} carrito={carrito} productos={productos} user={user} alPedirMas={pideMas} alMenu={() => { setVerCarrito(false); setPag('menu'); }} alListo={llego} />
    </>
  );
}

// ── inicio ──
function Inicio({ cfg, nombre, activo, portadas, secciones, puntos, alSalir, alIr, alAbrir, alVer }) {
  const especiales = secciones.find((s) => s.id === 'temporada')?.items || []; const resto = secciones.filter((s) => s.id !== 'temporada').flatMap((s) => s.items.slice(0, 2)); const vitrina = [...especiales, ...resto];
  const e = activo && ESTADOS[activo.status]; const falta = META_PUNTOS - puntos.tiene;
  return (
    <>
      <section className="ak-hoy cf-hoy" data-ritmo="soltar">
        <picture data-y=""><img src="/alma/cafe/portada.webp" alt="" /></picture>
        <header className="ak-cab"><button type="button" className="ak-ico" aria-label="Regresar" onClick={alSalir} style={{ marginLeft: -12 }}><ChevronLeft size={27} strokeWidth={2.4} /></button><b>{cfg.nombreCafeteria || 'Cafetería'}</b></header>
        <div className="ak-hoy-txt">
          <small>{activo ? 'Tu pedido' : `${saludo()}, ${nombre}`}</small>
          <h1>{activo ? e.titulo : '¿Qué se te antoja?'}</h1>
          {activo && <p className="ak-hoy-dato"><span>{resumenDe(activo)}</span></p>}
          <div className="ak-acciones" style={{ marginTop: activo ? 0 : 14 }}>{activo ? <><button type="button" className="ak-boton marca" style={{ flex: 1 }} onClick={() => alVer(activo.id)}>Ver mi pedido</button><button type="button" className="ak-boton acento" onClick={() => alIr('menu')}>Menú</button></> : <button type="button" className="ak-boton marca ancho" onClick={() => alIr('menu')}>Ver el menú</button>}</div>
        </div>
      </section>
      <div className="ak-pag" style={{ paddingTop: 0 }}>
        {vitrina.length > 0 && <><div className="ak-fila-t"><h2 className="ak-h2">Para pedir ahora</h2></div>
          <div className="cf-vitrina">{vitrina.map((p) => <button key={p.id} type="button" className="cf-tarjeta" data-ritmo={ritmoCafe(p)} onClick={(ev) => alAbrir(p, ev)}><Foto p={p} /><b>{p.name}</b><span>{pesos(p.price)}</span></button>)}</div></>}
        <Novedades portadas={portadas} alIr={alIr} />
        <button type="button" className="cf-puntos" onClick={() => alIr('puntos')}><b>{puntos.tiene}</b><span><strong>{puntos.regalos ? `Tienes ${puntos.regalos === 1 ? 'un regalo' : `${puntos.regalos} regalos`} por canjear` : falta === 1 ? 'Te falta una compra para tu regalo' : `Te faltan ${falta} compras para tu regalo`}</strong><small>{puntos.tiene} de {META_PUNTOS} puntos</small></span><ArrowRight size={22} /></button>
      </div>
    </>
  );
}

/** Las portadas que sube el estudio. Se pasan con el dedo; si hay varias, avanzan solas cada 5 segundos. */
function Novedades({ portadas, alIr }) {
  const fila = useRef(null); const [i, setI] = useState(0); const n = portadas.length; const tocada = useRef(0);
  const sigue = useEffectEvent(() => { const f = fila.current; if (!f || Date.now() - tocada.current < 6000 || quieto()) return; const k = (i + 1) % n; f.scrollTo({ left: f.children[k].offsetLeft - f.children[0].offsetLeft, behavior: 'smooth' }); });
  useEffect(() => { if (n < 2) return undefined; const t = setInterval(() => sigue(), 5000); return () => clearInterval(t); }, [n]);
  if (!n) return null;
  return (
    <><div className="ak-fila-t"><h2 className="ak-h2">Novedades</h2>{n > 1 && <span className="cf-rayas" aria-hidden="true">{portadas.map((c, k) => <i key={c.id} data-si={k === i} />)}</span>}</div>
      <div ref={fila} className="cf-novedades" data-una={n === 1} onPointerDown={() => { tocada.current = Date.now(); }} onScroll={(e) => { const f = e.currentTarget; setI(Math.round(f.scrollLeft / Math.max(1, f.firstElementChild.offsetWidth + 10))); }}>{portadas.map((c) => <Portada key={c.id} c={c} alIr={alIr} />)}</div></>
  );
}
function Portada({ c, alIr }) {
  const [mal, setMal] = useState(false);
  return <button type="button" className="cf-novedad" data-ritmo="activar" onClick={() => alIr('menu')}>{c.image_url && !mal ? <img src={c.image_url} alt="" onError={() => setMal(true)} /> : <span className="cf-foto" data-bulto="true"><img src="/alma/cafe/matcha.webp" alt="" /></span>}<span>{c.eyebrow && <small>{c.eyebrow.toLowerCase().replace(/^./, (x) => x.toUpperCase())}</small>}{c.title && <b>{c.title}</b>}<i className="ak-boton marca chico">{c.cta || 'Ver el menú'}</i></span></button>;
}

// ── menú: todo en una sola página; arriba se brinca de una parte a otra ──
function Menu({ secciones, cargando, alAbrir }) {
  const caja = useRef(null); const [en, setEn] = useState(null); const activa = en && secciones.some((s) => s.id === en) ? en : secciones[0]?.id; const yendo = useRef(0);
  const mira = useEffectEvent(() => { if (ya() < yendo.current) return; const r = caja.current.closest('.ak-rollo'); const y = r.getBoundingClientRect().top + r.clientHeight * 0.36; let id = secciones[0]?.id; caja.current.querySelectorAll('[data-parte]').forEach((s) => { if (s.getBoundingClientRect().top < y) id = s.dataset.parte; }); if (r.scrollTop + r.clientHeight > r.scrollHeight - 4) id = secciones.at(-1)?.id; if (id !== activa) setEn(id); });
  useEffect(() => { const r = caja.current.closest('.ak-rollo'); const f = () => mira(); r.addEventListener('scroll', f, { passive: true }); return () => r.removeEventListener('scroll', f); }, []);
  const va = (id) => { const r = caja.current.closest('.ak-rollo'); const s = caja.current.querySelector(`[data-parte="${id}"]`); const k = r.clientWidth / r.getBoundingClientRect().width; toque(8); setEn(id); yendo.current = ya() + 800; r.scrollTo({ top: Math.max(0, r.scrollTop + (s.getBoundingClientRect().top - r.getBoundingClientRect().top) * k - 150), behavior: quieto() ? 'auto' : 'smooth' }); };
  return (
    <div ref={caja} className="ak-pag cf-menu">
      <h1 className="ak-h1 ak-crece">Menú</h1>
      <div className="cf-partes" role="tablist">{secciones.map((s) => <button key={s.id} type="button" role="tab" aria-selected={s.id === activa} data-ritmo={s.ritmo} onClick={() => va(s.id)}>{s.nombre}</button>)}</div>
      {cargando && <div className="ak-vacio"><b>Cargando el menú…</b></div>}
      {!cargando && !secciones.length && <div className="ak-vacio"><b>Hoy no hay nada disponible</b></div>}
      {secciones.map((s) => (
        <section key={s.id} data-parte={s.id} data-ritmo={s.ritmo}><h2 className="ak-h2">{s.nombre}</h2>
          {s.items.map((p) => <button key={p.id} type="button" className="cf-renglon" onClick={(e) => alAbrir(p, e)}><Foto p={p} /><span><b>{p.name}</b><small>{p.description}</small></span><strong>{pesos(p.price)}</strong></button>)}
        </section>
      ))}
    </div>
  );
}

// ── puntos ──
function Puntos({ tiene, regalos, alIr }) {
  const falta = META_PUNTOS - tiene;
  return (
    <div className="ak-pag">
      <h1 className="ak-h1 ak-crece">Puntos</h1>
      {regalos > 0 && <section className="cf-vale"><div><Gift size={34} strokeWidth={1.9} /><b>{regalos === 1 ? 'Tienes un regalo' : `Tienes ${regalos} regalos`}</b><p>Enséñale esta pantalla a la barista y te lo entrega.</p></div><i aria-hidden="true">{regalos}</i></section>}
      <section className="ak-bloque" data-ritmo="soltar" style={{ marginTop: regalos ? 10 : 28 }}>
        <p className="ak-cifra"><b>{tiene}</b>de {META_PUNTOS} puntos</p>
        <div className="cf-sellos">{Array.from({ length: META_PUNTOS }, (_, i) => <Sello key={i} i={i} si={i < tiene} regalo={i === META_PUNTOS - 1} />)}</div>
        <p style={{ marginTop: 18, fontSize: 18, fontWeight: 750 }}>{falta <= 0 ? 'Ya juntaste tu regalo.' : falta === 1 ? 'Te falta una compra para tu regalo sorpresa.' : `Te faltan ${falta} compras para tu regalo sorpresa.`}</p>
      </section>
      <p className="ak-sub" style={{ margin: '18px 4px 20px' }}>Cada compra en la cafetería te da un punto.</p>
      <button type="button" className="ak-boton ancho" onClick={() => alIr('menu')}>Pedir algo</button>
    </div>
  );
}

// ── pedidos ──
const cuando = (iso) => { const d = new Date(iso); return `${diaTexto(d)}, ${d.toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit', hour12: true }).replace(/\s?([ap])\.?\s?m\.?/i, ' $1m').toLowerCase()}`; };
function Pedidos({ pedidos, alAbrir, alIr }) {
  const vivos = (pedidos || []).filter(enCurso); const otros = (pedidos || []).filter((o) => !enCurso(o));
  return (
    <div className="ak-pag">
      <h1 className="ak-h1 ak-crece">Pedidos</h1>
      {pedidos === null && <div className="ak-vacio" style={{ marginTop: 28 }}><b>Cargando tus pedidos…</b></div>}
      {pedidos?.length === 0 && <div className="ak-vacio" style={{ marginTop: 28 }}><Receipt size={34} strokeWidth={1.7} /><b>Aún no tienes pedidos</b><button type="button" className="ak-boton chico" onClick={() => alIr('menu')}>Ver el menú</button></div>}
      {vivos.length > 0 && <div className="cf-vivos">{vivos.map((o) => { const e = ESTADOS[o.status]; return <button key={o.id} type="button" className="cf-vivo" data-ritmo={e.ritmo} onClick={(ev) => alAbrir(o.id, ev)}><small>{o.is_gift ? `Regalo${o.gift_recipient_name ? ` para ${o.gift_recipient_name}` : ''}` : `Pedido ${o.id.slice(0, 4)}`}</small><b>{e.titulo}</b><span>{resumenDe(o)}</span><span className="cf-pasos" aria-hidden="true">{[0, 1, 2].map((i) => <i key={i} data-si={i <= e.i} data-va={i === e.i && i < 2} />)}</span></button>; })}</div>}
      {otros.length > 0 && <><div className="ak-fila-t"><h2 className="ak-h2">Anteriores</h2></div><div className="ak-lista">{otros.map((o) => <button key={o.id} type="button" className="cf-anterior" disabled={o.status === 'cancelled'} onClick={(ev) => alAbrir(o.id, ev)}><span><b>{resumenDe(o) || 'Pedido'}</b><small>{cuando(o.created_at)}{o.status === 'cancelled' ? ', cancelado' : ''}{o.is_gift ? ', regalo' : ''}</small></span><strong>{pesos(o.total)}</strong></button>)}</div></>}
    </div>
  );
}
