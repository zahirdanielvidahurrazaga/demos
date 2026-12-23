import { useRef, useState } from 'react';
import { Brush, Camera, Download, Images } from 'lucide-react';
import { EXPERIENCIAS, REACCIONES, fechaCorta, fechaLarga, fotosDe, misReservas, nochePorId, obrasDe, reaccionar, subirObra } from '../datos';
import { mayus } from '../centro/cuentas';
import { achicarFoto, guardarFoto } from '../foto';
import { Cuadro, Obra } from '../piezas';
import { Pantalla } from './Capas';
import { coloresDe, origenDe, useApp, tonosDe } from './contexto';
import { useLuz } from './luz';
import { isla, toque, useDeslizable } from './nativo';
import { Segmento, Vista } from './partes';

// ── TU COLECCIÓN: tus obras colgadas como en una sala, y las fotos por noche ──
export default function Coleccion({ on, alRodar, vista, setVista }) {
  const { e, c, abrir, ir } = useApp(); const obras = obrasDe(e, c);
  const noches = [...new Map(misReservas(e).map((r) => nochePorId(e, r.nocheId)).filter((n) => n && fotosDe(e, n.id).length).map((n) => [n.id, n])).values()].sort((a, b) => b.fecha.localeCompare(a.fecha));
  const fotos = noches.reduce((s, n) => s + fotosDe(e, n.id).length, 0);
  return (
    <Vista on={on} alRodar={alRodar} clase="coleccion" chico={`${obras.length} obras, ${fotos} fotos`} titulo="Tu colección">
      <div className="ap-filtro"><Segmento etiqueta="Qué ver" opciones={[['obras', 'Obras'], ['fotos', 'Fotos']]} valor={vista} alCambiar={setVista} /></div>
      {vista === 'obras' ? (
        <div className="ap-sala">
          {obras.map((o, i) => (
            <button key={o.id} type="button" style={{ '--i': Math.min(i, 9) }} data-obra={o.id} onClick={(ev) => { toque(); abrir('obra', { id: o.id }, origenDe(ev)); }}>
              <span data-origen><Cuadro tipo={o.tipo}>{o.foto ? <img src={o.foto} alt="" /> : <Obra obra={o.obra} semilla={o.id} />}</Cuadro></span>
              <b>{o.obra.nombre}</b><small>{mayus(fechaCorta(o.fecha))}</small>
            </button>
          ))}
          <button type="button" className="sigue" onClick={() => ir('fechas')}><span><i /></span><b>La que sigue</b><small>Escoge tu noche</small></button>
        </div>
      ) : noches.length ? noches.map((n) => (
        <section key={n.id} className="ap-noche-fotos">
          <h2>{n.obra.nombre}</h2><p>{EXPERIENCIAS[n.tipo].nombre}, {fechaCorta(n.fecha)}</p>
          <div className="ap-mosaico">{fotosDe(e, n.id).map((x, i) => <button key={x.id} type="button" data-foto={x.id} style={{ '--i': i }} onClick={(ev) => { toque(); abrir('fotos', { noche: n.id, i }, ev.currentTarget.querySelector('img')); }}><img src={x.src} alt={`Foto de ${x.autor}`} loading="lazy" /></button>)}</div>
        </section>
      )) : <p className="ap-nota">Las fotos de cada noche se abren 45 minutos antes y solo las ven los que fueron.</p>}
    </Vista>
  );
}

