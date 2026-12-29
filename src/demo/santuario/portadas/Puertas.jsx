import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { QUIETO, avisar, grabando, mezcla, tope, useCiclo } from './comun';

// PORTADA 3 · PUERTAS. Una pared en calma con dos puertas: detrás de una está Santuario y detrás de la otra, Elite.
//
// Cada puerta es una capa a pantalla completa recortada con `clip-path`; al escogerla, el recorte crece hasta ser la pantalla y la otra se queda en la esquina,
// chiquita, para cambiar de sucursal. Cada una tiene su letra, su luz y su forma de hablar; no se mezclan.
// Video: Pexels 7672116 (cottonbro studio). Foto: Pexels 8436433 (Yan Krukau). Licencia libre; para el gimnasio real van las suyas.
const FOTO = 'https://images.pexels.com/photos/8436433/pexels-photo-8436433.jpeg?auto=compress&cs=tinysrgb&w=2400';
const VIDEO = 'https://videos.pexels.com/video-files/7672116/7672116-uhd_1440_2732_25fps.mp4';
const QUIEN = {
  santuario: { nombre: 'Santuario', que: 'Clases en grupo', titulo: ['Entrena', 'en grupo'], texto: 'Calistenia y fuerza, de principiante a avanzado. Llegas a la hora que te quede.', boton: 'Ver horarios', enlaces: ['Horarios', 'Clases', 'Planes'] },
  elite: { nombre: 'Elite', que: 'Entrenamiento personal', titulo: ['Un coach', 'para ti'], texto: 'Tu plan, tus avances y tu recuperación, con la misma persona todo el mes.', boton: 'Conoce a los coaches', enlaces: ['Coaches', 'El lugar', 'Planes'] },
};
const IDS = ['santuario', 'elite'];
const GUION = [[2, null, 'santuario'], [3.1, null, 'elite'], [4.1, 'elite', null], [6.6, 'santuario', null], [9, null, null]]; // lo que pasa cuando se graba

function meta(id, abierta, mira, W, H, inicio) {
  const movil = W / H < 0.85; const i = IDS.indexOf(id);
  if (abierta === id) return { x: 0, y: 0, w: W, h: H, r: 0, a: 1 };
  if (abierta) { const w = movil ? 54 : 74; const h = movil ? 76 : 104; return { x: W - w - (movil ? 18 : 40), y: H - h - (movil ? 84 : 40), w, h, r: id === 'elite' ? w / 2 : 3, a: 0 }; }
  const base = movil ? W * 0.41 : Math.min(W * 0.235, H * 0.46); const alto = movil ? H * 0.47 : H * 0.6; const piso = movil ? H * 0.735 : H * 0.83; const c = movil ? W * (i ? 0.738 : 0.262) : W * (i ? 0.655 : 0.345);
  const f = mira === id ? 1.16 : mira ? 0.9 : 1; const w = base * f * inicio; const h = alto * (mira === id ? 1.05 : 1);
  return { x: c - w / 2, y: piso - h, w, h, r: id === 'elite' ? w / 2 : 3, a: 0 };
}

