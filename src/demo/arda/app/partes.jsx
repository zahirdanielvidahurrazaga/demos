import { useEffect, useMemo, useRef } from 'react';
import { ahora, inicioDe, simularComunidad, subirFoto } from '../datos';
import { Cuadro } from '../piezas';
import { crearPintor } from '../centro/pintor';
import { achicarFoto } from '../foto';
import { Flama } from '../marca';
import { useApp } from './contexto';
import { guiaDe } from './guias';
import { isla, liga, resorte, toque, useArrastre, useDeslizable, useTic } from './nativo';

// ── la pantalla de cada pestaña: título grande que se recoge al bajar ───────
export function Vista({ on, titulo, corto = titulo, chico, derecha, alRodar, clase = '', children }) {
  const rollo = useRef(null); const cab = useRef(null); const dentro = useRef(null); const flama = useRef(null); const y0 = useRef(0);
  useDeslizable(rollo);
  // jalar hacia abajo prende la flama y pone todo al corriente
  useArrastre(rollo, {
    eje: 'y', puede: (d) => d > 0 && rollo.current.scrollTop <= 0,
    mueve: (d) => { const y = liga(Math.max(0, d), 150); dentro.current.style.translate = `0 ${y}px`; flama.current.style.setProperty('--p', Math.min(1, y / 62).toFixed(3)); },
    suelta: (d) => {
      const y = liga(Math.max(0, d), 150); const f = flama.current; const el = dentro.current; const lista = y > 62;
      const baja = (de) => resorte({ de, a: 0, amort: 0.9, mueve: (v) => { el.style.translate = `0 ${v}px`; if (!lista) f.style.setProperty('--p', Math.min(1, Math.max(0, v / 62)).toFixed(3)); }, fin: () => { el.style.translate = ''; f.classList.remove('arde'); f.style.setProperty('--p', 0); } });
      if (!lista) { baja(y); return; }
      toque(14); f.classList.add('arde'); simularComunidad();
      resorte({ de: y, a: 56, mueve: (v) => { el.style.translate = `0 ${v}px`; } }); setTimeout(() => baja(56), 1100);
    },
  });
  const rueda = (ev) => {
    const y = Math.max(0, ev.currentTarget.scrollTop); cab.current.style.setProperty('--y', y);
    const dif = y - y0.current; if (Math.abs(dif) > 9) { alRodar?.(dif > 0 && y > 90); y0.current = y; }
  };
  return (
    <div className={`ap-vista ${clase}`} inert={!on} data-on={on || undefined}>
      <div ref={flama} className="ap-jala" aria-hidden="true"><Flama alto={30} /></div>
      <div ref={rollo} className="ap-rollo" onScroll={rueda}>
        <div ref={dentro} className="ap-dentro">
          <div className="ap-grande"><div>{chico && <p>{chico}</p>}<h1>{titulo}</h1></div>{derecha}</div>
          {children}
        </div>
      </div>
      <header ref={cab} className="ap-nav quieta"><b>{corto}</b></header>
    </div>
  );
}

export function Carrusel({ children, clase = '' }) {
  const caja = useRef(null);
  useDeslizable(caja, 'x');
  return <div ref={caja} className={`ap-carrusel ${clase}`}>{children}</div>;
}

export const Seccion = ({ titulo, boton, children, clase = '' }) => (
  <section className={`ap-sec ${clase}`}>{titulo && <div className="ap-sec-cab"><h2>{titulo}</h2>{boton}</div>}{children}</section>
);

export function Segmento({ opciones, valor, alCambiar, etiqueta }) {
  const i = Math.max(0, opciones.findIndex(([k]) => k === valor));
  return (
    <div className="ap-seg" role="group" aria-label={etiqueta} style={{ '--n': opciones.length, '--i': i }}>
      <i />
      {opciones.map(([k, t]) => <button key={k} type="button" aria-pressed={k === valor} onClick={() => { toque(); alCambiar(k); }}>{t}</button>)}
    </div>
  );
}

export const Interruptor = ({ si }) => <i className={`ap-switch ${si ? 'on' : ''}`} aria-hidden="true" />;

export function Paso({ v, min = 0, max = 99, alCambiar, dice }) {
  const mas = (k) => { toque(); alCambiar(Math.max(min, Math.min(max, v + k))); };
  return (
    <span className="ap-paso">
      <button type="button" disabled={v <= min} onClick={() => mas(-1)} aria-label={`Menos ${dice}`}>−</button>
      <b key={v} aria-live="polite">{v}</b>
      <button type="button" disabled={v >= max} onClick={() => mas(1)} aria-label={`Más ${dice}`}>+</button>
    </span>
  );
}

