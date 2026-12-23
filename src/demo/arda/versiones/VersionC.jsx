import { useEffect, useRef, useState } from 'react';
import Foco from './Foco';
import Escena from './Escena';
import { montarPabellon } from './motorPabellon';
import { BotonGrande, BotonSonido, Firma } from './comun';
import Calendario from './Calendario';
import Muro from './Muro';
import { obrasDelMuro, srcDe, useMuro } from './muroDatos';
import Ficha from './Ficha';
import { LETRAS, SALAS } from './textos';
import { Flama, Palabra } from '../marca';
import { lejos } from './sonido';

// ─────────────────────────────────────────────────────────────────────────────
// C · EL PABELLÓN — EL SITIO DE CASA ARDA (lo escogió Zahir el 18-dic, noche).
// Concepto de Cartier Watches & Wonders: un pabellón con una sala por
// experiencia; el scroll lleva la cámara de sala en sala, los puntos de la
// derecha son los capítulos y «Explorar» mete la cámara A la sala (`Foco.jsx`:
// en Arte y Neón pintas tu bastidor, en el mirador cambias las luces de la
// Estrella); desde ahí «Fechas y paquetes» abre la ficha blanca. Letra para escoger con ?letra= (ver LETRAS).
// ─────────────────────────────────────────────────────────────────────────────

// sala i empieza en 0.13 + i * 0.172 (mismas cuentas que las tomas del motor)
// el primer corte (0.04) es cuando la puerta se abre: el título se va y la vista queda limpia
const CORTES = [0.04, ...SALAS.map((_, i) => 0.1 + i * 0.172)];
const centroDe = (i) => (i < 0 ? 0 : 0.13 + i * 0.172 + 0.1);
const OPCIONES = { alListo: () => window.dispatchEvent(new Event('arda-listo')) };

const LETRA = LETRAS[new URLSearchParams(window.location.search).get('letra')] || LETRAS.cormorant; // Zahir eligió Cormorant (19-dic)

// El logo grande de la portada VUELA a su lugar en la cabecera mientras bajas
// (de 0 al primer corte); antes de eso la cabecera no se ve: aparece con él.
// Flama y palabra viajan por separado (en la portada van una sobre otra y
// arriba lado a lado). --t (0..1) en .av-c lo usa el CSS para la cabecera.
function useLogoVuela(raiz) {
  useEffect(() => {
    const r = raiz.current;
    if (!r) return undefined;
    const pares = [
      [r.querySelector('.c-logo-flama'), r.querySelector('.av-marca-logo svg:first-child')],
      [r.querySelector('.c-logo-palabra'), r.querySelector('.av-marca-logo svg:last-child')],
    ];
    if (pares.some(([a, b]) => !a || !b)) return undefined;
    let base = [];
    let raf = 0;
    const medir = () => {
      pares.forEach(([a]) => { a.style.transform = ''; });
      base = pares.map(([a, b]) => {
        const ra = a.getBoundingClientRect(); const rb = b.getBoundingClientRect();
        return {
          dx: (rb.left + rb.width / 2) - (ra.left + ra.width / 2),
          dy: (rb.top + rb.height / 2) - (ra.top + ra.height / 2),
          s: rb.height / ra.height,
        };
      });
    };
    const pintar = () => {
      raf = 0;
      const esc = document.querySelector('.av-escena.c');
      if (!esc) return;
      const p = (window.scrollY - esc.offsetTop) / Math.max(1, esc.offsetHeight - window.innerHeight);
      const lineal = Math.min(1, Math.max(0, p / CORTES[0]));
      const t = lineal < 0.5 ? 4 * lineal ** 3 : 1 - (-2 * lineal + 2) ** 3 / 2;
      r.style.setProperty('--t', t.toFixed(4));
      r.classList.toggle('logo-arriba', lineal >= 1);
      const pie = r.querySelector('.c-pie');
      const enPie = !!pie && pie.getBoundingClientRect().top < 140;
      r.classList.toggle('en-pie', enPie); lejos('pie', enPie); // en el calendario la música se queda arriba, en la terraza
      pares.forEach(([a], i) => {
        const b = base[i];
        // se encogen parejo y la flama se adelanta a su lado: con la cuenta lineal la palabra llegaba grande y la pisaba
        a.style.transform = `translate(${b.dx * (i ? t : t ** 0.82)}px, ${b.dy * t}px) scale(${b.s ** t})`;
      });
    };
    const alScroll = () => { if (!raf) raf = requestAnimationFrame(pintar); };
    const alCambiar = () => { medir(); pintar(); };
    // la portada sube con una transición al montar: medir cuando ya se asentó
    const espera = setTimeout(alCambiar, 1300);
    alCambiar();
    window.addEventListener('scroll', alScroll, { passive: true });
    window.addEventListener('resize', alCambiar);
    document.addEventListener('fullscreenchange', alCambiar);
    return () => {
      clearTimeout(espera); cancelAnimationFrame(raf);
      window.removeEventListener('scroll', alScroll);
      window.removeEventListener('resize', alCambiar);
      document.removeEventListener('fullscreenchange', alCambiar);
      lejos('pie', false);
    };
  }, [raiz]);
}

