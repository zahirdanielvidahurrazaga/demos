import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin, X } from 'lucide-react';
import { Estrellas } from './comun';
import { PROXIMA, SUCURSALES, filaDe, horaDecimal } from './datos';
import { calificacion } from './operacion';
import LarryP from './LarryP';
import Pin, { LarryDe, PIN } from './Pines';

// BARRAS DEL SITIO: cada barra es un cartel con su Larry. Al tocarlo se abre AHÍ MISMO, como las
// fotos de la portada de Dalia: el cartel crece y se va a la izquierda (arriba en celular), los demás
// se desvanecen y a un lado sale su ficha. Al cerrar regresa a su lugar. No hay ventana encima.
// Cada cartel trae su avance (0 en su lugar, 1 abierto) y un solo bucle los lleva a su meta: por eso
// al pasar a otra barra una regresa mientras la otra crece.
const QUIETO = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const GIROS = [-2, 1.5, -1, 2];
const suave = (a) => a * a * (3 - 2 * a);

export default function Barras({ e, rolloRef }) {
  const sec = useRef(null); const lugares = useRef([]); const caja = useRef(null);
  const est = useRef({ ab: SUCURSALES.map(() => 0), g: 0, quien: -1, raf: 0, t: 0, m: [] });
  const [abierta, setAbierta] = useState(-1);
  const [ficha, setFicha] = useState(-1); // sigue montada mientras se va

  // a dónde va cada cartel: se mide al abrir y si cambia el tamaño, no en cada cuadro
  const medir = useCallback(() => {
    const s = est.current; const el = sec.current; const R = rolloRef.current; if (!el || !R) return;
    const SW = el.clientWidth; const cab = R.querySelector('.bp-cab')?.offsetHeight || 72; const SH = R.clientHeight - cab;
    const pad = parseFloat(getComputedStyle(el).paddingLeft); const movil = SW < 860;
    s.movil = movil; s.cab = cab; s.SH = SH;
    s.m = lugares.current.map((L) => {
      const w = L.offsetWidth; const h = L.offsetHeight;
      const k = movil ? Math.min((SW - 2 * pad) / w, (SH * 0.5) / h) : Math.min((SH * 0.92) / h, (SW * 0.34) / w);
      const x = movil ? (SW - w * k) / 2 : pad; const y = movil ? cab + 10 : cab + Math.max(0, (SH - h * k) / 2);
      return { k, x, y, w: w * k, h: h * k, dx: x + (w * k) / 2 - (L.offsetLeft + w / 2), dy: y + (h * k) / 2 - (L.offsetTop + h / 2) };
    });
    const m = s.m[Math.max(0, s.quien)]; const c = caja.current; if (!c || !m) return;
    const hueco = Math.min(64, Math.max(30, SW * 0.04));
    if (movil) Object.assign(c.style, { left: `${pad}px`, top: `${m.y + m.h + 22}px`, width: `${SW - 2 * pad}px`, height: 'auto' });
    else Object.assign(c.style, { left: `${m.x + m.w + hueco}px`, top: `${m.y}px`, width: `${SW - pad - m.x - m.w - hueco}px`, height: `${m.h}px` });
    if (s.quien >= 0) el.style.minHeight = movil ? `${m.y + m.h + 22 + c.scrollHeight + 48}px` : '';
  }, [rolloRef]);

  const arranca = useCallback(() => {
    const s = est.current; if (s.raf) return; s.t = 0;
    const cuadro = (t) => {
      const f = QUIETO ? 1 : 1 - Math.exp(-Math.min(50, s.t ? t - s.t : 16) / 165); s.t = t; // el paso de Dalia, igual a 60 que a 120 cuadros
      let sigue = false;
      const lleva = (de, a) => { const v = de + (a - de) * f; if (Math.abs(a - v) < 0.0012) return a; sigue = true; return v; };
      s.g = lleva(s.g, s.quien >= 0 ? 1 : 0); const G = suave(s.g);
      lugares.current.forEach((L, i) => {
        s.ab[i] = lleva(s.ab[i], s.quien === i ? 1 : 0); const ab = suave(s.ab[i]); const m = s.m[i]; const p = L.firstElementChild;
        p.style.transform = ab && m ? `translate(${m.dx * ab}px, ${m.dy * ab}px) scale(${1 + (m.k - 1) * ab})` : '';
        p.style.setProperty('--ab', ab.toFixed(4)); L.style.opacity = Math.max(ab, 1 - G); L.style.zIndex = ab > 0.001 ? 5 + (s.quien === i ? 1 : 0) : '';
        L.classList.toggle('vuela', ab > 0 && ab < 1);
      });
      sec.current?.style.setProperty('--g', G.toFixed(4));
      if (sigue) s.raf = requestAnimationFrame(cuadro);
      else { s.raf = 0; if (s.quien < 0) { setFicha(-1); if (sec.current) sec.current.style.minHeight = ''; } }
    };
    s.raf = requestAnimationFrame(cuadro);
  }, []);

  const abrir = useCallback((i) => { est.current.quien = i; setAbierta(i); setFicha(i); }, []);
  const cerrar = useCallback(() => {
    const s = est.current; const L = lugares.current[s.quien]; const R = rolloRef.current; if (!L) return;
    s.quien = -1; setAbierta(-1);
    // su lugar puede haber quedado fuera de la vista (celular): la página se desliza hasta ahí
    const y = sec.current.offsetTop + L.offsetTop; const alto = L.offsetHeight;
    if (y < R.scrollTop + s.cab || y + alto > R.scrollTop + R.clientHeight) R.scrollTo({ top: Math.max(sec.current.offsetTop, y - s.cab - Math.max(20, (s.SH - alto) / 2)), behavior: QUIETO ? 'auto' : 'smooth' });
    L.querySelector('button')?.focus({ preventScroll: true });
    arranca();
  }, [arranca, rolloRef]);
  const mover = useCallback((d) => abrir((est.current.quien + d + SUCURSALES.length) % SUCURSALES.length), [abrir]);

  // la ficha ya está en la página: se mide, se alinea la sección y arranca el vuelo
  useEffect(() => {
    if (abierta < 0) return undefined;
    medir(); arranca();
    rolloRef.current?.scrollTo({ top: sec.current.offsetTop, behavior: QUIETO ? 'auto' : 'smooth' });
    const tecla = (ev) => { if (ev.key === 'Escape') cerrar(); if (ev.key === 'ArrowRight') mover(1); if (ev.key === 'ArrowLeft') mover(-1); };
    const ro = new ResizeObserver(() => { medir(); arranca(); }); ro.observe(rolloRef.current); if (caja.current) ro.observe(caja.current);
    window.addEventListener('keydown', tecla);
    return () => { window.removeEventListener('keydown', tecla); ro.disconnect(); };
  }, [abierta, medir, arranca, cerrar, mover, rolloRef]);
  useEffect(() => () => cancelAnimationFrame(est.current.raf), []);

  return (
    <section id="bp-barras" ref={sec} className="bp-barras" data-abierta={abierta >= 0 || undefined} data-revela>
      <h2 className="bp-titulo chico claro" aria-hidden={abierta >= 0}><span>4 barras</span><span>en Puebla</span></h2>
      <div className="bp-carteles">
        {SUCURSALES.map((s, i) => (
          <div key={s.id} className="bp-cartel-lugar" ref={(n) => { lugares.current[i] = n; }}>
            <button type="button" className={`bp-cartel ${s.id} ${abierta === i ? 'si' : ''}`} style={{ '--f': PIN[s.id].fondo, '--giro': `${GIROS[i]}deg` }}
              tabIndex={abierta >= 0 && abierta !== i ? -1 : 0} aria-expanded={abierta === i} aria-label={`${s.nombre}, ${s.zona}`} onClick={() => (abierta === i ? cerrar() : abrir(i))}>
              <span className="bp-cartel-arriba"><h3>{s.nombre}</h3><i className="bp-cartel-mas" aria-hidden="true" /></span>
              <span className="bp-cartel-zona">{s.zona}</span>
              <LarryDe cual={s.id} />
              <span className="bp-cartel-fila"><i />{filaDe(e, s.id).texto}</span>
            </button>
          </div>
        ))}
        <article className="bp-cartel-lugar pronto">
          <div className="bp-cartel centro" style={{ '--giro': '-1.5deg' }}>
            <span className="bp-cartel-arriba"><h3>{PROXIMA.nombre}</h3></span>
            <span className="bp-cartel-zona">{PROXIMA.zona}</span>
            <LarryDe cual="centro" borde="#F2EDE2" />
          </div>
        </article>
      </div>
      <div ref={caja} className={`bp-ficha-caja ${abierta >= 0 ? 'abierta' : ''}`}>
        {ficha >= 0 && <Ficha key={ficha} e={e} i={ficha} alCerrar={cerrar} alMover={mover} />}
      </div>
    </section>
  );
}

