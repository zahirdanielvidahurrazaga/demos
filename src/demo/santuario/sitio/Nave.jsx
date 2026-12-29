import { useEffect, useRef, useState } from 'react';
import { SUCURSALES, pesos } from '../sucursales';
import { cabe, lista, medir } from '../letra';
import { crearNave } from './motorNave';

// LA ENTRADA: una sola nave y una línea de luz. De un lado Santuario, del otro Elite; se arrastra, o se escoge un lado y la línea se abre.
// Las dos palabras se ensanchan o se angostan con el lugar que les va dejando la línea.
const QUIETO = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const entre = (x, a, b) => Math.min(b, Math.max(a, x));
const suave = (x) => x * x * (3 - 2 * x);
const PARA = { santuario: 1.04, elite: -0.04 };
const base = '/santuario';

export default function Nave({ sede, alEntrar, alSalir, alHorario }) {
  const caja = useRef(null); const lienzo = useRef(null); const asa = useRef(null); const velo = useRef(null);
  const ladoS = useRef(null); const ladoE = useRef(null); const palS = useRef(null); const palE = useRef(null); const fotoE = useRef(null);
  const e = useRef({ p: 0.5, meta: 0.5, sede: null, arrastra: false, raton: null, mira: [0, 0], toco: false, x0: 0, movio: 0 });
  const [sinGL, setSinGL] = useState(false); const [listo, setListo] = useState(false);
  const [forma, setForma] = useState(() => (window.innerWidth / window.innerHeight < 0.8 ? 'v' : 'h'));

  useEffect(() => { e.current.sede = sede; e.current.meta = sede ? PARA[sede] : 0.5; e.current.arrastra = false; }, [sede]);
  useEffect(() => { const f = () => setForma(window.innerWidth / window.innerHeight < 0.8 ? 'v' : 'h'); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);

  useEffect(() => {
    let vivo = true; let raf = 0; let nave = null; let visible = true; let antes = performance.now(); const nace = { t: 0 };
    let mS = medir('SANTUARIO'); let mE = medir('ELITE');
    lista().then(() => { if (vivo) { mS = medir('SANTUARIO'); mE = medir('ELITE'); } });
    crearNave(lienzo.current, base, forma).then((n) => { if (!vivo) { n.cierra(); return; } nave = n; nace.t = performance.now(); setListo(true); }).catch(() => { if (vivo) { setSinGL(true); setListo(true); nace.t = performance.now(); } });

    const cuadro = (ahora) => {
      raf = requestAnimationFrame(cuadro);
      if (!visible || !caja.current) { antes = ahora; return; }
      const s = e.current; const dt = Math.min(0.05, (ahora - antes) / 1000); antes = ahora; const t = ahora / 1000;
      const W = caja.current.clientWidth; const H = caja.current.clientHeight;
      // a dónde quiere ir la línea
      let meta = s.meta;
      if (!s.sede && !s.arrastra) {
        if (s.raton) meta = 0.5 + (0.5 - s.raton[0]) * 0.34;
        else if (!s.toco && !QUIETO) meta = 0.5 + Math.sin(t * 0.55) * 0.022;
      }
      s.p = QUIETO && !s.arrastra ? meta : s.p + (meta - s.p) * (1 - Math.exp(-dt * (s.arrastra ? 20 : s.sede ? 3.4 : 4.2)));
      const p = s.p; const dentroS = suave(entre((p - 0.62) / 0.38, 0, 1)); const dentroE = suave(entre((0.38 - p) / 0.38, 0, 1));
      const quiere = s.raton && !QUIETO ? [(s.raton[0] - 0.5) * -0.030, (s.raton[1] - 0.5) * 0.018] : QUIETO ? [0, 0] : [Math.sin(t * 0.31) * 0.007, Math.cos(t * 0.23) * 0.004];
      s.mira = s.mira.map((v, i) => v + (quiere[i] - v) * (1 - Math.exp(-dt * 3)));
      const baja = entre(-caja.current.parentElement.getBoundingClientRect().top / (H * 0.62), 0, 1);
      const anda = QUIETO ? 0 : baja * 0.95 + (dentroS + dentroE) * 0.30;
      const abre = nace.t ? (QUIETO ? 1 : suave(entre((ahora - nace.t - 250) / 1700, 0, 1))) : 0;
      if (nave && !nave.pinta({ p, t, mira: s.mira, anda, abre, vivo: !QUIETO })) { nave = null; setSinGL(true); }
      if (fotoE.current) fotoE.current.style.clipPath = `inset(0 0 0 ${entre(p, 0, 1) * 100}%)`;

      // las palabras
      const mar = entre(W * 0.036, 16, 60); const gut = W < 700 ? 12 : 26; const alto = W < 700 ? Math.min(W * 0.112, H * 0.1) : Math.min(W * 0.098, H * 0.215);
      const pon = (lado, pal, m, ancho, dentro, crece) => {
        const a = alto * (1 + crece * dentro); const c = cabe(m, Math.max(1, ancho), a); const ver = entre((ancho - (W < 700 ? 70 : 170)) / 60, 0, 1);
        pal.style.fontSize = `${a.toFixed(2)}px`; pal.style.fontVariationSettings = `'wdth' ${c.eje.toFixed(2)}`; pal.style.fontStretch = `${c.eje.toFixed(1)}%`;
        lado.style.width = `${Math.max(1, ancho).toFixed(1)}px`; lado.style.opacity = (ver * entre((abre - 0.45) * 2.4, 0, 1) * (1 - baja * 1.25)).toFixed(3);
        lado.style.pointerEvents = ver > 0.6 && baja < 0.5 ? 'auto' : 'none'; lado.style.visibility = ver > 0.01 ? 'visible' : 'hidden';
      };
      pon(ladoS.current, palS.current, mS, p * W - mar - gut * (1 - dentroS), dentroS, W < 700 ? 0.42 : 0.30);
      pon(ladoE.current, palE.current, mE, (1 - p) * W - mar - gut * (1 - dentroE), dentroE, W < 700 ? 1.02 : 0.75);
      asa.current.style.transform = `translate3d(${(p * W).toFixed(1)}px,0,0)`; asa.current.style.opacity = (s.sede ? 1 - Math.max(dentroS, dentroE) : 1) * (1 - baja * 1.6) * entre((abre - 0.6) * 2.5, 0, 1);
      velo.current.style.opacity = (baja * 0.86).toFixed(3);
    };
    raf = requestAnimationFrame(cuadro);
    const io = new IntersectionObserver(([x]) => { visible = x.isIntersecting; }); io.observe(caja.current.parentElement);
    return () => { vivo = false; cancelAnimationFrame(raf); io.disconnect(); nave?.cierra(); };
  }, [forma]);

  // el mouse asoma la cámara y abre un poco el lado que señala; arrastrar mueve la línea
  const lugar = (ev) => { const r = caja.current.getBoundingClientRect(); return [entre((ev.clientX - r.left) / r.width, 0, 1), entre((ev.clientY - r.top) / r.height, 0, 1)]; };
  const mueve = (ev) => {
    const s = e.current; const [x, y] = lugar(ev);
    if (s.arrastra) { s.movio = Math.max(s.movio, Math.abs(ev.clientX - s.x0)); s.meta = x; s.toco = true; }
    if (ev.pointerType === 'mouse') s.raton = [x, y];
  };
  const agarra = (ev) => {
    if (e.current.sede || ev.target.closest('button,a')) return;
    const cerca = Math.abs(lugar(ev)[0] - e.current.p) * caja.current.clientWidth < (ev.pointerType === 'mouse' ? 60 : 44) || ev.target.closest('.sn-asa');
    if (!cerca) return;
    e.current.arrastra = true; e.current.x0 = ev.clientX; e.current.movio = 0; e.current.meta = lugar(ev)[0]; caja.current.setPointerCapture(ev.pointerId);
  };
  const suelta = () => {
    const s = e.current; if (!s.arrastra) return; s.arrastra = false;
    if (s.p > 0.76) alEntrar('santuario'); else if (s.p < 0.24) alEntrar('elite'); else s.meta = 0.5;
  };
  const teclas = (ev) => { const s = e.current; if (ev.key === 'ArrowLeft') { ev.preventDefault(); alEntrar('elite'); } else if (ev.key === 'ArrowRight') { ev.preventDefault(); alEntrar('santuario'); } else if (ev.key === 'Home') s.meta = 0.5; };

  const S = SUCURSALES.santuario; const E = SUCURSALES.elite;
  return (
    <section className="sn-largo" aria-label="Escoge tu sucursal">
      <div ref={caja} className={`sn-nave ${listo ? 'lista' : ''}`} onPointerMove={mueve} onPointerDown={agarra} onPointerUp={suelta} onPointerCancel={suelta} onPointerLeave={() => { e.current.raton = null; }}>
        <canvas key={forma} ref={lienzo} className="sn-lienzo" aria-hidden="true" hidden={sinGL} />
        {sinGL && <><img className="sn-lienzo" src={`${base}/s-${forma}.webp`} alt="" /><img ref={fotoE} className="sn-lienzo" src={`${base}/e-${forma}.webp`} alt="" /></>}
        <i className="sn-sombra" aria-hidden="true" /><i ref={velo} className="sn-velo" aria-hidden="true" />
        <div ref={asa} className="sn-asa" role="slider" tabIndex={sede ? -1 : 0} aria-label="Santuario o Elite" aria-valuemin={0} aria-valuemax={100} aria-valuenow={sede === 'santuario' ? 100 : sede === 'elite' ? 0 : 50} aria-valuetext={sede ? SUCURSALES[sede].nombre : 'Las dos'} onKeyDown={teclas}>
          <span><svg width="26" height="12" viewBox="0 0 26 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 1 1 6l5 5M20 1l5 5-5 5" /></svg></span>
        </div>
        <div ref={ladoS} className="sn-lado s">
          <h1 ref={palS} className="sn-palabra">SANTUARIO</h1>
          <div className="sn-pie"><p>{sede === 'santuario' && <span>{S.linea}</span>}<b>Desde {pesos(S.desde)}</b> al mes</p>{sede === 'santuario' ? <Acciones alSalir={alSalir} alHorario={alHorario} /> : <button type="button" onClick={() => alEntrar('santuario')}>Entrar</button>}</div>
        </div>
        <div ref={ladoE} className="sn-lado e">
          <h1 ref={palE} className="sn-palabra">ELITE</h1>
          <div className="sn-pie"><p>{sede === 'elite' && <span>{E.linea}</span>}<b>Desde {pesos(E.desde)}</b> al mes</p>{sede === 'elite' ? <Acciones alSalir={alSalir} alHorario={alHorario} /> : <button type="button" onClick={() => alEntrar('elite')}>Entrar</button>}</div>
        </div>
      </div>
    </section>
  );
}

function Acciones({ alSalir, alHorario }) {
  return <div className="sn-acciones"><button type="button" onClick={alHorario}>Ver horarios</button><button type="button" className="claro" onClick={alSalir}>Ver las dos</button></div>;
}