export default function Puertas() {
  const [abierta, setAbierta] = useState(null); const [mira, setMira] = useState(null); const [foto, setFoto] = useState('/santuario/elite.webp');
  const capas = useRef({}); const medios = useRef({}); const luces = useRef({}); const marcos = useRef({}); const botones = useRef({}); const guion = useRef(0); const letreros = useRef({}); const video = useRef(null);
  const puerta = useRef({}); const raton = useRef({ mx: 0, my: 0 }); const lento = useRef({ sx: 0, sy: 0 });

  useEffect(() => { const i = new Image(); i.onload = () => setFoto(FOTO); i.src = FOTO; const mover = (e) => { raton.current = { mx: e.clientX / window.innerWidth - 0.5, my: e.clientY / window.innerHeight - 0.5 }; }; window.addEventListener('pointermove', mover, { passive: true }); return () => window.removeEventListener('pointermove', mover); }, []);
  useEffect(() => { const k = (e) => { if (e.key === 'Escape') setAbierta(null); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, []);

  useCiclo((dt, t) => {
    const o = lento.current; const { mx, my } = raton.current; const W = document.documentElement.clientWidth; const H = window.innerHeight; const quieto = QUIETO();
    o.sx += (mx - o.sx) * (1 - Math.exp(-dt * 4)); o.sy += (my - o.sy) * (1 - Math.exp(-dt * 4));
    if (grabando()) while (GUION[guion.current] && t > GUION[guion.current][0]) { const [, a, z] = GUION[guion.current]; setMira(z); setAbierta(a); guion.current += 1; }
    for (const id of IDS) {
      const i = IDS.indexOf(id); const entra = quieto ? 1 : tope((t - 0.35 - i * 0.18) / 1.25); const inicio = 1 - (1 - entra) ** 4;
      let m = meta(id, abierta, mira, W, H, inicio); let v = puerta.current[id]; if (!v || quieto) { v = { ...m }; puerta.current[id] = v; }
      // de una sucursal a la otra: la que estaba abierta espera a que la nueva la tape, y entonces nace chiquita en la esquina (la pared no se asoma)
      const queda = abierta && abierta !== id && v.a > 0.9; if (queda) { if ((puerta.current[abierta]?.a ?? 0) < 0.985) m = { x: 0, y: 0, w: W, h: H, r: 0, a: 1 }; else { v = { ...m, x: m.x + m.w / 2, y: m.y + m.h, w: 0, h: 0 }; puerta.current[id] = v; } }
      const k = 1 - Math.exp(-dt * (abierta === id ? 4.6 : 6.2)); for (const c of ['x', 'y', 'w', 'h', 'r', 'a']) v[c] += (m[c] - v[c]) * (entra < 1 && c !== 'a' ? 1 : k);
      const capa = capas.current[id]; const medio = medios.current[id]; if (!capa || !medio) continue;
      const a = tope(v.a); const bajo = Math.max(0, H - v.y - v.h); const der = Math.max(0, W - v.x - v.w); const r = Math.max(0, v.r);
      capa.style.clipPath = a > 0.996 ? 'none' : `inset(${v.y.toFixed(1)}px ${der.toFixed(1)}px ${bajo.toFixed(1)}px ${v.x.toFixed(1)}px round ${r.toFixed(1)}px ${r.toFixed(1)}px ${Math.min(r, 3)}px ${Math.min(r, 3)}px)`;
      capa.style.zIndex = abierta && abierta !== id ? (a > 0.5 ? 2 : 4) : a > 0.01 ? 3 : 2; capa.style.setProperty('--a', a.toFixed(4));
      // lo de adentro se mueve menos que la puerta: se siente que hay un lugar detrás
      // y abierta en compu, la escena se hace a un lado: las palabras quedan junto a las personas, nunca encima
      const lado = W / H >= 0.85 ? a : 0; capa.style.setProperty('--l', lado.toFixed(4)); const w = mezcla(Math.max(v.w * 1.16, 40), W * 0.64, lado); const h = v.h * 1.12; const cx = mezcla(v.x + v.w / 2, W * (i ? 0.3 : 0.7), lado);
      const dx = (-o.sx * 26) * (1 - a * 0.55); const dy = (-o.sy * 18) * (1 - a * 0.55);
      medio.style.width = `${w}px`; medio.style.height = `${h}px`; medio.style.transform = `translate3d(${cx - w / 2 + dx}px, ${v.y + v.h / 2 - h / 2 + dy}px, 0)`;
      const b = botones.current[id]; if (b) { b.style.transform = `translate3d(${v.x}px, ${v.y}px, 0)`; b.style.width = `${v.w}px`; b.style.height = `${v.h}px`; }
      const marco = marcos.current[id]; if (marco) { marco.style.transform = `translate3d(${v.x}px, ${v.y}px, 0)`; marco.style.width = `${v.w}px`; marco.style.height = `${v.h}px`; marco.style.borderRadius = `${r}px ${r}px 0 0`; marco.style.opacity = abierta ? 0 : inicio; }
      const luz = luces.current[id]; if (luz) { luz.style.transform = `translate3d(${v.x + v.w / 2}px, ${v.y + v.h}px, 0) scaleX(${v.w / 100}) skewX(${(o.sx * -10).toFixed(2)}deg)`; luz.style.opacity = abierta ? 0 : inicio * (mira === id ? 1 : mira ? 0.35 : 0.7); }
      const l = letreros.current[id]; if (l) { l.style.transform = `translate3d(${v.x + v.w / 2}px, ${v.y + v.h}px, 0) translateX(-50%)`; l.style.opacity = abierta ? 0 : tope((t - 1.1 - i * 0.15) * 2) * (mira && mira !== id ? 0.45 : 1); }
    }
    const v = video.current; if (v && v.readyState > 1) { if (v.currentTime > 21) v.currentTime = 0.2; v.playbackRate = abierta === 'santuario' || mira === 'santuario' ? 1 : 0.6; if (v.paused) v.play().catch(() => {}); }
  });

  return (
    <section className={`snp ${abierta ? `con ${abierta}` : mira ? `mira-${mira}` : ''}`} aria-label="Escoge tu sucursal">
      <div className="snp-pared" /><div className="snp-piso" /><div className="snp-noche" />
      <header className="snp-alto" inert={!!abierta}><p>Santuario</p><h1>¿A cuál vas?</h1><button type="button" onClick={() => avisar()}>También en Cancún</button></header>
      {IDS.map((id) => <div key={id} ref={(n) => { marcos.current[id] = n; }} className={`snp-marco ${id}`} aria-hidden="true" />)}
      {IDS.map((id) => <div key={id} ref={(n) => { luces.current[id] = n; }} className={`snp-luz ${id}`} aria-hidden="true"><i /></div>)}
      {IDS.map((id) => {
        const q = QUIEN[id]; const es = abierta === id;
        return (
          <article key={id} ref={(n) => { capas.current[id] = n; }} className={`snp-capa ${id} ${es ? 'es' : ''}`} onPointerEnter={(e) => { if (e.pointerType === 'mouse' && !abierta) setMira(id); }} onPointerLeave={() => setMira(null)}>
            <div ref={(n) => { medios.current[id] = n; }} className="snp-medio">
              {id === 'santuario' ? <video ref={video} src={VIDEO} poster="/santuario/santuario.webp" muted loop playsInline preload="auto" aria-hidden="true" /> : <img src={foto} alt="" draggable="false" />}
            </div>
            <div className="snp-tinte" />
            {!es && <button ref={(n) => { botones.current[id] = n; }} type="button" className="snp-tocar" aria-label={abierta ? `Cambiar a ${q.nombre}` : `Entrar a ${q.nombre}: ${q.que}`} onFocus={() => !abierta && setMira(id)} onBlur={() => setMira(null)} onClick={() => { setMira(null); setAbierta(id); }} />}
            <div className="snp-dentro" inert={!es}>
              <header><button type="button" className="snp-volver" onClick={() => setAbierta(null)}><ArrowLeft size={17} strokeWidth={1.8} /><span>Sucursales</span></button><b>{q.nombre}</b><nav>{q.enlaces.map((e) => <button key={e} type="button" onClick={() => avisar()}>{e}</button>)}</nav></header>
              <div className="snp-texto"><h2>{q.titulo.map((l) => <span key={l}><i>{l}</i></span>)}</h2><p>{q.texto}</p><button type="button" className="snp-ir" onClick={() => avisar()}>{q.boton}<ArrowRight size={17} strokeWidth={1.8} /></button></div>
            </div>
          </article>
        );
      })}
      {IDS.map((id) => <div key={id} ref={(n) => { letreros.current[id] = n; }} className={`snp-letrero ${id}`} aria-hidden="true"><strong>{QUIEN[id].nombre}</strong><span>{QUIEN[id].que}</span></div>)}
      <p className={`snp-otra ${abierta || ''}`} aria-hidden="true">{abierta ? `Ir a ${QUIEN[abierta === 'elite' ? 'santuario' : 'elite'].nombre}` : ''}</p>
    </section>
  );
}