// ── UNA OBRA: colgada y con su luz; se pasa a la siguiente deslizando ───────
export function UnaObra({ id, ...capa }) {
  const { e, c, abrir } = useApp(); const obras = obrasDe(e, c);
  const [i, setI] = useState(() => Math.max(0, obras.findIndex((x) => x.id === id))); const tira = useRef(null); const archivo = useRef(null);
  useDeslizable(tira, 'x');
  const o = obras[i]; const n = nochePorId(e, o.id); const fotos = n ? fotosDe(e, n.id).length : 0;
  useLuz(o.obra);
  const pasa = (ev) => { const k = Math.round(ev.currentTarget.scrollLeft / ev.currentTarget.clientWidth); if (k !== i && obras[k]) { setI(k); toque(5); } };
  const vuelta = () => document.querySelector(`.ap-vista[data-on] [data-obra="${o.id}"] [data-origen]`) || (o.id === id ? capa.origen : null);
  const subir = async (ev) => {
    const x = ev.target.files?.[0]; ev.target.value = ''; if (!x) return;
    try { const era = !!o.foto; subirObra(o.id, await achicarFoto(x, 900)); toque(30); isla({ k: 'listo', t: 'Es la tuya de verdad', s: era ? 'Foto cambiada' : '20 puntos para ti' }, 2400); } catch { isla({ k: 'mal', t: 'No se pudo leer', s: 'Prueba con otra foto' }, 2200); }
  };
  return (
    <Pantalla {...capa} vuelta={vuelta} titulo={o.obra.nombre} tono="noche" clase="obra">
      <div ref={tira} className="ap-tira-obras" onScroll={pasa} style={tonosDe(o.obra)}>
        {obras.map((x, k) => <div key={x.id} ref={k === i && x.id === id ? centrar : undefined}><span className="cuelga" data-heroe={k === i || undefined}><Cuadro tipo={x.tipo}>{x.foto ? <img src={x.foto} alt="" /> : <Obra obra={x.obra} semilla={x.id} grande={Math.abs(k - i) < 2} />}</Cuadro></span></div>)}
      </div>
      <div className="ap-cedula">
        <h1>{o.obra.nombre}</h1>
        <p>{c.nombre}, {fechaLarga(o.fecha)}. {EXPERIENCIAS[o.tipo]?.nombre}.</p>
        <span className="colores">{coloresDe(o.obra).map((x) => <i key={x} style={{ background: x }} />)}</span>
        <div className="ap-acciones">
          <button type="button" onClick={() => { toque(); archivo.current.click(); }}><Camera size={20} strokeWidth={1.7} />{o.foto ? 'Cambiar foto' : 'Subir la mía'}</button>
          {fotos > 0 && <button type="button" onClick={() => { toque(); abrir('fotos', { noche: o.id, i: 0 }); }}><Images size={20} strokeWidth={1.7} />{fotos} fotos</button>}
          {n && <button type="button" onClick={() => { toque(); abrir('guia', { id: n.id }); }}><Brush size={20} strokeWidth={1.7} />Paso a paso</button>}
          <button type="button" onClick={() => { toque(); guardarFoto(o.foto || document.querySelector('.ap-pantalla.obra [data-heroe] img')?.src, `${o.obra.nombre}.jpg`); }}><Download size={20} strokeWidth={1.7} />Guardar</button>
        </div>
        <input ref={archivo} type="file" accept="image/*" hidden onChange={subir} />
      </div>
    </Pantalla>
  );
}
const centrar = (el) => { if (el && !el.dataset.ya) { el.dataset.ya = 1; el.parentElement.scrollLeft = el.offsetLeft; } };

// ── LAS FOTOS: a pantalla completa. Dos toques = me encanta ─────────────────
export function Fotos({ noche, i: ini = 0, ...capa }) {
  const { e } = useApp(); const n = nochePorId(e, noche); const fotos = fotosDe(e, noche);
  const [i, setI] = useState(ini); const [late, setLate] = useState(0); const tira = useRef(null); const antes = useRef(0);
  useDeslizable(tira, 'x');
  const x = fotos[Math.min(i, fotos.length - 1)];
  const pasa = (ev) => { const k = Math.round(ev.currentTarget.scrollLeft / ev.currentTarget.clientWidth); if (k !== i && fotos[k]) { setI(k); toque(5); } };
  const doble = (ev) => { const t = ev.timeStamp; if (t - antes.current < 320) { if (!x.yo.includes('amor')) reaccionar(x.id, 'amor'); setLate((k) => k + 1); toque(26); antes.current = 0; } else antes.current = t; };
  const vuelta = () => (i === ini ? capa.origen : document.querySelector(`.ap-vista[data-on] [data-foto="${x.id}"] img`));
  if (!x) return null;
  return (
    <Pantalla {...capa} vuelta={vuelta} titulo={`${i + 1} de ${fotos.length}`} tono="noche" clase="fotos"
      pie={<div className="ap-reacciones">{REACCIONES.map(([k, cara]) => <button key={k} type="button" className={x.yo.includes(k) ? 'on' : ''} aria-pressed={x.yo.includes(k)} onClick={() => { toque(14); reaccionar(x.id, k); }}><span key={`${x.yo.includes(k)}`}>{cara}</span>{x.r[k] || ''}</button>)}<button type="button" className="guardar" aria-label="Guardar foto" onClick={() => { toque(); guardarFoto(x.src, 'casa-arda.jpg'); }}><Download size={19} strokeWidth={1.8} /></button></div>}>
      <div ref={tira} className="ap-tira-fotos" onScroll={pasa} onClick={doble}>
        {fotos.map((y, k) => <div key={y.id} ref={k === ini ? centrar : undefined}><img data-heroe={k === i || undefined} src={y.src} alt={`Foto de ${y.autor}`} /></div>)}
      </div>
      {late > 0 && <span key={late} className="ap-late" aria-hidden="true">❤️</span>}
      <p className="ap-de"><b>{x.autor}</b>{n.obra.nombre}, {fechaCorta(n.fecha)}</p>
    </Pantalla>
  );
}
