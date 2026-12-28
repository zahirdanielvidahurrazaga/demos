import { useEffect, useMemo, useRef, useState } from 'react';
import { INTENSIDAD, lista } from './marcaTextos';
import { Onda } from './marcaPiezas';
import { RITMO, RITMOS, ocupados } from './marcaRitmos';

// LA SALA DE K — hecha en 3D y pintada entera del color del ritmo, con la palabra de bulto y los diez reformers que
// corren uno tras otro (scripts/alma/marca/cuarto.py). Aquí mismo escoges ritmo, clase y TU reformer, sin cambiar de página.
// Al cambiar de ritmo, el color nuevo entra con la orilla en forma de su onda.
// Dónde queda cada reformer en la imagen (0..1), de lugares.json:
const LUGARES = {
  h: [[0.5416, 0.5838], [0.6025, 0.8327], [0.5686, 0.6942], [0.5196, 0.4939], [0.5013, 0.4192], [0.8565, 0.7852], [0.7961, 0.6567], [0.7475, 0.5535], [0.7077, 0.4688], [0.6744, 0.3981]],
  v: [[0.24, 0.4676], [0.2685, 0.6624], [0.2531, 0.557], [0.2288, 0.3907], [0.219, 0.324], [0.7536, 0.6335], [0.6995, 0.5325], [0.6535, 0.4466], [0.6138, 0.3726], [0.5793, 0.3082]],
};
const ORDEN = [4, 9, 3, 8, 0, 7, 2, 6, 1, 5];   // se numeran como se leen: del fondo hacia acá, de izquierda a derecha

