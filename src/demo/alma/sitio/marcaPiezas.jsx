import { useEffect, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { descargarIcs } from '../datos';
import { onda, ritmoDe, orilla } from './marcaRitmos';
import { letrero, trazo } from './motorMarca';
import { INTENSIDAD, coachDe } from './marcaTextos';


export function Onda({ r, w = 40, h = 20, viva = false, grueso = 2.6, ...p }) {
  const ref = useRef(null);
  useEffect(() => { if (!viva) return undefined; let c = 0; const corre = (t) => { ref.current?.setAttribute('d', onda(r, w, h, (-t / 1000) * 2.6 * r.vel)); c = requestAnimationFrame(corre); }; c = requestAnimationFrame(corre); return () => cancelAnimationFrame(c); }, [r, w, h, viva]);
  return <svg className="mk-onda" viewBox={`-2 -1 ${w + 4} ${h + 2}`} aria-hidden="true" {...p}><path ref={ref} d={onda(r, w, h)} fill="none" stroke="currentColor" strokeWidth={grueso} strokeLinecap="round" strokeLinejoin="round" /></svg>;
}


/** «alma» viva, en un renglón y del ancho de su caja. */
export function AlmaViva({ quieto, className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current; const ctx = el.getContext('2d'); let c = 0; let ve = false;
    const pinta = (t) => { const D = Math.min(2, window.devicePixelRatio || 1); const W = el.clientWidth; const H = el.clientHeight; if (el.width !== Math.round(W * D) || el.height !== Math.round(H * D)) { el.width = Math.round(W * D); el.height = Math.round(H * D); } ctx.setTransform(D, 0, 0, D, 0, 0); ctx.clearRect(0, 0, W, H); const L = letrero({ w: W }, t / 1000, false, quieto ? 0 : 1); ctx.fillStyle = getComputedStyle(el).color; ctx.beginPath(); L.letras.forEach((q) => trazo(ctx, q.l, q.k, q.x, q.y, L.s)); ctx.fill(); if (ve && !quieto) c = requestAnimationFrame(pinta); };
    const io = new IntersectionObserver(([q]) => { ve = q.isIntersecting; cancelAnimationFrame(c); if (ve) c = requestAnimationFrame(pinta); }); io.observe(el); return () => { cancelAnimationFrame(c); io.disconnect(); };
  }, [quieto]);
  return <canvas ref={ref} className={`mk-viva ${className}`} aria-hidden="true" />;
}

/** Ventana que sube desde abajo. */
export function Ventana({ titulo, alCerrar, className = '', children }) {
  const ref = useRef(null);
  useEffect(() => { const t = (e) => e.key === 'Escape' && alCerrar(); window.addEventListener('keydown', t); ref.current?.focus({ preventScroll: true }); return () => window.removeEventListener('keydown', t); }, [alCerrar]);
  const x = <button type="button" className="mk-x" onClick={alCerrar} aria-label="Cerrar">×</button>; const suelta = className === 'mk-entrega';   // en el boleto va fuera de la ventana: si no, se mueve con ella al entrar
  return <div className="mk-velo" role="dialog" aria-modal="true" aria-label={titulo} onClick={(e) => e.target === e.currentTarget && alCerrar()}><div className={`mk-ventana ${className}`} ref={ref} tabIndex={-1}>{!suelta && x}{children}</div>{suelta && x}</div>;
}

