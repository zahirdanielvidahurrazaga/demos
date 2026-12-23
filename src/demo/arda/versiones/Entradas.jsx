import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Flama } from '../marca';
import { precargar, prender } from './sonido';
import { useGrande } from './textos';
import './entradas.css';

// ─────────────────────────────────────────────────────────────────────────────
// Pantalla de carga de la versión C «El pabellón» (19-dic-2026, 3ª tanda; las
// dos anteriores no le gustaron a Zahir). Simple: la flama del logo se llena de
// abajo hacia arriba y abajo cuenta 000→100. Lista: los dos botones (con y sin
// sonido). Al entrar el fondo se va y la flama VUELA a su lugar en la portada
// (`.c-logo-flama`), que mientras tanto está oculta (`html.en-cargando`).
// «Pantalla completa» está desde el primer segundo (22-dic): para enseñarlo en
// grande desde el inicio, antes de escoger con o sin sonido.
// ─────────────────────────────────────────────────────────────────────────────

function useCarga() {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    let listo = false; let v = 0; let raf = 0; const t0 = performance.now();
    const ya = () => { listo = true; };
    window.addEventListener('arda-listo', ya);
    const paso = () => {
      const t = (performance.now() - t0) / 1000;
      const tope = listo || t > 7 ? 100 : Math.min(92, 30 + t * 22);
      v += (tope - v) * (t < 1.4 ? 0.025 : 0.06);
      if (t > 1.4 && tope === 100 && v > 99.4) v = 100;
      setPct(Math.floor(v));
      if (v < 100) raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('arda-listo', ya); };
  }, []);
  return pct;
}

const VUELO = 1250; // ms que tarda la flama en llegar a su lugar

export function EntradaLlama({ alEntrar }) {
  const pct = useCarga();
  const lista = pct >= 100;
  const [sale, setSale] = useState(false);
  const flama = useRef(null);
  const { grande, alternar, puede } = useGrande();
  useEffect(() => { if (lista) precargar(); }, [lista]); // mientras lees los botones se baja la música

  useLayoutEffect(() => {
    const raiz = document.documentElement;
    raiz.classList.add('en-cargando');
    return () => raiz.classList.remove('en-cargando');
  }, []);

  const entrar = (conSonido) => {
    if (sale) return;
    if (conSonido) prender();
    const el = flama.current;
    const destino = document.querySelector('.c-logo-flama');
    if (el && destino) {
      const a = el.getBoundingClientRect();
      const b = destino.getBoundingClientRect();
      const s = b.height / a.height;
      const dx = (b.left + b.width / 2) - (a.left + a.width / 2);
      const dy = (b.top + b.height / 2) - (a.top + a.height / 2);
      el.style.transform = `translate(${dx}px, ${dy}px) scale(${s})`;
    }
    setSale(true);
    setTimeout(() => {
      document.documentElement.classList.remove('en-cargando');
      alEntrar();
    }, VUELO);
  };

  return (
    <div className={`en-llama ${lista ? 'lista' : ''} ${sale ? 'sale' : ''}`} style={{ '--pct': pct / 100, '--vuelo': `${VUELO}ms` }}>
      <div className="en-llama-fondo" aria-hidden="true" />
      <div className="en-llama-centro">
        <div className="en-llama-flama" ref={flama} aria-hidden="true">
          <Flama className="base" />
          <Flama className="llena" />
        </div>
        <p className="en-llama-num" aria-live="polite">{String(pct).padStart(3, '0')}</p>
        <div className="en-llama-botones">
          <button type="button" className="con" onClick={() => entrar(true)} disabled={!lista || sale}>
            <span className="ondas" aria-hidden="true"><i /><i /><i /><i /><i /></span>
            <span className="txt">Entrar <em>con sonido</em></span>
          </button>
          <span className="sep" aria-hidden="true" />
          <button type="button" className="sin" onClick={() => entrar(false)} disabled={!lista || sale}>
            <span className="ondas quietas" aria-hidden="true"><i /><i /><i /><i /><i /></span>
            <span className="txt">Entrar <em>en silencio</em></span>
          </button>
        </div>
        {puede && (
          <button type="button" className="en-llama-grande" onClick={alternar} disabled={sale} aria-pressed={grande}>
            <svg viewBox="0 0 18 18" aria-hidden="true"><path d={grande ? 'M6.5 1.5v5h-5M11.5 1.5v5h5M16.5 11.5h-5v5M1.5 11.5h5v5' : 'M1.5 6.5v-5h5M11.5 1.5h5v5M16.5 11.5v5h-5M6.5 16.5h-5v-5'} /></svg>
            {grande ? 'Salir de pantalla completa' : 'Pantalla completa'}
          </button>
        )}
        <p className="en-llama-nota">Mejor con audífonos</p>
      </div>
    </div>
  );
}