export default function SalaRitmo({ ritmo, alCambiar, vertical, quieto, clase, alHorario, lugar, alLugar, alApartar, enviando, aviso }) {
  const caja = useRef(null); const capas = useRef({}); const antes = useRef(ritmo); const [ve, setVe] = useState(false); const [ver, setVer] = useState(false); const [sitios, setSitios] = useState([]); const modo = vertical ? 'v' : 'h';
  const r = RITMO[ritmo]; const llenos = useMemo(() => ocupados(clase), [clase]); const llena = clase?.lugares === 0; const libre = lugar !== null && !llenos.has(lugar); const palabra = /reformer/i.test(clase?.titulo || '') ? 'reformer' : 'lugar';

  // el color que entra trae la orilla de su onda
  useEffect(() => {
    const de = antes.current; if (de === ritmo) return undefined; antes.current = ritmo; const entra = capas.current[ritmo]; const sale = capas.current[de]; if (!entra) return undefined;
    const haciaDer = RITMOS.findIndex((q) => q.id === ritmo) > RITMOS.findIndex((q) => q.id === de); RITMOS.forEach((q) => { const el = capas.current[q.id]; el.style.zIndex = q.id === ritmo ? 3 : q.id === de ? 2 : 1; el.style.visibility = q.id === ritmo || q.id === de ? 'visible' : 'hidden'; });
    const fin = () => { entra.style.clipPath = ''; sale.style.visibility = 'hidden'; }; if (quieto) { fin(); return undefined; }
    const dura = 1150 / Math.sqrt(RITMO[ritmo].vel); const t0 = performance.now(); let c = 0; const n = 48; const corre = (t) => {
      const k = Math.min(1, (t - t0) / dura); const s = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2; const A = 9 * RITMO[ritmo].alto; const x0 = -A * 1.1 + (100 + 2.2 * A) * s; let d = '';
      for (let i = 0; i <= n; i += 1) { const u = i / n; const x = x0 + A * Math.sin(u * Math.PI * 2 * RITMO[ritmo].vueltas * 0.55 + k * 7); d += `${haciaDer ? 100 - x : x}% ${u * 100}%,`; }
      entra.style.clipPath = `polygon(${d}${haciaDer ? '100% 100%,100% 0%' : '0% 100%,0% 0%'})`; if (k < 1) c = requestAnimationFrame(corre); else fin();
    }; corre(t0); c = requestAnimationFrame(corre); return () => { cancelAnimationFrame(c); fin(); };
  }, [ritmo, quieto]);

  useEffect(() => { if (!ver) return undefined; const f = (e) => { if (e.key === 'Escape') setVer(false); }; window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, [ver]);

  // solo corre la película del ritmo que se ve
  useEffect(() => { const io = new IntersectionObserver(([q]) => setVe(q.isIntersecting), { rootMargin: '120px' }); io.observe(caja.current); return () => io.disconnect(); }, []);
  useEffect(() => { RITMOS.forEach((q) => { const v = capas.current[q.id]?.querySelector('video'); if (!v || !v.hasAttribute('src')) return; if (ve && q.id === ritmo && !quieto) v.play().catch(() => {}); else v.pause(); }); }, [ve, ritmo, quieto, modo]);

  // los números van pegados a los reformers, sea cual sea la pantalla
  useEffect(() => {
    const f = () => { const v = capas.current[RITMOS[1].id]; const im = v.querySelector('video'); const a = im.getBoundingClientRect(); const b = caja.current.getBoundingClientRect(); const [w, h] = vertical ? [9, 16] : [16, 9]; const e = Math.max(a.width / w, a.height / h); const px = (a.width - w * e) * 0.5; const py = (a.height - h * e) * (vertical ? 0 : 0.25); setSitios(ORDEN.map((i) => { const [x, y] = LUGARES[modo][i]; return [a.left - b.left + px + x * w * e, a.top - b.top + py + y * h * e]; })); };
    f(); const ro = new ResizeObserver(f); ro.observe(caja.current); return () => ro.disconnect();
  }, [vertical, modo]);

  // en pantallas bajitas la sala es más alta que la pantalla: al escoger, lo que sigue (apartar o la ficha) queda a la vista
  const aLaVista = () => { const abajo = caja.current.getBoundingClientRect().bottom - window.innerHeight; if (abajo > 4) caja.current.closest('.mk-rollo')?.scrollBy({ top: abajo, behavior: quieto ? 'auto' : 'smooth' }); };

  // en celular también se cambia deslizando
  const dedo = useRef(null); const paso = (d) => { const i = RITMOS.findIndex((q) => q.id === ritmo) + d; if (RITMOS[i]) alCambiar(RITMOS[i].id); };
  return (
    <div className="mk-sala" ref={caja} onPointerDown={(e) => { if (!e.target.closest('button')) dedo.current = [e.clientX, e.clientY]; }} onPointerUp={(e) => { if (!dedo.current) return; const dx = e.clientX - dedo.current[0]; const dy = e.clientY - dedo.current[1]; dedo.current = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.6) paso(dx < 0 ? 1 : -1); }} onPointerCancel={() => { dedo.current = null; }}>
      {RITMOS.map((q) => (
        <div key={q.id} className="mk-capa" data-ritmo={q.id} ref={(el) => { if (el) capas.current[q.id] = el; }} style={{ zIndex: q.id === ritmo ? 2 : 1 }}>
          <video key={modo} src={`/alma/marca/sala-${q.id}-${modo}.mp4`} poster={`/alma/marca/sala-${q.id}-${modo}.webp`} muted loop playsInline preload="metadata" aria-hidden="true" /><i />
        </div>
      ))}
      <div className="mk-numeros" role="group" aria-label={`Escoge tu ${palabra}`}>{!llena && clase && sitios.map(([x, y], n) => <button key={n} type="button" style={{ left: x, top: y }} disabled={llenos.has(n)} aria-pressed={lugar === n} aria-label={`${palabra} ${n + 1}${llenos.has(n) ? ', ocupado' : ''}`} onClick={() => { alLugar(n); aLaVista(); }}><b>{n + 1}</b></button>)}</div>
      {ver && <div className="mk-ficha" role="region" aria-label={INTENSIDAD[ritmo].nivel} key={`f${ritmo}`}><button type="button" className="mk-x" aria-label="Cerrar" onClick={() => setVer(false)}>×</button><h4>Qué se hace</h4><p>{INTENSIDAD[ritmo].haces}</p><h4>Qué trabajas</h4><p>{lista(INTENSIDAD[ritmo].trabajas)}.</p><h4>Ideal para</h4><p>{INTENSIDAD[ritmo].para}</p></div>}
      <div className="mk-mando">
        <div className="mk-info" key={ritmo}><Onda r={r} w={150} h={40} viva={!quieto} grueso={6} /><h3>{INTENSIDAD[ritmo].nivel}</h3><button type="button" className="mk-que" aria-expanded={ver} onClick={() => { setVer(!ver); if (!ver) aLaVista(); }}>Qué se hace <i aria-hidden="true">+</i></button></div>
        {clase ? <p className="mk-cual"><b>{clase.titulo}</b><span>{clase.dia}, {clase.hora} {clase.sufijo}</span><button type="button" onClick={alHorario}>Cambiar</button></p> : <p className="mk-cual">No hay clases de {r.id} en los próximos días.</p>}
        {clase && <button type="button" className="mk-boton mk-aparta" disabled={enviando || (clase.estado === 'libre' && !libre)} onClick={alApartar}>{enviando ? 'Apartando…' : clase.estado === 'mia' ? 'Ya la tienes, verla en la app' : clase.estado === 'espera' ? 'Ya estás formada, verla en la app' : clase.estado === 'oferta' ? 'Se liberó tu lugar, verlo en la app' : llena ? 'Formarme en la lista de espera' : libre ? `Apartar el ${palabra} ${lugar + 1}` : `Escoge tu ${palabra} en la sala`}</button>}
        {aviso && <p className="mk-aviso" role="alert">{aviso}</p>}
      </div>
      <div className="mk-ritmos" role="radiogroup" aria-label="Intensidad">{RITMOS.map((q) => <button key={q.id} type="button" role="radio" aria-checked={q.id === ritmo} onClick={() => alCambiar(q.id)}><Onda r={q} w={38} h={20} viva={!quieto && q.id === ritmo && ve} grueso={3} /><span>{q.nombre}<small>{INTENSIDAD[q.id].corto}</small></span></button>)}</div>
    </div>
  );
}
