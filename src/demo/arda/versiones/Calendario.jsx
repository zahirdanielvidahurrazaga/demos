import { Fragment, useCallback, useMemo, useRef, useState } from 'react';
import { Grid2x2, Grid3x3, Heart, List } from 'lucide-react';
import { DIAS, EXPERIENCIAS, MESES, ahora, cuentaDe, fechaCorta, fechaDe, fechaLarga, horario, isoDe, libres, pesos, proximas, puntosDe, useArda, useGuardadas, useTamano } from '../datos';
import { Flama } from '../marca';
import { Cuadro, Obra } from '../piezas';
import { ACTIVIDADES } from './hojas';
import ObraAbierta from './ObraAbierta';
import './calendario.css';

// ─────────────────────────────────────────────────────────────────────────────
// EL CALENDARIO DEL SITIO (22-dic-2026) — el mismo de la pestaña «Fechas» de la
// app (Zahir lo pidió igual): título, selector Todo/Arte/Neón/Taller, aviso de
// preventa y la lista por mes con día, obra y corazón. El corazón es el MISMO
// que el de la app (`useGuardadas`). Tocar una fecha abre su cuadro en grande
// (`ObraAbierta.jsx`) y de ahí se pasa a la taquilla.
// ─────────────────────────────────────────────────────────────────────────────

const FILTROS = [['todo', 'Todo'], ['arte', 'Arte'], ['neon', 'Neón'], ['taller', 'Taller']];
const TAMANOS = [['lista', 'Lista', List], ['medianos', 'Cuadros medianos', Grid3x3], ['grandes', 'Cuadros grandes', Grid2x2]];
const DE_ENTRADA = 12; // las demás salen con «Ver más fechas»: abajo sigue el muro
// el pie de cada cuadro: precio, o lo que haya que saber (pocos lugares, agotada, cerrada)
function Estado({ n, l }) {
  if (n.cerrada) return <span className="estado"><b>{n.privada ? 'Evento privado' : 'Cerrada esta noche'}</b></span>;
  if (!l) return <span className="estado agotada"><b><i />Agotada</b> <u>Lista de espera</u></span>;
  if (l <= 6) return <span className="estado pocos"><b>{l === 1 ? 'Queda 1 lugar' : `Quedan ${l} lugares`}</b></span>;
  return <span className="estado">Desde {pesos(ACTIVIDADES.find((a) => a.tipo === n.tipo).desde)}</span>;
}

// ── piezas que comparten el calendario del sitio y el paso 01 de la taquilla ──
function Selector({ filtro, alCambiar }) {
  return (
    <div className="cal-seg" role="group" aria-label="Actividad">
      {FILTROS.map(([k, t]) => (
        <button key={k} type="button" aria-pressed={filtro === k} className={filtro === k ? 'on' : ''} onClick={() => alCambiar(k)}>{t}</button>
      ))}
    </div>
  );
}

