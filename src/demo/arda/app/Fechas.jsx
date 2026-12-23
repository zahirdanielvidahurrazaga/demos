import { useState } from 'react';
import { Heart, LayoutGrid, Rows3 } from 'lucide-react';
import { DIAS, EXPERIENCIAS, MESES, PAQUETES, EXTRA_NEON, fechaDe, horario, libres, misEsperas, pesos, posicionEspera, proximas, puntosDe, useGuardadas } from '../datos';
import { mayus } from '../centro/cuentas';
import { Flama } from '../marca';
import { Cuadro, Obra } from '../piezas';
import { origenDe, useApp } from './contexto';
import { isla, toque } from './nativo';
import { Segmento, Vista } from './partes';

// ── LAS FECHAS: la lista por mes, con su filtro pegado arriba ───────────────
const FILTROS = [['todo', 'Todo'], ['arte', 'Arte'], ['neon', 'Neón'], ['taller', 'Taller']];
const desde = (tipo) => (tipo === 'taller' ? PAQUETES.taller.precio : PAQUETES.lienzo.precio + (tipo === 'neon' ? EXTRA_NEON : 0));

export default function Fechas({ on, alRodar }) {
  const { e, c, f, abrir } = useApp();
  const [tipo, setTipo] = useState('todo'); const [cuadros, setCuadros] = useState(false); const [tope, setTope] = useState(24);
  const [guardadas, alternar] = useGuardadas();
  const mias = new Map(f.todas.map(({ r, n }) => [n.id, r]));
  const esperas = new Map(misEsperas(e).map((x) => [x.nocheId, x]));
  const todas = proximas(e).filter((n) => tipo === 'todo' || n.tipo === tipo);
  const meses = Object.entries(Object.groupBy ? Object.groupBy(todas.slice(0, tope), (n) => n.fecha.slice(0, 7)) : agrupa(todas.slice(0, tope)));
  const corazon = (id) => { const pone = !guardadas.includes(id); toque(pone ? 18 : 8); alternar(id); if (pone) isla({ k: 'listo', t: 'Te avisamos', s: 'Si queda poco o se libera un lugar' }, 1900); };
  const abre = (n) => (ev) => { toque(); if (mias.has(n.id)) abrir('minoche', { id: mias.get(n.id).id }, origenDe(ev)); else abrir('noche', { id: n.id }, origenDe(ev)); };
  return (
    <Vista on={on} alRodar={alRodar} clase="fechas" chico="Temporada" titulo="Las fechas"
      derecha={<button type="button" className="ap-redondo papel" aria-label={cuadros ? 'Ver como lista' : 'Ver como cuadros'} onClick={() => { toque(); setCuadros(!cuadros); }}>{cuadros ? <Rows3 size={19} strokeWidth={1.8} /> : <LayoutGrid size={19} strokeWidth={1.8} />}</button>}>
      <div className="ap-filtro"><Segmento etiqueta="Actividad" opciones={FILTROS} valor={tipo} alCambiar={(x) => { setTipo(x); setTope(24); }} /></div>
      {puntosDe(c).nivel.id !== 'chispa' && tipo === 'todo' && (
        <p className="ap-preventa"><Flama alto={26} /><span><b>Preventa de enero</b>Abierta para ti hasta el jueves. Después sale en Instagram.</span></p>
      )}
      {meses.map(([mes, lista]) => (
        <section key={`${mes}${tipo}${cuadros}`} className="ap-mes-caja">
          <h2 className="ap-mes">{mayus(MESES[Number(mes.slice(5)) - 1])}</h2>
          <ul className={cuadros ? 'ap-cuadros' : 'ap-lista'}>
            {lista.map((n, i) => {
              const dia = fechaDe(n.fecha); const q = libres(e, n); const mia = mias.has(n.id); const esp = esperas.get(n.id);
              const estado = mia ? <em className="mia">Tu noche</em> : esp ? <em>En la lista, lugar {posicionEspera(e, esp)}</em> : n.cerrada ? <em className="no">{n.privada ? 'Evento privado' : 'Cerrada esta noche'}</em>
                : !q ? <em className="no"><i />Agotada, lista de espera</em> : q <= 6 ? <em>{q === 1 ? 'Queda 1 lugar' : `Quedan ${q} lugares`}</em> : <span>Desde {pesos(desde(n.tipo))}</span>;
              return (
                <li key={n.id} style={{ '--i': Math.min(i, 9) }} className={`t-${n.tipo} ${n.cerrada || (!q && !mia) ? 'apagada' : ''}`}>
                  <button type="button" className="abre" disabled={n.cerrada} onClick={abre(n)}>
                    <span className="dia"><b>{dia.getDate()}</b>{mayus(DIAS[dia.getDay()].slice(0, 3))}</span>
                    <span className="obra" data-origen><Cuadro tipo={n.tipo}><Obra obra={n.obra} chico={!cuadros} /></Cuadro></span>
                    <span className="tx"><small>{EXPERIENCIAS[n.tipo].corto}, {horario(EXPERIENCIAS[n.tipo])}</small><b>{n.obra.nombre}</b>{estado}</span>
                  </button>
                  {mia ? <span className="ap-cora mia" aria-hidden="true"><Flama alto={19} /></span> : (
                    <button type="button" className={`ap-cora ${guardadas.includes(n.id) ? 'on' : ''}`} aria-pressed={guardadas.includes(n.id)} aria-label={`Avísame de ${n.obra.nombre}`} onClick={() => corazon(n.id)}><Heart size={20} strokeWidth={1.8} fill={guardadas.includes(n.id) ? 'currentColor' : 'none'} /></button>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {todas.length > tope && <button type="button" className="ap-boton suave" onClick={() => { toque(); setTope(tope + 24); }}>Ver más fechas</button>}
    </Vista>
  );
}
const agrupa = (l) => l.reduce((a, n) => { (a[n.fecha.slice(0, 7)] ||= []).push(n); return a; }, {});
