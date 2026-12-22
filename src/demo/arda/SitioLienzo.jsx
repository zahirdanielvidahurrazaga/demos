import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { montarTerraza, ESTRELLA } from './terraza3d';
import { montarEscena } from './escenaPintada';
import ObraGuiada from './ObraGuiada';
import Reserva from './Reserva';
import { Flama, Palabra } from './marca';
import { EXPERIENCIAS, cuentaDe, fechaCorta, fechaLarga, horario, libres, pesos, PAQUETES, proximas, useArda } from './datos';
import './lienzo.css';

// ─────────────────────────────────────────────────────────────────────────────
// SITIO v3 «TODO ES UN LIENZO» (18-dic-2026)
// Zahir: la v2 se veía genérica; lo único que le encantó fue el lienzo que se
// pinta. Aquí TODO sale de ahí: la página es un lienzo en blanco y lo que hay
// debajo es la terraza en 3D (terraza3d.js) con la Estrella de Puebla de
// frente — su mayor atractivo. Pintas para verla, y el mundo se queda pintado
// (filtro de óleo) mientras bajas: la cámara camina por la terraza.
//   01 Pinta la noche (hero) → 02 Arte → 03 La Estrella → 04 La obra de esta
//   noche (ObraGuiada) → 05 Noche Neón (apagador real) → 06 Fechas → pie.
// ─────────────────────────────────────────────────────────────────────────────

const V = (x, y, z) => new THREE.Vector3(x, y, z);
// una toma de cámara por sección
const TOMAS = [
  { pos: V(1.6, 1.62, 5.6), mira: V(14, 6, -120), fov: 44 }, // hero: la terraza y la rueda al fondo
  { pos: V(-2.4, 1.3, 1.4), mira: V(-1.6, 1.0, -4.4), fov: 40 }, // arte: entre los caballetes
  { pos: V(0.6, 1.5, -6.2), mira: ESTRELLA.clone().add(V(34, -4, 0)), fov: 28 }, // la Estrella, en el barandal
  { pos: V(-1.2, 2.1, -5.8), mira: ESTRELLA.clone().add(V(-30, 22, 0)), fov: 36 }, // la obra: cielo y rueda
  { pos: V(-7.4, 3.4, 6.2), mira: V(0, 0.5, -2.5), fov: 50 }, // neón: la terraza desde arriba
  { pos: V(4, 8, 13), mira: V(14, 8, -120), fov: 46 }, // fechas: todo junto
];

// La noche pintada (default, 18-dic): «cámara» que se mete al cuadro por capas.
// x/y = hacia dónde (en px del cuadro de 2400×1500, desde el centro), z = qué tan adentro.
const TOMAS_PINTADA = [
  { x: 0, y: 0, z: 1 }, // hero: el cuadro completo
  { x: -430, y: 170, z: 1.42 }, // arte: los caballetes
  { x: 660, y: -150, z: 1.7 }, // la Estrella: las capas de enfrente se abren
  { x: 260, y: -330, z: 1.45 }, // la obra: el cielo y la rueda
  { x: -60, y: 120, z: 1.12 }, // neón: la terraza
  { x: 0, y: -40, z: 1.0 }, // fechas: todo junto
];
const ES_3D = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('escena') === '3d';

const suave = (t) => t * t * (3 - 2 * t);

function siguienteDe(e, tipo, obra) {
  const libre = (n) => n.tipo === tipo && libres(e, n) > 0;
  if (obra) { const n = proximas(e).find((x) => libre(x) && x.obra?.nombre === obra); if (n) return n; }
  return proximas(e).find((n) => n.tipo === tipo && libres(e, n) > 0) || proximas(e).find((n) => n.tipo === tipo);
}

