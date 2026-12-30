import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { QUIETO, integrado, useCiclo } from './comun';
import { pideVisita } from '../sitio/Visita';
import { acomoda, montar } from './pelicula/pelicula';

// PORTADA. SANTUARIO en grande, con las letras de su logo en 3D, y una persona que hace dominadas colgada de la T. No se mueve la cámara ni cambia al bajar (Zahir, 29-dic: «quitemos el zoom
// y quedémonos directo en la palabra en grande»). Con el logo integrado, arriba de la palabra va el símbolo, como en su logo (en pantalla parada no cabe y se queda solo en la barra).
// Con «reducir movimiento», o si algo falla, queda la foto fija. Para capturas: ?t=1.5 fija el segundo de la dominada.
const numero = (c) => { const v = new URLSearchParams(window.location.search).get(c); return v === null || v === '' ? null : Number(v); };
const esParada = () => window.innerWidth / window.innerHeight < 0.9;

export default function Portada() {
  const escena = useRef(null); const pie = useRef(null); const lienzo = useRef(null); const motor = useRef(null); const [parada, setParada] = useState(esParada); const [lugar, setLugar] = useState(null); const [pintado, setPintado] = useState(false); const [quieta, setQuieta] = useState(QUIETO); const simbolo = integrado() && !parada;

  useLayoutEffect(() => {
    const pon = () => { const e = escena.current; const p = esParada(); const arriba = parseFloat(getComputedStyle(e).getPropertyValue('--barra')) || 0; const barra = document.querySelector('.sn-cab'); const cab = barra?.offsetHeight || 64; const enl = barra?.querySelector('nav')?.getBoundingClientRect(); const cabe = !enl?.width || enl.left > e.clientWidth / 2 + 24; // la punta del símbolo sube junto a los enlaces solo si no los toca
      setParada(p); setLugar(acomoda({ parada: p, simbolo: integrado() && !p, w: e.clientWidth, h: e.clientHeight, arriba: arriba + (p ? cab + 14 : integrado() ? (cabe ? 24 : cab + 8) : cab + 22), abajo: pie.current.offsetHeight + (p ? 26 : 34) })); };
    pon(); const ojo = new ResizeObserver(pon); ojo.observe(escena.current); ojo.observe(pie.current); return () => ojo.disconnect();
  }, []);
  useEffect(() => {
    if (quieta) return undefined; let vivo = true;
    montar(lienzo.current, { parada }).then((x) => { if (vivo) motor.current = x; else x.soltar(); }).catch((e) => { if (vivo) { console.error(e); setQuieta(true); } });
    return () => { vivo = false; motor.current?.soltar(); motor.current = null; setPintado(false); };
  }, [parada, quieta]);
  useCiclo((dt) => { if (!motor.current || escena.current.getBoundingClientRect().bottom < 0) return; if (motor.current.pinta(dt, numero('t')) && !pintado) setPintado(true); });

  const o = parada ? 'v' : 'h'; const px = (r) => (r ? Object.fromEntries(Object.entries(r).map(([k, v]) => [k, `${v}px`])) : { visibility: 'hidden' });
  return (
    <section ref={escena} className="snb" aria-label="Santuario, calistenia">
      {lugar && <img className="snb-foto" src={`/santuario/portada/${o}/${simbolo ? 'logo' : quieta ? 'quieto' : 'palabra'}.webp`} alt="Santuario, en letras blancas de tres dimensiones" style={px(lugar.foto)} fetchPriority="high" draggable="false" />}
      {!quieta && <canvas ref={lienzo} className={pintado ? 'si' : ''} style={px(lugar?.el)} role="img" aria-label="Una persona hace dominadas colgada de la T" />}
      <div ref={pie} className="snb-pie">
        <div><h1>Gimnasio de calistenia en Puebla y Cancún</h1><p>Clases en grupo, gimnasio abierto y entrenamiento personal. Puedes empezar sin experiencia.</p></div>
        <div className="snb-botones"><button type="button" className="st-boton" onClick={() => pideVisita()}>Agenda tu visita</button><a className="st-boton hueco" href="#sucursales" onClick={(e) => { e.preventDefault(); document.getElementById('sucursales')?.scrollIntoView({ behavior: QUIETO() ? 'auto' : 'smooth' }); }}>Ver sucursales</a></div>
      </div>
    </section>
  );
}