// el botón de pagar, con el logo de su cartera
export function Pagar({ ocupado, disabled, onClick, children = 'Pagar con' }) {
  const { cartera } = useApp();
  return (
    <button type="button" className="ap-boton negro" disabled={ocupado || disabled} onClick={onClick} aria-label={`${children} ${cartera}`}>
      {ocupado ? 'Confirmando' : <>{children} <img className="ap-cartera" src={`/arda/pago/${cartera === 'Apple Pay' ? 'apple' : 'google'}-pay.svg`} alt="" /></>}
    </button>
  );
}

// subir una foto a la noche: solo la ven quienes estuvieron
export function BotonFoto({ noche, clase, etiqueta, children }) {
  const campo = useRef(null);
  const tomar = async (ev) => {
    const a = ev.target.files?.[0]; ev.target.value = ''; if (!a) return;
    try { subirFoto(noche, await achicarFoto(a, 900)); toque(20); isla({ k: 'listo', t: 'Tu foto ya está', s: 'La ven los de esta noche' }, 2200); } catch { isla({ k: 'mal', t: 'No se pudo leer', s: 'Prueba con otra foto' }, 2200); }
  };
  return <><button type="button" className={clase} aria-label={etiqueta} onClick={() => { toque(); campo.current.click(); }}>{children}</button><input ref={campo} type="file" accept="image/*" hidden onChange={tomar} /></>;
}

// quiénes vienen: los que ya pagaron, llenos; los que faltan, en línea punteada
const TONOS = ['#B4552B', '#2E5A68', '#8A6A1F', '#7A3B5E', '#4F6B3A', '#5B4A86'];
const tonoDe = (x) => TONOS[[...x].reduce((s, l) => s + l.charCodeAt(0), 0) % TONOS.length]; // cada quien, siempre su color
export function Gente({ nombres, faltan = 0, chica = false }) {
  return (
    <span className={`ap-gentes ${chica ? 'chica' : ''}`} aria-hidden="true">
      {nombres.map((x, i) => <i key={x + i} style={{ background: tonoDe(x) }}>{x.split(' ').map((y) => y[0]).slice(0, 2).join('')}</i>)}
      {Array.from({ length: faltan }, (_, i) => <i key={i} className="falta" />)}
    </span>
  );
}

// «Lienzo y caballete, materiales y guía, botana y una bebida»
export const Incluye = ({ de }) => de.map((x, i) => (i ? x[0].toLowerCase() + x.slice(1) : x)).join(', ');

// «Faltan 14 días» · «Faltan 5 h 20 min»
export function Falta({ n }) {
  useTic(15000);
  const ms = inicioDe(n) - ahora(); const h = ms / 3600000;
  if (ms <= 0) return 'Ya empezó';
  if (h < 1) return `Empieza en ${Math.ceil(h * 60)} min`;
  if (h < 24) return `Faltan ${Math.floor(h)} h ${Math.round((h % 1) * 60)} min`;
  const d = Math.round((new Date(inicioDe(n)).setHours(0, 0, 0, 0) - new Date(ahora()).setHours(0, 0, 0, 0)) / 86400000);
  return d === 1 ? 'Es mañana' : `Faltan ${d} días`;
}

// ── la obra etapa por etapa: la nueva se pinta a brochazos sobre la anterior ──
export function CuadroEtapas({ n, etapa, className = '', heroe = false }) {
  const guia = useMemo(() => guiaDe(n), [n]);
  const lienzo = useRef(null); const fondo = useRef(null); const antes = useRef(etapa);
  useEffect(() => {
    const de = antes.current; antes.current = etapa; const c = lienzo.current; const img = fondo.current;
    img.classList.toggle('boceto', etapa === 0 || etapa - 1 === 0);
    if (etapa <= de) { img.src = guia[etapa].img; img.classList.toggle('boceto', etapa === 0); c.style.opacity = 0; return undefined; }
    img.src = guia[etapa - 1].img; c.style.opacity = 1;
    const x = crearPintor(c, { nombre: `${n.obra.nombre}${etapa}`, pintura: guia[etapa].img }, true); x.ir(1, true);
    const t = setTimeout(() => { img.src = guia[etapa].img; img.classList.remove('boceto'); }, 2700);
    return () => { clearTimeout(t); x.fin(); };
  }, [etapa, guia, n]);
  return (
    <span className={className} data-heroe={heroe || undefined}>
      <Cuadro tipo={n.tipo} className="etapas">
        <span className="pila"><img ref={fondo} alt={`${n.obra.nombre}: ${guia[etapa].nombre}`} /><canvas ref={lienzo} aria-hidden="true" /></span>
      </Cuadro>
    </span>
  );
}
