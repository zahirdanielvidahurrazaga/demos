import { useEffect, useRef, useState } from 'react';
import { DIAS, hora, pesos } from '../../sucursales';
import { HORAS, gente } from '../dia';
import { socios } from '../almacen';
import { Ficha } from './Clientes';
import { TRES, nom } from './comun';
import './piezas.css';

// Piezas de Dirección que dicen SIEMPRE de qué sucursal es cada cosa (Zahir, 1-ene), y las que se leen igual con el mouse que con el dedo.
/** La etiqueta de la sucursal. */
export const De = ({ k }) => <u className={`sd-de ${k}`}>{nom(k)}</u>;
/** Una cantidad repartida entre sucursales. */
export const Parte = ({ l, dinero }) => <dl className="sd-parte">{l.map(([k, n]) => <div key={k}><dt>{nom(k)}</dt><dd>{dinero ? pesos(n) : n}</dd></div>)}</dl>;

/** La ficha de un cliente a un lado, sin salir de donde estás. */
export function FichaAparte({ s, id, alCerrar, quien, alCoach, alPagos }) {
  const caja = useRef(null); const q = socios(s).find((x) => x.id === id); useEffect(() => { caja.current?.showModal(); }, []);
  return q ? <dialog ref={caja} className="sd dn sf-aparte" data-de={q.de} aria-label={`Ficha de ${q.nombre}`} onClose={alCerrar} onClick={(e) => e.target === caja.current && caja.current.close()}><Ficha s={s} q={q} quien={quien} alCerrar={() => caja.current.close()} alCoach={alCoach} alPagos={alPagos} /></dialog> : null;
}

/** HORAS CON MÁS GENTE: se escoge la sucursal o las tres, y al tocar un cuadro dice el día, la hora y cuántas personas de cada una. Antes solo salía con el mouse encima. */
export function Horas({ de, t }) {
  const [cual, setCual] = useState(de); const [ve, setVe] = useState(null); const ks = cual === 'todas' ? TRES : [cual]; const mapa = DIAS.slice(0, 6).map((_, d) => HORAS.map((_h, h) => ks.reduce((n, k) => n + gente(k, d)[h], 0))); const tope = Math.max(...mapa.flat()); const llena = mapa.flatMap((f, d) => f.map((n, h) => [n, d, h])).reduce((a, b) => (b[0] > a[0] ? b : a)); const [d, h] = ve || [llena[1], llena[2]]; const aqui = ks.map((k) => [k, gente(k, d)[h]]); const n = mapa[d][h];
  return (
    <section className="sd-mapa sd-horas"><header><div><h2>Horas con más gente</h2><p>Personas por hora en un día normal, {cual === 'todas' ? 'sumando las tres sucursales' : `en ${nom(cual)}`}. Toca un cuadro para ver el detalle.</p></div><div className="sd-ops" role="group" aria-label="Sucursal">{['todas', ...TRES].map((k) => <button key={k} type="button" aria-pressed={cual === k} onClick={() => { setCual(k); setVe(null); }}>{k === 'todas' ? 'Las tres' : nom(k)}</button>)}</div></header>
      <div className="sd-lee" role="status"><p><b>{DIAS[d]}, {hora(`${HORAS[h]}:00`, true)}</b><span>{ve ? '' : 'Es la hora con más gente. '}{n ? `${n} personas` : 'Cerrado'}{cual !== 'todas' && n >= 40 ? '. Conviene tener dos coaches' : ''}</span></p>{ks.length > 1 && n > 0 && <Parte l={aqui} />}</div>
      <div className="sd-cuadros"><u />{HORAS.map((x) => <small key={x}>{x % 3 === 0 ? hora(`${x}:00`, true).replace('.m.', 'm') : ''}</small>)}{mapa.map((f, i) => [<b key={`d${i}`}>{DIAS[i].slice(0, 3)}</b>, ...f.map((x, j) => <button key={`${i}${j}`} type="button" tabIndex={-1} aria-label={`${DIAS[i]}, ${hora(`${HORAS[j]}:00`, true)}: ${x} personas`} className={`${i === t.dia && j === Math.floor(t.min / 60) - 6 ? 'ya' : ''} ${i === d && j === h ? 've' : ''}`} style={{ '--v': x / tope }} onPointerEnter={(e) => e.pointerType === 'mouse' && setVe([i, j])} onClick={() => setVe([i, j])} />)])}</div>
      <footer><span><i style={{ '--v': 0.06 }} />Menos gente<i style={{ '--v': 0.5 }} /><i style={{ '--v': 1 }} />Más gente</span><span><i className="ya" />Ahora</span></footer></section>
  );
}