// Una sola barra (actividad, conteo y tamaño) pegada a lo que cambia; se queda
// arriba al bajar. Si filtras a media lista, regresa al principio de la lista.
// El tamaño: lista, cuadros medianos o grandes (se queda guardado).
// `elegida` (id o null) solo la manda la taquilla: marca la fecha que ya escogiste
export function ListaFechas({ e, lista, nota, filtro, alFiltrar, elegida, alReservar }) {
  const raiz = useRef(null);
  const [abierta, setAbierta] = useState(null); // id de la noche con su cuadro grande
  const miniDe = useCallback((id) => raiz.current?.querySelector(`[data-noche="${id}"] .mini`), []);
  const [guardadas, alternar] = useGuardadas();
  const [tamano, setTamano] = useTamano();
  const barra = useRef(null);
  const filtrar = (k) => {
    alFiltrar(k);
    requestAnimationFrame(() => {
      const b = barra.current; const u = raiz.current;
      if (b && u && u.getBoundingClientRect().top < b.getBoundingClientRect().bottom - 4) u.scrollIntoView({ block: 'start' });
    });
  };
  return (
    <>
    <div ref={barra} className="cal-barra">
      <Selector filtro={filtro} alCambiar={filtrar} />
      <p aria-live="polite">{nota}</p>
      <div className="cal-tam" role="group" aria-label="Tamaño de los cuadros">
        {TAMANOS.map((op) => {
          const [k, t, Icono] = op;
          return <button key={k} type="button" title={t} aria-label={t} aria-pressed={tamano === k} className={tamano === k ? 'on' : ''} onClick={() => setTamano(k)}><Icono size={18} strokeWidth={1.8} /></button>;
        })}
      </div>
    </div>
    <ul key={filtro} ref={raiz} className={`cal-lista ${tamano}`}>
      {lista.map((n, i) => {
        const x = EXPERIENCIAS[n.tipo];
        const l = libres(e, n);
        const mes = i === 0 || lista[i - 1].fecha.slice(0, 7) !== n.fecha.slice(0, 7);
        const on = guardadas.includes(n.id);
        return (
          <Fragment key={n.id}>
            {mes && <li className="cal-mes"><h3>{MESES[fechaDe(n.fecha).getMonth()]}</h3></li>}
            <li>
            <div data-noche={n.id} className={`cal-fila ${elegida === n.id ? 'elegida' : ''} ${l ? '' : 'llena'}`}>
              <button type="button" className="cal-noche" aria-pressed={elegida === undefined ? undefined : elegida === n.id} disabled={n.cerrada} onClick={() => setAbierta(n.id)}>
                <span className="dia"><b>{Number(n.fecha.slice(8))}</b><i>{MESES[fechaDe(n.fecha).getMonth()].slice(0, 3)}</i><span className="corto">{fechaCorta(n.fecha).split(' ')[0]}</span><span className="largo">{DIAS[fechaDe(n.fecha).getDay()]}</span></span>
                <Cuadro tipo={n.tipo} className="mini"><Obra obra={n.obra} /></Cuadro>
                <span className="txt">
                  <b>{n.obra.nombre}</b>
                  <span className="que"><small className={`t-${n.tipo}`}>{x.corto}</small>{horario(x)}</span>
                  <Estado n={n} l={l} />
                </span>
              </button>
              <button type="button" className={`cal-cora ${on ? 'on' : ''}`} aria-pressed={on} aria-label={`Guardar ${n.obra.nombre}, ${fechaLarga(n.fecha)}`} onClick={() => alternar(n.id)}>
                <Heart size={20} fill={on ? 'currentColor' : 'none'} />
              </button>
            </div>
            </li>
          </Fragment>
        );
      })}
    </ul>
    {abierta && <ObraAbierta e={e} noches={lista} inicial={abierta} miniDe={miniDe} alCerrar={() => setAbierta(null)} alReservar={alReservar} />}
    </>
  );
}

export default function Calendario({ abre = null, alElegir, alPrivada, alApp }) {
  const e = useArda();
  const cuenta = cuentaDe(e);
  const [filtro, setFiltro] = useState(abre || 'todo');
  const [todas, setTodas] = useState(false);
  const futuras = useMemo(() => proximas(e).filter((n) => filtro === 'todo' || n.tipo === filtro), [e, filtro]);
  const lista = todas ? futuras : futuras.slice(0, DE_ENTRADA);
  const faltan = futuras.length - lista.length;
  const flama = cuenta && puntosDe(cuenta).nivel.id !== 'chispa';
  const Aviso = alApp ? 'button' : 'div';

  return (
    <div className="cal">
      <header className="cal-cab">
        <div>
          <p className="cal-et">Temporada</p>
          <h2>Las <em>fechas</em></h2>
        </div>
      </header>

      <div className="cal-cuerpo">
        <ListaFechas e={e} lista={lista} filtro={filtro} alFiltrar={(k) => { setFiltro(k); setTodas(false); }} nota={`${futuras.length} ${futuras.length === 1 ? 'fecha' : 'fechas'}`} alReservar={({ nocheId, ...eleccion }) => alElegir(nocheId, eleccion)} />
        {!lista.length && <p className="cal-nota">Por ahora no hay fechas de esta actividad.</p>}
        {faltan > 0 && <button type="button" className="cal-mas" onClick={() => setTodas(true)}>Ver {faltan} {faltan === 1 ? 'fecha' : 'fechas'} más</button>}
        {isoDe(ahora()) <= '2027-01-05' && <p className="cal-nota">Del 24 de diciembre al 5 de enero la terraza descansa.</p>}
        <Aviso className="cal-preventa" {...(alApp ? { type: 'button', onClick: alApp } : {})}>
          <Flama alto={22} />
          <span className="t">
            <b>{flama ? 'Preventa de enero' : 'Las fechas nuevas, antes que nadie'}</b>
            <span>{flama ? 'Abierta para ti hasta el jueves. Después sale en Instagram.' : 'En la app, desde nivel Flama, te salen 3 días antes que en Instagram.'}</span>
          </span>
          {alApp && <span className="ir">Ver la app</span>}
        </Aviso>
        {alPrivada && (
          <button type="button" className="cal-privada" onClick={alPrivada}>
            <span><b>¿La quieres solo para los tuyos?</b><span>Terraza privada, la noche que elijas, desde 12 personas.</span></span>
            <span className="ir">Cotizar</span>
          </button>
        )}
      </div>
    </div>
  );
}