export default function SitioLienzo({ alInvitacion, alCuenta }) {
  const e = useArda();
  const cuenta = cuentaDe(e);
  const fondo = useRef(null);
  const terraza = useRef(null);
  const raiz = useRef(null);
  const [fallo, setFallo] = useState(false);
  const [pintada, setPintada] = useState(0); // 0..1
  const [lista, setLista] = useState(false);
  const [neon, setNeon] = useState(false);
  const [reserva, setReserva] = useState(null);
  const [pincel, setPincel] = useState(null); // posición del pincel en el hero
  const ultimo = useRef(null);

  // montar la terraza
  useEffect(() => {
    let t;
    try { t = (ES_3D ? montarTerraza : montarEscena)(fondo.current, { alPintar: () => setLista(true) }); } catch (err) { console.warn('Arda 3D', err); queueMicrotask(() => setFallo(true)); return undefined; }
    terraza.current = t;
    if (import.meta.env.DEV) window.__arda = t;
    return () => { t.destruir(); terraza.current = null; };
  }, []);

  useEffect(() => { terraza.current?.neon(neon); }, [neon]);

  // cuánto va pintado
  useEffect(() => {
    if (lista) return undefined;
    const id = setInterval(() => {
      const a = terraza.current?.avance() || 0;
      setPintada(a);
      if (a > 0.38) terraza.current?.completar(1300);
    }, 300);
    return () => clearInterval(id);
  }, [lista]);

  // la cámara camina con el scroll: interpola entre la toma de cada sección
  useEffect(() => {
    let raf = 0;
    const calcular = () => {
      raf = 0;
      if (!raiz.current) return;
      const secciones = [...raiz.current.querySelectorAll('[data-toma]')];
      const vh = window.innerHeight;
      const y = window.scrollY + vh / 2;
      const centros = secciones.map((s) => { const r = s.getBoundingClientRect(); return r.top + window.scrollY + r.height / 2; });
      let i = 0;
      while (i < centros.length - 1 && y > centros[i + 1]) i += 1;
      const a = TOMAS[Math.min(i, TOMAS.length - 1)]; const b = TOMAS[Math.min(i + 1, TOMAS.length - 1)];
      const f = i >= centros.length - 1 ? 0 : suave(Math.max(0, Math.min(1, (y - centros[i]) / (centros[i + 1] - centros[i]))));
      if (ES_3D) terraza.current?.camara({ pos: a.pos.clone().lerp(b.pos, f), mira: a.mira.clone().lerp(b.mira, f), fov: a.fov + (b.fov - a.fov) * f });
      else {
        const p = TOMAS_PINTADA[Math.min(i, TOMAS_PINTADA.length - 1)]; const q = TOMAS_PINTADA[Math.min(i + 1, TOMAS_PINTADA.length - 1)];
        terraza.current?.camara({ x: p.x + (q.x - p.x) * f, y: p.y + (q.y - p.y) * f, z: p.z + (q.z - p.z) * f });
      }
      // si se va del hero sin pintar, se pinta sola
      if (window.scrollY > vh * 0.25) terraza.current?.completar(1100);
    };
    const alScroll = () => { if (!raf) raf = requestAnimationFrame(calcular); };
    window.addEventListener('scroll', alScroll, { passive: true });
    window.addEventListener('resize', alScroll);
    calcular();
    return () => { window.removeEventListener('scroll', alScroll); window.removeEventListener('resize', alScroll); cancelAnimationFrame(raf); };
  }, []);

  // pintar en el hero: con el ratón basta pasar por encima; con el dedo, arrastrar
  const enPantalla = (ev) => {
    const r = fondo.current.getBoundingClientRect();
    return [(ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height];
  };
  const moverPincel = (ev) => {
    if (lista) return;
    setPincel([ev.clientX, ev.clientY]);
    if (ev.pointerType !== 'mouse' && ev.buttons === 0) return;
    const p = enPantalla(ev);
    if (ultimo.current) terraza.current?.pintar(...ultimo.current, ...p);
    ultimo.current = p;
  };
  const soltarPincel = () => { ultimo.current = null; };

  const proxArte = useMemo(() => siguienteDe(e, 'arte'), [e]);
  const proxObra = useMemo(() => siguienteDe(e, 'arte', 'Noche sobre la Estrella'), [e]);
  const proxNeon = useMemo(() => siguienteDe(e, 'neon'), [e]);
  const fechas = useMemo(() => proximas(e).slice(0, 9), [e]);
  const reservar = (id) => setReserva({ noche: id || null });
  const ponerObra = useCallback((c) => terraza.current?.ponerObra(c), []);

  const porc = Math.round(Math.min(1, pintada / 0.38) * 100);

  return (
    <div ref={raiz} className={`al ${neon ? 'neon' : ''} ${lista ? 'pintada' : ''}`}>
      <div ref={fondo} className="al-fondo" aria-hidden="true">
        {fallo && <img src="/arda/pintando-noche.jpg" alt="" />}
      </div>

      <header className="al-cab">
        <a className="al-marca" href="#arriba" aria-label="Casa Arda"><Flama alto={30} /><Palabra alto={12} /></a>
        <nav>
          <button type="button" className="al-cab-enlace" onClick={alCuenta}>{cuenta ? `Hola, ${cuenta.nombre.split(' ')[0]}` : 'Mi Arda'}</button>
          <button type="button" className="al-cab-reservar" onClick={() => reservar()}>Reservar</button>
        </nav>
      </header>

      {/* 01 · PINTA LA NOCHE */}
      <section id="arriba" className="al-hero" data-toma="0"
        onPointerMove={moverPincel} onPointerDown={(ev) => { ultimo.current = enPantalla(ev); }}
        onPointerUp={soltarPincel} onPointerLeave={() => { soltarPincel(); setPincel(null); }}>
        <div className="al-hero-texto" key={lista ? "vista" : "pinta"}>
          {!lista ? (
            <>
              <p className="al-et">Casa Arda · Arte en Puebla</p>
              <h1>Pinta <em>la noche.</em></h1>
              <p className="al-mano">pásale el pincel por encima{matchMedia('(pointer: coarse)').matches ? ' (arrastra el dedo)' : ''}</p>
            </>
          ) : (
            <>
              <p className="al-et">Terraza · frente a la Estrella de Puebla</p>
              <h1>Esta es <em>la vista.</em></h1>
              <p className="al-mano">y así se ve mientras pintas</p>
            </>
          )}
        </div>
        <div className="al-hero-pie">
          {!lista ? (
            <>
              <span className="al-porc">{porc}%</span>
              <button type="button" className="al-enlace" onClick={() => terraza.current?.completar(1500)}>Pintarla toda</button>
            </>
          ) : (
            <span className="al-baja">Baja</span>
          )}
        </div>
        {!lista && pincel && <i className="al-pincel" style={{ left: pincel[0], top: pincel[1] }} />}
      </section>

      {/* 02 · ARTE */}
      <section className="al-sec al-arte" data-toma="1">
        <div className="al-bloque der">
          <p className="al-et">Martes a sábado · {horario(EXPERIENCIAS.arte)}</p>
          <h2>Cada noche, <em>una obra distinta.</em></h2>
          <p>Te sientas frente a tu caballete, la guía te lleva paso a paso y mientras tanto llega la cena. Nadie sabe pintar cuando llega. Todos se van con su cuadro.</p>
          <p className="al-precio">Desde {pesos(PAQUETES.lienzo.precio)} · con cena {pesos(PAQUETES.cena.precio)}</p>
        </div>
      </section>

      {/* 03 · LA ESTRELLA */}
      <section className="al-sec al-estrella" data-toma="2">
        <div className="al-bloque der">
          <p className="al-et">La vista</p>
          <h2>La Estrella, <em>de frente.</em> Toda la noche.</h2>
          <p>Desde el barandal la tienes a la altura de los ojos: ochenta metros de rueda, 54 cabinas y miles de luces que cambian mientras pintas. Las mesas de la orilla se apartan primero.</p>
          <button type="button" className="al-boton" onClick={() => reservar(proxArte?.id)}>Quiero la orilla</button>
        </div>
      </section>

      {/* 04 · LA OBRA DE ESTA NOCHE */}
      <section className="al-sec al-obra-sec" data-toma="3">
        <div className="al-obra-cab">
          <p className="al-et">La obra de esta noche</p>
          <h2>Noche sobre <em>la Estrella.</em></h2>
          <p>Píntala aquí en tres capas, como te la enseña la guía. Luego vienes y la haces en grande.</p>
        </div>
        <ObraGuiada neon={neon} alTerminar={ponerObra}
          alApartar={() => reservar((neon ? proxNeon : proxObra)?.id)}
          nocheTexto={(neon ? proxNeon : proxObra) ? `${neon ? 'La próxima Noche Neón' : 'Se pinta'} el ${fechaLarga((neon ? proxNeon : proxObra).fecha)}.` : ''} />
      </section>

      {/* 05 · NOCHE NEÓN */}
      <section className="al-sec al-neon" data-toma="4">
        <div className="al-bloque izq">
          <p className="al-et">Jueves · Noche Neón</p>
          <h2>{neon ? <>Así se ve <em>con la luz apagada.</em></> : <>Los jueves <em>apagamos la luz.</em></>}</h2>
          <p>Luz negra, pintura fluorescente y la ciudad prendida allá abajo. La misma terraza, otra noche.</p>
          {proxNeon && <button type="button" className="al-boton" onClick={() => reservar(proxNeon.id)}>Apartar el {fechaCorta(proxNeon.fecha)}</button>}
        </div>
        <button type="button" className={`al-apagador ${neon ? 'abajo' : ''}`} onClick={() => setNeon((v) => !v)} aria-pressed={neon}
          aria-label={neon ? 'Prender la luz' : 'Apagar la luz'}>
          <span className="al-apagador-placa"><span className="al-apagador-tecla" /></span>
          <span className="al-apagador-txt">{neon ? 'Prender la luz' : 'Apagar la luz'}</span>
        </button>
      </section>

      {/* 06 · FECHAS */}
      <section className="al-sec al-fechas" data-toma="5">
        <div className="al-fechas-caja">
          <p className="al-et">Próximas noches</p>
          <h2>Escoge <em>tu noche.</em></h2>
          <ul>
            {fechas.map((n) => {
              const quedan = libres(e, n);
              return (
                <li key={n.id} className={n.tipo}>
                  <span className="al-f-dia">{fechaCorta(n.fecha)}</span>
                  <span className="al-f-que">
                    <b>{n.obra?.nombre}</b>
                    <small>{EXPERIENCIAS[n.tipo].nombre} · {horario(EXPERIENCIAS[n.tipo])}</small>
                  </span>
                  <span className="al-f-cupo">{quedan > 0 ? (quedan <= 8 ? `quedan ${quedan}` : 'hay lugar') : 'lista de espera'}</span>
                  <button type="button" className="al-enlace" onClick={() => reservar(n.id)}>{quedan > 0 ? 'Apartar' : 'Anotarme'}</button>
                </li>
              );
            })}
          </ul>
          <p className="al-fechas-nota">Apartas con el 50%. La dirección te llega con tu invitación.</p>
        </div>
        <footer className="al-pie">
          <span><Flama alto={22} /> Casa Arda · Arte · Cocina · Experiencias</span>
          <a href="https://kaizenstudiomx.com" target="_blank" rel="noreferrer" className="al-firma">Developed by <b>ΚΛΙΖΣΝ</b></a>
        </footer>
      </section>

      {reserva && (
        <div className="ar">
          <Reserva nocheInicial={reserva.noche} alCerrar={() => setReserva(null)} alListo={() => { setReserva(null); alInvitacion(); }} />
        </div>
      )}
    </div>
  );
}
