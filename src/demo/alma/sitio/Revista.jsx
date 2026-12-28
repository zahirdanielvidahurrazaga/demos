import { useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { crearRevista, MARCAS } from './motorRevista';
import { ARTICULOS, LETRAS } from './paginas';
import { Carga } from './comun';
import { apartaTexto, lugaresTexto, useSinMovimiento, useTipos } from './usos';
import { campana, despierta, hoja } from './sonido';
import { KaizenWordmark } from '../../kaizen/marca';
import './revista.css';

// G · LA REVISTA — abres el sitio adentro de la portada. Al bajar resulta que
// era una revista sobre la mesa: se abre, pasan las hojas y en cada artículo la
// cámara se mete a la foto y se vuelve película.
const NOMBRES = ARTICULOS.map((a) => a.tipo); const IDS = Object.keys(LETRAS);
const inicial = () => { const q = new URLSearchParams(window.location.search).get('letra'); return IDS.includes(q) ? q : 'bodoni'; };

export default function Revista({ alApp }) {
  const rollo = useRef(null); const lienzo = useRef(null); const marco = useRef(null); const motor = useRef(null); const quieto = useSinMovimiento(); const tipos = useTipos(NOMBRES); const { coaches } = useAuth();
  const [v, setV] = useState(0); const [fallo, setFallo] = useState(false); const [donde, setDonde] = useState('portada'); const [letra, setLetra] = useState(inicial); const [clase, setClase] = useState({}); const datos = useRef({ tipos, letra });
  const nombres = useMemo(() => [...new Set((coaches || []).map((c) => c.full_name).filter(Boolean))].slice(0, 6), [coaches]); const textos = tipos.map((t) => t.texto).join('|');
  useEffect(() => { datos.current = { tipos, letra }; });
  const irA = (u) => { const el = rollo.current; el.scrollTo({ top: (u / MARCAS.total) * (el.scrollHeight - el.clientHeight), behavior: quieto ? 'auto' : 'smooth' }); };

  useEffect(() => {
    let x; let cuadro = 0; let antes = performance.now(); let u = 0; let lugar = ''; let giros = []; let abre = 0; let listo = false; const el = rollo.current; try { x = crearRevista(lienzo.current, { ...datos.current, alListo: (k) => { setV(k); if (k >= 1) listo = true; } }); } catch { queueMicrotask(() => setFallo(true)); return undefined; } motor.current = x;
    const corre = (t) => {
      const dt = Math.min(50, t - antes); antes = t; const meta = (el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight)) * MARCAS.total; u = quieto ? meta : u + (meta - u) * (1 - Math.exp(-dt / 130)); if (listo) abre = Math.min(1, abre + dt / (quieto ? 1 : 1900)); x.s.sale = Math.max(0, (abre - 0.35) / 0.65); x.pinta(t / 1000, dt, u, { quieto });
      const s = x.s; s.giros.forEach((g, i) => { if (giros[i] !== undefined && (g > 0.12) !== (giros[i] > 0.12)) hoja(); }); giros = s.giros; const j = s.ks.findIndex((k) => k > 0.72); const q = j >= 0 ? `a${j}` : s.kp > 0.8 ? 'portada' : s.final > 0.6 ? 'fin' : 'mesa';
      if (q !== lugar) { lugar = q; setDonde(q); if (j >= 0) campana(j); } marco.current.style.setProperty('--k', s.kt.toFixed(3)); marco.current.style.setProperty('--abre', (1 - (1 - abre) ** 3).toFixed(3)); marco.current.style.setProperty('--u', (u / MARCAS.total).toFixed(4)); cuadro = requestAnimationFrame(corre);
    };
    cuadro = requestAnimationFrame(corre); if (import.meta.env.DEV) window.__revista = x; return () => { cancelAnimationFrame(cuadro); motor.current = null; x.cierra(); };
  }, [quieto]);
  // la letra y los textos se vuelven a imprimir sin mover la cámara
  const impreso = useRef(`${letra}${textos}`); useEffect(() => { const q = `${letra}${textos}`; if (impreso.current === q || v < 1) return; impreso.current = q; motor.current?.letra(letra, datos.current.tipos); }, [letra, textos, v]);
  useEffect(() => { const tecla = (e) => { const d = ['ArrowDown', 'PageDown', ' '].includes(e.key) ? 1 : ['ArrowUp', 'PageUp'].includes(e.key) ? -1 : 0; if (!d || e.target.closest?.('button')) return; e.preventDefault(); rollo.current.scrollBy({ top: d * rollo.current.clientHeight * 0.9, behavior: 'smooth' }); }; window.addEventListener('keydown', tecla); return () => window.removeEventListener('keydown', tecla); }, []);

  const punto = (e) => { const c = lienzo.current.getBoundingClientRect(); return [e.clientX - c.left, e.clientY - c.top]; };
  const mueve = (e) => { const x = motor.current; if (!x || e.pointerType === 'touch') return; const p = punto(e); x.apunta(...p); rollo.current.style.cursor = donde === 'mesa' && x.toca(...p) ? 'pointer' : ''; };
  const toca = (e) => { despierta(); if (e.target.closest('button, a') || donde !== 'mesa') return; const q = motor.current?.toca(...punto(e)); if (q?.abre) irA(MARCAS.indice); else if (q) irA(MARCAS.dentro(q.art)); };
  const menu = [['portada', 'Portada', MARCAS.portada], ...ARTICULOS.map((a, j) => [`a${j}`, a.corto, MARCAS.dentro(j)])];
  return (
    <section className="as-g" data-donde={donde} style={{ '--rv-letra': LETRAS[letra].css }}>
      <div className="rv-rollo" ref={rollo} onPointerMove={mueve} onClick={toca} tabIndex={-1}>
        <div className="rv-marco" ref={marco}>
          <h1 className="as-oculto">Alma, estudio de pilates</h1><canvas ref={lienzo} className="as-lienzo" aria-label="Una revista abierta sobre una mesa; sus fotos se mueven" />
          <i className="rv-barra arriba" /><i className="rv-barra abajo" />
          <p className="rv-baja" data-on={donde === 'portada'}>Baja despacio</p>
          {tipos.map((t, j) => {
            const c = t.clases.find((q) => q.id === clase[j]) || t.clases[0]; const on = donde === `a${j}`;
            return (
              <div key={t.titulo} className="rv-dentro" data-on={on} inert={!on}>
                <h2 className="as-oculto">{t.titulo}</h2>
                {c ? <><div className="as-cuando">{t.clases.map((q) => <button key={q.id} type="button" aria-pressed={q === c} onClick={() => setClase((o) => ({ ...o, [j]: q.id }))}><b>{q.hora}<em>{q.sufijo}</em></b><span>{q.dia}</span></button>)}</div>
                  <div className="as-va"><button type="button" className="as-boton" onClick={() => alApp(c)}>{apartaTexto(c)}</button><span>Con {c.coach}. {lugaresTexto(c)}.</span></div></> : <p>Esta semana no hay fecha para esta clase.</p>}
              </div>
            );
          })}
          <div className="rv-fin" data-on={donde === 'fin'} inert={donde !== 'fin'}>
            <h2>Nos vemos en el estudio</h2>
            {nombres.length > 0 && <dl><dt>Con</dt><dd>{nombres.map((q) => <span key={q}>{q}</span>)}</dd></dl>}
            <button type="button" className="as-boton" onClick={() => alApp()}>Ver los horarios</button>
            <a href="https://kaizenstudiomx.com" target="_blank" rel="noreferrer">Developed by <KaizenWordmark height={11} /></a>
          </div>
          <nav className="as-pasos" aria-label="Páginas">{menu.map(([id, t, u]) => <button key={id} type="button" aria-current={donde === id} onClick={() => irA(u)}>{t}</button>)}</nav>
          <button type="button" className="rv-letra" onClick={() => setLetra(IDS[(IDS.indexOf(letra) + 1) % IDS.length])}>Letra {IDS.indexOf(letra) + 1} de {IDS.length}: {LETRAS[letra].nombre}</button>
          <Carga v={fallo ? 1 : v} />
        </div>
        <div className="rv-largo" style={{ '--total': MARCAS.total }} />
      </div>
    </section>
  );
}