// Fotos: si existe public/barista/sucursales/<id>-1.webp (…-3) se ve; si no, el hueco dice qué foto va.
// Reseñas: las que dejan en la app (hoy de ejemplo); las de Google se enlazan.
const FOTOS = [['Fachada', 'saluda', 'Aquí va la fachada'], ['La barra', 'termo', 'Aquí va la barra'], ['Las mesas', 'sella', 'Aquí van las mesas']];
function Foto({ s, n }) {
  const [falta, setFalta] = useState(false); const [que, pose, hueco] = FOTOS[n];
  return (
    <figure className={falta ? 'falta' : ''}>
      {falta ? <LarryP id={`foto-${s.id}-${n}`} pose={pose} /> : <img src={`${import.meta.env.BASE_URL}barista/sucursales/${s.id}-${n + 1}.webp`} alt={`${que} de ${s.nombre}`} onError={() => setFalta(true)} />}
      <figcaption>{falta ? hueco : que}</figcaption>
    </figure>
  );
}

function Ficha({ e, i, alCerrar, alMover }) {
  const s = SUCURSALES[i]; const h = horaDecimal(e); const abierta = h >= s.abre && h < s.cierra; const f = filaDe(e, s.id);
  const res = e.op.opiniones.filter((o) => o.suc === s.id); const cal = calificacion(e, s.id); const punto = `${s.lat},${s.lng}`;
  return (
    <div className="bp-ficha" role="region" aria-label={`Barra ${s.nombre}`}>
      <div className="bp-ficha-cab">
        <span>Barra {i + 1} de {SUCURSALES.length}</span>
        <button type="button" className="redondo" onClick={() => alMover(-1)} aria-label="Barra anterior"><ChevronLeft size={20} /></button>
        <button type="button" className="redondo" onClick={() => alMover(1)} aria-label="Barra siguiente"><ChevronRight size={20} /></button>
        <button type="button" className="cerrar" onClick={alCerrar}>Cerrar <X size={17} /></button>
      </div>
      <ul className="bp-ficha-datos">
        <li><b>{abierta ? 'Abierta ahora' : 'Cerrada ahora'}</b>{s.abre}:00 a {s.cierra}:00</li>
        <li><b>{abierta ? f.texto : 'La fila'}</b>{abierta ? `Unos ${f.minutos} minutos` : `Abre a las ${s.abre}:00`}</li>
        <li className="pin"><Pin suc={s.id} size={54} giro={-6} /><span><b>{PIN[s.id].texto}</b>El pin que te llevas aquí</span></li>
      </ul>
      <div className="bp-ficha-fotos">{FOTOS.map((x, n) => <Foto key={x[0]} s={s} n={n} />)}</div>
      <div className="bp-ficha-dos">
        <div className="bp-ficha-mapa">
          <iframe title={`Mapa de ${s.nombre}`} src={`https://maps.google.com/maps?q=${punto}&z=16&output=embed`} loading="lazy" referrerPolicy="no-referrer" />
          <a href={`https://www.google.com/maps/dir/?api=1&destination=${punto}`} target="_blank" rel="noreferrer"><MapPin size={17} /> Cómo llegar</a>
        </div>
        <div className="bp-ficha-res">
          <p className="bp-ficha-cal"><b>{cal.prom.toFixed(1)}</b><Estrellas n={cal.prom} size={18} /><span>{cal.n} opiniones de ejemplo</span>
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Barista Coffee Club ${s.nombre} Puebla`)}`} target="_blank" rel="noreferrer">Ver las de Google</a></p>
          <ul>{res.slice(0, 4).map((o) => <li key={o.id}><p>{o.texto}</p><em>{o.nombre}<Estrellas n={o.estrellas} size={12} /></em></li>)}</ul>
        </div>
      </div>
    </div>
  );
}