/** El boleto: del color y con la onda de tu ritmo. Se voltea y enseña el QR que lee el mostrador. */
export function Boleto({ b, qr, alCerrar, alApp }) {
  const [reverso, setReverso] = useState(false); const c = b.clase; const r = ritmoDe(c.titulo); const reformer = /reformer/i.test(c.titulo); const lugar = b.espera ? 'En lista de espera' : `${reformer ? 'Reformer' : 'Lugar'} ${b.n + 1}`;
  const mueve = (e) => { if (e.pointerType !== 'mouse') return; const q = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--rx', `${((e.clientY - q.top) / q.height - 0.5) * -10}deg`); e.currentTarget.style.setProperty('--ry', `${((e.clientX - q.left) / q.width - 0.5) * 14}deg`); };
  return (
    <Ventana titulo="Tu boleto" alCerrar={alCerrar} className="mk-entrega">
      <h2>{b.espera ? 'Estás en lista de espera' : 'Tu lugar está apartado'}</h2>
      <button type="button" className="mk-boleto" data-ritmo={r.id} data-reverso={reverso} onClick={() => setReverso((v) => !v)} onPointerMove={mueve} onPointerLeave={(e) => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg'); }} aria-label={reverso ? 'Ver el frente del boleto' : 'Ver el QR del boleto'}>
        <span className="mk-cara"><span className="mk-talon-a"><span className="mk-boleto-arriba"><em>alma</em><small>{INTENSIDAD[r.id].nivel}</small></span><strong>{r.id}</strong><Onda r={r} w={300} h={64} viva grueso={9} /><b className="mk-boleto-clase">{c.titulo}</b></span>
          <span className="mk-talon-b"><span><small>{c.dia}</small><b>{c.hora} {c.sufijo}</b></span><span><small>{b.espera ? 'Estado' : reformer ? 'Reformer' : 'Lugar'}</small><b>{b.espera ? 'En espera' : b.n + 1}</b></span><span><small>Coach</small><b>{c.coach}</b></span></span></span>
        <span className="mk-cara mk-atras"><span className="mk-talon-a"><svg className="mk-trama" viewBox="0 0 360 330" preserveAspectRatio="none" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <path key={i} d={onda(r, 380, 54, i * 0.5)} transform={`translate(-10 ${i * 38 - 14})`} fill="none" stroke="currentColor" strokeWidth="9" />)}</svg><span className="mk-qr"><QRCodeSVG value={qr || 'alma'} size={196} fgColor="#2f0b1a" bgColor="#fffaf3" level="M" /></span></span>
          <span className="mk-talon-b"><span><b>{b.espera ? 'Te avisamos en la app' : 'Enséñalo en recepción'}</b><small>{b.espera ? 'En cuanto se libere un lugar.' : 'Llega 10 minutos antes, con calcetines antiderrapantes.'}</small></span></span></span>
      </button>
      <div className="mk-entrega-botones">
        <button type="button" className="mk-boton" onClick={() => setReverso((v) => !v)}>{reverso ? 'Ver el frente' : 'Ver mi QR'}</button>
        {!b.espera && <button type="button" className="mk-boton fino" onClick={() => descargarIcs({ titulo: `${c.titulo} en Studio Alma`, inicio: c.inicio, lugar: 'Studio Alma', notas: `Con ${c.coach}. ${lugar}.` })}>Guardar en mi calendario</button>}
        <button type="button" className="mk-boton fino" onClick={() => alApp(c)}>Verla en la app</button>
      </div>
    </Ventana>
  );
}

/** La inicial de una coach adentro de su sello. La forma sale de su nombre: siempre es la misma. */
export function Letra({ n }) { const k = [...n].reduce((a, c) => a + c.charCodeAt(0), 0); const l = 8 + (k % 4) * 4; return <svg className="mk-letra" viewBox="0 0 200 200" aria-hidden="true"><path d={orilla(l, l < 10 ? 9 : 5, l < 10 ? 88 : 93)} /><text x="100" y={/[dlb]/i.test(n[0]) ? 146 : 138} textAnchor="middle">{n[0].toLowerCase()}</text></svg>; }

/** El perfil de una coach: quién es, qué da y cuándo la encuentras. */
export function Perfil({ n, clases, alCerrar, alEscoger }) {
  const k = coachDe(n); const suyas = clases.filter((c) => c.coach === n); const tipos = [...new Set(suyas.map((c) => c.titulo))]; const r = ritmoDe(tipos[0]);
  return (
    <Ventana titulo={`Perfil de ${n}`} alCerrar={alCerrar} className="mk-perfil">
      <div className="mk-perfil-cab" data-ritmo={r.id}><Letra n={n} /><div><h2>{n}</h2><p>{k.que}{k.anios ? `, ${k.anios} años dando clases` : ''}</p></div></div>
      <p>{k.texto} {k.clases}</p>
      {tipos.length > 0 && <div><h4>Clases que da</h4><ul className="mk-tipos">{tipos.map((t) => <li key={t} data-ritmo={ritmoDe(t).id}><Onda r={ritmoDe(t)} w={26} h={14} grueso={2.6} />{t}</li>)}</ul></div>}
      {suyas.length > 0 && <div><h4>Sus próximas clases</h4><ul className="mk-suyas">{suyas.slice(0, 3).map((c) => <li key={c.id}><span><b>{c.dia}, {c.hora} {c.sufijo}</b><small>{c.titulo}</small></span><button type="button" className="mk-ir" onClick={() => alEscoger(c)}>{c.lugares === 0 ? 'Formarme' : 'Escoger lugar'}</button></li>)}</ul></div>}
      <small className="mk-muestra">Perfil de muestra. Aquí van la foto y los datos reales de cada coach.</small>
    </Ventana>
  );
}