export default function VersionC({ alReservar, alCuenta }) {
  const [abierta, setAbierta] = useState(null);
  // «Fechas y paquetes» desde una sala: baja al calendario con esa actividad filtrada
  const [calAbre, setCalAbre] = useState({ tipo: null, n: 0 });
  const [muro, setMuro] = useState(null); // null cerrado · { resalta }
  const obrasMuro = obrasDelMuro(useMuro()).slice(0, 10);
  const [foco, setFoco] = useState(null); // índice de sala con «Explorar» abierto
  const seccion = useRef(null);
  const motor = useRef(null);
  useLogoVuela(seccion);
  const explorar = (i) => {
    motor.current?.enfocar(i); setFoco(i);
  };
  const volver = () => {
    motor.current?.enfocar(null); setFoco(null);
  };
  // si el navegador tira el 3D y se rearma, se sale de «Explorar» (el motor nuevo arranca en el recorrido)
  const alMotor = (m) => { motor.current = m; if (!m) setFoco(null); };
  // con una hoja encima (ficha o muro) la música baja
  useEffect(() => { lejos('hoja', !!abierta || !!muro); return () => lejos('hoja', false); }, [abierta, muro]);
  // con «Explorar» abierto la página no se mueve (el scroll movería la cámara)
  useEffect(() => {
    if (foco === null) return undefined;
    const raiz = document.documentElement; raiz.classList.add('av-quieta');
    return () => raiz.classList.remove('av-quieta');
  }, [foco]);
  useEffect(() => {
    const id = `av-letra-${LETRA.nombre}`;
    if (document.getElementById(id)) return;
    const l = document.createElement('link'); l.id = id; l.rel = 'stylesheet'; l.href = LETRA.url; document.head.appendChild(l);
  }, []);
  // «Baja para entrar» también se toca: la página baja sola, despacio, la puerta se abre y la cámara entra al mirador; cualquier gesto la suelta
  const entrarSolo = () => {
    const s = document.querySelector('.av-escena.c');
    if (!s) return;
    const y0 = window.scrollY; const y1 = s.offsetTop + centroDe(0) * (s.offsetHeight - window.innerHeight); const t0 = performance.now(); const suelta = new AbortController();
    ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((g) => window.addEventListener(g, () => suelta.abort(), { signal: suelta.signal, passive: true }));
    const paso = (t) => {
      if (suelta.signal.aborted) return;
      const k = Math.min(1, Math.max(0, (t - t0) / 7000)); const suave = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      window.scrollTo({ top: y0 + (y1 - y0) * suave, behavior: 'instant' });
      if (k < 1) requestAnimationFrame(paso); else suelta.abort();
    };
    requestAnimationFrame(paso);
  };
  const irA = (i) => {
    const s = document.querySelector('.av-escena.c');
    if (!s) return;
    window.scrollTo({ top: s.offsetTop + centroDe(i) * (s.offsetHeight - window.innerHeight), behavior: 'smooth' });
  };
  return (
    <div ref={seccion} className={`av av-c ${foco !== null ? 'en-foco' : ''}`} style={{ '--c-serif': LETRA.familia }}>
      <header className="av-cab">
        <a href="#top" className="av-marca-logo" aria-label="Casa Arda" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}><Flama alto={26} /><Palabra alto={15} /></a>
        <nav><a href="#c-fechas">Fechas</a>{alCuenta && <button type="button" className="av-grande-boton" onClick={alCuenta}>La app</button>}<BotonSonido /><BotonGrande /><button type="button" className="c-reservar" onClick={() => alReservar()}>Reservar</button></nav>
      </header>
      <Escena motor={montarPabellon} opciones={OPCIONES} alto={1000} cortes={CORTES} className="c" seQueda alMotor={alMotor}>
        {(paso) => {
          const etapa = paso === 0 ? 0 : paso === 1 ? -1 : paso - 1; // -1 = cruzando la puerta
          return (
          <div className="c-capa">
            <div className={`c-portada ${paso === 0 ? 'on' : ''}`}>
              <p className="c-n">Arte en Puebla</p>
              <h1 className="c-logo" aria-label="Casa Arda"><Flama className="c-logo-flama" /><Palabra className="c-logo-palabra" /></h1>
              <p>Cinco salas, una noche frente a la Estrella</p>
              <p className="c-baja"><button type="button" onClick={entrarSolo} tabIndex={paso === 0 ? 0 : -1}>Baja para entrar <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14m0 0 6-6m-6 6-6-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></button></p>
            </div>
            {SALAS.map((s, i) => (
              <div key={s.tipo} className={`c-sala ${s.tipo} ${etapa === i + 1 ? 'on' : ''}`}>
                <p className="c-n">Sala 0{i + 1}</p>
                <h2>{s.titulo[0]} <br />{s.titulo[1]}</h2>
                <p className="c-linea">{s.linea}</p>
                <button type="button" className="c-explorar" onClick={() => explorar(i)} tabIndex={etapa === i + 1 && foco === null ? 0 : -1}>Explorar</button>
              </div>
            ))}
            <nav className="c-puntos" aria-label="Salas">
              {[{ tipo: 'inicio', titulo: ['Entrada', ''] }, ...SALAS].map((s, i) => (
                <button key={s.tipo} type="button" className={etapa === i ? 'on' : ''} onClick={() => irA(i - 1)}>
                  <span>{s.titulo.join(' ').trim()}</span><i />
                </button>
              ))}
            </nav>
          </div>
          );
        }}
      </Escena>
      <section id="c-fechas" className="av-pie c-pie">
        <div className="hj c-pie-cal"><Calendario key={calAbre.n} abre={calAbre.tipo} alElegir={alReservar} alApp={alCuenta} alPrivada={() => setAbierta(SALAS.find((s) => s.tipo === 'privada'))} /></div>
        <div className="c-muro">
          <p className="c-ficha-et">Familia Arda</p>
          <h2>El muro de la familia</h2>
          <p className="c-ficha-frase chica">Lo que pintaron en el pabellón antes de venir. Entra a Noche de Arte o Noche Neón, pinta el tuyo y fírmalo.</p>
          <div className="c-muro-tira">
            {obrasMuro.map((o) => (
              <button key={o.id} type="button" className={o.tipo} onClick={() => setMuro({ resalta: o.id })} aria-label={`Obra de ${o.nombre}`}><img src={srcDe(o)} alt="" loading="lazy" /></button>
            ))}
          </div>
          <div className="c-muro-acc">
            <button type="button" className="av-boton oscuro" onClick={() => setMuro({})}>Ver el muro completo</button>
            <button type="button" className="hj-link" onClick={() => { irA(1); setTimeout(() => explorar(1), 1400); }}>Pintar el mío</button>
          </div>
        </div>
        <div className="c-cierre">
          <p>La dirección es secreta: te llega con tu invitación.</p>
          <button type="button" className="av-boton oscuro" onClick={() => setAbierta(SALAS.find((s) => s.tipo === 'privada'))}>Terraza privada</button>
        </div>
        <a className="av-credito" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">Ciudad: © colaboradores de OpenStreetMap · Volcanes: relieve de INEGI y USGS</a>
        <Firma />
      </section>
      {foco !== null && !abierta && (
        <Foco i={foco} sala={SALAS[foco]} motor={motor} alVolver={volver} alFicha={() => {
          const s = SALAS[foco];
          if (s.tipo === 'privada') { setAbierta(s); return; }
          volver(); setCalAbre((c) => ({ tipo: s.tipo === 'mirador' ? null : s.tipo, n: c.n + 1 }));
          setTimeout(() => document.querySelector('.c-pie-cal')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
        }} alReservar={() => { volver(); alReservar(); }} alMuro={(id) => setMuro({ resalta: id })} />
      )}
      {muro && (
        <Muro resalta={muro.resalta} alCerrar={() => setMuro(null)}
          alPintar={foco === null ? () => { setMuro(null); irA(1); setTimeout(() => explorar(1), 1400); } : () => setMuro(null)}
          alFechas={() => { setMuro(null); if (foco !== null) volver(); setTimeout(() => document.querySelector('.c-pie-cal')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120); }} />
      )}
      {abierta && <Ficha sala={abierta} alCerrar={() => setAbierta(null)} alReservar={(id) => { setAbierta(null); alReservar(id); }} />}
    </div>
  );
}
