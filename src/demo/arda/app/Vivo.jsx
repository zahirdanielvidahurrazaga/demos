import { useMemo, useRef, useState } from 'react';
import { Camera, Check, ReceiptText } from 'lucide-react';
import { EXPERIENCIAS, cuentaDeMesa, fotosDe, pedidosDe, pesos, subirObra } from '../datos';
import { acomodo, mesaDe } from '../centro/cuentas';
import { archivoDe } from '../cuadros';
import { achicarFoto } from '../foto';
import { loPedido, tuMesa, useApp } from './contexto';
import { guiaDe } from './guias';
import { isla, toque } from './nativo';
import { PALETAS } from './paletas';
import { BotonFoto, Carrusel, CuadroEtapas, Seccion, Vista } from './partes';

// ─────────────────────────────────────────────────────────────────────────────
// DURANTE LA NOCHE: la app se oscurece como la terraza y se vuelve tu guía. La
// obra etapa por etapa, tus pedidos, tu cuenta y las fotos. Pedir va siempre a la mano,
// encima de la barra (`Barra` en App.jsx).
// ─────────────────────────────────────────────────────────────────────────────

export default function Vivo({ on, alRodar }) {
  const { e, f, hoja, abrir, etapa, setEtapa } = useApp(); const { r, n } = f;
  const mesa = mesaDe(n, acomodo(e, n), r);
  const cuenta = cuentaDeMesa(e, r.id).reduce((s, p) => s + p.total, 0);
  const pedidos = pedidosDe(e, r.id).slice(0, 2);
  const fotos = fotosDe(e, n.id).slice().reverse();
  return (
    <Vista on={on} alRodar={alRodar} clase="vivo" chico={`${EXPERIENCIAS[n.tipo].nombre}, ${mesa}`} titulo={n.obra.nombre}>
      <Guia n={n} etapa={etapa} setEtapa={setEtapa} />

      {pedidos.map((p) => (
        <div key={p.id} className={`ap-carta ap-pedido ${p.estado}`}>
          <span className="pasos"><i /><i /></span>
          <span className="tx"><b>{loPedido(p.cosas)}</b><small>{p.estado === 'va' ? `Va para ${tuMesa(mesa)}` : p.cosas[0].de === 'cocina' ? 'En la cocina' : p.cosas[0].de === 'taller' ? 'Ya avisamos' : 'En la barra'}</small></span>
          {p.total > 0 ? <span className="v">{pesos(p.total)}</span> : p.cosas.some((x) => x.puntos) && <span className="v">Con puntos</span>}
        </div>
      ))}
      {cuenta > 0 && (
        <button type="button" className="ap-carta ap-renglon" onClick={() => { toque(); hoja('cuenta'); }}>
          <ReceiptText size={20} strokeWidth={1.7} /><span className="tx"><b>Tu cuenta: {pesos(cuenta)}</b><small>Págala aquí y vete cuando quieras</small></span><span className="ap-liga">Pagar</span>
        </button>
      )}

      <Seccion titulo="La noche en fotos">
        <Carrusel clase="fotos">
          <BotonFoto noche={n.id} clase="ap-sube-foto"><Camera size={24} strokeWidth={1.7} /><b>Sube la tuya</b><small>Solo la ven los de esta noche</small></BotonFoto>
          {fotos.map((x, i) => <button key={x.id} type="button" onClick={(ev) => { toque(); abrir('fotos', { noche: n.id, i: fotos.length - 1 - i }, ev.currentTarget.querySelector('img')); }}><img src={x.src} alt={`Foto de ${x.autor}`} loading="lazy" /></button>)}
        </Carrusel>
      </Seccion>
    </Vista>
  );
}

// ── la obra, etapa por etapa. `practica` = la misma guía vista desde casa ──
export function Guia({ n, etapa, setEtapa, practica = false }) {
  const { c } = useApp(); const guia = useMemo(() => guiaDe(n), [n]);
  const [ver, setVer] = useState(false); const archivo = useRef(null);
  const paso = guia[etapa]; const colores = etapa > 0 ? PALETAS[archivoDe(n.obra.nombre)]?.[etapa - 1] || n.obra.colores : [];
  const mia = c.obras?.[n.id];
  const a = (k) => { toque(k > etapa ? 16 : 8); setEtapa(k); };
  const subir = async (ev) => {
    const x = ev.target.files?.[0]; ev.target.value = ''; if (!x) return;
    try { subirObra(n.id, await achicarFoto(x, 900)); toque(30); isla({ k: 'listo', t: 'Quedó en tu colección', s: '20 puntos para ti' }, 2400); } catch { isla({ k: 'mal', t: 'No se pudo leer', s: 'Prueba con otra foto' }, 2200); }
  };
  return (
    <div className="ap-guia">
      <button type="button" className={`ap-guia-obra ${ver ? 'ver' : ''}`} aria-label={`${paso.nombre} de ${n.obra.nombre}. Mantén para ver la obra terminada`}
        onPointerDown={() => setVer(true)} onPointerUp={() => setVer(false)} onPointerLeave={() => setVer(false)} onPointerCancel={() => setVer(false)} onContextMenu={(ev) => ev.preventDefault()}>
        <CuadroEtapas n={n} etapa={etapa} heroe={practica} />
        <img className="final" src={guia[3].img} alt="" />
      </button>
      <p className="ap-guia-pista">{etapa < 3 ? 'Mantén el cuadro para ver cómo queda' : 'Así queda terminada'}</p>
      <ol className="ap-etapas" style={{ '--v': etapa }}>
        {guia.map((g, i) => <li key={g.nombre}><button type="button" className={i < etapa ? 'ya' : i === etapa ? 'on' : ''} aria-current={i === etapa ? 'step' : undefined} onClick={() => a(i)}><i>{i < etapa && <Check size={11} strokeWidth={3.4} />}</i>{g.nombre}</button></li>)}
      </ol>
      <p key={etapa} className="ap-guia-texto">{paso.texto}</p>
      {colores.length > 0 && <p key={`c${etapa}`} className="ap-guia-color"><span>Colores de esta etapa</span>{colores.map((x, i) => <i key={x} style={{ background: x, '--d': i }} />)}</p>}
      {etapa < 3 ? <button type="button" className="ap-boton" onClick={() => a(etapa + 1)}>{practica ? `Ver ${guia[etapa + 1].nombre.toLowerCase()}` : `Ya quedó, sigue ${guia[etapa + 1].nombre.toLowerCase()}`}</button>
        : !practica && <><button type="button" className="ap-boton" onClick={() => archivo.current.click()}><Camera size={18} /> {mia ? 'Cambiar la foto de tu obra' : 'Guarda la tuya, 20 puntos'}</button><input ref={archivo} type="file" accept="image/*" hidden onChange={subir} /></>}
    </div>
  );
}
